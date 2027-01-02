import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { NOME_DO_RESORT } from '../../world/chales/nome';
import type { FonteDaCarpa, Koinobori } from '../../world/chales/peixesDoAquino';
import { LUGARES } from '../../world/chales/planta';
import { A, R, conversa, type CameraDePerto, type Fala, type Relogio, type Tomada } from '../aeroporto/ajudantes';
import type { PedidoNosChales } from './pedidoDoDia/noResort';

/**
 * OS DOIS PEIXES DE FORA do Seu Aquino (`world/chales/peixesDoAquino.ts`): as carpas de pano que nadam no vento, na beira
 * do rio, e a carpa de pedra da fonte, que cospe em quem faz carinho. As falas são PROVISÓRIAS.
 */
export function osPeixesDoAquino(w: WorldBuilder, o: { cam: CameraDePerto; t: Relogio; fonte: FonteDaCarpa; carpas: Koinobori; pedido: PedidoNosChales }): void {
  const { cam, t, fonte, carpas, pedido } = o, V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z), emPe = (): boolean => innerWidth / innerHeight < 0.8;
  const cena = async (g: GameAPI, eu: readonly [number, number], par: readonly [number, number], alvo: readonly [number, number], tomada: Tomada, corpo: () => Promise<void>): Promise<void> => {
    g.lockPlayer(true); const f = (p: readonly [number, number]): number => Math.atan2(alvo[0] - p[0], alvo[1] - p[1]); g.releasePlayer(eu[0], eu[1], f(eu)); g.releaseCompanion(par[0], par[1], f(par)); g.lockPlayer(true); g.holdCompanion(alvo[0], alvo[1]); await cam.ir(tomada, 1.5); await corpo(); await cam.voltar(); g.freeCompanion(); g.lockPlayer(false);
  };

  // ------------------------------------------------------------ as carpas de pano
  const K = LUGARES.carpas; let vez = 0; const DAS_CARPAS: ReadonlyArray<readonly Fala[]> = [
    [[A, 'Tem peixe VOANDO.'], [R, 'É de pano. No Japão penduram uma pra cada um da família.'], [A, 'A preta é você. A laranja sou eu.'], [R, 'E a rosinha?'], [A, 'O Capy.']],
    [[R, 'Quando o vento para, elas murcham.'], [A, 'Igual você na segunda-feira.']],
    [[A, 'Elas estão nadando contra a corrente.'], [R, 'De ar.'], [A, 'É a mais difícil.']],
  ];
  w.interact({ id: 'chales:carpas', x: K.x - 0.9, z: K.z + 0.75, radius: 1.35, label: 'Olhar as carpas de pano', icon: '🎏', highlight: carpas.group, onInteract: (g) => cena(g, [K.x + 0.9, K.z + 0.05], [K.x + 1.64, K.z - 0.42], [K.x + 1.5, K.z + 2.6], emPe() ? { de: V(K.x + 3.5, 2.0, K.z + 4.7), para: V(K.x + 0.85, 2.55, K.z - 0.3), fov: 64, fixa: true } : { de: V(K.x + 3.0, 1.9, K.z + 4.2), para: V(K.x + 0.75, 2.55, K.z - 0.2), fov: 58, fixa: true }, async () => { g.som('ventoDaCabine'); await conversa(g, DAS_CARPAS[vez++ % DAS_CARPAS.length]); }) });

  // ------------------------------------------------------------ a fonte
  const F = LUGARES.fonte, lado = (a: number, r: number): [number, number] => [F.x + Math.sin(a) * r, F.z + Math.cos(a) * r]; let quantas = 0;
  w.interact({
    id: 'chales:fonte', x: F.x - 0.6, z: F.z + 1.0, radius: 1.85, label: 'Fazer carinho na carpa', icon: '⛲', highlight: fonte.group,
    onInteract: (g) => cena(g, lado(emPe() ? -0.62 : -1.12, 1.72), lado(emPe() ? 0.62 : 1.15, 1.72), [F.x, F.z + 0.55], emPe() ? { de: V(F.x + 0.3, 2.5, F.z + 7.2), para: V(F.x, 1.15, F.z), fov: 56, fixa: true } : { de: V(F.x + 0.6, 1.95, F.z + 4.7), para: V(F.x, 1.18, F.z), fov: 48, fixa: true }, async () => {
      // (o bom dia da Lurdes, a mando do Seu Aquino: `pedidoDoDia/`)
      const recado = pedido.paraALurdes(); if (recado) {
        const dizer = (de: number, ate?: number): Promise<void> => conversa(g, recado.slice(de, ate).map(([q, f]): Fala => [q === 'A' ? A : R, f])); await dizer(0, 2); g.som('gota'); await t.esperar(0.35); fonte.esguichar(); g.som('tibum'); await t.esperar(0.9); g.comemorar(g.playerName() === A ? 'jogador' : 'parceiro'); await dizer(2); pedido.deuBomDia(g); return;
      }
      const n = quantas++ % 2; await conversa(g, n ? [[R, 'Dessa vez vai você.'], [A, 'Boa tarde, dona carpa.']] : [[A, 'Faz carinho na cabeça dela.'], [R, 'É de pedra.'], [A, 'Por isso mesmo. Ninguém faz.']]);
      g.som('gota'); await t.esperar(0.35); fonte.esguichar(); g.som('tibum'); await t.esperar(0.9); g.comemorar(g.playerName() === (n ? R : A) ? 'jogador' : 'parceiro'); await t.esperar(0.5);
      await conversa(g, n ? [[A, 'Viu? Comigo ela é educada.'], [R, 'Ela te molhou inteiro.'], [A, 'Com EDUCAÇÃO.']] : [[R, 'ELA CUSPIU EM MIM!'], [A, 'Ela GOSTOU!']]);
      if (!g.flag('chales:fonte')) { g.setFlag('chales:fonte'); g.unlock({ id: 'chales-fonte', title: 'A carpa que cospe', place: NOME_DO_RESORT, note: 'É de pedra, mora numa fonte e responde a carinho. O Renan descobriu primeiro.', icon: '⛲' }); }
    }),
  });
}
