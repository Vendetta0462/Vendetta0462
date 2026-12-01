import katex from "katex";

export type Locale = "en" | "es";

export interface LocalizedText {
  en: string;
  es?: string;
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Renders plain text with inline LaTeX math ($...$) via KaTeX at build time.
 * Escapes all non-math HTML to prevent accidental markup injection.
 */
export function renderMathHtml(input: string): string {
  const parts = input.split(/(\$[^$]+\$)/g);
  return parts
    .map((part) => {
      if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
        const expr = part.slice(1, -1);
        return katex.renderToString(expr, {
          throwOnError: false,
          strict: false,
          output: "htmlAndMathml",
        });
      }
      return escapeHtml(part).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    })
    .join("");
}

/**
 * Produces plain ASCII/Unicode text for meta descriptions, JSON-LD, and BibTeX.
 */
export function stripMathMarkup(input: string): string {
  return input
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\$\\beta\\beta\$/g, "ββ")
    .replace(/\$\^\{(\d+)\}\\text\{([A-Za-z]+)\}\$/g, "$1$2")
    .replace(/\$([^$]+)\$/g, "$1")
    .replace(/\\text\{([^}]+)\}/g, "$1");
}
