# Изображения {#image}

`yurich/image` · [Руководство](/yurich/features/image/) · Если подключить только `Image`, выбранные, вставленные и перетащенные файлы останутся на устройстве. Локальные превью не попадут в HTML и JSON.

{{member:image-configure}}

Для предпросмотра зарегистрируйте `Image`, для загрузки — `image` из примера. В `src` укажите абсолютный HTTP(S) URL без учётных данных.

| Параметр | Тип | Описание |
| --- | --- | --- |
| `resize?` | `boolean` | `true` · `Image.configure({ resize: false })` скрывает угловые маркеры. Изменить размер по-прежнему можно через `updateImage`. |
| `allowSource?` | `(url: URL) => boolean` | Ограничить источники можно через `allowSource`. |
| `upload?` | `(files: File[], signal: AbortSignal) => Promise<(string \| ImageAttributes)[]>` | Массив URL или объектов в порядке файлов, по одному на файл, даже если файл один. |
| `autoUpload?` | `boolean` | С `upload` по умолчанию `true`. Для загрузки при отправке формы укажите `false`. |
| `onError?` | `(error: unknown, file: File) => void` | Сообщает об ошибках для каждого файла. |

{{example:image-configure}}

{{member:image-commands}}

| Команда | Значение | Описание |
| --- | --- | --- |
| `pickImage` | — | Выбрать файлы |
| `uploadImage` | `File \| File[] \| FileList` | Добавить локальные файлы |
| `insertImage` | `ImageAttributes` | Вставить по URL |
| `updateImage` | `ImageUpdate` | Изменить выбранное изображение |
| `removeImage` | — | Удалить выбранное изображение |

При использовании [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) кнопки `updateImage` и `removeImage` доступны только при выборе изображения.

Размеры задаются целыми положительными числами в пикселях. `updateImage` сохраняет пропущенные поля, а `null` возвращает автоматический размер. `removeImage` удаляет изображение только из документа.

{{example:image-commands}}

{{member:upload-pending}}

С `autoUpload: false` вызовите `Image.uploadPending(editor)` при сохранении. Функция `upload(files, signal)` получит все оставшиеся файлы за один вызов. Удалённые фото и изображения с URL пропускаются. Ждёт завершения текущих загрузок. При ошибке оставьте черновик открытым и повторите попытку перед сохранением.

{{example:upload-pending}}

Передайте `signal` в `fetch`. При удалении последней копии фотографии отменяется весь запрос. Остальные фотографии можно отправить повторно.

[Image](/yurich/features/image/) · [getHTML()](/yurich/api/editor-instance/#get-html)
