import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

const savePostSchema = z.object({
  slug: z.string().min(1).max(80).optional(),
  updatedAt: z.string().max(40).optional(),
  title: z.string().trim().min(1, "请填写文章标题").max(120, "标题太长了"),
  date: z.iso.date("请填写有效的发布日期").optional(),
  category: z
    .string()
    .trim()
    .min(1, "请选择或添加文章分类")
    .max(24, "分类名称不超过 24 个字")
    .refine((v) => v !== "全部", "「全部」为系统保留名称"),
  visibility: z.enum(["public", "private"]).optional(),
  tags: z.array(z.string().max(24)).max(8).optional(),
  summary: z.string().max(240).optional(),
  featured: z.boolean().optional(),
  relatedTutoring: z
    .object({
      label: z.string().trim().min(1, "请填写家教入口标题").max(120),
      description: z.string().trim().max(240),
      hash: z.enum(["notes", "subjects", "contact", "profile", "labs"]).optional(),
    })
    .nullable()
    .optional(),
  markdown: z.string().trim().min(1, "请填写文章正文").max(100000, "正文过长"),
});

export const Route = createFileRoute("/api/blog/admin/posts")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { verifyAdminRequest, unauthorizedJson } =
          await import("@/lib/tutoring-admin-auth.server");
        if (!(await verifyAdminRequest(request))) {
          return unauthorizedJson();
        }
        try {
          const { listAdminPosts, listBlogCategories } = await import("@/lib/blog-store.server");
          const [posts, categories] = await Promise.all([
            listAdminPosts(request),
            listBlogCategories(request),
          ]);
          return new Response(JSON.stringify({ posts, categories }), {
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
        const { verifyAdminRequest, unauthorizedJson } =
          await import("@/lib/tutoring-admin-auth.server");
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

        const parsed = savePostSchema.safeParse(payload);
        if (!parsed.success) {
          return new Response(
            JSON.stringify({
              error: parsed.error.issues[0]?.message ?? "文章内容校验失败",
            }),
            { status: 400, headers: JSON_HEADERS },
          );
        }

        try {
          const { saveBlogPost } = await import("@/lib/blog-store.server");
          const post = await saveBlogPost(parsed.data, request);
          if (!post) {
            return Response.json(
              { error: "文章已被修改或删除，请刷新文章列表后重试。" },
              {
                status: 409,
                headers: JSON_HEADERS,
              },
            );
          }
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
