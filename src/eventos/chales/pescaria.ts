import * as THREE from 'three';
import { pose, type PoseLivre } from '../../characters/poseLivre';
import type { AguaDoRio } from '../../core/aguaDoRio';
import type { GameAPI } from '../../core/types';
import { DURA_A_TROCA, MIGALHAS, PEIXES, Pescaria, SUBIDA, pilotoDelicado, POCO, POCO_EM_PE, type Carga, type Peixe, type Tralha } from '../../minigames/pescaria';
import { PALETTE as P } from '../../palette';
import { mostrarBolsa } from '../../ui/cartaoDaSorte';
import { PlacarDaPescaria } from '../../ui/placarDaPescaria';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { Cardume, PULO } from '../../world/chales/peixes';
import { PESQUEIRO, POCO_DO_PESQUEIRO as Q, TOPO_DO_PESQUEIRO, doPoco, noPesqueiro } from '../../world/chales/pesqueiro';
import { NIVEL } from '../../world/chales/planta';
import { VaraDeCestinha, modeloDaCarga } from '../../world/chales/varaDeCestinha';
import { GritoNoAr } from '../../world/natal/faixaDaTorcida';
import { Particulas } from '../../world/particulas';
import { A, CameraDePerto, R, conversa, relogio, ritmoDoAeroporto, suave, type Fala, type Tomada } from '../aeroporto/ajudantes';
import type { TurmaDosCastores } from './castores';
import { GRAVETINHO, TORA } from './obraDosCastores';
import { NOME_DO_RESORT } from '../../world/chales/nome';

/**
 * A PESCARIA SEM ANZOL (`docs/CHALES.md`): o minigame que dá as fichas da roda d'água, no tablado do remanso.
 *
 * Os dois sentam na beira, com o pé balançando por cima da água. Na ponta da vara tem uma cestinha com uma migalha, e quem joga a leva pela
 * água: o peixe que confia encosta, deixa o que achou no fundo, come a migalha, dá um beijinho de bolha e vai embora
 * pulando. Nenhum peixe é fisgado, puxado ou tirado da água, e não há hora certa de apertar nada. As regras são contas
 * puras (`minigames/pescaria`); aqui é o que se vê.
 *
 * As falas são todas PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
const v3 = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
export const depuracaoDaPescaria = { jogo: null as Pescaria | null, piloto: null as 'delicado' | 'apressado' | 'parado' | null, acaso: null as (() => number) | null, rodadas: 0, subida: -1, cardume: null as Cardume | null, noPoco: (u: number, v: number): { x: number; z: number } => { const p = doPoco(u, v); return { x: p.x, z: p.z }; } };

// ---------------------------------------------------------------- as tomadas (no quadro do poço: a câmera olha os dois de frente, por cima da água)
const T = {
  chegada: { de: doPoco(2.6, 2.4, 1.9), para: doPoco(-2.3, 0.1, 0.55), fov: 44, fovEmPe: 58 },
  poco: { de: doPoco(3.35, 0.75, 4.75), para: doPoco(-0.95, 0.0, -0.05), fov: 48 },
  pocoEmPe: { de: doPoco(4.4, 0.35, 6.7), para: doPoco(-0.25, 0.0, -0.3), fov: 51, fixa: true },
  prosa: { de: doPoco(1.1, 1.55, 1.2), para: doPoco(-2.2, 0.0, 0.62), fov: 46, fovEmPe: 62 },
} satisfies Record<string, Tomada>;

const NO_FUNDO = NIVEL.alto - 0.33, MOSTRA = doPoco(-1.42, 0.04, 0.32), BALDE = ((): THREE.Vector3 => { const [x, z] = noPesqueiro(0.42, -1.03); return v3(x, 0.34, z); })(), POTE = ((): THREE.Vector3 => { const [x, z] = noPesqueiro(0.36, 1.02); return v3(x, 0.32, z); })();
const GIRO = Math.atan2(Q.nx, Q.nz), ACHOU: Record<Tralha, string> = { bota: 'UMA BOTA!', colher: 'UMA COLHER?', patinho: 'UM PATINHO!', oculos: 'UNS ÓCULOS!', xicara: 'UMA XÍCARA!', 'guarda-chuvinha': 'GUARDA-CHUVINHA!' };
const SUSTOS = ['DEVAGARINHO…', 'SHHH…', 'SEM PRESSA!', 'ELE É TÍMIDO!'] as const, DA_FICHA = ['FICHA!', 'MAIS UMA!', 'VALEU, PEIXE!', 'QUE BONZINHO!'] as const;
/** a ficha e a moedinha vão deitadas no nariz, com a face para cima: de pé, vistas de cima, seriam um risco */
const DEITADA = -1.15;
/**
 * SENTADOS NA BEIRA: a perna do chibi é reta, sem joelho, então quem senta para dentro do tablado enfia a perna na tábua (foi
 * assim na primeira versão, e o Renan viu na foto). O quadril fica quase em cima da borda, alto como quem está na almofada,
 * e a coxa sai por cima dela. A conta, com o quadril a `NA_BEIRA` da borda e `QUADRIL` acima do tampo: a borda fica a
 * `QUADRIL·sen(coxa) − NA_BEIRA·cos(coxa)` do meio da perna, e isso tem que passar da grossura dela (~8 cm) no ponto mais
 * baixo do balanço. O `scripts/pescariaCena.mjs` mede.
 */
const NA_BEIRA = 0.15, QUADRIL = 0.165, COXA = 1.2, BALANCO = 0.09;
const emPe = (): boolean => innerWidth / innerHeight < 0.8;
const lerp = THREE.MathUtils.lerp, limita = THREE.MathUtils.clamp;

export function pescariaSemAnzol(w: WorldBuilder, o: { agua: AguaDoRio; turma: TurmaDosCastores }): { update(dt: number): void } {
  const { agua, turma } = o, g0 = w.game, D = depuracaoDaPescaria, t = relogio(w), cam = new CameraDePerto(g0, t);
  const cardume = new Cardume(agua), vara = new VaraDeCestinha(agua), gotas = new Particulas(80, 0.35, 1, 5), brilhos = new Particulas(70, 0.22, 1, 5); D.cardume = cardume;
  gotas.malha.userData.semSombra = brilhos.malha.userData.semSombra = true; w.root.add(cardume.group, vara.group, gotas.malha, brilhos.malha);
  const grito = new GritoNoAr(P.boiaCoral); w.root.add(grito.sprite);
  const bancos = [0.46, -0.46].map((v) => { const q = new THREE.Object3D(), p = doPoco(-Q.adiante - NA_BEIRA, v, TOPO_DO_PESQUEIRO); q.position.copy(p); q.rotation.y = GIRO; w.root.add(q); return q; });
  const punho = new THREE.Object3D(), mao = v3(0, 0, 0), alvo = v3(0, NO_FUNDO, 0), mira = v3(0, 0, 0), corre = v3(0, 0, 0), a = v3(0, 0, 0), b = v3(0, 0, 0);
  let alem = 0, jogo: Pescaria | null = null, placar: PlacarDaPescaria | null = null, parado = true, sobra = 0, vezes = 0, gritou = 0, ondinha = 0, tempo = 0;
  /** o que cada peixe carrega, e o que está subindo na cestinha */
  const cargas = new Map<number, THREE.Group>(); let subindo: { item: THREE.Group; carga: Carga; fez: number; de: THREE.Vector3 } | null = null, ultima = 0, terminou: (() => void) | null = null;

  const dizer = (texto: string, s = 1.5): void => { if (tempo - gritou < 1.2) return; gritou = tempo; const p = doPoco(-Q.adiante - 0.2, emPe() ? -0.5 : -0.95, 0); grito.sprite.position.copy(p); grito.sprite.userData.altura = emPe() ? 1.42 : 1.08; grito.gritar(texto, s); };
  const respingar = (p: THREE.Vector3, n: number, forca: number): void => { for (let i = 0; i < n; i++) { const c = Math.random() * 6.283; gotas.emitir({ x: p.x, y: NIVEL.alto + 0.05, z: p.z, vx: Math.cos(c) * forca * 0.6, vy: (0.8 + Math.random()) * forca, vz: Math.sin(c) * forca * 0.6, vida: 0.65, tamanho: 0.017 + Math.random() * 0.016, cor: Math.random() < 0.4 ? P.rioEspuma : P.rioRaso, esticar: 0.05 }); } };
  const brilhar = (p: THREE.Vector3, n: number, cores: readonly number[]): void => { for (let i = 0; i < n; i++) { const c = Math.random() * 6.283, f = 0.5 + Math.random() * 0.7; brilhos.emitir({ x: p.x, y: p.y, z: p.z, vx: Math.cos(c) * f, vy: 0.5 + Math.random() * 1.1, vz: Math.sin(c) * f, vida: 0.7 + Math.random() * 0.4, tamanho: 0.014 + Math.random() * 0.012, cor: cores[i % cores.length], gravidade: 2.4, arrasto: 1.4 }); } };

  // ---------------------------------------------------------------- os dois sentados na beira
  const quemPesca = pose({ noAr: 1, sobe: QUADRIL }), quemAjuda = pose({ noAr: 1, sobe: QUADRIL });
  let ergue = 0, estica = 0, vibra = 0, calma = 0;
  const chegar = (x: number, y: number, k: number): number => x + (y - x) * k;
  const corpos = (dt: number): void => {
    const k = 1 - Math.exp(-dt * 8), s = tempo, sub = jogo && jogo.vazia > 0 ? 1 - jogo.vazia / SUBIDA : -1;
    ergue += ((sub >= 0 && sub < 0.68 ? 1 : 0) - ergue) * k; estica += ((sub > 0.26 && sub < 0.66 ? 1 : 0) - estica) * k; vibra = Math.max(0, vibra - dt); calma = Math.max(0, calma - dt);
    const lado = jogo && !parado ? limita(jogo.cesta.v * 0.2, -0.45, 0.45) : 0, p = quemPesca, q = quemAjuda;
    const olha = (c: PoseLivre, v: number, baixo: number): void => { c.cabeca.torce = chegar(c.cabeca.torce, v, k); c.cabeca.frente = chegar(c.cabeca.frente, baixo + Math.sin(s * 1.1 + v) * 0.012, k); };
    olha(p, -(lado - 0.12), jogo ? 0.27 - ergue * 0.34 : 0.04); olha(q, -(lado + 0.12), jogo ? 0.27 - ergue * 0.34 : 0.04);
    // a mão da vara vai um tico para o lado da cestinha, e sobe quando ela sobe
    p.bracoD.frente = chegar(p.bracoD.frente, 1.2 + ergue * 0.42, k); p.bracoD.abre = chegar(p.bracoD.abre, -0.05 + lado * 0.35, k); p.bracoE.frente = chegar(p.bracoE.frente, 1.1 + ergue * 0.42, k); p.bracoE.abre = chegar(p.bracoE.abre, -0.36, k); p.tronco.frente = chegar(p.tronco.frente, 0.09 - ergue * 0.14, k); p.tronco.torce = chegar(p.tronco.torce, -lado * 0.3, k);
    // quem ajuda: a mão no colo; pega o que veio; pede calma; vibra
    const vivas = vibra > 0 ? 1 : 0, psiu = calma > 0 ? 1 : 0; q.bracoE.frente = chegar(q.bracoE.frente, 0.42 + estica * 0.9 + vivas * 2.1, k); q.bracoE.abre = chegar(q.bracoE.abre, 0.04 + vivas * 0.4, k); q.bracoD.frente = chegar(q.bracoD.frente, 0.42 + estica * 1.02 + vivas * 2.1 + psiu * 1.0 + psiu * Math.sin(s * 11) * 0.16, k); q.bracoD.abre = chegar(q.bracoD.abre, 0.04 + vivas * 0.4 - estica * 0.16 + psiu * 0.2, k);
    q.tronco.frente = chegar(q.tronco.frente, 0.09 + estica * 0.16 - vivas * 0.12, k); q.tronco.torce = chegar(q.tronco.torce, -lado * 0.2, k);
    // o pé brincando na água
    for (const [c, f] of [[p, 0], [q, 1.9]] as const) { c.pernaE.frente = COXA + Math.sin(s * 1.5 + f) * BALANCO; c.pernaD.frente = COXA - Math.sin(s * 1.5 + f) * BALANCO; c.pernaE.abre = c.pernaD.abre = 0.05; }
  };
  const sentar = (g: GameAPI): void => {
    g.ridePlayer(bancos[0], v3(0, 0, 0), 1, 0); g.rideCompanion(bancos[1], v3(0, 0, 0), 1, 0); g.poseLivreNaCena('jogador', quemPesca); g.poseLivreNaCena('parceiro', quemAjuda); g.segurarNaCena(g.playerId(), punho, 'none');
    vara.group.visible = cardume.group.visible = true; vara.miolo.visible = true; vara.miolo.scale.setScalar(1);
  };
  const levantar = (g: GameAPI): void => {
    g.segurarNaCena(g.playerId(), null); g.poseLivreNaCena('jogador', null); g.poseLivreNaCena('parceiro', null); const [x, z] = noPesqueiro(1.5, -0.45), [X, Z] = noPesqueiro(1.7, 0.5);
    g.releasePlayer(x, z, GIRO); g.releaseCompanion(X, Z, GIRO); g.lockPlayer(true); vara.group.visible = cardume.group.visible = false; limparCargas(); cardume.esquecer(); jogo = D.jogo = null;
  };
  const limparCargas = (): void => { for (const c of cargas.values()) w.root.remove(c); cargas.clear(); if (subindo) { w.root.remove(subindo.item); subindo = null; } };

  // ---------------------------------------------------------------- o manche: para onde a tela aponta, na água
  const manche = (): [number, number] => {
    if (!jogo) return [0, 0]; if (D.piloto) return D.piloto === 'delicado' ? pilotoDelicado(jogo) : D.piloto === 'parado' ? [0, 0] : [Math.sin(tempo * 1.3), Math.cos(tempo * 0.9)];
    const m = g0.olharLivre(); if (!m.x && !m.y) return [0, 0];
    const f = a.copy(cam.vista.para).sub(cam.vista.de).setY(0).normalize(), dx = -f.z * m.x + f.x * m.y, dz = f.x * m.x + f.z * m.y; return [dx * Q.nx + dz * Q.nz, dx * Q.tx + dz * Q.tz];
  };

  // ---------------------------------------------------------------- o que acontece na água
  const avisar = (): void => {
    if (!jogo) return;
    for (const s of jogo.avisos.splice(0)) {
      const p = s.peixe;
      if (s.tipo === 'susto') { g0.som('peixinhoSusto'); doPoco(p.u + alem, p.v, 0, b); agua.marola(b.x, b.z, 0.55); respingar(b, 5, 0.7); calma = 1.3; if (jogo.sustos === 1 || jogo.sustos % 3 === 0) dizer(SUSTOS[jogo.sustos % SUSTOS.length]); }
      else if (s.tipo === 'encostou') g0.som('peixinhoTroca');
      else if (s.tipo === 'trocou') comecarASubir(p);
    }
  };
  const comecarASubir = (p: Peixe): void => {
    const item = cargas.get(p.n) ?? novaCarga(p); cargas.delete(p.n); subindo = { item, carga: p.carga, fez: 0, de: alvo.clone() }; g0.som('cestinhaSobe');
  };
  const novaCarga = (p: Peixe): THREE.Group => { const c = modeloDaCarga(p.carga); vara.molharTudo(c); w.root.add(c); cargas.set(p.n, c); return c; };
  /** o que veio, na hora em que ele aparece fora d'água: já é da dupla (sair no meio não perde nada) */
  const ganhar = (c: Carga): void => {
    placar?.achou(c); brilhar(b.copy(MOSTRA).setY(0.72), c.tipo === 'ficha' ? 16 : 8, c.tipo === 'tralha' ? [P.rioEspuma, P.rioRaso] : [P.raioDourado, P.boiaBranca, P.boiaCoral]);
    if (c.tipo === 'ficha') { g0.ganharFichas(c.quantas); g0.som(c.quantas > 1 ? 'sorteRara' : 'pegar'); vibra = 0.9; dizer(c.quantas > 1 ? 'O BIGODUDO!!!' : DA_FICHA[vezes++ % DA_FICHA.length], c.quantas > 1 ? 2 : 1.4); }
    else if (c.tipo === 'moedinha') { g0.ganharMoedinhas(1); g0.som('moeda'); vibra = 0.6; dizer('MOEDINHA!'); } else { g0.som('pegar'); dizer(ACHOU[c.qual], 1.7); }
  };
  const subir = (): void => {
    if (!jogo || !subindo) return; const k = 1 - Math.max(0, jogo.vazia) / SUBIDA, s = subindo, volta = doPoco(jogo.cesta.u + alem, jogo.cesta.v, NO_FUNDO, b), acabou = jogo.migalhas <= 0; D.subida = k;
    // sobe; mostra; o achado vai para o balde; vem outra migalha; desce
    if (k < 0.3) { const q = suave(k / 0.3); alvo.lerpVectors(s.de, MOSTRA, q); alvo.y += Math.sin(q * Math.PI) * 0.12; } else if (k < 0.66 || acabou) alvo.copy(MOSTRA).y += Math.sin(tempo * 3) * 0.012; else { const q = suave((k - 0.66) / 0.34); alvo.lerpVectors(MOSTRA, volta, q); alvo.y += Math.sin(q * Math.PI) * 0.1; }
    if (s.fez < 1 && alvo.y + 0.12 > NIVEL.alto) { s.fez = 1; agua.marola(alvo.x, alvo.z, 0.55); respingar(alvo, 14, 1.0); }
    if (s.fez === 1 && k > 0.29) { s.fez = 2; ganhar(s.carga); }
    if (s.fez === 2 && k > 0.6) { s.fez = 3; g0.som(s.carga.tipo === 'tralha' ? 'tralhaNoBalde' : 'fichaNoBalde'); }
    if (s.fez === 3 && k > 0.62 && !acabou) { s.fez = 4; g0.som('peixinhoMastiga'); }
    if (s.fez === 4 && k > 0.9) { s.fez = 5; g0.som('cestinhaDesce'); agua.marola(alvo.x, alvo.z, 0.45); respingar(alvo, 8, 0.7); }
    const c = s.item; if (k < 0.3) { c.position.copy(alvo).y += 0.05; c.scale.setScalar(1); } else if (k < 0.48) { const q = suave((k - 0.3) / 0.12 > 1 ? 1 : (k - 0.3) / 0.12); c.position.copy(MOSTRA).y += 0.05 + q * 0.42; c.scale.setScalar(1 + q * 0.55); c.rotation.set(0, GIRO + (1 - q) * 5, 0); } else { const q = limita((k - 0.48) / 0.12, 0, 1); a.copy(MOSTRA).y += 0.47; c.position.lerpVectors(a, BALDE, q); c.position.y += Math.sin(q * Math.PI) * 0.34; c.scale.setScalar(lerp(1.55, 0.7, q)); c.rotation.x = q * 5; c.visible = q < 1; }
    // a migalha nova voa do pote para a cestinha
    const m = vara.miolo; if (k < 0.5 || acabou) m.visible = false; else { m.visible = true; const q = limita((k - 0.5) / 0.12, 0, 1); a.lerpVectors(POTE, b.copy(alvo).setY(alvo.y + 0.02), q); a.y += Math.sin(q * Math.PI) * 0.4; vara.cesta.worldToLocal(a); m.position.copy(a); m.rotation.x = (1 - q) * 8; if (q >= 1) { m.position.set(0, 0.04, 0); m.rotation.x = 0; } m.scale.setScalar(1); }
    if (jogo.vazia <= 0) { w.root.remove(c); subindo = null; D.subida = -1; }
  };
  /** a troca: o achado do nariz para a cestinha, a migalha da cestinha para a boca, a mastigada e o beijinho */
  const trocar = (p: Peixe): void => {
    const N = cardume.nariz.get(p.n), item = cargas.get(p.n); if (!N || !item) return; const s = p.t, antes = ultima; ultima = s; const em = (x: number): boolean => antes < x && s >= x;
    const q = suave(limita((s - 0.12) / 0.4, 0, 1)); item.position.lerpVectors(N.p, a.copy(alvo).setY(alvo.y + 0.05), q); item.position.y += Math.sin(q * Math.PI) * 0.1; item.rotation.set(item.userData.deitada ? DEITADA * (1 - q * 0.35) : 0, N.giro + q * 0.6, 0, 'YXZ'); if (em(0.5)) agua.marola(alvo.x, alvo.z, 0.3);
    const m = vara.miolo, r = suave(limita((s - 0.72) / 0.3, 0, 1)); a.copy(N.p); vara.cesta.worldToLocal(a); m.position.set(0, 0.04, 0).lerp(a, r); m.position.y += Math.sin(r * Math.PI) * 0.07; m.scale.setScalar(s < 1.02 ? 1 : Math.max(0, 1 - (s - 1.02) * 4)); m.visible = s < 1.27;
    for (const x of [1.04, 1.18, 1.32]) if (em(x)) g0.som('peixinhoMastiga'); if (em(1.46)) { g0.som('peixinhoBeijo'); brilhar(a.copy(N.p).setY(NIVEL.alto + 0.08), 7, [P.confianca, P.boiaBranca, P.rioCrista]); agua.marola(N.p.x, N.p.z, 0.35); }
    if (s >= DURA_A_TROCA - 0.001) ultima = 0;
  };
  const pulou = new Map<number, number>();

  // ================================================================== A RODADA
  const rodada = async (g: GameAPI, primeira: boolean): Promise<Pescaria> => {
    const j = jogo = D.jogo = new Pescaria(D.acaso ?? Math.random, emPe() ? POCO_EM_PE : POCO); alem = emPe() ? 0.55 : 0; cardume.esquecer(); limparCargas(); pulou.clear(); ultima = 0; vezes = 0; vara.miolo.visible = true; vara.miolo.position.set(0, 0.04, 0); vara.miolo.scale.setScalar(1);
    placar = new PlacarDaPescaria(MIGALHAS, primeira || D.rodadas < 3 ? (matchMedia('(pointer: coarse)').matches ? 'Arraste o dedo, sem pressa. ✨ guarda a vara' : 'Setas levam a cestinha: um toque curto vai mais manso. E guarda a vara') : null); parado = true;
    // a cestinha desce na água, e aí começa
    const de = MOSTRA.clone(), ate = doPoco(j.cesta.u + alem, j.cesta.v, NO_FUNDO); alvo.copy(de); void cam.ir(emPe() ? T.pocoEmPe : T.poco, 1.7); await t.esperar(0.5); let entrou = false;
    await t.durante(1.1, (k) => { alvo.lerpVectors(de, ate, suave(k)); alvo.y += Math.sin(k * Math.PI) * 0.1; if (!entrou && alvo.y < NIVEL.alto) { entrou = true; g.som('cestinhaDesce'); agua.marola(alvo.x, alvo.z, 0.8); respingar(alvo, 10, 0.8); } });
    parado = false; desde = tempo;
    await new Promise<void>((pronto) => { terminou = pronto; }); terminou = null; D.rodadas++; g.bump('pescaria.rodadas'); placar.fechar(); placar = null; parado = true; cardume.recolher = true;
    return j;
  };
  /** o E guarda a vara no meio da rodada, com a pergunta (lido DENTRO do quadro: a tecla de ação só vale nele) */
  let desde = 0, perguntando = false; const olharOE = (): void => {
    if (tempo - desde > 8) placar?.calarADica(); if (perguntando || tempo - desde < 0.6 || !g0.acaoCrua()) return;
    perguntando = true; void g0.ask('Guardar a vara?', ['Continuar pescando', 'Guardar']).then((q) => { perguntando = false; desde = Math.max(desde, tempo - 7); if (q === 1) terminou?.(); });
  };

  // ================================================================== AS CONVERSAS
  const FUNDA = -0.4; // (com a água pela cintura)
  const comATora = async (g: GameAPI): Promise<void> => {
    const c = turma.tora, G = c.group, antes = { p: G.position.clone(), giro: G.rotation.y, tarefa: c.tarefa }, p = doPoco(-1.25, -0.35, NIVEL.alto + FUNDA); c.tarefa = 'esperar'; G.position.copy(p); a.copy(T.prosa.de); G.rotation.y = Math.atan2(lerp(bancos[0].position.x, a.x, 0.42) - p.x, lerp(bancos[0].position.z, a.z, 0.42) - p.z);
    agua.marola(p.x, p.z, 1.1); respingar(p, 16, 1.0); g.som('tibum', 1); void t.durante(0.5, (k) => { G.position.y = NIVEL.alto - 1.15 + (1.15 + FUNDA) * suave(k); }); await t.esperar(0.6); c.conversando = true;
    await conversa(g, [
      [TORA, 'Pescar pode, meus amores. Fisgar, não.'], [A, 'E dá pra pescar sem fisgar?'], [TORA, 'Aqui, só desse jeito. Olha a ponta da vara.'], [R, 'É uma cestinha!'], [A, 'Com um pãozinho dentro!'],
      [TORA, 'Eles acham de tudo no fundo desse lago. Um quer o pão, o outro quer a ficha. É uma feira.'], [TORA, 'Só que o freguês é tímido. Cestinha devagar, e para pertinho dele.'],
      [R, 'E se eu for rápido?'], [TORA, 'Ele corre, meu bem. Depois volta. Peixe não guarda mágoa.'], [TORA, 'E os redondinhos não têm medo de nada. Esses só trazem tralha. Mas o meu menino ADORA uma tralha.'],
    ]);
    c.conversando = false; agua.marola(p.x, p.z, 0.8); g.som('ploft'); await t.durante(0.5, (k) => { G.position.y = NIVEL.alto + FUNDA - 0.8 * suave(k); }); G.position.copy(antes.p); G.rotation.y = antes.giro; c.tarefa = antes.tarefa;
    g.setFlag('chales:pescaria');
  };
  /** o Gravetinho na beira, olhando; no fim ele leva a tralha e paga com ficha */
  const G = turma.gravetinho, posto = doPoco(-2.45, -1.95, NIVEL.alto);
  const postarOGravetinho = (): void => { turma.soltar(false); G.tarefa = 'nadar'; G.galhoNaBoca.visible = false; G.group.position.copy(posto); a.copy(doPoco(-0.6, 0)); G.group.rotation.y = Math.atan2(a.x - posto.x, a.z - posto.z); };
  const PELA: Record<Tralha, Fala> = { bota: [GRAVETINHO, 'Uma BOTA! Vai ser a chaminé!'], colher: [GRAVETINHO, 'Uma colher! Agora a gente tem duas!'], patinho: [GRAVETINHO, 'Ele boia IGUAL eu!'], oculos: [GRAVETINHO, 'Tô enxergando tudo vermelho. É assim mesmo?'], xicara: [GRAVETINHO, 'Minha mãe perdeu essa em maio!'], 'guarda-chuvinha': [GRAVETINHO, 'Um guarda-chuva do MEU tamanho!'] };
  const pagarATralha = async (g: GameAPI, j: Pescaria): Promise<void> => {
    const n = j.fichasDaTralha, qual = j.tralhas[j.tralhas.length - 1]; if (!qual) return;
    const p = doPoco(-1.5, 0.05, NIVEL.alto + 0.13), de = G.group.position.clone(), g1 = G.group.rotation.y; a.copy(T.prosa.de); const g2 = Math.atan2(lerp(bancos[1].position.x, a.x, 0.45) - p.x, lerp(bancos[1].position.z, a.z, 0.45) - p.z), dg = Math.atan2(Math.sin(g2 - g1), Math.cos(g2 - g1));
    await t.durante(0.9, (k) => { const q = suave(k); G.group.position.lerpVectors(de, p, q); G.group.rotation.y = g1 + dg * q; }); G.tarefa = 'esperar'; const c = modeloDaCarga({ tipo: 'tralha', qual }); w.root.add(c); c.scale.setScalar(1.15); g.som('pegar');
    await t.durante(0.6, (k) => { c.position.lerpVectors(BALDE, b.copy(p).setY(0.42), suave(k)); c.position.y += Math.sin(k * Math.PI) * 0.35; c.rotation.y = k * 6 + g2; }); G.tarefa = 'feliz'; G.conversando = true;
    const paga: Fala[] = n > 0 ? [[GRAVETINHO, n > 1 ? `Dou ${n} fichas em tudo!` : 'Dou uma ficha em tudo!'], [R, 'Fechado.']] : [[GRAVETINHO, 'Guarda mais umas que eu troco por ficha!'], [A, 'Ele é bom de negócio.']];
    await conversa(g, [PELA[qual], ...paga]); if (n) { g.ganharFichas(n); mostrarBolsa(g.roda()); g.som('moedinhas'); }
    G.conversando = false; w.root.remove(c); agua.marola(p.x, p.z, 0.8); g.som('ploft'); await t.durante(0.4, (k) => { G.group.position.y = p.y - 0.85 * suave(k); }); postarOGravetinho();
  };
  const outras: ReadonlyArray<readonly Fala[]> = [
    [[A, 'Eles são muito educados.'], [R, 'Mais que muita gente.']], [[R, 'O redondinho ficou me encarando.'], [A, 'Ele gostou de você.'], [R, 'Ele gostou do PÃO.']], [[A, 'A melhor pescaria da minha vida.'], [R, 'A gente não pegou nenhum peixe.'], [A, 'Por isso.']],
    [[R, 'Você viu ele pulando?'], [A, 'Vi! Foi embora feliz.']], [[A, 'Meu pé tá gelado.'], [R, 'O meu também.'], [A, 'Mais cinco minutinhos.']],
  ];
  let vezDaProsa = 0;
  const resumo = (j: Pescaria): string => { const p: string[] = []; if (j.fichas) p.push(`${j.fichas} ${j.fichas > 1 ? 'fichas' : 'ficha'}`); if (j.moedinhas) p.push(`${j.moedinhas} ${j.moedinhas > 1 ? 'moedinhas' : 'moedinha'}`); if (j.tralhas.length) p.push(j.tralhas.length > 1 ? `${j.tralhas.length} tralhas` : 'uma tralha'); return p.length ? `Na cestinha: ${p.length > 1 ? `${p.slice(0, -1).join(', ')} e ${p[p.length - 1]}` : p[0]}.` : 'A cestinha voltou vazia.'; };

  const prompt = w.interact({
    id: 'chales:pescaria', x: noPesqueiro(1.2, 0)[0], z: noPesqueiro(1.2, 0)[1], radius: 1.55, label: 'Pescar sem anzol', icon: '🎣', highlight: vara.group,
    onInteract: async (g) => {
      const primeira = !g.flag('chales:pescaria'); g.lockPlayer(true); prompt.enabled = false; document.body.classList.add('pescando'); postarOGravetinho(); alvo.copy(MOSTRA); sentar(g); parado = true; g.som('sentar'); await cam.ir(primeira ? T.prosa : T.chegada, 1.3);
      if (primeira) await comATora(g);
      for (let n = 0; ; n++) {
        const j = await rodada(g, primeira && n === 0); await cam.ir(T.prosa, 1.4); mostrarBolsa(g.roda());
        if (j.tralhas.length) await pagarATralha(g, j);
        if (n === 0 && !(primeira && j.tralhas.length)) await conversa(g, outras[vezDaProsa++ % outras.length]);
        const mais = await g.ask(resumo(j), ['Pescar mais um pouco', 'Já deu por hoje']); mostrarBolsa(null); if (mais !== 0) break;
      }
      const conta = primeira && g.roda().fichas > 0 && !g.flag('chales:roda'); if (conta) await conversa(g, [[A, 'E essas fichas servem pra quê?'], [R, 'Tem uma roda d’água ali em cima, do lado da casa grande.'], [A, 'Então vamos lá descobrir.']]);
      levantar(g); G.tarefa = 'nadar'; turma.soltar(true); await cam.voltar(1.2); document.body.classList.remove('pescando'); g.freeCompanion(); g.lockPlayer(false); prompt.enabled = true;
      // (a memória vem no fim: no começo o aviso dela taparia o placar no celular)
      g.unlock({ id: 'chales-pescaria', title: 'Pescaria sem anzol', place: NOME_DO_RESORT, note: 'Uma cestinha, uma migalha e muita calma. O peixe leva o pão, a gente leva a ficha, e todo mundo volta para casa.', icon: '🐟' });
    },
  });
  void PESQUEIRO; void PEIXES;

  return {
    update(quadro) {
      const dt = quadro * ritmoDoAeroporto.vezes; gotas.update(dt); brilhos.update(dt); grito.update(dt); if (!vara.group.visible) return; tempo += dt;
      const j = jogo;
      if (j && terminou && !parado) olharOE();
      if (j && !parado && !perguntando && !g0.emDialogo()) {
        // (a conta anda em passos curtos, para um quadro engasgado não assustar ninguém)
        const [mu, mv] = manche(); sobra = Math.min(sobra + dt, 0.5); while (sobra >= 1 / 60) { sobra -= 1 / 60; j.passo(1 / 60, mu, mv); }
        avisar(); if (!subindo && j.migalhas > 0) doPoco(j.cesta.u + alem, j.cesta.v, NO_FUNDO + Math.sin(tempo * 1.8) * 0.012, alvo); placar?.restam(j.migalhas);
        ondinha -= dt * (0.3 + j.pressa * 1.6); if (ondinha <= 0 && j.pressa > 0.22 && !subindo) { ondinha = 0.8; agua.marola(alvo.x, alvo.z, Math.min(0.5, 0.1 + j.pressa * 0.28)); }
      }
      if (j) {
        cardume.update(j.peixes, dt, j.poco, alem); if (subindo) subir();
        for (const p of j.peixes) {
          if (p.estado === 'feliz') { const N = cardume.nariz.get(p.n), fez = pulou.get(p.n) ?? 0; if (N && fez === 0 && p.t > PULO.sai) { pulou.set(p.n, 1); g0.som('peixePula', 0); agua.marola(N.p.x, N.p.z, 0.4); respingar(N.p, 9, 1.0); } else if (N && fez === 1 && p.t > PULO.entra) { pulou.set(p.n, 2); g0.som('peixePula', 1); agua.marola(N.p.x, N.p.z, 0.6); respingar(N.p, 12, 1.0); } continue; }
          const item = cargas.get(p.n) ?? novaCarga(p), N = cardume.nariz.get(p.n); if (!N) continue; if (p.estado === 'trocando') { trocar(p); continue; }
          item.position.copy(N.p); item.position.y -= 0.02; item.rotation.set(item.userData.deitada ? DEITADA : 0, N.giro, 0, 'YXZ'); item.scale.setScalar(Math.max(0.001, N.tam)); if (p.estado === 'curioso' && p.t < dt * 1.5 && p.confianca < 0.2) g0.som('peixinhoCurioso');
        }
        if (j.acabou && terminou && !parado) terminou();
      }
      corpos(dt); punho.updateWorldMatrix(true, false); punho.getWorldPosition(mao); corre.set(0, 0, 0); if (j && !subindo) { corre.set(Q.nx * j.cesta.vu + Q.tx * j.cesta.vv, 0, Q.nz * j.cesta.vu + Q.tz * j.cesta.vv); }
      mira.copy(alvo).lerp(mao, 0.16); mira.y = 1.25 + ergue * 0.75; vara.update(dt, mao, alvo, mira, corre);
    },
  };
}
