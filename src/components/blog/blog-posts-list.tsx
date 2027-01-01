import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Lock, Search, X } from "lucide-react";
import type { BlogCategory, BlogPostSummary } from "@/lib/blog-content";
import {
  blogStrings,
  formatCategory,
  formatReadingTime,
  useBlogLocale,
} from "@/lib/blog-i18n";
import { cn } from "@/lib/utils";

export function BlogPostsList({ blogPosts }: { blogPosts: BlogPostSummary[] }) {
  const { locale } = useBlogLocale();
  const t = blogStrings[locale];
  const [selectedCategory, setSelectedCategory] = useState<"全部" | BlogCategory>("全部");
  const [query, setQuery] = useState("");

  const { categories, categoryCounts } = useMemo(() => {
    const counts = new Map<string, number>();
    counts.set("全部", blogPosts.length);
    const seen: string[] = [];
    for (const post of blogPosts) {
      const cat = post.category.trim();
      if (!cat) continue;
      if (!counts.has(cat)) seen.push(cat);
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return {
      categories: ["全部", ...seen],
      categoryCounts: counts,
    };
  }, [blogPosts]);

  const activeCategory = categories.includes(selectedCategory) ? selectedCategory : "全部";

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return blogPosts.filter((post) => {
      if (activeCategory !== "全部" && post.category !== activeCategory) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.summary.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [blogPosts, activeCategory, query]);

  const groupedByYear = useMemo(() => {
    const groups: { year: string; posts: BlogPostSummary[] }[] = [];
    for (const post of filteredPosts) {
      const existing = groups.find((g) => g.year === post.year);
      if (existing) {
        existing.posts.push(post);
      } else {
        groups.push({ year: post.year, posts: [post] });
      }
    }
    return groups;
  }, [filteredPosts]);

  function resetFilters() {
    setSelectedCategory("全部");
    setQuery("");
  }

  return (
    <div className="mx-auto max-w-[680px] px-6 pt-12 pb-24 sm:pt-16">
      {/* Header */}
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--fg-heading)]">
          {t.postsTitle}
        </h1>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          {t.postsSubtitle(blogPosts.length)}
        </p>

        {/* Quiet Filter & Search Bar */}
        <div className="mt-7 flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex flex-wrap items-center gap-x-4 gap-y-2"
            role="tablist"
            aria-label="文章分类筛选"
          >
            {categories.map((category) => {
              const active = activeCategory === category;
              const count = categoryCounts.get(category) ?? 0;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    "inline-flex items-baseline gap-1 text-sm transition-colors duration-150",
                    active
                      ? "font-medium text-[var(--fg-heading)]"
                      : "text-[var(--fg-muted)] hover:text-[var(--fg-heading)]",
                  )}
                >
                  <span>{formatCategory(category, locale)}</span>
                  <sup className="font-mono text-[10px] opacity-60 tabular-nums">
                    {count}
                  </sup>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-48">
            <Search
              className="pointer-events-none absolute top-1/2 left-0 size-3.5 -translate-y-1/2 text-[var(--fg-muted)]"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchAria}
              className="w-full border-b border-[var(--border-hairline)] bg-transparent py-1 pr-6 pl-5 text-sm text-[var(--fg-heading)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--fg-heading)] focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={t.clearSearch}
                className="absolute top-1/2 right-0 -translate-y-1/2 text-[var(--fg-muted)] transition-colors hover:text-[var(--fg-heading)]"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>
        </div>
      </header>

      {/* Year-Grouped Archive with Subtle Outlined Watermark Years */}
      <div className="mt-14">
        {groupedByYear.length > 0 ? (
          <div className="space-y-16">
            {groupedByYear.map((group) => (
              <section
                key={group.year}
                aria-labelledby={`year-${group.year}`}
                className="relative"
              >
                <div className="relative h-12 sm:h-14" aria-hidden>
                  <span className="garden-year-watermark absolute -top-5 -left-2 font-mono text-[5.25rem] leading-none font-bold tracking-tighter sm:-left-6 sm:text-[6.5rem]">
                    {group.year}
                  </span>
                </div>
                <h2 id={`year-${group.year}`} className="sr-only">
                  {group.year} 年
                </h2>

                <ul className="relative z-10 space-y-1">
                  {group.posts.map((post) => (
                    <li key={post.slug}>
                      <Link
                        to="/posts/$slug"
                        params={{ slug: post.slug }}
                        className="group -mx-3 flex flex-col gap-1 rounded-md px-3 py-2.5 transition-colors duration-150 hover:bg-[var(--bg-hover)] sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                      >
                        <span className="min-w-0 text-[16px] leading-snug text-[var(--fg-heading)] opacity-80 transition-opacity duration-150 group-hover:opacity-100">
                          {post.title}
                          {post.visibility === "private" ? (
                            <Lock
                              aria-label={locale === "zh" ? "私密" : "Private"}
                              className="ml-1.5 inline-block size-3 -translate-y-px text-[var(--fg-muted)] opacity-60"
                            />
                          ) : null}
                        </span>

                        <span className="flex shrink-0 items-center gap-2.5 font-mono text-xs text-[var(--fg-muted)] tabular-nums">
                          <span>{post.monthDay}</span>
                          <span aria-hidden className="opacity-35">
                            ·
                          </span>
                          <span className="opacity-75">
                            {formatReadingTime(post.readingTime, locale)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : blogPosts.length === 0 ? (
          <p className="py-16 text-center text-sm text-[var(--fg-muted)]">{t.noPosts}</p>
        ) : (
          <div className="py-16 text-center">
            <p className="text-sm text-[var(--fg-muted)]">{t.emptyPosts}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="garden-link mt-4 inline-block text-sm"
            >
              {t.resetFilters}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
