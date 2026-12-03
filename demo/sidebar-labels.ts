import type { Locale } from './locales';

export const sidebarLabels: Partial<Record<Locale, Record<string, string>>> = {
  en: {
    'save-and-restore-html': 'HTML forms and drafts',
    'commands-and-state': 'Commands and state',
  },
  ko: { 'commands-and-state': '서식 명령과 상태' },
  hi: { 'save-and-restore-html': 'HTML और ड्राफ़्ट' },
  'pt-br': {
    'save-and-restore-html': 'HTML e rascunhos',
    'html-and-json': 'Exportar HTML e JSON',
    mark: 'Criar formato em linha',
    'commands-and-state': 'Comandos e controles',
  },
  ja: {
    'save-and-restore-html': 'HTML 送信と下書き',
    reference: '拡張フィールド一覧',
    serializers: '他の要素をシリアライズ',
  },
  id: {
    'save-and-restore-html': 'HTML dan draf',
    'react-components': 'Tampilkan bidang edit',
    'commands-and-state': 'Perintah dan kontrol',
  },
  de: {
    'save-and-restore-html': 'HTML und Entwürfe',
    history: 'Änderungsverlauf',
    'html-and-json': 'HTML- und JSON-Export',
    'react-state': 'Zustand in React',
    'commands-and-state': 'Befehle und Status',
    'editor-instance': 'Dokument & Verlauf',
    serializers: 'Elemente serialisieren',
  },
  ru: {
    'save-and-restore-html': 'HTML и черновики',
    'editing-and-history': 'Правки и история',
    'react-state': 'Состояние в React',
    mark: 'Строчный формат',
    'react-components': 'Поле редактирования',
    'commands-and-state': 'Команды и состояние',
    'editor-instance': 'Чтение, замена, отмена',
  },
  fr: {
    'save-and-restore-html': 'HTML et brouillons',
    'html-and-json': 'Export HTML et JSON',
    mark: 'Créer un format en ligne',
    'commands-and-state': 'Commandes et état',
  },
};
