import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../utils/supabase";
import { isVisibleOrder, orderDate, orderProgress } from "../../utils/orderProgress";
import OrderRoute from "../../components/OrderRoute";
import "./TrackOrder.css";

const PROBLEMS = {
  missing: ["No encontramos ese pedido", "Revisa que el correo sea el mismo de la compra y que el código esté completo."],
  limit: ["Hiciste muchas consultas seguidas", "Espera una hora y vuelve a intentarlo."],
  failed: ["No pudimos consultar tu pedido", "Revisa tu conexión y vuelve a intentarlo."],
};

function TrackedOrder({ order }) {
  const progress = orderProgress(order);
  return (
    <article className="track-order">
      <h2 className={progress.tone ? `is-${progress.tone}` : undefined}>{progress.label}</h2>
      {progress.text && <p>{progress.text}</p>}
      {progress.step && <OrderRoute step={progress.step} />}
      <p className="track-ref">Pedido <b>{order.id}</b> del {orderDate(order.created_at)}</p>
    </article>
  );
}

// Seguimiento sin cuenta. Muestra solo el avance: ni productos, ni montos, ni dirección.
export default function TrackOrder() {
  const [nearby, setNearby] = useState([]);
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [found, setFound] = useState(null);
  const [problem, setProblem] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  // Quien compró en este equipo conserva su sesión anónima: ve sus pedidos sin escribir el código.
  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    (async () => {
      const { data: auth } = await supabase.auth.getSession();
      const user = auth.session?.user;
      if (!user) return;
      const { data } = await supabase
        .from("orders")
        .select("id, status, payment_status, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(10);
      if (active) setNearby((data || []).filter(isVisibleOrder));
    })().catch(() => {
      // Sin conexión queda la búsqueda por código.
    });
    return () => { active = false; };
  }, []);

  const search = async (event) => {
    event.preventDefault();
    if (isSearching) return;
    setIsSearching(true);
    setFound(null);
    setProblem("");
    const { data, error, status } = supabase
      ? await supabase.rpc("track_order", { p_code: code.replace(/[#\s]/g, ""), p_email: email.trim() })
      : { error: true };
    if (error) setProblem(status === 429 ? "limit" : "failed");
    else if (data) setFound(data);
    else setProblem("missing");
    setIsSearching(false);
  };

  return (
    <section className="track">
      <h1>Sigue tu pedido</h1>
      {nearby.length > 0 && (
        <div className="track-nearby">
          <p>{nearby.length === 1 ? "Este es el pedido que hiciste" : "Estos son los pedidos que hiciste"} desde este equipo.</p>
          {nearby.map((order) => <TrackedOrder key={order.id} order={order} />)}
        </div>
      )}

      <form onSubmit={search}>
        {nearby.length > 0 ? <h2>¿Buscas otro pedido?</h2> : <p>Escribe el correo de tu compra y el código que te dimos al pagar.</p>}
        <label>
          <span>Correo de la compra</span>
          <input type="email" autoComplete="email" maxLength={160} value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label>
          <span>Código o número de operación</span>
          <input value={code} onChange={(event) => setCode(event.target.value)} placeholder="SS-1A2B3C4D" autoComplete="off" autoCapitalize="characters" spellCheck="false" maxLength={40} required />
        </label>
        <button type="submit" disabled={isSearching}>{isSearching ? "Buscando…" : "Ver mi pedido"}</button>
      </form>

      <div className="track-result" aria-live="polite">
        {found && <TrackedOrder order={found} />}
        {problem && <div className="track-problem"><h2>{PROBLEMS[problem][0]}</h2><p>{PROBLEMS[problem][1]}</p></div>}
      </div>

      <div className="track-help">
        <h2>¿Perdiste el código?</h2>
        <ul>
          <li>Usa el <b>número de operación</b> del correo que te envió Mercado Pago al pagar.</li>
          <li><Link to="/mi-cuenta">Entra con Google</Link> con el mismo correo de la compra y verás el pedido en tu cuenta.</li>
        </ul>
      </div>
    </section>
  );
}
