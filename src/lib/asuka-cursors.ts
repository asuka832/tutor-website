export type AsukaCursorThemeId = "chibi" | "off";

export type AsukaCursorState =
  | "default"
  | "pointer"
  | "text"
  | "wait"
  | "not-allowed"
  | "click";

export const CURSOR_STORAGE_KEY = "major_asuka_cursor_theme";
export const DEFAULT_ASUKA_CURSOR_THEME: AsukaCursorThemeId = "chibi";

export const ASUKA_CHIBI_THEME = {
  id: "chibi" as const,
  name: "手绘 Q 版",
  description: "元气双马尾明日香",
  preview: "/cursors/chibi/default.png",
} as const;

export const ASUKA_CURSOR_STATES: readonly {
  state: AsukaCursorState;
  label: string;
  cssCursor: string;
}[] = [
  { state: "default", label: "默认", cssCursor: "default" },
  { state: "pointer", label: "悬停", cssCursor: "pointer" },
  { state: "text", label: "文本", cssCursor: "text" },
  { state: "wait", label: "加载", cssCursor: "wait" },
  { state: "not-allowed", label: "禁用", cssCursor: "not-allowed" },
  { state: "click", label: "按下", cssCursor: "click" },
] as const;
