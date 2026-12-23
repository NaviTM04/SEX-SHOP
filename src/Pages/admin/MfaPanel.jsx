import { useEffect, useState } from "react";
import { supabase } from "../../utils/supabase";
import { MFA_ERRORS, verifiedFactor, verifyMfaCode } from "../../utils/mfa";

export default function MfaPanel({ showToast }) {
  const [state, setState] = useState("loading");
  const [setup, setSetup] = useState(null);
  const [factor, setFactor] = useState(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    verifiedFactor().then(
      (found) => { setFactor(found || null); setState(found ? "on" : "off"); },
      () => setState("unknown"),
    );
  }, []);

  const run = async (action) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (failure) {
      setError(MFA_ERRORS[failure.code] || "No se pudo completar. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  };

  const start = () => run(async () => {
    // Un intento a medias dejaría ocupado el lugar de la app.
    const { data: list, error: listError } = await supabase.auth.mfa.listFactors();
    if (listError) throw listError;
    for (const old of list.all.filter((item) => item.status === "unverified")) {
      await supabase.auth.mfa.unenroll({ factorId: old.id });
    }
    const { data, error: enrollError } = await supabase.auth.mfa.enroll({ factorType: "totp", issuer: "Osadía" });
    if (enrollError) throw enrollError;
    setSetup(data);
    setState("setup");
  });

  const confirm = (event) => {
    event.preventDefault();
    run(async () => {
      await verifyMfaCode(setup.id, code);
      setFactor({ id: setup.id });
      setSetup(null);
      setCode("");
      setState("on");
      showToast({ title: "Verificación en dos pasos activada", message: "La próxima vez te pediremos el código de tu celular.", type: "success" });
    });
  };

  const turnOff = () => {
    if (!window.confirm("¿Desactivar la verificación en dos pasos? Bastará con la contraseña para entrar al panel.")) return;
    run(async () => {
      const { error: removeError } = await supabase.auth.mfa.unenroll({ factorId: factor.id });
      if (removeError) throw removeError;
      setFactor(null);
      setState("off");
      showToast({ title: "Verificación en dos pasos desactivada", type: "info" });
    });
  };

  return (
    <section className="panel-box admin-password admin-mfa">
      <div>
        <h2>Verificación en dos pasos</h2>
        <p>Además de la contraseña, pide un código de tu celular. Así nadie entra solo con la contraseña robada.</p>
      </div>
      <div className="admin-mfa-body">
        {state === "loading" && <p>Comprobando…</p>}
        {state === "unknown" && <p role="alert">No se pudo comprobar. Recarga la página.</p>}
        {state === "off" && (
          <>
            <p><strong>Está desactivada.</strong> Necesitas una app como Google Authenticator en tu celular.</p>
            <button type="button" className="panel-btn" disabled={busy} onClick={start}>{busy ? "Preparando…" : "Activar"}</button>
          </>
        )}
        {state === "setup" && (
          <form onSubmit={confirm}>
            <p>Escanea este código con la app. Si no puedes, escribe la clave a mano.</p>
            <img src={setup.totp.qr_code} alt="Código QR para vincular tu app" width="190" height="190" />
            <code>{setup.totp.secret}</code>
            <label className="admin-password-field">
              <span>Código de 6 números que muestra la app</span>
              <input value={code} onChange={(event) => { setCode(event.target.value.replace(/\D/g, "")); setError(""); }} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
            </label>
            <button type="submit" className="panel-btn" disabled={busy}>{busy ? "Comprobando…" : "Confirmar código"}</button>
          </form>
        )}
        {state === "on" && (
          <>
            <p><strong>Está activada.</strong> Si pierdes el celular, se quita desde Supabase, en los datos de tu usuario.</p>
            <button type="button" className="panel-btn is-quiet" disabled={busy} onClick={turnOff}>Desactivar</button>
          </>
        )}
        {error && <p className="admin-password-error" role="alert">{error}</p>}
      </div>
    </section>
  );
}
