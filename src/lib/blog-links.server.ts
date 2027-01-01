import { sanitizeBlogLinkUrl, type BlogLink } from "./blog-links";

interface D1Prepared {
  bind(...values: unknown[]): D1Prepared;
  all<T>(): Promise<{ results: T[] }>;
  first<T>(): Promise<T | null>;
  run(): Promise<{ success?: boolean }>;
}

interface BlogDB {
  prepare(query: string): D1Prepared;
}

type BlogLinkRow = {
  id: string;
  name: string;
  url: string;
  description: string;
  avatar_url: string | null;
  sort_order: number;
  created_at: string;
};

async function database(request: Request): Promise<BlogDB> {
  const runtime = (
    request as Request & {
      runtime?: { cloudflare?: { env?: { DB?: BlogDB } } };
    }
  ).runtime;
  const db =
    runtime?.cloudflare?.env?.DB ??
    (globalThis as typeof globalThis & { __blogDevDB?: BlogDB }).__blogDevDB;
  if (db) return db;

  const workers = "cloudflare:" + "workers";
  const { env } = (await import(/* @vite-ignore */ workers)) as { env?: { DB?: BlogDB } };
  if (!env?.DB) throw new Error("Missing D1 binding DB");
  return env.DB;
}

async function ensureLinksTable(db: BlogDB): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS blog_links (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        url TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        avatar_url TEXT,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      )`,
    )
    .run();
}

function rowToLink(row: BlogLinkRow): BlogLink {
  return {
    id: row.id,
    name: row.name,
    url: row.url,
    description: row.description ?? "",
    avatarUrl: row.avatar_url ?? null,
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: row.created_at,
  };
}

export async function listBlogLinks(request: Request): Promise<BlogLink[]> {
  const db = await database(request);
  try {
    const { results } = await db
      .prepare(
        "SELECT id, name, url, description, avatar_url, sort_order, created_at FROM blog_links ORDER BY sort_order ASC, created_at ASC",
      )
      .all<BlogLinkRow>();
    return results.map(rowToLink);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (!message.includes("no such table")) throw err;
    await ensureLinksTable(db);
    return [];
  }
}

export async function createBlogLink(
  request: Request,
  input: {
    name: string;
    url: string;
    description?: string;
    avatarUrl?: string | null;
  },
): Promise<BlogLink> {
  const db = await database(request);
  await ensureLinksTable(db);

  const safeUrl = sanitizeBlogLinkUrl(input.url);
  if (!safeUrl) {
    throw new Error("网址必须以 http:// 或 https:// 开头");
  }
  const safeAvatar = input.avatarUrl ? sanitizeBlogLinkUrl(input.avatarUrl) : null;
  if (input.avatarUrl && input.avatarUrl.trim() && !safeAvatar) {
    throw new Error("头像链接必须以 http:// 或 https:// 开头");
  }

  const maxRow = await db
    .prepare("SELECT MAX(sort_order) AS max_order FROM blog_links")
    .first<{ max_order: number | null }>();
  const sortOrder = Number(maxRow?.max_order ?? 0) + 1;
  const id = `link-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const createdAt = new Date().toISOString();
  const name = input.name.trim();
  const description = (input.description ?? "").trim();

  await db
    .prepare(
      "INSERT INTO blog_links (id, name, url, description, avatar_url, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(id, name, safeUrl, description, safeAvatar, sortOrder, createdAt)
    .run();

  return {
    id,
    name,
    url: safeUrl,
    description,
    avatarUrl: safeAvatar,
    sortOrder,
    createdAt,
  };
}

export async function deleteBlogLink(request: Request, id: string): Promise<boolean> {
  const db = await database(request);
  await ensureLinksTable(db);
  const existing = await db
    .prepare("SELECT id FROM blog_links WHERE id = ?")
    .bind(id)
    .first<{ id: string }>();
  if (!existing) return false;
  await db.prepare("DELETE FROM blog_links WHERE id = ?").bind(id).run();
  return true;
}
