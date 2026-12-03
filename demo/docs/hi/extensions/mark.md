# इनलाइन फ़ॉर्मैट बनाएँ {#mark}

पंक्ति के एक हिस्से पर फ़ॉर्मैट लगाने के लिए `mark()` इस्तेमाल करें। **Yurich** चुनें और **{{copy:highlight}}** दबाएँ। चुना हुआ शब्द `<mark>` में आएगा।

{{example:custom-mark}}

## नतीजा {#result}

`editor.getHTML()` से मिले HTML में केवल **Yurich** `<mark>` टैग में है।

```html
{{copy:highlightResult}}
```

नीचे `editor.getJSON()` से मिले दस्तावेज़ ट्री में **Yurich** का टेक्स्ट नोड है। इसके `marks` में `mark()` से रजिस्टर किया गया फ़ॉर्मैट नाम `highlight` है।

```json
{
  "type": "text",
  "text": "Yurich",
  "marks": [{ "type": "highlight" }]
}
```

टैग के नाम छोटे अक्षरों में लिखें। समान इनपुट टैग के लिए `mark()` में `aliases` इस्तेमाल करें।

[एक्सटेंशन की जाँच करें](/yurich/extensions/verify/)
