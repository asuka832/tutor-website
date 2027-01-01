import type { BlogPostBlock } from "@/lib/blog-content";

const IMAGE_LINE_RE =
  /^!\[([^\]]*)\]\(\s*(?:<([^>]+)>|([^\s)]+))(?:\s+(?:"([^"]*)"|'([^']*)'))?\s*\)$/;

export function sanitizeImageUrl(raw: string): string | null {
  const url = raw.trim();
  if (!url) return null;
  if (url.startsWith("/") && !url.startsWith("//")) {
    return url;
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return url;
    }
  } catch {
    return null;
  }
  return null;
}

function parseStandaloneImageLine(
  trimmed: string,
): Extract<BlogPostBlock, { type: "image" }> | null {
  const match = trimmed.match(IMAGE_LINE_RE);
  if (!match) return null;
  const src = sanitizeImageUrl(match[2] ?? match[3] ?? "");
  if (!src) return null;
  const alt = (match[1] ?? "").trim();
  const caption = (match[4] ?? match[5])?.trim() || undefined;
  return {
    type: "image",
    src,
    alt,
    ...(caption ? { caption } : {}),
  };
}

/**
 * Lightweight Markdown -> BlogPostBlock[] parser for mobile-friendly authoring.
 * Supports:
 *   - `#` / `##` / `###` headings
 *   - `>` blockquotes and `> [!NOTE] Title` callouts
 *   - `-` / `*` bullet lists
 *   - fenced ```lang code blocks
 *   - standalone `![alt](url "caption")` images
 *   - blank-line separated paragraphs
 */
export function parseMarkdownToBlocks(markdown: string): BlogPostBlock[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: BlogPostBlock[] = [];

  let i = 0;
  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const language = trimmed.slice(3).trim() || undefined;
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1; // consume closing ```
      blocks.push({
        type: "code",
        language,
        content: codeLines.join("\n"),
      });
      continue;
    }

    // Heading (#, ##, ###)
    const headingMatch = trimmed.match(/^#{1,3}\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: "heading",
        text: headingMatch[1].trim(),
      });
      i += 1;
      continue;
    }

    // Standalone image
    const imageBlock = parseStandaloneImageLine(trimmed);
    if (imageBlock) {
      blocks.push(imageBlock);
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      const note = quoteLines[0].match(/^\[!NOTE\](?:\s+(.*))?$/i);
      if (note) {
        blocks.push({
          type: "callout",
          title: note[1]?.trim(),
          body: quoteLines.slice(1).join(" ").trim(),
        });
      } else {
        blocks.push({ type: "quote", text: quoteLines.join(" ").trim() });
      }
      continue;
    }

    // Unordered list (- or *)
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*+]\s+/, "").trim());
        i += 1;
      }
      blocks.push({
        type: "list",
        items,
      });
      continue;
    }

    // Paragraph (collect contiguous plain lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const t = lines[i].trim();
      if (
        !t ||
        t.startsWith("```") ||
        /^#{1,3}\s+/.test(t) ||
        t.startsWith(">") ||
        /^[-*+]\s+/.test(t) ||
        parseStandaloneImageLine(t) !== null
      ) {
        break;
      }
      paraLines.push(t);
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({
        type: "paragraph",
        text: paraLines.join(" "),
      });
    }
  }

  return blocks;
}

export function estimateReadingTime(markdown: string): string {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/[#>*`_\-[\]()]/g, " ")
    .trim();
  // Count CJK characters + English words
  const cjkCount = (plain.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const wordCount = plain
    .replace(/[\u4e00-\u9fff]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(cjkCount / 320 + wordCount / 200));
  return `${minutes} 分钟`;
}

export function extractSummary(markdown: string, maxLen = 72): string {
  const blocks = parseMarkdownToBlocks(markdown);
  const firstPara = blocks.find((b) => b.type === "paragraph");
  const fallback = markdown.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1").trim();
  const text = firstPara && firstPara.type === "paragraph" ? firstPara.text : fallback;
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen).trim()}…`;
}

export function makeSlug(rawInput: string | undefined, dateStr: string): string {
  const ascii = (rawInput ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 48);

  if (ascii && ascii.length >= 2) {
    return ascii;
  }
  const compactDate = dateStr.replace(/[^0-9]/g, "").slice(0, 8) || "post";
  const rand = Math.random().toString(36).slice(2, 6);
  return `note-${compactDate}-${rand}`;
}
