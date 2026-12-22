let characters: Intl.Segmenter | undefined;
let words: Intl.Segmenter | undefined;

// A finite limit requests the UTF-16 offset at that grapheme boundary.
export const measureCharacters = (text: string, limit = Infinity): number => {
  // ASCII, NBSP and precomposed Hangul alone have one code unit per grapheme.
  if (!/[^\n\t -~\u00a0\uac00-\ud7a3]/.test(text)) return Math.min(text.length, limit);
  let count = 0;
  for (const { index } of (characters ??= new Intl.Segmenter()).segment(text)) {
    if (count++ >= limit) return index;
  }
  return limit === Infinity ? count : text.length;
};

export const characterCount = (text: string): number => measureCharacters(text);

export const wordCount = (text: string): number => {
  const segmenter = words ??= new Intl.Segmenter(undefined, { granularity: 'word' });
  let count = 0;
  for (const { segment } of segmenter.segment(text)) if (/[\p{L}\p{N}]/u.test(segment)) count++;
  return count;
};
