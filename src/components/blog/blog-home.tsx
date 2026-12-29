import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AsukaMoodShowcase } from "@/components/blog/asuka-reaction";
import { Reveal } from "@/components/site/reveal";
import { blogIdentity, blogPosts, featuredEntries } from "@/lib/blog-content";
import { cn } from "@/lib/utils";

export function BlogHome() {
  return (
    <>
      {/* Hero section: airy intro + Asuka interactive companion */}
      <section className="relative pt-12 pb-16 sm:pt-20 sm:pb-24">
        <div className="mx-auto max-w-[74rem] px-5 sm:px-8 lg:px-12">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="relative lg:col-span-7">
              <div className="flex gap-6">
                <div
                  className="hidden shrink-0 flex-col items-center gap-4 pt-1 lg:flex"
                  aria-hidden
                >
                  <span className="writing-vertical font-display text-[11px] tracking-[0.26em] text-dusk">
                    {blogIdentity.handle.toUpperCase()}
                  </span>
                  <span className="h-12 w-px bg-line-strong" />
                  <span className="writing-vertical font-serif text-xs tracking-[0.3em] text-asuka">
                    个人小站
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="hero-fade inline-flex items-center gap-2 font-display text-xs tracking-[0.22em] text-clay">
                    <span className="size-1.5 rounded-full bg-asuka" aria-hidden />
                    {blogIdentity.eyebrow}
                  </p>

                  <h1 className="hero-fade-delay-1 mt-5 font-serif text-[2.4rem] leading-[1.25] font-medium tracking-[0.02em] text-ink sm:text-[3.1rem]">
                    {blogIdentity.heroTitle}
                  </h1>

                  <p className="hero-fade-delay-2 mt-4 max-w-xl text-base leading-[1.85] text-stone sm:text-lg">
                    {blogIdentity.heroSubtitle}
                  </p>

                  <div className="hero-fade-delay-3 mt-8 flex flex-wrap items-center gap-3.5">
                    <Link
                      to="/posts"
                      className="inline-flex h-11 items-center gap-2.5 border border-ink bg-ink px-5 text-sm tracking-[0.1em] text-paper transition-colors duration-200 hover:border-clay-dark hover:bg-clay-dark"
                    >
                      <span>浏览文章</span>
                      <ArrowRight className="size-4" />
                    </Link>

                    <Link
                      to="/tutoring"
                      className="group inline-flex h-11 items-center gap-2 border border-line-strong bg-card px-5 text-sm tracking-[0.08em] text-ink transition-colors duration-200 hover:border-ink hover:bg-paper"
                    >
                      <span>高中数理化家教</span>
                      <ArrowUpRight className="size-4 text-asuka transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <div className="hero-fade-delay-2 lg:col-span-5">
              <AsukaMoodShowcase />
            </div>
          </div>

          {/* 3 concise entry cards */}
          <div className="hero-fade-delay-3 mt-16 border-t border-line pt-10">
            <div className="grid gap-4 md:grid-cols-3">
              {featuredEntries.map((entry) => (
                <Link
                  key={entry.index}
                  to={entry.to}
                  hash={entry.hash}
                  className={cn(
                    "group flex flex-col justify-between border p-5 transition-colors duration-200",
                    entry.featured
                      ? "border-ink/35 bg-card hover:border-ink"
                      : "border-line bg-card/65 hover:border-ink hover:bg-card",
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-xs tracking-[0.18em] text-clay">
                        {entry.index}
                      </span>
                      <span
                        className={cn(
                          "border px-2 py-0.5 font-display text-[10px] tracking-[0.12em]",
                          entry.featured
                            ? "border-asuka/35 bg-asuka-soft/75 text-asuka-deep"
                            : "border-line bg-paper text-stone",
                        )}
                      >
                        {entry.badge}
                      </span>
                    </div>

                    <h2 className="mt-3.5 font-serif text-lg font-medium text-ink">
                      {entry.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-stone">{entry.summary}</p>
                  </div>

                  <div className="mt-4 flex justify-end">
                    <ArrowUpRight className="size-4 text-asuka transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Recent Writing: clean sinofine.me/posts/-inspired scannable index */}
      <section className="border-t border-line bg-kraft/40 py-14 sm:py-20">
        <div className="mx-auto max-w-[74rem] px-5 sm:px-8 lg:px-12">
          <Reveal>
            <div className="flex items-baseline justify-between gap-4 pb-6">
              <div className="flex items-baseline gap-3">
                <h2 className="font-serif text-xl font-medium text-ink sm:text-2xl">
                  最近文章
                </h2>
                <span className="font-display text-xs tracking-[0.18em] text-dusk">
                  WRITING
                </span>
              </div>

              <Link
                to="/posts"
                className="group inline-flex items-center gap-1 border-b border-line-strong pb-0.5 text-xs tracking-[0.1em] text-ink transition-colors hover:border-ink"
              >
                <span>全部</span>
                <ArrowRight className="size-3.5 text-clay transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </Reveal>

          <Reveal delayMs={40}>
            <ul className="border-t border-line">
              {blogPosts.map((post) => (
                <li key={post.slug} className="border-b border-line">
                  <Link
                    to="/posts/$slug"
                    params={{ slug: post.slug }}
                    className="group flex flex-col gap-1.5 py-3.5 transition-colors hover:bg-card/80 sm:flex-row sm:items-baseline sm:gap-6 sm:px-3"
                  >
                    <time
                      dateTime={post.date}
                      className="shrink-0 font-display text-xs tracking-[0.14em] text-dusk tabular-nums"
                    >
                      {post.date.replaceAll("-", ".")}
                    </time>

                    <span className="min-w-0 flex-1 font-serif text-[16px] font-medium text-ink transition-colors group-hover:text-asuka-deep">
                      {post.title}
                    </span>

                    <span className="w-fit shrink-0 border border-line bg-card px-2 py-0.5 text-[11px] text-stone">
                      {post.category}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </>
  );
}
