import type { Locale } from '../locales';

export const sidebarLabels: Partial<Record<Locale, Record<string, string>>> = {
  en: { 'save-and-restore-html': 'HTML forms and drafts' },
  hi: { 'save-and-restore-html': 'HTML और ड्राफ़्ट' },
  'pt-br': {
    'save-and-restore-html': 'HTML e rascunhos',
    'html-and-json': 'Exportar HTML e JSON',
    mark: 'Criar formato em linha',
  },
  ja: {
    'save-and-restore-html': 'HTML 送信と下書き',
    reference: '拡張フィールド一覧',
  },
  id: { 'save-and-restore-html': 'HTML dan draf' },
  de: {
    'save-and-restore-html': 'HTML und Entwürfe',
    history: 'Änderungsverlauf',
    'html-and-json': 'HTML- und JSON-Export',
    'react-state': 'Zustand in React',
  },
  ru: {
    'save-and-restore-html': 'HTML и черновики',
    'editing-and-history': 'Правки и история',
    'react-state': 'Состояние в React',
    mark: 'Строчный формат',
  },
  fr: {
    'save-and-restore-html': 'HTML et brouillons',
    'html-and-json': 'Export HTML et JSON',
    mark: 'Créer un format en ligne',
  },
};
