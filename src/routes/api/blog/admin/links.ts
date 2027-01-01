import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

const createLinkSchema = z.object({
  name: z.string().trim().min(1, "请输入站点名称").max(40, "站点名称不超过 40 字"),
  url: z.string().trim().min(1, "请输入站点网址").max(300, "网址过长"),
  description: z.string().trim().max(120, "简介不超过 120 字").optional(),
  avatarUrl: z.string().trim().max(300, "头像链接过长").optional().nullable(),
});

export const Route = createFileRoute("/api/blog/admin/links")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { verifyAdminRequest, unauthorizedJson } =
          await import("@/lib/tutoring-admin-auth.server");
        if (!(await verifyAdminRequest(request))) {
          return unauthorizedJson();
        }

        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return new Response(JSON.stringify({ error: "请求格式不正确" }), {
            status: 400,
            headers: JSON_HEADERS,
          });
        }

        const parsed = createLinkSchema.safeParse(body);
        if (!parsed.success) {
          return new Response(
            JSON.stringify({ error: parsed.error.issues[0]?.message ?? "参数无效" }),
            { status: 400, headers: JSON_HEADERS },
          );
        }

        try {
          const { createBlogLink } = await import("@/lib/blog-links.server");
          const link = await createBlogLink(request, parsed.data);
          return new Response(JSON.stringify({ link }), {
            status: 201,
            headers: JSON_HEADERS,
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : "新增友链失败";
          return new Response(JSON.stringify({ error: message }), {
            status: 400,
            headers: JSON_HEADERS,
          });
        }
      },

      DELETE: async ({ request }) => {
        const { verifyAdminRequest, unauthorizedJson } =
          await import("@/lib/tutoring-admin-auth.server");
        if (!(await verifyAdminRequest(request))) {
          return unauthorizedJson();
        }

        const id = new URL(request.url).searchParams.get("id")?.trim();
        if (!id) {
          return new Response(JSON.stringify({ error: "缺少友链 id" }), {
            status: 400,
            headers: JSON_HEADERS,
          });
        }

        try {
          const { deleteBlogLink } = await import("@/lib/blog-links.server");
          const deleted = await deleteBlogLink(request, id);
          if (!deleted) {
            return new Response(JSON.stringify({ error: "未找到对应友链" }), {
              status: 404,
              headers: JSON_HEADERS,
            });
          }
          return new Response(JSON.stringify({ ok: true }), {
            status: 200,
            headers: JSON_HEADERS,
          });
        } catch (err) {
          console.error("[api/blog/admin/links] DELETE failed:", err);
          return new Response(JSON.stringify({ error: "删除友链失败" }), {
            status: 500,
            headers: JSON_HEADERS,
          });
        }
      },
    },
  },
});
