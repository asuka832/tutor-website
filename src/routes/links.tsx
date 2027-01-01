import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, LayoutGrid, Share2 } from "lucide-react";
import { BlogShell } from "@/components/blog/blog-layout";
import { LinksGraph } from "@/components/blog/links-graph";
import { blogStrings, useBlogLocale } from "@/lib/blog-i18n";
import { splitLinkName, type BlogLink } from "@/lib/blog-links";
import { loadBlogLinks } from "@/lib/blog-loaders";

export const Route = createFileRoute("/links")({
  loader: () => loadBlogLinks(),
  gcTime: 0,
  headers: () => ({ "cache-control": "no-store" }),
  head: () => ({
    meta: [
      { title: "友链 · Major" },
      { name: "description", content: "一些常去逛逛的个人网站与朋友。" },
    ],
  }),
  component: LinksPage,
});

function formatHost(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function LinkCard({ link }: { link: BlogLink }) {
  const initial = splitLinkName(link.name)[0]?.toUpperCase() || "?";

  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-start gap-3.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]/55 p-4 transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]/50"
    >
      {link.avatarUrl ? (
        <img
          src={link.avatarUrl}
          alt={link.name}
          loading="lazy"
          className="size-10 shrink-0 rounded-md border border-[var(--border-hairline)] object-cover grayscale opacity-90 transition-all duration-200 group-hover:grayscale-0 group-hover:opacity-100"
        />
      ) : (
        <div
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-hover)] font-mono text-sm font-medium text-[var(--fg-heading)]"
        >
          {initial}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span
            title={link.name}
            className="truncate text-[15px] font-medium text-[var(--fg-heading)]"
          >
            {link.name}
          </span>
          <ArrowUpRight className="size-3.5 shrink-0 text-[var(--fg-muted)] opacity-55 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
        </div>

        <p className="mt-0.5 truncate font-mono text-[11px] text-[var(--fg-muted)] opacity-80">
          {formatHost(link.url)}
        </p>

        {link.description ? (
          <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-[var(--fg-body)] [overflow-wrap:anywhere]">
            {link.description}
          </p>
        ) : null}
      </div>
    </a>
  );
}

function LinksPage() {
  const links = Route.useLoaderData();

  return (
    <BlogShell>
      <LinksContent links={links} />
    </BlogShell>
  );
}

function LinksContent({ links }: { links: BlogLink[] }) {
  const { locale } = useBlogLocale();
  const t = blogStrings[locale];
  const [view, setView] = useState<"graph" | "grid">("graph");

  return (
    <div className="mx-auto max-w-[680px] px-6 pt-12 pb-20 sm:pt-16 sm:pb-24">
      <header className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--fg-heading)] sm:text-3xl">
          {t.linksTitle}
        </h1>
        <p className="col-span-2 row-start-2 text-sm text-[var(--fg-muted)] sm:col-span-1">
          {t.linksSubtitle}
        </p>

        <div
          role="group"
          aria-label={locale === "zh" ? "切换友链视图" : "Switch links view"}
          className="col-start-2 row-start-1 inline-flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5 text-xs sm:row-span-2 sm:self-end"
        >
          <button
            type="button"
            aria-pressed={view === "graph"}
            onClick={() => setView("graph")}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-colors sm:min-h-7 ${
              view === "graph"
                ? "bg-[var(--fg-heading)] text-[var(--bg-canvas)] font-medium"
                : "text-[var(--fg-muted)] hover:text-[var(--fg-heading)]"
            }`}
          >
            <Share2 className="size-3.5" />
            <span>{locale === "zh" ? "图谱" : "Graph"}</span>
          </button>
          <button
            type="button"
            aria-pressed={view === "grid"}
            onClick={() => setView("grid")}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-colors sm:min-h-7 ${
              view === "grid"
                ? "bg-[var(--fg-heading)] text-[var(--bg-canvas)] font-medium"
                : "text-[var(--fg-muted)] hover:text-[var(--fg-heading)]"
            }`}
          >
            <LayoutGrid className="size-3.5" />
            <span>{locale === "zh" ? "卡片" : "Cards"}</span>
          </button>
        </div>
      </header>

      <hr className="my-6 border-0 border-t border-[var(--border-hairline)] sm:my-8" />

      {view === "graph" ? (
        <LinksGraph links={links} locale={locale} />
      ) : links.length === 0 ? (
        <p className="py-10 text-sm text-[var(--fg-muted)]">{t.linksEmpty}</p>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {links.map((link) => (
            <LinkCard key={link.id} link={link} />
          ))}
        </div>
      )}
    </div>
  );
}
