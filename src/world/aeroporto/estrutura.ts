import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { por } from '../moveisDaBoutique';
import { quina } from '../lojaDeRoupas';
import { granito } from '../texturasDeCasa';
import { caixa, comTextura, haste, juntas, pronta, telaAcesa, vidro } from './kit';
import { ceuDoAeroporto, painelDeAluminio, placaAmarela, ripado, type DizeresDaPlaca } from './texturasDoAeroporto';

/**
 * ================================================ A ESTRUTURA DO TERMINAL
 *
 * As paredes altas são só as do fundo (`−X` e `−Z`), as que a câmera vê de frente: rodapé
 * de granito, ripado de madeira, a testeira de alumínio com o filete de luz e, em cima, a
 * fita de VIDRO com o céu passando atrás. Do lado da câmera é mureta de vidro.
 */

export const PAREDE = { alto: 7.2, ripado: 3.35, vidro: 3.95, topo: 6.85 } as const;

/** a parede do fundo, `comprimento` em X, a face em `z = 0` olhando para `+Z`; `vaos` são furos no ripado (portas) */
export function paredeDoTerminal(comprimento: number, vaos: ReadonlyArray<{ x: number; l: number; a: number }> = []): THREE.Group {
  const g = new THREE.Group();
  const meia = comprimento / 2;
  const madeira = ripado(), aluminio = painelDeAluminio(), pedra = granito();
  const posta = (geo: THREE.BufferGeometry, mapa: THREE.Texture, cor: number, x: number, y: number, z: number): void => {
    const m = comTextura(geo, mapa, cor); m.position.set(x, y, z); g.add(m);
  };
  // os panos do ripado entre um vão e outro (e em cima de cada vão)
  const cortes = [...vaos].sort((a, b) => a.x - b.x);
  let x = -meia;
  const pano = (a: number, b: number, y0: number, y1: number): void => {
    if (b - a < 0.02 || y1 - y0 < 0.02) return;
    // a ripa corre em pé: o desenho do ripado é vertical, e o UV vai na mão (metros, `v` na altura)
    const geo = new THREE.PlaneGeometry(b - a, y1 - y0);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, a + uv.getX(i) * (b - a), y0 + uv.getY(i) * (y1 - y0));
    por(g, geo, toon(P.aeroRipado, { mapa: madeira }), (a + b) / 2, (y0 + y1) / 2, 0);
    if (y0 < 0.4) posta(quina(b - a, 0.32, 0.09, 0.012), pedra, P.aeroGranitoEscuro, (a + b) / 2, 0.16, 0.02);
  };
  for (const v of cortes) {
    pano(x, v.x - v.l / 2, 0, PAREDE.ripado);
    pano(v.x - v.l / 2, v.x + v.l / 2, v.a, PAREDE.ripado);
    x = v.x + v.l / 2;
  }
  pano(x, meia, 0, PAREDE.ripado);
  // o corpo atrás do ripado (o topo e a espessura vistos de cima)
  por(g, new THREE.BoxGeometry(comprimento, 0.12, 0.3), P.aeroAco, 0, PAREDE.alto + 0.02, -0.16);
  // a testeira de alumínio, com o filete de luz embaixo
  posta(new THREE.BoxGeometry(comprimento, PAREDE.vidro - PAREDE.ripado, 0.22), aluminio, P.aeroAluminio, 0, (PAREDE.vidro + PAREDE.ripado) / 2, 0.02);
  const luz = por(g, new THREE.BoxGeometry(comprimento - 0.1, 0.05, 0.05), toon(0xfff3d6, { glow: 0.9 }), 0, PAREDE.ripado - 0.015, 0.09);
  luz.userData.semSombra = true;
  // o céu atrás do vidro, e o vidro
  const ceu = ceuDoAeroporto();
  const largo = por(g, new THREE.PlaneGeometry(comprimento, PAREDE.topo - PAREDE.vidro + 0.3), telaAcesa(ceu), 0, (PAREDE.topo + PAREDE.vidro) / 2, -0.55);
  const uvCeu = largo.geometry.attributes.uv;
  for (let i = 0; i < uvCeu.count; i++) uvCeu.setX(i, uvCeu.getX(i) * Math.min(1, comprimento / 44));
  largo.userData.semSombra = true;
  const v = por(g, new THREE.PlaneGeometry(comprimento, PAREDE.topo - PAREDE.vidro), vidro(P.aeroVidro, 0.2), 0, (PAREDE.topo + PAREDE.vidro) / 2, -0.06);
  v.userData.semSombra = true;
  // os montantes de aço: um a cada 2 m, o do módulo de 4 m mais grosso, e a travessa do meio
  const n = Math.round(comprimento / 2);
  for (let i = 0; i <= n; i++) {
    const mx = Math.min(meia - 0.05, Math.max(-meia + 0.05, -meia + i * comprimento / n));
    const forte = i % 2 === 0;
    por(g, new THREE.BoxGeometry(forte ? 0.14 : 0.07, PAREDE.topo - PAREDE.vidro + 0.02, forte ? 0.2 : 0.1), P.aeroAco, mx, (PAREDE.topo + PAREDE.vidro) / 2, 0);
  }
  por(g, new THREE.BoxGeometry(comprimento, 0.055, 0.09), P.aeroAco, 0, PAREDE.vidro + 1.45, 0.003);
  // a viga de cima: três frisos
  por(g, new THREE.BoxGeometry(comprimento, 0.36, 0.3), P.aeroAco, 0, PAREDE.topo + 0.17, 0.02);
  por(g, new THREE.BoxGeometry(comprimento - 0.02, 0.07, 0.36), P.aeroAluminio, 0, PAREDE.topo + 0.05, 0.02);
  return pronta(g, 'parede-do-terminal');
}

/**
 * A COLUNA-ÁRVORE: o tronco de aço branco que se abre em galhos até a cobertura (o
 * terminal novo de Guarulhos é cheio delas). Mora rente às paredes do fundo.
 */
export function colunaArvore(alto = 7.3): THREE.Group {
  const g = new THREE.Group();
  const no = 3.7;
  const entre = (a: THREE.Vector3, b: THREE.Vector3, r1: number, r2: number): void => {
    const d = new THREE.Vector3().subVectors(b, a);
    const m = por(g, new THREE.CylinderGeometry(r2, r1, d.length(), 10), P.aeroAco);
    m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  };
  haste(g, P.aeroGranitoEscuro, 0.4, 0.16, 0, 0, 0, 24, 0.36);
  haste(g, P.aeroAluminio, 0.3, 0.08, 0, 0.16, 0, 24, 0.26);
  haste(g, P.aeroAco, 0.21, no - 0.2, 0, 0.2, 0, 18, 0.165);
  haste(g, P.aeroAluminio, 0.2, 0.12, 0, no - 0.14, 0, 18);
  por(g, new THREE.SphereGeometry(0.22, 16, 12), P.aeroAco, 0, no + 0.05, 0);
  const pontas = 6;
  for (let i = 0; i < pontas; i++) {
    const a = i * Math.PI * 2 / pontas + 0.26;
    const meio = new THREE.Vector3(Math.cos(a) * 0.72, no + 1.75, Math.sin(a) * 0.72);
    entre(new THREE.Vector3(0, no + 0.05, 0), meio, 0.095, 0.075);
    por(g, new THREE.SphereGeometry(0.095, 10, 8), P.aeroAluminio, meio.x, meio.y, meio.z);
    for (const d of [-0.34, 0.34]) entre(meio, new THREE.Vector3(Math.cos(a + d) * 1.5, alto, Math.sin(a + d) * 1.5), 0.062, 0.045);
  }
  const anel = por(g, new THREE.TorusGeometry(1.5, 0.05, 8, 40), P.aeroAco, 0, alto, 0);
  anel.rotation.x = Math.PI / 2;
  const anel2 = por(g, new THREE.TorusGeometry(0.72, 0.03, 8, 30), P.aeroAluminio, 0, no + 1.75, 0);
  anel2.rotation.x = Math.PI / 2;
  return pronta(g, 'coluna-arvore');
}

/** a mureta do lado da câmera: a base de alumínio, o vidro baixo e o corrimão (`comprimento` em X) */
export function muretaDeVidro(comprimento: number): THREE.Group {
  const g = new THREE.Group();
  const b = comTextura(new THREE.BoxGeometry(comprimento, 0.34, 0.2), painelDeAluminio(), P.aeroAluminio);
  b.position.y = 0.17; g.add(b);
  por(g, new THREE.BoxGeometry(comprimento, 0.04, 0.26), P.aeroAco, 0, 0.355, 0);
  const v = por(g, new THREE.PlaneGeometry(comprimento - 0.1, 0.5), vidro(P.aeroVidro, 0.2), 0, 0.63, 0);
  v.userData.semSombra = true;
  const n = Math.max(1, Math.round(comprimento / 2));
  for (let i = 0; i <= n; i++) por(g, new THREE.BoxGeometry(0.05, 0.54, 0.06), P.aeroAco, -comprimento / 2 + 0.05 + i * (comprimento - 0.1) / n, 0.64, 0);
  const c = por(g, new THREE.CylinderGeometry(0.035, 0.035, comprimento, 10), P.inox, 0, 0.92, 0);
  c.rotation.z = Math.PI / 2;
  return pronta(g, 'mureta-de-vidro');
}

/**
 * A PORTA AUTOMÁTICA da entrada: o pórtico de aço com a placa amarela dos dois lados e
 * duas folhas de vidro que correm quando alguém chega (`abrir`, 0 a 1). Vão de 3 m.
 */
export class PortaAutomatica {
  readonly group = new THREE.Group();
  static readonly VAO = 3;
  private readonly folhas: THREE.Group[] = [];
  private k = 0;
  alvo = 0;
  constructor(dizeres: DizeresDaPlaca, dizeresDeFora: DizeresDaPlaca = dizeres) {
    const g = this.group;
    const meia = PortaAutomatica.VAO / 2;
    for (const s of [-1, 1]) {
      por(g, caixa(0.18, 2.62, 0.3, 0.03), P.aeroAco, s * (meia + 1.5), 1.31, 0);
      por(g, caixa(0.1, 2.6, 0.24, 0.02), P.aeroAco, s * (meia + 0.05), 1.3, 0);
      const fixo = por(g, new THREE.PlaneGeometry(1.4, 2.4), vidro(P.aeroVidro, 0.2), s * (meia + 0.78), 1.25, -0.07);
      fixo.userData.semSombra = true;
      por(g, new THREE.BoxGeometry(1.42, 0.09, 0.09), P.aeroAluminio, s * (meia + 0.78), 0.05, -0.07);
    }
    por(g, caixa(6.3, 0.5, 0.42, 0.05, 3), P.aeroAco, 0, 2.78, 0);
    por(g, new THREE.BoxGeometry(6.2, 0.04, 0.46), P.aeroMarca, 0, 2.55, 0);
    por(g, new THREE.PlaneGeometry(3.4, 0.36), telaAcesa(placaAmarela(dizeresDeFora, 3.4 / 0.36)), 0, 2.79, 0.216);
    const dentro = por(g, new THREE.PlaneGeometry(3.4, 0.36), telaAcesa(placaAmarela(dizeres, 3.4 / 0.36)), 0, 2.79, -0.216);
    dentro.rotation.y = Math.PI;
    por(g, caixa(0.24, 0.09, 0.1, 0.03), P.aeroGrafite, 0, 2.5, 0.2);
    // o trilho no chão
    por(g, new THREE.BoxGeometry(PortaAutomatica.VAO * 2 - 0.2, 0.012, 0.16), P.aeroAluminio, 0, 0.006, 0.02);
    pronta(g, 'porta-automatica');
    for (const s of [-1, 1]) {
      const f = new THREE.Group();
      f.name = s < 0 ? 'folha-esquerda' : 'folha-direita';
      const vid = por(f, new THREE.PlaneGeometry(meia - 0.06, 2.36), vidro(P.aeroVidro, 0.2), 0, 1.24, 0);
      vid.userData.semSombra = true;
      const aro = [new THREE.BoxGeometry(meia, 0.1, 0.05).translate(0, 0.07, 0), new THREE.BoxGeometry(meia, 0.08, 0.05).translate(0, 2.42, 0),
        new THREE.BoxGeometry(0.06, 2.4, 0.05).translate(-meia / 2 + 0.03, 1.24, 0), new THREE.BoxGeometry(0.06, 2.4, 0.05).translate(meia / 2 - 0.03, 1.24, 0)];
      por(f, juntas(aro), P.aeroAluminio);
      // a faixa de aviso na altura dos olhos: bolinhas da marca
      for (let i = 0; i < 9; i++) por(f, new THREE.CylinderGeometry(0.022, 0.022, 0.012, 10).rotateX(Math.PI / 2), P.aeroMarca, -meia / 2 + 0.17 + i * 0.145, 1.35, 0);
      f.position.z = 0.03;
      g.add(f);
      this.folhas.push(f);
    }
    this.por(0);
  }
  private por(k: number): void {
    const meia = PortaAutomatica.VAO / 2;
    this.folhas.forEach((f, i) => { const s = i ? 1 : -1; f.position.x = s * (meia / 2 + k * (meia - 0.12)); });
  }
  update(dt: number): void {
    const antes = this.k;
    this.k += Math.sign(this.alvo - this.k) * Math.min(Math.abs(this.alvo - this.k), dt * 1.7);
    if (antes !== this.k) this.por(this.k * this.k * (3 - 2 * this.k));
  }
}

/** a PLACA de orientação em pé: dois postes finos e a amarela com a mesma arte dos dois lados */
export function placaEmPe(d: DizeresDaPlaca, largura = 2.6, alto = 2.55): THREE.Group {
  const g = new THREE.Group();
  const a = 0.5;
  for (const s of [-1, 1]) {
    haste(g, P.aeroGrafite, 0.035, alto + 0.05, s * (largura / 2 - 0.18), 0, 0, 10);
    haste(g, P.aeroGrafite, 0.15, 0.03, s * (largura / 2 - 0.18), 0, 0, 16, 0.13);
  }
  por(g, caixa(largura + 0.08, a + 0.08, 0.1, 0.03, 2), P.aeroGrafite, 0, alto - a / 2, 0);
  const arte = telaAcesa(placaAmarela(d, largura / a));
  por(g, new THREE.PlaneGeometry(largura, a), arte, 0, alto - a / 2, 0.053);
  por(g, new THREE.PlaneGeometry(largura, a), arte, 0, alto - a / 2, -0.053).rotation.y = Math.PI;
  return pronta(g, 'placa-em-pe');
}

/** a placa presa na parede (a face em `z = 0`) */
export function placaDeParede(d: DizeresDaPlaca, largura: number, a = 0.52): THREE.Group {
  const g = new THREE.Group();
  por(g, caixa(largura + 0.08, a + 0.08, 0.12, 0.03, 2), P.aeroGrafite, 0, 0, 0.06);
  por(g, new THREE.PlaneGeometry(largura, a), telaAcesa(placaAmarela(d, largura / a)), 0, 0, 0.123);
  return pronta(g, 'placa-de-parede');
}
