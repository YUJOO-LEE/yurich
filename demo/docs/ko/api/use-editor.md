# React 훅 {#use-editor}

React 컴포넌트 최상위에서 훅을 호출하세요. `useToolbarButton`은 `yurich/toolbar`에서, 나머지 훅은 `yurich`에서 가져옵니다.

{{member:use-editor-hook}}

컴포넌트가 유지되는 동안 같은 에디터 인스턴스를 반환합니다.

| 옵션 | 타입 | 설명 |
| --- | --- | --- |
| `extensions` | `Extension[]` | 등록할 확장 목록입니다. (필수) |
| `initialValue?` | `string` | 처음 한 번 읽는 HTML입니다. |
| [`readOnly?`](/yurich/api/editor-instance/#set-editable) | `boolean` | `true`로 설정하면 편집을 막습니다. (기본값 `false`) |
| `inputRules?` | `boolean` | 등록한 확장의 자동 서식을 적용합니다. `inputRules: false`로 꺼도 명령은 사용할 수 있습니다. (기본값 `true`) |
| `autoLink?` | `boolean` | `Link`를 등록하면 URL 뒤에 공백이나 Enter를 입력하거나 URL을 붙여넣을 때 자동으로 링크를 겁니다. 텍스트를 선택한 채 URL을 붙여넣으면 해당 문구에 링크를 겁니다. (`true`) |
| [`maxLength?`](/yurich/api/content/#get-character-count) | `number` | 입력할 수 있는 글자 수입니다. 기본 제한은 없습니다. 붙여넣기는 남은 글자 수만큼만 적용합니다. |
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

{{member:use-toolbar-button}}

반환한 속성을 `<button>`에 펼쳐 넣으세요. 훅은 `type="button"`을 지정하고 편집기가 읽기 전용이거나 마운트되지 않았을 때 버튼을 비활성화합니다. 버튼을 누르면 선택 영역을 유지하고 편집기에 포커스를 옮긴 뒤 명령을 실행합니다.

명령 이름을 넘기면 `aria-pressed`도 갱신합니다. 한 번만 실행하는 작업에는 콜백을 넘기세요. 콜백은 포커스를 받은 편집기를 인수로 받습니다. 포커스를 직접 제어하려면 이벤트 핸들러에서 `editor.execute()`를 호출하세요.

{{example:use-toolbar-button}}

{{member:use-can-undo}}

실행 취소가 가능한지 구독합니다.

{{example:use-can-undo}}

{{member:use-can-redo}}

다시 실행이 가능한지 구독합니다.

{{example:use-can-redo}}

[React 상태 연결하기](/yurich/features/react-state/)
