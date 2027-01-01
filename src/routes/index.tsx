import { createFileRoute } from "@tanstack/react-router";
import { BlogHome } from "@/components/blog/blog-home";
import { BlogShell } from "@/components/blog/blog-layout";
import { loadBlogIndex, loadDailyQuote } from "@/lib/blog-loaders";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [blogPosts, dailyQuote] = await Promise.all([
      loadBlogIndex(),
      loadDailyQuote(),
    ]);
    return { blogPosts, dailyQuote };
  },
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
  const { blogPosts, dailyQuote } = Route.useLoaderData();
  return (
    <BlogShell>
      <BlogHome blogPosts={blogPosts} dailyQuote={dailyQuote} />
    </BlogShell>
  );
}
