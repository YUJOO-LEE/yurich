import type { Locale } from '../locales';

export const landingHighlights = {
  en: {
    title: "Key features",
    dependencies: ["Zero runtime dependencies", "A React 18+ app can add `yurich` and use the `react` and `react-dom` packages it already has."],
    toolbar: ["Your own toolbar", "Your app supplies the controls and styles. Yurich provides a multiline ARIA textbox and runs the shortcuts for registered extensions."],
    schema: ["Extensions define allowed HTML", "The extensions you register determine which formats survive pasting, loading, and exporting HTML with the default settings."],
    input: ["Native text input", "Use the browser’s `contentEditable` and Selection API. Yurich normalizes the edited blocks after IME composition ends."],
    html: ["Editable HTML is the document", "The editable DOM is the source of truth. Read it with `getHTML()` and load a draft with `setHTML()` without synchronizing a separate document model."],
  },
  ko: {
    title: "주요 특징",
    dependencies: ["런타임 의존성 0개", "React 18 이상을 쓰는 앱에서 `yurich`만 추가하면 됩니다. 이미 설치한 `react`와 `react-dom`을 그대로 씁니다."],
    toolbar: ["헤드리스 에디터", "디자인 시스템에서 쓰던 버튼으로 툴바를 만들고, 편집창의 레이아웃과 스타일도 앱에 맞게 정할 수 있습니다."],
    schema: ["확장으로 정의하는 스키마", "`Bold`만 등록하면 붙여넣은 제목은 문단으로 바뀌고 굵은 글씨는 유지됩니다. HTML을 불러오거나 기본 설정으로 내보낼 때도 같은 규칙을 적용합니다."],
    input: ["브라우저의 기본 편집 기능", "`contentEditable`과 Selection API로 입력과 선택을 처리합니다. 입력창에는 여러 줄 텍스트 필드에 맞는 ARIA 속성이 있고, 등록한 확장의 단축키도 쓸 수 있습니다. 한글을 입력할 때는 IME 조합이 끝난 뒤 바뀐 부분을 정리합니다."],
    html: ["HTML로 저장하고 다시 편집", "편집에 쓰는 DOM이 문서 데이터입니다. 저장할 때는 `getHTML()`로 읽고, 다시 편집할 때는 `setHTML()`로 불러옵니다."],
  },
  hi: {
    title: "मुख्य विशेषताएँ",
    dependencies: ["शून्य रनटाइम निर्भरताएँ", "React 18 या उससे नए संस्करण वाले ऐप में सिर्फ़ `yurich` जोड़ें। पहले से इंस्टॉल `react` और `react-dom` ही इस्तेमाल होते हैं।"],
    toolbar: ["ऐप का अपना टूलबार", "कंट्रोल और शैली ऐप तय करता है। Yurich कई पंक्तियों का ARIA टेक्स्ट बॉक्स और रजिस्टर किए गए एक्सटेंशन के शॉर्टकट देता है।"],
    schema: ["एक्सटेंशन तय करते हैं कि क्या बचेगा", "पेस्ट करते समय, लोड करते समय और डिफ़ॉल्ट सेटिंग से HTML निकालते समय रजिस्टर किए गए एक्सटेंशन ही तय करते हैं कि कौन से फ़ॉर्मैट बने रहेंगे।"],
    input: ["ब्राउज़र में टेक्स्ट इनपुट", "`contentEditable` और Selection API ब्राउज़र में इनपुट और टेक्स्ट चयन संभालते हैं। Yurich IME कंपोज़िशन के बाद बदले हुए ब्लॉक ठीक करता है।"],
    html: ["संपादन वाला HTML ही दस्तावेज़ है", "एडिट किया जा रहा DOM ही दस्तावेज़ का स्रोत है। किसी दूसरे मॉडल से सिंक किए बिना `getHTML()` से पढ़ें और `setHTML()` से ड्राफ़्ट खोलें।"],
  },
  "zh-cn": {
    title: "主要特性",
    dependencies: ["零运行时依赖", "使用 React 18 或更新版本的应用只需添加 `yurich`，继续使用项目中已有的 `react` 和 `react-dom`。"],
    toolbar: ["工具栏由应用实现", "应用决定控件和样式。Yurich 为编辑区提供多行文本框的 ARIA 语义，并支持已注册扩展的快捷键。"],
    schema: ["扩展决定允许的 HTML", "注册的扩展决定在粘贴、载入和使用默认设置导出 HTML 时保留哪些格式。"],
    input: ["使用浏览器原生输入", "使用浏览器的 `contentEditable` 和 Selection API。输入法组字结束后，Yurich 再整理修改过的块。"],
    html: ["编辑中的 HTML 就是文档", "以可编辑的 DOM 为文档原本。用 `getHTML()` 读取、用 `setHTML()` 载入草稿，无需同步另一套文档模型。"],
  },
  "pt-br": {
    title: "Principais recursos",
    dependencies: ["Zero dependências de execução", "Em um app com React 18 ou mais recente, basta adicionar `yurich`. Ele usa `react` e `react-dom` já instalados."],
    toolbar: ["Barra de ferramentas própria", "Seu app define os controles e estilos. O Yurich oferece uma caixa de texto multilinha com semântica ARIA e executa os atalhos das extensões registradas."],
    schema: ["As extensões definem o HTML permitido", "As extensões registradas determinam quais formatos ficam ao colar, carregar e exportar HTML com as configurações padrão."],
    input: ["Entrada nativa do navegador", "Use `contentEditable` e a Selection API do navegador. O Yurich normaliza os blocos editados após o fim da composição por IME."],
    html: ["O HTML em edição é o documento", "O DOM editável é a fonte do documento. Leia com `getHTML()` e reabra rascunhos com `setHTML()` sem sincronizar um modelo separado."],
  },
  ja: {
    title: "主な特長",
    dependencies: ["ランタイム依存はゼロ", "React 18 以降のアプリなら `yurich` を追加するだけです。既にある `react` と `react-dom` をそのまま使えます。"],
    toolbar: ["アプリで作るツールバー", "コントロールとスタイルはアプリ側で決めます。Yurich は複数行テキストボックスの ARIA ロールと、登録した拡張のショートカットを提供します。"],
    schema: ["拡張が許可する HTML を決める", "登録した拡張が、貼り付け、読み込み、既定の設定での HTML 出力でどの書式を残すかを決めます。"],
    input: ["ブラウザーの入力処理", "ブラウザーの `contentEditable` と Selection API を使います。IME の変換が確定してから、Yurich が編集されたブロックを整えます。"],
    html: ["編集中の HTML がそのまま文書", "編集可能な DOM が文書の本体です。別の文書モデルを同期することなく、`getHTML()` で取得し、`setHTML()` で下書きを読み込めます。"],
  },
  id: {
    title: "Fitur utama",
    dependencies: ["Tanpa dependensi runtime", "Pada aplikasi React 18 atau lebih baru, cukup tambahkan `yurich`. Paket `react` dan `react-dom` yang sudah terpasang tetap digunakan."],
    toolbar: ["Toolbar milik aplikasi", "Aplikasi menentukan kontrol dan gaya. Yurich menyediakan peran ARIA untuk kotak teks multibaris dan menjalankan pintasan dari ekstensi yang didaftarkan."],
    schema: ["Ekstensi menentukan HTML yang diizinkan", "Ekstensi yang didaftarkan menentukan format yang dipertahankan saat menempel, memuat, dan mengekspor HTML dengan pengaturan bawaan."],
    input: ["Input bawaan browser", "Gunakan `contentEditable` dan Selection API bawaan browser. Yurich merapikan blok yang diedit setelah komposisi IME selesai."],
    html: ["HTML yang diedit adalah dokumen", "DOM yang dapat diedit adalah sumber dokumen. Baca dengan `getHTML()` dan muat draf dengan `setHTML()` tanpa menyinkronkan model terpisah."],
  },
  de: {
    title: "Funktionen im Überblick",
    dependencies: ["Keine Laufzeitabhängigkeiten", "In einer App mit React 18 oder neuer genügt `yurich`. Die installierten Pakete `react` und `react-dom` werden weiterverwendet."],
    toolbar: ["Eine eigene Werkzeugleiste", "Bedienelemente und Stile legt deine App fest. Yurich stellt die ARIA-Rolle für ein mehrzeiliges Textfeld bereit und unterstützt die Tastenkürzel registrierter Erweiterungen."],
    schema: ["Erweiterungen bestimmen das erlaubte HTML", "Registrierte Erweiterungen legen fest, welche Formate beim Einfügen, Laden und Exportieren von HTML mit Standardeinstellungen erhalten bleiben."],
    input: ["Native Texteingabe", "Nutze `contentEditable` und die Selection API des Browsers. Yurich normalisiert bearbeitete Blöcke nach Ende der IME-Komposition."],
    html: ["Das bearbeitete HTML ist das Dokument", "Der editierbare DOM ist die Quelle des Dokuments. Lies ihn mit `getHTML()` und lade Entwürfe mit `setHTML()`, ohne ein zweites Dokumentmodell abzugleichen."],
  },
  ru: {
    title: "Основные возможности",
    dependencies: ["Нет зависимостей времени выполнения", "В приложение на React 18 или новее достаточно добавить `yurich`. Он использует уже установленные пакеты `react` и `react-dom`."],
    toolbar: ["Собственная панель инструментов", "Элементы управления и стили задаёт приложение. Yurich предоставляет роль ARIA для многострочного поля и поддерживает сочетания клавиш подключённых расширений."],
    schema: ["Расширения определяют допустимый HTML", "Зарегистрированные расширения определяют, какие форматы сохраняются при вставке, загрузке и экспорте HTML с настройками по умолчанию."],
    input: ["Ввод средствами браузера", "Используйте `contentEditable` и Selection API браузера. Yurich нормализует изменённые блоки после завершения композиции IME."],
    html: ["Редактируемый HTML и есть документ", "Редактируемый DOM служит источником документа. Читайте его через `getHTML()` и загружайте черновик через `setHTML()` без синхронизации отдельной модели."],
  },
  fr: {
    title: "Fonctionnalités principales",
    dependencies: ["Aucune dépendance à l’exécution", "Dans une application React 18 ou ultérieure, ajoutez `yurich`. Les paquets `react` et `react-dom` déjà installés suffisent."],
    toolbar: ["Une barre d’outils sur mesure", "Votre application définit les contrôles et leurs styles. Yurich fournit le rôle ARIA de zone de texte multiligne et les raccourcis des extensions enregistrées."],
    schema: ["Les extensions définissent le HTML autorisé", "Les extensions enregistrées déterminent les formats conservés au collage, au chargement et à l’export HTML avec les réglages par défaut."],
    input: ["La saisie native du navigateur", "Utilisez `contentEditable` et la Selection API du navigateur. Yurich normalise les blocs modifiés après la fin de la composition IME."],
    html: ["Le HTML en cours d’édition est le document", "Le DOM éditable est la source du document. Lisez-le avec `getHTML()` et chargez un brouillon avec `setHTML()` sans synchroniser un modèle séparé."],
  },
} satisfies Record<Locale, {
  title: string;
  dependencies: [heading: string, body: string];
  toolbar: [heading: string, body: string];
  schema: [heading: string, body: string];
  input: [heading: string, body: string];
  html: [heading: string, body: string];
}>;
