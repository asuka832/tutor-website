import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, Check, Copy, Mail, Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { blogIdentity } from "@/lib/blog-content";
import { profile } from "@/lib/content";
import { cn } from "@/lib/utils";

export function BlogHeader({ showReadingProgress = false }: { showReadingProgress?: boolean }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [progress, setProgress] = useState(0);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!showReadingProgress) {
      setProgress(0);
      return;
    }

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      setProgress(Math.max(0, Math.min(1, window.scrollY / maxScroll)));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [showReadingProgress]);

  async function copyWechat() {
    try {
      await navigator.clipboard.writeText(profile.wechat);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore clipboard error */
    }
  }

  const isHome = pathname === "/";
  const isPosts = pathname.startsWith("/posts");
  const isTutoring = pathname.startsWith("/tutoring");

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/88 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[74rem] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <Link
          to="/"
          className="group inline-flex items-baseline gap-2.5 text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/40"
        >
          <span className="mb-0.5 inline-block size-2 rounded-full bg-asuka" aria-hidden />
          <span className="font-display text-sm font-medium tracking-[0.22em] text-ink">
            {blogIdentity.handle.toUpperCase()}
          </span>
          <span className="h-3 w-px bg-line-strong" aria-hidden />
          <span className="font-serif text-base font-medium tracking-wider text-stone transition-colors duration-200 group-hover:text-ink">
            {blogIdentity.name}
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="博客主导航">
          <Link
            to="/"
            className={cn(
              "relative py-1.5 text-sm transition-colors duration-200",
              isHome ? "font-medium text-ink" : "text-stone hover:text-ink",
            )}
          >
            首页
            {isHome ? (
              <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-asuka" aria-hidden />
            ) : null}
          </Link>

          <Link
            to="/posts"
            className={cn(
              "relative py-1.5 text-sm transition-colors duration-200",
              isPosts ? "font-medium text-ink" : "text-stone hover:text-ink",
            )}
          >
            文章
            {isPosts ? (
              <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-asuka" aria-hidden />
            ) : null}
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          {/* Independent top-bar Tutoring entry visible on both mobile and desktop */}
          <Link
            to="/tutoring"
            className={cn(
              "inline-flex h-9 items-center gap-1.5 border px-3.5 text-xs tracking-[0.14em] transition-colors duration-200 sm:px-4",
              isTutoring
                ? "border-ink bg-ink text-paper"
                : "border-ink bg-transparent text-ink hover:bg-ink hover:text-paper",
            )}
          >
            <span>家教</span>
            <ArrowUpRight className="size-3.5 text-asuka" />
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                className="inline-flex h-9 items-center gap-1.5 border border-line px-3 text-xs tracking-[0.14em] text-ink transition-colors hover:border-ink md:hidden"
                aria-label="打开博客菜单"
              >
                <Menu className="size-4" />
                <span>目录</span>
              </button>
            </SheetTrigger>
            <SheetContent className="border-line bg-paper p-8">
              <SheetTitle className="sr-only">博客导航</SheetTitle>
              <SheetDescription className="sr-only">
                梅杰个人博客与高中数理化辅导页面导航
              </SheetDescription>
              <div className="mt-6 flex h-full flex-col justify-between">
                <div>
                  <p className="flex items-center gap-2 font-display text-xs tracking-[0.24em] text-dusk">
                    <span className="size-1.5 rounded-full bg-asuka" aria-hidden />
                    {blogIdentity.handle.toUpperCase()} · {blogIdentity.name}
                  </p>

                  <nav className="mt-8 flex flex-col border-t border-line" aria-label="移动端导航">
                    <Link
                      to="/"
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex items-baseline justify-between border-b border-line py-4 transition-colors",
                        isHome ? "text-asuka-deep" : "text-ink hover:text-clay-dark",
                      )}
                    >
                      <span className="font-serif text-lg">首页</span>
                      <span className="font-display text-xs tracking-[0.18em] text-dusk">
                        01 / HOME
                      </span>
                    </Link>

                    <Link
                      to="/posts"
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex items-baseline justify-between border-b border-line py-4 transition-colors",
                        isPosts ? "text-asuka-deep" : "text-ink hover:text-clay-dark",
                      )}
                    >
                      <span className="font-serif text-lg">文章</span>
                      <span className="font-display text-xs tracking-[0.18em] text-dusk">
                        02 / POSTS
                      </span>
                    </Link>

                    <Link
                      to="/tutoring"
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex items-baseline justify-between border-b border-line py-4 transition-colors",
                        isTutoring ? "text-asuka-deep" : "text-ink hover:text-clay-dark",
                      )}
                    >
                      <span className="font-serif text-lg">家教（数理化辅导）</span>
                      <span className="font-display text-xs tracking-[0.18em] text-dusk">
                        03 / TUTORING
                      </span>
                    </Link>
                  </nav>
                </div>

                <div className="space-y-3 border-t border-line pt-6">
                  <button
                    type="button"
                    onClick={copyWechat}
                    className="flex h-11 w-full items-center justify-between border border-ink px-4 text-sm text-ink transition-colors hover:bg-ink hover:text-paper"
                  >
                    <span>微信 {profile.wechat}</span>
                    {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                  </button>
                  <a
                    href={`mailto:${profile.email}`}
                    className="flex h-11 w-full items-center justify-between border border-line bg-card px-4 text-sm text-stone transition-colors hover:border-ink hover:text-ink"
                  >
                    <span className="truncate">{profile.email}</span>
                    <Mail className="size-4 shrink-0" />
                  </a>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {showReadingProgress ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-asuka/80 transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${progress})` }}
        />
      ) : null}
    </header>
  );
}

export function BlogFooter() {
  const [copied, setCopied] = useState(false);

  async function copyWechat() {
    try {
      await navigator.clipboard.writeText(profile.wechat);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore clipboard error */
    }
  }

  return (
    <footer className="border-t border-line bg-paper py-10">
      <div className="mx-auto max-w-[74rem] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="font-display text-lg font-light tracking-[0.18em] text-ink">
                {blogIdentity.handle.toUpperCase()} · {blogIdentity.name}
              </p>
              <span className="border border-asuka/30 bg-asuka-soft/75 px-1.5 py-0.5 font-display text-[10px] tracking-[0.16em] text-asuka-deep">
                UNIT-02
              </span>
            </div>
            <p className="mt-1.5 text-xs text-stone">{blogIdentity.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs text-stone">
            <Link to="/" className="transition-colors hover:text-ink">
              首页
            </Link>
            <Link to="/posts" className="transition-colors hover:text-ink">
              文章
            </Link>
            <Link to="/tutoring" className="font-medium text-ink transition-colors hover:text-asuka-deep">
              家教
            </Link>
            <button
              type="button"
              onClick={copyWechat}
              className="inline-flex items-center gap-1.5 border border-line-strong bg-card px-2.5 py-1 text-ink transition-colors hover:border-ink"
            >
              {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
              <span>{copied ? "已复制" : `微信 ${profile.wechat}`}</span>
            </button>
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-1 transition-colors hover:text-ink"
            >
              <Mail className="size-3.5" />
              <span>邮箱</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function BlogShell({
  children,
  showReadingProgress = false,
}: {
  children: ReactNode;
  showReadingProgress?: boolean;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <BlogHeader showReadingProgress={showReadingProgress} />
      <main className="flex-1">{children}</main>
      <BlogFooter />
    </div>
  );
}
