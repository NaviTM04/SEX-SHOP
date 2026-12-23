import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Clock, LockKeyhole } from "lucide-react";
import { Link } from "react-router-dom";
import { districts, provinces, regions } from "@perucode/ubigeo-peru";
import EmptyBag from "../../components/EmptyBag";
import ReferencePhoto from "../../components/ReferencePhoto";
import { useShop } from "../../context/ShopContext";
import { FREE_SHIPPING_FROM } from "../../utils/shipping";
import { isSupabaseConfigured, supabase } from "../../utils/supabase";
import {
  clearMercadoPagoReturn,
  createMercadoPagoPreference,
  createSimulatedPayment,
  isPaymentSimulation,
  readMercadoPagoReturn,
} from "../../utils/mercadopago";

import yapeLogo from "../../assets/yape-logo.png";
import "./Checkout.css";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  department: "",
  city: "",
  district: "",
  address: "",
  delivery: "delivery",
};

const byName = (list) => [...list].sort((a, b) => a.name.localeCompare(b.name, "es"));
const departments = byName(regions.all());
const money = (amount) => `S/ ${amount.toFixed(2)}`;

// La lista oficial viene en mayúsculas; se muestra "San Martin de Porres" y se guarda el valor original.
const placeName = (name) => name
  .toLocaleLowerCase("es")
  .replace(/(^|[\s-])(\p{L})/gu, (match) => match.toLocaleUpperCase("es"))
  .replace(/ (De|Del|La|Las|Los|El|Y)(?= )/g, (match) => match.toLowerCase());

function Field({ label, hint, wide, ...input }) {
  return (
    <label className={`checkout-field ${wide ? "is-wide" : ""}`}>
      <span>{label}</span>
      <input required {...input} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

function PlaceSelect({ label, places, ...select }) {
  return (
    <label className="checkout-field">
      <span>{label}</span>
      <select required {...select}>
        <option value="">Elige</option>
        {places.map((place) => <option key={place.id} value={place.name}>{placeName(place.name)}</option>)}
      </select>
    </label>
  );
}

export default function Checkout() {
  const { cart, cartTotal, showToast, createOrder, clearCart } = useShop();
  const freeShipping = cartTotal >= FREE_SHIPPING_FROM;
  const shippingLabel = freeShipping ? "Gratis" : "Por confirmar";
  const [form, setForm] = useState(initialForm);
  const [returnInfo] = useState(() => readMercadoPagoReturn());
  const [submitted, setSubmitted] = useState(
    () => returnInfo.status === "approved" || returnInfo.status === "pending" || returnInfo.status === "in_process"
  );
  const [orderReference, setOrderReference] = useState(returnInfo.orderId);
  const [completedPaymentStatus, setCompletedPaymentStatus] = useState(() => {
    if (returnInfo.status === "approved") return "paid";
    if (returnInfo.status === "pending" || returnInfo.status === "in_process") return "processing";
    return "";
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const checkoutAttemptRef = useRef(null);
  const handledReturnRef = useRef(false);

  // Al volver de Mercado Pago, muestra el resultado del pago.
  useEffect(() => {
    if (handledReturnRef.current) return;

    const { status, orderId } = returnInfo;
    if (!status && !orderId) return;

    handledReturnRef.current = true;

    if (orderId) setOrderReference(orderId);

    if (status === "approved") {
      setCompletedPaymentStatus("paid");
      setSubmitted(true);
      clearCart();
      clearMercadoPagoReturn();
      showToast({
        title: "Pago confirmado",
        message: "Mercado Pago aprobó tu pago correctamente.",
        type: "success",
      });
    } else if (status === "pending" || status === "in_process") {
      setCompletedPaymentStatus("processing");
      setSubmitted(true);
      clearCart();
      clearMercadoPagoReturn();
      showToast({
        title: "Pago en proceso",
        message: "Mercado Pago está confirmando el pago. Guarda la referencia de tu pedido.",
        type: "info",
      });
    } else if (status) {
      clearMercadoPagoReturn();
      showToast({
        title: "El pago no se completó",
        message: "No se realizó ningún cobro. Puedes intentarlo nuevamente.",
        type: "error",
      });
    }
  }, [clearCart, returnInfo, showToast]);

  const selectedDepartment = departments.find((item) => item.name === form.department);
  const cities = selectedDepartment
    ? byName(provinces.byRegionId(selectedDepartment.id))
    : [];
  const selectedCity = cities.find((item) => item.name === form.city);
  const availableDistricts = selectedCity
    ? byName(districts.byProvinceId(selectedCity.id))
    : [];

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === "department" ? { city: "", district: "" } : {}),
      ...(name === "city" ? { district: "" } : {}),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const idempotencyKey = checkoutAttemptRef.current || crypto.randomUUID();
      checkoutAttemptRef.current = idempotencyKey;

      const orderPayload = {
        idempotency_key: idempotencyKey,
        customer: {
          name: form.name,
          email: form.email,
          phone: form.phone,
        },
        delivery: form.delivery,
        payment: "mercadopago",
        shipping: {
          department: form.department,
          city: form.city,
          district: form.district,
          address: form.address,
        },
        items: cart.map((product) => ({
          id: product.id,
          name: product.name,
          price: product.price,
          quantity: product.quantity,
          selectedSize: product.selectedSize,
          selectedColor: product.selectedColor,
        })),
      };

      if (isPaymentSimulation) {
        const simulatedPayment = createSimulatedPayment({
          amount: Math.round(cartTotal * 100),
        });
        const savedOrder = await createOrder({
          ...orderPayload,
          total: cartTotal,
          payment_status: "simulated",
          payment_reference: simulatedPayment.reference,
          localOnly: true,
        });

        if (!savedOrder?.id) throw new Error("No se pudo registrar el pedido.");

        setOrderReference(savedOrder.id);
        setCompletedPaymentStatus("simulated");
        setSubmitted(true);
        checkoutAttemptRef.current = null;
        clearCart();
        showToast({
          title: "Simulación completada",
          message: "El pedido se guardó en modo simulación. No se realizó ningún cobro.",
          type: "success",
        });
        return;
      }

      if (!isSupabaseConfigured || !supabase) {
        throw new Error("Configura Supabase antes de habilitar pagos online.");
      }

      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;

      // La compra no requiere que el cliente cree una cuenta. Supabase crea
      // una sesión anónima para asociar el pedido de forma segura y permitir
      // que la Edge Function valide el JWT antes de crear la preferencia.
      if (!sessionData.session) {
        const { data: anonymousData, error: anonymousError } =
          await supabase.auth.signInAnonymously();

        if (anonymousError) {
          if (/anonymous.*disabled/i.test(anonymousError.message)) {
            throw new Error(
              "La compra anónima aún no está habilitada en Supabase. Inténtalo más tarde."
            );
          }

          throw new Error(
            "No se pudo iniciar una sesión segura para tu compra. Inténtalo nuevamente."
          );
        }

        if (!anonymousData.session) {
          throw new Error("No se pudo iniciar una sesión segura para tu compra.");
        }
      }

      const result = await createMercadoPagoPreference({
        supabase,
        order: orderPayload,
      });

      if (result.already_paid) {
        setOrderReference(result.order.id);
        setCompletedPaymentStatus("paid");
        setSubmitted(true);
        checkoutAttemptRef.current = null;
        clearCart();
        showToast({
          title: "Pago confirmado",
          message: "Este pedido ya estaba pagado.",
          type: "success",
        });
        return;
      }

      // El pedido ya quedó creado en estado pendiente. Mercado Pago confirmará
      // el pago mediante su webhook y luego volverá a /checkout.
      window.location.assign(result.init_point);
    } catch (error) {
      showToast({
        title: "No se pudo completar el pedido",
        message: error.message || "Revisa los datos e inténtalo nuevamente.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!cart.length && !submitted) {
    return <section className="checkout-page"><EmptyBag open /></section>;
  }

  if (submitted) {
    const processing = completedPaymentStatus === "processing";
    const [title, message] = {
      paid: ["Pago confirmado", "Tu pago fue confirmado correctamente."],
      processing: ["Pago en proceso", "Mercado Pago está confirmando el pago. Guarda la referencia de tu pedido."],
      simulated: ["Pedido preparado", "La simulación se completó correctamente. No se realizó ningún cobro."],
    }[completedPaymentStatus] ?? ["Pedido preparado", "Hemos preparado tu pedido."];

    return (
      <section className="checkout-page checkout-done">
        <i className={processing ? "is-waiting" : ""} aria-hidden="true">{processing ? <Clock size={38} /> : <Check size={40} />}</i>
        <h1>{title}</h1>
        <p>{message}</p>
        {orderReference && <p className="checkout-code">Referencia de tu pedido<b>{orderReference}</b></p>}
        <Link to="/" className="checkout-go">Volver a la tienda</Link>
      </section>
    );
  }

  const field = (name) => ({ name, value: form[name], onChange: updateField });

  return (
    <section className="checkout-page">
      <Link className="checkout-back" to="/carrito"><ArrowLeft size={18} aria-hidden="true" />Volver al carrito</Link>
      <h1>Finaliza tu compra</h1>

      <form className="checkout-columns" onSubmit={handleSubmit}>
        <div className="checkout-form">
          <section>
            <h2>Tus datos</h2>
            <div className="checkout-fields">
              <Field label="Nombre completo" autoComplete="name" {...field("name")} />
              <Field label="Celular" hint="Para coordinar la entrega" type="tel" inputMode="tel" autoComplete="tel" {...field("phone")} />
              <Field label="Correo electrónico" hint="Para contactarte sobre tu pedido" wide type="email" autoComplete="email" {...field("email")} />
            </div>
          </section>

          <section>
            <h2>¿A dónde lo enviamos?</h2>
            <div className="checkout-fields checkout-fields--places">
              <PlaceSelect label="Departamento" places={departments} {...field("department")} />
              <PlaceSelect label="Provincia" places={cities} disabled={!form.department} {...field("city")} />
              <PlaceSelect label="Distrito" places={availableDistricts} disabled={!form.city} {...field("district")} />
              <Field label="Dirección" hint="Calle, número y, si tienes, piso o departamento" wide autoComplete="street-address" {...field("address")} />
            </div>
          </section>

          <section>
            <h2>Pago</h2>
            <div className="checkout-method">
              <img src={yapeLogo} alt="" />
              <p>
                <b>Tarjeta, Yape o cuenta de Mercado Pago</b>
                <span>{isPaymentSimulation ? "Simulación activa: no se realizará ningún cobro real." : "Eliges cómo pagar en la página segura de Mercado Pago."}</span>
              </p>
            </div>
          </section>
        </div>

        <aside className="checkout-order" aria-labelledby="checkout-order-title">
          <h2 id="checkout-order-title">Tu pedido</h2>
          <ul data-lenis-prevent>
            {cart.map((product) => (
              <li key={product.cartKey ?? product.id}>
                <span className="checkout-photo">{product.image ? <img src={product.image} alt="" /> : <ReferencePhoto cell={product.cell} />}</span>
                <span>
                  {product.name}
                  <small>Cantidad: {product.quantity}</small>
                  {product.selectedColor && <small>Color: {product.selectedColor}</small>}
                  {product.selectedSize && <small>Talla: {product.selectedSize}</small>}
                </span>
                <b>{money(product.price * product.quantity)}</b>
              </li>
            ))}
          </ul>
          <dl>
            <div><dt>Envío</dt><dd>{shippingLabel}</dd></div>
            <div className="checkout-total"><dt>Total</dt><dd>{money(cartTotal)}</dd></div>
          </dl>
          {!freeShipping && <p className="checkout-note">Sin contar el envío, que se confirma por separado según tu ubicación.</p>}
          <label className="checkout-terms">
            <input type="checkbox" required />
            <span>He leído y acepto la <Link to="/privacidad-y-seguridad" target="_blank" rel="noreferrer">Política de Privacidad</Link> y las <Link to="/metodos-de-pago" target="_blank" rel="noreferrer">condiciones de pago</Link>.</span>
          </label>
          <button className="checkout-go" type="submit" disabled={isSubmitting}>
            <LockKeyhole size={19} aria-hidden="true" />{isSubmitting ? "Procesando…" : `Ir a pagar ${money(cartTotal)}`}
          </button>
        </aside>
      </form>
    </section>
  );
}
