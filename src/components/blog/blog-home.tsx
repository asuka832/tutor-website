import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Lock } from "lucide-react";
import { blogIdentity, type BlogPostSummary } from "@/lib/blog-content";
import { blogStrings, formatCategory, useBlogLocale } from "@/lib/blog-i18n";
import { profile } from "@/lib/content";

export function BlogHome({ blogPosts }: { blogPosts: BlogPostSummary[] }) {
  const { locale } = useBlogLocale();
  const t = blogStrings[locale];

  return (
    <div className="mx-auto max-w-[680px] px-6 pt-14 pb-20 sm:pt-24 sm:pb-28">
      {/* Restrained Intro Prose */}
      <section aria-labelledby="home-heading">
        <h1
          id="home-heading"
          className="text-3xl font-bold tracking-tight text-[var(--fg-heading)] sm:text-[2.35rem]"
        >
          {blogIdentity.name}
        </h1>

        <div className="mt-7 space-y-4 text-[15.5px] leading-[1.85] text-[var(--fg-body)]">
          <p>{t.homeBio1}</p>

          <p>
            {t.homeBio3Prefix}
            {locale === "zh" ? " " : ""}
            <Link to="/tutoring" className="garden-link inline-flex items-baseline gap-0.5">
              <span>{t.homeBio3Link}</span>
              <ArrowUpRight className="inline size-3.5 translate-y-[1px] opacity-60" />
            </Link>
            {t.homeBio3Suffix}
          </p>
        </div>

        {/* Quiet inline links */}
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--fg-muted)]">
          <Link
            to="/posts"
            className="garden-link inline-flex items-center gap-1 pb-0.5"
          >
            <span>{t.allPosts}</span>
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
            {t.recentWriting}
          </h2>

          <Link
            to="/posts"
            className="inline-flex items-center gap-1 text-xs text-[var(--fg-muted)] transition-colors hover:text-[var(--fg-heading)]"
          >
            <span>
              {t.archiveLabel} ({blogPosts.length})
            </span>
            <ArrowRight className="size-3" />
          </Link>
        </div>

        {blogPosts.length === 0 ? (
          <p className="mt-6 text-sm text-[var(--fg-muted)]">{t.noPosts}</p>
        ) : null}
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
                  {post.visibility === "private" ? (
                    <Lock
                      aria-label={locale === "zh" ? "私密" : "Private"}
                      className="ml-1.5 inline-block size-3 -translate-y-px text-[var(--fg-muted)] opacity-60"
                    />
                  ) : null}
                </span>

                <span className="flex shrink-0 items-center gap-2.5 font-mono text-xs text-[var(--fg-muted)] tabular-nums">
                  <span className="opacity-75">
                    {formatCategory(post.category, locale)}
                  </span>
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
