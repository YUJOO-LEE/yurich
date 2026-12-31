# Daftar tugas {#task-list}

`yurich/task-list` (v0.7+) · [Panduan](/yurich/features/task-list/)

`import { TaskList } from 'yurich/task-list';`

{{member:tasks}}

Ubah paragraf menjadi tugas dan centang tugas yang selesai.

| Tindakan | Hasil |
| --- | --- |
| `toggleTaskList` | `editor.toggleList('task')` |
| `toggleTaskChecked` | Ubah status tugas saat ini dengan perintah, keyboard, atau kotak centang. |
| `Mod+Enter` | `editor.execute('toggleTaskChecked')` |

{{example:tasks}}

Ketik `[ ]` atau `[x]` lalu spasi di awal baris untuk membuat tugas yang belum atau sudah selesai.

| Format | Hasil |
| --- | --- |
| HTML | `<li data-checked="true">` |
| JSON | `getJSON().content[0].content[0].attrs.checked` → `true` (`taskItem`) |
| Markdown | `- [x] {{copy:buy}}` |
| Tugas bernomor | Cukup daftarkan `TaskList` untuk mempertahankan nomor dan tanda centang pada `1. [x] {{copy:buy}}`. |
