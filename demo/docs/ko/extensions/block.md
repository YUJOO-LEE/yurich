# 커스텀 블록 만들기 {#block}

`block()`으로 문단 전체에 적용할 서식을 만듭니다. 문단에 커서를 놓고 **{{copy:callout}}**을 누르면 문단이 `<aside>`로 바뀝니다.

{{example:custom-block}}

## 결과 확인 {#result}

`editor.getHTML()`로 읽으면 문단 전체가 `<aside>` 블록으로 바뀌어 있습니다.

```html
{{copy:calloutResult}}
```

아래는 `editor.getJSON()` 결과의 첫 번째 블록입니다. `type`의 `callout`은 `block()`에 등록한 이름입니다.

```json
{
  "type": "callout",
  "content": [
    { "type": "text", "text": {{js:calloutSample}} }
  ]
}
```

[확장 검증하기](/yurich/extensions/verify/)
