/**
 * Compresses large uploaded images client-side using an offscreen Canvas
 * before multipart upload (skips GIFs to preserve animation).
 * Reduces upload latency and keeps MongoDB documents lean.
 */
export async function compressImageFile(file, { maxWidth = 1200, quality = 0.82 } = {}) {
  if (!file || file.type === 'image/gif' || file.size <= 350 * 1024) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      const outputType = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const ext = outputType === 'image/webp' ? 'webp' : 'jpg';
          const compressedName = file.name.replace(/\.[^.]+$/, `.${ext}`);
          resolve(new File([blob], compressedName, { type: outputType }));
        },
        outputType,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}
