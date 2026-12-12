import * as THREE from 'three';
import { lenteEmPe } from './lenteEmPe';
import { flat, toon } from '../../core/materials';
import type { GameAPI } from '../../core/types';
import { PALETTE as P } from '../../palette';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { geoEstrela, type ArvoreDaSala, type EtapaDaArvore } from '../../world/natal/arvoreDaSala';
import { banquinhoDeSubir, guirlandaDaPorta, piscaEmbolado, type CaixaDeEnfeites, type CentroDeMesa, type PiscaDaJanela } from '../../world/natal/enfeitesDaSala';
import { peluciaDaArvore } from '../../world/natal/peluciasDaArvore';

/*
 * A MONTAGEM DE NATAL (a abertura do evento; pedido do Renan, 2026-12-03: "uma animação bonitinha com nós dois
 * arrumando a casa juntos, uma pequena montagem de nós arrumando diferentes partes da casa no começo do evento" —
 * "sem falas, só a cutscene mesmo"). Quem joga abre a caixa de enfeites da sala e a montagem roda sozinha, em
 * tomadas com um piscar de tela entre elas e a música da caixinha (`'montagem-de-natal'`):
 *
 *   1. a CAIXA: os dois abaixam, as abas abrem, o Renan tira o pisca embolado;
 *   2. os GALHOS: o Ari monta a árvore andar por andar, e o Renan briga com o novelo;
 *   3. o PISCA: o Renan dá a volta na árvore com o fio (o novelo vai encolhendo) e testa — acende e apaga;
 *   4. as BOLAS e os ENFEITES: os dois pendurando, de baixo para cima;
 *   5. as PELÚCIAS e o FESTÃO: o Ari pendura a turma, o Renan passa a fita;
 *   6. a PORTA: o Ari traz a guirlanda, o Renan prega (toc, toc);
 *   7. a MESA: o centro de mesa e as três velas acesas uma a uma;
 *   8. a JANELA: o pisca no caixilho, acendendo em fila;
 *   9. a ESTRELA: o Ari sobe no banquinho, o Renan segura, e ela vai lá para cima;
 *  10. os PRESENTES no pé, e os dois um passo atrás, olhando, com os corações.
 *
 * Quem faz o quê é escolha nossa (o Renan deixou): a árvore, os enfeites, as pelúcias e a estrela são do Ari; o
 * pisca (de novo enroscado: o chifrinho da fantasia dele já conta essa história), o festão, a guirlanda, as velas e
 * a janela são do Renan. A montagem anda no relógio do jogo (`ritmo.vezes`, que o teste acelera), e o motor só
 * empresta os gestos que já existem: abaixar para pegar, os braços erguidos segurando (`lavarNaCena`, a mangueira),
 * o esfregar (a esponja: o novelo nas mãos) e o pulinho de comemorar.
 */

export interface PecasDaMontagem {
  arvore: ArvoreDaSala;
  caixa: CaixaDeEnfeites;
  /** a guirlanda já presa na porta (escondida até ser pregada) */
  guirlanda: THREE.Object3D;
  centro: CentroDeMesa;
  pisca: PiscaDaJanela;
  /** onde as coisas estão, no mundo */
  lugares: {
    arvore: { x: number; z: number };
    caixa: { x: number; z: number };
    porta: { x: number; z: number };
    /** o centro de mesa (o meio da coroa, em cima do tampo) */
    mesa: THREE.Vector3;
    /** o meio do pé da janela do pisca, e a altura do alto dela */
    janela: { x: number; z: number; y0: number; alto: number };
  };
  /** o que a casa ganha sem animação de pôr (os pisca-piscas, as meias, a luz mais baixa): no escuro do fim */
  noEscuroDoFim?: () => void;
}

export interface Montagem {
  /** roda a montagem inteira (resolve no fim, com a câmera de volta e os dois soltos) */
  rodar(): Promise<void>;
  /** o relógio da montagem (o teste acelera) */
  readonly ritmo: { vezes: number };
  /** a tomada que está passando agora (o teste fotografa cada uma) */
  readonly tomada: () => string;
}

/** o ângulo, no chão, de quem está em `(x, z)` olhando para `(ox, oz)` (o `facing` do rig) */
const olhando = (x: number, z: number, ox: number, oz: number): number => Math.atan2(ox - x, oz - z);

export function montagemDaCasa(w: WorldBuilder, pecas: PecasDaMontagem): Montagem {
  const g: GameAPI = w.game;
  const { arvore, caixa, centro, pisca, lugares } = pecas;
  const T = lugares.arvore;
  /** um ponto em volta da árvore, no ângulo `a` (o lado da câmera de sempre é `π/4`) e a `d` metros */
  const emVolta = (a: number, d: number): [number, number] => [T.x + Math.cos(a) * d, T.z + Math.sin(a) * d];
  const FRENTE = Math.PI / 4;
  /**
   * o ângulo de onde a câmera da montagem olha a árvore: perto da frente dela (o lado das pelúcias), mas puxado
   * para dentro da sala — a câmera de cena não pode passar da parede da rua
   */
  const CAM = 0.3;
  const ALT = emVolta(CAM + 1.35, 1.12); // o lado do Ari
  const REN = emVolta(CAM - 1.35, 1.12); // o lado do Renan
  /** a câmera em volta da árvore, no ângulo `a`, a `d` metros e na altura `y` */
  const daArvore = (a: number, d: number, y: number): THREE.Vector3 => new THREE.Vector3(T.x + Math.cos(a) * d, y, T.z + Math.sin(a) * d);

  // ------------------------------------------------- o relógio
  const ritmo = { vezes: 1 };
  const tarefas: Array<{ dur: number; t: number; f: (k: number) => void; fim: () => void }> = [];
  let viva = true;
  let nomeDaTomada = '';
  const animar = (dur: number, f: (k: number) => void = () => {}): Promise<void> =>
    new Promise((fim) => {
      if (!viva) { fim(); return; }
      tarefas.push({ dur, t: 0, f, fim });
    });
  const esperar = (dur: number): Promise<void> => animar(dur);
  w.onUpdate((dt0) => {
    const dt = dt0 * ritmo.vezes;
    for (let i = tarefas.length - 1; i >= 0; i--) {
      const ta = tarefas[i];
      ta.t += dt;
      const k = Math.min(1, ta.t / ta.dur);
      ta.f(k);
      if (k >= 1) {
        tarefas.splice(i, 1);
        ta.fim();
      }
    }
    centro.update(dt);
    pisca.update(dt);
  });
  w.aoDesmontar(() => {
    viva = false;
    for (const ta of tarefas.splice(0)) ta.fim();
  });

  // ------------------------------------------------- quem é quem, e onde
  type Pessoa = 'ari' | 'renan';
  const papel = (quem: Pessoa): 'jogador' | 'parceiro' => ((g.playerId() === 'ari') === (quem === 'ari') ? 'jogador' : 'parceiro');
  const por = (quem: Pessoa, x: number, z: number, ox: number, oz: number): void => {
    if (papel(quem) === 'jogador') {
      g.releasePlayer(x, z, olhando(x, z, ox, oz));
      g.lockPlayer(true);
    } else {
      g.releaseCompanion(x, z, olhando(x, z, ox, oz));
      g.holdCompanion(ox, oz);
    }
  };
  const naMao = (quem: Pessoa, obj: THREE.Object3D | null, pose: 'upright' | 'none' = 'none'): void => g.segurarNaCena(quem, obj, pose);
  const bracos = (quem: Pessoa, pose: 'esponja' | 'mangueira' | null, alto = 0): void => g.lavarNaCena(papel(quem), pose, alto);
  const pegar = (quem: Pessoa): void => g.abaixarParaPegar(papel(quem));
  const pular = (quem: Pessoa): void => g.comemorar(papel(quem));
  const soltarTudo = (): void => {
    for (const q of ['ari', 'renan'] as const) {
      naMao(q, null);
      bracos(q, null);
    }
  };
  /** a altura da mão para alcançar `y` (0 baixo, 1 os braços lá em cima) */
  const alcance = (y: number): number => THREE.MathUtils.clamp((y - 0.55) / 1.35, 0, 1);

  // ------------------------------------------------- a câmera
  const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
  /** uma tomada que DESLIZA devagar de `de` para `ate`, olhando `para` (a vida de uma montagem) */
  let tomadaDaCamera = 0;
  const filmar = (de: THREE.Vector3, ate: THREE.Vector3, para: THREE.Vector3, fov: number, dur: number): void => {
    const olho = new THREE.Vector3();
    const minha = ++tomadaDaCamera;
    // as tomadas são compostas deitadas (a tela do computador); no celular EM PÉ o quadro estreito cortava os dois
    // pelas beiradas: lá a câmera recua um pouco e abre o campo até caber a largura inteira (`lenteEmPe`)
    const { de: de2, fov: campo } = lenteEmPe(de, para, fov);
    const ate2 = lenteEmPe(ate, para, fov).de;
    g.setCameraOmbro(de2, para, campo);
    // o deslize só vale enquanto a tomada é esta (a próxima, ou o fim, corta)
    void animar(dur, (k) => { if (minha === tomadaDaCamera) g.setCameraOmbro(olho.lerpVectors(de2, ate2, THREE.MathUtils.smootherstep(k, 0, 1)), para, campo); });
  };
  /** o piscar entre uma tomada e a outra: escurece, arruma, clareia */
  const corte = async (nome: string, arrumar: () => void): Promise<void> => {
    await g.escurecerTela(true);
    if (!viva) return;
    soltarTudo();
    nomeDaTomada = nome;
    arrumar();
    await g.escurecerTela(false);
  };
  /** uma etapa da árvore de 0 a 1 em `dur`, com a mão de quem enfeita seguindo a altura da peça */
  const enfeitar = (etapa: EtapaDaArvore, dur: number, quem: Pessoa | null, som?: { nome: Parameters<GameAPI['som']>[0]; cada: number }): Promise<void> => {
    let proximo = 0;
    return animar(dur, (k) => {
      arvore.etapa(etapa, k);
      if (quem) bracos(quem, 'mangueira', alcance(arvore.ondeVai(etapa, k).y));
      if (som && k * dur >= proximo && k < 1) {
        proximo += som.cada;
        g.som(som.nome);
      }
    });
  };

  // ------------------------------------------------- o que vai na mão
  const novelo = piscaEmbolado();
  const bolaNaMao = new THREE.Group();
  {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), toon(P.bolaVermelha));
    bolaNaMao.add(b);
    const tampa = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.012, 0.012, 8), toon(P.festaoDourado));
    tampa.position.y = 0.047;
    bolaNaMao.add(tampa);
  }
  const sinoNaMao = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 9), toon(P.bolaDourada));
  const rolo = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.028, 8, 18), toon(P.fitaDeVeludo));
  const peluciaNaMao = peluciaDaArvore('pelusa');
  peluciaNaMao.scale.setScalar(1.45);
  const guirlandaNaMao = guirlandaDaPorta();
  guirlandaNaMao.scale.setScalar(0.85);
  guirlandaNaMao.rotation.y = Math.PI / 2;
  const estrelaNaMao = new THREE.Mesh(geoEstrela(5, 0.46, 0.05, 0.035), flat(P.estrelaApagada));
  estrelaNaMao.scale.setScalar(0.14);
  const banquinho = banquinhoDeSubir();
  banquinho.visible = false;
  w.add(banquinho);

  // ------------------------------------------------- as tomadas
  const tomadas: Array<() => Promise<void>> = [
    // 1. a caixa
    async () => {
      const C = lugares.caixa;
      await corte('caixa', () => {
        // atrás da caixa, de frente para a câmera: as abas abrem para quem olha
        // cada um olhando reto para o SEU lado da caixa: virados para o meio, ao se abaixar para pegar as duas
        // cabeças se batiam e a cabeleira do Ari tapava o rosto do Renan
        por('ari', C.x - 0.46, C.z - 0.6, C.x - 0.4, C.z);
        por('renan', C.x + 0.46, C.z - 0.6, C.x + 0.4, C.z);
        filmar(V(C.x + 0.12, 1.15, C.z + 2.25), V(C.x + 0.06, 1.08, C.z + 1.98), V(C.x, 0.72, C.z - 0.3), 50, 4.2);
      });
      pegar('ari');
      pegar('renan');
      await esperar(0.5);
      g.som('caixa');
      await animar(1.1, (k) => caixa.abrir(k));
      await esperar(0.5);
      pegar('renan');
      await esperar(0.55);
      naMao('renan', novelo, 'upright');
      g.som('pegar');
      pegar('ari');
      await esperar(0.7);
      pular('ari');
      await esperar(0.9);
    },
    // 2. os galhos
    async () => {
      await corte('galhos', () => {
        por('ari', ALT[0], ALT[1], T.x, T.z);
        por('renan', REN[0], REN[1], T.x, T.z);
        naMao('renan', novelo);
        bracos('renan', 'esponja');
        filmar(daArvore(CAM, 3.2, 1.75), daArvore(CAM, 2.9, 1.6), V(T.x, 1.0, T.z), 50, 4.6);
      });
      let andar = -1;
      await animar(3.6, (k) => {
        arvore.etapa('galhos', k);
        const n = Math.min(6, Math.floor(k * 7));
        if (n !== andar && k < 1) { andar = n; g.som('clique'); }
        bracos('ari', 'mangueira', alcance(arvore.ondeVai('galhos', k).y));
      });
      bracos('ari', null);
      pular('ari');
      await esperar(0.8);
    },
    // 3. o pisca (com o teste das luzes no fim)
    async () => {
      await corte('pisca', () => {
        por('ari', ALT[0], ALT[1], T.x, T.z);
        por('renan', REN[0], REN[1], T.x, T.z);
        naMao('renan', novelo);
        filmar(daArvore(-0.55, 3.0, 1.65), daArvore(-0.45, 2.75, 1.5), V(T.x + 0.3, 1.15, T.z - 0.25), 50, 5.4);
      });
      bracos('ari', 'mangueira', 0.35);
      await animar(3.8, (k) => {
        arvore.etapa('pisca', k);
        novelo.scale.setScalar(1 - k * 0.8);
        bracos('renan', 'mangueira', alcance(arvore.ondeVai('pisca', k).y));
        if (Math.floor(k * 8) !== Math.floor((k - 0.001) * 8)) g.som('clique');
      });
      naMao('renan', null);
      novelo.scale.setScalar(1);
      bracos('renan', null);
      bracos('ari', null);
      // o teste: na tomada, acende colorido, os dois comemoram, e apaga (a hora de acender é deles, no fim)
      g.som('luzesAcendendo');
      await animar(0.6, (k) => arvore.acender(k, true));
      pular('renan');
      pular('ari');
      await esperar(0.6);
      await animar(0.35, (k) => arvore.acender(1 - k, true));
    },
    // 4. as bolas e os enfeites
    async () => {
      await corte('bolas', () => {
        por('ari', ALT[0], ALT[1], T.x, T.z);
        por('renan', REN[0], REN[1], T.x, T.z);
        naMao('ari', bolaNaMao);
        naMao('renan', sinoNaMao);
        filmar(daArvore(CAM + 0.1, 2.7, 1.6), daArvore(CAM + 0.15, 2.3, 1.45), V(T.x, 1.05, T.z), 50, 5.6);
      });
      await Promise.all([
        enfeitar('bolas', 4.6, 'ari', { nome: 'pegar', cada: 0.42 }),
        enfeitar('enfeites', 4.6, 'renan'),
      ]);
      await esperar(0.5);
    },
    // 5. as pelúcias e o festão (bem de perto: é a turma pendurada)
    async () => {
      await corte('pelucias', () => {
        por('ari', ALT[0], ALT[1], T.x, T.z);
        por('renan', REN[0], REN[1], T.x, T.z);
        naMao('ari', peluciaNaMao);
        naMao('renan', rolo);
        filmar(daArvore(FRENTE, 1.6, 1.35), daArvore(FRENTE, 1.35, 1.3), V(T.x, 1.08, T.z), 46, 5.0);
      });
      await Promise.all([
        enfeitar('pelucias', 4.2, 'ari', { nome: 'pegar', cada: 0.52 }),
        animar(4.2, (k) => {
          arvore.etapa('festao', k);
          rolo.scale.setScalar(1 - k * 0.7);
          bracos('renan', 'mangueira', alcance(arvore.ondeVai('festao', k).y));
        }),
      ]);
      rolo.scale.setScalar(1);
      await esperar(0.4);
    },
    // 6. a guirlanda da porta
    async () => {
      const Pt = lugares.porta;
      await corte('porta', () => {
        por('renan', Pt.x + 0.6, Pt.z - 0.5, Pt.x + 0.05, Pt.z);
        por('ari', Pt.x - 0.68, Pt.z - 0.66, Pt.x, Pt.z - 0.2);
        naMao('ari', guirlandaNaMao, 'upright');
        filmar(V(Pt.x + 0.25, 1.85, Pt.z - 3.1), V(Pt.x + 0.2, 1.75, Pt.z - 2.8), V(Pt.x, 1.3, Pt.z - 0.2), 50, 4.6);
      });
      await esperar(0.9);
      naMao('ari', null);
      bracos('renan', 'mangueira', 0.82);
      await animar(0.45, (k) => { pecas.guirlanda.visible = k > 0; pecas.guirlanda.scale.setScalar(Math.max(0.0001, k)); });
      await esperar(0.35);
      g.som('martelo');
      await esperar(0.4);
      g.som('martelo');
      await esperar(0.5);
      bracos('renan', null);
      pular('ari');
      await esperar(1.0);
    },
    // 7. a mesa e as velas
    async () => {
      const M = lugares.mesa;
      await corte('mesa', () => {
        // do outro lado da mesa, de frente para a câmera: as velas acendem na cara deles
        por('renan', M.x + 0.3, M.z - 0.95, M.x, M.z);
        por('ari', M.x - 0.42, M.z - 0.95, M.x, M.z);
        filmar(V(M.x + 0.35, 1.45, M.z + 1.75), V(M.x + 0.3, 1.35, M.z + 1.5), V(M.x, 0.95, M.z - 0.35), 48, 4.8);
      });
      bracos('ari', 'mangueira', 0.05);
      g.som('pegar');
      await animar(1.1, (k) => centro.etapa(k));
      bracos('ari', null);
      bracos('renan', 'mangueira', 0.1);
      await esperar(0.35);
      for (let i = 1; i <= 3; i++) {
        g.som('faisca');
        await esperar(0.25);
        g.som('chamaAcende');
        centro.acender(i);
        await esperar(0.45);
      }
      bracos('renan', null);
      pular('ari');
      await esperar(0.9);
    },
    // 8. o pisca da janela
    async () => {
      const J = lugares.janela;
      await corte('janela', () => {
        // cada um numa ponta da janela, e a câmera ALTA e um pouco de lado, olhando por cima das cabeças: a árvore
        // da sala está bem na frente desta janela, e de frente (ou na altura dos olhos) ela tapava metade da tela e as
        // cabeças tapavam o vidro; daqui a janela aparece inteira, com as cortinas, e a árvore só na beirada de baixo
        por('ari', J.x - 0.62, J.z - 0.62, J.x - 0.62, J.z);
        por('renan', J.x + 0.62, J.z - 0.62, J.x + 0.62, J.z);
        filmar(V(J.x - 0.75, 2.9, J.z - 2.7), V(J.x - 0.65, 2.85, J.z - 2.5), V(J.x, J.y0 + J.alto * 0.5, J.z - 0.05), 50, 4.8);
      });
      await animar(2.8, (k) => {
        pisca.etapa(k);
        const lado = k < 0.25 ? 0.35 + k * 2.4 : k > 0.75 ? 0.95 - (k - 0.75) * 2.4 : 0.95;
        bracos('renan', 'mangueira', lado);
        bracos('ari', 'mangueira', 0.95 - Math.abs(k - 0.5));
      });
      bracos('ari', null);
      bracos('renan', null);
      g.som('luzesAcendendo');
      await animar(0.9, (k) => pisca.acender(k));
      pular('ari');
      pular('renan');
      await esperar(1.0);
    },
    // 9. a estrela, do banquinho
    async () => {
      const S = emVolta(CAM + 1.35, 0.9);
      const Rn = emVolta(CAM + 1.95, 1.25);
      await corte('estrela', () => {
        banquinho.position.set(S[0], 0, S[1]);
        banquinho.visible = true;
        g.relevo((x, z) => (Math.hypot(x - S[0], z - S[1]) < 0.22 ? 0.41 : 0));
        por('ari', S[0], S[1], T.x, T.z);
        por('renan', Rn[0], Rn[1], S[0], S[1]);
        naMao('ari', estrelaNaMao);
        filmar(daArvore(CAM - 0.2, 3.1, 2.2), daArvore(CAM - 0.15, 2.8, 2.15), V(T.x, 1.7, T.z + 0.3), 50, 4.8);
      });
      bracos('renan', 'mangueira', 0.3);
      await animar(1.0, (k) => bracos('ari', 'mangueira', 0.5 + k * 0.5));
      await esperar(0.35);
      // a estrela sai da mão e sobe num arquinho até o topo
      const voo = new THREE.Mesh(estrelaNaMao.geometry, estrelaNaMao.material);
      voo.scale.setScalar(0.14 * 0.95);
      const de = new THREE.Vector3();
      estrelaNaMao.getWorldPosition(de);
      naMao('ari', null);
      w.root.add(voo);
      const ate = arvore.estrela.parent!.localToWorld(arvore.lugarDaEstrela.clone());
      g.som('sino');
      await animar(0.7, (k) => {
        voo.position.lerpVectors(de, ate, k);
        voo.position.y += Math.sin(k * Math.PI) * 0.22;
        voo.rotation.y = k * Math.PI * 2;
      });
      w.root.remove(voo);
      arvore.etapa('estrela', 1);
      bracos('ari', null);
      bracos('renan', null);
      pular('renan');
      await esperar(1.2);
    },
    // 10. os presentes, e um passo atrás para olhar
    async () => {
      // os dois um de cada lado da árvore, de frente para quem olha: a árvore é deles
      const A2 = emVolta(CAM + 0.85, 1.2);
      const R2 = emVolta(CAM - 0.85, 1.2);
      const olhar = daArvore(CAM, 3.2, 0);
      await corte('pronto', () => {
        banquinho.visible = false;
        g.relevo(null);
        por('ari', A2[0], A2[1], olhar.x, olhar.z);
        por('renan', R2[0], R2[1], olhar.x, olhar.z);
        filmar(daArvore(CAM, 3.2, 1.6), daArvore(CAM, 2.95, 1.7), V(T.x, 1.1, T.z), 56, 4.8);
      });
      g.som('caixa');
      await animar(1.2, (k) => arvore.etapa('presentes', k));
      await esperar(0.4);
      pular('ari');
      pular('renan');
      g.som('coracao');
      g.soltarCoracoes(3, 'jogador');
      g.soltarCoracoes(3, 'parceiro');
      await esperar(2.0);
    },
  ];

  return {
    ritmo,
    tomada: () => nomeDaTomada,
    async rodar(): Promise<void> {
      g.lockPlayer(true);
      g.bloquearTroca(true);
      g.trocarMusica('montagem-de-natal');
      try {
        for (const t of tomadas) {
          if (!viva) return;
          await t();
        }
        if (!viva) return;
        await g.escurecerTela(true);
        if (!viva) return;
        soltarTudo();
        caixa.group.visible = false;
        pecas.noEscuroDoFim?.();
        nomeDaTomada = '';
        tomadaDaCamera++;
        // de volta à isométrica, os dois na frente da árvore pronta
        const A3 = emVolta(FRENTE + 0.55, 1.45);
        const R3 = emVolta(FRENTE + 0.05, 1.55);
        por('ari', A3[0], A3[1], T.x, T.z);
        por('renan', R3[0], R3[1], T.x, T.z);
        g.setCameraOmbro(null);
        await g.escurecerTela(false);
      } finally {
        if (viva) {
          g.relevo(null);
          g.trocarMusica(null);
          g.freeCompanion();
          g.bloquearTroca(false);
          g.lockPlayer(false);
        }
      }
    },
  };
}
