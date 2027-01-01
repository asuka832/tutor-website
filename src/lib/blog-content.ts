export type BlogCategory = string;

export type BlogVisibility = "public" | "private";

export type BlogPostBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "quote"; text: string; cite?: string }
  | { type: "list"; items: string[] }
  | { type: "callout"; title?: string; body: string }
  | { type: "code"; language?: string; content: string }
  | { type: "math"; content: string }
  | { type: "image"; src: string; alt: string; caption?: string };

export type BlogPost = {
  slug: string;
  title: string;
  date: string;
  year: string;
  monthDay: string;
  category: BlogCategory;
  visibility?: BlogVisibility;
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

export type BlogPostSummary = Omit<BlogPost, "blocks">;
export type BlogPostRecord = Omit<BlogPostSummary, "year" | "monthDay"> & {
  markdown: string;
  createdAt: string;
  updatedAt: string;
};

type PostLink = Pick<BlogPost, "slug" | "title">;
export type BlogArticle = {
  post: BlogPost;
  prev: PostLink | null;
  next: PostLink | null;
};

export const DEFAULT_BLOG_CATEGORIES: readonly BlogCategory[] = [
  "生活随笔",
  "讲题笔记",
  "生信与代码",
] as const;

export const blogIdentity = {
  handle: "Major",
  name: "Major",
  tagline: "写代码、讲题目、记日常。",
  location: "武汉 · 华中科技大学",
} as const;
