# 굵게 {#bold}

`yurich`에서 `Bold`를 가져와 `extensions` 배열에 넣으세요. 툴바 버튼은 `toggleBold`를 실행하고 `useIsActive`로 굵게 상태를 확인합니다.

예제 문장 중 “Yurich”를 선택하고 **{{copy:bold}}**를 누르세요. `getHTML()` 결과는 `{{copy:boldResult}}`입니다. 같은 선택에서 한 번 더 누르면 굵기가 해제됩니다. `**Yurich**`를 직접 입력하면 별표가 사라지고 `Yurich`만 굵어집니다. 바로 실행 취소하면 별표가 돌아옵니다.

커서만 둔 상태에서 `Mod+B`를 누르고 입력하면 새 글자가 굵게 표시됩니다. 한 번 더 누르면 일반 굵기로 계속 입력할 수 있습니다. 선택 영역 일부만 굵다면 명령을 실행했을 때 전체가 굵어집니다.

# 기울임꼴 {#italic}

`Italic`을 등록하고 버튼에 `toggleItalic`을 연결하세요. 버튼을 마우스로 눌렀을 때 선택을 잃지 않도록 `onMouseDown`에서 기본 동작을 막습니다.

“Yurich”를 선택하고 **{{copy:italic}}**을 누르면 `<em>Yurich</em>`로 저장됩니다. 다시 누르면 기울임꼴이 해제됩니다.

커서만 둔 상태에서 `Mod+I`를 누르고 입력하면 새 글자에 기울임꼴이 적용됩니다. 한 번 더 누르면 기울임꼴을 끄고 계속 입력할 수 있습니다. 불러온 HTML의 `<i>`는 `<em>`으로 정규화됩니다. 같은 글자에 있던 다른 서식은 유지할 수 있습니다.

# 밑줄 {#underline}

`Underline`을 등록하고 `toggleUnderline`을 실행하세요. `useIsActive`의 반환값은 버튼의 `aria-pressed`에 연결합니다.

“Yurich”를 선택하고 **{{copy:underline}}**을 누르면 결과에 `<u>Yurich</u>`가 생깁니다. 같은 영역에서 한 번 더 누르면 밑줄이 사라집니다.

커서만 둔 상태에서 서식을 켜면 이어서 입력하는 글자에 적용됩니다. 키보드에서는 `Mod+U`를 사용합니다. URL로 이동해야 하는 텍스트에는 `Link`를 등록하고 `setLink`를 연결하세요.

# 취소선 {#strikethrough}

`Strikethrough`를 등록하고 버튼에 `toggleStrikethrough`를 연결하세요. 내용은 그대로 두면서 선택 영역에 취소선을 그을 때 사용합니다.

“Yurich”를 선택하고 **{{copy:strike}}**를 누르면 HTML에 `<s>Yurich</s>`가 생깁니다. 같은 버튼으로 취소선을 해제할 수 있습니다.

커서만 둔 상태에서 서식을 켜면 이어서 입력하는 글자에 적용됩니다. 단축키는 `Mod+Shift+S`입니다. 불러온 HTML의 `<del>`은 `<s>`로 정규화됩니다.

# 인라인 코드 {#code}

문단 안의 짧은 코드에 `Code`를 사용하세요. 툴바 버튼은 `toggleCode`를 실행합니다.

“fetch()”를 선택하고 **{{copy:inlineCode}}**를 누르세요. 결과는 `{{copy:inlineCodeResult}}`입니다.

커서만 둔 상태에서 서식을 켜면 이어서 입력하는 글자에 적용됩니다. 줄바꿈을 유지하는 독립 코드에는 [코드 블록](/yurich/features/code-block/)을 사용하세요.

# 링크 {#link}

`Link`를 등록하고 `editor.execute('setLink', { href })`를 호출하세요. 아래 예제는 선택을 유지한 채 URL 입력창을 열고, 링크 해제 버튼을 따로 제공합니다.

“{{copy:demoLink}}”를 선택하고 **{{copy:addLink}}**를 눌러 `https://example.com`을 입력하세요. 결과에 `{{copy:linkResult}}`가 생깁니다. 링크 안에 커서를 두거나 링크 텍스트를 선택하고 **{{copy:removeLink}}**를 눌러 해제할 수 있습니다.

URL은 `http://`, `https://`, `mailto:`로 시작해야 합니다. 커서만 있을 때 링크를 추가하면 URL 자체가 표시되는 텍스트로 삽입됩니다. 링크 안에 커서를 두고 `removeLink`를 실행하면 링크 전체가 해제됩니다. `Link`를 등록하면 URL 뒤에 공백이나 Enter를 입력하거나 URL을 붙여넣을 때 자동으로 링크를 겁니다. 텍스트를 선택한 채 URL을 붙여넣으면 해당 문구에 링크를 겁니다.

# 제목 {#heading}

`Heading`을 등록하고 `setHeading`의 두 번째 인수로 1부터 6까지의 숫자를 전달하세요. `useIsActive(editor, 'setHeading', 2)`를 쓰면 H2가 적용됐는지 확인할 수 있습니다.

첫 문단 “{{copy:headingSample}}”에 커서를 놓고 **{{copy:headingTwo}}**를 누르세요. `{{copy:headingResult}}`가 됩니다. **{{copy:paragraph}}** 버튼을 누르면 문단으로 돌아갑니다. 문단 맨 앞에 `#` 또는 `##`를 입력하고 스페이스를 누르면 각각 1단계 또는 2단계 제목이 됩니다.

선택 영역이 여러 블록에 걸치면 각 블록에 제목이 적용됩니다. `removeHeading`은 선택 블록을 문단으로 바꿉니다. 목록 항목에 제목을 적용하면 그 항목은 목록에서 빠집니다.

# 번호 목록 {#ordered-list}

순서가 중요한 단계에는 `OrderedList`를 등록하고 `toggleOrderedList`를 사용하세요. 기존 문단을 번호 목록으로 바꿀 수 있습니다.

두 문단을 모두 선택하고 **{{copy:ordered}}**를 누르세요. 두 `<li>`가 있는 `<ol>`이 생성됩니다. 목록을 선택해 한 번 더 누르면 다시 일반 문단이 됩니다. 문단 맨 앞에 `1.`을 입력하고 스페이스를 누르면 번호 목록이 시작됩니다.

한 항목에 커서가 있으면 그 항목에 적용됩니다. 목록 중간 항목만 해제하거나 목록 유형을 바꾸면 주변 목록이 나뉠 수 있습니다.

# 글머리 목록 {#unordered-list}

순서가 상관없는 항목에는 `UnorderedList`를 등록하고 버튼에 `toggleUnorderedList`를 연결하세요.

“{{copy:unorderedFirst}}”와 “{{copy:unorderedSecond}}” 두 문단을 선택하고 **{{copy:unordered}}**를 누르세요. 두 `<li>`가 있는 `<ul>`이 생성됩니다. 문단 맨 앞에 `-`를 입력하고 스페이스를 누르면 글머리 목록이 시작됩니다.

`OrderedList`도 함께 등록하면 선택한 항목을 두 목록 유형 사이에서 바꿀 수 있습니다. 목록 일부를 선택했다면 선택한 항목만 바뀝니다.

# 인용 블록 {#blockquote}

독립된 인용문을 만들려면 `Blockquote`를 등록하고 `toggleBlockquote`를 호출하세요.

예제 문단에 커서를 놓고 **{{copy:quote}}**를 누르면 `{{copy:quoteResult}}`가 됩니다. 다시 누르면 문단으로 돌아갑니다. 문단 맨 앞에 `>`를 입력하고 스페이스를 누르면 인용 블록이 됩니다.

인용문 디자인은 에디터와 결과를 렌더링하는 쪽에서 CSS로 정합니다. 목록 항목을 인용문으로 바꾸면 목록에서 빠집니다.

# 코드 블록 {#code-block}

여러 줄 코드에는 `CodeBlock`을 등록하고 `toggleCodeBlock`을 사용하세요. 명령은 내용을 `<pre>` 블록으로 바꿉니다.

예제 문단에 커서를 놓고 **{{copy:codeBlock}}**을 누르세요. 결과는 `{{copy:codeBlockResult}}`입니다. 이 블록에 일반 텍스트를 붙여넣으면 줄바꿈이 유지됩니다.

코드 테마나 구문 강조는 앱에서 적용합니다. 문장 안의 짧은 표현에는 [인라인 코드](/yurich/features/code/)를 사용하세요.

# 텍스트 정렬 {#text-align}

`TextAlign`을 등록하세요. 아래 예제는 왼쪽, 가운데, 오른쪽, 양쪽 정렬 버튼을 각각 연결하고 현재 정렬 상태를 표시합니다.

“{{copy:alignmentSample}}” 안에 커서를 놓고 **{{copy:center}}**를 누르세요. 문단의 HTML에 `style="text-align: center"`가 생기고 JSON의 `attrs.textAlign`은 `"center"`가 됩니다.

여러 블록을 선택하면 각 블록에 적용됩니다. 저장한 정렬을 다른 에디터에서도 유지하려면 그 에디터에도 `TextAlign`을 등록하세요.

# 실행 취소와 다시 실행 {#history}

에디터 인스턴스에서 바로 실행 이력을 사용할 수 있습니다. `useCanUndo`와 `useCanRedo`로 버튼의 활성 여부를 연결하세요.

에디터에 내용을 입력한 뒤 **{{copy:undo}}**, **{{copy:redo}}**를 차례로 누르세요. 실행 취소는 저장된 선택 영역도 복원합니다. 단축키는 `Mod+Z`로 취소, `Mod+Shift+Z`나 `Mod+Y`로 다시 실행입니다.

`historyLimit`의 기본값은 100입니다. 다른 문서를 열 때 이전 문서로 되돌아가면 안 된다면 `setHTML(html, { history: false })`로 이력을 초기화하세요.

# 붙여넣기와 스키마 {#clipboard}

유지할 서식을 확장 목록에 등록하세요. Yurich의 붙여넣기 처리는 클립보드의 HTML을 읽고 현재 스키마에 맞는 태그와 속성을 남깁니다.

아래 예문을 복사해 입력란에 붙여넣으세요. 굵게와 링크는 유지되고 기울임꼴은 글자만 남습니다.
<div class="clipboard-sample"><p data-clipboard-sample><strong>굵은 글자</strong> · <em>기울인 글자</em> · <a href="https://example.com/">링크</a></p></div>

`Heading`, `Code`, `Link`를 등록했습니다. **동작 알아두기** 제목부터 아래 **기능** 링크까지 복사해 붙여넣으면 제목, 인라인 코드, 링크가 유지됩니다. 일반 텍스트는 HTML로 해석하지 않고 삽입합니다. 끌어 놓기는 비활성화돼 있습니다. 기울임꼴도 유지하려면 `Italic`을 등록하세요.

# 입력기 조합 {#ime}

한글을 입력할 때 자모가 따로 찍힌다면 앱이 입력 중인 문서를 교체하는지 확인하세요. `setHTML()`은 문서 전체를 교체하므로 입력할 때마다 호출하면 커서도 움직일 수 있습니다. `onChange`로 받은 HTML은 별도의 미리보기에만 반영하세요.

한국어 입력기로 “한글”을 입력하고 조합을 확정하세요. 에디터와 HTML 출력에 모두 “한글”이 표시됩니다. Yurich는 글자를 조합하는 동안 문서 정규화를 미루고, 조합이 끝나면 완성된 내용을 미리보기에 전달합니다.

처음 불러올 내용은 `initialValue`로 넘기세요. 입력 중에는 `onChange`로 미리보기만 갱신하고, [저장한 초안을 불러올 때](/yurich/#restore-a-draft) `setHTML()`을 호출하세요.

# HTML과 JSON 내보내기 {#html-and-json}

문서를 다시 열어야 한다면 `getHTML()`로 저장하세요. 구조화된 미리보기나 검색 색인처럼 문서 구조가 필요하면 `getJSON()`을 함께 사용하세요.

**{{copy:export}}**를 누르면 콜백에 `{{copy:exportResult}}`를 담은 `html`과 `bold` 마크를 가진 텍스트 노드가 들어 있는 `json`이 전달됩니다. 편집 중 변경을 관찰하려면 `onChange`와 `onChangeJSON`을 사용하세요.

반환된 JSON은 불변으로 다루세요. 에디터의 공개 입력 API는 HTML을 받습니다. 저장된 초안을 여는 예제는 [HTML 저장과 복원](/yurich/#save-and-restore-html)에 있습니다.

# React에서 상태 구독하기 {#react-state}

에디터 상태로부터 계산한 값을 UI에 표시하려면 `useEditorState`를 사용하세요. selector에서 값을 읽어야 해당 컴포넌트가 변경을 구독합니다.

“{{copy:stateSample}}” 아래에 “{{copy:length}} {{copy:stateLength}}”이 표시됩니다. 문장 끝에서 Enter를 누르면 길이가 1 늘어납니다. `getCharacterCount()`와 `maxLength`는 같은 기준으로 셉니다. `👍🏽`, `👨‍👩‍👧‍👦`, 줄바꿈은 각각 1자입니다.

간단한 상태는 문자열이나 숫자 같은 원시값으로 반환하세요. 서식과 이력 상태에는 `useIsActive`, `useCanUndo`, `useCanRedo`를 쓸 수 있습니다. `EditorProvider` 내부 컨트롤에서 인스턴스를 꺼내려면 `useEditorContext`를 사용하세요.
