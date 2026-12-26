/**
 * Font size that keeps the longest word of a title on one line. Letters in the display font are
 * about 1em wide, tracking included. The parent needs `[container-type:inline-size]`.
 */
export function fitTitle(title: string, size: string) {
  const longest = Math.max(1, ...title.split(/\s+/).map((word) => word.length))
  return { fontSize: `min(${size}, ${(100 / (longest * 1.02)).toFixed(2)}cqw)` }
}
