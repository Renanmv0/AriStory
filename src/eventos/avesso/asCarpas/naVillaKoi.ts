import { CAIXINHA } from '../../../world/chales/pedidoDoDiaPlanta';
import * as THREE from 'three';
import { Aquino, type TarefaDoAquino } from '../../../entities/bichos/chales/Aquino';
import { toon } from '../../../core/materials';
import type { GameAPI } from '../../../core/types';
import { PALETTE as P } from '../../../palette';
import { Lurdes } from '../../../world/avesso/lurdes';
import { Pegadas, PedraQueAcorda, cogumeloReplantado } from '../../../world/avesso/pedraQueAcorda';
import { CarrinhoDeCha } from '../../../world/chales/carrinhoDeCha';
import { ANEL } from '../../../world/chales/floresta';
import { NOME_DO_RESORT } from '../../../world/chales/nome';
import type { FonteDaCarpa } from '../../../world/chales/peixesDoAquino';
import { Nemesio } from '../../../world/chales/peixeSecretario';
import { CASA, EIXO_DA_PONTE, LIMITES, LUGARES } from '../../../world/chales/planta';
import { Particulas } from '../../../world/particulas';
import type { WorldBuilder } from '../../../world/WorldBuilder';
import { A, R, conversa, suave, type CameraDePerto, type Fala, type Relogio, type Tomada } from '../../aeroporto/ajudantes';
import { avessoNestaPagina } from '../../Avesso';
import { pisoDosChales } from '../../chales/colisores';
import { depuracaoDoPedido } from '../../chales/pedidoDoDia/estado';
import { hoje } from '../../../minigames/rodaDagua';
import { corpoDe, emPe, noLugarDe, por, soltar, sossego, v } from './comum';
import { marco, depuracaoDasCarpas } from './naVillaKoisa';
import { postal } from './papeis';
import { ACORDOU, CONTA_FECHADA, DIA_DO_FIM, FIM_DO_AVESSO, MERGULHOU, POSTAL, UM_A_MAIS, passoDoFinal } from './passos';

/**
 * O FINAL DO LADO DE CÁ (`docs/O-AVESSO.md`, §9 e §10). Primeiro a Lurdes: a carpa da fonte acorda, e quem joga a leva até a roda de cogumelos —
 * ela vai nadando no ar atrás dos dois, para onde quer, e o Seu Aquino a reconhece. Depois, na volta: um cogumelo a mais, as pegadas de
 * uma pessoa só, a conta fechada, o que o Caramelo viu, e um postal em branco no dia seguinte.
 *
 * O jogo não diz quem era. As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
const F = LUGARES.fonte, E = EIXO_DA_PONTE, U = Aquino.voz.nome, N = Nemesio.voz.nome, S2 = Math.SQRT1_2;
const naPonte = (a: number, b: number): THREE.Vector3 => v(E.x + E.ux * a - E.uz * b, 0, E.z + E.uz * a + E.ux * b), noAnel = (l: number, y: number, f: number): THREE.Vector3 => v(ANEL.x + (f + l) * S2, y, ANEL.z + (f - l) * S2);
/** o lugar do que foi replantado: na beira da roda, do lado de quem chega */
const NOVO = noAnel(0.2, 0, 1.3), PORTA = { x: -(CASA.dentro + CASA.fora) / 2, z: CASA.z + CASA.fundo + 0.9 };
/** por onde o hóspede foi: da roda à casa grande, e de lá ao estacionamento */
const CAMINHO: ReadonlyArray<readonly [number, number]> = [[NOVO.x + 0.35, NOVO.z + 0.35], [-20.4, -19.8], [-21.4, -12], [-21.6, -4], [-18.4, -0.4], [-13.6, 0.4], [-10.6, -3.4], [-8.4, -6.9], [-7.0, PORTA.z + 1.3], [-8.0, -5.9], [-10.9, -2.2], [-13.9, 2.4], [-15.3, 5.2], [-17.9, 12.4], [-22.6, 18.4], [-26.4, 21.0], [-31.5, 21.9], [-35.6, 22.2]];
const diaDeHoje = (): number => Number((depuracaoDoPedido.dia ?? hoje()).replace(/-/g, ''));

export interface FinalNaVillaKoi { update(dt: number): void; /** a conversa do Caramelo do dia em que ele levou alguém (`false`: a de sempre) */ doCaramelo(g: GameAPI, falas: (l: ReadonlyArray<readonly [string, string, string?]>) => Promise<void>): Promise<boolean> }
export function oFinalNaVillaKoi(w: WorldBuilder, { cam, t, fonte }: { cam: CameraDePerto; t: Relogio; fonte: FonteDaCarpa }): FinalNaVillaKoi | null {
  if (!avessoNestaPagina()) return null;
  const g0 = w.game, pedra = new PedraQueAcorda(), lascas = new Particulas(90, 0.1, 1, 5); depuracaoDasCarpas.marcos = []; fonte.group.add(pedra.group); pedra.group.visible = false; lascas.malha.userData.semSombra = true; w.root.add(lascas.malha);
  let lurdes: Lurdes | null = null, ocupado = false; const nasce = (): Lurdes => { if (!lurdes) { lurdes = new Lurdes(); w.root.add(lurdes.group, lurdes.bolhas); depuracaoDasCarpas.lurdes = lurdes; } return lurdes; }, some = (): void => { lurdes?.group.removeFromParent(); lurdes?.bolhas.removeFromParent(); lurdes = null; };
  const comecar = (f: (g: GameAPI) => Promise<void>): void => { if (ocupado) return; ocupado = true; void f(g0).finally(() => { ocupado = false; }); };
  /** um caminho no ar, em curva, com a cara virada para onde vai */
  const nadar = async (ps: readonly THREE.Vector3[], s: number, forca = 1, junto?: (k: number, dt: number) => void, ritmo: (k: number) => number = suave): Promise<void> => { const c = new THREE.CatmullRomCurve3([...ps], false, 'centripetal'), p = v(0, 0, 0), l = nasce(); l.emCena = true; await t.durante(s, (k, dt) => { l.na(c.getPointAt(Math.min(1, Math.max(0, ritmo(k))), p), dt, forca); junto?.(k, dt); }); };
  const fala = async (g: GameAPI, falas: readonly Fala[]): Promise<void> => conversa(g, falas);

  // ================================================================== 1. a fonte
  const lado = (a: number, r: number): THREE.Vector3 => v(F.x + Math.sin(a) * r, 0, F.z + Math.cos(a) * r), daFonte = (): Tomada => (emPe() ? { de: v(F.x + 0.3, 2.5, F.z + 7.2), para: v(F.x, 1.15, F.z), fov: 56, fixa: true } : { de: v(F.x + 0.6, 1.95, F.z + 4.7), para: v(F.x, 1.18, F.z), fov: 48, fixa: true });
  const pisca = async (noMeio?: () => void, fica = 0.07): Promise<void> => { await t.durante(0.13, (k) => { pedra.palpebra = k; }); noMeio?.(); await t.esperar(fica); await t.durante(0.15, (k) => { pedra.palpebra = 1 - k; }); pedra.palpebra = 0; };
  const itFonte = w.interact({ id: 'carpas:fonte', x: F.x - 0.6, z: F.z + 1.0, radius: 1.9, label: 'Contar pra dona carpa', icon: '⛲', priority: 2, onInteract: async (g) => {
    marco('fonte'); const a = lado(emPe() ? 0.62 : 1.05, 1.72), b = lado(emPe() ? -0.62 : -1.0, 1.72); por(g, a, b, { x: F.x, z: F.z + 0.55 }); pedra.group.visible = true; await cam.ir(daFonte(), 1.5); await fala(g, [[R, 'Boa tarde, dona carpa. Não me cospe.'], [A, 'Conta pra ela.'], [R, 'Contar o quê?'], [A, 'Que tem gente guardando o lugar dela.']]); await t.esperar(0.5);
    await fala(g, [[R, '…Tem uma carpa preta no céu. Ela não entra no seu lado.']]); await t.durante(1.1, (k) => { fonte.vazao = 1 - k; }); g.som('gota'); marco('parou a agua'); await t.esperar(0.9); await fala(g, [[A, 'Parou a água.']]); const rosto: Tomada = { de: v(F.x + 0.62, 1.68, F.z + 1.75), para: v(F.x + 0.06, 1.3, F.z), fov: 34, fovEmPe: 46, fixa: true }; await cam.ir(rosto, 1.3); await t.esperar(0.6);
    await pisca(); marco('piscou'); await t.esperar(0.5); await fala(g, [[R, 'Ari. Ela piscou.'], [A, 'Pedra não pisca.']]); await pisca(() => { pedra.olho = 1; }, 0.35); await t.esperar(0.6); await pisca(); await fala(g, [[R, 'Ela PISCOU.']]);
    // as rachaduras correm, uma de cada vez, com a luz de dentro
    cam.cortar(daFonte()); marco('racha'); let partes = 0; await t.durante(2.6, (k, dt) => { pedra.racha = Math.min(1, k * 1.15); pedra.luz = k * k; fonte.group.position.x = F.x + Math.sin(k * 150) * 0.012 * k; const n = Math.floor(k * 4); if (n >= partes) { partes = n + 1; g.som('pedraRachando', n); } if (Math.random() < dt * 22 * k) lascas.emitir({ x: F.x + (Math.random() - 0.5) * 0.4, y: 0.9 + Math.random() * 0.7, z: F.z + (Math.random() - 0.5) * 0.3, vx: (Math.random() - 0.5) * 1.6, vy: 1 + Math.random() * 1.6, vz: (Math.random() - 0.5) * 1.6, vida: 1.1, tamanho: 0.02 + Math.random() * 0.025, cor: P.chalePedra, gravidade: 7, chao: 'quica' }); }); fonte.group.position.x = F.x;
    // e ela sai da pedra como quem tira um casaco: três voltas, cada vez mais larga
    const l = nasce(); l.por(F.x + 0.1, 1.2, F.z, 0.6); l.group.scale.setScalar(0.35); l.respingar(14); g.som('luzesAcendendo'); g.som('lurdes', 1); marco('saiu'); void cam.ir({ de: v(F.x + 1.1, 2.5, F.z + 6.4), para: v(F.x, 1.55, F.z), fov: 54, fovEmPe: 72 }, 1.6);
    const volta: THREE.Vector3[] = [v(F.x + 0.1, 1.2, F.z), v(F.x + 0.1, 1.9, F.z + 0.3)]; for (let i = 0; i <= 20; i++) { const q = i / 20, a2 = 0.3 + q * Math.PI * 5, r = 0.7 + Math.sin(q * Math.PI) * 1.5 + q * 0.3; volta.push(v(F.x + Math.sin(a2) * r, 2.15 + Math.sin(q * 9) * 0.42 - q * 0.4, F.z + Math.cos(a2) * r)); } const cara = g.cabecaDe(corpoDe(g, 'renan')); volta.push(v(b.x + 1.95, 1.62, b.z + 0.8), v(b.x + 1.5, 1.5, b.z + 0.5)); let fz = 0;
    await nadar(volta, 5.4, 1.25, (k, dt) => { l.group.scale.setScalar(Math.min(1, 0.35 + k * 4)); pedra.luz = Math.max(0, 1 - k * 3); pedra.racha = k < 0.35 ? 1 : Math.max(0, 1 - (k - 0.35) * 4); pedra.olho = k < 0.05 ? 1 : 0; if ((fz -= dt) < 0) { fz = 1.5; g.som('lurdes', Math.floor(k * 4)); } }, (k) => 1 - Math.pow(1 - k, 1.5)); l.soltar(); l.olhar = v(cara.x, 0, cara.z); l.pressa = 0.6; l.alvo.set(b.x + 1.42, 1.46, b.z + 0.46); marco('cara a cara'); await cam.ir({ de: v(b.x + 1.15, 1.75, b.z + 3.3), para: v(b.x + 0.75, 1.3, b.z + 0.1), fov: 42, fovEmPe: 60, fixa: true }, 0.9); await t.esperar(1.1);
    // cospe
    const n = l.focinho(), c = g.cabecaDe(corpoDe(g, 'renan')); g.som('tibum'); marco('cuspiu'); for (let i = 0; i < 46; i++) { const e = 0.8 + Math.random() * 0.5; lascas.emitir({ x: n.x, y: n.y, z: n.z, vx: (c.x - n.x) * 3.4 * e + (Math.random() - 0.5) * 0.8, vy: (c.y - n.y) * 3.4 * e + 0.9 + Math.random() * 0.7, vz: (c.z - n.z) * 3.4 * e + (Math.random() - 0.5) * 0.8, vida: 0.75, tamanho: 0.024 + Math.random() * 0.022, cor: P.aquarioLuz, gravidade: 6, esticar: 0.05 }); } await t.esperar(0.45); g.comemorar(corpoDe(g, 'renan')); g.som('gota'); await t.esperar(0.6);
    await fala(g, [[R, 'ELA CUSPIU EM MIM!'], [A, 'É ela mesmo.']]); l.olhar = null; l.pressa = 1.2; l.alvo.set(F.x - 0.1, 2.25, F.z + 0.75); l.olhar = v(F.x + 3, 0, F.z + 2.2); cam.cortar({ de: v(F.x + 0.4, 1.9, F.z + 5.4), para: v(F.x, 1.3, F.z), fov: 46, fovEmPe: 64 }); await t.esperar(0.5); await fala(g, [[R, 'A pedra ficou.'], [A, 'É o casaco. Tá guardando o lugar.'], [R, 'Ela é vermelha.'], [A, 'Ficou tanto tempo esperando que virou pedra.'], [R, 'Esperando o quê?'], [A, 'Alguém que soubesse o caminho.'], [R, 'A gente sabe?'], [A, 'A gente se perde no mercado.'], [R, 'Mas esse a gente sabe.']]); g.som('lurdes', 3);
    g.setFlag(ACORDOU); void t.durante(2, (k) => { fonte.vazao = k; }); pedra.group.visible = false; g.unlock({ id: 'chales-lurdes', title: 'A Lurdes', place: NOME_DO_RESORT, note: 'A carpa da fonte era de pedra porque ficou esperando muito tempo. A gente contou que guardaram o lugar dela. Ela cuspiu no Renan e saiu nadando.', icon: '🎏' }); await cam.voltar(1.2); soltar(g); nado = { ponte: false, pano: false, tempo: 0 };
  } }), fonteNova = noLugarDe(w, 'chales:fonte', itFonte);

  // ================================================================== 2. o passeio: ela vai atrás de quem joga
  let nado: { ponte: boolean; pano: boolean; tempo: number } | null = null, urso: { u: Aquino; papeis: THREE.Mesh[]; viu: boolean } | null = null; const U0 = v(-16.9, 0, 1.2);
  const passear = (dt: number, g: GameAPI): void => {
    if (!nado) { nado = { ponte: false, pano: false, tempo: 0 }; } const p = g.playerPosition(), f = g.playerFacing(), novo = !lurdes, l = nasce(); if (novo) l.por(p.x - 1.4, 1.5, p.z + 0.9, f); nado.tempo += dt; if (ocupado || l.emCena) return; const d = Math.hypot(l.group.position.x - p.x, l.group.position.z - p.z); if (d > 16) l.por(p.x - Math.sin(f) * 4, 2.2, p.z - Math.cos(f) * 4, f);
    // (do lado de quem joga, um pouco atrás; parada, ela dá a volta nos dois devagar)
    const parada = Math.sin(nado.tempo * 0.35) * 0.9, a = f + Math.PI * 0.62 + parada * 0.4; l.alvo.set(p.x + Math.sin(a) * 1.75, 1.55 + Math.sin(nado.tempo * 0.8) * 0.16 + Math.max(0, p.y), p.z + Math.cos(a) * 1.75); l.pressa = d > 4 ? 5 : 3; l.olhar = d < 2.6 ? v(p.x, 0, p.z) : null;
    if (!urso && !g.flag(MERGULHOU)) { const u = new Aquino({ minX: LIMITES.x0, maxX: LIMITES.x1, minZ: LIMITES.z0, maxZ: LIMITES.z1 }); u.entrarEmServico(); u.group.position.copy(U0); u.group.rotation.y = 0.9; u.tarefa = 'pensar'; w.add(u.group); const papeis = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.27), toon(P.papelTimbrado, { doubleSide: true })); m.castShadow = true; m.visible = false; m.userData.i = i; w.root.add(m); return m; }); urso = { u, papeis, viu: g.flag('avesso:aquino-viu-a-lurdes') }; if (urso.viu) u.group.visible = false; }
    if (!g.andandoLivre('jogador') || g.emDialogo() || g.emCameraDeCena()) return;
    if (!nado.ponte && Math.hypot(p.x - E.x, p.z - E.z) < 2.2) { nado.ponte = true; comecarSemTravar(async () => { const q = l.group.position.clone(), s = (q.x - E.x) * -E.uz + (q.z - E.z) * E.ux > 0 ? 1 : -1; g.som('tibum'); await nadar([q, naPonte(0.2, s * 2.5).setY(0.6), naPonte(0, s * 1.5).setY(-0.12), naPonte(0, -s * 1.4).setY(-0.12), naPonte(-0.2, -s * 2.5).setY(0.9), naPonte(-0.4, -s * 2.3).setY(1.9)], 2.5, 1.2, (k) => { if (k > 0.3 && k < 0.34) g.toast(`${R}: “Ela foi por baixo.”`, '🎏'); }, (k) => k); l.respingar(10); g.som('ploc'); l.soltar(); await t.esperar(0.9); g.toast(`${A}: “Peixe.”`, '🎏'); }); return; }
    const K = LUGARES.carpas; if (!nado.pano && !urso?.viu && Math.hypot(p.x - K.x, p.z - K.z) < 6.5) { nado.pano = true; comecarSemTravar(async () => { const q = l.group.position.clone(), ps = [q]; for (let i = 0; i <= 10; i++) { const a2 = 0.6 + (i / 10) * Math.PI * 3, r = 1.35; ps.push(v(K.x + Math.sin(a2) * r + 0.5, 2.5 + Math.sin(i * 0.9) * 0.25, K.z + Math.cos(a2) * r)); } g.som('lurdes', 0); void t.esperar(1.3).then(() => g.toast(`${R}: “Ela tá falando com a de pano.”`, '🎏')); void t.esperar(4.6).then(() => g.toast(`${A}: “Deixa. Faz tempo que ela não vê ninguém da família.”`, '🎏')); await nadar(ps, 5.6, 1, undefined, (k) => k); g.som('lurdes', 2); l.soltar(); }); return; }
    if (urso && !urso.viu && Math.hypot(p.x - U0.x, p.z - U0.z) < 4.4) { comecar(oUrsoViu); return; }
    if (Math.hypot(p.x - ANEL.x, p.z - ANEL.z) < 3.6) comecar(naRoda);
  };
  /** (a Lurdes vai dar a volta dela, e quem joga continua andando) */
  const comecarSemTravar = (f: () => Promise<void>): void => { void f(); };
  const oUrsoViu = async (g: GameAPI): Promise<void> => {
    const { u, papeis } = urso!, l = nasce(); urso!.viu = true; marco('o urso'); const a = v(U0.x - 0.75, 0, U0.z + 2.3), b = v(U0.x + 0.2, 0, U0.z + 2.75); por(g, a, b, U0); u.encarar(a.x, a.z); l.soltar(); l.pressa = 1.6; l.alvo.set(U0.x + 1.9, 1.75, U0.z + 0.35); l.olhar = U0.clone(); const geral: Tomada = { de: v(U0.x + 3.6, 2.05, U0.z + 5.0), para: v(U0.x + 0.75, 1.3, U0.z + 0.8), fov: 44, fovEmPe: 64, fixa: true }; await cam.ir(geral, 1.5); u.tarefa = 'serio'; await t.esperar(0.4);
    papeis.forEach((m) => { m.visible = true; }); g.som('folhear'); void t.durante(2.4, (k) => papeis.forEach((m, i) => { const q = Math.min(1, k * (1.1 + i * 0.05)), x = Math.sin(i * 2.4) * 0.75, z = 0.55 + Math.cos(i * 1.9) * 0.45; m.position.set(U0.x + 0.35 + x * q + Math.sin(q * 9 + i) * 0.14 * (1 - q), 1.15 * (1 - q * q) + 0.03 + i * 0.003, U0.z + 0.25 + z * q); m.rotation.set(-Math.PI / 2 + Math.sin(q * 11 + i) * 0.8 * (1 - q), 0, i * 1.1 + q * 3); })); await t.esperar(1.2);
    const diz = async (ls: ReadonlyArray<readonly [string, string, TarefaDoAquino?]>): Promise<void> => { for (const [q, x, tar] of ls) { if (tar) u.tarefa = tar; u.falando = q === U; await g.say([x], q); u.falando = false; } };
    await diz([[U, '…Lurdes?', 'serio']]); g.som('lurdes', 1); await t.esperar(0.4); u.tarefa = 'emocionado'; l.pressa = 0.9; l.alvo.set(U0.x + 1.42, 1.8, U0.z + 0.62); void cam.ir({ de: v(U0.x + 2.0, 2.1, U0.z + 3.5), para: v(U0.x + 0.75, 1.7, U0.z + 0.25), fov: 40, fovEmPe: 56, fixa: true }, 1.6); await t.esperar(1.7); g.som('coracao'); l.olhos = 1; marco('nariz'); await t.esperar(1.3); l.olhos = 0; await diz([[U, 'Trinta anos de bom dia.', 'emocionado'], [R, 'Ela ouviu todos.']]); cam.cortar(geral); await diz([[U, 'Está frio lá em cima. Leve um casaco.', 'serio'], [A, 'Ela é peixe.'], [U, 'Por isso mesmo.', 'serio'], [U, 'Avisa quando chegar, Lurdes.', 'acenar']]); g.som('lurdes', 3);
    g.setFlag('avesso:aquino-viu-a-lurdes'); await cam.voltar(1.1); u.tarefa = 'acenar'; soltar(g); void t.esperar(14).then(() => { papeis.forEach((m) => { m.visible = false; }); u.tarefa = 'costas'; });
  };
  const naRoda = async (g: GameAPI): Promise<void> => {
    const l = nasce(); marco('na roda'); const a = noAnel(-1.05, 0, 2.3), b = noAnel(0.05, 0, 2.6); por(g, a, b, noAnel(0.9, 0, 1.2)); l.soltar(); l.pressa = 1.4; l.alvo.copy(noAnel(1.35, 1.35, 1.75)); l.olhar = noAnel(0, 0, 0); await cam.ir({ de: noAnel(1.0, 2.05, 6.0), para: noAnel(0.05, 0.95, 1.2), fov: 44, fovEmPe: 62 }, 1.6); await t.esperar(1.0); l.olhar = v((a.x + b.x) / 2, 0, (a.z + b.z) / 2); await t.esperar(0.7); await fala(g, [[R, 'Ela tá com medo.'], [A, 'É longe.'], [R, 'Ela nunca foi?'], [A, 'Já. Faz tanto tempo que parece que não.']]);
    for (let feito = false; !feito;) { const i = await g.ask('Como a gente ajuda?', ['Ir junto', 'Esperar com ela', 'Contar até três']);
      if (i === 1) { l.alvo.copy(noAnel(0.95, 1.25, 2.35)); await t.esperar(2.4); g.som('lurdes', 2); await fala(g, [[A, 'Sem pressa nenhuma.'], [R, 'Nenhuma. A gente nem jantou.'], [A, 'A gente não jantou?']]); continue; }
      feito = true; if (i === 0) { await fala(g, [[R, 'A gente vai atrás de você.'], [A, 'Bem atrás. Encostado.']]); g.som('lurdes', 1); } else { await fala(g, [[R, 'Um, dois…']]); } }
    marco('mergulha'); const de = l.group.position.clone(); void cam.ir({ de: noAnel(0.7, 2.6, 5.2), para: noAnel(0, 1.1, 0.2), fov: 50, fovEmPe: 68 }, 1.6); g.som('lurdes', 3); let sumiu = false; await nadar([de, noAnel(0.9, 2.3, 0.9), noAnel(-0.5, 2.9, 0.2), noAnel(-0.3, 1.9, -0.25), noAnel(0, 0.6, 0), noAnel(0, -1.4, 0)], 2.3, 1.4, (k) => { const q = Math.max(0, k - 0.78) / 0.22; l.group.scale.setScalar(1 - q * 0.9); if (q > 0 && !sumiu) { sumiu = true; g.som('tibum'); g.som('constelacao'); l.respingar(20, noAnel(0, 0.4, 0)); } }, (k) => k * (0.55 + 0.45 * k)); l.group.visible = false; await t.esperar(0.9); g.setFlag(MERGULHOU);
    await fala(g, [[R, 'Ela foi no dois.'], [A, 'Ela foi.'], [R, 'Agora a gente.']]); await cam.voltar(); some(); if (urso) { urso.u.group.removeFromParent(); urso = null; } soltar(g);
  };

  // ================================================================== 3. a volta: um a mais
  const novo = cogumeloReplantado(), pegadas = new Pegadas(CAMINHO, pisoDosChales); novo.position.copy(NOVO).setY(Math.max(0, pisoDosChales(NOVO.x, NOVO.z)) - 0.01); novo.visible = false; w.root.add(novo, pegadas.malha); const quieto = sossego(g0, 0.5);
  const umAMais = async (g: GameAPI): Promise<void> => {
    marco('um a mais'); const a = noAnel(-1.5, 0, 2.3), b = noAnel(1.75, 0, 2.1); por(g, a, b, NOVO); await cam.ir({ de: noAnel(0.5, 2.5, 5.4), para: noAnel(0.1, 0.35, 0.6), fov: 44, fovEmPe: 62 }, 1.5); await t.esperar(0.4); await fala(g, [[A, '…treze, quatorze, quinze.'], [R, 'O que foi?'], [A, 'Dezesseis.']]); await cam.ir({ de: noAnel(0.75, 0.75, 2.75), para: NOVO.clone().setY(0.12), fov: 36, fovEmPe: 46, fixa: true }, 1.5); marco('dezesseis'); await t.esperar(0.9); await fala(g, [[R, 'Esse é novo.'], [A, 'Esse é o que faltava.']]); await t.esperar(0.9);
    g.setFlag(UM_A_MAIS); let n = 0; const fim = pegadas.pontos[6]; void t.durante(1.8, () => { if (pegadas.seguir(NOVO.x + (fim.x - NOVO.x) * Math.min(1, ++n / 40), NOVO.z + (fim.z - NOVO.z) * Math.min(1, n / 40), 1 / 30)) g.som('ploc'); }); await cam.ir({ de: noAnel(-1.5, 1.7, -0.9), para: noAnel(0.7, 0.1, 3.4), fov: 50, fovEmPe: 64, fixa: true }, 1.7); marco('pegadas'); await t.esperar(0.5); await fala(g, [[R, 'Tem pegada molhada.'], [A, 'De uma pessoa só.']]); await cam.voltar(1.1); soltar(g);
  };
  let velho: { u: Aquino; n: Nemesio; carro: CarrinhoDeCha } | null = null, tempo = 0; const UP = v(PORTA.x - 1.75, 0, PORTA.z + 1.15);
  const montarOVelho = (): void => { const u = new Aquino({ minX: LIMITES.x0, maxX: LIMITES.x1, minZ: LIMITES.z0, maxZ: LIMITES.z1 }), n = new Nemesio(), carro = new CarrinhoDeCha(); u.entrarEmServico(); u.group.position.copy(UP); u.group.rotation.y = 0.35; u.tarefa = 'pensar'; carro.mesa.add(n.group); carro.levarPara(UP.x + 2.5, UP.z - 0.35, 0.2); carro.group.rotation.y = 0.2; w.add(u.group); w.add(carro.group); w.blockCircle(UP.x, UP.z, 0.55); velho = { u, n, carro }; };
  const itVelho = w.interact({ id: 'carpas:aquino', x: UP.x + 0.9, z: UP.z + 1.35, radius: 1.9, label: 'Falar com o Seu Aquino', icon: '🐻', priority: 3, onInteract: async (g) => {
    const { u, n } = velho!; marco('conta'); const a = v(UP.x + 0.55, 0, UP.z + 2.25), b = v(UP.x + 1.65, 0, UP.z + 2.3); por(g, a, b, v(UP.x + 0.9, 0, UP.z)); u.encarar(a.x, a.z); await cam.ir({ de: v(UP.x + 3.4, 2.15, UP.z + 5.0), para: v(UP.x + 0.95, 1.25, UP.z + 0.7), fov: 44, fovEmPe: 66, fixa: true }, 1.5); const deleT: Tomada = { de: v(UP.x + 1.25, 1.95, UP.z + 1.95), para: v(UP.x + 0.05, 1.72, UP.z), fov: 46, fovEmPe: 58, fixa: true }, doPeixe: Tomada = { de: v(UP.x + 2.3, 1.5, UP.z + 2.1), para: v(UP.x + 2.5, 1.2, UP.z - 0.3), fov: 34, fovEmPe: 46, fixa: true };
    const diz = async (ls: ReadonlyArray<readonly [string, string, TarefaDoAquino?]>): Promise<void> => { for (const [q, x, tar] of ls) { if (tar) u.tarefa = tar; u.falando = q === U; n.falando = q === N && x.length > 2; await g.say([x], q); u.falando = n.falando = false; } };
    await diz([[U, 'Bebitos! Ela avisou!', 'animado'], [U, 'A água voltou hoje cedo. Mais alta. É o jeito dela.', 'tamanho'], [R, 'Seu Aquino, de quem são essas pegadas?']]); cam.cortar(deleT); await diz([[U, 'Ah. Do hóspede do último chalé. Fechou a conta hoje cedo.', 'serio'], [A, 'E como ele era?'], [U, 'Pagou em dia.', 'pensar'], [R, 'Mas COMO ele era?'], [U, 'Educado. Pediu desculpa pela luz.', 'pensar'], [A, 'Que luz?'], [U, 'A dele. Ficava acesa a noite toda. Achou que incomodava.', 'serio']]); await t.esperar(0.6); cam.cortar(doPeixe); n.atender(true); marco('o peixe'); await diz([[N, '…'], [R, 'Nemésio? Nenhuma curiosidade?'], [N, '…Não.']]); await t.esperar(1.2); cam.cortar({ de: v(UP.x + 1.4, 1.5, UP.z - 0.9), para: v(UP.x + 1.1, 1.1, UP.z + 2.3), fov: 42, fovEmPe: 56, fixa: true }); await diz([[A, 'Isso é que me assustou.'], [R, 'As pegadas continuam.']]); n.atender(false); u.tarefa = 'acenar';
    g.setFlag(CONTA_FECHADA); await cam.voltar(1.1); soltar(g);
  } });
  // ------------------------------------------------ o que o Caramelo viu
  const doCaramelo: FinalNaVillaKoi['doCaramelo'] = async (g, falas) => {
    if (passoDoFinal(g) !== 'caramelo') return false; const C = 'Caramelo'; marco('caramelo'); await falas([[C, 'Levei um moço hoje cedo que era a sua cara!', 'apontar'], [A, 'A minha?'], [C, 'Igualzinho. Só que sério.', 'orgulho'], [C, 'Mas SÉRIO. Contei a da vaca e nada.', 'procurar'], [R, 'Então não era o Ari.'], [C, 'Riu depois. Eu já tava na outra história.', 'esperar'], [A, 'E ele foi pra onde?'], [C, 'Não falou. Só perguntou se tava tarde.', 'cochichar'], [A, 'Tarde pra quê?'], [C, 'Pra chegar.', 'esperar'], [C, 'Falei que nunca é. Eu sempre chego atrasado!', 'orgulho']]); return true;
  };
  const depoisDoCaramelo = async (g: GameAPI): Promise<void> => {
    marco('a estrada'); g.lockPlayer(true); const a = v(-35.7, 0, 22.2), b = v(-35.2, 0, 23.15), longe = { x: -60, z: 21.9 }; por(g, a, b, longe); cam.cortar({ de: v(-32.1, 1.8, 22.5), para: v(-46, 1.2, 22.1), fov: 44, fovEmPe: 78, fixa: true }); await t.esperar(2.6); await fala(g, [[A, 'Avisa quando chegar.']]); await t.esperar(1.1); await fala(g, [[R, 'Falou com quem?'], [A, 'Com a estrada.']]); await t.esperar(0.9);
    por(g, a, b, { x: -38.5, z: 24.6 }, { x: -38.2, z: 21.4 }); cam.cortar({ de: v(-39.1, 1.55, 23.6), para: v(-35.4, 1.05, 22.65), fov: 40, fovEmPe: 54, fixa: true }); marco('a frase'); await fala(g, [[R, 'Dizem que quem entra numa roda de cogumelo…'], [A, '…troca de lugar.']]); await t.esperar(2.0); await fala(g, [[R, '…Ari?'], [A, 'Oi.'], [R, 'Você é o meu, né?'], [A, 'Tô com fome.'], [R, 'É o meu.']]); g.som('coracao'); await t.esperar(0.5);
    g.setFlag(FIM_DO_AVESSO); g.bump(DIA_DO_FIM, diaDeHoje() - g.stat(DIA_DO_FIM)); g.unlock({ id: 'avesso-fim', title: 'A frase tem fim', place: NOME_DO_RESORT, note: 'Dizem que quem entra numa roda de cogumelo troca de lugar. A gente voltou do mesmo jeito: com fome.', icon: '🍄' }); await cam.voltar(1.2); soltar(g);
  };
  // ------------------------------------------------ o postal, no dia seguinte
  const itPostal = w.interact({ id: 'carpas:postal', x: 0, z: 0, radius: 1.4, label: 'Tem um postal', icon: '📬', priority: 3, onInteract: async (g) => {
    marco('postal'); g.lockPlayer(true); g.som('pegar'); await g.lerCarta(postal()); await g.lerCarta(postal(true)); { const c = CAIXINHA, lado = (x: number, z: number, y = 0): THREE.Vector3 => v(c.x + Math.sin(c.giro) * z + Math.cos(c.giro) * x, y, c.z + Math.cos(c.giro) * z - Math.sin(c.giro) * x); por(g, lado(-0.5, 1.25), lado(0.5, 1.2), lado(0.1, 3.2)); cam.cortar({ de: lado(0.75, 4.3, 1.5), para: lado(0.05, 1.0, 1.0), fov: 36, fovEmPe: 52, fixa: true }); } await fala(g, [[R, 'Tá em branco.'], [A, 'Tem selo.'], [R, 'Quem manda postal em branco?'], [A, 'Quem chegou.'], [R, 'Ah.']]); await t.esperar(0.7); await fala(g, [[A, 'Ele avisou.'], [R, 'Essa janela parece a da sala.'], [A, 'Parece.'], [R, 'Você deixou a luz acesa?'], [A, 'Deixei.']]); g.setFlag(POSTAL); g.unlock({ id: 'avesso-postal', title: 'Chegou', place: NOME_DO_RESORT, note: 'Um postal em branco, com selo. Uma rua de noite e uma janela acesa.', icon: '💌' }); await cam.voltar(1.2); soltar(g);
  } }), postalNovo = noLugarDe(w, 'chales:recados', itPostal); let achouCaixa = false;

  let primeiro = true, ultimoPasso: string | null = '', pendente: ((g: GameAPI) => Promise<void>) | null = null;
  return { doCaramelo: async (g, falas) => { const foi = await doCaramelo(g, falas); if (foi) pendente = depoisDoCaramelo; return foi; }, update(dt) {
    const p = passoDoFinal(g0), pos = g0.playerPosition(); tempo += dt; lurdes?.update(dt); if (pedra.group.visible) pedra.update(); lascas.update(dt); fonteNova(p === 'fonte'); if (urso?.u.group.visible) urso.u.update(dt);
    if (p === 'levar' && !depuracaoDasCarpas.quieto) passear(dt, g0); else if (lurdes && !ocupado && p !== 'fonte') some();
    novo.visible = p === 'voltar' || p === 'pegadas' || p === 'caramelo' || p === 'postal' || p === 'fim';
    if (primeiro || p !== ultimoPasso) { const veio = ultimoPasso; ultimoPasso = p; pegadas.malha.visible = p === 'voltar' || p === 'pegadas' || p === 'caramelo'; if (primeiro && p === 'pegadas' ) pegadas.ate(pos.x, pos.z); if (p === 'caramelo' && !veio) pegadas.ate(PORTA.x, PORTA.z); if ((p === 'pegadas' || p === 'voltar') && !velho) montarOVelho(); }
    primeiro = false; if (velho) { velho.u.update(dt); velho.n.update(dt); velho.carro.update(dt, tempo); if (p !== 'voltar' && p !== 'pegadas' && !ocupado && Math.hypot(pos.x - UP.x, pos.z - UP.z) > 16) { velho.u.group.visible = velho.carro.group.visible = false; } } itVelho.enabled = p === 'pegadas' && !!velho;
    if ((p === 'pegadas' || p === 'caramelo') && !ocupado && pegadas.seguir(pos.x, pos.z, dt)) { const u = pegadas.ultima; if (Math.hypot(u.x - pos.x, u.z - pos.z) < 7 && Math.random() < 0.3) g0.som('ploc'); }
    if (!achouCaixa) { const q = w.interactables.find((i) => i.id === 'chales:recados'); if (q) { achouCaixa = true; itPostal.moveTo(q.x, q.z); } } postalNovo(p === 'postal' && diaDeHoje() > g0.stat(DIA_DO_FIM));
    const solto = !ocupado && !depuracaoDasCarpas.quieto, q = quieto(dt); if (solto && p === 'voltar' && q && Math.hypot(pos.x - ANEL.x, pos.z - ANEL.z) < 9) comecar(umAMais); if (pendente && !ocupado && g0.andandoLivre('jogador') && !g0.emCameraDeCena() && !g0.emDialogo()) { const f = pendente; pendente = null; comecar(f); }
  } };
}
