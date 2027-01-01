import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, ImageOff, X } from "lucide-react";
import type { BlogArticle, BlogPostBlock } from "@/lib/blog-content";
import {
  blogStrings,
  formatCategory,
  formatReadingTime,
  useBlogLocale,
} from "@/lib/blog-i18n";

function PostImageBlock({
  block,
}: {
  block: Extract<BlogPostBlock, { type: "image" }>;
}) {
  const [failed, setFailed] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const caption = block.caption || block.alt;

  useEffect(() => {
    setFailed(false);
  }, [block.src]);

  useEffect(() => {
    if (!zoomed) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setZoomed(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomed]);

  if (failed) {
    return (
      <figure className="my-7">
        <div className="flex items-center gap-2.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-5 text-xs text-[var(--fg-muted)]">
          <ImageOff className="size-4 shrink-0 opacity-70" />
          <span className="truncate">
            图片暂时无法加载{caption ? `：${caption}` : ""}
          </span>
        </div>
      </figure>
    );
  }

  return (
    <>
      <figure className="my-7">
        <button
          type="button"
          onClick={() => setZoomed(true)}
          aria-label={caption ? `放大查看图片：${caption}` : "放大查看图片"}
          className="group block w-full cursor-zoom-in overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--border-strong)] focus:outline-none focus-visible:border-[var(--fg-heading)]"
        >
          <img
            src={block.src}
            alt={block.alt}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="mx-auto block max-h-[75vh] w-auto max-w-full object-contain"
          />
        </button>
        {caption ? (
          <figcaption className="mt-2.5 text-center text-xs leading-relaxed text-[var(--fg-muted)]">
            {caption}
          </figcaption>
        ) : null}
      </figure>

      {zoomed ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={caption || "图片预览"}
          onClick={() => setZoomed(false)}
          className="fixed inset-0 z-50 flex cursor-zoom-out flex-col items-center justify-center bg-black/85 p-4 backdrop-blur-xs sm:p-8"
        >
          <button
            type="button"
            onClick={() => setZoomed(false)}
            aria-label="关闭预览"
            className="absolute top-4 right-4 inline-flex size-9 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white/80 transition-colors hover:bg-black/80 hover:text-white"
          >
            <X className="size-4" />
          </button>
          <img
            src={block.src}
            alt={block.alt}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[94vw] cursor-default rounded-md object-contain shadow-2xl"
          />
          {caption ? (
            <p className="mt-3 max-w-xl text-center text-xs text-white/75">
              {caption}
            </p>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

export function PostBlockRenderer({ block }: { block: BlogPostBlock }) {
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

  if (block.type === "image") {
    return <PostImageBlock block={block} />;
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
        {block.items.map((item, index) => (
          <li key={index} className="list-disc marker:text-[var(--fg-subtle)]">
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

export function BlogPostDetail({ slug, article }: { slug: string; article: BlogArticle | null }) {
  const { locale } = useBlogLocale();
  const t = blogStrings[locale];
  if (!article) {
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

  const { post, prev, next } = article;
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
