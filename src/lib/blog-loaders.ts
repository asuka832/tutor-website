import { createIsomorphicFn } from "@tanstack/react-start";
import type { BlogArticle, BlogPostSummary } from "@/lib/blog-content";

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
