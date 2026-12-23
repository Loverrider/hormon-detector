/** Rimpicciolisce la foto nel browser: una copia per la lettura, una miniatura per il diario. */
export async function preparaFoto(file: File): Promise<{ foto: Blob; miniatura: string }> {
  const img = await createImageBitmap(file, { imageOrientation: "from-image" });
  const disegna = (lato: number) => {
    const s = Math.min(1, lato / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(img.width * s));
    c.height = Math.max(1, Math.round(img.height * s));
    const x = c.getContext("2d");
    if (!x) throw new Error("canvas");
    x.fillStyle = "#fff";
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(img, 0, 0, c.width, c.height);
    return c;
  };
  const foto = await new Promise<Blob>((ok, no) =>
    disegna(1280).toBlob((b) => (b ? ok(b) : no(new Error("canvas"))), "image/jpeg", 0.8),
  );
  const piccola = disegna(360);
  let miniatura = piccola.toDataURL("image/jpeg", 0.72);
  if (miniatura.length > 90_000) miniatura = piccola.toDataURL("image/jpeg", 0.45);
  img.close();
  return { foto, miniatura };
}
