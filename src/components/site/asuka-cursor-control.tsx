import { useEffect, useState } from "react";
import { ChevronUp, MousePointer, X } from "lucide-react";
import {
  ASUKA_CHIBI_THEME,
  ASUKA_CURSOR_STATES,
  CURSOR_STORAGE_KEY,
  DEFAULT_ASUKA_CURSOR_THEME,
  type AsukaCursorThemeId,
} from "@/lib/asuka-cursors";
import { cn } from "@/lib/utils";

function isThemeId(value: string | null): value is AsukaCursorThemeId {
  return value === "chibi" || value === "off";
}

export function AsukaCursorControl() {
  const [theme, setTheme] = useState<AsukaCursorThemeId>(DEFAULT_ASUKA_CURSOR_THEME);
  const [open, setOpen] = useState(false);

  // Sync persisted choice after mount so SSR and initial hydration always match
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CURSOR_STORAGE_KEY);
      if (isThemeId(saved)) {
        setTheme(saved);
      }
    } catch {
      /* ignore restricted storage */
    }
  }, []);

  // Apply active cursor theme + active pointer-press state on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "off") {
      delete root.dataset.asukaCursor;
      delete root.dataset.asukaClicking;
      return;
    }

    root.dataset.asukaCursor = theme;

    const handleDown = (event: PointerEvent) => {
      if (event.pointerType !== "touch") {
        root.dataset.asukaClicking = "true";
      }
    };
    const clearClick = () => {
      delete root.dataset.asukaClicking;
    };

    window.addEventListener("pointerdown", handleDown, { passive: true });
    window.addEventListener("pointerup", clearClick, { passive: true });
    window.addEventListener("pointercancel", clearClick, { passive: true });
    window.addEventListener("blur", clearClick);

    return () => {
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", clearClick);
      window.removeEventListener("pointercancel", clearClick);
      window.removeEventListener("blur", clearClick);
      delete root.dataset.asukaClicking;
    };
  }, [theme]);

  function selectTheme(next: AsukaCursorThemeId) {
    setTheme(next);
    try {
      window.localStorage.setItem(CURSOR_STORAGE_KEY, next);
    } catch {
      /* ignore restricted storage */
    }
  }

  const enabled = theme === "chibi";

  return (
    <div className="fixed right-5 bottom-5 z-50 hidden md:block">
      {open ? (
        <div
          role="dialog"
          aria-label="明日香鼠标"
          className="mood-pop w-[20.5rem] border border-line-strong bg-card p-4 shadow-lg"
        >
          <div className="flex items-center justify-between border-b border-line pb-2.5">
            <div className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-asuka" aria-hidden />
              <span className="font-serif text-sm font-medium text-ink">
                明日香鼠标
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="收起鼠标控件"
              className="inline-flex size-7 items-center justify-center border border-transparent text-stone transition-colors hover:border-line hover:text-ink"
            >
              <X className="size-3.5" />
            </button>
          </div>

          {/* 2-option switch: Asuka Chibi vs System Default */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => selectTheme("chibi")}
              className={cn(
                "flex items-center gap-2.5 border p-2 text-left transition-colors",
                enabled
                  ? "border-ink bg-paper"
                  : "border-line bg-paper/55 hover:border-ink/60 hover:bg-paper",
              )}
            >
              <img
                src={ASUKA_CHIBI_THEME.preview}
                alt={ASUKA_CHIBI_THEME.name}
                width={32}
                height={32}
                className="size-8 shrink-0 object-contain"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium text-ink">明日香指针</span>
                <span className="mt-0.5 block truncate text-[10px] text-dusk">
                  {ASUKA_CHIBI_THEME.name}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => selectTheme("off")}
              className={cn(
                "flex items-center gap-2.5 border p-2 text-left transition-colors",
                !enabled
                  ? "border-ink bg-paper"
                  : "border-line bg-paper/55 hover:border-ink/60 hover:bg-paper",
              )}
            >
              <span className="flex size-8 shrink-0 items-center justify-center border border-line bg-kraft/60 text-stone">
                <MousePointer className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium text-ink">系统默认</span>
                <span className="mt-0.5 block truncate text-[10px] text-dusk">
                  关闭自定义指针
                </span>
              </span>
            </button>
          </div>

          {/* Live 6-state preview & hover test strip */}
          {enabled ? (
            <div className="mt-3.5 border-t border-line pt-3">
              <div className="flex items-center justify-between text-[11px] text-dusk">
                <span>悬停试看 6 种状态</span>
                <span className="font-display tracking-wider text-clay">
                  {ASUKA_CHIBI_THEME.name}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-6 gap-1.5">
                {ASUKA_CURSOR_STATES.map((item) => (
                  <div
                    key={item.state}
                    data-cursor={item.cssCursor}
                    aria-label={`测试${item.label}指针`}
                    className="flex flex-col items-center gap-1 border border-line bg-paper py-1.5 transition-colors hover:border-asuka/60"
                  >
                    <img
                      src={`/cursors/chibi/${item.state}.png`}
                      alt={item.label}
                      width={24}
                      height={24}
                      className="size-6 object-contain"
                    />
                    <span className="text-[10px] text-stone">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="mt-2 ml-auto flex h-10 items-center gap-2 border border-line-strong bg-card/95 px-3 text-xs text-ink shadow-sm backdrop-blur-md transition-colors hover:border-ink"
      >
        <img
          src={ASUKA_CHIBI_THEME.preview}
          alt=""
          width={20}
          height={20}
          className={cn("size-5 object-contain", !enabled && "opacity-45 grayscale")}
        />
        <span className="font-medium">明日香鼠标</span>
        <span className="border border-line bg-paper px-1.5 py-0.5 text-[10px] text-stone">
          {enabled ? "开" : "关"}
        </span>
        <ChevronUp
          className={cn(
            "size-3.5 text-dusk transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>
    </div>
  );
}
