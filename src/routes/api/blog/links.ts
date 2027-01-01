import { createFileRoute } from "@tanstack/react-router";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

export const Route = createFileRoute("/api/blog/links")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const { listBlogLinks } = await import("@/lib/blog-links.server");
          const links = await listBlogLinks(request);
          return new Response(JSON.stringify({ links }), {
            status: 200,
            headers: JSON_HEADERS,
          });
        } catch (err) {
          console.error("[api/blog/links] GET failed:", err);
          return new Response(JSON.stringify({ error: "读取友链失败" }), {
            status: 500,
            headers: JSON_HEADERS,
          });
        }
      },
    },
  },
});
