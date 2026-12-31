# एक्सटेंशन {#extensions}

कमांड चलाने से पहले `useEditor({ extensions })` में एक्सटेंशन रजिस्टर करें।

## बिल्ट-इन एक्सटेंशन {#built-in}

`import { Bold, Link, Heading } from 'yurich'`

| फ़ॉर्मैट | कमांड |
| --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` |
| [`Code`](/yurich/features/code/) | `toggleCode` |
| [`Link`](/yurich/features/link/) | `setLink`, `removeLink` |
| [`Heading`](/yurich/features/heading/) | 1 से 6 की संख्या के साथ `setHeading`, `removeHeading` |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` |
| [`TextAlign`](/yurich/features/text-align/) | `alignLeft`, `alignCenter`, `alignRight`, `alignJustify` |

[Image](/yurich/api/image/) · [Mention, SlashCommands, Suggestion](/yurich/api/suggestion/)

[TaskList](/yurich/api/task-list/) · [Table](/yurich/api/table/) · [CodeHighlight](/yurich/api/code-highlight/) (v0.7+)

{{member:mark}}

टैग छोटे अक्षरों में दें। दोनों फ़ंक्शन `toggle` के बाद नाम का पहला अक्षर बड़ा करके कमांड बनाते हैं।

{{example:mark}}

[toggleHighlight](/yurich/extensions/mark/)

{{member:block}}

{{example:block}}

[toggleCallout](/yurich/extensions/block/)

{{member:extension}}

इन फ़ील्ड से `Extension` ऑब्जेक्ट बनाएँ। ऐट्रिब्यूट जाँच और कस्टम कमांड का उदाहरण [एक्सटेंशन ऑब्जेक्ट बनाएँ](/yurich/extensions/extension-object/) में है।

| फ़ील्ड | टाइप | विवरण |
| --- | --- | --- |
| `name` | `string` | एक्सटेंशन का अलग नाम |
| `marks?` | `MarkSpec[]` | इनलाइन टैग, JSON प्रकार, उपनाम और ऐट्रिब्यूट नियम |
| `blocks?` | `BlockSpec[]` | ब्लॉक टैग, JSON प्रकार, उपनाम और तय JSON ऐट्रिब्यूट |
| `blockStyles?` | `Record<string, readonly string[]>` | ब्लॉक पर मौजूद रहने वाली CSS प्रॉपर्टी और वैल्यू |
| `commands?` | `Record<string, CommandFn>` | नाम को एडिटर और वैल्यू लेने वाले फ़ंक्शन से जोड़ें |
| `keyboardShortcuts?` | `Record<string, string>` | कुंजियों के कॉम्बिनेशन को कमांड से जोड़ें |
| `isActive?` | `(editor: EditorInstance, command?: string, value?: unknown) => boolean` | सक्रिय फ़ॉर्मैट बताता है। कस्टम टॉगल को कमांड के नाम से जोड़ने पर `useToolbarButton` इस मान से `aria-pressed` सेट करता है। |

[Extension](/yurich/extensions/reference/) · [editor.execute()](/yurich/api/commands-and-state/#execute)
