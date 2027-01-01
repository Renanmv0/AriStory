import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import type { WorldBuilder } from '../WorldBuilder';
import type { Vento } from '../../core/shaders';
import { BeiraDoCaminho, beiraTorta, capsula, disco, mancha, uniaoSuave, type Caixa, type Distancia } from '../caminhos';
import { novaTextura, sorteio } from '../texturasDeChao';
import { BARRANCO, CASA, CHALES, EIXO_DA_PONTE, LUGARES, PONTE, VIP, doRio, doVip, type LugarDoChale, daVovo } from './planta';
import { PESQUEIRO } from './pesqueiro';
import { TRILHA_DO_POCO } from './pocoDaSubidaPlanta';
import { CAIS } from './travessias';

/**
 * AS TRILHAS DE TERRA do condomínio: uma conta só (`TRILHA`), do pórtico até cada chalé, a ponte, a casa grande, a
 * fogueira, o cais da boia e o lugar dos castores. A beira é torta, a terra tem pedrinha e agulha de pinheiro, e
 * nenhuma encosta no barranco do rio (quem chega à água chega pela grama).
 */
export const CAIXA_DAS_TRILHAS: Caixa = { x0: -48, z0: -30, x1: 32, z1: 36 };

/** o ponto na frente da escadinha de um chalé */
export const naFrente = (c: LugarDoChale, d = 4.5, lado = -0.83): readonly [number, number] => [c.x + Math.sin(c.giro) * d + Math.cos(c.giro) * lado, c.z + Math.cos(c.giro) * d - Math.sin(c.giro) * lado];
/** as duas pontas da ponte (na terra) */
export const pontaDaPonte = (lado: 1 | -1, alem = 1): readonly [number, number] => [EIXO_DA_PONTE.x + EIXO_DA_PONTE.ux * lado * (PONTE.meia + alem), EIXO_DA_PONTE.z + EIXO_DA_PONTE.uz * lado * (PONTE.meia + alem)];
const PORTA_ESQ = [-6.2, CASA.z + CASA.fundo + 0.9] as const, PORTA_DIR = [6.2, CASA.z + CASA.fundo + 0.9] as const;

const caminho = (r: number, ...pontos: ReadonlyArray<readonly [number, number]>): Distancia[] => pontos.slice(1).map((p, i) => capsula(pontos[i][0], pontos[i][1], p[0], p[1], r));

const [bebitos, pinha, folha, cogumelo, flor, castor] = CHALES;
const P0 = LUGARES.portico, L = pontaDaPonte(-1), R = pontaDaPonte(1);
const no = { meioEsq: [-17.6, 12.4], praca: [-14.8, 4.2], dir: [8.6, 1.6], sobe: [11.6, -8.5], alto: [12.0, -18.6] } as const;
const ladoDeDentro = uniaoSuave(1.5,
  disco(P0.x + 1.6, P0.z, 2.6), ...caminho(1.3, [P0.x - 20, P0.z + 1.4], [P0.x - 8, P0.z + 0.4], [P0.x, P0.z]),
  ...caminho(0.86, [P0.x, P0.z], [-21.6, 17.4], no.meioEsq, no.praca, L),
  ...caminho(1.15, [-23.0, 18.0], [LUGARES.mural.x + Math.sin(LUGARES.mural.giro) * 1.9, LUGARES.mural.z + Math.cos(LUGARES.mural.giro) * 1.9]),
  ...caminho(0.62, no.meioEsq, [-21.4, 11.8], naFrente(folha, 4.3)),
  ...caminho(0.62, no.praca, [-13.0, 0.6], naFrente(bebitos, 4.2)),
  ...caminho(0.62, [-13.4, 1.6], [-10.6, -3.4], [-8.4, -7.2], PORTA_ESQ),
  ...caminho(0.62, [-20.2, 4.6], [-22.0, -2.6], [-22.4, -7.4], naFrente(pinha, 4.2)), ...caminho(0.68, no.praca, [-20.2, 4.6]),
  // (o tablado da pescaria, na beira do remanso)
  ...caminho(0.66, [-20.4, 16.4], [-17.4, 18.0], [-14.6, 18.7], [PESQUEIRO.x + PESQUEIRO.ux * (PESQUEIRO.fora + 0.35), PESQUEIRO.z + PESQUEIRO.uz * (PESQUEIRO.fora + 0.35)]),
);
const ladoDeLa = uniaoSuave(1.5,
  ...caminho(0.86, R, no.dir, no.sobe, no.alto, [11.2, -23.4], [CAIS.x + CAIS.ux * (CAIS.fora + 0.4), CAIS.z + CAIS.uz * (CAIS.fora + 0.4)]),
  ...caminho(0.62, [10.2, -4.6], [7.6, -7.4], PORTA_DIR),
  // (a roda da vovó: um galho da trilha da ponte até o deque dela)
  ...caminho(0.62, [R[0] + 2.4, R[1] + 0.2], daVovo(8.2, -6.0), daVovo(7.2, -4.9)),
  ...caminho(0.62, [11.6, -8.5], [15.0, -6.6], naFrente(cogumelo, 4.2)),
  // (a subida do Chalé VIP: passa na frente do cogumelo e abre num largo ao pé da escadinha dele)
  ...caminho(0.72, naFrente(cogumelo, 4.2), [20.9, -10.2], [23.4, -12.2], doVip(VIP.escada.x, 8.2)), disco(...doVip(VIP.escada.x, 8.3), 1.7),
  ...caminho(0.68, no.dir, [15.6, 1.8], [22.6, 3.6], naFrente(flor, 4.2)),
  disco(LUGARES.fogueira.x, LUGARES.fogueira.z, 3.1), ...caminho(0.7, no.dir, [LUGARES.fogueira.x, LUGARES.fogueira.z]),
  ...caminho(0.68, [LUGARES.fogueira.x, LUGARES.fogueira.z], [15.4, 13.4]),
  // (a do último chalé: sai da fogueira, entra no mato e dá a volta nele; sem lampião nenhum, só a janela dele lá no fim)
  ...caminho(0.54, [15.4, 13.4], [17.4, 18.0], [19.3, 21.6], [20.9, 25.6], [22.7, 29.0], naFrente(castor, 4.3)),
  ...caminho(0.58, [15.4, 13.4], [13.6, 18.2], [LUGARES.roendo.x - 1.4, LUGARES.roendo.z - 1.6]),
);
/** a conta das trilhas (negativa dentro) */
export const TRILHA: Distancia = (x, z) => Math.min(ladoDeDentro(x, z), ladoDeLa(x, z));

/** a TERRA BATIDA: pedrinha, agulha seca de pinheiro e a marca de muito passo (quase branca: o material colore) */
export function terraBatida(lado = 2.4): THREE.CanvasTexture {
  return novaTextura('chales-terra-batida', lado, (c, s) => {
    const rnd = sorteio(6611);
    c.fillStyle = '#f6f1ea'; c.fillRect(0, 0, s, s);
    const emVolta = (x: number, y: number, m: number, f: (x: number, y: number) => void): void => { for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) if (x + dx > -m && x + dx < s + m && y + dy > -m && y + dy < s + m) f(x + dx, y + dy); };
    for (let i = 0; i < 26; i++) { const x = rnd() * s, y = rnd() * s, r = 26 + rnd() * 54, claro = rnd() < 0.5, g0 = 0.1 + rnd() * 0.1; emVolta(x, y, r, (X, Y) => { const g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, claro ? `rgba(255,252,244,${g0 * 1.6})` : `rgba(150,105,66,${g0})`); g.addColorStop(1, 'rgba(200,170,130,0)'); c.fillStyle = g; c.fillRect(X - r, Y - r, r * 2, r * 2); }); }
    for (let i = 0; i < 90; i++) { const x = rnd() * s, y = rnd() * s, r = 2.5 + rnd() * 6, a = 0.6 + rnd() * 0.4, giro = rnd() * 3; emVolta(x, y, 12, (X, Y) => { c.save(); c.translate(X, Y); c.rotate(giro); c.fillStyle = 'rgba(110,78,50,0.32)'; c.beginPath(); c.ellipse(1, 1.8, r, r * a, 0, 0, 7); c.fill(); c.fillStyle = rnd() < 0.5 ? '#ffffff' : '#ece4d8'; c.beginPath(); c.ellipse(0, 0, r, r * a, 0, 0, 7); c.fill(); c.restore(); }); }
    c.lineCap = 'round';
    for (let i = 0; i < 120; i++) { const x = rnd() * s, y = rnd() * s, a = rnd() * 6.28, l = 9 + rnd() * 13; c.strokeStyle = `rgba(${rnd() < 0.5 ? '122,72,36' : '150,104,58'},${0.25 + rnd() * 0.25})`; c.lineWidth = 2; emVolta(x, y, 24, (X, Y) => { c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); c.stroke(); }); }
  }, 512);
}

/** troca o quadradinho do `w.patch` pela mancha (o UV em metros) */
export function pintarCom(decal: THREE.Mesh, geo: THREE.BufferGeometry): void { decal.geometry.dispose(); decal.geometry = geo; }

/** pinta as trilhas no chão da cena e planta a beira delas; `livre` é onde pode nascer tufo */
export function pintarAsTrilhas(w: WorldBuilder, vento: Vento, livre: (x: number, z: number) => boolean): void {
  const foraDagua = (d: Distancia): Distancia => (x, z) => { const q = d(x, z); return q > 0.6 ? q : Math.max(q, BARRANCO + 0.12 - doRio(x, z).fora); };
  // (a que vai para o pé da subida é pintada junto, e fica fora da `TRILHA`: a mata sorteada não anda)
  const todas: Distancia = (x, z) => Math.min(TRILHA(x, z), TRILHA_DO_POCO(x, z)), beira = foraDagua(beiraTorta((x, z) => todas(x, z) - 0.22, 5120, 0.24, 0.1)), terra = foraDagua(beiraTorta(todas, 5121, 0.2, 0.07));
  pintarCom(w.patch(0, 0, 1, 1, P.trilhaBeira, 0, 0.01, terraBatida()), mancha(beira, CAIXA_DAS_TRILHAS));
  pintarCom(w.patch(0, 0, 1, 1, P.chaleTrilhaDeTerra, 0, 0.012, terraBatida()), mancha(terra, CAIXA_DAS_TRILHAS));
  w.root.add(new BeiraDoCaminho(beira, CAIXA_DAS_TRILHAS, vento, (x, z) => livre(x, z) && doRio(x, z).fora > BARRANCO + 0.2).grupo);
}

/** os lampiões: o ponto da trilha que ele ilumina e o pé do poste */
const POSTES: ReadonlyArray<readonly [number, number, number, number]> = [
  [-24.2, 23.0, -23.2, 24.6], [-17.6, 12.4, -16.3, 13.4], [-15.6, 6.6, -17.0, 6.9], [-10.9, -2.9, -9.5, -3.5], [-21.6, -1.4, -20.1, -1.0], [-18.4, 18.0, -18.9, 19.4],
  [10.4, -4.2, 11.8, -3.6], [12.0, -14.6, 13.3, -14.9], [11.6, -21.6, 13.0, -21.2], [16.4, 1.9, 16.6, 0.35], [15.2, 12.4, 16.6, 12.0], [14.0, 17.4, 15.4, 17.7], [21.0, 3.2, 20.6, 4.75], [20.3, -9.7, 21.2, -8.5],
];
export const LAMPIOES: ReadonlyArray<readonly [number, number, number]> = POSTES.map(([px, pz, x, z]) => [x, z, Math.atan2(-(pz - z), px - x)] as const);
