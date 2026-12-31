# 기능 {#features}

문단과 줄바꿈은 기본으로 지원합니다. 굵게, 목록, 링크 같은 서식은 확장을 등록해 추가합니다. 문서를 불러오거나 붙여넣고 내보낼 때도 같은 규칙이 적용됩니다.

## 인라인 서식 {#inline-formatting}

| 확장 | 명령 | 단축키 |
| --- | --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` | `Mod+B` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` | `Mod+I` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` | `Mod+U` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` | `Mod+Shift+S` |
| [`Code`](/yurich/features/code/) | `toggleCode` | |
| [`Link`](/yurich/features/link/) | `setLink`, `removeLink` | |
| [`Image`](/yurich/features/image/) | `pickImage`, `insertImage`, `uploadImage`, `updateImage`, `removeImage` | |

`Mod`는 macOS에서 Command, Windows와 Linux에서 Control입니다. 인라인 서식은 선택한 텍스트에 적용됩니다. 커서만 둔 상태에서 서식을 켜면 이어서 입력하는 글자에 적용됩니다. 선택 영역 일부만 서식이 적용돼 있으면 전체에 같은 서식이 적용됩니다.

`editor.execute('setLink', value)`의 `value`에는 `{ href: 'https://example.com' }`를 전달합니다. 텍스트를 선택했다면 해당 범위에 링크가 적용됩니다. 커서만 있다면 URL을 링크 텍스트로 삽입합니다. `removeLink`는 선택 영역이나 커서가 있는 링크를 해제합니다. `http://`, `https://`, `mailto:`로 시작하는 URL을 지원합니다.

## 블록과 목록 {#blocks-and-lists}

| 확장 | 명령 | 결과 |
| --- | --- | --- |
| [`Heading`](/yurich/features/heading/) | `setHeading`에 숫자 1~6, `removeHeading` | 제목 또는 문단 |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` | 번호 목록 |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` | 글머리 목록 |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` | 인용 블록 |
| [`TaskList`](/yurich/features/task-list/) | `toggleTaskList`, `toggleTaskChecked` | 체크리스트 |
| [`Table`](/yurich/features/table/) | `insertTable`, `mergeCells`, `splitCell` | 표 |
| [`CodeHighlight`](/yurich/features/code-highlight/) | `toggleCodeBlock`, `setCodeLanguage` | 코드 구문 강조 |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` | 공백을 유지하는 코드 블록 |

블록 명령은 선택한 블록에 적용됩니다. 목록 명령은 선택한 항목을 바꾸고, 필요한 경우 주변 목록을 나눕니다. 글만 있는 항목에 제목, 인용 또는 코드 블록을 적용하면 해당 항목이 목록에서 빠집니다. 항목 안에 문단, 하위 목록이나 표가 있으면 항목은 목록에 남고 선택한 본문만 바뀝니다.

## 텍스트 정렬 {#text-alignment}

[`TextAlign`](/yurich/features/text-align/)을 활성화한 뒤 `alignLeft`, `alignCenter`, `alignRight` 또는 `alignJustify`를 실행합니다. 정렬은 HTML에서 `text-align`, JSON에서 `attrs.textAlign`으로 저장됩니다.

## 편집과 실행 이력 {#editing-and-history}

[실행 취소와 다시 실행](/yurich/features/history/), [붙여넣기와 스키마](/yurich/features/clipboard/), [입력기 조합](/yurich/features/ime/), [자동완성](/yurich/features/suggestion/)

- 입력기는 브라우저 입력을 사용하며, IME 조합 중에는 문서 정규화를 잠시 멈춥니다.
- 붙여넣은 HTML은 활성 스키마를 기준으로 필터링합니다. 일반 텍스트는 텍스트 그대로 붙여넣습니다. `Image`만 등록하면 이미지 파일을 붙여넣거나 끌어 놓을 수 있습니다.
- `editor.history.undo()`, `editor.history.redo()` 또는 `Mod+Z`, `Mod+Shift+Z`, `Mod+Y`를 사용하세요. 내용과 함께 선택 영역도 복원됩니다.
- `useCanUndo(editor)`와 `useCanRedo(editor)`로 버튼의 활성 상태를 연결할 수 있습니다.

## HTML과 JSON {#html-and-json}

[HTML과 JSON 내보내기](/yurich/features/html-and-json/)

- `editor.getHTML()`이나 `onChange`로 HTML을 읽습니다. `initialValue` 또는 `editor.setHTML(html)`로 HTML을 불러옵니다.
- `editor.getJSON()`과 `onChangeJSON`은 구조화된 결과를 제공합니다. 반환된 JSON은 불변으로 다루세요. 공개 API의 입력 형식은 HTML입니다.
- `toHTML(element, extensions)`와 `toJSON(element, extensions)`는 DOM 요소를 해당 확장 규칙으로 직렬화합니다.

[HTML 저장과 복원](/yurich/#save-and-restore-html)에서 전체 예제를 확인할 수 있습니다.

## React 연동 {#react-integration}

[React 상태 구독](/yurich/features/react-state/) · [useToolbarButton](/yurich/api/use-editor/#use-toolbar-button)

- `useEditor`로 인스턴스를 만들고 `EditorProvider`에 전달한 뒤 `EditorContent`로 편집 영역을 표시합니다.
- Provider 안에서는 `useEditorContext`로 에디터를 가져오고 `useToolbarButton`으로 버튼을 연결합니다. 현재 서식은 `useIsActive`로, 에디터에서 계산한 값은 `useEditorState`로 구독합니다.
- `className`으로 편집 영역을 꾸미고 `ariaLabel` 또는 `ariaDescribedBy`로 이름이나 설명을 지정합니다.

서식, 블록, 명령을 추가하려면 [커스텀 확장](/yurich/extensions/)을 참고하세요. 전체 시그니처는 [API 레퍼런스](/yurich/api/)에 있습니다.
