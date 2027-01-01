import { createFileRoute } from "@tanstack/react-router";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

export const Route = createFileRoute("/api/blog/admin/images")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { verifyAdminRequest, unauthorizedJson } =
          await import("@/lib/tutoring-admin-auth.server");
        if (!(await verifyAdminRequest(request))) {
          return unauthorizedJson();
        }

        let form: FormData;
        try {
          form = await request.formData();
        } catch {
          return new Response(JSON.stringify({ error: "请使用表单上传图片文件" }), {
            status: 400,
            headers: JSON_HEADERS,
          });
        }

        const file = form.get("file");
        if (!(file instanceof Blob)) {
          return new Response(JSON.stringify({ error: "缺少图片文件字段 file" }), {
            status: 400,
            headers: JSON_HEADERS,
          });
        }

        const rawVisibility = form.get("visibility");
        const visibility = rawVisibility === "private" ? "private" : "public";

        const { MediaUploadError, uploadBlogImage } = await import("@/lib/blog-media.server");
        try {
          const uploaded = await uploadBlogImage(file, request, new Date(), { visibility });
          return new Response(JSON.stringify(uploaded), {
            status: 201,
            headers: JSON_HEADERS,
          });
        } catch (err) {
          if (err instanceof MediaUploadError) {
            return new Response(JSON.stringify({ error: err.message }), {
              status: err.status,
              headers: JSON_HEADERS,
            });
          }
          console.error("[api/blog/admin/images] POST failed:", err);
          return new Response(JSON.stringify({ error: "图片上传失败，请稍后重试" }), {
            status: 500,
            headers: JSON_HEADERS,
          });
        }
      },
    },
  },
});
