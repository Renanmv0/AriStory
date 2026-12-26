import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { alturaNaEscada, type TorreDoCaramelo } from '../../world/aeroportinho/campo';
import { LUGARES as L, PARADO, PE_DA_ESCADA, PISTA, PORTA_DO_AVIAO } from '../../world/aeroportinho/planta';
import { Particulas } from '../../world/particulas';
import { suave, type CameraDePerto, type Relogio, type Tomada } from '../aeroporto/ajudantes';
import { A, CARAMELO as C, CLOTILDE, R } from '../aeroporto/prosa';
import { CHEGARAM_NA_CIDADEZINHA, LA_NO_DESTINO, MALAS_DESPACHADAS, VOANDO } from '../ViagemDosBebitos';
import { Andarilhos } from './andarilhos';
import type { Campo } from './noCampo';
import type { EmCena } from './oCaramelo';

/**
 * O POUSO NO AEROPORTINHO, e a decolagem de volta. Na primeira vez a cena é inteira: o Caramelo cochilando no banco, a
 * Clotilde pedindo pouso no rádio, as cabritas tirando a sesta na pista, o avião quicando na terra, a escada empurrada na
 * mão e o "Aeroporto Internacional daqui". Nas outras é curta. As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z), GRAU = Math.PI / 180;
const TOQUE = PARADO.z - 92, VEM = 21;

export interface DoPouso { t: Relogio; cam: CameraDePerto; torre: TorreDoCaramelo; campo: Campo; ele: EmCena }
export interface VoosDoCampo { chegar(g: GameAPI, inteira: boolean): Promise<void>; partir(g: GameAPI): Promise<void>; update(dt: number): void }

export function voosDoCampo(w: WorldBuilder, { t, cam, torre, campo, ele }: DoPouso): VoosDoCampo {
  const { aviao, escada, cabritas, caramelo, esteira } = campo, p = aviao.pose, poeira = new Particulas(90, 0.05, 0.75, 6); poeira.malha.userData.semSombra = true; w.root.add(poeira.malha);
  const naEscada = (x: number, z: number): number => (Math.abs(z - PORTA_DO_AVIAO.z) < 0.9 && x < PE_DA_ESCADA.x + 0.1 ? alturaNaEscada(x - PORTA_DO_AVIAO.x) : 0), dupla = new Andarilhos(w, w.game, naEscada);
  const estreita = innerWidth / innerHeight < 0.8, lente = (deitado: number, emPe: number): number => (estreita ? emPe : deitado);
  const levantarPoeira = (n: number, z: number, forca: number): void => { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, a = Math.random(); poeira.emitir({ x: PISTA.x + s * (1.4 + a * 0.9), y: 0.12, z: z - Math.random() * 1.6, vx: s * (0.6 + a * 1.6) * forca, vy: 0.5 + Math.random() * 1.1 * forca, vz: 1.5 + Math.random() * 2, vida: 1.5 + a, tamanho: 0.24 + Math.random() * 0.34, cor: i % 3 ? 0xe2c294 : 0xf0dbb8, gravidade: 0.25, arrasto: 1.5, balanco: 0.15 }); } };
  /** a posição no pouso, `s` segundos depois do primeiro toque (negativo: ainda no ar); três pulinhos na terra, cada um menor */
  const PULOS = [[0, 0.95, 0.62], [0.95, 0.62, 0.3], [1.57, 0.4, 0.12]] as const, FREIA = (VEM * VEM) / (2 * (PARADO.z - TOQUE)), PARA = VEM / FREIA;
  const noPouso = (s: number): void => { let y = 0; if (s < 0) { const d = -s * VEM; p.z = TOQUE - d; y = 11.5 * Math.pow(d / 116, 1.2); p.tomba = Math.sin(s * 1.6) * 2.4 * GRAU * Math.min(1, -s / 2); p.nariz = (3.6 + 3 * (1 - Math.min(1, -s / 2.4))) * GRAU; p.v = VEM; } else { const q = Math.min(s, PARA); p.z = TOQUE + VEM * q - FREIA * q * q * 0.5; for (const [a, dur, h] of PULOS) if (s > a && s < a + dur) y = h * Math.sin(((s - a) / dur) * Math.PI); p.tomba = Math.sin(s * 7) * 1.1 * GRAU * Math.max(0, 1 - s / 2.6); p.nariz = 6.6 * GRAU * (1 - suave(Math.min(1, Math.max(0, s - 0.9) / 1.8))); p.v = VEM - FREIA * q; } p.x = PISTA.x; p.y = y; p.giro = 0; aviao.motor = s < 0 ? 0.75 : s < PARA - 1.6 ? 0.9 : 0.25; };
  const porta = (aberta: boolean): void => { const o = aviao.group.getObjectByName('porta-aberta'); if (o) o.visible = aberta; };
  const aparecer = (sim: boolean): void => { w.game.setPlayerVisible(sim); w.game.setCompanionVisible(sim); };
  const patas = (n: number, passo = 0.13): void => { for (let i = 0; i < n; i++) void t.esperar(i * passo).then(() => w.game.som('passo', i)); };
  /** a escada vem empurrada: quem anda é ele, e ela fica na frente das patas */
  let empurrando = false; const arrastar = async (de: number): Promise<void> => { ele.por(PE_DA_ESCADA.x + 0.2 + de, PE_DA_ESCADA.z, -Math.PI / 2, 'empurrar'); empurrando = true; caramelo.pararDeEncarar(); await caramelo.irPara(PE_DA_ESCADA.x + 0.2, PE_DA_ESCADA.z, 1.9); empurrando = false; escada.position.x = PORTA_DO_AVIAO.x; };
  const T = {
    soneca: { de: V(2.55, 1.35, 5.5), para: V(1.0, 0.85, 3.35), fov: 44, fovEmPe: 56, fixa: true }, sonecaLonge: { de: V(4.4, 2.3, 9.4), para: V(-0.5, 1.7, 2.6), fov: 50, fovEmPe: 72, fixa: true },
    cabritas: { de: V(-15.4, 0.95, 6.6), para: V(-19.9, 0.55, -0.6), fov: 50, fovEmPe: 66, fixa: true }, teimosa: { de: V(-18.6, 0.95, 0.9), para: V(-20.0, 0.62, -1.3), fov: 46, fovEmPe: 56, fixa: true },
    sinal: { de: V(-14.7, 1.75, 13.3), para: V(-18.6, 1.95, -20), fov: 48, fovEmPe: 62, fixa: true }, frente: { de: V(-13.6, 1.15, 12.4), para: V(-18.2, 1.7, 3.5), fov: 56, fovEmPe: 76, fixa: true }, ele: { de: V(-15.2, 1.15, 11.9), para: V(-16.65, 0.92, 9.6), fov: 44, fovEmPe: 56, fixa: true },
    porta: { de: V(-12.5, 3.15, 4.7), para: V(-17.7, 3.1, 1.3), fov: 44, fovEmPe: 60, fixa: true }, escada: { de: V(-8.6, 1.7, 5.6), para: V(-14.9, 1.35, 1.4), fov: 48, fovEmPe: 68, fixa: true }, susto: { de: V(-17.75, 1.05, 7.35), para: V(-16.6, 0.92, 9.6), fov: 46, fovEmPe: 58, fixa: true }, pe: { de: V(PE_DA_ESCADA.x + 3.35, 1.5, PE_DA_ESCADA.z + 2.95), deEmPe: V(PE_DA_ESCADA.x + 4.7, 1.9, PE_DA_ESCADA.z + 4.4), para: V(PE_DA_ESCADA.x + 0.95, 0.98, PE_DA_ESCADA.z + 0.3), fov: 46, fovEmPe: 66, fixa: true },
    primo: { de: V(L.malas.x - 0.75, 1.3, L.malas.z + 3.1), para: V(L.malas.x + 0.1, 0.98, L.malas.z), fov: 48, fovEmPe: 60, fixa: true },
  } satisfies Record<string, Tomada>;

  /** o avião chega (a câmera atrás do Caramelo, do lado no toque, e de frente parando) */
  const pousar = async (g: GameAPI, inteira: boolean): Promise<void> => {
    campo.aviaoNaTela = true; campo.escadaNaTela = false; porta(false); aviao.trem = 1; const S0 = inteira ? -7.6 : -5.2; noPouso(S0); g.som('aviaoPassando'); cam.cortar(T.sinal);
    const olho = V(0, 0, 0), alvo = V(0, 0, 0); await t.durante(-S0 - 1.5, (k) => { noPouso(S0 + (-S0 - 1.5) * k); });
    const pulos = [false, false, false]; await t.durante(1.5 + 3.1, (k) => { const s = -1.5 + 4.6 * k; noPouso(s); [0, 0.95, 1.57].forEach((q, i) => { if (s >= q && !pulos[i]) { pulos[i] = true; g.som('pneuNaPista'); levantarPoeira(26 - i * 7, p.z, 1.3 - i * 0.3); } }); if (s > 2 && Math.random() < 0.5) levantarPoeira(2, p.z, 0.7); olho.set(-7.4, 1.9, TOQUE + 26 + Math.max(0, s) * 9); alvo.set(PISTA.x, 2.6 + p.y * 0.7, p.z + 5); cam.seguir(olho, alvo, lente(52, 72)); });
    cam.cortar(T.frente); await t.durante(PARA - 3.1, (k) => { const s = 3.1 + (PARA - 3.1) * k; noPouso(s); if (k < 0.75 && Math.random() < 0.4) levantarPoeira(2, p.z, 0.6); cam.seguir(olho.copy(T.frente.de), alvo.copy(T.frente.para).setY(1.7), lente(56, 76)); }); noPouso(PARA); p.nariz = -0.012; g.som('freadaDoBebito'); await t.durante(0.6, (k) => { p.nariz = -0.012 * (1 - k); }); aviao.motor = 0; p.v = 0;
  };
  /** os dois descem a escada, um atrás do outro */
  const descer = async (g: GameAPI): Promise<void> => {
    const z = PORTA_DO_AVIAO.z, x0 = PORTA_DO_AVIAO.x + 0.72, x1 = PE_DA_ESCADA.x + 0.95; const vai = (k: number): number => x0 + (x1 - x0) * suave(k); patas(12, 0.3);
    await t.durante(4.3, (k, dt) => { const a = vai(Math.min(1, k * 1.12)), b = Math.min(vai(Math.max(0, (k - 0.1) * 1.12)), a - 0.72); dupla.levar('parceiro', a, z + 0.1 + 0.35 * Math.max(0, k - 0.8) * 5, dt); dupla.levar('jogador', Math.max(x0 - 0.62, b), z - 0.1, dt); }); void g;
  };
  const noAlto = (g: GameAPI): void => { aparecer(true); dupla.por('parceiro', PORTA_DO_AVIAO.x + 0.72, PORTA_DO_AVIAO.z + 0.12, Math.PI / 2); dupla.por('jogador', PORTA_DO_AVIAO.x + 0.1, PORTA_DO_AVIAO.z - 0.12, Math.PI / 2); void g; };
  /** a escada chega empurrada, e a porta abre */
  const encostar = async (g: GameAPI): Promise<void> => { campo.escadaNaTela = true; cam.cortar(T.escada); g.som('rodinhas'); await arrastar(4.4); g.som('batidaDoCarrinho'); caramelo.tarefa = 'esperar'; await t.esperar(0.35); porta(true); g.som('portaDoOnibus'); };

  const devolver = async (g: GameAPI): Promise<void> => { dupla.soltar([PE_DA_ESCADA.x + 0.85, PE_DA_ESCADA.z + 0.1], [PE_DA_ESCADA.x + 0.95, PE_DA_ESCADA.z + 1.0], [L.malas.x, L.malas.z]); campo.aviaoNaTela = campo.escadaNaTela = null; await cam.voltar(1.3); g.freeCompanion(); g.lockPlayer(false); };
  const marcar = (g: GameAPI): void => { g.setFlag(VOANDO, false); g.setFlag(LA_NO_DESTINO); g.setFlag(MALAS_DESPACHADAS); /* (a tripulação pôs tudo no porão) */ };

  const chegar = async (g: GameAPI, inteira: boolean): Promise<void> => {
    g.lockPlayer(true); aparecer(false); marcar(g); campo.aviaoNaTela = campo.escadaNaTela = false; campo.solta = false; campo.pararEsteira(1.85); const [nata, canela, carvao] = cabritas;
    const naPista = [[-19.2, 1.2, 0.8], [-21.0, -1.6, 2.6], [-20.0, -1.2, 0.35]] as const; if (inteira) cabritas.forEach((c, i) => { c.entrarEmServico(); c.group.position.set(naPista[i][0], 0, naPista[i][1]); c.group.rotation.y = naPista[i][2]; c.tarefa = 'pastar'; });
    if (inteira) {
      // ---- a soneca, e o rádio
      caramelo.vestir('torre', true); caramelo.sentado = true; ele.por(1.0, 3.46, 0.3, 'esperar', 0.245); caramelo.olhosFechados = true; cam.cortar(T.sonecaLonge); void cam.ir(T.soneca, 4.2); g.som('passarinho'); await t.esperar(1.6); g.som('roncoNoCarro'); await t.esperar(2.0);
      await ele.falas(g, [[CLOTILDE, '(no rádio) Torre, aqui é o voo A+R 1212, pedindo pouso.']]); g.som('roncoNoCarro', 1); await t.esperar(0.9); await ele.falas(g, [[CLOTILDE, '(no rádio) Torre? Alô? Tem torre aí?']]);
      caramelo.olhosFechados = false; await t.esperar(0.5); await ele.falas(g, [[C, '…Que torre?', 'procurar']]); caramelo.sentado = false; caramelo.tarefa = 'susto'; g.som('surpresa'); await ele.falas(g, [[C, 'A TORRE SOU EU!', 'susto']]); torre.tocar(); g.som('sino');
      // ---- as cabritas
      patas(16); void ele.correr([[-1.2, 4.6], [-6, 6.9]], -1.6, undefined, 5.2); await t.esperar(1.15); cam.cortar(T.cabritas); await t.esperar(0.6); caramelo.pararDeEncarar(); caramelo.group.position.set(-13.2, 0, 1.6); void ele.correr([[-17.1, 0.2]], -1.35, undefined, 4.6); patas(8); await t.esperar(0.9); for (const c of cabritas) c.tarefa = 'alerta'; g.som('balido');
      await ele.falas(g, [[C, 'SAI DA PISTA! É AVIÃO! É AVIÃO DE VERDADE!', 'susto']]); nata.tarefa = canela.tarefa = 'solto'; nata.pular(); void nata.irPara(-12.6, 0.4, 1.7); void canela.irPara(-12.2, -2.0, 1.6); carvao.tarefa = 'pastar'; await t.esperar(1.5);
      cam.cortar(T.teimosa); caramelo.tarefa = 'esperar'; await t.esperar(0.7); await ele.falas(g, [[C, 'Carvão.', 'esperar'], [C, 'CARVÃO.', 'orgulho']]); g.som('balido'); await t.esperar(0.7); await ele.falas(g, [[C, 'Por favor.', 'cochichar']]); carvao.tarefa = 'alerta'; await t.esperar(0.6); carvao.tarefa = 'solto'; carvao.pular(); g.som('balido'); void carvao.irPara(-10.8, -0.8, 1.9); await t.esperar(1.1);
    } else { caramelo.vestir('torre', true); cabritas.forEach((c, i) => { c.group.position.set(-12.4 + i * 0.9, 0, -1.8 + i * 1.2); }); }
    // ---- o sinal e o pouso
    ele.por(L.sinal.x, L.sinal.z, Math.PI, 'sinalizar'); if (inteira) { cam.cortar(T.ele); await ele.falas(g, [[C, 'Vem… vem… devagarinho…', 'sinalizar']]); } await pousar(g, inteira); cam.cortar(T.susto); caramelo.olhosFechados = inteira; await t.esperar(inteira ? 0.9 : 0.4); caramelo.olhosFechados = false;
    await ele.falas(g, inteira ? [[C, '…Parou?', 'susto'], [C, 'PAROU!', 'orgulho']] : [[C, 'Agora só três quiques! Tão melhorando!', 'orgulho']]);
    await encostar(g); noAlto(g); ele.por(PE_DA_ESCADA.x + 1.75, PE_DA_ESCADA.z + 0.85, -1.9, 'continencia'); cam.cortar(T.porta); await t.esperar(0.6);
    if (inteira) await ele.falas(g, [[A, 'Renan. Cadê o aeroporto?'], [R, 'Eu acho que é aquela casinha.']]); cam.cortar(T.escada); await descer(g); dupla.soltar([PE_DA_ESCADA.x + 0.3, PE_DA_ESCADA.z + 1.12], [PE_DA_ESCADA.x + 0.78, PE_DA_ESCADA.z + 0.5], [PE_DA_ESCADA.x + 3.4, PE_DA_ESCADA.z + 1.2]); ele.por(PE_DA_ESCADA.x + 1.62, PE_DA_ESCADA.z - 0.42, 0.1, 'continencia'); cam.cortar(T.pe);
    if (!inteira) { await ele.falas(g, [[C, 'Bem-vindos de volta! As cabritas perguntaram de vocês.', 'acenar'], [A, 'Sério?'], [C, 'A Carvão, não.', 'esperar']]); }
    else {
      await ele.falas(g, [[C, 'BEM-VINDOS ao Aeroporto Internacional Daqui!', 'orgulho'], [A, 'Daqui de onde?'], [C, 'Daqui.', 'apontar'], [R, 'E é internacional?'], [C, 'Foi. Uma vez.', 'esperar'], [A, 'A gente assustou as cabritas?'], [C, 'Que nada. A pista é delas. Elas é que emprestam.', 'orgulho'], [C, 'As malas saem na esteira. Fala com o meu primo!', 'apontar']]);
      // ---- e o primo é ele
      patas(9); void ele.correr([[-8.6, 1.2]], 0, undefined, 4.6); await t.esperar(1.15); cam.cortar(T.primo); caramelo.group.position.set(L.malas.x - 3.1, 0, L.malas.z - 1.7); patas(6); await ele.correr([[L.malas.x, L.malas.z]], 0.15, 'malas', 4.6); await t.esperar(0.35); caramelo.tarefa = 'acenar'; await ele.falas(g, [[C, 'Oi! Eu sou o primo!', 'acenar'], [R, '…']]);
      { const b = esteira.group.position, nela = V(b.x, 0.85, b.z); cam.cortar({ de: nela.clone().add(V(-3.1, 0.55, -2.95)), deEmPe: nela.clone().add(V(-4.0, 0.8, -3.8)), para: nela, fov: 48, fovEmPe: 58, fixa: true }); } await t.esperar(1.2); await ele.falas(g, [[A, 'Renan, a esteira é uma burrinha.'], [R, 'A esteira é uma burrinha.'], [C, 'O nome dela é Esteira.', 'orgulho']]); esteira.tarefa = 'zurrar'; g.som('zurro'); await t.esperar(1.5); esteira.tarefa = 'solto';
      g.setFlag(CHEGARAM_NA_CIDADEZINHA); g.unlock({ id: 'viagem-cidadezinha', title: 'Internacional, uma vez', place: 'O aeroportinho', note: 'Pista de terra, três cabritas, uma meia no mastro e um cachorro que jura que é uma família inteira.', icon: '🛬' });
    }
    campo.pararEsteira(null); campo.solta = true; for (const c of cabritas) c.voltarAPassear(); await devolver(g); campo.acomodar(true);
  };

  const partir = async (g: GameAPI): Promise<void> => {
    g.lockPlayer(true); caramelo.tarefa = 'continencia'; await g.escurecerTela(true); campo.pararEsteira(1.85); campo.cestosCheios = false; ele.por(PE_DA_ESCADA.x + 1.2, PE_DA_ESCADA.z + 1.1, -2.2, 'acenar'); caramelo.vestir('torre', true); g.setFlag(MALAS_DESPACHADAS); dupla.por('jogador', PE_DA_ESCADA.x + 0.3, PORTA_DO_AVIAO.z - 0.1, -Math.PI / 2); dupla.por('parceiro', PE_DA_ESCADA.x + 1.0, PORTA_DO_AVIAO.z + 0.1, -Math.PI / 2); cam.cortar(T.escada); await g.escurecerTela(false);
    patas(11, 0.3); const x0 = PE_DA_ESCADA.x + 0.3, x1 = PORTA_DO_AVIAO.x + 0.12; await t.durante(3.6, (k, dt) => { const a = x0 + (x1 - x0) * suave(k); dupla.levar('jogador', a, PORTA_DO_AVIAO.z - 0.1, dt); dupla.levar('parceiro', Math.max(x1 + 0.62, a + 0.72), PORTA_DO_AVIAO.z + 0.1, dt); }); await ele.falas(g, [[C, 'VOLTEM! A pista fica aqui! Eu também!', 'acenar']]);
    await g.escurecerTela(true); aparecer(false); dupla.soltar(); porta(false); campo.aviaoNaTela = true; campo.escadaNaTela = false; campo.solta = false; cabritas.forEach((c, i) => { c.entrarEmServico(); c.group.position.set(-13.5 + i * 0.95, 0, 5.2 - i * 0.8); c.group.rotation.y = -0.9; c.tarefa = 'alerta'; }); ele.por(-14.7, 6.5, 0.5, 'sinalizar'); aviao.motor = 0.5; const de = V(-13.2, 1.45, 9.3), para = V(-19, 2.3, 1); cam.cortar({ de, para, fov: 56, fovEmPe: 76, fixa: true }); g.som('turbina'); await g.escurecerTela(false); await t.esperar(0.9); aviao.motor = 1;
    // acelera na terra, com o Caramelo correndo de quatro do lado, levanta o nariz e some por cima dos morros
    let v = 0, alto = 0, sobe = 0, soou = false; const olho = de.clone(), alvo = para.clone(); caramelo.pararDeEncarar(); caramelo.tarefa = 'esperar'; caramelo.quatroPatas = true; void caramelo.irPara(-14.4, 62, 7.5); patas(24, 0.12); g.som('aviaoSubindo');
    await t.durante(8.4, (k, dt) => { v = Math.min(36, v + 5.2 * dt); p.v = v; p.z += v * dt; if (v > 25) { p.nariz += (9.5 * GRAU - p.nariz) * (1 - Math.exp(-dt * 2)); sobe += (11 * GRAU - sobe) * (1 - Math.exp(-dt * 0.9)); alto += Math.sin(sobe) * v * dt; if (!soou) { soou = true; g.som('asas'); } } else if (Math.random() < 0.5) levantarPoeira(2, p.z, 0.8); p.y = alto; aviao.trem = alto > 4 ? Math.max(0, aviao.trem - dt / 2) : 1; olho.set(-13.2 + k * 3.2, 1.45 + k * 0.8, 9.3 + Math.max(0, p.z + 6.3) * 0.32); alvo.lerp(V(PISTA.x + k * 2, 2.2 + p.y * 0.85, p.z + 4), 1 - Math.exp(-dt * 6)); cam.seguir(olho, alvo, lente(52, 72)); });
    g.setFlag(VOANDO); await g.escurecerTela(true); g.setCameraOmbro(null); g.goTo('dentro-do-aviao', 'poltrona');
  };

  return { chegar, partir, update: (dt) => { poeira.update(dt); if (empurrando) escada.position.x = PORTA_DO_AVIAO.x + Math.max(0, caramelo.x - PE_DA_ESCADA.x - 0.2); } };
}
