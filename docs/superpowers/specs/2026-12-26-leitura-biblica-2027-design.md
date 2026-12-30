# Leitura da Bíblia 2027: protótipo

## Intenção
A igreja está organizando a leitura da Bíblia em 2027. Queremos uma área na página atual que mostre a leitura do dia, o que já foi lido e quantos dias estão atrasados, com a mesma identidade visual. Depois vira app de iPhone e Android.

## Objetivos
- Ver a leitura de hoje e marcá-la como lida (e desmarcar).
- Heatmap de 2027 com os dias lidos e os atrasados.
- Número de dias atrasados e um jeito fácil de recuperá-los.
- Mesmo cabeçalho, cores, fontes e idiomas (PT, EN, ES, RO).

## Fora deste protótipo
Texto bíblico, cadastro, lembretes, uso offline, empacotamento para as lojas, sincronização entre aparelhos, indicador coletivo, ranking.

## Anti-objetivos
Cobrança ou competição. Atraso aparece como algo a recuperar, não como falha.

## Caminhos considerados
| Caminho | Troca |
|---|---|
| **A. Área no site atual, depois Capacitor (escolhido)** | Mais rápido e mesma identidade; app com jeito de site |
| B. Refazer em Expo | Melhor no celular; reescreve as telas ou cria dois projetos |
| C. Site separado | Não toca na agenda; dois endereços e identidade duplicada |

## Tela

    Eventos do NCC
    [ Agenda ] [ Leitura ]                        PT EN ES RO

    Plano de exemplo
    ┌ Hoje · segunda, 15 mar ───────────────┐
    │ Deuteronômio 4–6                      │
    │ [ Marcar como lido ]                  │
    └───────────────────────────────────────┘
    3 dias atrasados        68 de 365 lidos
    [ Ler o mais antigo: 10 mar · Números 30–32 ]

    Março 2027                         (12 meses, um abaixo do outro
    D  S  T  Q  Q  S  S                 no celular; grade no desktop)
       ■  ■  ■  ■  ■  ■
    ■  ■  □  □  ■  ■  ■
    ■  ◉  ·  ·  ·  ·  ·

    ■ lido   □ atrasado   ◉ hoje   · por vir

Tocar num dia abre a leitura dele no cartão de cima, onde pode ser marcada.

## Regras
- Estados de um dia: lido, atrasado (passado e não lido), hoje, por vir.
- Hoje não conta como atrasado.
- Dias futuros podem ser marcados (quem lê adiantado).
- "Em dia" quando não há atrasados.
- Antes de 1º/1/2027: mostra "Começa em N dias" e a primeira leitura.
- Depois de 31/12/2027: nada vence; os não lidos continuam atrasados.

## Construção
- Abas com endereço próprio (`#leitura`). Os links de evento (`#evento=`) continuam na Agenda.
- `src/data/readingPlan2027.js`: plano fictício gerado, os 1.189 capítulos em ordem divididos por 365 dias. Trocar pelo real muda só este arquivo.
- `src/utils/reading.js`: estados, atrasados e totais, sem React, com testes. É o que segue para o app.
- `src/components/reading/`: as telas. O cabeçalho passa a ser compartilhado.
- Progresso no aparelho (`localStorage`), como lista de datas lidas.
- `?hoje=2027-03-15` simula a data, para testar antes de 2027.

## Publicação
Fica no branch `feat/leitura-biblica-2027`. Não vai para a `main` (que publica sozinha) sem pedido.

## Adendo: ler e ouvir (caminho B)

Caminhos considerados: A, abrir no Bible.com (rápido, sai da página); **B, leitor na página com texto livre (escolhido)**; C, texto e áudio licenciados (Bible Brain / API.Bible; chave, servidor e termos).

- Tocar na leitura do dia abre o leitor, com os capítulos do dia em sequência, A−/A+ e "Marcar como lido" no fim.
- Ouvir: voz do próprio aparelho (tocar, pausar, velocidade), destacando o versículo lido. A qualidade varia por aparelho.
- Textos (eBible.org): PT Bíblia Livre `porbr2018` (CC BY 3.0 BR, com crédito na tela); EN World English Bible `engwebp` (domínio público); ES Reina-Valera 1909 `spaRV1909` (domínio público).
- RO: não achei Bíblia completa, livre e em alfabeto latino. O romeno abre no Bible.com.
- Arquivos convertidos para `public/bible/{pt,en,es}/{livro}.json`, carregados sob demanda, por `scripts/import-bible.py`.

## Adendo: capítulo por capítulo

- O cartão do dia mostra capítulos lidos, tempo estimado (4 min por capítulo) e a lista de capítulos; marcar todos marca o dia.
- "Continuar de onde parei": o último versículo lido (rolagem) e ouvido são guardados no aparelho.
- "Colocar em dia": fila dos dias em aberto, do mais antigo, sem tom de cobrança.
- Tocar num versículo oferece compartilhar no WhatsApp, com referência e tradução (não há texto em romeno).

## Adendo: tela inicial escolhida e Ler/Ouvir

- Início: calendário do mês à esquerda (em cima no celular) e o dia à direita, como na Agenda (ideia 5).
- "Lendo juntos": porcentagem da igreja com números de exemplo (ideia 6) e o progresso pessoal. A contagem real precisa de servidor.
- Leitor: chave Ler/Ouvir no topo, como no YouTube Music, com deslize lateral; a faixa inferior abre o player.
- O modo Ler não tem botão de play nem faixa inferior; para ouvir, usa-se a chave Ouvir.
- No modo Ouvir, o versículo falado aparece acima da barra de tempo e acompanha a voz palavra por palavra (estimado quando a voz do aparelho não informa a palavra).
- O versículo fica abaixo dos controles, em altura fixa, para os botões não se moverem.

## Adendo: o modo Ler como página de Bíblia (opção B)

- O texto corre em colunas na altura da tela e vira de lado: 1 coluna no celular, 2 no tablet e no desktop. Vira-se com as setas, deslizando ou pelo teclado.
- Cabeçalho com as passagens e a data; número grande abrindo cada capítulo; um versículo por linha, na fonte do calendário.
- "Aa": tamanho da letra, espaço entre linhas e fundo claro, sépia ou escuro (só a página muda de cor).
- Deslizar no modo Ler vira a página; para ouvir usa-se a chave Ouvir.

## Adendo: a tela inicial mostra a semana

- O calendário abre na semana do dia escolhido, com "Ver mês inteiro" para expandir. No desktop: semana e leitura do dia à esquerda; atrasados e porcentagens à direita.

## Adendo: sem "Lendo juntos"

- Removido por enquanto: a contagem da igreja precisa de servidor, e o app é só web. Fica o progresso pessoal.
- O quadro da leitura do dia (Ler ou ouvir) vem antes da semana.

## Adendo: narração gravada em inglês (YouVersion)

- Em inglês, o modo Ouvir toca a narração da Berean Standard Bible e mostra o texto dela; o modo Ler continua com a World English Bible.
- A chave fica em `VITE_YOUVERSION_APP_KEY` (`.env.local`, fora do git). Sem chave, ou se a API falhar, usa a voz do aparelho.
- A API informa o tempo por versículo; a palavra destacada é estimada dentro dele. Nada é armazenado.

## Adendo: escolha da versão

- No cabeçalho da página, uma lista com as versões do idioma: a do site (funciona sem internet) e as liberadas pela chave do YouVersion que tenham o livro do dia. A escolha é lembrada por idioma.
- Em inglês a padrão passa a ser a BSB, que tem narração gravada; a narração toca em inglês com qualquer versão escolhida (no modo Ouvir aparece o texto da BSB).
- O texto do YouVersion não é armazenado. Se falhar, o texto do site assume.

## Adendo: narração nos quatro idiomas (substitui os adendos de narração)

- Com mais licenças aceitas há gravações em pt, en, es e ro. O modo Ouvir usa a gravação da versão escolhida; sem ela, a da versão padrão do idioma (NVI 129, BSB 3034, NVI 128, NTR 126), e mostra o texto narrado. Vozes sintéticas e edições musicais ficam fora.
- A versão padrão de cada idioma passa a ser essa; o texto do site continua como opção sem internet. O romeno passa a abrir no site.
