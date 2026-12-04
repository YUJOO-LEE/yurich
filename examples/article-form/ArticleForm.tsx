import { useState } from 'react';
import { Bold, EditorContent, EditorProvider, useEditor, useIsActive } from 'yurich';

const draftKey = 'yurich:article-form:draft';

export function ArticleForm() {
  const [savedDraft, setSavedDraft] = useState(() => localStorage.getItem(draftKey));
  const [submittedHTML, setSubmittedHTML] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const editor = useEditor({
    extensions: [Bold],
    initialValue: '<p>Ship the welcome email on Friday.</p>',
  });
  const bold = useIsActive(editor, 'toggleBold');

  function saveDraft() {
    const html = editor.getHTML();
    localStorage.setItem(draftKey, html);
    setSavedDraft(html);
    setMessage('Draft saved in this browser.');
  }

  function restoreDraft() {
    if (savedDraft === null) return;
    editor.setHTML(savedDraft, { history: false });
    setMessage('Draft restored.');
  }

  return (
    <main>
      <h1>Article form</h1>
      <p>Select “Friday”, click Bold, and submit. Save a draft, edit the text, then restore it.</p>
      <form onSubmit={event => {
        event.preventDefault();
        setSubmittedHTML(editor.getHTML());
        setMessage('Article submitted.');
      }}>
        <EditorProvider editor={editor}>
          <div role="toolbar" aria-label="Formatting">
            <button
              type="button"
              aria-pressed={bold}
              onMouseDown={event => event.preventDefault()}
              onClick={() => editor.execute('toggleBold')}
            >
              Bold
            </button>
          </div>
          <EditorContent className="editor" ariaLabel="Article body" />
        </EditorProvider>
        <div className="actions">
          <button type="submit">Submit article</button>
          <button type="button" onClick={saveDraft}>Save draft</button>
          <button type="button" onClick={restoreDraft} disabled={savedDraft === null}>Restore draft</button>
        </div>
      </form>
      <p role="status">{message}</p>
      {submittedHTML !== null && <section aria-label="Submitted HTML">
        <h2>Submitted HTML</h2>
        <pre>{submittedHTML}</pre>
      </section>}
    </main>
  );
}
