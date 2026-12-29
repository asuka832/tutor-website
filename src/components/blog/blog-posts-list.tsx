import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { AsukaReaction } from "@/components/blog/asuka-reaction";
import { Input } from "@/components/ui/input";
import {
  BLOG_CATEGORIES,
  blogPosts,
  type BlogCategory,
  type BlogPost,
} from "@/lib/blog-content";
import { cn } from "@/lib/utils";

export function BlogPostsList() {
  const [selectedCategory, setSelectedCategory] = useState<"全部" | BlogCategory>("全部");
  const [query, setQuery] = useState("");

  const categoryCounts = useMemo(() => {
    const counts = new Map<"全部" | BlogCategory, number>();
    counts.set("全部", blogPosts.length);
    for (const post of blogPosts) {
      counts.set(post.category, (counts.get(post.category) ?? 0) + 1);
    }
    return counts;
  }, []);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return blogPosts.filter((post) => {
      if (selectedCategory !== "全部" && post.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.summary.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, query]);

  const groupedByYear = useMemo(() => {
    const groups: { year: string; posts: BlogPost[] }[] = [];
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
    <div className="py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[74rem] px-5 sm:px-8 lg:px-12">
        {/* Compact Archive Header */}
        <div className="flex items-baseline gap-4 border-b border-line pb-6">
          <h1 className="font-serif text-3xl font-medium text-ink sm:text-[2.2rem]">
            文章
          </h1>
          <span className="font-display text-sm tracking-[0.14em] text-dusk">
            {blogPosts.length} 篇
          </span>
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-6 flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="文章分类筛选">
            {BLOG_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              const count = categoryCounts.get(category) ?? 0;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 border px-3 text-xs transition-colors",
                    active
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-card text-stone hover:border-ink hover:text-ink",
                  )}
                >
                  <span>{category}</span>
                  <span
                    className={cn(
                      "font-display text-[11px] tabular-nums",
                      active ? "text-paper/75" : "text-dusk",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-dusk"
              aria-hidden
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索…"
              aria-label="搜索文章"
              className="h-9 rounded-none border-line bg-card pr-8 pl-8 text-sm text-ink placeholder:text-dusk focus-visible:border-ink focus-visible:ring-0"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="清空搜索关键词"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-dusk transition-colors hover:text-ink"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Chronological Year-Grouped List */}
        <div className="mt-10">
          {groupedByYear.length > 0 ? (
            <div className="space-y-10">
              {groupedByYear.map((group) => (
                <section key={group.year} aria-labelledby={`year-${group.year}`}>
                  <div className="flex items-baseline gap-3 border-b border-line pb-2.5">
                    <h2
                      id={`year-${group.year}`}
                      className="font-display text-xl font-normal tracking-wide text-ink tabular-nums"
                    >
                      {group.year}
                    </h2>
                    <span className="text-xs text-dusk">{group.posts.length} 篇</span>
                  </div>

                  <ul className="divide-y divide-line border-b border-line">
                    {group.posts.map((post) => (
                      <li key={post.slug}>
                        <Link
                          to="/posts/$slug"
                          params={{ slug: post.slug }}
                          className="group flex flex-col gap-1.5 py-3.5 transition-colors hover:bg-card/80 sm:flex-row sm:items-baseline sm:gap-6 sm:px-3"
                        >
                          <time
                            dateTime={post.date}
                            className="w-14 shrink-0 font-display text-xs tracking-[0.14em] text-dusk tabular-nums"
                          >
                            {post.monthDay}
                          </time>

                          <h3 className="min-w-0 flex-1 font-serif text-base font-medium text-ink transition-colors group-hover:text-asuka-deep sm:text-[17px]">
                            {post.title}
                          </h3>

                          <span className="w-fit shrink-0 border border-line bg-card px-2 py-0.5 text-[11px] text-stone">
                            {post.category}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <AsukaReaction
              mood="empty"
              actions={
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex h-9 items-center border border-ink bg-ink px-4 text-xs tracking-[0.1em] text-paper transition-colors hover:border-clay-dark hover:bg-clay-dark"
                >
                  清空筛选
                </button>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
