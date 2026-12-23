import { useCallback, useEffect, useState } from "react";
import { BookOpen, RefreshCw } from "lucide-react";
import { supabase } from "../../utils/supabase";
import { formatClaimDate, responseDeadline } from "../../utils/claims";

// Lo escribe el público: solo se muestra el texto, para que un dato raro no tumbe el panel.
const guardianText = (guardian) => ["name", "address", "phone", "email"].map((key) => guardian[key]).filter((value) => typeof value === "string" && value).join(", ");

function ClaimCard({ claim, onSaved }) {
  const [response, setResponse] = useState(claim.provider_response || "");
  const [status, setStatus] = useState("idle");
  const deadline = responseDeadline(claim.created_at);
  const isLate = !claim.responded_at && deadline < new Date();

  const save = async (event) => {
    event.preventDefault();
    setStatus("saving");
    const changes = { provider_response: response.trim(), responded_at: claim.responded_at || new Date().toISOString() };
    const { data, error } = await supabase.from("claims").update(changes).eq("id", claim.id).select("id");
    if (error || !data?.length) return setStatus("error");
    setStatus("idle");
    onSaved(claim.id, changes);
  };

  return (
    <details className="admin-claim">
      <summary>
        <strong>{claim.code}</strong>
        <span>{claim.type === "reclamo" ? "Reclamo" : "Queja"} de {claim.name}</span>
        <span className={isLate ? "admin-claim-late" : ""}>
          {claim.responded_at ? `Respondido el ${formatClaimDate(claim.responded_at)}` : `${isLate ? "Venció el" : "Responder hasta el"} ${formatClaimDate(deadline)}`}
        </span>
      </summary>
      <dl>
        <div><dt>Contacto</dt><dd><a href={`mailto:${claim.email}`}>{claim.email}</a>, {claim.phone}</dd></div>
        <div><dt>Documento</dt><dd>{claim.document_type} {claim.document_number}</dd></div>
        <div><dt>Domicilio</dt><dd>{claim.address}</dd></div>
        {claim.guardian && <div><dt>Representante</dt><dd>{guardianText(claim.guardian)}</dd></div>}
        <div><dt>{claim.good_type === "producto" ? "Producto" : "Servicio"}</dt><dd>{claim.good_description}</dd></div>
        <div><dt>Monto</dt><dd>{claim.amount === null ? "No indicado" : `S/ ${Number(claim.amount).toFixed(2)}`}</dd></div>
        <div><dt>Qué pasó</dt><dd>{claim.detail}</dd></div>
        <div><dt>Qué pide</dt><dd>{claim.request}</dd></div>
      </dl>
      <form onSubmit={save}>
        <label>Respuesta y acciones adoptadas
          <textarea required rows={4} maxLength={4000} value={response} onChange={(event) => setResponse(event.target.value)} />
        </label>
        <p>Guardar no envía el correo. Escribe primero al cliente y luego registra aquí tu respuesta.</p>
        <button className="panel-btn" disabled={status === "saving"}>{status === "saving" ? "Guardando…" : "Guardar respuesta"}</button>
        {status === "error" && <p role="alert">No se guardó la respuesta. Inténtalo de nuevo.</p>}
      </form>
    </details>
  );
}

export default function ClaimsPanel({ onPending }) {
  const [claims, setClaims] = useState([]);
  const [status, setStatus] = useState("loading");

  const fetchClaims = useCallback(async () => {
    if (!supabase) return setStatus("error");
    const { data, error } = await supabase.from("claims").select("*").order("created_at", { ascending: false });
    if (error) return setStatus("error");
    setClaims(data);
    setStatus("ready");
  }, []);

  useEffect(() => { fetchClaims(); }, [fetchClaims]);
  useEffect(() => { if (status === "ready") onPending(claims.filter((claim) => !claim.responded_at).length); }, [claims, status, onPending]);

  return (
    <>
      <div className="panel-head">
        <div>
          <h1>Libro de Reclamaciones</h1>
          <p>Tienes 15 días hábiles para responder cada hoja.</p>
        </div>
        <button type="button" className="panel-btn is-quiet" onClick={() => { setStatus("loading"); fetchClaims(); }} disabled={status === "loading"}>
          <RefreshCw size={17} className={status === "loading" ? "spin" : ""} /> Actualizar
        </button>
      </div>
      {status === "error" && <div className="panel-empty"><strong>No se pudieron cargar las hojas</strong><p>Revisa tu conexión y pulsa «Actualizar».</p></div>}
      {status === "ready" && !claims.length && <div className="panel-empty"><BookOpen size={32} /><strong>No tienes reclamos</strong><p>Cuando un cliente registre uno, verás aquí la fecha límite para responder.</p></div>}
      {claims.length > 0 && (
        <div className="panel-claims">
          {claims.map((claim) => (
            <ClaimCard key={claim.id} claim={claim} onSaved={(id, changes) => setClaims((current) => current.map((item) => (item.id === id ? { ...item, ...changes } : item)))} />
          ))}
        </div>
      )}
    </>
  );
}
