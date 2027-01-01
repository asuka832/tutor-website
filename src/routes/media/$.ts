import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/media/$")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        try {
          const { getBlogMediaResponse } = await import("@/lib/blog-media.server");
          return await getBlogMediaResponse(params._splat ?? "", request, "GET");
        } catch (err) {
          console.error("[media/$] GET failed:", err);
          return new Response("Media storage unavailable", {
            status: 503,
            headers: {
              "content-type": "text/plain; charset=utf-8",
              "cache-control": "no-store",
            },
          });
        }
      },
      HEAD: async ({ params, request }) => {
        try {
          const { getBlogMediaResponse } = await import("@/lib/blog-media.server");
          return await getBlogMediaResponse(params._splat ?? "", request, "HEAD");
        } catch (err) {
          console.error("[media/$] HEAD failed:", err);
          return new Response(null, {
            status: 503,
            headers: { "cache-control": "no-store" },
          });
        }
      },
    },
  },
});
