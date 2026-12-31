# React हुक {#use-editor}

हुक को React कंपोनेंट के सबसे ऊपरी स्तर पर कॉल करें। `useToolbarButton` को `yurich/toolbar` से और बाकी हुक को `yurich` से इंपोर्ट करें।

{{member:use-editor-hook}}

कंपोनेंट के पूरे जीवनकाल में एडिटर का एक ही इंस्टेंस लौटाता है।

| विकल्प | टाइप | विवरण |
| --- | --- | --- |
| `extensions` | `Extension[]` | एक्सटेंशन की अनिवार्य सूची। |
| `initialValue?` | `string` | शुरुआत में एक बार पढ़ा जाने वाला HTML। |
| [`readOnly?`](/yurich/api/editor-instance/#set-editable) | `boolean` | संपादन बंद करता है। बाद में मान बदल सकते हैं। (डिफ़ॉल्ट `false`) |
| `inputRules?` | `boolean` | टाइप करते समय अपने आप फ़ॉर्मैट लागू करता है। `inputRules: false` पर भी कमांड काम करते हैं। (डिफ़ॉल्ट `true`) |
| `autoLink?` | `boolean` | `Link` के साथ URL के बाद स्पेस या Enter दबाने पर या URL पेस्ट करने पर लिंक बनता है। चुने हुए टेक्स्ट पर URL पेस्ट करने से उसी टेक्स्ट पर लिंक लगता है। (`true`) |
| [`maxLength?`](/yurich/api/content/#get-character-count) | `number` | अधिकतम वर्ण संख्या। डिफ़ॉल्ट रूप से कोई सीमा नहीं है। पेस्ट करने पर केवल उतने वर्ण जुड़ते हैं जितने के लिए जगह है। |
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

टूलबार बटन के अलावा कहीं और सक्रिय फ़ॉर्मैट दिखाने के लिए उसकी स्थिति को सब्सक्राइब करें।

{{example:use-is-active}}

{{member:use-toolbar-button}}

लौटाए गए प्रॉप्स को `<button>` पर लगाएँ। हुक `type="button"` सेट करता है और एडिटर के रीड-ओनली या अनमाउंट होने पर बटन को निष्क्रिय करता है। यह चयन बनाए रखता है और कमांड चलाने से पहले एडिटर पर फ़ोकस करता है।

| कमांड | बटन का व्यवहार |
| --- | --- |
| `toggleBold`, `setHeading` | लागू फ़ॉर्मैट के अनुसार `aria-pressed` अपडेट होता है। `mark()` और `block()` से बने टॉगल भी ऐसे ही काम करते हैं। |
| `clearFormatting` | कुछ चुनने पर ही बटन उपलब्ध होता है। `pickImage` की तरह इस एक बार की कार्रवाई पर `aria-pressed` नहीं लगता। |
| `removeLink` | कर्सर या चयन किसी लिंक में होने पर उपलब्ध होता है। |
| `updateImage`, `removeImage` | इमेज चुनने पर उपलब्ध होता है। |
| `mergeCells`, `splitCell` | कम से कम दो सेल को आयत के रूप में चुनकर मर्ज कर सकते हैं। मर्ज किए गए सेल को अलग कर सकते हैं। |

[कस्टम बटन](/yurich/extensions/extension-object/) के लिए `action` और ज़रूरत होने पर `state` दें। दोनों फ़ंक्शन को वही एडिटर मिलता है। फ़ोकस लौटने पर `action` चलता है।

`state` बटन को निष्क्रिय करने के लिए `disabled` और `aria-pressed` सेट करने के लिए `pressed` लौटा सकता है। एक बार की कार्रवाई के लिए `pressed` छोड़ दें। फ़ोकस स्वयं संभालने के लिए अपने हैंडलर में `editor.execute()` कॉल करें।

{{example:use-toolbar-button}}

{{member:use-can-undo}}

अनडू की उपलब्धता के अपडेट लेता है।

{{example:use-can-undo}}

{{member:use-can-redo}}

रीडू की उपलब्धता के अपडेट लेता है।

{{example:use-can-redo}}

[React स्थिति जोड़ें](/yurich/features/react-state/)
