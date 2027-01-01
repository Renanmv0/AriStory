import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import { Aquino, type TarefaDoAquino } from '../../entities/bichos/chales/Aquino';
import { CHAVEIROS } from '../../world/chaveirosData';
import { CarrinhoDeCha } from '../../world/chales/carrinhoDeCha';
import type { MuralDeChaveiros } from '../../world/chales/muralDeChaveiros';
import { NOME_DO_RESORT } from '../../world/chales/nome';
import { Nemesio } from '../../world/chales/peixeSecretario';
import { CASA, LIMITES, LUGARES } from '../../world/chales/planta';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { A, R, conversa, type CameraDePerto, type Fala, type Relogio, type Tomada } from '../aeroporto/ajudantes';
import { hoje } from '../../minigames/rodaDagua';
import { DIA_DO_QUADRO, QUADRO_COMPLETO, avessoNestaPagina, colecaoCompleta } from '../Avesso';
import { CONHECEU_O_DONO } from './acesso';
import { pisoDosChales } from './colisores';

/**
 * OS PRIMEIROS (`docs/O-AVESSO.md`, §4): com os 127 no quadro, o Seu Aquino espera os dois na frente dele, de costas, com o Nemésio
 * no aquário em cima do carrinho de chá. Os chaveiros balançam uma vez como sinos, ele pendura a plaquinha de latão, e o peixe quase
 * fala demais. Depois ele vai embora a pé até a casa grande, puxando o carrinho, com o peixe de costas olhando para os dois.
 *
 * Guardado atrás da chave (`eventos/Avesso.ts`) até existir aonde ir. Falas PROVISÓRIAS (minhas). A curiosidade dos cogumelos é
 * verdadeira: as rodas crescem para fora, e há algumas com séculos. A frase seguinte, não.
 */
const { x: X, z: Z, giro } = LUGARES.mural, SEN = Math.sin(giro), COS = Math.cos(giro), U = Aquino.voz.nome, N = Nemesio.voz.nome;
/** do quadro do mural (`lado` à direita de quem olha, `frente` para fora dele) para o mundo */
const no = (lado: number, y: number, frente: number): THREE.Vector3 => new THREE.Vector3(X + COS * lado + SEN * frente, y, Z - SEN * lado + COS * frente);
const emPe = (): boolean => innerWidth / innerHeight < 0.8;
/** (a caixinha de recados fica em (-0,54; 3,71): os dois param do lado dela, e nenhuma tomada passa por dentro) */
const ONDE = { urso: [-1.22, 1.6], puxador: [1.35, 1.25], eu: [0.55, 4.35], par: [1.5, 4.5], euNaSaida: [1.7, 4.7], parNaSaida: [2.65, 4.95] } as const;

const T = {
  /** a chegada: por cima de todos, ele de costas e o quadro inteiro */
  longe: { de: no(-0.25, 3.3, 8.0), para: no(0, 1.45, 0.6), fov: 44, deEmPe: no(-0.25, 3.7, 9.4), fovEmPe: 66, fixa: true },
  quadro: { de: no(0.55, 2.65, 3.6), para: no(0.12, 2.0, 0), fov: 60, deEmPe: no(0.1, 2.7, 4.5), fovEmPe: 80, fixa: true },
  urso: { de: no(-0.4, 1.66, 3.2), para: no(-1.18, 1.84, 1.6), fov: 56, fovEmPe: 66, fixa: true },
  nemesio: { de: no(1.4, 1.42, 3.5), para: no(1.38, 1.2, 1.9), fov: 34, fovEmPe: 48, fixa: true },
  doisDeLa: { de: no(0.32, 1.95, 4.0), para: no(0.15, 1.42, 1.7), fov: 58, deEmPe: no(0.05, 3.4, 7.2), fovEmPe: 72, fixa: true },
  plaquinha: { de: no(-1.0, 2.95, 1.75), para: no(-1.06, 3.32, 0.1), fov: 36, fovEmPe: 50, fixa: true },
} satisfies Record<string, Tomada>;
/** os dois, de frente: do lado do carrinho */
const aDupla = (): Tomada => (emPe() ? { de: no(0.3, 1.7, 1.75), para: no(1.0, 0.98, 4.4), fov: 62, fixa: true } : { de: no(0.35, 1.7, 1.9), para: no(1.0, 1.0, 4.4), fov: 42, fixa: true });
/** a saída: por trás dos dois, a trilha por onde ele vai */
const aSaida = (): Tomada => (emPe() ? { de: no(-1.9, 2.9, 7.0), para: no(3.9, 1.0, 2.5), fov: 62, fixa: true } : { de: no(-1.7, 2.55, 6.4), para: no(4.1, 1.05, 2.4), fov: 46, fixa: true });
/** o caminho dele até a porta da casa grande, pela trilha */
const VOLTA: ReadonlyArray<readonly [number, number]> = [[-17.6, 12.4], [-14.8, 4.2], [-13.4, 1.6], [-10.6, -3.4], [-8.4, -7.2], [-6.2, CASA.z + CASA.fundo + 1.1]];
const PASSO = 1.15;

export function osPrimeiros(w: WorldBuilder, { cam, t, mural }: { cam: CameraDePerto; t: Relogio; mural: MuralDeChaveiros }): { update(dt: number): void } | null {
  if (!avessoNestaPagina()) return null;
  let turma: { urso: Aquino; peixe: Nemesio; carro: CarrinhoDeCha } | null = null, tempo = 0, olhar = 0, emCena = false, levando = false, indo = false, nhec = 0, toques = 0;
  const livre = (g: GameAPI): boolean => g.flag(CONHECEU_O_DONO) && !g.flag(QUADRO_COMPLETO) && colecaoCompleta(g);

  const montar = (): void => {
    const urso = new Aquino({ minX: LIMITES.x0, maxX: LIMITES.x1, minZ: LIMITES.z0, maxZ: LIMITES.z1 }), peixe = new Nemesio(), carro = new CarrinhoDeCha();
    carro.mesa.add(peixe.group); w.add(urso.group); w.add(carro.group); turma = { urso, peixe, carro }; esperar();
  };
  /** na frente do quadro: ele de costas, com as mãos para trás; o peixe de frente para quem chega */
  const esperar = (): void => {
    const { urso, carro } = turma!, a = no(ONDE.urso[0], 0, ONDE.urso[1]), q = no(0, 0, 0), h = no(ONDE.puxador[0], 0, ONDE.puxador[1]);
    urso.entrarEmServico(); urso.group.position.set(a.x, 0, a.z); urso.group.rotation.y = giro + Math.PI; urso.encarar(q.x + COS * ONDE.urso[0], q.z - SEN * ONDE.urso[0]); urso.tarefa = 'costas'; carro.levarPara(h.x, h.z, giro); carro.group.rotation.y = giro;
  };
  // quem fala mexe a boca por mais ou menos o tempo da frase
  let bocas = 0;
  const diz = async (g: GameAPI, falas: ReadonlyArray<Fala | readonly [string, string, TarefaDoAquino]>): Promise<void> => {
    const { urso, peixe } = turma!; for (const [quem, texto, tarefa] of falas) {
      if (tarefa) urso.tarefa = tarefa as TarefaDoAquino; const vez = ++bocas; urso.falando = quem === U; peixe.falando = quem === N; void t.esperar(0.5 + texto.length * 0.045).then(() => { if (vez === bocas) { urso.falando = false; peixe.falando = false; } });
      await g.say([texto], quem); urso.falando = false; peixe.falando = false;
    }
  };

  const cena = async (g: GameAPI): Promise<void> => {
    const { urso, peixe, carro } = turma!; emCena = true; g.lockPlayer(true); g.freeCompanion();
    const por = (eu: readonly [number, number], par: readonly [number, number], lado: number, frente: number): void => { const a = no(eu[0], 0, eu[1]), b = no(par[0], 0, par[1]), o = no(lado, 0, frente); g.releasePlayer(a.x, a.z, Math.atan2(o.x - a.x, o.z - a.z)); g.releaseCompanion(b.x, b.z, Math.atan2(o.x - b.x, o.z - b.z)); g.lockPlayer(true); g.holdCompanion(o.x, o.z); };
    await g.escurecerTela(true); por(ONDE.eu, ONDE.par, 0, 1.2); cam.cortar(T.longe); await t.esperar(0.2); await g.escurecerTela(false); await t.esperar(0.7);
    await diz(g, [[U, `${porExtenso(CHAVEIROS.length)}.`]]);
    // os sinos: a onda passa da esquerda para a direita
    cam.cortar(T.quadro); await t.esperar(0.35); g.som('sinosDoQuadro'); let antes = -2.2; await t.durante(1.7, (k) => { const x = -2.2 + k * 4.4; mural.onda(antes, x); antes = x; }); await t.esperar(1.5);
    cam.cortar(T.longe); await diz(g, [[U, 'Eu mandei fazer este quadro achando que ia sobrar prego.']]);
    const f = no(0.9, 0, 4.4); urso.encarar(f.x, f.z); urso.tarefa = 'serio'; peixe.atender(true, 0); await t.esperar(1.1);
    cam.cortar(aDupla()); await conversa(g, [[R, 'A gente gosta de chaveiro.']]);
    cam.cortar(T.urso); await diz(g, [[U, 'Vocês são os primeiros.', 'emocionado']]);
    // a plaquinha, batendo na tábua
    mural.pendurarAPlaquinha(true); cam.cortar(T.plaquinha); g.som('moeda'); void t.esperar(0.16).then(() => g.som('tocToc')); await t.esperar(3.0);
    cam.cortar(T.nemesio); await diz(g, [[N, 'Os primeiros… desta vez.']]);
    // um segundo a mais do que devia: ele olha o peixe, o peixe olha para o outro lado
    const c = carro.group.position; cam.cortar(T.doisDeLa); urso.tarefa = 'serio'; urso.encarar(c.x, c.z); g.som('gota'); await t.esperar(0.9); peixe.atender(true, 1.9); await t.esperar(1.5);
    cam.cortar(aDupla()); await conversa(g, [[A, 'Como assim, desta vez?']]);
    cam.cortar(T.nemesio); peixe.atender(true, 0); peixe.empolgado = true; g.som('gota'); await t.esperar(1.1); peixe.empolgado = false; await diz(g, [[N, 'Curiosidade! Uma roda de cogumelos cresce um pouco todo ano, sempre para fora. Há rodas com séculos.']]);
    cam.cortar(aDupla()); await conversa(g, [[A, 'E a daqui?']]);
    cam.cortar(T.nemesio); await t.esperar(0.8); await diz(g, [[N, 'A daqui cresce para dentro.']]); await t.esperar(0.9);
    cam.cortar(T.doisDeLa); await diz(g, [[U, 'Nemésio. A reunião.', 'serio'], [N, 'Que reunião, senhor?'], [U, 'A reunião.']]);
    // e vai embora, puxando o carrinho: o peixe olha para os dois até sumir
    por(ONDE.euNaSaida, ONDE.parNaSaida, 5.2, 2.2); const q0 = no(2.3, 0, 2.1), rumo = Math.atan2(VOLTA[0][0] - q0.x, VOLTA[0][1] - q0.z); urso.pararDeEncarar(); urso.tarefa = 'puxar'; urso.group.position.set(q0.x, 0, q0.z); urso.group.rotation.y = rumo; levando = true; const [hx, hz] = gancho(urso); carro.levarPara(hx, hz, rumo + Math.PI); cam.cortar(aSaida());
    g.setFlag(QUADRO_COMPLETO); g.bump(DIA_DO_QUADRO, Number(hoje().replace(/-/g, '')) - g.stat(DIA_DO_QUADRO)); indo = true; void irEmbora(g); await t.esperar(4.6);
    await conversa(g, [[R, 'Não tinha reunião nenhuma.'], [A, 'Não.']]); await t.esperar(0.5);
    await cam.voltar(); g.freeCompanion(); g.lockPlayer(false); emCena = false;
    g.unlock({ id: 'chales-primeiros', title: 'Sobrou prego nenhum', place: NOME_DO_RESORT, note: 'Os 127 no quadro, uma plaquinha com os dois nomes e um peixe que falou demais.', icon: '🔑' });
  };
  const irEmbora = async (g: GameAPI): Promise<void> => {
    const { urso, peixe, carro } = turma!; for (const [x, z] of VOLTA) await urso.irPara(x, z, PASSO);
    const p = g.playerPosition(); if (Math.hypot(p.x - urso.x, p.z - urso.z) < 16) g.som('porta'); indo = levando = false; urso.group.visible = carro.group.visible = peixe.group.visible = false;
  };
  /** onde está a pata que segura o puxador */
  const gancho = (urso: Aquino): [number, number] => { const r = urso.group.rotation.y, s = Math.sin(r), c = Math.cos(r); return [urso.x + c * 0.18 - s * 0.55, urso.z - s * 0.18 - c * 0.55]; };

  if (w.game.flag(QUADRO_COMPLETO)) mural.pendurarAPlaquinha();
  return {
    update(dt) {
      const g = w.game, p = g.playerPosition(), d = Math.hypot(p.x - no(0, 0, 2).x, p.z - no(0, 0, 2).z); tempo += dt;
      // ele só aparece com os dois longe (ou na chegada à cena), nunca do nada na frente deles
      if (!turma && (olhar -= dt) <= 0) { olhar = 0.7; if ((tempo < 1 || d > 15) && livre(g)) montar(); }
      if (!turma || !turma.urso.group.visible) return;
      const { urso, peixe, carro } = turma; urso.update(dt); peixe.update(dt); if (indo || emCena) urso.group.position.y = pisoDosChales(urso.x, urso.z);
      if (levando) { const [hx, hz] = gancho(urso); carro.levarPara(hx, hz); carro.group.position.y = pisoDosChales(carro.group.position.x, carro.group.position.z); }
      carro.update(dt, tempo); if (carro.andou - nhec > 0.46) { nhec = carro.andou; const s = Math.hypot(p.x - urso.x, p.z - urso.z); if (s < 13) g.som('rodaGuinchando', toques++); }
      if (!emCena && !indo && tempo > 1.2 && d < 4.6 && livre(g) && !g.emDialogo() && !g.emCameraDeCena()) void cena(g);
    },
  };
}
/** (só os 127 de hoje têm nome por extenso; outro número sai em algarismo) */
function porExtenso(n: number): string { return n === 127 ? 'Cento e vinte e sete' : String(n); }
