/** Resize + compress an image file to a small data URL for local storage. */
export async function compressProfilePhoto(
  file: File,
  maxEdge = 320,
  quality = 0.82,
): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose an image file");
  }
  // Hard cap raw upload before decode (~8MB)
  if (file.size > 8 * 1024 * 1024) {
    throw new Error("Image is too large (max 8MB)");
  }

  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not process image");
    ctx.drawImage(bitmap, 0, 0, w, h);

    const preferWebp = canvas.toDataURL("image/webp", quality).startsWith("data:image/webp");
    const dataUrl = preferWebp
      ? canvas.toDataURL("image/webp", quality)
      : canvas.toDataURL("image/jpeg", quality);

    // If still huge (rare), drop quality once more
    if (dataUrl.length > 350_000) {
      return canvas.toDataURL("image/jpeg", 0.65);
    }
    return dataUrl;
  } finally {
    bitmap.close();
  }
}
