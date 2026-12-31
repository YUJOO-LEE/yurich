import type { Locale } from '../locales';

type ArticleLabels = {
  body: string;
  toolbar: string;
  bold: string;
  submit: string;
};

type DraftLabels = {
  draft: string;
  savedHTML: string;
  save: string;
  restore: string;
  remove: string;
  empty: string;
  saved: string;
  restored: string;
  removed: string;
  unsaved: string;
  unavailable: string;
};

export const articleLabels: Record<Locale, ArticleLabels> = {
  en: { body: 'Article', toolbar: 'Formatting', bold: 'Bold', submit: 'Submit article' },
  ko: { body: '게시글 본문', toolbar: '서식 도구', bold: '굵게', submit: '게시글 제출' },
  hi: { body: 'लेख की सामग्री', toolbar: 'फ़ॉर्मैटिंग', bold: 'बोल्ड', submit: 'लेख जमा करें' },
  'zh-cn': { body: '文章正文', toolbar: '格式工具栏', bold: '加粗', submit: '提交文章' },
  'pt-br': { body: 'Corpo do artigo', toolbar: 'Formatação', bold: 'Negrito', submit: 'Enviar artigo' },
  ja: { body: '記事の本文', toolbar: '書式設定', bold: '太字', submit: '記事を送信' },
  id: { body: 'Isi artikel', toolbar: 'Pemformatan', bold: 'Tebal', submit: 'Kirim artikel' },
  de: { body: 'Artikeltext', toolbar: 'Formatierung', bold: 'Fett', submit: 'Artikel absenden' },
  ru: { body: 'Текст статьи', toolbar: 'Форматирование', bold: 'Полужирный', submit: 'Отправить статью' },
  fr: { body: 'Texte de l’article', toolbar: 'Mise en forme', bold: 'Gras', submit: 'Envoyer l’article' },
};

export const articleSamples = {
  en: { before: 'The toolbar audition is on ', selection: 'Friday', after: '.' },
  ko: { before: '툴바 오디션은 ', selection: '금요일', after: '에 열립니다.' },
  hi: { before: 'टूलबार का ऑडिशन ', selection: 'शुक्रवार', after: ' को है।' },
  'zh-cn': { before: '工具栏试镜定在', selection: '周五', after: '。' },
  'pt-br': { before: 'O teste da barra de ferramentas ficou para ', selection: 'sexta-feira', after: '.' },
  ja: { before: 'ツールバーのオーディションは', selection: '金曜日', after: 'です。' },
  id: { before: 'Audisi toolbar digelar hari ', selection: 'Jumat', after: '.' },
  de: { before: 'Das Vorsprechen der Werkzeugleiste findet am ', selection: 'Freitag', after: ' statt.' },
  ru: { before: 'Прослушивание для панели инструментов назначено на ', selection: 'пятницу', after: '.' },
  fr: { before: 'La barre d’outils passe son audition ', selection: 'vendredi', after: '.' },
} satisfies Record<Locale, { before: string; selection: string; after: string }>;

export const draftLabels: Record<Locale, DraftLabels> = {
  en: {
    draft: 'Current draft', savedHTML: 'Saved HTML', save: 'Save draft', restore: 'Load saved draft',
    empty: 'No saved draft.', saved: 'Draft saved in this browser.', restored: 'Saved draft loaded.',
    remove: 'Delete saved draft', removed: 'Saved draft deleted.',
    unsaved: 'The current draft differs from the saved version.', unavailable: 'This browser could not access draft storage.',
  },
  ko: {
    draft: '편집 중인 초안', savedHTML: '저장된 HTML', save: '초안 저장', restore: '저장한 초안 불러오기',
    empty: '저장된 초안이 없습니다.', saved: '이 브라우저에 초안을 저장했습니다.', restored: '저장한 초안을 불러왔습니다.',
    remove: '저장한 초안 삭제', removed: '저장한 초안을 삭제했습니다.',
    unsaved: '편집 중인 초안이 저장본과 다릅니다.', unavailable: '이 브라우저에서 초안 저장소에 접근할 수 없습니다.',
  },
  hi: {
    draft: 'वर्तमान ड्राफ़्ट', savedHTML: 'सेव किया गया HTML', save: 'ड्राफ़्ट सेव करें', restore: 'सेव किया गया ड्राफ़्ट खोलें',
    empty: 'कोई ड्राफ़्ट सेव नहीं है।', saved: 'ड्राफ़्ट इस ब्राउज़र में सेव हो गया।', restored: 'सेव किया गया ड्राफ़्ट खुल गया।',
    remove: 'सेव किया गया ड्राफ़्ट हटाएँ', removed: 'सेव किया गया ड्राफ़्ट हटा दिया गया।',
    unsaved: 'वर्तमान ड्राफ़्ट सेव किए गए ड्राफ़्ट से अलग है।', unavailable: 'यह ब्राउज़र ड्राफ़्ट स्टोरेज तक नहीं पहुँच सका।',
  },
  'zh-cn': {
    draft: '当前草稿', savedHTML: '已保存的 HTML', save: '保存草稿', restore: '载入已保存的草稿',
    empty: '没有已保存的草稿。', saved: '草稿已保存到此浏览器。', restored: '已载入保存的草稿。',
    remove: '删除已保存的草稿', removed: '已删除保存的草稿。',
    unsaved: '当前草稿与已保存的版本不同。', unavailable: '此浏览器无法访问草稿存储。',
  },
  'pt-br': {
    draft: 'Rascunho atual', savedHTML: 'HTML salvo', save: 'Salvar rascunho', restore: 'Carregar rascunho salvo',
    empty: 'Nenhum rascunho salvo.', saved: 'Rascunho salvo neste navegador.', restored: 'Rascunho salvo carregado.',
    remove: 'Excluir rascunho salvo', removed: 'Rascunho salvo excluído.',
    unsaved: 'O rascunho atual é diferente da versão salva.', unavailable: 'Este navegador não conseguiu acessar o armazenamento de rascunhos.',
  },
  ja: {
    draft: '編集中の下書き', savedHTML: '保存済みの HTML', save: '下書きを保存', restore: '保存した下書きを読み込む',
    empty: '保存済みの下書きはありません。', saved: 'このブラウザーに下書きを保存しました。', restored: '保存した下書きを読み込みました。',
    remove: '保存した下書きを削除', removed: '保存した下書きを削除しました。',
    unsaved: '編集中の下書きは保存済みの内容と異なります。', unavailable: 'このブラウザーの下書き保存領域にアクセスできません。',
  },
  id: {
    draft: 'Draf saat ini', savedHTML: 'HTML tersimpan', save: 'Simpan draf', restore: 'Muat draf tersimpan',
    empty: 'Tidak ada draf tersimpan.', saved: 'Draf disimpan di browser ini.', restored: 'Draf tersimpan telah dimuat.',
    remove: 'Hapus draf tersimpan', removed: 'Draf tersimpan telah dihapus.',
    unsaved: 'Draf saat ini berbeda dari versi tersimpan.', unavailable: 'Browser ini tidak dapat mengakses penyimpanan draf.',
  },
  de: {
    draft: 'Aktueller Entwurf', savedHTML: 'Gespeichertes HTML', save: 'Entwurf speichern', restore: 'Gespeicherten Entwurf laden',
    empty: 'Kein Entwurf gespeichert.', saved: 'Der Entwurf wurde in diesem Browser gespeichert.', restored: 'Der gespeicherte Entwurf wurde geladen.',
    remove: 'Gespeicherten Entwurf löschen', removed: 'Der gespeicherte Entwurf wurde gelöscht.',
    unsaved: 'Der aktuelle Entwurf weicht vom gespeicherten Stand ab.', unavailable: 'Dieser Browser konnte nicht auf den Entwurfsspeicher zugreifen.',
  },
  ru: {
    draft: 'Текущий черновик', savedHTML: 'Сохранённый HTML', save: 'Сохранить черновик', restore: 'Загрузить сохранённый черновик',
    empty: 'Нет сохранённого черновика.', saved: 'Черновик сохранён в этом браузере.', restored: 'Сохранённый черновик загружен.',
    remove: 'Удалить сохранённый черновик', removed: 'Сохранённый черновик удалён.',
    unsaved: 'Текущий черновик отличается от сохранённой версии.', unavailable: 'Браузер не смог получить доступ к хранилищу черновиков.',
  },
  fr: {
    draft: 'Brouillon en cours', savedHTML: 'HTML enregistré', save: 'Enregistrer le brouillon', restore: 'Charger le brouillon enregistré',
    empty: 'Aucun brouillon enregistré.', saved: 'Le brouillon a été enregistré dans ce navigateur.', restored: 'Le brouillon enregistré a été chargé.',
    remove: 'Supprimer le brouillon enregistré', removed: 'Le brouillon enregistré a été supprimé.',
    unsaved: 'Le brouillon en cours diffère de la version enregistrée.', unavailable: 'Ce navigateur n’a pas pu accéder au stockage des brouillons.',
  },
};
