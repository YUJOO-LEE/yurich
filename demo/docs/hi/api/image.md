# चित्र {#image}

`yurich/image` · [गाइड](/yurich/features/image/) · केवल `Image` रजिस्टर करने पर चुनी, पेस्ट या ड्रॉप की गई फ़ाइलें डिवाइस पर ही रहती हैं। लोकल प्रीव्यू HTML और JSON में शामिल नहीं होते।

{{member:image-configure}}

लोकल प्रीव्यू के लिए `Image` और अपलोड के लिए नीचे वाला `image` रजिस्टर करें। `src` में बिना लॉगिन जानकारी का पूरा HTTP(S) URL दें।

| विकल्प | टाइप | विवरण |
| --- | --- | --- |
| `resize?` | `boolean` | `true` · `Image.configure({ resize: false })` से कोनों के हैंडल छिप जाते हैं। आप फिर भी `updateImage` से आकार बदल सकते हैं। |
| `allowSource?` | `(url: URL) => boolean` | `allowSource` से स्रोत सीमित करें। |
| `upload?` | `(files: File[], signal: AbortSignal) => Promise<(string \| ImageAttributes)[]>` | हर फ़ाइल के लिए उसी क्रम में एक URL या ऑब्जेक्ट दें। एक फ़ाइल के लिए भी ऐरे लौटाएँ। |
| `autoUpload?` | `boolean` | `upload` के साथ डिफ़ॉल्ट `true` है। फ़ॉर्म जमा करते समय अपलोड के लिए `false` रखें। |
| `onError?` | `(error: unknown, file: File) => void` | हर विफल फ़ाइल की त्रुटि मिलती है। |

{{example:image-configure}}

{{member:image-commands}}

| कमांड | मान | विवरण |
| --- | --- | --- |
| `pickImage` | — | फ़ाइलें चुनें |
| `uploadImage` | `File \| File[] \| FileList` | लोकल फ़ाइलें जोड़ें |
| `insertImage` | `ImageAttributes` | URL से जोड़ें |
| `updateImage` | `ImageUpdate` | चुना चित्र बदलें |
| `removeImage` | — | चुना चित्र हटाएँ |

[`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) से जोड़ने पर `updateImage` और `removeImage` के बटन तभी उपलब्ध होते हैं जब कोई इमेज चुनी गई हो।

आकार पिक्सेल में धनात्मक पूर्णांक है। `updateImage` में छूटे फ़ील्ड वैसे ही रहते हैं। `null` से आकार अपने आप तय होता है। `removeImage` सिर्फ़ दस्तावेज़ से चित्र हटाता है।

{{example:image-commands}}

{{member:upload-pending}}

`autoUpload: false` सेट करें और सहेजते समय `Image.uploadPending(editor)` को कॉल करें। `upload(files, signal)` को सभी बची हुई फ़ाइलें एक साथ मिलती हैं। हटाई गई और पहले से URL वाली तस्वीरें छोड़ दी जाती हैं। चल रहे अपलोड भी पूरे होने देता है। विफल होने पर ड्राफ़्ट खुला रखें और सहेजने से पहले फिर कोशिश करें।

{{example:upload-pending}}

`signal` को `fetch` में दें। किसी तस्वीर की आखिरी कॉपी हटाने पर पूरा अनुरोध रद्द हो जाता है। उसी अनुरोध की बाकी तस्वीरें फिर से भेज सकते हैं।

[Image](/yurich/features/image/) · [getHTML()](/yurich/api/editor-instance/#get-html)
