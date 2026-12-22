# Entrega do layout Fermata

## Dependências

Seguir o fluxo estático descrito em [VERCEL_PUBLICACAO.md](VERCEL_PUBLICACAO.md). O diretório publicado é `web/`. Confirmar com a equipe se a versão inclui mudanças de banco. Aplicar as migrações necessárias antes da publicação e registrar seu estado.

## Antes da publicação

- [ ] Conferir os caminhos dos arquivos HTML, CSS, JavaScript, fontes e imagens usados pelo layout.
- [ ] Confirmar que os arquivos novos estão incluídos na versão a publicar.
- [ ] Verificar a página inicial e as rotas de navegação em telas de computador e celular.
- [ ] Conferir visualização e edição de cifras com exemplos existentes.
- [ ] Registrar o commit e o resultado dos testes na tarefa de entrega.

## Depois da publicação

- [ ] Abrir a aplicação pública e conferir a página inicial.
- [ ] Conferir se os arquivos estáticos novos respondem e se o conteúdo corresponde à versão esperada.
- [ ] Verificar navegação, legibilidade das cifras e adaptação à tela em uma sessão disponível.
- [ ] Registrar endereço público, horário, resultados e limitações. Confirmar o estado do deploy no painel da Vercel quando houver acesso.

Uma resposta pública bem-sucedida comprova disponibilidade dos recursos consultados. A confirmação do commit e do estado da publicação pelo painel deve ser registrada separadamente.

## Recuperação

Se a interface apresentar problemas, consultar a publicação anterior no painel e avaliar a reversão com o responsável. Preservar os dados existentes no banco.

## Pré-verificação local em 20/12/2026

- Os caminhos absolutos locais referenciados diretamente nos HTML existentes apontam para arquivos presentes em `web/`.
- Os três SVG em `web/assets/` foram lidos como XML válido.
- Após a inclusão de `mountResponsiveChords`, foram verificados os caminhos locais dos HTML e as referências absolutas em CSS. Nenhum arquivo ausente foi encontrado.
- Os 20 módulos JavaScript passaram em `node --check`. A verificação de imports relativos encontrou zero caminhos ausentes.
- A checagem é estática. Navegação, aparência e edição de cifras ainda exigem teste no navegador após a conclusão do frontend.
- Os arquivos novos ainda estavam sem rastreamento no Git durante a consulta. Confirmar sua inclusão no commit de entrega.
- Publicação e testes públicos permanecem pendentes. Nenhuma configuração foi alterada.

## Verificação final local

- Repetida a checagem dos caminhos absolutos locais em HTML e CSS e da sintaxe JavaScript. Resultado sem falhas.
- A prévia isolada da marca, do editor e da leitura foi observada em largura desktop e 360 px, conforme relato da equipe.
- O fluxo completo e a integração com o banco ainda não foram validados. A publicação permanece pendente.
