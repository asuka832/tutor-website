import { Link } from "@tanstack/react-router";
import { AsukaReaction } from "@/components/blog/asuka-reaction";
import { BlogShell } from "@/components/blog/blog-layout";

export function BlogNotFoundComponent() {
  return (
    <BlogShell>
      <div className="py-16 sm:py-24">
        <div className="mx-auto max-w-[46rem] px-5 sm:px-8">
          <AsukaReaction
            mood="notFound"
            title="404 · 页面没有找到"
            actions={
              <>
                <Link
                  to="/"
                  className="inline-flex h-9 items-center border border-ink bg-ink px-4 text-xs tracking-[0.1em] text-paper transition-colors hover:border-clay-dark hover:bg-clay-dark"
                >
                  回到博客首页
                </Link>
                <Link
                  to="/posts"
                  className="inline-flex h-9 items-center border border-line-strong bg-paper px-4 text-xs tracking-[0.1em] text-ink transition-colors hover:border-ink"
                >
                  浏览文章列表
                </Link>
                <Link
                  to="/tutoring"
                  className="inline-flex h-9 items-center border border-line-strong bg-paper px-4 text-xs tracking-[0.1em] text-stone transition-colors hover:border-ink hover:text-ink"
                >
                  进入家教页
                </Link>
              </>
            }
          />
        </div>
      </div>
    </BlogShell>
  );
}
