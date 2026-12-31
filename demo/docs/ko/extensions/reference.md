# 확장 필드 레퍼런스 {#reference}

`Extension` 객체를 작성할 때 사용할 수 있는 필드입니다. 속성 검증과 명령을 함께 등록하는 예는 [확장 객체 정의하기](/yurich/extensions/extension-object/)에 있습니다.

| 필드 | 용도 |
| --- | --- |
| `name` | 고유한 확장 이름 |
| `marks` | 인라인 태그, JSON 유형, 별칭, 속성 규칙 |
| `blocks` | 블록 태그, JSON 유형, 별칭, 고정 JSON 속성 |
| `blockStyles` | 허용할 블록 CSS 속성과 값 |
| `commands` | 명령 이름을 에디터와 값을 받는 함수에 연결 |
| `keyboardShortcuts` | 키 조합을 명령에 연결 |
| `isActive` | 현재 서식의 적용 여부를 반환합니다. 커스텀 토글 명령을 이름으로 연결하면 `useToolbarButton`이 이 값으로 `aria-pressed`를 설정합니다. |

속성 규칙은 유지할 값 또는 `null`을 반환합니다. `setMark`, `setBlock`, `setBlockStyle` 같은 공개 메서드를 사용할 수 있습니다. DOM을 직접 편집해야 한다면 [`editor.change(edit)`](/yurich/api/content/#change)로 감싸 문서를 정규화하고 이력에 기록하세요. 서식과 목록을 다룰 때는 [서식 API](/yurich/api/commands-and-state/)를 참고하세요.

[mark(), block(), Extension](/yurich/api/extensions/)
