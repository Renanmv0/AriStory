import { ARI, RENAN } from '../../characters/cast';
import * as T from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { ModeloDeVisitante } from '../../world/visitantesDaPortaria';
import { flashDaFoto, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { BARRAQUINHA, canecaDeChocolate } from '../../world/natal/barraquinhaDeNatal';
import { bonecoDeNeve } from '../../world/pracaDeGelo';
import { FEIRA_DA_CEIA, naBarraquinha } from './clareiraDaCeia';
import type { Gina } from '../../entities/bichos/Gina';

/*
 * AS COISAS PARA A DUPLA FAZER NA CEIA (a etapa 3 da ceia viva, `docs/NATAL.md` §1.5; o Renan pediu "coisas para
 * fazer"). Falas minhas — ninguém deu o texto —, os dois sempre em cena, as falas de quem joga sempre no Ari e as do par no Renan:
 *
 *  - SENTAR NA FOGUEIRA: os dois no tronco da manta, lado a lado, de frente para o fogo e para a câmera;
 *  - o CHOCOLATE QUENTE do Tatá: ele enche duas canecas, os dois tomam ali no balcão;
 *  - a FOTO NO TRENÓ: os dois na frente do trenó, do lado de fora da cerca; a Gina faz o "Xiiis" e o flash;
 *  - o BONECO DE NEVE: os dois rolam as três bolas, empilham, e o boneco fica de vez (a flag), com a cartola e o
 *    nariz de cenoura (o `bonecoDeNeve()` do kit no fim).
 *
 * O relógio das animações é o do jogo (`w.onUpdate`), e não o `g.wait`: num celular lento a câmera e a bola chegam
 * juntas. A ceia expõe os momentos para o teste (`window.jogo.current.world` não sabe deles): `coisas` devolve o
 * estado de cada uma.
 */

const v = (x: number, y: number, z: number): T.Vector3 => new T.Vector3(x, y, z);
const suave = (t: number): number => T.MathUtils.smoothstep(t, 0, 1);
/** o boneco de neve da dupla já está feito (fica na ceia) */
export const BONECO_DA_CEIA = 'natal:2026:boneco-da-ceia';

export interface DePeNaCeia {
  tata: ModeloDeVisitante;
  gina: Gina;
}

export function coisasDaCeia(w: WorldBuilder, g: GameAPI, dePe: DePeNaCeia) {
  let viva = true;
  let passo: ((dt: number) => void) | undefined;
  w.onUpdate((dt) => passo?.(dt));
  w.aoDesmontar(() => { viva = false; passo = undefined; });
  function animar(dur: number, pose: (k: number) => void): Promise<void> {
    if (!viva) return Promise.resolve();
    return new Promise<void>((resolve) => {
      let tempo = 0;
      passo = (dt) => {
        tempo += dt;
        const k = Math.min(1, tempo / dur);
        pose(k);
        if (k === 1) { passo = undefined; resolve(); }
      };
    });
  }
  const esperar = (s: number): Promise<void> => animar(s, () => {});
  const lente = (): number => T.MathUtils.radToDeg(2 * Math.atan(Math.max(0.34, 0.48 * innerHeight / innerWidth)));
  const camera = (de: T.Vector3, para: T.Vector3): void => g.setCameraOmbro(de, para, lente());
  /** o que está acontecendo agora (o teste lê) */
  const estado = { momento: '' as string };

  /** uma âncora no chão do mundo, girada (a dupla monta nela; a rotação mora nela) */
  function ancora(x: number, y: number, z: number, giro: number): T.Object3D {
    const a = new T.Object3D();
    a.position.set(x, y, z);
    a.rotation.y = giro;
    w.root.add(a);
    return a;
  }
  /** monta os dois numa âncora, cada um no seu ponto local, virados para `facing` local */
  function montar(a: T.Object3D, eu: T.Vector3, ele: T.Vector3, facing = 0): void {
    g.lockPlayer(true);
    g.ridePlayer(a, eu, 1, facing);
    g.rideCompanion(a, ele, 1, facing);
  }
  /** desmonta, solta cada um num ponto livre e devolve a câmera */
  function soltar(a: T.Object3D, eu: [number, number], ele: [number, number], giro: number): void {
    g.setSitting(false);
    g.segurarNaCena(g.playerId(), null);
    g.segurarNaCena(g.companionId(), null);
    g.releasePlayer(eu[0], eu[1], giro);
    g.releaseCompanion(ele[0], ele[1], giro);
    g.setCameraOmbro(null);
    a.removeFromParent();
    g.lockPlayer(false);
    estado.momento = '';
  }

  // ================================================================ sentar na fogueira
  const [tx, tz, tg] = FEIRA_DA_CEIA.troncos[0];
  const fogo = FEIRA_DA_CEIA.fogueira;
  // a frente do tronco (para o fogo) e o lado dele
  const fx = Math.sin(tg), fz = Math.cos(tg), lx = Math.cos(tg), lz = -Math.sin(tg);
  w.interact({
    // o ponto fica na ponta de fora do tronco (o lado de trás dele é o caminho do boneco de neve)
    id: 'natal:ceia:fogueira', x: 3.95, z: 4.2, radius: 0.9, label: 'Sentar perto do fogo', icon: '🔥',
    onInteract: async () => {
      const a = ancora(tx, 0, tz, tg);
      // o tronco tem o topo em ~0,39 (raio 0,2); o quadril do rig fica 0,47 abaixo de onde ele senta
      montar(a, v(-0.3, 0.39 - 0.47, 0.02), v(0.3, 0.39 - 0.47, 0.02));
      g.setSitting(true);
      estado.momento = 'fogueira';
      camera(v(fogo.x + 1.35, 1.25, fogo.z + 1.55), v(tx, 0.62, tz));
      try {
        await esperar(0.5);
        await g.say(['Até a neve aqui perto já virou água. Senta mais pra cá.'], RENAN.name);
        await g.say(['Mãos pro fogo, pé pro fogo… e o ombro em você.'], ARI.name);
        await g.say(['O Dogão disse que é goleiro da fogueira. Ele não deixa apagar nem quando boceja.'], RENAN.name);
        if (!g.flag('natal:2026:perto-do-fogo')) {
          g.setFlag('natal:2026:perto-do-fogo');
          g.unlock({ id: 'natal-2026-perto-do-fogo', title: 'Perto do fogo', place: 'Ceia no Villa-Lobos', icon: '🔥',
            note: 'Os dois no tronco da manta xadrez, as mãos para o fogo, a festa toda atrás.' });
        }
        let escolha = 0;
        while (escolha === 0 && viva) {
          await esperar(2.2);
          escolha = await g.ask('Ficar mais um pouco perto do fogo?', ['Ficar', 'Levantar']);
        }
      } finally {
        if (viva) {
          // soltos atrás do tronco, longe do fogo e dos outros troncos
          const bx = tx - fx * 0.78, bz = tz - fz * 0.78;
          soltar(a, [bx - lx * 0.36, bz - lz * 0.36], [bx + lx * 0.36, bz + lz * 0.36], tg + Math.PI);
        }
      }
    },
  });

  // ================================================================ o chocolate quente do Tatá
  const choco = FEIRA_DA_CEIA.chocolate;
  const naFrente = naBarraquinha('chocolate', 0.12, BARRAQUINHA.frente + 0.78);
  w.interact({
    id: 'natal:ceia:chocolate', x: naFrente.x, z: naFrente.z, radius: 1.05, label: 'Tomar um chocolate quente', icon: '☕',
    onInteract: async () => {
      const a = ancora(choco.x, 0, choco.z, choco.giro);
      // os dois de frente para o balcão (o −Z da barraca)
      const eu = v(-0.6, 0, BARRAQUINHA.frente + 0.52), ele = v(0.72, 0, BARRAQUINHA.frente + 0.52);
      montar(a, eu, ele, Math.PI);
      estado.momento = 'chocolate';
      const local = (x: number, y: number, z: number): T.Vector3 => {
        const p = naBarraquinha('chocolate', x, z);
        return v(p.x, y, p.z);
      };
      // o pedido: por cima dos ombros dos dois, o Tatá no meio do quadro (de perto, a cabeça de um tapava tudo; e
      // na altura de 2,45 as duas cabeças ainda escondiam o Tatá baixinho atrás do balcão: mais alto e com a dupla
      // um palmo mais aberta, ele aparece inteiro entre os dois)
      camera(local(0.06, 3.0, 2.75), local(0.06, 0.95, 0.1));
      const canecas = [canecaDeChocolate(P.lacoDoArco), canecaDeChocolate(P.presenteVerde)];
      try {
        dePe.tata.gesticular(1.2);
        await g.say(['Chocolate! Quente! Dois?'], 'Tatá');
        await g.say(['Dois, Tatá. Com marshmallow, por favor.'], ARI.name);
        g.som('despejar');
        dePe.tata.gesticular(1.4);
        await esperar(0.9);
        await g.say(['Pedido saindo! Digo… chegando! Caneca vermelha, caneca verde. Cuidado: quente.'], 'Tatá');
        g.segurarNaCena(g.playerId(), canecas[0]);
        g.segurarNaCena(g.companionId(), canecas[1]);
        g.som('colherNaCaneca');
        // com a caneca na mão, os dois se viram um para o outro, e a câmera vem de lado: os dois de perfil, o balcão
        // e o Tatá atrás
        g.ridePlayer(a, eu, 1, Math.PI / 2);
        g.rideCompanion(a, ele, 1, -Math.PI / 2);
        camera(local(0.06, 1.5, 3.05), local(0.06, 1.0, 0.8));
        estado.momento = 'chocolate:canecas';
        await esperar(0.6);
        await g.say(['Hmm… tem canela. E o marshmallow derretendo em cima.'], RENAN.name);
        await g.say(['Avaliação: cinco estrelas. Sem pressa. Hoje é Natal.'], 'Tatá');
        await g.say(['O Tatá sem pressa? Agora sim é Natal.'], ARI.name);
        if (!g.flag('natal:2026:chocolate-quente')) {
          g.setFlag('natal:2026:chocolate-quente');
          g.unlock({ id: 'natal-2026-chocolate-quente', title: 'Chocolate quente na ceia', place: 'Ceia no Villa-Lobos', icon: '☕',
            note: 'O Tatá largou o celular para encher duas canecas. Uma vermelha e uma verde, com marshmallow e canela.' });
        }
      } finally {
        if (viva) {
          // soltos na frente do balcão, puxados para o lado de dentro da festa: do outro lado fica o montinho de
          // neve da chegada do Capy (o colisor dele, 1 m de raio, chegava até a frente da barraca)
          const meu = naBarraquinha('chocolate', 0.15, 1.0);
          const dele = naBarraquinha('chocolate', 0.75, 1.0);
          soltar(a, [meu.x, meu.z], [dele.x, dele.z], choco.giro);
        }
        for (const c of canecas) c.traverse((o) => (o as T.Mesh).geometry?.dispose());
      }
    },
  });

  // ================================================================ a foto no trenó
  // o trenó mora fora da cerca, na frente-esquerda (`clareiraDaCeia.ts`): (−5,4; 8,5), girado −0,62
  const TRENO = { x: -5.4, z: 8.5, giro: -0.62 };
  const noTreno = (x: number, z: number): { x: number; z: number } => {
    const c = Math.cos(TRENO.giro), s = Math.sin(TRENO.giro);
    return { x: TRENO.x + x * c + z * s, z: TRENO.z - x * s + z * c };
  };
  const flash = new T.Mesh(new T.PlaneGeometry(6, 6), flashDaFoto(P.flashDaFoto));
  flash.name = 'flash-da-foto-do-treno';
  flash.renderOrder = 999;
  flash.frustumCulled = false;
  flash.visible = false;
  w.add(flash);
  let tempoDoFlash = 0;
  w.onUpdate((dt) => {
    if (!flash.visible) return;
    tempoDoFlash += dt;
    flashDaFoto(P.flashDaFoto).opacity = Math.max(0, 1 - tempoDoFlash / 0.7);
    if (tempoDoFlash > 0.7) flash.visible = false;
  });
  w.aoDesmontar(() => flash.geometry.dispose());
  w.interact({
    id: 'natal:ceia:treno', x: -5.0, z: 5.95, radius: 1.0, label: 'Tirar uma foto no trenó', icon: '📸',
    onInteract: async () => {
      // os dois em pé, um de cada lado do trenó, de frente para quem fotografa (lado a lado na frente do encosto,
      // os dois tapavam o trenó inteiro); e a câmera mais alta e mais perto, por cima da cerca: na altura de antes
      // as ripas e o pisca da cerca passavam na frente das pernas dos dois
      const a = ancora(TRENO.x, 0, TRENO.z, TRENO.giro);
      montar(a, v(0.82, 0, -0.8), v(-0.82, 0, -0.8), Math.PI);
      estado.momento = 'treno';
      const p = noTreno(0.05, -3.45);
      const de = v(p.x, 2.85, p.z);
      const alvoP = noTreno(0, -0.55);
      const para = v(alvoP.x, 0.78, alvoP.z);
      camera(de, para);
      dePe.gina.encarar(alvoP.x, alvoP.z);
      try {
        await g.say(['Deixa que eu tiro! Pescoço comprido é tripé de nascença.'], 'Gina');
        await g.say(['Mais pertinho… isso. Um, dois, três…'], 'Gina');
        await g.say(['Xiiis!'], `${ARI.name} e ${RENAN.name}`);
        g.som('fotoFlash');
        await esperar(0.38);
        const dir = para.clone().sub(de).normalize();
        flash.position.copy(de).addScaledVector(dir, 0.35);
        flash.lookAt(de);
        flash.visible = true;
        tempoDoFlash = 0;
        flashDaFoto(P.flashDaFoto).opacity = 1;
        estado.momento = 'treno:flash';
        await esperar(0.9);
        await g.say(['Ficou linda. O trenó, a neve e vocês dois no meio. Vou guardar uma pro álbum da guarita.'], 'Gina');
        if (!g.flag('natal:2026:foto-no-treno')) {
          g.setFlag('natal:2026:foto-no-treno');
          g.unlock({ id: 'natal-2026-foto-no-treno', title: 'Foto no trenó', place: 'Ceia no Villa-Lobos', icon: '🛷',
            note: 'A Gina fez o "Xiiis" do arco. Os dois na frente do trenó vermelho, a neve e o pisca-pisca da cerca atrás.' });
        }
      } finally {
        if (viva) {
          dePe.gina.pararDeEncarar();
          soltar(a, [-4.55, 5.85], [-5.25, 5.75], Math.PI);
        }
      }
    },
  });

  // ================================================================ o boneco de neve
  const B = FEIRA_DA_CEIA.boneco;
  /** o boneco pronto, de frente para o lado da câmera */
  const giroDoBoneco = 0.75;
  let pronto: T.Group | null = null;
  function botarBoneco(): void {
    pronto = bonecoDeNeve(0.7);
    pronto.name = 'boneco-da-ceia';
    pronto.position.set(B.x, 0, B.z);
    pronto.rotation.y = giroDoBoneco;
    w.add(pronto);
  }
  if (g.flag(BONECO_DA_CEIA)) botarBoneco();
  // o colisor nasce junto (feito ou não): o lugar dele é dele
  w.blockCircle(B.x, B.z, 0.38);
  const bolaGeo = new T.SphereGeometry(1, 18, 12);
  w.aoDesmontar(() => bolaGeo.dispose());
  const fazer = w.interact({
    id: 'natal:ceia:boneco', x: B.x - 0.75, z: B.z + 0.85, radius: 0.9,
    label: pronto ? 'Olhar o boneco de vocês' : 'Fazer um boneco de neve', icon: '⛄',
    onInteract: async () => {
      if (pronto) {
        await g.say(['Ele tá de pé ainda! O melhor boneco da ceia.'], RENAN.name);
        await g.say(['O único boneco da ceia.'], ARI.name);
        await g.say(['Por isso mesmo.'], RENAN.name);
        return;
      }
      const a = ancora(B.x, 0, B.z, giroDoBoneco);
      // quem joga à esquerda do boneco, o outro à direita, os dois um passo à frente
      montar(a, v(-0.62, 0, 0.62), v(0.66, 0, 0.5), 0);
      a.updateMatrixWorld(true);
      const noA = (x: number, y: number, z: number): T.Vector3 => a.localToWorld(v(x, y, z));
      estado.momento = 'boneco';
      // (de 1,45 m e a 3 m, quem se abaixa para rolar a base enchia o canto do quadro com a cabeça; e mais para trás,
      // no celular em pé, o tronco da fogueira entrava na frente)
      camera(noA(0.6, 2.05, 3.4), noA(0, 0.55, 0.1));
      const bolas = [0, 1, 2].map(() => {
        const m = new T.Mesh(bolaGeo, toon(P.neveFofa));
        m.visible = false;
        m.castShadow = true;
        a.add(m);
        return m;
      });
      /** rola uma bola de `de` até `ate` (no chão), crescendo de 0,05 até `r` */
      const rolar = (b: T.Mesh, de: [number, number], ate: [number, number], r: number, dur: number): Promise<void> => {
        b.visible = true;
        let rodou = 0;
        let antes = new T.Vector2(de[0], de[1]);
        return animar(dur, (k) => {
          const e = suave(k);
          const raio = 0.05 + (r - 0.05) * e;
          const x = de[0] + (ate[0] - de[0]) * e, z = de[1] + (ate[1] - de[1]) * e;
          rodou += antes.distanceTo(new T.Vector2(x, z)) / raio;
          antes = new T.Vector2(x, z);
          b.scale.setScalar(raio);
          b.position.set(x, raio * 0.94, z);
          b.rotation.x = rodou;
        });
      };
      /** levanta uma bola para cima da outra, num arco */
      const erguer = (b: T.Mesh, ate: T.Vector3, dur: number): Promise<void> => {
        const de = b.position.clone();
        return animar(dur, (k) => {
          const e = suave(k);
          b.position.lerpVectors(de, ate, e);
          b.position.y += Math.sin(Math.PI * k) * 0.25;
        });
      };
      try {
        await g.say(['Neve fofa desse jeito? Tem que virar boneco.'], RENAN.name);
        // a base: quem joga rola
        g.abaixarParaPegar('jogador');
        g.som('pofNaNeve');
        estado.momento = 'boneco:base';
        await rolar(bolas[0], [-0.55, 0.25], [0, 0], 0.3, 1.9);
        g.som('pofNaNeve');
        // o meio: o outro rola, e ergue em cima da base
        g.abaixarParaPegar('parceiro');
        estado.momento = 'boneco:meio';
        await rolar(bolas[1], [0.6, 0.15], [0.42, 0.02], 0.22, 1.5);
        await erguer(bolas[1], v(0.03, 0.71, -0.02), 0.6);
        g.som('pofNaNeve');
        await g.say(['Segura que eu faço a cabeça!'], ARI.name);
        // a cabeça
        g.abaixarParaPegar('jogador');
        estado.momento = 'boneco:cabeca';
        await rolar(bolas[2], [-0.5, 0.3], [-0.38, 0.12], 0.17, 1.1);
        await erguer(bolas[2], v(-0.02, 1.05, 0.01), 0.55);
        g.som('pofNaNeve');
        await g.say(['Agora ele precisa de cara. Galho de braço, cenoura de nariz… e essa cartola eu peguei emprestada do Cookie.'], RENAN.name);
        // pronto: o boneco do kit no lugar das três bolas (a cara, os braços de galho, a cartola e o cachecol)
        for (const b of bolas) b.visible = false;
        botarBoneco();
        g.setFlag(BONECO_DA_CEIA);
        fazer.label = 'Olhar o boneco de vocês';
        g.som('pegar');
        g.soltarCoracoes();
        estado.momento = 'boneco:pronto';
        await esperar(0.7);
        await g.say(['Ficou a sua cara.'], ARI.name);
        await g.say(['Ficou a NOSSA cara.'], RENAN.name);
        g.unlock({ id: 'natal-2026-boneco-da-ceia', title: 'Um boneco só nosso', place: 'Ceia no Villa-Lobos', icon: '⛄',
          note: 'Três bolas de neve roladas a quatro mãos, do lado da fogueira. Ele ficou lá, de cartola, olhando a ceia.' });
      } finally {
        for (const b of bolas) b.removeFromParent();
        if (viva) soltar(a, [B.x - 0.95, B.z + 0.9], [B.x - 0.2, B.z + 1.25], giroDoBoneco + Math.PI);
      }
    },
  });

  // o gancho de teste
  w.root.userData.coisasDaCeia = { estado, boneco: () => pronto };
  return { estado, boneco: () => pronto };
}
