import { createFileRoute } from "@tanstack/react-router";
import { BlogHome } from "@/components/blog/blog-home";
import { BlogShell } from "@/components/blog/blog-layout";
import { loadBlogIndex } from "@/lib/blog-loaders";

export const Route = createFileRoute("/")({
  loader: () => loadBlogIndex(),
  gcTime: 0,
  headers: () => ({ "cache-control": "no-store" }),
  head: () => ({
    meta: [
      { title: "Major" },
      {
        name: "description",
        content: "Major 的个人数字花园：生信与代码、讲题笔记与日常随笔。",
      },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <BlogShell>
      <BlogHome blogPosts={Route.useLoaderData()} />
    </BlogShell>
  );
}
