# Publicação na Vercel

O aplicativo em `web/` é estático. Os arquivos HTML, CSS e JavaScript são publicados diretamente.

## Projeto

Ao importar o repositório na Vercel, selecione o framework **Other** e configure `web` como diretório raiz. Não há etapa de compilação do aplicativo. Os arquivos publicados devem manter os caminhos `/css/`, `/js/`, `/index.html` e `/app.html` a partir da raiz do site.

## Atualização das cifras

1. Aplique a migração de armazenamento das cifras no banco de dados de destino antes de publicar a versão do aplicativo que utiliza os novos campos.
2. Publique a versão correspondente de `web/`.
3. Abra a biblioteca de músicas, cadastre uma cifra de exemplo e confira sua visualização e edição.
4. Reabra a música para verificar a persistência do texto e da identificação da última edição.

## Verificação e recuperação

Confira a prévia de publicação antes de promover a versão. Se houver problema na interface, a Vercel permite voltar a uma publicação anterior. Avalie separadamente qualquer reversão do banco para preservar cifras já cadastradas.

Este documento não registra nenhuma publicação realizada.
