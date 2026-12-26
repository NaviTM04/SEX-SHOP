const MAX_SIDE = 1600;
const QUALITY = 0.82;

const toBlob = (canvas, type) => new Promise((resolve) => { canvas.toBlob(resolve, type, QUALITY); });

// Achica la foto y la convierte a WebP. Al redibujarla también se pierde la ubicación que guardan los celulares.
export async function shrinkPhoto(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw Object.assign(new Error("La foto no se puede leer."), { code: "unreadable-photo" });
  }

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  let photo = await toBlob(canvas, "image/webp");
  if (photo?.type !== "image/webp") {
    // Safari no crea WebP: se usa JPG, con fondo blanco donde la foto era transparente.
    context.globalCompositeOperation = "destination-over";
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    photo = await toBlob(canvas, "image/jpeg");
  }
  if (!photo) throw new Error("No se pudo preparar la foto.");

  // Una foto WebP que ya venía liviana se deja como está.
  return scale === 1 && file.type === "image/webp" && file.size <= photo.size ? file : photo;
}
