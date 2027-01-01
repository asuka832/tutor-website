import { createFileRoute } from "@tanstack/react-router";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

export const Route = createFileRoute("/api/blog/admin/posts/$slug")({
  server: {
    handlers: {
      DELETE: async ({ params, request }) => {
        const { verifyAdminRequest, unauthorizedJson } =
          await import("@/lib/tutoring-admin-auth.server");
        if (!(await verifyAdminRequest(request))) {
          return unauthorizedJson();
        }

        try {
          const { deleteBlogPost } = await import("@/lib/blog-store.server");
          const updatedAt = request.headers.get("x-post-updated-at");
          const removed = await deleteBlogPost(params.slug, request, updatedAt ?? undefined);
          if (!removed) {
            return Response.json(
              { error: "文章已被修改或删除，请刷新文章列表。" },
              {
                status: 409,
                headers: JSON_HEADERS,
              },
            );
          }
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
