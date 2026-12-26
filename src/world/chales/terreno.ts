import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { toon } from '../../core/materials';
import { AguaDoRio, mapaDoRio, type Obstaculo } from '../../core/aguaDoRio';
import { novaTextura, sorteio, tapeteDeGrama } from '../texturasDeChao';
import type { Distancia } from '../caminhos';
import { BARRANCO, COMPRIMENTO_DO_RIO, S, alturaDaMargem, arcoDaBarragem, nivel, noRio, type PontoDoRio } from './planta';

/**
 * O CHÃO DOS CHALÉS: a grama plana dos dois lados do rio, o BARRANCO que desce até a água e a malha da água.
 *
 * O chão plano são dois polígonos (um por margem) que param onde o barranco começa; o barranco é uma fita costurada
 * pelo rio, com a cor nos vértices: a grama de cima, a terra, a areia de rio e a areia molhada. As três coisas usam a
 * mesma grama (o mesmo azulejo, em metros do mundo), e a emenda não se vê.
 */

/** até onde o rio é desenhado (em `s`) e até onde o mapa da água vai para cada lado */
export const S0 = S.cachoeira - 0.6;
export const S1 = COMPRIMENTO_DO_RIO - 2;
export const LADO_DO_MAPA = 8.6;
const LONGE = 150;
/** as bicas da barragem (o mesmo que `BICAS`, que mora na peça): [lado, meia largura] */
const BICAS_EM: ReadonlyArray<readonly [number, number]> = [[-3.6, 0.75], [0.4, 1.15], [4.5, 0.7]];

/** o LEITO: seixo rolado de todo tamanho, cinza, ocre e esverdeado, com a areia entre um e outro */
export function seixosDoLeito(lado = 2.6): THREE.CanvasTexture {
  return novaTextura('leito-do-rio', lado, (c, s) => {
    const rnd = sorteio(5512), k = new THREE.Color();
    const css = (hex: number, luz = 0): string => { k.set(hex).offsetHSL(0, 0, luz); return `#${k.getHexString()}`; };
    c.fillStyle = css(P.margemMolhada, 0.05); c.fillRect(0, 0, s, s);
    const tons = [P.seixoClaro, P.seixoMeio, P.seixoEscuro, P.margemAreia, P.leitoFundo, P.chalePedra, P.margemTerra, P.seixoMeio];
    for (let i = 0; i < 250; i++) {
      const grande = i > 150, x = rnd() * s, y = rnd() * s, r = (grande ? 20 + rnd() * 20 : 8 + rnd() * 10) * (s / 512), achata = 0.62 + rnd() * 0.33, giro = rnd() * 3.14, tom = tons[Math.floor(rnd() * tons.length)], luz = (rnd() - 0.5) * 0.2;
      for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) {
        if (x + dx < -40 || x + dx > s + 40 || y + dy < -40 || y + dy > s + 40) continue;
        c.save(); c.translate(x + dx, y + dy); c.rotate(giro);
        c.fillStyle = 'rgba(70,60,45,0.38)'; c.beginPath(); c.ellipse(r * 0.1, r * 0.16, r * 1.05, r * achata * 1.08, 0, 0, 7); c.fill();
        c.fillStyle = css(tom, luz); c.beginPath(); c.ellipse(0, 0, r, r * achata, 0, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.ellipse(-r * 0.22, -r * achata * 0.3, r * 0.52, r * achata * 0.34, 0, 0, 7); c.fill();
        c.restore();
      }
    }
  }, 512);
}

/** a borda do rio a `fora` metros da água, de cima a baixo, num lado (`+1` é o `+l`) */
function beirada(lado: 1 | -1, fora: number, passo: number): Array<{ x: number; z: number }> {
  const lista: Array<{ x: number; z: number }> = [], p: PontoDoRio = noRio(0);
  for (let s = 0; s <= S1; s += passo) { noRio(s, p); const l = lado * (p.meia + fora); lista.push({ x: p.x + p.nx * l, z: p.z + p.nz * l }); }
  return lista;
}

/** o chão PLANO: a grama de cada margem, parando no alto do barranco */
export function gramadoDasMargens(): THREE.Mesh {
  const formas: THREE.Shape[] = [];
  for (const lado of [1, -1] as const) {
    const b = beirada(lado, BARRANCO, 0.5), f = new THREE.Shape();
    // (o polígono é desenhado em `(x, −z)`: a malha é deitada depois)
    f.moveTo(b[0].x, -b[0].z);
    for (const q of b) f.lineTo(q.x, -q.z);
    const fim = b[b.length - 1], c = lado * LONGE;
    f.lineTo(fim.x, -LONGE); f.lineTo(c, -LONGE); f.lineTo(c, LONGE); f.lineTo(b[0].x, LONGE);
    f.closePath(); formas.push(f);
  }
  // (o pedaço atrás da nascente, que os dois polígonos deixam aberto)
  const n = noRio(0), tras = new THREE.Shape(); tras.moveTo(n.x - 7, -n.z); tras.lineTo(n.x + 7, -n.z); tras.lineTo(n.x + 7, LONGE); tras.lineTo(n.x - 7, LONGE); tras.closePath(); formas.push(tras);
  const geo = new THREE.ShapeGeometry(formas).rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, toon(P.gramaDaSerra, { mapa: tapeteDeGrama(9) }));
  m.position.y = -0.006; m.receiveShadow = true; m.userData.chaoDaCena = true;
  return m;
}

/** o BARRANCO das duas margens numa malha: da grama à areia molhada, e o leito por baixo da água */
export function barranco(): THREE.Mesh {
  const foras = [-1.7, -0.7, -0.22, 0, 0.16, 0.36, 0.62, 0.92, 1.26, 1.62, 2.02, BARRANCO], n = foras.length, passo = 0.5;
  const pos: number[] = [], cor: number[] = [], uv: number[] = [], idx: number[] = [], k = new THREE.Color();
  const grama = new THREE.Color(P.gramaDaSerra), terra = new THREE.Color(P.margemTerra), areia = new THREE.Color(P.margemAreia), molhada = new THREE.Color(P.margemMolhada), fundo = new THREE.Color(P.leitoFundo);
  const p: PontoDoRio = noRio(0);
  const ruido = (a: number, b: number): number => Math.sin(a * 1.3 + b * 4.1) * 0.5 + Math.sin(a * 0.47 + 1.7 + b) * 0.35 + Math.sin(a * 3.1 + b * 7) * 0.15;
  let base = 0;
  for (const lado of [1, -1] as const) {
    const filas = Math.floor(S1 / passo) + 1;
    for (let i = 0; i < filas; i++) {
      const s = i * passo;
      noRio(s, p);
      for (let j = 0; j < n; j++) {
        const f = foras[j], torto = f > 0.1 && f < BARRANCO ? ruido(s, lado) * 0.1 : 0, l = lado * (p.meia + f + torto), x = p.x + p.nx * l, z = p.z + p.nz * l;
        const y = j === n - 1 ? -0.006 : alturaDaMargem(s, f + torto);
        pos.push(x, y, z); uv.push(x, -z);
        // a grama desce até uns 90 cm da água, mais num lugar e menos no outro
        const ate = f + ruido(s * 0.8, lado * 2) * 0.32;
        if (ate > 1.05) k.copy(grama); else if (ate > 0.72) k.copy(terra).lerp(grama, 0.35); else if (ate > 0.4) k.copy(terra).lerp(areia, 0.45); else if (f > 0.12) k.copy(areia); else if (f > -0.4) k.copy(molhada); else k.copy(fundo);
        if (j === n - 1) k.copy(grama);
        cor.push(k.r, k.g, k.b);
      }
    }
    for (let i = 0; i < filas - 1; i++) for (let j = 0; j < n - 1; j++) {
      const a = base + i * n + j, b = a + 1, c = a + n, d = c + 1;
      if (lado > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
    }
    base += filas * n;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  // (o alto do barranco divide a normal do chão plano: sem isso a emenda pega outro degrau de luz)
  const nor = geo.getAttribute('normal') as THREE.BufferAttribute;
  for (let i = 0; i < nor.count; i++) if (i % n >= n - 2) nor.setXYZ(i, 0, 1, 0);
  const m = new THREE.Mesh(geo, toon(0xffffff, { mapa: tapeteDeGrama(9), corPorVertice: true }));
  m.receiveShadow = true;
  return m;
}

/** a malha da água: uma fita de `S0` a `S1`, com o quadro do rio em cada vértice; o degrau de nível é da barragem */
function fitaDaAgua(): THREE.BufferGeometry {
  const LADOS = 18, passo = 0.5, pos: number[] = [], rio: number[] = [], idx: number[] = [], filas = Math.floor((S1 - S0) / passo) + 1, p: PontoDoRio = noRio(0);
  for (let i = 0; i < filas; i++) {
    const s = S0 + i * passo;
    noRio(s, p);
    for (let j = 0; j <= LADOS; j++) { const l = (j / LADOS * 2 - 1) * (p.meia + 0.2); pos.push(p.x + p.nx * l, nivel(s, l), p.z + p.nz * l); rio.push(s, l, p.meia); }
  }
  for (let i = 0; i < filas - 1; i++) for (let j = 0; j < LADOS; j++) { const a = i * (LADOS + 1) + j, b = a + 1, c = a + LADOS + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('aRio', new THREE.Float32BufferAttribute(rio, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}

export interface RioPronto { agua: AguaDoRio; malha: THREE.Mesh }
/** a água do rio inteira; `obstaculos` é tudo o que fura a superfície (`miniatura`: a maquete da sala dos destinos, com a fita dela) */
export function rioDosChales(obstaculos: readonly Obstaculo[], miniatura?: { escala: number; fita: THREE.BufferGeometry; /** o desenho da água maior que o de verdade (a fita já vem com o `aRio` multiplicado por ela): de longe, fio miúdo vira chiado */ calma: number }): RioPronto {
  const mapa = mapaDoRio({
    comprimento: COMPRIMENTO_DO_RIO, lado: LADO_DO_MAPA, obstaculos,
    corredeira: (s, l) => {
      const queda = 1 - THREE.MathUtils.smoothstep(s, S.cachoeira - 0.5, S.cachoeira + 4.6), centro = 1 - THREE.MathUtils.smoothstep(Math.abs(l), 2.6, 5.6);
      // (embaixo da barragem ela ferve só onde as bicas caem, abrindo em leque)
      const abaixo = s - S.barragem - arcoDaBarragem(l) - 1.0, bica = abaixo > -0.4 ? Math.max(0, ...BICAS_EM.map(([c, m]) => 1 - THREE.MathUtils.smoothstep(Math.abs(l - c), m + abaixo * 0.12, m + 0.55 + abaixo * 0.3))) : 0;
      const degrau = THREE.MathUtils.smoothstep(abaixo, -0.3, 0.2) * (1 - THREE.MathUtils.smoothstep(abaixo, 0.8, 4.4)) * (0.1 + bica * 0.5);
      const pedras = Math.exp(-(((s - S.pedras - 0.9) / 1.3) ** 2)) * 0.05;
      return Math.max(queda * (0.22 + centro * 0.52), degrau, pedras);
    },
  });
  const c = miniatura?.calma ?? 1;
  const agua = new AguaDoRio({
    comprimento: COMPRIMENTO_DO_RIO * c, lado: LADO_DO_MAPA * c, mapa, leito: seixosDoLeito(1), ladoDoLeito: miniatura ? 5.5 : 3.2, escala: miniatura?.escala,
    cores: { raso: P.rioRaso, meio: P.rioMeio, fundo: P.rioFundo, maisFundo: P.rioMaisFundo, crista: P.rioCrista, espuma: P.rioEspuma, ceu: P.rioCeu, mata: P.rioMata },
  });
  const malha = new THREE.Mesh(miniatura?.fita ?? fitaDaAgua(), agua.material);
  malha.receiveShadow = true; malha.name = 'agua-do-rio'; malha.userData.semSombra = true;
  return { agua, malha };
}

/** onde a trilha não pode encostar: o barranco (a conta de distância dos caminhos) */
export const longeDoRio = (d: Distancia, fora: (x: number, z: number) => number, folga = 0.25): Distancia => (x, z) => Math.max(d(x, z), BARRANCO + folga - fora(x, z));
