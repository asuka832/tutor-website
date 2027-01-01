import {
  constantTimeEqual,
  getExpectedAdminPassword,
  getRuntimeEnvVar,
  verifyAdminRequest,
} from "./tutoring-admin-auth.server.ts";

const COOKIE_NAME = "major_blog_viewer";
const SESSION_TTL_SEC = 60 * 60 * 24 * 30; // 30 days

function getExpectedViewerKey(request?: Request): string | null {
  const viewerKey =
    getRuntimeEnvVar("BLOG_VIEWER_KEY", request) ||
    getRuntimeEnvVar("BLOG_VIEWER_SECRET", request);
  if (viewerKey) return viewerKey;

  // Safe fallback to the admin secret if no dedicated viewer key is configured.
  return getExpectedAdminPassword(request);
}

function getSigningSecret(request?: Request): string | null {
  const key = getExpectedViewerKey(request);
  if (!key) return null;
  return `major-blog-viewer-v1::${key}`;
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(str: string): Uint8Array | null {
  try {
    const pad = str.length % 4 === 0 ? "" : "=".repeat(4 - (str.length % 4));
    const b64 = str.replace(/-/g, "+").replace(/_/g, "/") + pad;
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  } catch {
    return null;
  }
}

async function hmacSha256(message: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await globalThis.crypto.subtle.sign("HMAC", key, enc.encode(message));
  return toBase64Url(new Uint8Array(sig));
}

function parseCookies(header: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

export async function createBlogViewerCookie(request: Request): Promise<string | null> {
  const secret = getSigningSecret(request);
  if (!secret) return null;

  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
  const payload = toBase64Url(
    new TextEncoder().encode(JSON.stringify({ role: "viewer", exp })),
  );
  const sig = await hmacSha256(payload, secret);
  const token = `${payload}.${sig}`;
  const isHttps = new URL(request.url).protocol === "https:";
  const secureFlag = isHttps ? "; Secure" : "";
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_SEC}${secureFlag}`;
}

export function clearBlogViewerCookie(request: Request): string {
  const isHttps = new URL(request.url).protocol === "https:";
  const secureFlag = isHttps ? "; Secure" : "";
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag}`;
}

export async function verifyViewerKey(
  key: string,
  request: Request,
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const expected = getExpectedViewerKey(request);
  if (!expected) {
    return {
      ok: false,
      status: 503,
      error: "服务端尚未配置 BLOG_VIEWER_KEY 或管理口令",
    };
  }
  if (!constantTimeEqual(key, expected)) {
    return {
      ok: false,
      status: 401,
      error: "暗号不正确",
    };
  }
  return { ok: true };
}

export async function hasBlogViewerCookie(request: Request): Promise<boolean> {
  const secret = getSigningSecret(request);
  if (!secret) return false;

  const cookies = parseCookies(request.headers.get("cookie"));
  const token = cookies[COOKIE_NAME];
  if (!token) return false;

  const dot = token.indexOf(".");
  if (dot <= 0) return false;

  const payload = token.slice(0, dot);
  const providedSig = token.slice(dot + 1);
  if (!payload || !providedSig) return false;

  const expectedSig = await hmacSha256(payload, secret);
  if (!constantTimeEqual(providedSig, expectedSig)) return false;

  const bytes = fromBase64Url(payload);
  if (!bytes) return false;

  try {
    const decoded = JSON.parse(new TextDecoder().decode(bytes)) as {
      role?: string;
      exp?: number;
    };
    if (decoded.role !== "viewer") return false;
    if (typeof decoded.exp !== "number" || decoded.exp < Math.floor(Date.now() / 1000)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function verifyViewerRequest(request: Request): Promise<boolean> {
  if (await hasBlogViewerCookie(request)) return true;
  return verifyAdminRequest(request);
}
