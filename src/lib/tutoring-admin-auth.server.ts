const COOKIE_NAME = "major_tutor_admin";
const SESSION_TTL_SEC = 60 * 60 * 24 * 7; // 7 days
const DEV_FALLBACK_PASSWORD = "major-dev-2026";

type CfEnvBag = Record<string, unknown>;

export function getRuntimeEnvVar(name: string, request?: Request): string {
  const cfEnv = (
    request as
      | (Request & { runtime?: { cloudflare?: { env?: CfEnvBag } } })
      | undefined
  )?.runtime?.cloudflare?.env;
  const fromCf = cfEnv?.[name];
  if (typeof fromCf === "string" && fromCf.trim()) return fromCf.trim();

  const fromGlobal = (
    globalThis as typeof globalThis & { __env__?: CfEnvBag }
  ).__env__?.[name];
  if (typeof fromGlobal === "string" && fromGlobal.trim()) return fromGlobal.trim();

  if (typeof process !== "undefined" && typeof process.env?.[name] === "string") {
    const v = process.env[name]!.trim();
    if (v) return v;
  }
  return "";
}

function isCloudflareRuntime(request?: Request): boolean {
  const runtimeName = (
    request as (Request & { runtime?: { name?: string } }) | undefined
  )?.runtime?.name;
  return runtimeName === "cloudflare";
}

export function getExpectedAdminPassword(request?: Request): string | null {
  const configured = getRuntimeEnvVar("TUTORING_ADMIN_PASSWORD", request);
  if (configured) return configured;

  // Allow local dev fallback ONLY outside Cloudflare production runtime
  if (!isCloudflareRuntime(request)) {
    const nodeEnv =
      typeof process !== "undefined" ? process.env.NODE_ENV : undefined;
    if (nodeEnv !== "production") {
      return DEV_FALLBACK_PASSWORD;
    }
    // In local preview (`vite preview`) without Cloudflare runtime, allow dev fallback if no prod secret
    const isVercelProd =
      typeof process !== "undefined" && process.env.VERCEL_ENV === "production";
    if (!isVercelProd) {
      return DEV_FALLBACK_PASSWORD;
    }
  }
  return null;
}

function getSigningSecret(request?: Request): string | null {
  const pw = getExpectedAdminPassword(request);
  if (!pw) return null;
  const extra = getRuntimeEnvVar("TUTORING_ADMIN_SESSION_SECRET", request);
  return `major-tutor-admin-v1::${pw}::${extra}`;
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

export function constantTimeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  const maxLen = Math.max(ab.length, bb.length);
  let diff = ab.length ^ bb.length;
  for (let i = 0; i < maxLen; i++) {
    diff |= (ab[i] ?? 0) ^ (bb[i] ?? 0);
  }
  return diff === 0;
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

export async function createAdminSessionCookie(
  request: Request,
): Promise<string | null> {
  const secret = getSigningSecret(request);
  if (!secret) return null;

  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
  const payload = toBase64Url(
    new TextEncoder().encode(JSON.stringify({ role: "admin", exp })),
  );
  const sig = await hmacSha256(payload, secret);
  const token = `${payload}.${sig}`;
  const isHttps = new URL(request.url).protocol === "https:";
  const secureFlag = isHttps ? "; Secure" : "";
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_SEC}${secureFlag}`;
}

export function clearAdminSessionCookie(request: Request): string {
  const isHttps = new URL(request.url).protocol === "https:";
  const secureFlag = isHttps ? "; Secure" : "";
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag}`;
}

export async function verifyAdminRequest(request: Request): Promise<boolean> {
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
    if (decoded.role !== "admin") return false;
    if (typeof decoded.exp !== "number" || decoded.exp < Math.floor(Date.now() / 1000)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function verifyAdminPassword(
  password: string,
  request: Request,
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const expected = getExpectedAdminPassword(request);
  if (!expected) {
    return {
      ok: false,
      status: 503,
      error: "服务端尚未配置 TUTORING_ADMIN_PASSWORD 环境变量",
    };
  }
  if (!constantTimeEqual(password, expected)) {
    return {
      ok: false,
      status: 401,
      error: "口令不正确，请重试",
    };
  }
  return { ok: true };
}

export function unauthorizedJson(): Response {
  return new Response(JSON.stringify({ error: "未登录或登录已过期" }), {
    status: 401,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
