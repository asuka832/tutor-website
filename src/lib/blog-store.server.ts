import type {
  BlogArticle,
  BlogCategory,
  BlogPost,
  BlogPostRecord,
  BlogPostSummary,
  BlogVisibility,
} from "./blog-content.ts";
import {
  estimateReadingTime,
  extractSummary,
  makeSlug,
  parseMarkdownToBlocks,
} from "./blog-markdown.ts";

type SavePostInput = {
  slug?: string;
  updatedAt?: string;
  title: string;
  date?: string;
  category: BlogCategory;
  visibility?: BlogVisibility;
  tags?: string[];
  summary?: string;
  markdown: string;
  featured?: boolean;
  relatedTutoring?: BlogPost["relatedTutoring"] | null;
};

type SummaryRow = {
  slug: string;
  title: string;
  date: string;
  category: BlogCategory;
  visibility: BlogVisibility;
  tags_json: string;
  summary: string;
  reading_time: string;
  featured: number;
  related_tutoring_json: string | null;
};

type PostRow = SummaryRow & {
  markdown: string;
  created_at: string;
  updated_at: string;
};

interface D1Prepared {
  bind(...values: unknown[]): D1Prepared;
  all<T>(): Promise<{ results: T[] }>;
  first<T>(): Promise<T | null>;
  run(): Promise<{ success?: boolean }>;
}

interface BlogDB {
  prepare(query: string): D1Prepared;
}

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

  // Some SSR adapters clone the request, dropping Nitro's runtime property.
  const workers = "cloudflare:" + "workers";
  const { env } = (await import(/* @vite-ignore */ workers)) as { env?: { DB?: BlogDB } };
  if (!env?.DB) throw new Error("Missing D1 binding DB");
  return env.DB;
}

const order = "date DESC, created_at DESC, slug ASC";
const summaryColumns =
  "slug, title, date, category, visibility, tags_json, summary, reading_time, featured, related_tutoring_json";
const postColumns = `${summaryColumns}, markdown, created_at, updated_at`;

function normalizeVisibility(value: unknown): BlogVisibility {
  return value === "private" ? "private" : "public";
}

function metadata(row: SummaryRow) {
  return {
    slug: row.slug,
    title: row.title,
    date: row.date,
    category: row.category,
    visibility: normalizeVisibility(row.visibility),
    tags: JSON.parse(row.tags_json) as string[],
    summary: row.summary,
    readingTime: row.reading_time,
    ...(row.featured ? { featured: true } : {}),
    ...(row.related_tutoring_json
      ? { relatedTutoring: JSON.parse(row.related_tutoring_json) as BlogPost["relatedTutoring"] }
      : {}),
  };
}

function summary(row: SummaryRow): BlogPostSummary {
  return {
    ...metadata(row),
    year: row.date.slice(0, 4),
    monthDay: row.date.slice(5).replace("-", "."),
  };
}

function publicPost(row: PostRow): BlogPost {
  return { ...summary(row), blocks: parseMarkdownToBlocks(row.markdown) };
}

function editRecord(row: PostRow): BlogPostRecord {
  return {
    ...metadata(row),
    markdown: row.markdown,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function readRows<T>(
  request: Request,
  columns: string,
  includePrivate = false,
): Promise<T[]> {
  const db = await database(request);
  const where = includePrivate ? "" : "WHERE visibility = 'public' ";
  const { results } = await db
    .prepare(`SELECT ${columns} FROM blog_posts ${where}ORDER BY ${order}`)
    .all<T>();
  return results;
}

export async function listBlogIndex(request: Request, includePrivate = false) {
  return (await readRows<SummaryRow>(request, summaryColumns, includePrivate)).map(summary);
}

export async function listBlogPosts(request: Request, includePrivate = false) {
  return (await readRows<PostRow>(request, postColumns, includePrivate)).map(publicPost);
}

export async function listAdminPosts(request: Request) {
  return (await readRows<PostRow>(request, postColumns, true)).map(editRecord);
}

export async function getBlogArticle(
  slug: string,
  request: Request,
  includePrivate = false,
): Promise<BlogArticle | null> {
  const db = await database(request);
  const linksFilter = includePrivate ? "" : "WHERE visibility = 'public'";
  const outerFilter = includePrivate ? "" : "AND p.visibility = 'public'";
  // Compute neighbours in archive order without loading every article body.
  const row = await db
    .prepare(
      `
    WITH links AS (
      SELECT slug, LAG(slug) OVER posts AS newer, LEAD(slug) OVER posts AS older
      FROM blog_posts ${linksFilter} WINDOW posts AS (ORDER BY ${order})
    )
    SELECT p.*, n.slug AS prev_slug, n.title AS prev_title, o.slug AS next_slug, o.title AS next_title
    FROM blog_posts p JOIN links l ON p.slug = l.slug
    LEFT JOIN blog_posts n ON l.newer = n.slug
    LEFT JOIN blog_posts o ON l.older = o.slug
    WHERE p.slug = ?1 ${outerFilter}`,
    )
    .bind(slug)
    .first<
      PostRow & {
        prev_slug: string | null;
        prev_title: string;
        next_slug: string | null;
        next_title: string;
      }
    >();
  if (!row) return null;
  return {
    post: publicPost(row),
    prev: row.prev_slug ? { slug: row.prev_slug, title: row.prev_title } : null,
    next: row.next_slug ? { slug: row.next_slug, title: row.next_title } : null,
  };
}

export async function saveBlogPost(
  input: SavePostInput,
  request: Request,
): Promise<BlogPostRecord | null> {
  const db = await database(request);
  const now = new Date().toISOString();
  const date = input.date || now.slice(0, 10);
  const title = input.title.trim();
  const markdown = input.markdown.trim();
  const visibility = normalizeVisibility(input.visibility);
  const values = [
    title,
    date,
    input.category,
    JSON.stringify([...new Set((input.tags ?? []).map((t) => t.trim()).filter(Boolean))]),
    input.summary?.trim() || extractSummary(markdown),
    markdown,
    estimateReadingTime(markdown),
    now,
  ];
  const featured = input.featured ? 1 : 0;
  const tutoring = input.relatedTutoring ? JSON.stringify(input.relatedTutoring) : null;

  if (input.slug) {
    // A stale editing tab must never recreate a deleted article.
    const row = await db
      .prepare(
        `
      UPDATE blog_posts SET title = ?1, date = ?2, category = ?3, tags_json = ?4,
        summary = ?5, markdown = ?6, reading_time = CASE WHEN markdown = ?6 THEN reading_time ELSE ?7 END,
        updated_at = ?8, featured = COALESCE(?9, featured),
        related_tutoring_json = CASE WHEN ?10 THEN ?11 ELSE related_tutoring_json END,
        visibility = COALESCE(?14, visibility)
      WHERE slug = ?12 AND (?13 IS NULL OR updated_at = ?13)
      RETURNING ${postColumns}`,
      )
      .bind(
        ...values,
        input.featured == null ? null : featured,
        Number(input.relatedTutoring !== undefined),
        tutoring,
        input.slug,
        input.updatedAt ?? null,
        input.visibility === undefined ? null : visibility,
      )
      .first<PostRow>();
    return row && editRecord(row);
  }

  // Similar titles can generate the same slug. Never overwrite a published post.
  const slug = makeSlug(title, date);
  const insert = db.prepare(`
    INSERT INTO blog_posts (title, date, category, tags_json, summary, markdown, reading_time,
      created_at, updated_at, featured, related_tutoring_json, visibility, slug)
    VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?8, ?9, ?10, ?11, ?12)
    ON CONFLICT(slug) DO NOTHING RETURNING ${postColumns}`);
  const create = (key: string) =>
    insert.bind(...values, featured, tutoring, visibility, key).first<PostRow>();
  const row = (await create(slug)) ?? (await create(`${slug}-${crypto.randomUUID().slice(0, 8)}`));
  return row && editRecord(row);
}

export async function deleteBlogPost(
  slug: string,
  request: Request,
  updatedAt?: string,
): Promise<boolean> {
  const db = await database(request);
  const row = await db
    .prepare(
      `DELETE FROM blog_posts WHERE slug = ?1 AND (?2 IS NULL OR updated_at = ?2) RETURNING slug`,
    )
    .bind(slug, updatedAt ?? null)
    .first();
  return row !== null;
}

export async function listBlogCategories(request: Request): Promise<string[]> {
  const db = await database(request);
  const { results } = await db
    .prepare(`SELECT name FROM blog_categories ORDER BY sort_order ASC, created_at ASC, name ASC`)
    .all<{ name: string }>();
  return results.map((r) => r.name);
}

export async function createBlogCategory(
  rawName: string,
  request: Request,
): Promise<{ category: string; created: boolean; categories: string[] }> {
  const name = rawName.trim();
  const db = await database(request);
  const inserted = await db
    .prepare(
      `INSERT OR IGNORE INTO blog_categories (name, sort_order)
       VALUES (?1, COALESCE((SELECT MAX(sort_order) FROM blog_categories), 0) + 1)
       RETURNING name`,
    )
    .bind(name)
    .first<{ name: string }>();
  const categories = await listBlogCategories(request);
  return { category: name, created: inserted !== null, categories };
}

export async function deleteBlogCategory(
  rawName: string,
  request: Request,
): Promise<{ deleted: boolean; categories: string[] }> {
  const name = rawName.trim();
  const db = await database(request);
  const removed = await db
    .prepare(`DELETE FROM blog_categories WHERE name = ?1 RETURNING name`)
    .bind(name)
    .first<{ name: string }>();
  const categories = await listBlogCategories(request);
  return { deleted: removed !== null, categories };
}
