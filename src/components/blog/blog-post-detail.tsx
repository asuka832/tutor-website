import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { AsukaReaction } from "@/components/blog/asuka-reaction";
import {
  getAdjacentPosts,
  getPostBySlug,
  type BlogPostBlock,
} from "@/lib/blog-content";
import { cn } from "@/lib/utils";

function PostBlockRenderer({ block }: { block: BlogPostBlock }) {
  if (block.type === "heading") {
    return (
      <h2 className="mt-10 mb-4 font-serif text-xl font-medium text-ink sm:text-[1.4rem]">
        {block.text}
      </h2>
    );
  }

  if (block.type === "paragraph") {
    return (
      <p className="my-4 text-[15.5px] leading-[1.9] text-ink/90">{block.text}</p>
    );
  }

  if (block.type === "quote") {
    return (
      <blockquote className="my-6 border-l-2 border-asuka/60 bg-kraft/45 px-5 py-4 font-serif text-base leading-[1.85] text-ink">
        <p>{block.text}</p>
        {block.cite ? (
          <footer className="mt-2 font-sans text-xs text-dusk">—— {block.cite}</footer>
        ) : null}
      </blockquote>
    );
  }

  if (block.type === "list") {
    return (
      <ul className="my-5 space-y-2.5 pl-5 text-[15px] leading-[1.85] text-ink/90">
        {block.items.map((item) => (
          <li key={item} className="list-disc marker:text-clay">
            {item}
          </li>
        ))}
      </ul>
    );
  }

  if (block.type === "callout") {
    const isAsuka = block.tone === "asuka";
    return (
      <aside
        className={cn(
          "my-7 border px-5 py-4",
          isAsuka
            ? "border-asuka/35 bg-asuka-soft/45"
            : "border-line bg-kraft/60",
        )}
      >
        {block.title ? (
          <p
            className={cn(
              "font-serif text-sm font-medium",
              isAsuka ? "text-asuka-deep" : "text-ink",
            )}
          >
            {block.title}
          </p>
        ) : null}
        <p className="mt-1.5 text-sm leading-[1.85] text-stone">{block.body}</p>
      </aside>
    );
  }

  return (
    <div className="my-6 border border-line bg-kraft/75">
      {block.language ? (
        <div className="border-b border-line px-4 py-1.5 font-display text-[11px] tracking-[0.16em] text-dusk">
          {block.language.toUpperCase()}
        </div>
      ) : null}
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-ink sm:text-[13px]">
        <code>{block.content}</code>
      </pre>
    </div>
  );
}

export function BlogPostDetail({ slug }: { slug: string }) {
  const post = getPostBySlug(slug);
  const { prev, next } = getAdjacentPosts(slug);

  if (!post) {
    return (
      <div className="py-16 sm:py-24">
        <div className="mx-auto max-w-[46rem] px-5 sm:px-8">
          <AsukaReaction
            mood="notFound"
            title="找不到这篇文章"
            message={`没有找到编号为「${slug}」的文章，可能改过标题或者还没写出来。`}
            actions={
              <>
                <Link
                  to="/posts"
                  className="inline-flex h-9 items-center border border-ink bg-ink px-4 text-xs tracking-[0.1em] text-paper transition-colors hover:border-clay-dark hover:bg-clay-dark"
                >
                  回到文章列表
                </Link>
                <Link
                  to="/"
                  className="inline-flex h-9 items-center border border-line-strong bg-paper px-4 text-xs tracking-[0.1em] text-ink transition-colors hover:border-ink"
                >
                  回首页
                </Link>
              </>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <article className="py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[46rem] px-5 sm:px-8">
        <Link
          to="/posts"
          className="inline-flex items-center gap-1.5 text-xs tracking-[0.12em] text-stone transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-3.5" />
          <span>返回文章列表</span>
        </Link>

        {/* Post Header */}
        <header className="mt-7 border-b border-line pb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="border border-line bg-card px-2.5 py-0.5 text-ink">
              {post.category}
            </span>
            <time
              dateTime={post.date}
              className="font-display tracking-[0.14em] text-dusk tabular-nums"
            >
              {post.date}
            </time>
            <span className="text-dusk">·</span>
            <span className="text-stone">阅读约 {post.readingTime}</span>
          </div>

          <h1 className="mt-5 font-serif text-[1.75rem] leading-[1.4] font-medium text-ink sm:text-[2.25rem]">
            {post.title}
          </h1>

          <div className="mt-5 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="bg-kraft/70 px-2.5 py-0.5 text-xs text-stone"
              >
                # {tag}
              </span>
            ))}
          </div>
        </header>

        {/* Body Blocks */}
        <div className="pt-4">
          {post.blocks.map((block, idx) => (
            <PostBlockRenderer key={idx} block={block} />
          ))}
        </div>

        {/* Cross-link to Tutoring entry when relevant */}
        {post.relatedTutoring ? (
          <div className="mt-10 flex flex-col justify-between gap-4 border border-line bg-card px-5 py-4 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <p className="font-serif text-base font-medium text-ink">
                {post.relatedTutoring.label}
              </p>
              <p className="mt-0.5 text-xs text-stone">
                {post.relatedTutoring.description}
              </p>
            </div>
            <Link
              to="/tutoring"
              hash={post.relatedTutoring.hash}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start border border-ink bg-ink px-4 text-xs tracking-[0.1em] text-paper transition-colors hover:border-clay-dark hover:bg-clay-dark sm:self-auto"
            >
              <span>前往家教页</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        ) : null}

        {/* Prev / Next Navigation */}
        <nav
          aria-label="上下篇文章"
          className="mt-12 grid gap-4 border-t border-line pt-8 sm:grid-cols-2"
        >
          <div>
            {prev ? (
              <Link
                to="/posts/$slug"
                params={{ slug: prev.slug }}
                className="group block border border-line bg-card p-4 transition-colors hover:border-ink"
              >
                <span className="inline-flex items-center gap-1 text-[11px] tracking-[0.14em] text-dusk">
                  <ArrowLeft className="size-3" />
                  <span>较新一篇</span>
                </span>
                <p className="mt-1.5 font-serif text-sm font-medium text-ink group-hover:text-asuka-deep">
                  {prev.title}
                </p>
              </Link>
            ) : (
              <Link
                to="/posts"
                className="inline-flex h-full items-center gap-1.5 border border-line/70 px-4 py-3 text-xs text-stone transition-colors hover:border-ink hover:text-ink"
              >
                <ArrowLeft className="size-3.5" />
                <span>返回文章目录</span>
              </Link>
            )}
          </div>

          <div>
            {next ? (
              <Link
                to="/posts/$slug"
                params={{ slug: next.slug }}
                className="group block border border-line bg-card p-4 text-left transition-colors hover:border-ink sm:text-right"
              >
                <span className="inline-flex items-center gap-1 text-[11px] tracking-[0.14em] text-dusk">
                  <span>较早一篇</span>
                  <ArrowRight className="size-3" />
                </span>
                <p className="mt-1.5 font-serif text-sm font-medium text-ink group-hover:text-asuka-deep">
                  {next.title}
                </p>
              </Link>
            ) : (
              <Link
                to="/tutoring"
                className="flex h-full items-center justify-between border border-line/70 px-4 py-3 text-xs text-stone transition-colors hover:border-ink hover:text-ink"
              >
                <span>去看看高中数理化家教</span>
                <ArrowUpRight className="size-3.5 text-asuka" />
              </Link>
            )}
          </div>
        </nav>
      </div>
    </article>
  );
}
