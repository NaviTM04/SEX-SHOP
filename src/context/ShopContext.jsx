import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback
} from "react";
import { isAdminUser, supabase, isSupabaseConfigured } from "../utils/supabase";
import { normalizeProductImages } from "../utils/productImages";

const ShopContext = createContext(null);

// Asegura que `images` siempre sea un arreglo de URLs, tanto si viene de
// Supabase (JSONB) como del respaldo antiguo en localStorage (string JSON).
function normalizeProductRecord(product) {
  if (!product || typeof product !== "object") return product;
  return { ...product, images: normalizeProductImages(product.images) };
}

export function ShopProvider({ children }) {
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("sexshop-favorites")) || [];
    } catch {
      return [];
    }
  });

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("sexshop-cart")) || [];
    } catch {
      return [];
    }
  });
  const [orders, setOrders] = useState(() => {
    if (isSupabaseConfigured) return [];
    try {
      return JSON.parse(localStorage.getItem("sexshop-orders")) || [];
    } catch {
      return [];
    }
  });
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [favoritesDrawerOpen, setFavoritesDrawerOpen] = useState(false);
  const [lastAddedId, setLastAddedId] = useState(null);
  const [toasts, setToasts] = useState([]);
  const addButtonRef = useRef(null);
  const favoriteButtonRef = useRef(null);

  // GESTIÓN DE PRODUCTOS PERSONALIZADOS (SUPABASE + LOCALSTORAGE FALLBACK)
  const [customProducts, setCustomProducts] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("sexshop-custom-products")) || [];
      return Array.isArray(stored) ? stored.map(normalizeProductRecord) : [];
    } catch {
      return [];
    }
  });
  const [isProductsLoading, setIsProductsLoading] = useState(isSupabaseConfigured);
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);

  // Carga inicial y sincronización con Supabase si está disponible
  const fetchProductsFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      setIsProductsLoading(true);
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.warn("Supabase fetch warning:", error.message);
        return;
      }

      if (data && Array.isArray(data)) {
        const normalized = data.map(normalizeProductRecord);
        setCustomProducts(normalized);
        localStorage.setItem("sexshop-custom-products", JSON.stringify(normalized));
      }
    } catch (err) {
      console.warn("Error cargando productos de Supabase:", err);
    } finally {
      setIsProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProductsFromSupabase();
  }, [fetchProductsFromSupabase]);

  const fetchOrdersFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!isAdminUser(sessionData.session?.user)) return;

      setIsOrdersLoading(true);
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.warn("Supabase orders warning:", error.message);
        return;
      }

      if (Array.isArray(data)) {
        const normalizedOrders = data.map((order) => ({
          ...order,
          createdAt: order.created_at,
        }));
        setOrders(normalizedOrders);
        // Los pedidos contienen datos personales: no se persisten en el navegador.
        localStorage.removeItem("sexshop-orders");
      }
    } catch (err) {
      console.warn("Error cargando solicitudes:", err);
    } finally {
      setIsOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrdersFromSupabase();
  }, [fetchOrdersFromSupabase]);

  // Función para agregar producto
  const addCustomProduct = async (productData) => {
    const tempId = `prod-${Date.now()}`;
    const newProduct = normalizeProductRecord({
      ...productData,
      id: tempId,
      created_at: new Date().toISOString()
    });

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("products")
          .insert([{ ...productData, images: normalizeProductImages(productData.images) }])
          .select()
          .single();

        if (!error && data) {
          const normalized = normalizeProductRecord(data);
          setCustomProducts(prev => [normalized, ...prev]);
          const updated = [normalized, ...customProducts];
          localStorage.setItem("sexshop-custom-products", JSON.stringify(updated));
          return normalized;
        }
        if (error) throw error;
      } catch (err) {
        console.error("Error guardando en Supabase:", err);
        throw err;
      }
    }

    // Fallback local
    const updated = [newProduct, ...customProducts];
    setCustomProducts(updated);
    localStorage.setItem("sexshop-custom-products", JSON.stringify(updated));
    return newProduct;
  };

  // Función para editar producto
  const updateCustomProduct = async (id, updatedData) => {
    // Admite cambios parciales: sin fotos nuevas, no se toca la galería.
    const payload = updatedData.images
      ? { ...updatedData, images: normalizeProductImages(updatedData.images) }
      : updatedData;

    if (isSupabaseConfigured && supabase && typeof id === "number") {
      try {
        const { data, error } = await supabase
          .from("products")
          .update(payload)
          .eq("id", id)
          .select()
          .single();

        if (!error && data) {
          const normalized = normalizeProductRecord(data);
          setCustomProducts(prev => prev.map(p => p.id === id ? normalized : p));
          return normalized;
        }
        if (error) throw error;
      } catch (err) {
        console.error("Error actualizando en Supabase:", err);
        throw err;
      }
    }

    // Fallback local
    setCustomProducts(prev => {
      const next = prev.map(p => p.id === id ? normalizeProductRecord({ ...p, ...payload }) : p);
      localStorage.setItem("sexshop-custom-products", JSON.stringify(next));
      return next;
    });
  };

  // Función para eliminar producto
  const deleteCustomProduct = async (id) => {
    if (isSupabaseConfigured && supabase && typeof id === "number") {
      try {
        const { error } = await supabase.from("products").delete().eq("id", id);
        if (error) throw error;
      } catch (err) {
        console.error("Error eliminando en Supabase:", err);
        throw err;
      }
    }

    setCustomProducts(prev => {
      const next = prev.filter(p => p.id !== id);
      localStorage.setItem("sexshop-custom-products", JSON.stringify(next));
      return next;
    });
  };

  // Solo se muestra el aviso más reciente; Notice.jsx decide cuánto dura.
  const showToast = ({ type = "info", ...toast }) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 7);
    setToasts([{ ...toast, id, type }]);
    return id;
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  useEffect(() => {
    const handleCustomToast = (event) => {
      if (event.detail) showToast(event.detail);
    };
    window.addEventListener("sexshop-toast", handleCustomToast);
    return () => window.removeEventListener("sexshop-toast", handleCustomToast);
  }, []);

  useEffect(() => {
    const rememberAddButton = (event) => {
      const button = event.target.closest?.(".add-cart-button");
      if (button) addButtonRef.current = button;
      const favoriteButton = event.target.closest?.(".favorite-button");
      if (favoriteButton) favoriteButtonRef.current = favoriteButton;
    };

    document.addEventListener("click", rememberAddButton, true);
    return () => document.removeEventListener("click", rememberAddButton, true);
  }, []);

  const animateCartArrival = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const sourceButton = addButtonRef.current;
    const cartButton = document.querySelector(".header-cart-trigger");
    const sourceIcon = sourceButton?.querySelector("svg") || sourceButton;
    const cartIcon = cartButton?.querySelector("svg");
    if (!sourceIcon || !cartIcon) return;

    const source = sourceIcon.getBoundingClientRect();
    const target = cartIcon.getBoundingClientRect();
    const startX = source.left + source.width / 2;
    const startY = source.top + source.height / 2;
    const endX = target.left + target.width / 2;
    const endY = target.top + target.height / 2;
    const spark = document.createElement("span");
    spark.className = "cart-flight-spark";
    spark.textContent = "✦";
    spark.setAttribute("aria-hidden", "true");
    spark.style.left = `${startX - 14}px`;
    spark.style.top = `${startY - 14}px`;
    document.body.appendChild(spark);

    const deltaX = endX - startX;
    const deltaY = endY - startY;
    const flight = spark.animate([
      { transform: "translate(0, 0) scale(.7) rotate(0deg)", opacity: 0 },
      { transform: `translate(${deltaX * 0.42}px, ${deltaY * 0.42 - 24}px) scale(1.25) rotate(150deg)`, opacity: 1, offset: 0.48 },
      { transform: `translate(${deltaX}px, ${deltaY}px) scale(.18) rotate(330deg)`, opacity: 0.1 },
    ], { duration: 1150, easing: "cubic-bezier(.2, .7, .25, 1)" });
    flight.onfinish = () => spark.remove();

    cartButton?.animate([
      { transform: "scale(1)", filter: "drop-shadow(0 0 0 rgb(245 34 118 / 0%))" },
      { transform: "scale(1.22)", filter: "drop-shadow(0 0 9px rgb(245 34 118 / 75%))", offset: 0.55 },
      { transform: "scale(1)", filter: "drop-shadow(0 0 0 rgb(245 34 118 / 0%))" },
    ], { duration: 680, easing: "cubic-bezier(.2, .7, .25, 1)" });
  };

  const animateFavoriteArrival = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sourceIcon = favoriteButtonRef.current?.querySelector("svg");
    const favoritesButton = document.querySelector(".header-favorites-trigger");
    const targetIcon = favoritesButton?.querySelector("svg");
    if (!sourceIcon || !targetIcon) return;

    const source = sourceIcon.getBoundingClientRect();
    const target = targetIcon.getBoundingClientRect();
    const startX = source.left + source.width / 2;
    const startY = source.top + source.height / 2;
    const endX = target.left + target.width / 2;
    const endY = target.top + target.height / 2;
    const heart = document.createElement("span");
    heart.className = "favorite-flight-heart";
    heart.textContent = "♥";
    heart.setAttribute("aria-hidden", "true");
    heart.style.left = `${startX - 14}px`;
    heart.style.top = `${startY - 14}px`;
    document.body.appendChild(heart);

    const deltaX = endX - startX;
    const deltaY = endY - startY;
    const flight = heart.animate([
      { transform: "translate(0, 0) scale(.65) rotate(-15deg)", opacity: 0 },
      { transform: `translate(${deltaX * .42}px, ${deltaY * .42 - 25}px) scale(1.2) rotate(8deg)`, opacity: 1, offset: .48 },
      { transform: `translate(${deltaX}px, ${deltaY}px) scale(.2) rotate(0deg)`, opacity: .15 },
    ], { duration: 1150, easing: "cubic-bezier(.2, .7, .25, 1)" });
    flight.onfinish = () => heart.remove();

    favoritesButton?.animate([
      { transform: "scale(1)", filter: "drop-shadow(0 0 0 rgb(245 34 118 / 0%))" },
      { transform: "scale(1.22)", filter: "drop-shadow(0 0 9px rgb(245 34 118 / 75%))", offset: .55 },
      { transform: "scale(1)", filter: "drop-shadow(0 0 0 rgb(245 34 118 / 0%))" },
    ], { duration: 680, easing: "cubic-bezier(.2, .7, .25, 1)" });
  };

  // Guardar favoritos y carrito en el navegador
  useEffect(() => {
    localStorage.setItem("sexshop-favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem("sexshop-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      localStorage.setItem("sexshop-orders", JSON.stringify(orders));
    }
  }, [orders]);

  useEffect(() => {
    if (isSupabaseConfigured) return undefined;

    const handleOrdersStorage = (event) => {
      if (event.key !== "sexshop-orders") return;
      try {
        setOrders(JSON.parse(event.newValue || "[]"));
      } catch {
        setOrders([]);
      }
    };

    window.addEventListener("storage", handleOrdersStorage);
    return () => window.removeEventListener("storage", handleOrdersStorage);
  }, []);

  // Devuelve a su lugar lo que se quitó, sin tocar lo que cambió después.
  const undoRemoval = (setList, before, removed) => () => setList((current) => {
    const keyOf = (item) => item.cartKey ?? item.id;
    const now = new Map(current.map((item) => [keyOf(item), item]));
    const back = new Set(removed.map(keyOf));
    const known = new Set(before.map(keyOf));
    return [
      ...before.filter((item) => now.has(keyOf(item)) || back.has(keyOf(item))).map((item) => now.get(keyOf(item)) ?? item),
      ...current.filter((item) => !known.has(keyOf(item))),
    ];
  });

  const notifyFavoriteRemoved = (product) => {
    showToast({ title: "Quitado de favoritos", message: product.name, type: "favorite-removed", product, undo: undoRemoval(setFavorites, favorites, [product]) });
  };

  // Agregar o quitar favoritos
  const toggleFavorite = (product) => {
    const isAlreadyFavorite = favorites.some((item) => item.id === product.id);
    if (!isAlreadyFavorite) {
      animateFavoriteArrival();
      showToast({
        title: "Guardado en favoritos",
        message: product.name,
        type: "favorite",
        product,
      });
    } else {
      notifyFavoriteRemoved(product);
    }
    setFavorites((current) => {
      const exists = current.some((item) => item.id === product.id);

      return exists
        ? current.filter((item) => item.id !== product.id)
        : [...current, product];
    });
  };

  const isFavorite = (productId) => {
    return favorites.some((item) => item.id === productId);
  };

  const removeFavorite = (productId) => {
    const product = favorites.find((item) => item.id === productId);
    if (!product) return;
    notifyFavoriteRemoved(product);
    setFavorites((current) =>
      current.filter((item) => item.id !== productId)
    );
  };

  const clearFavorites = () => {
    setFavorites([]);
    return undoRemoval(setFavorites, favorites, favorites);
  };

  // Agregar productos al carrito
  const addToCart = (product, options = {}) => {
    const listed = customProducts.find((item) => String(item.id) === String(product.id));
    if (listed?.stock != null && Number(listed.stock) <= 0) {
      showToast({ title: "Producto agotado", message: `${product.name} no está disponible por ahora.`, type: "error", topic: "cart", product });
      return;
    }
    animateCartArrival();
    setLastAddedId(product.id);
    window.setTimeout(() => setLastAddedId(null), 700);
    const quantity = options.quantity ?? 1;
    const cartKey = product.selectedSize || product.selectedColor
      ? JSON.stringify([product.id, product.selectedSize || "", product.selectedColor || ""])
      : product.id;
    setCart((current) => {
      const exists = current.find((item) => (item.cartKey ?? item.id) === cartKey);

      if (exists) {
        return current.map((item) =>
          (item.cartKey ?? item.id) === cartKey
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }

      return [...current, { ...product, cartKey, quantity }];
    });

    if (!options.silent) {
      showToast({
        title: "Agregado al carrito",
        message: product.name,
        type: "cart",
        product,
      });
    }
  };

  // Cambiar cantidad
  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) return;

    setCart((current) =>
      current.map((item) =>
        (item.cartKey ?? item.id) === productId
          ? { ...item, quantity }
          : item
      )
    );
  };

  // Eliminar producto del carrito
  const removeFromCart = (productId) => {
    setCart((current) =>
      current.filter((item) => (item.cartKey ?? item.id) !== productId)
    );
    return undoRemoval(setCart, cart, cart.filter((item) => (item.cartKey ?? item.id) === productId));
  };

  const clearCart = () => {
    setCart([]);
    return undoRemoval(setCart, cart, cart);
  };

  const createOrder = async (orderData) => {
    // Los pedidos reales se crean exclusivamente en la Edge Function
    // create-mercadopago-preference (con validación de precios, stock y pago).
    // Aquí solo se conserva el modo local/simulación: nunca se escribe
    // directamente en Supabase desde el navegador.
    const order = {
      ...orderData,
      id: orderData.id || `SS-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      status: "pending",
    };

    setOrders((current) => [order, ...current]);
    return order;
  };

  const updateOrderStatus = async (orderId, status) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("orders")
        .update({ status })
        .eq("id", orderId)
        .select("id");
      if (error || !data?.length) return false;
    }

    setOrders((current) =>
      current.map((order) => (
        order.id === orderId ? { ...order, status } : order
      ))
    );
    return true;
  };

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const value = {
    favorites,
    toggleFavorite,
    isFavorite,
    removeFavorite,
    clearFavorites,
    cart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    orders,
    createOrder,
    updateOrderStatus,
    cartCount,
    cartTotal,
    cartDrawerOpen,
    favoritesDrawerOpen,
    openCartDrawer: () => { setFavoritesDrawerOpen(false); setCartDrawerOpen(true); },
    closeCartDrawer: () => setCartDrawerOpen(false),
    openFavoritesDrawer: () => { setCartDrawerOpen(false); setFavoritesDrawerOpen(true); },
    closeFavoritesDrawer: () => setFavoritesDrawerOpen(false),
    lastAddedId,
    toasts,
    showToast,
    removeToast,
    customProducts,
    addCustomProduct,
    updateCustomProduct,
    deleteCustomProduct,
    refreshProducts: fetchProductsFromSupabase,
    isProductsLoading,
    refreshOrders: fetchOrdersFromSupabase,
    isOrdersLoading
  };

  return (
    <ShopContext.Provider value={value}>
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const context = useContext(ShopContext);

  if (!context) {
    throw new Error("useShop debe utilizarse dentro de ShopProvider");
  }

  return context;
}
