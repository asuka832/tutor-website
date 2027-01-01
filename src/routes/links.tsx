import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { BlogShell } from "@/components/blog/blog-layout";
import { blogStrings, useBlogLocale } from "@/lib/blog-i18n";
import type { BlogLink } from "@/lib/blog-links";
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
  const initial = link.name.trim().slice(0, 1).toUpperCase() || "?";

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
          <span className="truncate text-[15px] font-medium text-[var(--fg-heading)]">
            {link.name}
          </span>
          <ArrowUpRight className="size-3.5 shrink-0 text-[var(--fg-muted)] opacity-55 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
        </div>

        <p className="mt-0.5 truncate font-mono text-[11px] text-[var(--fg-muted)] opacity-80">
          {formatHost(link.url)}
        </p>

        {link.description ? (
          <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-[var(--fg-body)]">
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

  return (
    <div className="mx-auto max-w-[680px] px-6 pt-12 pb-20 sm:pt-16 sm:pb-24">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--fg-heading)] sm:text-3xl">
          {t.linksTitle}
        </h1>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">{t.linksSubtitle}</p>
      </header>

      <hr className="my-8 border-0 border-t border-[var(--border-hairline)]" />

      {links.length === 0 ? (
        <p className="py-10 text-sm text-[var(--fg-muted)]">{t.linksEmpty}</p>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2">
          {links.map((link) => (
            <LinkCard key={link.id} link={link} />
          ))}
        </div>
      )}
    </div>
  );
}
