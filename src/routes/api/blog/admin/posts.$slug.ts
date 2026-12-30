import { createFileRoute } from "@tanstack/react-router";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

export const Route = createFileRoute("/api/blog/admin/posts/$slug")({
  server: {
    handlers: {
      DELETE: async ({ params, request }) => {
        const { verifyAdminRequest, unauthorizedJson } = await import(
          "@/lib/tutoring-admin-auth.server"
        );
        if (!(await verifyAdminRequest(request))) {
          return unauthorizedJson();
        }

        try {
          const { deleteBlogPost } = await import("@/lib/blog-store.server");
          await deleteBlogPost(params.slug, request);
          return new Response(JSON.stringify({ ok: true }), {
            status: 200,
            headers: JSON_HEADERS,
          });
        } catch (err) {
          console.error("[api/blog/admin/posts/$slug] DELETE failed:", err);
          return new Response(JSON.stringify({ error: "删除文章失败" }), {
            status: 500,
            headers: JSON_HEADERS,
          });
        }
      },
    },
  },
});
