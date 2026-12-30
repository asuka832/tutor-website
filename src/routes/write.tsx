import { createFileRoute } from "@tanstack/react-router";
import { BlogShell } from "@/components/blog/blog-layout";
import { BlogWritePage } from "@/components/blog/blog-write";

export const Route = createFileRoute("/write")({
  head: () => ({
    meta: [
      { title: "写作台 · Major" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: WriteRoute,
});

function WriteRoute() {
  return (
    <BlogShell>
      <BlogWritePage />
    </BlogShell>
  );
}
