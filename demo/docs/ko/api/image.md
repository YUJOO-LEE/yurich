# 이미지 {#image}

`yurich/image` · [가이드](/yurich/features/image/) · `Image`만 등록하면 사진을 서버로 보내지 않습니다. 미리보기는 HTML, JSON, Markdown에 포함되지 않습니다.

{{member:image-configure}}

로컬 미리보기만 필요하면 `Image`를 등록하세요. 업로드하려면 아래 예제의 `image`를 등록하세요. `src`는 사용자 이름과 비밀번호가 없는 HTTP(S) 절대 주소여야 합니다.

| 옵션 | 타입 | 설명 |
| --- | --- | --- |
| `resize?` | `boolean` | 기본값은 `true`입니다. `false`로 설정하면 모서리 조절점이 사라집니다. `updateImage`로 크기를 바꿀 수 있습니다. |
| `allowSource?` | `(url: URL) => boolean` | `allowSource`로 불러올 수 있는 이미지의 출처를 제한합니다. |
| `upload?` | `(files: File[], signal: AbortSignal) => Promise<(string \| ImageAttributes)[]>` | 파일별 URL 또는 이미지 속성 객체를 입력 순서대로 반환합니다. 사진이 한 장이어도 배열로 반환하세요. |
| `autoUpload?` | `boolean` | `upload`가 있으면 기본값은 `true`입니다. 제출할 때 전송하려면 `false`로 설정하세요. |
| `onError?` | `(error: unknown, file: File) => void` | 실패한 파일마다 오류를 받습니다. |

{{example:image-configure}}

{{member:image-commands}}

| 명령 | 값 | 설명 |
| --- | --- | --- |
| `pickImage` | — | 파일 선택창 열기 |
| `uploadImage` | `File \| File[] \| FileList` | 로컬 파일 추가 |
| `insertImage` | `ImageAttributes` | URL로 삽입 |
| `updateImage` | `ImageUpdate` | 선택한 이미지 수정 |
| `removeImage` | — | 선택한 이미지 삭제 |

[`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button)으로 `updateImage`와 `removeImage`를 연결하면 이미지를 선택했을 때만 버튼이 활성화됩니다.

크기는 픽셀 단위의 양의 정수입니다. `updateImage`에서 생략한 값은 유지되고 `null`을 지정한 크기는 자동으로 돌아갑니다. `removeImage`는 문서에서만 삭제합니다.

{{example:image-commands}}

{{member:upload-pending}}

수동 업로드는 `autoUpload: false`로 설정합니다. 저장할 때 `Image.uploadPending(editor)`를 호출하면 남은 파일을 `upload(files, signal)`에 한 번에 넘깁니다. 삭제한 사진과 이미 URL이 있는 사진은 제외합니다. 진행 중인 요청도 기다립니다. 실패하면 초안을 유지하고 다시 시도한 뒤 저장하세요.

{{example:upload-pending}}

`signal`을 `fetch`에 넘기면 사진 한 장의 마지막 미리보기를 지울 때 해당 요청 전체가 취소됩니다. 함께 보내던 다른 사진은 다시 시도할 수 있습니다.

[Image](/yurich/features/image/) · [getHTML()](/yurich/api/editor-instance/#get-html)
