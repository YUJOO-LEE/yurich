import type { CommandFn, Extension } from './types';

const ownEntry = <T>(entries: Record<string, T> | undefined, key: string): T | undefined =>
  entries && Object.prototype.hasOwnProperty.call(entries, key) ? entries[key] : undefined;

export const findCommand = (extensions: Extension[], name: string): CommandFn | undefined => {
  for (const extension of extensions) {
    const command = ownEntry(extension.commands, name);
    if (command) return command;
  }
};

export const findStateExtension = (extensions: Extension[], name: string): Extension | undefined => {
  let named: Extension | undefined;
  for (const extension of extensions) {
    if (!extension.isActive) continue;
    if (ownEntry(extension.commands, name)) return extension;
    if (!named && extension.name === name) named = extension;
  }
  return named;
};

export const resolveShortcut = (extensions: Extension[], key: string): string | undefined => {
  for (const extension of extensions) {
    const command = ownEntry(extension.keyboardShortcuts, key);
    if (command) return command;
  }
};
