# React 컴포넌트 {#react-components}

`EditorProvider`로 에디터를 공유하고 `EditorContent`로 편집 영역을 표시합니다.

{{member:editor-provider}}

`editor`에 `useEditor()`의 반환값을 전달하세요. 자식 컴포넌트는 `useEditorContext()`로 같은 인스턴스를 읽습니다.

{{example:editor-provider}}

{{member:editor-content}}

같은 인스턴스로 다시 마운트하면 본문과 실행 이력이 유지됩니다. `Image`만 등록하면 이미지 파일을 붙여넣거나 끌어 놓을 수 있습니다.

**`EditorContentProps`**

| 속성 | 타입 | 설명 |
| --- | --- | --- |
| `className?` | `string` | 편집 영역의 CSS 클래스입니다. |
| `ariaLabel?` | `string` | 스크린 리더가 읽는 입력창 이름입니다. |
| `ariaDescribedBy?` | `string` | 도움말 요소의 ID입니다. |
| `placeholder?` | `string` | 비어 있을 때 CSS로 표시할 안내 문구입니다. |

{{example:editor-content}}

`placeholder`에 안내 문구를 지정하면 입력창에 `aria-placeholder`가 설정됩니다. 글자, 이미지, 표, 체크리스트가 모두 없을 때는 `data-empty`도 붙습니다. CSS로 안내 문구를 표시하세요.

```css
.body[data-empty]:not(:focus)::before {
  content: attr(aria-placeholder);
  float: inline-start;
  height: 0;
  pointer-events: none;
  color: #767676;
}
```

[빠른 시작](/yurich/#quick-start)
