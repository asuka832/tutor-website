import { createFileRoute } from "@tanstack/react-router";
import { labCardIdSchema, trackLabSchema } from "@/lib/tutoring-schema";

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

export const Route = createFileRoute("/api/tutoring/labs/$cardId")({
  server: {
    handlers: {
      POST: async ({ params, request }) => {
        const idParsed = labCardIdSchema.safeParse(params.cardId);
        if (!idParsed.success) {
          return jsonResponse({ error: "无效的互动实验编号" }, 400);
        }

        let payload: unknown;
        try {
          payload = await request.json();
        } catch {
          return jsonResponse({ error: "请求体格式无效" }, 400);
        }

        const bodyParsed = trackLabSchema.safeParse(payload);
        if (!bodyParsed.success) {
          return jsonResponse({ error: "无效的操作类型" }, 400);
        }

        try {
          const { trackLabMetric } = await import("@/lib/tutoring-store.server");
          const metric = await trackLabMetric(
            idParsed.data,
            bodyParsed.data.action,
            request,
          );
          return jsonResponse({ metric }, 200);
        } catch (err) {
          console.error("[api/tutoring/labs] POST failed:", err);
          return jsonResponse({ error: "记录实验互动失败" }, 500);
        }
      },
    },
  },
});
