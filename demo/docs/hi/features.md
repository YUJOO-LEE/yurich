# सुविधाएँ {#features}

पैराग्राफ़ और लाइन ब्रेक पहले से उपलब्ध हैं। बोल्ड, सूची या लिंक जैसे फ़ॉर्मैट जोड़ने के लिए एक्सटेंशन रजिस्टर करें। लोड, पेस्ट और एक्सपोर्ट पर भी यही नियम लागू होते हैं।

## इनलाइन फ़ॉर्मैटिंग {#inline-formatting}

| एक्सटेंशन | कमांड | शॉर्टकट |
| --- | --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` | `Mod+B` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` | `Mod+I` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` | `Mod+U` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` | `Mod+Shift+S` |
| [`Code`](/yurich/features/code/) | `toggleCode` | |
| [`Link`](/yurich/features/link/) | `setLink`, `removeLink` | |
| [`Image`](/yurich/features/image/) | `pickImage`, `insertImage`, `uploadImage`, `updateImage`, `removeImage` | |

`Mod` का मतलब macOS में Command और Windows व Linux में Control है। इनलाइन फ़ॉर्मैट चुने हुए टेक्स्ट पर या कर्सर पर फ़ॉर्मैट चालू करने के बाद टाइप किए गए टेक्स्ट पर लागू होते हैं। अगर चुने हुए हिस्से के कुछ शब्दों पर ही फ़ॉर्मैट लगा है, तो कमांड उसे पूरे चयन पर लागू करता है।

`editor.execute('setLink', value)` को `{ href: 'https://example.com' }` दें। टेक्स्ट चुना है तो उस पर लिंक लगता है। सिर्फ़ कर्सर है तो URL लिंक के टेक्स्ट के रूप में जुड़ता है। `removeLink` चयन या कर्सर वाले लिंक को हटाता है। `http://`, `https://` और `mailto:` प्रीफ़िक्स स्वीकार किए जाते हैं।

## ब्लॉक और सूचियाँ {#blocks-and-lists}

| एक्सटेंशन | कमांड | आउटपुट |
| --- | --- | --- |
| [`Heading`](/yurich/features/heading/) | 1 से 6 की संख्या के साथ `setHeading`, `removeHeading` | शीर्षक या पैराग्राफ़ |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` | क्रमांक वाली सूची |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` | बुलेट वाली सूची |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` | उद्धरण |
| [`TaskList`](/yurich/features/task-list/) | `toggleTaskList`, `toggleTaskChecked` | चेकलिस्ट |
| [`Table`](/yurich/features/table/) | `insertTable`, `mergeCells`, `splitCell` | तालिका |
| [`CodeHighlight`](/yurich/features/code-highlight/) | `toggleCodeBlock`, `setCodeLanguage` | सिंटैक्स हाइलाइटिंग |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` | पहले से फ़ॉर्मैट किया गया ब्लॉक |

ब्लॉक कमांड चुने हुए ब्लॉक पर लागू होते हैं। सूची कमांड चुने हुए आइटम बदलते हैं और ज़रूरत पड़ने पर आसपास की सूची बाँटते हैं। सिर्फ़ टेक्स्ट वाले आइटम को शीर्षक, उद्धरण या कोड ब्लॉक बनाने पर वह सूची से बाहर हो जाता है। अगर आइटम में पैराग्राफ़, उपसूची या तालिका है, तो वह सूची में रहता है और सिर्फ़ चुने हुए टेक्स्ट ब्लॉक बदलते हैं।

## टेक्स्ट का अलाइनमेंट {#text-alignment}

[`TextAlign`](/yurich/features/text-align/) चालू करके `alignLeft`, `alignCenter`, `alignRight` या `alignJustify` चलाएँ। अलाइनमेंट HTML में `text-align` और JSON में `attrs.textAlign` के रूप में सेव होता है।

## एडिटिंग और हिस्ट्री {#editing-and-history}

[Undo और Redo](/yurich/features/history/), [पेस्ट और स्कीमा](/yurich/features/clipboard/), [IME से कंपोज़िशन](/yurich/features/ime/), [ऑटोकम्प्लीट](/yurich/features/suggestion/)

- एडिटर ब्राउज़र के टेक्स्ट इनपुट का इस्तेमाल करता है। IME से अक्षर बनते समय दस्तावेज़ का नॉर्मलाइज़ेशन रुकता है।
- पेस्ट किया हुआ HTML सक्रिय स्कीमा से फ़िल्टर होता है। सादा टेक्स्ट वैसा ही रहता है। सिर्फ़ `Image` रजिस्टर करके आप इमेज फ़ाइलें पेस्ट या ड्रॉप कर सकते हैं।
- `editor.history.undo()` और `editor.history.redo()` या `Mod+Z`, `Mod+Shift+Z` और `Mod+Y` इस्तेमाल करें। इनसे कंटेंट और चयन दोनों वापस आते हैं।
- हिस्ट्री बटन अपडेट रखने के लिए `useCanUndo(editor)` और `useCanRedo(editor)` इस्तेमाल करें।

## HTML और JSON {#html-and-json}

[HTML और JSON एक्सपोर्ट](/yurich/features/html-and-json/)

- HTML पढ़ने के लिए `editor.getHTML()` या `onChange` और लोड करने के लिए `initialValue` या `editor.setHTML(html)` इस्तेमाल करें।
- स्ट्रक्चर्ड आउटपुट `editor.getJSON()` या `onChangeJSON` से मिलता है। लौटाए गए JSON में सीधे बदलाव न करें। सार्वजनिक API HTML लोड करती है।
- DOM एलिमेंट को किसी एक्सटेंशन सेट के अनुसार सीरियलाइज़ करने के लिए `toHTML(element, extensions)` और `toJSON(element, extensions)` इस्तेमाल करें।

पूरा उदाहरण [HTML सेव और रिस्टोर करना](/yurich/#save-and-restore-html) में है।

## React के साथ इस्तेमाल {#react-integration}

[React में स्टेट देखना](/yurich/features/react-state/) · [useToolbarButton](/yurich/api/use-editor/#use-toolbar-button)

- `useEditor` से एडिटर बनाएँ, उसे `EditorProvider` को दें और `EditorContent` से एडिट करने की जगह माउंट करें।
- Provider के अंदर `useEditorContext` से एडिटर पाएँ और `useToolbarButton` से बटन जोड़ें। सक्रिय फ़ॉर्मैट के लिए `useIsActive` और एडिटर से निकली वैल्यू के लिए `useEditorState` इस्तेमाल करें।
- `className` से स्टाइल दें और `ariaLabel` या `ariaDescribedBy` से नाम या विवरण दें।

नए फ़ॉर्मैट, ब्लॉक या कमांड के लिए [कस्टम एक्सटेंशन](/yurich/extensions/) देखें। पूरे सिग्नेचर [API रेफ़रेंस](/yurich/api/) में हैं।
