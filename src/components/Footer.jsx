import { useEffect, useState } from "react";
import { footerLogoUrl } from "../utils/supabase";
import defaultLogo from "../assets/osadia-footer-logo.webp";
import { LockKeyhole } from "lucide-react";
import { Link } from "react-router-dom";
import { openWhatsApp } from "../utils/whatsapp";
import complaintsNotice from "../assets/libro-de-reclamaciones.png";

const collections = [
  { label: "Lencería", to: "/lenceria" },
  { label: "Juguetes", to: "/juguetes" },
  { label: "Cosmética Erótica", to: "/cosmetica-erotica" },
  { label: "Para Él", to: "/para-el" },
  { label: "Para Ella", to: "/para-ella" },
  { label: "Ofertas", to: "/ofertas" },
];

function configuredUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

const instagram = configuredUrl(import.meta.env.VITE_INSTAGRAM_URL);
const tiktok = configuredUrl(import.meta.env.VITE_TIKTOK_URL);
const facebook = configuredUrl(import.meta.env.VITE_FACEBOOK_URL);
const youtube = configuredUrl(import.meta.env.VITE_YOUTUBE_URL);
const terms = configuredUrl(import.meta.env.VITE_TERMS_URL);
const returns = configuredUrl(import.meta.env.VITE_RETURNS_URL);
const hasSocials = Boolean(instagram || tiktok || facebook || youtube);

function SocialIcons() {
  if (!hasSocials) return null;
  return (
    <div className="footer-socials" aria-label="Redes sociales">
      {instagram && <a href={instagram} aria-label="Instagram" target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      </a>}
      {tiktok && <a href={tiktok} aria-label="TikTok" target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
          <path d="M16.5 3h-2.4v11.1a2.6 2.6 0 1 1-2.6-2.6c.3 0 .6 0 .9.1V9.1a5 5 0 1 0 4.1 4.9V8.4a6.4 6.4 0 0 0 3.7 1.2V7.2A4 4 0 0 1 16.5 3Z" />
        </svg>
      </a>}
      {facebook && <a href={facebook} aria-label="Facebook" target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
          <path d="M14 8.5V6.8c0-.8.5-1 1-1h1.8V3h-2.5C11.7 3 11 4.7 11 6.5v2H9v2.9h2V21h3v-9.6h2.4l.4-2.9H14Z" />
        </svg>
      </a>}
      {youtube && <a href={youtube} aria-label="YouTube" target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path d="M21 8.2a2.5 2.5 0 0 0-1.8-1.8C17.6 6 12 6 12 6s-5.6 0-7.2.4A2.5 2.5 0 0 0 3 8.2 26 26 0 0 0 2.6 12a26 26 0 0 0 .4 3.8 2.5 2.5 0 0 0 1.8 1.8C6.4 18 12 18 12 18s5.6 0 7.2-.4a2.5 2.5 0 0 0 1.8-1.8c.3-1.2.4-2.5.4-3.8s-.1-2.6-.4-3.8ZM10 14.7V9.3L14.8 12 10 14.7Z" />
        </svg>
      </a>}
    </div>
  );
}

function Footer() {
  const [logo, setLogo] = useState(defaultLogo);
  useEffect(() => {
    const refresh = () => setLogo(footerLogoUrl() + "?v=" + Date.now());
    window.addEventListener("footer-logo-updated", refresh);
    return () => window.removeEventListener("footer-logo-updated", refresh);
  }, []);
  return (
    <footer className="site-footer">
      <div className={hasSocials ? "footer-main" : "footer-main footer-main--no-socials"}>
        <section className="footer-brand" data-reveal>
          <Link className="footer-logo" to="/">
            <img src={logo} alt="Osadía" onError={() => setLogo(defaultLogo)} />
          </Link>
          <p className="footer-tagline">TU PLACER, SIN LÍMITES</p>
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
          <Link to="/preguntas-frecuentes">Preguntas Frecuentes</Link>
          <Link to="/privacidad-y-seguridad">Políticas de Privacidad</Link>
          <Link to="/cookies">Política de cookies</Link>
          {terms && <a href={terms}>Términos y Condiciones</a>}
          {returns && <a href={returns}>Cambios y Devoluciones</a>}
          <Link to="/envios-discretos">Envíos discretos</Link>
          <Link to="/metodos-de-pago">Métodos de pago</Link>
          <a
            href="#atencion-personalizada"
            onClick={(event) => {
              event.preventDefault();
              openWhatsApp();
            }}
          >
            Contáctanos
          </a>
          <Link className="footer-complaints-book" to="/libro-de-reclamaciones">
            <img src={complaintsNotice} width="793" height="624" alt="Libro de Reclamaciones" loading="lazy" />
          </Link>
        </section>

        {hasSocials && <section className="footer-member" data-reveal>
          <h2>Mantente en contacto</h2>
          <p>
            Síguenos en nuestras redes y no te pierdas nuestras novedades.
          </p>
          <SocialIcons />
        </section>}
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
