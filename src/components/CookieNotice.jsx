import { useState } from "react";
import { Link } from "react-router-dom";

const STORAGE_KEY = "osadia-cookies-notice";

function wasSeen() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "seen";
  } catch {
    return false;
  }
}

// Aviso informativo: la tienda solo guarda datos necesarios, sin analítica ni
// publicidad. Si algún día se añaden, hay que pedir permiso antes de cargarlas.
export default function CookieNotice() {
  const [seen, setSeen] = useState(wasSeen);

  if (seen) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "seen");
    } catch {
      // Navegación privada: el aviso volverá a salir en la próxima visita.
    }
    setSeen(true);
  };

  return (
    <aside className="cookie-notice" aria-labelledby="cookie-notice-title">
      <div>
        <h2 id="cookie-notice-title">Cookies en Osadía</h2>
        <p>
          Usamos solo cookies y datos necesarios para que la tienda funcione, como
          tu carrito y tus favoritos. No usamos cookies de publicidad ni de seguimiento.
        </p>
      </div>
      <div className="cookie-notice-actions">
        <button type="button" onClick={dismiss}>Entendido</button>
        <Link to="/cookies">Más información</Link>
      </div>
    </aside>
  );
}
