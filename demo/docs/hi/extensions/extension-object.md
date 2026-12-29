# एक्सटेंशन ऑब्जेक्ट बनाएँ {#extension-object}

ऐट्रिब्यूट, एक से ज़्यादा कमांड या अपनी सक्रिय स्थिति के लिए `Extension` ऑब्जेक्ट इस्तेमाल करें। इस उदाहरण में `<cite>` टैग पर अंकों वाला पहचानकर्ता सेव होता है।

**{{copy:citationTitle}}** चुनें और **{{copy:citation}}** दबाएँ। HTML आउटपुट में `<cite data-id="42">{{copy:citationTitle}}</cite>` दिखेगा। दोबारा दबाने पर फ़ॉर्मैट हटता है और नाम बना रहता है।

{{example:citation}}

`Citation` को एक्सटेंशन सूची में जोड़ें। टेक्स्ट चुनकर `editor.execute('setCitation', '42')` चलाएँ और `editor.getHTML()` से नतीजा देखें। टूलबार की स्थिति के लिए `useIsActive(editor, 'citation')` इस्तेमाल करें।

[एक्सटेंशन की जाँच करें](/yurich/extensions/verify/)
