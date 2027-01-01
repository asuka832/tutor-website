import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

const categoryNameSchema = z
  .string()
  .trim()
  .min(1, "请输入分类名称")
  .max(24, "分类名称不超过 24 个字")
  .refine((v) => v !== "全部", "「全部」为系统保留名称");

export const Route = createFileRoute("/api/blog/admin/categories")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { verifyAdminRequest, unauthorizedJson } =
          await import("@/lib/tutoring-admin-auth.server");
        if (!(await verifyAdminRequest(request))) {
          return unauthorizedJson();
        }
        try {
          const { listBlogCategories } = await import("@/lib/blog-store.server");
          const categories = await listBlogCategories(request);
          return new Response(JSON.stringify({ categories }), {
            status: 200,
            headers: JSON_HEADERS,
          });
        } catch (err) {
          console.error("[api/blog/admin/categories] GET failed:", err);
          return new Response(JSON.stringify({ error: "读取分类失败" }), {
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

        let body: { name?: unknown };
        try {
          body = (await request.json()) as { name?: unknown };
        } catch {
          return new Response(JSON.stringify({ error: "请求格式不正确" }), {
            status: 400,
            headers: JSON_HEADERS,
          });
        }

        const parsed = categoryNameSchema.safeParse(body?.name);
        if (!parsed.success) {
          return new Response(
            JSON.stringify({ error: parsed.error.issues[0]?.message ?? "分类名称无效" }),
            { status: 400, headers: JSON_HEADERS },
          );
        }

        try {
          const { createBlogCategory } = await import("@/lib/blog-store.server");
          const result = await createBlogCategory(parsed.data, request);
          return new Response(JSON.stringify(result), {
            status: result.created ? 201 : 200,
            headers: JSON_HEADERS,
          });
        } catch (err) {
          console.error("[api/blog/admin/categories] POST failed:", err);
          return new Response(JSON.stringify({ error: "添加分类失败，请重试" }), {
            status: 500,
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

        let rawName: unknown = new URL(request.url).searchParams.get("name");
        if (rawName === null) {
          try {
            const body = (await request.json()) as { name?: unknown };
            rawName = body?.name;
          } catch {
            rawName = "";
          }
        }

        const parsed = categoryNameSchema.safeParse(rawName);
        if (!parsed.success) {
          return new Response(
            JSON.stringify({ error: parsed.error.issues[0]?.message ?? "分类名称无效" }),
            { status: 400, headers: JSON_HEADERS },
          );
        }

        try {
          const { deleteBlogCategory } = await import("@/lib/blog-store.server");
          const result = await deleteBlogCategory(parsed.data, request);
          return new Response(JSON.stringify(result), {
            status: 200,
            headers: JSON_HEADERS,
          });
        } catch (err) {
          console.error("[api/blog/admin/categories] DELETE failed:", err);
          return new Response(JSON.stringify({ error: "删除分类失败，请重试" }), {
            status: 500,
            headers: JSON_HEADERS,
          });
        }
      },
    },
  },
});
