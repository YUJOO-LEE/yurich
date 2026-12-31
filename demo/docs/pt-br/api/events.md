# Eventos {#events}

Receba alterações em HTML ou JSON e acompanhe a seleção e o histórico.

{{member:on-change}}

Em `useEditor`, recebe o HTML no máximo uma vez por quadro. Com `history: false`, o HTML pode ser idêntico.

{{example:on-change}}

{{member:on-change-json}}

Recebe o documento JSON no máximo uma vez por quadro. Os blocos de primeiro nível ficam em `doc.content`.

{{example:on-change-json}}

{{member:subscribe}}

Observa conteúdo, seleção, modo de edição, histórico e extensões. Chame a função retornada para cancelar a inscrição.

{{example:subscribe}}

{{member:revision}}

Aumenta quando o conteúdo, a seleção, o modo de edição, o histórico ou o esquema muda. Substituir um comando pode gerar uma notificação sem aumentar o valor. Use `useIsActive` para acompanhar o estado do comando.

{{example:revision}}
