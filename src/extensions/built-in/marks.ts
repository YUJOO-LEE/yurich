import { mark } from '../factories';

export const Bold = /* @__PURE__ */ mark({ name: 'bold', tag: 'strong', aliases: ['b'], shortcut: 'Mod+B' });
export const Italic = /* @__PURE__ */ mark({ name: 'italic', tag: 'em', aliases: ['i'], shortcut: 'Mod+I' });
export const Underline = /* @__PURE__ */ mark({ name: 'underline', tag: 'u', shortcut: 'Mod+U' });
export const Strikethrough = /* @__PURE__ */ mark({ name: 'strikethrough', tag: 's', aliases: ['del'], shortcut: 'Mod+Shift+S' });
export const Code = /* @__PURE__ */ mark({ name: 'code', tag: 'code' });
