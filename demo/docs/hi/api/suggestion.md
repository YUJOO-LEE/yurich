# ऑटोकम्प्लीट {#suggestion}

`yurich/suggestion` (v0.6+) · [गाइड](/yurich/features/suggestion/) · हर एडिटर में एक `SuggestionList` या एक `useSuggestion(editor)` इस्तेमाल करें।

{{member:mention}}

सीधे जोड़ने के लिए `Mention` रजिस्टर करें। `@` से खोजने के लिए `configure` को `items` दें।

| फ़ील्ड | टाइप | विवरण |
| --- | --- | --- |
| `id` | `string \| number` | खाली या सिर्फ़ स्पेस वाली स्ट्रिंग स्वीकार नहीं होती। संख्या सीमित होनी चाहिए। |
| `label` | `string` | नाम के पहले `@` न लगाएँ। |

{{example:mention}}

{{member:insert-mention}}

कर्सर पर पूरा नाम जुड़ता है। पेस्ट किए गए ID और अनुमतियाँ सर्वर पर जाँचें। HTML और JSON में ID स्ट्रिंग के रूप में रहती है। Markdown में सिर्फ़ दिखने वाला नाम रहता है।

{{example:insert-mention}}

{{member:suggestion-items}}

ऐरे में `label` के किसी भी हिस्से से मिलान होता है। छोटे और बड़े अक्षरों में अंतर नहीं होता। फ़ंक्शन को ट्रिगर के बिना खोज शब्द मिलता है और वह दिखाने के लिए नतीजे देता है। पुराना अनुरोध रद्द करने के लिए `signal` को `fetch` में भेजें।

{{example:suggestion-items}}

{{member:slash-commands}}

पंक्ति की शुरुआत में `/` उपलब्ध कमांड दिखाता है। ऐरे दें और हर कमांड का एक्सटेंशन भी रजिस्टर करें।

{{example:slash-commands}}

{{member:suggestion-options}}

ट्रिगर खाली नहीं हो सकता और उसमें स्पेस नहीं हो सकता। पहले स्पेस पर खोज बंद होती है। `onSelect` से पहले ट्रिगर और खोज शब्द हट जाते हैं।

{{example:custom-trigger}}

{{member:suggestion-list}}

नतीजे होने पर ही बटन दिखते हैं। डिफ़ॉल्ट `ariaLabel` ट्रिगर है।

| फ़ील्ड | टाइप | विवरण |
| --- | --- | --- |
| `editor` | `EditorInstance` | `useEditor()` |
| `className?` | `string` | CSS |
| `ariaLabel?` | `string` | `aria-label` |

{{member:use-suggestion}}

सूची बंद होने पर `null` मिलता है। फ़ोकस और कीबोर्ड नेविगेशन बनाए रखने के लिए नीचे दिए गए प्रॉप्स लगाएँ।

| रिटर्न मान | टाइप | विवरण |
| --- | --- | --- |
| `trigger`, `query` | `string` | `@John` → `@`, `John` |
| `items` | `readonly SuggestionItem[]` | मौजूदा नतीजे |
| `activeIndex` | `number` | सक्रिय विकल्प का इंडेक्स, 0 से शुरू |
| `loading` | `boolean` | नतीजों का इंतज़ार |
| `error?` | `unknown` | खोज की त्रुटि |
| `select` | `(index: number) => void` | विकल्प चुनें |
| `close` | `() => void` | लिखे हुए शब्द रखकर बंद करें |
| `listProps` | `object` | `role="listbox"`, `id`, `aria-busy` |
| `getItemProps` | `(index: number) => object` | `role="option"`, `id`, `tabIndex`, `aria-selected`, `onMouseDown`, `onClick` |

{{example:use-suggestion}}

[ऑटोकम्प्लीट](/yurich/features/suggestion/) · [getSelectionRect()](/yurich/api/selection/#get-selection-rect)
