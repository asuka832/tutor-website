export type NoteSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
};

export type NoteItem = {
  index: string;
  subject: "数学" | "物理" | "化学";
  title: string;
  kind: string;
  pages: string;
  updated: string;
  href: string;
  filename: string;
  summary: string;
  notice: string;
  sections: NoteSection[];
};

export const profile = {
  name: "Major",
  nameEn: "MAJOR",
  alias: "Major",
  role: "高中数学 · 物理 · 化学辅导",
  eyebrow: "WUHAN · FUQUAN · ONLINE",
  headlineTop: "Major",
  headlineBottom: "高中数学、物理与化学",
  lede: "华中科技大学（985 / 双一流）24 级生信基地班在读，带过十余名高中生，重概念与草图推导。",
  schoolShort: "华中科技大学",
  schoolTier: "985 · 双一流",
  schoolFull: "华中科技大学 24 级 · 生物信息学基地班",
  highSchool: "贵州省都匀一中 · 物化生特重班",
  location: "武汉 / 贵州福泉（及线上）",
  experienceShort: "带课两年多 · 十几个学生",
  wechat: "asuka_832",
  phone: "15329647698",
  phoneDisplay: "153 2964 7698",
  email: "3516878176mjmjmj@gmail.com",
  bioParagraphs: [
    "贵州都匀一中物化生特重班毕业，高考后持续辅导高中数理化两年多。授课注重先把概念边界与草图推导讲清楚，再结合错题针对性练习。",
  ],
} as const;

export const navItems = [
  { href: "#profile", label: "背景", en: "Profile" },
  { href: "#subjects", label: "学科", en: "Subjects" },
  { href: "#notes", label: "讲义", en: "Notes" },
  { href: "#contact", label: "联系", en: "Contact" },
] as const;

export const heroSpecs = [
  { label: "院校", value: "华中科技大学 · 985 / 双一流" },
  { label: "高考", value: "2024 贵州 650 分 · 省排 1328" },
  { label: "教龄", value: "两年多 · 带过十几个学生" },
  { label: "形式", value: "一对一 / 小班 · 线上 / 武汉·福泉" },
] as const;

export const gaokao = {
  year: "2024",
  province: "贵州",
  school: "都匀一中 · 物化生特重班",
  admission: "华中科技大学 · 生物信息学基地班",
  headlineStats: [
    { label: "高考总分", en: "TOTAL SCORE", value: "650", unit: "分" },
    { label: "全省位次", en: "PROVINCE RANK", value: "1328", unit: "名" },
  ],
  subjects: [
    { label: "化学", en: "CHEM", value: "96" },
    { label: "物理", en: "PHYS", value: "86" },
    { label: "数学", en: "MATH", value: "121" },
    { label: "英语", en: "ENG", value: "135" },
  ],
} as const;

export const lessonSpecs = [
  { label: "单节课时", value: "50 分钟" },
  { label: "试听规则", value: "不合适不收费，续课按半价计" },
  { label: "上课班型", value: "一对一 / 小班" },
  { label: "授课范围", value: "线上，或武汉、贵州福泉面授" },
] as const;

export const subjects = [
  {
    index: "01",
    id: "math" as const,
    en: "MATHEMATICS",
    title: "高中数学",
    grade: "高一 — 高三",
    summary: "函数、导数、解析几何与概率，先把条件和定义对上。",
    steps: [
      "理清定义域与符号含义",
      "用草图看变化趋势与几何关系",
      "顺着错题找卡点，不盲目刷卷",
    ],
  },
  {
    index: "02",
    id: "physics" as const,
    en: "PHYSICS",
    title: "高中物理",
    grade: "高一 — 高三",
    summary: "力学、天体、能量动量与电磁场，画清过程再列式。",
    steps: [
      "确定研究对象，画全受力图",
      "拆段运动过程，标清正方向",
      "公式从图里推，少背二级结论",
    ],
  },
  {
    index: "03",
    id: "chemistry" as const,
    en: "CHEMISTRY",
    title: "高中化学",
    grade: "高一 — 高三",
    summary: "氧化还原、平衡、有机与实验，背后都绕不开守恒。",
    steps: [
      "先标化合价，看清电子得失",
      "按守恒配平，不硬背零散口诀",
      "平衡移动与实验现象对照着记",
    ],
  },
] as const;

export const notes: readonly NoteItem[] = [
  {
    index: "01",
    subject: "数学",
    title: "函数思想讲义",
    kind: "课堂导引",
    pages: "12 页",
    updated: "2026.08",
    href: "/resources/hanshu-sixiang.md",
    filename: "Major-函数思想讲义.md",
    summary: "从定义域、对应规则与值域三问切入，辨析解析式、图像与复合反函数。",
    notice: "本页为课堂核心框架公开版，正式授课配套完整板书推导与分层例题。",
    sections: [
      {
        heading: "1. 函数是什么",
        paragraphs: [
          "函数不是「带 f 的式子」。它是一套对应规则：每一个允许的输入，恰好对应一个输出。画图之前，先能用一句话说清三件事：",
        ],
        bullets: [
          "定义域：哪些东西可以进去？",
          "对应规则：进去之后怎么变？",
          "值域：出来的是哪些东西？",
        ],
      },
      {
        heading: "2. 常见的四种表达",
        bullets: [
          "解析式：f(x) = 2x + 1",
          "图像：坐标平面上的一条曲线",
          "表格：离散的几对输入输出",
          "描述：温度随时间升高",
        ],
        paragraphs: ["同一套对应，可以换四种衣服。考试常把衣服换掉，让你认不出。"],
      },
      {
        heading: "3. 复合与反函数",
        paragraphs: [
          "复合：先走一条路，再走另一条，注意先后顺序。",
          "反函数：把对应倒过来。只有一一对应才能倒——先检查是不是一对一，再去求解析式。",
        ],
      },
      {
        heading: "4. 课堂常问",
        bullets: [
          "这个 x 可以取哪些值？",
          "图像过不过原点，和解析式哪一项有关？",
          "若把定义域截短，单调性会不会变？",
        ],
      },
    ],
  },
  {
    index: "02",
    subject: "物理",
    title: "牛顿定律图示笔记",
    kind: "图示笔记",
    pages: "8 页",
    updated: "2026.07",
    href: "/resources/niudun-tushi.md",
    filename: "Major-牛顿定律图示笔记.md",
    summary: "规范受力图绘制顺序，厘清矢量投影、连接体隔离以及作用力与平衡力区别。",
    notice: "本页为课堂受力分析公开框架，正式授课结合多体动力学分层训练展开。",
    sections: [
      {
        heading: "1. 画受力图的顺序",
        bullets: [
          "认清研究对象（只画它）",
          "先画重力",
          "再画接触力：支持、摩擦、绳、杆",
          "最后画场力或已知的外力",
          "检查：有没有「凭空出现」的力",
        ],
      },
      {
        heading: "2. 牛顿第二定律",
        paragraphs: ["ΣF = ma 是矢量式，必须先规定正方向，再投影。常见失误："],
        bullets: [
          "把向心加速度当成一种力",
          "摩擦方向凭感觉，不凭相对运动趋势",
          "连接体不先隔离",
        ],
      },
      {
        heading: "3. 第三定律与平衡力",
        paragraphs: [
          "作用力与反作用力同时出现、大小相等、方向相反、性质相同，且作用在不同物体上；平衡力作用在同一物体上，切勿混淆。",
        ],
      },
      {
        heading: "4. 课堂练习建议",
        paragraphs: ["选三道题，只画图、不计算。图对了，计算往往只剩下代数。"],
      },
    ],
  },
  {
    index: "03",
    subject: "化学",
    title: "氧化还原入门卡",
    kind: "速查卡片",
    pages: "6 页",
    updated: "2026.09",
    href: "/resources/yanghua-hanyuan.md",
    filename: "Major-氧化还原入门卡.md",
    summary: "抛开死背口诀，以电子得失和化合价升降守恒为核心理顺配平步骤。",
    notice: "本页为课堂配平核心思路公开版，正式授课配板书方程式与高考真题精练。",
    sections: [
      {
        heading: "1. 先分清两件事",
        paragraphs: ["氧化还原不是「看到氧就氧化」，它说的是电子的得失："],
        bullets: [
          "氧化：失电子，化合价升高",
          "还原：得电子，化合价降低",
        ],
      },
      {
        heading: "2. 看化合价，不要先背口诀",
        bullets: [
          "谁升高了？那是还原剂，被氧化。",
          "谁降低了？那是氧化剂，被还原。",
          "升高的总数，是否等于降低的总数？守恒对不上，方程式就还没配平。",
        ],
      },
      {
        heading: "3. 常见氧化剂 / 还原剂",
        table: {
          headers: ["角色", "常见物质", "通常变化"],
          rows: [
            ["氧化剂", "O₂、Cl₂、酸性 KMnO₄、浓 H₂SO₄", "得电子，价态降低"],
            ["还原剂", "C、H₂、CO、活泼金属", "失电子，价态升高"],
          ],
        },
        paragraphs: ["同一物质在不同反应里角色可以互换，不要把标签焊死。"],
      },
      {
        heading: "4. 配平顺序",
        bullets: [
          "拆出变价元素",
          "用最小公倍数对齐电子得失",
          "再配氢、氧与电荷",
          "最后检查原子个数与电荷是否都守恒",
        ],
      },
    ],
  },
  {
    index: "04",
    subject: "数学",
    title: "导数入门课提纲",
    kind: "专题提纲",
    pages: "10 页",
    updated: "2026.09",
    href: "/resources/daoshu-tigang.md",
    filename: "Major-导数入门课提纲.md",
    summary: "从割线到切线理解导数定义，厘清几何与物理意义、不可导点及驻点与极值区别。",
    notice: "本页为课堂导数入门核心提纲，正式授课含参数图像讨论与压轴题拆解。",
    sections: [
      {
        heading: "1. 课前直觉",
        paragraphs: [
          "切线、平均变化率、瞬时速度——三者其实在说同一件事：局部有多陡。",
        ],
      },
      {
        heading: "2. 本课目标",
        bullets: [
          "用极限语言说出导数的定义",
          "能从图像判断导函数的符号",
          "会算幂函数、多项式的导数",
          "分清「导数为 0」和「极值」不是一回事",
        ],
      },
      {
        heading: "3. 板书结构",
        bullets: [
          "割线 → 切线（几何演化）",
          "定义：f'(x₀) = lim (h→0) [f(x₀ + h) - f(x₀)] / h",
          "几何意义与物理意义对照",
          "两道易错点：不可导点、驻点非极值",
        ],
      },
      {
        heading: "4. 课后小练",
        paragraphs: [
          "画出抛物线、绝对值、立方三个函数，标出不可导或导数为零的点，并用一句话解释原因。",
        ],
      },
    ],
  },
];
