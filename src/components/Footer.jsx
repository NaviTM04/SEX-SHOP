import { LockKeyhole, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { openWhatsApp } from "../utils/whatsapp";

const collections = [
  { label: "Lencería", to: "/lenceria" },
  { label: "Juguetes", to: "/juguetes" },
  { label: "Cosmética Erótica", to: "/cosmetica-erotica" },
  { label: "Para Él", to: "/para-el" },
  { label: "Para Ella", to: "/para-ella" },
  { label: "Ofertas", to: "/ofertas" },
];

function SocialIcons() {
  return (
    <div className="footer-socials" aria-label="Redes sociales">
      <a href="#instagram" aria-label="Instagram">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      </a>
      <a href="#tiktok" aria-label="TikTok">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
          <path d="M16.5 3h-2.4v11.1a2.6 2.6 0 1 1-2.6-2.6c.3 0 .6 0 .9.1V9.1a5 5 0 1 0 4.1 4.9V8.4a6.4 6.4 0 0 0 3.7 1.2V7.2A4 4 0 0 1 16.5 3Z" />
        </svg>
      </a>
      <a href="#facebook" aria-label="Facebook">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
          <path d="M14 8.5V6.8c0-.8.5-1 1-1h1.8V3h-2.5C11.7 3 11 4.7 11 6.5v2H9v2.9h2V21h3v-9.6h2.4l.4-2.9H14Z" />
        </svg>
      </a>
      <a href="#youtube" aria-label="YouTube">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path d="M21 8.2a2.5 2.5 0 0 0-1.8-1.8C17.6 6 12 6 12 6s-5.6 0-7.2.4A2.5 2.5 0 0 0 3 8.2 26 26 0 0 0 2.6 12a26 26 0 0 0 .4 3.8 2.5 2.5 0 0 0 1.8 1.8C6.4 18 12 18 12 18s5.6 0 7.2-.4a2.5 2.5 0 0 0 1.8-1.8c.3-1.2.4-2.5.4-3.8s-.1-2.6-.4-3.8ZM10 14.7V9.3L14.8 12 10 14.7Z" />
        </svg>
      </a>
    </div>
  );
}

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
          <p className="footer-tagline">TU PLACER, SIN LÍMITES</p>
          <SocialIcons />
        </section>

        <nav className="footer-column" data-reveal aria-label="Categorías">
          <h2>Categorías</h2>
          {collections.map((collection) => (
            <Link key={collection.to} to={collection.to}>
              {collection.label}
            </Link>
          ))}
        </nav>

        <section className="footer-column" data-reveal>
          <h2>Información</h2>
          <Link to="/sobre-nosotros">Preguntas Frecuentes</Link>
          <Link to="/privacidad-y-seguridad">Políticas de Privacidad</Link>
          <Link to="/sobre-nosotros">Términos y Condiciones</Link>
          <Link to="/envios-discretos">Cambios y Devoluciones</Link>
          <a
            href="#atencion-personalizada"
            onClick={(event) => {
              event.preventDefault();
              openWhatsApp();
            }}
          >
            Contáctanos
          </a>
        </section>

        <section className="footer-member" data-reveal>
          <h2>Mantente en contacto</h2>
          <p>
            Síguenos en nuestras redes y no te pierdas nuestras novedades.
          </p>
          <SocialIcons />
        </section>
      </div>

      <div className="footer-legal" data-reveal>
        <span>© {new Date().getFullYear()} Osadía. Todos los derechos reservados.</span>
        <div className="footer-legal-right">
          <span className="footer-member-note"><LockKeyhole size={14} /> Compra segura y discreta</span>
          <div className="footer-pay-badges" aria-label="Medios de pago aceptados">
            <span className="footer-badge footer-badge--visa">VISA</span>
            <span className="footer-badge footer-badge--mc" aria-label="Mastercard"><i /><i /></span>
            <span className="footer-badge footer-badge--amex">AMEX</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
