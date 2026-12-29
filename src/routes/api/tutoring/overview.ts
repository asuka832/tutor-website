import { createFileRoute } from "@tanstack/react-router";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

export const Route = createFileRoute("/api/tutoring/overview")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const { getTutoringOverview } = await import("@/lib/tutoring-store.server");
          const overview = await getTutoringOverview(request);
          return new Response(JSON.stringify(overview), {
            status: 200,
            headers: JSON_HEADERS,
          });
        } catch (err) {
          console.error("[api/tutoring/overview] GET failed:", err);
          return new Response(
            JSON.stringify({ error: "加载辅导数据失败，请稍后重试" }),
            { status: 500, headers: JSON_HEADERS },
          );
        }
      },
    },
  },
});
