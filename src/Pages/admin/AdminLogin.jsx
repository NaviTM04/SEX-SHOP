import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import "./AdminAccess.css";
import SilkWaves from "../../components/SilkWaves";
import silkMobile from "../../assets/loading-silk-mobile.jpg";
import silkDesktop from "../../assets/loading-silk.jpg";
import { WORDMARK } from "../../data/snakeLogo";
import { Link } from "react-router-dom";
import { isSupabaseConfigured, isAdminUser, supabase } from "../../utils/supabase";
import { MFA_ERRORS, needsMfaCode, verifiedFactor, verifyMfaCode } from "../../utils/mfa";

const SIGN_IN_ERRORS = {
  invalid_credentials: "El correo o la contraseña no son correctos.",
  over_request_rate_limit: MFA_ERRORS.over_request_rate_limit,
};

export default function AdminLogin({ onLogin }) {
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [askCode, setAskCode] = useState(false);
  const [code, setCode] = useState("");

  useEffect(() => {
    let isMounted = true;

    if (supabase) {
      supabase.auth.getSession().then(async ({ data }) => {
        if (!isAdminUser(data.session?.user)) return;
        const pending = await needsMfaCode();
        if (!isMounted) return;
        if (pending) setAskCode(true);
        else onLogin(true);
      }).catch(() => {
        // Sin conexión se queda en el formulario de acceso.
      });
    }

    return () => {
      isMounted = false;
    };
  }, [onLogin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!isSupabaseConfigured || !supabase) {
      setError("Configura Supabase para habilitar el acceso administrativo.");
      setLoading(false);
      return;
    }

    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError) {
      setError(SIGN_IN_ERRORS[signInError.code] || "No se pudo iniciar sesión. Revisa tu conexión e inténtalo de nuevo.");
    } else if (!isAdminUser(data.user)) {
      await supabase.auth.signOut();
      setError("Este usuario no tiene permisos de administrador.");
    } else {
      try {
        if (await needsMfaCode()) setAskCode(true);
        else onLogin(true);
      } catch {
        setError("No se pudo comprobar tu acceso. Inténtalo de nuevo.");
      }
    }

    setLoading(false);
  };

  const handleCode = async (event) => {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const factor = await verifiedFactor();
      await verifyMfaCode(factor.id, code);
      onLogin(true);
    } catch (failure) {
      setCode("");
      setError(MFA_ERRORS[failure.code] || "No se pudo comprobar el código. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const leaveCode = async () => {
    await supabase.auth.signOut({ scope: "local" });
    setAskCode(false);
    setCode("");
    setPassword("");
    setError("");
  };

  const errorMessage = error && <p id="admin-login-error" className="glass-login-error" role="alert">{error}</p>;
  const errorProps = error ? { "aria-invalid": true, "aria-describedby": "admin-login-error" } : {};

  return (
    <div className="glass-login">
      <SilkWaves mobile={silkMobile} desktop={silkDesktop} speed={0.4} />
      <section>
        <svg className="glass-login-brand" viewBox="674 122 874 180" fillRule="evenodd" role="img" aria-label="Osadía"><path d={WORDMARK} /></svg>
        <h1>{askCode ? "Escribe tu código" : "Entra a tu panel"}</h1>
        <p>{askCode ? "Abre la app de códigos de tu celular." : "Acceso solo para administradores."}</p>
        {askCode ? (
          <form onSubmit={handleCode}>
            <label className="glass-login-field glass-login-code">
              <input
                key="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                placeholder=" "
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                autoFocus
                required
                {...errorProps}
              />
              <span>Código de 6 números</span>
            </label>
            {errorMessage}
            <button type="submit" className="glass-login-enter" disabled={loading}>{loading ? "Verificando…" : "Entrar"}</button>
          </form>
        ) : (
          <form onSubmit={handleSubmit}>
            <label className="glass-login-field">
              <input
                type="email"
                autoComplete="email"
                placeholder=" "
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                {...errorProps}
              />
              <span>Correo</span>
            </label>
            <div className="glass-login-field has-eye">
              <input
                type={visible ? "text" : "password"}
                autoComplete="current-password"
                aria-label="Contraseña"
                placeholder=" "
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                {...errorProps}
              />
              <span aria-hidden="true">Contraseña</span>
              <button type="button" aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"} onClick={() => setVisible(!visible)}>
                {visible ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errorMessage}
            <button type="submit" className="glass-login-enter" disabled={loading}>{loading ? "Verificando…" : "Entrar"}</button>
          </form>
        )}
        {askCode
          ? <button type="button" className="glass-login-link" onClick={leaveCode}>Usar otra cuenta</button>
          : <Link className="glass-login-link" to="/">Volver a la tienda</Link>}
      </section>
    </div>
  );
}
