// Admin copy is rendered as plain text. Tags are removed, never injected.
const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&nbsp;": " "
};

export const toPlainParagraphs = (input?: string | null): string[] => {
  if (!input) return [];
  const withBreaks = input
    .replace(/<\s*(br|\/p|\/div|\/li|\/h[1-6])\s*\/?>/gi, "\n\n")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<[^>]*>/g, "");
  const decoded = withBreaks.replace(
    /&(amp|lt|gt|quot|#39|nbsp);/g,
    (m) => ENTITIES[m] ?? m
  );
  return decoded
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);
};
