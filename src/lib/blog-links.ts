export interface BlogLink {
  id: string;
  name: string;
  url: string;
  description: string;
  avatarUrl: string | null;
  sortOrder: number;
  createdAt: string;
}

const segmenter =
  typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;

// Keep combined characters and emoji intact in both graph and card initials.
export function splitLinkName(value: string): string[] {
  const name = value.trim();
  return segmenter
    ? Array.from(segmenter.segment(name), ({ segment }) => segment)
    : Array.from(name);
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
