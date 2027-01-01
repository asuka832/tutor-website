import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const BASE_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

const unlockSchema = z.object({
  key: z.string().trim().min(1, "请输入暗号").max(200),
});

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

export const Route = createFileRoute("/api/blog/viewer/session")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { verifyViewerRequest } = await import("@/lib/blog-viewer-auth.server");
        const unlocked = await verifyViewerRequest(request);
        return jsonResponse({ unlocked }, 200);
      },

      POST: async ({ request }) => {
        let payload: unknown;
        try {
          payload = await request.json();
        } catch {
          return jsonResponse({ error: "请求格式不正确" }, 400);
        }

        const parsed = unlockSchema.safeParse(payload);
        if (!parsed.success) {
          return jsonResponse(
            { error: parsed.error.issues[0]?.message ?? "请输入暗号" },
            400,
          );
        }

        const { createBlogViewerCookie, verifyViewerKey } = await import(
          "@/lib/blog-viewer-auth.server"
        );
        const check = await verifyViewerKey(parsed.data.key, request);
        if (!check.ok) {
          return jsonResponse({ error: check.error }, check.status);
        }

        const cookie = await createBlogViewerCookie(request);
        if (!cookie) {
          return jsonResponse({ error: "无法签发访问会话" }, 500);
        }

        return jsonResponse(
          { unlocked: true },
          200,
          { "set-cookie": cookie },
        );
      },

      DELETE: async ({ request }) => {
        const { clearBlogViewerCookie } = await import("@/lib/blog-viewer-auth.server");
        return jsonResponse(
          { unlocked: false },
          200,
          { "set-cookie": clearBlogViewerCookie(request) },
        );
      },
    },
  },
});
