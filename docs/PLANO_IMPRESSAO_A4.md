# Fermata — impressão A4 e PDF

## Escopo

Permitir imprimir uma cifra individual ou o repertório de um evento pelo navegador. A opção de salvar como PDF depende da caixa de impressão do navegador.

## Tarefas e critérios de aceite

- [x] Frontend — disponibilizar impressão na página da cifra e no evento.
- [x] Frontend — preparar estilos para papel A4, ocultar controles e preservar a ordem do evento.
- [x] Frontend — preparar quebras por música e adaptar linhas longas.
- [x] Documentação — atualizar o guia de cifras.
- [x] Verificação — gerar PDFs de música longa e evento com duas músicas no Chrome, usando dados de exemplo. Os testes de contrato cobrem repertório vazio.
- [ ] Verificar o fluxo completo com dados reais no aplicativo publicado.

## Decisões

A impressão usa os recursos do navegador. A opção de PDF depende das opções disponíveis no dispositivo. A saída deve preservar o texto da cifra e a ordem do repertório.

O evento abre a prévia em outra aba com a seleção atual, inclusive alterações ainda não salvas. A cifra individual usa a música exibida. Não há alteração no banco.

## Estado

`node --test tests/*.test.mjs` passou com 12 testes. O teste de impressão no Chrome gerou 3 páginas para a cifra longa e 4 para o evento de exemplo. Para repetir, execute `node tests/print-browser-smoke.mjs <caminho-do-chrome-ou-edge>`. A verificação usou dados simulados. Publicação e fluxo com dados reais permanecem pendentes.
