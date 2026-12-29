import { createFileRoute } from "@tanstack/react-router";
import { BlogShell } from "@/components/blog/blog-layout";
import { BlogPostDetail } from "@/components/blog/blog-post-detail";
import { getPostBySlug } from "@/lib/blog-content";

export const Route = createFileRoute("/posts/$slug")({
  head: ({ params }) => {
    const post = getPostBySlug(params.slug);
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

function PostDetailPage() {
  const { slug } = Route.useParams();
  return (
    <BlogShell showReadingProgress>
      <BlogPostDetail slug={slug} />
    </BlogShell>
  );
}
