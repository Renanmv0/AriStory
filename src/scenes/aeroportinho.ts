import * as THREE from 'three';
import type { SceneAmbient, SceneDef } from '../core/types';
import { Vento } from '../core/shaders';
import { CameraDePerto, relogio, ritmoDoAeroporto } from '../eventos/aeroporto/ajudantes';
import { montarOCampo, type Campo } from '../eventos/aeroportinho/noCampo';
import { CENA_DA_SALINHA, CENA_DO_AEROPORTINHO } from '../eventos/ViagemDosBebitos';
import { PALETTE as P } from '../palette';
import type { WorldBuilder } from '../world/WorldBuilder';
import { bosque, cerquinha, cidadezinha, morrosEmVolta, plaquinhaDaTorre, pneusCaiados, TORRE, TorreDoCaramelo } from '../world/aeroportinho/campo';
import { Estacao, ESTACAO, ladrilhoHidraulico } from '../world/aeroportinho/estacao';
import { CERCA, LIMITES, LUGARES as L, PARADO, PE_DA_ESCADA, PISTA, RUA } from '../world/aeroportinho/planta';
import { NuvensAoLonge } from '../world/aeroporto/nuvensAoLonge';
import { BeiraDoCaminho, beiraTorta, caixaRedonda, capsula, cascalho, disco, mancha, uniaoSuave, type Caixa } from '../world/caminhos';
import { pintarCom, terraBatida } from '../world/chales/trilhas';
import { sombrasDeContato } from '../world/furniture';
import { capins, hortensias, margaridas } from '../world/plantasDeJardim';
import { sorteio, tapeteDeGrama } from '../world/texturasDeChao';

/**
 * O AEROPORTINHO da cidade de lá (pedido do Renan, 2026-12-24: "um aeroporto menorzinho, como se fosse da cidade de lá… bem
 * detalhado também, mas passando uma vibe de um lugar mais simples e confortável"): uma pista de terra no capim, a estação de
 * telha de barro, a torre de madeira, a biruta que é uma meia, a esteira de malas que é uma burrinha e o Caramelo fazendo
 * tudo. A planta está em `world/aeroportinho/planta.ts`; o que acontece, em `eventos/aeroportinho/`.
 */
const AMBIENTE: SceneAmbient = { sky: 0xcfe8f2, fog: 0xd6ebe6, fogNear: 105, fogFar: 330, sunColor: 0xfff0d0, sunIntensity: 1.95, ambientColor: 0xe0f0ec, ambientIntensity: 1.1 };
/** o que o teste lê */
export const depuracaoDoAeroportinho: { campo?: Campo; ritmo: typeof ritmoDoAeroporto } = { ritmo: ritmoDoAeroporto };

function chao(w: WorldBuilder, vento: Vento): void {
  w.ground({ width: 900, depth: 900, color: P.grass, textura: tapeteDeGrama(9), pedaco: [18, 18] });
  const F = ESTACAO.fundo / 2, novo = (cor: number, mapa: THREE.Texture | undefined, geo: THREE.BufferGeometry): void => pintarCom(w.patch(0, 0, 1, 1, cor, 0, 0.01, mapa as THREE.CanvasTexture), geo);
  // ---- a PISTA: o capim pisado, a terra e os dois trilhos de roda
  const CP: Caixa = { x0: PISTA.x - 9, z0: PISTA.z0 - 6, x1: PISTA.x + 9, z1: PISTA.z1 + 6 }, meio = (PISTA.z0 + PISTA.z1) / 2, longa = (PISTA.z1 - PISTA.z0) / 2;
  novo(P.pistaCapim, tapeteDeGrama(9), mancha(beiraTorta(caixaRedonda(PISTA.x, meio, PISTA.meia + 2.3, longa + 4, 2.4), 811, 0.8, 0.12), CP, 0.5));
  novo(P.pistaDeTerraClara, terraBatida(), mancha(beiraTorta(caixaRedonda(PISTA.x, meio, PISTA.meia, longa, 2.2), 812, 0.9, 0.16), CP, 0.5));
  for (const s of [-1.75, 1.75]) novo(P.pistaDeTerra, terraBatida(), mancha(beiraTorta(caixaRedonda(PISTA.x + s, meio, 0.42, longa - 6, 0.4), 820 + s * 4, 0.3, 0.1), { ...CP, x0: PISTA.x + s - 1, x1: PISTA.x + s + 1 }, 0.25));
  // ---- os caminhos do lado do campo: da escada à porta, a roda da esteira, e a rua do lado de cá
  const CX: Caixa = { x0: -17, z0: -9, x1: 90, z1: 15 }, D = L.portaDaPista, E = L.esteira;
  const campo = uniaoSuave(1.1, capsula(PE_DA_ESCADA.x - 1.2, PE_DA_ESCADA.z, PE_DA_ESCADA.x + 1, PE_DA_ESCADA.z + 0.5, 0.9), capsula(PE_DA_ESCADA.x + 1, PE_DA_ESCADA.z + 0.5, D.x - 1.6, F + 1.3, 0.78), capsula(L.malas.x, L.malas.z, D.x - 1, F + 1.6, 0.7), (x, z) => Math.abs(Math.hypot(x - E.x, z - E.z) - E.r) - 0.42);
  const rua = uniaoSuave(2.0, capsula(RUA.x0 + 1.4, RUA.z, 88, RUA.z - 0.4, RUA.meia), disco(L.portaDaRua.x + 0.6, 7.2, 1.5), capsula(L.portaDaRua.x + 0.3, 6, L.portaDaRua.x + 0.6, 9, 0.9), capsula(L.torre.x, L.torre.z + 2.4, 7.2, 8.6, 0.62)), juntos = (x: number, z: number): number => Math.min(campo(x, z), rua(x, z)), torta = beiraTorta(juntos, 830, 0.3, 0.1);
  novo(P.pistaCapimClaro, cascalho(), mancha((x, z) => torta(x, z) - 0.26, CX)); novo(P.pistaDeTerraClara, terraBatida(), mancha(torta, CX));
  // ---- o terraço de ladrilho na frente da estação, com a guia de tijolo
  novo(P.estacaoTelha, terraBatida(), mancha(caixaRedonda(0, F + 1.1, ESTACAO.largura / 2 + 0.62, 1.42, 0.2), { x0: -8, z0: F - 1, x1: 8, z1: F + 4 }, 0.125)); novo(0xffffff, ladrilhoHidraulico(), mancha(caixaRedonda(0, F + 1.1, ESTACAO.largura / 2 + 0.45, 1.26, 0.12), { x0: -8, z0: F - 1, x1: 8, z1: F + 4 }, 0.125));
  w.root.add(new BeiraDoCaminho(torta, { x0: -16, z0: -8, x1: 34, z1: 14 }, vento, (x, z) => !(Math.abs(x) < 6.9 && Math.abs(z) < F + 2.7)).grupo);
}

function arredores(w: WorldBuilder, vento: Vento): THREE.Object3D[] {
  const longe: THREE.Object3D[] = [morrosEmVolta(-6, -8), new THREE.Group()]; w.root.add(longe[0]);
  const cid = cidadezinha(); w.add(w.place(cid, 24, 0, -20));
  const r = sorteio(4242), pes: Array<readonly [number, number, number, 'redonda' | 'florida' | 'pinheiro']> = [], tipo = (): 'redonda' | 'florida' => (r() < 0.24 ? 'florida' : 'redonda');
  // atrás da estação (sem encostar no caminho da asa), do outro lado da pista, e a beira da rua que vai para a cidade
  for (let i = 0; i < 13; i++) pes.push([-3.5 + i * 2.0 + r() * 1.0, -9.4 - r() * 4.4 - (i % 2) * 2.6, 0.95 + r() * 0.4, tipo()]);
  const fundo: typeof pes = [], perto: typeof pes = [...pes]; for (let i = 0; i < 26; i++) fundo.push([PISTA.x - 17 - r() * 16, -96 + i * 7.6 + r() * 4, 1.0 + r() * 0.6, tipo()]); for (let i = 0; i < 12; i++) fundo.push([-3 + r() * 14, -22 - i * 7 - r() * 4, 1.0 + r() * 0.6, tipo()]);
  const leste: typeof pes = []; for (let i = 0; i < 9; i++) leste.push([19 + i * 7.5 + r() * 2, 5.0 - r() * 1.6, 1.0 + r() * 0.35, tipo()]); for (let i = 0; i < 9; i++) leste.push([20 + i * 8 + r() * 3, 15.4 + r() * 3, 0.9 + r() * 0.3, tipo()]);
  const sul: typeof pes = []; for (let i = 0; i < 15; i++) sul.push([-12 + i * 4.6 + r() * 2, 26 + r() * 16, 1 + r() * 0.5, tipo()]); for (let i = 0; i < 10; i++) sul.push([PISTA.x + (i % 2 ? -1 : 1) * (15 + r() * 14), 42 + i * 7, 1 + r() * 0.5, tipo()]);
  for (const g of [perto, fundo, leste, sul]) w.add(bosque(g));
  w.root.add(capins(Array.from({ length: 26 }, (_, i) => ({ x: PISTA.x + (i % 2 ? 1 : -1) * (7.6 + r() * 1.6), z: -70 + i * 5.4 + r() * 2, escala: 0.6 + r() * 0.35, semente: i * 3.7 })).filter((p) => p.x < PISTA.x || p.z > 14 || p.z < -12), vento));
  w.root.add(hortensias([{ x: -6.75, z: 1.9, escala: 0.8, semente: 3, cor: P.casinhaAzul }, { x: -6.8, z: 0.3, escala: 0.72, semente: 9, cor: P.casinhaRosa }, { x: 6.9, z: 1.7, escala: 0.8, semente: 5, cor: P.casinhaRosa }]));
  w.root.add(margaridas([{ x: -15.2, z: 7.1, raio: 0.6, quantas: 9 }, { x: -10.6, z: 7.3, raio: 0.5, quantas: 9 }, { x: -4.2, z: 7.4, raio: 0.5, quantas: 9 }, { x: 1.0, z: 7.3, raio: 0.55, quantas: 9 }, { x: 13.2, z: 5.6, raio: 0.6, quantas: 9 }, { x: 6.8, z: 5.2, raio: 0.45, quantas: 9 }], vento));
  return longe;
}

export const aeroportinho: SceneDef = {
  id: CENA_DO_AEROPORTINHO,
  name: 'Aeroporto Internacional',
  subtitle: 'daqui',
  ambient: AMBIENTE,
  musica: () => 'aeroportinho',
  spawn: { x: PE_DA_ESCADA.x + 0.6, z: PE_DA_ESCADA.z + 0.3, facing: Math.PI / 2 },
  entries: { aviao: { x: PE_DA_ESCADA.x + 0.6, z: PE_DA_ESCADA.z + 0.3, facing: Math.PI / 2 }, pista: { x: L.portaDaPista.x, z: L.portaDaPista.z + 1.2, facing: 0 }, rua: { x: L.portaDaRua.x, z: L.portaDaRua.z + 1.2, facing: 0 }, taxi: { x: L.taxi.x - 1.3, z: L.taxi.z - 1.85, facing: -Math.PI / 2 } },
  build(w) {
    const g = w.game, vento = new Vento(), t = relogio(w), cam = new CameraDePerto(g, t);
    w.setBounds(LIMITES.x0, LIMITES.z0, LIMITES.x1, LIMITES.z1); chao(w, vento); const longe = arredores(w, vento), nuvens = new NuvensAoLonge(5, 1987); w.root.add(nuvens.group);
    // ---------------------------------------------------------------- a estação, a torre, a cerca
    const estacao = new Estacao(); w.add(estacao.group); const F = ESTACAO.fundo / 2, X = ESTACAO.largura / 2; w.blockBox(0, 0, X + 0.05, F - 0.02); w.blockBox(-5.18, F + 0.45, 0.55, 0.3); w.blockBox(5.12, F + 0.45, 0.55, 0.3); w.blockBox(-1.45, F + 0.55, 0.68, 0.42); w.blockBox(1.0, F + 0.42, 0.95, 0.32);
    const torre = new TorreDoCaramelo(); w.add(w.place(torre.group, L.torre.x, 0, L.torre.z)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) w.blockCircle(L.torre.x + sx * TORRE.pe, L.torre.z + sz * TORRE.pe, 0.26); w.blockBox(L.torre.x, L.torre.z + TORRE.pe + 0.5, 0.34, 0.2);
    w.add(w.place(plaquinhaDaTorre('torre', ['TORRE DE CONTROLE', 'favor não acenar']), L.torre.x - 1.75, 0, L.torre.z + 2.35, 0.35)); w.blockCircle(L.torre.x - 1.75, L.torre.z + 2.35, 0.2);
    w.add(cerquinha([[CERCA.x, F + 2.62, CERCA.x, CERCA.z], [CERCA.x, CERCA.z, -15.9, CERCA.z], [-6.2, -F + 0.05, -7.7, -4.7]])); w.blockBox(-6.95, -3.85, 1.15, 0.14, Math.atan2(-1.75, -1.5)); // (para a cidade, só passando pelo terminal)
    w.blockBox(CERCA.x, (F + CERCA.z) / 2, 0.12, (CERCA.z - F) / 2 + 0.1); w.blockBox(-8, CERCA.z + 2.5, 8.1, 2.62);
    const pneus: Array<[number, number, number]> = []; for (let z = PISTA.z0 + 8; z < PISTA.z1 - 4; z += 7.4) for (const s of [-1, 1]) if (s < 0 || z < -11 || z > 9) pneus.push([PISTA.x + s * PISTA.pneus, z, Math.PI / 2]); for (const [a, b] of [[-999, -60], [-60, 20], [20, 999]]) w.add(pneusCaiados(pneus.filter((q) => q[1] >= a && q[1] < b)));
    // (o que fecha: a rua, atrás da estação, e o lado da cidade)
    w.blockBox(2.0, 12.4, 1.8, 1.4); w.blockBox(X + 0.6, -5.6, 14, 1.2);
    w.add(sombrasDeContato([{ x: 0, y: 0.02, z: F + 0.25, largura: ESTACAO.largura + 0.8, fundura: 1.5, giro: 0 }, { x: L.torre.x, y: 0.02, z: L.torre.z, largura: 4.4, fundura: 4.4, giro: 0 }, { x: L.taxi.x, y: 0.02, z: L.taxi.z, largura: 5.2, fundura: 2.6, giro: 0 }], 0.4));
    // ---------------------------------------------------------------- o que acontece
    const campo = montarOCampo(w, { t, cam, torre }); depuracaoDoAeroportinho.campo = campo;
    w.door({ x: L.portaDaPista.x, z: F + 0.55, radius: 1.0, to: CENA_DA_SALINHA, entry: 'da-pista', label: 'Entrar', icon: '🚪' }); w.door({ x: L.portaDaRua.x, z: F + 0.55, radius: 1.0, to: CENA_DA_SALINHA, entry: 'da-rua', label: 'Entrar', icon: '🚪' });
    w.onUpdate((dt) => { const deCena = g.emCameraDeCena(); for (const o of longe) o.visible = deCena; nuvens.group.visible = deCena; if (deCena) nuvens.update(dt, PARADO.x, 0); vento.tique(dt); estacao.update(dt); torre.update(dt); campo.update(dt); });
  },
};
