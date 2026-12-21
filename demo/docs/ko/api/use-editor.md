# React 훅 {#use-editor}

`yurich`에서 훅을 가져와 React 컴포넌트의 최상위에서 호출하세요.

{{member:use-editor-hook}}

컴포넌트가 유지되는 동안 같은 에디터 인스턴스를 반환합니다.

| 옵션 | 타입 | 설명 |
| --- | --- | --- |
| `extensions` | `Extension[]` | 등록할 확장 목록입니다. (필수) |
| `initialValue?` | `string` | 처음 한 번 읽는 HTML입니다. |
| [`readOnly?`](/yurich/api/editor-instance/#set-editable) | `boolean` | `true`로 설정하면 편집을 막습니다. (기본값 `false`) |
| [`onChange?`](/yurich/api/events/#on-change) | `(html: string) => void` | 변경된 HTML을 받습니다. |
| [`onChangeJSON?`](/yurich/api/events/#on-change-json) | `(json: DocumentJSON) => void` | 변경된 문서 트리를 받습니다. |
| `sanitize?` | `boolean` | `getHTML()`과 `onChange`가 내보내는 HTML을 정리합니다. (기본값 `true`) |
| `historyLimit?` | `number` | 보관할 최대 실행 취소 단계 수입니다. (기본값 `100`) |
| [`markdown?`](/yurich/api/editor-instance/#get-markdown) | `typeof Markdown` | Markdown 읽기와 쓰기를 활성화합니다. |

{{example:use-editor-hook}}

{{member:use-editor-context}}

가장 가까운 `EditorProvider`의 에디터를 반환합니다. Provider 밖에서 호출하면 오류가 발생합니다.

{{example:use-editor-context}}

{{member:use-editor-state}}

선택한 값이 바뀔 때 컴포넌트를 다시 렌더링합니다. 매번 새 객체를 만들면 값이 같아도 다시 렌더링됩니다.

{{example:use-editor-state}}

{{member:use-is-active}}

선택 영역에 적용된 서식을 구독해 툴바 버튼의 눌림 상태를 갱신합니다.

{{example:use-is-active}}

{{member:use-can-undo}}

실행 취소가 가능한지 구독합니다.

{{example:use-can-undo}}

{{member:use-can-redo}}

다시 실행이 가능한지 구독합니다.

{{example:use-can-redo}}

[React 상태 연결하기](/yurich/features/react-state/)
