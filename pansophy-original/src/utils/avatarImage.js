// Client-side avatar prep: no object storage is available on the server, so
// every upload is center-cropped, downsized, and compressed here before it is
// sent as a small data URL that fits in a Postgres text column.

export const AVATAR_SIZE = 256;
export const AVATAR_QUALITY = 0.85;
export const ACCEPTED_AVATAR_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const MAX_AVATAR_SOURCE_BYTES = 10 * 1024 * 1024;

export function isAcceptedAvatarFile(file) {
  return Boolean(file) && ACCEPTED_AVATAR_TYPES.includes(file.type);
}

function loadImageElement(objectUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('That image could not be read.'));
    image.src = objectUrl;
  });
}

// Crops the image's largest centered square, then draws it onto a `size`x`size`
// canvas so every avatar ends up the same dimensions regardless of source shape.
export function cropAndResizeToDataUrl(image, size = AVATAR_SIZE, quality = AVATAR_QUALITY) {
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  if (!width || !height) throw new Error('That image could not be read.');

  const cropSize = Math.min(width, height);
  const sx = (width - cropSize) / 2;
  const sy = (height - cropSize) / 2;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, sx, sy, cropSize, cropSize, 0, 0, size, size);
  return canvas.toDataURL('image/jpeg', quality);
}

// Full pipeline for a File from an <input type="file">: validate, decode,
// center-crop, resize, and compress. Rejects unsupported types up front so
// the caller never pays for a decode it can't use.
export async function fileToAvatarDataUrl(file, { size = AVATAR_SIZE, quality = AVATAR_QUALITY } = {}) {
  if (!isAcceptedAvatarFile(file)) {
    throw new Error('Please choose a PNG, JPEG, or WebP image.');
  }
  if (file.size > MAX_AVATAR_SOURCE_BYTES) {
    throw new Error('That image is too large. Please choose a smaller file.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImageElement(objectUrl);
    return cropAndResizeToDataUrl(image, size, quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
