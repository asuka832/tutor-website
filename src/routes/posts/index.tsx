import { createFileRoute } from "@tanstack/react-router";
import { BlogShell } from "@/components/blog/blog-layout";
import { BlogPostsList } from "@/components/blog/blog-posts-list";
import { loadBlogIndex } from "@/lib/blog-loaders";

export const Route = createFileRoute("/posts/")({
  loader: () => loadBlogIndex(),
  gcTime: 0,
  headers: () => ({ "cache-control": "no-store" }),
  head: () => ({
    meta: [
      { title: "文章 · Major" },
      {
        name: "description",
        content: "Major 的个人博客文章归档：讲题笔记、生信与代码、生活随笔。",
      },
    ],
  }),
  component: PostsIndexPage,
});

function PostsIndexPage() {
  return (
    <BlogShell>
      <BlogPostsList blogPosts={Route.useLoaderData()} />
    </BlogShell>
  );
}
