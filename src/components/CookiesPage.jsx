const stored = [
  { title: "Carrito y favoritos", text: "Los productos que eliges, para que sigan ahí cuando vuelvas. Se conservan hasta que los quites o borres los datos del navegador." },
  { title: "Tus preferencias", text: "El modo claro u oscuro, tu confirmación de mayoría de edad y si ya viste el aviso de cookies. Se conservan hasta que borres los datos del navegador." },
  { title: "Sesión", text: "Una clave que te identifica al iniciar sesión o hacer un pedido. Se elimina al cerrar sesión o borrar los datos del navegador." },
  { title: "Datos de la visita", text: "Los productos que abriste y el pedido que estás pagando, junto con una copia del catálogo para cargar más rápido. Los de la visita se borran al cerrar la pestaña." },
];

const thirdParties = [
  { title: "Mercado Pago", text: "Al pagar te llevamos a su página, que usa sus propias cookies según su política." },
  { title: "Google Fonts", text: "Nos entrega el tipo de letra de la tienda. Para hacerlo recibe tu dirección IP." },
  { title: "WhatsApp", text: "Solo se abre si tocas el botón para escribirnos. Allí se aplica su propia política." },
];

export default function CookiesPage() {
  return (
    <div className="privacy-page cookies-page">
      <section className="privacy-hero">
        <h1>Política de <em>cookies</em></h1>
        <p>
          Qué guarda la tienda en tu navegador, para qué lo usa y cómo borrarlo.
          No usamos cookies de publicidad ni de seguimiento.
        </p>
      </section>

      <section className="privacy-rights">
        <div className="privacy-rights-intro">
          <h2>Lo que guardamos</h2>
          <p>
            Son datos necesarios para comprar. La mayoría se guarda en el almacenamiento
            del navegador, que cumple una función parecida a la de las cookies.
          </p>
        </div>
        <div className="privacy-rights-list">
          {stored.map((item) => <article key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}
        </div>
      </section>

      <section className="privacy-rights">
        <div className="privacy-rights-intro">
          <h2>Servicios de otras empresas</h2>
          <p>Algunas partes de la tienda dependen de servicios externos.</p>
        </div>
        <div className="privacy-rights-list">
          {thirdParties.map((item) => <article key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}
        </div>
      </section>

      <section className="privacy-rights">
        <div className="privacy-rights-intro">
          <h2>Cómo borrarlo</h2>
        </div>
        <p className="cookies-page-text">
          Abre la configuración de tu navegador, busca “Cookies y datos de sitios” y
          elimina los de esta tienda. Se vaciarán tu carrito y tus favoritos, y se cerrará tu sesión.
        </p>
      </section>
    </div>
  );
}
