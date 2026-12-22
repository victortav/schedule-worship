# Plano de frontend Fermata

## F01 — Navegação pelo evento
- Arquivos `web/js/views/meu-agenda.js`, `web/js/views/dashboard.js`.
- Tornar o nome do evento um link para `#/evento/:id` nas listas onde o evento aparece. Verificar título, navegação por teclado e abertura do evento correto.

## F02 — Repertório unificado
- Arquivos `web/js/views/evento.js`, `web/js/views/_shared.js`, `web/css/styles.css`.
- Unificar a lista de cifras e o seletor de músicas em uma seção do evento. O cadeado começa ligado em cada abertura da página e desabilita remoção e alteração da ordem. A inclusão continua disponível. Verificar seleção, ordem e salvamento.

## F03 — Página de cifra com contexto
- Arquivos `web/js/views/cifra.js`, `web/js/views/evento.js`, `web/js/app.js`.
- Propagar o identificador do evento ao abrir uma cifra pelo repertório. Exibir Anterior, Próxima e Voltar ao evento na ordem salva. Desabilitar navegação nos extremos e oferecer retorno à biblioteca quando não houver evento. Verificar acesso direto e recarga da página.

## F04 — Leitura responsiva
- Arquivos `web/js/chords.js`, `web/css/styles.css`, `web/js/views/cifra.js`.
- Ajustar tamanho de fonte e largura em celular e desktop, preservando espaços entre acordes e letras. Validar quebra de linhas longas sem perder o alinhamento musical. Conferir exemplos com acordes entre colchetes, títulos e linhas extensas em telas estreitas.

## F05 — Editor
- Arquivos `web/js/chord-editor.js`, `web/js/song-chords-dialog.js`, `web/css/styles.css`.
- Integrar o editor na própria página de cifra, sem janela sobreposta. Revisar barra superior, inserção de colchetes e destaque imediato. Garantir edição livre, seleção, cursor, rolagem e importação. Conferir que salvar preserva o texto e sair retorna à leitura.

## F06 — Identidade Fermata
- Arquivos `web/app.html`, `web/index.html`, `web/css/styles.css` e diretório de imagens estáticas a definir.
- Conferir imagens fornecidas em `docs/referencias/fermata/` com prefixo `fermata-`, incluindo marca.jpg e textura.png. Escolher versões para cabeçalho, entrada e ícone. Registrar arquivos selecionados e proporções. Verificar legibilidade nos temas claro e escuro e em telas pequenas.

## F07 — Terminologia de ausências

- Arquivos `web/js/views/meu-agenda.js` e `web/js/views/perfil.js`.
- Trocar os títulos de licenças por “Minhas ausências”. Conferir que cadastro, consulta e edição continuam funcionando nas duas telas.

## Continuidade
Registrar resultados por tarefa após implementação. Validar navegação com um evento com três músicas, um evento vazio e uma cifra aberta diretamente. Verificar visualmente celular e desktop.

## Decisão vigente sobre o cadeado

O cadeado é um estado visual local da página. Ao abrir um evento, começa sempre bloqueado. O bloqueio desabilita apenas remover e mover músicas. Adicionar continua disponível. O estado não é salvo e não afeta outros usuários. Não há migração para o cadeado. As propostas anteriores de persistência desse estado estão descartadas.
