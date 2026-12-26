import { Link } from "react-router-dom";
import PolicyPage, { PolicySection } from "../../components/PolicyPage";
import { businessInfo } from "../../data/businessInfo";
import { whatsappNumber, whatsappUrl } from "../../utils/whatsapp";

const sections = [
  { id: "responsable", title: "Quién cuida tus datos" },
  { id: "datos", title: "Qué datos pedimos y para qué" },
  { id: "compra-privada", title: "Tu compra es privada" },
  { id: "terceros", title: "Con quién los compartimos" },
  { id: "conservacion", title: "Cuánto tiempo los guardamos" },
  { id: "derechos", title: "Tus derechos" },
  { id: "edad-y-cambios", title: "Mayoría de edad y cambios" },
];

const collected = [
  { when: "Al comprar", data: "Nombre, teléfono, correo, dirección de entrega y los productos que eliges.", purpose: "Cobrar, preparar y entregar tu pedido, y avisarte si hay algún problema." },
  { when: "Al crear una cuenta", data: "Nombre, correo y contraseña. Si entras con Google, tu nombre, correo y foto de perfil.", purpose: "Reconocerte cuando inicias sesión y ayudarte a recuperar el acceso." },
  { when: "Al escribirnos", data: "Tu número o correo y lo que nos cuentes en el mensaje.", purpose: "Responder tu consulta." },
  { when: "Al usar el Libro de Reclamaciones", data: "Nombre, documento de identidad, domicilio, teléfono, correo y lo que cuentes en la hoja.", purpose: "Atender tu reclamo o queja y cumplir la norma de protección al consumidor." },
  { when: "Al navegar", data: "Tu carrito, tus favoritos y tus preferencias, guardados en tu navegador.", purpose: "Que la tienda los recuerde en tu próxima visita." },
];

const deadlines = [
  { right: "Información", text: "Saber para qué usamos tus datos y quién los recibe.", days: "8 días hábiles" },
  { right: "Acceso", text: "Pedir una copia de los datos que tenemos sobre ti.", days: "20 días hábiles" },
  { right: "Rectificación", text: "Corregir o actualizar datos equivocados o incompletos.", days: "10 días hábiles" },
  { right: "Cancelación", text: "Pedir que los eliminemos cuando ya no hagan falta.", days: "10 días hábiles" },
  { right: "Oposición", text: "Negarte a un uso concreto de tus datos.", days: "10 días hábiles" },
];

function Field({ value, label }) {
  return value || <mark className="policy-pending">Pendiente: {label}</mark>;
}

function ContactEmail() {
  const { privacyEmail } = businessInfo;
  return privacyEmail ? <a href={`mailto:${privacyEmail}`}>{privacyEmail}</a> : <Field label="correo" />;
}

export default function PrivacySecurity() {
  return (
    <PolicyPage title="Política de privacidad" sections={sections}>
      <section className="policy-summary" aria-labelledby="resumen-titulo">
        <h2 id="resumen-titulo">Lo esencial</h2>
        <ul>
          <li>Pedimos solo los datos necesarios para vender, entregar y atender tu cuenta.</li>
          <li>No vendemos tus datos ni los usamos para enviarte publicidad.</li>
          <li>No vemos ni guardamos los datos de tu tarjeta. El pago lo procesa Mercado Pago.</li>
          <li>Puedes pedir una copia de tus datos, corregirlos o solicitar que los eliminemos.</li>
        </ul>
      </section>

      <PolicySection id="responsable" title="Quién cuida tus datos">
        <p>Osadía es la tienda responsable de los datos personales que nos entregas. Los guardamos en nuestra base de datos de clientes y pedidos.</p>
        <dl className="policy-facts">
          <div><dt>Responsable</dt><dd><Field value={businessInfo.legalName} label="nombre o razón social" /></dd></div>
          <div><dt>RUC</dt><dd><Field value={businessInfo.ruc} label="RUC" /></dd></div>
          <div><dt>Domicilio</dt><dd><Field value={businessInfo.address} label="domicilio" /></dd></div>
          <div><dt>Correo</dt><dd><ContactEmail /></dd></div>
          <div>
            <dt>WhatsApp</dt>
            <dd>{whatsappUrl ? <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">+{whatsappNumber}</a> : <Field label="número de WhatsApp" />}</dd>
          </div>
        </dl>
      </PolicySection>

      <PolicySection id="datos" title="Qué datos pedimos y para qué">
        <table className="policy-table">
          <thead><tr><th scope="col">Cuándo</th><th scope="col">Qué datos</th><th scope="col">Para qué</th></tr></thead>
          <tbody>
            {collected.map(({ when, data, purpose }) => (
              <tr key={when}><th scope="row">{when}</th><td data-label="Qué datos">{data}</td><td data-label="Para qué">{purpose}</td></tr>
            ))}
          </tbody>
        </table>
        <p>Los campos obligatorios del pago son los que necesitamos para entregar. Si prefieres no darlos, no podremos procesar el pedido, pero puedes recorrer la tienda sin cuenta y sin identificarte.</p>
        <p>El detalle de lo que se guarda en tu navegador está en la <Link to="/cookies">Política de cookies</Link>.</p>
      </PolicySection>

      <PolicySection id="compra-privada" title="Tu compra es privada">
        <p>Lo que compras aquí puede revelar algo de tu vida íntima. La ley peruana protege de forma especial la información sobre la vida sexual, y por eso tratamos tu pedido con más cuidado:</p>
        <ul>
          <li>Usamos la lista de productos solo para cobrar, preparar y entregar tu compra.</li>
          <li>No la usamos para crear un perfil sobre tus gustos ni para sacar conclusiones sobre ti.</li>
          <li>Al pagar te pedimos aceptar esta política de forma expresa. Puedes retirar esa aceptación cuando quieras.</li>
        </ul>
        <p>Ten en cuenta que el cobro puede aparecer como “OSADIA” en el estado de cuenta de tu tarjeta, y que Mercado Pago recibe el nombre de los productos para mostrarte el detalle del pago.</p>
      </PolicySection>

      <PolicySection id="terceros" title="Con quién los compartimos">
        <p>Compartimos solo lo que cada empresa necesita para hacer su parte:</p>
        <dl className="policy-facts">
          <div><dt>Mercado Pago</dt><dd>Recibe tu nombre, tu correo, tu celular, tu dirección de entrega, los productos y el total para procesar el pago y prevenir fraudes.</dd></div>
          <div><dt>Supabase</dt><dd>Aloja la base de datos donde se guardan las cuentas y los pedidos.</dd></div>
          <div><dt>Entrega</dt><dd><Field value={businessInfo.courier} label="courier o repartidor" />. Recibe tu nombre, tu teléfono y tu dirección.</dd></div>
          <div><dt>Google</dt><dd>Confirma tu identidad si entras con su cuenta y entrega el tipo de letra de la tienda, para lo cual recibe tu dirección IP.</dd></div>
          <div><dt>WhatsApp</dt><dd>Interviene solo si decides escribirnos por ese medio.</dd></div>
        </dl>
        <p>Algunos de estos servicios guardan información fuera del Perú. Nuestra base de datos está en: <Field value={businessInfo.storageCountry} label="país" />.</p>
        <p>También entregaremos datos si una autoridad competente los pide conforme a ley.</p>
      </PolicySection>

      <PolicySection id="conservacion" title="Cuánto tiempo los guardamos">
        <dl className="policy-facts">
          <div><dt>Pedidos</dt><dd><Field value={businessInfo.orderRetention} label="plazo" /></dd></div>
          <div><dt>Cuenta</dt><dd>Hasta que nos pidas eliminarla.</dd></div>
          <div><dt>Libro de Reclamaciones</dt><dd>Al menos 2 años desde el registro, como exige la norma.</dd></div>
          <div><dt>Navegador</dt><dd>Hasta que borres los datos del sitio en tu navegador.</dd></div>
        </dl>
        <p>Si pides eliminar tu cuenta, conservaremos los datos de tus compras que la ley nos obligue a guardar.</p>
      </PolicySection>

      <PolicySection id="derechos" title="Tus derechos">
        <p>La Ley N.° 29733 te permite decidir sobre tus datos. Atender tu solicitud no tiene costo, y este es el plazo máximo para responderte:</p>
        <dl className="policy-rights">
          {deadlines.map(({ right, text, days }) => (
            <div key={right}><dt>{right}</dt><dd>{text}</dd><dd className="policy-deadline">{days}</dd></div>
          ))}
        </dl>
        <p>Salvo en el derecho de información, el plazo puede ampliarse una sola vez, por el mismo tiempo, si lo justificamos.</p>

        <h3>Cómo pedirlo</h3>
        <ol>
          <li>Escribe a <ContactEmail /> e indica qué derecho quieres ejercer y sobre qué datos.</li>
          <li>Incluye tu nombre completo, una copia de tu DNI o documento equivalente, la fecha, tu firma y el correo o la dirección donde quieres la respuesta.</li>
          <li>Te responderemos dentro del plazo. Si falta algo, te lo diremos para que puedas completarlo.</li>
        </ol>
        <p>También puedes retirar tu consentimiento en cualquier momento por el mismo medio, sin explicar el motivo. Lo haremos efectivo en un máximo de 10 días hábiles.</p>
        <p>Si no respondemos o no estás de acuerdo con la respuesta, puedes reclamar ante la Autoridad Nacional de Protección de Datos Personales. <a href="https://www.gob.pe/9270-que-son-los-derechos-arco" target="_blank" rel="noreferrer">Más sobre estos derechos en gob.pe</a>.</p>
      </PolicySection>

      <PolicySection id="edad-y-cambios" title="Mayoría de edad y cambios">
        <p>La tienda es solo para mayores de 18 años y no pedimos datos de menores a sabiendas. Si crees que un menor nos dio los suyos, escríbenos y los eliminaremos.</p>
        <p>Si cambiamos esta política, publicaremos aquí la nueva versión con su fecha. Si el cambio implica usar tus datos para algo distinto, te pediremos permiso antes.</p>
      </PolicySection>
    </PolicyPage>
  );
}
