export interface DailyQuote {
  content: string;
  translation: string;
  author: string | null;
  date: string;
  imageUrl: string | null;
  source: "shanbay" | "iciba" | "fallback";
}

interface FallbackQuoteSeed {
  content: string;
  translation: string;
  author: string;
}

const FALLBACK_QUOTES: FallbackQuoteSeed[] = [
  {
    content: "A child is not a vase to be filled, but a fire to be lit.",
    translation: "孩子不是要装满的瓶子，而是等着点着的火焰。",
    author: "François Rabelais",
  },
  {
    content: "Simplicity is about subtracting the obvious and adding the meaningful.",
    translation: "简约就是减去显而易见的东西，增添有意义的东西。",
    author: "John Maeda",
  },
  {
    content: "Nothing in life is to be feared, it is only to be understood.",
    translation: "生活中没有什么可怕的东西，只有需要去理解的东西。",
    author: "Marie Curie",
  },
  {
    content: "The only way to do great work is to love what you do.",
    translation: "做出伟大工作的唯一方式，就是热爱你所做的事。",
    author: "Steve Jobs",
  },
  {
    content: "Stay hungry, stay foolish.",
    translation: "求知若饥，虚心若愚。",
    author: "Stewart Brand",
  },
  {
    content: "What we observe is not nature itself, but nature exposed to our method of questioning.",
    translation: "我们所观察到的并非自然本身，而是暴露在我们提问方式下的自然。",
    author: "Werner Heisenberg",
  },
];

/** Returns today's date string (YYYY-MM-DD) in Asia/Shanghai (UTC+8). */
export function getTodayShanghaiDate(): string {
  const now = new Date();
  const utc8 = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  return utc8.toISOString().slice(0, 10);
}

/** Deterministic fallback quote for a given YYYY-MM-DD date. */
export function getFallbackDailyQuote(date = getTodayShanghaiDate()): DailyQuote {
  let hash = 0;
  for (let i = 0; i < date.length; i += 1) {
    hash = (hash * 31 + date.charCodeAt(i)) >>> 0;
  }
  const picked = FALLBACK_QUOTES[hash % FALLBACK_QUOTES.length];
  return {
    content: picked.content,
    translation: picked.translation,
    author: picked.author,
    date,
    imageUrl: null,
    source: "fallback",
  };
}
