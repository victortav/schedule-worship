# Cifras no repertório

Na biblioteca de repertório, cadastre a música e cole a cifra em texto. Use espaços para alinhar os acordes sobre as sílabas. Seções como `[Intro]` e `[Refrão]` ajudam na leitura. Abra a cifra pela biblioteca para consultar ou editar o texto. A última alteração registra o identificador do editor e a data.

O editor aceita pares de linhas, com os acordes na primeira linha e a letra na seguinte. Também aceita acordes entre colchetes junto à sílaba, como `[G]Texto [D]seguinte`. Na visualização, os acordes inline aparecem acima das sílabas correspondentes. Use colchetes para títulos de seção quando desejar identificar partes da música.

Exemplo de formato:

```text
[Intro]
G       D

G       D
Texto de exemplo
```

## Dados

O campo `songs.chord_text` guarda o texto. `updated_by` identifica o último editor e `updated_at` registra a data da alteração. A migração deve ser aplicada ao banco de destino antes de publicar a interface que utiliza esses campos.

## Verificação manual

1. Cadastre uma música com acordes alinhados e abra a cifra.
2. Confira a fonte monoespaçada, o destaque dos acordes e a posição acima da letra.
3. Edite a cifra com outro membro e recarregue a página. Confira o texto e a identificação da última alteração.
4. Confira uma música sem cifra e uma cifra longa em tela pequena.
5. Associe a música a um evento e confira o repertório do evento.

## Importação

No cadastro ou na edição, informe uma URL em **Importar de URL**. A leitura funciona quando a origem permite acesso pelo navegador e fornece texto simples ou um bloco HTML `pre`. Revise o conteúdo antes de salvar. O Cifra Club pode não permitir a leitura direta ou utilizar outra estrutura de página. Nesse caso, abra a fonte e copie o texto para o editor, preservando os espaços. Utilize conteúdo que a igreja tenha direito de armazenar e compartilhar.

O [guia do Cifra Club](https://www.cifraclub.com.br/blog/como-enviar-cifras/) descreve a utilidade de fontes monoespaçadas e acordes posicionados sobre a letra.
