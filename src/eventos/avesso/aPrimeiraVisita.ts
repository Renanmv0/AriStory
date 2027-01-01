import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { Cogumelinho, Cogumelinhos } from '../../entities/bichos/avesso/Cogumelinhos';
import { FICHA_DO_SENHOR_GRAVETO } from '../../entities/bichos/chales/Castor';
import { Pressa } from '../../ui/cartaoDaSorte';
import { buracoDoCogumelo, buraquinhos } from '../../world/avesso/buraco';
import { Zes } from '../../world/avesso/cantos';
import type { lampioesDoAvesso } from '../../world/avesso/lampioes';
import { chaveiro } from '../../world/chaveiros';
import { ANEL, type FlorestaPronta } from '../../world/chales/floresta';
import { CASA, EIXO_DA_PONTE } from '../../world/chales/planta';
import type { RodaDeCogumelos } from '../../world/chales/rodaDeCogumelos';
import { CAIS } from '../../world/chales/travessias';
import { LAMPIOES } from '../../world/chales/trilhas';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { A, CameraDePerto, R, conversa, relogio, suave, type Fala } from '../aeroporto/ajudantes';
import { cogumeloNaCintura } from './aTravessia';
import { ASSINADO, CURIOSOS, DE_CURIOSOS, FALOU_COM_O_GRAVETO, RODA_FECHADA, RODA_FUGIU, TEIMOSOS, curiosos, marcaDe, naRoda, osQueFaltam, procurando, voltou, type Teimoso } from './fase';
import type { Moradores } from './osMoradores';

/**
 * A PRIMEIRA VISITA: A RODA SAIU ANDANDO (`docs/O-AVESSO.md`, §8). Os cogumelos da roda olham um para o outro, criam perna e fogem. Dez
 * voltam de curiosos: vêm em fila atrás de quem vira as costas, e se plantam quando a fila passa pela roda. Quatro são teimosos, e cada
 * um ensina uma regra de lá:
 *
 *  - o TÍMIDO, na ponte: foge de quem chega perto, e vem atrás de quem vai embora;
 *  - o DORMINHOCO, debaixo do lampião de escuro: apaga-se o lampião, e fica claro;
 *  - o IMPORTANTE, na mesa do Doutor: só se ganha dizendo que não se quer (`noEscritorio.ts`);
 *  - o MEDROSO, no alto da água que sobe: os dois sentam e esperam, e quem desce é a cachoeira.
 *
 * E falta UM: a roda tem catorze e um buraco, com a marca dos dedos. O chaveiro de cogumelo, encaixado ali, fecha a roda.
 *
 * Ninguém fica preso: o Senhor Graveto ensina a sair piscando, e o que já se plantou continua plantado. Não há pressa nem como errar.
 * As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele), menos as que já estavam no plano.
 */
const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z), S2 = Math.SQRT1_2, emPe = (): boolean => innerWidth / innerHeight < 0.8;
/** o quadro da roda: `f` para a câmera, `l` para a direita dela */
const no = (l: number, y: number, f: number): THREE.Vector3 => v(ANEL.x + (f + l) * S2, y, ANEL.z + (f - l) * S2);
const naPonte = (a: number, b: number): { x: number; z: number } => ({ x: EIXO_DA_PONTE.x + EIXO_DA_PONTE.ux * a - EIXO_DA_PONTE.uz * b, z: EIXO_DA_PONTE.z + EIXO_DA_PONTE.uz * a + EIXO_DA_PONTE.ux * b });
/** o lugar que fica vazio (o da frente, virado para a câmera), e a ordem em que os outros se enchem */
export const VAZIO = 2, ORDEM = [9, 5, 12, 7, 14, 3, 10, 0, 6, 13, 4, 8, 1, 11];
/** o lampião do dorminhoco, e onde ele dorme */
const LAMPIAO = 10, LUZ = { x: LAMPIOES[LAMPIAO][0] + Math.cos(LAMPIOES[LAMPIAO][2]) * 0.44, z: LAMPIOES[LAMPIAO][1] - Math.sin(LAMPIOES[LAMPIAO][2]) * 0.44 } as const;
/** a queda (o meio do pé dela) e onde o medroso se segura, no quadro da queda */
const QUEDA = { x: 3.2, z: -33.2, pe: -0.4 } as const, CRISTA = { x: 1.1, y: 5.38, z: -1.15 } as const;
const G = FICHA_DO_SENHOR_GRAVETO.nome;
export const depuracaoDaVisita = { marco: '', marcos: [] as string[] };
const marco = (n: string): void => { depuracaoDaVisita.marco = n; depuracaoDaVisita.marcos.push(n); };

export interface DaVisita { turma: Cogumelinhos; mata: FlorestaPronta; acesos: RodaDeCogumelos; lampioes: ReturnType<typeof lampioesDoAvesso>; moradores: Moradores; /** os panos d'água, à parte da pedra */ panos: THREE.Object3D }
export function aPrimeiraVisita(w: WorldBuilder, o: DaVisita): { fugir(g: GameAPI): Promise<boolean>; update(dt: number): void } {
  const { turma, mata, acesos, lampioes, moradores, panos } = o, g0 = w.game, postos = mata.anelDeCogumelos, todos = turma.todos.slice(0, 15), daRoda = turma.todos.slice(15), quem = (q: Teimoso): Cogumelinho => todos[DE_CURIOSOS + TEIMOSOS.indexOf(q)]; let pressa: Pressa | null = null; const t = relogio(w, () => (pressa?.pulando ? 400 : 1)), cam = new CameraDePerto(g0, t);
  const buraco = buracoDoCogumelo(), B = postos[VAZIO]; buraco.position.set(B.x, 0, B.z); buraco.rotation.y = Math.PI / 4; buraco.visible = false; const covas = buraquinhos(postos.filter((_, i) => i !== VAZIO)), covaVazia = buraquinhos([B]); w.root.add(buraco, covas, covaVazia); const zes = new Zes(); zes.malha.position.set(LUZ.x, 0.5, LUZ.z); zes.malha.scale.setScalar(0.7); w.root.add(zes.malha);
  let cheios = 0; const vaga = (): { x: number; z: number } => { const p = postos[ORDEM[Math.min(ORDEM.length - 1, cheios++)]]; return { x: p.x, z: p.z }; };
  const plantar = (u: Cogumelinho): void => { const p = vaga(); turma.assumir(u, p.x, p.z); u.pe = 0; u.olho = 0; };
  /** os anéis de sempre (a roda inteira) ou os que criaram perna */
  const anel = (inteiro: boolean): void => { daRoda.forEach((u, i) => { u.modo = inteiro && i < 14 ? 'cena' : 'some'; }); acesos.acordados = inteiro ? 15 : 0; buraco.visible = false; };
  /** o chaveiro, plantado no lugar que faltava: fica ali (e continua na cintura) */
  let quinze: THREE.Group | null = null; const oDecimoQuinto = (id: string): THREE.Group => { const m = chaveiro(id); m.scale.setScalar(0.42); m.rotation.y = Math.PI / 4; m.traverse((x) => { if (x.name === 'corrente') for (const f of x.children) if (f.name !== 'pingente') f.visible = false; }); w.root.add(m); m.updateMatrixWorld(true); m.userData.pe = new THREE.Box3().setFromObject(m.getObjectByName('pingente')!).min.y; quinze = m; return m; }, plantado = (m: THREE.Group): void => { m.position.set(B.x, -(m.userData.pe as number) - 0.014, B.z); };
  mata.mostrarOAnel(false); acesos.soALuz();

  /** cada um no lugar dele, pelo que o save diz */
  const arrumar = (g: GameAPI): void => {
    if (!procurando(g)) { anel(true); if (g.flag(RODA_FECHADA) && !quinze) plantado(oDecimoQuinto('cogumelo')); zes.forca = 0; for (const u of todos) if (u.modo !== 'vida') { u.modo = 'vida'; u.fila = -1; u.alvo = null; u.noAlto = false; } return; }
    anel(false); cheios = 0; const c = curiosos(g); for (let i = 0; i < c; i++) plantar(todos[i]); todos[14].modo = 'some';
    for (const q of TEIMOSOS) { const u = quem(q); if (voltou(g, q)) { plantar(u); continue; } if (q === 'timido') { const p = naPonte(0.4, 0.2); turma.assumir(u, p.x, p.z); u.pe = 1; u.quer = { pe: 1, olho: 1, encara: null }; } else if (q === 'dorminhoco') turma.assumir(u, LUZ.x + 0.1, LUZ.z + 0.35); else if (q === 'importante') { if (g.flag(ASSINADO)) { u.modo = 'vida'; u.x = (CASA.dentro + CASA.fora) / 2 + 0.4; u.z = CASA.z + CASA.fundo + 0.9; u.fila = -1; u.alvo = null; u.noAlto = false; } else u.modo = 'some'; } else { turma.assumir(u, QUEDA.x + CRISTA.x, QUEDA.z + CRISTA.z); u.noAlto = true; u.y = CRISTA.y; u.pe = 0.9; u.quer = { pe: 1, olho: 1, encara: 0.7 }; } }
    lampioes.apagar(LAMPIAO, voltou(g, 'dorminhoco') ? 1 : 0); zes.forca = voltou(g, 'dorminhoco') ? 0 : 1;
  };

  // ================================================================== 1. a fuga
  const fugir = async (g: GameAPI): Promise<boolean> => {
    if (g.flag(RODA_FUGIU)) return false; depuracaoDaVisita.marcos = []; marco('olham'); const p = (pressa = new Pressa(false, true)); p.aoPular = () => g.fecharFala(); g.lockPlayer(true); const falar = async (falas: readonly Fala[]): Promise<void> => { for (const [q, x] of falas) if (!p.pulando) await g.say([x], q); };
    anel(false); const fujoes = todos.slice(0, 14); fujoes.forEach((u, i) => { const c = postos[ORDEM[i]]; turma.assumir(u, c.x, c.z); u.pe = 0; u.olho = 0; u.giro = Math.PI / 4; }); todos[14].modo = 'some';
    const a = no(-1.15, 0, 2.75), b = no(1.0, 0, 2.95); g.releasePlayer(a.x, a.z, Math.PI * 1.25 + 0.2); g.releaseCompanion(b.x, b.z, Math.PI * 1.25 - 0.2); g.lockPlayer(true); g.holdCompanion(ANEL.x, ANEL.z);
    cam.cortar({ de: no(0.15, 1.5, 4.3), para: no(0, 0.3, -0.2), fov: 44, fovEmPe: 58, fixa: true }); void cam.ir({ de: no(0.1, 1.25, 3.9), para: no(0, 0.3, -0.2), fov: 42, fovEmPe: 56, fixa: true }, 3.5); await t.esperar(0.9);
    // um abre o olho; o do lado também; os dois se olham; e aí são todos
    const [u0, u1] = [fujoes[0], fujoes[3]], ver = (q: Cogumelinho, x: { x: number; z: number }): void => { q.quer.encara = Math.atan2(x.x - q.x, x.z - q.z); }; u0.quer.olho = 1; turma.gesto(u0, 'espia'); await t.esperar(1.3); u1.quer = { pe: 1, olho: 1, encara: null }; g.som('cogumeloPlantou'); await t.esperar(0.5); u0.quer.pe = 1; g.som('cogumeloPlantou'); ver(u0, u1); ver(u1, u0); await t.esperar(1.0);
    marco('pernas'); for (const [i, u] of fujoes.entries()) { if (u === u0 || u === u1) continue; u.quer = { pe: 1, olho: 1, encara: null }; ver(u, fujoes[(i + 5) % 14]); if (i % 3 === 0) g.som('passinhoDeCogumelo'); await t.esperar(0.06); } await t.esperar(0.7); for (const u of fujoes) ver(u, a.clone().lerp(b, 0.5)); await t.esperar(0.9); turma.espirrar(fujoes[5]); await t.esperar(0.45);
    marco('fogem'); g.som('fugaDeCogumelo'); void cam.ir({ de: no(0.4, 2.5, 5.4), para: no(0, 0.35, 0), fov: 50, fovEmPe: 64, fixa: true }, 1.2); for (const [i, u] of fujoes.entries()) { const f = Math.atan2(u.z - ANEL.z, u.x - ANEL.x) + Math.sin(i * 2.1) * 0.35, d = 9 + (i % 4); turma.correr(u, ANEL.x + Math.cos(f) * d, ANEL.z + Math.sin(f) * d, 4.2 + (i % 5) * 0.4); } turma.gesto(fujoes[8], 'tropeca'); await t.esperar(2.1);
    marco('sobrou'); g.setFlag(RODA_FUGIU); for (const u of todos.slice(0, DE_CURIOSOS)) { u.modo = 'vida'; u.fila = -1; u.alvo = null; u.pe = 0; u.anda = 0; } turma.semear(); arrumar(g); const a2 = no(-0.56, 0, 2.85), b2 = no(0.52, 0, 2.95); g.releasePlayer(a2.x, a2.z, Math.PI * 1.25 + 0.35); g.releaseCompanion(b2.x, b2.z, Math.PI * 1.25 - 0.35); g.lockPlayer(true); g.holdCompanion(ANEL.x, ANEL.z); cam.cortar({ de: no(0.35, 1.6, 0.2), deEmPe: no(0.2, 1.7, -1.0), para: no(-0.02, 0.95, 2.9), fov: 44, fovEmPe: 62, fixa: true }); await t.esperar(0.5);
    await falar([[R, 'Aquilo era o nosso caminho de volta.'], [A, 'Ele tinha PERNA.'], [R, 'Tinham. Todos.'], [A, 'E meia.']]); p.soltar(); pressa = null; marco('livres'); return true;
  };

  // ================================================================== 2. a fila que passa pela roda se planta
  let chama = 0, falou = 0; const aoPassar = (dt: number): void => {
    const p = g0.playerPosition(); if (Math.hypot(p.x - ANEL.x, p.z - ANEL.z) > 6.2 || (chama -= dt) > 0) return; const u = turma.aFila[0]; if (!u || Math.hypot(u.x - p.x, u.z - p.z) > 12) return; chama = 0.5; const i = todos.indexOf(u), n = naRoda(g0), alvo = vaga(); turma.assumir(u); if (i < DE_CURIOSOS) g0.bump(CURIOSOS); else g0.setFlag(marcaDe(TEIMOSOS[i - DE_CURIOSOS])); turma.correr(u, alvo.x, alvo.z, 3.3, () => { u.quer = { pe: 0, olho: 0, encara: null }; g0.som('vagaLume', n); });
    if (!falou && !n) { falou = 1; g0.toast(`${A}: “Plantou! Não olha, não olha!”`, '🍄'); } else if (n === 13) g0.toast(`${R}: “Catorze. Era isso?”`, '🍄');
  };

  // ================================================================== 3. o tímido
  let calma = 0, distancia = 0, avisou = false, fugas = 0; const oTimido = (dt: number): void => {
    const u = quem('timido'); if (u.modo !== 'cena' || voltou(g0, 'timido')) return; const p = g0.playerPosition(), dx = u.x - p.x, dz = u.z - p.z, d = Math.hypot(dx, dz), f = g0.playerFacing(), olhando = (dx * Math.sin(f) + dz * Math.cos(f)) / (d || 1) > 0.05, a = (q: { x: number; z: number }): number => (q.x - EIXO_DA_PONTE.x) * EIXO_DA_PONTE.ux + (q.z - EIXO_DA_PONTE.z) * EIXO_DA_PONTE.uz;
    if (d < 7 && !avisou) { avisou = true; g0.toast(`${A}: “Olha ele. Tá com vergonha.”`, '🍄'); } if (!u.alvo) u.quer = { pe: d > 9 ? 0 : 1, olho: d > 9 ? 0 : 1, encara: d > 9 ? null : Math.atan2(-dx, -dz) };
    // chegou perto: ele corre para a outra ponta (e, encurralado, passa correndo pelo lado)
    if (d < 3.1 && !u.alvo && olhando) { const s = a(u) >= a(p) ? 1 : -1; let para = THREE.MathUtils.clamp(a(u) + s * 4.6, -6.3, 6.3), lado = -0.35; if (Math.abs(para - a(u)) < 1.2) { para = THREE.MathUtils.clamp(a(p) - s * 5.2, -6.3, 6.3); lado = 0.8; } const q = naPonte(para, lado); turma.correr(u, q.x, q.z, 5); g0.som('tropecinho'); if (++fugas === 3) g0.toast(`${R}: “E se a gente fosse embora?”`, '🍄'); calma = 0; }
    // e quem vai embora de costas, ele segue
    if (!olhando && d > 2.2 && d < 15 && d > distancia + 0.004) calma += dt; else calma = Math.max(0, calma - dt * 0.6); distancia = d; if (calma > 1.15) { turma.seguirADupla(u); g0.som('cochicho'); g0.toast(`${A}: “Ele veio! Não vira!”`, '🍄'); }
  };
  const ao = (q: Teimoso): boolean => procurando(g0) && !voltou(g0, q) && quem(q).modo === 'cena';

  // ================================================================== 4. o dorminhoco
  const itDorme = w.interact({ id: 'avesso:dorminhoco', x: LUZ.x + 0.5, z: LUZ.z + 1.1, radius: 1.7, label: 'Apagar o lampião', icon: '🌑', onInteract: async (g) => {
    const u = quem('dorminhoco'), a = v(LUZ.x - (emPe() ? 1.35 : 1.6), 0, LUZ.z + 0.5), b = v(LUZ.x - 0.78, 0, LUZ.z - 0.42); marco('dorminhoco'); g.lockPlayer(true); g.releasePlayer(a.x, a.z, 1.75); g.releaseCompanion(b.x, b.z, 1.2); g.lockPlayer(true); g.holdCompanion(u.x, u.z); await cam.ir({ de: v(LUZ.x - (emPe() ? 0.5 : 0.15), 1.3, LUZ.z + 3.7), para: v(LUZ.x - (emPe() ? 0.62 : 0.3), 0.58, LUZ.z + 0.2), fov: 44, fovEmPe: 66 }, 1.3);
    await conversa(g, [[R, 'Tá dormindo.'], [A, 'Com um escuro desses, até eu.'], [R, 'Acende uma luz.'], [A, 'É um lampião de escuro. Tem que apagar.']]); g.som('clique'); await t.esperar(0.25); g.som('luzesAcendendo'); await t.durante(0.9, (k) => { lampioes.apagar(LAMPIAO, suave(k)); zes.forca = 1 - k; }); marco('claro'); await t.esperar(0.6);
    u.quer.olho = 1; turma.gesto(u, 'espia'); await t.esperar(1.1); u.quer = { pe: 1, olho: 1, encara: Math.atan2(a.x + 0.6 - u.x, a.z - u.z) }; g.som('cogumeloPlantou'); await t.esperar(0.7); turma.espirrar(u); await conversa(g, [[R, 'Apagou e ficou claro.'], [A, 'Bom dia!'], [R, 'Ele fez cara de segunda-feira.']]); turma.seguirADupla(u); await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
  } });

  // ================================================================== 5. o medroso
  const noCais = (a: number, b: number): THREE.Vector3 => v(CAIS.x + CAIS.ux * a - CAIS.uz * b, 0.035, CAIS.z + CAIS.uz * a + CAIS.ux * b), assento = new THREE.Object3D(), fc = noCais(6.15, -0.2); assento.position.copy(fc); assento.rotation.y = Math.atan2(QUEDA.x - fc.x, QUEDA.z + 1 - fc.z); w.root.add(assento);
  /** a altura da queda: 1 a de sempre, 0 a água no chão (o medroso vem na crista) */
  const altura = (k: number): void => { panos.scale.y = k; panos.position.y = QUEDA.pe * (1 - k); };
  const naCrista = (u: Cogumelinho, k: number): void => { u.x = QUEDA.x + CRISTA.x; u.z = QUEDA.z + CRISTA.z + (1 - k) * 1.75; u.y = QUEDA.pe + (CRISTA.y - QUEDA.pe) * k + Math.sin(k * 26) * 0.03; };
  const itMedo = w.interact({ id: 'avesso:medroso', x: noCais(6.9, 0.1).x, z: noCais(6.9, 0.1).z, radius: 1.9, label: 'Sentar e esperar', icon: '🍄', onInteract: async (g) => {
    const u = quem('medroso'); marco('medroso'); g.lockPlayer(true); const de = noCais(8.2, 0.5), par = noCais(8.5, -0.55), ep = noCais(7.05, 0.48), eb = noCais(7.1, -0.5); g.releasePlayer(ep.x, ep.z, assento.rotation.y); g.releaseCompanion(eb.x, eb.z, assento.rotation.y); g.lockPlayer(true); g.holdCompanion(QUEDA.x, QUEDA.z); u.quer.encara = Math.atan2(fc.x - u.x, fc.z - u.z);
    const perto = { de: v(QUEDA.x + 3.6, 4.6, QUEDA.z + 5.4), para: v(QUEDA.x + CRISTA.x, CRISTA.y + 0.15, QUEDA.z + CRISTA.z), fov: 34, fovEmPe: 44, fixa: true }, deTras = emPe() ? { de: v(fc.x + 2.6, 2.5, fc.z + 5.0), para: v(QUEDA.x + 1.9, 2.1, QUEDA.z + 1), fov: 66, fixa: true } : { de: v(fc.x + 3.5, 2.3, fc.z + 3.2), para: v(QUEDA.x + 1.5, 2.15, QUEDA.z), fov: 52, fixa: true }; await cam.ir(perto, 1.9); turma.gesto(u, 'espia'); await t.esperar(0.5);
    await conversa(g, [[R, 'EI! Pode descer!']]); u.quer.pe = 0; u.quer.olho = 0; g.som('cogumeloPlantou'); await t.esperar(0.7); cam.cortar(deTras); await conversa(g, [[A, 'Ele tem medo de altura.'], [R, 'Então por que subiu?'], [A, 'A água subiu. Ele veio junto.'], [R, 'E agora?'], [A, 'Agora a gente senta.']]);
    g.freeCompanion(); const y = -0.53 + 0.06; g.ridePlayer(assento, v(-0.46, y, 0), 1, 0); g.rideCompanion(assento, v(0.46, y, 0), 1, 0); g.setSitting(true); g.som('sentar'); marco('esperando'); await t.esperar(2.6); g.som('aguaDescendo'); let olhou = false;
    await t.durante(4.2, (k) => { const q = 1 - 0.965 * suave(k); altura(q); naCrista(u, q); if (k > 0.45 && !olhou) { olhou = true; u.quer = { pe: 1, olho: 1, encara: u.quer.encara }; } }); marco('desceu'); cam.cortar({ de: v(QUEDA.x + 4.6, 1.3, QUEDA.z + 4.6), para: v(QUEDA.x + CRISTA.x, 0.3, QUEDA.z + 1.0), fov: 40, fovEmPe: 52, fixa: true }); await t.esperar(0.6);
    // três pulinhos, de pedra em pedra, até a beira dos dois
    const pulos = [v(QUEDA.x + 3.0, -0.1, QUEDA.z + 2.9), noCais(4.95, 0.7), noCais(6.6, 0.75)]; for (const [i, q] of pulos.entries()) { const x0 = u.x, y0 = u.y, z0 = u.z; if (i === 1) cam.cortar(deTras); u.quer.encara = Math.atan2(q.x - x0, q.z - z0); g.som('molaDeCogumelo', i); await t.durante(0.62, (k) => { u.x = x0 + (q.x - x0) * k; u.z = z0 + (q.z - z0) * k; u.y = y0 + (q.y - y0) * k + Math.sin(k * Math.PI) * 0.75; }); u.y = q.y; if (i === 0) g.som('ploc'); await t.esperar(0.18); }
    await conversa(g, [[R, 'A cachoeira desceu.'], [A, 'Ela que tava com pressa.'], [R, 'E ele veio junto.'], [A, 'Viu? Era só não fazer nada.']]); void t.durante(3.5, (k) => altura(0.035 + 0.965 * suave(k))).then(() => altura(1)); u.noAlto = false; g.setSitting(false); g.releasePlayer(de.x, de.z, 0.9); g.releaseCompanion(par.x, par.z, 0.9); g.lockPlayer(true); turma.seguirADupla(u); await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
  } });

  // ================================================================== 6. o que falta
  const DICAS: Readonly<Record<Teimoso, readonly Fala[]>> = { timido: [[R, 'Tem um na ponte.'], [A, 'Aquele corre da gente.'], [R, 'Eu também correria.']], dorminhoco: [[A, 'Tem um roncando do outro lado do rio.'], [R, 'Cogumelo ronca?'], [A, 'Esse ronca.']], importante: [[R, 'Um deles tá na casa grande.'], [A, 'Fazendo o quê?'], [R, 'Trabalhando.']], medroso: [[A, 'Tem um lá em cima da água.'], [R, 'Como é que ele foi parar lá?'], [A, 'Subindo. Aqui a água sobe.']] }; let dica = 0;
  const itRoda = w.interact({ id: 'avesso:roda', x: ANEL.x, z: ANEL.z, radius: 1.75, label: 'Contar os cogumelos', icon: '🍄', onInteract: async (g) => {
    const n = naRoda(g); if (n >= 14) { await fechar(g); return; } g.lockPlayer(true); const a = no(-1.15, 0, 2.5), b = no(0.9, 0, 2.65); g.releasePlayer(a.x, a.z, Math.PI * 1.25 + 0.2); g.releaseCompanion(b.x, b.z, Math.PI * 1.25 - 0.2); g.lockPlayer(true); g.holdCompanion(ANEL.x, ANEL.z); await cam.ir({ de: no(0.3, 2.3, 4.9), para: no(0, 0.45, 0.3), fov: 46, fovEmPe: 60 }, 1.2); const f = osQueFaltam(g), c = DE_CURIOSOS - curiosos(g);
    await conversa(g, [[R, n ? `${n}. Faltam ${15 - n}.` : 'Nenhum. Só os buraquinhos.'], ...(c && (dica % 2 === 0 || !f.length) ? ([[A, 'Eles vêm atrás quando a gente não olha.'], [R, 'Então não olha.'], [A, 'Você que tá olhando.']] as Fala[]) : f.length ? DICAS[f[Math.floor(dica / 2) % f.length]] : [])]); dica++; await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
  } });

  const fechar = async (g: GameAPI): Promise<void> => {
    marco('catorze'); buraco.visible = true; g.lockPlayer(true); const a = no(-1.9, 0, 1.9), b = no(-0.6, 0, 2.5), gr = moradores.graveto; g.releasePlayer(a.x, a.z, Math.PI * 1.25 - 0.6); g.releaseCompanion(b.x, b.z, Math.PI * 1.25 - 0.1); g.lockPlayer(true); g.holdCompanion(ANEL.x, ANEL.z); const larga = { de: no(1.1, 2.3, 5.3), para: no(-0.1, 0.55, 0.9), fov: 46, fovEmPe: 62 }; await cam.ir(larga, 1.3);
    await conversa(g, [[R, 'Catorze.'], [A, 'Conta de novo.'], [R, 'Catorze.']]); const b0 = v(B.x, 0, B.z), doBuraco = { de: b0.clone().add(v(0.85, 0.95, 1.1)), para: b0.clone().add(v(0.03, 0.02, 0.06)), fov: 34, fovEmPe: 42, fixa: true }; await cam.ir(doBuraco, 1.5); marco('buraco'); await t.esperar(0.7); await conversa(g, [[A, 'Aqui tinha um.'], [R, 'Isso é marca de dedo?'], [A, '…De mão inteira.']]);
    // o Senhor Graveto vem conferir
    if (!g.flag(FALOU_COM_O_GRAVETO)) g.setFlag(FALOU_COM_O_GRAVETO); const c = gr.castor, de = no(4.4, 0, 1.9), ate = no(1.55, 0, 2.2); c.group.position.copy(de); c.tarefa = 'pasta'; cam.cortar(larga); await Promise.race([c.irPara(ate.x, ate.z, 1.35), t.esperar(5)]); c.encarar(a.x, a.z); c.tarefa = 'lista'; await t.esperar(0.8); const doGraveto = { de: no(0.3, 1.15, 4.6), para: no(1.25, 0.72, 2.2), fov: 38, fovEmPe: 50, fixa: true }; cam.cortar(doGraveto); marco('lista');
    const diz = async (falas: readonly Fala[]): Promise<void> => { for (const [q, x] of falas) { c.falando = q === G; await g.say([x], q); } c.falando = false; }; await diz([[G, 'Quinze.'], [G, 'Um foi retirado. Não consta devolução.'], [R, 'Por quem?']]); await t.esperar(0.9); await diz([[G, 'Está ilegível.']]); c.tarefa = 'fechar'; g.som('pastaFecha'); await t.esperar(0.7); cam.cortar(larga); await conversa(g, [[A, 'Ele fechou depressa.'], [R, 'Depressa demais.']]);
    // o chaveiro da cintura: é por isso que ele precisa ser de cogumelo
    const q = cogumeloNaCintura(g); if (!q) { await cam.ir(doBuraco, 1.2); await conversa(g, [[A, 'Cabe um chaveiro aqui.'], [R, 'De cogumelo.'], [A, 'A gente tem. Só não tá na cintura.']]); await cam.voltar(); gr.posto(); g.freeCompanion(); g.lockPlayer(false); return; }
    const pq = (q.quem === 'jogador' ? g.playerPosition() : g.companionPosition()).clone(), po = q.quem === 'jogador' ? g.companionPosition() : g.playerPosition(), id = g.chaveiroDe(q.quem)!; marco('chama'); cam.cortar({ de: v(pq.x + (ANEL.x - pq.x) * 0.75 + 0.35, 1.25, pq.z + (ANEL.z - pq.z) * 0.75 - 0.35), para: v(pq.x + (po.x - pq.x) * (emPe() ? 0.04 : 0.3), 0.86, pq.z + (po.z - pq.z) * (emPe() ? 0.04 : 0.3)), fov: 54, fovEmPe: 62, fixa: true }); g.som('sininhoDaCalha', 3); await t.durante(1.5, (k) => { g.chaveiroFlutua(q.quem, suave(k)); g.chaveiroAcende(q.quem, k); }); await conversa(g, [[R, 'O chaveiro.'], [A, 'Ele tá apontando.']]);
    const m = oDecimoQuinto(id), pe = m.userData.pe as number, cai = (k: number): void => { const s = suave(k); m.position.set(B.x + Math.sin(s * 5) * 0.1 * (1 - s), 0.6 * (1 - s) - pe - 0.014, B.z + Math.cos(s * 5) * 0.1 * (1 - s)); m.rotation.y = Math.PI / 4 + (1 - s) * 7; }; cai(0); cam.cortar(doBuraco); await t.durante(0.9, (k) => cai(k * 0.3)); marco('encaixa'); await t.durante(1.3, (k) => cai(0.3 + 0.7 * k)); g.som('moeda'); g.som('constelacao'); await t.esperar(0.6);
    // a roda fecha: acendem um por um, a partir dele
    marco('fecha'); cam.cortar({ de: no(0.2, 2.9, 4.6), para: no(0, 0.2, 0.2), fov: 48, fovEmPe: 62, fixa: true }); anel(true); acesos.acordados = 0; for (const u of todos) u.modo = 'some'; let tocou = -1; await t.durante(2.2, (k) => { const n = Math.min(15, Math.floor(k * 16)); acesos.acordados = n; if (n !== tocou && n % 2 === 0) { tocou = n; g.som('vagaLume', n); } }); g.setFlag(RODA_FECHADA); g.chaveiroAcende(q.quem, 0); void t.durante(0.8, (k) => g.chaveiroFlutua(q.quem, 1 - suave(k)));
    for (const u of todos) { u.modo = 'vida'; u.fila = -1; u.alvo = null; u.noAlto = false; u.pe = 0; u.anda = 0; } turma.semear(); await t.esperar(0.7); cam.cortar(larga); c.tarefa = 'lista'; await diz([[G, 'Serve. Em caráter provisório.'], [A, 'Mas o chaveiro continua na cintura.'], [G, 'Também.'], [R, 'E o cogumelo de verdade?'], [G, 'Consta como emprestado.'], [A, 'Pra quem?'], [G, 'Boa noite.']]); c.tarefa = 'pasta'; const vai = no(5.2, 0, 1.6); void c.irPara(vai.x, vai.z, 1.5).then(() => gr.posto()); await t.esperar(1.2); await conversa(g, [[R, 'Dá pra voltar pra casa.'], [A, 'Dá.'], [A, 'Mas a gente volta aqui. Né?'], [R, 'Volta.']]);
    g.unlock({ id: 'avesso-roda', title: 'Catorze e um chaveiro', place: '???', note: 'A roda de cogumelos criou perna e saiu andando. Voltaram quase todos.', icon: '🍄' }); marco('fechou'); await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
  };

  let primeiro = true;
  return { fugir, update(dt) {
    if (primeiro) { primeiro = false; arrumar(g0); } const no2 = procurando(g0), voltar = w.interactables.find((i) => i.id === 'avesso:voltar'); if (voltar) voltar.enabled = !no2; covaVazia.visible = !buraco.visible; itRoda.enabled = no2; if (naRoda(g0) >= 14 && no2) buraco.visible = true; itRoda.label = naRoda(g0) >= 14 ? 'Olhar a roda de perto' : 'Contar os cogumelos'; itDorme.enabled = ao('dorminhoco'); itMedo.enabled = ao('medroso'); zes.malha.visible = no2 && zes.forca > 0.01; if (zes.malha.visible) zes.update(dt); if (!no2) return;
    const m = quem('medroso'); if (m.modo === 'cena' && m.noAlto && !g0.emCameraDeCena()) naCrista(m, 1); if (!g0.emCameraDeCena() && !g0.emDialogo()) { aoPassar(dt); oTimido(dt); }
  } };
}
