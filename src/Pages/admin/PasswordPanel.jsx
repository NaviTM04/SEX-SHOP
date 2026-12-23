import { useState } from "react";
import { supabase } from "../../utils/supabase";

const MIN_LENGTH = 12;
const EMPTY = { current: "", next: "", repeat: "" };

const ERRORS = {
  invalid_credentials: ["current", "La contraseña actual no es correcta."],
  same_password: ["next", "La contraseña nueva debe ser distinta de la actual."],
  weak_password: ["next", "Elige una contraseña más segura."],
  over_request_rate_limit: ["form", "Hiciste varios intentos seguidos. Espera unos minutos y vuelve a probar."],
};

export default function PasswordPanel({ showToast }) {
  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState(null);
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const field = (name, label, autoComplete) => (
    <label className="admin-password-field">
      <span>{label}</span>
      <input
        name={name}
        type={visible ? "text" : "password"}
        value={values[name]}
        onChange={(event) => { setValues((all) => ({ ...all, [name]: event.target.value })); setError(null); }}
        autoComplete={autoComplete}
        aria-invalid={error?.[0] === name || undefined}
        aria-describedby={error?.[0] === name ? "admin-password-error" : undefined}
        required
      />
    </label>
  );

  const submit = async (event) => {
    event.preventDefault();
    if (saving) return;
    if (values.next.length < MIN_LENGTH) return setError(["next", `La contraseña nueva debe tener al menos ${MIN_LENGTH} caracteres.`]);
    if (values.next !== values.repeat) return setError(["repeat", "Las contraseñas nuevas no coinciden."]);
    if (values.next === values.current) return setError(ERRORS.same_password);

    setSaving(true);
    setError(null);
    try {
      const { data } = await supabase.auth.getSession();
      const email = data.session?.user?.email;
      if (!email) throw new Error("Tu sesión terminó. Sal del panel y vuelve a entrar.");

      // Se pide la actual para que nadie la cambie desde un panel que quedó abierto.
      const check = await supabase.auth.signInWithPassword({ email, password: values.current });
      if (check.error) throw check.error;
      const update = await supabase.auth.updateUser({ password: values.next });
      if (update.error) throw update.error;

      setValues(EMPTY);
      setVisible(false);
      const others = await supabase.auth.signOut({ scope: "others" });
      showToast({
        title: "Contraseña actualizada",
        message: others.error ? "No se pudieron cerrar las sesiones de otros dispositivos." : "Cerramos la sesión en tus otros dispositivos.",
        type: "success",
      });
    } catch (failure) {
      setError(ERRORS[failure.code] || ["form", failure.code ? "No se pudo cambiar la contraseña. Inténtalo de nuevo." : failure.message]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="panel-box admin-password">
      <div>
        <h2>Cambiar contraseña</h2>
        <p>Usa al menos {MIN_LENGTH} caracteres y no la repitas en otros sitios. Al guardarla se cierra la sesión en tus otros dispositivos.</p>
      </div>
      <form onSubmit={submit}>
        {field("current", "Contraseña actual", "current-password")}
        {field("next", "Contraseña nueva", "new-password")}
        {field("repeat", "Repite la contraseña nueva", "new-password")}
        <label className="admin-password-show">
          <input type="checkbox" checked={visible} onChange={() => setVisible(!visible)} />
          Mostrar contraseñas
        </label>
        {error && <p id="admin-password-error" className="admin-password-error" role="alert">{error[1]}</p>}
        <button type="submit" className="panel-btn" disabled={saving}>{saving ? "Guardando…" : "Cambiar contraseña"}</button>
      </form>
    </section>
  );
}
