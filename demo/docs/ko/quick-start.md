## 빠른 시작 {#quick-start}

React 18 이상 프로젝트에 설치한 뒤 예제 컴포넌트를 렌더링하세요.

```sh
npm install yurich
```

{{example:quick-start}}

텍스트를 선택한 뒤 macOS에서는 `Cmd+B`, Windows와 Linux에서는 `Ctrl+B`를 눌러 굵게 표시해 보세요. [굵게 버튼 추가하기](/yurich/features/bold/)

## HTML 제출과 초안 복원 {#save-and-restore-html}

폼을 제출할 때는 `getHTML()`로 에디터 내용을 읽습니다. 저장한 초안으로 편집을 이어갈 때는 `setHTML()`로 HTML을 다시 불러옵니다.

### 폼으로 HTML 제출하기 {#submit-html}

**{{articleSelection}}**을 선택하고 **{{articleBold}}** 버튼을 누른 다음 **{{articleSubmit}}**을 누르세요. **{{articleOutput}}**에서 `onSave`에 전달된 HTML에 `<strong>{{articleSelection}}</strong>`이 들어 있는지 확인하세요.

[게시글 폼 예제를 로컬에서 실행해 보세요]({{articleExampleUrl}}). 서식 적용, HTML 제출, 초안 복원을 한 화면에서 확인할 수 있습니다.

{{example:article}}

### 저장한 초안 이어서 편집하기 {#restore-a-draft}

초안을 고치고 **{{draftSave}}**을 누르세요. **{{draftSavedHTML}}**에서 저장한 내용을 확인한 뒤 초안을 다시 고쳐 보세요. **{{draftRestore}}**를 누르면 마지막으로 저장한 내용이 편집기에 돌아옵니다. **{{draftRemove}}**를 누르면 저장본이 지워지고 편집 중인 글은 남습니다.

{{example:persistence}}

- 저장할 때 `getHTML()`로 현재 문서를 읽습니다. 이 예제는 브라우저에 초안 하나를 저장하며, 저장·복원 함수에서 API를 호출하는 방식으로 바꿀 수도 있습니다.
- `initialValue`는 에디터를 만들 때 한 번 읽습니다. 마운트 이후 초안을 받거나 다른 문서로 전환할 때는 `setHTML`을 사용합니다.
- `{ history: false }`로 복원하면 실행 취소 이력이 초기화됩니다. 이 옵션을 생략하면 문서 교체를 실행 취소할 수 있습니다.
- 같은 HTML을 복원해도 `onChange`가 호출될 수 있습니다. 저장과 로드를 분리하고, 변경 콜백에서 문서를 다시 쓰지 마세요.
