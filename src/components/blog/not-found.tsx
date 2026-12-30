import { Link } from "@tanstack/react-router";
import { BlogShell } from "@/components/blog/blog-layout";
import { blogStrings, useBlogLocale } from "@/lib/blog-i18n";

function NotFoundBody() {
  const { locale } = useBlogLocale();
  const t = blogStrings[locale];

  return (
    <div className="mx-auto max-w-[680px] px-6 py-24">
      <p className="font-mono text-xs text-[var(--fg-muted)]">404</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--fg-heading)]">
        {t.notFoundTitle}
      </h1>
      <p className="mt-3 text-sm text-[var(--fg-muted)]">{t.notFoundDesc}</p>

      <div className="mt-8 flex flex-wrap items-center gap-5 text-sm">
        <Link to="/" className="garden-link">
          {t.backHome}
        </Link>
        <Link
          to="/posts"
          className="text-[var(--fg-muted)] transition-colors hover:text-[var(--fg-heading)]"
        >
          {t.notFoundPosts}
        </Link>
        <Link
          to="/tutoring"
          className="text-[var(--fg-muted)] transition-colors hover:text-[var(--fg-heading)]"
        >
          {t.notFoundTutoring}
        </Link>
      </div>
    </div>
  );
}

export function BlogNotFoundComponent() {
  return (
    <BlogShell>
      <NotFoundBody />
    </BlogShell>
  );
}
