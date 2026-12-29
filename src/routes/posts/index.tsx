import { createFileRoute } from "@tanstack/react-router";
import { BlogShell } from "@/components/blog/blog-layout";
import { BlogPostsList } from "@/components/blog/blog-posts-list";

export const Route = createFileRoute("/posts/")({
  head: () => ({
    meta: [
      { title: "文章列表 · Major" },
      {
        name: "description",
        content: "Major 的个人博客文章归档：讲题笔记、生信与代码、生活随笔与 ACG。",
      },
    ],
  }),
  component: PostsIndexPage,
});

function PostsIndexPage() {
  return (
    <BlogShell>
      <BlogPostsList />
    </BlogShell>
  );
}
