# Plano de continuidade

## Objetivo

Permitir cadastrar, visualizar e editar cifras de músicas da igreja, registrar a última edição e manter a seleção por evento.

## Tarefas por área

- [x] Frontend — editor, prévia, visualização e importação por URL quando a origem permite leitura. Verificação visual em telas pequenas pendente.
- [x] Backend — leitura e gravação de cifras e consulta dos nomes dos editores na API existente.
- [x] Supabase — migração aplicada manualmente conforme informado pelo responsável. Teste de persistência no aplicativo pendente.
- [x] Vercel — arquivos JavaScript publicados conferidos com a versão enviada. A página pública respondeu HTTP 200 na verificação posterior.
- [x] Documentação — formato, limitações e testes de aceitação em `CIFRAS.md`.

## Verificações

Os testes de reconhecimento de linhas estão em `tests/chords.test.mjs`. Executar com `node --test tests/chords.test.mjs`. Os testes de integração com o banco e a interface dependem de um ambiente configurado.

## Aprovações e administração

Requisito pendente de definição funcional e implementação por responsável autorizado. Separar administração do sistema e da igreja na experiência do usuário. O fluxo deve contemplar aprovação de administradores e de membros de cada igreja.

## Continuidade

Consulte `AGENTS.md` e `AGENTES.md` para as responsabilidades permanentes. O procedimento e o registro da migração estão em `SUPABASE_MIGRACOES.md`. Cada área deve atualizar sua caixa de seleção após verificar a entrega e registrar limitações aqui. A importação por URL depende de uma fonte com permissão e meio de integração definidos. A colagem de texto funciona independentemente dessa integração.
