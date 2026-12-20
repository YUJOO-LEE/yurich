# सीरियलाइज़र {#serializers}

एडिटर के बाहर किसी एलिमेंट की सामग्री पर एक्सटेंशन का स्कीमा लागू करें।

{{member:to-html}}

एलिमेंट के अंदर का साफ़ किया हुआ HTML लौटाता है। `Bold` से `<b>` बदलकर `<strong>` हो जाता है।

{{example:to-html}}

{{member:to-json}}

दस्तावेज़ का ट्री लौटाता है। सबसे ऊपर के ब्लॉक `doc.content` में मिलते हैं। मिले हुए ऑब्जेक्ट को न बदलें।

{{example:to-json}}

[HTML और JSON आउटपुट](/yurich/features/html-and-json/) · [एक्सटेंशन फ़ील्ड](/yurich/extensions/reference/)
