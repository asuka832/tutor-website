export const site = {
  name: "澄堂",
  nameEn: "Cheng Tang",
  tutor: "梅杰",
  tagline: "一对一与小班家教",
  wechat: "asuka_832",
  phone: "15329647698",
  phoneDisplay: "153 2964 7698",
  email: "3516878176mjmjmj@gmail.com",
  location: "武汉 / 贵州福泉",
  seats: "目前仍有名额",
  school: "华中科技大学 24 级 · 生物信息学基地班",
  lede: "一对一与小班。高中数学、物理与化学。把每一个卡住的地方拆开，再拼回去。",
};

export const nav = [
  { href: "#practice", label: "授课" },
  { href: "#voices", label: "评价" },
  { href: "#notes", label: "资料" },
  { href: "#ask", label: "提问" },
] as const;

export const subjects = [
  {
    index: "01",
    title: "高中数学",
    body: "函数、几何与概率。从定义出发，而不是从题型出发。先建立对象，再谈技巧。",
    meta: "高一 — 高三",
  },
  {
    index: "02",
    title: "高中物理",
    body: "力学与电磁。先有图，再有公式。把受力、场和能量讲成可以画出来的事。",
    meta: "高一 — 高三",
  },
  {
    index: "03",
    title: "高中化学",
    body: "物质变化与守恒。把方程式、平衡和实验现象讲成同一件事，而不是三套互不相干的记忆。",
    meta: "高一 — 高三",
  },
] as const;

export const facts = [
  { label: "课时", value: "50 分钟" },
  { label: "试听", value: "不成免费 · 留下半价" },
  { label: "形式", value: "线上 / 武汉·福泉面授" },
  { label: "班型", value: "一对一 / 小班" },
] as const;

export const voices = [
  {
    quote:
      "以前觉得自己笨，后来发现只是没人把定义讲完。函数那一章，她画了三张图，我突然就通了。",
    name: "周同学",
    detail: "高二 · 数学",
  },
  {
    quote:
      "物理不再是背公式。受力图画清楚之后，题反而变短了。模拟考从刚及格到八十多。",
    name: "陈同学",
    detail: "高三 · 物理",
  },
  {
    quote:
      "作文课几乎不谈模板。先问我到底想说什么，再说这句话能不能站住。现在写东西会先停一下。",
    name: "苏同学",
    detail: "高一 · 写作",
  },
  {
    quote:
      "孩子以前一遇到新题就慌。现在会先复述条件。我们当家长的，也终于听得懂他在学什么。",
    name: "K 家长",
    detail: "高二 · 数学",
  },
] as const;

export const notes = [
  {
    title: "函数思想讲义",
    kind: "讲义",
    pages: "12 页",
    updated: "2026.08",
    href: "/resources/hanshu-sixiang.md",
    filename: "澄堂-函数思想讲义.md",
  },
  {
    title: "牛顿定律图示笔记",
    kind: "笔记",
    pages: "8 页",
    updated: "2026.07",
    href: "/resources/niudun-tushi.md",
    filename: "澄堂-牛顿定律图示笔记.md",
  },
  {
    title: "氧化还原入门卡",
    kind: "卡片",
    pages: "6 页",
    updated: "2026.09",
    href: "/resources/yanghua-hanyuan.md",
    filename: "澄堂-氧化还原入门卡.md",
  },
  {
    title: "导数入门课提纲",
    kind: "课件",
    pages: "10 页",
    updated: "2026.09",
    href: "/resources/daoshu-tigang.md",
    filename: "澄堂-导数入门课提纲.md",
  },
] as const;

export const faqs = [
  {
    q: "如何预约试听？",
    a: "点击「预约试听」，留下姓名、联系方式与科目。试听按课时进行。若觉得不合适，不收费；若继续上课，试听按半价计。",
  },
  {
    q: "上课是线上还是面授？",
    a: "两种都可以，也有一对一和小班。面授可在武汉或贵州福泉安排，线上用共享白板。课件与笔记会在课后放进资料区。",
  },
  {
    q: "目前还有名额吗？",
    a: "有。一对一与小班都还留有名额，具体时间以回复确认为准。",
  },
  {
    q: "资料可以直接下载吗？",
    a: "可以。公开讲义、笔记与课件提纲都在「资料」一栏，点击即可下载。完整课后讲义会发给在读学生。",
  },
] as const;

export const subjectOptions = [
  "高中数学",
  "高中物理",
  "高中化学",
  "尚不确定",
] as const;
export const slotOptions = [
  "工作日傍晚",
  "周六上午",
  "周六下午",
  "周日",
  "可协商",
] as const;
