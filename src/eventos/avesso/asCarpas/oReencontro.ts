import * as THREE from 'three';
import { luzNoChao, toon } from '../../../core/materials';
import type { GameAPI, SceneAmbient } from '../../../core/types';
import { Aquininho, DoutorNemesio } from '../../../entities/bichos/avesso/DoutorNemesio';
import { FICHA_DO_SENHOR_GRAVETO } from '../../../entities/bichos/chales/Castor';
import { PALETTE as P } from '../../../palette';
import { RETO, comONarizEm, type PoseDaCarpa } from '../../../world/avesso/carpaDoCeu';
import type { CeuDoAvesso } from '../../../world/avesso/ceu';
import type { lampioesDoAvesso } from '../../../world/avesso/lampioes';
import type { UltimaPorta } from '../../../world/avesso/ultimaPorta';
import { chaveiro } from '../../../world/chaveiros';
import { DUAS_CARPAS } from '../../../world/chaveirosData';
import { placaDoNome } from '../../../world/chales/nome';
import { CASA, CHALES, LUGARES } from '../../../world/chales/planta';
import { naRecepcao } from '../../../world/chales/recepcao';
import type { WorldBuilder } from '../../../world/WorldBuilder';
import { A, R, conversa, suave, type CameraDePerto, type Relogio, type Tomada } from '../../aeroporto/ajudantes';
import type { Moradores } from '../osMoradores';
import { corpoDe, ladoALado, noQuadro, por, soltar, v } from './comum';
import { DO_CEU, marco } from './naVillaKoisa';
import { LUA_CHEIA } from './passos';

/**
 * O REENCONTRO (`docs/O-AVESSO.md`, §9): a Lurdes sobe, para no meio do caminho, as duas batem a cabeça, desviam para o mesmo lado, e a roda
 * fecha. A lua enche, a luz desce sobre o lugar inteiro, a placa se completa e cai uma coisa na cabeça do Renan. E, enquanto todos olhavam
 * para cima, a porta do último chalé ficou aberta.
 *
 * As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
/** o nome do lugar, que só se completa aqui */
export const NOME_DE_LA = 'Villa Koisa';
const N = 'Doutor Nemésio', Q = 'Aquininho', C = CHALES[CHALES.length - 1], doChale = noQuadro(C), Po = LUGARES.portico, daPlaca = noQuadro({ x: Po.x, z: Po.z, giro: Po.giro });
const cor = (a: number, b: number, k: number): number => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex();
/** a mesma noite com a lua inteira */
const comLua = (a: SceneAmbient, k: number): Partial<SceneAmbient> => ({ sky: cor(a.sky, P.avessoHorizonte, 0.16 * k), fog: cor(a.fog ?? a.sky, P.koiLuaLuz, 0.12 * k), sunColor: cor(a.sunColor ?? 0xffffff, P.koiLuaLuz, 0.6 * k), sunIntensity: (a.sunIntensity ?? 1.5) * (1 + 0.22 * k), ambientColor: cor(a.ambientColor ?? a.sky, P.koiLuaLuz, 0.16 * k), ambientIntensity: (a.ambientIntensity ?? 1) * (1 + 0.1 * k) });

export interface PecasDaLua { ceu: CeuDoAvesso; porta: UltimaPorta; lampioes: ReturnType<typeof lampioesDoAvesso>; moradores: Moradores; /** a luz do último chalé, e o pano de breu que tapava as janelas */ ultimo: { luz(acesa: boolean): void; breu: THREE.Object3D }; ambiente: SceneAmbient }

export function oReencontro(w: WorldBuilder, { cam, t }: { cam: CameraDePerto; t: Relogio }, o: PecasDaLua): { /** a lua já cheia (o save) */ jaCheia(g: GameAPI): void; cena(g: GameAPI): Promise<void> } {
  const { ceu, porta, lampioes, moradores, ultimo } = o, carpa = ceu.carpa;
  // a prancha certa, por cima da espelhada: nasce escondida
  const placas = new THREE.Group(); placas.position.set(Po.x, 3.3 - 0.84, Po.z); placas.rotation.y = Po.giro; placas.visible = false; w.root.add(placas); const naPlaca = (outro: { nome: string; sub: string }): THREE.Mesh => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.12, 2.12 / 3.4), toon(P.avessoLua, { mapa: placaDoNome('madeira', 3.4, outro), decal: true })); m.position.z = 0.078; m.renderOrder = 4; m.userData.semSombra = true; return m; };
  let meia: THREE.Mesh | null = null, inteira: THREE.Mesh | null = null; const fazerAPlaca = (): void => { if (meia) return; meia = naPlaca({ nome: 'Villa Koi', sub: 'coisas do rio' }); inteira = naPlaca({ nome: NOME_DE_LA, sub: 'coisas do rio' }); inteira.visible = false; placas.add(meia, inteira); };
  const luz = (g: GameAPI, k: number): void => { g.luzDoCeu(comLua(o.ambiente, k)); lampioes.todos(k); };
  const jaCheia = (g: GameAPI): void => { luz(g, 1); ultimo.luz(true); ultimo.breu.visible = false; fazerAPlaca(); placas.visible = true; meia!.visible = false; inteira!.visible = true; };

  const pose = (q: 'preta' | 'vermelha', p: PoseDaCarpa): void => { carpa.cena = { preta: carpa.cena?.preta ?? { giro: carpa.giro, x: 0, y: 0, tam: 1 }, vermelha: carpa.cena?.vermelha ?? null, [q]: p } as { preta: PoseDaCarpa; vermelha: PoseDaCarpa | null }; };
  const entre = (a: PoseDaCarpa, b: PoseDaCarpa, k: number): PoseDaCarpa => ({ giro: a.giro + (b.giro - a.giro) * k, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, tam: a.tam + (b.tam - a.tam) * k });
  const volta2 = (a: number): number => a - Math.floor(a / (Math.PI * 2)) * Math.PI * 2;

  const cena = async (g: GameAPI): Promise<void> => {
    g.lockPlayer(true); marco('reencontro'); const ang = g.anguloDaCamera(), dir = v(Math.sin(ang), 0, Math.cos(ang)), { meio, ari, renan } = ladoALado(w, g, dir), T = 0.84, W = DO_CEU(33), perto = DO_CEU(20); por(g, ari, renan, v(-4, 0, -78));
    // 1. os dois olham para cima; a preta vai para o alto da roda e espera
    await cam.ir({ de: meio.clone().addScaledVector(dir, 2.4).setY(1.15), para: meio.clone().addScaledVector(dir, -3).setY(2.6), fov: 54, fovEmPe: 66 }, 1.3); await conversa(g, [[R, 'Cadê ela?'], [A, 'Calma. É alto.']]); cam.cortar(W); g.trocarMusica('as-duas-carpas');
    const g0 = carpa.giro, falta = -volta2(g0 - RETO); await t.durante(1.6, (k) => { carpa.giro = g0 + falta * suave(k); }); carpa.giro = RETO; carpa.cena = { preta: { giro: RETO, x: 0, y: 0, tam: 1 }, vermelha: null };
    // 2. a vermelha sobe em caracol… e para
    const caminho = new THREE.CatmullRomCurve3([[1.5, -2.5], [0.1, -2.05], [-1.35, -1.75], [-0.7, -1.2], [0.9, -1.45], [1.75, -1.1], [1.6, -0.5], [1.2, -0.3]].map(([x, y]) => v(x, y, 0)), false, 'centripetal'), tg = v(0, 0, 0), pt = v(0, 0, 0); g.som('lurdes', 0); marco('sobe'); let h = 0, h0 = NaN;
    await t.durante(5.2, (k) => { const q = 1 - Math.pow(1 - k, 1.7); caminho.getPointAt(q, pt); caminho.getTangentAt(Math.min(0.999, q), tg); const a = Math.atan2(tg.y, tg.x); if (Number.isNaN(h0)) h = a; else h += Math.atan2(Math.sin(a - h0), Math.cos(a - h0)); h0 = a; pose('vermelha', comONarizEm(pt.x, pt.y, 1, h, 0.34 + 0.5 * q)); });
    const parou = carpa.cena!.vermelha!, H = Math.round((h - Math.PI) / (Math.PI * 2)) * Math.PI * 2, aqui = (x: number, y: number, tomba = 0): PoseDaCarpa => comONarizEm(x, y, 1, Math.PI + H + tomba, T), la = (x: number, y: number, tomba = 0): PoseDaCarpa => comONarizEm(x, y, 1, tomba, T); marco('parou'); let b = 0; const boia = (s: number): Promise<void> => t.durante(s, (_k, dt) => { b += dt; pose('vermelha', { ...parou, y: parou.y + Math.sin(b * 1.9) * 0.016 }); }); await boia(1.6);
    await conversa(g, [[R, 'Parou.'], [A, 'Falta pouco.'], [R, 'É a parte mais comprida.']]); await boia(0.7);
    // 3. a preta sai da roda dela pela primeira vez, e vai até a metade
    marco('a outra vem'); void cam.ir(perto, 3.0); g.som('lurdes', 2); const P0: PoseDaCarpa = { giro: RETO, x: 0, y: 0, tam: 1 }, P1 = la(-0.24, -0.1), p2 = carpa.cena!.vermelha!; await t.durante(2.6, (k) => { pose('preta', entre(P0, P1, suave(k))); }); await t.esperar(0.5); await t.durante(1.7, (k) => { const q = suave(k); pose('vermelha', entre(p2, aqui(0.36, -0.1), q)); }); await t.esperar(0.35);
    await t.durante(0.42, (k) => { const q = k * k; pose('preta', la(-0.24 + 0.235 * q, -0.1)); pose('vermelha', aqui(0.36 - 0.355 * q, -0.1)); }); g.som('narizes'); marco('toc'); const bate = async (): Promise<void> => t.durante(0.9, (k) => { const q = Math.sin(Math.min(1, k * 1.6) * Math.PI) * 0.1 + (1 - Math.exp(-k * 5)) * 0.14, e = Math.sin(k * 30) * 0.05 * (1 - k); pose('preta', la(-0.005 - q, -0.1, e)); pose('vermelha', aqui(0.005 + q, -0.1, -e)); }); await bate();
    await conversa(g, [[A, 'Bateram a cabeça.'], [R, 'Faz tempo que elas não treinam.']]);
    // 4. as duas desviam. Para o mesmo lado. Três vezes
    let y = -0.1; const desvia = async (para: number, s: number, n: number): Promise<void> => { const de = y; g.som('ploc', n); await t.durante(s, (k) => { const q = suave(k), inc = Math.sin(k * Math.PI) * 0.16 * Math.sign(para - de); y = de + (para - de) * q; pose('preta', la(-0.145, y, inc)); pose('vermelha', aqui(0.145, y, -inc)); }); y = para; };
    marco('corredor'); await desvia(0.16, 0.55, 0); await t.esperar(0.3); await desvia(-0.34, 0.6, 1); await t.esperar(0.3); await desvia(0.16, 0.5, 2); await t.esperar(0.75); await conversa(g, [[R, 'É igual a gente no corredor.'], [A, 'Uma tem que ficar parada.']]); await t.esperar(0.9);
    // 5. uma fica. A outra passa por baixo, e a roda fecha
    marco('fecha'); void cam.ir(DO_CEU(25), 2.6); const pa = carpa.cena!.preta, va = carpa.cena!.vermelha!; g.som('lurdes', 3); await t.durante(2.4, (k) => { const q = suave(Math.min(1, k * 1.25)), q2 = suave(k); pose('preta', entre(pa, { giro: RETO, x: 0, y: 0, tam: 1 }, q)); pose('vermelha', entre(va, { giro: RETO + Math.PI + H, x: 0, y: 0, tam: 1 }, q2)); });
    let a = RETO, lua = 0; const nadam = (s: number, vel: (k: number) => number, f?: (k: number) => void): Promise<void> => t.durante(s, (k, dt) => { a -= dt * vel(k); carpa.giro = a; carpa.cena = { preta: { giro: a, x: 0, y: 0, tam: 1 }, vermelha: { giro: a + Math.PI, x: 0, y: 0, tam: 1 } }; f?.(k); });
    await nadam(2.2, (k) => 0.2 + k * k * 3.2); g.som('luaCheia'); marco('cheia'); await nadam(2.6, (k) => 3.4 - 2.9 * suave(k), (k) => { lua = suave(k); carpa.cheia = lua; }); await nadam(1.8, () => 0.5); await conversa(g, [[A, 'Encheu.']]); await nadam(0.8, () => 0.4);
    carpa.cena = null; carpa.passo = 1; carpa.cheia = 1;
    // 6. a luz desce sobre o lugar inteiro
    marco('a luz'); let meiaOnda = false; ultimo.breu.visible = true; const onda = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), luzNoChao(P.koiLuaLuz, 0.5)); onda.position.set(-2, 0.07, 2); onda.renderOrder = 6; onda.userData.semSombra = true; w.root.add(onda); cam.cortar({ de: v(13, 27, 47), para: v(-3, 0, -1), fov: 50, fovEmPe: 74, fixa: true }); void cam.ir({ de: v(8, 24, 42), para: v(-3, 0, -2), fov: 50, fovEmPe: 74, fixa: true }, 4.6); await t.durante(4.2, (k) => { const q = suave(k); luz(g, q); onda.scale.setScalar(4 + q * 110); if (k > 0.55 && !meiaOnda) { meiaOnda = true; marco('a luz no meio'); } }); marco('a luz toda'); await t.durante(0.9, (k) => { onda.scale.setScalar(114 + k * 60); }); onda.removeFromParent();
    // 7. quem mora lá: cada um olha para cima do seu jeito
    const gr = moradores.graveto, c = gr.castor; gr.posto(); cam.cortar({ de: naRecepcao(0.45, 1.3, 1.35), para: naRecepcao(0, 0.88, -0.5), fov: 40, fovEmPe: 54, fixa: true }); marco('barquinho'); c.tarefa = 'lista'; await t.esperar(0.9); const s0 = naRecepcao(0, 0, -0.5), lado = (s: number): void => { const q = naRecepcao(s * 3, 0, 1); c.encarar(q.x, q.z); }; lado(-1); await t.esperar(0.7); lado(1); await t.esperar(0.7); const fr = naRecepcao(0, 0, 4); c.encarar(fr.x, fr.z); g.som('folhear'); await t.durante(0.8, (k) => c.vestirOBarquinho(0.34 * (1 - suave(k)))); g.som('pegar'); await t.esperar(0.6); c.falando = true; await g.say(['Expediente encerrado.'], FICHA_DO_SENHOR_GRAVETO.nome); c.falando = false; void s0;
    const area = { minX: 0, maxX: 0.1, minZ: 0, maxZ: 0.1 }, px = (CASA.dentro + CASA.fora) / 2, pz = CASA.z + CASA.fundo + 1.7, doutor = new DoutorNemesio(area), ele = new Aquininho(area); for (const [b2, x, z] of [[doutor, px - 0.3, pz], [ele, px + 0.62, pz + 0.62]] as const) { b2.entrarEmServico(); b2.group.position.set(x, 0, z); w.add(b2.group); b2.encarar(x + 1.5, z + 6); } const caixote = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.72, 14), toon(P.avessoMadeira)); caixote.position.set(px + 0.62, 0.36, pz + 0.62); caixote.castShadow = true; w.root.add(caixote); ele.group.position.y = 0.72; let vivos = true; w.onUpdate((dt) => { if (vivos) { doutor.update(dt); ele.update(dt); } });
    cam.cortar({ de: v(px + 1.1, 1.75, pz + 4.1), para: v(px + 0.15, 1.28, pz), fov: 42, fovEmPe: 62, fixa: true }); marco('o doutor'); doutor.tarefa = 'emocionado'; await t.esperar(0.9); for (const [q, x] of [[N, 'Eu não estou chorando.'], [Q, 'O doutor está em água, rapazes.'], [N, 'É o meu meio.']] as const) { doutor.falando = q === N; ele.falando = q === Q; if (q === N) g.som('gota'); await g.say([x], q); } doutor.falando = ele.falando = false; await t.esperar(0.5);
    // 8. a placa vira para o lado certo, e chegam as letras que faltavam
    fazerAPlaca(); cam.cortar({ de: daPlaca(0.7, 2.0, 5.2), para: daPlaca(0, 2.42, 0), fov: 40, fovEmPe: 62, fixa: true }); marco('a placa'); await t.esperar(0.7); placas.visible = true; g.som('portaRangendo', 0); await t.durante(0.7, (k) => { meia!.rotation.y = (1 - suave(k)) * Math.PI * 0.5; }); await t.esperar(0.7); g.som('toqueDeDentro', 0); inteira!.visible = true; meia!.visible = false; await t.durante(0.34, (k) => { const q = 1 + Math.sin(k * Math.PI) * 0.09; inteira!.scale.set(q, q, 1); placas.rotation.z = Math.sin(k * 14) * 0.03 * (1 - k); }); placas.rotation.z = 0; await t.esperar(0.5);
    await conversa(g, [[R, 'Koisa.'], [A, 'Com K.'], [R, 'Que coisa.']]); g.cartaoDaCena(NOME_DE_LA, 'coisas do rio'); await t.esperar(2.4); vivos = false; caixote.removeFromParent(); doutor.group.removeFromParent(); ele.group.removeFromParent();
    // 9. e cai uma coisa do céu. Duas
    const caiEm = async (quem: 'ari' | 'renan', n: number): Promise<THREE.Group> => { const ch = new THREE.Group(), k0 = chaveiro(DUAS_CARPAS); k0.position.y = 0.1; ch.add(k0); ch.scale.setScalar(0.3); w.root.add(ch); const p = g.cabecaDe(corpoDe(g, quem)).clone(); p.y += 0.34; await t.durante(0.62, (k) => { ch.position.set(p.x, p.y + 4.6 * (1 - k * k), p.z); ch.rotation.set(0, 0.6 + k * 5, 0.2); }); g.som('tocToc', n); marco(`caiu ${n + 1}`); g.comemorar(corpoDe(g, quem)); const f = p.clone().addScaledVector(dir, 0.55).setY(1.06); await t.durante(0.6, (k) => { const q = v(0, 0, 0).lerpVectors(p, f, k); q.y += Math.sin(k * Math.PI) * 0.35; ch.position.copy(q); ch.rotation.set(0, ang + (1 - k) * 4, 0); }); return ch; };
    por(g, ari, renan, meio.clone().addScaledVector(dir, 3.4)); const rostos: Tomada = { de: meio.clone().addScaledVector(dir, 3.2).setY(1.55), para: meio.clone().setY(1.06), fov: 46, fovEmPe: 56 }; cam.cortar(rostos); await t.esperar(0.4); const um = await caiEm('renan', 0); await conversa(g, [[R, 'Ai.'], [A, 'Chaveiro!']]); const dois = await caiEm('ari', 1); await conversa(g, [[A, 'Ai.'], [R, 'Um pra cada.']]);
    const giram = (s: number): Promise<void> => t.durante(s, (_k, dt) => { b += dt; for (const q of [um, dois]) (q.children[0].userData.bobo as ((x: number) => void) | undefined)?.(b); }); void cam.ir({ de: meio.clone().addScaledVector(dir, 2.15).setY(1.2), para: meio.clone().addScaledVector(dir, 0.5).setY(0.86), fov: 46, fovEmPe: 62 }, 1.1); marco('o chaveiro'); g.som('moeda'); await giram(2.6); g.ganharChaveiro(DUAS_CARPAS); g.ganharChaveiro(DUAS_CARPAS); await conversa(g, [[A, 'Elas rodam.'], [R, 'Uma atrás da outra.'], [A, 'Ou uma na frente da outra.']]); um.removeFromParent(); dois.removeFromParent(); g.toast('Duas carpas: o do gancho vazio', '🎏');
    // 10. e, lá no canto, uma janela
    cam.cortar({ de: doChale(3.0, 2.6, 11.5), para: doChale(-0.3, 1.75, 1.2), fov: 40, fovEmPe: 56, fixa: true }); marco('a janela'); await t.esperar(1.0); ultimo.luz(true); ultimo.breu.visible = false; g.som('luzesAcendendo'); void t.durante(0.8, (k) => porta.acender(k)); await t.esperar(1.1); g.som('portaRangendo', 1); await t.durante(1.9, (k) => porta.abrir(0.62 * suave(k))); void cam.ir({ de: doChale(1.9, 2.0, 8.6), para: doChale(-0.5, 1.5, 1.2), fov: 38, fovEmPe: 54, fixa: true }, 3.6); await t.esperar(1.2);
    await conversa(g, [[R, 'Ari. O último chalé acendeu.'], [A, 'Aqui é ao contrário.'], [R, 'Então…']]); await t.esperar(1.5); g.setFlag(LUA_CHEIA);
    g.unlock({ id: 'avesso-lua-cheia', title: 'A lua inteira', place: NOME_DE_LA, note: 'A Lurdes subiu. As duas bateram a cabeça, desviaram pro mesmo lado três vezes e deram certo. Caiu um chaveiro na cabeça de cada um.', icon: '🌕' }); g.trocarMusica(null); await cam.voltar(1.2); soltar(g);
  };
  return { jaCheia, cena };
}
