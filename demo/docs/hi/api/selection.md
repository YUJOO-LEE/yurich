# चयन {#selection}

डायलॉग खोलने से पहले चयन सेव करें ताकि उसे बंद करने पर आप उसी जगह से संपादन जारी रख सकें।

{{member:get-selection}}

कर्सर की जगह या चुनी गई रेंज सेव करता है। वही ऑब्जेक्ट `restoreSelection()` को दें।

| रिटर्न मान | विवरण |
| --- | --- |
| `EditorSelection` | मौजूदा चयन। सिर्फ़ कर्सर होने पर `collapsed` का मान `true` है। |
| `null` | चयन एडिटर के बाहर है या IME कंपोज़िशन चल रहा है। |

{{example:get-selection}}

{{member:restore-selection}}

फ़ोकस और चयन की दिशा बहाल करता है। सफल होने पर `true` लौटाता है। दस्तावेज़ बदलने पर या IME कंपोज़िशन के दौरान `false` लौटाता है।

| पैरामीटर | टाइप | विवरण |
| --- | --- | --- |
| `saved` | `EditorSelection \| null` | इसी एडिटर के `getSelection()` से मिला मूल ऑब्जेक्ट। `null` देने पर चयन बहाल नहीं होता। |

{{example:restore-selection}}

{{member:get-selected-text}}

चुना गया टेक्स्ट लौटाता है और पैराग्राफ़ के बीच नई लाइन रखता है। कोई टेक्स्ट न चुना हो तो खाली स्ट्रिंग मिलती है।

{{example:get-selected-text}}

{{member:get-selection-rect}}

व्यूपोर्ट के सापेक्ष रेंज की सीमाएँ लौटाता है। रेंज न होने पर `null` मिलता है। कर्सर का आयत खाली हो सकता है।

{{example:get-selection-rect}}

{{member:focus}}

कीबोर्ड फ़ोकस माउंट किए गए एडिटर पर ले जाता है।

{{example:focus}}

[replaceSelection](/yurich/api/content/#replace-selection)
