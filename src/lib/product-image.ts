const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_WIDTH = 1200;
const MAX_DATA_URL_CHARS = 1_500_000;
const JPEG_QUALITY = 0.82;

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

/** Сжимает картинку и возвращает data URL для поля image в базе. */
export async function fileToProductImageDataUrl(file: File): Promise<string> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Допустимы только JPEG, PNG, WebP и GIF");
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error("Файл слишком большой (макс. 5 МБ)");
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = img.naturalWidth > MAX_WIDTH ? MAX_WIDTH / img.naturalWidth : 1;
      const width = Math.round(img.naturalWidth * scale);
      const height = Math.round(img.naturalHeight * scale);

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Не удалось обработать изображение"));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);

      const outputMime = file.type === "image/png" ? "image/png" : "image/jpeg";
      resolve(
        canvas.toDataURL(outputMime, outputMime === "image/jpeg" ? JPEG_QUALITY : undefined)
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Не удалось прочитать файл"));
    };

    img.src = objectUrl;
  });

  if (dataUrl.length > MAX_DATA_URL_CHARS) {
    throw new Error("Изображение слишком большое — выберите файл поменьше");
  }

  return dataUrl;
}
