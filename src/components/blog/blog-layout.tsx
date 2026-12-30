import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Check, Copy, Mail, Moon, Sun } from "lucide-react";
import { PlumBackground } from "@/components/blog/plum-background";
import { MjSignatureLogo } from "@/components/blog/signature-logo";
import { blogIdentity } from "@/lib/blog-content";
import {
  BlogLocaleProvider,
  blogStrings,
  useBlogLocale,
} from "@/lib/blog-i18n";
import { profile } from "@/lib/content";
import { cn } from "@/lib/utils";

const THEME_STORAGE_KEY = "major_blog_theme";

function useBlogTheme() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "dark" || saved === "light") {
        setTheme(saved);
        return;
      }
    } catch {
      /* ignore storage errors */
    }
    if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      setTheme("dark");
    }
  }, []);

  function toggleTheme() {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        /* ignore storage errors */
      }
      return next;
    });
  }

  return { theme, toggleTheme };
}

export function BlogHeader({
  showReadingProgress = false,
  theme,
  onToggleTheme,
}: {
  showReadingProgress?: boolean;
  theme: "light" | "dark";
  onToggleTheme: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { locale, toggleLocale } = useBlogLocale();
  const t = blogStrings[locale];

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

  const isPosts = pathname.startsWith("/posts");
  const isTutoring = pathname.startsWith("/tutoring");

  return (
    <header className="sticky top-0 z-30 bg-[var(--bg-canvas)]/80 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-[72rem] items-center justify-between px-6 sm:px-10">
        <Link
          to="/"
          aria-label="Major · 回到首页"
          className="inline-flex items-center py-1 opacity-85 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--fg-heading)]/40"
        >
          <MjSignatureLogo />
        </Link>

        <nav className="flex items-center gap-4 sm:gap-6" aria-label="主导航">
          <Link
            to="/posts"
            className={cn(
              "text-sm transition-colors duration-150",
              isPosts
                ? "font-medium text-[var(--fg-heading)]"
                : "text-[var(--fg-muted)] hover:text-[var(--fg-heading)]",
            )}
          >
            {t.navPosts}
          </Link>

          <Link
            to="/tutoring"
            className={cn(
              "text-sm transition-colors duration-150",
              isTutoring
                ? "font-medium text-[var(--fg-heading)]"
                : "text-[var(--fg-muted)] hover:text-[var(--fg-heading)]",
            )}
          >
            {t.navTutoring}
          </Link>

          <a
            href={`mailto:${profile.email}`}
            aria-label={t.mailLabel}
            title={profile.email}
            className="text-[var(--fg-muted)] transition-colors duration-150 hover:text-[var(--fg-heading)]"
          >
            <Mail className="size-[17px]" strokeWidth={1.6} />
          </a>

          <button
            type="button"
            onClick={toggleLocale}
            aria-label={t.langToggleLabel}
            title={t.langToggleLabel}
            className="inline-flex h-8 min-w-8 items-center justify-center rounded-md px-1.5 font-mono text-xs text-[var(--fg-muted)] transition-colors duration-150 hover:bg-[var(--bg-hover)] hover:text-[var(--fg-heading)]"
          >
            {t.langButton}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? t.toLight : t.toDark}
            title={theme === "dark" ? t.toLight : t.toDark}
            className="inline-flex size-8 items-center justify-center rounded-md text-[var(--fg-muted)] transition-colors duration-150 hover:bg-[var(--bg-hover)] hover:text-[var(--fg-heading)]"
          >
            {theme === "dark" ? (
              <Sun className="size-[17px]" strokeWidth={1.6} />
            ) : (
              <Moon className="size-[17px]" strokeWidth={1.6} />
            )}
          </button>
        </nav>
      </div>

      {showReadingProgress ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left bg-[var(--fg-heading)]/50 transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${progress})` }}
        />
      ) : null}
    </header>
  );
}

export function BlogFooter() {
  const [copied, setCopied] = useState(false);
  const { locale } = useBlogLocale();
  const t = blogStrings[locale];
  const navigate = useNavigate();
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  function handleSecretEntry() {
    tapCountRef.current += 1;
    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    if (tapCountRef.current >= 3) {
      tapCountRef.current = 0;
      void navigate({ to: "/write" });
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 900);
  }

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
    <footer className="relative z-10 py-10">
      <div className="mx-auto flex max-w-[680px] flex-col items-start justify-between gap-3 px-6 text-xs text-[var(--fg-muted)] sm:flex-row sm:items-center">
        <p
          onClick={handleSecretEntry}
          className="font-mono tracking-tight select-none"
        >
          2025–2026 © {blogIdentity.handle}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <button
            type="button"
            onClick={copyWechat}
            className="inline-flex items-center gap-1 transition-colors hover:text-[var(--fg-heading)]"
          >
            {copied ? (
              <Check className="size-3" strokeWidth={1.8} />
            ) : (
              <Copy className="size-3" strokeWidth={1.6} />
            )}
            <span>{copied ? t.footerCopied : `${t.footerWechat} ${profile.wechat}`}</span>
          </button>
          <span aria-hidden className="opacity-30">
            ·
          </span>
          <a
            href={`mailto:${profile.email}`}
            className="transition-colors hover:text-[var(--fg-heading)]"
          >
            {t.footerEmail}
          </a>
          <span aria-hidden className="opacity-30">
            ·
          </span>
          <Link
            to="/tutoring"
            className="transition-colors hover:text-[var(--fg-heading)]"
          >
            {t.footerTutoring}
          </Link>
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
  const { theme, toggleTheme } = useBlogTheme();

  return (
    <BlogLocaleProvider>
      <div
        data-theme={theme}
        className="blog-garden relative flex min-h-dvh flex-col"
      >
        <PlumBackground theme={theme} />
        <BlogHeader
          showReadingProgress={showReadingProgress}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
        <main className="relative z-10 flex-1">{children}</main>
        <BlogFooter />
      </div>
    </BlogLocaleProvider>
  );
}
