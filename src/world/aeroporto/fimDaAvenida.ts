import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { toon } from '../../core/materials';
import type { Vento } from '../../core/shaders';
import { fundirComoFundo } from '../fundir';
import { hex, por, texturaDePlaca, torneado } from '../moveisDaBoutique';
import { MastroComBandeira } from '../patioDaEscola';
import { pedrisco, type PeDePlanta } from '../plantasDeJardim';
import { asfalto } from '../texturasDeChao';
import { carroElegante } from './carrosElegantes';
import { logoDaWMB, patinha } from './checkin';
import { CancelaDeLuz, coberturaDeAsa, esculturaDoAviaozinho, floreiraRedonda, totemDoEstacionamento } from './estacionamentoPremium';
import { bolaAparada, lavandaEmFaixa, sebeAparada } from './jardimPremium';
import { caixa, comTextura } from './kit';
import { terminalPorFora } from './terminalPorFora';
import { granitoDoSaguao } from './texturasDoAeroporto';

/**
 * ============================================= O FIM DA AVENIDA (a chegada no terminal)
 *
 * O que fecha a avenida do aeroporto na viagem de IDA: a via do desembarque atravessada, a
 * esplanada de granito com a escultura do aviãozinho num espelho d'água redondo, os três
 * mastros, o terminal com a asa por cima e, à esquerda, a entrada do estacionamento com a
 * cancela de luz, que se abre quando o carro chega.
 *
 * Tudo no QUADRO DA AVENIDA (`avenidaDoAeroporto.ts`): `x` é o lado (positivo à direita de
 * quem chega) e `z` são os metros até o fim dela. O carro para em `z = 16`; daqui para trás
 * (`z` negativo) ninguém dirige, só se vê.
 */

export const FIM_DA_AVENIDA = {
  /** a via do desembarque, atravessada, vai de 0 até aqui */
  travessa: -8.3,
  /** o piso da esplanada, um degrau acima do asfalto */
  esplanada: 0.12,
  vidro: -32,
  porta: -8,
  bacia: { x: 1.75, z: -15.6, raio: 6.1 },
  /** a entrada do estacionamento, à esquerda */
  entrada: { z0: 7.2, z1: 12.8, cancela: -12.4 },
} as const;

/** a bandeira da companhia: branca, com a barra e a patinha */
export function bandeiraDaWMB(): THREE.CanvasTexture {
  return texturaDePlaca('aero-bandeira-da-wmb', 512, 344, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    c.fillStyle = hex(P.aeroMarca); c.fillRect(0, h * 0.76, w, h * 0.24);
    c.fillStyle = hex(P.aeroCoral); c.fillRect(0, h * 0.7, w, h * 0.06);
    logoDaWMB(c, w * 0.12, h * 0.17, h * 0.36, hex(P.aeroMarca), hex(P.aeroCoral));
    for (let i = 0; i < 5; i++) patinha(c, w * (0.14 + i * 0.18), h * 0.88, h * 0.12, 'rgba(255,255,255,0.85)');
  });
}

type Chao = (geos: THREE.BufferGeometry[], mat: THREE.Material, y: number, ordem: number) => void;
type Laje = (x0: number, x1: number, z0: number, z1: number) => THREE.BufferGeometry;

export interface FimMontado {
  readonly group: THREE.Group;
  /** a lâmina d'água da bacia, já no quadro da avenida (entra na mesma água dos tanques) */
  readonly lamina: THREE.BufferGeometry;
  /** o que a água reflete sempre, e o que só vale a pena de perto */
  readonly reflexos: readonly THREE.Object3D[];
  readonly reflexosDePerto: readonly THREE.Object3D[];
  /** os jatinhos em volta da escultura */
  readonly jatos: ReadonlyArray<readonly [number, number]>;
  readonly palmeiras: readonly PeDePlanta[];
  update(dt: number, zDoCarro: number): void;
}

/** `chao` e `laje` são os da avenida: o decalque entra na mesma fila de pintura do resto dela */
export function montarFimDaAvenida(vento: Vento, altoDaAgua: number, chao: Chao, laje: Laje): FimMontado {
  const group = new THREE.Group(), { travessa, esplanada: Y, vidro, porta, bacia, entrada } = FIM_DA_AVENIDA;
  group.name = 'fim-da-avenida';
  const poe = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number, giro = 0, pai: THREE.Object3D = group): T => { o.position.set(x, y, z); o.rotation.y = giro; pai.add(o); return o; };

  // ------------------------------------------------ o chão: a via do desembarque, a boca do estacionamento e o lote
  const pista = toon(P.aeroPista, { mapa: asfalto(), decal: true }), branco = toon(P.aeroTaxi, { decal: true });
  chao([laje(-90, 90, travessa, 0)], pista, 0.012, 5);
  chao([laje(6.1, 60, 0, 2.6), laje(-13.4, -6.1, 0, 2.6)], toon(P.aeroGranito, { mapa: granitoDoSaguao(2.4), decal: true }), 0.012, 5);
  chao([laje(-13.4, -3.4, entrada.z0, entrada.z1), laje(-34, -13.4, -2, 27)], toon(P.aeroAsfalto, { mapa: asfalto(5), decal: true }), 0.013, 6);
  const tinta: THREE.BufferGeometry[] = [];
  for (let x = -88; x < 88; x += 6) if (Math.abs(x + 1.5 - porta) > 4.5) tinta.push(laje(x, x + 3, -4.2, -4.06));
  // as vagas do lote, e a linha de parar na boca da entrada
  for (let i = 0; i <= 6; i++) for (const [a, b] of [[-1.6, 3.6], [16.4, 21.6]] as const) tinta.push(laje(-32.6 + i * 2.9 - 0.06, -32.6 + i * 2.9 + 0.06, a, b));
  // a faixa de quem desce do carro e vai para a porta
  for (let i = 0; i < 6; i++) tinta.push(laje(porta - 2.7 + i * 1, porta - 2.2 + i * 1, travessa + 0.3, -0.3));
  chao(tinta, branco, 0.016, 7);

  // ------------------------------------------------ a esplanada de granito, com o furo da bacia
  const s = new THREE.Shape();
  s.moveTo(-78, -travessa); s.lineTo(78, -travessa); s.lineTo(78, 42); s.lineTo(-78, 42); s.closePath();
  const furo = new THREE.Path();
  furo.absarc(bacia.x, -bacia.z, bacia.raio + 0.12, 0, Math.PI * 2, true);
  s.holes.push(furo);
  const fundo = new THREE.Group();
  const piso = comTextura(new THREE.ExtrudeGeometry(s, { depth: Y, bevelEnabled: false, curveSegments: 48 }).rotateX(-Math.PI / 2), granitoDoSaguao(2.4), P.aeroGranito);
  piso.receiveShadow = true;
  fundo.add(piso);
  por(fundo, new THREE.BoxGeometry(156, Y + 0.012, 0.36), P.aeroVasoBranco, 0, (Y + 0.012) / 2, travessa + 0.05);
  por(fundo, new THREE.BoxGeometry(156, 0.02, 0.07), toon(P.aeroLuzQuente, { glow: 0.9 }), 0, Y + 0.018, travessa + 0.05).userData.semSombra = true;
  // a beira da bacia: um anel de granito escuro com o fio de luz por dentro
  const anel = comTextura(torneado([[bacia.raio, 0], [bacia.raio + 0.62, 0], [bacia.raio + 0.62, 0.36], [bacia.raio + 0.56, 0.42], [bacia.raio + 0.05, 0.42], [bacia.raio, 0.37], [bacia.raio, 0]], 64), granitoDoSaguao(2.4), P.aeroGranitoEscuro);
  poe(anel, bacia.x, 0, bacia.z, 0, fundo);
  const aro = por(fundo, new THREE.TorusGeometry(bacia.raio - 0.015, 0.03, 6, 80).rotateX(Math.PI / 2), toon(P.aeroLuzQuente, { glow: 0.95 }), bacia.x, 0.28, bacia.z);
  aro.userData.semSombra = true;
  // os canteiros: a sebe na régua com as bolas de buxo, e a lavanda na frente dela
  const roxas: PeDePlanta[] = [];
  for (const [a, b] of [[-44, -14.6], [11.4, 44]] as const) {
    poe(sebeAparada(b - a, 0.6, 0.8), (a + b) / 2, Y, -26.6, 0, fundo);
    for (let x = a + 1.4; x < b; x += 4.9) poe(bolaAparada(0.62), x, Y + 1.0, -26.6, 0, fundo);
    for (let x = a + 0.3; x < b; x += 0.62) roxas.push({ x, z: -25.5, escala: 0.62, semente: x * 3.1 });
    chao([laje(a - 0.2, b + 0.2, -27.4, -24.9)], toon(P.aeroVasoBranco, { mapa: pedrisco(), decal: true }), Y + 0.004, 8);
  }
  for (const x of [porta - 4.9, porta + 4.9]) poe(floreiraRedonda(), x, Y, vidro + 3.1, 0, fundo).scale.setScalar(1.5);
  // o ponto dos carros de quem está desembarcando
  for (const [cor, x, tipo] of [[P.aeroMarca, 13.5, 'suv'], [P.aeroPlaca, 19.6, 'seda'], [P.aeroGrafite, -20.5, 'cupe']] as const) poe(carroElegante(cor, tipo, undefined, true), x, 0, travessa + 1.35, -Math.PI / 2, fundo);
  // a sebe da rua, dos dois lados da avenida
  poe(sebeAparada(44, 0.62, 0.7), 38, 0, 3.4, 0, fundo);

  // ------------------------------------------------ o estacionamento, à esquerda: a cancela, o totem, as asas e os carros
  for (const [x, z, giro] of [[-28.25, 1.0, 0], [-22.45, 1.0, 0], [-28.25, 19.0, Math.PI], [-19.55, 19.0, Math.PI]] as const) poe(coberturaDeAsa(2), x, 0, z, giro, fundo);
  for (const [cor, x, z, giro, tipo] of [[P.aeroCoral, -29.7, 1.1, Math.PI, 'cupe'], [P.aeroAco, -21.0, 1.1, Math.PI, 'suv'], [P.aeroCourinoAzul, -26.8, 18.9, 0, 'seda'], [P.aeroAluminio, -18.1, 18.9, 0, 'cupe']] as const) poe(carroElegante(cor, tipo, undefined, true), x, 0, z, giro, fundo);
  for (const [a, b] of [[-1.6, entrada.z0 - 1.6], [entrada.z1 + 1.6, 27]] as const) poe(sebeAparada(b - a, 0.7, 0.7), -13.6, 0, (a + b) / 2, Math.PI / 2, fundo);
  poe(totemDoEstacionamento(), -7.3, 0, 20.4, 0.16, fundo);
  group.add(fundirComoFundo(fundo));
  const cancela = new CancelaDeLuz();
  poe(cancela.group, entrada.cancela, 0, (entrada.z0 + entrada.z1) / 2, Math.PI / 2);

  // ------------------------------------------------ a escultura no pedestal, os mastros e o terminal
  const pedestal = new THREE.Group();
  por(pedestal, caixa(7.4, 0.3, 1.7, 0.06, 2), P.aeroGranitoEscuro, 0, 0.15, 0);
  poe(fundirComoFundo(pedestal), bacia.x - 1.6, 0.02, bacia.z);
  const escultura = poe(esculturaDoAviaozinho(), bacia.x + 0.2, 0.32, bacia.z);
  escultura.scale.setScalar(1.85);
  const mastros = [['brasil', 0], [bandeiraDaWMB(), 1.3], ['venezuela', 2.4]] as const;
  const bandeiras = mastros.map(([qual, fase], i) => { const m = new MastroComBandeira(qual, 8.6, 2.5, fase); poe(m.group, 13.4 + i * 3.3, Y, -12.6); return m; });
  const terminal = poe(terminalPorFora({ x0: -36, x1: 38, colunas: [-29, -19.5, -11, 11, 20.5, 30] }), porta, Y, vidro);
  const palmeiras: PeDePlanta[] = [-41, -33, 27.5, 36].map((x, i) => ({ x, z: -13.4, escala: 1.02 + (i % 2) * 0.06, semente: 77 + i * 9 }));
  group.add(lavandaEmFaixa(roxas, vento));

  const lamina = new THREE.CircleGeometry(bacia.raio, 56).rotateX(-Math.PI / 2).translate(bacia.x, altoDaAgua, bacia.z);
  const jatos: Array<readonly [number, number]> = [];
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + Math.PI / 12; if (Math.sin(a) > 0.8) continue; jatos.push([bacia.x + Math.cos(a) * 4.9, bacia.z + Math.sin(a) * 4.9]); }

  return {
    group, lamina, jatos, palmeiras, reflexos: [escultura], reflexosDePerto: [terminal, ...bandeiras.map((b) => b.group)],
    update(dt, zDoCarro) { if (zDoCarro < 200) for (const b of bandeiras) b.update(dt); cancela.update(dt, zDoCarro < 52); },
  };
}
