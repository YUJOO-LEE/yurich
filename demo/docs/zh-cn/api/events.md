# 事件 {#events}

接收 HTML 或 JSON 内容更新，也可订阅选区和历史记录的变化。

{{member:on-change}}

传给 `useEditor`，每帧最多接收一次 HTML。以 `history: false` 加载时，即使 HTML 相同也可能触发。

{{example:on-change}}

{{member:on-change-json}}

每帧最多接收一次 JSON 文档。顶层块位于 `doc.content`。

{{example:on-change-json}}

{{member:subscribe}}

订阅内容、选区、编辑模式和历史记录的变化。调用返回的函数取消订阅。

{{example:subscribe}}

{{member:revision}}

每次通知订阅者时递增，仅改变选区也会触发。

{{example:revision}}
