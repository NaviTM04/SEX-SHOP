import { Component } from "react";
import "./PageErrorBoundary.css";

// Si una página no carga, el resto de la tienda sigue en pie.
export default class PageErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(previous) {
    if (this.state.failed && previous.path !== this.props.path) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    if (document.documentElement.dataset.repairing) return <div className="route-loading" role="status">Cargando experiencia…</div>;
    return (
      <section className="page-error" role="alert">
        <h1>No pudimos cargar esta página</h1>
        <p>Revisa tu conexión y vuelve a intentarlo. Tu carrito sigue guardado.</p>
        <button type="button" onClick={() => window.location.reload()}>Volver a intentar</button>
      </section>
    );
  }
}
