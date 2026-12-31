declare module 'virtual:yurich-examples' {
  import type { ComponentType } from 'react';

  const examples: Record<string, () => Promise<{
    default: ComponentType<import('./ExamplePreview').ExampleProps>;
  }>>;
  export default examples;
}
