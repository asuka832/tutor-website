import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type BlogLocale = "zh" | "en";

const LOCALE_STORAGE_KEY = "major_blog_lang";

type BlogLocaleContextValue = {
  locale: BlogLocale;
  toggleLocale: () => void;
};

const BlogLocaleContext = createContext<BlogLocaleContextValue>({
  locale: "zh",
  toggleLocale: () => {},
});

export function BlogLocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<BlogLocale>("zh");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved === "en" || saved === "zh") {
        setLocale(saved);
      }
    } catch {
      /* ignore storage errors */
    }
  }, []);

  function toggleLocale() {
    setLocale((prev) => {
      const next: BlogLocale = prev === "zh" ? "en" : "zh";
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
      } catch {
        /* ignore storage errors */
      }
      return next;
    });
  }

  return (
    <BlogLocaleContext.Provider value={{ locale, toggleLocale }}>
      {children}
    </BlogLocaleContext.Provider>
  );
}

export function useBlogLocale() {
  return useContext(BlogLocaleContext);
}

const CATEGORY_EN: Record<string, string> = {
  全部: "All",
  讲题笔记: "Notes",
  生信与代码: "Bio & Code",
  生活随笔: "Essays",
};

export function formatCategory(
  category: string,
  locale: BlogLocale,
): string {
  return locale === "en" ? (CATEGORY_EN[category] ?? category) : category;
}

export function formatReadingTime(readingTime: string, locale: BlogLocale): string {
  if (locale === "zh") return readingTime;
  const match = readingTime.match(/\d+/);
  return match ? `${match[0]} min` : readingTime;
}

export const blogStrings = {
  zh: {
    navPosts: "文章",
    navLinks: "友链",
    navTutoring: "家教",
    mailLabel: "发送邮件",
    toDark: "切换到深色模式",
    toLight: "切换到浅色模式",
    langToggleLabel: "Switch to English",
    langButton: "EN",
    homeBio1: "Bioinformatics undergrad @HUST",
    allPosts: "全部文章",
    recentWriting: "近期文章",
    archiveLabel: "归档",
    footerWechat: "微信",
    footerCopied: "已复制",
    footerEmail: "邮箱",
    footerTutoring: "家教",
    postsTitle: "文章",
    postsSubtitle: (n: number) => `共 ${n} 篇，按时间归档。`,
    searchPlaceholder: "搜索…",
    searchAria: "搜索文章",
    clearSearch: "清空搜索关键词",
    emptyPosts: "没有找到匹配的文章。",
    resetFilters: "清空筛选条件",
    noPosts: "还没有发布文章。",
    postNotFoundTitle: "找不到这篇文章",
    postNotFoundDesc: (slug: string) =>
      `没有找到路径为「${slug}」的文章，可能已更名或尚未发布。`,
    backToPosts: "返回文章列表",
    backHome: "回首页",
    viewLink: "查看",
    newerPost: "较新一篇",
    olderPost: "较早一篇",
    notFoundTitle: "页面未找到",
    notFoundDesc: "这里没有对应的页面，可以返回首页或查看文章归档。",
    notFoundPosts: "文章归档",
    notFoundTutoring: "家教页面",
    linksTitle: "友链",
    linksSubtitle: "一些常去逛逛的个人网站与朋友。",
    linksEmpty: "还没有添加友链，可以在写作台添加。",
  },
  en: {
    navPosts: "Posts",
    navLinks: "Links",
    navTutoring: "Tutoring",
    mailLabel: "Send email",
    toDark: "Switch to dark mode",
    toLight: "Switch to light mode",
    langToggleLabel: "切换为中文",
    langButton: "中",
    homeBio1: "Bioinformatics undergrad @HUST",
    allPosts: "All posts",
    recentWriting: "Writing",
    archiveLabel: "Archive",
    footerWechat: "WeChat",
    footerCopied: "Copied",
    footerEmail: "Email",
    footerTutoring: "Tutoring",
    postsTitle: "Posts",
    postsSubtitle: (n: number) => `${n} entries, sorted chronologically.`,
    searchPlaceholder: "Search…",
    searchAria: "Search posts",
    clearSearch: "Clear search",
    emptyPosts: "No matching posts found.",
    resetFilters: "Reset filters",
    noPosts: "No posts published yet.",
    postNotFoundTitle: "Post not found",
    postNotFoundDesc: (slug: string) =>
      `No entry matches “${slug}”. It may have been moved or removed.`,
    backToPosts: "Back to posts",
    backHome: "Home",
    viewLink: "View",
    newerPost: "Newer",
    olderPost: "Older",
    notFoundTitle: "Page not found",
    notFoundDesc: "Nothing lives at this address. Head back home or browse the archive.",
    notFoundPosts: "Archive",
    notFoundTutoring: "Tutoring",
    linksTitle: "Links",
    linksSubtitle: "A small shelf of friends and personal corners on the web.",
    linksEmpty: "No links added yet.",
  },
} as const;
