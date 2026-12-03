# कस्टम ब्लॉक बनाएँ {#block}

पूरे पैराग्राफ़ पर फ़ॉर्मैट लगाने के लिए `block()` इस्तेमाल करें। पैराग्राफ़ में कर्सर रखें और **{{copy:callout}}** दबाएँ। पैराग्राफ़ `<aside>` बन जाएगा।

{{example:custom-block}}

## नतीजा {#result}

`editor.getHTML()` से मिले HTML में पूरा अनुच्छेद `<aside>` ब्लॉक बन जाता है।

```html
{{copy:calloutResult}}
```

नीचे `editor.getJSON()` से मिले दस्तावेज़ का पहला ब्लॉक है। इसका `type` `callout` है, जो `block()` से रजिस्टर किया गया नाम है।

```json
{
  "type": "callout",
  "content": [
    { "type": "text", "text": {{js:calloutSample}} }
  ]
}
```

[एक्सटेंशन की जाँच करें](/yurich/extensions/verify/)
