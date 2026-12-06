import { Mail, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { openWhatsApp } from "../utils/whatsapp";

const collections = [
  { label: "PARA ELLA", to: "/para-ella" },
  { label: "PARA ÉL", to: "/para-el" },
  { label: "LENCERÍA", to: "/lenceria" },
  { label: "JUGUETES", to: "/juguetes" },
  { label: "COSMÉTICA ERÓTICA", to: "/cosmetica-erotica" },
  { label: "BDSM", to: "/bdsm" },
  { label: "OFERTAS", to: "/ofertas" },
];

function Footer() {
  return (
    <footer className="site-footer">
      <section className="footer-newsletter" aria-labelledby="newsletter-title">
        <div className="footer-newsletter-icon" aria-hidden="true">
          <Mail size={38} strokeWidth={1.5} />
        </div>
        <div className="footer-newsletter-copy">
          <h2 id="newsletter-title">Suscríbete a nuestro newsletter</h2>
          <p>Recibe novedades, promociones y descuentos exclusivos.</p>
        </div>
        <form
          className="footer-newsletter-form"
          onSubmit={(event) => event.preventDefault()}
        >
          <input type="email" placeholder="Ingresa tu correo electrónico" aria-label="Correo electrónico" required />
          <button type="submit">Suscribirme</button>
        </form>
      </section>

      <div className="footer-main">
        <section className="footer-brand" data-reveal>
          <Link className="footer-logo" to="/">
            Osad<span>ía</span><b>♥</b>
          </Link>
          <p>Tu placer, sin límites. Una experiencia íntima, segura y discreta.</p>
          <div className="footer-socials" aria-label="Redes sociales">
            <a href="#instagram" aria-label="Instagram">ig</a>
            <a href="#tiktok" aria-label="TikTok">tk</a>
            <a href="#facebook" aria-label="Facebook">f</a>
            <a href="#youtube" aria-label="YouTube">▶</a>
          </div>
        </section>

        <nav className="footer-column" data-reveal aria-label="Colecciones">
          <h2>Colecciones</h2>
          {collections.map((collection) => (
            <Link key={collection.to} to={collection.to}>
              {collection.label}
            </Link>
          ))}
        </nav>

        <section className="footer-column" data-reveal>
          <h2>Información</h2>
          <Link to="/sobre-nosotros">SOBRE NUESTRA TIENDA</Link>
          <Link to="/envios-discretos">ENVÍOS DISCRETOS</Link>
          <Link to="/metodos-de-pago">MÉTODOS DE PAGO</Link>
          <Link to="/privacidad-y-seguridad">PRIVACIDAD Y SEGURIDAD</Link>
          <Link to="/mi-cuenta">MI CUENTA</Link>
          <a
            href="#atencion-personalizada"
            onClick={(event) => {
              event.preventDefault();
              openWhatsApp();
            }}
          >
            ATENCIÓN PERSONALIZADA
          </a>
        </section>

        <section className="footer-member" data-reveal>
          <h2>Mantente en contacto</h2>
          <p>
            Síguenos en nuestras redes y no te pierdas nuestras novedades.
          </p>
          <a href="#atencion-personalizada" onClick={(event) => { event.preventDefault(); openWhatsApp(); }}>
            Atención personalizada
          </a>
          <span className="footer-member-note"><ShieldCheck size={15} /> Compra segura y discreta</span>
        </section>
      </div>

      <div className="footer-legal" data-reveal>
        <span>© {new Date().getFullYear()} Osadía. Todos los derechos reservados.</span>
        <span>Solo para mayores de 18 años</span>
      </div>
    </footer>
  );
}

export default Footer;
