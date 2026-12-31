# 확장 {#extensions}

명령을 사용하려면 `useEditor({ extensions })`에 해당 확장을 등록하세요.

## 기본 확장 {#built-in}

`import { Bold, Link, Heading } from 'yurich'`

| 서식 | 명령 |
| --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` |
| [`Code`](/yurich/features/code/) | `toggleCode` |
| [`Link`](/yurich/features/link/) | `setLink`, `removeLink` |
| [`Heading`](/yurich/features/heading/) | `setHeading`에 숫자 1~6, `removeHeading` |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` |
| [`TextAlign`](/yurich/features/text-align/) | `alignLeft`, `alignCenter`, `alignRight`, `alignJustify` |

[Image](/yurich/api/image/) · [Mention, SlashCommands, Suggestion](/yurich/api/suggestion/)

[TaskList](/yurich/api/task-list/) · [Table](/yurich/api/table/) · [CodeHighlight](/yurich/api/code-highlight/) (v0.7+)

{{member:mark}}

태그는 소문자로 씁니다. 두 함수 모두 `toggle` 뒤에 `name`의 첫 글자를 대문자로 바꿔 붙인 명령을 만듭니다.

{{example:mark}}

[toggleHighlight](/yurich/extensions/mark/)

{{member:block}}

{{example:block}}

[toggleCallout](/yurich/extensions/block/)

{{member:extension}}

`Extension` 객체를 작성할 때 사용할 수 있는 필드입니다. 속성 검증과 명령을 함께 등록하는 예는 [확장 객체 정의하기](/yurich/extensions/extension-object/)에 있습니다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `name` | `string` | 고유한 확장 이름 |
| `marks?` | `MarkSpec[]` | 인라인 태그, JSON 유형, 별칭, 속성 규칙 |
| `blocks?` | `BlockSpec[]` | 블록 태그, JSON 유형, 별칭, 고정 JSON 속성 |
| `blockStyles?` | `Record<string, readonly string[]>` | 허용할 블록 CSS 속성과 값 |
| `commands?` | `Record<string, CommandFn>` | 명령 이름을 에디터와 값을 받는 함수에 연결 |
| `keyboardShortcuts?` | `Record<string, string>` | 키 조합을 명령에 연결 |
| `isActive?` | `(editor: EditorInstance, command?: string, value?: unknown) => boolean` | 현재 서식의 적용 여부를 반환합니다. 커스텀 토글 명령을 이름으로 연결하면 `useToolbarButton`이 이 값으로 `aria-pressed`를 설정합니다. |

[Extension](/yurich/extensions/reference/) · [editor.execute()](/yurich/api/commands-and-state/#execute)
