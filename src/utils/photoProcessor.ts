import { computeCenterSquareCrop } from './cvLogic';

const TARGET_PHOTO_DIMENSION = 420;

export function processImageElementToSquareDataUrl(
  source: HTMLImageElement | HTMLVideoElement,
  sourceWidth: number,
  sourceHeight: number
): string {
  const { sx, sy, sSize } = computeCenterSquareCrop(sourceWidth, sourceHeight);
  const canvas = document.createElement('canvas');
  canvas.width = TARGET_PHOTO_DIMENSION;
  canvas.height = TARGET_PHOTO_DIMENSION;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, TARGET_PHOTO_DIMENSION, TARGET_PHOTO_DIMENSION);
  ctx.drawImage(
    source,
    sx,
    sy,
    sSize,
    sSize,
    0,
    0,
    TARGET_PHOTO_DIMENSION,
    TARGET_PHOTO_DIMENSION
  );

  return canvas.toDataURL('image/jpeg', 0.9);
}

export function processProfilePhotoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const dataUrl = processImageElementToSquareDataUrl(
          img,
          img.naturalWidth || img.width,
          img.naturalHeight || img.height
        );
        resolve(dataUrl);
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('تعذر قراءة ملف الصورة المحدد'));
    };

    img.src = objectUrl;
  });
}
