# Buat editor {#use-editor}

{{example:api-options}}

`extensions` wajib diisi. `initialValue` adalah HTML awal yang dibaca sekali. `historyLimit` defaultnya 100 langkah. `sanitize` defaultnya `true` dan mengatur sanitasi HTML keluaran.

`onChange` menghasilkan HTML dan `onChangeJSON` menghasilkan JSON. Perubahan dilaporkan maksimal sekali per frame. `{ history: false }` dapat memanggil callback meski HTML sama.
