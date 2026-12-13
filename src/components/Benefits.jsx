
import {
  Truck,
  ShieldCheck,
  CreditCard,
  Headphones
} from "lucide-react";

function Benefits() {
  const benefits = [
    {
      icon: <Truck />,
      title: "Envíos discretos",
      description: "A todo el Perú"
    },
    {
      icon: <ShieldCheck />,
      title: "Compra segura",
      description: "Privacidad garantizada"
    },
    {
      icon: <CreditCard />,
      title: "Pagos flexibles",
      description: "Mercado Pago: tarjeta, Yape y más"
    },
    {
      icon: <Headphones />,
      title: "Atención personalizada",
      description: "Te ayudamos con tu compra"
    }
  ];

  return (
    <section className="benefits" id="beneficios">
      {benefits.map((benefit, index) => (
        <div className="benefit-item" data-reveal key={index}>
          <div className="benefit-icon">
            {benefit.icon}
          </div>

          <div className="benefit-text">
            <h2>{benefit.title}</h2>
            <p>{benefit.description}</p>
          </div>
        </div>
      ))}
    </section>
  );
}

export default Benefits;
