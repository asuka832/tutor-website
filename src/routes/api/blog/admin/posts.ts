import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

const upsertPostSchema = z.object({
  slug: z.string().max(80).optional(),
  title: z.string().trim().min(1, "请填写文章标题").max(120, "标题太长了"),
  date: z.string().max(20).optional(),
  category: z.enum(["讲题笔记", "生信与代码", "生活随笔"]).default("生活随笔"),
  tags: z.array(z.string().max(24)).max(8).optional(),
  summary: z.string().max(240).optional(),
  markdown: z.string().trim().min(1, "请填写文章正文").max(100000, "正文过长"),
});

export const Route = createFileRoute("/api/blog/admin/posts")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { verifyAdminRequest, unauthorizedJson } = await import(
          "@/lib/tutoring-admin-auth.server"
        );
        if (!(await verifyAdminRequest(request))) {
          return unauthorizedJson();
        }
        try {
          const { listCustomBlogPosts } = await import("@/lib/blog-store.server");
          const posts = await listCustomBlogPosts(request);
          return new Response(JSON.stringify({ posts }), {
            status: 200,
            headers: JSON_HEADERS,
          });
        } catch (err) {
          console.error("[api/blog/admin/posts] GET failed:", err);
          return new Response(JSON.stringify({ error: "读取文章失败" }), {
            status: 500,
            headers: JSON_HEADERS,
          });
        }
      },

      POST: async ({ request }) => {
        const { verifyAdminRequest, unauthorizedJson } = await import(
          "@/lib/tutoring-admin-auth.server"
        );
        if (!(await verifyAdminRequest(request))) {
          return unauthorizedJson();
        }

        let payload: unknown;
        try {
          payload = await request.json();
        } catch {
          return new Response(JSON.stringify({ error: "请求格式不正确" }), {
            status: 400,
            headers: JSON_HEADERS,
          });
        }

        const parsed = upsertPostSchema.safeParse(payload);
        if (!parsed.success) {
          return new Response(
            JSON.stringify({
              error: parsed.error.issues[0]?.message ?? "文章内容校验失败",
            }),
            { status: 400, headers: JSON_HEADERS },
          );
        }

        try {
          const { upsertBlogPost } = await import("@/lib/blog-store.server");
          const post = await upsertBlogPost(parsed.data, request);
          return new Response(JSON.stringify({ post }), {
            status: 200,
            headers: JSON_HEADERS,
          });
        } catch (err) {
          console.error("[api/blog/admin/posts] POST failed:", err);
          return new Response(JSON.stringify({ error: "发布文章失败，请重试" }), {
            status: 500,
            headers: JSON_HEADERS,
          });
        }
      },
    },
  },
});
