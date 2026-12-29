# Сериализация {#serializers}

Применяйте схему расширений к содержимому элемента вне редактора.

{{member:to-html}}

Возвращает очищенный HTML внутри элемента. `Bold` заменяет `<b>` на `<strong>`.

{{example:to-html}}

{{member:to-json}}

Возвращает дерево документа с блоками верхнего уровня в `doc.content`. Не изменяйте полученный объект.

{{example:to-json}}

{{member:document-json}}

С `Bold` текстовый узел в первом абзаце `<p><strong>Yurich</strong></p>` содержит метку `bold`.

{{example:document-json}}

[Вывод HTML и JSON](/yurich/features/html-and-json/) · [Поля расширений](/yurich/extensions/reference/)
