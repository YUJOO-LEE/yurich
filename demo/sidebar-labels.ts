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
    'commands-and-state': 'Comandos e controles',
  },
  ja: {
    'save-and-restore-html': 'HTML 送信と下書き',
    serializers: '他の要素をシリアライズ',
  },
  id: {
    'save-and-restore-html': 'HTML dan draf',
    'react-components': 'Tampilkan bidang edit',
    'commands-and-state': 'Perintah dan kontrol',
  },
  de: {
    'save-and-restore-html': 'HTML und Entwürfe',
    history: 'Rückgängig / Wiederholen',
    'commands-and-state': 'Befehle und Status',
    'editor-instance': 'Dokument & Verlauf',
    serializers: 'Andere Elemente serialisieren',
  },
  ru: {
    'save-and-restore-html': 'HTML и черновики',
    'react-state': 'Состояние в React',
    'react-components': 'Поле редактирования',
    'commands-and-state': 'Команды и состояние',
    'editor-instance': 'Чтение, замена, отмена',
  },
  fr: {
    'save-and-restore-html': 'HTML et brouillons',
    mark: 'Créer un format en ligne',
    'commands-and-state': 'Commandes et état',
  },
};
