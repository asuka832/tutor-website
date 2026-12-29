import { useState, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { ASUKA_MOODS, type AsukaMood } from "@/lib/asuka-moods";
import { ASUKA_STICKER_SLOTS } from "@/lib/blog-content";
import { cn } from "@/lib/utils";

/**
 * Fallback editorial SVG badge inspired by Asuka's Unit-02 silhouette & A10 neural clips,
 * rendered whenever a sticker image is unavailable or fails to load.
 */
export function AsukaStickerSvg({
  mood,
  className,
}: {
  mood: AsukaMood;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("size-24 shrink-0 select-none", className)}
    >
      {/* Paper drafting frame */}
      <rect
        x="6"
        y="6"
        width="108"
        height="108"
        rx="4"
        fill="#FAF7F2"
        stroke="#DDD4C8"
        strokeWidth="1.2"
      />
      <path d="M12 16 H20 M16 12 V20" stroke="#C9BEB0" strokeWidth="1" />
      <path d="M100 104 H108 M104 100 V108" stroke="#C9BEB0" strokeWidth="1" />

      {/* Subtle warm halo behind portrait */}
      <circle
        cx="60"
        cy="63"
        r="34"
        fill={mood === "error" || mood === "notFound" ? "#F4E3DF" : "#EFE9E0"}
      />

      {/* Signature twin-tails silhouette */}
      <path
        d="M32 50 C21 56, 17 75, 22 93 C28 90, 33 82, 36 70 Z"
        fill="#D6875D"
        stroke="#1F1E1C"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M88 50 C99 56, 103 75, 98 93 C92 90, 87 82, 84 70 Z"
        fill="#D6875D"
        stroke="#1F1E1C"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Shoulders / collar */}
      <path
        d="M36 99 C40 86, 48 82, 60 82 C72 82, 80 86, 84 99"
        fill="#BE3A2B"
        stroke="#1F1E1C"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M52 82 L60 92 L68 82"
        fill="#FAF7F2"
        stroke="#1F1E1C"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Face */}
      <circle
        cx="60"
        cy="59"
        r="21"
        fill="#FCF6EE"
        stroke="#1F1E1C"
        strokeWidth="1.6"
      />

      {/* Hair crown & bangs */}
      <path
        d="M38 56 C38 40, 49 33, 60 33 C71 33, 82 40, 82 56 C78 48, 72 45, 68 49 L64 42 L59 51 L54 43 L48 50 C44 47, 40 50, 38 56 Z"
        fill="#D6875D"
        stroke="#1F1E1C"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Iconic A10 neural hair clips */}
      <rect
        x="34"
        y="37"
        width="8"
        height="7"
        rx="1.5"
        transform="rotate(-14 38 40.5)"
        fill="#BE3A2B"
        stroke="#1F1E1C"
        strokeWidth="1.3"
      />
      <rect
        x="78"
        y="37"
        width="8"
        height="7"
        rx="1.5"
        transform="rotate(14 82 40.5)"
        fill="#BE3A2B"
        stroke="#1F1E1C"
        strokeWidth="1.3"
      />

      {/* Mood-specific expression & detail */}
      {mood === "idle" && (
        <>
          <path d="M49 58 Q52.5 55 56 58" stroke="#1F1E1C" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="67.5" cy="58" r="2.1" fill="#1F1E1C" />
          <path d="M55 68 Q60 72 66 67" stroke="#1F1E1C" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M90 30 L94 25 L98 30 L94 35 Z" fill="#BE3A2B" />
        </>
      )}

      {mood === "loading" && (
        <>
          <line x1="48" y1="57" x2="55" y2="58" stroke="#1F1E1C" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="65" y1="58" x2="72" y2="57" stroke="#1F1E1C" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="52" cy="61" r="1.4" fill="#59534D" />
          <circle cx="68" cy="61" r="1.4" fill="#59534D" />
          <line x1="56" y1="69" x2="64" y2="69" stroke="#1F1E1C" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="88" cy="28" r="2" fill="#9E7C64" className="pulse-dot" />
          <circle cx="95" cy="28" r="2" fill="#9E7C64" className="pulse-dot" style={{ animationDelay: "180ms" }} />
          <circle cx="102" cy="28" r="2" fill="#9E7C64" className="pulse-dot" style={{ animationDelay: "360ms" }} />
        </>
      )}

      {mood === "error" && (
        <>
          <line x1="47" y1="53" x2="55" y2="56" stroke="#1F1E1C" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="73" y1="53" x2="65" y2="56" stroke="#1F1E1C" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M49 60 L54 58 L49 56" stroke="#1F1E1C" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M71 60 L66 58 L71 56" stroke="#1F1E1C" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M55 70 Q60 66 65 70" stroke="#1F1E1C" strokeWidth="1.7" strokeLinecap="round" />
          <path
            d="M89 24 Q92 27 89 30 M95 24 Q92 27 95 30 M86 27 Q89 30 86 33 M98 27 Q95 30 98 33"
            stroke="#BE3A2B"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      )}

      {mood === "notFound" && (
        <>
          <circle cx="52" cy="59" r="2.1" fill="#1F1E1C" />
          <circle cx="68" cy="59" r="2.1" fill="#1F1E1C" />
          <line x1="48" y1="53" x2="55" y2="54" stroke="#1F1E1C" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="65" y1="52" x2="72" y2="50" stroke="#1F1E1C" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="60" cy="69" r="2.3" stroke="#1F1E1C" strokeWidth="1.5" fill="none" />
          <text
            x="92"
            y="34"
            fill="#BE3A2B"
            fontSize="16"
            fontWeight="600"
            fontFamily="Georgia, serif"
          >
            ?
          </text>
        </>
      )}

      {mood === "empty" && (
        <>
          <path d="M48 59 Q52 61 56 59" stroke="#1F1E1C" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M64 59 Q68 61 72 59" stroke="#1F1E1C" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M55 69 Q60 67.5 65 69" stroke="#1F1E1C" strokeWidth="1.6" strokeLinecap="round" />
          <rect
            x="87"
            y="21"
            width="14"
            height="17"
            rx="1.5"
            fill="#FAF7F2"
            stroke="#9E7C64"
            strokeWidth="1.2"
          />
          <line x1="90" y1="27" x2="98" y2="27" stroke="#C9BEB0" strokeWidth="1.1" />
          <line x1="90" y1="31" x2="96" y2="31" stroke="#C9BEB0" strokeWidth="1.1" />
        </>
      )}
    </svg>
  );
}

export function AsukaReaction({
  mood,
  imageSrc,
  simulateFailed = false,
  title,
  message,
  compact = false,
  onRetry,
  actions,
  className,
}: {
  mood: AsukaMood;
  imageSrc?: string;
  simulateFailed?: boolean;
  title?: string;
  message?: string;
  compact?: boolean;
  onRetry?: () => void;
  actions?: ReactNode;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const resolvedSrc = imageSrc ?? ASUKA_STICKER_SLOTS[mood];
  const imageBroken = Boolean(resolvedSrc && failedSrc === resolvedSrc) || simulateFailed;
  const activeMood: AsukaMood = imageBroken ? "error" : mood;
  const meta = ASUKA_MOODS[activeMood];

  return (
    <div
      key={`${activeMood}-${imageBroken ? "fallback" : "img"}`}
      className={cn(
        "mood-pop border border-line bg-card",
        compact ? "p-5" : "p-6 sm:p-8",
        className,
      )}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="relative flex shrink-0 items-center">
          {resolvedSrc && !imageBroken ? (
            <img
              src={resolvedSrc}
              alt={`明日香 · ${meta.label}`}
              onError={() => setFailedSrc(resolvedSrc)}
              className={cn(
                "border border-line bg-paper object-contain p-1.5",
                compact ? "size-20" : "size-28",
              )}
            />
          ) : (
            <AsukaStickerSvg mood={activeMood} className={compact ? "size-20" : "size-24"} />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 border px-2 py-0.5 font-display text-[10px] tracking-[0.18em]",
                activeMood === "error" || activeMood === "notFound"
                  ? "border-asuka/35 bg-asuka-soft/75 text-asuka-deep"
                  : "border-line bg-paper text-clay",
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  activeMood === "error" || activeMood === "notFound" ? "bg-asuka" : "bg-clay",
                )}
                aria-hidden
              />
              {meta.code}
            </span>

            <span className="font-mono text-base font-medium text-asuka-deep">
              {meta.kaomoji}
            </span>
          </div>

          {title ? (
            <h2 className="mt-2.5 font-serif text-lg font-medium text-ink">{title}</h2>
          ) : null}

          <p className="mt-2 text-sm leading-[1.75] text-stone">
            {message ?? meta.line}
          </p>

          {(onRetry || actions) && (
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              {onRetry ? (
                <button
                  type="button"
                  onClick={() => {
                    setFailedSrc(null);
                    onRetry();
                  }}
                  className="inline-flex h-9 items-center gap-1.5 border border-ink bg-ink px-3.5 text-xs tracking-[0.1em] text-paper transition-colors hover:border-asuka-deep hover:bg-asuka-deep"
                >
                  <RotateCcw className="size-3.5" />
                  <span>再试一次</span>
                </button>
              ) : null}
              {actions}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const SHOWCASE_MOODS: AsukaMood[] = ["idle", "loading", "error", "notFound"];

export function AsukaMoodShowcase() {
  const [selectedMood, setSelectedMood] = useState<AsukaMood>("idle");
  const [simulateBroken, setSimulateBroken] = useState(false);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const imageSrc = ASUKA_STICKER_SLOTS[selectedMood];
  const imageBroken = Boolean(imageSrc && failedSrc === imageSrc) || simulateBroken;
  const displayMood: AsukaMood = imageBroken ? "error" : selectedMood;
  const meta = ASUKA_MOODS[displayMood];

  function cycleMood() {
    const idx = SHOWCASE_MOODS.indexOf(selectedMood);
    const next = SHOWCASE_MOODS[(idx + 1) % SHOWCASE_MOODS.length];
    setSimulateBroken(false);
    setFailedSrc(null);
    setSelectedMood(next);
  }

  return (
    <div className="border border-line bg-card p-6 sm:p-7">
      <div className="flex flex-col items-center text-center">
        <button
          type="button"
          onClick={cycleMood}
          aria-label="切换明日香状态表情"
          className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/40"
        >
          {imageSrc && !imageBroken ? (
            <img
              src={imageSrc}
              alt={`明日香 · ${meta.label}`}
              onError={() => setFailedSrc(imageSrc)}
              className="size-36 border border-line bg-paper object-contain p-1.5 transition-transform duration-200 group-hover:-translate-y-0.5 sm:size-40"
            />
          ) : (
            <AsukaStickerSvg
              mood={displayMood}
              className="size-36 transition-transform duration-200 group-hover:-translate-y-0.5 sm:size-40"
            />
          )}
        </button>

        <div
          key={`${displayMood}-${imageBroken ? "fallback" : "img"}`}
          className="mood-pop mt-4 space-y-1.5"
        >
          <div className="flex items-center justify-center gap-2">
            <span
              className={cn(
                "size-1.5 rounded-full",
                displayMood === "error" || displayMood === "notFound" ? "bg-asuka" : "bg-clay",
              )}
              aria-hidden
            />
            <span className="font-mono text-base font-medium text-asuka-deep">
              {meta.kaomoji}
            </span>
          </div>

          <p className="text-sm text-stone">{meta.line}</p>

          {imageBroken ? (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  setSimulateBroken(false);
                  setFailedSrc(null);
                }}
                className="inline-flex h-7 items-center gap-1 border border-ink bg-ink px-2.5 text-xs text-paper transition-colors hover:border-asuka-deep hover:bg-asuka-deep"
              >
                <RotateCcw className="size-3" />
                <span>重试</span>
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Compact mood pills + simulated broken-image fallback trigger */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5 border-t border-line pt-4">
        {SHOWCASE_MOODS.map((m) => {
          const isCurrent = !simulateBroken && selectedMood === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => {
                setSimulateBroken(false);
                setFailedSrc(null);
                setSelectedMood(m);
              }}
              className={cn(
                "inline-flex h-7 items-center border px-2.5 text-xs transition-colors",
                isCurrent
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-paper text-stone hover:border-ink hover:text-ink",
              )}
            >
              {ASUKA_MOODS[m].shortLabel}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setSimulateBroken((prev) => !prev)}
          className={cn(
            "inline-flex h-7 items-center border px-2.5 text-xs transition-colors",
            simulateBroken
              ? "border-asuka bg-asuka-soft text-asuka-deep"
              : "border-line bg-paper text-dusk hover:border-asuka hover:text-asuka-deep",
          )}
        >
          断图
        </button>
      </div>
    </div>
  );
}
