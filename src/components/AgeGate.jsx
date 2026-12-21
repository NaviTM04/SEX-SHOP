import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "osadia-age-confirmed";

function hasConfirmed() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "yes";
  } catch {
    return false;
  }
}

// Aviso de mayoría de edad: se muestra una sola vez por navegador, cuando
// termina la introducción (`ready`) y con la página borrosa detrás.
export default function AgeGate({ ready, onConfirm }) {
  const [confirmed, setConfirmed] = useState(hasConfirmed);
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (ready && !confirmed && dialog && !dialog.open) dialog.showModal();
  }, [ready, confirmed]);

  useEffect(() => {
    if (ready && confirmed) onConfirm?.();
  }, [ready, confirmed, onConfirm]);

  if (!ready || confirmed) return null;

  const confirm = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "yes");
    } catch {
      // Navegación privada: se volverá a preguntar en la próxima visita.
    }
    dialogRef.current?.close();
    setConfirmed(true);
  };

  return (
    <dialog
      ref={dialogRef}
      className="age-gate"
      data-lenis-prevent
      aria-labelledby="age-gate-title"
      aria-describedby="age-gate-text"
      onCancel={(event) => event.preventDefault()}
      onKeyDown={(event) => { if (event.key === "Escape") event.preventDefault(); }}
    >
      <h2 id="age-gate-title">¿Tienes 18 años o más?</h2>
      <p id="age-gate-text">Osadía vende productos para personas adultas. Confirma tu edad para entrar.</p>
      <div className="age-gate-actions">
        <button type="button" className="age-gate-confirm" onClick={confirm}>Sí, soy mayor de edad</button>
        <a className="age-gate-exit" href="https://www.google.com" rel="noreferrer">No, salir</a>
      </div>
    </dialog>
  );
}
