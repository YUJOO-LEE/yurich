import type { CommandFn, Extension } from './types';

export function lookup(extensions: Extension[], key: string, field: 'commands'): CommandFn | undefined;
export function lookup(extensions: Extension[], key: string, field: 'keyboardShortcuts'): string | undefined;
export function lookup(extensions: Extension[], key: string): Extension | undefined;
export function lookup(extensions: Extension[], key: string, field?: 'commands' | 'keyboardShortcuts') {
  // State queries prefer the command owner, then fall back to the extension name.
  let named: Extension | undefined;
  for (const ext of extensions) {
    if (!field && !ext.isActive) continue;
    const map = ext[field ?? 'commands'];
    if (map && Object.hasOwnProperty.call(map, key) && map[key]) return field ? map[key] : ext;
    if (!field && !named && ext.name === key) named = ext;
  }
  return named;
}
