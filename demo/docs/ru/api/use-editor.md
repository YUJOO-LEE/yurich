# Создайте редактор {#use-editor}

{{example:api-options}}

`extensions` обязателен. `initialValue` — начальный HTML, который читается один раз. `historyLimit` по умолчанию равен 100. `sanitize` по умолчанию равен `true` и управляет очисткой выводимого HTML.

`onChange` передаёт HTML, а `onChangeJSON` — JSON. Уведомление приходит не чаще одного раза за кадр. `{ history: false }` может вызвать колбэк даже при прежнем HTML.
