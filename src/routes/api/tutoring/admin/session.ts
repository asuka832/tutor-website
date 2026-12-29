import { createFileRoute } from "@tanstack/react-router";
import { adminLoginSchema } from "@/lib/tutoring-schema";

const BASE_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders?: Record<string, string>,
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...BASE_HEADERS, ...extraHeaders },
  });
}

export const Route = createFileRoute("/api/tutoring/admin/session")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { verifyAdminRequest } = await import(
          "@/lib/tutoring-admin-auth.server"
        );
        const authenticated = await verifyAdminRequest(request);
        return jsonResponse({ authenticated }, 200);
      },

      POST: async ({ request }) => {
        let payload: unknown;
        try {
          payload = await request.json();
        } catch {
          return jsonResponse({ error: "请求体需要为合法 JSON 格式" }, 400);
        }

        const parsed = adminLoginSchema.safeParse(payload);
        if (!parsed.success) {
          return jsonResponse(
            { error: parsed.error.issues[0]?.message ?? "请输入管理员口令" },
            400,
          );
        }

        const { createAdminSessionCookie, verifyAdminPassword } = await import(
          "@/lib/tutoring-admin-auth.server"
        );
        const check = await verifyAdminPassword(parsed.data.password, request);
        if (!check.ok) {
          return jsonResponse({ error: check.error }, check.status);
        }

        const cookie = await createAdminSessionCookie(request);
        if (!cookie) {
          return jsonResponse({ error: "无法签发登录会话" }, 500);
        }

        return jsonResponse(
          { authenticated: true },
          200,
          { "set-cookie": cookie },
        );
      },

      DELETE: async ({ request }) => {
        const { clearAdminSessionCookie } = await import(
          "@/lib/tutoring-admin-auth.server"
        );
        return jsonResponse(
          { authenticated: false },
          200,
          { "set-cookie": clearAdminSessionCookie(request) },
        );
      },
    },
  },
});
