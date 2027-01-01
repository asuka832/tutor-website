import { createFileRoute } from "@tanstack/react-router";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

export const Route = createFileRoute("/api/blog/posts/$slug")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        try {
          const { getBlogArticle } = await import("@/lib/blog-store.server");
          const { verifyViewerRequest } = await import("@/lib/blog-viewer-auth.server");
          const includePrivate = await verifyViewerRequest(request);
          const article = await getBlogArticle(params.slug, request, includePrivate);
          if (!article) {
            return new Response(JSON.stringify({ error: "未找到该文章" }), {
              status: 404,
              headers: JSON_HEADERS,
            });
          }
          return new Response(JSON.stringify(article), {
            status: 200,
            headers: JSON_HEADERS,
          });
        } catch (err) {
          console.error("[api/blog/posts/$slug] GET failed:", err);
          return new Response(JSON.stringify({ error: "加载文章失败" }), {
            status: 500,
            headers: JSON_HEADERS,
          });
        }
      },
    },
  },
});
