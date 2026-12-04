## Quick start

Install Yurich in a React 18+ app, then render the example component.

```sh
npm install yurich
```

<!-- example:quick-start -->
```tsx
import { Bold, EditorContent, EditorProvider, useEditor } from 'yurich';

export function BasicEditor() {
  const editor = useEditor({
    extensions: [Bold],
    initialValue: {{html:intro}},
  });

  return (
    <EditorProvider editor={editor}>
      <EditorContent ariaLabel="{{copy:editor}}" />
    </EditorProvider>
  );
}
```

Select text and press `Cmd+B` on macOS or `Ctrl+B` on Windows and Linux. [Add a Bold button](/yurich/features/bold/).

## Submit HTML and restore drafts {#save-and-restore-html}

When a form is submitted, use `getHTML()` to read the editor content. When someone resumes editing a saved draft, use `setHTML()` to load it into the editor.

### Submit HTML from a form {#submit-html}

Select **{{articleSelection}}**, click **{{articleBold}}** and submit with **{{articleSubmit}}**. In **{{articleOutput}}**, look for `<strong>{{articleSelection}}</strong>` in the HTML passed to `onSave`.

[Run the standalone article form]({{articleExampleUrl}}) to try formatting, submission, and draft restoration together.

<!-- example:article -->
```tsx
import {
  Bold,
  EditorContent,
  EditorProvider,
  useEditor,
  useEditorContext,
  useIsActive,
} from 'yurich';

const labels = {{copy:articleLabels}};

function BoldButton({ label }: { label: string }) {
  const editor = useEditorContext();
  const active = useIsActive(editor, 'toggleBold');

  return (
    <button
      type="button"
      aria-pressed={active}
      onMouseDown={event => event.preventDefault()}
      onClick={() => editor.execute('toggleBold')}
    >
      {label}
    </button>
  );
}

export function ArticleEditor({
  onSave,
}: {
  onSave: (html: string) => void;
}) {
  const editor = useEditor({
    extensions: [Bold],
    initialValue: {{js:articleInitial}},
  });

  return (
    <form onSubmit={event => {
      event.preventDefault();
      onSave(editor.getHTML());
    }}>
      <EditorProvider editor={editor}>
        <div role="toolbar" aria-label={labels.toolbar}>
          <BoldButton label={labels.bold} />
        </div>
        <EditorContent className="article-editor" ariaLabel={labels.body} />
      </EditorProvider>
      <button type="submit">{labels.submit}</button>
    </form>
  );
}
```

### Resume a saved draft {#restore-a-draft}

Edit the draft and click **{{draftSave}}**. Check **{{draftSavedHTML}}**, then change the text again. Click **{{draftRestore}}** to go back to the version saved in this browser. Click **{{draftRemove}}** to clear the saved copy and keep editing the text in the editor.

<!-- example:persistence -->
```tsx
import { useEffect, useState } from 'react';
import { Bold, EditorContent, EditorProvider, useEditor } from 'yurich';

const storageKey = 'yurich:article-draft';
const labels = {{copy:draftLabels}};
const initialHTML = {{html:draftSample}};

function SavedHTML({ html }: { html: string | null }) {
  return html === null ? <p>{labels.empty}</p> : <pre aria-label={labels.savedHTML}>{html}</pre>;
}

export function DraftEditor() {
  const [html, setHTML] = useState(initialHTML);
  const [savedHTML, setSavedHTML] = useState<string | null>(null);
  const [status, setStatus] = useState<'saved' | 'restored' | 'removed' | 'unavailable'>();
  const editor = useEditor({
    extensions: [Bold],
    initialValue: initialHTML,
    onChange: setHTML,
  });

  useEffect(() => {
    try {
      setSavedHTML(localStorage.getItem(storageKey));
    } catch {
      setStatus('unavailable');
    }
  }, []);

  function save() {
    const draft = editor.getHTML();
    try {
      localStorage.setItem(storageKey, draft);
      setHTML(draft);
      setSavedHTML(draft);
      setStatus('saved');
    } catch {
      setStatus('unavailable');
    }
  }

  function restore() {
    if (savedHTML === null) return;
    editor.setHTML(savedHTML, { history: false });
    setHTML(editor.getHTML());
    setStatus('restored');
  }

  function removeSavedDraft() {
    try {
      localStorage.removeItem(storageKey);
      setSavedHTML(null);
      setStatus('removed');
    } catch {
      setStatus('unavailable');
    }
  }

  const hasUnsavedChanges = savedHTML !== null && html !== savedHTML;
  const message = status !== 'unavailable' && hasUnsavedChanges
    ? labels.unsaved
    : status && labels[status];

  return (
    <EditorProvider editor={editor}>
      <EditorContent ariaLabel={labels.draft} />
      <button type="button" className="primary-action" onClick={save}>{labels.save}</button>
      <button type="button" onClick={restore} disabled={savedHTML === null}>{labels.restore}</button>
      <button type="button" onClick={removeSavedDraft} disabled={savedHTML === null}>{labels.remove}</button>
      <p role="status">{message}</p>
      <SavedHTML html={savedHTML} />
    </EditorProvider>
  );
}
```

- `initialValue` is read when the editor is created. Use `setHTML` when a draft arrives after mount or when switching documents.
- Read the document with `getHTML()` in your save handler. You can use the same pattern with an API instead of browser storage.
- With `{ history: false }`, restoring starts a fresh undo history. Omit the option to make replacing the document an undoable edit.
- Restoring HTML can call `onChange`, even if the HTML is identical. Keep saving and loading as separate actions and avoid writing back into the editor from the change callback.
