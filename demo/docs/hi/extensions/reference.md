# एक्सटेंशन रेफ़रेंस {#reference}

इन फ़ील्ड से `Extension` ऑब्जेक्ट बनाएँ। ऐट्रिब्यूट जाँच और कस्टम कमांड का उदाहरण [एक्सटेंशन ऑब्जेक्ट बनाएँ](/yurich/extensions/extension-object/) में है।

| फ़ील्ड | इस्तेमाल |
| --- | --- |
| `name` | एक्सटेंशन का अलग नाम |
| `marks` | इनलाइन टैग, JSON प्रकार, उपनाम और ऐट्रिब्यूट नियम |
| `blocks` | ब्लॉक टैग, JSON प्रकार, उपनाम और तय JSON ऐट्रिब्यूट |
| `blockStyles` | ब्लॉक पर मौजूद रहने वाली CSS प्रॉपर्टी और वैल्यू |
| `commands` | नाम को एडिटर और वैल्यू लेने वाले फ़ंक्शन से जोड़ें |
| `keyboardShortcuts` | कुंजियों के कॉम्बिनेशन को कमांड से जोड़ें |
| `isActive` | सक्रिय फ़ॉर्मैट बताता है। कस्टम टॉगल को कमांड के नाम से जोड़ने पर `useToolbarButton` इस मान से `aria-pressed` सेट करता है। |

ऐट्रिब्यूट का नियम रखने वाली वैल्यू या `null` लौटाता है। `setMark`, `setBlock` और `setBlockStyle` जैसे सार्वजनिक मेथड इस्तेमाल करें। सीधे DOM में बदलाव के लिए [`editor.change(edit)`](/yurich/api/content/#change) के अंदर एडिट करें ताकि हिस्ट्री और नॉर्मलाइज़ेशन अपडेट हों। सभी मेथड [एक्सटेंशन API](/yurich/api/commands-and-state/) में हैं।

[mark(), block(), Extension](/yurich/api/extensions/)
