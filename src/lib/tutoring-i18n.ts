import type { NoteItem } from "@/lib/content";
import { notes as zhNotes } from "@/lib/content";
import type {
  BookingRole,
  BookingStatus,
  GradeOption,
  LabCardId,
  LessonModeOption,
  SlotOption,
  SubjectOption,
} from "@/lib/tutoring-schema";

export type TutoringLang = "zh" | "en";

export const LANG_STORAGE_KEY = "tutoring_lang";

export const EN_NOTES: readonly NoteItem[] = [
  {
    index: "01",
    subject: "数学",
    title: "Thinking in Functions",
    kind: "Study Guide",
    pages: "12 pp",
    updated: "2026.08",
    href: "/resources/hanshu-sixiang.md",
    filename: "Major-Thinking-in-Functions.md",
    summary:
      "Start with domain, mapping rule, and range to connect formulas, graphs, compositions, and inverses.",
    notice:
      "Public classroom framework. Live 1-on-1 and small-group sessions include full board derivations and graded drills.",
    sections: [
      {
        heading: "1. What a Function Really Is",
        paragraphs: [
          "A function is not just an expression with f(x). It is a rule assigning each valid input to exactly one output. Before sketching a graph, answer three questions:",
        ],
        bullets: [
          "Domain: Which inputs are allowed?",
          "Rule: How does each input transform?",
          "Range: Which outputs can actually appear?",
        ],
      },
      {
        heading: "2. Four Representations",
        bullets: [
          "Formula: f(x) = 2x + 1",
          "Graph: A curve in the coordinate plane",
          "Table: Discrete input–output pairs",
          "Description: Temperature rising over time",
        ],
        paragraphs: [
          "Exams routinely swap representations to test whether you recognize the same underlying mapping.",
        ],
      },
      {
        heading: "3. Composition & Inverse Functions",
        paragraphs: [
          "Composition applies two rules in sequence—order matters. An inverse reverses the mapping, so always verify one-to-one monotonicity before solving for it.",
        ],
      },
      {
        heading: "4. Questions Asked in Class",
        bullets: [
          "Which values of x are valid here?",
          "Which term controls whether the curve passes through the origin?",
          "If we restrict the domain, does monotonicity change?",
        ],
      },
    ],
  },
  {
    index: "02",
    subject: "物理",
    title: "Newton's Laws Visual Field Guide",
    kind: "Visual Notes",
    pages: "8 pp",
    updated: "2026.07",
    href: "/resources/niudun-tushi.md",
    filename: "Major-Newtons-Laws-Field-Guide.md",
    summary:
      "Standardize free-body diagrams, orthogonal projections, system isolation, and action–reaction pairs.",
    notice:
      "Public classroom visual notes. Live classes pair this framework with graded multi-body mechanics problems.",
    sections: [
      {
        heading: "1. Order for Drawing Free-Body Diagrams",
        bullets: [
          "Isolate the target body (draw forces on it alone)",
          "Draw gravity first",
          "Add contact forces: normal, friction, tension, rod",
          "Add field or applied external forces last",
          "Audit every arrow: no phantom forces allowed",
        ],
      },
      {
        heading: "2. Newton's Second Law",
        paragraphs: [
          "ΣF = ma is a vector equation—choose positive axes before projecting. Common traps:",
        ],
        bullets: [
          "Treating centripetal force as an extra real force",
          "Guessing friction direction without checking relative motion tendency",
          "Forgetting to isolate connected bodies",
        ],
      },
      {
        heading: "3. Third Law vs. Balanced Forces",
        paragraphs: [
          "Action–reaction forces act on two different objects simultaneously with identical physical nature; balanced forces act on the same object.",
        ],
      },
      {
        heading: "4. Practice Habit",
        paragraphs: [
          "Pick three problems and only draw the diagrams without calculating. Once the diagram is exact, the algebra follows naturally.",
        ],
      },
    ],
  },
  {
    index: "03",
    subject: "化学",
    title: "Redox & Electron Conservation Card",
    kind: "Quick Card",
    pages: "6 pp",
    updated: "2026.09",
    href: "/resources/yanghua-hanyuan.md",
    filename: "Major-Redox-Conservation-Card.md",
    summary:
      "Skip rote mnemonics—balance redox equations cleanly through oxidation states and electron conservation.",
    notice:
      "Public classroom reference card. Live classes include board walkthroughs and exam stoichiometry drills.",
    sections: [
      {
        heading: "1. Separate Oxidation from Reduction",
        paragraphs: [
          "Redox is fundamentally about electron transfer, not merely oxygen:",
        ],
        bullets: [
          "Oxidation: loses electrons, oxidation state rises",
          "Reduction: gains electrons, oxidation state drops",
        ],
      },
      {
        heading: "2. Track Oxidation States First",
        bullets: [
          "Species rising in state = reducing agent (oxidized).",
          "Species dropping in state = oxidizing agent (reduced).",
          "Total electrons lost must equal total electrons gained before balancing anything else.",
        ],
      },
      {
        heading: "3. Common Agents",
        table: {
          headers: ["Role", "Common Species", "Typical Change"],
          rows: [
            ["Oxidizing", "O₂, Cl₂, Acidic KMnO₄, Conc. H₂SO₄", "Gains e⁻, state drops"],
            ["Reducing", "C, H₂, CO, Active Metals", "Loses e⁻, state rises"],
          ],
        },
        paragraphs: [
          "A substance can switch roles in different reactions—always read the oxidation states.",
        ],
      },
      {
        heading: "4. Balancing Sequence",
        bullets: [
          "Identify elements whose oxidation state changes",
          "Match total electrons via least common multiple",
          "Balance H, O, and ionic charge",
          "Verify both atom and charge conservation",
        ],
      },
    ],
  },
  {
    index: "04",
    subject: "数学",
    title: "Derivatives Intuition & Pitfalls",
    kind: "Lesson Outline",
    pages: "10 pp",
    updated: "2026.09",
    href: "/resources/daoshu-tigang.md",
    filename: "Major-Derivatives-Intuition.md",
    summary:
      "Move from secants to tangents to master derivative definitions, non-differentiable corners, and extrema.",
    notice:
      "Public classroom outline. Live sessions include parametric curve sketching and Gaokao problem breakdowns.",
    sections: [
      {
        heading: "1. Core Intuition",
        paragraphs: [
          "Tangent slope, average rate of change, and instantaneous velocity all measure one thing: local steepness.",
        ],
      },
      {
        heading: "2. Learning Targets",
        bullets: [
          "State the limit definition of a derivative clearly",
          "Read the sign of f'(x) directly from a graph",
          "Differentiate power and polynomial functions fluently",
          "Distinguish stationary points (f'=0) from true local extrema",
        ],
      },
      {
        heading: "3. Board Walkthrough",
        bullets: [
          "Secant line → Tangent line geometry",
          "Definition: f'(x₀) = lim(h→0) [f(x₀+h) − f(x₀)] / h",
          "Geometric vs. physical interpretations",
          "Two classic traps: sharp corners & inflection stationary points",
        ],
      },
      {
        heading: "4. After-Class Drill",
        paragraphs: [
          "Sketch y = x², y = |x|, and y = x³; mark every stationary or non-differentiable point and explain why in one sentence.",
        ],
      },
    ],
  },
];

export function getNotesByLang(lang: TutoringLang): readonly NoteItem[] {
  return lang === "en" ? EN_NOTES : zhNotes;
}

export function getNoteSubjectLabel(
  subject: NoteItem["subject"],
  lang: TutoringLang,
): string {
  if (lang === "zh") return subject;
  if (subject === "数学") return "Math";
  if (subject === "物理") return "Physics";
  return "Chemistry";
}

export const GRADE_LABELS: Record<TutoringLang, Record<GradeOption, string>> = {
  zh: { 高一: "高一", 高二: "高二", 高三: "高三" },
  en: { 高一: "Grade 10", 高二: "Grade 11", 高三: "Grade 12" },
};

export const SUBJECT_LABELS: Record<TutoringLang, Record<SubjectOption, string>> = {
  zh: {
    高中数学: "高中数学",
    高中物理: "高中物理",
    高中化学: "高中化学",
    数理化综合: "数理化综合",
  },
  en: {
    高中数学: "HS Math",
    高中物理: "HS Physics",
    高中化学: "HS Chemistry",
    数理化综合: "All STEM",
  },
};

export const LESSON_MODE_LABELS: Record<
  TutoringLang,
  Record<LessonModeOption, string>
> = {
  zh: {
    "线上 1 对 1": "线上 1 对 1",
    武汉面授: "武汉面授",
    贵州福泉面授: "贵州福泉面授",
    精品小班: "精品小班",
  },
  en: {
    "线上 1 对 1": "Online 1-on-1",
    武汉面授: "Wuhan In-Person",
    贵州福泉面授: "Fuquan In-Person",
    精品小班: "Small Group",
  },
};

export const SLOT_LABELS: Record<TutoringLang, Record<SlotOption, string>> = {
  zh: {
    工作日晚上: "工作日晚上",
    周六上午: "周六上午",
    周六下午: "周六下午",
    周日全天: "周日全天",
    寒暑假集中: "寒暑假集中",
  },
  en: {
    工作日晚上: "Weekday Evenings",
    周六上午: "Sat Morning",
    周六下午: "Sat Afternoon",
    周日全天: "Sunday Flexible",
    寒暑假集中: "Holiday Intensive",
  },
};

export const ROLE_LABELS: Record<TutoringLang, Record<BookingRole, string>> = {
  zh: { student: "本人预约", parent: "家长代约" },
  en: { student: "Student", parent: "Parent" },
};

export const STATUS_META: Record<
  TutoringLang,
  Record<BookingStatus, { label: string; bg: string; text: string }>
> = {
  zh: {
    pending: { label: "已登记 · 待 Major 确认", bg: "#EFFAF2", text: "#177E33" },
    confirmed: { label: "已确认排课", bg: "#EEF3FF", text: "#2A4EC2" },
    completed: { label: "已完成试听", bg: "#F4F4F0", text: "#4A4A45" },
    cancelled: { label: "已取消", bg: "#FFF0F6", text: "#B83268" },
  },
  en: {
    pending: { label: "Received · Pending Confirmation", bg: "#EFFAF2", text: "#177E33" },
    confirmed: { label: "Confirmed", bg: "#EEF3FF", text: "#2A4EC2" },
    completed: { label: "Trial Completed", bg: "#F4F4F0", text: "#4A4A45" },
    cancelled: { label: "Cancelled", bg: "#FFF0F6", text: "#B83268" },
  },
};

export const UI_COPY = {
  zh: {
    brandSub: "",
    nav: {
      labs: "微实验",
      profile: "背景成绩",
      subjects: "辅导学科",
      notes: "讲义与预约",
      blog: "博客",
      book: "预约试听",
      menu: "菜单",
      menuTitle: "页面导航",
      menuDesc: "Major 高中数理化辅导页面导航与联系方式",
      backBlog: "返回个人博客",
      bookTrialFull: "预约 50 分钟试听",
      roleSubtitle: "高中数学 · 物理 · 化学辅导",
      wechatPrefix: "微信",
    },
    hero: {
      line1: "你的专属高中导师",
      line2Prefix: "主讲",
      math: "数学",
      physics: "物理",
      and: "与",
      chemistry: "化学",
      line2Suffix: "",
      subLine1: "华中科技大学 985 生信基地班 · Major 个人辅导工作室。",
      subLine2: "聚焦高一至高三数学、物理、化学，支持线上及武汉、贵州福泉面授。",
      ctaPrimary: "预约试听",
      ctaSecondary: "试读公开讲义",
      credentials: [
        "华中科技大学 985 · 生信基地班",
        "2024 贵州高考 650（省排 1328 · 化 96）",
        "两年带课经验 · 十余名高中生",
      ],
    },
    labs: {
      eyebrow: "12 个高中高频难点微实验",
      hint: "点开任意卡片可拖动参数并实时作答",
      filterAll: "全部 12 题",
      filterMath: "数学",
      filterPhysics: "物理",
      filterChemistry: "化学",
    },
    profile: {
      title: "背景与成绩",
      subtitle: "学业履历、2024 贵州高考成绩与课程安排。",
      nameDisplay: "Major",
      schoolFull: "华中科技大学 24 级 · 生物信息学基地班",
      timeline: [
        {
          period: "2021 — 2024",
          title: "贵州都匀一中 · 物化生特重班",
          detail: "系统夯实高中数学、物理、化学知识框架。",
          current: false,
        },
        {
          period: "2024.06",
          title: "贵州高考 650 分 · 全省第 1328 名",
          detail: "化学 96、英语 135、物理 86、数学 121，录取华中科技大学。",
          current: false,
        },
        {
          period: "2024.09 — 至今",
          title: "华中科技大学 985 · 生物信息学基地班",
          detail: "持续辅导高中数理化两年多，累计十余名学生，重概念边界与图像推导。",
          current: true,
        },
      ],
      specs: [
        { label: "单节课时", value: "50 分钟" },
        { label: "试听规则", value: "不合适不收费，续课按半价计" },
        { label: "授课班型", value: "一对一 / 精品小班" },
        { label: "上课方式", value: "线上 · 武汉 / 贵州福泉面授" },
      ],
      gaokaoTag: "2024 贵州高考 · 都匀一中特重班",
      admission: "华中科技大学 985",
      totalScore: "高考总分",
      totalUnit: "分",
      rankLabel: "全省位次",
      rankUnit: "名",
      scoreBars: [
        { label: "化学", value: 96, max: 100, color: "#1F9D45" },
        { label: "物理", value: 86, max: 100, color: "#D94A82" },
        { label: "数学", value: 121, max: 150, color: "#3B6CE7" },
        { label: "英语", value: 135, max: 150, color: "#D49317" },
      ],
      methodLabel: "课堂三步教法",
      methodHint: "切换学科，直接拖动右侧课堂草图",
    },
    subjects: {
      title: "数学、物理与化学",
      subtitle: "高一同步 · 高二拔高 · 高三复习。点击切换学科，直接体验课堂上的交互推导方式。",
      modeTag: "一对一 / 小班精讲",
      bookPrefix: "预约",
      bookSuffix: "试听",
      items: [
        {
          id: "math" as const,
          bookingSubject: "高中数学" as SubjectOption,
          tabLabel: "高中数学",
          title: "高中数学",
          grade: "高一 — 高三",
          summary: "函数、导数、圆锥曲线与概率，先把条件和几何结构对上。",
          steps: [
            "理清定义域与符号含义",
            "用草图看变化趋势与几何关系",
            "顺着错题找卡点，不盲目刷卷",
          ],
        },
        {
          id: "physics" as const,
          bookingSubject: "高中物理" as SubjectOption,
          tabLabel: "高中物理",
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
          id: "chemistry" as const,
          bookingSubject: "高中化学" as SubjectOption,
          tabLabel: "高中化学",
          title: "高中化学",
          grade: "高一 — 高三",
          summary: "氧化还原、平衡、电解质溶液与实验，背后都绕不开守恒。",
          steps: [
            "先标化合价，看清电子得失",
            "按守恒配平，不硬背零散口诀",
            "平衡移动与实验现象对照着记",
          ],
        },
      ],
    },
    diagrams: {
      mathTitle: "导数与切线交互草图",
      mathSlider: "拖动切点 x₀",
      mathStationary: "驻点附近 f'(x₀) ≈ 0",
      mathInc: "单调递增 f'(x₀) > 0",
      mathDec: "单调递减 f'(x₀) < 0",
      physTitle: "斜面受力正交分解实验（μ = 0.45）",
      physSlider: "调节斜面倾角 θ",
      physSlide: "下滑加速 a > 0",
      physRest: "静摩擦平衡 a = 0",
      chemTitle: "氧化还原 · 双线桥电子守恒",
      chemSteps: [
        { label: "1. 标价态", desc: "先找出反应前后化合价发生变化的两种元素" },
        { label: "2. 画电子桥", desc: "失电子总数 = 得电子总数，用最小公倍数配平" },
        { label: "3. 查守恒", desc: "核对原子个数、电荷守恒与电子转移 2e⁻ 完全对齐" },
      ],
      chemOxBadge: "失 2e⁻ · 被氧化",
      chemRedBadge: "得 2 × e⁻ · 被还原",
      chemCheckBadge: "电荷 +6 = +6 · 守恒通过 ✓",
    },
    notes: {
      title: "公开讲义与试听预约",
      subtitle: "公开 4 份课堂框架讲义，可在线试读或下载了解授课风格。",
      views: "阅读",
      downloads: "下载",
      readOnline: "在线试读",
      download: "下载",
      prev: "上一份",
      next: "下一份",
    },
    contact: {
      pill: "首节试听 · 不合适不收费，续课按半价计",
      headingLine1: "约一节 50 分钟试听，",
      headingLine2: "先看讲法合不合拍。",
      desc: "不合适不收费，确认继续上课按半价计。提交预约或直接加微信沟通当前年级与薄弱点。",
      ctaBook: "预约试听",
      ctaLookup: "查询预约状态",
      recentBooking: "最近预约：",
      view: "查看 →",
      wechatLabel: "微信 · 优先联系",
      copyWechat: "复制微信号",
      copiedWechat: "已复制",
      phoneLabel: "电话",
      copy: "复制",
      copied: "已复制",
      call: "拨打",
      emailLabel: "邮箱",
      sendEmail: "发邮件",
      location: "武汉 / 贵州福泉（及线上）",
      blogLink: "个人博客",
      postsLink: "文章列表",
      backTop: "回到顶部",
      mobileCall: "拨打电话",
      mobileBook: "预约试听",
    },
    booking: {
      tabBook: "预约试听课",
      tabLookup: "查询预约状态",
      titleBook: "预约一节 50 分钟试听课",
      titleLookup: "查询试听预约状态",
      descBook: "试听不合适不收费，继续上课按半价计。提交后会生成专属预约码。",
      descLookup: "输入提交后获得的预约码，即可实时核对登记与排课状态。",
      roleLabel: "预约身份",
      roleStudent: "我是学生本人",
      roleParent: "我是家长代约",
      nameLabel: "学生称呼",
      namePlaceholder: "例如：小林同学",
      gradeLabel: "所在年级",
      subjectLabel: "辅导学科",
      modeLabel: "上课方式",
      slotLabel: "方便试听时段",
      contactLabel: "微信号或手机号",
      contactPlaceholder: "仅用于 Major 联系确认试听时间，不会公开展示",
      noteLabel: "薄弱点或补充说明（选填）",
      notePlaceholder: "例如：函数导数大题容易卡壳，最近月考 95 分左右",
      footerHint: "数据实时入库，随时可查",
      submit: "提交试听预约",
      submitting: "提交中...",
      savedTitle: "预约已保存至系统",
      savedDesc: "Major 看到后会尽快通过你留下的方式联系确认具体试听时间。",
      codeLabel: "专属预约码",
      copyCode: "复制预约码",
      copiedCode: "已复制",
      fieldSubjectGrade: "学科与年级",
      fieldMode: "上课方式",
      fieldSlot: "意向时段",
      fieldContact: "预留联系",
      fieldStudentRole: "学生与身份",
      fieldCreatedAt: "提交时间",
      checkStatus: "查看预约状态",
      done: "完成",
      lookupPlaceholder: "输入预约码，如 MJ-261229-A7F2",
      lookupBtn: "查询",
      lookupEmpty: "输入预约成功后获取的 MJ-... 预约码即可查询最新状态。",
      errEmptyCode: "请输入预约码（例如 MJ-261229-A7F2）",
      errNetwork: "网络连接异常，请稍后重试或直接添加微信联系",
      errLookupFail: "未查询到对应预约记录",
      errSubmitFail: "提交失败，请检查填写内容",
    },
    cards: {
      tryIt: "试一试",
      labTagSuffix: "· 高中难点微实验",
      reset: "重置",
      statsFmt: (opens: number, solves: number) =>
        `累计体验 ${opens} 次 · 通关 ${solves} 次`,
      fallbackTag: "课堂实时互动示例",
      bookSubjectFmt: (subject: string) => `预约${subject}试听 →`,
    },
  },
  en: {
    brandSub: "",
    nav: {
      labs: "Labs",
      profile: "Background",
      subjects: "Subjects",
      notes: "Notes & Trial",
      blog: "Blog",
      book: "Book Trial",
      menu: "Menu",
      menuTitle: "Navigation",
      menuDesc: "Major high school STEM tutoring navigation and contact details",
      backBlog: "Back to Blog",
      bookTrialFull: "Book a 50-Min Trial",
      roleSubtitle: "High School Math · Physics · Chemistry",
      wechatPrefix: "WeChat",
    },
    hero: {
      line1: "High school tutoring in",
      line2Prefix: "",
      math: "math",
      physics: "physics",
      and: "&",
      chemistry: "chemistry",
      line2Suffix: "",
      subLine1:
        "Major (HUST 985) · Personal 1-on-1 & small-group tutoring studio.",
      subLine2:
        "Grades 10–12 math, physics, and chemistry, online or in Wuhan & Fuquan.",
      ctaPrimary: "Book a trial",
      ctaSecondary: "Browse notes",
      credentials: [
        "HUST 985 · Bioinformatics Honors",
        "2024 Gaokao 650 (Rank #1,328 · Chem 96)",
        "2+ Years · 10+ HS Students",
      ],
    },
    labs: {
      eyebrow: "12 High-School STEM Micro-Labs",
      hint: "Open any card to drag parameters and verify answers",
      filterAll: "All 12",
      filterMath: "Math",
      filterPhysics: "Physics",
      filterChemistry: "Chemistry",
    },
    profile: {
      title: "Background & Record",
      subtitle:
        "Academic timeline, 2024 Gaokao record, and lesson details.",
      nameDisplay: "Major",
      schoolFull: "Huazhong Univ. of Science & Tech (Class of '28) · Bioinformatics Base",
      timeline: [
        {
          period: "2021 — 2024",
          title: "Duyun No.1 High School · STEM Honors",
          detail: "Built a structured foundation in high school math, physics, and chemistry.",
          current: false,
        },
        {
          period: "2024.06",
          title: "Guizhou Gaokao 650 / 750 · Rank #1,328",
          detail: "Chemistry 96, English 135, Physics 86, Math 121; admitted to HUST.",
          current: false,
        },
        {
          period: "2024.09 — Present",
          title: "HUST (985) · Bioinformatics Honors",
          detail: "2+ years tutoring 10+ high school students, focused on concepts and visual derivations.",
          current: true,
        },
      ],
      specs: [
        { label: "Session Length", value: "50 minutes / lesson" },
        { label: "Trial Policy", value: "Free if not a fit; 50% off if continuing" },
        { label: "Format", value: "1-on-1 or Small Group" },
        { label: "Location", value: "Online, or Wuhan & Fuquan" },
      ],
      gaokaoTag: "2024 Guizhou Gaokao · Duyun No.1 HS",
      admission: "HUST 985 Honors",
      totalScore: "Total Score",
      totalUnit: "pts",
      rankLabel: "Provincial Rank",
      rankUnit: "#",
      scoreBars: [
        { label: "Chemistry", value: 96, max: 100, color: "#1F9D45" },
        { label: "Physics", value: 86, max: 100, color: "#D94A82" },
        { label: "Math", value: 121, max: 150, color: "#3B6CE7" },
        { label: "English", value: 135, max: 150, color: "#D49317" },
      ],
      methodLabel: "Three-Step Classroom Method",
      methodHint: "Switch subjects to explore the live classroom diagram",
    },
    subjects: {
      title: "Math, Physics & Chemistry",
      subtitle:
        "Grades 10–12 sync, enrichment, and exam review. Switch subjects to try the live classroom diagrams.",
      modeTag: "1-on-1 / Small Group",
      bookPrefix: "Book ",
      bookSuffix: " Trial",
      items: [
        {
          id: "math" as const,
          bookingSubject: "高中数学" as SubjectOption,
          tabLabel: "Math",
          title: "High School Math",
          grade: "Grades 10–12",
          summary:
            "Functions, derivatives, conics, and probability—align conditions with geometry first.",
          steps: [
            "Clarify domains and symbolic constraints first",
            "Sketch monotonicity and geometric structure",
            "Diagnose error patterns instead of blind drilling",
          ],
        },
        {
          id: "physics" as const,
          bookingSubject: "高中物理" as SubjectOption,
          tabLabel: "Physics",
          title: "High School Physics",
          grade: "Grades 10–12",
          summary:
            "Mechanics, orbits, energy-momentum, and electromagnetism—draw every stage before writing equations.",
          steps: [
            "Isolate the target body and complete force diagrams",
            "Split motion into stages with clear positive axes",
            "Derive equations from diagrams—skip rote shortcuts",
          ],
        },
        {
          id: "chemistry" as const,
          bookingSubject: "高中化学" as SubjectOption,
          tabLabel: "Chemistry",
          title: "High School Chemistry",
          grade: "Grades 10–12",
          summary:
            "Redox, equilibrium, aqueous ionization, and lab design—all anchored in conservation laws.",
          steps: [
            "Mark oxidation states to track electron transfer",
            "Balance via conservation instead of scattered rhymes",
            "Connect equilibrium shifts directly to lab observations",
          ],
        },
      ],
    },
    diagrams: {
      mathTitle: "Interactive Tangent & Derivative Sketch",
      mathSlider: "Drag tangent x₀",
      mathStationary: "Near stationary f'(x₀) ≈ 0",
      mathInc: "Increasing f'(x₀) > 0",
      mathDec: "Decreasing f'(x₀) < 0",
      physTitle: "Inclined Plane Force Decomposition (μ = 0.45)",
      physSlider: "Adjust incline θ",
      physSlide: "Accelerating a > 0",
      physRest: "Static balance a = 0",
      chemTitle: "Redox · Double-Bridge Electron Conservation",
      chemSteps: [
        { label: "1. States", desc: "Spot the two elements whose oxidation states change." },
        { label: "2. Bridges", desc: "Match total electrons lost and gained via LCM." },
        { label: "3. Verify", desc: "Confirm atoms, net charge (+6 = +6), and 2e⁻ transfer align." },
      ],
      chemOxBadge: "−2e⁻ · Oxidized",
      chemRedBadge: "+2 × e⁻ · Reduced",
      chemCheckBadge: "Charge +6 = +6 · Verified ✓",
    },
    notes: {
      title: "Sample Notes & Trial Booking",
      subtitle:
        "Read or download 4 classroom outlines to preview the teaching style.",
      views: "Views",
      downloads: "Downloads",
      readOnline: "Read Online",
      download: "Download",
      prev: "Previous",
      next: "Next",
    },
    contact: {
      pill: "Trial Lesson · Free if not a fit, 50% off if continuing",
      headingLine1: "Start with one 50-minute trial,",
      headingLine2: "see if the teaching clicks.",
      desc: "Free if it isn't a fit; 50% off when continuing. Book online or message WeChat with your grade and focus areas.",
      ctaBook: "Book Trial",
      ctaLookup: "Check Status",
      recentBooking: "Recent booking: ",
      view: "View →",
      wechatLabel: "WeChat · Fastest Reply",
      copyWechat: "Copy WeChat",
      copiedWechat: "Copied",
      phoneLabel: "Phone",
      copy: "Copy",
      copied: "Copied",
      call: "Call",
      emailLabel: "Email",
      sendEmail: "Email",
      location: "Wuhan / Fuquan, Guizhou & Online",
      blogLink: "Blog",
      postsLink: "Articles",
      backTop: "Back to Top",
      mobileCall: "Call",
      mobileBook: "Book trial",
    },
    booking: {
      tabBook: "Book Trial",
      tabLookup: "Check Status",
      titleBook: "Book a 50-Minute Trial Lesson",
      titleLookup: "Check Your Booking Status",
      descBook:
        "Free if it isn't a fit; 50% off when continuing. You'll receive a tracking code right away.",
      descLookup:
        "Enter the confirmation code from your booking to verify its live status.",
      roleLabel: "Who is booking?",
      roleStudent: "I'm the student",
      roleParent: "I'm a parent",
      nameLabel: "Student Name",
      namePlaceholder: "e.g. Alex Chen",
      gradeLabel: "Grade",
      subjectLabel: "Subject",
      modeLabel: "Format",
      slotLabel: "Preferred Time",
      contactLabel: "WeChat ID or Phone",
      contactPlaceholder: "Used only to confirm your trial time—never public",
      noteLabel: "Topics or Notes (Optional)",
      notePlaceholder: "e.g. Struggling with parametric derivatives, recent exam ~95/150",
      footerHint: "Saved live to database · Track anytime",
      submit: "Submit Trial Request",
      submitting: "Submitting...",
      savedTitle: "Booking Saved",
      savedDesc:
        "Major will reach out via your contact soon to confirm the exact session time.",
      codeLabel: "Confirmation Code",
      copyCode: "Copy Code",
      copiedCode: "Copied",
      fieldSubjectGrade: "Grade & Subject",
      fieldMode: "Format",
      fieldSlot: "Preferred Time",
      fieldContact: "Contact",
      fieldStudentRole: "Student & Role",
      fieldCreatedAt: "Submitted",
      checkStatus: "Check Status",
      done: "Done",
      lookupPlaceholder: "Enter code, e.g. MJ-261229-A7F2",
      lookupBtn: "Lookup",
      lookupEmpty: "Enter your MJ-... confirmation code to view live booking status.",
      errEmptyCode: "Please enter a confirmation code (e.g. MJ-261229-A7F2)",
      errNetwork: "Network error—please retry or add WeChat directly.",
      errLookupFail: "No booking found for that confirmation code.",
      errSubmitFail: "Submission failed—please check the highlighted fields.",
    },
    cards: {
      tryIt: "Try it",
      labTagSuffix: "· Interactive Lab",
      reset: "Reset",
      statsFmt: (opens: number, solves: number) =>
        `${opens} tried · ${solves} solved`,
      fallbackTag: "Live classroom micro-lab",
      bookSubjectFmt: (subject: string) => `Book ${subject} Trial →`,
    },
  },
} as const;

export type HeroCardCopy = {
  subject: string;
  prompt: string;
  hint: string;
};

export const HERO_CARD_I18N: Record<
  LabCardId,
  { zh: HeroCardCopy; en: HeroCardCopy }
> = {
  "nested-roots": {
    zh: {
      subject: "数学 · 嵌套零点",
      prompt: "f(f(x)) = k 有几个实根？",
      hint: "令 t = f(x) 分层换元，拖动 k 观察 y = tᵢ 与图像交点总数。",
    },
    en: {
      subject: "Math · Roots",
      prompt: "How many roots for f(f(x)) = k?",
      hint: "Substitute t = f(x) and drag k to count every horizontal intersection.",
    },
  },
  "tangent-bound": {
    zh: {
      subject: "数学 · 切线放缩",
      prompt: "eˣ ≥ kx + 1 恒成立求 k。",
      hint: "拖动斜率 k 绕 (0, 1) 旋转直线，观察切线放缩的唯一临界态。",
    },
    en: {
      subject: "Math · Tangent",
      prompt: "Find k so eˣ ≥ kx + 1 globally.",
      hint: "Rotate y = kx + 1 around (0, 1) to find the exact tangent slope.",
    },
  },
  "conic-eccentricity": {
    zh: {
      subject: "数学 · 圆锥曲线",
      prompt: "焦点三角形张角 90° 的最小 e？",
      hint: "拖动离心率 e，观察短轴顶点处最大张角 ∠F₁BF₂ = 2 arcsin(e)。",
    },
    en: {
      subject: "Math · Conics",
      prompt: "Min e for a 90° focal triangle?",
      hint: "Drag eccentricity e to track max focal angle ∠F₁BF₂ = 2 arcsin(e).",
    },
  },
  "em-induction-rod": {
    zh: {
      subject: "物理 · 电磁单棒",
      prompt: "磁场 B 加倍，收尾速度怎么变？",
      hint: "拖动磁感应强度 B，观察安培力阻尼与 v–t 收尾渐近线 vₘ。",
    },
    en: {
      subject: "Physics · EM Rod",
      prompt: "Double B: how does vₘ change?",
      hint: "Drag magnetic field B to see damping and terminal velocity vₘ.",
    },
  },
  "magnetic-circle": {
    zh: {
      subject: "物理 · 有界磁场",
      prompt: "粒子恰好相切不穿出的半径 R？",
      hint: "放缩圆模型：拖动速率比 R/d，观察粒子与右边界相切的临界轨迹。",
    },
    en: {
      subject: "Physics · B-Field",
      prompt: "Critical radius R to just stay in?",
      hint: "Scaling-circle model: drag R/d to hit tangency at the boundary.",
    },
  },
  "acid-delta-ph": {
    zh: {
      subject: "化学 · δ–pH 曲线",
      prompt: "分布曲线交点对应什么 pH？",
      hint: "拖动溶液 pH，观察醋酸 δ(HA) 与 δ(A⁻) 占比及 50% 交点。",
    },
    en: {
      subject: "Chem · δ–pH",
      prompt: "Where do δ(HA) & δ(A⁻) cross?",
      hint: "Scrub pH to track weak-acid species fractions and the 50% crossing.",
    },
  },
  "chem-equilibrium-vt": {
    zh: {
      subject: "化学 · 平衡移动",
      prompt: "放热可逆反应升温，v–t 怎么变？",
      hint: "切换浓度、压强、温度与催化剂，对比正逆速率突变与平衡移动。",
    },
    en: {
      subject: "Chem · v–t Shift",
      prompt: "Heat an exothermic equilibrium?",
      hint: "Switch perturbations to compare forward/reverse rate jumps.",
    },
  },
  "circumscribed-sphere": {
    zh: {
      subject: "数学 · 外接球",
      prompt: "R = 5、球心距 d = 3 的截面面积？",
      hint: "拖动球心距 d，观察截面圆与直角三角形 R² = d² + r² 的联动。",
    },
    en: {
      subject: "Math · Sphere",
      prompt: "Slice area at R = 5, d = 3?",
      hint: "Drag plane distance d to watch section radius r = √(R² − d²) update.",
    },
  },
  "normal-three-sigma": {
    zh: {
      subject: "数学 · 正态 3σ",
      prompt: "X ~ N(100, 10²)，P(X > 120) ≈？",
      hint: "拖动区间倍数 kσ，结合正态对称性直观读出尾端概率。",
    },
    en: {
      subject: "Math · 3σ Rule",
      prompt: "For N(100, 10²), find P(X > 120).",
      hint: "Toggle 1σ / 2σ / 3σ bands to read symmetric tail probabilities.",
    },
  },
  "orbital-transfer": {
    zh: {
      subject: "物理 · 卫星变轨",
      prompt: "近地点 P 变轨前后加速度谁大？",
      hint: "切换圆轨 I、椭圆转移轨 II 与高圆轨 III，对比速度与引力加速度。",
    },
    en: {
      subject: "Physics · Orbits",
      prompt: "Compare acceleration at perigee P?",
      hint: "Switch Orbit I, transfer ellipse II, and Orbit III to compare v & a.",
    },
  },
  "ideal-transformer": {
    zh: {
      subject: "物理 · 变压器",
      prompt: "负载电阻 R 调小，U₂ 与 I₁ 怎么变？",
      hint: "拖动副线圈负载 R，体会「原定副压，副定原流与功率」。",
    },
    en: {
      subject: "Physics · Coils",
      prompt: "Lower load R: how do U₂ & I₁ act?",
      hint: "Drag load resistance R to see U₂ stay fixed while I₁ and P rise.",
    },
  },
  "electrochem-ions": {
    zh: {
      subject: "化学 · 电化学",
      prompt: "原电池内溶液阳离子向哪极迁移？",
      hint: "切换原电池与电解池，对照外电路电子流向与内电路离子迁移。",
    },
    en: {
      subject: "Chem · Ion Flow",
      prompt: "Where do cations move in a cell?",
      hint: "Switch galvanic vs. electrolytic cells to trace electrons and ions.",
    },
  },
};
