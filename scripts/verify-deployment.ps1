<#
.SYNOPSIS
    Verifica HTTPS, cabeceras de seguridad, TLS y la presencia de Cloudflare en un dominio.

.DESCRIPTION
    Comprueba el estado real del dominio publicado:
      - Resolucion DNS
      - HTTPS y redireccion http -> https
      - TLS 1.2/1.3
      - HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy
      - Si Cloudflare esta delante (cabecera cf-ray)
      - Si el HTML queda cacheado por Cloudflare (cf-cache-status)
      - Cache de los assets de /assets

.PARAMETER Domain
    Dominio a revisar, por ejemplo osadia.pe

.PARAMETER ExpectCloudflare
    Si se indica, la ausencia de Cloudflare se reporta como FAIL en lugar de WARN.

.EXAMPLE
    powershell -File scripts/verify-deployment.ps1 -Domain osadia.pe -ExpectCloudflare

.NOTES
    Uso local. No requiere dependencias ni credenciales.
#>

param(
    [Parameter(Mandatory = $true, Position = 0)]
    [string]$Domain,

    [switch]$ExpectCloudflare
)

[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$Domain = ($Domain.Trim() -replace '^https?://', '').TrimEnd('/')

$script:rows = New-Object System.Collections.ArrayList
$script:failures = 0

function Add-Row {
    param(
        [string]$Check,
        [string]$Status,
        [string]$Detail
    )

    [void]$script:rows.Add([pscustomobject]@{
        Check  = $Check
        Status = $Status
        Detail = $Detail
    })

    if ($Status -eq 'FAIL') { $script:failures++ }

    $color = 'Gray'
    if ($Status -eq 'OK')   { $color = 'Green' }
    if ($Status -eq 'WARN') { $color = 'Yellow' }
    if ($Status -eq 'FAIL') { $color = 'Red' }

    Write-Host ("[{0,-4}] {1,-17} {2}" -f $Status, $Check, $Detail) -ForegroundColor $color
}

Write-Host ""
Write-Host ("Verificando https://{0}" -f $Domain) -ForegroundColor Cyan
Write-Host ("-" * 72) -ForegroundColor DarkGray

# ---------------------------------------------------------------------------
# 1. DNS
# ---------------------------------------------------------------------------
try {
    $records = Resolve-DnsName -Name $Domain -Type A -ErrorAction Stop |
        Where-Object { $_.IPAddress } |
        Select-Object -ExpandProperty IPAddress -Unique

    if ($records) {
        Add-Row 'DNS A' 'INFO' ($records -join ', ')
    }
    else {
        Add-Row 'DNS A' 'WARN' 'Sin registros A para el dominio'
    }
}
catch {
    Add-Row 'DNS A' 'FAIL' ('No se pudo resolver: ' + $_.Exception.Message)
}

# ---------------------------------------------------------------------------
# 2. HTTPS
# ---------------------------------------------------------------------------
$httpsOk = $false
$headers = @{}

try {
    $response = Invoke-WebRequest -Uri ("https://" + $Domain + "/") -Method Head -UseBasicParsing -TimeoutSec 20
    $headers = $response.Headers
    $httpsOk = $true
    Add-Row 'HTTPS' 'OK' ('Status ' + [int]$response.StatusCode)
}
catch {
    Add-Row 'HTTPS' 'FAIL' $_.Exception.Message
}

# ---------------------------------------------------------------------------
# 3. Cabeceras de seguridad
# ---------------------------------------------------------------------------
if ($httpsOk) {
    $server = [string](@($headers['server']) -join ', ')
    if ($server) { Add-Row 'Servidor' 'INFO' $server }

    $hsts = [string](@($headers['strict-transport-security']) -join ' ')
    if ($hsts) {
        $match = [regex]::Match($hsts, 'max-age=(\d+)')
        if ($match.Success -and [int]$match.Groups[1].Value -ge 15552000) {
            Add-Row 'HSTS' 'OK' $hsts
        }
        else {
            Add-Row 'HSTS' 'WARN' ('max-age menor a 180 dias: ' + $hsts)
        }
    }
    else {
        Add-Row 'HSTS' 'FAIL' 'Falta Strict-Transport-Security'
    }

    $csp = [string](@($headers['content-security-policy']) -join ' ')
    if ($csp) {
        if ($csp -match 'upgrade-insecure-requests') {
            Add-Row 'CSP' 'OK' 'Presente con upgrade-insecure-requests'
        }
        else {
            Add-Row 'CSP' 'WARN' 'Presente pero sin upgrade-insecure-requests'
        }
    }
    else {
        Add-Row 'CSP' 'FAIL' 'Falta Content-Security-Policy'
    }

    $xfo = [string](@($headers['x-frame-options']) -join ' ')
    if ($xfo -match 'DENY') { Add-Row 'X-Frame-Options' 'OK' $xfo }
    elseif ($xfo) { Add-Row 'X-Frame-Options' 'WARN' $xfo }
    else { Add-Row 'X-Frame-Options' 'WARN' 'No enviado (revisar frame-ancestors)' }

    $nosniff = [string](@($headers['x-content-type-options']) -join ' ')
    if ($nosniff -match 'nosniff') { Add-Row 'X-Content-Type-*' 'OK' $nosniff }
    else { Add-Row 'X-Content-Type-*' 'WARN' 'Falta nosniff' }

    $referrer = [string](@($headers['referrer-policy']) -join ' ')
    if ($referrer) { Add-Row 'Referrer-Policy' 'OK' $referrer }
    else { Add-Row 'Referrer-Policy' 'WARN' 'No enviada' }

    # Cloudflare
    $cfRay = [string](@($headers['cf-ray']) -join ' ')
    if ($cfRay) {
        Add-Row 'Cloudflare' 'OK' ('cf-ray ' + $cfRay)
    }
    elseif ($ExpectCloudflare) {
        Add-Row 'Cloudflare' 'FAIL' 'No se detecta cf-ray (dominio sin proxear)'
    }
    else {
        Add-Row 'Cloudflare' 'WARN' 'No detectado (sin cf-ray)'
    }

    # Cache del HTML
    $cfCache = [string](@($headers['cf-cache-status']) -join ' ')
    if ($cfCache) {
        if ($cfCache -match 'HIT') {
            Add-Row 'Cache HTML' 'WARN' ('El HTML se cachea en Cloudflare: ' + $cfCache)
        }
        else {
            Add-Row 'Cache HTML' 'OK' $cfCache
        }
    }
    else {
        Add-Row 'Cache HTML' 'INFO' 'Sin cf-cache-status (no proxeado)'
    }
}

# ---------------------------------------------------------------------------
# 4. Redireccion http -> https
# ---------------------------------------------------------------------------
try {
    $httpRequest = [System.Net.HttpWebRequest]::Create('http://' + $Domain + '/')
    $httpRequest.Method = 'HEAD'
    $httpRequest.AllowAutoRedirect = $false
    $httpRequest.Timeout = 15000
    $httpRequest.UserAgent = 'verify-deployment/1.0'

    try {
        $httpResponse = $httpRequest.GetResponse()
        $code = [int]$httpResponse.StatusCode
        $location = [string]$httpResponse.Headers['Location']
        $httpResponse.Close()
    }
    catch [System.Net.WebException] {
        $webResponse = $_.Exception.Response
        if ($webResponse) {
            $code = [int]$webResponse.StatusCode
            $location = [string]$webResponse.Headers['Location']
            $webResponse.Close()
        }
        else {
            throw
        }
    }

    if ($code -ge 300 -and $code -lt 400 -and $location -match '^https://') {
        Add-Row 'HTTP -> HTTPS' 'OK' ($code.ToString() + ' -> ' + $location)
    }
    elseif ($code -ge 200 -and $code -lt 300) {
        Add-Row 'HTTP -> HTTPS' 'FAIL' ('http responde ' + $code + ' sin redireccion')
    }
    else {
        Add-Row 'HTTP -> HTTPS' 'FAIL' ('Status ' + $code + ' -> ' + $location)
    }
}
catch {
    Add-Row 'HTTP -> HTTPS' 'WARN' ('No se pudo comprobar: ' + $_.Exception.Message)
}

# ---------------------------------------------------------------------------
# 5. TLS
# ---------------------------------------------------------------------------
try {
    $client = New-Object System.Net.Sockets.TcpClient
    $client.Connect($Domain, 443)
    $callback = [System.Net.Security.RemoteCertificateValidationCallback] { param($s, $c, $ch, $e) return $true }
    $ssl = New-Object System.Net.Security.SslStream($client.GetStream(), $false, $callback)
    $ssl.AuthenticateAsClient($Domain)
    $protocol = $ssl.SslProtocol.ToString()
    $ssl.Dispose()
    $client.Close()

    if ($protocol -match 'Tls1[23]') {
        Add-Row 'TLS' 'OK' $protocol
    }
    else {
        Add-Row 'TLS' 'WARN' ('Negociado: ' + $protocol)
    }
}
catch {
    Add-Row 'TLS' 'FAIL' ('No se pudo negociar TLS: ' + $_.Exception.Message)
}

# ---------------------------------------------------------------------------
# 6. Cache de assets
# ---------------------------------------------------------------------------
if ($httpsOk) {
    try {
        $page = Invoke-WebRequest -Uri ("https://" + $Domain + "/") -UseBasicParsing -TimeoutSec 20
        $asset = [regex]::Match($page.Content, '/assets/[A-Za-z0-9._-]+\.(js|css)')

        if ($asset.Success) {
            $assetUrl = 'https://' + $Domain + $asset.Value
            $assetResponse = Invoke-WebRequest -Uri $assetUrl -Method Head -UseBasicParsing -TimeoutSec 20

            $contentType = [string](@($assetResponse.Headers['content-type']) -join ' ')
            $cacheControl = [string](@($assetResponse.Headers['cache-control']) -join ' ')

            if ($contentType -notmatch 'javascript|css') {
                Add-Row 'Cache assets' 'INFO' ('El asset devuelve ' + $contentType + ' (posible HTML cacheado o deploy desfasado)')
            }
            elseif ($cacheControl -match 'immutable') {
                Add-Row 'Cache assets' 'OK' $cacheControl
            }
            elseif ($cacheControl) {
                Add-Row 'Cache assets' 'WARN' $cacheControl
            }
            else {
                Add-Row 'Cache assets' 'WARN' 'Sin Cache-Control en assets'
            }
        }
        else {
            Add-Row 'Cache assets' 'INFO' 'No se encontro un asset /assets/* en el HTML'
        }
    }
    catch {
        Add-Row 'Cache assets' 'WARN' $_.Exception.Message
    }
}

# ---------------------------------------------------------------------------
# Resumen
# ---------------------------------------------------------------------------
Write-Host ("-" * 72) -ForegroundColor DarkGray

$total = $script:rows.Count
if ($script:failures -gt 0) {
    Write-Host ("Resultado: {0} fallo(s) de {1} chequeos" -f $script:failures, $total) -ForegroundColor Red
    exit 1
}

Write-Host ("Resultado: sin fallos ({0} chequeos)" -f $total) -ForegroundColor Green
exit 0
