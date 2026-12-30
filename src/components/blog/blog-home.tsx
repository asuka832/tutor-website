import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { blogIdentity } from "@/lib/blog-content";
import { profile } from "@/lib/content";
import { useBlogPosts } from "@/lib/use-blog-posts";

export function BlogHome() {
  const { posts: blogPosts } = useBlogPosts();
  return (
    <div className="mx-auto max-w-[680px] px-6 pt-14 pb-20 sm:pt-24 sm:pb-28">
      {/* Intro Prose — antfu.me inspired calm monochrome digital garden */}
      <section aria-labelledby="home-heading">
        <h1
          id="home-heading"
          className="text-3xl font-bold tracking-tight text-[var(--fg-heading)] sm:text-[2.35rem]"
        >
          {blogIdentity.name}
        </h1>

        <div className="mt-7 space-y-5 text-[15.5px] leading-[1.9] text-[var(--fg-body)]">
          <p>
            你好，我是 Major。目前在华中科技大学生物信息学基地班读本科，平时写代码、读论文，用算法与统计语言去理解生命数据。
          </p>

          <p>
            这里是我用来安放文字与笔记的数字花园——记录生信与编程片段、平时整理的学习模型，以及偶尔冒出来的日常随笔。
          </p>

          <p>
            课余也在带高中数理化辅导，顺手整理了几份讲义和交互式小图示。如果你是为此而来，可以直接去{" "}
            <Link to="/tutoring" className="garden-link inline-flex items-baseline gap-0.5">
              <span>家教页面</span>
              <ArrowUpRight className="inline size-3.5 translate-y-[1px] opacity-60" />
            </Link>{" "}
            看看。
          </p>
        </div>

        {/* Quiet inline links */}
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--fg-muted)]">
          <Link
            to="/posts"
            className="garden-link inline-flex items-center gap-1 pb-0.5"
          >
            <span>全部文章</span>
            <ArrowRight className="size-3.5 opacity-60" />
          </Link>
          <a
            href={`mailto:${profile.email}`}
            className="transition-colors hover:text-[var(--fg-heading)]"
          >
            {profile.email}
          </a>
        </div>
      </section>

      <hr className="my-12 w-12 border-0 border-t border-[var(--border-strong)]" />

      {/* Recent Writing */}
      <section aria-labelledby="recent-writing-heading">
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="recent-writing-heading"
            className="font-mono text-xs tracking-[0.16em] text-[var(--fg-muted)] uppercase"
          >
            近期文章 · Writing
          </h2>

          <Link
            to="/posts"
            className="inline-flex items-center gap-1 text-xs text-[var(--fg-muted)] transition-colors hover:text-[var(--fg-heading)]"
          >
            <span>归档 ({blogPosts.length})</span>
            <ArrowRight className="size-3" />
          </Link>
        </div>

        <ul className="mt-6 space-y-1">
          {blogPosts.map((post) => (
            <li key={post.slug}>
              <Link
                to="/posts/$slug"
                params={{ slug: post.slug }}
                className="group -mx-3 flex flex-col gap-1 rounded-md px-3 py-2.5 transition-colors duration-150 hover:bg-[var(--bg-hover)] sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
              >
                <span className="min-w-0 text-[15.5px] leading-snug text-[var(--fg-heading)] opacity-80 transition-opacity duration-150 group-hover:opacity-100">
                  {post.title}
                </span>

                <span className="flex shrink-0 items-center gap-2.5 font-mono text-xs text-[var(--fg-muted)] tabular-nums">
                  <span className="opacity-75">{post.category}</span>
                  <span aria-hidden className="opacity-35">
                    ·
                  </span>
                  <time dateTime={post.date}>{post.date.replaceAll("-", ".")}</time>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
