# इतिहास {#history}

`editor.history` (`EditorHistory`) से सामग्री और चयन एक साथ बहाल करें। रीड-ओनली मोड में अनडू और रीडू बंद रहते हैं।

{{member:undo}}

पिछला बदलाव वापस लेता है। 300 मिलीसेकंड से कम अंतर पर दबाई गई कुंजियाँ एक ही चरण में गिनी जाती हैं।

{{example:undo}}

{{member:redo}}

पिछला अनडू किया हुआ बदलाव फिर लागू करता है। नया बदलाव रीडू स्टैक साफ़ कर देता है।

{{example:redo}}

{{member:can-undo}}

अनडू उपलब्ध हो तो `true` लौटाता है। React में अपडेट पाने के लिए `useCanUndo` इस्तेमाल करें।

{{example:can-undo}}

{{member:can-redo}}

रीडू उपलब्ध हो तो `true` लौटाता है। React में अपडेट पाने के लिए `useCanRedo` इस्तेमाल करें।

{{example:can-redo}}

[संपादन और इतिहास](/yurich/features/history/)
