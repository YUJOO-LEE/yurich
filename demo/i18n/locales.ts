type LocaleCopy = {
  docsMenu: string;
  liveExample: string;
  exampleResult: string;
  output: string;
  previewLabel: string;
  codeLabel: string;
  setup: string;
  tryIt: string;
  behavior: string;
  lang: string;
  name: string;
  language: string;
  overview: string;
  api: string;
  home: string;
  features: string;
  extensions: string;
  skip: string;
  resources: string;
  contents: string;
  title: string;
  intro: string;
  demo: string;
  demoHint: string;
  noScript: string;
  copy: string;
  copied: string;
  copyFailed: string;
};

export const locales = {
  en: {
    docsMenu: 'Documentation', liveExample: 'Live example', exampleResult: 'Example result', output: 'Output',
    previewLabel: 'Preview', codeLabel: 'Code', setup: 'Add it to your editor', tryIt: 'Try it',
    behavior: 'Behavior to account for',
    overview: 'Overview',
    api: 'API Reference',
    lang: 'en', name: 'English', language: 'Language',
    home: 'Get started', features: 'Features', extensions: 'Custom extensions',
    skip: 'Skip to content', resources: 'Project resources', contents: 'On this page',
    title: 'Rich text editor for React',
    intro: 'Build a toolbar for your app. Yurich handles formatting and lets you save and load the document as HTML.',
    demo: 'Live demo', demoHint: 'Type or select text to try the toolbar.', noScript: 'Enable JavaScript to try the editor.',
    copy: 'Copy', copied: 'Copied', copyFailed: 'Copy failed. Select the text to copy it.',
  },
  ko: {
    docsMenu: '문서', liveExample: '실행 예제', exampleResult: '적용 결과', output: '출력', previewLabel: '미리보기',
    codeLabel: '코드', setup: '에디터에 추가하기', tryIt: '직접 확인하기', behavior: '동작 알아두기',
    overview: '소개',
    api: 'API 레퍼런스',
    lang: 'ko', name: '한국어', language: '언어',
    home: '시작하기', features: '기능', extensions: '커스텀 확장',
    skip: '본문으로 건너뛰기', resources: '프로젝트 링크', contents: '이 페이지에서',
    title: 'React용 리치 텍스트 에디터',
    intro: '앱에 맞는 툴바를 만들고, 편집한 문서를 HTML로 저장하고 불러올 수 있습니다.',
    demo: '라이브 데모', demoHint: '글자를 선택하고 툴바에서 서식을 바꿔 보세요.', noScript: '에디터를 사용하려면 JavaScript를 켜세요.',
    copy: '복사', copied: '복사됨', copyFailed: '복사하지 못했습니다. 내용을 선택해 복사해 주세요.',
  },
  hi: {
    docsMenu: 'दस्तावेज़', liveExample: 'लाइव उदाहरण', exampleResult: 'उदाहरण का परिणाम', output: 'आउटपुट',
    previewLabel: 'पूर्वावलोकन', codeLabel: 'कोड', setup: 'एडिटर में जोड़ें', tryIt: 'आज़माएँ',
    behavior: 'ध्यान देने योग्य व्यवहार',
    overview: 'परिचय',
    api: 'API रेफ़रेंस',
    lang: 'hi', name: 'हिन्दी', language: 'भाषा',
    home: 'शुरू करें', features: 'सुविधाएँ', extensions: 'कस्टम एक्सटेंशन',
    skip: 'मुख्य सामग्री पर जाएँ', resources: 'प्रोजेक्ट के लिंक', contents: 'इस पृष्ठ पर',
    title: 'React के लिए रिच टेक्स्ट एडिटर',
    intro: 'अपने ऐप के लिए टूलबार बनाएँ। Yurich टेक्स्ट को फ़ॉर्मैट करता है और दस्तावेज़ को HTML में सेव या लोड करने देता है।',
    demo: 'लाइव डेमो', demoHint: 'टूलबार आज़माने के लिए टेक्स्ट लिखें या चुनें।', noScript: 'एडिटर आज़माने के लिए JavaScript चालू करें।',
    copy: 'कॉपी करें', copied: 'कॉपी हो गया', copyFailed: 'कॉपी नहीं हो सका। टेक्स्ट चुनकर कॉपी करें।',
  },
  'zh-cn': {
    docsMenu: '文档', liveExample: '交互示例', exampleResult: '示例结果', output: '输出', previewLabel: '预览',
    codeLabel: '代码', setup: '添加到编辑器', tryIt: '试一试', behavior: '行为说明',
    overview: '简介',
    api: 'API 参考',
    lang: 'zh-CN', name: '简体中文', language: '语言',
    home: '快速入门', features: '功能', extensions: '自定义扩展',
    skip: '跳到正文', resources: '项目资源', contents: '本页内容',
    title: 'React 富文本编辑器',
    intro: '为应用设计自己的工具栏。Yurich 负责文字排版，文档可以保存为 HTML 并重新载入。',
    demo: '在线演示', demoHint: '输入或选中文字，试用工具栏。', noScript: '请启用 JavaScript 以试用编辑器。',
    copy: '复制', copied: '已复制', copyFailed: '复制失败，请选中文字后手动复制。',
  },
  'pt-br': {
    docsMenu: 'Documentação', liveExample: 'Exemplo interativo', exampleResult: 'Resultado do exemplo',
    output: 'Saída', previewLabel: 'Prévia', codeLabel: 'Código', setup: 'Adicione ao seu editor',
    tryIt: 'Experimente', behavior: 'Como o recurso se comporta',
    overview: 'Visão geral',
    api: 'Referência da API',
    lang: 'pt-BR', name: 'Português (Brasil)', language: 'Idioma',
    home: 'Começar', features: 'Recursos', extensions: 'Extensões',
    skip: 'Pular para o conteúdo', resources: 'Links do projeto', contents: 'Nesta página',
    title: 'Editor de texto rico para React',
    intro: 'Monte a barra de ferramentas do seu app. O Yurich aplica a formatação e permite salvar e abrir documentos em HTML.',
    demo: 'Demonstração', demoHint: 'Digite ou selecione um trecho para testar a barra de ferramentas.', noScript: 'Ative o JavaScript para experimentar o editor.',
    copy: 'Copiar', copied: 'Copiado', copyFailed: 'Não foi possível copiar. Selecione o texto para copiá-lo.',
  },
  ja: {
    docsMenu: 'ドキュメント', liveExample: '実行例', exampleResult: '適用結果', output: '出力', previewLabel: 'プレビュー',
    codeLabel: 'コード', setup: 'エディターに追加する', tryIt: '試してみる', behavior: '動作の補足',
    overview: '概要',
    api: 'API リファレンス',
    lang: 'ja', name: '日本語', language: '言語',
    home: 'はじめに', features: '機能', extensions: 'カスタム拡張',
    skip: '本文に移動', resources: 'プロジェクトのリンク', contents: 'このページの内容',
    title: 'React 向けリッチテキストエディター',
    intro: 'アプリに合わせたツールバーを作れます。Yurich は書式の適用と、HTML 形式での文書の保存や読み込みをサポートします。',
    demo: 'ライブデモ', demoHint: '文字を入力するか選択して、ツールバーを試してください。', noScript: 'エディターを試すには JavaScript を有効にしてください。',
    copy: 'コピー', copied: 'コピー済み', copyFailed: 'コピーできませんでした。テキストを選択してコピーしてください。',
  },
  id: {
    docsMenu: 'Dokumentasi', liveExample: 'Contoh interaktif', exampleResult: 'Hasil contoh',
    output: 'Keluaran', previewLabel: 'Pratinjau', codeLabel: 'Kode', setup: 'Tambahkan ke editor',
    tryIt: 'Coba sendiri', behavior: 'Perilaku yang perlu diperhatikan',
    overview: 'Ikhtisar',
    api: 'Referensi API',
    lang: 'id', name: 'Bahasa Indonesia', language: 'Bahasa',
    home: 'Mulai', features: 'Fitur', extensions: 'Ekstensi kustom',
    skip: 'Lompat ke konten', resources: 'Tautan proyek', contents: 'Di halaman ini',
    title: 'Editor teks kaya untuk React',
    intro: 'Buat toolbar untuk aplikasi Anda. Yurich menerapkan format dan memungkinkan dokumen disimpan serta dibuka sebagai HTML.',
    demo: 'Demo langsung', demoHint: 'Ketik atau pilih teks untuk mencoba toolbar.', noScript: 'Aktifkan JavaScript untuk mencoba editor.',
    copy: 'Salin', copied: 'Disalin', copyFailed: 'Gagal menyalin. Pilih teks untuk menyalinnya.',
  },
  de: {
    docsMenu: 'Dokumentation', liveExample: 'Interaktives Beispiel', exampleResult: 'Beispielergebnis',
    output: 'Ausgabe', previewLabel: 'Vorschau', codeLabel: 'Code', setup: 'Zum Editor hinzufügen',
    tryIt: 'Ausprobieren', behavior: 'Hinweise zum Verhalten',
    overview: 'Überblick',
    api: 'API-Referenz',
    lang: 'de', name: 'Deutsch', language: 'Sprache',
    home: 'Erste Schritte', features: 'Funktionen', extensions: 'Erweiterungen',
    skip: 'Zum Inhalt springen', resources: 'Projektlinks', contents: 'Auf dieser Seite',
    title: 'Rich-Text-Editor für React',
    intro: 'Baue eine Werkzeugleiste für deine App. Yurich übernimmt die Formatierung und kann Dokumente als HTML ausgeben und einlesen.',
    demo: 'Live-Demo', demoHint: 'Gib Text ein oder markiere ihn, um die Werkzeugleiste auszuprobieren.', noScript: 'Aktiviere JavaScript, um den Editor auszuprobieren.',
    copy: 'Kopieren', copied: 'Kopiert', copyFailed: 'Kopieren fehlgeschlagen. Markiere den Text und kopiere ihn manuell.',
  },
  ru: {
    docsMenu: 'Документация', liveExample: 'Интерактивный пример', exampleResult: 'Результат примера',
    output: 'Вывод', previewLabel: 'Предпросмотр', codeLabel: 'Код', setup: 'Добавьте в редактор',
    tryIt: 'Попробуйте', behavior: 'Особенности поведения',
    overview: 'Обзор',
    api: 'Справочник API',
    lang: 'ru', name: 'Русский', language: 'Язык',
    home: 'Начало работы', features: 'Возможности', extensions: 'Расширения',
    skip: 'Перейти к содержанию', resources: 'Ссылки проекта', contents: 'На этой странице',
    title: 'Редактор форматированного текста для React',
    intro: 'Создайте панель инструментов для своего приложения. Yurich отвечает за форматирование, сохранение и загрузку документов в HTML.',
    demo: 'Демонстрация', demoHint: 'Введите или выделите текст, чтобы опробовать панель инструментов.', noScript: 'Включите JavaScript, чтобы опробовать редактор.',
    copy: 'Копировать', copied: 'Скопировано', copyFailed: 'Не удалось скопировать. Выделите текст и скопируйте его вручную.',
  },
  fr: {
    docsMenu: 'Documentation', liveExample: 'Exemple interactif', exampleResult: 'Résultat de l’exemple',
    output: 'Sortie', previewLabel: 'Aperçu', codeLabel: 'Code', setup: 'Ajoutez la fonctionnalité à l’éditeur',
    tryIt: 'Essayez', behavior: 'Comportement à connaître',
    overview: 'Présentation',
    api: 'Référence de l’API',
    lang: 'fr', name: 'Français', language: 'Langue',
    home: 'Premiers pas', features: 'Fonctionnalités', extensions: 'Extensions',
    skip: 'Aller au contenu', resources: 'Liens du projet', contents: 'Sur cette page',
    title: 'Éditeur de texte enrichi pour React',
    intro: 'Créez la barre d’outils de votre application. Yurich applique la mise en forme et permet d’enregistrer et de rouvrir les documents en HTML.',
    demo: 'Démo interactive', demoHint: 'Saisissez ou sélectionnez du texte pour essayer la barre d’outils.', noScript: 'Activez JavaScript pour essayer l’éditeur.',
    copy: 'Copier', copied: 'Copié', copyFailed: 'La copie a échoué. Sélectionnez le texte pour le copier.',
  },
} satisfies Record<string, LocaleCopy>;

export type Locale = keyof typeof locales;
export const localeIds = Object.keys(locales) as Locale[];
