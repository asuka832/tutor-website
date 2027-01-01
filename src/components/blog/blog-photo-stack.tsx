import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, ImageOff, X } from "lucide-react";
import type { BlogPostBlock } from "@/lib/blog-content";
import { cn } from "@/lib/utils";

export type BlogImageBlock = Extract<BlogPostBlock, { type: "image" }>;

export type GroupedBlogBlock =
  | Exclude<BlogPostBlock, { type: "image" }>
  | BlogImageBlock
  | { type: "image-stack"; images: BlogImageBlock[] };

/**
 * Group consecutive image blocks (>= 2 with nothing between them) into a
 * single stacked photo deck while keeping standalone images untouched.
 */
export function groupBlogBlocks(blocks: BlogPostBlock[]): GroupedBlogBlock[] {
  const result: GroupedBlogBlock[] = [];
  let i = 0;

  while (i < blocks.length) {
    const block = blocks[i];
    if (block.type !== "image") {
      result.push(block);
      i += 1;
      continue;
    }

    const images: BlogImageBlock[] = [block];
    let j = i + 1;
    while (j < blocks.length && blocks[j].type === "image") {
      images.push(blocks[j] as BlogImageBlock);
      j += 1;
    }

    if (images.length >= 2) {
      result.push({ type: "image-stack", images });
    } else {
      result.push(block);
    }
    i = j;
  }

  return result;
}

const STACK_OFFSETS = [
  { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 },
  { x: 10, y: 8, scale: 0.95, rotate: 2.4, opacity: 0.96 },
  { x: -10, y: 14, scale: 0.9, rotate: -2.4, opacity: 0.88 },
  { x: 6, y: 19, scale: 0.86, rotate: 1.4, opacity: 0.72 },
] as const;

export function BlogPhotoStack({ images }: { images: BlogImageBlock[] }) {
  const count = images.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [exitDir, setExitDir] = useState<-1 | 1 | null>(null);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startTime: number;
    moved: boolean;
  } | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (activeIndex >= count) setActiveIndex(0);
  }, [activeIndex, count]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setLightboxIndex(null);
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + count) % count));
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % count));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, count]);

  function stepDeck(direction: -1 | 1) {
    if (exitDir !== null || count < 2) return;
    setExitDir(direction);
    setDragOffset({ x: 0, y: 0 });
    setIsDragging(false);

    if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
    exitTimerRef.current = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + (direction < 0 ? 1 : -1) + count) % count);
      setExitDir(null);
      exitTimerRef.current = null;
    }, 220);
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if (exitDir !== null || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTime: Date.now(),
      moved: false,
    };
    setIsDragging(true);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.hypot(dx, dy) > 6) drag.moved = true;
    setDragOffset({ x: dx, y: dy * 0.14 });
  }

  function finishPointer(e: PointerEvent<HTMLDivElement>, cancelled: boolean) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    const elapsed = Math.max(1, Date.now() - drag.startTime);
    const velocity = Math.abs(dx) / elapsed;
    const distance = Math.hypot(dx, dy);

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      /* ignore capture release errors */
    }

    setIsDragging(false);

    if (cancelled) {
      setDragOffset({ x: 0, y: 0 });
      return;
    }

    if (!drag.moved && distance < 6) {
      setDragOffset({ x: 0, y: 0 });
      setLightboxIndex(activeIndex);
      return;
    }

    if (Math.abs(dx) > 80 || (Math.abs(dx) > 36 && velocity > 0.45)) {
      stepDeck(dx > 0 ? 1 : -1);
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
  }

  const currentImage = images[activeIndex] ?? images[0];
  const currentCaption = currentImage?.caption || currentImage?.alt || "";
  const visibleCount = Math.min(count, 4);
  const lightboxImage = lightboxIndex !== null ? images[lightboxIndex] : null;
  const lightboxCaption = lightboxImage?.caption || lightboxImage?.alt || "";

  return (
    <>
      <figure className="my-8">
        <div className="mx-auto max-w-[460px]">
          {/* Card stack viewport */}
          <div className="relative aspect-[4/3] w-full pb-3 select-none">
            {Array.from({ length: visibleCount }, (_, reverseDepth) => {
              const depth = visibleCount - 1 - reverseDepth;
              const imgIndex = (activeIndex + depth) % count;
              const image = images[imgIndex];
              const isTop = depth === 0;
              const preset = STACK_OFFSETS[Math.min(depth, STACK_OFFSETS.length - 1)];
              const failed = Boolean(failedSrcs[image.src]);
              const caption = image.caption || image.alt;

              let transform = `translate3d(${preset.x}px, ${preset.y}px, 0) scale(${preset.scale}) rotate(${preset.rotate}deg)`;
              let opacity: number = preset.opacity;
              let transition = "transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease";

              if (isTop) {
                if (exitDir !== null) {
                  transform = `translate3d(${exitDir * 125}%, 18px, 0) rotate(${exitDir * 12}deg)`;
                  opacity = 0;
                  transition = "transform 220ms cubic-bezier(0.4, 0, 1, 1), opacity 200ms ease";
                } else if (isDragging) {
                  const rot = Math.max(-14, Math.min(14, dragOffset.x * 0.045));
                  transform = `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) rotate(${rot}deg)`;
                  transition = "none";
                } else {
                  transform = "translate3d(0px, 0px, 0) scale(1) rotate(0deg)";
                }
              }

              return (
                <div
                  key={`${imgIndex}-${image.src}`}
                  role={isTop ? "button" : undefined}
                  tabIndex={isTop ? 0 : undefined}
                  aria-label={
                    isTop
                      ? caption
                        ? `第 ${activeIndex + 1} 张（共 ${count} 张）：${caption}，左右拖动切换，点击放大`
                        : `第 ${activeIndex + 1} 张（共 ${count} 张），左右拖动切换，点击放大`
                      : undefined
                  }
                  onPointerDown={isTop ? handlePointerDown : undefined}
                  onPointerMove={isTop ? handlePointerMove : undefined}
                  onPointerUp={isTop ? (e) => finishPointer(e, false) : undefined}
                  onPointerCancel={isTop ? (e) => finishPointer(e, true) : undefined}
                  onKeyDown={
                    isTop
                      ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setLightboxIndex(activeIndex);
                          } else if (e.key === "ArrowLeft") {
                            e.preventDefault();
                            stepDeck(1);
                          } else if (e.key === "ArrowRight") {
                            e.preventDefault();
                            stepDeck(-1);
                          }
                        }
                      : undefined
                  }
                  style={{
                    zIndex: visibleCount - depth,
                    transform,
                    opacity,
                    transition,
                  }}
                  className={cn(
                    "absolute inset-0 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[0_12px_32px_-18px_rgba(0,0,0,0.28)]",
                    isTop
                      ? "cursor-grab touch-pan-y active:cursor-grabbing focus:outline-none focus-visible:border-[var(--fg-heading)]"
                      : "pointer-events-none",
                  )}
                >
                  {failed ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-xs text-[var(--fg-muted)]">
                      <ImageOff className="size-5 opacity-60" />
                      <span className="truncate">图片暂时无法加载</span>
                    </div>
                  ) : (
                    <img
                      src={image.src}
                      alt={image.alt}
                      draggable={false}
                      loading={depth <= 1 ? "eager" : "lazy"}
                      decoding="async"
                      onError={() =>
                        setFailedSrcs((prev) => ({ ...prev, [image.src]: true }))
                      }
                      className="pointer-events-none h-full w-full object-cover select-none"
                    />
                  )}
                </div>
              );
            })}

            {/* Subtle counter pill */}
            <div
              aria-live="polite"
              className="pointer-events-none absolute right-3 bottom-3 z-20 rounded-full border border-white/15 bg-black/55 px-2.5 py-0.5 font-mono text-[11px] text-white/90 tabular-nums backdrop-blur-xs"
            >
              {activeIndex + 1} / {count}
            </div>
          </div>

          {/* Controls row */}
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => stepDeck(1)}
              aria-label="上一张照片"
              className="inline-flex size-7 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--fg-heading)]"
            >
              <ChevronLeft className="size-3.5" />
            </button>

            <span className="min-w-[3.5rem] text-center font-mono text-xs text-[var(--fg-muted)] tabular-nums">
              {activeIndex + 1} / {count}
            </span>

            <button
              type="button"
              onClick={() => stepDeck(-1)}
              aria-label="下一张照片"
              className="inline-flex size-7 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--fg-heading)]"
            >
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>

        {currentCaption ? (
          <figcaption className="mt-2.5 text-center text-xs leading-relaxed text-[var(--fg-muted)]">
            {currentCaption}
          </figcaption>
        ) : null}
      </figure>

      {/* Monochrome Lightbox */}
      {lightboxImage && lightboxIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxCaption || `照片预览 ${lightboxIndex + 1} / ${count}`}
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 flex cursor-zoom-out flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-xs sm:p-8"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex(null);
            }}
            aria-label="关闭预览"
            className="absolute top-4 right-4 inline-flex size-9 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white/80 transition-colors hover:bg-black/80 hover:text-white"
          >
            <X className="size-4" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + count) % count));
            }}
            aria-label="上一张"
            className="absolute left-3 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white/80 transition-colors hover:bg-black/80 hover:text-white sm:left-6"
          >
            <ChevronLeft className="size-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % count));
            }}
            aria-label="下一张"
            className="absolute right-3 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white/80 transition-colors hover:bg-black/80 hover:text-white sm:right-6"
          >
            <ChevronRight className="size-5" />
          </button>

          <img
            src={lightboxImage.src}
            alt={lightboxImage.alt}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] max-w-[92vw] cursor-default rounded-md object-contain shadow-2xl"
          />

          <div
            onClick={(e) => e.stopPropagation()}
            className="mt-3 flex flex-col items-center gap-1 text-center"
          >
            <span className="font-mono text-xs text-white/60 tabular-nums">
              {lightboxIndex + 1} / {count}
            </span>
            {lightboxCaption ? (
              <p className="max-w-xl text-xs text-white/80">{lightboxCaption}</p>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
