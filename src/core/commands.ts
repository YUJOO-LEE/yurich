import type { CommandFn, Extension } from './types';

const ownEntry = <T>(entries: Record<string, T> | undefined, key: string): T | undefined =>
  entries && Object.prototype.hasOwnProperty.call(entries, key) ? entries[key] : undefined;

export function lookup(extensions: Extension[], field: 'commands', key: string): CommandFn | undefined;
export function lookup(extensions: Extension[], field: 'keyboardShortcuts', key: string): string | undefined;
export function lookup(extensions: Extension[], field: 'commands' | 'keyboardShortcuts', key: string) {
  for (const extension of extensions) {
    const command = ownEntry<CommandFn | string>(extension[field], key);
    if (command) return command;
  }
}

export const findStateExtension = (extensions: Extension[], name: string): Extension | undefined => {
  let named: Extension | undefined;
  for (const extension of extensions) {
    if (!extension.isActive) continue;
    if (ownEntry(extension.commands, name)) return extension;
    if (!named && extension.name === name) named = extension;
  }
  return named;
};
