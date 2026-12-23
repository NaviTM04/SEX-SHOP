import { createClient } from "@supabase/supabase-js";

// Variables de entorno para Vite (VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Verificamos si las credenciales están configuradas
export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl !== "https://tu-proyecto.supabase.co"
);

// Cliente de Supabase (con fallback seguro en memoria si aún no se configuran las llaves)
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export function isAdminUser(user) {
  return user?.app_metadata?.role === "admin";
}

// Categorías oficiales soportadas en la tienda
export const CATALOG_CATEGORIES = [
  { id: "para-ella", label: "Para Ella", route: "/para-ella" },
  { id: "para-el", label: "Para Él", route: "/para-el" },
  { id: "lenceria", label: "Lencería", route: "/lenceria" },
  { id: "juguetes", label: "Juguetes", route: "/juguetes" },
  { id: "cosmetica", label: "Cosmética", route: "/cosmetica" },
  { id: "bdsm", label: "BDSM & Fetiche", route: "/bdsm" },
  { id: "ofertas", label: "Ofertas", route: "/ofertas" }
];

// Helper para subir imagen al Storage Bucket 'product-images'
export async function uploadProductImage(file) {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (!allowedTypes.includes(file?.type)) {
    throw new Error("El formato de imagen no está permitido.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("La imagen no puede superar los 5 MB.");
  }

  if (!isSupabaseConfigured || !supabase) {
    // Si no está configurado Supabase, generamos un blob preview en memoria
    return URL.createObjectURL(file);
  }

  // La extensión sale del tipo de imagen, no del nombre que trae el archivo.
  const fileName = `${Date.now()}-${crypto.randomUUID()}.${file.type.split("/")[1]}`;
  const filePath = `products/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from("product-images")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data } = supabase.storage
    .from("product-images")
    .getPublicUrl(filePath);

  return data.publicUrl;
}

const footerLogoPath = "branding/footer-logo.png";

export function footerLogoUrl() {
  return supabase?.storage.from("product-images").getPublicUrl(footerLogoPath).data.publicUrl;
}

export async function saveFooterLogo(file) {
  if (file.type !== "image/png" || file.size > 5 * 1024 * 1024) {
    throw new Error("Selecciona una imagen PNG de hasta 5 MB.");
  }
  const bitmap = await createImageBitmap(file);
  bitmap.close();
  const { error } = await supabase.storage.from("product-images").upload(footerLogoPath, file, {
    upsert: true, cacheControl: "0", contentType: "image/png"
  });
  if (error) throw error;
  window.dispatchEvent(new Event("footer-logo-updated"));
}
