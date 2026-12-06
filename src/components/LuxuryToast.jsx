import { motion, AnimatePresence } from "framer-motion";
import { Check, Heart, Minus, ShoppingBag, ShoppingCart, Sparkles, X } from "lucide-react";
import { useShop } from "../context/ShopContext";
import "../LuxuryToast.css";

const usesLightToast = (type) => ["cart", "favorite", "favorite-removed"].includes(type);

export default function LuxuryToast() {
  const { toasts, removeToast, openCartDrawer, openFavoritesDrawer } = useShop();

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
            className={usesLightToast(toast.type) ? `cart-added-toast${toast.type === "favorite-removed" ? " favorite-removed-toast" : ""}` : "luxury-toast"}
            style={usesLightToast(toast.type) ? undefined : {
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
                  <ShoppingBag size={32} strokeWidth={2.4} />
                  <Heart size={18} strokeWidth={3} />
                </span>
                <div className="cart-added-toast-copy">
                  <strong>Agregado al carrito</strong>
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
                  <ShoppingCart size={20} strokeWidth={2.2} />
                  <span>Ver carrito</span>
                </button>
                <button
                  type="button"
                  className="cart-added-toast-close"
                  onClick={() => removeToast(toast.id)}
                  aria-label="Cerrar notificación"
                >
                  <X size={22} strokeWidth={2.2} />
                </button>
              </>
            ) : ["favorite", "favorite-removed"].includes(toast.type) ? (
              <>
                <span className="favorite-added-toast-icon" aria-hidden="true">
                  <Heart size={32} strokeWidth={2.3} />
                  {toast.type === "favorite-removed" ? <Minus size={17} strokeWidth={3} /> : <Check size={17} strokeWidth={3} />}
                </span>
                <div className="cart-added-toast-copy">
                  <strong>{toast.type === "favorite-removed" ? toast.title : "Añadido a favoritos"}</strong>
                  <span>{toast.message}</span>
                </div>
                <button
                  type="button"
                  className="cart-added-toast-view"
                  onClick={() => {
                    removeToast(toast.id);
                    openFavoritesDrawer();
                  }}
                >
                  <Heart size={20} aria-hidden="true" />
                  <span>Ver favoritos</span>
                </button>
                <button
                  type="button"
                  className="cart-added-toast-close"
                  onClick={() => removeToast(toast.id)}
                  aria-label="Cerrar notificación"
                >
                  <X size={22} strokeWidth={2.2} />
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
