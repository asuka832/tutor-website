import { useEffect, useState } from "react";
import { blogPosts as STATIC_BLOG_POSTS, type BlogPost } from "@/lib/blog-content";

let cachedPosts: BlogPost[] | null = null;

export function invalidateBlogPostsCache() {
  cachedPosts = null;
}

export function useBlogPosts(): { posts: readonly BlogPost[]; loading: boolean } {
  const [posts, setPosts] = useState<readonly BlogPost[]>(
    () => cachedPosts ?? STATIC_BLOG_POSTS,
  );
  const [loading, setLoading] = useState(!cachedPosts);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/blog/posts", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { posts?: BlogPost[] } | null) => {
        if (cancelled || !data?.posts) return;
        cachedPosts = data.posts;
        setPosts(data.posts);
      })
      .catch(() => {
        /* keep static fallback */
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { posts, loading };
}
