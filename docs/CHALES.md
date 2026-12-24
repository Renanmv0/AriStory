# Os chalés do rio 🏡

O destino da viagem dos bebitos.

## COMECE AQUI

**O pedido do Renan (2026-12-24), palavra por palavra:**

> A minha ideia é com que tenha alguma questzinha no clube ou no Vila-Lobos, onde alguém vai falar que tem um aeroporto
> próximo, que a gente deveria ir lá para ver os destinos. Lá no aeroporto teria um lugar que a gente veria os destinos
> possíveis, que por enquanto vai ser que vai ser um resort de férias, pode-se dizer assim. Eu quero que tenha uma vibe de um
> chalé onde tem um rio grande passando, o rio em movimento muito bem detalhado. O chalé seria um condomínio de casas, então
> vários chalés, teria um principal grandão, que eu acho que é uma vibe ele passar por cima do rio, então tem duas pernas de
> cada lado da casa no rio, isso é a principal. E eu acho fofo ter alguns castores construindo barragem, mordendo lenhas em
> volta. […] Então seria um negócio bem natural, com bastantes árvores, como se fosse uma floresta com flores, troncos de
> árvore jogados no chão. E ainda não sei o que pode ter lá. Pode criar coisas, depois eu julgo se gosto ou não. Mas como no
> aeroporto, eu quero que seja um lugar divertido de se explorar, mas que passe uma vibe mais relaxante. A minha ideia é que
> depois tenha algum mistério para fazer lá, uma missãozinha mais secreta, assim. […] depois a gente vai adicionar mais
> personagens. Ainda quero adicionar coisas ao aeroporto […] Claro que no destino a gente vai chegar em um aeroporto menor,
> onde nós pegaríamos um táxi para esse chalé. Ainda não decidi o nome do condomínio de chalés, ou do resort no caso.

**Estado: só a etapa 1, o LUGAR.** ESCONDIDO, no mesmo ambiente de teste do aeroporto:

- `https://renanmv0.github.io/AriStory/?aeroporto&chales` abre direto lá, no save à parte (`aristory.save.v1.aeroporto`);
- a chave é a da viagem (`VIAGEM_NO_JOGO = false` em `src/eventos/ViagemDosBebitos.ts`): sem ela a cena nem é registrada;
- por enquanto se sai pelo pórtico, de volta ao saguão do aeroporto.

**A ideia inteira, em etapas** (a ordem é escolha dele, depois de julgar o lugar):

1. ✅ o condomínio de chalés: o rio, a casa grande, a mata, os castores e o que se faz lá fora;
2. a chegada: o aeroporto pequeno e o táxi até o pórtico;
3. no aeroporto grande, o lugar de ver os destinos (o globo e o painel de palhetas já existem no saguão), e o avião que
   passa a ir de verdade para lá (hoje ele dá uma volta e pousa no mesmo lugar);
4. a questzinha no clube ou no Villa-Lobos: alguém conta que tem um aeroporto perto;
5. por dentro: o chalé dos dois e a casa grande (as duas portas hoje respondem que estão trancadas);
6. mais personagens (o dono do bilhete "Volto já. Fui ver o rio." é a porta aberta para um) e o MISTÉRIO.

**Perguntas ao Renan:** o nome do resort; os nomes e as falas dos castores; o que fica, o que sai e o que falta no lugar; e
que tipo de mistério ele imagina.

**Provisório, à espera dele:** o nome da cena ("Os chalés do rio"), os nomes dos castores (Seu Toco, Dona Tora, Gravetinho),
TODAS as falas e os textos das memórias. Não há placa com nome em lugar nenhum do resort, de propósito.

## O lugar

Do norte para o sul, seguindo a água: a **cachoeira** e o poço com o **cais da boia** → a **casa grande** por cima do rio, com
uma perna de pedra em cada margem, a varanda, a roda d'água e as luzinhas → as **pedras de pular** → a **ponte** de madeira
com os corações → o **remanso** com a toca dos castores → a **barragem** → o rio de baixo, 60 cm mais fundo, que some na
floresta. Seis chalezinhos (o do coração é o dos dois), a fogueira, o ofurô, a rede, o pórtico de troncos, os lampiões.

**O que se faz** (todas em `src/eventos/chales/`):

| onde | o quê |
|---|---|
| o cais | **descer o rio de boia** (`descerORio.ts`): os dois numa boia de dois lugares, sem apertar nada, ~45 s — a cachoeira, o ECO debaixo da casa grande, o pulo por cima das pedras, deitar para caber embaixo da ponte ("Ponte pede beijo!"), o remanso, e o Gravetinho empurrando os dois para a margem |
| a pedra do meio | a **foto** com a casa grande atrás, e o castor penetra |
| a ponte | olhar a casa grande |
| a barragem | a **Dona Tora** e a missão dos **cinco gravetos** (`obraDosCastores.ts`): um brilhinho em cima de cada um na mata, o maço cresce na mão de quem joga; com os cinco, a família termina a obra, põe o coração de gravetos (que FICA) e bate o rabo |
| a árvore roída | o **Seu Toco** e o "MADEIRAAA!" (é amanhã) |
| a prainha | chamar o **Gravetinho**, que fica "dez minutos" embaixo d'água |
| o ofurô | de roupa de banho, "sopa de bebito" |
| a mata | a rede, a fogueira, três troncos de sentar, e a **roda de cogumelos** que acende um por um — a semente do mistério: ninguém explica |
| as portas | o chalé do coração e a casa grande, trancados |

Memórias: "Rio abaixo", "Nós três no rio", "Sopa de bebito", "Padrinhos da barragem".

## O mapa do código

- `src/world/chales/planta.ts` — **o rio é UMA conta**: por onde ele passa, a largura, a margem, o nível (com o degrau da
  barragem), a altura em que se pisa e o lugar de cada coisa. Tudo o que pergunta "é água?" pergunta aqui. `s` é quanto se
  desceu do rio, `l` é o lado;
- `src/core/aguaDoRio.ts` — a água (o toon estendido): a correnteza anda em `s` e desvia do que fura a água, a espuma da
  beira e das pedras, o fundo de seixos que aparece no raso, `marola(x, z, força)` e `rastro(vaga, …)` (0 é o Gravetinho, 1 é
  a boia); e a água que cai (a cachoeira, as bicas da barragem);
- `src/world/chales/`: `terreno` (o gramado, o barranco em que se pisa, a malha do rio), `cachoeira`, `casaGrande`,
  `chalezinho` (uma ficha por chalé, `JEITOS`), `travessias` (a ponte, as pedras, o cais, a boia), `trilhas`, `floresta`
  (tudo em lote por pedaço do mapa), `barragem`, `cantinhos` (o pórtico, os lampiões, o ofurô, a roda da fogueira, a árvore
  roída), `construcao` e `kit` (as peças de madeira e pedra que as outras usam);
- `src/entities/bichos/chales/Castor.ts` — uma classe e uma ficha por castor, no molde dos funcionários do aeroporto;
- `src/eventos/chales/`: `castores` (a vida deles), `colisores` (onde se anda), `descerORio`, `obraDosCastores`, `oQueFazer`;
- `src/scenes/chales.ts` só monta. Os sons são `rioCorrendo`, `cachoeira`, `roer`, `raboNoBarro` e `eco`; a música, o clima
  `chales`.

## Testar

`scripts/chales.mjs` (~1 min por parte): FORA, ANDAR (a varredura de onde se pisa: ninguém na água fora da ponte, das pedras
e do cais, e todo prompt alcançável), BOIA (tomada por tomada), FAZER (cada interação, com foto de cada fala), OBRA (a missão
inteira, recarregando no meio) e PESO. **O relógio é do teste**: a página não desenha sozinha, cada passo do jogo é de 0,05 s
e só a foto desenha — por isso a descida de um minuto roda em segundos.

## O que já custou foto

- **Castor não pode lembrar rato** (o Ari tem fobia): cara larga de bochecha gorda, os dois dentões, a orelha miúda e, na
  frente de tudo, o RABO DE REMO xadrez. Foto de perto a cada mudança.
- **Árvore alta só no `−X` e no `−Z`**: uma bétula de 4 m tapava o Seu Toco dali a 7 m. A árvore que ele rói é nova e baixa
  por isso, e a mata do lado da câmera começa depois da divisa.
- **A câmera que anda junto com a boia bate no mundo**: na ponte e na casa ela vira tomada PARADA, rio abaixo, com os dois
  vindo. No celular em pé, recuar demais punha a câmera dentro da ponte: lá quem abre é a lente.
- **Fala no passeio é grito em balão** (`GritoNoAr`), e não caixa: a caixa pararia o rio.
- **O barro da barragem passava na frente das bicas** e a água lia como retalho: nas bicas o dique afunda até embaixo.
- **O teste congelava o jogo entre duas falas**, e quem estava se virando aparecia de costas na foto: hoje ele anda um
  segundo antes de fotografar.
- **O peso** (vista de longe): 281 a 380 desenhos e 330 a 466 mil triângulos; a mata é toda em lote.
