import type { Locale } from './locales';
import { measureCharacters } from '../src/core/count.ts';
import { articleLabels, articleSamples, draftLabels } from './form-labels.ts';

const controlKeys = [
  'editor', 'formatting', 'inline', 'bold',
  'italic', 'underline', 'strike', 'highlight',
  'link', 'linkURL', 'addLink', 'removeLink',
  'imageLabel', 'insertImage', 'removeImage', 'imageAlt', 'imageSample', 'chooseImages',
  'headings', 'heading', 'paragraph', 'lists',
  'ordered', 'unordered', 'quote', 'inlineCode', 'codeBlock',
  'alignment', 'left', 'center', 'right', 'justify',
  'history', 'undo', 'redo', 'formats',
  'paste', 'export', 'length', 'callout', 'citation',
] as const;

const sampleKeys = [
  'demoTitle', 'demoBold', 'demoItalic',
  'demoLinkLead', 'demoLink', 'demoCodeTail',
  'intro', 'boldSample', 'italicSample',
  'underlineSample', 'strikeSample', 'inlineCodeSample',
  'linkSample', 'headingSample', 'paragraphSample',
  'orderedFirst', 'orderedSecond', 'unorderedFirst', 'unorderedSecond',
  'quoteSample', 'alignmentSample', 'historySample', 'stateSample',
  'exportSample', 'calloutSample', 'citationTitle', 'citationSample', 'draftSample',
] as const;

type Translation<T extends readonly string[]> = { [Index in keyof T]: string };

const controls = {
  en: [
    'Editor', 'Formatting', 'Inline marks', 'Bold',
    'Italic', 'Underline', 'Strikethrough', 'Highlight',
    'Link', 'Link URL', 'Add link', 'Remove link',
    'Image', 'Insert image', 'Remove', 'Yurich logo', 'Our editor is called Yurich.', 'Choose files',
    'Headings', 'Heading', 'Paragraph', 'Lists and quote',
    'Numbered list', 'Bulleted list', 'Quote', 'Inline code', 'Code block',
    'Text alignment', 'Left', 'Center', 'Right', 'Justify',
    'Edit history', 'Undo', 'Redo', 'Output formats',
    'Paste formatted text here', 'Export', 'Text length', 'Callout', 'Work title',
  ],
  ko: [
    '편집기', '서식 도구', '인라인 서식', '굵게',
    '기울임꼴', '밑줄', '취소선', '강조 표시',
    '링크', '링크 URL', '링크 추가', '링크 해제',
    '이미지', '이미지 삽입', '삭제', 'Yurich 로고', '에디터 이름은 Yurich입니다.', '파일 선택',
    '제목', '제목', '문단', '목록과 인용',
    '번호 목록', '글머리 목록', '인용', '인라인 코드', '코드 블록',
    '텍스트 정렬', '왼쪽', '가운데', '오른쪽', '양쪽',
    '편집 이력', '실행 취소', '다시 실행', '출력 형식',
    '여기에 서식 있는 글을 붙여넣으세요', '내보내기', '글자 수', '안내 블록', '작품명',
  ],
  hi: [
    'एडिटर', 'फ़ॉर्मैटिंग', 'इनलाइन फ़ॉर्मैट', 'बोल्ड',
    'इटैलिक', 'अंडरलाइन', 'काटें', 'हाइलाइट',
    'लिंक', 'लिंक का URL', 'लिंक जोड़ें', 'लिंक हटाएँ',
    'छवि', 'छवि जोड़ें', 'हटाएँ', 'Yurich का लोगो', 'हमारे एडिटर का नाम Yurich है।', 'फ़ाइलें चुनें',
    'शीर्षक', 'शीर्षक', 'पैराग्राफ़', 'सूचियाँ और उद्धरण',
    'क्रमांकित सूची', 'बुलेट सूची', 'उद्धरण', 'इनलाइन कोड', 'कोड ब्लॉक',
    'टेक्स्ट अलाइनमेंट', 'बाएँ', 'बीच में', 'दाएँ', 'जस्टिफ़ाई',
    'संपादन इतिहास', 'पूर्ववत करें', 'फिर करें', 'आउटपुट फ़ॉर्मैट',
    'यहाँ फ़ॉर्मैट किया हुआ टेक्स्ट पेस्ट करें', 'एक्सपोर्ट', 'टेक्स्ट की लंबाई', 'सूचना बॉक्स', 'कृति का नाम',
  ],
  'zh-cn': [
    '编辑器', '格式工具栏', '行内格式', '加粗',
    '斜体', '下划线', '删除线', '高亮',
    '链接', '链接地址', '添加链接', '移除链接',
    '图片', '插入图片', '删除', 'Yurich 标志', '编辑器名为 Yurich。', '选择文件',
    '标题', '标题', '段落', '列表与引用',
    '有序列表', '无序列表', '引用', '行内代码', '代码块',
    '文本对齐', '左对齐', '居中', '右对齐', '两端对齐',
    '编辑历史', '撤销', '重做', '输出格式',
    '在此粘贴带格式的文本', '导出', '字符数', '提示块', '作品名',
  ],
  'pt-br': [
    'Editor', 'Formatação', 'Formatação em linha', 'Negrito',
    'Itálico', 'Sublinhado', 'Tachado', 'Realçar',
    'Link', 'URL do link', 'Adicionar link', 'Remover link',
    'Imagem', 'Inserir imagem', 'Remover', 'Logotipo do Yurich', 'O editor se chama Yurich.', 'Escolher arquivos',
    'Títulos', 'Título', 'Parágrafo', 'Listas e citação',
    'Lista numerada', 'Lista com marcadores', 'Citação', 'Código em linha', 'Bloco de código',
    'Alinhamento', 'Esquerda', 'Centralizar', 'Direita', 'Justificar',
    'Histórico de edição', 'Desfazer', 'Refazer', 'Formatos de saída',
    'Cole texto formatado aqui', 'Exportar', 'Tamanho do texto', 'Aviso', 'Título da obra',
  ],
  ja: [
    'エディター', '書式設定', 'インライン書式', '太字',
    '斜体', '下線', '取り消し線', 'ハイライト',
    'リンク', 'リンクのURL', 'リンクを追加', 'リンクを解除',
    '画像', '画像を挿入', '削除', 'Yurich のロゴ', 'エディターの名前は Yurich です。', 'ファイルを選択',
    '見出し', '見出し', '段落', 'リストと引用',
    '番号付きリスト', '箇条書き', '引用', 'インラインコード', 'コードブロック',
    '文字揃え', '左揃え', '中央揃え', '右揃え', '両端揃え',
    '編集履歴', '元に戻す', 'やり直す', '出力形式',
    '書式付きのテキストを貼り付け', 'エクスポート', '文字数', '注意書き', '作品名',
  ],
  id: [
    'Editor', 'Pemformatan', 'Format sebaris', 'Tebal',
    'Miring', 'Garis bawah', 'Coret', 'Sorot',
    'Tautan', 'URL tautan', 'Tambah tautan', 'Hapus tautan',
    'Gambar', 'Sisipkan gambar', 'Hapus', 'Logo Yurich', 'Nama editor ini Yurich.', 'Pilih berkas',
    'Judul', 'Judul', 'Paragraf', 'Daftar dan kutipan',
    'Daftar bernomor', 'Daftar berpoin', 'Kutipan', 'Kode sebaris', 'Blok kode',
    'Perataan teks', 'Rata kiri', 'Tengah', 'Rata kanan', 'Rata kiri kanan',
    'Riwayat edit', 'Urungkan', 'Ulangi', 'Format keluaran',
    'Tempel teks berformat di sini', 'Ekspor', 'Panjang teks', 'Catatan', 'Judul karya',
  ],
  de: [
    'Editor', 'Formatierung', 'Zeichenformatierung', 'Fett',
    'Kursiv', 'Unterstrichen', 'Durchgestrichen', 'Hervorheben',
    'Link', 'Link-URL', 'Link hinzufügen', 'Link entfernen',
    'Bild', 'Bild einfügen', 'Entfernen', 'Yurich-Logo', 'Der Editor heißt Yurich.', 'Dateien wählen',
    'Überschriften', 'Überschrift', 'Absatz', 'Listen und Zitat',
    'Nummerierte Liste', 'Aufzählung', 'Zitat', 'Inline-Code', 'Codeblock',
    'Textausrichtung', 'Links', 'Mittig', 'Rechts', 'Blocksatz',
    'Bearbeitungsverlauf', 'Rückgängig', 'Wiederholen', 'Ausgabeformate',
    'Formatierten Text hier einfügen', 'Exportieren', 'Textlänge', 'Hinweis', 'Werktitel',
  ],
  ru: [
    'Редактор', 'Форматирование', 'Строчные форматы', 'Полужирный',
    'Курсив', 'Подчёркивание', 'Зачёркивание', 'Выделить цветом',
    'Ссылка', 'URL ссылки', 'Добавить ссылку', 'Удалить ссылку',
    'Изображение', 'Вставить фото', 'Удалить', 'Логотип Yurich', 'Редактор называется Yurich.', 'Выбрать файлы',
    'Заголовки', 'Заголовок', 'Абзац', 'Списки и цитата',
    'Нумерованный список', 'Маркированный список', 'Цитата', 'Код в строке', 'Блок кода',
    'Выравнивание текста', 'Влево', 'По центру', 'Вправо', 'По ширине',
    'История правок', 'Отменить', 'Повторить', 'Форматы вывода',
    'Вставьте сюда текст с форматированием', 'Экспорт', 'Длина текста', 'Примечание', 'Название',
  ],
  fr: [
    'Éditeur', 'Mise en forme', 'Formats en ligne', 'Gras',
    'Italique', 'Souligné', 'Barré', 'Surligner',
    'Lien', 'URL du lien', 'Ajouter un lien', 'Retirer le lien',
    'Image', 'Insérer une image', 'Retirer', 'Logo de Yurich', 'Cet éditeur se nomme Yurich.', 'Choisir des fichiers',
    'Titres', 'Titre', 'Paragraphe', 'Listes et citation',
    'Liste numérotée', 'Liste à puces', 'Citation', 'Code en ligne', 'Bloc de code',
    'Alignement', 'Gauche', 'Centrer', 'Droite', 'Justifier',
    'Historique', 'Annuler', 'Rétablir', 'Formats de sortie',
    'Collez le texte mis en forme ici', 'Exporter', 'Longueur du texte', 'Encadré', 'Titre de l’œuvre',
  ],
} satisfies Record<Locale, Translation<typeof controlKeys>>;

const samples = {
  en: [
    'Try your own toolbar', 'Bold is ready.', 'Italic is leaning in.',
    'Try a shortcut from ', 'the formatting guide', ' before declaring victory.',
    'First draft, meet Yurich.', 'Yurich deserves a little emphasis.', 'Yurich is leaning into italic.',
    'Give Yurich a line of its own.', 'Strike Yurich from this sentence and see what survives.', 'Run fetch() for the next draft.',
    'Read the formatting guide before clicking every button.', 'Bring your own toolbar', 'Add a Bold button first.',
    'Install Yurich', 'Give the Bold button a home', 'A Bold button', 'A snack for code review',
    'I spent longer naming the toolbar than building it.', 'The toolbar has the floor.', 'Delete this line. Undo has your back.', 'Test',
    'Ship it', 'The toolbar is yours to design.', 'Hamlet', 'Our reading group chose Hamlet.', 'The draft can wait until after coffee.',
  ],
  ko: [
    '내 툴바로 서식 바꿔 보기', '굵게는 목소리가 큽니다.', '기울임꼴은 자세부터 다릅니다.',
    '', '서식 가이드', '로 마무리하세요.',
    '첫 초안을 Yurich로 시작해 보세요.', '오늘은 Yurich를 조금 강조해 봅시다.', 'Yurich가 기울임꼴 쪽으로 마음이 기웁니다.',
    'Yurich 아래에 줄을 하나 그어 보세요.', 'Yurich에 취소선을 긋고도 글자가 남는지 보세요.', '다음 초안은 fetch()로 불러오세요.',
    '버튼을 전부 누르기 전에 서식 가이드를 읽어 보세요.', '툴바는 직접 만들기', '굵게 버튼부터 하나 붙여 보세요.',
    'Yurich 설치하기', '굵게 버튼 자리 정하기', '굵게 버튼 하나', '코드 리뷰할 때 먹을 간식',
    '툴바를 만드는 것보다 이름 짓는 데 오래 걸렸어요.', '지금은 툴바가 발표할 차례입니다.', '이 줄을 지워 보세요. 실행 취소가 기다리고 있습니다.', '테스트',
    '회의 일정', '툴바 디자인은 여러분의 몫입니다.', '햄릿', '이번 독서 모임에서는 햄릿을 읽습니다.', '초안은 커피 한 잔 마시고 써도 됩니다.',
  ],
  hi: [
    'अपना टूलबार आज़माएँ', 'बोल्ड तैयार है।', 'इटैलिक ज़रा झुक गया है।',
    '', 'फ़ॉर्मैटिंग गाइड', ' चलाकर देख लें।',
    'Yurich में अपना पहला ड्राफ़्ट लिखें।', 'Yurich पर थोड़ा ज़ोर दें।', 'Yurich का इटैलिक रूप देखें।',
    'Yurich के नीचे एक लाइन खींचें।', 'Yurich को काटकर देखें कि क्या बचता है।', 'अगला ड्राफ़्ट fetch() से लाएँ।',
    'सारे बटन दबाने से पहले फ़ॉर्मैटिंग गाइड पढ़ें।', 'अपना टूलबार बनाएँ', 'पहले एक बोल्ड बटन जोड़ें।',
    'Yurich इंस्टॉल करें', 'बोल्ड बटन के लिए जगह चुनें', 'एक बोल्ड बटन', 'कोड रिव्यू के लिए नाश्ता',
    'टूलबार बनाने से ज़्यादा समय उसका नाम सोचने में लगा।', 'अब टूलबार की बारी है।', 'यह लाइन मिटाकर देखें। पूर्ववत करने का बटन है।', 'टेस्ट',
    'तैयार है', 'टूलबार का डिज़ाइन आप तय करें।', 'हैमलेट', 'हमारे पुस्तक क्लब ने हैमलेट चुना है।', 'ड्राफ़्ट कॉफ़ी के बाद भी लिख सकते हैं।',
  ],
  'zh-cn': [
    '试试自己的工具栏', '粗体已就位。', '斜体也歪着身子赶来了。',
    '先看看', '格式指南', '，再宣布大功告成。',
    '用 Yurich 写第一份草稿。', '给 Yurich 一点强调。', '让 Yurich 稍微倾斜一下。',
    '在 Yurich 下面画一条线。', '给 Yurich 加上删除线，看看文字还在不在。', '用 fetch() 加载下一份草稿。',
    '把按钮都点一遍之前，先读读格式指南。', '工具栏自己做', '先加一个加粗按钮。',
    '安装 Yurich', '给加粗按钮找个位置', '一个加粗按钮', '代码评审时吃的零食',
    '给工具栏起名比做工具栏还费时间。', '现在轮到工具栏发言了。', '删掉这一行试试。还能撤销。', '测试',
    '可以发布了', '工具栏长什么样，由你决定。', '哈姆雷特', '读书会选了《哈姆雷特》。', '喝完咖啡再写草稿也不迟。',
  ],
  'pt-br': [
    'Experimente sua barra de ferramentas', 'O negrito está pronto.', 'O itálico já se inclinou.',
    'Consulte ', 'o guia de formatação', ' antes de comemorar.',
    'Comece seu primeiro rascunho no Yurich.', 'O Yurich merece um pouco de destaque.', 'Deixe o Yurich inclinado.',
    'Trace uma linha sob o Yurich.', 'Risque Yurich e veja o que sobra.', 'Carregue o próximo rascunho com fetch().',
    'Leia o guia de formatação antes de clicar em todos os botões.', 'Monte sua barra de ferramentas', 'Adicione primeiro um botão de negrito.',
    'Instalar o Yurich', 'Escolher um lugar para o botão de negrito', 'Um botão de negrito', 'Um lanche para a revisão de código',
    'Demorei mais para dar um nome à barra do que para montá-la.', 'Agora a palavra é da barra de ferramentas.', 'Apague esta linha. Dá para desfazer.', 'Teste',
    'Pode publicar', 'O visual da barra de ferramentas fica por sua conta.', 'Hamlet', 'O clube de leitura escolheu Hamlet.', 'O rascunho pode esperar até depois do café.',
  ],
  ja: [
    '自分のツールバーを試す', '太字は準備万端。', '斜体も身を乗り出しています。',
    '', '書式ガイド', 'を実行してからひと息つきましょう。',
    'Yurich で最初の下書きを始めましょう。', 'Yurich を少し目立たせてみましょう。', 'Yurich を斜めにしてみましょう。',
    'Yurich の下に線を引きましょう。', 'Yurich に取り消し線を引いて、文字が残るか確かめましょう。', 'fetch() で次の下書きを読み込みます。',
    'ボタンを片っ端から押す前に、書式ガイドを読んでみましょう。', 'ツールバーは自分で作る', 'まずは太字ボタンを追加しましょう。',
    'Yurich をインストールする', '太字ボタンの置き場所を決める', '太字ボタンをひとつ', 'コードレビューのおやつ',
    '作るより名前を決める方に時間がかかりました。', 'ここからはツールバーの出番です。', 'この行を消してみましょう。元に戻せます。', '試す',
    '公開できそう', 'ツールバーのデザインはお任せします。', 'ハムレット', '読書会でハムレットを読みます。', '下書きはコーヒーを飲んでからでも間に合います。',
  ],
  id: [
    'Coba toolbar buatanmu', 'Teks tebal sudah siap.', 'Huruf miring sudah mulai condong.',
    'Baca ', 'panduan format', ' sebelum merayakannya.',
    'Mulai draf pertama di Yurich.', 'Yurich layak diberi sedikit penekanan.', 'Coba buat Yurich miring.',
    'Beri garis bawah pada Yurich.', 'Coret Yurich dan lihat apa yang tersisa.', 'Muat draf berikutnya dengan fetch().',
    'Baca panduan format sebelum mencoba semua tombol.', 'Rancang toolbar sendiri', 'Tambahkan tombol Tebal dulu.',
    'Instal Yurich', 'Tentukan tempat tombol Tebal', 'Satu tombol Tebal', 'Camilan untuk tinjauan kode',
    'Mencari nama toolbar lebih lama daripada membuatnya.', 'Sekarang giliran toolbar unjuk gigi.', 'Hapus baris ini. Kamu bisa mengurungkannya.', 'Uji',
    'Siap terbit', 'Desain toolbar terserah kamu.', 'Hamlet', 'Klub buku kami memilih Hamlet.', 'Drafnya bisa menunggu sampai habis minum kopi.',
  ],
  de: [
    'Teste deine eigene Werkzeugleiste', 'Fett ist startklar.', 'Kursiv lehnt sich schon vor.',
    'Schau in ', 'die Formatierungsanleitung', ', bevor du feierst.',
    'Schreibe deinen ersten Entwurf in Yurich.', 'Yurich verdient etwas Nachdruck.', 'Setze Yurich kursiv.',
    'Ziehe einen Strich unter Yurich.', 'Streiche Yurich durch und sieh nach, was stehen bleibt.', 'Lade den nächsten Entwurf mit fetch().',
    'Lies die Formatierungsanleitung, bevor du auf alle Schaltflächen klickst.', 'Bring deine eigene Werkzeugleiste mit', 'Füge zuerst eine Fett-Schaltfläche hinzu.',
    'Yurich installieren', 'Einen Platz für die Fett-Schaltfläche finden', 'Eine Fett-Schaltfläche', 'Ein Snack fürs Code-Review',
    'Die Namenssuche dauerte länger als der Bau der Werkzeugleiste.', 'Jetzt ist die Werkzeugleiste dran.', 'Lösche diese Zeile. Du kannst sie wiederherstellen.', 'Test',
    'Bereit', 'Wie die Werkzeugleiste aussieht, entscheidest du.', 'Hamlet', 'Im Lesekreis lesen wir Hamlet.', 'Der Entwurf kann bis nach dem Kaffee warten.',
  ],
  ru: [
    'Попробуйте свою панель инструментов', 'Полужирный шрифт готов.', 'Курсив уже наклонился.',
    'Загляните в ', 'руководство по форматированию', ', прежде чем праздновать.',
    'Начните первый черновик в Yurich.', 'Yurich заслуживает небольшого акцента.', 'Напишите Yurich курсивом.',
    'Проведите линию под Yurich.', 'Зачеркните Yurich и посмотрите, что останется.', 'Загрузите следующий черновик через fetch().',
    'Откройте руководство по форматированию, прежде чем нажимать все кнопки.', 'Соберите свою панель инструментов', 'Для начала добавьте кнопку полужирного начертания.',
    'Установить Yurich', 'Найти место для кнопки полужирного начертания', 'Кнопка полужирного начертания', 'Перекус для ревью кода',
    'Название для панели я придумывал дольше, чем собирал её.', 'Теперь слово за панелью инструментов.', 'Удалите эту строку. Правку можно отменить.', 'Тест',
    'Готово', 'Дизайн панели инструментов остаётся за вами.', 'Гамлет', 'В клубе читаем «Гамлет».', 'Черновик подождёт, пока вы выпьете кофе.',
  ],
  fr: [
    'Essayez votre barre d’outils', 'Le gras est prêt.', 'L’italique penche déjà.',
    'Consultez ', 'le guide de mise en forme', ' avant de crier victoire.',
    'Commencez votre premier brouillon dans Yurich.', 'Accordez un peu plus de relief à Yurich.', 'Faites pencher Yurich en italique.',
    'Tracez un trait sous Yurich.', 'Barrez Yurich et regardez ce qui reste.', 'Chargez le brouillon suivant avec fetch().',
    'Lisez le guide de mise en forme avant de cliquer sur tous les boutons.', 'Créez votre barre d’outils', 'Commencez par ajouter un bouton Gras.',
    'Installer Yurich', 'Trouver une place pour le bouton Gras', 'Un bouton Gras', 'De quoi grignoter pendant la revue de code',
    'J’ai passé plus de temps à nommer la barre d’outils qu’à la créer.', 'La parole est à la barre d’outils.', 'Supprimez cette ligne. Vous pouvez annuler.', 'Essai',
    'Prêt à publier', 'À vous de choisir le style de la barre d’outils.', 'Hamlet', 'Notre club de lecture a choisi Hamlet.', 'Le brouillon peut attendre la fin du café.',
  ],
} satisfies Record<Locale, Translation<typeof sampleKeys>>;

export function exampleCopy(locale: Locale) {
  return Object.fromEntries([
    ...controlKeys.map((key, index) => [key, controls[locale][index]]),
    ...sampleKeys.map((key, index) => [key, samples[locale][index]]),
  ]) as Record<(typeof controlKeys)[number] | (typeof sampleKeys)[number], string>;
}

const replacementSamples = {
  en: ['The meeting is on ', 'Friday', 'Monday', '.'],
  ko: ['회의는 ', '금요일', '월요일', '입니다.'],
  hi: ['बैठक ', 'शुक्रवार', 'सोमवार', ' को है।'],
  'zh-cn': ['会议在', '周五', '周一', '举行。'],
  'pt-br': ['A reunião é na ', 'sexta-feira', 'segunda-feira', '.'],
  ja: ['会議は', '金曜日', '月曜日', 'です。'],
  id: ['Rapat diadakan hari ', 'Jumat', 'Senin', '.'],
  de: ['Das Treffen ist am ', 'Freitag', 'Montag', '.'],
  ru: ['Встреча в ', 'пятницу', 'понедельник', '.'],
  fr: ['La réunion a lieu ', 'vendredi', 'lundi', '.'],
} satisfies Record<Locale, [string, string, string, string]>;

const suggestionLabels = {
  'en': ['Suggestions', 'June'],
  'ko': ['자동완성 후보', '유주'],
  'hi': ['सुझाव', 'नेहा'],
  'zh-cn': ['候选项', '小雨'],
  'pt-br': ['Sugestões', 'Ana'],
  'ja': ['入力候補', 'ユウ'],
  'id': ['Saran', 'Ayu'],
  'de': ['Vorschläge', 'Lea'],
  'ru': ['Подсказки', 'Анна'],
  'fr': ['Suggestions', 'Léa'],
} satisfies Record<Locale, [string, string]>;

const blockKeys = [
  'taskList', 'table', 'syntax', 'apple', 'grapes', 'buy', 'wash', 'insertTable',
  'addRow', 'addColumn', 'mergeCells', 'splitCell', 'deleteTable',
] as const;

const blockLabels = {
  'en': ['Checklist', 'Table', 'Syntax highlighting', 'Apple', 'Grapes', 'Buy fruit', 'Wash fruit', 'Insert table', 'Add row', 'Add column', 'Merge cells', 'Split cell', 'Delete table'],
  'ko': ['체크리스트', '표', '코드 구문 강조', '사과', '포도', '과일 사기', '과일 씻기', '표 삽입', '행 추가', '열 추가', '셀 병합', '셀 분할', '표 삭제'],
  'hi': ['चेकलिस्ट', 'तालिका', 'सिंटैक्स हाइलाइटिंग', 'सेब', 'अंगूर', 'फल खरीदें', 'फल धोएँ', 'तालिका जोड़ें', 'पंक्ति जोड़ें', 'कॉलम जोड़ें', 'सेल मिलाएँ', 'सेल बाँटें', 'तालिका हटाएँ'],
  'zh-cn': ['任务清单', '表格', '语法高亮', '苹果', '葡萄', '买水果', '洗水果', '插入表格', '添加行', '添加列', '合并单元格', '拆分单元格', '删除表格'],
  'pt-br': ['Lista de tarefas', 'Tabela', 'Realce de sintaxe', 'Maçã', 'Uva', 'Comprar frutas', 'Lavar frutas', 'Inserir tabela', 'Adicionar linha', 'Adicionar coluna', 'Mesclar células', 'Dividir célula', 'Excluir tabela'],
  'ja': ['チェックリスト', '表', '構文ハイライト', 'りんご', 'ぶどう', '果物を買う', '果物を洗う', '表を挿入', '行を追加', '列を追加', 'セルを結合', 'セルを分割', '表を削除'],
  'id': ['Daftar tugas', 'Tabel', 'Pewarnaan sintaks', 'Apel', 'Anggur', 'Beli buah', 'Cuci buah', 'Sisipkan tabel', 'Tambah baris', 'Tambah kolom', 'Gabung sel', 'Pisahkan sel', 'Hapus tabel'],
  'de': ['Checkliste', 'Tabelle', 'Syntaxhervorhebung', 'Apfel', 'Trauben', 'Obst kaufen', 'Obst waschen', 'Tabelle einfügen', 'Zeile einfügen', 'Spalte einfügen', 'Zellen verbinden', 'Zelle teilen', 'Tabelle löschen'],
  'ru': ['Список задач', 'Таблица', 'Подсветка кода', 'Яблоко', 'Виноград', 'Купить фрукты', 'Вымыть фрукты', 'Вставить таблицу', 'Добавить строку', 'Добавить столбец', 'Объединить ячейки', 'Разделить ячейку', 'Удалить таблицу'],
  'fr': ['Liste de tâches', 'Tableau', 'Coloration syntaxique', 'Pomme', 'Raisin', 'Acheter des fruits', 'Laver les fruits', 'Insérer un tableau', 'Ajouter une ligne', 'Ajouter une colonne', 'Fusionner les cellules', 'Scinder la cellule', 'Supprimer le tableau'],
} satisfies Record<Locale, Translation<typeof blockKeys>>;

function exampleValues(locale: Locale) {
  const extra = Object.fromEntries(blockKeys.map((key, i) => [key, blockLabels[locale][i]])) as Record<typeof blockKeys[number], string>;
  const [suggestions, person] = suggestionLabels[locale];
  const copy = exampleCopy(locale);
  const [before, selection, after] = articleSamples[locale];
  const [prefix, selectedText, replacement, suffix] = replacementSamples[locale];
  const headingTwo = copy.heading + ' 2';
  const codeLine = "editor.execute('toggleBold');";
  const ime = { ja: ['ja', '入力'], 'zh-cn': ['zh-CN', '你好'] };
  const [imeLanguage, imeSample] = locale === 'ja' || locale === 'zh-cn' ? ime[locale] : ['ko', '한글'];
  return {
    ...copy,
    initialText: prefix + selectedText + suffix,
    selectedText,
    replacement,
    replacedText: prefix + replacement + suffix,
    articleInitial: `<p>${before}${selection}${after}</p>`,
    articleResult: `<p>${before}<strong>${selection}</strong>${after}</p>`,
    draftLabels: JSON.stringify(draftLabels[locale], null, 2),
    articleLabels: JSON.stringify(articleLabels[locale], null, 2),
    suggestions, person, ...extra,
    taskSample: `<ul><li data-checked="false">${extra.buy}</li><li data-checked="false">${extra.wash}</li></ul>`,
    tableSample: `<table><tbody><tr><td>${extra.apple}</td><td>${extra.grapes}</td></tr><tr><td>2</td><td>3</td></tr></tbody></table>`,
    syntaxSample: `<pre data-language="js">const fruit = "${extra.apple}";</pre>`,
    resizeImage: '48 px',
    headingTwo,
    codeLine,
    imeLanguage,
    imeSample,
    stateLength: String(measureCharacters(copy.stateSample)),
    orderedSample: `${copy.orderedFirst}</p><p>${copy.orderedSecond}`,
    unorderedSample: `${copy.unorderedFirst}</p><p>${copy.unorderedSecond}`,
    alignmentResult: `<p style="text-align: center">${copy.alignmentSample}</p>`,
    boldResult: `<p>${copy.boldSample.replace('Yurich', '<strong>Yurich</strong>')}</p>`,
    inlineCodeResult: `<p>${copy.inlineCodeSample.replace('fetch()', '<code>fetch()</code>')}</p>`,
    linkResult: `<a href="https://example.com">${copy.demoLink}</a>`,
    imageResult: copy.imageSample.replace('Yurich', `<img src="/yurich/favicon.png" alt="${copy.imageAlt}" width="32">Yurich`),
    headingResult: `<h2>${copy.headingSample}</h2>`,
    quoteResult: `<blockquote>${copy.quoteSample}</blockquote>`,
    codeBlockResult: `<pre>${codeLine}</pre>`,
    exportResult: `<p><strong>${copy.exportSample}</strong></p>`,
    highlightResult: `<p>${copy.boldSample.replace('Yurich', '<mark>Yurich</mark>')}</p>`,
    calloutResult: `<aside>${copy.calloutSample}</aside>`,
    citationResult: `<p>${copy.citationSample.replace(copy.citationTitle, `<cite data-id="42">${copy.citationTitle}</cite>`)}</p>`,
  };
}

export function localizeExample(source: string, locale: Locale) {
  const values = exampleValues(locale);
  return source.replace(/\{\{(copy|js|html):([a-zA-Z]+)\}\}/g, (_, kind: string, key: keyof typeof values) => {
    const value = values[key];
    if (value === undefined) throw new Error(`Unknown example copy: ${key}`);
    if (kind === 'html') return JSON.stringify(`<p>${value}</p>`);
    return kind === 'js' ? JSON.stringify(value) : value;
  });
}
