import type { BlogPostBlock } from "@/lib/blog-content";

const IMAGE_TOKEN_RE =
  /!\[([^\]]*)\]\(\s*(?:<([^>]+)>|([^\s)]+))(?:\s+(?:"([^"]*)"|'([^']*)'))?\s*\)/g;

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

type LineSegment =
  | { type: "text"; text: string }
  | Extract<BlogPostBlock, { type: "image" }>;

/**
 * Split a line that contains one or more valid Markdown images (standalone or inline)
 * into ordered text and image segments. Returns null if the line has no valid image.
 */
function splitLineWithImages(trimmed: string): LineSegment[] | null {
  if (!trimmed.includes("![")) return null;

  IMAGE_TOKEN_RE.lastIndex = 0;
  const segments: LineSegment[] = [];
  let cursor = 0;
  let foundValid = false;

  for (const match of trimmed.matchAll(IMAGE_TOKEN_RE)) {
    const index = match.index ?? 0;
    const src = sanitizeImageUrl(match[2] ?? match[3] ?? "");
    if (!src) continue;

    foundValid = true;
    const before = trimmed.slice(cursor, index).trim();
    if (before) segments.push({ type: "text", text: before });

    const alt = (match[1] ?? "").trim();
    const caption = (match[4] ?? match[5])?.trim() || undefined;
    segments.push({
      type: "image",
      src,
      alt,
      ...(caption ? { caption } : {}),
    });
    cursor = index + match[0].length;
  }

  if (!foundValid) return null;

  const after = trimmed.slice(cursor).trim();
  if (after) segments.push({ type: "text", text: after });
  return segments;
}

/**
 * Lightweight Markdown -> BlogPostBlock[] parser for mobile-friendly authoring.
 * Supports:
 *   - `#` / `##` / `###` headings
 *   - `>` blockquotes and `> [!NOTE] Title` callouts
 *   - `-` / `*` bullet lists
 *   - fenced ```lang code blocks
 *   - standalone & inline `![alt](url "caption")` images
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

    // Block math: single-line `$$ E = mc^2 $$` or multi-line `$$\n...\n$$`
    if (trimmed.startsWith("$$")) {
      const singleLineMatch = trimmed.match(/^\$\$([\s\S]+?)\$\$$/);
      if (singleLineMatch) {
        const content = singleLineMatch[1].trim();
        if (content) blocks.push({ type: "math", content });
        i += 1;
        continue;
      }
      const mathLines: string[] = [];
      const firstRest = trimmed.slice(2).trim();
      if (firstRest) mathLines.push(firstRest);
      i += 1;
      while (i < lines.length) {
        const line = lines[i];
        const t = line.trim();
        const closeIdx = t.indexOf("$$");
        if (closeIdx !== -1) {
          const beforeClose = t.slice(0, closeIdx).trim();
          if (beforeClose) mathLines.push(beforeClose);
          i += 1;
          break;
        }
        mathLines.push(line);
        i += 1;
      }
      const content = mathLines.join("\n").trim();
      if (content) blocks.push({ type: "math", content });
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

    // Standalone or inline image line
    const imageSegments = splitLineWithImages(trimmed);
    if (imageSegments) {
      for (const seg of imageSegments) {
        if (seg.type === "image") {
          blocks.push(seg);
        } else {
          blocks.push({ type: "paragraph", text: seg.text });
        }
      }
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
        t.startsWith("$$") ||
        /^#{1,3}\s+/.test(t) ||
        t.startsWith(">") ||
        /^[-*+]\s+/.test(t) ||
        splitLineWithImages(t) !== null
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

export type InlineMathSegment = { type: "text"; text: string } | { type: "math"; content: string };

/**
 * Tokenize inline LaTeX `$ ... $` within plain text while avoiding currency
 * false-positives (e.g. `$5 and $10`), respecting `\$` escapes and inline `` `code` ``.
 */
export function tokenizeInlineMath(input: string): InlineMathSegment[] {
  if (!input.includes("$")) return [{ type: "text", text: input }];

  const segments: InlineMathSegment[] = [];
  let textBuf = "";
  let i = 0;

  const flushText = () => {
    if (textBuf) {
      segments.push({ type: "text", text: textBuf });
      textBuf = "";
    }
  };

  while (i < input.length) {
    const ch = input[i];

    // Escaped dollar sign `\$` -> literal `$`
    if (ch === "\\" && input[i + 1] === "$") {
      textBuf += "$";
      i += 2;
      continue;
    }

    // Inline code span `` `...` `` -> pass through untouched
    if (ch === "`") {
      const closeTick = input.indexOf("`", i + 1);
      if (closeTick !== -1) {
        textBuf += input.slice(i, closeTick + 1);
        i = closeTick + 1;
        continue;
      }
      textBuf += ch;
      i += 1;
      continue;
    }

    // Potential inline math `$...$` (skip `$$`)
    if (ch === "$" && input[i + 1] !== "$") {
      const next = input[i + 1];
      // Standard pandoc-style boundary: opening `$` must not be followed by whitespace or end
      if (next && !/\s/.test(next)) {
        let j = i + 1;
        let foundClose = -1;
        while (j < input.length) {
          if (input[j] === "\\" && input[j + 1] === "$") {
            j += 2;
            continue;
          }
          if (input[j] === "`") {
            // Do not cross inline code span boundary
            break;
          }
          if (input[j] === "$") {
            const prev = input[j - 1];
            const after = input[j + 1];
            // Closing `$` must not be preceded by whitespace and not followed by a digit (avoids `$5 and $10`)
            if (prev && !/\s/.test(prev) && !(after && /\d/.test(after))) {
              foundClose = j;
            }
            break;
          }
          j += 1;
        }

        if (foundClose !== -1) {
          const expr = input.slice(i + 1, foundClose);
          // Single-line and non-empty; also avoid matching `$5` followed by `$` only if purely space/digits?
          // Wait: `$5 and $10` is already rejected because `prev` of second `$` is whitespace (` `).
          if (expr.length > 0) {
            flushText();
            segments.push({ type: "math", content: expr });
            i = foundClose + 1;
            continue;
          }
        }
      }
    }

    textBuf += ch;
    i += 1;
  }

  flushText();
  return segments;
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
