# O especial de Natal (2026)

> **COMECE AQUI.**
>
> - **Onde se vê:** NO JOGO, no link de sempre, desde 2026-12-25 (o Renan: "pode ligar o evento de natal"). A chave é
>   `NATAL_NO_JOGO = true` em `src/eventos/Natal.ts`. Quem abre o jogo começa no quarto do Ari com a notificação do Papita,
>   no save de verdade, e o Natal acaba na história (`FIM_DO_NATAL`), save por save. O `?natal` continua sendo o TESTE
>   (`TESTE_DE_NATAL`): um save à parte que nasce do zero (`aristory.save.v1.natal-2026`), sem a conta na nuvem. O
>   `?semNatal` mostra o jogo sem ele (`src/eventos/pagina.ts`). O link de sempre jogado inteiro por um robô:
>   `OFICIAL=1 node scripts/natalCompleto.mjs`, e o começo e o depois, `scripts/tudoLigado.mjs`.
> - **Atalho de teste:** `?natal&ate=ceia` pula a história até a ceia pronta para começar (as flags do
>   convite, da toalha, do globo e dos dez presentes), só no save de teste do Natal; `?natal&ate=presentes`
>   também faz o brinde (a noite dos presentes à espera). `?provador=x,z` põe a turma do caderno em fila.
> - **A abertura (2026-12-05):** o Natal começa NO QUARTO DO ARI, pelo PEDIDO DO PAPITA (§1.0): uma cutscene
>   sozinha, os dois no computador escolhendo os enfeites ("Hmm… quero esse, esse e esse"), e a campainha do
>   caixote. Teste: `scripts/natalPedido.mjs`. `?natal&ate=caixa` pula para a sala com a caixa esperando.
> - **O gatilho (2026-12-03):** depois do pedido, o Natal segue NA SALA, pela CAIXA DE ENFEITES (§1.1): "Montar o Natal juntos"
>   roda a montagem sem falas dos dois enfeitando a casa, e só depois vêm a luz da árvore e a campainha.
>   Teste: `scripts/natalMontagem.mjs` (`CEL=1` no celular).
>   Depois da montagem, a CASA INTEIRA fica enfeitada (§1.2: pisca-piscas pela casa, meias, bicos-de-papagaio,
>   casinha de biscoito, flocos na janela) e a luz um pouco mais baixa. E cada enfeite se vê DE PERTO (§1.3): tocar
  nele (ou o E rente a ele) leva a câmera até lá. Teste: `scripts/natalDePerto.mjs`.
> - **A chegada do Capy (2026-12-03):** na primeira vez na ceia, o Capy chega de moto enfeitada, derrapa de lado e
>   voa de cabeça num montinho de neve (§1.4). Teste: `scripts/natalChegadaDoCapy.mjs`.
> - **Feito (2026-12-01):** a noite dos presentes (§2: o Noel de Papai Noel, os presentes da escola e o caderno)
>   e o sistema de figurinos (§3). Testes: `scripts/natalPresentes.mjs` e `scripts/figurinos.mjs`.
> - **Quem fez:** quase tudo pelo ChatGPT (`src/eventos/natal/`, a ceia em `src/scenes/ceiaDeNatal.ts`,
>   os testes `scripts/natal*.mjs`); daqui: os pratos da Tia Liz e o arroz e as rabanadas da ceia, e a
>   parte 2 abaixo.
> - **Decisões do Renan:** o Natal ficou no teste até ele escolher a data (2026-12-25); imagem pode entrar no jogo (a
>   foto da turma no álbum da Gina); "Faça do jeito que achar melhor. Só tenha certeza que tudo está bem
>   polido, com animações boas, bonitas e detalhadas" (2026-12-01).
> - **O fim (2026-12-09):** feito o dia 25, a última noite em casa — a foto dos dois no sofá e o cartão com a
>   mensagem do Renan —, e dormir no quarto acaba o Natal: o parque volta ao normal, e a casa também — os enfeites dela vão para o
>   baú da garagem, para pôr no quintal (§5.7). A foto dos dois fica PINTADA no quadro de memórias.
>   Teste: `scripts/natalFinal.mjs` (`?natal&ate=noite25`, `?natal&ate=fim`), `scripts/quintal.mjs` (`SO=natal`).
> - **Quem fala é sempre o Ari (2026-12-11, decisão do Renan):** "durante as cenas e conversas, o principal é o Ari
>   sempre". As falas de Natal têm o rótulo FIXO (`ARI.name` / `RENAN.name`), mesmo com o T trocado; só o rótulo — os
>   corpos seguem quem joga. Não use `g.playerName()`/`g.companionName()` nas falas daqui (ver Invariantes no
>   `CLAUDE.md`). A bolinha e a guerra de neve, que são jogo, seguem quem joga.
> - **Auditoria de câmera e texto (2026-12-11):** todos os `scripts/natal*.mjs` rodados no celular em pé e no
>   computador, foto por foto. Acertados: a vaga do "clique / E" no fim da fala (`.dialogue .text::after`, o texto
>   não passa mais por baixo dele no celular), o cartãozinho do próximo passo escondido com câmera de cena (a
>   abertura dos presentinhos) e com placar na tela (a guerra de neve), os avisos dos presentinhos esperando a dupla
>   ficar livre, a lente do celular em pé na meia-noite (`eventos/natal/lenteEmPe.ts`, também na montagem), a tomada
>   da dança (o rosto do Ari aparece), a da caixa e a da janela na montagem, a saída e a sacudida do Capy (de dentro
>   da cerca), e o chocolate, o trenó e o boneco da ceia viva.
> - **Ajustes da história (2026-12-12):** a Gina antes do Jean-Luc (um ônibus a menos), a primeira semente da virada já
>   no convite da Gina, o SACO da turma da escola enchido pelos dois depois do floco do Pelusa
>   (`eventos/natal/sacoDaEscola.ts`), a surpresa do Renan sendo o cartão do fim (e não a roupa), "o primeiro de muitos"
>   guardado só para o cartão, e os dois comentando o primeiro presentinho do parque. Ver §1.8.
> - **O que falta e depende dele:** só as perguntas do §6 (ligar no jogo: FEITO, 2026-12-25).
> - **A ideia do quarto (anotada em 2026-12-05):** a cutscene no quarto do Ari antes da caixa de enfeites. FEITA no
>   mesmo dia (§1.0).

## 1. O que já existe (a história até a ceia)

1. **A abertura:** o pedido do Papita no computador do quarto (§1.0), a caixa de enfeites e a montagem da casa (§1.1), a árvore acesa (dourada ou colorida), a
   campainha na sala e as roupas de Natal entregues pelo Papita, a primeira neve na janela (o Pelusa e o
   floco) e o convite da Gina para a ceia.
2. **Os preparativos:** a toalha da ceia bordada com a Estella (boutique) e o globo de neve do Mano.
3. **A nossa vez** (§1.8): na bilheteria do Cookie, os dois percebem que desde o começo do Natal só ganharam
   coisas e DECIDEM dar um presente para cada um da turma; a máquina de bilhetes imprime a LISTA DE PRESENTES.
   **Os presentes:** um para cada um, em ordem — Cookie (bilheteria), Mano (a colher com alça), Estella (o
   porta-agulhas), Josefina (as plaquinhas e a rega), Noel (a coqueteleira), Capy (a boia-guirlanda),
   Walter (a bandeja de biscoitos), Gina (o álbum da turma), Jean-Luc (a fiscalização no lago) e Pelusa (o
   floco de feltro na janela) — e, na mesma cena do Pelusa, o SACO da turma da escola (§1.8). A Gina vem antes
   do Jean-Luc desde 2026-12-12 (ainda no clube, logo depois do Walter: um ônibus a menos).
4. **A ceia no Villa-Lobos** (`ceia-de-natal`): a mesa grande com os pratos (rocambole, arroz natalino,
   pudim, rabanadas, pãezinhos), o globo do Mano servido no meio, o brinde da dupla e a foto da turma, o
   marcador para o Gatito, e nas mesas de trás as famílias — com os pratos da Tia Liz (pan de jamón e
   tres leches) e a conversa do bolo.

São 18 memórias (`natal-2026-…`), contando "A nossa vez" (§1.8).

### 1.0 O pedido do Papita no quarto (FEITO, 2026-12-05)

O pedido do Renan: "o Natal começa meio do nada. Como algo no quarto do Ari, onde estamos mexendo no computador,
decidindo coisas pro Natal pelo Papita Delivery, numa cutscenezinha. Logo em seguida chega o caixote, aí começa
igual já tá no jogo" — e, na hora de fazer: "não quero que realmente abra uma página no computador, só uma cena dos
dois conversando com um deles no computador e falando tipo 'Hmm quero esse, esse e esse'".

- **Onde e quando:** `?natal` do zero abre no QUARTO do Ari (`main.ts`: sem o pedido, `'quarto'`), com o GATILHO
  (pedido do Renan, 2026-12-05: "quero que tenha um gatilho como era no Halloween, pode ser interagir com o
  computador"): um segundo depois de o quarto aparecer, o aviso "Plim! Uma notificação do Papita Delivery no
  computador do quarto", e o monitor mostra a NOTIFICAÇÃO ("🎄 Chegou o Especial de Natal!", quicando no canto da área
  de trabalho, com a bolinha vermelha no ícone do app — `tela.aviso`, `notificacaoDeNatal` em
  `world/laboratorio/telaDoComputador.ts`). Nada começa sozinho: a cena roda quando a dupla vai ao computador e aperta
  "🎄 Ver a notificação" (`natal:pedido`, prioridade acima do "Usar o computador" de sempre, que volta depois do
  pedido) — `eventos/natal/pedidoDeNatal.ts`, chamada pelo `scenes/quarto.ts`.
  A flag é `PEDIDO_DE_NATAL` (`natal:2026:pedido-do-papita`); `pedidoFeito()` também vale para save que já montou a
  casa. Sem o pedido a sala não tem a caixa (`naSala.ts`), e o lembrete diz "Ver a notificação do Papita no
  computador do quarto do Ari".
- **A cena:** o Ari SENTADO na cadeira da escrivaninha, com as mãos no teclado (a pose de quem dirige, que é por
  pessoa: `poseNoCarro`), e o Renan de pé do lado da janela, montado numa âncora (solto, os colisores da escrivaninha
  e da parede o empurravam para colado no Ari). Quem joga com o Renan (T antes) vê a mesma cena. Duas tomadas: a
  TELA por cima do ombro do Ari e DE LADO, do canto da parede da frente (o Ari de três quartos e o Renan atrás, virando
  para ele quando fala).
- **A tela, e nenhuma janela:** o monitor 3D ganhou o estado `'papita-de-natal'` (`world/laboratorio/telaDoComputador.ts`):
  a vitrine "Especial de Natal" do Papita, desenhada em canvas (oito cartões: pinheiro, pisca-pisca, bolinhas,
  estrela, guirlanda, velas, meias e as pelúcias da turma), o carrinho contando, e a SETINHA do mouse indo de cartão
  em cartão a cada fala e marcando o ✓; no fim, o botão "Pedir" e o "Pedido feito!". O painel da área de trabalho
  (`ui/painelDoQuintal.ts`) não abre.
- **As falas** (nossas; o Renan não deu texto): o Ari "Hmm… quero esse, esse e esse." (o pisca, as bolinhas e a
  estrela), o Renan "Só três?", mais três, o Renan lembrando da árvore ("Vai pendurar as bolinhas onde, no
  Pelusa?") e da turma em pelúcia (é ela que o Ari pendura na montagem, §1.1), o "Eu quero todos", o pedido, e o
  Renan dizendo que vai pedir "uma coisinha" dele depois, de surpresa — é o pacotinho das fantasias que o Tatá
  entrega depois da montagem ("Fui eu que pedi"). Aí a campainha ("Já?!"), a memória "O carrinho de Natal", e a
  casa troca para a sala: a caixa de enfeites lá, com o aviso "O caixote do Papita chegou".
- **Teste:** `scripts/natalPedido.mjs` (a cena fala por fala, o que a setinha marcou, as fotos de cada tomada, a
  sala com a caixa, recarregar sem repetir, jogando com o Renan, sem o `?natal` o quarto de sempre; `CEL=1` no
  celular). Os testes que começavam na sala (`natalMontagem.mjs`, `natalDoPapita.mjs`) usam `?natal&ate=caixa`.

### 1.1 A montagem da casa (FEITO, 2026-12-03)

Pedido do Renan: "uma animação bonitinha com nós dois arrumando a casa juntos, uma pequena montagem de nós
arrumando diferentes partes da casa no começo do evento" — sem falas, só a cutscene; tudo menos o presépio; a
árvore "bem detalhada, com bolas coloridas, enfeites diferentes, e pequenas pelúcias de alguns personagens"; quem
faz o quê ficou a meu critério.

- **O gatilho:** num save do Natal que ainda não montou, o jogo abre na SALA (e não no quarto), com a caixa de
  papelão no meio, a árvore só de galhos e um aviso ("Chegou dezembro…"). "Montar o Natal juntos" pergunta
  ("Vamos montar!" / "Daqui a pouco"). Save de antes que já passou da campainha, da árvore acesa ou dos
  presentes do Tatá conta como montado (`casaMontada`, em `eventos/Natal.ts`).
- **A montagem** (`eventos/natal/montagemDaCasa.ts`, dez tomadas, cortes com a tela escurecendo, a música
  `'montagem-de-natal'`): abrir a caixa juntos → o Ari arma os galhos com o Renan segurando o pisca embolado →
  o Renan desembola e passa o pisca (o teste das cores) → as bolas e os enfeites → as pelúcias e o festão →
  a guirlanda pregada na porta (dois martelinhos) → o centro de mesa e as três velas acesas → o pisca da janela
  → o Ari no banquinho pondo a estrela, com o Renan segurando → os presentes embaixo, os dois comemorando.
  Depois, "Que luz acender?", a memória "Enfeitando a casa" (📦) e a campainha tocando NA SALA (o Tatá).
- **A árvore** (`world/natal/arvoreDaSala.ts`): cesto de vime, sete andares de galhos, o pisca em espiral, bolas
  lisas e de veludo com brilho, faixas e tampinhas, gotas, pinhas, bengalas, sinos, laços, estrelinhas e flocos
  (cada família um lote), a fita de veludo e os cordões de contas, as oito PELÚCIAS da turma
  (`peluciasDaArvore.ts`), os quatro presentes e a estrela. Cada família entra por etapa com um pulinho, e no fim
  o que ficou parado é fundido (`fundirParado`). As outras peças (a caixa, o pisca embolado, a guirlanda, o
  centro de mesa, o pisca da janela e o banquinho) moram em `world/natal/enfeitesDaSala.ts`.
- **Peso** (a sala montada na vista `?natal&ate=ceia&cena=casa`): de 323 desenhos e 73 mil triângulos (a árvore
  antiga) para 443 e 225 mil — a árvore detalhada é quase toda a diferença (~150 mil triângulos em lotes).

### 1.2 A casa inteira enfeitada (FEITO, 2026-12-03)

Pedido do Renan: "a casa no geral parece um pouco vazia ainda, não precisa de animação de colocar pra tudo, mas
adicione pisca-piscas pela casa e diminua só um pouco a luminosidade da casa e o que mais achar legal para preencher
a casa com tema natalino". Sem animação de pôr: tudo aparece de uma vez no ESCURO do fim da montagem
(`noEscuroDoFim`), e numa casa já montada está lá desde a entrada (`eventos/natal/casaEnfeitada.ts`; as peças em
`world/natal/casaDeNatal.ts`):

- **os pisca-piscas** (`piscaPelaCasa`, ~400 lâmpadas num lote só, com a mancha de luz de cada uma pintada na parede
  atrás dela — `manchaDeLuzEmLote()` em `core/materials.ts` — e a corrida de cor): pelo alto da parede da esquerda e
  da do fundo (parando nos vãos das portas), pela beirada de fora da fachada (o degrau em volta da porta), deitados
  em cima das muretas, e enrolados no FESTÃO de pinheiro com laços e pinhas do armário da cozinha. A cor segue a
  da árvore (`natal:2026:luzes-coloridas`): dourado até a escolha, depois a escolha;
- **as três meias** na prateleira da sala (a do Ari com o A, a do Renan com o R e a pequena do Pelusa com a patinha);
- **três bicos-de-papagaio** no vaso de papel laminado (perto da TV, no canto do fundo e do lado da porta da Rubi,
  com colisor);
- **a casinha de biscoito** na bancada (o telhado de glacê escorrendo, as balinhas, a janelinha acesa, a bengala) e
  **os biscoitos com leite** na mesinha de centro;
- **os flocos de papel** colados na janela da sala e na janela da rua sem pisca;
- **a almofada de tricô** com o pinheirinho no meio do sofá, e **as guirlandas** nas portas da Rubi e do quarto do Ari;
- **a luz da casa um pouco mais baixa e mais morna** (`LUZ_DA_CASA_DE_NATAL` pelo `g.ceuDaCena`: a luz ambiente de
  1,4 para 1,14 e o sol de 1,0 para 0,8), para as luzinhas aparecerem. A noite de Natal (§4) escurece por cima dela.
- **Peso** (`?natal&ate=ceia&cena=casa`, a vista de sempre): de 504 desenhos e 240 mil triângulos para 557 e 328
  mil. O que fica parado é um fundo só (`fundirComoFundo`, a mesma imagem; sem juntar seriam 1180 desenhos) e o pisca
  inteiro são quatro desenhos (o fio, as lâmpadas, os soquetes e as manchas), ~44 mil triângulos.

### 1.3 Os enfeites de perto (FEITO, 2026-12-03)

Pedido do Renan: "quando interagíssemos com os enfeites, a câmera desse um close neles para poder vê-los no
detalhe". O kit é `eventos/natal/olharDePerto.ts`, por cima do deslize da conversa com zoom do Halloween
(`eventos/halloween/conversaComZoom.ts`): a câmera de perspectiva nasce no enquadramento da isométrica, desliza até a
peça (1,25 s), vai chegando mais perto devagar enquanto os dois comentam (a `deriva`, 6,5 s) e volta (0,9 s), tudo no
relógio do jogo. Cada peça é uma ficha (`EnfeiteDePerto`): a tomada de chegada e a de deriva (escolhidas pela foto num
campo de visão fechado e refeitas nos 58° do deslize; no celular em pé a câmera recua até a peça caber e mira um tico
abaixo, para a peça não ficar debaixo da caixa de fala), as falas (uma de cada) e para onde a dupla vai.

- **Dezesseis enfeites**: as meias, a casinha de biscoito, o festão, os biscoitos com leite, os três bicos-de-papagaio
  (cada um fica na flor até o fim), os flocos das duas janelas (os da frente só com a cortina aberta), a almofada, as quatro guirlandas, o centro de mesa e o
  pisca da janela — e a ÁRVORE, que pergunta que luz acender já de perto (a tomada sobe até a estrela enquanto a
  pergunta está na tela; o fim da montagem também chega nela assim).
- **Dois jeitos de abrir**: TOCAR/CLICAR na peça (o `w.clicavel`; o lote juntado do `fundirComoFundo` é um clicável
  só, e o ponto que o raio acertou diz qual peça é — `dicaNoPonto` no `ClicavelDef`, para a dica do mouse ficar em
  cima da peça certa; o festão mede pela linha dele, não pelo meio) ou o E num ponto RENTE à peça (prioridade 1, raio
  0,45 a 0,7), nas que têm chão livre na frente. De pé no ponto de cada móvel de antes (a máquina, a pia, a TV, a
  mesa…), o prompt continua sendo o do móvel. A árvore só se clica com o mouse (`soMouse`): no celular o dedo em cima
  dela continua sendo o manche, e ela tem o E de sempre.
- **A dupla não pula pela sala**: só quem apareceria no quadro sai do lugar — a conta é a da profundidade na
  câmera, com o raio de cada pedaço do corpo (a cabeça chibi é larga), até um pouco além da peça —, e vai para o
  lugar LIVRE mais perto (fora dos colisores, com caminho livre até lá, no mesmo cômodo) que não aparece em nenhuma
  tomada; sem nenhum, o lugar da `dupla` da ficha. Quem tocou de longe fica onde está, e os dois viram para a peça. O
  `scripts/natalDePerto.mjs` confere isso de pé em cada ponto de interação da casa (`SO=lugares`, no computador e no
  celular, onde a câmera recua e pega mais gente) e mede nas fotos que ninguém da dupla está no quadro.
- O close só vale com a casa montada (os pontos e os toques ligam no `mostrar()`).

### 1.4 A chegada do Capy de moto na ceia (FEITO, 2026-12-03)

Ideia do Renan: "Antes das cutscenes da ceia, uma cutscene do Cap chegando na moto dele, a moto dele enfeitada para o
Natal, e ele chegando a milhão com vários ângulos de câmera diferentes. Aí quando ele vai frear, estilo Akira, de lado,
fazendo um drift, ele escorrega e sai voando e cai em um montinho de neve. Aí ele levanta e fala que tá tudo bem e é por
isso que tem que usar capacete." E: "Deixe a moto bem bonita e enfeitada. A Josefina fica preocupada, o Flynn e o Rocco
acham maneiro e falam tipo, 'Que daora'. De resto quero a cutscene muito bem feita e bem animada."

- **Quando**: toca SOZINHA na primeira vez que a dupla entra na ceia (antes do globo do Mano), e também num save que
  já passou da ceia sem ter visto. A flag é `CHEGADA_DO_CAPY` (`eventos/Natal.ts`); o `?natal&ate=presentes` (e os
  atalhos depois dele) já a marcam, o `?natal&ate=ceia` não. Depois, "Rever a chegada do Capy" (ao lado da moto) passa
  tudo de novo, sem memória nova. A memória é "De capacete, sempre" (🏍️).
- **A cena** (`eventos/natal/chegadaDoCapy.ts`): o movimento inteiro é uma CONTA do relógio da cena — a moto, o
  Capy, a neve que espirra e a câmera saem do tempo `C`, sem guardar nada de um quadro para o outro; o relógio anda a
  30% na derrapagem (a câmera lenta) e para nas falas. Os planos: entre os dois, por cima dos ombros, o farol lá longe
  na ALAMEDA de pinheiros (que só existe na cena); correndo junto, de lado; rente ao chão, passando pelas lanternas; a
  derrapagem de lado em câmera lenta (a traseira começa a sair ainda na freada da reta, passando pelas lanternas —
  ajuste do Renan, "começar a deslizar de lado um pouco antes" —, e a moto vira 90° e deita, a neve arada voa, a marca dos pneus vai aparecendo no
  chão); o highside (ela tranca, levanta de uma vez e catapulta o Capy); o voo inteiro de longe (uma cambalhota e meia
  com as patas remando); o POF de cabeça no montinho (a câmera treme, o buraco abre, os torrões voam); ele esperneando
  lá dentro; as falas (a Josefina preocupada, o Flynn e o Rocco achando daora); ele sai num mortal de costas, cai de
  pé, sacode a neve como bicho molhado e faz o "tudo bem" com a pata no alto, os óculos na testa; e as falas dele.
- **O PRELÚDIO NO BOSQUE** (2026-12-13, pedido do Renan: "aumentasse o tamanho da cutscene no começo e andando na
  neve dando uns drifts estilosos", sem mudar a cena de antes; `eventos/natal/preludioDaChegada.ts`): ~11 s ANTES da
  alameda, que emendam na cena de sempre em `C = −0,6` (a mesma posição, rumo, velocidade e hodômetro da moto) — dali
  em diante tudo é igual ao de antes. O caminho é uma fila de TRECHOS de curvatura integrada de trás para a frente a
  partir da emenda: a reta de entrada, a costura entre dois pinheiros (drift para um lado e para o outro), o GRAMPO em
  volta do pinheiro enfeitado (a estrela e 46 luzinhas piscando), a freada até o GIRO de 360° no lugar (a moto gira
  pela roda da frente, a traseira varrendo um círculo na neve) e a EMPINADA na saída, e a reta até a alameda. A
  derrapagem (`desvio`, a traseira saindo para fora da curva) e a inclinação (`deita`, para dentro) são filtradas no
  tempo e somem nos últimos 2,5 m. **Mais devagar** (segundo pedido do Renan, no mesmo dia: "os movimentos dele
  ficaram rápidos demais, talvez drifts mais devagar e em algum deles dar um zoom no Capy"): a moto anda a ~5,6 m/s
  nos drifts e ~4,3 no grampo (eram 8,4 e 6), o giro dura 2,3 s e a empinada 1,05 s; o drift é desenhado pela
  velocidade de antes (`VEL_DO_ESTILO`), para continuar largo. E o ZOOM no segundo drift: a câmera vai do lado de
  dentro da curva, acima da cabeça dele (de frente, a carenagem tapava), e fecha no Capy em câmera lenta até o ápice
  — o rosto, o gorro, o pé na neve —, abrindo de novo antes do grampo. O pinheiro e o lampião desse drift foram para o
  lado de fora (o de dentro é o lugar da câmera) e ficam no fundo, atrás dele. O prelúdio tem agora ~13,7 s de relógio
  (fora a câmera lenta). O Capy pilota com ESTILO (`Capy.estiloNaMoto`: o corpo inclina para a curva, a
  cabeça olha para onde vai, o pé de dentro sai para o chão no drift e a pata acena no giro e na empinada; tudo zero
  é a pose de sempre, a da estrada e do clube). O cenário é só do prelúdio (`bosque-da-chegada`, escondido fora dele):
  a neve que estende o chão da ceia, os pinheiros com o montinho de neve no pé (longe do caminho e das câmeras), os
  lampiões com a luz pintada, a neve caindo, o RASTRO dos pneus que vai aparecendo (largo quando a traseira escorrega),
  o pó de neve que a roda de trás levanta e o vapor do escapamento. O relógio anda a 45% no ápice do grampo (a câmera
  lenta). Os planos: o bosque de longe, junto da moto no primeiro drift, o zoom no segundo, rente ao chão no grampo, de cima no giro, de frente
  na empinada e atrás dela na reta. Os sons: o ronco de longe e de perto, quatro `derrapagemNaNeve` e quatro
  `aceleradaDaMoto` (nova). O teste conta tudo plano por plano (`scripts/natalChegadaDoCapy.mjs`).
- **A moto enfeitada** (`world/natal/motoDeNatal.ts`, por cima da `MotoDoCapy`, a da estrada e do clube):
  pisca-pisca dando a volta nas carenagens e na rabeta (o kit `piscaPelaCasa` da casa), o festão no bico, a
  guirlandinha no farol, os garfos de bengala doce, o presente amarrado com elástico no bagageiro, os flocos de papel
  nas carenagens, o sininho no guidão e a antena com a bandeirinha listrada e a estrela, que balançam com a
  velocidade; o Capy vai de capacete com o GORRO por cima, e depois o capacete fica em cima do banco. Tudo o que é
  parado é uma malha só por material (`fundir`).
- **O montinho** (`world/natal/montinhoDeNeve.ts`): uma cúpula fofa de grade polar (as normais lisas, o toon desenha a
  neve), com duas caras: inteiro, e com a cratera onde ele entrou (o fundo pintado de azul de sombra) e os torrões em
  volta.
- **O Capy** ganhou as poses da queda (`Capy.acrobacia`: `voando`, `enterrado`, `sacudindo`, `tudoBem`) e o
  `comCapacete` (as orelhas somem debaixo do capacete).
- **Os sons**: `roncoDaMoto` (o motor passando, com o efeito Doppler; `n` par de longe, ímpar de perto),
  `derrapagemNaNeve`, `apitoDeQueda` (o apito de desenho descendo) e `pofNaNeve` (`n` par o mergulho, ímpar a saída),
  mais o `lancar`, a `freadaDoBebito`, a `sacudida` e o `apito` que já existiam.
- **Depois**: a moto fica ESTACIONADA no canto da frente-esquerda, encostada na cerca de madeira (`ESTACIONADA` em
  `chegadaDoCapy.ts`, pedido do Renan em 2026-12-20: "para não atrapalhar o caminho"; antes ela ficava onde a cena
  para, no corredor entre a mesa e o palco), com o colisor e o "Rever" do lado dela, o montinho com o buraco e a marca
  da derrapagem no chão. A cena em si não mudou: ela continua parando em `PARADA`, e a estacionada aparece no canto
  quando a câmera volta.
- **Peso** (a isométrica da ceia depois da chegada, medida com e sem a moto, o montinho e a marca): 1317 → 1375
  desenhos e 739,9 → 783,3 mil triângulos no computador; 798 → 855 e 543,5 → 586,7 mil no celular em pé. A alameda
  e o Capy que voa só existem enquanto a cena toca.
- **Teste**: `scripts/natalChegadaDoCapy.mjs` (`CEL=1` no celular em pé). Os testes que entram na ceia sem querer ver a
  chegada marcam a flag antes (`natalPratosDaLiz`, `natalToalha`, `figurinos`, `zfighting`).

### 1.5 A ceia de noite e viva (FEITO, 2026-12-04)

Pedido do Renan, olhando a ceia: "a ceia de natal normalmente se faz mais a noite, e o ambiente esta um lugar muito
vazio em volta, sem nada, meio triste, pense em como deixar o ambiente em volta da ceia mais vivo, tanto com novos
objetos, algo cercando lugar ou interações com mais personagens". Ele escolheu: NOITE de verdade; em volta, a cerca
com pisca-pisca, barraquinhas de Natal, fogueira com bancos e enfeites na neve; e alguns da turma de pé, com coisas
para a dupla fazer. São três etapas, cada uma mostrada a ele antes da próxima:

1. **A noite (FEITO)** — `eventos/natal/clareiraDaCeia.ts`:
   - a `NOITE_DA_CEIA`: a noite da clareira (`world/noite.ts`) com o luar fraco e vindo do lado da câmera, como na
     festa de Halloween (de trás, a frente da mesa ficaria na sombra), no `ambient` da cena;
   - o céu é a cúpula da clareira (`CeuDaClareira`: a lua, 340 estrelas piscando), que só aparece nas câmeras de cena
     — na isométrica a lua e as estrelas da cúpula cairiam em cima do chão. Para isso o `GameAPI` ganhou
     `emCameraDeCena()`;
   - nenhuma luz nova: as lâmpadas dos varais, os vidros das lanternas e as chamas das velas viraram `flat`, já que de
     noite o toon apagaria tudo; as duas árvores da festa ganharam uma espiral de luzinhas com halo; e há POÇAS de luz
     morna na neve debaixo das lanternas, das árvores e dos varais, e na toalha debaixo das velas (um lote só de
     `luzNoChao`);
   - na chegada do Capy, o FAROL aceso: o halo nos dois faróis e o facho pintado na neve à frente da moto.
   - **A festa CLARA, a noite EM VOLTA** (o Renan, depois de ver a primeira versão: "tem algumas luzes, mas a mesa e
     tudo ficou escuro no geral"). A primeira luz (ambiente `0x6f7fc0` × 0,78, luar × 0,55) deixava a mesa com ~40% da
     luz do entardecer. Agora a noite se lê pelo que está em volta, e não por escurecer a festa:
     - a luz da festa é clara e morna: o ambiente `P.luzDaNoiteDaCeia` (lavanda claro) × 1,0 e a luz principal
       `P.luzDaFestaDaCeia` (a das luzinhas) × 1,0, do lado da câmera;
     - o ESCURO EM VOLTA é pintado: `sombraDaNoite()` (`core/materials.ts`, o avesso da `luzNoChao`: limpo no miolo e
       escurecendo para fora, misturado) num quadro só de chão, `escuro-da-noite`, limpo até 8,5 m da mesa e cheio
       a 17 m;
     - medido na foto da isométrica (o teste mede): a luminância em volta da mesa é 0,52 (o entardecer dava 0,63 e a
       primeira noite ~0,3), e a neve nos cantos fica em 0,29.
   - Peso da isométrica: 1405 → 1409 desenhos e 875 → 888 mil triângulos.
   - Teste: `scripts/natalCeiaViva.mjs` (`SO=olhar`, `CEL=1`).
2. **A cerca e os enfeites na neve (FEITO)** — `world/natal/cercaDeNatal.ts`, `world/natal/enfeitesDaCeia.ts`,
   montados em `cercaEEnfeites` (`eventos/natal/clareiraDaCeia.ts`):
   - a CERCA de fazenda em volta da festa, logo fora de onde se anda (frente em z 6,8, lados em x ±8,6, fundo em
     z −8,6, com a quina de trás à esquerda chanfrada por causa do pinheiro grande): mourões de tronco com a capinha
     de neve, duas ripas tortinhas por vão com a neve fofa em cima, e o PISCA-PISCA caindo de mourão a mourão, as
     quatro cores respirando devagar — tudo em lote (seis `InstancedMesh` e um fio para a cerca inteira; o que pisca
     é a cor de cada cópia). Na quina, o mourão é um só para os dois lados;
   - o ARCO DE ENTRADA no caminho das lanternas: os mourões em x ±1,9 e a viga em curva a 2,6 m (a moto do Capy passa
     por baixo), com a neve, o festão de pinheiro em lote, os laços de veludo, o pisca e a placa "Feliz Natal!" de
     duas faces (a de dentro aparece na câmera da chegada). Não é "Ceia da turma": essa placa já está no varal de trás;
   - na neve escura de FORA: o TRENÓ de madeira pintada (as laterais em voluta extrudadas, os patins dourados que
     enrolam na frente, a almofada, a manta e os presentes de laço), as duas BENGALAS doces gigantes (um tubo só, a
     listra em espiral pintada num canvas), as duas RENAS DE LUZ (a escultura de fio aceso: o fio `flat` e o brilho
     de cada lampadinha num lote; uma de pé, outra pastando, com o narizinho vermelho), os quatro LAMPIÕES de ferro
     com a gaiola de vidro acesa, o halo e a poça na neve (um do lado do arco, um do lado do trenó — na etapa 3 ele saiu da frente do trenó, onde a dupla posa —, dois nas
     quinas da frente) e dois
     BONECOS DE NEVE (o da praça de gelo, `bonecoDeNeve()`);
   - os enfeites são FUNDO: quatro grupos por pedaço do mapa (`fundirComoFundo`), cada um com a lista do que tem em
     `userData.enfeites` (é o que o teste conta);
   - as câmeras da chegada do Capy decidiram o lugar de cada enfeite da frente: à direita do arco, nada entre x 0,5
     e 4,3 (por ali corre a câmera 'lado', olhando a moto — um lampião ao lado do arco cortava o quadro ao meio); à
     esquerda, nada no corredor do 'voo' e do 'saindo' (o lampião e a bengala tapavam o Capy voando). Por isso os
     lampiões do arco ficam a 4,4 m dele e as bengalas mais longe ainda; e a câmera 'lanterna' entrou para dentro da
     cerca ((−2,6; 0,45; 6,3)) — de fora, a ripa ficava entre ela e a moto;
   - Peso da isométrica: 1409 → 1479 desenhos e 888 → 969 mil triângulos (os dois bonecos e as renas são a maior
     parte).
   - Teste: `scripts/natalCeiaViva.mjs` (`SO=cerca`): as peças pelo nome, nenhum mourão dentro de onde se anda, o vão
     do arco e o caminho da moto livres (a caixa de cada cópia dos lotes, e vértice por vértice nas malhas
     juntadas), o pisca piscando, e as fotos (a dupla debaixo do arco, de perto de cada enfeite); e o
     `scripts/zfighting.mjs` com `SO=` nas seis peças (com `SEM_FUNDIR=1` para os enfeites, que são fundo).
3. **As barraquinhas, a fogueira e a turma de pé (FEITO)** — peças em `world/natal/barraquinhaDeNatal.ts` e
   `world/natal/enfeitesDaCeia.ts` (`mantaNoTronco`), montadas em `feiraDaCeia` (`eventos/natal/clareiraDaCeia.ts`,
   as posições em `FEIRA_DA_CEIA`); a turma em `eventos/natal/turmaDePe.ts`; o que fazer em
   `eventos/natal/coisasDaCeia.ts`. Ao aprovar a etapa, o Renan pediu: **"na hora da foto todos devem estar na
   mesa!"**
   - as duas BARRAQUINHAS de feira, dentro da cerca, uma de cada lado da mesa: DOCES à direita (x 6,9) e CHOCOLATE
     QUENTE à esquerda (x −6,9), quase de frente para a câmera (girada de frente para a mesa, ela só mostrava a
     lateral). O balcão de tábuas com sarrafo, o telhadinho de duas águas com a neve fofa e as gotas, o lambrequim
     recortado, o letreiro de canvas, a lâmpada com halo e o pisca (a classe `Pisca` da cerca) pela beira do telhado
     e descendo os esteios. Na de doces, as cubas abertas de brigadeiro nas forminhas, o pão de mel com glacê e o
     pote de bengalinhas, em lote; na de chocolate, o caldeirão de cobre no fogareiro, a concha, as canecas e os
     marshmallows, e o VAPOR subindo (bolotas em lote). Cada uma passa pela `fundir()` (de fora, o pisca e o vapor),
     com colisor e poça de luz;
   - a FOGUEIRA na frente-direita: o `fogueiraDeChao()` do quintal (que já treme), sem os dois toquinhos dele, e três
     TRONCOS em roda (o `troncoCaido()` da clareira, cada um de lado para o fogo), dois com a MANTA XADREZ dobrada
     por cima (`mantaNoTronco()`: uma fita que dobra no tronco, o xadrez em canvas e a franja em lote);
   - a TURMA DE PÉ, cada um um modelo vivo do tamanho de sentado, e o sentado dele fica na cadeira, só escondido
     (`sentadoVisivel` em `convidadosDaCeia.ts`): o COOKIE atrás do balcão dos doces, em cima de um caixote (a 0,94
     do tamanho dele, o balcão o tapava); o TATÁ, o entregador do Papita, no chocolate; um dos DOGÕES na fogueira, de
     goleiro do fogo (o Capy não: a chegada dele termina na mesa, como antes); e a GINA de porteira, ao pé do arco por
     dentro, à esquerda (sem a prancheta: a Gina não tem mão);
   - **a FOTO**: o "📷 Reunir a turma" (o brinde) e a noite dos presentes passam pelo `comCamera(…, posar)` da cena,
     que chama `naMesa(true)`: os de pé somem, os sentados voltam às cadeiras e a Gina volta ao lugar dela ao lado da
     mesa; no fim, `naMesa(false)` devolve cada um ao posto. As duas ações põem a câmera de cena antes do primeiro
     `await`, então na isométrica ninguém some na frente de ninguém;
   - a CHEGADA DO CAPY também: enquanto ela toca, a turma toda espera na mesa (`turmaNaMesa` da
     `chegadaDoCapy`, a troca no mesmo quadro em que a câmera de cena entra e em que ela sai). De pé no arco, a Gina
     entrava grande na frente do plano do voo; assim os planos da chegada são os mesmos de antes da etapa 3;
   - o que FAZER (as falas são daqui, com os nomes por `g.playerName()`/`g.companionName()`):
     - **"Pegar um brigadeirinho"** com o Cookie: um `docinhoDoCookie` para cada um na mochila, uma vez por visita;
     - **"Tomar um chocolate quente"** com o Tatá: os dois no balcão, ele enche duas canecas (uma vermelha, uma
       verde, `canecaDeChocolate()`), as canecas na mão e a memória "Chocolate quente na ceia";
     - **"Sentar perto do fogo"**: os dois no tronco da manta, a câmera de lado, as falas, a memória "Perto do fogo",
       e o "Ficar mais um pouco?" até levantar;
     - **"Tirar uma foto no trenó"**: os dois de pé na frente do trenó (sentados não cabiam), a Gina de fotógrafa, o
       "Xiiis", o flash (`fotoFlash`) e a memória "Foto no trenó";
     - **"Fazer um boneco de neve"**: as três bolas rolando e crescendo, empilhadas uma a uma, e o boneco fica de vez
       na neve (a flag `natal:2026:boneco-da-ceia`), com a memória; depois, "Olhar o boneco de vocês";
     - e "Falar com o Dogão" e "Falar com a Gina".
   - Peso da isométrica (a média de dez quadros, na entrada): de 1479 desenhos e 969 mil triângulos (etapa 2) para 1610 e 1,016 milhão. As duas barraquinhas e os troncos com as mantas passam pela `fundir`; o que conta à parte são os três modelos vivos de pé (cada um é um bicho inteiro, que anima), o pisca e o vapor das barraquinhas e a fogueira, que tremem.
   - Teste: `scripts/natalCeiaViva.mjs` (`SO=turma`: os postos, e TODOS NA MESA no brinde e em cada fala da noite dos
     presentes, e de volta aos postos; o `natalChegadaDoCapy.mjs` confere a turma na mesa durante a chegada; `SO=fazer`: cada coisa jogada, as memórias, a mochila, o flash, os dois fora
     dos colisores e o boneco ao recarregar); e o `scripts/zfighting.mjs` com
     `SO=barraquinha-de-natal,manta-no-tronco`.

### 1.6 O caminho até a ceia, claro para quem joga (FEITO, 2026-12-04)

O Renan perguntou: "Pense numa perspectiva de quem está jogando, está claro o caminho da missão de Natal até chegar
na ceia?" São 19 passos em fila, cada um destravando o próximo. O que aponta o lugar seguinte é UMA fala no fim de
cada passo, dita uma vez só. Cinco trechos não diziam para onde ir:
- a cortina do Pelusa só abre com a árvore acesa, e quem tinha adiado a árvore travava sem saber por quê;
- a estufa da Josefina não dizia que fica no clube;
- o Walter "de gravata no deque" estava invisível;
- o "embrulho do lago" não dizia Villa Lobos;
- a volta para casa depois da Gina não tinha aviso nenhum.

A escolha dele: corrigir as falas e pôr um lembrete no diário.

- **As falas de caminho**: fecham o passo dizendo o lugar e, quando é longe, o ônibus. São minhas, sempre com
  `g.companionName()`:
  - depois de vestir as roupas, "Bora voltar pra sala? O Pelusa sumiu daqui…", ou "Agora falta acender a árvore da
    sala!" se ela ainda estiver apagada (`encomenda.ts`);
  - a mesinha do lado da sorveteria (Cookie);
  - "A estufa da Josefina fica no clube. Bora pegar o ônibus no ponto do parque?" (depois da Estella);
  - a bandeja do Walter na mesa do deque, do lado de fora do restaurante (Capy);
  - a guarita do portão, "aqui pertinho", sem ônibus (Walter);
  - "o embrulho do lago do Villa Lobos… de volta pro parque" (Gina);
  - "Bora pra casa", para o floco do Pelusa (Jean-Luc).
  (Até 2026-12-11 o Jean-Luc vinha antes da Gina: Walter → lago, Jean-Luc → guarita, Gina → casa.)
- **Os avisos da sala** (`primeiraNeve.ts`):
  - "A árvore da sala ainda está apagada." para quem vestiu as roupas e adiou a árvore;
  - "O Pelusa está esperando na janela da sala." depois do álbum da Gina (antes o aviso só existia com a cortina
    fechada).
- **Os rótulos**:
  - a porta da boutique diz "Levar um presente pra Estella" na vez dela;
  - a guarita diz "Entregar o álbum da Gina" na vez do álbum.
- **O lembrete no diário** (J / 📖): um cartão "Natal: próximo passo" no topo, com o que fazer e onde. O texto sai de
  `eventos/natal/proximoPasso.ts` (`proximoPassoDoNatal`, uma linha por passo, na ordem do `adiantarNatal`). O motor
  só tem o gancho, que não sabe nada de Natal: `Ui.definirLembrete` / `Game.definirLembreteDoDiario`, ligado no
  `main.ts`. Só aparece com o Natal no jogo ou no `?natal` e é lido de novo cada vez que o diário abre.
- **Da ceia ao dia 25** (pedido do Renan, 2026-12-04: "depois da ceia, como vou para o dia 25 em si?"): o lembrete
  não some mais na ceia, segue até o dia 25 e some depois de "Olhar a árvore de Natal" no parque (a memória
  `natal-2026-arvore-do-parque`):
  - "Servir o globo do Mano no meio da mesa da ceia.";
  - "Chamar o Papai Noel: no meio da mesa da ceia." (o MESMO prompt, que troca de nome);
  - "Ir para casa esperar a meia-noite: na saída da ceia, do lado da plaquinha do Villa-Lobos.";
  - "Esperar a meia-noite no sofá da sala de casa.";
  - "Dia de Natal! A turma está no Villa-Lobos, em volta da árvore grande do cruzamento."

  Depois da árvore, o lembrete aponta a guerra de neve ("Guerra de neve: a Gina convida no campinho de frisbee…") e
  some com a primeira vitória (`natal-2026-guerra-no-campinho`).
- **O cartãozinho na tela** (pedido do Renan: "um cartãozinho de próximo passo seria bom!"): o MESMO lembrete fica no
  canto de cima à esquerda, sem abrir o diário (`Ui.mostrarProximoPasso`, chamado pelo `Game.update` com o jogo
  livre):
  - some em fala, cutscene, painel e troca de cena;
  - desce para baixo das teclas de ajuda enquanto elas aparecem;
  - dá um pulinho quando o passo muda;
  - um clique ou toque fecha numa pílula "🎄 Natal: próximo passo ▸" e abre de novo;
  - no celular, fecha sozinho depois de 8 s à vista, não chega aos botões de girar e some enquanto há aviso no topo
    ou o nome da cena.

  O motor não sabe nada de Natal: é o mesmo gancho `definirLembrete`.

  E o "Ir para casa" da ceia ficou mais fácil de achar:
  - raio 1,5 (era 1,0) e prioridade 1 sobre o "Voltar ao parque";
  - um aviso uma vez por visita, quando ele liga: "A plaquinha da saída leva para casa: a meia-noite é de vocês dois."
- Teste: `scripts/natalCaminho.mjs`, que confere:
  - o cartão em cada ponto da fila, sem ele fora do `?natal`, e depois da ceia até o dia 25;
  - o cartãozinho na tela (o mesmo texto, escondido com o diário e numa fala, a pílula, longe dos botões);
  - os dois avisos da sala;
  - os dois rótulos;
  - o save de verdade intacto.
  `CEL=1` roda no celular.
- Fica de fora o `?semBebito`: ele corta o jardim e, com ele, o correio do convite. É só um atalho de teste do
  Bebito.
- **À vista na câmera de sempre** (pedido do Renan, 2026-12-04):
  - **O Tatá do Papita** (`eventos/natal/encomenda.ts`) parava na soleira, atrás da parede da rua (2,4 m em volta da
    porta), e só a ponta do boné aparecia. Agora ele entra pela porta e para em (0,3; 2,25), logo depois da ponta do
    sofá, com a caixa no chão ao lado dele. O prompt só liga quando ele chega.
    - Na conversa, a dupla fica plantada de frente para ele, e a câmera de cena olha do meio da sala para a porta.
  - **A carta da Gina** (`primeiraNeve.ts`, `neveNoQuintal`) morava na face de dentro do pilar do portão, atrás do
    muro. Agora o envelope está enfiado na boca de cartas, do lado da rua (o `painelDoPortao`), com o lacre para
    cima.
    - Até a primeira leitura, uma estrelinha dourada (`P.estrelaDoCorreio`) balança em cima do pilar.
    - O prompt fica na calçada, na frente do pilar, e alcança também quem está do lado de dentro do muro.
  - **A medida**: `scripts/visibilidade.mjs` (`fracaoVisivel`) compara os pixels que a peça ocupa sozinha com os que
    somem da cena inteira quando ela some.
    - Usam a medida o `natalDoPapita.mjs` (o Tatá 88%, a caixa 95%) e o `natalPrimeiraNeve.mjs` (o envelope 83–86%;
      a ponta dentro da boca nunca se vê. A estrelinha 100%, do jardim, de longe e da calçada).

### 1.7 O clube no Natal (FEITO, 2026-12-04)

O pedido do Renan: "tem uma hora que vamos ao clube dar presente da Josefina, mas o clube não está enfeitado para o
Natal nem com neve, façam com que o clube fique lindo para o Natal". As escolhas dele: a piscina AQUECIDA com vapor,
a roupa de sempre no clube (banho só dentro d'água) e todos os enfeites. Começa junto da neve do parque
(`jaNevou(g)`, desde a primeira neve), só no `?natal`; sem ele, o clube é o de sempre, com as mesmas malhas.

- **A neve** é a do parque, que virou genérica (`montarNeve` em `eventos/natal/neveNoParque.ts`, com `limpas`,
  `soOAlto`, `enterrados`, `abrigos` e `trocasExtras`). O chão furado da piscina (`groundWithHoles`) ganhou a marca
  `userData.chaoDaCena` no `WorldBuilder` para a neve achá-lo. O deque da piscina fica varrido (polvilho); a
  piscina, as espreguiçadeiras e as mesas, limpas; a guarita, a barraca de sucos e o ponto de ônibus nevam só no
  alto.
- **A piscina aquecida** (`world/natal/vaporDaPiscina.ts`): fiapos de vapor num lote só, nascendo rente à água,
  subindo e abrindo. A água continua a mesma, e dá para nadar.
- **A roupa por pessoa**: o `outfit` do `SceneDef` pode ser uma função (`jaNevou ? 'normal' : 'banho'`), e o
  `GameAPI` ganhou `vestirTraje(quem, traje)`. Quem entra na água vai para o banho debaixo do espirro e volta à
  roupa ao sair; o outro fica como está.
- **A árvore grande** (a do parque, 82%) no gramado ao lado do bebedouro, em `(18; 7,5)`. (O "chafariz" era um
  bebedouro de 30 cm, pequeno demais para ser o canteiro dela.) Em volta, quatro bengalas gigantes, os presentes e
  os bicos-de-papagaio no pé. A sombra dela não tapa nenhum ponto de conversa na câmera de sempre.
- **O pisca-pisca dos prédios** (`world/natal/piscaDeFora.ts`, um fio num lote e as lâmpadas num `Pisca` só): o
  beiral do Mania, a guarita da Gina (a de antes e a nova), a platibanda do vestiário, a cobertura da barraca de
  sucos e o muro da rua. Uma guirlanda em cada pilastra do portão; arco em cima do vão, não (cortaria a cabeça de
  quem passa).
- **Os postes e os guarda-sóis**: o enfeite do poste do parque foi para o kit (`world/natal/enfeiteDoPoste.ts`) e
  vai nos postes do clube; os guarda-sóis da beira da piscina viram o guarda-sol FECHADO de inverno
  (`world/natal/guardaSolDeInverno.ts`: a lona em gomos presa pela tira, o chapéu de neve e o pisca enrolado).
- **O gramado de inverno**: três bonecos de neve, as três renas de luz, os lampiões da ceia na faixa da frente e os
  pinheirinhos, bicos-de-papagaio, lanternas e presentes ao longo da sebe e do muro, sempre fora do caminho e a
  1,4 m ou mais de qualquer interação.
- **O peso**: o que está parado vai para `fundirComoFundo`, um grupo por pedaço do mapa; o vapor, os piscas e os
  enfeites miúdos são lotes próprios. Medido na entrada e no vestiário pelo teste.
- Teste: `scripts/natalClube.mjs`.

**O parque desde a primeira neve** (pedido do Renan: "andando dando os presentes antes da ceia, não tem a grande
árvore de Natal no meio, por quê?"): a árvore grande do cruzamento (e o largo em volta dela), os postes enfeitados,
as bengalas e os enfeites da beira passam a estar lá desde a primeira neve. A turma brincando de gorro, as
conversas do dia, o "Olhar a árvore", as bolinhas e a guerra de neve continuam só no dia 25. O `natalDia.mjs`
confere também o meio dos presentes: a árvore no lugar, sem tapar quem espera presente.

### 1.8 A nossa vez: a decisão de dar presentes (FEITO, 2026-12-11)

O pedido: "gostaria que o momento pesasse mais, como é uma mudança na história, planeje bem e melhore a narrativa sem
tirar as cenas que já foram feitas, pode mudar as falas caso precise". Antes, a virada era UMA fala do Ari e um botão
no meio da cena do Cookie, com a dupla escondida e a câmera na máquina. Nenhuma cena saiu; o que mudou:

- **A semente, antes** (uma fala cada, sem decidir nada): no fim da toalha da Estella, quem acompanha repara que o
  Natal está cheio de gente cuidando deles (o convite da Gina, a toalha; as roupas do Papita não, foi o Renan que pediu); no fim do globo do Mano, quem joga
  repara que os dois só chegam e ganham.
- **A virada, na bilheteria** (`eventos/natal/naBilheteria.ts`): desembrulhada a máquina, a câmera sai do guichê e
  mostra OS DOIS de frente um para o outro na frente da cabine, com o Cookie na janela. A conversa lembra o que
  ganharam (o convite da Gina, a toalha da Estella, o globo do Mano, até a máquina embrulhada
  pelo Jean-Luc), e vem a pergunta de verdade: "Um presente para cada um da turma?". "Pensar mais um pouco" deixa
  para depois (o guichê fica "Pensar nos presentes").
- **A LISTA**: decidido, o Cookie oferece a máquina ("imprime até lista"), ela solta uma tira de papel de bilhete (a boca
  fica a 4 cm da borda do balcão: a tira já nasce dobrada na quina do tampo e pendurada na frente dele, e a impressão
  revela o papel da boca para a ponta, `tiraDobrada`), e
  a lista abre na tela (`g.lerCarta`, pintada em `eventos/natal/listaDePresentes.ts`): papel de bilhete picotado, o
  cabeçalho do Villa Lobos, e os NOMES aparecendo um por um, cada um na letra de um dos dois, alternando (a do Ari é
  a Caveat azul, a do Renan a Kalam roxa, as mesmas do Bebito book) — só os nomes, sem os presentes: cada presente
  é escolhido ou descoberto na parada dele. Na última linha, "e a turma da escola: o saco da ceia". As duas
  assinaturas embaixo. A memória nova é "A nossa vez".
- **O primeiro nome é o Cookie**: a cena segue para o bilhete dele, como antes ("O primeiro nome da lista está bem
  aqui na janela").
- **A lista viva**: da decisão até o Pelusa, o próximo passo vira "Lista de presentes: N de 10" (📜), com o próximo
  presente no texto. O diário mostra a lista inteira com o ✓ em quem já ganhou; o cartãozinho do canto, só a conta
  (dez linhas chegavam aos botões no celular).
- **O fecho**: no floco do Pelusa os dois riscam o último nome; no primeiro brinde da ceia, o Mano brinda aos dois
  que deram presente para a mesa inteira; e a noite dos presentes pergunta pelo "último da lista: o saco da turma da
  escola".
- **Os ajustes da história** (2026-12-12, depois da avaliação "como o Ari jogando"; o Renan: "Pode começar fazer as
  mudanças!"):
  - **A ordem: a Gina antes do Jean-Luc.** Do Walter (deque do Mania) a dupla vai à guarita, ali do lado, e só então
    pega o ônibus para o lago; do lago, para casa. Um ônibus a menos. Os portões são tolerantes a um save do meio da
    ordem antiga (o Jean-Luc já dado e a Gina não): a guarita abre pelo Walter, o lago pela Gina, e o Pelusa só com os
    dois (`listaAteOPelusa` em `Natal.ts`); o lembrete desse save manda à guarita.
  - **A primeira semente, mais cedo:** lido o convite da Gina, o Ari repara que a Gina lembrou deles até no Natal "e a
    gente nem pensou em nada pra ela ainda" (as outras duas continuam na toalha e no globo).
  - **O saco da turma da escola** (`eventos/natal/sacoDaEscola.ts`): a lista prometia "o saco da ceia!", e a dupla
    nunca enchia saco nenhum — o Noel chegava com ele "de vocês dois" sem quem jogava saber de onde. Agora, riscado o
    Pelusa, a cena emenda: os dois do lado da árvore da sala, a pilha dos oito embrulhos no chão, cada um se abaixa e
    joga um no saco, o Ari e o Renan dizem o que vai para quem, a corda fecha, e o Noel "passa para buscar" (ele quer
    chegar de Papai Noel). Termina com o aviso do Mano para ir à ceia. O saco fica fechado na sala até a primeira
    ida à ceia. Quem recarregar no meio acha o "Encher o saco da turma da escola" do lado do saco, e o lembrete aponta
    para ele (flag `natal:2026:saco-da-escola`, marcada pelos atalhos `?natal&ate=`). Na ceia, o Noel diz que o saco é
    "o que vocês encheram na sala" (num save que chegou à ceia antes do saco existir, a fala de antes, "de vocês
    dois"; e depois da ceia o lembrete nunca volta ao saco). O saco é montado ESCONDIDO o Natal inteiro até a ceia
    (sem colisor e sem ponto), porque o floco é dado com a sala já de pé: ele aparece por baixo da tela escura do
    começo da cena. Fechado, ele é juntado como fundo (`fundirComoFundo`): 33 → 6 desenhos por quadro, com a mesma
    imagem (3 pixels de diferença contra o `?semFundir`).
  - **A surpresa do Renan** (o "uma coisinha minha também… mas essa é surpresa" do pedido do Papita): a roupa que o
    Tatá entrega não é mais a resposta ("Essa? Não… essa é só a roupa. A surpresa fica pro fim do Natal."). A surpresa
    é o CARTÃO da última noite: antes de ele abrir, o Renan lembra da promessa do começo.
  - **"O primeiro de muitos"** é a frase do cartão (literal, do Renan): saiu da dança da meia-noite (agora "E eu não
    trocaria esse lugar por nenhum outro.") e da legenda da foto no quadro, para chegar inteira no cartão.
  - **Os presentinhos do parque:** perto da primeira caixa (6,5 m) ou do primeiro dourado (7 m), os dois comentam o
    que viram, e só depois vem o aviso no alto. Sem chegar perto, só o aviso no alto, como antes. Os atalhos do dia 25
    (`?natal&ate=dia` em diante) já marcam os avisos dados.
- **Saves antigos**: quem já deu o presente do Cookie conta como decidido (`decidiramDarPresentes`), e os atalhos
  `?natal&ate=` marcam a flag nova (`natal:2026:a-nossa-vez`). As falas novas são minhas, provisórias.
- Teste: `scripts/natalToalha.mjs` (a decisão, recusar e voltar, a lista e o Cookie) e `scripts/natalCaminho.mjs` (a
  lista no diário e a conta no cartãozinho).

### 1.9 A mesa mais larga e a árvore dos desejos na ceia (FEITO, 2026-12-19)

Dois pedidos do Renan, juntos: "aumentar um pouco o tamanho da mesa em largura para termos um pouco mais de espaço
entre os personagens" e "a árvore dos desejos… várias cartinhas de vários personagens que podemos clicar para olhar
mais de perto, daí ela apareceria na tela, cada um com uma letra que faça sentido com sua personalidade".

- **A mesa** (`eventos/natal/mesaDaCeia.ts`): de 6,9 m para 7,62 m, e cada lugar de 0,96 para 1,08 m
  (`LUGAR_NA_MESA`, `lugarNaMesa(i)`). Tudo o que estava na mesa estica junto (`ESTICA_A_MESA`: os pés, os três
  painéis da toalha — o bordado ficou menos espremido —, as estrelas da barra, as travessas, os pratos, as velas e o
  halo delas). As pontas andaram 36 cm (`PONTA_DA_MESA_ANDOU`), e quem mora nelas foi junto: a Gina e o Walter na
  cabeceira da esquerda, o Pelusa e a almofada na da direita (e as pegadinhas dele), e o primeiro ponto do caminho
  do Noel até o palco, que dá a volta no Walter. A câmera da chegada do Capy, as tomadas da ceia (o anfitrião, o
  livro do Gatito, a página) e os testes leem as mesmas contas.
- **A árvore dos desejos** (`world/natal/arvoreDosDesejos.ts`, ligada por `eventos/natal/desejosNaCeia.ts`): no lugar
  do pinheiro da festa da direita (o par do pinheiro do Noel, 6,45; −3,65), uma árvore de inverno sem folha — o
  tronco torto, os braços abrindo em taça, a neve deitada em cada galho, o pisca miudinho que respira, o montinho
  de neve no pé e a CAIXINHA DE CORREIO vermelha dos desejos, com uma cartinha saindo pela boca. Os presentes que
  ficavam debaixo do pinheiro da direita saíram com ele.
- **As 19 cartinhas** (`eventos/natal/cartinhasDaArvore.ts`): uma por personagem — o Mano, o Cookie, a Estella, o
  Jean-Luc, a Josefina, o Noel, o Capy, a Gina, o Walter, o Pelusa, o Gatito, a Tia Liz, a Luna, a Sol, a Estrella, o
  Flynn, o Rocco, a Valentina e o Tatá —, cada uma com a LETRA dela (uma fonte de mão do Google Fonts, pedida no
  `index.html` e baixada só quando a cartinha abre): a do Mano em Bangers, toda em maiúscula, de gibi; a da Estella
  em Dancing Script, caprichada; a do Jean-Luc em Parisienne; a do Noel em Rock Salt, torta de pressa e com mancha
  de suco; a do Capy em Special Elite, de máquina de escrever, num "relatório"; a do Gatito em Schoolbell, no papel
  pautado com o 10 em vermelho; a da Tia Liz em Satisfy, com palavras em espanhol; a do Rocco em Permanent Marker; a
  da Valentina em Great Vibes; a do Tatá em Reenie Beanie, com o carimbo "ENTREGUE ✓"… O WALTER só late (a dele é
  "Au! Au, au! Auuu…" e patinhas) e o PELUSA é gato (reticências, patinhas e um arranhão): quem traduz é a dupla.
  Cada cartinha tem papel, tinta e desenhinho próprios. **Os textos e as reações são meus, PROVISÓRIOS** até o
  Renan trocar.
- **Na árvore**, as 19 são UMA malha refeita a cada quadro (cada uma balança no barbante no seu tempo), com a frente
  num atlas só (a miniatura: o nome em letra de forma, os risquinhos do texto e o desenhinho).
- **Ler**: o E no pé da árvore ("💌 Ler as cartinhas da árvore") pega a próxima ainda não lida; ou CLICAR direto numa
  cartinha (a dica do mouse diz de quem é). A câmera vai até a árvore (o `olharDePerto` dos enfeites da casa, vindo
  da direita: de frente, o mourão do varal tapava), a cartinha escolhida se adianta e vira para a câmera, e abre na
  tela (`g.lerCarta`), grande, na letra de quem escreveu. Fechada, os dois comentam, e o "💌 A próxima" passa para
  a seguinte sem a câmera voltar. Cada uma lida fica marcada (`natal:2026:cartinha:<id>`), a conta aparece ("Cartinhas
  lidas: N de 19") e a primeira dá a memória "A árvore dos desejos".
- Peso: a árvore inteira são 11 desenhos e ~18 mil triângulos a mais perto dela (1502 → 1513); o pinheiro e os presentes que saíram estavam juntados no fundo da clareira.
- Teste: `scripts/natalArvoreDosDesejos.mjs` (o mundo, a leitura das 19 com uma foto de cada, as letras baixadas e o
  clique); a mesa, pelos testes da ceia de sempre (`natalCeiaViva`, `natalChegadaDoCapy`, `natalPresentes`,
  `natalPratosDaLiz`).

## 2. A noite de presentes na ceia (pedido do Renan, 2026-12-01)

Três pedidos dele, costurados numa cena só, depois do brinde:

**FEITO** (`eventos/natal/noiteDosPresentes.ts`): depois do brinde, a mesa do meio oferece "🎅 Chamar o
Papai Noel". O Noel NÃO fica na mesa antes disso (pedido do Renan, 2026-12-04: "ele só devia aparecer
quando chamássemos o Papai Noel"): a cadeira dele fica vazia a ceia inteira, e o pudim dele tem um bilhetinho no
lugar da fala. A roupa do Noel é `world/natal/papaiNoel.ts` (com o saco e o embrulho); os presentes, em
`world/natal/presentesDaTurma.ts`. Depois da noite os presentes ficam nas mesas (fundidos), o Noel fica de
Papai Noel (o primeiro look guardado do caderno) e a memória é "O saco do Papai Noel".

### 2.1 O Noel de Papai Noel

O Noel (o peru do bar de sucos) some da mesa e volta pela árvore de Natal vestido de Papai Noel: o casaco
vermelho de veludo com a barra de pelúcia, o cinto com a fivela dourada, o gorro, a barba branca por cima
da papada vermelha — e o leque da cauda de peru aparecendo por trás. Traz o saco de presentes nas costas,
chega com o "Ho ho ho!" e o sino.

**A ENTRADA PELA ÁRVORE** (pedido do Renan, 2026-12-13: "algo como o noel saindo da árvore seria bem
divertido"; ele escolheu "os dois juntos" — começa como show e dá errado). `eventos/natal/entradaDoNoel.ts`,
no relógio próprio da cena (o teste acelera e para em cada momento pelo gancho `userData.entradaDoNoel`):

1. **o show** — a câmera segura a cadeira vazia e CORTA para a árvore da esquerda (a `arvore-do-noel`, um
   grupo próprio em `clareiraDaCeia.ts`, para poder balançar); as luzes da festa baixam a ~¼
   (`g.luzDoCeu`), um clarão quente atrás da árvore, a ESTRELA pisca três vezes com o sino;
2. **a espiada** — ele põe a cabeça para fora duas vezes pelo lado de fora (a segunda mais funda, com o
   saco aparecendo);
3. **entalado** — empurra e fica preso nos galhos com o saco esticado para trás: as asas batendo, as pernas
   esperneando, o pescoço esticado; três puxões, e a ÁRVORE INTEIRA balança em volta do pé, soltando neve e
   agulhas (plano de perto e plano aberto da árvore balançando);
4. **o voo** — o saco solta, ele escapa rolando pelo ar em câmera lenta, na direção do canto livre;
5. **sentado** — cai sentado na neve (o "poft"), tonto, o gorro torto; sacode a cabeça;
6. **o "Ho, ho, ho!"** — levanta, endireita o gorro, as luzes da festa voltam com tudo, o LEQUE abre e o
   confete sobe; a fala "Ho, ho, ho! Feliz Natal!".

Depois ele leva o saco até o palco DANDO A VOLTA por onde a moto do Capy para na chegada (ela ficava estacionada ali,
com 14 cm de folga; desde 2026-12-20 ela fica no canto da cerca, e o caminho e a câmera ficaram como eram), e a câmera CORTA e
VAI JUNTO, do alto — uma vista parada sempre tinha a barraquinha de chocolate, a moto ou a Gina na frente
dele —, girando para o lado do montinho enquanto ele desce pela lateral da moto. Do palco em diante nada
mudou. O `natalPresentes.mjs` confere em cinco pontos do caminho que ele está no meio da tela e que nada
fica entre a câmera e ele, e, a cada quadro, que ele não entra em nenhum colisor. Tudo que é da entrada (o pivô, o
clarão, as poças de luz, o confete, as partículas) sai de cena, e a árvore, a estrela e a luz voltam ao
lugar. Luz só pintada (halo e poças), nenhuma luz nova.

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

**O detalhe a mais (2026-12-02)** — o pedido do Renan: "as roupinhas de natal dos personagens tivessem algo mais
do que o chapeuzinho… os que só têm chapeuzinho, algum outro detalhe ou roupa natalina". Mora na mesma ficha
(`ENCAIXES`): a **capinha de Papai Noel** (`capinha`: veludo vermelho, ou verde quando o cachecol é vinho e creme,
barra de pelúcia, azevinho no peito, aberta na frente por onde caem as pontas do cachecol) em quem anda em pé — o
Mano, o Jean-Luc, a Tia Liz, as três irmãs, o Flynn, o Rocco e o Pietro; o **pisca-pisca** (`pisca`: o fio com as
luzinhas em quatro cores, piscando em duas turmas) JOGADO por cima do lombo de quem anda de quatro — a Estella, o
Cookie, a Gina, o Capy e o Gatito —, ENROLADO no casco da Josefina (ela vira arvorezinha com o vasinho) e na borda
da bandeja do Walter; e o **guizo** dourado no nó do cachecol do Pelusa e do Gatito. O Noel já tinha o Papai Noel
inteiro, e a Valentina, os brincos. A forma não é chute: `medirEmVolta` mede o corpo em volta de um eixo (o raio em
cada altura e em cada fatia de ângulo, sem a cabeça e sem o que o bicho carrega, como a raquete do Jean-Luc), e a
capinha cai de linha em linha nunca mais estreita que a de cima. Como o resto, sai inteira com "De sempre".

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
- **A luz quente da noite** (`eventos/natal/luzDeNatalDeNoite.ts`, 2026-12-12, pedido do Renan de olhar a
  iluminação): nas duas noites em casa (a da meia-noite e a última, do dia 25) a árvore acesa pinta o chão de
  dourado em volta dela e clareia o ar (um halo largo e fraco), as velas do centro de mesa esquentam o tampo e o
  chão embaixo da mesa (tremulando), e a poça do abajur alcança mais longe. É luz PINTADA (`pocaDeLuz`,
  `haloDeLampada`), sem luz de verdade: +6 desenhos por quadro e nenhum shader recompilado. A sala monta a
  camada apagada (`naSala.ts`) e quem acende é a noite (`luzDeNatalNaSala`); ela apaga junto com o amanhecer.
  Na última noite o QUARTO também (`luzDeNatalNoQuarto`): o abajur da cabeceira pinta o chão em volta do
  criado-mudo e o travesseiro do lado dele. As duas poças moram dentro do leque do abajur (`quarto.ts`,
  `leque-do-abajur`): apagar o abajur, no clique ou no boa-noite da cama, apaga junto. +2 desenhos.
- **A cena**: os dois no sofá (a árvore atrás), a conversa, o relógio correndo até 23:59:50, o "Dez segundos!",
  os dez tiques do ponteiro, o sino da meia-noite, a árvore em festa (a onda de cores) e os FOGOS por cima do
  muro da rua (`world/natal/fogos.ts`: o foguete com rastro, o estouro em esfera, o anel duplo), vistos pela
  janela; e a DANÇA LENTA na frente da árvore, com a voltinha e os corações. Memória "Meia-noite na sala",
  flag `natal:2026:meia-noite`. Depois, a sala volta a ser a de sempre.
- **Atalho**: `?natal&ate=noite&cena=casa` (a sala de noite esperando). Teste: `scripts/natalMeiaNoite.mjs`.
- As falas da noite são minhas (o Renan pode trocar por as dele).

## 5. O dia de Natal no Villa-Lobos (FEITO, 2026-12-01)

O pedido do Renan: "no dia seguinte… só deixar o parque enfeitado para podermos passear por ele, todo mundo estará
em algum lugar do parque brincando… no meio do parque uma grande árvore de Natal detalhada, cuidado para ela não
tampar nada atrás da visão isométrica normal".

- **A virada**: depois da dança da meia-noite, os dois cochilam no sofá (a cortina de sono) e amanhece o dia 25
  (`natal:2026:dia-de-natal`, `diaDeNatalNoParque(g)` em `eventos/Natal.ts`); o bom dia e o aviso de que o parque
  amanheceu enfeitado. Atalho: `?natal&ate=dia&cena=villa-lobos`.
- **A árvore** (`world/natal/arvoreDoParque.ts`, ~6 m): no meio do cruzamento dos caminhos, que vira uma praça
  redonda (a cena abre um `largo` na mancha dos caminhos só no dia). O canteiro de tijolo com a beira de neve, a saia
  de pano, seis andares de galho com as pontas em tufos (um lote) e a neve nas pontas (outro lote), o festão
  dourado, as bolas com o brilho, 150 luzinhas numa espiral piscando em onda, a estrela lapidada girando com o halo,
  e os presentes embaixo. **Sem tapar**: a câmera de sempre olha de `+X/+Z`; atrás da árvore só fica o gramado
  entre os caminhos — o teste mede o raio de cada ponto de conversa e de cada personagem até a câmera, e nenhum
  entra nos andares (só a corrida, que dá a volta nela de propósito).
- **O parque enfeitado** (`eventos/natal/noParque.ts`): guirlanda com bolinhas e laço e a fita de bengala
  enrolada em cada poste (juntados por pedaço do parque), e bengalas de doce na beira do caminho principal.
- **A turma brincando**, de gorro e cachecol (ou a roupa que escolheram no caderno; o Noel de Papai Noel): o
  Noel ao lado da árvore; o Flynn e o Rocco apostando corrida em volta dela, um passando o outro; a Luna, a Sol e
  a Estrella dançando a coreografia da torcida na praça da roda, com o Gatito de jurado (six seven); a Valentina
  posando e o Pietro fotografando com o leque abrindo, com um HOLOFOTE de palco aceso virado para ela (o do show do
  lago; os dois saíram de perto do banco de (−4,2; 14), onde o Pietro ficava dentro dele — pedido do Renan,
  2026-12-20); a Tia Liz servindo chocolate quente na mesa de piquenique
  (a garrafa térmica e as canecas); a Gina perto da bilheteria, a Josefina nos canteiros da praça, o Capy na beira
  do lago e o Walter com os biscoitos. O Mano, o Cookie, o Jean-Luc e a Estella, que já moram no parque, também
  vestem o Natal. Cada um tem uma conversa curta, e a árvore tem "Olhar a árvore de Natal" com a memória "Natal no Villa-Lobos".
- **A árvore DE PERTO** (pedido do Renan, 2026-12-03: "close de alguns angulos da arvore de natal no centro do
  parque, enquanto ela pisca"; os enfeites da beira e do parque NÃO têm close): o "Olhar a árvore de Natal" tira
  a câmera da isométrica DESLIZANDO e dá uma volta inteira na árvore — a árvore inteira por cima dos ombros da
  dupla, o pé (os presentes e a saia, rente ao canteiro), o meio (as bolas, o festão e a espiral de luz) e de
  baixo até a estrela (a fala do Ari), e a árvore inteira outra vez (a do Renan), e volta deslizando. A câmera anda
  pelo ARCO em volta do tronco (ângulo, raio e altura), nunca pela reta, que atravessaria a árvore; enquanto dura, o
  Flynn e o Rocco largam a corrida e vêm ASSISTIR logo atrás da dupla (que vai para um lugar livre fora da
  pista, de costas para a câmera do plano aberto), e a corrida volta de onde cada um parou; os planos de perto
  ficam longe desse lado, e o do meio só gira por trás da árvore, onde ela tapa os quatro. Enquanto dura, as luzinhas fazem o SHOW
  (`espetaculo(true)` da árvore: a cada 2,6 s um jogo — a corrida subindo depressa, o alterna-alterna, os
  grupinhos correndo) e voltam ao pisca de sempre devagar. Teste: `scripts/natalArvore.mjs`.
- **O resto do mundo vazio no dia**: o clube, o Mania, a estufa e a escola ficam sem a turma
  (`ausentarNaCena`, a mesma do Halloween, sem as plaquinhas de recado).
- **Peso** (desenhos por quadro, na câmera de sempre): no cruzamento ~540 → ~1000; na mesa de piquenique ~1400 →
  ~1960 (a turma inteira no parque, como na festa do Halloween). O cachecol foi juntado (3 malhas em vez de 14).
  Medir no celular antes de ligar o Natal no jogo.
- Teste: `scripts/natalDia.mjs`. As falas do dia são minhas (o Renan pode trocar).

### 5.1 O parque nevado (FEITO, 2026-12-02)

**Desde 2026-12-04 a neve não espera o dia 25** (o Renan: "a casa, depois que vestimos as roupas de Natal, o jardim
de fora fica cheio de neve, mas no Villa Lobos não tem neve; não faz sentido"). Ela cai no parque desde a PRIMEIRA
NEVE, a mesma hora em que o quintal do Ari fica branco (o Pelusa abrindo a cortina): o chão, a neve em cima das
coisas, os flocos e o céu de inverno (`jaNevou` em `eventos/Natal.ts`; o `montarNatalNoParque` monta só a neve antes
do dia). A árvore grande, a turma brincando, os enfeites da beira, as bolinhas e a guerra de neve continuam do dia 25.

Os pedidos do Renan: "queria que tivesse mais neve, já que todos vão estar vestidos para o frio, deixe a neve com
uma textura bem feita e deixe nevando" e, olhando a primeira versão, "a rua ficou parecendo suja de neve, deixe a
rua mais limpa, e umas decorações de natal nas junções grama-rua". Tudo é camada do dia
(`eventos/natal/neveNoParque.ts`): sem o dia 25 o parque não muda uma linha.

- **O céu de inverno**: branco-azulado, o sol fraco e frio, a névoa mais perto. É o céu de BASE da cena
  (`g.ceuDaCena`, novo no motor): a noite da clareira passa e o dia que volta é o de inverno.
- **O chão** (`NeveDoChao` em `core/shaders.ts`, desenho em `world/texturasDeNeve.ts`): cada pedaço de chão troca
  de material pelo que ele é — o gramado vira NEVE FOFA (dunas, marolas do vento, o grão e o cintilar na cor do
  sol, lido em coordenada de mundo, sem costura); a beira de cascalho vira a neve AMONTOADA de quem varreu; o
  asfalto e a pedrinha ficam VARRIDOS (só uns montinhos raros), e a trilha de terra mais polvilhada. A areia do
  lago fica branca (a água pinta a própria beira); o capim e as pedrinhas da beira ficam enterrados.
- **A neve em cima das coisas** (`NeveEmCima`): a copa das árvores, o assento dos bancos, os telhados, a tampa
  das lixeiras, as moitas e o trapiche ficam brancos pela NORMAL no shader do toon — uma cópia de cada material
  do parque (nunca o do cache), todas no mesmo programa, e nenhum desenho a mais. Ficam limpos: a turma, a mesa
  de piquenique da Tia Liz, a mesa de ping pong, o xadrez, as mesinhas da sorveteria, a barraca e o gelo.
- **Nevando** (`FlocosDeNeve`): 2600 flocos numa malha só, a conta toda no shader, numa janela em volta do que a
  câmera olha — e sem nevar dentro da barraca.
- **Os enfeites da beira** (`world/natal/enfeitesDaBeira.ts`): na neve, a 85 cm da beira dos caminhos, um a cada
  ~2,2 m — o pinheirinho no vaso (as saias com neve, as bolinhas, o laço e a estrela), o bico-de-papagaio no vaso
  dourado, a lanterna de ferro com a vela acesa (luz pintada, o halo tremulando) e o presente com a fita. Fogem
  dos colisores, das peças miúdas, das bengalas e dos pontos de conversa; ~40 enfeites em 7 desenhos.
  Nos prédios com coisa debaixo do telhado (bilheteria, sorveteria, loja de patins, boutique, roda, arquibancada)
  só o ALTO neva — o balcão e a vitrine ficam limpos —, e a vida do lago (patos, garça, tigres-d'água,
  vitórias-régias, taboa) também.
- **Peso** (desenhos por quadro, medido contra o dia sem neve, `169e362`): no cruzamento 1011 → 1017, na mesa
  de piquenique 887 → 893; no celular em pé 614 → 620 e 397 → 402. Triângulos +15 mil (os flocos e os enfeites).
  O chão e a neve em cima só trocam material.

### 5.2 As bolinhas de neve (FEITO, 2026-12-02)

O pedido do Renan: "algumas coisas divertidas para não ser só visual, como poder pegar bolinhas de neve em qualquer
lugar como neve e jogar". `eventos/natal/bolinhasDeNeve.ts`, montado no fim do parque nevado:

- **Em qualquer lugar de neve** (fora dos caminhos varridos, da praça de pedrinha, da calçada da loja, da rua e da
  água) aparece o botão **❄️ Fazer bolinha de neve** (o E, ou o botão no celular; a prioridade é a menor de todas,
  então perto de uma conversa a conversa ganha). Quem joga ABAIXA (o gesto novo do rig, `g.abaixarParaPegar`), as
  mãos vão ao chão, a neve espirra e ele levanta com a bolinha na mão.
- **Com a bolinha, o mesmo botão joga**, e diz em quem: a mira é o corpo — quem estiver na frente, até 9,5 m (o
  par ou alguém da turma), leva a bolinha, que persegue o alvo no ar (a corrida do Flynn não perdoa); sem ninguém,
  ela cai uns passos adiante e espirra na neve. O arremesso é o de quicar pedrinha.
- **Acertar o par é declarar guerra**: ele ri, abaixa, faz a dele, vira e devolve — uma vez em quatro ele erra de
  raspão ("Era aviso!"). Na primeira devolução, a memória **"Guerra de neve"**.
- **A turma** pula, solta o som dela (o apito da Gina, o latido do Walter…) e responde com uma fala curtinha
  (as minhas, provisórias, até o Renan mandar as dele).
- Tudo no relógio do jogo; os farelos de neve são um lote só (um desenho).

### 5.3 A guerra de neve no campinho (FEITO, 2026-12-02)

O pedido do Renan: "dentro do campo de frisbee, quando chegássemos lá, teria uma interação com um personagem. Ele
perguntaria se quiséssemos brincar de guerra de bola de neve. Aí são formados alguns times, os outros personagens
ficam na arquibancada vendo. Temos que acertar os outros do outro time. Quem é acertado perde. Tente fazer essa uma
mecânica bem feita. Planeje e faça por partes." E o ajuste dele, depois da primeira versão (2 contra 2): "estava
pensando em ser uma guerra no estilo de time contra time, então nós estaríamos em um time com mais alguns
personagens, contra outro time, quem for acertado vai para a arquibancada assistir, o time que tiver o último vivo
ganha! é complexo mesmo".

**As regras** (os detalhes são escolhas minhas; os times sorteados, pedido do Renan):

- **Quem convida é a Gina**, a árbitra (ela já trazia o apito "por via das dúvidas"): no dia de Natal ela fica
  na boca do campinho de frisbee (o vão do alambrado oeste); na guerra, apita de pé na risca do meio, na lateral.
- **Os times, 4 contra 4**: na primeira versão, fixos — **os dois + o Flynn + a Luna** contra **o Rocco + a Sol +
  a Estrella + a Tia Liz**; desde 2026-12-03, **sorteados** a cada partida (ver abaixo).
- **O campo** é o de frisbee com as linhas que ele já tem: a risca do meio divide, cada time no seu lado (o nosso
  no lado da câmera, `x` de 18 a 25; o deles de 11 a 18). Ninguém passa da risca.
- **Quem é acertado vai para a ARQUIBANCADA do seu time** (a de lá à esquerda, a de cá à direita, as duas no
  fundo, viradas para a câmera) e assiste de lá — sentado num lugar vago, ou de pé na ponta —, torcendo quando o
  time acerta. **O time com o último de pé ganha.** Uma rodada só; depois, a revanche (a conta do dia no "Mais
  uma?").
- **Fazer e jogar**: na neve do seu lado, o E (o ✨ no celular) abaixa e faz a bolinha (0,75 s — e, abaixado, não dá
  para desviar); com ela, o E joga em quem estiver na frente (a mira antecipa quem corre). **A bolinha voa de verdade**
  (balística: sobe, cai, e passa reto se o alvo sair do caminho) — desviar é andar para o lado quando ela vem.
- **Cada um tem um jeito** (`JEITOS` em `cerebro.ts`): o Flynn rápido e certeiro, o Rocco esperto, a Luna atenta e
  de longe, a Sol ligeira e de perto, a Estrella calma e de mira boa, a Tia Liz devagar mas de braço forte. Os do
  mesmo time espalham a mira (ninguém fica sem marcação), e depois de 30 s todo mundo cansa um pouco, para a rodada
  não se arrastar.
- **Se quem você controla é acertado** e o par ainda está em pé, o controle passa para ele ("Agora é com você!") e o
  T fica travado. **Se os dois saem**, eles sentam juntos na arquibancada do time (a tela escurece um instante) e
  torcem pelos dois do time até o fim.
- **Gestos novos**: as coelhinhas abaixam dobrando no quadril e arremessam por cima do ombro (sem os pompons
  durante a guerra); a Tia Liz se agacha com a pata na neve e joga com o braço inteiro.
- **No fim**: o apito, quem ganhou, a memória **"Guerra de neve no campinho"** (na primeira vitória) e a revanche.
  "Chega por hoje": todo mundo volta para onde estava no parque.

**Onde mora**: as regras sem gráfico em `minigames/guerraDeNeve/` (a partida, a bolinha, os cérebros, e a
simulação que mede o balanço em `scripts/guerraDeNeve.mjs`); a cena em `eventos/natal/guerraDeNeve.ts` (o
convite, as arquibancadas, os corpos de cada time, o botão, o placar, o fim e a volta); o teste na tela em
`scripts/natalGuerra.mjs` (com a pressa `ajustes.vezes`). A câmera enquadra o campo com `g.enquadrar(17, 14.5,
{ rente: true })`: a mira não sobe com o zoom aberto, e no celular em pé o campo fica no meio da tela.

**O peso** (medido em 2026-12-02, no computador): a vista do campinho sem a guerra desenha ~610 objetos (290 mil
triângulos); com a guerra, 1.219 (498 mil). A diferença não é cenário novo: são os 14 personagens juntos na tela
(843 malhas somadas — o Flynn 93, o Rocco 92, a Tia Liz 84, a Gina 79…), que custam o mesmo em qualquer canto do
parque. O próximo ganho sem perder nada é fundir os looks de Natal da turma (o gorro, o cachecol e os detalhes) dentro
de cada bicho. As muretas (abaixo) somam 3 a 5 desenhos e ~20 mil triângulos à vista do campinho (medido ligando e
desligando as quatro na mesma vista).

**As muretas de neve** (2026-12-02, depois do "pode continuar polindo e adicionando mais mecânicas divertidas" do
Renan — e o "pegar a bolinha no ar só faz sentido na queimada de verdade", então isso NÃO entra): duas muretas de
cada lado (`BARRICADAS_DO_CAMPINHO`, 2 m × 40 cm × 95 cm), três fiadas de blocos de neve arredondados
(`world/natal/barricadasDeNeve.ts`, um `InstancedMesh` só para as quatro, e os montinhos numa malha fundida).

- **Abaixado atrás dela** (fazendo a bolinha) quem está de pé fica com 60% da altura: a bolinha de lá bate nos
  blocos. **De pé, o peito passa da mureta** — esconder-se é só enquanto faz a bolinha. A bolinha do próprio time
  passa por cima da mureta de casa.
- **Cada bolinha que bate leva um bloco** (o de cima mais perto, que cai rolando), e **na quarta ela desmancha** —
  os blocos que sobram desabam para o lado de onde veio a bolinha, o colisor sai e o caminho fica livre. Na
  revanche elas voltam inteiras.
- **Quem usa**: cada bicho tem a sua vontade de se abrigar (`JeitoNaGuerra.abrigo`: a Luna e a Estrella mais, o
  Flynn e o Rocco menos), vai para trás de uma mureta livre do seu lado para fazer a bolinha, e metade das vezes
  joga dali mesmo. O par da dupla também (encostado nela). Ninguém atravessa: os bichos são empurrados para fora e
  dão a volta pela ponta; a dupla tem colisor.
- **A Gina avisa uma vez** (no começo da primeira guerra com elas), e o balanço continua (em centenas de partidas
  na simulação: quem presta atenção ganha ~73%, ~15 bolinhas feitas atrás das muretas por partida, ~6 batidas e
  meia mureta desmanchada).

**Os times sorteados e o kit de boneco de neve** (2026-12-03, pedido do Renan: "pode ser times aleatórios, se
nós ganharmos, ganhamos um kit de roupa completo de boneco de neve, faça o modelo bem bonito e detalhado e fofo"):

- **O sorteio** (`minigames/guerraDeNeve/sorteio.ts`): a dupla joga SEMPRE junta (são sempre dois em cena); dos
  seis da turma (o Flynn, a Luna, o Rocco, a Sol, a Estrella e a Tia Liz), dois caem com ela e quatro vão para o
  outro lado, a cada partida — e a revanche nunca repete os dois da anterior. A Gina anuncia, e a turma comenta
  quando as irmãs caem separadas, quando o Flynn e o Rocco caem juntos (ou um contra o outro) e quando a Tia Liz
  vem com a dupla. O placar e as falas do fim usam o capitão do time de lá ("Time do Rocco", "Time da Tia Liz"…),
  e cada um vai para a arquibancada do time em que caiu (o Flynn, o Rocco e a Tia Liz de pé na ponta, as
  coelhinhas sentadas).
- **A mira acertada pelo sorteio**: sem nada, o sorteio pesava demais — as coelhinhas são alvo pequeno e o Rocco
  e a Tia Liz alvo grande (e ela é devagar): 33% de vitórias com o Rocco e a Tia Liz do lado da dupla, 82% com a
  Luna e a Estrella. Por isso o time que saiu favorecido erra um pouco mais e o outro um pouco menos
  (`miraDoSorteio`, o multiplicador do erro de mira, de 0,8 a 1,6) — quem joga não muda, só os cérebros. Medido nas
  quinze escalações: quem presta atenção ganha de 61% a 72% em todas (67% na média), quem não desvia ~52%.
- **O prêmio**: na PRIMEIRA vitória, a Valentina (que torce da arquibancada) entrega o **kit de boneco de neve**,
  seis peças, para o guarda-roupa dos dois (`g.ganharPeca`, em `save.premios`; ela já avisa no convite):
  a **cartola de boneco de neve** (aba virada, fita vermelha, raminho de azevinho com as frutinhas, a cenoura de
  reserva na fita e o montinho de neve no tampo), a **barriga de boneco de neve** (as duas bolas de neve
  fofinhas, com sombra e brilho, os três botões de carvão e as mangas com o graveto de braço), a **calça de neve
  fofinha** (com o floco azul), a **botinha de neve** (de pelúcia com os pompons), as **luvinhas de floco** (de
  tricô vermelho com o floco branco) e o **cachecol de boneco de neve** (listrado, com nó, as duas pontas e a
  franja). O modelo mora em `world/natal/bonecoDeNeve.ts`; as fichas em `world/itens.ts`
  (`KIT_DE_BONECO_DE_NEVE`, dentro das `TODAS_AS_FANTASIAS`: aparece no filtro 🎃; desde 2026-12-15 se pinta no ateliê, como todo prêmio).
  Testado por `FANTASIA=neve node scripts/fantasias.mjs`. O peso, medido na mesma vista da sala com o kit nos
  dois: +68 desenhos e +64 mil triângulos — na linha das fantasias do Halloween (a de abóbora +62 e +41 mil, a
  de pirata +90 e +68 mil); cada peça já passa pela `fundir()`, e o que sobra são as cópias por braço e perna.

### 5.4 O que fazer no dia 25 (o resumo, 2026-12-04)

A lista que o Renan pediu, para não precisar varrer o código:

**No Villa-Lobos** (`eventos/natal/noParque.ts`)
- **"Olhar a árvore de Natal"**: a câmera dá a volta na árvore grande do cruzamento, com o show das luzinhas. A
  memória é "Natal no Villa-Lobos".
- **A turma de gorro e cachecol**, uma conversa curta com cada um:
  - o Noel de Papai Noel;
  - torcer na corrida do Flynn e do Rocco em volta da árvore;
  - a dança das irmãs;
  - o Gatito jurado;
  - a sessão de fotos da Valentina e do Pietro;
  - o chocolate quente da Tia Liz;
  - a Josefina;
  - o Capy;
  - o biscoito do Walter.
- **As bolinhas de neve** (§5.2): jogar no par (a memória é "Guerra de neve"), na Tia Liz ou na turma.
- **A guerra de neve com a Gina** (§5.3): a primeira vitória dá a memória "Guerra de neve no campinho" e o kit de
  boneco de neve; depois, revanches com times novos.
- O Mano, o Cookie, o Jean-Luc e a Estella estão nos postos de sempre, com o look de Natal.

**No resto da cidade**
- O clube nevado (§1.7).
- O caderno de figurinos (C / 📒).

No dia 25 o lembrete do próximo passo (§1.6) vira uma LISTINHA (§5.5).

### 5.5 O acabamento do evento: o grupo A das sugestões (FEITO, 2026-12-05)

Das sugestões de melhoria que o Renan pediu ("o que possamos fazer para melhorar o evento?"), ele escolheu
começar pelos consertos:

- **A meia-noite que não terminava.** A flag da meia-noite é marcada logo depois da dança, e a do dia 25 só debaixo
  da cortina do sono. Se a página recarregasse entre as duas, a sala voltava de manhã sem o dia 25, e ele nunca
  chegava. Agora, montando a sala com a meia-noite e sem o dia 25 (`montarMeiaNoiteNaSala`), o jogo marca o dia
  25 e avisa: "Vocês cochilaram no sofá depois da dança… Feliz Natal! A turma está no Villa-Lobos."
- **A listinha do dia 25** (`listaDoDia` em `eventos/natal/proximoPasso.ts`). O lembrete do diário e o cartãozinho
  mostram "Dia de Natal: N de 6", com um ✓ em cada coisa feita:
  - olhar a árvore grande;
  - feliz Natal à turma, que conta as nove conversas do parque. Cada conversa marca
    `natal:dia:falou:<id>`; os ids estão em `CONVERSAS_DO_DIA`, `eventos/Natal.ts`;
  - bolinha de neve no par;
  - ganhar a guerra de neve;
  - **"Visite a cabana da Josefina"** (o nome é do Renan, 2026-12-16): feito com a cena da PEDRA VIVA vista
    (`natal:dia:curling:pedra-viva`, §5.12) — ganhar a partida não precisa;
  - **"A apresentação no lago"** (o nome é do Renan): feito com o SHOW DO JEAN-LUC assistido
    (`natal-2026-show-no-gelo`, §5.11).

  E uma sétima linha, POR FORA da conta das seis (pedido do Renan, 2026-12-21): "Presentes com decoração: N de 8",
  os seis presentinhos de papel e os dois dourados achados no parque (§5.9 e §5.10), com o ✓ quando acham os oito.
  Ela não segura a foto da turma nem a última noite, e some com a listinha quando as seis estão feitas.

  Eram quatro; as duas últimas entraram em 2026-12-16 (pedido do Renan: "adicione o curling e a apresentação do
  Jean-Luc na lista do que fazer no natal, mas deixe com os nomes: visite a cabana da Josefina e a apresentação no
  lago"). As dicas das duas (o texto do cartãozinho quando são a próxima) são minhas, provisórias, e não contam o
  que tem lá. O texto aponta a primeira que falta, e a lista some com as seis feitas. A foto da turma e a última
  noite esperam as SEIS (`diaDeNatalCompleto`); quem já tirou a foto da turma antes da mudança não volta atrás
  (`fotoNaArvoreFeita` também conta como dia completo). O `LembreteDoDiario` (`ui/Ui.ts`)
  ganhou `itens`, genérico.
- **A música de Natal** (`audio/musica.ts`). São três climas novos, com duas chaves novas: `sinos` (a melodia num
  sininho de celesta, no lugar da marimba) e `guizo` (o guizo de trenó no contratempo).
  - `natal-na-neve`: o Villa-Lobos e o clube nevados, desde a primeira neve (`musicaDaNeve`).
  - `ceia-de-natal`: a ceia, pelo id da cena.
  - `noite-de-natal`: a sala de volta da ceia, até amanhecer (`musicaDaNoiteEmCasa`).

  A cena escolhe o clima por uma conta nova do `SceneDef`, `musica: (g) => clima | undefined` (como o `outfit`).
  O motor relê essa conta ao entrar e a cada `g.trocarMusica(null)`; é assim que a casa volta à música de sempre
  quando amanhece.

Testes: `scripts/natalCaminho.mjs` (a listinha) e `scripts/natalMeiaNoite.mjs` (a música de cada lugar e o
recarregar no meio). Os `.wav` saem do `scripts/musica.mjs`.

### 5.6 A vida na neve: pegadas, bafo e neve do galho (FEITO, 2026-12-08)

O Renan pediu "alguma coisa mais divertida… mais dinâmico e imersivo" e escolheu este pacote. São três coisinhas
que fazem a neve do parque e do clube parecerem frias e pisadas. Moram em `eventos/natal/vidaNaNeve.ts`, chamado
pela camada da neve (`montarNeve`): onde neva tem, e onde não neva nada disto existe.

- **As pegadas.** Quem anda na neve fofa deixa a marca: a sola da bota da dupla e a patinha da turma (desenhadas
  em canvas, `pegadaNaNeve` em `world/texturasDeNeve.ts`). Elas ficam inteiras uns 14 s e somem nos 22 seguintes,
  como os riscos dos patins no gelo.
  - O chão é perguntado por um raio para baixo, e a resposta fica guardada por quadradinho de 25 cm. A neve fofa
    marca inteira e o polvilho grosso (a trilha de terra) marca pela metade. O caminho varrido, a água, o gelo e o
    deque não marcam.
  - O kit é a `PegadasNaNeve` (`core/shaders.ts`): o toon de sempre, com a sombra recebida, e um lote por jeito de
    pé numa fila que dá a volta. O quanto falta de cada pegada é conta do shader.
- **O bafo.** De 2 a 3,5 s sai uma fumacinha da boca de cada um, da dupla e da turma. Andando, sai mais seguida e
  mais forte.
  - A boca da dupla sai de `g.cabecaDe`. A do bicho sai da cabeça dele (`Bicho.cabecaDoBicho`), achada uma vez: o
    Cookie solta pela tromba.
  - O kit é a `NuvemDeParticulas`: bolotas viradas para a câmera, com a beirada um degrau azulada (bafo branco em
    neve branca sumia). Uma malha só, a mesma do pó do galho. Colada no olho de uma câmera de cena ela some, e
    montados (a cabine da roda, na primeira pessoa) os dois não soltam bafo.
- **A neve do galho.** Passar rente a uma árvore, ou esbarrar num poste, derruba um punhado de pó de neve com o
  "pof".
  - Só cai em quem entra ANDANDO, solto (`g.andandoLivre`: sem cena travada, sem estar montado), e nunca numa fala.
  - O sorteio: metade das vezes, com 60 s de espera por galho e 15 s entre duas quedas no lugar inteiro (é "às
    vezes", e não a cada árvore). Os testes que medem pose desligam com `?semNeveDoGalho`.
  - Em 40% das quedas a neve cai na cabeça de quem passou. O montinho pousa no cocuruto (`g.cocurutoDe`, com o
    cabelo e o chapéu: o cachinho do Ari sobe bem acima do crânio) e fica um instante. Depois a pessoa se sacode
    (`g.sacudirNeve`, a cabeça indo de um lado para o outro, com o "brrr") e o par dá o pulinho de rir.

O peso é +3 desenhos por quadro (as duas malhas de pegada e a de bolinhas; os montinhos só enquanto caem) e +2 mil
triângulos. Teste: `scripts/natalVidaNaNeve.mjs`.

### 5.7 O fim do Natal: a última noite e a foto dos dois (FEITO, 2026-12-09)

O Renan pediu o final assim (2026-12-09): a mensagem do cartão é LITERAL — "Feliz Natal bebito, nosso primeiro
natal juntos e o primeiro de muitos, te amo princeso 💗" —; "no final final mesmo pode ser uma foto de nós 2 com as
roupas de natal e confortáveis em casa"; "depois que dormimos no dia 25, o parque voltaria ao normal"; e "ainda não
passamos um Natal juntos" (por isso as falas da noite só lembram o dia do jogo, sem inventar tradição). Mora em
`eventos/natal/fimDoNatal.ts`.

- **O gatilho.** As seis coisas da listinha do dia 25 feitas (`diaDeNatalCompleto`, em `proximoPasso.ts`) E a
  FOTO DA TURMA na árvore tirada (§5.8, `fotoNaArvoreFeita`): no fim dela, quem acompanha chama ("Que dia… Bora pra
  casa? A última noite de Natal é nossa, no sofá."), e o lembrete do diário vira "Natal: a última noite".
- **A casa de noite.** A sala e o quarto anoitecem (a mesma noite da meia-noite, `anoitecerEmCasa`) com a canção de
  sininhos, e o sofá oferece "🎄 A última noite de Natal".
- **A cena no sofá.** Por baixo da tela escura, os dois vestem a roupa de Natal do Papita SEM as botinas (em casa) e
  ganham a MANTA NO COLO (`mantaNoColo` em `world/natal/enfeitesDaCeia.ts`: a manta xadrez da ceia, por cima das
  pernas esticadas e dos pés, caindo na frente do sofá). Eles lembram do dia, o Renan apoia o celular na TV, "Três,
  dois, um…", "Xiiis!", e a FOTO é a tela de verdade daquele quadro (`g.fotografarATela`, um `toDataURL` logo depois
  do desenho), com o flash.
- **O cartão.** Abre no quadro (`g.lerCarta`): o papel creme com filete e azevinho, a polaroid 4 por 3 (o recorte do
  meio da tela; no celular em pé, a largura inteira) com a data, a mensagem do Renan na letra dele (a Kalam, a mesma
  do Bebito book) e a neve caindo devagar. A foto NÃO vai para o save (é grande, e o save vai para a nuvem): fica uma
  cópia pequena só no aparelho. Desde 2026-12-23 o cartão se relê no quadro de memórias, e o Ari reage a ele (§5.17).
- **O fim.** Depois da foto, a cama do quarto vira "🌙 Dormir: o fim do Natal" (com a pergunta antes, porque não volta
  atrás). Os dois deitam, "Boa noite, princeso.", o abajur apaga, e só por baixo da cortina do sono é marcado o fim
  (`FIM_DO_NATAL`). Eles acordam no dia 26 com a roupa de antes da última noite, ganham a memória "Nosso primeiro
  Natal" e o aviso "Fim do especial de Natal".
- **Depois do fim.** Tudo que pergunta pelo Natal passa por `natalAtivo(g)` (`eventos/Natal.ts`): sem o fim, é a
  chave de sempre; com ele, o Villa-Lobos, o clube, o quintal, a ceia, os presentes e os lembretes voltam ao jogo de
  sempre. A CASA também volta ao normal ("depois do fim de tudo a casa volta ao normal, mas as decorações de natal
  aparecem como opções de decoração no jardim", o Renan, 2026-12-09): a sala só monta o Natal com `natalAtivo`
  (`eventos/natal/naSala.ts`), e na manhã do dia 26 os enfeites da casa vão para o BAÚ DA GARAGEM, um de cada
  (`guardarOsEnfeitesDeNatal`, `eventos/quintal.ts`; também na frente da casa, para o save que acabou antes). São oito
  peças, não estão à venda no Papita (`naLoja: false`), de graça (escolha minha), e se põem pelas ferramentas de
  sempre (`world/natal/enfeitesDeNatalNoQuintal.ts`): a árvore da sala, inteira e piscando colorida; o
  bico-de-papagaio (rega-se); a casinha de biscoito e o centro de mesa com as velas acesas, em cima do muro; a meia e
  a guirlanda, na parede; o pisca-pisca e o festão (com o pisca enrolado), de ponta a ponta. As memórias e os
  figurinos ganhos ficam.
- **A foto pintada no quadro** (pedido do Renan: "faça muito bem feito e detalhado e fofo"): a foto de verdade não
  vai para o save, então a mesma cena vira uma MEMÓRIA PINTADA no quadro do quarto (`eventos/natal/nossaFotoDeNatal.ts`,
  trava `FOTO_DOS_DOIS`): a sala de noite com o pisca, a janela com o luar e a neve, a árvore piscando, o sofá
  vermelho, o Ari de touquinha encostado no ombro do Renan de galhinhos de rena, a manta xadrez com o Pelusa dormindo,
  a caneca de chocolate fumegando, os biscoitos e o leite, a data no canto e o flash. O título e a legenda são meus
  (a perguntar ao Renan).
- **Atalhos de teste:** `?natal&ate=noite25` (o dia 25 feito, a última noite à espera) e `?natal&ate=fim` (o Natal
  acabado). Teste: `scripts/natalFinal.mjs`.

### 5.8 A foto da turma na árvore grande, de noite (FEITO, 2026-12-10)

O Renan pediu (2026-12-09): "Uma foto com todos juntos em volta da árvore seria muito fofo", e "quando todos se
juntarem para foto já vai ser de noite para vermos os pisca pisca" (então, sem cena de pôr do sol). E, vendo a
primeira versão, "gostaria que o ângulo da foto fosse tirado um pouco mais de cima" (2026-12-10). Mora em
`eventos/natal/fotoNaArvore.ts`, montada pelo `noParque.ts`; a câmera no tripé é `world/natal/cameraNoTripe.ts`.

- **A noite cai sozinha.** Com as seis coisas da listinha feitas, assim que a dupla fica livre (fora da guerra e de
  qualquer cena: o show e a pedra viva travam a dupla), o
  céu de inverno passa pelo crepúsculo até a noite em 6 s (`momentoNaFila`, `NOITE_NO_PARQUE`: o mesmo azul da ceia
  com o luar), os postes acendem e a árvore fica só pisca-pisca. Recarregar com o dia feito já abre de noite. Quem
  acompanha comenta ("Tudo feito!…", "Olha o céu… Já tá anoitecendo. E acenderam todos os pisca-piscas!", "A
  Valentina tá chamando todo mundo pra árvore: uma foto da turma inteira!"), o lembrete vira "📸 Natal: a foto da
  turma", e o TRIPÉ aparece na alameda, com a Valentina e o Pietro do lado.
- **O tripé** (`cameraNoTripe`): a câmera antiga do Pietro (a da polaroid da limusine) num tripé de madeira de pernas
  torneadas, com as braçadeiras e as ponteiras de latão, a COLUNA DO MEIO ESTICADA (dois gomos de latão: a lente a
  2,6 m, a foto tirada um pouco de cima), o disparador de PERA de borracha pendurado no cabo, um laço vermelho com
  azevinho numa perna e a luzinha do timer, que pisca cada vez mais depressa até o clique.
- **A foto é tirada da ALAMEDA** (de `+Z` para a árvore): os bancos e os postes ficam dos lados, a linha da lente
  fica livre, e a roda gigante acesa aparece atrás da árvore. A primeira versão, do lado da câmera isométrica, tinha um
  banco e um poste na frente da turma.
- **A arrumação.** Tela escura, e todo mundo vem: a turma do dia 25 e os moradores do parque (o Mano, o Cookie, a
  Estella e o Jean-Luc quando já conhecido, pela trava da festa do campeão). Cada um é MEDIDO (altura e largura) e
  vai para uma de três fileiras em arco na frente do canteiro: os mais altos atrás e nas pontas (a Gina e o Cookie),
  os baixinhos na frente, e a dupla BEM NO MEIO da fileira da frente; o Pietro fica com a ponta. O tripé recua até
  caber todo mundo e a estrela no quadro (o celular em pé pede mais). A Valentina arruma ("Todo mundo na frente da
  árvore! Os mais altos atrás, os baixinhos na frente."; a Gina e o Cookie respondem; "Ari e Renan no meio, bem na
  frente. É o primeiro Natal de vocês!") e vai para o lugar dela.
- **O timer.** A tomada por cima do ombro do tripé; o Pietro: "Câmera no tripé, flash carregado… Timer de dez
  segundos. Lá vou eu!", a luzinha pisca e ele CORRE para a ponta. A câmera desliza para a LENTE: "Todo mundo
  pertinho… Olhem pra câmera!", o leque aberto, a pose da Valentina, o six seven do Gatito, os acenos, "Xiiis!" de
  todo mundo, e a foto é a TELA DE VERDADE (`g.fotografarATela`) com o flash.
- **O cartão.** Abre no quadro: o papel azul-noite com flocos e estrelinhas, a polaroid grande e torta com dois
  pedaços de fita, "A turma toda 🎄" e "Villa-Lobos · 25/12/2026" na letra Kalam, e "Feliz Natal!" embaixo. Vira a
  memória "A foto da turma" (o título, a legenda e as falas de depois são meus, a perguntar ao Renan). Depois o Noel
  ("Ho, ho, ho! Essa vai pendurada no bar de sucos."), a Valentina ("E na capa da revista dos Gatitos. Feliz Natal,
  turma!") e quem acompanha chama para casa (§5.7). Todo mundo volta para onde estava, e o tripé é guardado.
- **Atalho de teste:** `?natal&ate=foto` (a listinha feita, a foto à espera; o `ate=noite25` já vem com a foto
  tirada). Teste: `scripts/natalFoto.mjs` (`SO=noite|foto|depois`).
- **A luz quente na neve** (`eventos/natal/luzDaNoiteNoParque.ts`, 2026-12-12, pedido do Renan de olhar a
  iluminação): de noite a neve ficava clara e azulada por igual, e os postes, as lanternas da beira e a árvore não
  clareavam nada. Agora cada um pinta a neve embaixo dele (o poste numa poça larga, a lanterna numa pequena e
  tremulando, a árvore numa roda dourada em volta do pé), acompanhando a virada do céu. Na neve a luz que SOMA
  (`luzNoChao`) estourava em branco; a nova `tintaDeLuz` (`core/materials.ts`) MULTIPLICA a neve pela cor (a neve
  amarelada), e uma `luzNoChao` fraca por cima dá o brilho no caminho escuro. Seis lotes (`InstancedMesh`): +6
  desenhos por quadro no máximo, só de noite. O `natalFoto.mjs` confere apagada de dia e acesa de noite.

### 5.9 Os presentinhos do parque e as decorações do quintal (FEITO, 2026-12-10)

O Renan pediu (2026-12-10): "alguns presentinhos espalhados pelo mapa que quando interagíssemos com eles, alguma
decoração apareceria e ganharíamos 30 moedas. E essas decorações vão para a lista de decorações que conseguimos colocar
no quintal", com "globos de neve grandes, quebra-nozes", "modelos bem detalhados e bem feitos". A moeda do jogo é o
real: as 30 moedas são **R$ 30** na carteira do casal. Mora em `eventos/natal/presentinhosDoParque.ts`, montado pelo
`noParque.ts` desde a PRIMEIRA NEVE (junto da árvore grande e dos enfeites da beira) até o fim do Natal; a caixa é
`world/natal/presentinhoDoParque.ts` e as decorações, `world/natal/decoracoesDeNatal.ts`.

- **As seis caixas** ficam na neve, longe das conversas, do campinho, da alameda da foto e de trás das peças altas: na
  beira do lago (perto do trapiche), entre a pista de patins e a roda, na frente da boutique, entre a praça de gelo e o
  ponto de ônibus,
  no caminho da clareira e atrás do Cookie. São maiores que os presentes de enfeite da beira (46 cm) e de PAPEL
  ESTAMPADO em canvas (listras de bengala, bolinhas, corações, flocos, estrelas, xadrez), com a fita de cetim, o laço de
  duas alças e pontas em V, a etiqueta de pinheirinho, neve na tampa e o BRILHO (o halo dourado pulsando e quatro
  estrelinhas girando em lote). Na primeira visita com neve, um aviso: "Tem presentinhos escondidos pelo parque nevado.
  Achem os seis!".
- **Abrir** ("Abrir o presentinho" 🎁): a dupla vai para trás da caixa (um de cada lado), a câmera de cena desliza num
  arco até ela de três-quartos (do primeiro lado sem árvore nem poste no caminho — o zoom da isométrica não servia: a
  zona da roda gigante manda nele), a tampa voa e cai torta na neve, e a DECORAÇÃO sobe de dentro da caixa girando, já
  se mexendo. O toast "<nome> foi para o baú do quintal", "+R$ 30 · presentinho N de 6", e quem acompanha comenta (uma
  fala por decoração, minha, a perguntar ao Renan). A caixa e a decoração encolhem e somem, e a isométrica volta.
- **O que vale é gravado ANTES da animação** (a flag `natal:2026:presentinho:<n>`, a decoração no baú com `posta: null`
  e os reais): fechar a página no meio não perde nada nem paga duas vezes.
- **Os seis abertos:** "Achamos os seis! O quintal vai ficar o mais enfeitado da rua." e a memória "Presentinhos na
  neve" (título e legenda meus, a perguntar).
- **O que sobrar fechado no fim do Natal** vai para o baú do mesmo jeito, sem os reais (junto dos enfeites da casa, em
  `guardarOsEnfeitesDeNatal`): ninguém perde decoração por não ter achado a caixa.
- **As decorações** (`DECORACOES_DOS_PRESENTINHOS`, fichas do quintal fora da loja do Papita, `naLoja: false`):
  - dois **GLOBOS DE NEVE GRANDES** (92 cm): a base de mogno torneada com o veio, os pezinhos e os anéis de latão, a
    plaquinha curva ("Feliz Natal" e "Villa-Lobos"), a chave de dar corda girando atrás, o vidro com o reflexo pintado,
    e a neve (120 flocos em lote) rodando dentro; num, a casinha vermelha de janelas acesas com os pinheiros, o boneco
    de neve e o poste; no outro, a RODA GIGANTE do parque em miniatura, girando, com as cabines penduradas e as
    lâmpadas;
  - dois **QUEBRA-NOZES** (1,24 e 1,38 m): o soldado (barretina com penacho, alamares dourados, sabre) e o rei (coroa
    de pontas com pérolas e joias, capa de veludo com gola de arminho, cetro), com a casaca torneada, as dragonas de
    franja, o bigode, a barba em lote e o QUEIXO que abre e fecha;
  - a **PIRÂMIDE DE NATAL** de seis colunas torneadas, com as velas acesas (a chama tremendo e o halo), a hélice de
    pás de pinho em cima e o carrossel de três andares (pinheirinhos, casinha, bonecos de neve, soldadinhos, presentes)
    girando;
  - a **ESTRELA DE PAPEL** pendurada (encaixe `pendurado`: no beiral ou no pergolado), de 25 pontas com as pontinhas
    vermelhas e a luz por dentro, girando devagar.
- **Peso:** a caixa passa pela `fundir()` (a tampa e o laço são grupos com nome): +15 desenhos e ~2 mil triângulos na
  vista dela (antes da junção, +24). No quintal, as seis postas: 244 → 422 desenhos e +113 mil triângulos na vista de
  longe (o decorador já as funde, e o que mexe continua mexendo — medido no teste).
- **Se der erro no meio** da abertura, a dupla não fica presa: a câmera, o parceiro e o controle voltam num `finally`.
- **Um save que acabou o Natal antes disto existir** também recebe as seis no baú (`guardarOsEnfeitesDeNatal` chama
  `decoracoesDosPresentinhosFechados` antes da trava dos enfeites da casa).
- **Teste:** `scripts/natalPresentinhos.mjs` (`SO=sem|parque|abrir|fim|quintal`).

### 5.10 Os presentes dourados: o carrossel e o trenó (FEITO, 2026-12-11)

O Renan pediu (2026-12-11): "faça o trenó e o carrossel de cavalinhos maiores e animação do presentinho deles são
diferentes, como se fossem presentes de uma raridade maior. E novamente deixe os modelos deles extremamente detalhados
e bonitos". Dois PRESENTES DOURADOS a mais no parque nevado, no mesmo `eventos/natal/presentinhosDoParque.ts`
(`PRESENTES_DOURADOS`), com a caixa rara em `world/natal/presenteDourado.ts` e as duas peças em
`world/natal/decoracoesRaras.ts` (`DECORACOES_RARAS`, fichas do quintal fora da loja, como as dos presentinhos).

- **A caixa dourada** (66 cm, contra os 46 dos presentinhos): ROXO-REAL com o DAMASCO DE OURO pintado em canvas (a
  treliça em losango, a chama com as volutas no meio de cada losango, as estrelinhas e as contas; o UV lido na posição,
  para o ornamento sair do mesmo tamanho na parede e na aba da tampa), a fita de cetim larga, o LAÇO DE ROSETA de fita
  de verdade (21 alças em gota, em três andares, de dois lados) com as duas pontas em V caindo pelas paredes, a
  etiqueta de estrela no cordão, e uma AURA que os de papel não têm: os raios de luz girando devagar, a coluna de
  faíscas subindo em espiral, as estrelinhas em volta do laço, o halo e a poça dourada. Duas, em campos abertos na
  neve: entre a boutique e a roda gigante (o carrossel) e no campo da praça de gelo (o trenó). Na primeira visita com
  neve, depois do aviso dos seis: "E dois presentes DOURADOS, maiores que os outros, brilhando na neve…".
- **Abrir** ("Abrir o presente dourado" ✨) é outra cena: a dupla fica mais para trás e mais aberta (a peça tem quase
  dois metros), a câmera desliza até a caixa, e ela TREME cada vez mais e PULA duas vezes (achata antes, estica no ar,
  achata ao cair); ESTOURA: a tampa voa alto girando e pousa ATRÁS da peça (na frente, tapava a vitrine), as QUATRO
  PAREDES caem para fora como pétalas, quicando, uma depois da outra, mostrando o FORRO dourado (o friso duplo, os
  raios e a estrela), o confete sobe e cai na neve, os raios explodem. A peça sai do fundo pequenininha e cresce
  girando uma volta e um quarto, passando um tiquinho do tamanho, enquanto a câmera recua até caber ela INTEIRA na
  lente (a distância sai da medida da peça e das duas lentes: no celular em pé, é a largura que manda), e fica
  FLUTUANDO, dando voltas devagar, já se mexendo, com a câmera girando um pouco em volta, até o fim da conversa. Depois
  sobe girando e some (já está no baú), a caixa encolhe, a aura apaga e a isométrica volta.
- **As mesmas regras dos presentinhos:** R$ 30 cada ("+R$ 30 · presente dourado N de 2"), a decoração no baú com
  `posta: null`, tudo gravado ANTES da animação (a flag `natal:2026:presente-dourado:<n>`), o `finally` que solta a
  dupla, e o que sobrar fechado no fim do Natal vai para o baú sem os reais — também num save que acabou o Natal antes
  de os dourados existirem (cada um tem a sua flag). Os dois abertos: "Os dois dourados! Um carrossel e um trenó no
  quintal… a rua inteira vai querer ver." e a memória "Os presentes dourados" (as falas e a memória são minhas,
  provisórias, a perguntar ao Renan). A memória dos seis continua sendo só dos seis.
- **O CARROSSEL DE CAVALINHOS** (1,64 m de roda, 1,69 m de alto): o estrado com a saia de painéis pintados, o
  assoalho encerado, a coluna de espelhos, as seis barras de latão torcido, a marquise de medalhões, o babado
  recortado, o festão com os laços e os guizos, a cobertura de doze gomos com a neve escorrendo e a estrela no topo.
  Gira, e os SEIS CAVALINHOS (um tubo de seção elíptica ao longo de uma curva: o corpo, o pescoço arqueado, a cabeça, as
  pernas dobradas) sobem e descem nas barras, cada um do seu jeito, com a pelagem, a crina, a sela e a manta por cópia;
  as lâmpadas correm em volta, como num parque.
- **O TRENÓ DO PAPAI NOEL** (1,8 m de comprido, 1,13 m de alto): as laterais de laca vermelha recortadas num
  cisne, com a moldura e a filigrana de ouro pintadas e o friso de contas em relevo, os rolos com as volutas, os patins
  de ouro enrolando na frente, o banco e o encosto de VELUDO VERDE CAPITONÊ (os botões de ouro afundando o estofado em
  losango), a manta xadrez largada por cima da lateral com a franja, o saco de estopa cheio de presentes, o azevinho
  com o laço, os guizos na correia que sacodem, as duas LANTERNAS de carruagem acesas que balançam e as faíscas de ouro
  subindo dos patins.
- **Peso:** a caixa dourada passa pela `fundir()` (a tampa, as quatro paredes e o laço são grupos com nome, e o confete só desenha depois do estouro): +25 desenhos e ~5,3 mil triângulos na vista dela.
  No quintal, postas e fundidas pelo decorador: o carrossel +22 desenhos e ~85 mil triângulos, o trenó +27 desenhos e ~60 mil (o que mexe continua mexendo — medido no teste). São as duas peças mais detalhadas do jogo, de propósito
  (o pedido foi bonito antes de leve): o que é desenho é PINTADO num atlas de canvas por peça (um material só), o que
  se repete é lote (os seis cavalos são seis desenhos), e nada de luz de verdade.
- **Teste:** `scripts/natalPresentinhos.mjs` (`SO=dourado` a abertura fase por fase, a peça inteira na lente, a tampa
  atrás; `parque`, `fim` e `quintal` contam os dourados também).

### 5.11 O lago congelado do dia 25 (partes 1 e 2 FEITAS, 2026-12-14)

Ideia do Renan (2026-12-14): "e se no dia 25 o lago estivesse congelado e tivesse algum evento relacionado com
patinação no lago". Ele escolheu o SHOW ENGRAÇADO (os bichos descobrindo o gelo) e depois a DANÇA A DOIS NO GELO com as
notas da turma, como EXTRA (fora da listinha do dia 25, no começo; desde 2026-12-16 o SHOW está na listinha como "A
apresentação no lago", §1.6 — a dança continua extra).
Em três partes, uma de cada vez: (1) o lago congelado, (2) o show, (3) a dança.

**Parte 1 — o lago congelado (FEITA).** Só no dia 25 (`lagoCongelado(g)` em `eventos/Natal.ts`: o dia de Natal com o
Natal ativo; antes dele a água é a de sempre, mesmo nevando, e no fim do Natal ela volta):

- **O gelo é um material NOVO na MESMA malha da água** (`GeloDoLago` em `core/shaders.ts`; o programa da água de todo
  dia fica intacto). O contorno é o da água (a mesma `FormaDoLago`), então a margem torta e a borda com a grama caem
  nos mesmos lugares; o que era areia é neve, com o barranquinho sombreado rente ao gelo. Do gelo do rinque do Mano: o
  detalhe em coordenada de mundo, a FUNDURA (o de dentro lido deslocado pela câmera, mais forte no meio, onde o gelo é
  limpo e escuro), o cintilar na cor do sol e os RISCOS dos patins numa tela própria. Do lago: as quatro faixas de
  fundura em degrau (`P.geloDoLagoRaso` … `P.geloDoLagoMaisFundo`). E do inverno: a neve varrida pelo vento em
  línguas finas por cima do gelo (mais perto da beira) e a geada da beira.
- **Anda-se em cima:** o anel de 72 colisores da beira não entra no dia; a cerca do trapiche continua (o deque tem o
  `g.relevo`), e o tronco e o taboal ganham colisor (no gelo a dupla chega neles). As pedras da beira avançam um palmo
  sobre o gelo, como antes avançavam sobre a areia.
- **Escorrega como o rinque:** o mesmo `g.setEscorregadio` do rinque, num lugar só ("rinque OU lago", em "O GELO
  ESCORREGA" de `scenes/villaLobos.ts`); de patins (os da loja), o gelo do LAGO ganha os riscos (o do rinque não). A
  primeira volta de patins (a conversa e a memória do rinque do Mano) só dispara no rinque.
- **O que só faz sentido com água fica parado no dia:** quicar pedrinha, a ponta do trapiche (o pé na água e a
  moedinha), tocar com o mouse, o peixe pulando e o mergulho dos patos (que andam desconfiados no gelo). Os
  tigres-d'água hibernam (como de verdade), e as libélulas e as ninféias se recolhem. Nada disso sorteia: fora do dia
  25 o parque nasce igual (o `w.range` anda igual).
- **Peso** (`?natal&ate=dia`, a vista do lago inteiro, de perto e do cruzamento): 923 → 839, 564 → 494 e 704 → 704
  desenhos (o gelo é a mesma malha, e os bichos de verão saem).
- **Teste:** `scripts/natalLago.mjs` (`SO=sem`: sem o `?natal`, antes do dia 25 e depois do Natal, a água de sempre;
  `SO=gelo`: o gelo, o lago andável varrido ponto a ponto, a cerca do trapiche, o escorregar no lago, na neve e no
  rinque, os riscos no gelo certo, a primeira volta do rinque fora do lago, o peso e as fotos).

**Parte 2 — o show do Jean-Luc no gelo (FEITA, 2026-12-14).** O pedido do Renan: "o show engraçado mas … não usasse
o capy ou outro personagem que ja tem uma cena engraçada no evento. Pode fazer uma cena do Jean-Luc engraçada, e todo o
show pode ser mais extenso, com holofotes em volta da pista." Então: o Jean-Luc é a estrela, os patos do lago são o
corpo de baile, e a turma (sem o Capy e o Noel, que já têm a chegada de moto e a entrada pela árvore) é a plateia.
Tudo em `eventos/natal/showNoGelo.ts`; as peças em `world/natal/palcoDoGelo.ts`.

- **O palco, o dia inteiro do dia 25:** um CAMAROTE na ponta do trapiche (uma namoradeira de veludo vermelho com
  frisos dourados e a plaquinha "Réservé"), OITO HOLOFOTES de teatro em tripés em volta do lago (menos do lado da
  plateia), ligados por um cabo que dá a volta na beira. O holofote é uma peça de verdade: lata com aletas, aba,
  lente, a cabeça que gira e inclina (`HolofoteDoShow.mirar`), o feixe em cone aditivo (`feixeDeLuz` em
  `core/materials.ts`) e a POÇA de luz pintada no gelo (`pocaDeHolofote`: uma que tinge e uma que soma) — luz
  pintada, nenhuma luz de verdade. Nada disso fica em cima do gelo, de colisor ou de interação.
- **O prompt:** "Sentar no camarote" (⛸️) na ponta do trapiche. Na primeira vez os dois leem a plaquinha; depois a
  pergunta ("Sentar e ver o show?" / "Ver o show no gelo de novo?"). Não entra na listinha do dia 25 e não aparece
  enquanto o céu está mudando (a noite da foto da turma caindo). Fecha com a memória "O show no gelo".
- **O show (~79 s, num relógio de cena próprio, com câmera de cena em ~30 planos):**
  0. as luzes do parque caem, os oito holofotes acendem um a um tremendo e varrem o gelo, juntam no meio… e nada;
     TOC, TOC, TOC debaixo do gelo, a rachadura cresce, e o Jean-Luc ESTOURA o gelo (os cacos voando), olha em
     volta, pula para fora, se sacode de pato molhado e abre as asas: "Mesdames et messieurs… bonsoir!";
  1. LE CYGNE: a volta no lago com a remada dos patins, os riscos no gelo e a neve levantando, o arabesco (com o
     flash do Pietro na plateia) e a pirueta que acelera até virar borrão e PARA… de costas para a plateia. Ele olha
     por cima do ombro e volta em quatro pulinhos sem graça;
  2. LE CORPS DE BALLET: o assobio, e a pata e três patinhos deslizam em fila atrás dele, copiando cada gesto em
     cânone; o quarto patinho ficou girando como pião longe dali, volta disparado e bate na fila — DOMINÓ de patos,
     todos de bico no gelo, o Jean-Luc por último; o olhar feio para o atrasado, e o "tchan!" mesmo assim;
  3. LE QUADRUPLE: os patos viram plateia, o rufar, a volta grande para pegar velocidade, o salto de quatro voltas e
     meia em CÂMERA LENTA, o pouso perfeito… e o gorro, que voou no salto, cai na cabeça do patinho atrasado (grande
     demais: tapa os olhos). A reverência;
  4. a reverência escorrega e ele vai DE BARRIGA pelo gelo inteiro até os pés dos dois no camarote: "…C'était
     prévu." O patinho devolve o gorro (o gorro voa de volta para a cabeça dele);
  5. o FINAL: os holofotes trocam para as cores (rosa, azul, dourado), a volta de todos, a pose com os patos em V, a
     mesura e a plateia aplaudindo (as falas do Gatito, da Valentina e da Tia Liz).
- **Música e som:** três climas no `audio/musica.ts` (`show-no-gelo`, o balé de caixinha; `show-no-gelo-suspense`,
  o rufar antes do quádruplo; `show-no-gelo-final`, a festa das luzes coloridas) e dois sons novos
  (`aplausos`, a plateia batendo palmas, e `rufar`, o rulo de caixa que cresce e o prato).
- **Tudo volta como estava** (no `finally`): o Jean-Luc (emprestado: quem ainda não o conheceu continua sem conhecer,
  ele volta para debaixo d'água), o gorro na cabeça dele, os patos (a pausa `pausaDosPatos` no laço do lago), a
  turma, a corrida do Flynn e do Rocco, os holofotes apagados, a luz e a música; os dois de pé no trapiche.
- **Peso** (`?natal&ate=dia`, a isométrica parada no camarote, com e sem as peças do palco): 957 → 999 desenhos e
  412 → 440 mil triângulos no computador; 512 → 524 desenhos no celular em pé. O que só existe no show (o buraco,
  as poças, o feixe, as partículas) fica escondido fora dele.
- **Teste:** `scripts/natalShow.mjs` (`SO=sem|palco|show|kits`; `MARCOS=C_RACHA,C_SALTO…` fotografa só alguns momentos;
  `VEZES=4` acelera).

**Os prêmios do Jean-Luc: um kit de cada coisa do dia 25** (2026-12-15, pedido do Renan: "mais roupas de natal como
premios … depois da apresentação do Jean-Luc"; e em 2026-12-18: "fica meio chato ter que assistir ao show 3 vezes",
"cada kit vem de uma coisa diferente"). Eram um kit por show assistido; hoje são três coisas diferentes
(`KIT_DO_SHOW`, `KIT_DA_DANCA`, `KIT_DO_CHOCOLATE` em `eventos/natal/showNoGelo.ts`), cada um com a SUA flag — a de
antes, e não a memória: quem já ganhou não ganha de novo, e quem não ganhou ganha na próxima vez que fizer aquilo:

- o **show** dá o quebra-nozes (no fim, depois do "E a gente de camarote");
- a **dança dos dois no gelo** dá o cisne de inverno — a Valentina, jurada, entrega por ele (`dancaNoGelo.ts`);
- o **chocolate quente com o Jean-Luc** dá o inverno em Paris (`eventos/natal/chocolateComOJeanLuc.ts`), como o
  Renan escreveu: "ele estaria sentado descansando depois do show dele no banco do lado da mesa de ping pong e
  chamaria a gente pra sentar com ele, daí o Walter passaria trazendo uns chocolates quentes para nós 3". No fim do
  show ele convida ("passem no banco do ping pong"); depois, descansa no BANCO DA ARENA DE PING PONG
  (em pé no assento: pato sentado vira uma bola sem silhueta), e quando a dupla passa a uns 8 m ele pula e
  chama, no balão: "Mes amis! Ici!". O "☕ Sentar com o Jean-Luc" (no lugar do "Sentar no banco" de sempre, enquanto
  ele está ali) senta os dois um de cada lado dele, e a cena anda no relógio do jogo, com a câmera deslizando entre
  sete tomadas (`banco`, `chama`, `walter`, `servindo`, `paris`, `bigode`, `kit`): a conversa do "quíntuplo"; o
  "WALTEEER! Trois chocolats chauds"; o WALTER atravessando o corredor da arena com as três canecas na bandeja,
  latindo, com a câmera rente ao chão acompanhando e a mesura de garçom ao servir (ele só late — o Renan traduz);
  as canecas nas mãos dos três (a dele no lugar da raquete); a história de Paris de perto; o gole e o BIGODE DE
  CHANTILLY no bico ("Non. É um bigode de inverno. Muito chique em Paris."); e o kit, com a memória "Chocolate à la
  parisienne". UM JEAN-LUC SÓ NA TELA: o do banco é uma cópia (como o fiscal da ceia), e enquanto ele espera o
  morador do parque some e a conversa de sempre dele fica desligada; ele não espera durante o show, a foto da turma
  nem uma partida na mesa de ping pong (a trava dos moradores), e a foto o leva mesmo escondido. Depois do kit tudo
  volta: o Walter ao lugar dele, as mãos vazias, o banco de sempre. (Antes, 2026-12-18 de manhã, era uma mesinha na
  beira do lago; o Renan pediu o banco do ping pong e o Walter.) As falas são minhas (provisórias).

O primeiro é o **kit
quebra-nozes** (`KIT_QUEBRA_NOZES`, flag `natal:2026:kit-quebra-nozes`; as peças em `world/natal/roupasDeInverno.ts`):
a barretina preta com o penacho fofo, a estrela e a roseta; a jaqueta de gala com os alamares, as dragonas, o cinto
e a fivela; a calça branca de listra (que entra no cano da bota); as botas pretas com o aro e a borla dourados; e as
luvas brancas de punho largo — em duas versões que combinam (a jaqueta VERMELHA e a AZUL-REAL, a listra da calça
na cor da jaqueta; a barretina com a roseta de cada cor). É fantasia (filtro 🎃; desde 2026-12-15 se pinta no ateliê: a cor da jaqueta e o dourado).

Os outros dois foram FEITOS em 2026-12-16 (pedido do Renan: "crie os kits de prêmio do show!"), com as descrições que
ele escolheu; as peças moram em `world/natal/roupasDoShow.ts`:

- o **kit cisne de inverno** (`KIT_CISNE_DE_INVERNO`, flag `natal:2026:kit-cisne-de-inverno`; fantasia, filtro 🎃) —
  "o cisne do show, como o kit de boneco de neve: capuz branco com bico e olhinho, asinhas nas costas, tutu de penas
  fofas e patins de gala prateados". Em duas versões que combinam: o CISNE BRANCO (bico laranja, a ponta da asa
  cinza-gelo) e o CISNE NEGRO (bico vermelho, a ponta da asa branca, como o cisne negro de verdade). O capuz é de
  bichinho inteiro: esconde o cabelo (`cobreCabelo` — por cima da juba do Ari ele virava um guarda-chuva), abraça a
  cabeça e enquadra o rosto com uma BOA DE PLUMAS (`boaFofa`; as penas soltas na beira liam como dentinhos), com o
  bico de calombo preto, os olhinhos de aro prateado e o topete. O vestido é o corpete de plumagem em escama com a gola
  de penas, o cós de cristal e o TUTU (a saia viva de plumagem e duas de tule, e três voltas de PENAS em lote caindo do
  cós), com o punho de plumas no pulso. As asinhas são de três fileiras de penas em lote (as rêmiges na cor do
  detalhe) e batem como as do morceguinho. A meia-calça de bailarina (branca e preta) tem os cristaizinhos na costura.
  E os "patins de gala prateados" são as BOTINHAS DE GALA prateadas, de patinação, com a gola de plumas e o cadarço
  cruzado — SEM a lâmina: o pé da roupa pisa no chão do rig, e a lâmina furaria o chão; no gelo, o jogo já calça os
  patins de gelo de verdade;
- o **inverno em Paris** (`KIT_INVERNO_EM_PARIS`, flag `natal:2026:kit-inverno-em-paris`; ROUPA, fora do 🎃) — "o estilo
  do Jean-Luc: boina vermelha com raminho de azevinho, cachecol listrado azul, branco e vermelho com floquinhos,
  casaco trench creme e luvas sem dedos". A boina e as luvas em VERMELHO e em MARINHO (as versões que combinam); o
  trench (o da boutique, em creme, com o broche da torre Eiffel na lapela) e o cachecol (duas voltas por cima do que
  estiver por baixo, `m.porBaixo`, e as duas pontas com franja nas três cores) são um só para os dois.

Tudo se pinta no ateliê. As falas da entrega são minhas (provisórias). O teste (`natalShow.mjs SO=show`) confere o
quebra-nozes nos dois guarda-roupas e a fala depois do "camarote"; o `SO=kits` assiste a três shows seguidos com o
quebra-nozes já ganho (o cisne, depois Paris, depois nada). As peças são fotografadas pelo `fantasias.mjs`
(`FANTASIA=cisne|cisneNegro|paris|parisMarinho`).

**Parte 3 — a dança a dois no gelo (FEITA, 2026-12-16).** O pedido do Renan: "animações muito fluidas, muito
bonitas. Que a câmera seja usada corretamente, que fique legal. Pode ter um momento engraçado no meio. E só é liberada
a dança depois do show do Jean-Luc no lago congelado."

- **A trava**: o "Dançar no gelo" (no meio do lago) só aparece com a memória do show; no fim do primeiro show o
  Jean-Luc passa o gelo para os dois ("o gelo é de vocês… um pas de deux no meio do lago") e um aviso diz onde.
- **A dança** (`eventos/natal/dancaNoGelo.ts`, ~73 s de relógio): os holofotes do show acendem um a um e acham os dois,
  a turma do show na beira e os patos do lago em fila no gelo, de plateia. A entrada de mãos dadas e o "Me concede essa
  dança?"; as remadas lado a lado e o port de bras; a VALSA girando de frente; a espiral; a pirueta a dois (seis
  voltas, as quatro mãos); o SALTO LANÇADO em câmera lenta — e o MOMENTO ENGRAÇADO: embalado pelo lançamento, ele gira
  de pião, faz o moinho com os braços e cai sentado, escorregando de bunda para trás (um holofote fica nele); a
  conversa ("…Isso foi de propósito"; o Rocco: "Pouso de bunda! Valeu o ingresso!"); ela volta, puxa ele e ele faz um
  "tchan" de braços para cima, com ela dando um passo para o lado e batendo palmas, apresentando ele; o avião (ela no colo, duas voltas); a voltinha por baixo do braço; o mergulho (ela vira o
  rosto para a plateia); e a reverência para a plateia, com as cores do final nos holofotes. No fim, os JURADOS (o Gatito, a Valentina e o
  Rocco, lado a lado na beira) levantam as plaquinhas de nota (`plaquinhaDeNota`, `world/natal/palcoDoGelo.ts`) — quase dez:
  9,8, 9,9 e 9,7, e o décimo que falta é sempre o tombo ("Só não foi dez pelo tombo", pedido do Renan) — e a memória
  "A valsa no gelo".
- **A coreografia é uma conta pura** (`eventos/natal/coreografiaNoGelo.ts`): o estado dos dois em cada segundo, no
  referencial do par, e as poses pelo motor novo de POSE LIVRE do rig (`characters/poseLivre.ts`,
  `CharacterRig.setPoseLivre`: tronco, cabeça, braços, pernas, a altura e o "no ar"), interpoladas por Hermite que
  não passa da chave (Fritsch–Carlson): sem tranco e sem ricochete. Uma âncora anda pela volta do lago (a distância é a
  integral da velocidade da coreografia) e os dois montam nela; o raio da volta sai de uma busca pela dança inteira
  (os dois com gelo em volta em todo segundo, longe do trapiche e a 60 cm de tudo o que tem colisor em cima do gelo —
  o tronco, a pedra grande, o taboal; hoje dá 4,1 m). As MÃOS DADAS são medidas nos corpos
  (`g.maosDadasNaCena`, `CharacterRig.darAsMaos`): os dois braços apontam para um ponto que os dois alcançam, seja qual
  for a altura de cada um. Os patins vão nos pés pela cena (`g.patinsNaCena`).
- **A câmera**, plano por plano: o lago inteiro do lado do camarote e a descida até os dois de frente; pela frente e
  por dentro da volta nas remadas; a volta em torno deles na valsa; rente ao gelo e DE CIMA no pico da pirueta; de
  lado e longe no preparo do salto e junto dela no voo; nele no tombo; por cima do ombro dela na conversa (cabe no
  celular em pé); parada no avião (girar junto deixaria o fundo rodando); e de onde a plateia olha na reverência.
  Corte seco entre planos longe um do outro, mistura só entre vizinhos. Os planos em que a coreografia VIRA os dois
  (o port de bras, a espiral, o tchan, a retomada, o avião, a voltinha e o mergulho) não são cravados: são RETRATOS
  (`retrato` em `dancaNoGelo.ts`), que no instante do marco varrem a volta inteira em torno deles e ficam com o lado em
  que os rostos olham para a câmera (de três quartos vale o mesmo que de frente) e um não fica em cima do outro na
  tela — a cabeça de cada um de conta, com a altura, a inclinação do tronco e a torção — e que cai em cima do gelo,
  sem tronco, pedra ou taboal no caminho, do começo ao fim do plano. Os planos cravados erravam: o tchan saiu de
  costas, e na espiral, no avião e na voltinha o cabelo dela tapava ele. No avião eles giram de rosto colado: a foto
  (o marco) é o instante do giro em que os dois rostos aparecem. Os jurados sentam onde nada fica entre eles e a
  câmera das notas. No CELULAR EM PÉ (`paraATela`), cada plano guarda a largura que tinha na tela deitada: a lente abre
  até 72° e, se ainda faltar, a câmera recua na mesma linha — sem isso, os planos de perto cortavam os rostos pelos
  lados.
- **O brilho, sozinho**: no pico da pirueta, no lançamento e no mergulho, o sino toca e a neve sobe em volta dos
  dois. Nasceu como tempo certo (a barrinha e o E), e o Renan pediu para tirar os "quick time events" (2026-12-18): a
  dança é só para ver.
- **A música**: a valsa `valsa-no-gelo` (`audio/musica.ts`), a primeira em 3/4 do jogo — o sequenciador ganhou a
  chave `valsa` (compasso de seis colcheias, o tum-pá-pá), com o contador de compasso próprio; os outros climas tocam
  igual. 88 bpm: o compasso dura ~2 s, o balanço da coreografia. Provisória: o Renan pode ter a valsa do casal.
- Todas as falas da dança são minhas e PROVISÓRIAS (as da dupla, as dos jurados e também a dica nova do Jean-Luc no fim do show), esperando o texto do Renan. A valsa também é provisória: foi medida no `.wav` (o compasso de 3/4 confirmado), mas ainda não ouvida por ninguém.
- Testes: `scripts/dancaNoGelo.mjs` (a coreografia sem navegador: nenhum salto em posição, giro e pose, a velocidade de
  gente, os dois nunca um dentro do outro, o salto, as mãos e os momentos) e `scripts/natalDanca.mjs` (no navegador:
  a trava, a volta no gelo e os dois corpos longe dos colisores na dança inteira, e a dança marco por marco, com foto,
  os pés no gelo, as mãos juntas, os ROSTOS NA CÂMERA medidos — os dois no quadro, olhando para ela e sem um tapar o
  outro, ou, nos planos de um só, o rosto dele ou dela —, os holofotes, as falas, nenhuma barrinha na tela e o brilho
  sozinho, os jurados com as notas quase dez, a memória e tudo de volta, os patins tirados e a turma e os patos como estavam; `SO=renan`
  jogando com o Renan).

### 5.12 O curling no rio congelado (FEITO, 2026-12-15)

O pedido do Renan (2026-12-15, depois do show do Jean-Luc): "quero fazer um jogo de curling de verdade para podermos
jogar durante o natal, mas não queria no mesmo lago do jean-Luc, e sim nesse lago que fica depois da tenda de
camping, o lago ficaria congelado e a Josefina com ajuda do Rocco e do cookie construiram uma cabana com algumas
plantinhas para se esconder do frio ao lado do rio, e dentro teria pedras de curling onde poderemos interagir e
começar a cutscene do rocco jogando a josefina como pedra de curling e logo depois poderiamos jogar, a josefina que
fala que estavam ensaiando algo e o rocco joga ela exatamente no meio do alvo do curling."

**O que ficou no jogo** (só no dia 25, pelo `lagoCongelado(g)`, como o lago do Jean-Luc; a cena da pedra viva está na
listinha do dia desde 2026-12-16, como "Visite a cabana da Josefina", §1.6; a partida continua extra):

- **O rio congelado** (`scenes/villaLobos.ts`): o rio do fundo do parque, depois da barraca da clareira, vira gelo (o
  mesmo decalque com o material de gelo, que escorrega). Fechado por cordas de bandeirinhas na outra margem e nas
  pontas; desce-se ao gelo pelas duas escadinhas da passarela (só congelado; com água, o guarda-corpo fecha).
- **A beira do rio, remontada para sempre** (pedido do Renan, 2026-12-16: "Eu não gosto muito dessa faixa de pedra
  que tem entre o parque e o rio… gostaria que fizesse uma remontagem dessa área perto do rio"; das ideias, ele
  escolheu "a mistura de 1 com o 2", a margem natural e a passarela de madeira, e "a mudança é para ficar quando o
  evento acabar tambem, é para sempre"). A faixa de calçada de pedrinha de 6 m saiu; no lugar dela
  (`world/beiraDoRio.ts`): a MARGEM TORTA, uma conta (`beiraDoRio(z)`, três senos) que desenha a água, a areia e a
  areia molhada; a PASSARELA DE MADEIRA de 33 m sobre a margem (tábuas, o degrau do lado da terra, o guarda-corpo de
  corda do lado da água, um lampião a cada três postes, a boia), por onde se anda (`alturaNaPassarela`, no mesmo
  `g.relevo` do trapiche); os seixos, as pedras e o taboal com vento na linha d'água; um banco virado para o rio (meu,
  não estava no pedido); e uma sebe fechando o fundo atrás da boutique (o ponto cego da câmera). Com isso o limite de
  andar do parque vai até a beira da água o ano inteiro. No Natal tudo neva (a areia vira neve fofa, a passarela pega
  neve em cima pela normal).
- **A pista no GRAMADO** (pedido do Renan, 2026-12-16: "a pista de curling acho que é melhor ficar na parte do
  gramado"): a pista saiu do gelo do rio e foi para o gramado entre a passarela e a clareira, ao sul da cabana (só no
  dia 25). O gramado em volta continua de neve; o gelo da pista escorrega e risca como o rinque.
- **A pista** (`world/natal/pistaDeCurling.ts`, montada em `eventos/natal/curlingNoRio.ts`): 4,4 m de largura e 20 de
  comprimento, pintada em canvas (as duas casas, a linha do meio, as hog lines, o selo "Curling da
  Cabana"), com o banco de neve em volta aberto na largada, o apoio de borracha e o placar de lousa (os pontos de cada
  end a giz); no rio, o aviso de gelo fino.
- **A cabana** (`world/natal/cabanaDoCurling.ts`): de troncos, no gramado da beira do rio, atrás da largada, com a varanda, a janela com
  floreira, os bicos-de-papagaio e os buxinhos da Josefina, o fogão de ferro com a chaleira e a chaminé fumando, a
  lenha, o banco com a manta xadrez, o tapete, o regador — e a PRATELEIRA DAS PEDRAS (as de alça vermelha, da dupla, e
  as de alça amarela, da Cabana). Entrando, o telhado e a metade de cima das paredes do lado da câmera saem
  (`porDentro`); a cabana abriga da neve (`abrigoDaNeve`) e lá dentro não se faz bolinha. Ela FICA depois do Natal
  ("a cabana vai continuar la"): `cabanaNoParque(g)` (`eventos/Natal.ts`) é o dia 25 ou o Natal acabado — no dia 25
  nevada e enfeitada; acabado o Natal, sem neve e sem enfeite (`new CabanaDoCurling({ inverno: false })`: sem
  pingentes, guirlanda, pisca e enfeites do pinheirinho), de cenário, com as pedras na prateleira e sem pista nem
  prompt. Antes do dia 25 (e no jogo sem o Natal) ainda não tem cabana: ela é construída para o dia 25. Para ela
  aparecer sempre, é só trocar a conta do `cabanaNoParque`.
- **Quem está lá:** a Josefina passa o dia 25 na VARANDA da cabana (a conversa dela da listinha também; o lembrete diz
  onde). O Rocco é emprestado da corrida para a cena e para a partida, e volta a correr no fim. O Cookie ajudou a
  construir (a Josefina conta) e não aparece — na conversa, o Rocco diz que ele ficou de olho na roda gigante "e que
  ele não cabe no casco".
- **A cena da PEDRA VIVA** (`eventos/natal/jogoDeCurling.ts`, o prompt "Ver as pedras de curling" na prateleira): dentro
  da cabana a Josefina conta da cabana e que estavam ensaiando uma coisa, e grita pelo Rocco (o uivo); na largada,
  com a dupla de plateia, ela se recolhe no casco (as patas, o rabo e a cabeça entram, o casco deita), o Rocco agacha
  com a pata no casco, desliza com ela e a solta; ela gira pelo gelo numa curva enquanto ele corre do lado varrendo
  ("VARRE! VARRE! VAAARRE!") e PARA EXATAMENTE NO BOTÃO (a curva é uma conta que termina no centro, nunca erra);
  depois põe a cabeça para fora, tonta, com três estrelinhas rodando, e a conversa no botão. A memória "A pedra
  viva". Então a pergunta: jogar agora, ou depois (pelo mesmo prompt, que vira "Jogar curling", ou pelo da largada).
- **A partida de verdade:** a dupla (alça vermelha) contra a Cabana (o Rocco lança, a Josefina anuncia os ends da
  beira da casa). Quatro pedras por time, dois ends, empate dá um end extra; a Cabana começa e o martelo é da dupla.
  Cada pedra da dupla é lançada por um dos dois, alternando, e o outro varre. Os controles são só de TOQUE (o botão do
  celular é só toque): o EFEITO (a pergunta: para a direita, para a esquerda ou reta, sem efeito — a reta a pedido do Renan, 2026-12-16), a MIRA (as setas ou o manche; os
  pontinhos no gelo mostram o caminho até perto da casa; E confirma), a FORÇA (a barra vai e volta; a marquinha é o
  peso que leva até o meio; E para) e VARRER (E sem parar enquanto a pedra anda: mais longe e mais reta). Entre um end
  e outro dá para parar. A pontuação é a do curling, e os anéis acendem em volta das pedras que pontuam. A primeira
  vitória dá a memória "Campeões da cabana".
- **A TORCIDA da partida** (`eventos/natal/torcidaNoCurling.ts`, a faixa e o balão em `world/natal/faixaDaTorcida.ts`;
  pedido do Renan, 2026-12-15: "quando jogássemos, tivesse mais personagens em volta torcendo e comentando. Como as
  irmãs coelhinhas ou mais alguém que não participou muito ainda no evento"): as três IRMÃS (de pompom), o GATITO
  narrando feito professor de física e o WALTER com duas canecas de chocolate quente na bandeja ("garçom não tem
  time" — quem diz é o Gatito: o Walter NÃO FALA, só late, e mostra o resto pelo corpo; ver a regra no CLAUDE.md). Vêm só para a partida (a pedra viva é segredo da Cabana) e voltam para onde estavam no fim. Ficam ATRÁS DA
  CASA, depois da tabela do fundo, com a FAIXA "VAI, ARI E RENAN!" que as irmãs pintaram (pano azul dos Gatitos que
  embarriga e ondula no vento, dois cabos de vassoura fincados na neve) — é o fundo da câmera de trás da pedra o lance
  inteiro. O que fazem: a cabeça segue a pedra; gritam em BALÃO no ar ("VARRE!" revezando as irmãs quando a dupla
  varre (já do primeiro toque), "Vai, vai, vai!" quando a pedra passa da linha vermelha, "NO BOTÃO!", "TIROU!!", "Ufa!", o "Au!" do
  Walter); cada pedra que para ganha um COMENTÁRIO no canto da tela (o Gatito; o Walter quando é do Rocco e não
  aconteceu nada) e um segundo de câmera na casa com eles reagindo (pompom no alto, o salto da Sol, o six seven, o
  pulinho do Walter, a Estrella tímida quando a Cabana tira uma pedra); a apresentação na primeira partida (cada um com
  a câmera nele), uma fala no fim de cada end, e no fim a DANÇA inteira da festa da torcida na vitória (e o "a gente
  não conta pro Flynn… muito" da Luna depois da fala do Rocco). Os outros personagens não foram mexidos.
- **A câmera do lance:** de lado, do lado livre da pista, para o agachar, o deslize e a saída da pedra (quem lança
  inteiro no quadro, e o olho seguindo a pedra); só depois que ela passa de uns 3 m da largada a câmera desliza para
  trás dela (de trás, logo na saída, as cabeças de quem espera a vez tapavam meia tela), e perto da casa sobe para ver
  os anéis de cima.
- **As regras** moram em `src/minigames/curling/` (sem three, passo fixo de 1/240 s: o mesmo lance em qualquer
  quadro), com o cérebro do Rocco (`escolherLance`: colocar na casa, tirar a pedra da dupla ou pôr uma guarda,
  simulando os lances, e errando um tico na tela), testadas sem navegador por `scripts/curling.mjs`.
- **Os sons** (`audio/efeitos.ts`): `pedraDeslizando` (o ronco grave do granito no gelo, emendado enquanto anda),
  `pedraBatendo` (o "toc" de pedra em pedra) e `varrer` (o "fsh" da escova).
- **As poses** (`CharacterRig.curling`, `Josefina.noCasco`, `FichaDeAtleta.noCurling`): o lançamento (a perna de trás
  esticada, a de frente dobrada, a mão na alça) e a varrida (inclinado, os pés arrastando, a vassoura de um lado para
  o outro) para a dupla e para o Rocco; e a Josefina recolhida no casco.
- **A cabana é leve:** as peças de cor lisa viram uma malha só pela cor do vértice (`juntarPorCor`) antes da
  `fundir()`: 122 → 66 desenhos a cabana sozinha (vista de fora 442 → 386, de dentro 407 → 353, os mesmos
  triângulos), com a mesma imagem nas fotos de antes e depois. E nenhuma face coplanar (`zfighting.mjs`
  `SO=cabana-do-curling`): os batentes da porta entram meio centímetro no vão, e o que pousa no chão desce um pouco
  diferente cada um.
- O teste é o `scripts/natalCurling.mjs` (SO=sem|mundo|cena|partida; CEL=1; VEZES=3; PARAR=1 joga um end e escolhe
  "Parar por aqui"). Na partida a barra da força para na marquinha DENTRO da página (um gancho de cada quadro anda o
  relógio devagar perto dela e o para na janela) e só então o E é dado: no Chromium sem placa um quadro passa de um
  segundo, e lendo a barra de fora e apertando depois a força de verdade já estava longe (as pedras saíam pelo fundo).
- **A força ficou mais fácil (2026-12-16, pedido do Renan: "um pequeno erro já faz a pedra ir muito longe ou muito
  perto").** Antes a barra ERA a força, num cosseno de 2,1 s: o trecho da casa era um quinto da barra e passava no
  ponto mais rápido dela, e um décimo de segundo de atraso no E mexia uns 3 m na parada (a casa tem 3 m de diâmetro).
  Agora a barra anda reto, numa volta de 2,8 s (`VOLTA_DA_BARRA`), e não é mais a força: `forcaDaBarra`
  (`minigames/curling/regras.ts`) dá a força em três trechos — a frente da casa até passar do fundo ocupa METADE da
  barra, as guardas ficam embaixo e as batidas fortes em cima. A marquinha fica em 0,45 (`BARRA_DA_CASA`) e a faixa
  dourada em volta dela é meio metro antes e depois do botão. O mesmo décimo de segundo agora mexe ~0,7 m (medido no
  `scripts/curling.mjs`: de 16,3 a 17,7 m, antes de 14,1 a 18,7). A física e o Rocco não mudaram. Se ainda ficar
  difícil, os botões são a `VOLTA_DA_BARRA` e as quinas de `TRECHOS_DA_BARRA`. E os primeiros 0,25 s da barra não
  valem: um E dado duas vezes na mira soltava uma pedra curta demais.
- **O prêmio da primeira vitória: o UNIFORME DA CABANA** (2026-12-15, pedido do Renan: roupas de Natal de prêmio
  "depois de ganharmos o curling"). Depois do "Feliz Natal, Rocco", a Josefina e o Rocco entregam o uniforme
  (`UNIFORME_DA_CABANA`, flag própria `natal:2026:uniforme-da-cabana` — quem já ganhou antes de o prêmio existir ganha
  na próxima vitória; peças em `world/natal/roupasDeInverno.ts`): o gorro de lã com a barra nórdica (flocos e
  pinheirinhos) e o pompom; o suéter de tricô com a pala nórdica e as barrinhas de zigue-zague; a calça xadrez de
  curling; e os sapatos de curling (pretos, a sola da ESQUERDA branca, a que desliza, e a da direita firme) — em duas
  versões que combinam, VERMELHA e VERDE. É roupa de inverno, e não fantasia: fica fora do filtro 🎃 (e se pinta no ateliê desde 2026-12-15: o suéter e o creme).
  Perdendo ou empatando, nada. O teste (`natalCurling.mjs SO=partida`) confere o uniforme se o robô ganhar, e que
  não vem nada se ele perder.
- As falas são minhas (provisórias, até o Renan mandar as dele), as da torcida e as da entrega do uniforme também.
  Fica para o Renan decidir: um prêmio para o quintal pela primeira vitória (uma pedra de curling de enfeite), e se o
  Cookie aparece.

### 5.13 A boutique no Natal e a história do Noel (FEITO, 2026-12-15)

Pedido do Renan: "decore a boutique da Estella pro Natal, e durante o dia 25 a gente chega na frente da boutique para
dar feliz Natal para a Estella e ela diz que vai contar como o Noel veio pedir a roupa de Papai Noel" — a cena
engraçada, o Noel falando rápido e ansioso, provando várias roupas e fazendo poses numa sessão de fotos, a Valentina
chegando para dar palpite nas poses, e um filtro de flashback no começo que logo some.

- **A loja enfeitada** (`world/natal/boutiqueDeNatal.ts`, `enfeitarABoutique`; ligada por `montarNatalNaBoutique` em
  `eventos/natal/naBoutique.ts`, desde a primeira neve, como o parque): o pinheiro da sala (`arvoreDaSala`, montado e
  juntado pelo `fundirParado`, aceso colorido) no canto de trás do caixa, NO LUGAR DA FIGUEIRA de lá (escondida, não
  apagada); o festão com pisca no alto das duas paredes altas (o fundo só do pé da escada para a direita — atrás da
  escada sumiria); o pisca deitado nas muretas da frente; a guirlanda entre as estantes acesas; os dois bustos do pódio
  de gorro e gola de pelúcia, e os presentes na frente do pódio; os bicos-de-papagaio dos dois lados da porta; e no
  MEZANINO o festão com pisca no corrimão e um pinheirinho de presentes no lugar da figueira do canto do espelho. Tudo
  alto fica no fundo (`-X`/`-Z`). A Estella de lá dentro veste o look de Natal da turma (se o caderno não disse outro).
  Peso do térreo: 446 → 592 desenhos (a árvore sozinha era 265 antes do `fundirParado`; 85 depois).
- **A fachada** (`enfeitarAFachadaDaBoutique`, no parque, também desde a primeira neve): a guirlanda na bandeira da
  porta, o festão em barriguinhas por cima dela, o pisca pela faixa dos andares e pela cornija, e os dois pinheirinhos
  de neve com presentes nas pontas da fachada (rentes à parede, longe da porta, da Estella e do xadrez).
- **O feliz Natal na porta** (dia 25, `historiaDoNoelNaPorta`): o prompt da Estella vira "🎄 Feliz Natal, Estella!"; a
  conversa e o "Ouvir a história do Noel?" ("Conta!" / "Depois"). EXTRA, fora da listinha do dia.
- **O flashback** (a cena troca para a loja; o pedido atravessa as cenas pelo módulo, e não pelo save — recarregar no
  meio cai na loja de sempre, com a história ainda por contar): a loja de ANTES do Natal (sem enfeite, a Estella de
  sempre), a dupla escondida, e o FILTRO DE LEMBRANÇA (`lembranca` em `core/posProcessamento.ts`: sépia quente, a
  borda clara como foto esmaecida, o véu e a imagem ondulando — inteiro por 3,2 s, desbotando em 3,5 s, e o motor tira
  a fila sozinho quando ele some). O Noel entra a mil no térreo e fala ACELERADO (`g.say(…, { rapido: true })`: a letra
  corre no dobro e o texto treme), e a Estella manda ele para o ESPELHO DO MEZANINO (pedido do Renan: a sessão é lá em
  cima, no tapetinho redondo na frente do espelho grande; o Noel posa de costas para o vidro, então a foto de frente
  leva o reflexo das costas dele). Ele prova a RENA, o ELFO, o PRESENTE e a ÁRVORE (`world/natal/provaDoNoel.ts`,
  vestidas e desfeitas pelo `vestirPorUmTempo` de `eventos/figurinos.ts`; cada troca é um rodopio com a nuvem de
  brilho), em POSES de cena do `Noel` (`falando`, `ansioso`, `correndo`, `pose-galope`, `pose-pulo`, `pose-ombro`,
  `pose-capa`, `pose-duro`, `pose-pensador`, `pose-leque`, `pose-estrela`). A SESSÃO DE FOTOS: o VISOR entra por
  cima (`g.visorDeFoto`: as cantoneiras abaixo do botão do menu, o REC, o ISO, o foco; no celular os botões de toque
  saem da frente, menos o ✨), e cada clique (`g.baterFoto`) é o obturador novo (`obturador`: o clic-clac do espelho e
  o filme avançando, 0,2 s, pico 0,06 — o do `fotoFlash` é 0,057), o clarão e a TELA DE VERDADE indo para a pilha de
  polaroides do canto.
- **A direção de câmera** (o segundo pedido do Renan: "mais bem feita e engraçada"): um diretor pequeno dentro da
  cena, no relógio do jogo — o corte seco, o travelling com curva, o CRASH ZOOM no rosto com o "vuuush", o tremor, o
  PLANO HOLANDÊS (a câmera torta; `setCameraOmbro` ganhou o `rolar`) e a isométrica seguindo o Noel na corrida. Os
  gags: a câmera chegando devagar na Estella quietinha e a porta batendo; os PLANOS DE REAÇÃO da Estella (o rosto
  parado e o silêncio depois de cada rajada do Noel); o Noel subindo a escada rolante CORRENDO e a Estella subindo
  PARADA, devagarinho, vista do patamar de cima e crescendo de frente para a lente, num plano que não acaba ("Cheguei faz um tempão! Faz uns… três segundos!"); o Noel se vendo no
  espelho por cima do ombro ("Ele tá me imitando!"); a Valentina SUBINDO PELA ESCADA já posando, vista do patamar
  ("Alguém disse… SESSÃO DE FOTOS?"); cada clique da rajada de um lugar (de frente, de cima, de lado, de baixo no
  ângulo de herói, torto); a árvore revelada dos pés à estrela e fotografada "de cima, como o anjinho vê"; o pânico do
  liquidificador em holandês tremendo; a roupa de Papai Noel revelada das botas ao gorro "três dias depois"; a última
  foto no espelho; e, na saída, o Noel descendo pela escada rolante QUE SOBE, correndo sem sair do lugar. Ele sai
  correndo, e a cena volta para a calçada: a Estella fecha a história, a memória "O Papai Noel da boutique" e a flag
  `HISTORIA_DO_NOEL`.
- O PRÊMIO (pedido do Renan): vista a história, as quatro roupas que o Noel provou — a rena, o elfo, o presente e a
  árvore — viram opção DELE no caderno de figurinos (a tecla C), ao lado do Papai Noel, do Natal e do Halloween. O
  `Look` ganhou o `soDepois` (a flag que destranca; `lookAberto` em `eventos/figurinos.ts`), e a flag
  `HISTORIA_DO_NOEL` passou a morar no caderno. As fotos da sessão ficam mais tempo na tela (pedido do Renan: cada
  ângulo ~1 s antes do clique, e a última pose segura depois do flash).
- As falas são MINHAS (provisórias, até o Renan mandar as dele).
- Teste: `scripts/natalBoutique.mjs` (`SO=sem|loja|historia`): mede as fases, cada foto no mezanino na frente do
  espelho, fotografa cada plano novo da câmera (`plano-NN-nome.png`, e a subida da Estella no meio e no fim), e
  confere o caderno antes e depois da história, vestindo as quatro provas no Noel do parque (`caderno-*.png`).

### 5.14 A fantasia inteira e o provador de Natal (FEITO, 2026-12-17)

Pedido do Renan: "as fantasias serem vestidas de uma vez na aba fantasias no armário, então clicar nela vestiria a
fantasia inteira, teria a opção de ou escolher uma peça por vez, ou vestir as fantasias por completo. Ter um provador
em algum lugar mais prático no Villa-Lobos durante o evento de Natal para podermos trocar de fantasias mais
facilmente no meio do parque, coloque em um lugar de fácil acesso porém sem tampar nada, deixe o modelo do provador
bem bonito e detalhado."

- **A fantasia inteira** (o filtro 🎃 do guarda-roupa — hoje 👗 Conjuntos, ver abaixo —, em TODO lugar que o abre): no alto da lista, a chave
  "🎭 Fantasia inteira" / "🧩 Peça por peça" (abre na inteira). Na inteira, um CARTÃO por fantasia completa que a
  pessoa tem (`CONJUNTOS_DE_FANTASIA` em `world/itens.ts`: as doze — vampiro, morceguinho, as cinco da caça, o boneco
  de neve, os dois quebra-nozes e os dois cisnes), com as bolinhas das cores das peças. Um toque veste tudo
  (`Game.vestirFantasiaInteira`, por cima do `vestirConjunto`: o corpo vai para o armário, nada se perde); tocar de
  novo na fantasia vestida tira só as peças dela. Peça por peça é a lista de antes. A fantasia que falta peça não
  aparece como cartão (as peças dela continuam no peça por peça).
- **A aba virou 👗 CONJUNTOS** (pedido do Renan, 2026-12-18: "o uniforme da cabana, kit de inverno em Paris e outras
  roupas que forem um conjunto completo com várias peças podem aparecer na aba Fantasias, que inclusive acho melhor
  mudar o nome para a aba Conjuntos, pois eu quero que tenha todos os conjuntos lá"): `CONJUNTOS` em
  `world/itens.ts` tem as 12 fantasias e mais 11 conjuntos (23 ao todo) — o inverno em Paris (vermelho e marinho), o uniforme da
  Cabana (vermelho e verde), o uniforme e o treino dos Gatitos, a torcida dos Gatitos, a dama do xadrez (o prêmio da
  Estella na arena), o garçom e o cozinheiro do Mania e o uniforme da portaria. Uma peça por vaga: o que tem duas
  versões vira dois cartões. A chave ficou "🎭 Conjunto inteiro" / "🧩 Peça por peça", e o provador abre nela
  (`g.abrirGuardaRoupa({ conjuntos: true })`). Os nomes dos conjuntos novos são meus (provisórios).
- **Todos os conjuntos do jogo** (pedido do Renan, 2026-12-18: "queria que todas as roupas do jogo que formam um
  conjunto apareçam lá, como churrasqueiro, ou o jardineiro que ganhamos na estufa da Josefina […] mas somente roupas
  que realmente foram feitas para ser um conjunto"): mais 10, 33 ao todo — a roupa de Natal do pedido do Papita
  (Noite de Estrelas, a do Ari; Rena do Bosque, a do Renan), o jardineiro da Josefina (o chapéu das dez levas e o
  avental das vinte), o churrasqueiro do Mania (a bandana e o dólmã), as outras versões dos uniformes que já estavam
  (os Gatitos de camiseta larga, o garçom de comanda com o lápis e o bloquinho, a portaria de colete com o apito), o
  vestido da vitrine (o vestido rosa e a gargantilha do manequim), e, no mezanino da Estella, a gala dourada (a bota é
  "para usar com o vestido, e só com ele") e o veludo de festa (a boina e a calça do mesmo veludo). Ficaram de fora
  as peças que só combinam por tema (as luvas, pins e camisetas de bichinho da Josefina, a moda praia). Nomes meus.
- **O provador** (`world/natal/provadorDeNatal.ts`, montado por `eventos/natal/provadorNoParque.ts` desde a PRIMEIRA
  NEVE, junto com a árvore grande): um chalezinho de tábuas pintadas de vermelho de trenó, forrado de creme, de
  2 × 1,6 m, aberto na frente por um ARCO (recortado na própria fachada), com as cortinas de veludo amarradas pela
  borla dourada, a placa "Provador" com o azevinho no frontão, o telhado de escamas verdes com o manto de neve, o rolo
  da cumeeira e os pingentes de gelo, o lambrequim recortado e o pisca-pisca piscando, a estrelinha na ponta, os dois
  lampiões nos cunhais, a guirlanda na parede do lado; dentro, o espelho oval de moldura dourada, o tapetinho, o pufe
  e a capa no gancho; fora, o pinheirinho num barril, os presentes e os montinhos de neve.
- **O lugar**: logo à esquerda de quem entra pelo portão (a ~7 m do largo), na neve entre a cerca e o muro do fundo,
  de frente para o largo. O ponto cego dele cai na cerca e no muro — nada que se procura (medido na foto da câmera de
  sempre). "🎭 Trocar de fantasia" na frente do degrau abre o guarda-roupa direto nos Conjuntos, no conjunto inteiro
  (`g.abrirGuardaRoupa({ conjuntos: true })`).
- Peso (vista da entrada do parque, no dia 25): 536 → 569 desenhos por quadro e 250,8 mil → 284,2 mil triângulos
  (o provador pela `juntarPorCor` e pela `fundir`: eram 53 desenhos sem a junção por cor; as fotos de perto antes e depois
  dela são a mesma imagem).
- Teste: `scripts/fantasias.mjs` (parte 5: os cartões, vestir e tirar num toque, o peça por peça e a abertura pelo
  provador) e `scripts/natalProvador.mjs` (o provador: sem neve nada; com neve no lugar, o colisor, o prompt abrindo o
  🎃, e as fotos).


### 5.15 A coreografia de Natal das coelhinhas, no tablado da roda (FEITO, 2026-12-18)

Pedido do Renan: "perto da roda gigante, o Gatito ficou escondido dentro do canteiro, pode tirar esse canteiro dali
[…] queria que as coelhinhas tivessem realmente uma coreografia de Natal, uma animação bem feita, com uma câmera
olhando elas diferente e mais alguns ângulos dinâmicos […] foque em deixar a animação da coreografia bem fluida e
bonita; o Gatito assiste com a gente e mais alguns personagens que estiverem ali perto, como o Noel. Pode adicionar
uma faixa no chão ou um tablado […] Pode colocar os bancos e a lixeira que estão ali em outro lugar […] pode também ter
uma participação engraçada do Noel […] a maioria da coreografia será só das coelhinhas, mas no final elas ensaiaram
algo com o Noel também."

- **A praça da roda** (`scenes/villaLobos.ts`, para sempre, dentro e fora do Natal): o canteiro de (−6,4; −13,6) saiu
  (o sorteio dele continua sorteado: nada mais do parque andou), o banco foi para a beira da praça, de lado, e a
  lixeira para perto do poste.
- **O tablado** (`world/natal/tabladoDasCoelhas.ts`, só no dia 25, no lugar do canteiro, com colisor): 4,6 × 3,2 m e
  20 cm de altura, piso de réguas de deque com a tampa de bisel, a saia de veludo vermelho PREGUEADA com o vivo
  dourado, o festão em barriguinhas com o pisca-pisca correndo, o arco do fundo em colunas de bengala com a estrela
  dourada acesa, dois pinheirinhos enfeitados com os presentes, a escadinha (por onde o Noel sobe) e a ribalta de
  lampiõezinhos com a luz pintada no piso. A neve não cai em cima dele.
- **O ensaio de sempre**: o dia inteiro as três ensaiam em cima do tablado (uma volta de 12 s: os sinos e a onda),
  e o Gatito fica de jurado na frente. O ensaio só manda nelas quando estão no lugar e livres: a guerra de neve, o
  show do Jean-Luc, o curling e a foto da turma levam as três como antes, e o ensaio pega de novo quando elas voltam.
- **A coreografia** (`eventos/natal/coreografiaDasCoelhas.ts`, sem three: uma CONTA do relógio do show, a 120 por
  minuto; ~50 s): dormindo, acordando em cânone, os sinos, a onda, a troca, o FLOCO (a roda girando, as três
  viradas para fora), os destaques (o salto da Sol, a pirueta dupla da Luna, a estrelinha da Estrella), a fila dos
  chutes em onda, o chamado ao Noel ("Eu?!"), o TRENÓ (as três de renas e o Noel de cocheiro dando a volta no
  tablado), a ÁRVORE (o Noel abre o leque inteiro, a Sol e a Estrella penduram os pompons nele no tempo da música, e a
  Luna, escondida atrás, pula de estrela aberta por cima dele: a estrela da ponta), a pirueta do Noel todo prosa… o
  Noel tonto, cambaleando, e o tombo sentado no tablado, com as três tapando a cara; e o final, a mesura dos quatro.
  É fluida porque cada trecho é uma conta suave e a troca de um para o outro é uma mistura de meio segundo; as orelhas
  e os pompons chegam depois do corpo (a mesma conta lida um tico antes). O `scripts/coreografiaDasCoelhas.mjs` varre
  o relógio inteiro de 5 em 5 ms: nenhum salto, velocidade de gente, ninguém encosta em ninguém, todo mundo em cima do
  tablado, e cada momento acontecendo.
- **A apresentação** (`eventos/natal/apresentacaoDasCoelhas.ts`): "Ver a dança das irmãs" na frente do tablado (a
  conversa conta na listinha do dia), e "Ver a apresentação": a dupla na primeira fila, o Gatito do lado, e o Noel,
  que vem do bar. A câmera nasce na isométrica e passeia: por cima dos ombros dos dois, rente ao chão, andando de lado
  nos sinos, de cima na onda e no floco (girando com a roda), de perto em cada destaque, o contraplano de trás delas
  no chamado (a plateia e o Noel), aberta no trenó, de baixo para a estrela, torta no Noel tonto. Quando ela passa da
  plateia para a frente, ela CORTA (deslizando, atravessava a cabeça dos dois). A música é a
  `coreografia-das-coelhas` (120 bpm em sol: bumbo, palmas, sininho e guizo), e os sons caem nos momentos (os sinos
  de cada uma acordando, o quique do salto, o "fiu" da pirueta, os aplausos, o apito da queda e o "pof" do tombo). A
  memória "A coreografia de Natal". As falas são minhas (provisórias).
- **O prêmio: o KIT ESTRELA DA PONTA** (a escolha do Renan, 2026-12-18, entre quatro ideias: "a dupla vira a árvore
  de Natal"). Na primeira vez que a dupla assiste (pela flag `natal:2026:kit-estrela-da-ponta`: quem já tinha visto
  antes do kit ganha na próxima), as três dão o figurino com que ensaiaram (`world/natal/estrelaDaPonta.ts`,
  `KIT_ESTRELA_DA_PONTA` em `world/itens.ts`, dois conjuntos nos 👗 Conjuntos), em duas versões que combinam, o
  PINHEIRO VERDE e o PINHEIRO NEVADO (branco e prata):
  - **cabeça**: a ESTRELA ACESA (dourada ou prateada, estofada, com o miolo de cristal e o halo que respira) na ponta
    de uma MOLINHA presa numa tiara — balança com o passo;
  - **tronco**: a TÚNICA DE PINHEIRO, três saias de galhos de ponta em ponta (gorda para a frente e para trás, e
    estreita dos lados, onde passa o braço), as agulhas em canvas e a sombra entre os galhos pela cor dos vértices, e
    as BOLINHAS penduradas nos bicos (vermelhas, douradas e azuis; ou de prata, de gelo e de pérola), num lote que
    balança como pêndulo — devagar parado e mais andando; o punho de galhinhos na manga;
  - **pernas**: as MEIAS DE BENGALA DOCE, listradas em espiral (vermelho e branco; ou azul-gelo e branco);
  - **pés**: os SAPATINHOS DE PRESENTE, uma caixinha em cada pé, de papel de estrelinhas, com a fita cruzada e o laço;
  - **acessório**: o FESTÃO atravessado no peito (do ombro ao quadril, por cima da túnica, pelo `m.porBaixo`), de
    fiapos brilhantes em lote, com as luzinhas piscando em quatro cores.
  As falas da entrega são minhas (provisórias).
- Peso (perto do tablado, no dia 25): 2030 → 2069 desenhos por quadro e 808,7 mil → 875,6 mil triângulos.
- Teste: `scripts/natalCoelhas.mjs` (sem o tablado fora do dia 25; o tablado, o colisor e as três em cima ensaiando;
  o show parado em cada momento, com foto; as falas, a memória e tudo de volta; `FILME=1` fotografa de meio em meio
  segundo).

### Um prompt por personagem (FEITO, 2026-12-18)

Pedido do Renan: "quando tem alguma interação nova com certo personagem em um evento, as outras interações continuam
lá e às vezes aparece uma, às vezes outra, como no Mano por exemplo […] durante o evento deixe só as interações certas
para o evento, isso como todo personagem que fica no mesmo lugar no evento e fora do evento". Uma varredura abriu cada
etapa do Natal em cada cenário e achou: o Mano (a surpresa da ceia e a colher × o carinho e o sorvete), o Cookie (o
guichê do presente × o "Falar com o Cookie"), a Estella (o porta-agulhas × o balcão), o Noel (a coqueteleira × o bar e
a conversa), o Capy (a boia × a conversa) e a janela do Pelusa (o floco × "Olhar pela janela"). Agora
(`eventos/umPromptPorPersonagem.ts`, a lista em `eventos/natal/umPromptNoNatal.ts`):

- com o passo do Natal ESPERANDO (o presente por dar, a surpresa por abrir), só ele aparece;
- feito o passo, o personagem volta ao de sempre com UM prompt só, e o E abre uma escolha com o resto: no Mano, "Pedir
  sorvete", "Fazer carinho", "Rever a sobremesa da ceia" e "Ver o Mano servir". Assim nada se perde no Natal (o
  sorvete, o bilhete da roda gigante, o bar do Noel). Na janela e no balcão da Estella, o do Natal fica com o prompt.
- as portas nunca entram (calar uma porta prendia a dupla), nem o que é só vizinho (um banco do lado de uma conversa).

Teste: `scripts/umPrompt.mjs`.

### 5.16 As noites de Natal do lado de fora, e o ensaio num save avançado (FEITO, 2026-12-22)

O Renan pediu para testar o Natal inteiro como ele vai entrar no jogo: com a chave ligada (numa cópia, fora do site)
e em cima de um save de quem já jogou tudo (o carro, a portaria, os encontros da estrada, o quintal decorado, a
mochila cheia). O que só aparecia assim, e foi consertado:

- **A noite não saía da sala.** Na véspera (de volta da ceia) e na última noite a sala ficava de noite, mas o jardim
  estava em pleno dia, e, na véspera, o quarto, o parque e o clube também. A pergunta agora mora num lugar só,
  `noiteDeNatalLaFora(g)` (`eventos/natal/noiteLaFora.ts`), e `anoitecerLaFora(w, …)` põe o céu de base, a luz dos
  postes, as poças quentes na neve (as de `luzDaNoiteNoParque.ts`, que passou a aceitar lampião de porta e janela) e
  as janelas das casinhas acesas. O jardim e o quarto tocam a canção de sininhos da sala. No dia 25, quem anoitece o
  parque continua sendo a foto da turma (§5.8).
- **Gente em dois lugares no dia 25.** O Gatito podia estar lavando o ônibus na escola e, ao mesmo tempo, no parque
  com a turma; e o clube e a estufa vazios ofereciam rever os presentes, com o Noel, o Capy e a Josefina falando sem
  estar ali. Os pontos deles se calam no dia (`ausentarNaCena`), e o banho do ônibus não é sorteado.

- **O álbum da Gina não aparecia na mesma visita.** O Walter ganhava o presente, o Renan dizia "ela tá aqui pertinho,
  na guarita do portão", e quem ia direto só ouvia o convite para trabalhar na portaria: o álbum era montado na
  entrada do clube, e só saindo e voltando ele chegava à janela. Agora a cadeia inteira (Noel, Capy, Walter, Gina)
  monta o próximo na hora em que o de antes é entregue (`prepararAlbum`, em `scenes/clube.ts`). Os testes não viam
  porque reabriam a página a cada presente.
- **O jardim da casa** pergunta pela neve do mesmo jeito que o parque e o clube (`jaNevou`): nos atalhos de teste ele
  ficava verde com o resto do mundo nevado.

Os testes são o `scripts/natalNoiteLaFora.mjs` e o `scripts/natalCompleto.mjs`, um robô que joga o Natal inteiro, do
pedido do Papita ao fim, sem recarregar a página. Em cima do save avançado ele termina sem erro, e nada do save some:
a carteira, a mochila, as roupas, as tintas, o carro e o quintal são os de antes, com 16 enfeites a mais no baú.

### 5.17 Os consertos da revisão (FEITO, 2026-12-23)

O Renan pediu uma revisão do Natal inteiro perto da data, e aprovou os consertos ("se não, pode fazer"). O que mudou:

- **As duas noites em casa.** A penumbra era a do Halloween, e nas tomadas de perto os rostos e a foto dos dois saíam
  quase pretos. `anoitecerEmCasa` ganhou um terceiro parâmetro (a luz por cima da de sempre; o Halloween não passa
  nada e continua igual) e o `luzDe(direção)`, que põe a luz do lado da câmera na tomada (`LUZ_DA_NOITE_DE_NATAL` e
  `LUZ_NO_SOFA`, em `luzDeNatalDeNoite.ts`). A rua pintada na janela da sala tem a versão de noite (a lua, as estrelas
  e as janelas acesas), e volta ao dia sozinha quando o dia 25 amanhece.
- **A dança da meia-noite.** De doze ângulos fotografados, em nenhum se vê um rosto: no abraço eles se encostam e somem
  no cabelo. Então a dança é filmada inteira, de perfil, com a árvore acesa atrás, e as falas passaram para depois da
  voltinha, com os dois soltos, lado a lado, virados para a câmera.
- **O cartão do Renan** (`eventos/natal/cartaoDoRenan.ts`). O Ari reage (encosta a cabeça no ombro do Renan,
  `g.aconchegar`; as três falas novas são provisórias), e o cartão entra no quadro de memórias do lado da foto
  pintada, para reler sempre. A foto de verdade fica numa cópia pequena só no aparelho (`guardarNossaFoto`); sem ela,
  a polaroid mostra o meio da foto pintada.
  O enquadramento (pedido do Renan: "está meio torto"): a câmera da foto é bem de frente e reta para o meio dos dois
  (`naFoto`), a árvore entra sozinha à direita, no celular em pé ela recua até o recorte 4 por 3 caber os dois, e a
  polaroid do cartão ficou reta.
- **O painel de quadro em tela baixa** (o celular deitado): a foto na altura toda e, do lado, o título, a legenda e o
  "fechar", que caía para fora. Vale para o cartão, as cartinhas da árvore dos desejos, a lista de presentes e as
  memórias. E a figura não estica mais em tela estreita (a proporção manda).
- **A estrada do Bebito** é nevada desde a primeira neve (`montarNeve` com `chaoSolto`, a pista só polvilhada, os
  canteiros enterrados, os flocos fora do carro) e é noite nas duas noites de Natal (as poças dos postes, as janelas
  acesas, o farol pintado na pista). No dia 25 ninguém da turma cruza a estrada: estão todos no parque. Teste:
  `scripts/natalEstrada.mjs`. A faísca da neve só pisca perto nas câmeras de cena (longe, virava chuvisco).
- **O jardim do Ari** tem as copas, as sebes e os telhados vizinhos brancos (`nevarEmCima`).
- **O dia 25.** A mesa de piquenique não leva mais para a ceia da véspera; a Josefina não aparece na estufa de quem
  ainda não a abriu; a dica da turma diz só quem FALTA; e no celular o cartãozinho mostra o próximo item e os
  presentes achados (a lista inteira está no diário).
- **Miúdos.** O placar da guerra de neve numa linha só no celular, com o aviso embaixo dele; o espelho da boutique com
  reflexo desde o primeiro quadro; e seis falas acertadas ("a nossa estrela de baunilha", "desde a ceia", as perguntas
  que diziam "vocês" com o nome do Ari).
- **O peso do parque.** Os 36 prédios do horizonte eram 2.262 malhas soltas: viraram dois grupos juntados, e os
  canteiros também. Numa câmera baixa para o norte, 2.581 → 1.048 desenhos por quadro; para o leste, 1.397 → 406; com
  a mesma imagem.

## 6. Depois (perguntas ao Renan)

- **A cena antes da caixa de enfeites** (anotada em 2026-12-05): FEITA no mesmo dia, ver §1.0.

- **Ligar no jogo:** FEITO em 2026-12-25, a pedido dele. Depois do Natal vêm as férias do Capy (`docs/VIAGEM-DOS-BEBITOS.md`):
  enquanto ele dura, o Capy não viaja, porque a piscina, a ceia e o dia 25 precisam dele.
- **O caderno fora do Natal**: hoje só a ceia dá o caderno de figurinos (ver §3); se o Renan quiser a mecânica
  no jogo antes do Natal estrear, a Estella pode dar o caderno na boutique.
- **Até quando o parque fica enfeitado** depois do dia 25: RESPONDIDO (2026-12-09) — até os dois dormirem na
  noite do dia 25 (§5.7). A casa também desmonta, e os enfeites vão para o quintal (RESPONDIDO, 2026-12-09).
- **Respostas do fim (2026-12-09):** a casa volta ao normal e os enfeites viram decoração do quintal (FEITO); a foto
  dos dois pintada no quadro, "muito bem feito e detalhado e fofo" (FEITO); uma FOTO DA TURMA em volta da árvore
  grande — "quando todos se juntarem para foto já vai ser de noite para vermos os pisca pisca", então sem pôr do sol
  (FEITO, §5.8, com a foto um pouco de cima, como ele pediu depois).
- **A foto da turma no quadro?** Como a foto dos dois, ela poderia virar uma memória PINTADA no quadro do quarto (a
  foto de verdade não vai para o save). A perguntar.
