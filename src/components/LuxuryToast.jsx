import { motion, AnimatePresence } from "framer-motion";
import { Check, Heart, ShoppingBag, ShoppingCart, Sparkles, X } from "lucide-react";
import { useShop } from "../context/ShopContext";
import "../LuxuryToast.css";

export default function LuxuryToast() {
  const { toasts, removeToast, openCartDrawer } = useShop();

  return (
    <div aria-live="polite" aria-atomic="true" className="toast-viewport">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: toast.type === "cart" ? 18 : 30, scale: toast.type === "cart" ? 0.98 : 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50, scale: toast.type === "cart" ? 0.98 : 0.92 }}
            transition={{ type: "spring", stiffness: 350, damping: 28 }}
            className={toast.type === "cart" ? "cart-added-toast" : toast.type === "favorite" ? "favorite-added-toast" : "luxury-toast"}
            style={toast.type === "cart" || toast.type === "favorite" ? undefined : {
              pointerEvents: "auto",
              background: "rgba(18, 14, 21, 0.88)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              border: "1px solid rgba(255, 255, 255, 0.12)",
              boxShadow: "0 18px 40px -10px rgba(0, 0, 0, 0.7), 0 0 35px rgba(230, 24, 109, 0.22)",
              borderRadius: "16px",
              padding: "14px 18px",
              display: "flex",
              alignItems: "center",
              gap: "14px",
              color: "#FAF6F0",
            }}
          >
            {toast.type === "cart" ? (
              <>
                <span className="cart-added-toast-icon" aria-hidden="true">
                  <ShoppingBag size={48} strokeWidth={2.4} />
                  <Heart size={18} strokeWidth={3} />
                </span>
                <div className="cart-added-toast-copy">
                  <strong>¡Producto agregado al carrito!</strong>
                  <span>{toast.message}</span>
                </div>
                <button
                  type="button"
                  className="cart-added-toast-view"
                  onClick={() => {
                    removeToast(toast.id);
                    openCartDrawer();
                  }}
                >
                  <ShoppingCart size={34} strokeWidth={2.2} />
                  <span>Ver carrito</span>
                </button>
                <button
                  type="button"
                  className="cart-added-toast-close"
                  onClick={() => removeToast(toast.id)}
                  aria-label="Cerrar notificación"
                >
                  <X size={30} strokeWidth={2.2} />
                </button>
              </>
            ) : toast.type === "favorite" ? (
              <>
                <span className="favorite-added-toast-icon" aria-hidden="true">
                  <Heart size={32} strokeWidth={2.3} />
                  <Check size={17} strokeWidth={3} />
                </span>
                <div className="favorite-added-toast-copy">
                  <strong>{toast.title || "¡Añadido a tus favoritos!"}</strong>
                  <span>{toast.message}</span>
                </div>
                <button
                  type="button"
                  className="favorite-added-toast-close"
                  onClick={() => removeToast(toast.id)}
                  aria-label="Cerrar notificación"
                >
                  <X size={27} strokeWidth={2.2} />
                </button>
              </>
            ) : (
              <>
                <div className="luxury-toast-icon">
                  {toast.type === "success" ? <Check size={18} /> : <Sparkles size={18} />}
                </div>
                <div className="luxury-toast-copy">
                  {toast.title && <div className="luxury-toast-title">{toast.title}</div>}
                  <div className="luxury-toast-message">{toast.message}</div>
                </div>
                <button
                  type="button"
                  className="luxury-toast-close"
                  onClick={() => removeToast(toast.id)}
                  aria-label="Cerrar notificación"
                >
                  <X size={15} />
                </button>
              </>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
