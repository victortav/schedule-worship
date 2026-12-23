# Cifras no repertório

## Fermata — fluxo de repertório

A cifra tem página própria no contexto de origem. A edição ocorre na própria página. O repertório tem acesso único, com cadeado indicando o repertório de evento bloqueado. A descrição e os avisos do evento são registrados em `notes`.

Na biblioteca de repertório, cadastre a música e cole a cifra em texto. Use espaços para alinhar os acordes sobre as sílabas. Seções como `[Intro]` e `[Refrão]` ajudam na leitura. Abra a cifra pela biblioteca para consultar ou editar o texto. A última alteração registra o identificador do editor e a data.

O editor é livre. Escreva os acordes em uma linha e a letra na linha seguinte, usando espaços para posicioná-los como desejar. A visualização preserva o texto, as quebras de linha e os espaços. Colchetes são opcionais e podem identificar seções. A posição dos acordes é definida pelo texto digitado.

Exemplo de formato:

```text
[Intro]
G       D

G       D
Texto de exemplo
```

## Navegação e edição

O acesso ao repertório é único. Os links de músicas no repertório e nos eventos abrem a cifra no contexto de origem, permitindo retornar a essa tela.

O editor usa uma única área de texto. A barra oferece Salvar, Sair e a inserção de colchetes. Ao digitar um acorde como `[C]`, o destaque aparece imediatamente. Os espaços e as quebras de linha permanecem disponíveis para ajustar a apresentação manualmente.

`[C]` marca um acorde. Ao sair da edição, a visualização mostra o acorde destacado sem os colchetes. Títulos de seção, como `[Refrão]`, permanecem visíveis com os colchetes.

## Dados

O campo `songs.chord_text` guarda o texto. `updated_by` identifica o último editor e `updated_at` registra a data da alteração. A migração deve ser aplicada ao banco de destino antes de publicar a interface que utiliza esses campos.

## Verificação manual

1. Cadastre uma música com acordes alinhados e abra a cifra.
2. Confira a fonte monoespaçada, o destaque dos acordes e a posição acima da letra.
3. Edite a cifra com outro membro e recarregue a página. Confira o texto e a identificação da última alteração.
4. Confira uma música sem cifra e uma cifra longa em tela pequena.
5. Associe a música a um evento e confira o repertório do evento.

## Impressão e PDF

Em uma cifra, selecione **Exportar para PDF** para abrir a prévia da música. No evento, selecione **Exportar em PDF** ao lado de **Salvar repertório** para abrir a prévia da seleção atual em outra aba. A seleção pode incluir alterações ainda não salvas.

Na prévia, use **Imprimir / Salvar PDF** e escolha o destino de PDF na caixa de impressão do navegador. O documento usa papel A4 e mantém a ordem do repertório. As opções disponíveis dependem do navegador e do dispositivo.

## Importação

No cadastro ou na edição, informe uma URL em **Importar de URL**. A leitura funciona quando a origem permite acesso pelo navegador e fornece texto simples ou um bloco HTML `pre`. Revise o conteúdo antes de salvar. O Cifra Club pode não permitir a leitura direta ou utilizar outra estrutura de página. Nesse caso, abra a fonte e copie o texto para o editor, preservando os espaços. Utilize conteúdo que a igreja tenha direito de armazenar e compartilhar.

O [guia do Cifra Club](https://www.cifraclub.com.br/blog/como-enviar-cifras/) descreve a utilidade de fontes monoespaçadas e acordes posicionados sobre a letra.

## Decisão vigente sobre o cadeado

O cadeado é um estado visual local da página. Ao abrir um evento, começa sempre bloqueado. O bloqueio desabilita apenas remover e mover músicas. Adicionar continua disponível. O estado não é salvo e não afeta outros usuários. Não há migração para o cadeado. As propostas anteriores de persistência desse estado estão descartadas.
