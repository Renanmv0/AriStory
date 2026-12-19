import * as T from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Bicho } from '../../entities/bichos/Bicho';
import { JeanLuc } from '../../entities/bichos/JeanLuc';
import { PALETTE as P } from '../../palette';
import { ARI, RENAN } from '../../characters/cast';
import { toon } from '../../core/materials';
import { canecaDeChocolate } from '../../world/natal/barraquinhaDeNatal';
import { GritoNoAr } from '../../world/natal/faixaDaTorcida';
import { KIT_DO_CHOCOLATE, MEMORIA_DO_SHOW, darKitDoJeanLuc, type LagoDoShow, type PalcoDoGelo, type PlateiaDoShow } from './showNoGelo';

/*
 * O CHOCOLATE QUENTE COM O JEAN-LUC (NATAL.md §5.11, pedidos do Renan, 2026-12-18: "cada kit vem de uma coisa
 * diferente", e a cena como ele escreveu: "ele estaria sentado descansando depois do show dele no banco do lado da
 * mesa de ping pong e chamaria a gente pra sentar com ele, daí o Walter passaria trazendo uns chocolates quentes para
 * nós 3"). Depois do show, o Jean-Luc descansa no BANCO DA ARENA DE PING PONG e, quando a
 * dupla passa perto, chama (o balão "Mes amis! Ici!"). O E no banco senta os dois um de cada lado dele; ele grita pelo
 * Walter, que atravessa a arena com três canecas na bandeja; ele conta de Paris, toma um gole e fica com um bigode de
 * chantilly (e diz que é moda em Paris); e dá o kit INVERNO EM PARIS (`KIT_DO_CHOCOLATE`). Tudo no relógio do jogo,
 * com a câmera passeando entre as tomadas.
 *
 * UM JEAN-LUC SÓ NA TELA: o do banco é uma cópia (como o fiscal da ceia, `fiscalDaCeia.ts`); enquanto ele espera, o
 * morador do parque some e a conversa de sempre dele fica desligada (um prompt por personagem), e o "Sentar no banco"
 * de sempre dá lugar ao dele. A cópia não espera durante o show, a foto da turma e qualquer partida na mesa de ping
 * pong (a trava dos moradores): aí o Jean-Luc de verdade é quem está em cena. Depois do kit, tudo volta.
 *
 * As falas são PROVISÓRIAS (escritas aqui, não pelo Renan).
 */

export const MEMORIA_DO_CHOCOLATE = 'natal-2026-chocolate-com-o-jean-luc';
/** o banco da arena de ping pong (`BANCO_PING` em `scenes/villaLobos.ts`): de frente para a mesa, o `+Z` */
export const BANCO_DO_CHOCOLATE = { x: -14.5, z: 21.9 } as const;
/** o assento do banco de praça (`BANCO_DE_PRACA`): é onde o pato fica em pé — pato sentado vira uma bola */
const ASSENTO = 0.53;
/** meia distância entre os dois no banco, com o Jean-Luc no meio (o banco tem 1,9) */
const LADO = 0.62;
/** de onde o Walter vem e para onde ele traz as canecas (o corredor entre o banco e a mesa) */
const WALTER_VEM = { x: -9.0, z: 23.1 };
const WALTER_SERVE = { x: -14.5, z: 23.12 };

/** o ritmo da cena (o teste acelera) */
export const ritmoDoChocolate = { vezes: 1 };

export interface ChocolateComOJeanLuc {
  /** o Jean-Luc esperando no banco agora (o show acabou e o kit ainda não foi dado) */
  esperando(): boolean;
}

/** o bigode de chantilly (no referencial da cabeça, em cima do bico) */
function bigodeDeChantilly(): T.Group {
  const g = new T.Group();
  g.name = 'bigode-de-chantilly';
  const creme = toon(P.peluciaBranca);
  // de bigode mesmo: grosso no meio do bico e enrolando para cima nas pontas, por cima do bico
  for (const [x, y, z, r] of [
    [0, 0.014, 0.172, 0.03], [-0.034, 0.012, 0.165, 0.029], [0.034, 0.012, 0.165, 0.029],
    [-0.066, 0.02, 0.148, 0.025], [0.066, 0.02, 0.148, 0.025], [-0.088, 0.04, 0.132, 0.02], [0.088, 0.04, 0.132, 0.02],
  ] as const) {
    const bola = new T.Mesh(new T.SphereGeometry(r, 10, 8), creme);
    bola.position.set(x, y, z);
    bola.scale.set(1.25, 0.85, 1);
    g.add(bola);
  }
  g.visible = false;
  return g;
}

export function montarChocolateComOJeanLuc(
  w: WorldBuilder,
  lago: LagoDoShow,
  plateia: PlateiaDoShow,
  palco: PalcoDoGelo,
  vestir: (b: Bicho) => void,
  /** a trava dos moradores do parque: a foto da turma e as partidas de ping pong levam o Jean-Luc de verdade */
  travaDosMoradores?: { festa: boolean; quem?: string | null },
): ChocolateComOJeanLuc {
  const A = ARI.name, R = RENAN.name;
  const B = BANCO_DO_CHOCOLATE;
  const v = (x: number, y: number, z: number): T.Vector3 => new T.Vector3(x, y, z);
  /** um ponto em volta do banco (o `+Z` é a frente dele, para a mesa de ping pong) */
  const noBanco = (x: number, y: number, z: number): T.Vector3 => v(B.x + x, y, B.z + z);

  // ------------------------------------------------- o Jean-Luc do banco (uma cópia, como o fiscal da ceia)
  const pato = new JeanLuc({ minX: B.x - 0.1, maxX: B.x + 0.1, minZ: B.z - 0.1, maxZ: B.z + 0.1 });
  pato.entrarEmServico();
  pato.aoSoar = null;
  w.add(pato.group);
  vestir(pato);
  const bigode = bigodeDeChantilly();
  pato.cabecaDoPato.add(bigode);
  const sentarOPato = (): void => {
    pato.group.position.set(B.x, ASSENTO, B.z + 0.02);
    pato.group.rotation.y = 0;
    pato.pararDeEncarar();
  };
  sentarOPato();
  pato.group.visible = false;
  // o balão do chamado ("Mes amis! Ici!")
  const chamado = new GritoNoAr(P.azulFranca);
  chamado.tamanho = 1.05;
  w.root.add(chamado.sprite);
  chamado.sprite.position.set(B.x, 0, B.z);
  chamado.sprite.userData.altura = ASSENTO + 0.72;

  // a caneca dele, na ponta da asa (no lugar da raquete, que fica guardada durante a cena)
  const canecaDele = canecaDeChocolate(P.lacoDoArco);
  canecaDele.visible = false;
  const punho = pato.raqueteNaMao;
  punho.parent?.add(canecaDele);
  canecaDele.position.copy(punho.position).add(v(0.0, -0.02, 0.03));

  // as três canecas na bandeja do Walter (só enquanto ele vem servindo)
  const walter = plateia.walter;
  const naBandeja = new T.Group();
  naBandeja.name = 'canecas-do-chocolate';
  for (const [x, z, giro, cor] of [[-0.05, 0.04, 0.4, P.canecaDeNatal], [0.05, 0.04, 2.2, P.presenteVerde], [0, -0.05, -1.1, P.lacoDoArco]] as const) {
    const m = canecaDeChocolate(cor);
    m.scale.setScalar(0.62);
    m.position.set(x, 0.005, z);
    m.rotation.y = giro;
    naBandeja.add(m);
  }
  naBandeja.visible = false;
  walter?.bandeja.add(naBandeja);
  // as da mão da dupla
  const canecas = [canecaDeChocolate(P.canecaDeNatal), canecaDeChocolate(P.presenteVerde)];

  const morador = lago.jeanLuc;
  const conversaDoMorador = w.interactables.find((i) => i.id === 'parque:jean-luc');
  const moradorAntes = { visivel: morador.group.visible, conversa: conversaDoMorador?.enabled ?? false };
  // o "Sentar no banco" de sempre: enquanto ele espera ali, o E do banco é o dele
  const bancoDeSempre = w.interactables.find((i) => i.id === `banco:${B.x.toFixed(1)},${B.z.toFixed(1)}`);

  const frente = noBanco(0, 0, 0.95);
  const prompt = w.interact({
    id: 'natal:dia:chocolate-com-o-jean-luc', x: frente.x, z: frente.z, radius: 1.5, priority: 1,
    label: 'Sentar com o Jean-Luc', icon: '☕', highlight: pato.group,
    onInteract: async (g) => { await cena(g); },
  });
  prompt.enabled = false;

  const pendente = (g: GameAPI): boolean => g.flag(MEMORIA_DO_SHOW) && !g.flag(KIT_DO_CHOCOLATE.flag);
  let rodando = false;
  let esperava = false;
  /** quando ele chamou a dupla pela última vez (chama de novo só depois de um tempo, e só se ela se afastou) */
  let chamou = -1e9, perto = false;

  // ------------------------------------------------- o relógio da cena (o do jogo, acelerável pelo teste)
  const esperas: Array<{ falta: number; pronto: () => void }> = [];
  const tiques: Array<(dt: number) => boolean> = [];
  const esperar = (s: number): Promise<void> => new Promise((pronto) => { esperas.push({ falta: s, pronto }); });

  // ------------------------------------------------- a câmera que passeia entre as tomadas
  const emPe = (): boolean => innerWidth / innerHeight < 0.8;
  const cam = { de: v(0, 0, 0), para: v(0, 0, 0), fov: 45, ativa: false };
  const alvo = { de: v(0, 0, 0), para: v(0, 0, 0), fov: 45, segue: null as null | (() => T.Vector3) };
  let tomadaAtual = '';
  /**
   * uma tomada; `corte` pula direto, sem deslizar. No celular em pé a tela é estreita: a lente ABRE (o campo de visão
   * é o vertical, e o de lado é ele vezes a proporção da tela) e recua só um pouco — recuando muito, a câmera entrava
   * na mesa de ping pong, que fica logo atrás dela.
   */
  const tomada = (nome: string, de: T.Vector3, para: T.Vector3, fovDeitado: number, corte = false, segue: (() => T.Vector3) | null = null): void => {
    tomadaAtual = nome;
    const d = emPe() ? para.clone().add(de.clone().sub(para).multiplyScalar(1.2)) : de;
    const fov = emPe() ? Math.min(80, fovDeitado * 1.75) : fovDeitado;
    alvo.de.copy(d);
    alvo.para.copy(para);
    alvo.fov = fov;
    alvo.segue = segue;
    if (corte || !cam.ativa) { cam.de.copy(d); cam.para.copy(para); cam.fov = fov; cam.ativa = true; }
  };

  w.onUpdate((quadro, tempo) => {
    const g = w.game;
    const dt = quadro * ritmoDoChocolate.vezes;
    for (let i = esperas.length - 1; i >= 0; i--) {
      esperas[i].falta -= dt;
      if (esperas[i].falta <= 0) esperas.splice(i, 1)[0].pronto();
    }
    for (let i = tiques.length - 1; i >= 0; i--) if (tiques[i](dt)) tiques.splice(i, 1);
    if (rodando && cam.ativa) {
      const k = 1 - Math.exp(-3.2 * dt);
      cam.de.lerp(alvo.de, k);
      cam.para.lerp(alvo.segue ? alvo.segue() : alvo.para, k);
      cam.fov += (alvo.fov - cam.fov) * k;
      g.setCameraOmbro(cam.de, cam.para, cam.fov);
    }

    // o Jean-Luc só espera com o parque livre: o show, a foto da turma e as partidas levam o de verdade
    const trava = travaDosMoradores;
    const espera = pendente(g) && !palco.tocando() && !trava?.festa && !trava?.quem;
    if (espera !== esperava && !rodando) {
      esperava = espera;
      pato.group.visible = espera;
      if (bancoDeSempre) bancoDeSempre.enabled = !espera;
      // (como o morador estava é o que a cena montou — guardado uma vez só: o show também esconde e devolve ele)
      if (!espera) {
        morador.group.visible = moradorAntes.visivel;
        if (conversaDoMorador) conversaDoMorador.enabled = moradorAntes.conversa;
      }
    }
    // um Jean-Luc só na tela: enquanto o do banco espera, o morador some e a conversa dele espera
    // (a marca diz à foto da turma que ele está no parque, só sentado no banco: ela o leva mesmo escondido)
    morador.group.userData.naMesinhaDoChocolate = esperava && !rodando;
    if (esperava && !rodando) {
      morador.group.visible = false;
      if (conversaDoMorador) conversaDoMorador.enabled = false;
      if (bancoDeSempre) bancoDeSempre.enabled = false;
      // ELE CHAMA: a dupla passando a uns 8 m, ele pula no banco, grasna e o balão sobe (de novo só depois de ela
      // se afastar e de um tempo, para não virar sirene)
      const p = g.playerPosition();
      const d = Math.hypot(p.x - B.x, p.z - B.z);
      if (d < 8 && d > 1.6 && !perto && tempo - chamou > 25 && !g.emDialogo()) {
        chamou = tempo;
        pato.comemorar(1.2);
        pato.encarar(p.x, p.z);
        g.som('pato');
        chamado.gritar('Mes amis! Ici!', 2.6);
      }
      if (d > 11) { perto = false; pato.pararDeEncarar(); }
      else if (d < 8) perto = true;
    }
    chamado.update(quadro);
    prompt.enabled = esperava && !rodando && !plateia.ocupado.ativa;
    if (pato.group.visible) pato.update(dt);
  });

  const conversa = async (g: GameAPI, falas: Array<readonly [string, string]>): Promise<void> => {
    for (const [quem, texto] of falas) await g.say([texto], quem);
  };
  /** o pato vira para a câmera (para quem ele conta) ou para um lado */
  const olharPara = (p: T.Vector3): void => pato.encarar(p.x, p.z);

  async function cena(g: GameAPI): Promise<void> {
    if (rodando || !pendente(g)) return;
    rodando = true;
    prompt.enabled = false;
    chamado.sprite.visible = false;
    plateia.ocupado.ativa = true;
    g.lockPlayer(true);
    g.bloquearTroca(true);
    // o Walter: de onde estava, para devolver
    const walterAntes = walter ? { pos: walter.group.position.clone(), giro: walter.group.rotation.y, visivel: walter.group.visible } : null;
    const assento = new T.Object3D();
    assento.position.set(B.x, 0, B.z);
    assento.rotation.y = Math.PI;
    w.root.add(assento);
    try {
      const soltas = w.root.userData.bolinhasDeNeve as { ocupado?: () => boolean } | undefined;
      for (let i = 0; i < 60 && soltas?.ocupado?.(); i++) await g.wait(0.1);
      await g.escurecerTela(true);
      // ---------------- os dois no banco, um de cada lado dele (o mesmo jeito do "Sentar no banco": a âncora meia
      // volta girada e os dois a `π`)
      g.ridePlayer(assento, v(-LADO, 0.06, 0.02), 1, Math.PI);
      g.rideCompanion(assento, v(LADO, 0.06, 0.02), 1, Math.PI);
      g.setSitting(true);
      sentarOPato();
      // o Walter fora do quadro, pronto para vir
      if (walter) {
        walter.entrarEmServico();
        walter.group.visible = true;
        walter.group.position.set(WALTER_VEM.x, 0, WALTER_VEM.z);
        naBandeja.visible = true;
      }
      // ---------------- 1. os três no banco: de frente, um três-quartos do lado da mesa
      tomada('banco', noBanco(2.35, 1.55, 2.75), noBanco(-0.05, 0.78, 0.05), 44, true);
      olharPara(noBanco(1.6, 0, 2.6));
      g.setCameraOmbro(cam.de, cam.para, cam.fov);
      await g.wait(0.2);
      await g.escurecerTela(false);
      pato.comemorar(1.4);
      g.som('pato');
      await conversa(g, [
        ['Jean-Luc', 'Ah, mes amis! Sentem, sentem. Depois de um show, até uma estrela precisa de um banquinho.'],
        [A, 'Você tava incrível, Jean-Luc! E aquele quádruplo?!'],
        ['Jean-Luc', 'Quádruplo? Pff. Foi um quíntuplo. O quinto giro foi por dentro, ninguém vê.'],
      ]);
      // ---------------- 2. ele chama o Walter: a câmera vira para o corredor da arena, e o Walter chega servindo
      tomada('chama', noBanco(-1.15, 1.5, 2.25), noBanco(0.1, 0.9, 0.0), 42);
      olharPara(noBanco(4, 0, 1.3));
      await esperar(0.4);
      pato.comemorar(1.0);
      g.som('pato');
      await conversa(g, [
        ['Jean-Luc', 'WALTEEER! Trois chocolats chauds, s\'il vous plaît!'],
      ]);
      if (walter) {
        // do canto esquerdo do banco, rente, olhando o corredor: o Walter vem vindo com a bandeja nas costas
        const ondeOWalter = (): T.Vector3 => walter.group.position.clone().add(v(0, 0.45, 0));
        tomada('walter', noBanco(-3.1, 1.75, 1.75), ondeOWalter(), 44, true, () => {
          const p = ondeOWalter();
          // o olhar fica entre o Walter e o banco: os dois no quadro quando ele chega
          return p.lerp(noBanco(0, 0.7, 0.6), 0.25);
        });
        g.som('latido');
        walter.gesto('latir', 1);
        await Promise.race([walter.irPara(WALTER_SERVE.x, WALTER_SERVE.z, 2.1), esperar(6)]);
        walter.group.position.set(WALTER_SERVE.x, 0, WALTER_SERVE.z);
        walter.encarar(B.x, B.z);
        await esperar(0.35);
        // a mesura de garçom: ele oferece a bandeja, e cada um pega a sua
        walter.gesto('reverencia', 1);
        tomada('servindo', noBanco(2.2, 1.85, 2.75), noBanco(-0.1, 0.62, 0.75), 46);
        await conversa(g, [['Walter', 'Au! Au!']]);
        naBandeja.visible = false;
      }
      // no colo de cada um, entre as mãos: sentado no banco, o braço do rig descansa do lado do corpo, e a caneca na
      // mão ficava escondida no braço do banco
      for (const [i, lado] of [[0, -LADO], [1, LADO]] as const) {
        canecas[i].scale.setScalar(1.35);
        canecas[i].position.set(lado * 0.92, 0.64, -0.2);
        canecas[i].rotation.y = i ? 2.4 : 0.7;
        assento.add(canecas[i]);
      }
      punho.visible = false;
      canecaDele.visible = true;
      g.som('colherNaCaneca');
      await esperar(0.3);
      await conversa(g, [
        [R, 'Ele disse "cuidado, tá quente". Valeu, Walter!'],
      ]);
      if (walter) {
        walter.gesto('latir', 1, 'reverencia');
        g.som('latido');
        // e volta para o lugar dele, pelo mesmo corredor
        void walter.irPara(WALTER_VEM.x, WALTER_VEM.z, 1.8);
      }
      // ---------------- 3. a história de Paris: de perto, ele contando para a câmera
      const olhoDele = noBanco(0.55, 1.12, 1.42);
      tomada('paris', olhoDele, noBanco(0, 0.98, 0.05), 36);
      olharPara(olhoDele);
      await esperar(0.5);
      await conversa(g, [
        ['Jean-Luc', 'Em Paris, no inverno, eu patinava na frente do Hôtel de Ville. De boina, cachecol e luva sem dedo — para aplaudir sem passar frio.'],
        ['Jean-Luc', 'E depois, sempre: un chocolat chaud à la parisienne. Tão grosso que a colher fica em pé. Comme ça…'],
      ]);
      // o gole (a cabeça desce até a caneca e volta), e o bigode
      g.som('colherNaCaneca');
      pato.comemorar(0.6);
      await esperar(0.5);
      bigode.visible = true;
      // ---------------- 4. a reação: os dois olhando para ele, ele com o bigode de chantilly
      tomada('bigode', noBanco(-1.25, 1.3, 2.0), noBanco(0.1, 0.86, 0.02), 42);
      olharPara(noBanco(-1.25, 0, 2.0));
      await esperar(0.6);
      await conversa(g, [
        [A, 'Jean-Luc… tem chantilly no seu bico.'],
        ['Jean-Luc', 'Non. É um bigode de inverno. Muito chique em Paris. Todo mundo usa.'],
        [R, 'Então fica. Combina com você.'],
      ]);
      // ---------------- 5. o presente: de frente para os três
      tomada('kit', noBanco(0.25, 1.45, 2.05), noBanco(0, 0.8, 0.05), 46);
      olharPara(noBanco(0.25, 0, 2.05));
      await esperar(0.5);
      pato.comemorar(1.2);
      await conversa(g, [
        ['Jean-Luc', 'Tenez: o meu estilo de inverno. A boina com azevinho, o cachecol tricolor, o trench creme e as luvas sem dedos — um vermelho e um marinho.'],
        [A, 'A gente vai parecer dois parisienses passeando no Villa-Lobos.'],
        [R, 'Merci beaucoup, Jean-Luc!'],
        ['Jean-Luc', 'De rien! E agora, se me dão licença… este bigode precisa de mais chocolat.'],
      ]);
      darKitDoJeanLuc(g, KIT_DO_CHOCOLATE);
      if (!g.flag(MEMORIA_DO_CHOCOLATE)) {
        g.setFlag(MEMORIA_DO_CHOCOLATE);
        g.unlock({
          id: MEMORIA_DO_CHOCOLATE, title: 'Chocolate à la parisienne', place: 'Parque Villa Lobos', icon: '☕',
          note: 'Depois do show no gelo, o Jean-Luc descansava no banco do ping pong e chamou a gente. O Walter trouxe três chocolates quentes, ele contou de Paris, ficou com um bigode de chantilly ("é moda lá") e deu o estilo de inverno dele para os dois.',
        });
      }
      await g.escurecerTela(true);
    } finally {
      // ---------------- tudo de volta: os dois de pé na frente do banco, a câmera, as mãos, o Walter, e um Jean-Luc só
      rodando = false;
      cam.ativa = false;
      tomadaAtual = '';
      tiques.length = 0;
      for (const c of canecas) c.removeFromParent();
      g.setSitting(false);
      g.setCameraOmbro(null);
      const f = noBanco(-0.55, 0, 1.0), f2 = noBanco(0.55, 0, 1.0);
      g.releasePlayer(f.x, f.z, Math.PI);
      g.releaseCompanion(f2.x, f2.z, Math.PI);
      w.root.remove(assento);
      canecaDele.visible = false;
      punho.visible = true;
      bigode.visible = false;
      naBandeja.visible = false;
      sentarOPato();
      if (walter && walterAntes) {
        walter.group.position.copy(walterAntes.pos);
        walter.group.rotation.y = walterAntes.giro;
        walter.group.visible = walterAntes.visivel;
        walter.pararDeEncarar();
        if (plateia.deServico.has(walter)) walter.entrarEmServico();
        else walter.voltarAPassear();
      }
      plateia.ocupado.ativa = false;
      g.bloquearTroca(false);
      g.lockPlayer(false);
      await g.escurecerTela(false);
    }
  }

  w.root.userData.chocolateComOJeanLuc = {
    ritmo: ritmoDoChocolate,
    esperando: () => esperava,
    rodando: () => rodando,
    tomada: () => tomadaAtual,
    prompt: () => ({ x: prompt.x, z: prompt.z, enabled: prompt.enabled, label: prompt.label }),
    banco: () => ({ x: B.x, z: B.z, deSempre: bancoDeSempre?.enabled ?? null }),
    chamou: () => chamado.gritando,
    bigode: () => bigode.visible,
    /** as canecas na mão de cada um da dupla (e na asa dele) */
    maos: () => [!!canecas[0].parent, !!canecas[1].parent, canecaDele.visible],
    walter: () => (walter ? { x: walter.group.position.x, z: walter.group.position.z, bandeja: naBandeja.visible } : null),
    jeanLuc: () => ({
      copia: pato.group.visible, morador: morador.group.visible, conversa: conversaDoMorador?.enabled ?? null,
      x: pato.group.position.x, y: pato.group.position.y, z: pato.group.position.z,
    }),
  };
  return { esperando: () => esperava };
}
