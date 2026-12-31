# तालिका {#table}

`yurich/table` (v0.7+) · [गाइड](/yurich/features/table/)

`import { Table } from 'yurich/table';`

{{member:insert-table}}

डिफ़ॉल्ट तालिका में दो पंक्तियाँ और दो कॉलम हैं। आकार बदलने के लिए धनात्मक पूर्णांक दें।

`insertTable` को सीधे कॉल करने से पहले एडिटर में कर्सर को तालिका के बाहर रखें। `useToolbarButton(editor, 'insertTable')` का इस्तेमाल करने पर बटन पर पहले क्लिक से ही एडिटर को फ़ोकस मिलता है।

{{example:grid}}

{{member:merge-cells}}

आयताकार चयन के सेल मिलाएँ या मौजूदा सेल से शुरू होने वाले क्षेत्र का आकार दें।
सबसे ऊपर बाएँ सेल से शुरू करके सामग्री पंक्ति के क्रम में जुड़ती है। हर भरे हुए सेल की सामग्री नई लाइन पर आती है। फ़ॉर्मैट और चित्र बने रहते हैं। खाली सेल से कोई नई लाइन नहीं जुड़ती।

आकार न देने पर कम से कम दो सेल चुनें। `isActive('mergeCells')` से जाँचें कि चुने गए सेल मिल सकते हैं या नहीं। `isActive('splitCell')` से जाँचें कि मौजूदा सेल बाँटा जा सकता है या नहीं।

टूलबार में [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) चयन के अनुसार तय करता है कि `mergeCells` और `splitCell` उपलब्ध हैं या नहीं।

| क्रिया | परिणाम |
| --- | --- |
| `addRowBefore` / `addRowAfter` | मौजूदा सेल के ऊपर या नीचे पंक्ति जोड़ें। |
| `addColumnBefore` / `addColumnAfter` | बाईं या दाईं ओर कॉलम जोड़ें। |
| `deleteRow` / `deleteColumn` / `deleteTable` | मौजूदा पंक्ति, कॉलम या पूरी तालिका हटाएँ। |
| `splitCell` | सेल बाँटें। सामग्री ऊपर बाएँ सेल में रहती है। |
| `Tab` / `Shift+Tab` | Tab अगले सेल पर और Shift+Tab पिछले सेल पर जाता है। अंतिम सेल में Tab से नई पंक्ति जुड़ती है। |

| फ़ॉर्मैट | परिणाम |
| --- | --- |
| HTML | `rowspan` / `colspan` |
| `<caption>` | `getJSON().content[0]` → `table` → `tableCaption` |
| JSON | `getJSON().content[0]` → `table` → `tableHead` / `tableBody` / `tableFoot` → `tableRow` → `tableHeader` / `tableCell` (`attrs.rowSpan`, `attrs.colSpan`) |
| Markdown | मिले हुए सेल बनाए रखने के लिए HTML सहेजें। Markdown पहली पंक्ति को हेडर मानता है और सेल का विलय नहीं रखता। |
