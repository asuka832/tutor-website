import { createFileRoute } from "@tanstack/react-router";
import {
  adminTestNotifySchema,
  notifySettingsSchema,
  type AdminBookingRecord,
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

export const Route = createFileRoute("/api/tutoring/admin/notifications")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { unauthorizedJson, verifyAdminRequest } = await import(
          "@/lib/tutoring-admin-auth.server"
        );
        if (!(await verifyAdminRequest(request))) {
          return unauthorizedJson();
        }

        try {
          const [{ getNotifySettings, listNotifyLogs }, { getNotifyEnvHints }] =
            await Promise.all([
              import("@/lib/tutoring-store.server"),
              import("@/lib/tutoring-notify.server"),
            ]);
          const [settings, logs] = await Promise.all([
            getNotifySettings(request),
            listNotifyLogs(20, request),
          ]);
          return jsonResponse(
            {
              settings,
              envHints: getNotifyEnvHints(request),
              logs,
            },
            200,
          );
        } catch (err) {
          console.error("[api/tutoring/admin/notifications] GET failed:", err);
          return jsonResponse({ error: "读取提醒设置失败" }, 500);
        }
      },

      PUT: async ({ request }) => {
        const { unauthorizedJson, verifyAdminRequest } = await import(
          "@/lib/tutoring-admin-auth.server"
        );
        if (!(await verifyAdminRequest(request))) {
          return unauthorizedJson();
        }

        let payload: unknown;
        try {
          payload = await request.json();
        } catch {
          return jsonResponse({ error: "请求体需要为合法 JSON 格式" }, 400);
        }

        const parsed = notifySettingsSchema.safeParse(payload);
        if (!parsed.success) {
          return jsonResponse(
            {
              error: parsed.error.issues[0]?.message ?? "提醒设置格式有误",
            },
            400,
          );
        }

        try {
          const { saveNotifySettings } = await import(
            "@/lib/tutoring-store.server"
          );
          const settings = await saveNotifySettings(parsed.data, request);
          return jsonResponse({ settings }, 200);
        } catch (err) {
          console.error("[api/tutoring/admin/notifications] PUT failed:", err);
          return jsonResponse({ error: "保存提醒设置失败" }, 500);
        }
      },

      POST: async ({ request }) => {
        const { unauthorizedJson, verifyAdminRequest } = await import(
          "@/lib/tutoring-admin-auth.server"
        );
        if (!(await verifyAdminRequest(request))) {
          return unauthorizedJson();
        }

        let raw: unknown = {};
        try {
          const text = await request.text();
          if (text.trim()) raw = JSON.parse(text);
        } catch {
          return jsonResponse({ error: "请求体需要为合法 JSON 格式" }, 400);
        }

        const parsed = adminTestNotifySchema.safeParse(raw);
        if (!parsed.success) {
          return jsonResponse({ error: "无效的测试通道参数" }, 400);
        }

        const nowIso = new Date().toISOString();
        const sampleBooking: AdminBookingRecord = {
          id: 0,
          bookingCode: "TEST",
          role: "parent",
          studentName: "测试同学",
          grade: "高二",
          subject: "高中数学",
          lessonMode: "线上 1 对 1",
          preferredSlot: "周六上午",
          contact: "wechat_test_demo",
          note: "这是一条来自老师接单后台的测试提醒，说明新单推送链路已打通！",
          teacherNotes: "",
          status: "pending",
          createdAt: nowIso,
          updatedAt: nowIso,
        };

        try {
          const [{ dispatchBookingNotifications }, { listNotifyLogs }] =
            await Promise.all([
              import("@/lib/tutoring-notify.server"),
              import("@/lib/tutoring-store.server"),
            ]);
          const results = await dispatchBookingNotifications(sampleBooking, {
            request,
            isTest: true,
            onlyChannel: parsed.data.channel,
          });
          const logs = await listNotifyLogs(20, request);
          if (results.length === 0) {
            return jsonResponse(
              {
                error: "当前尚未开启任何提醒通道，请先启用至少一个通道并填写配置后再测试",
                results: [],
                logs,
              },
              400,
            );
          }
          return jsonResponse({ results, logs }, 200);
        } catch (err) {
          console.error("[api/tutoring/admin/notifications] POST failed:", err);
          return jsonResponse({ error: "发送测试提醒失败" }, 500);
        }
      },
    },
  },
});
