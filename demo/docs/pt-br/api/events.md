# Eventos {#events}

Receba alterações em HTML ou JSON e acompanhe a seleção e o histórico.

{{member:on-change}}

Em `useEditor`, recebe o HTML no máximo uma vez por quadro. Com `history: false`, o HTML pode ser idêntico.

{{example:on-change}}

{{member:on-change-json}}

Recebe o documento JSON no máximo uma vez por quadro. Os blocos de primeiro nível ficam em `doc.content`.

{{example:on-change-json}}

{{member:subscribe}}

Observa conteúdo, seleção, modo de edição e histórico. Chame a função retornada para cancelar a inscrição.

{{example:subscribe}}

{{member:revision}}

Aumenta a cada notificação, mesmo quando só a seleção muda.

{{example:revision}}
