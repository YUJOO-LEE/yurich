let isMac: boolean | undefined;

export const parseKeyEvent = (e: KeyboardEvent): string => {
  isMac ??= /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
  const parts: string[] = [];

  if (isMac ? e.metaKey : e.ctrlKey) parts.push('Mod');
  if (e.shiftKey) parts.push('Shift');
  if (e.altKey) parts.push('Alt');
  if (!/^(Control|Shift|Alt|Meta)$/.test(e.key)) {
    parts.push(e.key.length === 1 ? e.key.toUpperCase() : e.key);
  }

  return parts.join('+');
};
