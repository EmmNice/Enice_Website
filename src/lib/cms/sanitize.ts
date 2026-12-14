const ALLOWED_TAGS: Record<string, string> = {
  strong: "strong",
  b: "strong",
  em: "em",
  i: "em",
  code: "code",
  a: "a",
  br: "br",
  s: "s",
  strike: "s",
  del: "s",
  sup: "sup",
  sub: "sub",
};

const VOID_TAGS = new Set(["br"]);

const DROP_CONTENT_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "noscript",
  "svg",
  "math",
  "template",
  "link",
  "meta",
  "base",
  "form",
  "input",
  "button",
  "textarea",
  "select",
]);

const SAFE_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"]);

const MAX_INLINE_LENGTH = 200_000;

const MAX_NESTING = 8;

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeTextRun(value: string): string {
  return value
    .replace(/&(?!(?:[a-zA-Z][a-zA-Z0-9]{1,31}|#\d{1,7}|#[xX][0-9a-fA-F]{1,6});)/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function sanitizeUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 4096) return null;

  const cleaned = trimmed.replace(/[\u0000-\u001F\u007F]/g, "");
  if (!cleaned) return null;

  if (/^[/#?]/.test(cleaned)) {
    if (cleaned.startsWith("//")) {
      try {
        const url = new URL(`https:${cleaned}`);
        return SAFE_PROTOCOLS.has(url.protocol) ? url.toString() : null;
      } catch {
        return null;
      }
    }
    return cleaned;
  }

  if (!cleaned.includes(":")) return cleaned;

  try {
    const url = new URL(cleaned);
    return SAFE_PROTOCOLS.has(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

export function sanitizeUrlOrEmpty(value: unknown): string {
  return sanitizeUrl(value) ?? "";
}

function extractHref(rawAttributes: string): string | null {
  const match = /(?:^|\s)href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i.exec(rawAttributes);
  if (!match) return null;
  const raw = match[1] ?? match[2] ?? match[3] ?? "";
  return decodeEntities(raw);
}

function decodeEntities(value: string): string {
  return value
    .replace(/&#x([0-9a-fA-F]{1,6});?/g, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/&#(\d{1,7});?/g, (_, dec: string) => String.fromCodePoint(Number.parseInt(dec, 10)))
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&");
}

export function sanitizeInlineHtml(input: unknown): string {
  if (typeof input !== "string" || !input) return "";

  const source = input.length > MAX_INLINE_LENGTH ? input.slice(0, MAX_INLINE_LENGTH) : input;

  const out: string[] = [];
  const stack: string[] = [];
  const tokenPattern =
    /<!--[\s\S]*?(?:-->|$)|<!\[CDATA\[[\s\S]*?\]\]>|<\/?([a-zA-Z][\w:-]*)([^>]*)>/g;

  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenPattern.exec(source)) !== null) {
    if (match.index > cursor) {
      out.push(escapeTextRun(source.slice(cursor, match.index)));
    }
    cursor = match.index + match[0].length;

    const tagName = match[1]?.toLowerCase();
    if (!tagName) continue;

    const isClosing = match[0].startsWith("</");

    if (!isClosing && DROP_CONTENT_TAGS.has(tagName)) {
      const closePattern = new RegExp(`</\\s*${tagName}\\s*>`, "i");
      const rest = source.slice(cursor);
      const closeMatch = closePattern.exec(rest);
      cursor = closeMatch ? cursor + closeMatch.index + closeMatch[0].length : source.length;
      tokenPattern.lastIndex = cursor;
      continue;
    }
    if (isClosing && DROP_CONTENT_TAGS.has(tagName)) continue;

    const canonical = ALLOWED_TAGS[tagName];
    if (!canonical) continue;

    if (VOID_TAGS.has(canonical)) {
      if (!isClosing) out.push(`<${canonical}>`);
      continue;
    }

    if (isClosing) {
      const depth = stack.lastIndexOf(canonical);
      if (depth === -1) continue;
      while (stack.length > depth) {
        out.push(`</${stack.pop()}>`);
      }
      continue;
    }

    if (stack.length >= MAX_NESTING) continue;

    if (canonical === "a") {
      const href = sanitizeUrl(extractHref(match[2] ?? ""));
      if (!href) continue;
      const external = /^https?:/i.test(href) && !href.includes("enicehq.com");
      const attributes = external
        ? ` href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer nofollow"`
        : ` href="${escapeHtml(href)}"`;
      out.push(`<a${attributes}>`);
      stack.push("a");
      continue;
    }

    out.push(`<${canonical}>`);
    stack.push(canonical);
  }

  if (cursor < source.length) out.push(escapeTextRun(source.slice(cursor)));

  while (stack.length > 0) out.push(`</${stack.pop()}>`);

  return out.join("");
}

export function inlineHtmlToText(input: unknown): string {
  if (typeof input !== "string" || !input) return "";
  return decodeEntities(
    input
      .replace(/<\s*br\s*\/?>/gi, " ")
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " "),
  ).trim();
}

export function sanitizeText(value: unknown, maxLength = 300): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function sanitizeMultilineText(value: unknown, maxLength = 5_000): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+$/gm, "")
    .trim()
    .slice(0, maxLength);
}
