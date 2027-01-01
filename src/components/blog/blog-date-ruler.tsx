import { memo, useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Calendar, ChevronLeft, ChevronRight, Volume2, VolumeX } from "lucide-react";
import { calendarDate, dayNumber, shiftMonth, todayString } from "@/lib/blog-date";
import { cn } from "@/lib/utils";
import { useRulerSound } from "./use-ruler-sound";

const STEP = 38;
const SIDE_TICKS = 6;
const WEEK = "日一二三四五六";
const MIN = dayNumber("0001-01-01");
const MAX = dayNumber("9999-12-31");
const clamp = (day: number) => Math.max(MIN, Math.min(MAX, day));

type DateProps = { value: string; onChange: (value: string) => void };
type Drag = {
  id: number;
  startX: number;
  lastX: number;
  time: number;
  velocity: number;
  moved: boolean;
};

export function BlogDateRuler({
  value,
  onChange,
  container,
}: DateProps & { container: HTMLElement | null }) {
  const sound = useRulerSound();
  return (
    <Popover.Root
      onOpenChange={(open) => {
        if (!open) sound.dispose();
      }}
    >
      <Popover.Trigger
        type="button"
        onClick={sound.unlock}
        aria-label={`发布日期 ${value}`}
        className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] px-2.5 py-1 text-xs text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg-heading)] data-[state=open]:border-[var(--border-strong)] data-[state=open]:text-[var(--fg-heading)]"
      >
        <Calendar className="size-3.5" />
        <span className="font-mono tabular-nums">{value}</span>
      </Popover.Trigger>
      <Popover.Portal container={container ?? undefined}>
        <RulerPanel value={value} onChange={onChange} sound={sound} />
      </Popover.Portal>
    </Popover.Root>
  );
}

function RulerPanel({
  value,
  onChange,
  sound,
}: DateProps & { sound: ReturnType<typeof useRulerSound> }) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const [position, setPosition] = useState(() => dayNumber(value || todayString()));
  const motion = useRef({ position, target: position, frame: 0, snapAt: 0 });
  const { tick } = sound;
  const day = Math.round(position);
  const today = dayNumber(todayString());
  const label = `周${WEEK[calendarDate(day).getUTCDay()]}${day === today ? " · 今天" : ""}`;

  const move = useCallback(
    (next: number, jump = false) => {
      const previous = Math.round(motion.current.position);
      motion.current.position = clamp(next);
      const selected = Math.round(motion.current.position);
      setPosition(motion.current.position);
      if (previous === selected) return;

      // A shortcut jumps directly. A continuous movement may cross multiple ticks per frame.
      const step = Math.sign(selected - previous);
      const count = jump ? 1 : Math.abs(selected - previous);
      for (let i = count - 1; i >= 0; i--) {
        tick(calendarDate(selected - i * step).getUTCDate() === 1);
      }
      onChange(calendarDate(selected).toISOString().slice(0, 10));
    },
    [onChange, tick],
  );

  function stop() {
    const m = motion.current;
    cancelAnimationFrame(m.frame);
    m.frame = 0;
  }

  function jumpTo(next: number) {
    stop();
    move(next, true);
  }

  const glide = useCallback(
    (target: number, snapDelay = 0) => {
      const m = motion.current;
      m.target = clamp(target);
      m.snapAt = performance.now() + snapDelay;
      if (m.frame) return;
      let last = performance.now();
      function animate(now: number) {
        // Exponential damping in real time, then snap the last fraction to a full day.
        const dt = Math.max(0, now - last);
        last = now;
        const snapping = now >= m.snapAt;
        if (snapping) m.target = Math.round(m.target);
        const distance = m.target - m.position;
        if (snapping && Math.abs(distance) < 0.005) {
          m.frame = 0;
          move(m.target);
          return;
        }
        move(m.position + distance * (1 - Math.exp(-dt / 88)));
        m.frame = requestAnimationFrame(animate);
      }
      m.frame = requestAnimationFrame(animate);
    },
    [move],
  );

  useEffect(() => {
    const node = track.current!;
    const m = motion.current;
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || drag.current) return;
      event.preventDefault();
      const { deltaMode, deltaX, deltaY } = event;
      const scale = deltaMode === 1 ? 16 : deltaMode === 2 ? 240 : 1;
      const delta = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX / STEP : deltaY / 64;
      // Accumulate fine trackpad deltas until the wheel has been idle for 90 ms.
      const target = (m.frame ? m.target : m.position) + delta * scale;
      glide(Math.max(m.position - 10, Math.min(m.position + 10, target)), 90);
    }
    node.addEventListener("wheel", wheel, { passive: false });
    return () => {
      node.removeEventListener("wheel", wheel);
      cancelAnimationFrame(m.frame);
      m.frame = 0;
    };
  }, [glide]);

  function beginDrag(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    stop();
    sound.unlock?.();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: e.pointerId,
      startX: e.clientX,
      lastX: e.clientX,
      time: e.timeStamp,
      velocity: 0,
      moved: false,
    };
  }

  function moveDrag(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved && Math.abs(e.clientX - d.startX) < 4) return;
    d.moved = true;
    const delta = (d.lastX - e.clientX) / STEP;
    const dt = Math.max(1, e.timeStamp - d.time);
    const weight = 1 - Math.exp(-dt / 40);
    d.velocity += (delta / dt - d.velocity) * weight;
    d.lastX = e.clientX;
    d.time = e.timeStamp;
    move(motion.current.position + delta);
  }

  function endDrag(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    const current = motion.current.position;
    if (e.type !== "pointerup") {
      glide(Math.round(current));
    } else if (!d.moved) {
      const { left, width } = e.currentTarget.getBoundingClientRect();
      glide(Math.round(current + (e.clientX - left - width / 2) / STEP));
    } else {
      const travel = d.velocity * 110 * Math.exp(-(e.timeStamp - d.time) / 50);
      glide(current + Math.max(-10, Math.min(10, travel)));
    }
  }

  return (
    <Popover.Content
      aria-label="选择发布日期"
      align="start"
      sideOffset={8}
      collisionPadding={12}
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        track.current?.focus({ preventScroll: true });
      }}
      className="z-50 max-h-[var(--radix-popover-content-available-height)] w-[382px] max-w-[calc(100vw-24px)] overflow-y-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--fg-heading)] shadow-[0_12px_36px_-8px_rgba(0,0,0,0.22)] outline-none"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5">
        <div>
          <div className="font-mono text-[17px] font-semibold tracking-tight tabular-nums">
            {value}
          </div>
          <div className="mt-0.5 text-xs text-[var(--fg-muted)]">{label}</div>
        </div>
        <div className="flex items-center gap-2 text-[var(--fg-muted)]">
          <div className="flex items-center rounded-md border border-[var(--border-hairline)]">
            <button
              type="button"
              aria-label="上个月"
              onClick={() => jumpTo(shiftMonth(day, -1))}
              className="grid size-8 place-items-center rounded-md hover:bg-[var(--bg-hover)] hover:text-[var(--fg-heading)]"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label="回到今天"
              onClick={() => jumpTo(today)}
              className="h-8 rounded px-2 text-xs hover:bg-[var(--bg-hover)] hover:text-[var(--fg-heading)]"
            >
              今天
            </button>
            <button
              type="button"
              aria-label="下个月"
              onClick={() => jumpTo(shiftMonth(day, 1))}
              className="grid size-8 place-items-center rounded-md hover:bg-[var(--bg-hover)] hover:text-[var(--fg-heading)]"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
          <button
            type="button"
            aria-pressed={sound.enabled}
            aria-label="刻度音效"
            title={sound.enabled ? "关闭音效" : "开启音效"}
            onClick={sound.toggle}
            className="grid size-8 place-items-center rounded-md hover:bg-[var(--bg-hover)] hover:text-[var(--fg-heading)]"
          >
            {sound.enabled ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
          </button>
        </div>
      </div>
      <div
        ref={track}
        role="slider"
        tabIndex={0}
        aria-label="发布日期刻度尺"
        aria-valuemin={MIN}
        aria-valuemax={MAX}
        aria-valuenow={day}
        aria-valuetext={`${value} ${label}`}
        onKeyDown={(event) => {
          const { key } = event;
          if (key === "ArrowRight" || key === "ArrowUp") jumpTo(day + 1);
          else if (key === "ArrowLeft" || key === "ArrowDown") jumpTo(day - 1);
          else if (key === "PageUp") jumpTo(shiftMonth(day, -1));
          else if (key === "PageDown") jumpTo(shiftMonth(day, 1));
          else if (key === "Home") jumpTo(today);
          else return;
          event.preventDefault();
        }}
        onPointerDown={beginDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        className="relative h-24 cursor-grab touch-pan-y overflow-hidden border-t border-[var(--border-hairline)] select-none focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-[var(--border-strong)] active:cursor-grabbing"
      >
        <div
          aria-hidden
          className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
        >
          <div
            className="absolute left-1/2 flex w-max -translate-x-1/2"
            style={{ transform: `translateX(${(day - position) * STEP}px)` }}
          >
            <RulerTicks day={day} />
          </div>
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 h-7 w-0.5 -translate-x-1/2 bg-[var(--fg-heading)]"
        >
          <div className="absolute left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[var(--fg-heading)]" />
        </div>
      </div>
    </Popover.Content>
  );
}

// Between day changes only the strip's transform needs to update.
const RulerTicks = memo(function RulerTicks({ day }: { day: number }) {
  return Array.from({ length: 2 * SIDE_TICKS + 1 }, (_, i) => {
    const index = day + i - SIDE_TICKS;
    const date = calendarDate(index);
    const major = date.getUTCDate() === 1;
    return (
      <div
        key={index}
        style={{ width: STEP }}
        className={cn(
          "relative flex flex-col items-center text-[var(--fg-muted)] after:absolute after:top-0 after:left-full after:h-2 after:w-px after:bg-[var(--border-strong)] hover:text-[var(--fg-heading)]",
          index === day && "font-semibold text-[var(--fg-heading)]",
          (index < MIN || index > MAX) && "invisible",
        )}
      >
        <div className="flex h-9 justify-center">
          <span className={major ? "h-7 w-0.5 bg-current" : "h-4 w-px bg-current"} />
        </div>
        <span className="font-mono text-sm tabular-nums">{date.getUTCDate()}</span>
        <span className="mt-1 text-[11px]">{WEEK[date.getUTCDay()]}</span>
      </div>
    );
  });
});
