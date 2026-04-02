/**
 * Clean raw tweet text for ML use:
 * - Remove URLs
 * - Normalize whitespace
 * - Keep emoji (useful for sentiment)
 */
export function cleanText(raw: string): string {
  return raw
    .replace(/https?:\/\/\S+/g, "") // remove URLs
    .replace(/\s+/g, " ")           // normalize whitespace
    .trim()
    .toLowerCase()
}

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}
