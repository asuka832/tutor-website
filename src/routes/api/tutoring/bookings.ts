import { createFileRoute } from "@tanstack/react-router";
import {
  bookingCodeSchema,
  createBookingSchema,
} from "@/lib/tutoring-schema";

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

export const Route = createFileRoute("/api/tutoring/bookings")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const rawCode = url.searchParams.get("code") ?? "";
        const parsed = bookingCodeSchema.safeParse(rawCode);
        if (!parsed.success) {
          return jsonResponse(
            {
              error: parsed.error.issues[0]?.message ?? "预约码格式无效",
            },
            400,
          );
        }

        try {
          const { getTutoringBookingByCode } = await import(
            "@/lib/tutoring-store.server"
          );
          const booking = await getTutoringBookingByCode(parsed.data, request);
          if (!booking) {
            return jsonResponse(
              { error: "未找到该预约码对应的试听记录，请核对后重试" },
              404,
            );
          }
          return jsonResponse({ booking }, 200);
        } catch (err) {
          console.error("[api/tutoring/bookings] GET failed:", err);
          return jsonResponse({ error: "查询预约状态失败，请稍后重试" }, 500);
        }
      },

      POST: async ({ request }) => {
        let payload: unknown;
        try {
          payload = await request.json();
        } catch {
          return jsonResponse({ error: "请求体需要为合法 JSON 格式" }, 400);
        }

        const parsed = createBookingSchema.safeParse(payload);
        if (!parsed.success) {
          const fieldErrors: Record<string, string> = {};
          for (const issue of parsed.error.issues) {
            const key = String(issue.path[0] ?? "form");
            if (!fieldErrors[key]) {
              fieldErrors[key] = issue.message;
            }
          }
          return jsonResponse(
            {
              error: parsed.error.issues[0]?.message ?? "请检查预约信息是否填写完整",
              fieldErrors,
            },
            400,
          );
        }

        try {
          const [{ createTutoringBookingWithRecord }, { scheduleBackgroundNotify }] =
            await Promise.all([
              import("@/lib/tutoring-store.server"),
              import("@/lib/tutoring-notify.server"),
            ]);
          const { receipt, record } = await createTutoringBookingWithRecord(
            parsed.data,
            request,
          );
          scheduleBackgroundNotify(record, request);
          return jsonResponse({ booking: receipt }, 201);
        } catch (err) {
          console.error("[api/tutoring/bookings] POST failed:", err);
          return jsonResponse({ error: "提交预约失败，请稍后重试" }, 500);
        }
      },
    },
  },
});
