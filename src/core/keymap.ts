let isMac: boolean | undefined;

export const parseKeyEvent = (e: KeyboardEvent): string => {
  isMac ??= /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
  let shortcut = (isMac ? e.metaKey : e.ctrlKey) ? 'Mod+' : '';
  if (e.shiftKey) shortcut += 'Shift+';
  if (e.altKey) shortcut += 'Alt+';
  if (/^(Control|Shift|Alt|Meta)$/.test(e.key)) return shortcut.slice(0, -1);
  return shortcut + (e.key.length === 1 ? e.key.toUpperCase() : e.key);
};
