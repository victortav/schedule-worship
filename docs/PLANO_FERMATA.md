# Ciclo Fermata — plano de execução

## Objetivo

Priorizar o repertório por evento, facilitar a leitura e edição das cifras e adotar a identidade Fermata. Este ciclo está planejado. Nenhuma mudança de comportamento foi implementada nesta etapa.

## Referências visuais

- [Marca sobre fundo claro](referencias/fermata/fermata-marca.jpg) é a referência principal para símbolo, cores e grafia.
- [Versão com textura](referencias/fermata/fermata-textura.png) serve como referência complementar.
- Frontend deve registrar a escolha dos arquivos finais e verificar legibilidade. A família tipográfica exata não foi fornecida separadamente.

## Entregas por área

| Área | Plano | Entrega |
| --- | --- | --- |
| Frontend | [F01–F07](PLANO_FERMATA_FRONTEND.md) | Navegação, lista única, página de cifra, editor, leitura responsiva, marca e ausências |
| Backend | [B1–B4](PLANO_FERMATA_BACKEND.md) | Persistência de descrição e sequência, contexto de navegação |
| Supabase | [Persistência](PLANO_FERMATA_SUPABASE.md) | Sem migração para o cadeado |
| Vercel | [Publicação](PLANO_FERMATA_VERCEL.md) | Verificação dos arquivos e disponibilidade após publicação |
| Documentação | [Guias](PLANO_FERMATA_DOCUMENTACAO.md) | Atualização dos guias e registro dos resultados |

## Ordem de execução

1. Backend e Supabase confirmam o contrato de dados. Descrição e avisos usam o texto do evento em `events.notes`.
2. Frontend implementa navegação pelo nome e identidade visual. Em paralelo, backend prepara operações do repertório e contexto da cifra.
3. Supabase confirma uso dos campos existentes, sem migração do cadeado.
4. Frontend integra lista única, cadeado e página de cifra. Validar retorno ao evento, anterior/próxima, edição e salvamento.
5. Conferir celular e desktop, descrição editável por membros, ordem após recarga e cifras longas. Vercel verifica a publicação quando houver envio autorizado.
6. Documentação registra testes reais, decisões, migrações e pendências. O agente principal confere a integração.

## Decisões propostas

- A descrição é um texto compartilhado para avisos. Reutilizar `events.notes` preserva observações existentes.
- A lista única apresenta músicas selecionadas na ordem do evento e permite adicionar, remover e ordenar no mesmo lugar. A busca para adicionar não vira uma segunda lista permanente.
- O cadeado é uma proteção contra alterações acidentais na ordem e remoção. O estado é local e começa bloqueado ao abrir o evento. A inclusão continua disponível.
- A cifra abre em página própria. A origem acompanha a navegação para permitir retorno ao evento ou à biblioteca. Anterior e próxima seguem a ordem da origem.
- A leitura reduz a fonte até um tamanho legível e quebra trechos longos quando necessário, preservando a relação entre acordes e letra.

## Aceite integrado

- O nome do evento abre o evento em Agenda e Status. A descrição aceita avisos de membros e conserva o texto após recarga.
- Um evento com três músicas permite adicionar, remover e reordenar na mesma lista. Com o cadeado ativo, remoção e movimento ficam indisponíveis até desbloquear.
- Abrir uma música leva à página da cifra. Voltar retorna à origem correta, e anterior/próxima respeitam a ordem. Editar e salvar preserva a cifra.
- Em tela estreita, cifras longas permanecem legíveis e acordes continuam associados às linhas correspondentes.
- Entrada, cabeçalho e ícone exibem Fermata. A seção de ausências usa a nova denominação.

## Estado

- [x] Planejamento por área e referências visuais organizados.
- [x] Interface e integração de dados implementadas com os campos existentes.
- [x] Testes automatizados locais e prévia isolada de marca, editor e leitura em largura desktop e 360 px.
- [ ] Validar gravação com membros no ambiente de destino. O cadeado dispensa migração.
- [ ] Verificar fluxo completo no aplicativo publicado. Publicação ainda pendente.

## Verificações locais

`node --test tests/*.test.mjs` passou com 10 testes. A sintaxe dos 20 módulos JavaScript foi conferida. A prévia visual utilizou dados de exemplo em arquivo local isolado. O fluxo com dados reais e a interface completa ainda dependem de validação no ambiente de destino.

## Decisão vigente sobre o cadeado

O cadeado é um estado visual local da página. Ao abrir um evento, começa sempre bloqueado. O bloqueio desabilita apenas remover e mover músicas. Adicionar continua disponível. O estado não é salvo e não afeta outros usuários. Não há migração para o cadeado. As propostas anteriores de persistência desse estado estão descartadas.
