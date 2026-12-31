# सामग्री {#content}

कर्सर पर सामग्री डालें या चुना गया हिस्सा बदलें। रीड-ओनली मोड और IME कंपोज़िशन के दौरान बदलाव लागू नहीं होते।

{{member:insert-text}}

सादा टेक्स्ट डालता है या चुने गए हिस्से को बदलता है। लाइन ब्रेक बनाए रखता है और HTML टैग को टेक्स्ट मानता है।

{{example:insert-text}}

{{member:insert-html}}

HTML डालने से पहले पेस्ट वाला स्कीमा लागू करता है। उदाहरण के लिए `Bold` चालू करें।

{{example:insert-html}}

{{member:replace-selection}}

चुनी गई रेंज को सादे टेक्स्ट से बदलता है। खाली स्ट्रिंग देने पर चुना गया हिस्सा हट जाता है। सिर्फ़ कर्सर होने पर दस्तावेज़ नहीं बदलता।

| पैरामीटर | टाइप | विवरण |
| --- | --- | --- |
| `text` | `string` | चुने गए हिस्से की जगह डालने वाला सादा टेक्स्ट। |

{{example:replace-selection}}

{{member:get-text}}

सादा टेक्स्ट लौटाता है। ब्लॉक के बीच और `<br>` की जगह नई लाइन आती है।

{{example:get-text}}

{{member:get-character-count}}

`getCharacterCount()` और `maxLength` की गिनती एक जैसी है। `👍🏽`, `👨‍👩‍👧‍👦` और नई पंक्ति में से हर एक को एक वर्ण गिना जाता है।

{{example:get-character-count}}

{{member:get-word-count}}

`Intl.Segmenter` से मिले उन शब्द खंडों को गिनता है जिनमें अक्षर या अंक हैं।

{{example:get-word-count}}

{{member:is-empty}}

टेक्स्ट, चित्र, तालिका और टास्क में से कुछ भी न हों तो `true` लौटाता है। खाली लाइनें नहीं गिनी जातीं। स्पेस को टेक्स्ट माना जाता है।

{{example:is-empty}}

{{member:clear-content}}

दस्तावेज़ खाली करता है। एक बार अनडू करने पर पिछली सामग्री वापस मिलती है।

{{example:clear-content}}

{{member:change}}

DOM में बदलाव करता है, दस्तावेज़ की संरचना सामान्य करता है और बदलाव इतिहास में दर्ज करता है।

{{example:change}}

[getHTML](/yurich/api/editor-instance/#get-html) · [setHTML](/yurich/api/editor-instance/#set-html) · [getJSON](/yurich/api/editor-instance/#get-json)
