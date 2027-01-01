export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

export type AllowedImageFormat = {
  mime: "image/jpeg" | "image/png" | "image/webp" | "image/gif" | "image/avif";
  ext: "jpg" | "png" | "webp" | "gif" | "avif";
};

export interface BlogR2Object {
  key: string;
  size: number;
  etag?: string;
  httpEtag?: string;
  httpMetadata?: {
    contentType?: string;
    cacheControl?: string;
  };
  body?: ReadableStream<Uint8Array>;
  arrayBuffer?: () => Promise<ArrayBuffer>;
}

export interface BlogMediaBucket {
  put(
    key: string,
    value: ArrayBuffer | ArrayBufferView | ReadableStream<Uint8Array> | string | Blob,
    options?: {
      httpMetadata?: {
        contentType?: string;
        cacheControl?: string;
      };
      customMetadata?: Record<string, string>;
    },
  ): Promise<BlogR2Object | null>;
  get(key: string): Promise<BlogR2Object | null>;
  head(key: string): Promise<BlogR2Object | null>;
  delete(key: string): Promise<void>;
}

export type UploadedBlogImage = {
  key: string;
  url: string;
  contentType: AllowedImageFormat["mime"];
  size: number;
  alt: string;
};

export class MediaUploadError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "MediaUploadError";
    this.status = status;
  }
}

const SAFE_MEDIA_KEY_RE = /^(?:private\/)?blog\/\d{4}\/\d{2}\/[a-z0-9-]+\.(jpg|png|webp|gif|avif)$/;

const EXT_TO_MIME: Record<AllowedImageFormat["ext"], AllowedImageFormat["mime"]> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

export function isSafeMediaKey(key: string): boolean {
  return SAFE_MEDIA_KEY_RE.test(key);
}

export function isPrivateMediaKey(key: string): boolean {
  return key.startsWith("private/");
}

/**
 * Sniff image format from binary magic bytes so spoofed Content-Type headers
 * or SVG/HTML payloads are never stored or served as blog images.
 */
export function detectImageFormat(bytes: Uint8Array): AllowedImageFormat | null {
  if (bytes.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: "image/png", ext: "png" };
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }

  // GIF: GIF87a or GIF89a
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return { mime: "image/gif", ext: "gif" };
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: "image/webp", ext: "webp" };
  }

  // AVIF / ISO BMFF: ....ftyp(avif|avis|mif1|msf1)
  if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
    const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    if (brand === "avif" || brand === "avis" || brand === "mif1" || brand === "msf1") {
      return { mime: "image/avif", ext: "avif" };
    }
  }

  return null;
}

export function deriveImageAlt(): string {
  // Keep default Markdown alt empty so raw filenames (e.g. figure1.png)
  // never appear as unintended captions; authors add captions explicitly in ![图注](url).
  return "";
}

type MediaEnv = {
  MEDIA?: BlogMediaBucket;
  MEDIA_PUBLIC_BASE_URL?: string;
};

async function readCloudflareEnv(request: Request): Promise<MediaEnv> {
  const runtime = (
    request as Request & {
      runtime?: { cloudflare?: { env?: MediaEnv } };
    }
  ).runtime;
  if (runtime?.cloudflare?.env) return runtime.cloudflare.env;

  const devBucket = (
    globalThis as typeof globalThis & { __blogDevMedia?: BlogMediaBucket }
  ).__blogDevMedia;
  if (devBucket) {
    return {
      MEDIA: devBucket,
      MEDIA_PUBLIC_BASE_URL:
        typeof process !== "undefined" ? process.env.MEDIA_PUBLIC_BASE_URL : undefined,
    };
  }

  try {
    const workers = "cloudflare:" + "workers";
    const { env } = (await import(/* @vite-ignore */ workers)) as { env?: MediaEnv };
    if (env) return env;
  } catch {
    /* not inside cloudflare workers */
  }
  return {};
}

async function mediaBucket(request: Request): Promise<{
  bucket: BlogMediaBucket;
  publicBase: string;
}> {
  const env = await readCloudflareEnv(request);
  if (!env.MEDIA) {
    throw new Error("Missing R2 binding MEDIA");
  }
  const configuredBase =
    typeof env.MEDIA_PUBLIC_BASE_URL === "string" ? env.MEDIA_PUBLIC_BASE_URL.trim() : "";
  const publicBase = configuredBase ? configuredBase.replace(/\/+$/, "") : "/media";
  return { bucket: env.MEDIA, publicBase };
}

export async function uploadBlogImage(
  file: Blob & { name?: string },
  request: Request,
  now = new Date(),
  options?: { visibility?: "public" | "private" },
): Promise<UploadedBlogImage> {
  if (!file || typeof file.arrayBuffer !== "function") {
    throw new MediaUploadError("请选择要上传的图片文件", 400);
  }
  if (file.size <= 0) {
    throw new MediaUploadError("图片文件为空", 400);
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new MediaUploadError("单张图片不能超过 10 MB", 413);
  }

  const buffer = await file.arrayBuffer();
  if (buffer.byteLength <= 0) {
    throw new MediaUploadError("图片文件为空", 400);
  }
  if (buffer.byteLength > MAX_IMAGE_BYTES) {
    throw new MediaUploadError("单张图片不能超过 10 MB", 413);
  }

  const bytes = new Uint8Array(buffer);
  const format = detectImageFormat(bytes);
  if (!format) {
    throw new MediaUploadError("仅支持 JPG、PNG、WebP、GIF、AVIF 图片格式", 400);
  }

  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  const isPrivate = options?.visibility === "private";
  const key = isPrivate
    ? `private/blog/${year}/${month}/${id}.${format.ext}`
    : `blog/${year}/${month}/${id}.${format.ext}`;

  const { bucket, publicBase } = await mediaBucket(request);
  const originalName = typeof file.name === "string" ? file.name.slice(0, 120) : "";

  await bucket.put(key, buffer, {
    httpMetadata: {
      contentType: format.mime,
      cacheControl: isPrivate ? "private, max-age=300" : "public, max-age=31536000, immutable",
    },
    ...(originalName ? { customMetadata: { originalName } } : {}),
  });

  return {
    key,
    // Private images MUST go through the same-origin authenticated /media/private/... route.
    url: isPrivate ? `/media/${key}` : `${publicBase}/${key}`,
    contentType: format.mime,
    size: buffer.byteLength,
    alt: deriveImageAlt(),
  };
}

function normalizeKey(rawKey: string): string {
  return rawKey.replace(/^\/+/, "");
}

function inferMimeFromKey(key: string): string {
  const ext = key.split(".").pop() as AllowedImageFormat["ext"] | undefined;
  return (ext && EXT_TO_MIME[ext]) || "application/octet-stream";
}

function matchesIfNoneMatch(ifNoneMatch: string | null, etag?: string): boolean {
  if (!ifNoneMatch || !etag) return false;
  const clean = (value: string) => value.trim().replace(/^W\//i, "").replace(/^"|"$/g, "");
  const target = clean(etag);
  return ifNoneMatch
    .split(",")
    .some((candidate) => candidate.trim() === "*" || clean(candidate) === target);
}

export async function getBlogMediaResponse(
  rawKey: string,
  request: Request,
  method: "GET" | "HEAD" = "GET",
): Promise<Response> {
  const key = normalizeKey(rawKey);
  if (!isSafeMediaKey(key)) {
    return new Response("Not Found", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
    });
  }

  const isPrivate = isPrivateMediaKey(key);
  if (isPrivate) {
    const { verifyViewerRequest } = await import("./blog-viewer-auth.server.ts");
    if (!(await verifyViewerRequest(request))) {
      return new Response("Not Found", {
        status: 404,
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "cache-control": "no-store",
        },
      });
    }
  }

  const { bucket } = await mediaBucket(request);
  const object = method === "HEAD" ? await bucket.head(key) : await bucket.get(key);
  if (!object) {
    return new Response("Not Found", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
    });
  }

  const etag = object.httpEtag ?? (object.etag ? `"${object.etag}"` : undefined);
  const headers = new Headers({
    "content-type": object.httpMetadata?.contentType ?? inferMimeFromKey(key),
    "cache-control": isPrivate
      ? "private, max-age=300"
      : (object.httpMetadata?.cacheControl ?? "public, max-age=31536000, immutable"),
    "x-content-type-options": "nosniff",
  });
  if (isPrivate) headers.set("vary", "cookie");
  if (etag) headers.set("etag", etag);
  if (typeof object.size === "number") headers.set("content-length", String(object.size));

  if (matchesIfNoneMatch(request.headers.get("if-none-match"), etag)) {
    return new Response(null, { status: 304, headers });
  }

  if (method === "HEAD") {
    return new Response(null, { status: 200, headers });
  }

  const isDevProxy = Boolean(
    (globalThis as typeof globalThis & { __blogDevMedia?: BlogMediaBucket }).__blogDevMedia,
  );
  // Stream zero-copy on Cloudflare Workers; fall back to arrayBuffer only under Node dev proxy.
  const body =
    !isDevProxy && object.body
      ? object.body
      : typeof object.arrayBuffer === "function"
        ? await object.arrayBuffer()
        : (object.body ?? null);
  return new Response(body, { status: 200, headers });
}
