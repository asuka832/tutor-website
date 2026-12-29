export type AsukaMood = "idle" | "loading" | "error" | "notFound" | "empty";

export type AsukaMoodMeta = {
  mood: AsukaMood;
  label: string;
  shortLabel: string;
  code: string;
  kaomoji: string;
  line: string;
};

export const ASUKA_MOODS: Record<AsukaMood, AsukaMoodMeta> = {
  idle: {
    mood: "idle",
    label: "日常",
    shortLabel: "平常",
    code: "UNIT-02",
    kaomoji: "(￣^￣)ゞ",
    line: "随便逛逛，讲义在家教页。",
  },
  loading: {
    mood: "loading",
    label: "加载中",
    shortLabel: "加载",
    code: "SYNCING",
    kaomoji: "( ˘•ω•˘ )",
    line: "在加载了，别催——",
  },
  error: {
    mood: "error",
    label: "加载失败",
    shortLabel: "报错",
    code: "SIGNAL LOST",
    kaomoji: "٩(๑`^´๑)۶",
    line: "图没拉出来，再试一次。",
  },
  notFound: {
    mood: "notFound",
    label: "404",
    shortLabel: "404",
    code: "404",
    kaomoji: "(・_・?)",
    line: "あんたバカぁ？这页不存在。",
  },
  empty: {
    mood: "empty",
    label: "无结果",
    shortLabel: "空",
    code: "0 MATCHES",
    kaomoji: "(；′⌒`)",
    line: "空的，换个词试试？",
  },
};
