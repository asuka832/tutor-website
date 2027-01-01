import { createFileRoute } from "@tanstack/react-router";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

export const Route = createFileRoute("/api/blog/posts")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const { listBlogIndex, listBlogPosts } = await import("@/lib/blog-store.server");
          const posts =
            new URL(request.url).searchParams.get("view") === "index"
              ? await listBlogIndex(request)
              : await listBlogPosts(request);
          return new Response(JSON.stringify({ posts }), {
            status: 200,
            headers: JSON_HEADERS,
          });
        } catch (err) {
          console.error("[api/blog/posts] GET failed:", err);
          return new Response(JSON.stringify({ error: "加载文章列表失败" }), {
            status: 500,
            headers: JSON_HEADERS,
          });
        }
      },
    },
  },
});
