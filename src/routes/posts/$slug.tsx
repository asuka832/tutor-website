import { createFileRoute, notFound } from "@tanstack/react-router";
import { BlogShell } from "@/components/blog/blog-layout";
import { BlogPostDetail } from "@/components/blog/blog-post-detail";
import { loadBlogArticle } from "@/lib/blog-loaders";

export const Route = createFileRoute("/posts/$slug")({
  loader: async ({ params }) => {
    const article = await loadBlogArticle(params.slug);
    if (!article) throw notFound();
    return article;
  },
  notFoundComponent: MissingPost,
  gcTime: 0,
  headers: () => ({ "cache-control": "no-store" }),
  head: ({ loaderData }) => {
    const post = loaderData?.post;
    return {
      meta: [
        { title: post ? `${post.title} · Major` : "未找到文章 · Major" },
        {
          name: "description",
          content: post?.summary ?? "未找到对应的博客文章。",
        },
      ],
    };
  },
  component: PostDetailPage,
});

function MissingPost() {
  const { slug } = Route.useParams();
  return (
    <BlogShell>
      <BlogPostDetail slug={slug} article={null} />
    </BlogShell>
  );
}

function PostDetailPage() {
  const { slug } = Route.useParams();
  return (
    <BlogShell showReadingProgress>
      <BlogPostDetail slug={slug} article={Route.useLoaderData()} />
    </BlogShell>
  );
}
