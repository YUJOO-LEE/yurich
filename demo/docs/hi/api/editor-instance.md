# एडिटर {#editor-instance}

`useEditor()` से मिले इंस्टेंस से एडिटिंग मोड बदलें, दस्तावेज़ पढ़ें या उसे बदलें।

{{member:is-editable}}

एडिटिंग चालू होने पर `true` लौटाता है। कंट्रोल को अपडेट रखने के लिए [useEditorState](/yurich/api/use-editor/#use-editor-state) इस्तेमाल करें।

{{example:is-editable}}

{{member:set-editable}}

`false` देने पर टाइप करना, पेस्ट करना, कमांड चलाना, अनडू और रीडू बंद हो जाते हैं। आप अब भी टेक्स्ट चुन सकते हैं, कॉपी कर सकते हैं और दस्तावेज़ लोड कर सकते हैं। मोड बदलने पर इतिहास बना रहता है।

अगर `useEditor` में `readOnly` भी दिया है, तो दोबारा रेंडर होने पर `setEditable()` से चुना गया मोड तब तक बना रहता है जब तक `readOnly` का मान नहीं बदलता।

{{example:set-editable}}

{{member:el}}

संपादन के लिए DOM एलिमेंट। फ़ील्ड पहली बार माउंट होने तक इसका मान `null` रहता है।

{{example:el}}

{{member:extensions}}

रजिस्टर किए गए एक्सटेंशन। हर एक्सटेंशन का नाम उसके `name` में मिलता है।

{{example:extensions}}

{{member:get-html}}

दस्तावेज़ का HTML लौटाता है। डिफ़ॉल्ट रूप से स्कीमा टैग और एट्रिब्यूट फ़िल्टर करता है।

{{example:get-html}}

{{member:set-html}}

पूरा दस्तावेज़ बदलता है। पहली बार माउंट होने से पहले कॉल करने पर शुरुआती सामग्री सेट करता है।

| पैरामीटर | टाइप | विवरण |
| --- | --- | --- |
| `html` | `string` | नए दस्तावेज़ का HTML। |
| `options.history?` | `boolean` | डिफ़ॉल्ट मान `true` अनडू का एक चरण जोड़ता है। पुराना इतिहास साफ़ करने के लिए `false` दें। |

{{example:set-html}}

{{member:get-json}}

दस्तावेज़ का ट्री लौटाता है। सबसे ऊपर के ब्लॉक `doc.content` में मिलते हैं। मिले हुए ऑब्जेक्ट को न बदलें।

{{example:get-json}}

[DocumentJSON, NodeJSON, MarkJSON](/yurich/api/serializers/#document-json)

{{member:get-markdown}}

दस्तावेज़ को Markdown में एक्सपोर्ट करने के लिए `yurich/markdown` से `Markdown` को इंपोर्ट करके `useEditor` में रजिस्टर करें।

{{example:get-markdown}}

{{member:set-markdown}}

`Markdown` चालू होने पर पूरा दस्तावेज़ बदलता है। उदाहरण में बोल्ड फ़ॉर्मैट बनाए रखने के लिए `Bold` जोड़ें।

| पैरामीटर | टाइप | विवरण |
| --- | --- | --- |
| `source` | `string` | नए दस्तावेज़ का Markdown। |
| `options.history?` | `boolean` | डिफ़ॉल्ट मान `true` अनडू का एक चरण जोड़ता है। पुराना इतिहास साफ़ करने के लिए `false` दें। |

{{example:set-markdown}}

[HTML भेजें या लौटाएँ](/yurich/#save-and-restore-html) · [संपादन और इतिहास](/yurich/features/history/)

{{member:set-options}}

दिए गए विकल्प अपडेट करता है। दस्तावेज़ बदलने के लिए `setHTML()` इस्तेमाल करें। एडिटर बनाते समय `initialValue` और `historyLimit` सेट करें।

{{example:set-options}}

[EditorOptions](/yurich/api/use-editor/#use-editor-hook)

{{member:mount}}

React में `EditorContent` और `useEditor` इन्हें संभालते हैं। अपना कंटेनर जोड़ते समय ही सीधे कॉल करें। एडिटर को `host` में जोड़ता है।

{{member:unmount}}

फ़ील्ड हटाता है। दोबारा जोड़ने पर सामग्री और इतिहास बने रहते हैं।

{{member:destroy}}

बाकी सूचनाएँ रद्द करके अपलोड संसाधन मुक्त करता है। `useEditor` सफ़ाई के समय इसे कॉल करता है।
