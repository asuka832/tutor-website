import {
  blogPosts as STATIC_BLOG_POSTS,
  type BlogCategory,
  type BlogPost,
} from "@/lib/blog-content";
import {
  estimateReadingTime,
  extractSummary,
  makeSlug,
  parseMarkdownToBlocks,
} from "@/lib/blog-markdown";

export type CustomBlogPostRecord = {
  slug: string;
  title: string;
  date: string;
  category: BlogCategory;
  tags: string[];
  summary: string;
  markdown: string;
  readingTime: string;
  createdAt: string;
  updatedAt: string;
};

export type UpsertBlogPostInput = {
  slug?: string;
  title: string;
  date?: string;
  category: BlogCategory;
  tags?: string[];
  summary?: string;
  markdown: string;
};

type BlogPostRow = {
  slug: string;
  title: string;
  date: string;
  category: string;
  tags_json: string;
  summary: string;
  markdown: string;
  reading_time: string;
  created_at: string | Date;
  updated_at: string | Date;
};

interface D1Prepared {
  bind(...values: unknown[]): D1Prepared;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
}

interface D1Like {
  prepare(query: string): D1Prepared;
}

async function getD1FromRequest(request?: Request): Promise<D1Like | null> {
  const cfEnv = (
    request as
      | (Request & { runtime?: { cloudflare?: { env?: { DB?: D1Like } } } })
      | undefined
  )?.runtime?.cloudflare?.env;
  if (cfEnv?.DB && typeof cfEnv.DB.prepare === "function") {
    return cfEnv.DB;
  }
  const globalEnv = (
    globalThis as typeof globalThis & { __env__?: { DB?: D1Like } }
  ).__env__;
  if (globalEnv?.DB && typeof globalEnv.DB.prepare === "function") {
    return globalEnv.DB;
  }
  try {
    const cfWorkersId = "cloudflare:" + "workers";
    const mod = (await import(/* @vite-ignore */ cfWorkersId)) as {
      env?: { DB?: D1Like };
    };
    if (mod?.env?.DB && typeof mod.env.DB.prepare === "function") {
      return mod.env.DB;
    }
  } catch {
    /* not running inside Cloudflare Workers runtime */
  }
  return null;
}

const d1BlogReady = new WeakSet<D1Like>();

async function ensureD1BlogTable(db: D1Like): Promise<void> {
  if (d1BlogReady.has(db)) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS blog_posts (
        slug TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        date TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT '生活随笔',
        tags_json TEXT NOT NULL DEFAULT '[]',
        summary TEXT NOT NULL DEFAULT '',
        markdown TEXT NOT NULL,
        reading_time TEXT NOT NULL DEFAULT '2 分钟',
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
        updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      )`,
    )
    .run();
  d1BlogReady.add(db);
}

function normalizeCategory(raw: string): BlogCategory {
  if (raw === "讲题笔记" || raw === "生信与代码" || raw === "生活随笔") {
    return raw;
  }
  return "生活随笔";
}

function parseTags(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((v) => String(v).trim()).filter(Boolean);
    }
  } catch {
    /* ignore */
  }
  return [];
}

function toIso(v: string | Date): string {
  if (v instanceof Date) return v.toISOString();
  return String(v);
}

function rowToCustomRecord(row: BlogPostRow): CustomBlogPostRecord {
  return {
    slug: row.slug,
    title: row.title,
    date: row.date,
    category: normalizeCategory(row.category),
    tags: parseTags(row.tags_json),
    summary: row.summary,
    markdown: row.markdown,
    readingTime: row.reading_time || estimateReadingTime(row.markdown),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

function recordToBlogPost(rec: CustomBlogPostRecord): BlogPost {
  const parts = rec.date.split("-");
  const year = parts[0] || String(new Date().getFullYear());
  const monthDay =
    parts.length >= 3 ? `${parts[1]}.${parts[2]}` : rec.date.slice(5).replace("-", ".");

  return {
    slug: rec.slug,
    title: rec.title,
    date: rec.date,
    year,
    monthDay,
    category: rec.category,
    tags: rec.tags,
    readingTime: rec.readingTime,
    summary: rec.summary,
    blocks: parseMarkdownToBlocks(rec.markdown),
  };
}

export async function listCustomBlogPosts(
  request?: Request,
): Promise<CustomBlogPostRecord[]> {
  const d1 = await getD1FromRequest(request);
  if (d1) {
    await ensureD1BlogTable(d1);
    const res = await d1
      .prepare(
        `SELECT slug, title, date, category, tags_json, summary, markdown, reading_time, created_at, updated_at
         FROM blog_posts
         ORDER BY date DESC, created_at DESC`,
      )
      .all<BlogPostRow>();
    return (res.results ?? []).map(rowToCustomRecord);
  }

  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql<BlogPostRow>`
    SELECT slug, title, date, category, tags_json, summary, markdown, reading_time, created_at, updated_at
    FROM blog_posts
    ORDER BY date DESC, created_at DESC
  `;
  return rows.map(rowToCustomRecord);
}

export async function listAllBlogPosts(request?: Request): Promise<BlogPost[]> {
  let customRecords: CustomBlogPostRecord[] = [];
  try {
    customRecords = await listCustomBlogPosts(request);
  } catch (err) {
    console.error("[blog-store] Failed to read DB posts, falling back to static:", err);
  }

  const bySlug = new Map<string, BlogPost>();
  for (const post of STATIC_BLOG_POSTS) {
    bySlug.set(post.slug, post);
  }
  for (const rec of customRecords) {
    bySlug.set(rec.slug, recordToBlogPost(rec));
  }

  return Array.from(bySlug.values()).sort((a, b) => b.date.localeCompare(a.date));
}

export async function getMergedBlogPostBySlug(
  slug: string,
  request?: Request,
): Promise<BlogPost | null> {
  const all = await listAllBlogPosts(request);
  return all.find((p) => p.slug === slug) ?? null;
}

export async function upsertBlogPost(
  input: UpsertBlogPostInput,
  request?: Request,
): Promise<CustomBlogPostRecord> {
  const today = new Date().toISOString().slice(0, 10);
  const date =
    input.date && /^\d{4}-\d{2}-\d{2}$/.test(input.date.trim())
      ? input.date.trim()
      : today;
  const title = input.title.trim();
  const markdown = input.markdown.trim();
  const slug = makeSlug(input.slug?.trim() || title, date);
  const category = normalizeCategory(input.category);
  const tags = (input.tags ?? []).map((t) => t.trim()).filter(Boolean).slice(0, 8);
  const tagsJson = JSON.stringify(tags);
  const summary = input.summary?.trim() || extractSummary(markdown);
  const readingTime = estimateReadingTime(markdown);
  const nowIso = new Date().toISOString();

  const d1 = await getD1FromRequest(request);
  if (d1) {
    await ensureD1BlogTable(d1);
    await d1
      .prepare(
        `INSERT INTO blog_posts (slug, title, date, category, tags_json, summary, markdown, reading_time, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?9)
         ON CONFLICT(slug) DO UPDATE SET
           title = excluded.title,
           date = excluded.date,
           category = excluded.category,
           tags_json = excluded.tags_json,
           summary = excluded.summary,
           markdown = excluded.markdown,
           reading_time = excluded.reading_time,
           updated_at = excluded.updated_at`,
      )
      .bind(slug, title, date, category, tagsJson, summary, markdown, readingTime, nowIso)
      .run();

    const row = await d1
      .prepare(
        `SELECT slug, title, date, category, tags_json, summary, markdown, reading_time, created_at, updated_at
         FROM blog_posts WHERE slug = ?1`,
      )
      .bind(slug)
      .first<BlogPostRow>();
    if (!row) throw new Error("保存文章失败");
    return rowToCustomRecord(row);
  }

  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql<BlogPostRow>`
    INSERT INTO blog_posts (slug, title, date, category, tags_json, summary, markdown, reading_time, created_at, updated_at)
    VALUES (${slug}, ${title}, ${date}, ${category}, ${tagsJson}, ${summary}, ${markdown}, ${readingTime}, NOW(), NOW())
    ON CONFLICT (slug) DO UPDATE SET
      title = EXCLUDED.title,
      date = EXCLUDED.date,
      category = EXCLUDED.category,
      tags_json = EXCLUDED.tags_json,
      summary = EXCLUDED.summary,
      markdown = EXCLUDED.markdown,
      reading_time = EXCLUDED.reading_time,
      updated_at = NOW()
    RETURNING slug, title, date, category, tags_json, summary, markdown, reading_time, created_at, updated_at
  `;
  return rowToCustomRecord(rows[0]);
}

export async function deleteBlogPost(
  slug: string,
  request?: Request,
): Promise<boolean> {
  const d1 = await getD1FromRequest(request);
  if (d1) {
    await ensureD1BlogTable(d1);
    await d1.prepare(`DELETE FROM blog_posts WHERE slug = ?1`).bind(slug).run();
    return true;
  }

  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  await sql`DELETE FROM blog_posts WHERE slug = ${slug}`;
  return true;
}
