# 运行命令和连接控件 {#commands-and-state}

{{example:api-commands}}

`execute` 按名称运行命令。`isActive` 查询选区格式。编辑器实例保持稳定，工具栏可以通过 React 钩子订阅状态。`useEditorState` 可直接返回布尔值、字符串或数字，避免新对象带来的重复渲染。

[订阅 React 状态](/yurich/features/react-state/)
