# React हुक {#use-editor}

`yurich` से हुक इंपोर्ट करें और उन्हें React कंपोनेंट के सबसे ऊपरी स्तर पर कॉल करें।

{{member:use-editor-hook}}

कंपोनेंट के पूरे जीवनकाल में एडिटर का एक ही इंस्टेंस लौटाता है।

| विकल्प | टाइप | विवरण |
| --- | --- | --- |
| `extensions` | `Extension[]` | एक्सटेंशन की अनिवार्य सूची। |
| `initialValue?` | `string` | शुरुआत में एक बार पढ़ा जाने वाला HTML। |
| [`readOnly?`](/yurich/api/editor-instance/#set-editable) | `boolean` | संपादन बंद करता है। बाद में मान बदल सकते हैं। (डिफ़ॉल्ट `false`) |
| [`onChange?`](/yurich/api/events/#on-change) | `(html: string) => void` | अपडेट किया गया HTML मिलता है। |
| [`onChangeJSON?`](/yurich/api/events/#on-change-json) | `(json: DocumentJSON) => void` | अपडेट किया गया दस्तावेज़ ट्री मिलता है। |
| `sanitize?` | `boolean` | आउटपुट में HTML फ़िल्टर करता है। (डिफ़ॉल्ट `true`) |
| `historyLimit?` | `number` | अनडू के चरणों की अधिकतम संख्या। (डिफ़ॉल्ट `100`) |
| [`markdown?`](/yurich/api/editor-instance/#get-markdown) | `typeof Markdown` | Markdown इंपोर्ट और एक्सपोर्ट चालू करता है। |

{{example:use-editor-hook}}

{{member:use-editor-context}}

सबसे नज़दीकी `EditorProvider` का एडिटर लौटाता है। प्रोवाइडर के बाहर कॉल करने पर त्रुटि आती है।

{{example:use-editor-context}}

{{member:use-editor-state}}

चुना हुआ मान बदलने पर कंपोनेंट फिर रेंडर होता है। हर बार नया ऑब्जेक्ट लौटाने से अतिरिक्त रेंडर होते हैं।

{{example:use-editor-state}}

{{member:use-is-active}}

टूलबार बटन की स्थिति दिखाने के लिए कमांड या फ़ॉर्मैट के सक्रिय होने की जानकारी लेता है।

{{example:use-is-active}}

{{member:use-can-undo}}

अनडू की उपलब्धता के अपडेट लेता है।

{{example:use-can-undo}}

{{member:use-can-redo}}

रीडू की उपलब्धता के अपडेट लेता है।

{{example:use-can-redo}}

[React स्थिति जोड़ें](/yurich/features/react-state/)
