import * as THREE from 'three';
import type { AguaDoRio } from '../../core/aguaDoRio';
import type { GameAPI } from '../../core/types';
import { naTina } from './ofuro/naBeira';
import { misturar, pose } from '../../characters/poseLivre';
import type { TarefaDoCastor } from '../../entities/bichos/chales/Castor';
import { PALETTE as P } from '../../palette';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { alturaDoDique } from '../../world/chales/barragem';
import { noPesqueiro } from '../../world/chales/pesqueiro';
import { noDegrauDoPoco } from '../../world/chales/pocoDaSubida';
import { POCO, doPocoDaSubida } from '../../world/chales/pocoDaSubidaPlanta';
import { CASA, EIXO_DA_PONTE, LUGARES, NIVEL, RODA_DA_SORTE, S, arcoDaPonte, naAgua, noRio } from '../../world/chales/planta';
import { RECEPCAO, naRecepcao } from '../../world/chales/recepcao';
import { CAIS } from '../../world/chales/travessias';
import { Particulas } from '../../world/particulas';
import { A, R, suave, type CameraDePerto, type Relogio, type Tomada } from '../aeroporto/ajudantes';
import { CONHECEU_O_DONO, RECEBIDOS } from './acesso';
import { DIQUE_DA_TORA, type TurmaDosCastores } from './castores';
import { GRAVETINHO as G_, TORA } from './obraDosCastores';
import { NOME_DO_RESORT } from '../../world/chales/nome';

/**
 * A CENA DE ABERTURA dos chalés (pedido do Renan, 2026-12-24): na primeira vez que os dois passam pelo pórtico tem um
 * balcãozinho de graveto, um sininho e ninguém. Quem aparece é o GRAVETINHO, o recepcionista oficial (ele se contratou):
 * primeiro só o barquinho de papel navegando atrás do balcão, depois ele inteiro. Ele mostra o condomínio numa respirada
 * só, com os três pulando de lugar a cada frase, manda falar com o Seu Aquino na casa grande e sai correndo depois de
 * avisar que é proibido correr.
 *
 * Depois disso o sininho fica: tocou, ele aparece (e mostra tudo de novo, se pedirem). As falas são PROVISÓRIAS (minhas,
 * até o Renan mandar as dele).
 */
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k, V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z), LUGAR = NOME_DO_RESORT;
type Ponto = readonly [number, number];
type Passo = readonly [string, string, TarefaDoCastor?];

/** o susto: um pulinho de braço para cima */
const SUSTO = pose({ tronco: { frente: -0.14 }, cabeca: { frente: -0.16 }, bracoE: { frente: 1.9, abre: 0.5 }, bracoD: { frente: 1.9, abre: 0.5 } });

const PARADO = pose({}), TOCA = pose({ bracoD: { frente: 1.34, abre: -0.04 }, tronco: { frente: 0.16 }, cabeca: { frente: 0.24 } });

/** atrás do balcão: abaixado (só o chapéu passa do tampo), e em cima do caixote */
const ABAIXADO = 0.0, EM_CIMA = RECEPCAO.caixote;

export interface DaChegada { cam: CameraDePerto; t: Relogio; turma: TurmaDosCastores; agua: AguaDoRio; boia: THREE.Object3D; balcao: THREE.Object3D; /** a tina do Ofurô Lotado (a turma de molho se sacode quando ele a mostra) */ lotado: { oi(): void } }
export function chegadaDosChales(w: WorldBuilder, { cam, t, turma, agua, boia, balcao, lotado }: DaChegada): { update(dt: number): void } {
  const G = turma.gravetinho, tora = turma.tora, sino = balcao.getObjectByName('sininho'), no = naRecepcao;
  const folhas = new Particulas(48, 0.1, 1, 4); folhas.malha.userData.semSombra = true; w.root.add(folhas.malha);

  // ------------------------------------------------------------ pôr cada um no lugar
  /** os dois, cada um num ponto, olhando para `olham` (o jogador continua travado) */
  const por = (g: GameAPI, eu: Ponto, par: Ponto, olham: Ponto): void => {
    const giro = (q: Ponto): number => Math.atan2(olham[0] - q[0], olham[1] - q[1]);
    g.freeCompanion(); g.releasePlayer(eu[0], eu[1], giro(eu)); g.releaseCompanion(par[0], par[1], giro(par)); g.lockPlayer(true); g.holdCompanion(olham[0], olham[1]); g.mirarJogador({ x: olham[0], z: olham[1] });
  };
  /** o Gravetinho, já na pose (o corte não mostra ninguém se ajeitando) */
  const porEle = (x: number, y: number, z: number, giro: number, tarefa: TarefaDoCastor): void => { G.pararDeEncarar(); G.group.position.set(x, y, z); G.group.rotation.y = giro; G.tarefa = tarefa; for (let i = 0; i < 14; i++) G.update(0.05); G.group.position.set(x, y, z); G.group.rotation.y = giro; };
  const noBalcao = (g: GameAPI): void => { const e = no(-0.22, 0, 1.28), p = no(-1.08, 0, 1.2), o = no(0.12, 0, RECEPCAO.atras); por(g, [e.x, e.z], [p.x, p.z], [o.x, o.z]); };
  const atras = (lado: number, y: number, alvo = V(0, 0, 0)): THREE.Vector3 => no(lado, y, RECEPCAO.atras, alvo);
  const eleNoBalcao = (y: number, tarefa: TarefaDoCastor): void => { const q = atras(0, y); porEle(q.x, q.y, q.z, RECEPCAO.giro + 0.1, tarefa); };

  // ------------------------------------------------------------ as tomadas (no quadro do balcão)
  const T = {
    olhe0: { de: V(-31.4, 2.9, 23.3), para: V(-20, 1.35, 19.0), fov: 50, fovEmPe: 66, fixa: true }, olhe1: { de: V(-29.6, 2.35, 22.5), para: V(-20, 1.2, 18.7), fov: 50, fovEmPe: 66, fixa: true },
    balcao: { de: no(1.35, 1.9, 3.85), para: no(-0.3, 0.84, 0.3), fov: 46, fovEmPe: 66, fixa: true },
    sino: { de: no(-0.62, 1.18, 0.78), para: no(0.26, 0.72, 0.08), fov: 44, fovEmPe: 56, fixa: true },
    chapeu: { de: no(0.78, 1.14, 1.3), para: no(-0.02, 0.88, -0.3), fov: 48, fovEmPe: 68, fixa: true },
    ele: { de: no(0.5, 1.2, 1.02), para: no(0.0, 0.98, -0.5), fov: 44, fovEmPe: 58, fixa: true },
    dupla: { de: no(0.62, 1.66, -1.5), para: no(-0.62, 1.12, 1.2), fov: 44, fovEmPe: 60, fixa: true },
    vaiEmbora: { de: V(-26.3, 1.95, 19.95), para: V(-19, 0.6, 19.6), fov: 52, fovEmPe: 60, fixa: true },
    fim: { de: V(-20.7, 1.5, 19.6), para: V(-23.5, 1.1, 21.2), fov: 42, fovEmPe: 60, fixa: true },
  } satisfies Record<string, Tomada>;

  // ------------------------------------------------------------ quem fala (e o Gravetinho sacode enquanto fala)
  let vez = 0;
  const diz = async (g: GameAPI, [quem, texto, tarefa]: Passo, rapido = false): Promise<void> => {
    if (tarefa) G.tarefa = tarefa; const eu = ++vez; G.falando = quem === G_; void t.esperar(0.4 + texto.length * (rapido ? 0.024 : 0.042)).then(() => { if (eu === vez) G.falando = false; });
    await g.say([texto], quem, rapido ? { rapido: true } : undefined); G.falando = false;
  };
  const cena = async (g: GameAPI, falas: readonly Passo[]): Promise<void> => { for (const f of falas) await diz(g, f); };

  let balanca = 0;
  const tocar = (g: GameAPI): void => { balanca = 1; g.som('sininhoDaCalha', 2); };
  const chuvaDeFolha = (n: number): void => { const q = atras(0, 0.9); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 0.5 + Math.random() * 1.3; folhas.emitir({ x: q.x + Math.cos(a) * 0.25, y: q.y + 0.1, z: q.z + Math.sin(a) * 0.25, vx: Math.cos(a) * v, vy: 1.9 + Math.random() * 1.5, vz: Math.sin(a) * v, vida: 3.2, tamanho: 0.03 + Math.random() * 0.022, cor: [P.castorFolha, P.leafMid, P.florDaMataAmarela, P.florDaMataRosa, P.betulaFolha][i % 5], gravidade: 2.3, arrasto: 1.15, balanco: 0.55 }); } };
  /** pula de trás do balcão para cima do caixote */
  const aparecer = async (g: GameAPI): Promise<void> => {
    const de = G.group.position.clone(), para = atras(0, EM_CIMA); G.tarefa = 'grande'; G.pularOChapeu(); g.som('estouro'); g.som('surpresa'); chuvaDeFolha(30);
    await t.durante(0.42, (k) => { G.group.position.lerpVectors(de, para, suave(Math.min(1, k * 1.6))); G.group.position.y = de.y + (para.y - de.y) * k + Math.sin(k * Math.PI) * 0.34; });
    G.group.position.copy(para); g.som('sentar');
  };
  const sumir = async (): Promise<void> => { const de = G.group.position.clone(); await t.durante(0.3, (k) => { G.group.position.y = de.y + (ABAIXADO - 0.75 - de.y) * k * k; }); };

  // ------------------------------------------------------------ a VISITA-RELÂMPAGO: um corte por frase, e os três em cada lugar
  const de = (p: { x: number; z: number }): Ponto => [p.x, p.z];
  const relampago = async (g: GameAPI): Promise<void> => {
    const corte = (tomada: Tomada): void => { g.som('lancar'); cam.cortar(tomada); };
    // 1. a boia, no cais
    const B = boia.position, u = { x: CAIS.ux, z: CAIS.uz }, v = { x: -CAIS.uz, z: CAIS.ux }, doBarco = (a: number, b: number, y: number): THREE.Vector3 => V(B.x + u.x * a + v.x * b, y, B.z + u.z * a + v.z * b);
    por(g, de(doBarco(2.3, 0.55, 0)), de(doBarco(2.45, -0.45, 0)), de(B)); porEle(B.x, NIVEL.alto + 0.12, B.z, Math.atan2(-u.x, -u.z) + 0.25, 'grande'); corte({ de: doBarco(-3.0, 1.5, 0.95), para: doBarco(0.7, -0.1, 0.42), fov: 48, fovEmPe: 64, fixa: true }); agua.marola(B.x, B.z, 0.9);
    await diz(g, [G_, 'Tem um rio que desce de BOIA!'], true);
    // 2. a roda d'água
    const D = RODA_DA_SORTE; por(g, [4.8, -5.95], [5.6, -5.4], [4.3, -4.4]); porEle(4.55, D.deque.y, -4.95, 0.95, 'apontar'); corte({ de: V(7.0, 1.55, -2.55), para: V(4.25, 1.12, -5.6), fov: 52, fovEmPe: 72, fixa: true });
    await diz(g, [G_, 'Tem uma roda d’água que dá PRESENTE!'], true);
    // 3. a pescaria
    const q3 = noPesqueiro(0.95, 0.32), p3 = noPesqueiro(2.0, 0.55), r3 = noPesqueiro(2.25, -0.5), c3 = noPesqueiro(-2.0, 1.15), o3 = noPesqueiro(-2, 0.4), a3 = noPesqueiro(1.0, 0); por(g, p3, r3, o3); porEle(q3[0], 0.035, q3[1], Math.atan2(c3[0] - q3[0], c3[1] - q3[1]), 'discursar'); corte({ de: V(c3[0], 0.72, c3[1]), para: V(a3[0], 0.72, a3[1]), fov: 50, fovEmPe: 66, fixa: true });
    await diz(g, [G_, 'Tem pescaria SEM ANZOL! O peixe come e dá tchau!'], true);
    // 4. o ofurô
    const F = LUGARES.ofuro, L_LOTADO = LUGARES.lotado, f = { x: Math.sin(0.7), z: Math.cos(0.7) }, l = { x: f.z, z: -f.x }, noOfuro = (a: number, b: number, y: number): THREE.Vector3 => V(F.x + f.x * a + l.x * b, y, F.z + f.z * a + l.z * b);
    por(g, de(noOfuro(-1.95, 0.7, 0)), de(noOfuro(-2.0, -0.45, 0)), [F.x, F.z]); porEle(F.x + f.x * 0.25, 0.36, F.z + f.z * 0.25, 0.7, 'puxar-ar'); corte({ de: noOfuro(3.0, 0.7, 1.75), para: noOfuro(-0.2, 0, 0.98), fov: 46, fovEmPe: 62, fixa: true });
    await diz(g, [G_, 'Tem uma banheira quente no meio do MATO!'], true);
    // 4b. a tina do Ofurô Lotado: ele em cima da beirada, e todo mundo lá dentro se sacode
    const noLotado = (x: number, z: number, y: number): THREE.Vector3 => { const [a, b] = naTina(x, z); return V(a, y, b); }; lotado.oi(); g.som('ploft');
    por(g, de(noLotado(-1.85, 1.3, 0)), de(noLotado(-0.95, 1.62, 0)), naTina(0, 0.4)); const bl = noLotado(0.62, 1.28, 0); porEle(bl.x, 0.02, bl.z, L_LOTADO.giro + 0.35, 'grande'); corte({ de: noLotado(1.0, 5.2, 1.7), para: noLotado(innerWidth / innerHeight < 0.8 ? -0.62 : -0.25, 0.4, 1.02), fov: 44, fovEmPe: 72, fixa: true });
    await diz(g, [G_, 'Tem um ofurô LOTADO que sempre cabe mais UM!'], true);
    // 5. o pai e a árvore
    const T0 = LUGARES.roendo; por(g, [T0.x - 2.95, T0.z - 0.3], [T0.x - 2.1, T0.z - 0.85], [T0.x, T0.z]); porEle(T0.x + 0.5, 0, T0.z + 0.66, 0.35, 'apontar'); corte({ de: V(T0.x + 2.2, 1.0, T0.z + 3.4), para: V(T0.x - 0.4, 0.95, T0.z + 0.1), fov: 50, fovEmPe: 64, fixa: true });
    await diz(g, [G_, 'Tem o meu PAI derrubando uma árvore! Faz tempo!'], true);
    // 6. a Cachoeira Acima: ele sobe os degraus aos pulos, de dentro d'água, e no último vira para a dupla ainda no ar
    const doPoco = (x: number, y: number, z: number): THREE.Vector3 => { const [a, b] = doPocoDaSubida(x, z); return V(a, y, b); }, PULOS = 3, noDele = (r: number): THREE.Vector3 => noDegrauDoPoco(1 + r, 2.3 - r * 0.1), praCima = POCO.giro + Math.PI, praTela = POCO.giro + 0.25;
    por(g, [POCO.dupla.x, POCO.dupla.z], [POCO.dupla.x - 0.1, POCO.dupla.z + 1.0], de(noDele(1.6))); const p0 = noDele(0); porEle(p0.x, p0.y - 0.05, p0.z, praCima, 'grande'); corte(innerWidth / innerHeight < 0.8 ? { de: doPoco(3.1, 2.5, 5.6), para: doPoco(3.62, 0.85, -2.6), fov: 60, fixa: true } : { de: doPoco(3.95, 1.95, 2.7), para: doPoco(3.45, 0.9, -2.5), fov: 48, fixa: true });
    let subindo = true, foi = -1; const espirra = (q: THREE.Vector3): void => { for (let i = 0; i < 9; i++) { const a = Math.random() * 6.283, v = 0.4 + Math.random() * 0.7; folhas.emitir({ x: q.x, y: q.y + 0.06, z: q.z, vx: Math.cos(a) * v, vy: 1.3 + Math.random() * 1.1, vz: Math.sin(a) * v, vida: 0.75, tamanho: 0.03 + Math.random() * 0.02, cor: P.rioEspuma, gravidade: 5.5, arrasto: 0.4 }); } };
    // (quem passa a fala no meio corta o pulo junto: a próxima parada já o põe noutro lugar)
    void t.durante(1.55, (k) => {
      if (!subindo) return; const s = Math.min(PULOS, Math.max(0, k * 1.3 - 0.16) / 0.36), i = Math.min(PULOS - 1, Math.floor(s)), q = suave(Math.min(1, (s - i) / 0.82)), a = noDele(i), b = noDele(i + 1);
      if (s > 0 && i !== foi) { foi = i; g.som('puloDaSubida'); if (i !== 1) G.pularOChapeu(); espirra(a); }
      G.group.position.lerpVectors(a, b, q); G.group.position.y += Math.sin(q * Math.PI) * 0.34 - 0.05; G.group.rotation.y = i === PULOS - 1 ? lerp(praCima, praTela, q) : praCima; if (s >= PULOS - 0.18 && foi !== PULOS) { foi = PULOS; espirra(b); g.som('gota'); }
    });
    await diz(g, [G_, 'Tem uma cachoeira que a gente sobe PULANDO!'], true); subindo = false;
    // 7. a barragem (e a mãe em cima dela)
    const noDique = (lado: number, d: number): THREE.Vector3 => { const q = naAgua(S.barragem - 1.1 * (1 - Math.min(1, lado / 8.5) ** 2) + d, lado); return V(q.x, alturaDoDique(lado), q.z); }, E = DIQUE_DA_TORA, naBeira = (ds: number, fora: number): Ponto => { const s = S.barragem + ds, q = naAgua(s, noRio(s).meia + fora); return [q.x, q.z]; };
    const aqui = noDique(E.l + 0.95, -0.3), olho = naAgua(S.barragem + E.d - 3.7, E.l - 2.3), meio = naAgua(S.barragem + E.d - 0.4, E.l + 0.85), paraOLho = Math.atan2(olho.x - aqui.x, olho.z - aqui.z);
    por(g, naBeira(E.d - 1.3, 0.35), naBeira(E.d - 0.5, 0.75), [aqui.x, aqui.z]); porEle(aqui.x, aqui.y, aqui.z, paraOLho + 0.15, 'grande'); corte({ de: V(olho.x, 1.05, olho.z), para: V(meio.x, 0.86, meio.z), fov: 42, fovEmPe: 78, fixa: true });
    await diz(g, [G_, 'E tem a barragem, que eu fiz SOZINHO!'], true);
    const giroDela = tora.group.rotation.y; tora.tarefa = 'esperar'; tora.conversando = true; tora.encarar(lerp(aqui.x, olho.x, 0.62), lerp(aqui.z, olho.z, 0.62)); await t.esperar(0.7); await diz(g, [TORA, 'Gravetinho.']); G.tarefa = 'emburrado'; await t.esperar(0.35); await diz(g, [G_, 'Com a minha família.']);
    tora.conversando = false; tora.pararDeEncarar(); tora.group.rotation.y = giroDela; tora.tarefa = 'barro';
  };

  // ------------------------------------------------------------ a cena de abertura
  const abertura = async (g: GameAPI): Promise<void> => {
    g.lockPlayer(true); turma.soltar(false); G.galhoNaBoca.visible = false; G.conversando = false; eleNoBalcao(ABAIXADO - 0.75, 'esperar');
    const P0 = LUGARES.portico; por(g, [P0.x + 1.0, P0.z + 0.35], [P0.x + 0.85, P0.z - 0.65], [P0.x + 9, P0.z - 2.4]); cam.cortar(T.olhe0); await t.esperar(0.9); await cam.ir(T.olhe1, 3.0);
    await cena(g, [[A, 'Renan. Olha ESSE lugar.'], [R, 'Escuta. Isso é o rio.']]);
    // ---- o balcão, o sininho e ninguém
    noBalcao(g); cam.cortar(T.balcao); await t.esperar(0.5); await cena(g, [[A, 'Tem uma recepção!'], [R, 'Feita de graveto.'], [A, 'E cadê o recepcionista?'], [R, 'Toca o sininho, ué.']]);
    const mao = no(0.53, 0, 0.53), bate = no(0.36, 0, 0.0), lado = no(-1.08, 0, 1.2); por(g, [mao.x, mao.z], [lado.x, lado.z], [bate.x + (mao.x - no(0.36, 0, 0.53).x), bate.z + (mao.z - no(0.36, 0, 0.53).z)]); cam.cortar(T.sino); await t.esperar(0.3);
    await t.durante(0.32, (k) => g.poseLivreNaCena('jogador', misturar(PARADO, TOCA, suave(k)))); tocar(g); await t.esperar(0.7); await t.durante(0.3, (k) => g.poseLivreNaCena('jogador', misturar(TOCA, PARADO, suave(k)))); g.poseLivreNaCena('jogador', null); await t.esperar(0.4); noBalcao(g);
    // ---- o barquinho navega de uma ponta à outra do balcão
    const mar = (lado: number, k: number, sobe = 0): void => { atras(lado, ABAIXADO + sobe + Math.sin(k * 21) * 0.022, G.group.position); G.group.rotation.z = Math.sin(k * 14) * 0.05; };
    G.tarefa = 'esperar'; cam.cortar(T.chapeu); await t.durante(0.7, (k) => mar(-0.62, 0, -0.5 * (1 - suave(k)))); g.som('gota'); await t.durante(2.6, (k) => mar(-0.62 + 1.04 * suave(k), k));
    await cena(g, [[A, 'Tem um barquinho navegando no balcão.']]); const volta = t.durante(1.9, (k) => mar(0.42 - 0.42 * suave(k), k)); await cena(g, [[R, 'Barquinho navega na ÁGUA, bebito.']]); await volta; await t.esperar(0.6); // (quem pula a fala espera o barquinho chegar)
    G.group.rotation.z = 0; await aparecer(g); g.poseLivreNaCena('jogador', SUSTO); g.poseLivreNaCena('parceiro', SUSTO); g.pularJogador(0.16, 0.36);
    await diz(g, [G_, 'SURPRESA!', 'grande']); g.poseLivreNaCena('jogador', null); g.poseLivreNaCena('parceiro', null);
    // ---- quem é ele
    cam.cortar(T.ele); await cena(g, [[G_, 'Bem-vindos! Eu sou o Gravetinho! Recepcionista, guia, salva-vidas e VICE-DONO!', 'continencia']]);
    cam.cortar(T.dupla); await cena(g, [[R, 'Vice-dono?']]); cam.cortar(T.ele); await cena(g, [[G_, 'O dono ainda não sabe.', 'pensar']]);
    cam.cortar(T.dupla); await cena(g, [[A, 'E essas boinhas de braço?']]); cam.cortar(T.ele); G.tarefa = 'emburrado'; await t.esperar(0.9); await cena(g, [[G_, 'Minha mãe que mandou.', 'emburrado']]);
    cam.cortar(T.dupla); await cena(g, [[R, 'Mas você é um castor.']]); cam.cortar(T.ele); G.pularOChapeu(); await cena(g, [[G_, 'FALA ISSO PRA ELA!', 'grande'], [TORA, 'EU OUVI, GRAVETINHO!']]); G.tarefa = 'continencia'; G.pularOChapeu(); await t.esperar(0.5); await cena(g, [[G_, 'É pela segurança.', 'continencia']]);
    // ---- a visita
    cam.cortar(T.dupla); await cena(g, [[A, 'E o que tem pra fazer aqui?']]); cam.cortar(T.ele); await cena(g, [[G_, 'TUDO. Segura o fôlego, que eu falo numa respirada só.', 'discursar']]); g.som('pinguim'); G.tarefa = 'puxar-ar'; await t.esperar(1.2);
    await relampago(g); eleNoBalcao(EM_CIMA, 'folego'); noBalcao(g); g.som('lancar'); cam.cortar(T.ele); await t.esperar(0.4); await cena(g, [[G_, 'E… tem… eu.', 'folego']]);
    cam.cortar(T.dupla); await cena(g, [[R, 'A gente saiu daqui?'], [A, 'Eu tô tonto.']]);
    // ---- o recado do dono
    cam.cortar(T.ele);
    if (g.flag(CONHECEU_O_DONO)) await cena(g, [[G_, 'Ah! O Seu Aquino falou de vocês. Ele falou “hum”.', 'discursar'], [G_, 'É o maior elogio dele.', 'pensar']]);
    else {
      await cena(g, [[G_, 'Ah! A chave do chalé de vocês tá com o Seu Aquino, o dono. Fala com ele na casa principal!', 'apontar']]);
      const E = EIXO_DA_PONTE; cam.cortar({ de: V(E.x - E.uz * 2.3, arcoDaPonte(0) + 2.0, E.z + E.ux * 2.3), para: V(CASA.x, 4.0, CASA.z), fov: 50, fovEmPe: 66, fixa: true }); await diz(g, [G_, 'É aquela grandona, em cima do rio.']);
      cam.cortar(T.dupla); await cena(g, [[A, 'E como ele é?']]); cam.cortar(T.ele); await cena(g, [[G_, 'Ele é… GRANDE.', 'grande']]); cam.cortar(T.dupla); await cena(g, [[R, 'Grande como?']]); cam.cortar(T.ele); await cena(g, [[G_, 'Mais.', 'grande'], [G_, 'Mas é bonzinho. Se ele fizer cara de bravo, fala de PEIXE.', 'discursar']]);
    }
    await cena(g, [[G_, 'Se precisar de mim, toca o sininho! E ó: aqui é proibido correr.', 'continencia']]);
    // ---- e ele sai correndo
    const s0 = no(1.35, 0, 0.75); por(g, [-23.7, 20.9], [-23.35, 21.85], [-17, 18.4]); porEle(s0.x, 0, s0.z, 1.5, 'esperar'); cam.cortar(T.vaiEmbora); const passos = [0, 1, 2, 3, 4, 5, 6, 7]; for (const i of passos) void t.esperar(0.12 + i * 0.27).then(() => g.som('passo', i));
    void G.irPara(-15.6, 18.6, 3.4); await t.esperar(2.15); g.som('tibum'); await t.esperar(0.5);
    g.mirarJogador(null); g.mirarJogador({ x: -20.6, z: 19.7 }); g.holdCompanion(-20.6, 20); cam.cortar(T.fim); await cena(g, [[R, 'Ele saiu correndo.'], [A, 'Eu quero um.'], [R, 'Não pode, bebito. Ele é vice-dono.']]);
    // ---- tudo de volta
    G.tarefa = 'nadar'; turma.soltar(true); g.setFlag(RECEBIDOS); g.mirarJogador(null); await cam.voltar(1.2); g.freeCompanion(); g.lockPlayer(false);
    g.unlock({ id: 'chales-recepcao', title: 'O recepcionista oficial', place: LUGAR, note: 'Barquinho de papel na cabeça, boinha no braço e o cargo que ele mesmo se deu. Mostrou o condomínio inteiro numa respirada só.', icon: '🛎️' });
    if (!g.flag(CONHECEU_O_DONO)) g.toast('O Seu Aquino fica na casa grande, em cima do rio', '🏡');
  };

  // ------------------------------------------------------------ o sininho, depois
  const RECEPCAO_ABERTA: ReadonlyArray<readonly Passo[]> = [[[G_, 'Recepção do Gravetinho, Gravetinho falando!', 'continencia']], [[G_, 'Pois não, pois não, pois não!', 'discursar']], [[G_, 'Eu vim nadando! Tô pingando na ficha de vocês!', 'grande']]], SO_TOCOU: ReadonlyArray<readonly Passo[]> = [[[A, 'A gente só queria tocar o sininho.'], [G_, 'Eu também toco. O dia inteiro.', 'pensar']], [[R, 'Foi o Ari.'], [A, 'Foi o Renan.'], [G_, 'Foi um sucesso!', 'grande']], [[A, 'Só vim ver o seu chapéu.'], [G_, 'É o mapa do condomínio! Já é o décimo quarto. Papel não gosta de rio.', 'pensar']]];
  let toques = 0;
  const prompt = w.interact({
    id: 'chales:sininho', x: no(0, 0, 1.3).x, z: no(0, 0, 1.3).z, radius: 1.15, label: 'Tocar o sininho', icon: '🛎️', highlight: balcao,
    onInteract: async (g) => {
      g.lockPlayer(true); prompt.enabled = false; const n = toques++; tocar(g); turma.soltar(false); G.galhoNaBoca.visible = false; eleNoBalcao(ABAIXADO - 0.75, 'esperar'); noBalcao(g); await cam.ir(T.chapeu, 1.2); await t.esperar(0.3); await t.durante(0.25, (k) => atras(0, ABAIXADO - 0.75 * (1 - k), G.group.position)); await aparecer(g);
      cam.cortar(T.ele); await cena(g, RECEPCAO_ABERTA[n % RECEPCAO_ABERTA.length]); G.tarefa = 'acenar';
      if (await g.ask('O recepcionista oficial está à disposição.', ['O que tem pra fazer aqui?', 'Só queria tocar o sininho']) === 0) { await cena(g, [[G_, 'Segura o fôlego!', 'puxar-ar']]); await relampago(g); eleNoBalcao(EM_CIMA, 'folego'); noBalcao(g); g.som('lancar'); cam.cortar(T.ele); await t.esperar(0.4); await cena(g, [[G_, 'Pronto… Qualquer… coisa… toca de novo.', 'folego']]); }
      else await cena(g, SO_TOCOU[n % SO_TOCOU.length]);
      cam.cortar(T.chapeu); G.tarefa = 'acenar'; await t.esperar(0.5); await sumir(); G.tarefa = 'nadar'; turma.soltar(true); g.mirarJogador(null); await cam.voltar(); g.freeCompanion(); g.lockPlayer(false); prompt.enabled = true;
    },
  });
  prompt.enabled = false;

  let primeiro = true, esperando = false;
  return {
    update(dt) {
      if (primeiro) {
        primeiro = false; if (w.game.flag(RECEBIDOS)) prompt.enabled = true; else esperando = true;
      }
      // a abertura começa no passo em que quem joga cruza o pórtico, vindo do estacionamento (pedido do Renan, 2026-12-24)
      if (esperando) { const g = w.game, p = g.playerPosition(), dx = p.x - LUGARES.portico.x; prompt.enabled = dx > 2.5; if (dx > -0.1 && dx < 2.5 && Math.abs(p.z - LUGARES.portico.z) < 2.4 && !g.emDialogo()) { esperando = false; void abertura(g).then(() => { prompt.enabled = true; }); } }
      folhas.update(dt);
      if (sino && balanca > 0) { balanca = Math.max(0, balanca - dt / 1.1); const q = balanca * balanca; sino.rotation.set(Math.sin(balanca * 46) * 0.16 * q, 0, Math.sin(balanca * 39) * 0.2 * q); }
    },
  };
}
