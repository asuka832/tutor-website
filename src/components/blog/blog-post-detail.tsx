import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { type BlogPostBlock } from "@/lib/blog-content";
import {
  blogStrings,
  formatCategory,
  formatReadingTime,
  useBlogLocale,
} from "@/lib/blog-i18n";
import { useBlogPosts } from "@/lib/use-blog-posts";

function PostBlockRenderer({ block }: { block: BlogPostBlock }) {
  if (block.type === "heading") {
    return (
      <h2 className="mt-10 mb-4 text-lg font-semibold tracking-tight text-[var(--fg-heading)] sm:text-xl">
        {block.text}
      </h2>
    );
  }

  if (block.type === "paragraph") {
    return (
      <p className="my-4 text-[15.5px] leading-[1.9] text-[var(--fg-body)]">
        {block.text}
      </p>
    );
  }

  if (block.type === "quote") {
    return (
      <blockquote className="my-6 border-l-2 border-[var(--border-strong)] pl-4 text-[15px] leading-[1.85] text-[var(--fg-heading)]/90 italic">
        <p>{block.text}</p>
        {block.cite ? (
          <footer className="mt-2 not-italic text-xs text-[var(--fg-muted)]">
            —— {block.cite}
          </footer>
        ) : null}
      </blockquote>
    );
  }

  if (block.type === "list") {
    return (
      <ul className="my-5 space-y-2 pl-5 text-[15px] leading-[1.85] text-[var(--fg-body)]">
        {block.items.map((item) => (
          <li key={item} className="list-disc marker:text-[var(--fg-subtle)]">
            {item}
          </li>
        ))}
      </ul>
    );
  }

  if (block.type === "callout") {
    return (
      <aside className="my-7 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-4">
        {block.title ? (
          <p className="text-sm font-medium text-[var(--fg-heading)]">
            {block.title}
          </p>
        ) : null}
        <p className="mt-1.5 text-sm leading-[1.85] text-[var(--fg-muted)]">
          {block.body}
        </p>
      </aside>
    );
  }

  return (
    <div className="my-6 overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--code-bg)]">
      {block.language ? (
        <div className="border-b border-[var(--border-hairline)] px-4 py-1.5 font-mono text-[11px] tracking-wider text-[var(--fg-muted)] uppercase">
          {block.language}
        </div>
      ) : null}
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[var(--fg-heading)] sm:text-[13px]">
        <code>{block.content}</code>
      </pre>
    </div>
  );
}

export function BlogPostDetail({ slug }: { slug: string }) {
  const { posts, loading } = useBlogPosts();
  const { locale } = useBlogLocale();
  const t = blogStrings[locale];
  const idx = posts.findIndex((p) => p.slug === slug);
  const post = idx >= 0 ? posts[idx] : undefined;
  const prev = idx > 0 ? posts[idx - 1] : null;
  const next = idx >= 0 && idx < posts.length - 1 ? posts[idx + 1] : null;

  if (!post && loading) {
    return (
      <div className="mx-auto max-w-[680px] px-6 py-24 text-sm text-[var(--fg-muted)]">
        {t.loadingPost}
      </div>
    );
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-[680px] px-6 py-24">
        <p className="font-mono text-xs text-[var(--fg-muted)]">404</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--fg-heading)]">
          {t.postNotFoundTitle}
        </h1>
        <p className="mt-3 text-sm text-[var(--fg-muted)]">
          {t.postNotFoundDesc(slug)}
        </p>
        <div className="mt-8 flex items-center gap-5 text-sm">
          <Link to="/posts" className="garden-link">
            {t.backToPosts}
          </Link>
          <Link
            to="/"
            className="text-[var(--fg-muted)] transition-colors hover:text-[var(--fg-heading)]"
          >
            {t.backHome}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-[680px] px-6 pt-12 pb-24 sm:pt-16">
      <header className="border-b border-[var(--border-hairline)] pb-8">
        <h1 className="text-2xl leading-[1.35] font-bold tracking-tight text-[var(--fg-heading)] sm:text-[2rem]">
          {post.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-[var(--fg-muted)] tabular-nums">
          <time dateTime={post.date}>{post.date}</time>
          <span aria-hidden className="opacity-35">
            ·
          </span>
          <span>{formatReadingTime(post.readingTime, locale)}</span>
          <span aria-hidden className="opacity-35">
            ·
          </span>
          <span>{formatCategory(post.category, locale)}</span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="font-mono text-xs text-[var(--fg-subtle)]"
            >
              #{tag}
            </span>
          ))}
        </div>
      </header>

      <div className="pt-4">
        {post.blocks.map((block, idx) => (
          <PostBlockRenderer key={idx} block={block} />
        ))}
      </div>

      {post.relatedTutoring ? (
        <div className="mt-10 flex flex-col justify-between gap-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-4 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="text-sm font-medium text-[var(--fg-heading)]">
              {post.relatedTutoring.label}
            </p>
            <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
              {post.relatedTutoring.description}
            </p>
          </div>
          <Link
            to="/tutoring"
            hash={post.relatedTutoring.hash}
            className="garden-link inline-flex shrink-0 items-center gap-1 self-start text-xs sm:self-auto"
          >
            <span>{t.viewLink}</span>
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      ) : null}

      <nav
        aria-label="上下篇文章"
        className="mt-12 grid gap-4 border-t border-[var(--border-hairline)] pt-8 sm:grid-cols-2"
      >
        <div>
          {prev ? (
            <Link
              to="/posts/$slug"
              params={{ slug: prev.slug }}
              className="group block py-1"
            >
              <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--fg-muted)]">
                <ArrowLeft className="size-3" />
                <span>{t.newerPost}</span>
              </span>
              <p className="mt-1 text-sm text-[var(--fg-heading)] opacity-80 transition-opacity group-hover:opacity-100">
                {prev.title}
              </p>
            </Link>
          ) : null}
        </div>

        <div className="sm:text-right">
          {next ? (
            <Link
              to="/posts/$slug"
              params={{ slug: next.slug }}
              className="group block py-1"
            >
              <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--fg-muted)]">
                <span>{t.olderPost}</span>
                <ArrowRight className="size-3" />
              </span>
              <p className="mt-1 text-sm text-[var(--fg-heading)] opacity-80 transition-opacity group-hover:opacity-100">
                {next.title}
              </p>
            </Link>
          ) : null}
        </div>
      </nav>

      <div className="mt-8">
        <Link
          to="/posts"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--fg-muted)] transition-colors hover:text-[var(--fg-heading)]"
        >
          <span aria-hidden>&gt;</span>
          <span>cd ..</span>
        </Link>
      </div>
    </article>
  );
}
