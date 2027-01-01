import { createIsomorphicFn } from "@tanstack/react-start";
import type { BlogArticle, BlogPostSummary } from "@/lib/blog-content";
import type { BlogLink } from "@/lib/blog-links";
import { getFallbackDailyQuote, type DailyQuote } from "@/lib/daily-quote";

// Direct D1 reads during SSR, the same reads through the public API on navigation.
export const loadBlogIndex = createIsomorphicFn()
  .server(async () => {
    const { getRequest } = await import("@tanstack/react-start/server");
    const { listBlogIndex } = await import("@/lib/blog-store.server");
    const { verifyViewerRequest } = await import("@/lib/blog-viewer-auth.server");
    const request = getRequest();
    const includePrivate = await verifyViewerRequest(request);
    return listBlogIndex(request, includePrivate);
  })
  .client(async (): Promise<BlogPostSummary[]> => {
    const response = await fetch("/api/blog/posts?view=index", { cache: "no-store" });
    if (!response.ok) throw new Error("加载文章列表失败，请刷新重试。");
    return (await response.json()).posts;
  });

export const loadBlogArticle = createIsomorphicFn()
  .server(async (slug: string) => {
    const { getRequest } = await import("@tanstack/react-start/server");
    const { getBlogArticle } = await import("@/lib/blog-store.server");
    const { verifyViewerRequest } = await import("@/lib/blog-viewer-auth.server");
    const request = getRequest();
    const includePrivate = await verifyViewerRequest(request);
    return getBlogArticle(slug, request, includePrivate);
  })
  .client(async (slug: string): Promise<BlogArticle | null> => {
    const response = await fetch(`/api/blog/posts/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error("加载文章失败，请刷新重试。");
    return response.json();
  });

export const loadDailyQuote = createIsomorphicFn()
  .server(async (): Promise<DailyQuote> => {
    const { getDailyQuote } = await import("@/lib/daily-quote.server");
    return getDailyQuote();
  })
  .client(async (): Promise<DailyQuote> => {
    try {
      const response = await fetch("/api/daily-quote", { cache: "no-store" });
      if (!response.ok) return getFallbackDailyQuote();
      return (await response.json()) as DailyQuote;
    } catch {
      return getFallbackDailyQuote();
    }
  });

export const loadBlogLinks = createIsomorphicFn()
  .server(async (): Promise<BlogLink[]> => {
    const { getRequest } = await import("@tanstack/react-start/server");
    const { listBlogLinks } = await import("@/lib/blog-links.server");
    return listBlogLinks(getRequest());
  })
  .client(async (): Promise<BlogLink[]> => {
    const response = await fetch("/api/blog/links", { cache: "no-store" });
    if (!response.ok) throw new Error("加载友链失败，请刷新重试。");
    return (await response.json()).links;
  });
