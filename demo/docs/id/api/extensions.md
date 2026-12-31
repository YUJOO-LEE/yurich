# Ekstensi {#extensions}

Daftarkan ekstensi di `useEditor({ extensions })` sebelum menjalankan perintahnya.

## Ekstensi bawaan {#built-in}

`import { Bold, Link, Heading } from 'yurich'`

| Format | Perintah |
| --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` |
| [`Code`](/yurich/features/code/) | `toggleCode` |
| [`Link`](/yurich/features/link/) | `setLink`, `removeLink` |
| [`Heading`](/yurich/features/heading/) | `setHeading` dengan angka 1 sampai 6, `removeHeading` |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` |
| [`TextAlign`](/yurich/features/text-align/) | `alignLeft`, `alignCenter`, `alignRight`, `alignJustify` |

[Image](/yurich/api/image/) · [Mention, SlashCommands, Suggestion](/yurich/api/suggestion/)

[TaskList](/yurich/api/task-list/) · [Table](/yurich/api/table/) · [CodeHighlight](/yurich/api/code-highlight/) (v0.7+)

{{member:mark}}

Gunakan tag huruf kecil. Keduanya membuat perintah dari `toggle` diikuti nama dengan huruf awal kapital.

{{example:mark}}

[toggleHighlight](/yurich/extensions/mark/)

{{member:block}}

{{example:block}}

[toggleCallout](/yurich/extensions/block/)

{{member:extension}}

Gunakan bidang ini untuk mendefinisikan objek `Extension`. Lihat contoh validasi atribut dan perintah kustom di [Mendefinisikan ekstensi](/yurich/extensions/extension-object/).

| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `name` | `string` | Nama ekstensi yang unik |
| `marks?` | `MarkSpec[]` | Tag sebaris, tipe JSON, alias, dan aturan atribut |
| `blocks?` | `BlockSpec[]` | Tag blok, tipe JSON, alias, dan atribut JSON tetap |
| `blockStyles?` | `Record<string, readonly string[]>` | Properti dan nilai CSS yang diizinkan pada blok |
| `commands?` | `Record<string, CommandFn>` | Memetakan nama ke fungsi yang menerima editor dan nilai |
| `keyboardShortcuts?` | `Record<string, string>` | Memetakan kombinasi tombol ke perintah |
| `isActive?` | `(editor: EditorInstance, command?: string, value?: unknown) => boolean` | Menunjukkan format aktif. Saat Anda menghubungkan tombol alih kustom dengan nama perintah, `useToolbarButton` memakai nilai ini untuk `aria-pressed`. |

[Extension](/yurich/extensions/reference/) · [editor.execute()](/yurich/api/commands-and-state/#execute)
