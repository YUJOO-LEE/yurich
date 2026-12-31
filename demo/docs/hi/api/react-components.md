# React कंपोनेंट {#react-components}

`EditorProvider` से एडिटर साझा करें और `EditorContent` से उसका फ़ील्ड दिखाएँ।

{{member:editor-provider}}

`useEditor()` से मिले इंस्टेंस को `editor` में दें। चाइल्ड कंपोनेंट में `useEditorContext()` से इसे पाएँ।

{{example:editor-provider}}

{{member:editor-content}}

उसी इंस्टेंस के साथ फ़ील्ड दोबारा माउंट करने पर सामग्री और इतिहास बने रहते हैं। सिर्फ़ `Image` रजिस्टर करके आप इमेज फ़ाइलें पेस्ट या ड्रॉप कर सकते हैं।

**`EditorContentProps`**

| प्रॉप | टाइप | विवरण |
| --- | --- | --- |
| `className?` | `string` | फ़ील्ड की CSS क्लास। |
| `ariaLabel?` | `string` | फ़ील्ड का सुलभ नाम। |
| `ariaDescribedBy?` | `string` | मदद का टेक्स्ट रखने वाले एलिमेंट की ID। |
| `placeholder?` | `string` | खाली फ़ील्ड में CSS से दिखने वाला संकेत। |

{{example:editor-content}}

`placeholder` फ़ील्ड पर `aria-placeholder` सेट करता है। टेक्स्ट, चित्र, तालिका और टास्क में से कुछ भी न होने पर `data-empty` भी जुड़ता है। संकेत दिखाने के लिए CSS का इस्तेमाल करें।

```css
.body[data-empty]:not(:focus)::before {
  content: attr(aria-placeholder);
  float: inline-start;
  height: 0;
  pointer-events: none;
  color: #767676;
}
```

[जल्दी शुरू करें](/yurich/#quick-start)
