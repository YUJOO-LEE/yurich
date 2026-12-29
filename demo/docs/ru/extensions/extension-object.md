# Определение расширения {#extension-object}

Для атрибутов, нескольких команд или собственного способа определения активности используйте объект `Extension`. Пример сохраняет числовой идентификатор на элементе `<cite>`.

Выделите **{{copy:citationTitle}}** и нажмите **{{copy:citation}}**. В HTML появится `<cite data-id="42">{{copy:citationTitle}}</cite>`. Повторное нажатие снимает оформление и сохраняет название.

{{example:citation}}

Добавьте `Citation` в список расширений. Выделите текст, вызовите `editor.execute('setCitation', '42')` и проверьте результат через `editor.getHTML()`. Синхронизируйте состояние панели инструментов через `useIsActive(editor, 'citation')`.

[Проверка расширения](/yurich/extensions/verify/)
