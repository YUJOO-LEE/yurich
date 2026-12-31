let characters: Intl.Segmenter | undefined;
let words: Intl.Segmenter | undefined;

// A finite limit requests the UTF-16 offset at that grapheme boundary.
export const measureCharacters = (text: string, limit = Infinity): number => {
  // ASCII, NBSP and precomposed Hangul alone have one code unit per grapheme.
  if (!/[^\0\n\t -~\u00a0\uac00-\ud7a3]/.test(text) && (limit === Infinity || !text.includes('\0'))) {
    return Math.min(text.replaceAll('\0', '').length, limit);
  }
  let count = 0;
  // A NUL separates text runs across an image without consuming a character.
  for (const { index } of (characters ??= new Intl.Segmenter()).segment(text)) {
    if (text[index] !== '\0' && count++ >= limit) return index;
  }
  return limit === Infinity ? count : text.length;
};

export const wordCount = (text: string): number => {
  const segmenter = words ??= new Intl.Segmenter(undefined, { granularity: 'word' });
  let count = 0;
  for (const { segment } of segmenter.segment(text)) if (/[\p{L}\p{N}]/u.test(segment)) count++;
  return count;
};
