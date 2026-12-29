import { createFileRoute } from "@tanstack/react-router";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

export const Route = createFileRoute("/api/tutoring/admin/bookings")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { unauthorizedJson, verifyAdminRequest } = await import(
          "@/lib/tutoring-admin-auth.server"
        );
        if (!(await verifyAdminRequest(request))) {
          return unauthorizedJson();
        }

        const url = new URL(request.url);
        const status = url.searchParams.get("status") ?? "all";
        const q = url.searchParams.get("q") ?? "";

        try {
          const { listAdminBookings } = await import(
            "@/lib/tutoring-store.server"
          );
          const result = await listAdminBookings({ status, q }, request);
          return new Response(JSON.stringify(result), {
            status: 200,
            headers: JSON_HEADERS,
          });
        } catch (err) {
          console.error("[api/tutoring/admin/bookings] GET failed:", err);
          return new Response(
            JSON.stringify({ error: "加载预约列表失败，请稍后重试" }),
            { status: 500, headers: JSON_HEADERS },
          );
        }
      },
    },
  },
});
