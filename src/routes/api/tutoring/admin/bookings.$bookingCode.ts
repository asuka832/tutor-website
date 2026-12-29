import { createFileRoute } from "@tanstack/react-router";
import {
  adminUpdateBookingSchema,
  bookingCodeSchema,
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

export const Route = createFileRoute(
  "/api/tutoring/admin/bookings/$bookingCode",
)({
  server: {
    handlers: {
      PATCH: async ({ params, request }) => {
        const { unauthorizedJson, verifyAdminRequest } = await import(
          "@/lib/tutoring-admin-auth.server"
        );
        if (!(await verifyAdminRequest(request))) {
          return unauthorizedJson();
        }

        const codeParsed = bookingCodeSchema.safeParse(params.bookingCode);
        if (!codeParsed.success) {
          return jsonResponse({ error: "无效的预约码" }, 400);
        }

        let payload: unknown;
        try {
          payload = await request.json();
        } catch {
          return jsonResponse({ error: "请求体需要为合法 JSON 格式" }, 400);
        }

        const bodyParsed = adminUpdateBookingSchema.safeParse(payload);
        if (!bodyParsed.success) {
          return jsonResponse(
            {
              error:
                bodyParsed.error.issues[0]?.message ?? "更新参数无效",
            },
            400,
          );
        }

        try {
          const { updateAdminBooking } = await import(
            "@/lib/tutoring-store.server"
          );
          const booking = await updateAdminBooking(
            codeParsed.data,
            bodyParsed.data,
            request,
          );
          if (!booking) {
            return jsonResponse({ error: "未找到对应的预约记录" }, 404);
          }
          return jsonResponse({ booking }, 200);
        } catch (err) {
          console.error(
            "[api/tutoring/admin/bookings/$bookingCode] PATCH failed:",
            err,
          );
          return jsonResponse({ error: "更新预约失败，请稍后重试" }, 500);
        }
      },
    },
  },
});
