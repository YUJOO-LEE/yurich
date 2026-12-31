# चेकलिस्ट {#task-list}

`yurich/task-list` (v0.7+) · [गाइड](/yurich/features/task-list/)

`import { TaskList } from 'yurich/task-list';`

{{member:tasks}}

पैराग्राफ़ को कार्यों में बदलें और पूरे किए गए कार्यों पर निशान लगाएँ।

| क्रिया | परिणाम |
| --- | --- |
| `toggleTaskList` | `editor.toggleList('task')` |
| `toggleTaskChecked` | मौजूदा कार्य की स्थिति बदलें। कीबोर्ड या चेकबॉक्स भी इस्तेमाल कर सकते हैं। |
| `Mod+Enter` | `editor.execute('toggleTaskChecked')` |

{{example:tasks}}

पंक्ति की शुरुआत में `[ ]` या `[x]` के बाद स्पेस दबाने से क्रमशः अधूरा या पूरा कार्य बनता है।

| फ़ॉर्मैट | परिणाम |
| --- | --- |
| HTML | `<li data-checked="true">` |
| JSON | `getJSON().content[0].content[0].attrs.checked` → `true` (`taskItem`) |
| Markdown | `- [x] {{copy:buy}}` |
| क्रमांक वाले काम | सिर्फ़ `TaskList` से भी `1. [x] {{copy:buy}}` का क्रमांक और चेक की स्थिति बनी रहती है। |
