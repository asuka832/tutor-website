import * as Dialog from "@radix-ui/react-dialog";
import { Maximize2, X } from "lucide-react";
import { useRef, useState } from "react";
import type { BlogLocale } from "@/lib/blog-i18n";
import type { DailyQuote } from "@/lib/daily-quote";

interface DailyQuoteCardProps {
  quote: DailyQuote;
  locale: BlogLocale;
}

export function DailyQuoteCard({ quote, locale }: DailyQuoteCardProps) {
  const [open, setOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const portalContainer =
    typeof document !== "undefined"
      ? (cardRef.current?.closest(".blog-theme") as HTMLElement | null) ?? undefined
      : undefined;

  const primaryText = locale === "zh" ? quote.translation : quote.content;
  const secondaryText = locale === "zh" ? quote.content : quote.translation;
  const label = locale === "zh" ? "每日一句" : "Daily Quote";
  const showImage = Boolean(quote.imageUrl) && !imgFailed;

  return (
    <>
      <aside
        ref={cardRef}
        aria-label={label}
        className="mt-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]/60 px-4 py-4 transition-colors duration-200 hover:border-[var(--border-strong)] sm:px-5"
      >
        <div className="flex items-stretch justify-between gap-4 sm:gap-5">
          <div className="flex min-w-0 flex-1 flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-[var(--fg-muted)] uppercase">
                <span>{label}</span>
                <span aria-hidden className="opacity-35">
                  ·
                </span>
                <time dateTime={quote.date}>{quote.date.replaceAll("-", ".")}</time>
              </div>

              <p className="mt-2.5 text-[14.5px] leading-[1.7] text-[var(--fg-heading)]">
                {primaryText}
              </p>

              <p className="mt-1.5 text-[12.5px] leading-[1.6] text-[var(--fg-muted)]">
                {secondaryText}
              </p>
            </div>

            {quote.author ? (
              <p className="mt-3 font-mono text-[11.5px] text-[var(--fg-muted)] opacity-85">
                — {quote.author}
              </p>
            ) : null}
          </div>

          {showImage ? (
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={locale === "zh" ? "查看每日一句配图" : "View daily quote image"}
              className="group relative w-20 shrink-0 self-stretch min-h-[96px] max-h-[124px] overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--bg-hover)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--fg-heading)] sm:w-24"
            >
              <img
                src={quote.imageUrl ?? undefined}
                alt={quote.author ? `${quote.author} quote illustration` : "Daily quote"}
                loading="lazy"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover grayscale opacity-85 transition-all duration-300 group-hover:scale-[1.04] group-hover:grayscale-0 group-hover:opacity-100"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute right-1.5 bottom-1.5 rounded bg-black/55 p-1 text-white/85 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              >
                <Maximize2 className="size-2.5" />
              </span>
            </button>
          ) : null}
        </div>
      </aside>

      {showImage ? (
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Portal container={portalContainer}>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px]" />
            <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(92vw,420px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--fg-heading)] shadow-2xl focus:outline-none">
              <div className="relative aspect-[3/4] max-h-[65vh] w-full bg-[var(--bg-hover)]">
                <img
                  src={quote.imageUrl ?? undefined}
                  alt={primaryText}
                  className="h-full w-full object-cover"
                />
                <Dialog.Close
                  aria-label={locale === "zh" ? "关闭" : "Close"}
                  className="absolute top-3 right-3 rounded-full bg-black/55 p-1.5 text-white/90 transition-colors hover:bg-black/75"
                >
                  <X className="size-4" />
                </Dialog.Close>
              </div>
              <div className="space-y-1.5 px-5 py-4">
                <Dialog.Title className="text-[14.5px] leading-[1.65] font-medium text-[var(--fg-heading)]">
                  {primaryText}
                </Dialog.Title>
                <Dialog.Description className="text-[12.5px] leading-[1.6] text-[var(--fg-muted)]">
                  {secondaryText}
                </Dialog.Description>
                <div className="flex items-center justify-between pt-1 font-mono text-[11px] text-[var(--fg-muted)]">
                  <span>{quote.author ? `— ${quote.author}` : ""}</span>
                  <time dateTime={quote.date}>{quote.date.replaceAll("-", ".")}</time>
                </div>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      ) : null}
    </>
  );
}
