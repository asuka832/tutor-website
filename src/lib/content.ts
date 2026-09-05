export const site = {
  name: "澄堂",
  nameEn: "Cheng Tang",
  tutor: "梅杰",
  tutorEn: "Major",
  tagline: "高中数理化家教",
  eyebrow: "高中数理化 · 一对一与小班",
  portrait: "梅",
  caption: "梅杰 · 华中科技大学 · 澄堂",
  wechat: "asuka_832",
  phone: "15329647698",
  phoneDisplay: "153 2964 7698",
  email: "3516878176mjmjmj@gmail.com",
  location: "武汉 / 贵州福泉",
  seats: "目前仍有名额",
  school: "华中科技大学 24 级 · 生物信息学基地班 · 985、双一流",
  lede: "华中科技大学（985、双一流）。教高中数学、物理、化学。一对一或小班，线上或武汉、福泉面授。",
  bio: "高考后开始上课，两年多，带过十几个学生。一对一或小班。武汉、贵州福泉可以面授，也可以线上。一节 50 分钟。试听不合适不收费，继续则半价。",
};

export const gaokao = {
  year: "2024",
  province: "贵州",
  school: "都匀一中物化生特重班",
  result: "考入华中科技大学生物信息学基地班",
  scores: [
    { label: "总分", value: "650" },
    { label: "位次", value: "1328" },
    { label: "数学", value: "121" },
    { label: "英语", value: "135" },
    { label: "物理", value: "86" },
    { label: "化学", value: "96" },
  ],
};

export const contacts = [
  { label: "微信", value: site.wechat },
  {
    label: "电话",
    value: site.phoneDisplay,
    href: `tel:${site.phone}`,
  },
  {
    label: "邮箱",
    value: site.email,
    href: `mailto:${site.email}`,
  },
] as const;

export const nav = [
  { href: "#about", label: "关于" },
  { href: "#practice", label: "授课" },
  { href: "#notes", label: "资料" },
  { href: "#voices", label: "评价" },
  { href: "#ask", label: "提问" },
] as const;

export const subjects = [
  {
    index: "01",
    title: "高中数学",
    body: "函数、几何、概率。先把定义讲清，再练题。",
    meta: "高一 — 高三",
  },
  {
    index: "02",
    title: "高中物理",
    body: "力学和电磁。先画受力图，再写公式。",
    meta: "高一 — 高三",
  },
  {
    index: "03",
    title: "高中化学",
    body: "方程式、平衡、实验。同一套逻辑，分开记会乱。",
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
    q: "怎么预约试听？",
    a: "点「预约试听」，留姓名、联系方式和科目。试听 50 分钟。不合适不收费；继续上课，试听按半价。",
  },
  {
    q: "线上还是面授？",
    a: "都可以。也有一对一和小班。面授在武汉或贵州福泉。课后资料会放到资料区。",
  },
  {
    q: "还有名额吗？",
    a: "有。具体时间以回复为准。",
  },
  {
    q: "课件能直接下载吗？",
    a: "可以。公开讲义和笔记在「资料」一栏。完整课后讲义发给在读学生。",
  },
] as const;

export const subjectOptions = [
  "高中数学",
  "高中物理",
  "高中化学",
  "还没定",
] as const;
export const slotOptions = [
  "工作日傍晚",
  "周六上午",
  "周六下午",
  "周日",
  "再商量",
] as const;
