import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Link, useNavigate, useRouter, useRouterState } from "@tanstack/react-router";
import { Check, Copy, Lock, Mail, Moon, Sun, Unlock, X } from "lucide-react";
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
  const isLinks = pathname.startsWith("/links");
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
            to="/links"
            className={cn(
              "text-sm transition-colors duration-150",
              isLinks
                ? "font-medium text-[var(--fg-heading)]"
                : "text-[var(--fg-muted)] hover:text-[var(--fg-heading)]",
            )}
          >
            {t.navLinks}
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
  const [viewerUnlocked, setViewerUnlocked] = useState(false);
  const [unlockOpen, setUnlockOpen] = useState(false);
  const [viewerKey, setViewerKey] = useState("");
  const [unlockBusy, setUnlockBusy] = useState(false);
  const [unlockError, setUnlockError] = useState("");
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null);
  const footerRef = useRef<HTMLElement | null>(null);
  const { locale } = useBlogLocale();
  const t = blogStrings[locale];
  const navigate = useNavigate();
  const router = useRouter();
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setPortalContainer(footerRef.current?.closest<HTMLElement>(".blog-garden") ?? null);
  }, []);

  // Auto-unlock via `?k=<key>` query param and strip `k` from URL bar immediately.
  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams(window.location.search);
    const keyFromUrl = params.get("k");

    if (keyFromUrl) {
      params.delete("k");
      const nextSearch = params.toString();
      const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;
      window.history.replaceState(window.history.state, "", nextUrl);

      fetch("/api/blog/viewer/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key: keyFromUrl }),
      })
        .then((res) => (res.ok ? res.json() : { unlocked: false }))
        .then((data: { unlocked?: boolean }) => {
          if (cancelled) return;
          if (data.unlocked) {
            setViewerUnlocked(true);
            void router.invalidate();
          }
        })
        .catch(() => {});
      return () => {
        cancelled = true;
      };
    }

    fetch("/api/blog/viewer/session", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { unlocked: false }))
      .then((data: { unlocked?: boolean }) => {
        if (!cancelled) setViewerUnlocked(Boolean(data.unlocked));
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleUnlockSubmit(e: FormEvent) {
    e.preventDefault();
    if (!viewerKey.trim() || unlockBusy) return;
    setUnlockBusy(true);
    setUnlockError("");
    try {
      const res = await fetch("/api/blog/viewer/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key: viewerKey.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        unlocked?: boolean;
        error?: string;
      };
      if (res.ok && data.unlocked) {
        setViewerKey("");
        setViewerUnlocked(true);
        setUnlockOpen(false);
        void router.invalidate();
      } else {
        setUnlockError(data.error ?? (locale === "zh" ? "暗号不正确" : "Invalid key"));
      }
    } catch {
      setUnlockError(locale === "zh" ? "网络异常，请重试" : "Network error");
    } finally {
      setUnlockBusy(false);
    }
  }

  async function handleRelock() {
    if (unlockBusy) return;
    setUnlockBusy(true);
    try {
      await fetch("/api/blog/viewer/session", { method: "DELETE" });
      setViewerUnlocked(false);
      setUnlockOpen(false);
      void router.invalidate();
    } catch {
      /* ignore relock errors */
    } finally {
      setUnlockBusy(false);
    }
  }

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
    <footer ref={footerRef} className="relative z-10 py-10">
      <div className="mx-auto flex max-w-[680px] flex-col items-start justify-between gap-3 px-6 text-xs text-[var(--fg-muted)] sm:flex-row sm:items-center">
        <p
          onClick={handleSecretEntry}
          className="font-mono tracking-tight select-none"
        >
          25-27 © {blogIdentity.handle}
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
          <button
            type="button"
            onClick={() => {
              setUnlockError("");
              setUnlockOpen(true);
            }}
            aria-label={
              viewerUnlocked
                ? locale === "zh"
                  ? "已解锁私密内容"
                  : "Private posts unlocked"
                : locale === "zh"
                  ? "输入暗号"
                  : "Unlock private posts"
            }
            title={
              viewerUnlocked
                ? locale === "zh"
                  ? "已解锁（点击管理）"
                  : "Unlocked"
                : locale === "zh"
                  ? "暗号"
                  : "Key"
            }
            className="inline-flex items-center justify-center opacity-25 transition-opacity hover:opacity-80"
          >
            {viewerUnlocked ? (
              <Unlock className="size-3" strokeWidth={1.6} />
            ) : (
              <Lock className="size-3" strokeWidth={1.6} />
            )}
          </button>
        </div>
      </div>

      <Dialog.Root open={unlockOpen} onOpenChange={setUnlockOpen}>
        <Dialog.Portal container={portalContainer ?? undefined}>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] duration-150 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-5 text-[var(--fg-body)] shadow-[0_24px_60px_-16px_rgba(0,0,0,0.32)] focus:outline-none">
            <div className="flex items-center justify-between gap-2">
              <Dialog.Title className="flex items-center gap-2 text-sm font-medium text-[var(--fg-heading)]">
                {viewerUnlocked ? (
                  <Unlock className="size-3.5 opacity-70" />
                ) : (
                  <Lock className="size-3.5 opacity-70" />
                )}
                <span>
                  {viewerUnlocked
                    ? locale === "zh"
                      ? "已解锁"
                      : "Unlocked"
                    : locale === "zh"
                      ? "暗号"
                      : "Passphrase"}
                </span>
              </Dialog.Title>
              <Dialog.Close
                aria-label="关闭"
                className="text-[var(--fg-muted)] transition-colors hover:text-[var(--fg-heading)]"
              >
                <X className="size-4" />
              </Dialog.Close>
            </div>

            {viewerUnlocked ? (
              <div className="mt-4 space-y-4">
                <Dialog.Description className="text-xs leading-relaxed text-[var(--fg-muted)]">
                  {locale === "zh"
                    ? "当前设备可浏览私密文章与私密图片。"
                    : "Private posts and media are visible on this device."}
                </Dialog.Description>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    disabled={unlockBusy}
                    onClick={() => void handleRelock()}
                    className="rounded-md border border-[var(--border-strong)] px-3.5 py-1.5 text-xs text-[var(--fg-heading)] transition-colors hover:bg-[var(--bg-hover)] disabled:opacity-40"
                  >
                    {locale === "zh" ? "重新锁定" : "Lock"}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleUnlockSubmit} className="mt-4 space-y-3">
                <Dialog.Description className="sr-only">
                  {locale === "zh" ? "输入暗号以解锁私密文章" : "Enter key to unlock private posts"}
                </Dialog.Description>
                <input
                  type="password"
                  value={viewerKey}
                  onChange={(e) => {
                    setViewerKey(e.target.value);
                    if (unlockError) setUnlockError("");
                  }}
                  placeholder={locale === "zh" ? "输入暗号…" : "Enter key…"}
                  autoFocus
                  className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--fg-heading)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--fg-heading)] focus:outline-none"
                />
                {unlockError ? (
                  <p role="alert" className="text-xs text-[var(--danger-fg)]">
                    {unlockError}
                  </p>
                ) : null}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={unlockBusy || !viewerKey.trim()}
                    className="rounded-md bg-[var(--fg-heading)] px-4 py-1.5 text-xs font-medium text-[var(--bg-canvas)] transition-opacity hover:opacity-90 disabled:opacity-40"
                  >
                    {unlockBusy
                      ? locale === "zh"
                        ? "验证中…"
                        : "Checking…"
                      : locale === "zh"
                        ? "解锁"
                        : "Unlock"}
                  </button>
                </div>
              </form>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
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
