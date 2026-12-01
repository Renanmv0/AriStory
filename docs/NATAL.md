# O especial de Natal (2026)

> **COMECE AQUI.**
>
> - **Onde se vê:** só no TESTE, `https://renanmv0.github.io/AriStory/?natal` (pedido do Renan,
>   2026-12-01). A chave é `NATAL_NO_JOGO = false` em `src/eventos/Natal.ts`; o `?natal`
>   (`TESTE_DE_NATAL`) usa um save à parte que nasce do zero (`aristory.save.v1.natal-2026`), sem a conta
>   na nuvem. Sem o `?natal`, o jogo é o de antes (conferido cena por cena).
> - **Atalho de teste:** `?natal&ate=ceia` pula a história até a ceia pronta para começar (as flags do
>   convite, da toalha, do globo e dos dez presentes), só no save de teste do Natal; `?natal&ate=presentes`
>   também faz o brinde (a noite dos presentes à espera). `?provador=x,z` põe a turma do caderno em fila.
> - **Feito (2026-12-01):** a noite dos presentes (§2: o Noel de Papai Noel, os presentes da escola e o caderno)
>   e o sistema de figurinos (§3). Testes: `scripts/natalPresentes.mjs` e `scripts/figurinos.mjs`.
> - **Quem fez:** quase tudo pelo ChatGPT (`src/eventos/natal/`, a ceia em `src/scenes/ceiaDeNatal.ts`,
>   os testes `scripts/natal*.mjs`); daqui: os pratos da Tia Liz e o arroz e as rabanadas da ceia, e a
>   parte 2 abaixo.
> - **Decisões do Renan:** o Natal fica no teste até ele escolher a data; imagem pode entrar no jogo (a
>   foto da turma no álbum da Gina); "Faça do jeito que achar melhor. Só tenha certeza que tudo está bem
>   polido, com animações boas, bonitas e detalhadas" (2026-12-01).
> - **O que falta e depende dele:** a manhã de Natal (se quiser) e ligar no jogo (§5).

## 1. O que já existe (a história até a ceia)

1. **A abertura:** a árvore da dupla na sala, as roupas de Natal entregues pelo Papita, a primeira neve na
   janela e o convite da Gina para a ceia.
2. **Os preparativos:** a toalha da ceia bordada com a Estella (boutique) e o globo de neve do Mano.
3. **Os presentes:** um para cada um, em ordem — Cookie (bilheteria), Mano (a colher com alça), Estella (o
   porta-agulhas), Josefina (as plaquinhas e a rega), Noel (a coqueteleira), Capy (a boia-guirlanda),
   Walter (a bandeja de biscoitos), Jean-Luc (a fiscalização no lago), Gina (o álbum da turma) e Pelusa (o
   floco de feltro na janela).
4. **A ceia no Villa-Lobos** (`ceia-de-natal`): a mesa grande com os pratos (rocambole, arroz natalino,
   pudim, rabanadas, pãezinhos), o globo do Mano servido no meio, o brinde da dupla e a foto da turma, o
   marcador para o Gatito, e nas mesas de trás as famílias — com os pratos da Tia Liz (pan de jamón e
   tres leches) e a conversa do bolo.

São 16 memórias (`natal-2026-…`).

## 2. A noite de presentes na ceia (pedido do Renan, 2026-12-01)

Três pedidos dele, costurados numa cena só, depois do brinde:

**FEITO** (`eventos/natal/noiteDosPresentes.ts`): depois do brinde, a mesa do meio oferece "🎅 Chamar o
Papai Noel". A roupa do Noel é `world/natal/papaiNoel.ts` (com o saco e o embrulho); os presentes, em
`world/natal/presentesDaTurma.ts`. Depois da noite os presentes ficam nas mesas (fundidos), o Noel fica de
Papai Noel (o primeiro look guardado do caderno) e a memória é "O saco do Papai Noel".

### 2.1 O Noel de Papai Noel

O Noel (o peru do bar de sucos) some da mesa e volta pela árvore de Natal vestido de Papai Noel: o casaco
vermelho de veludo com a barra de pelúcia, o cinto com a fivela dourada, o gorro, a barba branca por cima
da papada vermelha — e o leque da cauda de peru aparecendo por trás. Traz o saco de presentes nas costas,
chega com o "Ho ho ho!" e o sino.

### 2.2 Os presentes da turma da escola (rápido)

O saco é da dupla: os presentes da escola foram embrulhados por eles, e o Papai Noel entrega. Um de cada
vez, sem conversa longa: o embrulho voa do saco até a mesa de quem ganha, a tampa salta, o presente sobe
com brilho, a pessoa reage (um gesto) e diz UMA frase. A câmera pula de um para o outro.

| quem | presente |
|---|---|
| Tia Liz | a colher de pau com o nome gravado |
| Luna | o caderninho de capa de lua |
| Sol | a fita de ginástica dourada, em espiral |
| Estrella | a varinha de estrela com as fitinhas |
| Flynn | a bola de basquete com o laço de Natal |
| Valentina | os óculos escuros de estrela |
| Pietro | as luvas brancas novas, com o P bordado |
| Rocco | a munhequeira vermelha dos Dogões, "Bom jogo" |

Para os gestos, os amigos da escola na ceia ficam vivos (não viram fundo), como a Tia Liz.

### 2.3 O presente da Estella: o caderno de figurinos

O último embrulho do saco é para a dupla, e é da Estella: o **Caderno de Figurinos**, um caderno de
croquis com amostras de tecido. A Estella explica: agora vocês escolhem a roupa da turma. É o que liga o
sistema de figurinos (parte 3). Memória e flag (`natal:2026:caderno-de-figurinos`).

## 3. O sistema de figurinos da turma

**FEITO.** O motor é `eventos/figurinos.ts` (a lista `FIGURINOS`, vestir e desfazer pela foto de antes, o
save em flags); o look de Natal de cada um é uma ficha de encaixe em `world/natal/gorrosDaTurma.ts`
(`ENCAIXES`: onde o gorro pousa, o que ele esconde, onde o cachecol dá a volta — o raio do cachecol é medido
no corpo); a Valentina usa o guarda-roupa dela (`LOOK_DE_NATAL_DA_VALENTINA`). O painel é
`ui/cadernoDeFigurinos.ts`. A cena entra no sistema com `figurinos: true` na `SceneDef` (o parque, o clube,
a boutique, a casa, o quarto, a frente da casa, a escola e a ceia — a estufa e o Mania ficam de fora, por causa da
rodada e do turno), e o caderno só ABRE nessas cenas (nas outras, um aviso). Quem virou fundo
(`fundirComoFundo` marca `userData.fundo`) não se troca: na ceia, a turma da escola é fundo e só ACORDA (vira
viva) durante a noite dos presentes — viva o tempo todo, custava ~390 desenhos por quadro. O Walter só aparece
de roupa escolhida na ceia (o salão do Mania fica fora). As pontas do cachecol e o pompom do gorro balançam
(o vento parado, e para trás e no passo quando o bicho anda). **Look novo** = uma entrada na
lista do personagem em `FIGURINOS` (uma função que veste o bicho montado, como as fantasias do Halloween);
o motor desfaz sozinho. O Rocco, a Tia Liz, o Pietro e o Pelusa ainda não têm fantasia de Halloween.

Com o caderno, a dupla escolhe a roupa que cada personagem usa no jogo de todo dia.

- **O caderno é um painel próprio** (`ui/cadernoDeFigurinos.ts`), aberto pela tecla **C**, por um botão
  📒 no celular e pelo menu ☰. Não pausa o jogo: escolhe-se a roupa e o personagem que está na cena troca
  ali mesmo, com uma nuvenzinha de brilho. Primeiro "Aqui agora" (quem está na cena), depois "A turma".
- **Os looks:** "De sempre"; "Natal" (gorro de veludo e cachecol de tricô, ajustados a cada um, na
  família da touquinha da dupla); "Halloween" (as fantasias do Halloween, para quem tem uma que serve fora
  da festa); "Papai Noel" só para o Noel; e a Valentina mostra os looks dela.
- **Onde vale:** só nos lugares de todo dia — o parque, o clube, a escola, a boutique, a casa e o quarto,
  e a ceia. Nunca dentro de veículo, na Portaria (lá o rosto é conferido com a
  carteirinha), no turno do Mania nem na rodada do jardim.
- **Tirar uma roupa desfaz exatamente o que ela fez** (as peças acrescentadas, o que ela escondeu, o que
  ela trocou), e o teste confere o personagem igualzinho antes e depois.
- **Guardado no save** em flags (`figurino:<etiqueta>:<look>`, uma por personagem), que passam pelo
  backup e pela conta sem mudar o formato do save.
- **Sem o caderno, nada muda**: o sistema não acrescenta nenhum objeto.

## 4. A noite de Natal dos dois (FEITO, 2026-12-01)

As respostas do Renan: **não trocam presentes**, **esperam dar meia-noite**, **sem tradição de família em
especial**, e **na sala da casa do Ari**.

- **A volta**: depois da noite dos presentes, o companheiro chama ("bora pra casa esperar a meia-noite?") e a
  ceia ganha "🏠 Ir para casa esperar a meia-noite" (perto do portão). Ir grava `natal:2026:noite-em-casa` e
  leva para a sala.
- **A sala de noite** (`eventos/natal/meiaNoite.ts`, uma camada da casa como o Halloween): o céu, as janelas e
  as claridades de noite (`anoitecerEmCasa`), o abajur aceso, a árvore piscando, a neve na janela e um RELÓGIO
  em cima da TV, que chega marcando 23:52 e anda. O sofá vira "🕛 Esperar a meia-noite".
- **A cena**: os dois no sofá (a árvore atrás), a conversa, o relógio correndo até 23:59:50, o "Dez segundos!",
  os dez tiques do ponteiro, o sino da meia-noite, a árvore em festa (a onda de cores) e os FOGOS por cima do
  muro da rua (`world/natal/fogos.ts`: o foguete com rastro, o estouro em esfera, o anel duplo), vistos pela
  janela; e a DANÇA LENTA na frente da árvore, com a voltinha e os corações. Memória "Meia-noite na sala",
  flag `natal:2026:meia-noite`. Depois, a sala volta a ser a de sempre.
- **Atalho**: `?natal&ate=noite&cena=casa` (a sala de noite esperando). Teste: `scripts/natalMeiaNoite.mjs`.
- As falas da noite são minhas (o Renan pode trocar por as dele).

## 5. Depois (perguntas ao Renan)

- **A manhã de Natal**: a noite termina na dança; acordar no dia 25 ainda não existe.
- **Ligar no jogo:** a data em que o Natal sai do teste e vai para o link de sempre.
- **O caderno fora do Natal**: hoje só a ceia dá o caderno de figurinos (ver §3); se o Renan quiser a mecânica
  no jogo antes do Natal estrear, a Estella pode dar o caderno na boutique.
