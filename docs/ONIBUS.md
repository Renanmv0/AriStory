# Os pontos de ônibus e as linhas

> **COMECE AQUI.** Pedido do Renan (2026-12-25), **no jogo oficial**. Até então se ia de casa ao parque andando na calçada,
> sem sinal nenhum, e no Villa Lobos nada dizia de onde saía o ônibus do clube. Agora há cinco pontos, cada um com o
> destino escrito na testeira e o painel das linhas, e cada ônibus anda UMA parada:
>
> **casa ── verde ── Villa Lobos ── azul ── clube ── amarela ── escola**
>
> Quem quer ir direto a qualquer lugar vai de Bebito Mobile: é o que dá serventia ao carro (as palavras dele: "para o
> Bebito Mobile ter alguma utilidade, ele pode ir para qualquer lugar"). O ônibus chegando de verdade não foi feito:
> "não precisa ter o ônibus ali, mas pelo menos um ponto". As falas são PROVISÓRIAS.

| o quê | onde |
|---|---|
| a conta das linhas (sem three): paradas, linhas, destinos de cada ponto | `src/world/linhasDeOnibus.ts` |
| o abrigo, o painel, a folha das linhas que abre na tela e as placas de seta | `src/world/pontoDeOnibus.ts` |
| a rua do portão do Villa Lobos (calçada, asfalto, esquina, ponte, sebe, postes) | `src/world/ruaDoPortao.ts` |
| pôr o ponto na cena (colisores, "Ver as linhas") e o prompt de embarcar | `src/eventos/pontosDeOnibus.ts` |
| o teste | `scripts/pontosDeOnibus.mjs` |

**Os cinco pontos**

| ponto | cena | leva a | prompt |
|---|---|---|---|
| `casa` | `frente-da-casa`, na calçada à direita do poste | parque | `ponto:casa` |
| `portao` | `villa-lobos`, na rua do portão | casa | `ponto:portao` (com o carro no estacionamento, o lembrete `parque:de-carro`) |
| `rua` | `villa-lobos`, na rua do lado, com o ônibus parado | clube | `door:clube:portaria` |
| `clube` | `clube`, na rua da portaria, com o ônibus parado | parque, e a escola depois da Luna | `door:villa-lobos:clube` |
| `escola` | `escola-patio`, com o ônibus parado | clube | `ponto:escola` |

- **O prompt diz para onde vai** ("Pegar o ônibus pro parque"). Só o do clube pergunta, e só com a escola aberta (a flag
  `escola-aberta`); antes, a escola é "???" no painel. O letreiro do ônibus parado no clube alterna os dois destinos.
- **O Villa Lobos tem dois pontos**, e as placas de seta levam de um ao outro: no portão, na esquina e na rua do lado. Do
  ponto do portão ao do clube dá para ir só pela calçada.
- **A rua do portão** entrou no lugar da mancha de asfalto que acabava no gramado. A área de andar vai até `z = 35,1`.
- **O painel** (o E perto dele) abre a folha das linhas com o "vocês estão aqui"; na primeira vez os dois conversam e entra
  a memória "Uma parada de cada vez".
- **Sem a frente da casa** (`?semBebito`), o ônibus de casa deixa na porta da sala.

**O que custou medida:** o painel no meio da calçada, com o poste do lado, fechava a passagem na frente da casa: não se
chegava andando ao ponto. Ele fica encostado no fundo, na linha do banco. O teste varre a calçada com o tamanho do corpo.
E ele fica a 4,2 m do meio do abrigo: mais perto, a testeira o tapava na câmera de sempre.
