import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import type { WorldBuilder } from '../WorldBuilder';
import { fundir, fundirComoFundo } from '../fundir';
import { por, texturaDePlaca } from '../moveisDaBoutique';
import { asfalto, novaTextura, sorteio, tapeteDeGrama } from '../texturasDeChao';
import { AVIAO, aviaoBebito, cones, esteiraDoPorao, torreDeControle, trenzinhoDeMalas, TRENZINHO } from './aviaoBebito';
import { caixa, comTextura, impressa, juntas, pronta } from './kit';
import { mala, type DonoDaMala } from './malas';
import { geoAviaozinho } from './mobiliario';
import { letra, painelDeAluminio } from './texturasDoAeroporto';
import { suave } from '../../eventos/aeroporto/ajudantes';

/**
 * =============================================== O PÁTIO DOS AVIÕES
 *
 * Tudo que se vê pela vidraça da sala de embarque e pelas janelas do corredor: o concreto
 * em placas, as linhas amarelas, a pista ao longe, a cidade, a torre, os aviões, e o
 * trenzinho que leva as malas dos dois até a esteira do porão. O chão do pátio fica
 * `CHAO_DO_PATIO` abaixo do piso de quem olha (a soleira da porta do avião é a altura do piso).
 */
export const CHAO_DO_PATIO = -AVIAO.porta.soleira;

/** o horizonte: a mata baixa e os prédios de São Paulo num pano pintado que dá a volta por trás da pista */
function horizonte(): THREE.CanvasTexture {
  return texturaDePlaca('aero-horizonte', 2048, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h); const r = sorteio(77);
    for (const [cor, base, alto, n] of [['#b9d3df', 0.62, 0.5, 60], ['#9dbecd', 0.7, 0.42, 70]] as const) for (let i = 0; i < n; i++) { const x = r() * w, l = 14 + r() * 30, a = h * alto * (0.3 + r() * 0.7); c.fillStyle = cor; c.fillRect(x, h * base - a, l, h); if (r() < 0.25) c.fillRect(x + l / 2 - 1.5, h * base - a - 16, 3, 16); if (i % 2) { c.fillStyle = 'rgba(255,255,255,0.25)'; for (let y = h * base - a + 6; y < h * base; y += 9) c.fillRect(x + 4, y, l - 8, 2.5); } }
    for (const [cor, base, amp] of [['#8fbf9a', 0.7, 26], ['#74ad78', 0.8, 20]] as const) { c.fillStyle = cor; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * base - Math.abs(Math.sin(x * 0.019 * (base * 3)) * amp) - Math.abs(Math.sin(x * 0.11)) * 7); c.lineTo(w, h); c.fill(); }
  });
}

/** as manchas de borracha e de óleo, que o concreto do pátio tem */
function sujeiraDoPatio(): THREE.CanvasTexture {
  return novaTextura('aero-patio', 12, (c, s) => {
    const r = sorteio(91), px = s / 12; c.fillStyle = '#ffffff'; c.fillRect(0, 0, s, s);
    for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(60,70,80,${0.03 + r() * 0.05})`; c.fillRect(r() * s, r() * s, 2.5, 2.5); }
    for (let i = 0; i < 9; i++) { const x = s * (0.15 + r() * 0.7), y = s * (0.15 + r() * 0.7), t = px * (0.3 + r() * 0.8), g = c.createRadialGradient(x, y, 0, x, y, t); g.addColorStop(0, 'rgba(60,70,80,0.13)'); g.addColorStop(1, 'rgba(60,70,80,0)'); c.fillStyle = g; c.fillRect(x - t, y - t, t * 2, t * 2); }
    c.strokeStyle = 'rgba(60,72,84,0.34)'; c.lineWidth = px * 0.05; for (const k of [0, 0.5]) { c.beginPath(); c.moveTo(k * s, 0); c.lineTo(k * s, s); c.moveTo(0, k * s); c.lineTo(s, k * s); c.stroke(); }
  }, 1024);
}

export interface PlanoDoPatio {
  /** a linha da parede: o pátio começa ali e vai para `−Z` */
  z0: number;
  /** até onde o concreto vem para `+Z` (o corredor é cercado de pátio) */
  frente?: number;
  avioes: ReadonlyArray<{ x: number; z: number }>;
  /** a torre e o horizonte (a isométrica nunca os vê, mas as tomadas de cena sim) */
  torre?: { x: number; z: number };
}

export class PatioDosAvioes {
  readonly trem = new THREE.Group();
  readonly esteira: THREE.Group;
  readonly malas: Record<DonoDaMala, THREE.Group>;
  private readonly voador = new THREE.Group();
  private relogio = 0;
  /** o avião dos dois é o primeiro da lista */
  constructor(w: WorldBuilder, private readonly plano: PlanoDoPatio) {
    const Y = CHAO_DO_PATIO, z0 = plano.z0, f = plano.frente ?? z0;
    const chao = (l: number, z1: number, z2: number, cor: number, mapa: THREE.Texture, lado: number): void => {
      const g = new THREE.PlaneGeometry(l, z1 - z2).rotateX(-Math.PI / 2), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / lado, p.getZ(i) / lado);
      const t = mapa.clone(); t.repeat.set(1, 1); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
      const m = new THREE.Mesh(g, toon(cor, { mapa: t })); m.position.set(0, Y, (z1 + z2) / 2); m.receiveShadow = true; w.root.add(m);
    };
    chao(190, f, z0 - 56, P.concrete, sujeiraDoPatio(), 12); chao(190, z0 - 56, z0 - 68, P.grass, tapeteDeGrama(9), 9); chao(190, z0 - 68, z0 - 80, P.aeroAsfalto, asfalto(), 3); chao(190, z0 - 80, z0 - 112, P.grass, tapeteDeGrama(9), 9);
    // as linhas: a de cada vaga, a de rolagem, a caixa vermelha e a pista
    const pinta = (geos: THREE.BufferGeometry[], cor: number): void => { const m = new THREE.Mesh(juntas(geos), toon(cor, { decal: true })); m.position.y = Y + 0.012; m.renderOrder = 1; m.receiveShadow = true; w.root.add(m); };
    const tira = (x: number, z: number, l: number, p: number): THREE.BufferGeometry => new THREE.PlaneGeometry(l, p).rotateX(-Math.PI / 2).translate(x, 0, z);
    const am: THREE.BufferGeometry[] = [tira(0, z0 - 48, 190, 0.3)], ve: THREE.BufferGeometry[] = [], br: THREE.BufferGeometry[] = [tira(0, z0 - 68.7, 190, 0.35), tira(0, z0 - 79.3, 190, 0.35)];
    for (const a of plano.avioes) { am.push(tira(a.x, (a.z - 1 + z0 - 48) / 2, 0.24, a.z - 1 - z0 + 48), tira(a.x, a.z - 3.6, 1.7, 0.24)); const L = 14.2, z1 = a.z + 1.6, z2 = a.z - 29; ve.push(tira(a.x, z1, L * 2, 0.16), tira(a.x - L, (z1 + z2) / 2, 0.16, z1 - z2), tira(a.x + L, (z1 + z2) / 2, 0.16, z1 - z2)); }
    for (let x = -90; x < 92; x += 6) br.push(tira(x, z0 - 74, 3, 0.3)); for (let i = 0; i < 8; i++) br.push(tira(-52, z0 - 70 - i * 1.15, 7, 0.55), tira(52, z0 - 70 - i * 1.15, 7, 0.55));
    pinta(am, P.aeroPlaca); pinta(ve, P.aeroCoral); pinta(br, P.aeroTaxi);
    // os aviões
    for (const a of plano.avioes) w.add(fundir(w.place(aviaoBebito(), a.x, Y, a.z)));
    const eu = plano.avioes[0], miudeza = new THREE.Group();
    const lugares: Array<[number, number]> = []; for (const a of plano.avioes) lugares.push([a.x - 12.6, a.z - 13.5], [a.x + 12.6, a.z - 13.5], [a.x, a.z + 1.1], [a.x - 4.9, a.z - 5.6], [a.x - 1.4, a.z - 27.6], [a.x + 1.4, a.z - 27.6]); miudeza.add(cones(lugares)); 
    const outro = trenzinhoDeMalas(2); outro.position.set(eu.x + 21, 0, z0 - 41); outro.rotation.y = 1.45; miudeza.add(outro);
    miudeza.position.y = Y; w.add(fundirComoFundo(miudeza));
    if (plano.torre) {
      const t = torreDeControle(); w.add(fundirComoFundo(w.place(t, plano.torre.x, Y, plano.torre.z)));
      const mat = toon(0xffffff, { mapa: horizonte(), doubleSide: true, glow: 0.22 }); mat.alphaTest = 0.5; const pano = new THREE.Mesh(new THREE.PlaneGeometry(230, 24), mat); pano.position.set(0, Y + 8, z0 - 112); pano.userData.semSombra = true; w.add(pano);
    }
    // o trenzinho e a esteira do porão, com as malas dos dois no primeiro vagão
    const T = this.trilho; this.esteira = esteiraDoPorao(); w.add(fundir(w.place(this.esteira, T.esteira.x, Y, T.esteira.z, Math.PI / 2)));
    const trem = fundir(trenzinhoDeMalas(3)); this.trem.add(trem); this.trem.position.set(T.x, Y, T.para); w.add(this.trem);
    const nova = (d: DonoDaMala): THREE.Group => { const m = fundir(mala(d)); w.add(m); return m; }; this.malas = { ari: nova('ari'), renan: nova('renan') };
    // o avião que decola lá longe, de tempos em tempos
    const { corpo, detalhe } = geoAviaozinho(9); por(this.voador, corpo, P.aeroAco); por(this.voador, detalhe, P.aeroCoral); this.voador.visible = false; w.add(this.voador); this.voador.traverse((o) => { o.castShadow = false; });
    this.arrumar(0);
  }
  /** por onde o trenzinho vem e onde ele para (a esteira do porão, atrás da asa direita) */
  get trilho(): { x: number; vem: number; para: number; esteira: { x: number; z: number } } {
    const a = this.plano.avioes[0], z = a.z - 17.2; return { x: a.x + 8.2, vem: z - 34, para: z - TRENZINHO.vagao - 0.1, esteira: { x: a.x + 4.25, z } };
  }
  /**
   * A HISTÓRIA DAS MALAS, de 0 a 3: 0 no vagão; de 0 a 1 o trem chega; de 1 a 2 a do Ari vai para a esteira e sobe;
   * de 1,5 a 2,5 a do Renan; passando disso as duas estão no porão.
   */
  arrumar(t: number): void {
    const T = this.trilho, Y = CHAO_DO_PATIO, k = suave(Math.min(1, t)); this.trem.position.z = T.vem + (T.para - T.vem) * (t >= 1 ? 1 : k * k * (3 - 2 * k));
    for (const [d, i] of [['ari', 0], ['renan', 1]] as const) {
      const m = this.malas[d], u = Math.min(1, Math.max(0, t - 1 - i * 0.5)); m.rotation.order = 'YXZ';
      const noVagao = new THREE.Vector3(T.x - 0.27 + 0.0, Y + TRENZINHO.altoDaPrancha, this.trem.position.z + TRENZINHO.vagao - 0.42 + i * 0.84);
      const pe = new THREE.Vector3(T.esteira.x + 2.35, Y + 0.6, T.esteira.z), topo = new THREE.Vector3(T.esteira.x - 2.55, Y + 2.42, T.esteira.z);
      if (u <= 0) { m.position.copy(noVagao); m.rotation.set(0, Math.PI / 2, 0); m.visible = true; }
      else if (u < 0.3) { const q = suave(u / 0.3); m.position.lerpVectors(noVagao, pe, q); m.position.y += Math.sin(q * Math.PI) * 0.7; m.rotation.set(-Math.PI / 2 * q - 0.0, Math.PI / 2, 0); }
      else { const q = (u - 0.3) / 0.7; m.position.lerpVectors(pe, topo, q); m.rotation.set(-Math.PI / 2 + 0.36, Math.PI / 2, 0); m.visible = q < 0.985; }
    }
  }
  /** `decolando`: só nas tomadas em que se vê o céu */
  update(dt: number, decolando: boolean): void {
    this.relogio += dt; const c = (this.relogio % 16) / 9, z = this.plano.z0 - 74; this.voador.visible = decolando && c < 1;
    if (this.voador.visible) { const x = -80 + 170 * c * c * 0.5 + 60 * c, sobe = Math.max(0, c - 0.42); this.voador.position.set(x, CHAO_DO_PATIO + 1.6 + sobe * sobe * 70, z); this.voador.rotation.set(0, Math.PI / 2, 0); this.voador.rotation.order = 'YXZ'; this.voador.rotation.x = -Math.min(0.3, sobe * 1.4); }
  }
}

/**
 * O EMBASAMENTO do terminal: o andar de baixo, visto do pátio — a chapa de alumínio, as portas de enrolar das
 * docas numeradas, as janelinhas da sala das malas e a faixa petróleo. O topo é o piso da sala (`y = 0`).
 */
export function embasamento(l: number, p: number): THREE.Group {
  const g = new THREE.Group(), a = -CHAO_DO_PATIO; const chapa = painelDeAluminio();
  const c = comTextura(new THREE.BoxGeometry(l, a - 0.03, p), chapa, P.aeroAluminio); c.position.y = -a / 2 - 0.015; g.add(c);
  por(g, new THREE.BoxGeometry(l + 0.16, 0.3, p + 0.16), P.aeroMarca, 0, -0.19, 0); por(g, new THREE.BoxGeometry(l + 0.18, 0.07, p + 0.18), P.aeroCoral, 0, -0.4, 0); por(g, new THREE.BoxGeometry(l + 0.1, 0.34, p + 0.1), P.aeroGrafite, 0, -a + 0.17, 0);
  const porta = (x: number, z: number, giro: number, n: number): void => {
    const d = new THREE.Group(); d.position.set(x, -a, z); d.rotation.y = giro; g.add(d); por(d, new THREE.BoxGeometry(2.5, 1.95, 0.1), P.aeroGrafite, 0, 0.98, 0.0); por(d, new THREE.BoxGeometry(2.24, 1.78, 0.12), n % 3 ? P.aeroAco : P.aeroPlaca, 0, 0.92, 0.02);
    for (let i = 0; i < 8; i++) por(d, new THREE.BoxGeometry(2.2, 0.03, 0.18), P.aeroAluminio, 0, 0.18 + i * 0.22, 0.005); for (const s of [-1, 1]) { por(d, caixa(0.16, 0.7, 0.2, 0.04, 1), P.aeroPlaca, s * 1.42, 0.35, 0.08); por(d, new THREE.BoxGeometry(0.17, 0.12, 0.21), P.aeroPreto, s * 1.42, 0.42, 0.08); }
    impressa(d, texturaDePlaca(`aero-doca:${n}`, 128, 128, (k, w, h) => { k.fillStyle = '#0f6e84'; k.fillRect(0, 0, w, h); k.fillStyle = '#ffffff'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = letra(92, 900); k.fillText(String(n), w / 2, h / 2 + 6); }), 0.42, 0.42, -1.75, 1.45, 0.02);
  };
  let n = 1; for (let x = -l / 2 + 3.4; x < l / 2 - 2; x += 5.4) porta(x, p / 2 + 0.03, 0, n++); for (let z = p / 2 - 3.4; z > -p / 2 + 2; z -= 5.4) porta(l / 2 + 0.03, z, Math.PI / 2, n++);
  return pronta(g, 'embasamento-do-terminal');
}
