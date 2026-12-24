# O aeroportinho da cidade de lá, e o táxi até os chalés 🛬🚕

## COMECE AQUI

**O pedido do Renan (2026-12-24), palavra por palavra:**

> Agora vamos construir um aeroporto menorzinho, como se fosse da cidade de lá, para o avião chegar, nós pegarmos um táxi para
> ir até o chalezinho. Faça um pequeno estacionamento de terra do lado de fora do chalezinho. Daí quando entrarmos pela
> passagem, quando passarmos pela entrada do condomínio, começará a animação. Faça um aeroporto bem detalhado também, mas
> passando uma vibe de um lugar mais simples e confortável.

> gostaria de lembrar que pode ter animais que andam em 4 patas, não precisam ser todos, mas alguns ainda é legal

**Estado: FEITO, no ambiente de teste** (`?aeroporto`; a chave é a da viagem, `VIAGEM_NO_JOGO = false`). Os atalhos
(`eventos/aeroporto/atalhos.ts`):

- `?aeroporto&cidadezinha` toca o pouso inteiro; `&ja` abre com ele já visto;
- `?aeroporto&salinha` abre dentro do terminal;
- `?aeroporto&taxi` toca a corrida; `&ja`, a curta; `&volta`, a de volta;
- `?aeroporto&chales&entrada=do-taxi` abre no estacionamento de terra.

**O caminho**: `dentro-do-aviao` → `aeroportinho` → `aeroportinho-por-dentro` (o carimbo) → `aeroportinho` (a rua) →
`estradinha-do-taxi` → `chales` (o estacionamento; a cena do Gravetinho começa ao cruzar o pórtico) — e tudo de volta.

**PROVISÓRIO, à espera do Renan**: todas as falas, os textos das memórias e o nome do **Caramelo**. A cidade não tem nome de
propósito: a piada é que ele responde "Daqui.".

## A ideia: é sempre ele

O aeroportinho inteiro é tocado por UM bicho, o **Caramelo**, vira-lata, que corre de quatro patas de um serviço para o outro,
levanta, troca de chapéu e jura que é um primo: a torre, a pista, as malas, a alfândega, o café e o táxi. O taxímetro cobra "um
au" (a dupla late). Em 1987 um avião pousou ali por engano; ele era filhote e ficou esperando o próximo. É daí que vem o
"Internacional" da placa, e é o que a corrida de táxi conta.

**Quem anda de quatro**: a **Esteira**, burrinha (as malas chegam nos cestos dela, que anda em círculos); a **Nata**, a
**Canela** e a **Carvão**, cabritas donas da pista; e o potrinho que aposta corrida com o táxi. As quatro primeiras e o potrinho são
fichas de uma classe só (`entities/bichos/aeroportinho/QuatroPatas.ts`).

## O que se faz

| onde | o quê |
|---|---|
| a chegada | a soneca, o rádio, as cabritas na pista, o avião que quica três vezes, a escada empurrada, o primo e a Esteira. Da segunda vez, curta |
| o campo | pegar as malas com a Esteira ("por favor" e coçada na orelha), carinho nas cabritas, a biruta que é uma meia, a balança que marca "saudade", subir no avião |
| a salinha | a alfândega (o sininho, o carimbo, "alguma coisa a declarar?"), o café pago com prosa, o sofá, o rádio, os achados (o outro pé da biruta), o quadro de voos, as fotos de 1987 e o livro de visitas, que os dois assinam |
| a rua | o sino da torre, o banco e o táxi |
| a corrida | a placa "logo ali", o potrinho, o motor que morre, a manivela, a história de 1987 |
| o estacionamento | pagar com um "au", olhar o pórtico; e o táxi fica lá para voltar |

Só se sai para a cidade **carimbado**, e o campo não liga com a rua por fora do terminal. O táxi só sai com as malas.

Memórias: "Internacional, uma vez", "A Esteira", "Nada a declarar, só uma coisa", "Café pago com prosa", "O outro pé da
biruta", "A segunda assinatura" e "A família do Caramelo".

## O mapa do código

- `src/world/aeroportinho/`: `planta` (o lugar de cada coisa), `estacao` (o terminal por fora), `campo` (a torre, a escada, a
  biruta, as cercas, os pneus), `salinha` (tudo por dentro; as medidas em `SALINHA`), `taxi` (a perua, com cabine de verdade) e
  `estradinha` (a estrada de terra, um AZULEJO de 162 m que se repete);
- `src/world/chales/estacionamentoDeTerra.ts` (o largo, a cerca, a vaga do táxi) e `eventos/chales/noEstacionamento.ts`;
- `src/entities/bichos/aeroportinho/`: `Caramelo` (os chapéus trocáveis) e `QuatroPatas`;
- `src/eventos/aeroportinho/`: `chegadaDoAviao` (o pouso e a decolagem), `noCampo`, `naSalinha`, `oCaramelo` (falar, correr, pular
  no caixote) e `andarilhos`; o avião de cá é o `decolagem.ts` (`pousar` escolhe o aeroporto pela flag `viagem:la`);
- `src/scenes/`: `aeroportinho`, `aeroportinhoPorDentro` e `estradinhaDoTaxi`. Os sons são `zurro`, `motorPipoco`, `manivela` e
  `cascos`; a música, o clima `aeroportinho`.

## Testar

`node scripts/aeroportinho.mjs /tmp/ap` (`SO=fora|pouso|campo|salinha|taxi|volta`, ~1 min cada; `IDS=esteira`, `CEL=1`,
`QUEM=renan`, `SEM_FOTOS=1`), com o relógio na mão do teste.

## O que já custou foto

- **Balcão engole bicho baixinho**: atrás da alfândega e do café só apareciam os olhos do Caramelo. Ele pula num caixote.
- **Ler uma coisa de perto pede a dupla fora da lente**: em cada close os dois são postos num canto livre, medido, fora do quadro.
- **A lente no celular em pé**: a tomada de três recua (`deEmPe`), e não só abre.
- **`g.escurecerTela(false)` depois do `g.goTo` pisca a cena velha**: o `goTo` já tem o véu dele. O pouso no aeroporto grande
  também fazia isso.
- **A junção de malhas perdia o que morava DENTRO de uma malha juntada** (o texto nas páginas do livro): `salvarFilhos`, em
  `world/fundir.ts`.
