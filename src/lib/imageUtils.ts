export async function compressImageToDataUrl(
  file: File,
  maxWidth = 1280,
  maxBytes = 280_000
): Promise<{ dataUrl: string; width: number; height: number; sizeBytes: number }> {
  if (file.type === 'image/svg+xml') {
    const text = await file.text();
    const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
    if (encoded.length > maxBytes) {
      throw new Error('SVG exceeds free-tier 280 KB document budget. Please simplify paths or use a hosted URL.');
    }
    return { dataUrl: encoded, width: 512, height: 512, sizeBytes: encoded.length };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode selected image file.'));
      el.src = objectUrl;
    });

    const ratio = img.width > maxWidth ? maxWidth / img.width : 1;
    let targetW = Math.max(1, Math.round(img.width * ratio));
    let targetH = Math.max(1, Math.round(img.height * ratio));

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    let quality = 0.82;
    let dataUrl = '';

    for (let attempt = 0; attempt < 6; attempt++) {
      canvas.width = targetW;
      canvas.height = targetH;
      ctx.clearRect(0, 0, targetW, targetH);
      ctx.drawImage(img, 0, 0, targetW, targetH);
      dataUrl = canvas.toDataURL('image/jpeg', quality);
      if (dataUrl.length <= maxBytes) {
        return { dataUrl, width: targetW, height: targetH, sizeBytes: dataUrl.length };
      }
      quality = Math.max(0.45, quality - 0.12);
      targetW = Math.round(targetW * 0.82);
      targetH = Math.round(targetH * 0.82);
    }

    throw new Error('Image remains larger than 280 KB after compression. Use a smaller image or external HTTPS URL.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
