import { Link } from "react-router-dom";
import PolicyPage, { PolicySection } from "./PolicyPage";

const sections = [
  { id: "que-son", title: "Qué son" },
  { id: "que-guardamos", title: "Qué guardamos" },
  { id: "otras-empresas", title: "Servicios de otras empresas" },
  { id: "equipo-compartido", title: "Si compartes tu equipo" },
  { id: "como-borrarlo", title: "Cómo borrarlo" },
  { id: "cambios", title: "Cambios y consultas" },
];

const stored = [
  { name: "Carrito y favoritos", purpose: "Que los productos que eliges sigan ahí cuando vuelvas.", duration: "Hasta que los quites o borres los datos del sitio." },
  { name: "Mayoría de edad", purpose: "Recordar que confirmaste tener 18 años o más.", duration: "Hasta que borres los datos del sitio." },
  { name: "Preferencias", purpose: "Mantener el modo claro u oscuro y no repetir el aviso de cookies.", duration: "Hasta que borres los datos del sitio." },
  { name: "Sesión", purpose: "Reconocerte al entrar a tu cuenta o al hacer un pedido.", duration: "Hasta que cierres sesión o borres los datos del sitio." },
  { name: "Copia del catálogo", purpose: "Mostrar los productos más rápido.", duration: "Se actualiza en cada visita, hasta que borres los datos del sitio." },
  { name: "Productos vistos y pago en curso", purpose: "Abrir la ficha de cada producto y mostrarte el resultado de tu pago.", duration: "Hasta que cierres la pestaña." },
];

export default function CookiesPage() {
  return (
    <PolicyPage title="Política de cookies" sections={sections}>
      <section className="policy-summary" aria-labelledby="resumen-titulo">
        <h2 id="resumen-titulo">Lo esencial</h2>
        <ul>
          <li>Guardamos solo lo necesario para que la tienda funcione.</li>
          <li>No usamos cookies de publicidad ni de seguimiento, ni medimos tus visitas.</li>
          <li>Tu carrito y tus favoritos quedan en tu navegador.</li>
          <li>Puedes borrarlo todo cuando quieras.</li>
        </ul>
      </section>

      <PolicySection id="que-son" title="Qué son">
        <p>Una cookie es un archivo pequeño que un sitio deja en tu navegador para recordar algo. El almacenamiento del navegador cumple una función parecida, pero su contenido no se envía solo en cada visita.</p>
        <p>Osadía usa ese almacenamiento y no crea cookies propias. Aquí explicamos ambas cosas porque para ti el efecto es el mismo: queda información guardada en tu equipo.</p>
      </PolicySection>

      <PolicySection id="que-guardamos" title="Qué guardamos">
        <table className="policy-table">
          <thead><tr><th scope="col">Qué</th><th scope="col">Para qué</th><th scope="col">Cuánto dura</th></tr></thead>
          <tbody>
            {stored.map(({ name, purpose, duration }) => (
              <tr key={name}><th scope="row">{name}</th><td data-label="Para qué">{purpose}</td><td data-label="Cuánto dura">{duration}</td></tr>
            ))}
          </tbody>
        </table>
        <p>Como todo es necesario para comprar, no te pedimos elegir qué aceptar. Si algún día sumamos cookies de medición o publicidad, te pediremos permiso antes de activarlas.</p>
      </PolicySection>

      <PolicySection id="otras-empresas" title="Servicios de otras empresas">
        <dl className="policy-facts">
          <div><dt>Supabase</dt><dd>Aloja la base de datos de la tienda. Puede dejar una cookie técnica, llamada __cf_bm, que distingue a las personas de los programas automáticos y dura unos 30 minutos.</dd></div>
          <div><dt>Mercado Pago</dt><dd>Al pagar te llevamos a su página, que usa sus propias cookies.</dd></div>
          <div><dt>Google</dt><dd>Entrega el tipo de letra de la tienda y recibe tu dirección IP. Si entras con tu cuenta de Google, su página usa sus propias cookies.</dd></div>
          <div><dt>WhatsApp</dt><dd>Se abre solo si tocas el botón para escribirnos, y allí aplica su propia política.</dd></div>
        </dl>
      </PolicySection>

      <PolicySection id="equipo-compartido" title="Si compartes tu equipo">
        <p>Quien use el mismo navegador podría ver tu carrito, tus favoritos y las páginas que visitaste. Para evitarlo:</p>
        <ul>
          <li>Navega en una ventana privada o de incógnito. Al cerrarla se borra lo que guardó la tienda.</li>
          <li>Si usaste una ventana normal, cierra sesión, borra los datos del sitio y elimina la tienda de tu historial.</li>
        </ul>
      </PolicySection>

      <PolicySection id="como-borrarlo" title="Cómo borrarlo">
        <p>Se hace desde la configuración de tu navegador. Los nombres pueden variar un poco según la versión:</p>
        <dl className="policy-facts">
          <div><dt>Chrome</dt><dd>Configuración, Privacidad y seguridad, Cookies de terceros, Ver todos los datos y permisos de sitios.</dd></div>
          <div><dt>Edge</dt><dd>Configuración, Cookies y permisos del sitio, Administrar y eliminar cookies y datos del sitio.</dd></div>
          <div><dt>Firefox</dt><dd>Ajustes, Privacidad y seguridad, Cookies y datos del sitio, Administrar datos.</dd></div>
          <div><dt>Safari en iPhone</dt><dd>Ajustes, Safari, Avanzado, Datos de sitios web.</dd></div>
        </dl>
        <p>Busca esta tienda en la lista y elimínala. Se vaciarán tu carrito y tus favoritos, se cerrará tu sesión y volverás a ver el aviso de mayoría de edad. Tus pedidos ya hechos no se borran.</p>
        <p>También puedes bloquear el almacenamiento, pero entonces algunas partes de la tienda, como el carrito o el pago, podrían no funcionar.</p>
      </PolicySection>

      <PolicySection id="cambios" title="Cambios y consultas">
        <p>Si cambia lo que guardamos, actualizaremos esta página y su fecha.</p>
        <p>Para saber qué hacemos con los datos de tus pedidos, cómo contactarnos o cómo ejercer tus derechos, lee la <Link to="/privacidad-y-seguridad">Política de privacidad</Link>.</p>
      </PolicySection>
    </PolicyPage>
  );
}
