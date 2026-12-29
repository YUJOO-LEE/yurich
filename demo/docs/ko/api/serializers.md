# 직렬화 {#serializers}

에디터 밖의 HTML 요소에도 지정한 확장의 schema를 적용합니다.

{{member:to-html}}

요소 내부를 정리한 HTML 문자열로 반환합니다. `Bold`는 `<b>`를 `<strong>`으로 바꿉니다.

{{example:to-html}}

{{member:to-json}}

요소 내부를 문서 트리로 반환합니다. 최상위 블록은 `doc.content`에 있습니다. 반환값은 읽기 전용으로 다루세요.

{{example:to-json}}

{{member:document-json}}

`Bold`를 등록하고 `<p><strong>Yurich</strong></p>`를 읽으면 첫 문단의 텍스트 노드에 `bold` 서식이 들어갑니다.

{{example:document-json}}

[HTML과 JSON 출력 예제](/yurich/features/html-and-json/) · [확장 필드 레퍼런스](/yurich/extensions/reference/)
