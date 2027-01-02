# O avesso da Villa Koi (o segredo de quem completa os chaveiros)

## COMECE AQUI

**Estado: NO JOGO desde 2027-01-02** (o Renan, depois de jogar: "pode colocar no jogo ja!"). As falas continuam provisórias. Plano escrito em 2027-01-01, a partir das decisões do Renan, palavra por palavra:

> Agora queria voltar para aquela ideia de tom misterioso, então vamos pensar em algo pra quando completarmos todos os chaveiros, uma
> conversa com seu aquino e o nemesio, onde eles dizem que somos os primeiros a pegar todos do quadro […] eu pensei em usar o circulo
> de cogumelo para entrar em uma versão diferente do villa koi, uma versao meio doida, pra acessar la temos que ter completado os
> chaveiros, usar o chaveiro de cogumelo, qualquer um deles, e acender os cogumelos.

> 1. Esquisito e engraçado, que tudo a villa fique com um tom azul e roxo no ar, mas a ideia é que as coisas estejam esquisitas porem
> estranhas mesmo.
> 2. Nos temos uma piada interna nossa de que o nome dele ao contrario "Ira" seria a versao do mal dele, então podemos deixar uma pista
> como o uma chave de chale com o nome Ira escrito e só, e depois fazermos com que pareça que ele conseguiu usar os cogumelos pra voltar
> pro mundo normal, inclusive vamos pensar em um nome divertido e misterioso pra dar pra esse lugar, a primeira vez que entramos so
> aparece "???" como nome
> 3. Pode ser a historia para acharmos o chaveiro, que acho legal um chaveiro especial que sao duas carpas que rodam em si […] Mas tambem
> gostaria de um motivo dele vir a esse lugar, como os mingames, vamos mudar coisas neles e dar uma ficha diferente onde podemos gastar
> para pegar chaveiros diferentes e esquisitos, mas ainda engraçados.

**A história em seis linhas.** Os dois completam o quadro. O Seu Aquino e o Nemésio dizem que eles são os primeiros, e o peixe quase se
entrega. Com o chaveiro de cogumelo na cintura, a roda da mata acende e os derruba para cima, num resort igual ao nosso e todo errado. A roda
de cogumelos de lá sai correndo, e é preciso juntá-la para voltar; falta um, e quem tapa o buraco é o chaveiro. No céu, uma carpa preta nada
sozinha em roda, como meia lua. Os três minigames do avesso trazem a companheira dela, a lua se completa, e a porta do último chalé se abre.
Dentro há uma xícara quente e uma chave com um nome: **IRA**. Na volta, o último chalé de cá está apagado. O hóspede fechou a conta, e quem abriu
a passagem para ele, sem saber, foram os dois.

**As respostas dele (2027-01-01), palavra por palavra:**

> 1. Villa Koisa ficou engraçado, gostei. Koisinha tambem
> 2. Sim ele é o hospede mas não vemos ele, não vi a fala do Caramelo mas quero q ele so faça uma piadinha que viu alguem parecido mas meio
> serio demais, algo do tipo.
> 3. Sim! Mas se for mudar, deixe falas bem vagas, sem dar muitas informações, unico lugar onde realmente veremos o nome dele é no chaveiro no
> chale dele, inclusive coloque aquele chale um pouco mais afastado de forma que de curiosidade de ir la ver, Nao muito distante, so um pouco
> mais afastado
> 4. Nos gostamos bastante dos personagens Drooling capy e bunny, mandei a foto como referência mas procure na internet mais sobre esses
> personagens e faça chaveiros deles

**Ficou no link de teste até terminar** (pedido do Renan, 2027-01-01) e foi ligada em 2027-01-02. A chave é `AVESSO_NO_JOGO = true`
(`eventos/Avesso.ts`); `?semAvesso` mostra o jogo sem ela, e as páginas de teste não a têm (o `?aeroporto` só com `&avesso`). Lá dentro o
cartãozinho é sempre o de lá, mesmo com outra missão aberta (`doLadoDeLa`, em `main.ts`).

**ETAPA 1 FEITA (2027-01-01).** Os **cogumelos acordando** (`eventos/chales/aRodaDeCogumelos.ts`, a luz em `world/chales/rodaDeCogumelos.ts`) e a
**conversa do quadro completo** (`eventos/chales/osPrimeiros.ts`, o carrinho de chá em `world/chales/carrinhoDeCha.ts`), os dois atrás da chave: sem a Villa Koisa, quem completasse a
coleção ganharia um mistério sem aonde ir. Para ver: `?aeroporto&chales&avesso&chaveiros` (o Seu Aquino espera no quadro toda vez que se abre). O teste é o
`scripts/villaKoisa.mjs`.

**ETAPA 2 FEITA (2027-01-01), no link de teste.** `&avesso&chaveiros&semChegada` abre na Villa Koi com a coleção inteira e o cogumelo na cintura;
com `&koisa` abre direto do lado de lá. O mapa:

| o quê | onde |
|---|---|
| a travessia (a água na roda, o reflexo atrasado, cair para cima, o cogumelo que quica; curta nas outras vezes; Pular) e a volta | `eventos/avesso/aTravessia.ts`, a poça em `world/avesso/poca.ts`, o almofadão em `almofadao.ts` |
| o lugar: a MESMA planta da Villa Koi, repintada por matiz, o rio ao contrário e a carpa preta de meia lua | `scenes/villaDoAvesso.ts` (`villa-do-avesso`), `world/avesso/` (`cores.ts`, `ceu.ts`, `carpaDoCeu.ts`, `mata.ts`, `lampioes.ts`) |
| os dez cantos (placa, sininho, quadro com o gancho 128, fogo frio, tina de céu, rede que ronca, fonte que chove para cima, pé de xícara, a lua na ponte, o último chalé) | `eventos/avesso/osCantos.ts`, peças em `world/avesso/cantos.ts` |
| os quinze cogumelinhos: de costas vêm em fila, olhou viram cogumelo; tropeçam em dominó, espirram pó de luz, espiam, cochicham | `entities/bichos/avesso/Cogumelinhos.ts` |
| as pistas da entrada: o chaveiro que respira (mais forte perto da roda), a pergunta do Gravetinho no dia seguinte, o "???" da caderneta | `chaveirosQueChamam` em `eventos/Avesso.ts`, `obraDosCastores.ts`, `oQueFazer/villaKoi.ts` |
| a música: a da Villa Koi com as notas tocadas de trás para a frente, e a de debaixo d'água | `avesso` e `soSino` em `audio/musica.ts` |

A cena usa o cartão "???" (`semCartao`), e **o nome Villa Koisa ainda não aparece em lugar nenhum do jogo** (só quando a lua se completar). Falas provisórias.

**A etapa 3 (2027-01-01; o Renan: "Vamos fazer tudo depois mudamos aos poucos, entao pode ir pra etapa 3"):**

| o quê | onde |
|---|---|
| a primeira visita: a roda foge, os dez curiosos, os quatro teimosos, o buraco com a marca de dedos, o chaveiro que fecha a roda | `eventos/avesso/aPrimeiraVisita.ts`; as marcas do save e o próximo passo em `fase.ts`; o buraco em `world/avesso/buraco.ts` |
| a recepção do Senhor Graveto: explica a roda, e é por ele que se sai PISCANDO quando ela está incompleta (ninguém fica preso) | `eventos/avesso/naRecepcao.ts` |
| o escritório do Doutor Nemésio (cena `escritorio-do-avesso`, pela porta da casa grande): o aquário de cabeça para baixo, o varal de papel molhado, o tanque do Aquininho, os retratos de urso, a maquete em que os dois acenam | `scenes/escritorioDoAvesso.ts`, `eventos/avesso/noEscritorio.ts`, `world/avesso/escritorio.ts` |
| os moradores: o Doutor e o Aquininho (`entities/bichos/avesso/DoutorNemesio.ts`, em cima do `Aquino`), o Senhor Graveto (uma ficha do `Castor`), os castores que devolvem a barragem à árvore e os patos de costas | `eventos/avesso/osMoradores.ts` |

Como se joga: virar as costas chama os curiosos, e a fila que passa a menos de 6 m da roda se planta sozinha. Nada se perde ao sair ou
recarregar. Fechada a roda, o chaveiro fica plantado no lugar do décimo quinto **e continua na cintura** ("Também.", diz o Senhor Graveto).
Quem tirou o cogumelo não é dito. Endereços: `&koisa` abre lá com a história no começo, e `&koisa&fechada` com a roda já inteira.

**A etapa 4 (2027-01-01; o Renan: "Pode seguir para a parte 4."):**

| o quê | onde |
|---|---|
| os 24 chaveiros esquisitos, fora da conta dos 127 (`ESQUISITOS`, `grauDe`) | `world/chaveirosData.ts`, modelos em `world/chaveiros/esquisitos.ts` e `esquisitices.ts` |
| a koisinha no save (`.roda.avesso`), a da casa por dia, o sorteio e os repetidos | `minigames/cogumelao/`, a moeda em `world/avesso/koisinha.ts` |
| o Cogumelão: a moeda na mão, a cócega, "a… a… A…", "Passou.", o espirro, a bolota preta; Pular em qualquer ponto | `eventos/avesso/oCogumelao.ts`, `world/avesso/cogumelao.ts` |
| o Ofurô Vazio: regras, robôs e missões; a cena de ponta-cabeça; a tina pendurada na mata e a conversa | `minigames/ofuroVazio/`, `eventos/avesso/ofuroVazio/`, `scenes/ofuroVazio.ts`, `world/avesso/ofuroVazio.ts` e `vazioNaMata.ts` |
| o que os dois ofurôs dividem: o dedo na tina, os hóspedes, a dupla, o placar e o menu | `eventos/chales/ofuro/{dedo,hospedes,dupla}.ts`, `ui/placarDoOfuro.ts`, `ui/menuDoOfuro.ts` |
| o quadro torto dos 24 ("ISTO NÃO É UM QUADRO"), do lado do Cogumelão | `eventos/avesso/oQuadro.ts`, `world/avesso/quadroDosEsquisitos.ts` |
| a aba "Esquisitos" da coleção, que só aparece para quem já sabe deles (`conheceOsEsquisitos`) | `ui/painelDeChaveiros.ts` |
| a caderneta "O que não fazer em ???", aberta depois que a roda se fecha | `eventos/oQueFazer/villaDoAvesso.ts`, `ui/caderneta.ts` (`deLa`) |

Medido com robôs: a primeira tina dura ~34 s, e quem joga normal ganha ~1,8 a 2 koisinhas por minuto. Endereços: `&koisa&fechada&koisinhas=20` (com a
bolsa cheia, na frente do Cogumelão em poucos passos) e `&vazio` (direto no Ofurô Vazio). Testes: `koisinhas.mjs`, `vazio.mjs`, `vazioCena.mjs` e
`SO=esquisitos` do `chaveiros.mjs`.

**A etapa 5 (2027-01-01; o Renan: "pode ir pra parte 5"):**

| o quê | onde |
|---|---|
| a Cachoeira no Escuro: a trilha, o guia, a luz do chaveiro que se gasta, os quatro andares; as regras e os robôs | `minigames/cachoeiraNoEscuro/` |
| a descida na tela (cena `cachoeira-no-escuro`), o morrinho com a água subindo, a pedra da carpa de ponta-cabeça e as conversas | `eventos/avesso/noEscuro/`, `world/avesso/noEscuro/`, `scenes/cachoeiraNoEscuro.ts` |
| a Pescaria que Dança: a roda, a estrelinha que espera, as quatro danças, o trenzinho dos bolotinhas, o baile; as regras e os robôs | `minigames/pescariaQueDanca/` |
| a dança na tela, no pesqueiro da própria Villa Koisa: o céu dentro do lago, o globo, os quatro achados, o Senhor Graveto no registro | `eventos/avesso/pescariaQueDanca/`, `world/avesso/pescariaQueDanca.ts` |
| o que as duas pescarias dividem: as tomadas, o balde, os dois sentados na beira | `eventos/chales/naBeiraDoPesqueiro.ts` |
| a caderneta com os quatro jogos e as quatro coisas do dia, os carimbos e as figurinhas | `eventos/oQueFazer/villaDoAvesso.ts`, `ui/carimbos.ts`, `world/chales/figurinhasDosJogos.ts` |

Como se joga. **No escuro:** um toque, uma pedra. Quem acompanha vai na frente e acende cada pedra que pisa; seguir é repetir a melodia dele. A
luz acabou, deu sono, e uma bolha leva os dois para cima. **Na dança:** levar a cestinha em roda do peixe, atrás da estrelinha. Ela espera quem
ficou para trás, então ninguém erra, só dança mais devagar. Três danças bonitas seguidas chamam o baile (duas músicas a mais e uma koisinha). A noite
acaba quando acabam as músicas; não há relógio nem hora certa. Medido com robôs: ~2 a 3 koisinhas por minuto nos dois.

**Para a etapa 6:** a primeira vez que cada jogo chega ao fim, como quer que tenha sido, já fica marcada: `avesso:fim-do-escuro` e
`avesso:fim-da-danca`. A do Ofurô Vazio é a `avesso:fim-do-vazio` (`minigames/ofuroVazio/marca.ts`).

Endereços: `&escuro` (direto na descida) e `&danca` (a Villa Koisa, já no tablado). Testes: `noEscuro.mjs`, `noEscuroCena.mjs`, `danca.mjs`,
`dancaCena.mjs`. Falas, nomes das danças e gritos são PROVISÓRIOS. 

**ETAPA 6 FEITA (2027-01-02), no link de teste: o final** (a história inteira no §9 e no §10). O mapa:

| o quê | onde |
|---|---|
| os passos, na ordem, e o "próximo passo" | `eventos/avesso/asCarpas/passos.ts` |
| a carta, a lua, as pérolas, a porta, sentar na varanda, o motivo da saída | `asCarpas/naVillaKoisa.ts` |
| o reencontro no céu, a lua cheia, o nome do lugar e os dois chaveiros | `asCarpas/oReencontro.ts` |
| o último chalé por dentro (a cena `ultimo-chale`), a chave e o espelho | `asCarpas/noUltimoChale.ts`, `world/avesso/ultimoChalePorDentro.ts` |
| a Lurdes na fonte, o passeio até a roda, o cogumelo a mais, a conta, o Caramelo e o postal | `asCarpas/naVillaKoi.ts` |
| a carta, o postal e os outros papéis em canvas | `asCarpas/papeis.ts` |
| a carpa do céu, a Lurdes, a pedra que acorda, a porta, a pérola | `world/avesso/` |
| o chaveiro das **duas carpas** (fora das rodas e da conta; nadam mais depressa andando, acendem de mãos dadas) | `world/chaveiros/duasCarpas.ts` |

Endereço: `?aeroporto&chales&semChegada&avesso&chaveiros&fim=<passo>` começa a história naquele ponto, com o que vem antes já feito: `papel`, `lua`,
`perola1`, `porta`, `xicara`, `degrau`, `costas`, `perola2`, `varanda`, `perola3`, `fonte`, `levar`, `reencontro`, `chale`, `chave`, `motivo`, `voltar`,
`pegadas`, `caramelo`, `postal`, `depois`. O postal só chega no dia seguinte ao do Caramelo. Teste: `scripts/oFinal.mjs`. Peso: a lua cheia pesa o mesmo que a
Villa Koisa de antes (450 desenhos contra 444), e o chalé por dentro, 195. Falas PROVISÓRIAS.

**No link de sempre**, o teste é o `tudoLigado.mjs` (`SO=avesso|avesso-atravessar|avesso-recarregar`).

**Antes disso:** o último chalé mudou de lugar na Villa Koi e dá para bater na porta dele (`eventos/chales/ultimoChale.ts`, no jogo); e quatro dos 24
chaveiros esquisitos estão modelados (`world/chaveiros/esquisitos.ts`): a Drooling Capy, a Bunni, e os dois de bobo da corte e de rainha. Eles ficam
fora das rodas, do quadro e da conta dos 127 até o Cogumelão existir. Todas as falas daqui são provisórias. As duas imagens de estudo estão em
`docs/o-avesso/`.

## 1. O tom

Sonho esquisito. Quase tudo é engraçado, e de vez em quando uma coisa fica parada um segundo a mais do que devia.

- **A regra do lugar:** lá as coisas funcionam ao contrário. Ninguém explica isso; aprende-se vendo.
- **A conta das piadas:** três engraçadas para cada uma estranha de verdade. As estranhas não têm som de susto, nem comentário, nem
  explicação: a câmera mostra e segue.
- **Nunca:** susto, perseguição, sangue, bicho machucado, escuridão em que não se enxerga, contagem regressiva. **Nenhum rato**, nem nada que
  lembre um. Ninguém fica preso: dá para ir embora sempre.
- **O Ira:** nunca aparece, nunca fala, e ninguém diz o que ele é. No jogo inteiro há **uma** coisa com o nome dele, o chaveiro da
  chave, no chalé dele, e mais nada escrito (regra do Renan).

## 2. O nome

Na primeira vez o cartão da cena diz só **"???"**, e continua assim até o fim da história. O nome aparece quando a lua se completa.

**VILLA KOISA** (escolha do Renan): "que coisa é essa?". A prancha do pórtico de lá diz VILLA KOI, e no fim duas letras que estavam apagadas
acendem: **SA**. A ficha do lugar é **a koisinha**.

A prancha de lá está espelhada (`iok alliV`) até a lua se completar: ensina o olho a ler ao contrário antes da chave, sem ninguém
apontar. O nome mora num arquivo só, como o do resort (`world/chales/nome.ts`).

## 3. Antes: os cogumelos acordam (enquanto a coleção cresce)

Completar os 127 pede umas 320 fichas (metade sai com ~75). O mistério não pode esperar tudo isso calado:

- **A roda da mata tem 15 cogumelos de luz.** A cada ~8 chaveiros, um fica aceso para sempre. O último acende com o 127º. O Ari vai
  reparar sozinho; ninguém comenta, e a caderneta também não.
- O que acendeu desde a última vez acende com os dois ali perto, um atrás do outro. A volta vai na ordem: com 14, vê-se o que falta.
- Entrar na roda continua a brincadeira de hoje. Com 5, 10, 14 e 15 acesos a fala muda: "Tem mais um aceso." / "Você contou?" / "Eu conto toda vez."
- **Contam só os 127 de hoje** (as duas rodas e a chave). Chaveiro novo que a gente criar depois não fecha a porta de quem já abriu.

## 4. Ato 1: os primeiros

**Quando:** na primeira vez em que os dois chegam perto do quadro com os 127. **Onde:** no próprio quadro, na entrada.

O Seu Aquino está lá, de costas, mãos para trás, e o Nemésio do lado, no aquário em cima de um **carrinho de chá** com uma roda que
guincha. Os 127 balançam juntos uma vez, como sinos, da esquerda para a direita.

| quem | fala |
|---|---|
| Seu Aquino | Cento e vinte e sete. |
| Seu Aquino | Eu mandei fazer este quadro achando que ia sobrar prego. |
| Renan | A gente gosta de chaveiro. |
| Seu Aquino | Vocês são os primeiros. |
| Nemésio | Os primeiros… desta vez. |
| *(bolhas. O Seu Aquino olha para o peixe. O peixe olha para o outro lado.)* | |
| Ari | Como assim, desta vez? |
| Nemésio | Curiosidade! Uma roda de cogumelos cresce um pouco todo ano, sempre para fora. Há rodas com séculos. |
| Ari | E a daqui? |
| Nemésio | A daqui cresce para dentro. |
| Seu Aquino | Nemésio. A reunião. |
| Nemésio | Que reunião, senhor? |
| Seu Aquino | A reunião. |

Ele leva o carrinho embora, *nhec, nhec, nhec* (PUXANDO, e não empurrando: assim o peixe, de costas para o caminho, fica olhando para os dois
até sumir). E o Renan: "Não tinha reunião nenhuma."

- **O prêmio na hora:** a plaquinha de latão "Ari e Renan, todos os 127" no alto do quadro, e a memória "Sobrou prego nenhum".
- **Um detalhe que não se comenta:** embaixo da plaquinha nova há dois furinhos de parafuso, mais velhos. Já houve outra ali.
- A curiosidade do cogumelo é verdadeira (as rodas crescem para fora, e algumas têm séculos). A segunda frase não é.

**Como se descobre a entrada.** Ninguém manda ir. As pistas vêm em degraus, e só se os dois demorarem:

1. dali em diante os cogumelos brilham de dia, e dá para ver o clarão da trilha;
2. os três chaveiros de cogumelo ganham um brilho que respira, na cintura e na coleção, mais forte perto da roda;
3. um dia depois, o Gravetinho: "Vocês também escutam os cogumelos? O meu chaveiro não escuta nada. O de vocês escuta?";
4. na caderneta, uma linha "???" com a pista "Onde ninguém nunca voltou pra terminar a frase", que é a fala que o Ari já diz na roda.

**A condição:** os 127, e **um** dos dois com um dos três chaveiros de cogumelo. Cada um muda só a cor da passagem: o comum, azul; o que
acende, lilás com pó de luz; o de ouro, dourada.

## 5. A travessia (a animação mais importante)

~14 s na primeira vez, ~4 s nas outras, com o botão **Pular**. Num relógio só, o do jogo.

| tempo | o que se vê |
|---|---|
| 0 s | Os dois pisam na roda. Os cogumelos acendem **ao contrário** do que sempre fizeram. |
| 2 s | O chaveiro sobe na corrente e fica apontando para cima (o pêndulo dele com a gravidade virada). Depois o cabelo, o laço, as folhas do chão. |
| 4 s | O som some, como dentro d'água. Sobra um sininho. |
| 5 s | A grama dentro da roda escurece e vira água parada com estrelas. Os dois olham para baixo e veem o reflexo. |
| 7 s | O reflexo repete tudo **meio segundo atrasado**. O Renan acena; o de lá acena depois. O do Ari sorri **antes** dele. Ninguém comenta. |
| 9 s | "Dizem que quem entra numa roda de cogumelo…" "O quê?" E a câmera gira de ponta-cabeça: eles caem **para cima**, para dentro do reflexo. |
| 12 s | Do outro lado: um cogumelo enorme estufa, e os dois quicam nele. Uma, duas vezes. Sentados. |
| 14 s | O cartão da cena: **???** |

A frase fica sem final de novo. Ela só se completa no §10.

## 6. O lugar

**A mesma planta do resort, errada.** O Ari conhece cada canto, e é isso que deixa estranho: a ponte está onde devia, e nada mais está.

**O ar azul e roxo.** Testei no resort de verdade (`docs/o-avesso/clima.jpg`): só com a luz, a água vira anil e as casas ficam do outro
mundo, mas a grama continua verde-escura e a pele dos dois fica lilás demais. Então o azul e o roxo vêm de quatro coisas: o chão e a mata
**repintados** (grama azul-petróleo, copas violeta e rosa-choque), a névoa lilás rasteira, a luz do céu, e os pontos acesos. Os dois levam o
chaveiro aceso como lanterna, com a luz morna em volta, e o rosto fica da cor certa.

**O que há de estranho em cada canto:**

| lugar | lá |
|---|---|
| O céu | sem sol. Uma carpa preta gigante nada em roda, devagar, numa meia lua; a outra metade da roda está vazia |
| O rio | corre para trás, e a cachoeira sobe |
| As carpas de pano | soltas do mastro, nadando no ar por cima da ponte, em fila |
| A fonte | a carpa não cospe: ela bebe, e a fonte nunca esvazia |
| A fogueira | azul e fria. O marshmallow congela no palito |
| Os lampiões | fazem escuro: uma poça de noite embaixo de cada um |
| A rede | balança com o peso de alguém que ronca. Não tem ninguém |
| O ofurô | cheio de céu, com estrelas. Dá para mexer com a mão |
| A árvore | dá xícaras. Todas vazias, menos uma |
| O quadro | os ganchos de ponta-cabeça, os chaveiros pendurados para cima, e um **128º gancho**, vazio |
| A placa da recepção | "RECEPÇÃO", escrita certo. É a coisa mais assustadora do lugar |
| O último chalé | apagado e trancado. Lá o lampião faz escuro, então **apagado quer dizer que tem gente**. Quem entender isso sozinho vai gelar |
| Os convites na tela | em três lugares dizem o contrário: "Não sentar", "Não olhar". Nunca na saída, nem no que gasta ficha |

## 7. Quem mora lá

Todos com modelo próprio. Ninguém é mau: são só o contrário.

- **Os cogumelinhos** (novos; 15). São a roda. Cogumelos de dois palmos com pé, meia e joelho, tímidos. Quando se olha, param e fingem ser
  cogumelo; quando se vira de costas, vêm atrás na ponta do pé. Andando pelo lugar, a fila atrás dos dois vai crescendo. *Animações:* congelar
  no meio do passo, espiar por baixo do chapéu, cochichar, tropeçar em fila, espirrar pó de luz.
- **O Doutor Nemésio.** O chefe. Um terno de 2,40 m com um aquário redondo no lugar da cabeça, e o peixe lá dentro, minúsculo e soberano. Anda
  com a água balançando e para para ela assentar. Diz curiosidades **falsas** com total certeza: "Curiosidade: urso é um boato." "A água foi
  inventada em março." "Todo peixe tem um tio em Bauru."
- **O Aquininho.** O Seu Aquino com quinze centímetros, dentro de um aquário na mesa, de snorkel e gravata, carimbando papel molhado. Muito
  eficiente, e sem querer solta curiosidades **verdadeiras** de urso: "O urso-polar tem a pele preta, por baixo do pelo."
- **O Senhor Graveto.** O Gravetinho adulto, da mesma altura, de maleta, óculos e o barquinho dobrado em gravata. Fala devagar e com ponto
  final. "Boa noite. Motivo da saída?" "A gente acabou de chegar." "É o que todos respondem. Em seguida saem."
- **Seu Toco e Dona Tora** desconstroem a barragem, com muito cuidado, e devolvem cada graveto à árvore. "Está quase no começo."
- **Os patos** andam de costas, a mãe por último, e pedem desculpa a quem passa.
- **Os dois**, do nosso lado, são os únicos normais. É o papel do Renan: reparar. E o do Ari: gostar.

## 8. Ato 2: a roda saiu andando (a primeira visita, ~10 min)

Os dois levantam. Atrás deles, os quinze cogumelos da chegada se entreolham, criam pé e saem correndo, cada um para um lado.

| quem | fala |
|---|---|
| Renan | Aquilo era o nosso caminho de volta. |
| Ari | Ele tinha PERNA. |

Dez voltam sozinhos, de curiosidade, só de os dois andarem pelo lugar. **Quatro são teimosos**, e cada um ensina a regra do avesso:

1. **O tímido** (na ponte). Foge de quem chega perto. Só vem com os dois **indo embora** de costas para ele.
2. **O dorminhoco** (embaixo do lampião de escuro). Não se acha com a luz acesa. Os dois **apagam o lampião**, e aí clareia.
3. **O importante** (na mesa do Doutor Nemésio, em cima da papelada). Pedir não adianta: "Indeferido." É preciso dizer que **não querem**.
   "Não queremos o cogumelo." "Não QUEREM?! Pois vão levar. Assine aqui."
4. **O medroso** (no alto da cachoeira que sobe). Não desce. Os dois se sentam, e quem **desce é a cachoeira**.

**Falta um.** Na roda há quatorze e um buraco redondo na terra, com a marca de alguém que puxou com a mão. O Senhor Graveto confere a lista:
"Quinze. Um foi retirado. Não consta devolução." "Por quem?" "Está ilegível." Ele fecha a maleta depressa demais.

O chaveiro da cintura acende e aponta para o buraco. Encaixado ali, ele fecha a roda. **É por isso que precisa do chaveiro de cogumelo:** a roda
está incompleta, dos dois lados, desde que alguém levou um.

Eles podem voltar para casa. A história não obriga a mais nada: o lugar fica aberto.

## 9. Ato 3: quem guarda o lugar

> Pode fazer a ultima parte, deixe tudo bem animado e uma boa historia, deixe a historia de um jeito que nos sentimos entrosados na
> historia. Tambem queria que o Ira simbolizasse algo, ele é um personagem misterioso mas pode simbolizar ansiedade, medo de estar longe de
> casa, mas deixe algo sutil. Deixe como uma historia bem escrita, mas ainda engraçada e misteriosa (Renan, 2027-01-01)

**O que o Ira é, para quem constrói (o jogo NUNCA diz).** É o medo de estar longe de casa. Chegou por uma noite, com a mala pronta, e nunca
desfez a mala: portanto nunca chegou. Não dorme, anda da janela até a porta, confere a fechadura três vezes, vê todo mundo lá fora e acha que
ia atrapalhar. Ninguém o derrota e ninguém o expulsa: os dois deixam um chá, ficam um pouco, e ele consegue ir. E, para o mistério continuar
inteiro, quem saiu pela roda é igual ao Ari, só que sério, e ninguém sabe o que ele foi fazer em casa.

**As três coisas que se repetem** (é nelas que mora a história, nunca numa explicação):
- **guardar o lugar**: a carpa preta guarda o lado da outra "igual no cinema, com o casaco"; a pedra da fonte é o casaco da vermelha; os dois
  deixam a luz acesa no chalé dele;
- **"avisa quando chegar"**: o Seu Aquino diz para a Lurdes; a água da fonte volta, e é ela avisando; o Ari diz para a estrada; e no dia
  seguinte chega um postal em branco;
- **ir e ficar ao mesmo tempo**: a fechadura que tranca e destranca, os passos, o tapete gasto num caminho só.

**Os passos** (`eventos/avesso/asCarpas/passos.ts`; todos pelo "próximo passo", nenhum com pressa):

| o que os dois fazem | o que se descobre |
|---|---|
| leem o papel molhado do Aquininho e olham a lua da ponte | ela só nada do lado dela: está guardando o da outra |
| vão até o fim de um minigame, e uma pérola esquenta no bolso | sobe sozinha; um terço da roda do céu acende |
| escutam a porta do último chalé (*clec, clec, clec*), colhem a xícara quente, deixam no degrau e **viram de costas** | a regra dos cogumelinhos vale para todo mundo: quem tem vergonha só sai se ninguém olha |
| outro minigame, outra pérola (com farelo de bolinho: a carpa, que não comia, come o farelo) | |
| acham a xícara lavada e um biscoito partido no meio; **sentam na varanda e ficam** | os passos lá dentro vão parando; alguém senta do outro lado da porta; na hora de ir, ele tranca **uma vez só**. É preciso ficar duas vezes; quem levanta antes é avisado pelo cartãozinho ("Sentar e ficar mais um pouco") e senta de novo sem repetir o biscoito |
| a terceira pérola, que um cogumelinho estava escondendo | a forma do vazio é a da carpa que cospe no Renan |
| contam para a Lurdes, na fonte, que tem gente guardando o lugar dela | ela acorda, sai da pedra e cospe no Renan |
| **levam a Lurdes a pé até a roda**, com ela nadando no ar atrás | a ponte por baixo, as carpas de pano, o Seu Aquino ("Avisa quando chegar") |
| na beira da roda ela para, com medo; eles escolhem como ajudar | |

**O reencontro:** a subida, as duas batendo o nariz, a dança de corredor ("passa você"), a roda que fecha, a lua cheia, as cores voltando por
um instante pelo resort inteiro, o Senhor Graveto pondo na cabeça o barquinho que "está guardado", as duas letras que faltavam na prancha, o
nome do lugar, e o chaveiro das duas carpas caindo na testa do Renan.

**O último chalé** acende, e a porta se abre sozinha. Por dentro (cena `ultimo-chale`) se anda e se olha, e cada coisa diz uma: o tapete, a
janela (dela se vê o lado de cá, com os dois na fogueira), os dois relógios, a cama sem uma dobra e a cadeira com a manta, a mala que ele nunca
desfez, o vaso de onde saiu o décimo quinto cogumelo, a xícara ainda quente, o espelho. Por último, a chave no gancho, com a etiqueta:

> **IRA**

Ninguém lê o nome em voz alta. O Ari devolve a chave ao gancho ("É dele."). *(O que ele responde de verdade vai ser dele, no sofá.)* No espelho, com a chave na mão, a
etiqueta se lê ao contrário, e o Ari só diz que viu "uma coisa ao contrário". Eles deixam a luz acesa. Na saída, o Senhor Graveto tem uma resposta para a pergunta que faz
desde o primeiro dia: "Motivo da saída?" "Casa." "Casa de quem?" "Não há campo para isso."

## 10. Ato 4: quem fechou a conta

Dia, tudo certo, sem música. Na roda de cá há **um cogumelo a mais**, o que faltava. Pegadas molhadas de uma pessoa só: os dois **seguem as
pegadas**. Na casa grande, a água da fonte voltou ("Ela avisou!") e o hóspede fechou a conta ("Pediu desculpa pela luz"); o Nemésio não tem
curiosidade nenhuma, pela primeira vez. O último chalé está apagado, e a xícara, pela primeira vez, fria. No estacionamento, o Caramelo levou um
moço que era a cara do Ari, só que sério, e que riu da piada atrasado, como o reflexo na água. A frase termina: quem entra numa roda de
cogumelo **troca de lugar**. E o Renan confere: "Ari? Você é o meu, né?" "Tô com fome." "É o meu."

No dia seguinte, um postal em branco na caixinha. Quem manda postal em branco? Quem chegou.

**Para o futuro, de graça** (nada obrigatório, tudo só depois deste final): a Estella, "Você já levou essa, não foi ontem?"; o orelhão, que no
0000 (a voz é dele: o Renan confirmou) agora só chama; o livro de visitas, com a última linha riscada.

## 11. O motivo de voltar: os minigames, a koisinha e o Cogumelão

### A koisinha (a ficha de lá)

A ficha nossa é uma rodela de madeira com um coração. A de lá é a mesma rodela, em laca azul-noite, com o coração de ponta-cabeça e um olho
fechado no meio, que **às vezes abre**. Não se mistura com a ficha comum, e uma não compra a outra. A primeira do dia é da casa, entregue por um
cogumelinho que se arrepende no meio do caminho. Cada uma entra no save na hora.

### Os três minigames do avesso

Cada um usa o jogo que já existe, com **uma** regra virada do avesso e cenário próprio. Nada de apertar na hora certa.

**1. O Ofurô Vazio.** A tina começa **cheia**, e o objetivo é esvaziar. Lá a água puxa para cima: os hóspedes flutuam e se amontoam no teto. Dois
iguais que se encostam se abraçam e viram **um menor**: o Seu Aquino vira Cookie, o Cookie vira Capy, até o patinho, que com outro patinho faz
*pof* e sai pela janela numa bolha. Tina vazia é vitória, e é uma coisa que o ofurô de cá não tem. Os bichinhos são os mesmos, de olheira e touca do avesso.

**2. A Cachoeira no Escuro.** A água sobe e os dois **descem**. Está escuro, e não se vê onde pisar. Quem vai na frente agora é **o outro**: cada
pedra que ele toca acende e vai apagando devagar, e quem joga segue as pegadas de luz. Ele para, espera, chama, às vezes escolhe o caminho bonito
em vez do curto. De cá o parceiro é a rede de quem joga; de lá é o guia. A cada 50 m, um andar: as raízes acesas, a biblioteca de bolhas, o
quarto das nuvens, e um pedaço de céu com a cidade de cá, lá embaixo.

**3. A Pescaria que Dança.** O lago é o céu, e os peixes nadam entre as estrelas. De cá, pressa assusta. De lá o peixe se aborrece com calma e
**gosta de dança**: a cestinha tem que passear em roda em volta dele, no ritmo que ele pedir balançando o rabo. Ele gira junto, fica tonto de
feliz e troca o que achou. Os achados são esquisitos: a outra meia, um patinho que diz "mu", a colher que entortou de vergonha, um número 7.

Cada um tem a sua **missão do dia** e o seu recorde, como os de cá, no mesmo ritmo de ganho (2 a 3 por minuto jogado).

### O Cogumelão (onde se gasta)

No lugar da roda d'água há um cogumelo de três metros dormindo sentado, de gorro. Dá-se a koisinha na mão dele, e um dos dois faz cócega no nariz
com a pena. Ele começa a espirrar: "a… a… **A**…", e para. "Passou." Dorme. **Aí** espirra. O vento joga os dois para trás com o cabelo em pé, o
gorro voa, e uma bolota preta cai de ponta-cabeça e abre por baixo.

- **O suspense é no nariz:** as pintas do chapéu vão acendendo. Azul, esquisito; roxo, esquisitíssimo; e quando as pintas viram olhos, é um dos quatro últimos.
- Botão **Pular** desde o primeiro dia. O chaveiro já está no save antes do espirro.
- **A conta** (simulada em 4 mil coleções): com 24 chaveiros, a máquina puxando 75% das vezes para os que faltam e três repetidos valendo mais uma
  cócega, a coleção inteira pede **~32 koisinhas** (de 27 a 40), e metade sai com 13. Bem mais leve que a de cá, de propósito: quem chegou até ali já
  colecionou 127.

### Os 24 chaveiros esquisitos

| esquisito (12) | esquisitíssimo (8) | o que é isso? (4) |
|---|---|---|
| Pibble em cubo | Peixe de sapato social | **Koisa** (ninguém sabe; ela pisca) |
| Casquinha derretendo para cima | Unicórnio com boia de capivara | **Cadeira** (só uma cadeira; é o mais raro) |
| Frisbee quadrado | Cinnamoroll de costas (gira e continua de costas) | **Nada** (a corrente, sem chaveiro) |
| Bebito Mobile de roda quadrada | Gina sem pescoço | **Nós dois trocados** (o Ari com o cabelo do Renan, e vice-versa) |
| Seven Six | Raquete de boina | |
| **Drooling Capy** (pronto) | **Drooling Capy bobo da corte** (pronto) | |
| Cogumelo com joelho | **Bunni rainha** (pronta) | |
| **Bunni** (pronta) | Orelhão tocando (toca mesmo, baixinho) | |
| Patinho que boia de cabeça para baixo | | |
| Xícara quente (sai fumaça) | | |
| Abóbora envergonhada | | |
| Chave que não abre nada | | |

A Drooling Capy e a Bunni (@droolingcapy) são um casal de desenho de que os dois gostam: ele, a capivara babona; ela, a coelha rosa de orelha enorme
e laço. As piadas deles são de casal, e "Humour me jester!" / "Yez my queen" é a da rainha e do bobo. (Uma versão dela mordendo ele foi feita e
**tirada**: o Renan achou feia.)

Eles vão no quadro de lá, e não no de cá, e se usam dos dois lados: a coleção ganha uma terceira aba. Cada um tem **um movimento bobo próprio** na
cintura (o Cinnamoroll vira de costas, a Koisa pisca, o orelhão toca).

## 12. A lista do que é novo

**Cenas:** a travessia; o avesso ao ar livre; o escritório do Doutor Nemésio; o último chalé por dentro; os três minigames (variações das cenas que existem).

**Modelos:** os cogumelinhos (4 chapéus, com pé e meia, em lote); o Doutor Nemésio (terno com aquário); o Aquininho; o Senhor Graveto; o carrinho
de chá do Nemésio; as duas carpas do céu (e a de pedra que acorda); o Cogumelão; o lampião de escuro; a fogueira fria; a árvore de xícaras; a chave
com a etiqueta; as árvores-cogumelo gigantes; a koisinha; o chaveiro das duas carpas; os 24 esquisitos.

**Animações:** a travessia; o reflexo atrasado; os cogumelinhos (sete gestos); a água balançando na cabeça do Doutor; as carpas de pano soltas; a
rede com ninguém; a carpa saindo da pedra; o reencontro; o falso espirro; as carpas girando na cintura.

**Som:** a música da Villa Koi com a melodia **de trás para frente**, na mesma harmonia, em caixinha de vidro; o sino debaixo d'água da travessia; o
passo dos cogumelinhos; o espirro; o ronco da rede; o *nhec* do carrinho; o silêncio do §10, que é som também.

## 13. Como construir (o mapa)

- **Uma chave:** `AVESSO_NO_JOGO`, em `src/eventos/Avesso.ts`, e um atalho de teste com save à parte. Enquanto está desligada, o Ari não vê nada
  e nada muda. O repositório é público: nenhum texto de dentro do jogo entrega o final antes da hora.
- **O lugar** é uma cena nova (`villa-do-avesso`) que usa a mesma `planta.ts` e as mesmas peças, repintadas depois de prontas (o molde é
  `world/halloween/repintar.ts`). Ela não pesa no resort de sempre. O rio para trás é o relógio da água com o sinal trocado.
- **Os chaveiros:** uma terceira "roda" em `chaveirosData.ts` (`'avesso'`), fora da conta dos 127. O quadro e a coleção já leem dali.
- **Os minigames:** as regras novas em `src/minigames/` (sem three), cada uma com os robôs que medem o balanço antes de haver tela. O Ofurô Vazio
  reaproveita a física; a Cachoeira, as fileiras; a Pescaria, o cardume.
- **O menu do que fazer:** a segunda região de `eventos/oQueFazer/regioes.ts`. Lá ela se chama "O que não fazer".
- **No save:** só nasce com a travessia, e junta entre dois aparelhos pelas mesmas regras (números que só crescem).
- **O celular:** noite com muitos pontos acesos é lote (`brilhoEmLote`), sem luz de verdade e sem filtro de tela. Medido antes e depois.

**As etapas** (cada uma testada e fotografada; tudo escondido até a última):

1. ✅ **Os cogumelos acordando** e a **conversa do quadro** (§3 e §4). Tudo no link de teste (Renan).
2. ✅ **A travessia e o lugar** (§5 e §6), com os cogumelinhos.
3. ✅ **Os moradores e a primeira visita** (§7 e §8).
4. ✅ **A koisinha, o Cogumelão, os 24 chaveiros e o Ofurô Vazio** (o primeiro minigame).
5. ✅ **A Cachoeira no Escuro e a Pescaria que Dança.**
6. ✅ **As carpas, a chave e o final** (§9 e §10). Falta ligar no jogo, quando o Renan mandar.

## 14. Perguntas ao Renan

As quatro primeiras ele respondeu (acima). Fica a de sempre: se aparecer outra piada de vocês dois que mereça um chaveiro, ela entra no lugar de um dos que
ainda não foram modelados.
