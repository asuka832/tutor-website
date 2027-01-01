import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { getPlatformProxy } from "wrangler";
import {
  createBlogCategory,
  deleteBlogCategory,
  deleteBlogPost,
  getBlogArticle,
  listAdminPosts,
  listBlogCategories,
  listBlogIndex,
  listBlogPosts,
  saveBlogPost,
} from "../src/lib/blog-store.server.ts";
import {
  MediaUploadError,
  getBlogMediaResponse,
  uploadBlogImage,
} from "../src/lib/blog-media.server.ts";
import {
  extractSummary,
  parseMarkdownToBlocks,
  tokenizeInlineMath,
} from "../src/lib/blog-markdown.ts";
import { createBlogViewerCookie } from "../src/lib/blog-viewer-auth.server.ts";

// Minimal valid 1x1 PNG binary
const SAMPLE_PNG = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
  0x89, 0x00, 0x00, 0x00, 0x0a, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
  0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae,
  0x42, 0x60, 0x82,
]);

test("D1 is the only source of published posts", async (t) => {
  const proxy = await getPlatformProxy({
    configPath: "wrangler.json",
    persist: false,
    remoteBindings: false,
  });
  t.after(() => proxy.dispose());
  const { DB } = proxy.env;
  const request = Object.assign(new Request("http://localhost"), {
    runtime: { cloudflare: { env: { DB } } },
  });
  for (const file of ["0001_blog_posts.sql", "0003_blog_visibility.sql"]) {
    const migration = await readFile(new URL(`../d1/migrations/${file}`, import.meta.url), "utf8");
    await DB.batch(
      migration
        .split(";")
        .filter((sql) => sql.trim())
        .map((sql) => DB.prepare(sql)),
    );
  }

  assert.deepEqual(await listBlogPosts(request), []);
  const input = {
    title: "Example",
    date: "2026-09-01",
    category: "讲题笔记",
    tags: ["笔记", "笔记", "数学"],
    summary: "测试摘要",
    featured: true,
    relatedTutoring: { label: "讲义", description: "试读", hash: "notes" },
    markdown:
      "正文\n\n## 标题\n\n![东湖晚霞](/media/blog/2027/01/abcd1234.png \"武汉傍晚\")\n\n- 一\n- 二\n\n> 引用\n\n> [!NOTE] 提示\n> 说明\n\n```js\n  let x = 1;\n```",
  };
  const first = await saveBlogPost(input, request);
  const other = await saveBlogPost({ ...input, date: "2026-10-01" }, request);
  assert.notEqual(first.slug, other.slug);
  assert.deepEqual(first.tags, ["笔记", "数学"]);
  assert.deepEqual(await listAdminPosts(request), [other, first]);
  const index = await listBlogIndex(request);
  assert.deepEqual(
    index.map(({ slug }) => slug),
    [other.slug, first.slug],
  );
  assert.ok(!("markdown" in index[0]) && !("blocks" in index[0]));
  const { post, prev, next } = await getBlogArticle(first.slug, request);
  assert.equal(prev.slug, other.slug);
  assert.equal(next, null);
  assert.deepEqual(post.blocks, [
    { type: "paragraph", text: "正文" },
    { type: "heading", text: "标题" },
    { type: "image", src: "/media/blog/2027/01/abcd1234.png", alt: "东湖晚霞", caption: "武汉傍晚" },
    { type: "list", items: ["一", "二"] },
    { type: "quote", text: "引用" },
    { type: "callout", title: "提示", body: "说明" },
    { type: "code", language: "js", content: "  let x = 1;" },
  ]);
  const edited = await saveBlogPost({ ...first, title: "新标题", date: "2027-01-01" }, request);
  assert.equal(edited.slug, first.slug);
  assert.equal(edited.createdAt, first.createdAt);
  assert.equal(edited.featured, true);
  assert.deepEqual(edited.relatedTutoring, input.relatedTutoring);
  assert.equal((await getBlogArticle(other.slug, request)).prev.title, "新标题");
  assert.equal(await saveBlogPost(first, request), null);
  assert.equal(await deleteBlogPost(first.slug, request, first.updatedAt), false);
  assert.equal(await deleteBlogPost(first.slug, request, edited.updatedAt), true);
  assert.equal(await saveBlogPost(edited, request), null);
  assert.equal(await getBlogArticle(first.slug, request), null);
  assert.equal((await getBlogArticle(other.slug, request)).prev, null);
  assert.equal(await deleteBlogPost(other.slug, request), true);
  assert.deepEqual(await listAdminPosts(request), []);
  assert.deepEqual(await listBlogIndex(request), []);
  assert.deepEqual(await listBlogPosts(request), []);
});

test("Blog categories can be added, deleted, and used for posts dynamically", async (t) => {
  const proxy = await getPlatformProxy({
    configPath: "wrangler.json",
    persist: false,
    remoteBindings: false,
  });
  t.after(() => proxy.dispose());
  const { DB } = proxy.env;
  const request = Object.assign(new Request("http://localhost"), {
    runtime: { cloudflare: { env: { DB } } },
  });
  for (const file of ["0001_blog_posts.sql", "0002_blog_categories.sql", "0003_blog_visibility.sql"]) {
    const migration = await readFile(new URL(`../d1/migrations/${file}`, import.meta.url), "utf8");
    await DB.batch(
      migration
        .split(";")
        .filter((sql) => sql.trim())
        .map((sql) => DB.prepare(sql)),
    );
  }

  assert.deepEqual(await listBlogCategories(request), ["生活随笔", "讲题笔记", "生信与代码"]);

  const added = await createBlogCategory("摄影", request);
  assert.equal(added.created, true);
  assert.equal(added.category, "摄影");
  assert.deepEqual(added.categories, ["生活随笔", "讲题笔记", "生信与代码", "摄影"]);

  // Duplicate add is idempotent
  const dup = await createBlogCategory("摄影", request);
  assert.equal(dup.created, false);
  assert.deepEqual(dup.categories, ["生活随笔", "讲题笔记", "生信与代码", "摄影"]);

  // Custom category works for publishing posts
  const post = await saveBlogPost(
    { title: "武汉落日", date: "2027-01-01", category: "摄影", markdown: "东湖傍晚。" },
    request,
  );
  assert.equal(post.category, "摄影");

  // Deleting a category removes it cleanly and does not affect published posts
  const removed = await deleteBlogCategory("讲题笔记", request);
  assert.equal(removed.deleted, true);
  assert.deepEqual(removed.categories, ["生活随笔", "生信与代码", "摄影"]);
  assert.equal((await getBlogArticle(post.slug, request)).post.category, "摄影");
});

test("R2 blog media uploads, validates magic bytes, and serves immutable images", async (t) => {
  const proxy = await getPlatformProxy({
    configPath: "wrangler.json",
    persist: false,
    remoteBindings: false,
  });
  t.after(() => proxy.dispose());
  const { MEDIA } = proxy.env;
  const makeRequest = (headers = {}, publicBase = "") =>
    Object.assign(new Request("http://localhost/media/test", { headers }), {
      runtime: {
        cloudflare: {
          env: {
            MEDIA,
            ...(publicBase ? { MEDIA_PUBLIC_BASE_URL: publicBase } : {}),
          },
        },
      },
    });

  // Upload valid PNG (default alt stays empty so raw filenames never leak into captions)
  const pngFile = new File([SAMPLE_PNG], "desk.png", { type: "image/png" });
  const uploaded = await uploadBlogImage(pngFile, makeRequest(), new Date("2027-01-15T00:00:00Z"));
  assert.match(uploaded.key, /^blog\/2027\/01\/[a-z0-9]+\.png$/);
  assert.equal(uploaded.url, `/media/${uploaded.key}`);
  assert.equal(uploaded.contentType, "image/png");
  assert.equal(uploaded.size, SAMPLE_PNG.byteLength);
  assert.equal(uploaded.alt, "");

  // Custom public CDN base URL returns full public URL
  const cdnUploaded = await uploadBlogImage(
    pngFile,
    makeRequest({}, "https://img.majorasuka.top/"),
    new Date("2027-01-15T00:00:00Z"),
  );
  assert.equal(cdnUploaded.url, `https://img.majorasuka.top/${cdnUploaded.key}`);
  assert.equal(cdnUploaded.alt, "");

  // Fetch uploaded image via GET
  const getRes = await getBlogMediaResponse(uploaded.key, makeRequest(), "GET");
  assert.equal(getRes.status, 200);
  assert.equal(getRes.headers.get("content-type"), "image/png");
  assert.equal(getRes.headers.get("x-content-type-options"), "nosniff");
  assert.match(getRes.headers.get("cache-control") ?? "", /immutable/);
  const servedBytes = new Uint8Array(await getRes.arrayBuffer());
  assert.deepEqual(servedBytes, SAMPLE_PNG);

  // HEAD + ETag 304 Not Modified
  const etag = getRes.headers.get("etag");
  assert.ok(etag);
  const headRes = await getBlogMediaResponse(uploaded.key, makeRequest(), "HEAD");
  assert.equal(headRes.status, 200);
  assert.equal(headRes.headers.get("content-length"), String(SAMPLE_PNG.byteLength));
  const notModRes = await getBlogMediaResponse(
    uploaded.key,
    makeRequest({ "if-none-match": etag }),
    "GET",
  );
  assert.equal(notModRes.status, 304);

  // Reject unsafe keys and missing objects
  const badKeyRes = await getBlogMediaResponse("../secret.png", makeRequest(), "GET");
  assert.equal(badKeyRes.status, 404);
  const missingRes = await getBlogMediaResponse(
    "blog/2027/01/0000000000000000.png",
    makeRequest(),
    "GET",
  );
  assert.equal(missingRes.status, 404);

  // Reject SVG / non-image payloads even if MIME says image/png
  const svgFile = new File(['<svg xmlns="http://www.w3.org/2000/svg"></svg>'], "xss.svg", {
    type: "image/png",
  });
  await assert.rejects(
    () => uploadBlogImage(svgFile, makeRequest()),
    (err) => err instanceof MediaUploadError && err.status === 400,
  );
});

test("Markdown image parser handles standalone, inline, and unsafe URLs", () => {
  const md = [
    "第一段文字",
    "![图表](/media/blog/2027/01/demo.webp)",
    "看下图：![示意图](https://img.majorasuka.top/blog/2027/01/a.webp) 补充说明",
    "![外链](https://example.com/a.jpg '外链图注')",
    "![坏链](javascript:alert(1))",
    "第二段文字",
  ].join("\n");

  const blocks = parseMarkdownToBlocks(md);
  assert.deepEqual(blocks, [
    { type: "paragraph", text: "第一段文字" },
    { type: "image", src: "/media/blog/2027/01/demo.webp", alt: "图表" },
    { type: "paragraph", text: "看下图：" },
    { type: "image", src: "https://img.majorasuka.top/blog/2027/01/a.webp", alt: "示意图" },
    { type: "paragraph", text: "补充说明" },
    { type: "image", src: "https://example.com/a.jpg", alt: "外链", caption: "外链图注" },
    { type: "paragraph", text: "![坏链](javascript:alert(1)) 第二段文字" },
  ]);

  assert.equal(extractSummary("![封面](/media/blog/2027/01/a.png)\n\n真正摘要"), "真正摘要");
});

test("Private posts and private media are protected from unauthenticated access", async (t) => {
  const proxy = await getPlatformProxy({
    configPath: "wrangler.json",
    persist: false,
    remoteBindings: false,
  });
  t.after(() => proxy.dispose());
  const { DB, MEDIA } = proxy.env;
  const makeRequest = (headers = {}, envExtras = {}) =>
    Object.assign(new Request("http://localhost/test", { headers }), {
      runtime: {
        cloudflare: {
          env: {
            DB,
            MEDIA,
            BLOG_VIEWER_KEY: "secret-garden-key",
            MEDIA_PUBLIC_BASE_URL: "https://img.majorasuka.top",
            ...envExtras,
          },
        },
      },
    });

  for (const file of ["0001_blog_posts.sql", "0003_blog_visibility.sql"]) {
    const migration = await readFile(new URL(`../d1/migrations/${file}`, import.meta.url), "utf8");
    await DB.batch(
      migration
        .split(";")
        .filter((sql) => sql.trim())
        .map((sql) => DB.prepare(sql)),
    );
  }

  const pub = await saveBlogPost(
    { title: "Public Post", date: "2027-01-01", category: "生活随笔", markdown: "公开正文" },
    makeRequest(),
  );
  const priv = await saveBlogPost(
    {
      title: "Private Post",
      date: "2027-01-02",
      category: "生活随笔",
      visibility: "private",
      markdown: "私密正文",
    },
    makeRequest(),
  );
  assert.equal(pub.visibility, "public");
  assert.equal(priv.visibility, "private");

  // Unauthenticated reads only see public posts and do not leak private neighbors.
  assert.deepEqual(
    (await listBlogIndex(makeRequest(), false)).map((p) => p.slug),
    [pub.slug],
  );
  assert.equal(await getBlogArticle(priv.slug, makeRequest(), false), null);
  assert.equal((await getBlogArticle(pub.slug, makeRequest(), false)).prev, null);

  // Authorized / admin reads see both posts.
  assert.deepEqual(
    (await listBlogIndex(makeRequest(), true)).map((p) => p.slug),
    [priv.slug, pub.slug],
  );
  assert.equal((await getBlogArticle(priv.slug, makeRequest(), true)).post.visibility, "private");
  assert.equal((await listAdminPosts(makeRequest())).length, 2);

  // Private media always returns same-origin /media/private/... and requires viewer/admin auth.
  const pngFile = new File([SAMPLE_PNG], "secret.png", { type: "image/png" });
  const privImg = await uploadBlogImage(
    pngFile,
    makeRequest(),
    new Date("2027-01-15T00:00:00Z"),
    { visibility: "private" },
  );
  assert.match(privImg.key, /^private\/blog\/2027\/01\/[a-z0-9]+\.png$/);
  assert.equal(privImg.url, `/media/${privImg.key}`);

  const unauthImgRes = await getBlogMediaResponse(privImg.key, makeRequest(), "GET");
  assert.equal(unauthImgRes.status, 404);
  assert.equal(unauthImgRes.headers.get("cache-control"), "no-store");

  const rawCookie = await createBlogViewerCookie(makeRequest());
  assert.ok(rawCookie);
  const cookieHeader = rawCookie.split(";")[0];
  const authImgRes = await getBlogMediaResponse(
    privImg.key,
    makeRequest({ cookie: cookieHeader }),
    "GET",
  );
  assert.equal(authImgRes.status, 200);
  assert.match(authImgRes.headers.get("cache-control") ?? "", /^private/);
  assert.equal(authImgRes.headers.get("vary"), "cookie");
});

test("Markdown math parser handles block and inline LaTeX safely", () => {
  const md = [
    "单行公式：",
    "$$ E = mc^2 $$",
    "多行公式：",
    "$$",
    "\\int_0^1 x^2 \\, dx = \\frac{1}{3}",
    "$$",
    "结尾段落。",
  ].join("\n");

  const blocks = parseMarkdownToBlocks(md);
  assert.deepEqual(blocks, [
    { type: "paragraph", text: "单行公式：" },
    { type: "math", content: "E = mc^2" },
    { type: "paragraph", text: "多行公式：" },
    { type: "math", content: "\\int_0^1 x^2 \\, dx = \\frac{1}{3}" },
    { type: "paragraph", text: "结尾段落。" },
  ]);

  assert.deepEqual(tokenizeInlineMath("满足 $a^2 + b^2 = c^2$ 即可"), [
    { type: "text", text: "满足 " },
    { type: "math", content: "a^2 + b^2 = c^2" },
    { type: "text", text: " 即可" },
  ]);
  assert.deepEqual(tokenizeInlineMath("价格 $5 and $10 不变"), [
    { type: "text", text: "价格 $5 and $10 不变" },
  ]);
  assert.deepEqual(tokenizeInlineMath("转义 \\$x$ 和代码 `$y$`"), [
    { type: "text", text: "转义 $x$ 和代码 `$y$`" },
  ]);
});
