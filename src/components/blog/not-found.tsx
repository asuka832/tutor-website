import { Link } from "@tanstack/react-router";
import { BlogShell } from "@/components/blog/blog-layout";

export function BlogNotFoundComponent() {
  return (
    <BlogShell>
      <div className="mx-auto max-w-[680px] px-6 py-24">
        <p className="font-mono text-xs text-[var(--fg-muted)]">404</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--fg-heading)]">
          页面未找到
        </h1>
        <p className="mt-3 text-sm text-[var(--fg-muted)]">
          这里没有对应的页面，可以返回首页或查看文章归档。
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-5 text-sm">
          <Link to="/" className="garden-link">
            回到首页
          </Link>
          <Link
            to="/posts"
            className="text-[var(--fg-muted)] transition-colors hover:text-[var(--fg-heading)]"
          >
            文章归档
          </Link>
          <Link
            to="/tutoring"
            className="text-[var(--fg-muted)] transition-colors hover:text-[var(--fg-heading)]"
          >
            家教页面
          </Link>
        </div>
      </div>
    </BlogShell>
  );
}
