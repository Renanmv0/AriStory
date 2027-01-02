import * as THREE from 'three';
import { RENAN } from '../../characters/cast';
import { POSE_NEUTRA, misturar, type PoseLivre } from '../../characters/poseLivre';
import type { GameAPI } from '../../core/types';
import { PALETTE as P } from '../../palette';
import { Pressa } from '../../ui/cartaoDaSorte';
import { Almofadao } from '../../world/avesso/almofadao';
import { PocaDaPassagem } from '../../world/avesso/poca';
import { DUAS_CARPAS, chaveiroPorId } from '../../world/chaveirosData';
import { ANEL } from '../../world/chales/floresta';
import type { RodaDeCogumelos } from '../../world/chales/rodaDeCogumelos';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { FOI_AO_AVESSO, avessoNestaPagina, colecaoCompleta } from '../Avesso';
import { A, CameraDePerto, R, conversa, relogio, suave, type Fala, type Relogio } from '../aeroporto/ajudantes';

/**
 * A TRAVESSIA (`docs/O-AVESSO.md`, §5). Com a coleção inteira e um dos três chaveiros de cogumelo na cintura de um dos dois, a roda de
 * cogumelos leva para o outro lado: os cogumelos acendem de trás para a frente, o chaveiro sobe na corrente, a grama vira água, o
 * reflexo atrasa, e eles caem PARA CIMA, dentro dele. Do lado de lá, um cogumelão os apara.
 *
 * A primeira vez é a cena inteira; as outras são curtas. Nas duas, o botão PULAR (ou o P) vai direto. Volta-se pela mesma roda, sempre.
 * As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
export const VOLTOU_DO_AVESSO = 'avesso:voltei';
/** quem está no meio do caminho, entre uma cena e a outra */
const noCaminho: { para: 'la' | 'ca' | null; primeira: boolean; cor: number } = { para: null, primeira: false, cor: P.cogumeloAzul };
export const depuracaoDaTravessia = { marco: '', marcos: [] as string[], vezes: 1 };
const marco = (n: string): void => { depuracaoDaTravessia.marco = n; depuracaoDaTravessia.marcos.push(n); };

/** a cor da passagem, que é a do chaveiro: o de sempre, o que acende e o de ouro */
const COR = { comum: P.cogumeloAzul, rara: P.cogumeloLilas, dourada: P.avessoOuro } as const;
/** quem está com um cogumelo na cintura, e de que cor é a passagem (`null`: ninguém) */
export function cogumeloNaCintura(g: GameAPI): { quem: 'jogador' | 'parceiro'; cor: number } | null {
  for (const quem of ['jogador', 'parceiro'] as const) { const id = g.chaveiroDe(quem), f = id ? chaveiroPorId(id) : undefined; if (f?.id === DUAS_CARPAS) return { quem, cor: COR.comum }; if (f?.figura === 'cogumelo') return { quem, cor: COR[f.raridade as keyof typeof COR] ?? COR.comum }; }
  return null;
}
export const passagemAberta = (g: GameAPI): boolean => avessoNestaPagina() && colecaoCompleta(g) && !!cogumeloNaCintura(g);

const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z), S2 = Math.SQRT1_2;
/** o quadro da roda: `f` para a câmera (a diagonal), `l` para a direita de quem olha da câmera */
const no = (l: number, y: number, f: number): THREE.Vector3 => v(ANEL.x + (f + l) * S2, y, ANEL.z + (f - l) * S2);
const FRENTE = Math.PI / 4;
const pose = (p: Partial<PoseLivre>): PoseLivre => ({ ...POSE_NEUTRA, ...p });
const PARADO = pose({}), OLHA_PRA_BAIXO = pose({ cabeca: { frente: 0.42, lado: 0, torce: 0 }, tronco: { frente: 0.1, lado: 0, torce: 0 } });
const LEVE = pose({ bracoE: { frente: 0.2, abre: 0.75, torce: 0 }, bracoD: { frente: 0.2, abre: 0.75, torce: 0 }, cabeca: { frente: 0.3, lado: 0, torce: 0 } });
const CAINDO = pose({ bracoE: { frente: 0.3, abre: 2.5, torce: 0 }, bracoD: { frente: 0.3, abre: 2.5, torce: 0 }, pernaE: { frente: 0.25, abre: 0.3, torce: 0 }, pernaD: { frente: -0.2, abre: 0.3, torce: 0 }, noAr: 1, sobe: 0.62 });
/** o aceno inteiro, `k` de 0 a 1 */
const aceno = (k: number): PoseLivre => { if (k <= 0 || k >= 1) return OLHA_PRA_BAIXO; const q = suave(Math.min(1, k / 0.22, (1 - k) / 0.22)); return misturar(OLHA_PRA_BAIXO, pose({ cabeca: { frente: 0.34, lado: 0.1, torce: 0 }, tronco: OLHA_PRA_BAIXO.tronco, bracoD: { frente: 0.25, abre: 2.3 + Math.sin(k * Math.PI * 7) * 0.3, torce: 0 } }), q); };
class Pulou extends Error {}

interface Lado { w: WorldBuilder; cam: CameraDePerto; t: Relogio; poca: PocaDaPassagem }
/** os dois dentro da roda, montados num quadro que a cena leva (é assim que eles afundam) */
function naRoda({ w }: Lado): { por(g: GameAPI, atras: number): void; descer(g: GameAPI, y: number, giro?: number): void; } {
  const chao = new THREE.Object3D(); w.root.add(chao); let f = 0, antes = 0; const lugar = (s: number): THREE.Vector3 => no(s * 0.44, 0, f);
  return {
    por(g, atras) { f = atras; antes = 0; for (const s of [-1, 1]) { const q = lugar(s); if (s < 0) g.ridePlayer(chao, q, 1, FRENTE); else g.rideCompanion(chao, q, 1, FRENTE); } },
    descer(g, y, giro = 0) { antes = y; void antes; for (const s of [-1, 1]) { const q = lugar(s); g.moverNaCena(s < 0 ? 'jogador' : 'parceiro', q.x, y, q.z, FRENTE + giro * s); } },
  };
}

/** do resort para lá */
export function aTravessia(w: WorldBuilder, o: { cam: CameraDePerto; t: Relogio; roda: RodaDeCogumelos }): { ir(g: GameAPI): Promise<void>; update(dt: number): void } {
  const { cam, t, roda } = o, poca = new PocaDaPassagem('ca'), lado: Lado = { w, cam, t, poca }, dupla = naRoda(lado); w.root.add(poca.group); w.aoDesmontar(() => poca.dispose()); let sosias: Array<ReturnType<GameAPI['sosiaNaCena']>> = [], chegou = false;
  const ir = async (g: GameAPI): Promise<void> => {
    const quem = cogumeloNaCintura(g)!, primeira = !g.flag(FOI_AO_AVESSO), D = depuracaoDaTravessia; D.marcos = []; marco('entra'); roda.corDaPassagem(quem.cor); poca.pintar(quem.cor);
    const pressa = new Pressa(false, true), pulo = new Promise<never>((_, larga) => { pressa.aoPular = () => larga(new Pulou()); }); pulo.catch(() => {}); const ate = <X>(q: Promise<X>): Promise<X> => Promise.race([q, pulo]);
    const posar = (p: PoseLivre, q = p): void => { g.poseLivreNaCena('jogador', p); g.poseLivreNaCena('parceiro', q); };
    g.lockPlayer(true); g.trocarMusica('debaixo-dagua');
    sosias = (['jogador', 'parceiro'] as const).map((q, i) => { const s = g.sosiaNaCena(q), p = no((i ? 1 : -1) * 0.44, 0, -0.78); s.grupo.position.copy(p); s.grupo.rotation.y = FRENTE; poca.soNoReflexo(s.grupo); s.grupo.visible = false; w.root.add(s.grupo); return s; });
    const naAgua = { de: no(0.25, 2.75, 4.0), para: no(0, 0.42, 0.15), fov: 42, fovEmPe: 52 };
    try {
      if (primeira) {
        // ---- os cogumelos acendem de trás para a frente
        dupla.por(g, -0.78); posar(PARADO); void cam.ir({ de: no(0.5, 1.7, 4.3), para: no(0, 0.75, -0.3), fov: 44, fovEmPe: 54 }, 1.4); let tocou = 99;
        await ate(t.durante(2.5, (k) => { roda.passagem = Math.max(0.001, k); const n = Math.floor((1 - k) * 8); if (n < tocou) { tocou = n; g.som('vagaLume', n); } })); marco('acesos');
        // ---- o chaveiro sobe na corrente e aponta para cima; os dois ficam leves
        const s = quem.quem === 'jogador' ? -1 : 1; void cam.ir({ de: no(s * 0.44 - 0.75, 1.02, 1.0), para: no(s * 0.44 - 0.04, 0.9, -0.78), fov: 44, fovEmPe: 50 }, 1.0); g.som('sininhoDaCalha', 3);
        await ate(t.durante(2.1, (k) => { const q = suave(Math.min(1, k * 1.25)); for (const c of ['jogador', 'parceiro'] as const) g.chaveiroFlutua(c, q); poca.subindo = k; posar(misturar(PARADO, misturar(OLHA_PRA_BAIXO, LEVE, 0.5), suave(k))); })); marco('leve'); await ate(t.esperar(0.5));
        // ---- a grama vira água
        for (const q of sosias) q.grupo.visible = true; void cam.ir(naAgua, 1.9); g.som('aguaDeVidro'); await ate(t.durante(2.1, (k) => { poca.aberta = suave(k); posar(misturar(misturar(OLHA_PRA_BAIXO, LEVE, 0.5), OLHA_PRA_BAIXO, suave(k))); for (const q of sosias) q.pose(OLHA_PRA_BAIXO); })); poca.pingar(no(0, 0, 0).x, no(0, 0, 0).z); marco('agua'); await ate(t.esperar(0.7));
        // ---- o Renan acena, e o reflexo dele acena depois. O do Ari acena ANTES dele. Ninguém comenta
        const r = g.playerId() === RENAN.id ? 0 : 1, a = 1 - r, qual = ['jogador', 'parceiro'] as const; marco('reflexo');
        await ate(t.durante(4.1, (k) => { const q = k * 4.1; g.poseLivreNaCena(qual[r], aceno(q / 1.5)); sosias[r].pose(aceno((q - 0.55) / 1.5)); sosias[a].pose(aceno((q - 2.0) / 1.5)); g.poseLivreNaCena(qual[a], aceno((q - 2.6) / 1.5)); }));
        await ate(t.esperar(0.5)); marco('frase'); for (const [de, fala] of [[A, 'Dizem que quem entra numa roda de cogumelo…'], [R, 'O quê?']] as const) if (!pressa.pulando) await ate(g.say([fala], de));
      } else { dupla.por(g, -0.78); posar(OLHA_PRA_BAIXO); for (const q of sosias) { q.grupo.visible = true; q.pose(OLHA_PRA_BAIXO); } cam.cortar(naAgua); g.som('aguaDeVidro'); await ate(t.durante(1.3, (k) => { roda.passagem = Math.min(1, k * 1.3 + 0.01); poca.aberta = suave(Math.min(1, k * 1.2)); poca.subindo = k; for (const c of ['jogador', 'parceiro'] as const) g.chaveiroFlutua(c, suave(k)); })); }
      // ---- caem para CIMA: o mundo vira de ponta-cabeça e a água os engole
      marco('cai'); g.som('cairPraCima'); const de = no(0.25, 2.75, 4.0), para = no(0, 0.42, 0.15), em = innerWidth / innerHeight < 0.8, D0 = em ? 1.4 : 1, d1 = de.clone(), p1 = para.clone(); let fura = false;
      await ate(t.durante(primeira ? 1.75 : 1.35, (k) => { const q = suave(Math.min(1, k * 1.35)), cai = Math.max(0, k - 0.3) / 0.7; d1.copy(para).addScaledVector(de.clone().sub(para), D0 * (1 - 0.22 * q)); p1.copy(para).y = 0.42 - q * 0.5; g.setCameraOmbro(d1, p1, em ? 52 : 42, q * Math.PI); posar(misturar(OLHA_PRA_BAIXO, CAINDO, suave(Math.min(1, k * 2.2)))); for (const s of sosias) s.pose(misturar(OLHA_PRA_BAIXO, CAINDO, suave(Math.min(1, Math.max(0, k * 2.2 - 0.25))))); dupla.descer(g, 0.34 * Math.sin(Math.min(1, k / 0.3) * Math.PI) - 3.6 * cai * cai, cai * 0.9); for (const [i, s] of sosias.entries()) { const q3 = no((i ? 1 : -1) * 0.44, 0, -0.78); s.grupo.position.set(q3.x, 0.34 * Math.sin(Math.min(1, k / 0.3) * Math.PI) - 1.2 * cai * cai, q3.z); } if (!fura && cai > 0.12) { fura = true; g.som('ploft'); for (const s of [-1, 1]) { const q4 = no(s * 0.44, 0, -0.78); poca.pingar(q4.x, q4.z, 1.3); } } }));
    } catch (e) { if (!(e instanceof Pulou)) throw e; marco('pulou'); g.fecharFala(); } finally { pressa.soltar(); }
    noCaminho.para = 'la'; noCaminho.primeira = primeira; noCaminho.cor = quem.cor; g.goTo('villa-do-avesso');
  };
  return { ir, update(dt) { roda.clarao = 1 - 0.9 * poca.aberta; poca.update(dt); for (const s of sosias) s.update(dt); if (!chegou) { chegou = true; if (noCaminho.para === 'ca') void chegarDeVolta(lado, dupla); } } };
}

/** de volta ao resort: pulam da roda para fora, e a frase termina */
async function chegarDeVolta({ w, cam, t, poca }: Lado, dupla: ReturnType<typeof naRoda>): Promise<void> {
  const g = w.game, primeira = noCaminho.primeira; noCaminho.para = null; marco('de-volta'); g.lockPlayer(true); dupla.por(g, -0.2); cam.cortar({ de: no(0.6, 1.9, 4.4), para: no(0, 0.8, 0), fov: 44, fovEmPe: 54 }); poca.aberta = 1; const posar = (p: PoseLivre | null): void => { g.poseLivreNaCena('jogador', p); g.poseLivreNaCena('parceiro', p); }; g.som('tibum'); let pousou = false;
  await t.durante(1.15, (k) => { const q = Math.min(1, k / 0.72); dupla.descer(g, -2.2 * (1 - q) * (1 - q) * (k < 0.72 ? 1 : 0) + Math.sin(q * Math.PI) * 1.15 * (q > 0.12 ? 1 : q / 0.12)); posar(misturar(CAINDO, PARADO, suave(q))); if (q >= 1 && !pousou) { pousou = true; g.som('sentar'); } poca.aberta = 1 - suave(Math.max(0, k - 0.5) / 0.5); }); poca.aberta = 0; posar(null);
  const a = no(-0.44, 0, -0.2), b = no(0.44, 0, -0.2); g.releasePlayer(a.x, a.z, FRENTE); g.releaseCompanion(b.x, b.z, FRENTE); g.lockPlayer(true); await t.esperar(0.5);
  if (primeira) { await conversa(g, [[A, 'Dizem que quem entra numa roda de cogumelo…'], [R, 'O quê?'], [A, 'Volta com fome.'], [R, '…Eu também tô com fome.']]); g.setFlag(VOLTOU_DO_AVESSO); }
  await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
}

/** do outro lado: a chegada no almofadão, e a volta pela roda */
/** `depois`: o que acontece assim que os dois descem do cogumelão (na primeira vez, a roda sai andando) */
export function aRodaDoAvesso(w: WorldBuilder, depois?: (g: GameAPI) => Promise<boolean>): { update(dt: number): void; /** a dupla está caindo do céu agora */ readonly chegando: boolean } {
  // (a chegada tem relógio e câmera próprios: pular é fazer o que falta correr de uma vez)
  let pressa: Pressa | null = null; const t = relogio(w, () => (pressa?.pulando ? 400 : 1)), g0 = w.game, cam = new CameraDePerto(g0, t); const poca = new PocaDaPassagem('la'), lado: Lado = { w, cam, t, poca }, dupla = naRoda(lado), fofo = new Almofadao(), M = no(-3.1, 0, -0.5); fofo.group.position.copy(M); w.root.add(poca.group, fofo.group); w.aoDesmontar(() => poca.dispose()); w.blockCircle(M.x, M.z, 1.15);
  const quadro = new THREE.Object3D(); quadro.position.copy(M); w.root.add(quadro); let sosias: Array<ReturnType<GameAPI['sosiaNaCena']>> = [], primeiroQuadro = true;
  const posar = (g: GameAPI, p: PoseLivre | null): void => { g.poseLivreNaCena('jogador', p); g.poseLivreNaCena('parceiro', p); };
  const la = (l: number, y: number, f: number): THREE.Vector3 => v(M.x + (f + l) * S2, y, M.z + (f - l) * S2);

  const chegar = async (g: GameAPI, primeira: boolean): Promise<void> => {
    noCaminho.para = null; depuracaoDaTravessia.marcos = []; marco('no-ar'); g.lockPlayer(true); const daVez = (pressa = new Pressa(false, true)), falar = async (falas: readonly Fala[]): Promise<void> => { for (const [quem, texto] of falas) if (!daVez.pulando) await g.say([texto], quem); }; daVez.aoPular = () => g.fecharFala();
    const por = (y: number, giro = 0): void => { for (const s of [-1, 1]) g.moverNaCena(s < 0 ? 'jogador' : 'parceiro', s * 0.46 * S2, y, -s * 0.46 * S2, FRENTE + giro * s); }, V0 = v(0, 12, 0); g.ridePlayer(quadro, V0, 1, FRENTE); g.rideCompanion(quadro, V0, 1, FRENTE); for (const c of ['jogador', 'parceiro'] as const) g.chaveiroFlutua(c, 1);
    posar(g, CAINDO); const sentados = (y: number): number => y - 0.53 + 0.05, acompanha = { de: la(1.1, 1.5, 5.4), para: la(0, 6, -1) }; por(11); g.som('cairPraCima');
    // a queda: a câmera espera embaixo, com o céu inteiro atrás
    await t.durante(primeira ? 1.5 : 0.9, (k) => { const y = 11 - (11 - Almofadao.TOPO) * k * k; por(y, k * 5.2 * (1 - k)); acompanha.para.y = Math.max(1.4, y * 0.82); g.setCameraOmbro(acompanha.de, acompanha.para, innerWidth / innerHeight < 0.8 ? 66 : 56); });
    cam.cortar({ de: la(1.1, 1.5, 5.4), para: la(0, 2.15, 0), fov: 58, fovEmPe: 66 });
    const alturas = primeira ? [1.9, 0.75] : [0.6]; marco('quica'); fofo.afundar(9); fofo.bafo(1.2); g.som('bafoDeCogumelo'); g.som('molaDeCogumelo', 0);
    for (const [i, h] of alturas.entries()) { await t.durante(0.2, () => por(fofo.topo - 0.3)); const T = 2 * Math.sqrt((2 * h) / 9.5); await t.durante(T, (k) => { por(Almofadao.TOPO - 0.25 * (1 - Math.sin(Math.min(1, k * 4) * Math.PI / 2)) * (k < 0.25 ? 1 : 0) + h * 4 * k * (1 - k), (i ? 0.25 : 0.6) * Math.sin(k * Math.PI)); posar(g, misturar(CAINDO, LEVE, i ? suave(k) : 0.25)); }); fofo.afundar(5.5 - i * 2); fofo.bafo(0.6); g.som('molaDeCogumelo', i + 1); }
    posar(g, null); g.setSitting(true); let fica = true; void t.durante(60, () => { if (fica) por(sentados(fofo.topo)); }); for (const c of ['jogador', 'parceiro'] as const) void t.durante(0.8, (k) => g.chaveiroFlutua(c, 1 - suave(k))); marco('sentados');
    if (primeira) {
      await cam.ir({ de: la(0.9, 1.95, 3.6), para: la(0, 1.75, 0), fov: 44, fovEmPe: 54 }, 1.0); await falar([[R, 'A gente caiu pra cima.'], [A, 'Caiu.'], [R, 'Isso não existe.'], [A, 'Olha.']]); marco('vista'); cam.cortar({ de: v(3.5, 6.2, 34), para: v(-0.5, 9.5, -20), fov: 56, fovEmPe: 70, fixa: true }); g.som('constelacao'); void cam.ir({ de: v(2.2, 7.4, 29), para: v(-0.8, 10.5, -20), fov: 54, fovEmPe: 68, fixa: true }, 4.6); await t.esperar(1.3); g.cartaoDaCena('???'); await t.esperar(3.1);
    } else { g.cartaoDaCena('???'); await t.esperar(0.45); }
    daVez.soltar(); pressa = null; fica = false; g.setSitting(false); marco('desce'); const a = no(-0.9, 0, 0.9), b = no(0.3, 0, 0.9); g.releasePlayer(a.x, a.z, FRENTE); g.releaseCompanion(b.x, b.z, FRENTE); g.lockPlayer(true); fofo.afundar(-3.5); g.som('molaDeCogumelo', 1);
    if (!g.flag(FOI_AO_AVESSO)) { g.setFlag(FOI_AO_AVESSO); g.unlock({ id: 'avesso-chegada', title: '???', place: '???', note: 'A gente caiu pra cima. Dois quiques, e sentados.', icon: '🍄' }); } noCaminho.para = null; if (!(await depois?.(g))) await cam.voltar(); else g.setCameraOmbro(null); g.freeCompanion(); g.lockPlayer(false); marco('livre');
  };

  w.interact({ id: 'avesso:voltar', x: ANEL.x, z: ANEL.z, radius: 1.1, label: 'Voltar pela roda', icon: '🍄', onInteract: async (g) => {
    marco('volta'); g.lockPlayer(true); sosias = (['jogador', 'parceiro'] as const).map((q, i) => { const s = g.sosiaNaCena(q), p = no((i ? 1 : -1) * 0.44, 0, -0.78); s.grupo.position.copy(p); s.grupo.rotation.y = FRENTE; poca.soNoReflexo(s.grupo); s.pose(OLHA_PRA_BAIXO); w.root.add(s.grupo); return s; });
    dupla.por(g, -0.78); posar(g, OLHA_PRA_BAIXO); cam.cortar({ de: no(0.25, 2.75, 4.0), para: no(0, 0.42, 0.15), fov: 42, fovEmPe: 52 }); g.som('aguaDeVidro'); await t.durante(1.2, (k) => { poca.aberta = suave(k); poca.subindo = k; });
    g.som('cairPraCima'); const de = no(0.25, 2.75, 4.0), para = no(0, 0.42, 0.15), em = innerWidth / innerHeight < 0.8, d1 = v(0, 0, 0); let fura = false;
    await t.durante(1.35, (k) => { const q = suave(Math.min(1, k * 1.35)), cai = Math.max(0, k - 0.3) / 0.7; d1.copy(para).addScaledVector(de.clone().sub(para), (em ? 1.4 : 1) * (1 - 0.22 * q)); g.setCameraOmbro(d1, para, em ? 52 : 42, q * Math.PI); posar(g, misturar(OLHA_PRA_BAIXO, CAINDO, suave(Math.min(1, k * 2.2)))); dupla.descer(g, 0.34 * Math.sin(Math.min(1, k / 0.3) * Math.PI) - 3.6 * cai * cai, cai * 0.9); if (!fura && cai > 0.12) { fura = true; g.som('ploft'); } });
    noCaminho.para = 'ca'; noCaminho.primeira = !g.flag(VOLTOU_DO_AVESSO); g.goTo('chales', 'da-roda');
  } });
  const caiu = noCaminho.para === 'la';
  return { chegando: caiu, update(dt) { if (primeiroQuadro) { primeiroQuadro = false; if (noCaminho.para === 'la') void chegar(g0, noCaminho.primeira); } fofo.update(dt); poca.update(dt); for (const s of sosias) s.update(dt); } };
}
