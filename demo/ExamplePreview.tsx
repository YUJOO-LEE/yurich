import { createContext, useContext, useEffect, useMemo, useState, type ComponentType, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ExampleDocumentContext, ExampleToolbarContext } from './example-editor';

const ReadoutTarget = createContext<HTMLElement | null>(null);

export type ExampleProps = { onSave: (value: unknown) => void };

export function ExampleReadout({ children }: { children: ReactNode }) {
  const target = useContext(ReadoutTarget);
  return target && createPortal(children, target);
}

export function ExampleHTML({ label, children }: { label: string; children: ReactNode }) {
  return (
    <ExampleReadout>
      <figure className="example-serialization">
        <figcaption>HTML</figcaption>
        <pre aria-label={label}>{children}</pre>
      </figure>
    </ExampleReadout>
  );
}

export function ExamplePreview({ Example, result, readout, toolbar, outputLabel, showHTML, onReady }: {
  Example: ComponentType<ExampleProps>;
  result: HTMLElement | null;
  readout: HTMLElement;
  toolbar: HTMLElement;
  outputLabel: string;
  showHTML: boolean;
  onReady: () => void;
}) {
  const [html, setHTML] = useState<string | null>(null);
  const [output, setOutput] = useState<string>();
  const ready = !result || html !== null;
  const example = useMemo(() => (
    <Example onSave={value => setOutput(typeof value === 'string' ? value : JSON.stringify(value, null, 2))} />
  ), [Example]);

  useEffect(() => {
    if (ready) onReady();
  }, [ready, onReady]);

  return (
    <ExampleDocumentContext.Provider value={result ? setHTML : null}>
      <ReadoutTarget.Provider value={readout}>
        <ExampleToolbarContext.Provider value={toolbar}>
          {example}
        </ExampleToolbarContext.Provider>
        {showHTML && html && <ExampleHTML label={outputLabel}>{html}</ExampleHTML>}
      </ReadoutTarget.Provider>
      {result && createPortal(
        <>
          <div
            className="rendered-document"
            dangerouslySetInnerHTML={{ __html: html ?? '' }}
            onClick={event => {
              if (event.target instanceof HTMLInputElement) event.preventDefault();
            }}
          />
          {output !== undefined && <pre aria-label={outputLabel}>{output}</pre>}
        </>,
        result,
      )}
    </ExampleDocumentContext.Provider>
  );
}
