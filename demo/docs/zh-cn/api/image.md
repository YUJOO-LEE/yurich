# 图片 {#image}

`yurich/image` · [指南](/yurich/features/image/) · 只注册 `Image` 时，所选、粘贴或拖入的文件都保留在本机。HTML 和 JSON 不包含本地预览。

{{member:image-configure}}

本地预览注册 `Image`，上传则注册下方的 `image`。`src` 必须是无凭据的 HTTP(S) 绝对地址。

| 选项 | 类型 | 说明 |
| --- | --- | --- |
| `resize?` | `boolean` | `true` · `Image.configure({ resize: false })` 可隐藏四角的控制点。仍可通过 `updateImage` 调整尺寸。 |
| `allowSource?` | `(url: URL) => boolean` | 可用 `allowSource` 限制来源。 |
| `upload?` | `(files: File[], signal: AbortSignal) => Promise<(string \| ImageAttributes)[]>` | 每个文件按输入顺序返回一个 URL 或属性对象，即使只有一个文件也要返回数组。 |
| `autoUpload?` | `boolean` | 配置 `upload` 时默认为 `true`。设为 `false` 可在提交时统一上传。 |
| `onError?` | `(error: unknown, file: File) => void` | 按文件报告失败。 |

{{example:image-configure}}

{{member:image-commands}}

| 命令 | 值 | 说明 |
| --- | --- | --- |
| `pickImage` | — | 选择文件 |
| `uploadImage` | `File \| File[] \| FileList` | 添加本地文件 |
| `insertImage` | `ImageAttributes` | 通过 URL 插入 |
| `updateImage` | `ImageUpdate` | 修改选中图片 |
| `removeImage` | — | 删除选中图片 |

用 [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) 绑定 `updateImage` 和 `removeImage` 后，只有选中图片时按钮才可用。

尺寸为正整数，单位为像素。`updateImage` 保留省略的字段，`null` 恢复自动尺寸。`removeImage` 仅从文档移除图片。

{{example:image-commands}}

{{member:upload-pending}}

配置 `autoUpload: false` 后，保存时调用 `Image.uploadPending(editor)`。所有剩余文件会一次传给 `upload(files, signal)`。已删除的照片和已有网址的图片会被跳过。 也会等待正在上传的请求。失败时保留草稿，重试成功后再保存。

{{example:upload-pending}}

将 `signal` 传给 `fetch`。删除某张图片的最后一个副本会取消整个请求。同一请求中的其他图片可以重新上传。

[Image](/yurich/features/image/) · [getHTML()](/yurich/api/editor-instance/#get-html)
