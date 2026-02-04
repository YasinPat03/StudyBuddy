const DEFAULT_MAX_CHARS = 18000;

export const normalizeText = (text: string) =>
  text
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

export const chunkText = (text: string, maxChars = DEFAULT_MAX_CHARS) => {
  const normalized = normalizeText(text);
  const paragraphs = normalized.split(/\n+/);
  const chunks: string[] = [];
  let buffer = "";

  for (const paragraph of paragraphs) {
    const next = buffer ? `${buffer}\n${paragraph}` : paragraph;
    if (next.length > maxChars) {
      if (buffer) {
        chunks.push(buffer);
        buffer = paragraph;
      } else {
        chunks.push(paragraph.slice(0, maxChars));
        buffer = paragraph.slice(maxChars);
      }
    } else {
      buffer = next;
    }
  }

  if (buffer) {
    chunks.push(buffer);
  }

  return chunks;
};

export const truncateText = (text: string, maxChars = DEFAULT_MAX_CHARS) =>
  normalizeText(text).slice(0, maxChars);
