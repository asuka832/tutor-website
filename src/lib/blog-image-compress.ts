const MAX_EDGE = 1920;
const WEBP_QUALITY = 0.85;
const JPEG_QUALITY = 0.86;
const SKIP_ALREADY_TINY_BYTES = 120 * 1024;

export type CompressedImageResult = {
  file: File;
  originalSize: number;
  compressedSize: number;
  didCompress: boolean;
};

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type DecodedImage = {
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  cleanup: () => void;
};

async function decodeImage(file: File): Promise<DecodedImage> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        cleanup: () => bitmap.close(),
      };
    } catch {
      /* fallback to HTMLImageElement below */
    }
  }

  return await new Promise<DecodedImage>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
        cleanup: () => URL.revokeObjectURL(url),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image decode failed"));
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function replaceExtension(name: string, ext: string): string {
  const base = name.replace(/\.[^.]+$/, "") || "image";
  return `${base}.${ext}`;
}

/**
 * Compress and resize large blog photos client-side to WebP before uploading to R2.
 * - Animated GIFs are skipped to preserve animation.
 * - Tiny WebP/AVIF images within MAX_EDGE are skipped.
 * - Never upscales small images and never replaces the file if re-encoding makes it larger.
 */
export async function compressBlogImage(file: File): Promise<CompressedImageResult> {
  const originalSize = file.size;
  const unchanged: CompressedImageResult = {
    file,
    originalSize,
    compressedSize: originalSize,
    didCompress: false,
  };

  if (typeof document === "undefined") return unchanged;

  const isGif = file.type === "image/gif" || /\.gif$/i.test(file.name);
  if (isGif) return unchanged;

  let decoded: DecodedImage | null = null;
  try {
    decoded = await decodeImage(file);
    const { width, height } = decoded;
    if (width <= 0 || height <= 0) return unchanged;

    const longest = Math.max(width, height);
    const scale = longest > MAX_EDGE ? MAX_EDGE / longest : 1;
    const resized = scale < 1;

    const isAlreadyCompactModern =
      !resized &&
      originalSize <= SKIP_ALREADY_TINY_BYTES &&
      (file.type === "image/webp" || file.type === "image/avif");
    if (isAlreadyCompactModern) return unchanged;

    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return unchanged;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    decoded.draw(ctx, targetW, targetH);

    let blob = await canvasToBlob(canvas, "image/webp", WEBP_QUALITY);
    let targetExt = "webp";

    // Fallback to JPEG if browser cannot encode WebP
    if (!blob || blob.type !== "image/webp") {
      blob = await canvasToBlob(canvas, "image/jpeg", JPEG_QUALITY);
      targetExt = "jpg";
    }

    if (!blob || blob.size <= 0) return unchanged;

    // Keep original if not resized and re-encoding barely saved bytes
    if (!resized && blob.size >= originalSize * 0.95) {
      return unchanged;
    }

    const nextFile = new File([blob], replaceExtension(file.name || "image", targetExt), {
      type: blob.type,
      lastModified: file.lastModified,
    });

    return {
      file: nextFile,
      originalSize,
      compressedSize: nextFile.size,
      didCompress: true,
    };
  } catch {
    return unchanged;
  } finally {
    decoded?.cleanup();
  }
}
