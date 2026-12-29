export type BlogCategory = "讲题笔记" | "生信与代码" | "生活随笔" | "ACG / 明日香";

export type BlogPostBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "quote"; text: string; cite?: string }
  | { type: "list"; items: string[] }
  | { type: "callout"; tone?: "clay" | "asuka"; title?: string; body: string }
  | { type: "code"; language?: string; content: string };

export type BlogPost = {
  slug: string;
  title: string;
  date: string;
  year: string;
  monthDay: string;
  category: BlogCategory;
  tags: string[];
  readingTime: string;
  summary: string;
  featured?: boolean;
  relatedTutoring?: {
    label: string;
    description: string;
    hash?: string;
  };
  blocks: BlogPostBlock[];
};

export const BLOG_CATEGORIES: readonly ("全部" | BlogCategory)[] = [
  "全部",
  "讲题笔记",
  "生信与代码",
  "生活随笔",
  "ACG / 明日香",
] as const;

export const blogIdentity = {
  handle: "Major",
  name: "Major",
  nameEn: "MAJOR",
  tagline: "写代码、讲题目、记日常。",
  eyebrow: "WUHAN · FUQUAN",
  heroTitle: "你好，我是 Major",
  heroSubtitle: "华科生信在读，课余带高中数理化，重度明日香党。",
} as const;

export type FeaturedEntry = {
  index: string;
  badge: string;
  title: string;
  summary: string;
  to: "/tutoring" | "/posts";
  hash?: string;
  featured?: boolean;
};

export const featuredEntries: readonly FeaturedEntry[] = [
  {
    index: "01",
    badge: "/tutoring",
    title: "高中数理化家教",
    summary: "一对一 / 小班 · 武汉·福泉·线上",
    to: "/tutoring",
    featured: true,
  },
  {
    index: "02",
    badge: "4 份试读",
    title: "公开讲义",
    summary: "函数、牛顿定律、氧化还原与导数提纲",
    to: "/tutoring",
    hash: "notes",
  },
  {
    index: "03",
    badge: "6 篇文章",
    title: "讲题与生信笔记",
    summary: "物理模型、有机搭积木与日常随笔",
    to: "/posts",
  },
] as const;

/**
 * Asuka sticker paths under `public/images/asuka/`.
 */
export const ASUKA_STICKER_SLOTS: Record<
  "idle" | "loading" | "error" | "notFound" | "empty",
  string | undefined
> = {
  idle: "/images/asuka/idle.webp",
  loading: "/images/asuka/loading.webp",
  error: "/images/asuka/error.webp",
  notFound: "/images/asuka/not-found.webp",
  empty: "/images/asuka/not-found.webp",
};

export const blogPosts: readonly BlogPost[] = [
  {
    slug: "building-my-personal-blog",
    title: "把家教主页搬进个人博客：一个人的小站应该长什么样",
    date: "2026-11-24",
    year: "2026",
    monthDay: "11.24",
    category: "生活随笔",
    tags: ["建站记录", "明日香", "家教入口"],
    readingTime: "4 分钟",
    summary: "把家教单页收进 /tutoring，首页留给自己想写的东西和明日香。",
    featured: true,
    relatedTutoring: {
      label: "前往高中数理化家教页",
      description: "包含背景成绩、三科思路、4 份公开讲义与试听联系。",
    },
    blocks: [
      {
        type: "paragraph",
        text: "最开始做这个站，只是想给家长和同学发一个比 PDF 更好点开的链接：上面有高考成绩、带课方式、几份讲义和微信电话。写着写着突然发现，一个站只用来放名片有点可惜。",
      },
      {
        type: "paragraph",
        text: "平时我也会写生信脚本、记下讲题时突然想通的小模型，还会重温 EVA。干脆把首页留给自己的「小客厅」，把家教完整安放在 /tutoring/ 作为独立入口。",
      },
      {
        type: "heading",
        text: "喜欢的小站元素",
      },
      {
        type: "list",
        items: [
          "首页有人味：不只是履历，也有自己真正喜欢和折腾的东西。",
          "文章索引克制：按年份收起，日期加标题一行扫完，顶栏保留清晰入口。",
          "角色状态表情：平常、加载、裂图和 404 都让明日香接住，再配上同情绪的颜文字。",
        ],
      },
      {
        type: "callout",
        tone: "asuka",
        title: "明日香贴纸预留位",
        body: "后面用 AI 生图画好同画风的 Q 版明日香之后，可以直接把 PNG 接进来；就算某张图偶然没拉出来，颜文字 ٩(๑`^´๑)۶ 也会稳稳留在一旁。",
      },
      {
        type: "paragraph",
        text: "家长或同学如果是来看辅导安排的，点右上角的「家教」就行；路过逛逛的朋友，欢迎往下翻文章。",
      },
    ],
  },
  {
    slug: "conveyor-belt-friction-perspective",
    title: "滑块与传送带：为什么我总让学生把自己当成那块木头",
    date: "2026-11-12",
    year: "2026",
    monthDay: "11.12",
    category: "讲题笔记",
    tags: ["高中物理", "受力分析", "教学方法"],
    readingTime: "5 分钟",
    summary: "把参考系切到物体自身，摩擦力方向、共速临界点和能量去向立刻清楚。",
    relatedTutoring: {
      label: "试读《牛顿定律图示笔记》",
      description: "查看受力图绘制顺序与矢量投影梳理。",
      hash: "notes",
    },
    blocks: [
      {
        type: "paragraph",
        text: "带高一高二物理时，最常卡壳的题型之一就是「滑块与倾斜传送带」。很多同学拿到题就开始背口诀：上滑怎么写、下滑怎么写、μ 和 tanθ 比大小……一旦题目改个初速度或传送带突然反转，公式全乱。",
      },
      {
        type: "heading",
        text: "第一步：别看公式，先想象你踩在传送带上",
      },
      {
        type: "paragraph",
        text: "我上课时通常会在 Pad 白板上把滑块画大，然后问学生一个问题：「如果脚下这双滑板鞋突然往右踩空，你为了不被甩出去，鞋底抓地是往哪边用力的？传送带对你又是往哪边搓？」",
      },
      {
        type: "quote",
        text: "滑动摩擦力的方向，永远不是「和运动方向相反」，而是和「你相对于接触面正在往哪滑」相反。",
      },
      {
        type: "heading",
        text: "第二步：用速度-时间图像盯住「共速」那一刻",
      },
      {
        type: "list",
        items: [
          "共速之前：两者有相对滑动，滑动摩擦力大小恒定，方向只由相对速度决定。",
          "共速瞬间：相对速度清零——立刻停下来判断：假设接下来一起走，需要的静摩擦力够不够？",
          "若 mg sinθ ≤ μ mg cosθ，木块就被带住一起匀速；否则摩擦力反向继续下滑。",
        ],
      },
      {
        type: "callout",
        tone: "clay",
        title: "实际带课的体会",
        body: "去年带福泉中学的一位同学时，他最初物理十几分，看见板块模型就发怵。我们前后花了好几节课只画图、标相对运动方向，不急着算总位移。等到他自己能说出「这里共速之后谁拖着谁走」，联考成绩直接跨进全班前 15。",
      },
    ],
  },
  {
    slug: "organic-chemistry-building-blocks",
    title: "有机化学其实是搭积木：从官能团拼出整条合成路线",
    date: "2026-10-28",
    year: "2026",
    monthDay: "10.28",
    category: "讲题笔记",
    tags: ["高中化学", "有机合成", "复习策略"],
    readingTime: "4 分钟",
    summary: "把碳骨架、官能团接口和断键成键画成积木凸起，合成推断题就是拼图。",
    relatedTutoring: {
      label: "查看高中化学辅导板块",
      description: "涵盖氧化还原、工艺流程与有机合成专题。",
      hash: "subjects",
    },
    blocks: [
      {
        type: "paragraph",
        text: "高二下和高三一轮复习时，很多学生怕有机推断大题，觉得条件像密码：浓硫酸加热、Cu/O2 加热、NaOH 水溶液还是醇溶液，背混一个就整条路线写歪。",
      },
      {
        type: "heading",
        text: "把反应条件看成「工具」，而不是黑盒",
      },
      {
        type: "paragraph",
        text: "我在 Pad 上带有机时，会把每个官能团画成一个带不同插槽的乐高积木块：卤代烃是一个「可替换插头」，醇羟基能往外接成醛、往回拔成烯，酯基则是把两块积木用氧桥卡扣锁在一起。",
      },
      {
        type: "list",
        items: [
          "先数碳链骨架变没变：没变多半是在原地换官能团，变长通常是醛酮加成、酯化或成环。",
          "看氧原子个数与不饱和度 Ω：每多一个双键或环，Ω 加 1，一眼就能锁定题目隐含的环或碳氧双键。",
          "逆合成分析从目标产物往回拆：看到酯就切开看醇和酸，看到 α-氨基或二元醇就倒推卤代与水解。",
        ],
      },
      {
        type: "paragraph",
        text: "除了有机，工艺流程和 NA 选择题我也习惯拆成「每日一练」小卡片——每天花十分钟拆两步守恒，比周末一次刷三张卷子更容易记住细节。",
      },
    ],
  },
  {
    slug: "hust-bioinformatics-notes",
    title: "在华科生信基地班的日常：当生物学遇上代码与统计",
    date: "2026-10-09",
    year: "2026",
    monthDay: "10.09",
    category: "生信与代码",
    tags: ["华中科技大学", "生物信息学", "Python"],
    readingTime: "4 分钟",
    summary: "用算法与统计语言，去读懂生命系统里极其庞杂的数据。",
    blocks: [
      {
        type: "paragraph",
        text: "刚进华中科技大学生物信息学基地班时，我也被课表的新鲜感震撼过：上午还在记中心法则、基因调控网络和分子实验，下午就切换成线代、概率论、Linux 命令行和序列比对算法。",
      },
      {
        type: "heading",
        text: "理科思维的底层其实是相通的",
      },
      {
        type: "paragraph",
        text: "有意思的是，大学读生信这件事反过来也在帮我教高中数理化。比如讲高中概率和统计分布时，我能顺手举测序覆盖度或检验阈值的例子；讲化学热力学与动力学控制时，也会聊到酶促反应里的能量势垒。",
      },
      {
        type: "code",
        language: "python",
        content: `def gc_content(seq: str) -> float:
    clean = seq.strip().upper()
    if not clean:
        return 0.0
    gc = sum(1 for base in clean if base in ("G", "C"))
    return gc / len(clean)`,
      },
      {
        type: "paragraph",
        text: "写给正在读高中的同学：不用纠结现在学导数、受力或化学守恒以后用不用的上——真正有用的往往不是某道题的答案，而是遇到一团乱麻的问题时，能自己拆成变量、约束和验证步骤的习惯。",
      },
    ],
  },
  {
    slug: "why-i-love-asuka",
    title: "为什么二十多年过去，我还是最喜欢明日香",
    date: "2026-09-18",
    year: "2026",
    monthDay: "09.18",
    category: "ACG / 明日香",
    tags: ["EVA", "明日香", "随笔"],
    readingTime: "3 分钟",
    summary: "喜欢明日香，大概是因为她从来不肯体面地躺平。",
    blocks: [
      {
        type: "paragraph",
        text: "认识我的人大概早就注意到了：我的微信号开头就是 asuka，之前做网站或者起网名也总想留个「UNIT-02」的小记号。如果要在这么多作品里挑一个永远不会换掉的本命角色，答案一直都是惣流·明日香·兰格雷。",
      },
      {
        type: "paragraph",
        text: "很多人第一眼只记住她的强势、嘴硬和那句标志性的「あんたバカぁ？」，但我更喜欢她身上那种几乎有些笨拙的骄傲——明明害怕自己不再被需要，偏要把所有委屈咽回去，再咬着牙把二号机开到极限。",
      },
      {
        type: "quote",
        text: "她的锋芒不是天生毫无破绽，而是明知道自己会受伤、会害怕，依然拼尽全力站在光亮前面。",
      },
      {
        type: "paragraph",
        text: "所以这次搭个人博客，我才特别想把角色状态和颜文字也放进网页里：页面正常打开时她在，加载卡住时她在，连迷路撞上 404 时也有她替我说一句——别发呆了，回首页继续吧。",
      },
    ],
  },
  {
    slug: "geogebra-function-intuition",
    title: "用 GeoGebra 讲函数：动一下参数，比背十条性质管用",
    date: "2025-12-20",
    year: "2025",
    monthDay: "12.20",
    category: "讲题笔记",
    tags: ["高中数学", "GeoGebra", "函数与导数"],
    readingTime: "4 分钟",
    summary: "课上把参数滑块拉起来，看着图像怎么长出两个交点，印象深得多。",
    relatedTutoring: {
      label: "试读《函数思想讲义》与《导数入门提纲》",
      description: "查看数学两份公开讲义的三问法与图像变化梳理。",
      hash: "notes",
    },
    blocks: [
      {
        type: "paragraph",
        text: "很多同学做导数压轴或者含参函数题，一上来就硬背「大于等于零恒成立」「端点效应」。纸上写了一整版分类讨论，可一旦问「参数 a 变大时这条线到底往哪拐」，脑子里却是一片空白。",
      },
      {
        type: "heading",
        text: "图像动起来之后，讨论边界自己会浮现",
      },
      {
        type: "paragraph",
        text: "我线上或线下带数学时，常在 Pad 上同时开 GeoGebra 和白板：左边写 f'(x) 的符号表，右边拖着参数 a 的滑块慢慢移动。曲线什么时候刚好贴到 x 轴、切线从哪一点开始穿过曲线，眼睛看过一次，就不用靠死记硬背。",
      },
      {
        type: "list",
        items: [
          "先看定义域与渐近线：把图像可能跑飞的两头锁住，心里就有底了。",
          "再看极值点随着参数怎么挪动：分类讨论的分界点，就是极值点刚好跨过区间端点的瞬间。",
          "最后再落回规范步骤：用图形直觉指路，用代数求导收尾。",
        ],
      },
      {
        type: "paragraph",
        text: "立体几何我也爱用类似的笨办法——直接拿手边的书和笔当成平面与棱，转两圈看二面角和线面垂直。先摸清楚空间关系，建系和算向量自然稳很多。",
      },
    ],
  },
] as const;

export function getPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug);
}

export function getAdjacentPosts(slug: string): {
  prev: BlogPost | null;
  next: BlogPost | null;
} {
  const idx = blogPosts.findIndex((post) => post.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? blogPosts[idx - 1] : null,
    next: idx < blogPosts.length - 1 ? blogPosts[idx + 1] : null,
  };
}
