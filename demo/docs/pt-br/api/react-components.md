# Componentes React {#react-components}

Compartilhe a instância com `EditorProvider` e exiba o campo com `EditorContent`.

{{member:editor-provider}}

Passe o resultado de `useEditor()` em `editor`. Os filhos o acessam com `useEditorContext()`.

{{example:editor-provider}}

{{member:editor-content}}

Remontar com a mesma instância preserva conteúdo e histórico. Registre `Image` para colar ou arrastar arquivos de imagem para o editor.

**`EditorContentProps`**

| Prop | Tipo | Descrição |
| --- | --- | --- |
| `className?` | `string` | Classe CSS do campo. |
| `ariaLabel?` | `string` | Nome acessível do campo. |
| `ariaDescribedBy?` | `string` | ID do elemento de ajuda. |
| `placeholder?` | `string` | Dica exibida com CSS quando vazio. |

{{example:editor-content}}

`placeholder` define `aria-placeholder` no campo. Quando não há texto, imagens, tabelas ou tarefas, o campo recebe `data-empty`. Use CSS para exibir a dica.

```css
.body[data-empty]:not(:focus)::before {
  content: attr(aria-placeholder);
  float: inline-start;
  height: 0;
  pointer-events: none;
  color: #767676;
}
```

[Início rápido](/yurich/#quick-start)
