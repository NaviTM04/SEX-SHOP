import { useEffect, useRef, useState } from "react";
import { Check, CreditCard, LockKeyhole, Truck, ArrowLeft, ArrowRight, MapPin, ShieldCheck, ShoppingBag, Package, Headphones } from "lucide-react";
import { Link } from "react-router-dom";
import { districts, provinces, regions } from "@perucode/ubigeo-peru";
import { useShop } from "../../context/ShopContext";
import { isSupabaseConfigured, supabase } from "../../utils/supabase";
import {
  clearMercadoPagoReturn,
  createMercadoPagoPreference,
  createSimulatedPayment,
  isPaymentSimulation,
  readMercadoPagoReturn,
} from "../../utils/mercadopago";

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
  payment: "mercadopago",
};

const paymentMethods = [
  {
    id: "mercadopago",
    label: "Mercado Pago",
    detail: "Tarjeta, Yape y más",
    icon: CreditCard,
  },
];

const departments = regions.all().sort((a, b) => a.name.localeCompare(b.name, "es"));

export default function Checkout() {
  const { cart, cartTotal, showToast, createOrder, clearCart } = useShop();
  const freeShipping = cartTotal >= 150;
  const shippingLabel = freeShipping ? "Gratis" : "Por confirmar";
  const [form, setForm] = useState(initialForm);
  const [editingAddress, setEditingAddress] = useState(true);
  const addressFieldsRef = useRef(null);
  const saveAddress = () => {
    const fields = [...addressFieldsRef.current.querySelectorAll("input, select")];
    if (fields.every((field) => field.reportValidity())) setEditingAddress(false);
  };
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
        message: "Mercado Pago está confirmando el pago. Te avisaremos cuando se acredite.",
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
    ? [...provinces.byRegionId(selectedDepartment.id)].sort((a, b) => a.name.localeCompare(b.name, "es"))
    : [];
  const selectedCity = cities.find((item) => item.name === form.city);
  const availableDistricts = selectedCity
    ? [...districts.byProvinceId(selectedCity.id)].sort((a, b) => a.name.localeCompare(b.name, "es"))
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
    return (
      <main className="checkout-page checkout-empty">
        <div className="checkout-empty-icon"><CreditCard size={36} /></div>
        <span className="checkout-eyebrow">PROCESO DE COMPRA</span>
        <h1>Tu carrito está vacío</h1>
        <p>Agrega productos antes de iniciar el proceso de pago.</p>
        <Link to="/" className="checkout-primary-button">Explorar productos</Link>
      </main>
    );
  }

  if (submitted) {
    return (
      <main className="checkout-page checkout-success">
        <div className="checkout-success-icon"><Check size={38} /></div>
        <span className="checkout-eyebrow">TODO LISTO</span>
           <h1>{completedPaymentStatus === "paid" ? "Pago confirmado" : completedPaymentStatus === "processing" ? "Pago en proceso" : "Pedido preparado"}</h1>
           <p>
           {completedPaymentStatus === "simulated"
             ? "La simulación se completó correctamente. No se realizó ningún cobro."
            : completedPaymentStatus === "paid"
              ? "Tu pago fue confirmado correctamente."
            : completedPaymentStatus === "processing"
              ? "Mercado Pago está confirmando el pago. Te avisaremos cuando se acredite."
              : "Hemos preparado tu pedido. El siguiente paso será completar el pago mediante el método seleccionado."}
           </p>
        <div className="checkout-success-reference">
          <span>Referencia de pedido</span>
           <strong>{orderReference}</strong>
        </div>
        <Link to="/" className="checkout-primary-button">Volver a la tienda</Link>
      </main>
    );
  }

  return (
    <main className="checkout-page checkout-reference">
      <div className="checkout-header"><div><h1>Finaliza tu compra</h1><p>Completa tus datos y elige tu método de pago</p></div></div>
      <form className="checkout-layout" onSubmit={handleSubmit}>
        <div className="checkout-form">
          <ol className="checkout-steps" aria-label="Progreso de compra">
            {["Envío", "Pago", "Confirmación"].map((step, index) => <li key={step} className={index === (editingAddress ? 0 : 1) ? "is-current" : ""} aria-current={index === (editingAddress ? 0 : 1) ? "step" : undefined}><span>{index + 1}</span><strong>{step}</strong></li>)}
          </ol>
          <section className="checkout-card">
            <div className="checkout-section-heading"><Truck size={32} /><h2>Datos de envío</h2>{!editingAddress && <button type="button" className="checkout-edit" onClick={() => setEditingAddress(true)}>Cambiar dirección</button>}</div>
            {editingAddress ? <div className="checkout-address-editor" ref={addressFieldsRef}>
            <div className="checkout-fields checkout-fields--two">
              <label>
                Departamento
                <select name="department" value={form.department} onChange={updateField} required>
                  <option value="">Selecciona un departamento</option>
                  {departments.map((department) => <option key={department.id} value={department.name}>{department.name}</option>)}
                </select>
              </label>
              <label>
                Ciudad / provincia
                <select name="city" value={form.city} onChange={updateField} required disabled={!form.department}>
                  <option value="">Selecciona una ciudad</option>
                  {cities.map((city) => <option key={city.id} value={city.name}>{city.name}</option>)}
                </select>
              </label>
              <label>
                Distrito
                <select name="district" value={form.district} onChange={updateField} required disabled={!form.city}>
                  <option value="">Selecciona un distrito</option>
                  {availableDistricts.map((district) => <option key={district.id} value={district.name}>{district.name}</option>)}
                </select>
              </label>
              <label className="checkout-field--wide">Dirección<input name="address" value={form.address} onChange={updateField} required autoComplete="street-address" /></label>
            </div>
              <h3>Datos de contacto</h3>
            <div className="checkout-fields checkout-fields--two">
              <label>Nombre completo<input name="name" value={form.name} onChange={updateField} required autoComplete="name" /></label>
              <label>Teléfono<input name="phone" value={form.phone} onChange={updateField} required inputMode="tel" autoComplete="tel" /></label>
              <label className="checkout-field--wide">Correo electrónico<input name="email" type="email" value={form.email} onChange={updateField} required autoComplete="email" /></label>
            </div>
              <button type="button" className="checkout-save" onClick={saveAddress}>Guardar datos <Check size={16} /></button>
            </div> : <div className="checkout-address-preview"><MapPin size={28} /><div><strong>{form.address}</strong><span>{form.district}, {form.city}, {form.department}</span><small>{form.name} · {form.phone}</small></div></div>}
            <h3 className="checkout-delivery-title">Método de envío</h3>
            <div className="checkout-delivery-options"><label className="checkout-choice is-selected"><input type="radio" name="delivery" value="delivery" checked={form.delivery === "delivery"} onChange={updateField} /><Truck size={23} /><span><strong>Envío estándar</strong><small>Entrega discreta a todo el Perú</small></span><b>{shippingLabel}</b></label></div>
          </section>
          <section className="checkout-card checkout-payment-card">
            <div className="checkout-section-heading"><CreditCard size={32} /><h2>Método de pago</h2></div>
            <div className="checkout-payment-options" role="group" aria-label="Método de pago">
              {paymentMethods.map(({ id, label, detail, icon: Icon }) => (
                <label className={"checkout-payment " + (form.payment === id ? "is-selected" : "")} key={id}>
                  <input type="radio" name="payment" value={id} checked={form.payment === id} onChange={updateField} />
                  <Icon size={32} strokeWidth={1.9} />
                  <span className="checkout-payment-copy"><strong>{label}</strong><small>{detail}</small></span>
                </label>
              ))}
            </div>
            <p className="checkout-payment-note" aria-live="polite"><LockKeyhole size={19} />{isPaymentSimulation ? "Simulación activa: no se realizará ningún cobro real." : "Serás redirigido a Mercado Pago para completar el pago de forma segura."}</p>
            <label className="checkout-terms"><input type="checkbox" required /><span>He leído y acepto la <Link to="/privacidad-y-seguridad" target="_blank" rel="noreferrer">Política de Privacidad</Link> y las <Link to="/metodos-de-pago" target="_blank" rel="noreferrer">condiciones de pago</Link>.</span></label>
          </section>
        </div>
        <aside className="checkout-sidebar">
          <section className="checkout-summary">
            <h2><ShoppingBag size={30} />Resumen de tu compra</h2>
            <div className="checkout-summary-products">{cart.map((product) => <div className="checkout-summary-product" key={product.cartKey ?? product.id}><div className="checkout-product-image">{product.image ? <img src={product.image} alt={product.name} /> : <ShoppingBag size={32} />}</div><div className="checkout-product-copy"><span>{product.name}</span><small>Cantidad: {product.quantity}{product.selectedSize && ` · Talla ${product.selectedSize}`}</small></div><strong>S/ {(product.price * product.quantity).toFixed(2)}</strong></div>)}</div>
            <div className="checkout-summary-line"><span>Envío</span><strong>{shippingLabel}</strong></div>
            <div className="checkout-summary-total"><span>{freeShipping ? "Total" : "Subtotal de productos"}</span><strong>S/ {cartTotal.toFixed(2)}</strong></div>
            <p className="checkout-shipping-note">{freeShipping ? "Envío gratis en compras desde S/ 150." : "El costo de envío se confirmará según tu ubicación."}</p>
            <div className="checkout-security"><ShieldCheck size={35} /><div><strong>Compra segura y discreta</strong><span>Tus datos están protegidos</span></div></div>
          </section>
          <div className="checkout-package"><div className="checkout-package-art" aria-hidden="true"><Package size={78} strokeWidth={1.2} /><span>✦</span></div><div><h2>Empaque discreto</h2><p>Tu pedido llega en una caja sin etiquetas</p></div></div>
        </aside>
        <div className="checkout-actions">
          {!freeShipping && <p className="checkout-before-payment">Importe de productos: <strong>S/ {cartTotal.toFixed(2)}</strong>. El envío se confirma por separado según tu ubicación.</p>}
          <button className="checkout-primary-button checkout-submit" type="submit" disabled={isSubmitting}><LockKeyhole size={25} />{isSubmitting ? "Procesando..." : "Continuar con el pago"}{!isSubmitting && <ArrowRight size={23} />}</button>
          <Link className="checkout-back" to="/carrito"><ArrowLeft size={18} />Volver al carrito</Link>
        </div>
      </form>
      <div className="checkout-trust"><span><Truck />Envíos a todo el Perú</span><span><ShieldCheck />Compra segura y discreta</span><span><Headphones />Atención personalizada</span><span className="checkout-payment-brands"><b>VISA</b><i aria-label="Mastercard">●●</i><b>yape</b></span></div>
    </main>
  );
}
