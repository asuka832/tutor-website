export interface BlogLink {
  id: string;
  name: string;
  url: string;
  description: string;
  avatarUrl: string | null;
  sortOrder: number;
  createdAt: string;
}

export function sanitizeBlogLinkUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}
