import { createFileRoute } from "@tanstack/react-router";
import { noteIndexSchema, trackNoteSchema } from "@/lib/tutoring-schema";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: JSON_HEADERS,
  });
}

export const Route = createFileRoute("/api/tutoring/notes/$noteIndex")({
  server: {
    handlers: {
      POST: async ({ params, request }) => {
        const idxParsed = noteIndexSchema.safeParse(params.noteIndex);
        if (!idxParsed.success) {
          return jsonResponse({ error: "无效的讲义编号" }, 400);
        }

        let payload: unknown;
        try {
          payload = await request.json();
        } catch {
          return jsonResponse({ error: "请求体格式无效" }, 400);
        }

        const bodyParsed = trackNoteSchema.safeParse(payload);
        if (!bodyParsed.success) {
          return jsonResponse({ error: "无效的操作类型" }, 400);
        }

        try {
          const { trackNoteMetric } = await import("@/lib/tutoring-store.server");
          const metric = await trackNoteMetric(
            idxParsed.data,
            bodyParsed.data.action,
            request,
          );
          return jsonResponse({ metric }, 200);
        } catch (err) {
          console.error("[api/tutoring/notes] POST failed:", err);
          return jsonResponse({ error: "记录讲义统计失败" }, 500);
        }
      },
    },
  },
});
