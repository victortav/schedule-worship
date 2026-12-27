# Cifras no repertório

## Fermata — fluxo de repertório

A cifra tem página própria no contexto de origem. A edição ocorre na própria página. O repertório tem acesso único, com cadeado indicando o repertório de evento bloqueado. A descrição e os avisos do evento são registrados em `notes`.

Na biblioteca de repertório, cadastre a música e cole a cifra em ChordPro. Acordes inline ficam junto da sílaba correspondente. Seções como `[Intro]` e `[Refrão]` organizam a leitura. Abra a cifra pela biblioteca para consultar ou editar. A última alteração registra o identificador do editor e a data.

O editor permite escrever e ajustar a cifra em uma só área. Para cifras antigas copiadas com acordes acima da letra, use **Importar / Converter Texto Bruto**. A conversão busca a palavra mais próxima de cada acorde, então revise o alinhamento antes de salvar.

Exemplo do formato antigo aceito pelo conversor:

```text
[Intro]
G       D

G       D
Texto de exemplo
```

## ChordPro e tons

Novas gravações usam ChordPro em `songs.chord_text`, com acordes inline como `[C]letra`. O módulo local `web/js/chordpro.js` converte cifras antigas em memória durante a leitura e interpreta anotações `{comment: texto}`. O texto original permanece intacto no banco até que um membro salve a edição. A conversão de acordes sobre a letra é aproximada pela palavra mais próxima da posição do acorde, então confira e ajuste o resultado antes de salvar.

Trechos instrumentais podem usar uma seção e uma linha com acordes sem letra:

```text
{start_of_intro: label="Intro"}
[C] [G] [Am] [F]
{end_of_intro}

{start_of_solo: label="Solo"}
[Dm] [Bb] [F] [C]
{end_of_solo}
```

As diretivas de ambiente começam com `start_of_` e terminam com `end_of_`, cada uma em sua linha. O rótulo é opcional. O parser do Fermata reconhece essas seções e mantém os acordes instrumentais sem letra.

`songs.music_key` continua representando o tom original cadastrado para a música. O tom de uma música dentro de um evento fica em `event_songs.music_key_override`. A transposição no visualizador é temporária até escolher **Salvar este tom para o repertório**.

O visualizador oferece transposição em 12 tonalidades, modo **Mostrar só a letra**, ajuste de fonte e botões para subir ou descer um semitom. O modo vocal remove o espaço reservado aos acordes. A migration `20261220123000_event_song_key_override.sql` adiciona `event_songs.music_key_override`. O responsável informou que a aplicou manualmente. O agente não verificou a coluna diretamente no banco.

A implementação usa ES modules do projeto, sem nova CDN ou etapa de compilação.

O acesso ao repertório é único. Os links de músicas no repertório e nos eventos abrem a cifra no contexto de origem, permitindo retornar a essa tela.

O editor tem atalhos para seções e tonalidades. Ao digitar um acorde como `[C]`, o destaque aparece imediatamente. O tom original fica em `songs.music_key`; a associação do evento guarda a tonalidade escolhida separadamente.

`[C]` marca um acorde. A visualização mostra o acorde acima da letra sem os colchetes. Títulos de seção, como `[Refrão]`, aparecem como cabeçalhos da seção.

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
