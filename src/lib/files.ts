// Validación y reducción de imágenes en el cliente (límite de subida + compresión).
// En producción: subida a Supabase Storage con políticas por usuario y validación en servidor.
export const MAX_IMAGE_MB = 8;
export const MAX_DOC_MB = 10;
const IMG_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const DOC_TYPES = ['application/pdf', 'text/plain', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

export async function readImage(file: File, maxSide = 1280): Promise<string> {
  if (!IMG_TYPES.includes(file.type)) throw new Error('Formato no admitido. Usa JPG, PNG, WebP o GIF.');
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) throw new Error(`La imagen supera ${MAX_IMAGE_MB} MB.`);
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('No se pudo leer la imagen.')); i.src = url; });
    const k = Math.min(1, maxSide / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.82);
  } finally { URL.revokeObjectURL(url); }
}

export function checkDocument(file: File) {
  if (!DOC_TYPES.includes(file.type)) throw new Error('Documento no admitido. Usa PDF, DOCX o TXT.');
  if (file.size > MAX_DOC_MB * 1024 * 1024) throw new Error(`El documento supera ${MAX_DOC_MB} MB.`);
  return { name: file.name.slice(0, 120), size: file.size };
}
