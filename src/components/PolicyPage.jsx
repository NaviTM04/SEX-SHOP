import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { businessInfo } from "../data/businessInfo";

// Altura, bajo el encabezado fijo, donde empieza la sección que se está leyendo.
const READING_LINE = 200;

function PolicyIndex({ sections }) {
  const [isOpen, setIsOpen] = useState(false);
  const [current, setCurrent] = useState(sections[0].id);

  useEffect(() => {
    const update = () => {
      const top = (id) => document.getElementById(id).getBoundingClientRect().top;
      const passed = sections.filter(({ id }) => top(id) <= READING_LINE);
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      // Al final de la página las últimas secciones ya no llegan arriba: vale la que se eligió en el índice.
      const chosen = atEnd && sections.find(({ id }) => `#${id}` === window.location.hash && top(id) > 0);
      const last = atEnd ? sections.at(-1) : passed.at(-1);
      setCurrent((chosen || last || sections[0]).id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("hashchange", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("hashchange", update);
    };
  }, [sections]);

  return (
    <nav className="policy-index" aria-label="Contenido de la política">
      <button type="button" aria-expanded={isOpen} aria-controls="policy-index-list" onClick={() => setIsOpen(!isOpen)}>
        En esta página <ChevronDown size={18} aria-hidden="true" />
      </button>
      <ul id="policy-index-list" className={isOpen ? "is-open" : undefined}>
        {sections.map(({ id, title }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={current === id ? "location" : undefined} onClick={() => setIsOpen(false)}>{title}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function PolicySection({ id, title, children }) {
  return (
    <section id={id} className="policy-section" data-reveal aria-labelledby={`${id}-titulo`}>
      <h2 id={`${id}-titulo`}>{title}</h2>
      {children}
    </section>
  );
}

// Estructura común de las políticas: título, índice y texto. "sections" debe
// llevar los mismos id que las PolicySection que recibe dentro.
export default function PolicyPage({ title, sections, children }) {
  return (
    <div className="policy-page">
      <header className="policy-header">
        <h1>{title}</h1>
        <p>Actualizada el {businessInfo.policyUpdated}</p>
      </header>

      <div className="policy-layout">
        <PolicyIndex sections={sections} />
        <div className="policy-body">{children}</div>
      </div>
    </div>
  );
}
