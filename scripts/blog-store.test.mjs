import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { getPlatformProxy } from "wrangler";
import {
  deleteBlogPost,
  getBlogArticle,
  listAdminPosts,
  listBlogIndex,
  listBlogPosts,
  saveBlogPost,
} from "../src/lib/blog-store.server.ts";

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
  const migration = await readFile(
    new URL("../d1/migrations/0001_blog_posts.sql", import.meta.url),
    "utf8",
  );
  await DB.batch(
    migration
      .split(";")
      .filter((sql) => sql.trim())
      .map((sql) => DB.prepare(sql)),
  );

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
      "正文\n\n## 标题\n\n- 一\n- 二\n\n> 引用\n\n> [!NOTE] 提示\n> 说明\n\n```js\n  let x = 1;\n```",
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
