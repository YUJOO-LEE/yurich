# सिंटैक्स हाइलाइटिंग {#code-highlight}

`yurich/code-highlight` (v0.7+) · [गाइड](/yurich/features/code-highlight/)

`import { CodeHighlight } from 'yurich/code-highlight';`

{{member:code-language}}

सभी चुने गए ब्लॉक की भाषा तय करें। पैराग्राफ़ कोड ब्लॉक में बदल जाते हैं। `isActive` एक ही भाषा के अलग नाम जैसे `ts` और `typescript` पहचानता है।

{{example:syntax}}

| क्रिया | परिणाम |
| --- | --- |
| `toggleCodeBlock` | `<p>` ↔ `<pre>` |
| `setCodeLanguage` | JavaScript, TypeScript, JSON, HTML, XML, CSS, Python |

डिफ़ॉल्ट भाषा JavaScript है। अज्ञात भाषा में कोड बिना रंगों के दिखता है।

| फ़ॉर्मैट | परिणाम |
| --- | --- |
| HTML | `<pre data-language="ts">` · रंग केवल एडिटर में दिखते हैं। HTML में भाषा सहेजी जाती है और रंग के टैग नहीं जुड़ते। |
| JSON | `getJSON().content[0].attrs.language` → `'ts'` (`codeBlock`) |
| CSS | CSS Custom Highlight के बिना भी कोड को बिना रंगों के संपादित कर सकते हैं। |
