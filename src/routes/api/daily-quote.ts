import { createFileRoute } from "@tanstack/react-router";
import { getFallbackDailyQuote } from "@/lib/daily-quote";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "public, max-age=300",
};

export const Route = createFileRoute("/api/daily-quote")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const { getDailyQuote } = await import("@/lib/daily-quote.server");
          const quote = await getDailyQuote();
          return new Response(JSON.stringify(quote), {
            status: 200,
            headers: JSON_HEADERS,
          });
        } catch (err) {
          console.error("[api/daily-quote] GET failed:", err);
          return new Response(JSON.stringify(getFallbackDailyQuote()), {
            status: 200,
            headers: JSON_HEADERS,
          });
        }
      },
    },
  },
});
