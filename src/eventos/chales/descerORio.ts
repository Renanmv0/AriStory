import * as THREE from 'three';
import { misturar, pose, somar, delta, type PoseLivre } from '../../characters/poseLivre';
import type { AguaDoRio } from '../../core/aguaDoRio';
import type { GameAPI } from '../../core/types';
import { PALETTE as P } from '../../palette';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { GritoNoAr } from '../../world/natal/faixaDaTorcida';
import { Particulas } from '../../world/particulas';
import { BOIA, CAIS } from '../../world/chales/travessias';
import { LUGARES, NIVEL, S, doRio, naAgua, noRio } from '../../world/chales/planta';
import { A, R, conversa, ritmoDoAeroporto, suave } from '../aeroporto/ajudantes';
import type { TurmaDosCastores } from './castores';
import { NOME_DO_RESORT } from '../../world/chales/nome';

/**
 * DESCER O RIO DE BOIA: os dois na boia de dois lugares, do cais da cachoeira até o remanso dos castores — por baixo da
 * casa grande (com eco), por cima das pedras de pular (um pulo só), deitados para caber debaixo da ponte (e ponte pede
 * beijo) e, no fim, empurrados para a margem pelo Gravetinho.
 *
 * A boia anda por UMA curva no mundo, no relógio do jogo; a câmera troca de tomada pelo `s` do rio. Ninguém aperta
 * nada: é passeio. As falas do caminho são gritos em balão (a fala de caixa pararia o rio); todas PROVISÓRIAS.
 */

/** onde ela fica amarrada, na ponta do cais (no quadro do rio) */
const AMARRA = { s: CAIS.s + 0.35, l: CAIS.dentro - 1.2 } as const;
const beiraDaChegada = noRio(S.remanso - 1.2).meia;
const CAMINHO: ReadonlyArray<readonly [number, number]> = [
  [AMARRA.s, AMARRA.l], [AMARRA.s + 2.4, AMARRA.l * 0.7], [AMARRA.s + 6.5, 0.4], [S.casa - 4.5, -0.3], [S.casa + 2.5, -0.9], [S.casa + 7.2, -0.7], [S.pedras - 1.8, 0], [S.pedras + 1.8, 0.1], [S.ponte - 2.2, 0], [S.ponte + 2.4, 0], [S.ponte + 7, -1.3], [S.remanso - 5.4, -1.5], [S.remanso - 2.8, 1.4], [S.remanso - 1.2, beiraDaChegada - 1.5],
];

// ---------------------------------------------------------------- as poses na boia
const BOIANDO = pose({ tronco: { frente: -0.5 }, cabeca: { frente: 0.32 }, pernaE: { frente: 1.36, abre: 0.1 }, pernaD: { frente: 1.36, abre: 0.1 }, bracoE: { frente: 0.35, abre: 1.0 }, bracoD: { frente: 0.35, abre: 1.0 }, sobe: 0.23, noAr: 1 });
const DEITADO = pose({ tronco: { frente: -1.3 }, cabeca: { frente: 0.12 }, pernaE: { frente: 1.5, abre: 0.08 }, pernaD: { frente: 1.5, abre: 0.08 }, bracoE: { frente: 0.25, abre: 0.8 }, bracoD: { frente: 0.25, abre: 0.8 }, sobe: 0.2, noAr: 1 });
const VOANDO = pose({ tronco: { frente: -0.2 }, cabeca: { frente: -0.12 }, pernaE: { frente: 1.62, abre: 0.34 }, pernaD: { frente: 1.62, abre: 0.34 }, bracoE: { frente: 2.75, abre: 0.5 }, bracoD: { frente: 2.75, abre: 0.5 }, sobe: 0.3, noAr: 1 });
const RESPIRA = delta({ tronco: { frente: 0.03, lado: 0.02 }, cabeca: { lado: 0.05 }, bracoE: { abre: 0.05 }, bracoD: { abre: 0.05 }, pernaE: { frente: 0.04 }, pernaD: { frente: -0.04 } });

/** o que o teste lê e acelera */
export const depuracaoDaBoia = { descendo: false, s: 0, y: 0, tomada: '', marcos: [] as string[] };

export function descerORio(w: WorldBuilder, o: { agua: AguaDoRio; boia: THREE.Group; turma: TurmaDosCastores }): { update(dt: number): void } {
  const { agua, boia, turma } = o, curva = new THREE.CatmullRomCurve3(CAMINHO.map(([s, l]) => { const p = naAgua(s, l); return new THREE.Vector3(p.x, 0, p.z); }), false, 'centripetal'), comp = curva.getLength();
  curva.arcLengthDivisions = 600; curva.updateArcLengths();
  const gotas = new Particulas(110, 0.3, 1, 5); gotas.malha.userData.semSombra = true; w.root.add(gotas.malha);
  const gritos = [new GritoNoAr(P.boiaCoral), new GritoNoAr(P.gritoContorno), new GritoNoAr(P.falaGravetinho)]; for (const q of gritos) w.root.add(q.sprite);
  const bancos = [-1, 1].map((lado) => { const a = new THREE.Object3D(); a.position.set(lado * BOIA.lado, 0, -0.1); boia.add(a); return a; });
  const amarrada = naAgua(AMARRA.s, AMARRA.l), rumoDaAmarra = Math.atan2(noRio(AMARRA.s).tx, noRio(AMARRA.s).tz);
  boia.position.set(amarrada.x, NIVEL.alto, amarrada.z); boia.rotation.set(0, rumoDaAmarra, 0);

  let tempo = 0, passo: ((dt: number) => void) | null = null;
  const pos = new THREE.Vector3(), tan = new THREE.Vector3(), olho = new THREE.Vector3(), alvo = new THREE.Vector3(), F = new THREE.Vector3(), N = new THREE.Vector3();
  const espirrar = (x: number, z: number, forca: number, quantas: number): void => { agua.marola(x, z, forca); for (let i = 0; i < quantas; i++) { const a = Math.random() * 6.283, v = (0.8 + Math.random() * 1.6) * forca; gotas.emitir({ x: x + Math.cos(a) * 0.9, y: NIVEL.alto + 0.05, z: z + Math.sin(a) * 0.9, vx: Math.cos(a) * v, vy: 1.6 + Math.random() * 2.2 * forca, vz: Math.sin(a) * v, vida: 0.8, tamanho: 0.03 + Math.random() * 0.035, cor: P.rioEspuma, gravidade: 7, esticar: 0.05 }); } };
  /** o balão mora em cima da cabeça de quem gritou (a altura é dele: ele boia por cima dela) */
  const naCabeca = (q: GritoNoAr, x: number, y: number, z: number): void => { q.sprite.position.x = x; q.sprite.position.z = z; q.sprite.userData.altura = y; };
  const grita = (quem: string, texto: string, s = 1.9): void => { gritos[quem === A ? 0 : quem === R ? 1 : 2].gritar(texto, s); };

  /** a descida inteira; resolve com a boia encostada na margem */
  const descer = (g: GameAPI): Promise<void> => new Promise((pronto) => {
    let u = 0, v = 0, deita = 0, voa = 0, pulo = -1, giro = rumoDaAmarra, fim = 0; const feitos = new Set<string>(), E = (innerWidth / innerHeight) < 0.8 ? 1.42 : 1;
    const marco = (nome: string, quando: boolean, f: () => void): void => { if (quando && !feitos.has(nome)) { feitos.add(nome); depuracaoDaBoia.marcos.push(nome); f(); } };
    depuracaoDaBoia.descendo = true; depuracaoDaBoia.marcos = [];
    const jogaOAri = g.playerName() === A;
    passo = (dt) => {
      const s = doRio(boia.position.x, boia.position.z).s, naPonte = s > S.ponte - 4.6 && s < S.ponte + 2.6;
      // ---- a pressa da água: mansa na casa, correndo nas pedras, um fio no remanso
      const quer = u > 0.985 ? 0.35 : s < AMARRA.s + 2 ? 1.0 : s < S.casa - 5 ? 1.75 : s < S.casa + 4 ? 1.35 : s < S.pedras + 2.5 ? 2.3 : s < S.ponte + 3 ? 1.25 : s < S.remanso - 5 ? 1.7 : 1.05;
      v += (quer - v) * (1 - Math.exp(-dt * 1.6)); u = Math.min(1, u + (v * dt) / comp);
      curva.getPointAt(u, pos); curva.getTangentAt(u, tan);
      // ---- o pulo por cima das pedras
      marco('pulo', s > S.pedras - 1.15, () => { pulo = 0; g.som('tibum'); espirrar(boia.position.x, boia.position.z, 1.1, 22); grita(A, 'UHUUUU!', 1.6); });
      let alto = 0; if (pulo >= 0) { const antes = pulo; pulo += dt / 0.95; if (pulo < 1) alto = 0.95 * 4 * pulo * (1 - pulo); else if (antes < 1) { g.som('tibum', 1); espirrar(pos.x, pos.z, 1.5, 40); } }
      const quica = pulo > 1 ? Math.sin((pulo - 1) * 9) * Math.exp(-(pulo - 1) * 2.6) * 0.16 : 0;
      boia.position.set(pos.x, NIVEL.alto + 0.02 + Math.sin(tempo * 1.9) * 0.025 + alto + quica, pos.z);
      // ---- para onde ela aponta: a correnteza, com um vaivém; no remanso ela dá a voltinha
      const reto = Math.atan2(tan.x, tan.z) + Math.sin(tempo * 0.6) * 0.16 * (naPonte ? 0.3 : 1), volta = suave(THREE.MathUtils.clamp((s - S.ponte - 3.2) / 9, 0, 1)) * Math.PI * 2 * (u < 0.985 || fim ? 1 : 1); let d = reto - giro; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; giro += d * Math.min(1, dt * 1.8);
      boia.rotation.set((pulo >= 0 && pulo < 1 ? (pulo - 0.5) * 0.5 : 0) + Math.sin(tempo * 1.5) * 0.03, giro + volta, Math.sin(tempo * 1.1) * 0.035);
      agua.rastro(1, pos.x, pos.z, giro, alto > 0.1 ? 0 : Math.min(0.9, v * 0.38), 1.9);
      // ---- os corpos
      const quase = 1 - Math.exp(-dt * 4.5); deita += ((naPonte ? 1 : 0) - deita) * quase; voa += ((pulo >= 0 && pulo < 1.1 ? 1 : 0) - voa) * (1 - Math.exp(-dt * 9));
      const corpo = (fase: number, dentro: 1 | -1): PoseLivre => { let q = misturar(BOIANDO, DEITADO, deita); q = misturar(q, VOANDO, voa); q = somar(q, RESPIRA, Math.sin(tempo * 1.7 + fase)); const paraTras = suave(THREE.MathUtils.clamp((u - 0.945) / 0.02, 0, 1)); const vira = dentro * (1 - 2.2 * paraTras) * (0.5 * deita + 0.22 * Math.max(0, Math.sin(tempo * 0.5 + fase))) - dentro * paraTras * 0.95; q.cabeca = { ...q.cabeca, torce: q.cabeca.torce + vira }; return q; };
      g.poseLivreNaCena('jogador', corpo(0, 1)); g.poseLivreNaCena('parceiro', corpo(1.9, -1));
      g.maosDadasNaCena([{ a: 'jogador', ladoA: 'D', b: 'parceiro', ladoB: 'E', peso: (1 - voa) * 0.96 }]);
      // ---- os gritos, na altura da cabeça de cada um
      const doAri = g.cocurutoDe(jogaOAri ? 'jogador' : 'parceiro'), doRenan = g.cocurutoDe(jogaOAri ? 'parceiro' : 'jogador'); naCabeca(gritos[0], doAri.x, doAri.y + 0.08, doAri.z); naCabeca(gritos[1], doRenan.x, doRenan.y + 0.08, doRenan.z);
      marco('largada', s > AMARRA.s + 2.6, () => grita(R, 'Lá vamos nós!'));
      marco('avista', s > S.casa - 8.2, () => grita(A, 'Olha o tamanho!'));
      marco('eco', s > S.casa - 3.2, () => { grita(A, 'ECOOOO!', 1.5); g.som('eco'); });
      marco('eco2', s > S.casa - 1.0, () => grita(R, 'ecoooo…', 1.3));
      marco('eco3', s > S.casa + 0.8, () => grita(A, 'coooo…', 1.2));
      marco('pedra', s > S.pedras - 4.6, () => grita(R, 'Tem PEDRA!', 1.4));
      marco('abaixa', s > S.ponte - 5.2, () => grita(R, 'Abaixa!', 1.5));
      marco('ponte', s > S.ponte - 1.4, () => { grita(A, 'Ponte pede beijo!', 2.0); g.som('beijo'); g.soltarCoracoes(3); });
      marco('remanso', s > S.remanso - 8, () => grita(R, 'Que paz…', 2.2));
      // ---- o Gravetinho chega nadando e empurra
      const k = suave(THREE.MathUtils.clamp((u - 0.86) / 0.07, 0, 1)); if (u > 0.86) { const gr = turma.gravetinho, tx = Math.sin(Math.atan2(tan.x, tan.z)), tz = Math.cos(Math.atan2(tan.x, tan.z)); marco('empurra', true, () => { turma.soltar(false); gr.tarefa = 'nadar'; }); const longe = 3.8 - 2.35 * k; const gx = pos.x - tx * longe, gz = pos.z - tz * longe; gr.group.position.set(gx, NIVEL.alto, gz); gr.group.rotation.y = Math.atan2(tx, tz); gr.galhoNaBoca.visible = false; if (k > 0.9) { gr.tarefa = 'empurrar'; marco('carona', u > 0.95, () => { gritos[2].gritar('Deixa comigo!', 2.2); }); } naCabeca(gritos[2], gr.x, NIVEL.alto + 0.75, gr.z); agua.rastro(0, gr.x, gr.z, gr.group.rotation.y, 0.7, 0.9); }
      // ---- a câmera, pela altura do rio em que se está
      const B = boia.position, base = NIVEL.alto; F.set(tan.x, 0, tan.z).normalize(); N.set(F.z, 0, -F.x); let fov = 48, nome = '';
      const de = (f: number, n: number, y: number): THREE.Vector3 => olho.set(B.x, base, B.z).addScaledVector(F, f * E).addScaledVector(N, n * E).setY(base + y * (E > 1 ? 1.15 : 1)); const para = (f: number, n: number, y: number): THREE.Vector3 => alvo.set(B.x, base, B.z).addScaledVector(F, f).addScaledVector(N, n).setY(base + y);
      const parado = (ps: number, pl: number, y: number): void => { const q = naAgua(ps, pl); olho.set(q.x, base + y, q.z); };
      if (s < AMARRA.s + 5.2) { nome = 'cachoeira'; de(4.4, -1.1, 1.45); para(-1.0, 0.15, 0.95); fov = 46; }
      else if (s < S.casa - 5.2) { nome = 'chegando'; de(-5.2, 0.7, 1.9); para(5, 0, 2.7); fov = E > 1 ? 70 : 62; }
      else if (s < S.casa + 3.6) { nome = 'debaixo-da-casa'; de(3.3, 0.9, 0.62); para(-0.6, -0.1, 1.15); fov = 58; }
      else if (s < S.pedras - 3.4) { nome = 'saindo'; de(-3.4, -0.6, 2.0); para(6, 0.3, 0.6); fov = E > 1 ? 66 : 54; }
      else if (s < S.pedras + 2.5) { nome = 'pedras'; parado(S.pedras + 6.4, -1.9, 1.35); alvo.set(B.x, base + 0.75 + alto * 0.45, B.z); fov = E > 1 ? 62 : 40; }
      else if (s < S.ponte - 3.1) { nome = 'de-frente'; de(E > 1 ? 2.9 : 3.9, -0.75, 0.85); para(-0.7, 0, 0.8); fov = E > 1 ? 66 : 48; }
      else if (s < S.ponte + 4.4) { nome = 'ponte'; parado(S.ponte + 7.6, 1.9, 1.05); alvo.set(B.x, base + 0.62, B.z); fov = E > 1 ? 58 : 32; }
      else if (u < 0.885) { nome = 'remanso'; de(-4.2, -1.5, 3.9); para(5.6, 0.7, -0.2); fov = 54; }
      else if (u < 0.948) { nome = 'chegando-na-margem'; parado(S.remanso + 2.6, beiraDaChegada - 0.4, 2.35); alvo.set(B.x - tan.x * 0.7, base + 0.45, B.z - tan.z * 0.7); fov = E > 1 ? 58 : 44; }
      else { nome = 'castorzinho'; de(E > 1 ? -3.6 : -4.4, E > 1 ? -1.3 : -2.3, 1.55); para(-0.3, 0.1, 0.42); fov = E > 1 ? 62 : 46; }
      depuracaoDaBoia.s = s; depuracaoDaBoia.y = B.y; depuracaoDaBoia.tomada = nome;
      const grande = Math.min(1.7, olho.distanceTo(B) * Math.tan((fov * Math.PI) / 360) * (E > 1 ? 0.4 : 0.5)); for (const q of gritos) q.tamanho = Math.max(0.7, grande);
      g.setCameraOmbro(olho, alvo, fov);
      if (u >= 1) { fim += dt; if (fim > 1.5) { passo = null; pronto(); } }
    };
  });

  const noCais = { x: CAIS.x + CAIS.ux * (CAIS.dentro + 0.85), z: CAIS.z + CAIS.uz * (CAIS.dentro + 0.85) };
  w.interact({
    id: 'chales:boia', x: noCais.x, z: noCais.z, radius: 2.0, label: 'Descer o rio de boia', icon: '🛟', highlight: boia,
    onInteract: async (g) => {
      const ja = g.flag('chales:desceu-o-rio');
      if (!ja) await conversa(g, [[A, 'Eu quero ficar na janela.'], [R, 'É uma boia, bebito. É tudo janela.'], [A, 'Então eu quero ficar em você.']]);
      if (await g.ask('Descer o rio de boia?', ['Bora!', 'Agora não']) !== 0) return;
      g.lockPlayer(true); await g.escurecerTela(true);
      g.setOutfit('banho'); g.ridePlayer(bancos[0], new THREE.Vector3(0, 0, 0), 1, 0); g.rideCompanion(bancos[1], new THREE.Vector3(0, 0, 0), 1, 0); g.poseLivreNaCena('jogador', BOIANDO); g.poseLivreNaCena('parceiro', BOIANDO); g.som('ploft');
      const chegou = descer(g); await g.escurecerTela(false); await chegou;
      await conversa(g, ja ? [[A, 'De novo?'], [R, 'De novo.']] : [[A, 'De novo.'], [R, 'A gente ainda tá pingando.'], [A, 'DE NOVO!'], ['Gravetinho', 'Todo mundo fala isso.']]);
      await g.escurecerTela(true);
      g.poseLivreNaCena('jogador', null); g.poseLivreNaCena('parceiro', null); g.setOutfit('normal'); g.setCameraOmbro(null);
      const M = LUGARES.mirante; g.releasePlayer(M.x - 0.4, M.z - 0.5, -Math.PI / 2); g.releaseCompanion(M.x + 0.4, M.z + 0.6, -Math.PI / 2); g.lockPlayer(true);
      boia.position.set(amarrada.x, NIVEL.alto, amarrada.z); boia.rotation.set(0, rumoDaAmarra, 0); agua.rastro(1, 0, 0, 0, 0, 0); turma.gravetinho.tarefa = 'nadar'; turma.soltar(true); depuracaoDaBoia.descendo = false;
      await g.escurecerTela(false); g.lockPlayer(false);
      if (!ja) { g.setFlag('chales:desceu-o-rio'); g.unlock({ id: 'chales-boia', title: 'Rio abaixo', place: NOME_DO_RESORT, note: 'Eco debaixo da casa grande, um pulo nas pedras e um beijo embaixo da ponte. Tudo de boia.', icon: '🛟' }); }
    },
  });
  return {
    update(quadro) {
      const dt = quadro * ritmoDoAeroporto.vezes; tempo += dt; gotas.update(dt); for (const q of gritos) q.update(dt);
      if (passo) { const n = Math.max(1, Math.ceil(dt / 0.05)); for (let i = 0; i < n && passo; i++) passo(dt / n); } else { boia.position.y = NIVEL.alto + 0.02 + Math.sin(tempo * 1.3) * 0.02; boia.rotation.y = rumoDaAmarra + Math.sin(tempo * 0.45) * 0.14; }
    },
  };
}
