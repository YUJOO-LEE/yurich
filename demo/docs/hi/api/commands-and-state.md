# फ़ॉर्मैटिंग {#commands-and-state}

रजिस्टर किए गए एक्सटेंशन की कमांड चलाएँ और चुने गए हिस्से की फ़ॉर्मैटिंग जाँचें।

{{member:execute}}

नाम से कमांड चलाता है। अज्ञात कमांड देने पर त्रुटि आती है। इस उदाहरण के लिए `Bold` और `Heading` चाहिए।

| पैरामीटर | टाइप | विवरण |
| --- | --- | --- |
| `command` | `string` | चलाने वाली कमांड का नाम। |
| `value?` | `unknown` | कमांड को दिया जाने वाला मान। |

{{example:execute}}

[`Mention`](/yurich/api/suggestion/#insert-mention) (`yurich/suggestion` v0.6+) · `editor.execute('insertMention', { id: '42', label: '{{copy:person}}' })` → `@{{copy:person}}`

{{member:clear-formatting}}

चुने हुए टेक्स्ट से लिंक और इनलाइन फ़ॉर्मैट हटाता है। टेक्स्ट और ब्लॉक बने रहते हैं। इसी नाम से रजिस्टर की गई कमांड को प्राथमिकता मिलती है।

{{example:clear-formatting}}

{{member:is-active}}

जाँचता है कि कमांड या एक्सटेंशन सक्रिय है या नहीं। React बटन को [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) से जोड़ें। केवल सक्रिय स्थिति को सब्सक्राइब करने के लिए [`useIsActive`](/yurich/api/use-editor/#use-is-active) इस्तेमाल करें।

{{example:is-active}}

{{member:toggle-mark}}

पूरे चयन पर मार्क लगा हो तो उसे हटाता है, वरना लगाता है। कर्सर पर अगली इनपुट का फ़ॉर्मैट बदलता है।

{{example:toggle-mark}}

{{member:set-mark}}

मार्क लगाने या अपडेट करने से पहले एट्रिब्यूट जाँचता है। कर्सर पर `text` डालकर उस पर मार्क लगाता है।

{{example:set-mark}}

{{member:remove-mark}}

चुने गए हिस्से से मार्क हटाता है। सिर्फ़ कर्सर हो तो उसके आसपास का पूरा मार्क हटाता है।

{{example:remove-mark}}

{{member:is-mark-active}}

पूरे चयन या टाइप करने की जगह पर मार्क की जाँच करता है।

{{example:is-mark-active}}

{{member:set-block}}

चुने गए ब्लॉक को रजिस्टर किए गए टैग में बदलता है। पैराग्राफ़ के लिए `p` दें।

{{example:set-block}}

{{member:toggle-block}}

सभी ब्लॉक दिए गए टैग से मेल खाते हों तो उन्हें पैराग्राफ़ में बदलता है। वरना उन पर टैग लगाता है।

{{example:toggle-block}}

{{member:is-block-active}}

जाँचता है कि सभी चुने गए ब्लॉक दिए गए टैग से मेल खाते हैं या नहीं।

{{example:is-block-active}}

{{member:toggle-list}}

क्रमांक वाली (`ol`) या बुलेट वाली (`ul`) सूची चालू या बंद करता है। किसी आइटम और उसके उप-आइटम को एक साथ चुनकर सूची का प्रकार बदलने पर केवल मुख्य आइटम बदलता है। उप-सूची का प्रकार और इंडेंट वही रहते हैं।

[`TaskList`](/yurich/api/task-list/) · `editor.toggleList('task')` · `editor.isListActive('task')`

{{example:toggle-list}}

{{member:is-list-active}}

जाँचता है कि सभी चुने गए ब्लॉक दिए गए प्रकार की सूची के आइटम हैं या नहीं। मुख्य और उप-आइटम साथ चुनने पर मुख्य आइटम की सूची का प्रकार देखा जाता है।

{{example:is-list-active}}

{{member:set-block-style}}

चुने गए ब्लॉक पर `blockStyles` में स्वीकृत प्रॉपर्टी और मान लागू करता है।

{{example:set-block-style}}

{{member:get-block-style}}

पहले चुने गए ब्लॉक की इनलाइन स्टाइल का मान लौटाता है। स्टाइल न हो तो `null` मिलता है।

{{example:get-block-style}}

[React स्थिति जोड़ें](/yurich/features/react-state/)

[useToolbarButton](/yurich/api/use-editor/#use-toolbar-button) · [useEditorState](/yurich/api/use-editor/#use-editor-state) · [useIsActive](/yurich/api/use-editor/#use-is-active)
