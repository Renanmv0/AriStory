import { pelusaEspiaANeve } from '../eventos/Natal';
import { natalNoQuarto } from '../eventos/natal/encomenda';
import { cofreDeCodigos } from '../eventos/codigos';
import { pedidoDeNatalNoQuarto } from '../eventos/natal/pedidoDeNatal';
import { montarHalloweenNoQuarto } from '../eventos/halloween/noQuarto';
import { montarFimDoNatalNoQuarto } from '../eventos/natal/fimDoNatal';
import { musicaDaNoiteDeNatal } from '../eventos/natal/noiteLaFora';
import * as THREE from 'three';
import { PALETTE as P } from '../palette';
import type { GameAPI, SceneDef } from '../core/types';
import { presenteDisponivel, sonoDaSurpresa } from '../eventos/bebitoMobile/presente';
import { bebitoMobileNestaPagina } from '../eventos/BebitoMobile';
import { conteudoDoComputador, pedirNoPapita } from '../eventos/quintal';
import {
  armario, bed, chair, claridadeDaJanela, desk, espelho, estanteDeLivros, haloDeLampada,
  muralDeMemorias, nightstand, pictureFrame, plantaDeEspada, pocaDeLuz, tapete, wallShelf,
  windowFrame,
} from '../world/furniture';
import { toon } from '../core/materials';
import { acabar } from '../world/acabamento';
import { fundir } from '../world/fundir';
import { assoalhoDeMadeira } from '../world/texturasDeChao';
import { veioDeMadeira } from '../world/texturasDeCasa';
import { ARI, RENAN } from '../characters/cast';
import { ITENS } from '../world/itens';
import { Pelusa } from '../entities/bichos/Pelusa';
import { telaDoComputador } from '../world/laboratorio/telaDoComputador';
import { Travessia } from '../world/laboratorio/travessia';
import { ajustarSombras } from '../world/laboratorio/comum';

/**
 * Quarto do Ari.
 *
 * O quarto que já existia na casa é o da Rubi, a roommate — é dela a porta de
 * onde sai kpop. Este é o do Ari, e ele nasceu por um motivo prático: a casa
 * tem 12 × 9 e o fundo inteiro já está ocupado, então o guarda-roupa não cabia
 * lá dentro sem tirar o sofá ou a cozinha do lugar.
 *
 * Planta (a câmera vê -Z subindo à direita e -X subindo à esquerda):
 *   parede do fundo (-Z): cama · criado-mudo · estante · ARMÁRIO
 *   parede da esquerda (-X): espelho · janela · escrivaninha
 *   frente (+Z): mureta com a porta de volta para a sala
 */

const W = 8;
const D = 6.5;
const x0 = -W / 2;
const z0 = -D / 2;
const H = 2.8;

/** onde o armário encosta na parede do fundo */
const ARMARIO = { x: 2.65, z: z0 + 0.36 };

/** o quadro de memórias, na parede do fundo */
const MURAL = { x: -1.15 };

/**
 * ONDE A DUPLA PÕE O PÉ ao voltar do laboratório: cuspida pela tela do
 * computador, na frente da escrivaninha. É também o jeito de a cena saber que
 * eles chegaram pelo computador — ver o primeiro quadro, lá embaixo.
 */
const DO_COMPUTADOR = { x: -1.9, z: 1.45 };

/**
 * O que o Ari diz a cada carinho, depois do primeiro.
 *
 * Uma lista, e não uma fala só: fazer carinho é o tipo de coisa que se repete,
 * e a mesma frase na décima vez estraga o gesto.
 */
const FALAS_DO_CARINHO = [
  'Ele só ronrona assim pra quem ele gosta.',
  'Cuidado que ele dorme em cima de você.',
  'Ó, fechou o olhinho.',
  'Ele te adotou.',
  'Esse aí é o dono do quarto. A gente só mora junto.',
];

/** o que mora dentro do armário */
const ROUPAS_DO_ARMARIO = [
  ITENS.gorroDeLa, ITENS.camisaListrada, ITENS.calcaJeans, ITENS.botaAmarela,
  ITENS.vestidoRosa, ITENS.gargantilhaDeLaco,
  ITENS.maidMarinheiro, ITENS.maidGatinho,
  ITENS.maidJapones, ITENS.meiaDeCoxa,
  ITENS.moletomPreto,
  // a mochila do Renan: era da ficha dele, virou peça do armário (dos dois)
  ITENS.mochilaDoRenan,
];

export const quarto: SceneDef = {
  id: 'quarto',
  name: 'Quarto do Ari',
  subtitle: 'a porta que fica sempre encostada',
  // as noites do Natal (a véspera e a última): a canção de sininhos da sala
  musica: musicaDaNoiteDeNatal,
  ambient: {
    sky: 0xe2eef7,
    indoor: true,
    sunColor: 0xfff4de,
    sunIntensity: 0.95,
    ambientColor: 0xeaf3fb,
    ambientIntensity: 1.45,
    sunDir: [10, 15, 12],
  },
  // um passo para dentro, não colado na passagem: entrando pela porta, o
  // parceiro nasce atrás e ficaria em cima da mureta
  spawn: { x: 0.9, z: 1.7, facing: Math.PI },
  figurinos: true,
  entries: {
    'da-sala': { x: 0.9, z: 1.7, facing: Math.PI },
    // a volta do laboratório: a cena faz os dois saírem da tela (ver o fim do `build`)
    'do-computador': { x: DO_COMPUTADOR.x, z: DO_COMPUTADOR.z, facing: Math.PI / 2 },
  },

  build(w) {
    const g0 = w.game;
    natalNoQuarto(w, ARMARIO.x, ARMARIO.z);

    /** Vai e volta de falas, com o nome certo em cada balão. */
    const conversa = async (falas: Array<readonly [string, string]>): Promise<void> => {
      for (const [quem, texto] of falas) await g0.say([texto], quem);
    };
    const A = ARI.name;
    const R = RENAN.name;

    // --------------------------------------------------------------- casca
    // o assoalho de tábua, o mesmo desenho das salas da escola: tábua de 30 cm
    w.ground({ width: W, depth: D, color: P.floorWood, textura: assoalhoDeMadeira(2.4, 8) });
    w.setBounds(x0 + 0.45, z0 + 0.45, W / 2 - 0.45, D / 2 - 0.45);

    /**
     * A madeira dos móveis ganha veio (`acabar`, em `world/acabamento.ts`):
     * as duas cores de madeira da paleta passam a ter desenho, e o resto da
     * peça — a porta pintada do armário, os livros, o monitor — fica igual.
     */
    const veio = veioDeMadeira();
    const MADEIRA = [[P.wood, veio], [P.woodDark, veio]] as const;
    /**
     * E depois do acabamento, `fundir` (`world/fundir.ts`): os pedaços de
     * mesmo material de cada móvel viram uma malha só. Mesma imagem, bem menos
     * desenho por quadro — o que se mexe ou que a cena procura pelo nome fica
     * de fora sozinho.
     */
    const envernizar = <T extends THREE.Object3D>(obj: T): T => fundir(acabar(obj, MADEIRA));

    // Parede inteira só em -X e -Z; nos dois lados abertos, mureta. Parede alta
    // do lado da câmera taparia o quarto inteiro.
    w.wall(x0, z0, W / 2, z0, H, P.wallAzul);
    w.wall(x0, z0, x0, D / 2, H, P.wallAzul);
    w.wall(W / 2, z0, W / 2, D / 2, 0.45, P.wallAzul);

    // Mureta da frente com um vão no meio, e NENHUM batente alto.
    //
    // A primeira versão tinha dois trechos de 2,5 ladeando a porta, como a
    // parede da rua na sala. Aqui não funciona: a saída fica no meio da parede
    // que dá para a câmera, e os dois pilares caíram exatamente entre a câmera
    // e a dupla — o casal sumia atrás deles ao entrar. A folha da porta mora do
    // lado da SALA, que é de onde ela se vê; deste lado é só a passagem.
    const xPorta = 0.9;
    const vao = 1.1;
    w.wall(x0, D / 2, xPorta - vao / 2, D / 2, 0.45, P.wallAzul);
    w.wall(xPorta + vao / 2, D / 2, W / 2, D / 2, 0.45, P.wallAzul);

    // rodapé: um risco escuro na base da parede tira o ar de caixa vazia
    for (const [x, z, larg, rot] of [
      [0, z0 + 0.06, W, 0],
      [x0 + 0.06, 0, D, Math.PI / 2],
    ] as const) {
      const rodape = new THREE.Mesh(
        new THREE.BoxGeometry(larg, 0.12, 0.05),
        toon(0xb9cddc),
      );
      rodape.position.set(x, 0.06, z);
      rodape.rotation.y = rot;
      w.add(rodape);
    }

    // ------------------------------------------------- parede do fundo (-Z)
    const cama = w.add(fundir(w.place(bed(P.fabricBlue), -2.2, 0, -1.75)));
    w.blockBox(-2.2, -1.75, 0.78, 1.08);

    // A âncora que DEITA os dois.
    //
    // Ela é o truque inteiro da mecânica: um `Object3D` girado -90° em X, do
    // qual os dois viram filhos. Como quem vira é o pai, o rig continua
    // animando em espaço local exatamente como em pé — nada de reescrever a
    // pose membro por membro.
    //
    // Depois do giro, os eixos locais dela apontam assim no mundo:
    //   +Y local → -Z (a cabeceira, então a pessoa deita com a cabeça lá)
    //   +Z local → +Y (para cima, então eles olham para o teto)
    //   +X local → +X (inalterado, e é ele que separa um do outro na largura)
    //
    // O `y` da âncora é a altura do colchão MAIS meio corpo: o rig nasce com os
    // pés em `y = 0`, e deitado esse plano vira o plano das costas — sem a
    // folga, metade do corpo afunda no edredom.
    const DEITAR = { x: -2.2, y: 0.86, z: -1.02 };
    const deitados = new THREE.Object3D();
    deitados.position.set(DEITAR.x, DEITAR.y, DEITAR.z);
    deitados.rotation.x = -Math.PI / 2;
    w.add(deitados);

    const criado = w.add(envernizar(w.place(nightstand(), -1.05, 0, -2.72)));
    w.blockBox(-1.05, -2.72, 0.24, 0.22);

    const estante = w.add(envernizar(w.place(estanteDeLivros(1.9, 1.1), 0.15, 0, z0 + 0.22)));
    w.blockBox(0.15, z0 + 0.22, 0.55, 0.18);

    const movel = w.add(envernizar(w.place(armario(P.wallMint), ARMARIO.x, 0, ARMARIO.z)));
    w.blockBox(ARMARIO.x, ARMARIO.z, 0.8, 0.32);

    // ---------------------------------------------- parede da esquerda (-X)
    // O espelho fica ao lado do armário na hora de se olhar, mas na parede de
    // -X ele aparece de frente para a câmera em vez de de perfil.
    const espelhoObj = w.add(envernizar(w.place(espelho(P.woodDark), x0 + 0.12, 0, -0.6, Math.PI / 2)));

    const janela = w.add(fundir(w.place(windowFrame(1.6, 1.2), x0 + 0.16, 1.7, 1.0, Math.PI / 2)));

    // A escrivaninha encostada na parede de -X, com o monitor olhando para
    // DENTRO do quarto (`+PI/2`): a frente da peça vira para `+X`, que é onde
    // fica a cadeira e quem senta nela. Ela já esteve girada para o outro lado
    // (`-PI/2`), e aí a tela olhava para a parede e o quarto via só as costas
    // pretas do monitor — o laboratório, que entra por essa tela, achou isso.
    const escrivaninha = w.add(envernizar(w.place(desk(), x0 + 0.5, 0, 2.0, Math.PI / 2)));
    w.blockBox(x0 + 0.5, 2.0, 0.4, 0.82);
    w.add(envernizar(w.place(chair(P.woodDark), x0 + 1.35, 0, 2.0, -Math.PI / 2)));

    // A TELA DE VERDADE do computador, 1,5 cm à frente do plano azul do kit:
    // a área de trabalho com a pasta `AriStory_teste`, que é a porta do
    // laboratório. Filha da escrivaninha, então gira com ela.
    const tela = telaDoComputador(undefined, undefined, bebitoMobileNestaPagina());
    tela.grupo.position.set(0, 1.08, -0.125);
    escrivaninha.add(tela.grupo);
    ajustarSombras(escrivaninha);
    w.onUpdate((dt) => tela.tique(dt));
    w.aoDesmontar(() => tela.descartar());
    // o começo do Natal: os dois escolhendo os enfeites no Papita Delivery, nesta tela (`eventos/natal/pedidoDeNatal.ts`)
    pedidoDeNatalNoQuarto(w, { tela, cadeira: { x: x0 + 1.35, z: 2.0 }, usarOComputador: (g) => computador.trigger(g) });
    const travessia = new Travessia(w);
    /** o meio da tela, no mundo: é para lá que os dois são sugados */
    const meioDaTela = (): THREE.Vector3 => {
      escrivaninha.updateMatrixWorld(true);
      return tela.grupo.getWorldPosition(new THREE.Vector3());
    };

    // ------------------------------------------------------------- enfeites
    // o tapete felpudo, com a franja nas duas pontas
    w.add(fundir(w.place(tapete(2.6, 2.0, P.rug), 0.3, 0, 1.1)));
    // o canto de +X ficava um vazio marrom do tamanho de meia sala
    w.add(fundir(w.place(plantaDeEspada(1.15), W / 2 - 0.75, 0, 0.9)));
    w.blockCircle(W / 2 - 0.75, 0.9, 0.3);
    w.add(envernizar(w.place(pictureFrame(0.6, 0.75, P.flowerPink), -2.2, 1.85, z0 + 0.17)));
    w.add(envernizar(w.place(wallShelf(0.9), 1.05, 1.9, z0 + 0.19)));

    // O quadro de memórias mora no único trecho de parede do fundo que sobrou:
    // entre o quadrinho da cabeceira (acaba em -1.9) e a estante (começa em
    // -0.4). Fica de frente para quem entra, e dá para chegar nele pelo vão
    // entre a cama e a estante, na frente do criado-mudo.
    const mural = w.add(fundir(w.place(muralDeMemorias(1.3, 1.0), MURAL.x, 1.72, z0 + 0.17)));

    // ------------------------------------------------------------------ luz
    // Luz que se VÊ, sem luz de verdade no motor (cada `PointLight` nova faz o
    // three recompilar o shader da cena inteira): o halo da cúpula, o leque
    // morno que o abajur joga na parede atrás dele, e a claridade da janela no
    // chão. Ver `pocaDeLuz` e `claridadeDaJanela` no kit.
    const halo = w.add(w.place(haloDeLampada(0.75), -1.05, 0.76, -2.72));
    const leque = w.add(w.place(pocaDeLuz(0.75, P.luzDeAbajur, 0.4, true), -1.05, 0.95, z0 + 0.16));
    leque.name = 'leque-do-abajur'; // a noite de Natal pendura nele a luz que vai mais longe (`luzDeNatalNoQuarto`)
    const claridadeDoDia = w.add(w.place(claridadeDaJanela(1.6, 1.2, 1.7), x0 + 0.15, 0, 1.0, Math.PI / 2));

    /*
     * O ABAJUR ACENDE E APAGA com um clique (ou um toque) nele — o jeito
     * "apontar e clicar" do laboratório (`w.clicavel`). Não é um `w.interact`
     * de propósito: o criado-mudo fica colado no quadro de memórias, e um
     * segundo balão ali disputaria o "E" com ele.
     */
    const cupula = criado.getObjectByName('cupula') as THREE.Mesh;
    let abajurAceso = true;
    const ligarAbajur = (aceso: boolean): void => {
      abajurAceso = aceso;
      cupula.material = toon(aceso ? P.cupula : P.cupulaApagada, { glow: aceso ? 0.45 : 0, doubleSide: true });
      halo.visible = aceso;
      leque.visible = aceso;
    };
    w.clicavel(criado, {
      dica: 'Abajur',
      alturaDaDica: 1.05,
      aoClicar: (g) => {
        ligarAbajur(!abajurAceso);
        g.som('clique');
      },
    });

    // ------------------------------------------------------- porta pra sala
    w.door({
      x: xPorta, z: D / 2 - 0.7,
      to: 'casa', entry: 'do-quarto',
      label: 'Voltar pra sala', icon: '🚪',
    });

    // ------------------------------------------------------------- o armário
    w.interact({
      id: 'quarto:armario',
      x: ARMARIO.x, z: ARMARIO.z + 1.25, radius: 1.8,
      label: 'Abrir o armário', icon: '🚪',
      highlight: movel,
      onInteract: async (g) => {
        // Primeira vez: as roupas que já estavam lá dentro entram no
        // guarda-roupa de cada um. É o armário dele — as peças não precisam ser
        // ganhas em lugar nenhum. O armário abastece OS DOIS, não só quem abriu.
        //
        // Cada peça vira uma peça do armário de cada um: os armários são
        // separados, então o gorro do Ari e o gorro do Renan são dois gorros e
        // os dois podem se vestir ao mesmo tempo. Sem isto, quem tirasse a peça
        // ficava com ela e o outro não tinha o que vestir.
        //
        // `storeItem` põe roupa no ARMÁRIO, não nas vagas de mão — é ele quem
        // sabe a diferença, e por isso esta cena não mudou quando a regra
        // mudou. E abastece a CADA abertura, não uma vez só: ele recusa o que a
        // pessoa já tem, então repor é de graça, e assim o armário também repõe
        // o que foi descartado — é o armário dele, a roupa mora ali.
        for (const quem of [g.playerId(), g.companionId()]) {
          for (const peca of ROUPAS_DO_ARMARIO) g.storeItem(peca, quem);
          /**
           * A GRAVATINHA DO WALTER NÃO É ESTOQUE DA CASA: ela é presente, e só
           * entra no armário depois que o turno do Mania fecha com três
           * estrelas. Ela mora aqui fora da lista porque a lista é o que o Ari
           * já tinha, e isto é o que os dois conquistaram.
           *
           * Os prêmios da arena de ping pong seguem a mesma regra e nem passam
           * por aqui: quem os repõe é `reporPremios`, no `Game`, porque eles
           * valem também no espelho da boutique — que abre este mesmo painel
           * sem passar pelo armário do quarto.
           */
          if (g.flag('gravata-do-walter')) g.storeItem(ITENS.gravataDoWalter, quem);
        }

        if (!g.flag('armario-aberto')) {
          g.setFlag('armario-aberto');
          await conversa([
            [A, 'Pode mexer, fica à vontade.'],
            [R, 'Tem mais roupa aqui do que no meu apartamento inteiro.'],
          ]);
          g.unlock({
            id: 'armario-do-ari',
            title: 'O armário do Ari',
            place: 'Quarto do Ari',
            note: 'Ele sabe exatamente onde está cada peça. Eu ainda perco meia hora procurando meia.',
            icon: '👕',
          });
        }
        g.abrirGuardaRoupa();
      },
    });

    // ------------------------------------------------------------- o Pelusa
    // A área dele é o miolo do quarto, e os círculos proibidos são os mesmos
    // móveis que bloqueiam a dupla — repetidos aqui, e não lidos do colisor,
    // porque o gato é menor e passa em vão que gente não passa: ele contorna a
    // cama de perto, mas não pode subir no armário nem sumir dentro da planta.
    const pelusa = new Pelusa({
      minX: x0 + 0.8, maxX: W / 2 - 0.8,
      minZ: z0 + 0.9, maxZ: D / 2 - 0.8,
      proibido: [
        { x: -2.2, z: -1.75, r: 1.05 },      // a cama
        { x: -1.05, z: -2.72, r: 0.45 },     // o criado-mudo
        { x: 0.15, z: z0 + 0.22, r: 0.7 },   // a estante
        { x: ARMARIO.x, z: ARMARIO.z, r: 1.0 }, // o armário
        { x: x0 + 0.5, z: 2.0, r: 0.9 },     // a escrivaninha
        { x: W / 2 - 0.75, z: 0.9, r: 0.6 }, // o vaso de planta
      ],
    });
    w.add(pelusa.group);
    // o miado sai do gato, mas quem toca é o motor: a peça não conhece o áudio
    pelusa.aoSoar = () => g0.som('miado');

    const carinho = w.interact({
      id: 'quarto:pelusa',
      x: pelusa.x, z: pelusa.z, radius: 1.15,
      label: 'Fazer carinho no Pelusa', icon: '🐈',
      highlight: pelusa.group,
      onInteract: async (g) => {
        pelusa.receberCarinho();
        g.som('miado');
        if (!g.flag('pelusa-conhecido')) {
          g.setFlag('pelusa-conhecido');
          await conversa([
            [R, 'Esse é o Pelusa?'],
            [A, 'Esse é o Pelusa.'],
            [R, 'Ele deixa pegar?'],
            [A, 'Ele decide na hora. Hoje ele tá deixando.'],
          ]);
          g.unlock({
            id: 'pelusa',
            title: 'O Pelusa',
            place: 'Quarto do Ari',
            note: 'O gato do Ari. Branco, cinza no lombo, e some pelo quarto até você sentar no chão.',
            icon: '🐈',
          });
          return;
        }
        await g.say([w.pick(FALAS_DO_CARINHO)], A);
      },
    });

    const gatoNaSala=pelusaEspiaANeve(g0);
    if(gatoNaSala){pelusa.group.visible=false;carinho.enabled=false;}
    // o prompt anda junto com ele — sem isto o balão fica onde ele estava
    // quando a cena foi montada, e o carinho vira um ponto morto no chão
    w.onUpdate((dt) => {
      if(gatoNaSala)return;
      pelusa.update(dt);
      carinho.moveTo(pelusa.x, pelusa.z);
    });

    // ------------------------------------------------- o quadro de memórias
    w.interact({
      id: 'quarto:memorias',
      x: MURAL.x, z: -2.15, radius: 1.35,
      label: 'Ver memórias', icon: '📌',
      highlight: mural,
      onInteract: async (g) => {
        if (!g.flag('quadro-visto')) {
          g.setFlag('quadro-visto');
          await conversa([
            [A, 'Eu queria um lugar pra pendurar as nossas.'],
            [R, 'Um quadro de memórias.'],
            [A, 'Esse. Cada uma que a gente viver, entra aqui.'],
          ]);
          g.unlock({
            id: 'quadro-de-memorias',
            title: 'O quadro de memórias',
            place: 'Quarto do Ari',
            note: 'Ideia dele. A primeira já estava pregada quando eu vi.',
            icon: '📌',
          });
        }
        g.abrirMemoria('o-pedido');
      },
    });

    // -------------------------------------------------------- as outras coisas
    w.interact({
      id: 'quarto:espelho',
      x: x0 + 0.95, z: -0.6, radius: 1.5,
      label: 'Se olhar no espelho', icon: '🪞',
      highlight: espelhoObj,
      onInteract: async (g) => {
        const vestindo = g.wearables().filter((i) => i !== null).length;
        if (vestindo === 0) {
          await conversa([
            [R, 'Tô bem assim?'],
            [A, 'Tá. Mas tem um armário inteiro logo ali.'],
          ]);
          return;
        }
        await conversa([
          [A, `Olha só, ${g.playerName()}.`],
          [R, 'Ficou bom mesmo.'],
        ]);
      },
    });

    /** os dois deitam na cama, lado a lado, e a câmera vai para cima deles */
    const deitarOsDois = async (g: GameAPI): Promise<void> => {
      g.lockPlayer(true);
      // lado a lado, cada um numa metade da largura da cama
      g.ridePlayer(deitados, new THREE.Vector3(-0.36, 0, 0), 1, 0);
      g.rideCompanion(deitados, new THREE.Vector3(0.36, 0, 0), 1, 0);
      g.setLying(true);
      // Câmera de cima, e não a isométrica de sempre: deitados, os dois
      // apontam para o fundo da cena, e a isométrica encurta justamente essa
      // direção — os corpos viravam dois tocos ao lado das cabeças. De cima
      // eles aparecem inteiros, lado a lado, que é o que a pose tem de bonito.
      g.setCameraOmbro(
        new THREE.Vector3(-0.95, 3.75, 0.35),
        new THREE.Vector3(-2.2, 0.72, -1.75),
      );
      await g.wait(1.1);
    };
    /** levantam, ao lado da cama, e a câmera volta à isométrica */
    const levantarOsDois = (g: GameAPI): void => {
      g.setLying(false);
      g.setCameraOmbro(null);
      g.releasePlayer(-1.3, -0.4, 0);
      g.releaseCompanion(-1.3, 0.25, 0);
      g.lockPlayer(false);
    };

    const deitarNaCama = w.interact({
      id: 'quarto:cama',
      x: -2.2, z: -0.5, radius: 1.6,
      label: 'Deitar na cama', icon: '🛏️',
      highlight: cama,
      onInteract: async (g) => {
        // a quest do presente (o Bebito Mobile): depois da lição 10 do Gatito, deitar aqui vira dormir
        if (presenteDisponivel(g)) {
          const dormir = await g.ask('Deitar um pouco?', ['Deitar', 'Agora não']);
          if (dormir === 0) await sonoDaSurpresa(g, { deitar: deitarOsDois, levantar: levantarOsDois });
          return;
        }
        const quer = await g.ask('Deitar um pouco?', ['Deitar', 'Agora não']);
        if (quer !== 0) {
          await conversa([
            [R, 'Essa cama é bem melhor que a minha.'],
            [A, 'É a mesma cama de sempre.'],
            [R, 'Não é a cama então.'],
          ]);
          return;
        }

        await deitarOsDois(g);

        await conversa([
          [R, 'Essa cama é bem melhor que a minha.'],
          [A, 'É a mesma cama de sempre.'],
          [R, 'Não é a cama então.'],
        ]);

        const ficar = await g.ask('Ficar mais um pouco?', ['Fica', 'Levantar']);
        if (ficar === 0) {
          await conversa([
            [A, 'A gente não precisa fazer nada agora.'],
            [R, 'Eu sei.'],
          ]);
          // um tempo parado, só para o balanço dos braços aparecer
          await g.wait(2.4);
        }

        levantarOsDois(g);

        g.unlock({
          id: 'deitar-junto',
          title: 'Deitar sem motivo',
          place: 'Quarto do Ari',
          note: 'Os dois na cama dele, olhando o teto, sem plano nenhum para o resto da tarde.',
          icon: '🛏️',
        });
      },
    });

    /*
     * O COMPUTADOR: a porta do laboratório (`scenes/laboratorio.ts`), o mundo
     * de teste dentro dele. A conversa da escrivaninha de sempre continua na
     * primeira vez, e é ela que leva até a pasta nova.
     *
     * A cutscene de entrar, com os dois: eles param em frente à tela, a câmera
     * passa para trás deles, a pasta abre, a tela vira redemoinho, e os dois
     * são SUGADOS (a `Travessia`: um clipe de keyframes por âncora). Encolhidos
     * dentro da tela, a cena troca para o laboratório com o véu digital.
     */
    const computador = w.interact({
      id: 'quarto:mesa',
      x: x0 + 1.5, z: 2.0, radius: 1.5,
      label: 'Usar o computador', icon: '💻',
      highlight: escrivaninha,
      onInteract: async (g) => {
        if (!g.flag('lab:pasta-vista')) {
          await conversa([
            [A, 'É daqui que eu te mando mensagem de madrugada.'],
            [R, 'Eu sei. Eu tô acordado do outro lado.'],
            [R, 'Ué. Que pasta é essa? "AriStory_teste".'],
            [A, 'Não lembro de ter criado isso.'],
          ]);
          g.setFlag('lab:pasta-vista');
        }
        /*
         * A ÁREA DE TRABALHO (`docs/QUINTAL.md`): com a chave do Bebito Mobile,
         * o computador abre a tela inteira, com a pasta do laboratório e o
         * Papita Delivery (as compras do quintal). Sem a chave, o de sempre: a
         * pergunta da pasta.
         */
        if (bebitoMobileNestaPagina()) {
          const saida = await g.abrirComputador(conteudoDoComputador(g), (id) => pedirNoPapita(g, id), cofreDeCodigos(g));
          // um código mudou a história: o quarto se refaz já com ela
          if (saida?.tipo === 'codigo') { g.goTo('quarto', 'da-sala', 'digital'); return; }
          if (saida?.tipo !== 'laboratorio') return;
        } else {
          const abrir = await g.ask('Abrir a pasta AriStory_teste?', ['Abrir', 'Agora não']);
          if (abrir !== 0) return;
        }

        // os dois em frente à tela, um de cada lado dela, olhando para ela; a
        // câmera atrás e acima, no meio dos dois — é o vão entre as duas
        // cabeças que deixa a tela aparecer (colados, o cabelo do Renan tapava)
        g.lockPlayer(true);
        const olharTela = -Math.PI / 2;
        g.releasePlayer(-2.2, 1.38, olharTela);
        g.releaseCompanion(-2.2, 2.62, olharTela);
        g.lockPlayer(true);
        const alvo = meioDaTela();
        g.setCameraOmbro(new THREE.Vector3(-0.25, 2.75, 2.05), new THREE.Vector3(-3.6, 1.05, 2.0));
        tela.mudar('abrindo');
        g.som('clique');
        await g.wait(1.7);
        tela.mudar('redemoinho');
        g.som('anel');
        await g.wait(1.0);
        g.som('arcoIris');
        await travessia.sugar(g, alvo, 1.7);
        g.goTo('laboratorio', 'chegada', 'digital');
      },
    });

    /*
     * A VOLTA DO LABORATÓRIO: chegando pela entrada `do-computador`, os dois
     * saem da tela miudinhos e pousam na frente da escrivaninha. A cena
     * descobre que eles vieram de lá pelo lugar onde o motor os pôs no
     * primeiro quadro — pela porta da sala eles nascem do outro lado.
     */
    let primeiroQuadro = true;
    w.onUpdate(() => {
      if (!primeiroQuadro) return;
      primeiroQuadro = false;
      const p = g0.playerPosition();
      if (Math.hypot(p.x - DO_COMPUTADOR.x, p.z - DO_COMPUTADOR.z) > 0.05) return;
      void (async () => {
        tela.mudar('redemoinho');
        g0.focusCamera(travessia.foco);
        g0.som('arcoIris');
        await travessia.cuspir(
          g0,
          meioDaTela(),
          [new THREE.Vector3(DO_COMPUTADOR.x, 0, DO_COMPUTADOR.z), new THREE.Vector3(-1.75, 0, 2.45)],
          Math.PI / 2,
          1.3,
        );
        g0.focusCamera(null);
        tela.mudar('area-de-trabalho');
        if (g0.flag('lab:voltou')) return;
        g0.setFlag('lab:voltou');
        await conversa([
          [R, 'Voltamos.'],
          [A, 'A pasta continua aí. A gente entra quando quiser.'],
        ]);
      })();
    });

    w.interact({
      id: 'quarto:estante',
      x: 0.35, z: -2.2, radius: 1.4,
      label: 'Olhar a estante', icon: '📚',
      highlight: estante,
      onInteract: async (g) => {
        await conversa([
          [R, 'Você leu todos esses?'],
          [A, 'Comecei todos esses.'],
          [A, 'Menos esse. Esse eu li três vezes: Aristóteles e Dante Descobrem os Segredos do Universo.'],
          [R, 'Eu sei. Você me contou o final antes de eu chegar na metade.'],
          [A, 'E o seu tá aqui do lado. A Toca das Raposas.'],
          [R, 'Você guardou.'],
          [A, 'Guardei.'],
        ]);
        if (!g.flag('estante-favoritos')) {
          g.setFlag('estante-favoritos');
          g.unlock({
            id: 'os-dois-livros',
            title: 'Os dois livros',
            place: 'Quarto do Ari',
            note: 'O Aristóteles e Dante é dele. A Toca das Raposas é meu. Ficam na mesma prateleira.',
            icon: '📚',
          });
        }
      },
    });

    // O ESPECIAL DE HALLOWEEN (`docs/HALLOWEEN.md`): do convite até a noite
    // de sono, o Pelusa está na boutique da Estella; depois da festa, o quarto
    // fica de noite e a cama é onde o evento acaba. Sem o `?halloween`, nada muda.
    montarHalloweenNoQuarto(w, {
      pelusa, carinho, cama, deitarNaCama, deitarOsDois, levantarOsDois, ligarAbajur,
      janelas: [janela], claridades: [claridadeDoDia],
    });
    // O FIM DO NATAL (`eventos/natal/fimDoNatal.ts`): depois da foto dos dois
    // na sala, o quarto está de noite e a cama fecha o Natal.
    montarFimDoNatalNoQuarto(w, {
      pelusa, carinho, cama, deitarNaCama, deitarOsDois, levantarOsDois, ligarAbajur,
      janelas: [janela], claridades: [claridadeDoDia],
    });
  },
};
