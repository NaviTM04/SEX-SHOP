import { useEffect, useRef, useState } from "react";
import { Printer } from "lucide-react";
import complaintsNotice from "../../assets/libro-de-reclamaciones.png";
import { businessInfo } from "../../data/businessInfo";
import { formatClaimDate, registerClaim, RESPONSE_DAYS, responseDeadline } from "../../utils/claims";

const emptyClaim = {
  name: "", document_type: "DNI", document_number: "", address: "", phone: "", email: "",
  minor: "no", guardian_name: "", guardian_address: "", guardian_phone: "", guardian_email: "",
  good_type: "producto", good_description: "", amount: "",
  type: "reclamo", detail: "", request: "",
};

const types = [
  { value: "reclamo", label: "Reclamo", text: "No estás conforme con un producto o servicio." },
  { value: "queja", label: "Queja", text: "Te sientes mal por la atención que recibiste." },
];

function ProviderValue({ value, label }) {
  return value || <mark className="policy-pending">Pendiente: {label}</mark>;
}

function SheetHeader({ code, date }) {
  return (
    <header className="claim-sheet-head">
      <div>
        <h2>Hoja de Reclamación</h2>
        <p>N.º <strong>{code || "se asigna al registrar"}</strong></p>
        <p>Fecha: <strong>{formatClaimDate(date)}</strong></p>
      </div>
      <dl>
        <div><dt>Proveedor</dt><dd><ProviderValue value={businessInfo.legalName} label="nombre o razón social" /></dd></div>
        <div><dt>RUC</dt><dd><ProviderValue value={businessInfo.ruc} label="RUC" /></dd></div>
        <div><dt>Domicilio</dt><dd><ProviderValue value={businessInfo.address} label="domicilio" /></dd></div>
      </dl>
    </header>
  );
}

function Field({ label, hint, wide, multiline, ...props }) {
  const Control = multiline ? "textarea" : "input";
  return (
    <label className={wide ? "claim-field claim-field--wide" : "claim-field"}>
      <span>{label}</span>
      <Control {...props} rows={multiline ? 5 : undefined} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

function Choices({ legend, name, value, onChange, options }) {
  return (
    <fieldset className="claim-choices">
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option.value}>
          <input type="radio" name={name} value={option.value} checked={value === option.value} onChange={onChange} />
          <span><strong>{option.label}</strong>{option.text && <small>{option.text}</small>}</span>
        </label>
      ))}
    </fieldset>
  );
}

function ClaimForm({ onRegistered }) {
  const [claim, setClaim] = useState(emptyClaim);
  const [status, setStatus] = useState("idle");
  const requestKey = useRef(null);
  const change = ({ target }) => setClaim((current) => ({ ...current, [target.name]: target.value }));
  const field = (name) => ({ name, value: claim[name], onChange: change });

  const submit = async (event) => {
    event.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    requestKey.current ||= crypto.randomUUID();
    const { minor, guardian_name, guardian_address, guardian_phone, guardian_email, amount, ...rest } = claim;
    const sheet = {
      ...rest,
      amount: amount === "" ? null : Number(amount),
      guardian: minor === "si" ? { name: guardian_name, address: guardian_address, phone: guardian_phone, email: guardian_email } : null,
    };
    try {
      const { code, created_at } = await registerClaim({ ...sheet, request_key: requestKey.current });
      onRegistered({ ...sheet, code, created_at });
    } catch (error) {
      console.error("Libro de Reclamaciones:", error);
      setStatus(error.code === "PT429" ? "limited" : "error");
    }
  };

  return (
    <form className="claim-sheet" onSubmit={submit}>
      <SheetHeader date={new Date()} />

      <section>
        <h3>1. Consumidor que reclama</h3>
        <div className="claim-grid">
          <Field label="Nombre completo" wide required minLength={2} maxLength={160} autoComplete="name" {...field("name")} />
          <label className="claim-field">
            <span>Documento</span>
            <select {...field("document_type")}>
              <option value="DNI">DNI</option>
              <option value="CE">Carné de extranjería</option>
              <option value="Pasaporte">Pasaporte</option>
              <option value="RUC">RUC</option>
            </select>
          </label>
          <Field
            label="Número de documento" required maxLength={20}
            inputMode={claim.document_type === "Pasaporte" ? "text" : "numeric"}
            pattern={{ DNI: "[0-9]{8}", RUC: "[0-9]{11}" }[claim.document_type] || "[A-Za-z0-9]{6,20}"}
            title={{ DNI: "El DNI tiene 8 números.", RUC: "El RUC tiene 11 números." }[claim.document_type] || "Entre 6 y 20 letras o números, sin espacios."}
            {...field("document_number")}
          />
          <Field label="Domicilio" wide required minLength={4} maxLength={300} autoComplete="street-address" {...field("address")} />
          <Field label="Teléfono" type="tel" required minLength={6} maxLength={30} autoComplete="tel" {...field("phone")} />
          <Field label="Correo" type="email" required maxLength={160} autoComplete="email" pattern="[^\s@]+@[^\s@]+\.[^\s@]+" title="Escribe un correo completo, por ejemplo nombre@correo.com." hint="Aquí te enviaremos la respuesta." {...field("email")} />
        </div>
        <Choices legend="¿Quien reclama es menor de edad?" name="minor" value={claim.minor} onChange={change} options={[{ value: "no", label: "No" }, { value: "si", label: "Sí" }]} />
        {claim.minor === "si" && (
          <div className="claim-grid">
            <Field label="Nombre del padre, madre o representante" wide required maxLength={160} {...field("guardian_name")} />
            <Field label="Domicilio del representante" wide required maxLength={300} {...field("guardian_address")} />
            <Field label="Teléfono del representante" type="tel" required maxLength={30} {...field("guardian_phone")} />
            <Field label="Correo del representante" type="email" required maxLength={160} {...field("guardian_email")} />
          </div>
        )}
      </section>

      <section>
        <h3>2. Producto o servicio</h3>
        <Choices legend="¿Sobre qué trata?" name="good_type" value={claim.good_type} onChange={change} options={[{ value: "producto", label: "Producto" }, { value: "servicio", label: "Servicio" }]} />
        <div className="claim-grid">
          <Field label="Descripción" wide required minLength={2} maxLength={500} hint="Basta con el número de pedido, si lo tienes." {...field("good_description")} />
          <Field label="Monto reclamado en soles (opcional)" type="number" inputMode="decimal" min="0" max="99999999" step="0.01" {...field("amount")} />
        </div>
      </section>

      <section>
        <h3>3. Detalle de la reclamación</h3>
        <Choices legend="¿Qué quieres registrar?" name="type" value={claim.type} onChange={change} options={types} />
        <div className="claim-grid">
          <Field label="¿Qué pasó?" wide multiline required minLength={5} maxLength={4000} {...field("detail")} />
          <Field label="¿Qué solución pides?" wide multiline required minLength={2} maxLength={2000} {...field("request")} />
        </div>
      </section>

      <section>
        <h3>4. Acciones adoptadas por el proveedor</h3>
        <p className="claim-reserved">Osadía completa esta parte al responderte.</p>
      </section>

      <footer className="claim-submit">
        <p>Al registrar la hoja confirmas que estás conforme con lo que escribiste. Esto reemplaza tu firma.</p>
        <button type="submit" disabled={status === "sending"}>{status === "sending" ? "Registrando…" : `Registrar ${claim.type}`}</button>
        {status === "limited" && <p className="claim-error" role="alert">Recibimos muchas hojas desde tu conexión. Lo que escribiste sigue aquí: vuelve a intentarlo en una hora.</p>}
        {status === "error" && <p className="claim-error" role="alert">Tu hoja todavía no se registró. Lo que escribiste sigue aquí: revisa tu conexión y vuelve a intentarlo.</p>}
      </footer>
    </form>
  );
}

function RegisteredClaim({ claim, onRestart }) {
  const titleRef = useRef(null);
  useEffect(() => {
    titleRef.current.focus({ preventScroll: true });
    titleRef.current.scrollIntoView({ block: "center" });
  }, []);
  const rows = [
    ["1. Consumidor que reclama", [
      ["Nombre", claim.name], ["Documento", `${claim.document_type} ${claim.document_number}`], ["Domicilio", claim.address],
      ["Teléfono", claim.phone], ["Correo", claim.email],
      claim.guardian && ["Representante", `${claim.guardian.name}, ${claim.guardian.address}, ${claim.guardian.phone}, ${claim.guardian.email}`],
    ]],
    ["2. Producto o servicio", [
      ["Tipo", claim.good_type === "producto" ? "Producto" : "Servicio"], ["Descripción", claim.good_description],
      ["Monto reclamado", claim.amount === null ? "No indicado" : `S/ ${claim.amount.toFixed(2)}`],
    ]],
    ["3. Detalle de la reclamación", [
      ["Tipo", claim.type === "reclamo" ? "Reclamo" : "Queja"], ["Qué pasó", claim.detail], ["Solución pedida", claim.request],
    ]],
    ["4. Acciones adoptadas por el proveedor", [["Respuesta", "Pendiente"]]],
  ];

  return (
    <div className="claim-registered">
      <div className="claim-receipt">
        <h2 ref={titleRef} tabIndex={-1}>Tu {claim.type} quedó {claim.type === "queja" ? "registrada" : "registrado"}</h2>
        <p>Número <strong>{claim.code}</strong>. Te responderemos a {claim.email} a más tardar el {formatClaimDate(responseDeadline(claim.created_at))}.</p>
        <p>Guarda tu copia ahora: por seguridad, no podrás volver a abrirla desde esta página.</p>
        <div>
          <button type="button" onClick={() => window.print()}><Printer size={18} aria-hidden="true" />Imprimir o guardar en PDF</button>
          <button type="button" className="claim-secondary" onClick={onRestart}>Registrar otra hoja</button>
        </div>
      </div>
      <article className="claim-sheet claim-sheet--copy" aria-label="Copia de tu hoja de reclamación">
        <SheetHeader code={claim.code} date={claim.created_at} />
        {rows.map(([title, items]) => (
          <section key={title}>
            <h3>{title}</h3>
            <dl>{items.filter(Boolean).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          </section>
        ))}
        <p className="claim-legal">Presentar esta hoja no impide acudir a otras vías de solución ni es un paso previo obligatorio para denunciar ante el Indecopi. El proveedor debe responder en un plazo máximo de {RESPONSE_DAYS} días hábiles.</p>
      </article>
    </div>
  );
}

export default function ComplaintsBook() {
  const [registered, setRegistered] = useState(null);

  return (
    <div className="claim-page">
      <section className="claim-hero">
        <div data-reveal="left">
          <h1>Cuéntanos qué salió mal.</h1>
          <p>Este es nuestro Libro de Reclamaciones virtual. Usarlo es gratis, y no necesitas tener una cuenta ni haber pagado un pedido.</p>
        </div>
        <img src={complaintsNotice} width="793" height="624" alt="Libro de Reclamaciones" data-reveal="right" />
      </section>

      <div className="claim-layout">
        {registered
          ? <RegisteredClaim claim={registered} onRestart={() => { setRegistered(null); window.scrollTo(0, 0); }} />
          : <ClaimForm onRegistered={setRegistered} />}

        <aside className="claim-next" aria-labelledby="claim-next-title" data-reveal>
          <h2 id="claim-next-title">Qué pasa después</h2>
          <ol>
            <li><strong>Recibes un número</strong>Aparece al registrar la hoja, junto con tu copia para imprimir o guardar.</li>
            <li><strong>Te respondemos por correo</strong>En un máximo de {RESPONSE_DAYS} días hábiles.</li>
            <li><strong>Si no quedas conforme</strong>Puedes acudir al <a href="https://www.gob.pe/532-presentar-reclamos-en-indecopi" target="_blank" rel="noopener noreferrer">Indecopi</a>. No hace falta que esperes nuestra respuesta.</li>
          </ol>
        </aside>
      </div>
    </div>
  );
}
