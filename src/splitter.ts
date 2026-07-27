/**
 * Split large text into overlapping chunks.
 *
 * Example:
 * chunkSize = 1000
 * overlap = 200
 *
 * Chunk 1 : 0 ------1000
 * Chunk 2 :       800------1800
 * Chunk 3 :             1600------2600
 */

export function splitText(
  text: string,
  chunkSize = 1000,
  overlap = 200
): string[] {
  const chunks: string[] = [];

  if (!text.trim()) {
    return chunks;
  }

  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);

    const chunk = text.slice(start, end).trim();

    if (chunk.length > 0) {
      chunks.push(chunk);
    }

    if (end === text.length) {
      break;
    }

    start += chunkSize - overlap;
  }

  return chunks;
}