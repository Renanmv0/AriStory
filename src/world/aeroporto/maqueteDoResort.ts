import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ARI, RENAN } from '../../characters/cast';
import { brilhoEmLote, feixeDeLuz, luzNoChao, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { mancha } from '../caminhos';
import { FumacaDeChamine, coracao } from '../chales/construcao';
import { peixeParado } from '../chales/peixes';
import {
  BARRAGEM, BARRANCO, CASA, CHALES, EIXO_DA_BARRAGEM, EIXO_DA_PONTE, LUGARES, PEDRAS_DE_PULAR, PONTE, RODA_DA_SORTE, RODA_DA_VOVO, daVovo, S, VIP, alturaDoTerreno, arcoDaBarragem, arcoDaPonte, doRio, doVip, naAgua, nivel, noRio,
} from '../chales/planta';
import { placaDoNome } from '../chales/nome';
import { rioDosChales } from '../chales/terreno';
import { LAMPIOES, TRILHA } from '../chales/trilhas';
import { fundir, juntarCores } from '../fundir';
import { Lote } from '../lojaDeRoupas';
import { hex, por, texturaDePlaca, torneado, tubo } from '../moveisDaBoutique';
import { sorteio } from '../texturasDeChao';
import { aguaQueCai, type AguaDoRio } from '../../core/aguaDoRio';

/**
 * =============================================== A ILHINHA DO DESTINO
 *
 * A maquete do resort no meio da sala dos destinos: o condomínio inteiro num pedaço de chão que FLUTUA em cima de um
 * pedestal, embrulhado em nuvem até os dois assoprarem.
 *
 * Ela é o lugar DE VERDADE: o rio, a margem, as trilhas, a ponte e o lugar de cada chalé saem da mesma planta dos chalés
 * (`world/chales/planta.ts`), e a água é o mesmo shader do rio, encolhido. As casas é que são de brinquedo.
 *
 * Tudo o que mora na ilha está em METROS DO RESORT, dentro do grupo `mundo`, que encolhe. `ponto(x, y, z)` leva de lá para
 * a sala (é por onde a câmera segue o rio).
 */
export const ILHA = { raio: 1.62, topo: 1.06, /** o chão que se bloqueia em volta */ colisor: 1.72, /** o meio da ilha, no resort */ cx: 0.4, cz: -1.2, /** o raio, em metros do resort */ alcance: 35.2 } as const;
const K = ILHA.raio / ILHA.alcance;
/** a margem e a água são mais fundas que de verdade: nesta medida 40 cm não fazem beira */
const FUNDO = 2.4;
/** o alto do penhasco de onde a cachoeira cai */
const PENHASCO = 7;
/** o desenho da correnteza, maior que no rio de verdade */
const CALMA = 0.55;

const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
const C = (h: number): THREE.Color => new THREE.Color(h);
const suave = THREE.MathUtils.smoothstep;
const raioEm = (x: number, z: number): number => Math.hypot(x - ILHA.cx, z - ILHA.cz);
/** quanto (x, z) é penhasco: atrás da cachoeira, de um lado ao outro do rio */
const penhasco = (x: number, z: number): number => (1 - suave(z, -34.2, -32.9)) * (1 - suave(Math.abs(x - 3), 8.5, 17));
/** a serra na beira do fundo (`−X` e `−Z`, longe da câmera) */
const serra = (x: number, z: number): number => {
  const r = raioEm(x, z), a = Math.atan2(z - ILHA.cz, x - ILHA.cx), fundo = suave(Math.cos(a + 2.45), -0.05, 0.6);
  return suave(r, 25.5, 33.5) * fundo * (4.6 + Math.sin(a * 5.3 + 1) * 1.7 + Math.sin(a * 11.1) * 0.9) * suave(Math.abs(x - 3.2), 5.5, 11);
};
/** a altura do chão da maquete, em metros do resort */
function altura(x: number, z: number): number {
  const base = alturaDoTerreno(x, z) * FUNDO, livre = Math.min(1, Math.max(0, TRILHA(x, z)) / 2) * Math.min(1, Math.max(0, doRio(x, z).fora - BARRANCO) / 3);
  const ondinha = (Math.sin(x * 0.36 + 1.2) * Math.cos(z * 0.31) + Math.sin(x * 0.17 - z * 0.23)) * 0.22 * livre, q = penhasco(x, z);
  const alto = PENHASCO + (doRio(x, z).fora < 0 ? -1.2 : Math.min(1.1, doRio(x, z).fora * 0.5));
  return base + ondinha + serra(x, z) * (1 - q) + (alto - base) * q;
}

// ================================================================== o chão

/** o chão pintado de uma vez: a grama em manchas, a areia da beira, as trilhas de terra e a sombra no pé de cada casa */
function chaoPintado(): THREE.CanvasTexture {
  return texturaDePlaca('maquete-chao', 1024, 1024, (c, w) => {
    const e = w / (ILHA.alcance * 2), px = (x: number): number => (x - ILHA.cx + ILHA.alcance) * e, pz = (z: number): number => (z - ILHA.cz + ILHA.alcance) * e, rnd = sorteio(4410);
    c.fillStyle = hex(P.gramaDaSerra); c.fillRect(0, 0, w, w);
    for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * w, r = 18 + rnd() * 60; const g = c.createRadialGradient(x, y, 0, x, y, r); const claro = rnd() < 0.45; g.addColorStop(0, claro ? 'rgba(178,214,96,0.35)' : 'rgba(62,132,66,0.32)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 2600; i++) { const x = rnd() * w, y = rnd() * w; c.strokeStyle = rnd() < 0.5 ? 'rgba(60,120,55,0.35)' : 'rgba(205,232,130,0.4)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd() - 0.5) * 3, y - 3 - rnd() * 3); c.stroke(); }
    // a beira do rio: a areia, a areia molhada e o leito (a fita da água cobre o meio)
    const faixa = (alem: number, cor: string): void => { c.fillStyle = cor; c.beginPath(); const lado = (l: number, volta: boolean): void => { for (let i = 0; i <= 170; i++) { const p = noRio((volta ? 170 - i : i) * 0.62), q = p.meia + alem; const x = px(p.x + p.nx * l * q), y = pz(p.z + p.nz * l * q); if (i || volta) c.lineTo(x, y); else c.moveTo(x, y); } }; lado(1, false); lado(-1, true); c.closePath(); c.fill(); };
    faixa(1.75, 'rgba(226,205,142,0.75)'); faixa(1.25, hex(P.chaleTrilhaDeTerra)); faixa(0.45, '#c9a878'); faixa(-0.4, '#8fae9a');
    for (let i = 0; i < 420; i++) { const s = 18 + rnd() * 78, p = noRio(s), l = (p.meia + rnd() * 1.4) * (rnd() < 0.5 ? 1 : -1), x = px(p.x + p.nx * l), y = pz(p.z + p.nz * l); c.fillStyle = ['#a7a296', '#c3beb1', '#e5dcc6'][Math.floor(rnd() * 3)]; c.beginPath(); c.ellipse(x, y, 1.6 + rnd() * 2.4, 1.3 + rnd() * 1.6, rnd() * 3, 0, 7); c.fill(); }
    // as trilhas: a mesma conta das de verdade, um tico mais largas
    const caixa = { x0: ILHA.cx - ILHA.alcance, z0: ILHA.cz - ILHA.alcance, x1: ILHA.cx + ILHA.alcance, z1: ILHA.cz + ILHA.alcance };
    const naTerra = (folga: number) => (x: number, z: number): number => { const t = TRILHA(x, z) - folga; return t > 1.5 ? t : Math.max(t, 1.7 - doRio(x, z).fora); };
    for (const [folga, cor] of [[0.72, 'rgba(150,170,84,0.9)'], [0.42, hex(P.chaleTrilhaDeTerra)]] as const) { const p = mancha(naTerra(folga), caixa, 0.45).attributes.position; c.fillStyle = cor; c.strokeStyle = cor; c.lineWidth = 0.8; c.beginPath(); for (let i = 0; i < p.count; i += 3) { c.moveTo(px(p.getX(i)), pz(-p.getY(i))); c.lineTo(px(p.getX(i + 1)), pz(-p.getY(i + 1))); c.lineTo(px(p.getX(i + 2)), pz(-p.getY(i + 2))); c.closePath(); } c.fill(); c.stroke(); }
    // a sombra mole no pé das casas
    const pe = (x: number, z: number, r: number): void => { const g = c.createRadialGradient(px(x), pz(z), 0, px(x), pz(z), r * e); g.addColorStop(0, 'rgba(38,52,30,0.55)'); g.addColorStop(0.65, 'rgba(38,52,30,0.3)'); g.addColorStop(1, 'rgba(38,52,30,0)'); c.fillStyle = g; c.fillRect(px(x) - r * e, pz(z) - r * e, r * e * 2, r * e * 2); };
    for (const q of CHALES) pe(q.x, q.z, 6); pe(VIP.x + 1, VIP.z, 8); pe(-7, CASA.z, 6.5); pe(7, CASA.z, 6.5);
  });
}

function terreno(): THREE.Mesh {
  // uma grade quadrada com as sobras puxadas para a beira do círculo
  const passo = 0.62, n = Math.ceil(ILHA.alcance / passo), lado = n * 2 + 1, pos: number[] = [], uv: number[] = [], idx: number[] = [], fora: boolean[] = [];
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    let x = i * passo, z = j * passo; const r = Math.hypot(x, z); fora.push(r > ILHA.alcance); if (r > ILHA.alcance) { x *= ILHA.alcance / r; z *= ILHA.alcance / r; }
    const X = x + ILHA.cx, Z = z + ILHA.cz; pos.push(X, altura(X, Z), Z); uv.push(0.5 + x / (ILHA.alcance * 2), 0.5 - z / (ILHA.alcance * 2));
  }
  for (let j = 0; j < lado - 1; j++) for (let i = 0; i < lado - 1; i++) { const a = j * lado + i, b = a + 1, c = a + lado, d = c + 1; if (fora[a] && fora[b] && fora[c] && fora[d]) continue; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, toon(0xffffff, { mapa: chaoPintado() })); m.name = 'chao-da-ilha'; return m;
}

/** a TERRA CORTADA e a barriga de pedra: a beira de grama caindo, as camadas, e a rocha afinando até a ponta */
function barriga(): THREE.Mesh {
  const N = 132, rnd = sorteio(77), pos: number[] = [], cor: number[] = [];
  const rugas = Array.from({ length: 7 }, () => [2 + Math.floor(rnd() * 9), rnd() * 6.28, rnd()] as const);
  const rocha = (a: number, t: number): number => rugas.reduce((q, [f, d, k]) => q + Math.sin(a * f + d + t * 5 * k) * 0.35, 0);
  /** [quanto desce (m do resort), o raio (0 a 1), a cor, o quanto a rocha amassa] */
  const camadas: ReadonlyArray<readonly [number, number, number, number]> = [[0, 1, P.leafMid, 0], [0.55, 1.012, P.leafMid, 0.12], [0.9, 0.998, P.destinoTerraClara, 0.14], [2.1, 0.985, P.destinoTerraClara, 0.25], [2.2, 0.98, P.destinoTerra, 0.25], [3.9, 0.93, P.destinoTerra, 0.45], [4.1, 0.92, P.destinoTerraFunda, 0.5], [6.6, 0.77, P.destinoTerraFunda, 0.9], [9.4, 0.52, P.chalePedraEscura, 1.1], [12.2, 0.25, P.chalePedra, 1.0], [14.4, 0.03, P.chalePedraClara, 0.4]];
  const ponto = (i: number, j: number): THREE.Vector3 => {
    const a = (i % N) / N * Math.PI * 2, [d, r, , ruga] = camadas[j], x0 = ILHA.cx + Math.cos(a) * ILHA.alcance, z0 = ILHA.cz + Math.sin(a) * ILHA.alcance, topo = altura(x0, z0), k = j / (camadas.length - 1);
    const raio = ILHA.alcance * r + rocha(a, k) * ruga * 0.9, corte = j === 0 ? topo : Math.min(topo - d * 0.35, -d + topo * Math.max(0, 1 - d / 7));
    return V(ILHA.cx + Math.cos(a) * raio, corte - (j > 5 ? Math.abs(rocha(a * 1.3, k)) * ruga * 0.8 : 0), ILHA.cz + Math.sin(a) * raio);
  };
  const c = new THREE.Color();
  for (let j = 0; j < camadas.length - 1; j++) for (let i = 0; i < N; i++) {
    const a = ponto(i, j), b = ponto(i + 1, j), d = ponto(i, j + 1), e = ponto(i + 1, j + 1);
    for (const [t, tri] of [[0, [a, b, d]], [1, [b, e, d]]] as const) { c.set(camadas[j + 1][2]).offsetHSL(0, 0, (((i * 7 + j * 13 + t * 5) % 9) - 4) * 0.007); for (const p of tri) { pos.push(p.x, p.y, p.z); cor.push(c.r, c.g, c.b); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, toon(0xffffff, { corPorVertice: true, doubleSide: true })); m.name = 'barriga-da-ilha'; return m;
}

// ================================================================== a água

/** a fita do rio, da cachoeira até a beira da ilha (e o pedacinho de cima do penhasco) */
function fitaDoRio(): { fita: THREE.BufferGeometry; saida: Array<{ x: number; z: number; l: number; meia: number }>; topo: Array<{ x: number; z: number; l: number }> } {
  const LADOS = 16, pos: number[] = [], rio: number[] = [], idx: number[] = [], saida: Array<{ x: number; z: number; l: number; meia: number }> = [], topo: Array<{ x: number; z: number; l: number }> = [];
  /** de `s0` até onde cada fio encontra a beira do círculo, para o lado em que se anda */
  const trecho = (s0: number, rumo: 1 | -1, filas: number, y: (s: number, l: number) => number, guardar: (p: { x: number; z: number }, l: number, meia: number) => void): void => {
    const base = pos.length / 3;
    for (let j = 0; j <= LADOS; j++) {
      const f = j / LADOS * 2 - 1; let fim = s0; while (raioEm(...((q) => [q.x, q.z] as const)(naAgua(fim, f * (noRio(fim).meia + 0.3)))) < ILHA.alcance + 0.12 && Math.abs(fim - s0) < 90) fim += rumo * 0.1;
      for (let i = 0; i <= filas; i++) { const s = s0 + (fim - s0) * i / filas, p = noRio(s), l = f * (p.meia + 0.3), q = naAgua(s, l); pos.push(q.x, y(s, l), q.z); rio.push(s * CALMA, l * CALMA, p.meia * CALMA); if (i === filas) guardar(q, l, p.meia); }
    }
    for (let j = 0; j < LADOS; j++) for (let i = 0; i < filas; i++) { const a = base + j * (filas + 1) + i, b = a + 1, c = a + filas + 1, d = c + 1; if (rumo > 0) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
  };
  trecho(S.cachoeira + 0.1, 1, 96, (s, l) => nivel(s, l) * FUNDO, (p, l, meia) => saida.push({ ...p, l, meia }));
  trecho(S.cachoeira + 0.1, -1, 6, () => PENHASCO - 0.35, () => {});
  for (let j = 0; j <= LADOS; j++) { const p = noRio(S.cachoeira + 0.1), l = (j / LADOS * 2 - 1) * (p.meia + 0.3), q = naAgua(S.cachoeira + 0.1, l); topo.push({ ...q, l }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aRio', new THREE.Float32BufferAttribute(rio, 3)); g.setIndex(idx); g.computeVertexNormals();
  // (a fita é quase plana: a face que olha para cima manda)
  const nor = g.attributes.normal; for (let i = 0; i < nor.count; i++) nor.setXYZ(i, 0, 1, 0);
  return { fita: g, saida, topo };
}

/** um pano de água caindo, da fila de pontos do alto até `baixo`, abrindo para fora */
function queda(alto: ReadonlyArray<{ x: number; z: number; l: number }>, y0: number, desce: number, fora: THREE.Vector3, abre: number, mat: THREE.Material): THREE.Mesh {
  const FILAS = 14, n = alto.length, pos: number[] = [], q: number[] = [], idx: number[] = [], meia = Math.abs(alto[0].l - alto[n - 1].l) / 2, meio = (alto[0].l + alto[n - 1].l) / 2;
  for (let i = 0; i <= FILAS; i++) { const k = i / FILAS, sai = Math.sqrt(k) * abre; alto.forEach((p) => { pos.push(p.x + fora.x * sai, y0 - desce * k, p.z + fora.z * sai); q.push(p.l * 1.0, desce * k, desce, meia - Math.abs(p.l - meio)); }); }
  for (let i = 0; i < FILAS; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + 1, c = a + n, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aQueda', new THREE.Float32BufferAttribute(q, 4)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.userData.semSombra = true; m.name = 'queda'; return m;
}

// ================================================================== as casinhas de brinquedo

/** as tabuinhas do telhado, em fiadas (o material colore) */
const telhinha = (): THREE.CanvasTexture => { const t = texturaDePlaca('maquete-telha', 256, 256, (c, s) => { const rnd = sorteio(31); c.fillStyle = '#fff'; c.fillRect(0, 0, s, s); for (let j = 0; j < 4; j++) { const y = j * 64; let x = (j % 2) * 26; for (let i = -1; i < 7; i++) { const l = 44; c.fillStyle = `rgba(40,26,18,${0.04 + rnd() * 0.16})`; c.fillRect(x + i * l + 1, y, l - 3, 62); c.fillStyle = 'rgba(30,20,14,0.42)'; c.fillRect(x + i * l + l - 3, y, 3, 62); } c.fillStyle = 'rgba(30,20,14,0.5)'; c.fillRect(0, y + 57, s, 7); x += 0; } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const tabuinha = (): THREE.CanvasTexture => { const t = texturaDePlaca('maquete-tabua', 128, 128, (c, s) => { c.fillStyle = '#fff'; c.fillRect(0, 0, s, s); for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(60,34,16,0.4)'; c.fillRect(i * 32 + 29, 0, 3, s); c.fillStyle = `rgba(80,46,22,${0.05 + (i % 3) * 0.05})`; c.fillRect(i * 32, 0, 29, s); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

/** uma água de telhado em "A": da cumeeira ao pé, com a grossura dela (o UV em metros) */
function agua(meia: number, alto: number, fundo: number, grossa: number, pe: number, lado: 1 | -1): THREE.BufferGeometry {
  const comp = Math.hypot(meia, alto - pe), g = new THREE.BoxGeometry(comp, grossa, fundo), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getZ(i) * 0.36, p.getX(i) * 0.36);
  return g.rotateZ(-lado * Math.atan2(alto - pe, meia)).translate(lado * meia / 2, (alto + pe) / 2, 0);
}
/** a parede de tábuas em triângulo cortado no pé */
const empena = (meia: number, alto: number, z: number, pe = 0, grossa = 0.3): THREE.BufferGeometry => { const f = new THREE.Shape([[-meia, pe], [meia, pe], [0, alto]].map(([x, y]) => new THREE.Vector2(x, y))); return new THREE.ExtrudeGeometry(f, { depth: grossa, bevelEnabled: false }).translate(0, 0, z - grossa); };
const ACESO = (): THREE.MeshToonMaterial => toon(P.chaleVidroAceso, { glow: 0.95 });

interface Casinha { x: number; z: number; giro: number; telha: number; porta: number; coracao?: boolean; escala?: number; chamine?: boolean }
function chale(q: Casinha): THREE.Group {
  const g = new THREE.Group(), M = 2.7, H = 5.7, F = 5.0; g.position.set(q.x, altura(q.x, q.z), q.z); g.rotation.y = q.giro; g.scale.setScalar(q.escala ?? 1.34);
  por(g, new THREE.BoxGeometry(M * 2 + 0.7, 0.5, F + 0.6), P.chalePedra, 0, 0.12, -0.2); por(g, new THREE.BoxGeometry(M * 2 + 0.3, 0.22, 2.0), toon(P.chaleTabuaClara, { mapa: tabuinha() }), 0, 0.42, F / 2 + 0.7);
  for (const s of [-1, 1] as const) { por(g, agua(M + 0.35, H + 0.25, F + 1.3, 0.34, 0.1, s), toon(q.telha, { mapa: telhinha() }), 0, 0.3, 0.25); por(g, new THREE.BoxGeometry(0.14, 1.0, 0.14), P.chaleTora, s * (M - 0.05), 0.95, F / 2 + 1.6); por(g, new THREE.BoxGeometry(M - 1.15, 0.12, 0.12), P.chaleTora, s * (M / 2 + 0.55), 1.38, F / 2 + 1.6); }
  por(g, new THREE.BoxGeometry(0.42, 0.3, F + 1.5), P.chaleViga, 0, H + 0.56, 0.25);
  por(g, empena(M, H, F / 2, 0.3), toon(P.chaleTabua, { mapa: tabuinha() })); por(g, empena(M, H, -F / 2 + 0.3, 0.3), P.chaleTabua);
  const z = F / 2; por(g, new THREE.BoxGeometry(1.0, 1.75, 0.12), q.porta, -0.72, 1.35, z + 0.05); por(g, new THREE.BoxGeometry(1.26, 1.28, 0.1), P.chaleCaixilho, 0.78, 1.5, z + 0.03); por(g, new THREE.BoxGeometry(1.02, 1.04, 0.1), ACESO(), 0.78, 1.5, z + 0.07); por(g, new THREE.BoxGeometry(0.1, 1.04, 0.06), P.chaleCaixilho, 0.78, 1.5, z + 0.13);
  if (q.coracao) por(g, coracao(0.62, 0.2), P.chalePortaVermelha, 0, 3.45, z + 0.02); else { por(g, new THREE.CylinderGeometry(0.52, 0.52, 0.1, 18).rotateX(Math.PI / 2), P.chaleCaixilho, 0, 3.35, z + 0.03); por(g, new THREE.CylinderGeometry(0.4, 0.4, 0.1, 18).rotateX(Math.PI / 2), ACESO(), 0, 3.35, z + 0.07); }
  if (q.chamine) { por(g, new THREE.BoxGeometry(0.8, 2.6, 0.8), P.chalePedraClara, 1.5, 4.0, -1.0); por(g, new THREE.BoxGeometry(1.0, 0.24, 1.0), P.chalePedraEscura, 1.5, 5.35, -1.0); }
  return g;
}

/** a CASA GRANDE por cima do rio: as duas pernas de pedra, o piso com a varanda, o "A" enorme de vidro aceso */
function casaGrande(): THREE.Group {
  const g = new THREE.Group(), y = CASA.piso, F = CASA.fundo, M = 9.4, H = CASA.cumeeira + 0.8; g.position.set(CASA.x, 0, CASA.z);
  for (const s of [-1, 1]) { por(g, new THREE.BoxGeometry(CASA.fora - CASA.dentro, y + 1.4, F * 2), P.chalePedra, s * (CASA.fora + CASA.dentro) / 2, y / 2 - 0.75, 0); for (let i = 0; i < 9; i++) por(g, new THREE.BoxGeometry(1.1, 0.62, 0.3), [P.chalePedraClara, P.chalePedraEscura][i % 2], s * (CASA.dentro + 0.75 + (i % 3) * 1.4), 0.55 + Math.floor(i / 3) * 0.95, F + 0.03); por(g, new THREE.BoxGeometry(1.4, 1.5, 0.14), ACESO(), s * 6.8, 1.5, F + 0.22); }
  por(g, new THREE.BoxGeometry(CASA.fora * 2 + 0.8, 0.5, F * 2 + CASA.varanda + 0.6), toon(P.chaleTabuaClara, { mapa: tabuinha() }), 0, y, CASA.varanda / 2);
  por(g, new THREE.BoxGeometry(CASA.fora * 2 - 0.4, 2.0, F * 2 - 0.3), toon(P.chaleTabua, { mapa: tabuinha() }), 0, y + 1.1, 0);
  for (const s of [-1, 1] as const) { por(g, agua(M + 0.6, H + 0.3, F * 2 + 2.2, 0.5, y + 0.9, s), toon(P.chaleTelha, { mapa: telhinha() }), 0, 0, 0.4); }
  por(g, new THREE.BoxGeometry(0.7, 0.45, F * 2 + 2.5), P.chaleViga, 0, H + 0.4, 0.4);
  por(g, empena(M - 0.7, H - 0.3, F, y + 1.2, 0.4), toon(P.chaleTabua, { mapa: tabuinha() })); por(g, empena(M - 0.7, H - 0.3, -F + 0.4, y + 1.2, 0.4), P.chaleTabua);
  // a vidraça acesa em "A", com os montantes
  por(g, empena(5.6, H - 2.0, F + 0.16, y + 0.6, 0.12), ACESO()); for (const x of [-3.4, -1.7, 0, 1.7, 3.4]) { const a = (H - 2.0 - y - 0.6) * (1 - Math.abs(x) / 5.6); por(g, new THREE.BoxGeometry(0.18, a, 0.14), P.chaleViga, x, y + 0.6 + a / 2, F + 0.24); } for (const h of [2.4, 4.2]) por(g, new THREE.BoxGeometry(11.2 * (1 - (h - 0.6) / (H - 2.6 - y)), 0.18, 0.14), P.chaleViga, 0, y + h, F + 0.25);
  // a grade da varanda, a escada dos lados e as chaminés
  const zv = F + CASA.varanda + 0.35; for (let i = 0; i <= 12; i++) por(g, new THREE.BoxGeometry(0.2, 1.1, 0.2), P.chaleToraEscura, -8.8 + i * 17.6 / 12, y + 0.75, zv); por(g, new THREE.BoxGeometry(18.2, 0.2, 0.26), P.chaleToraEscura, 0, y + 1.32, zv);
  por(g, new THREE.BoxGeometry(1.6, 5.2, 1.6), P.chalePedraClara, -5.6, y + 5.4, -1.6); por(g, new THREE.BoxGeometry(1.95, 0.4, 1.95), P.chalePedraEscura, -5.6, y + 8.1, -1.6);
  return g;
}

/** o CHALÉ VIP: o "A" escuro e alto, a ala de pedra com o jardim no telhado e a banheira acesa */
function chaleVip(): THREE.Group {
  const g = new THREE.Group(), a = VIP.ala; g.position.set(VIP.x, altura(VIP.x, VIP.z), VIP.z); g.rotation.y = VIP.giro; g.scale.setScalar(1.06);
  for (const [x0, z0, x1, z1] of VIP.deques) por(g, new THREE.BoxGeometry(x1 - x0, 0.42, z1 - z0), toon(P.vipCedro, { mapa: tabuinha() }), (x0 + x1) / 2, 0.24, (z0 + z1) / 2);
  por(g, new THREE.BoxGeometry(a.x1 - a.x0, a.alto, a.z1 - a.z0), P.chalePedraEscura, (a.x0 + a.x1) / 2, a.alto / 2, (a.z0 + a.z1) / 2); por(g, new THREE.BoxGeometry(a.x1 - a.x0 + 0.7, 0.3, a.z1 - a.z0 + 0.7), P.vipAco, (a.x0 + a.x1) / 2, a.alto + 0.1, (a.z0 + a.z1) / 2); por(g, new THREE.BoxGeometry(a.x1 - a.x0 + 0.2, 0.3, a.z1 - a.z0 + 0.2), P.leafLight, (a.x0 + a.x1) / 2, a.alto + 0.24, (a.z0 + a.z1) / 2); por(g, new THREE.BoxGeometry(3.6, 1.9, 0.12), ACESO(), (a.x0 + a.x1) / 2 + 0.4, 1.5, a.z1 + 0.05);
  for (const s of [-1, 1] as const) por(g, agua(VIP.meia + 0.4, VIP.alto + 0.3, VIP.beiral - VIP.fundo, 0.42, 0.1, s), toon(P.vipAco, { mapa: telhinha() }), 0, 0, (VIP.beiral + VIP.fundo) / 2);
  por(g, empena(VIP.meia, VIP.alto, VIP.frente, 0.3), P.vipCedro); por(g, empena(VIP.meia, VIP.alto, VIP.fundo + 0.5, 0.3), P.vipCedro); por(g, empena(VIP.meia - 0.75, VIP.alto - 1.1, VIP.frente + 0.14, 0.5, 0.12), ACESO()); for (const x of [-1.2, 0, 1.2]) { const q = (VIP.alto - 1.6) * (1 - Math.abs(x) / (VIP.meia - 0.75)); por(g, new THREE.BoxGeometry(0.16, q, 0.14), P.vipAco, x, 0.5 + q / 2, VIP.frente + 0.22); }
  por(g, coracao(0.7, 0.2), P.ursaoOuro, 0, VIP.alto + 0.9, VIP.beiral - 0.3);
  const b = VIP.banheira; por(g, new THREE.CylinderGeometry(b.meia + 0.2, b.meia + 0.2, 0.7, 18), P.vipCedro, b.x, 0.8, b.z); por(g, new THREE.CylinderGeometry(b.meia - 0.05, b.meia - 0.05, 0.1, 18), toon(P.aquarioClaro, { glow: 0.5 }), b.x, 1.15, b.z);
  return g;
}

/** a ponte em arco, as pedras de pular, a barragem, o cais, o pórtico, a fogueira, a recepção e o mural */
function miudezas(varas: Lote): THREE.Group {
  const g = new THREE.Group(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const E = EIXO_DA_PONTE, ponte = new THREE.Group(); ponte.position.set(E.x, 0, E.z); ponte.rotation.y = E.giro; g.add(ponte); const n = 22, arco = (a: number): number => arcoDaPonte(a) * 1.7 + 0.1;
  for (let i = 0; i < n; i++) { const a = -PONTE.meia + (i + 0.5) * PONTE.meia * 2 / n, m = por(ponte, new THREE.BoxGeometry(PONTE.meia * 2 / n - 0.1, 0.26, PONTE.largura + 0.7), [P.chaleTabua, P.chaleTabuaClara][i % 2], a, arco(a), 0); m.rotation.z = Math.atan2(arco(a + 0.1) - arco(a - 0.1), 0.2); }
  for (const s of [-1, 1]) { por(ponte, tubo(Array.from({ length: 9 }, (_, i) => { const a = -PONTE.meia + i * PONTE.meia / 4; return [a, arco(a) + 1.25, s * (PONTE.largura / 2 + 0.3)] as [number, number, number]; }), 0.13, 24, 6), P.chaleToraEscura); for (let i = 0; i <= 8; i++) { const a = -PONTE.meia + i * PONTE.meia / 4; por(ponte, new THREE.BoxGeometry(0.18, 1.35, 0.18), P.chaleToraEscura, a, arco(a) + 0.65, s * (PONTE.largura / 2 + 0.3)); } }
  for (const [s, l, r] of PEDRAS_DE_PULAR) { const p = naAgua(s, l); por(g, new THREE.CylinderGeometry(r * 1.3, r * 1.5, 1.4, 9), P.chalePedraClara, p.x, nivel(s) * FUNDO + 0.05, p.z); }
  // a barragem: uma pilha de gravetos em arco
  const B = EIXO_DA_BARRAGEM, rnd = sorteio(909); for (let i = 0; i < 120; i++) { const l = (rnd() * 2 - 1) * (B.meia + 1.1), s = S.barragem + arcoDaBarragem(l) + (rnd() - 0.5) * BARRAGEM.meia * 1.7, p = naAgua(s, l), y = -2.1 + rnd() * 2.5 * (1 - Math.abs(s - S.barragem - arcoDaBarragem(l)) / 1.3); q.setFromEuler(e.set((rnd() - 0.5) * 0.9, rnd() * 6.28, Math.PI / 2 + (rnd() - 0.5) * 0.7)); varas.por(null, V(p.x, y, p.z), q.clone(), V(1.5 + rnd() * 0.8, 2.0 + rnd() * 1.9, 1.5 + rnd() * 0.8), [P.chaleTora, P.chaleToraEscura, P.chaleTabua][i % 3]); }
  // o pórtico, com a rodela pendurada; a recepção e o mural
  const L = LUGARES.portico, portico = new THREE.Group(); portico.position.set(L.x, 0, L.z); portico.rotation.y = L.giro; portico.scale.setScalar(1.25); g.add(portico); for (const s of [-1, 1]) por(portico, new THREE.CylinderGeometry(0.24, 0.3, 4.2, 9), P.chaleToraEscura, s * 2.3, 2.1, 0); por(portico, new THREE.CylinderGeometry(0.24, 0.24, 6, 9).rotateZ(Math.PI / 2), P.chaleTora, 0, 4.1, 0); por(portico, new THREE.CylinderGeometry(0.85, 0.85, 0.24, 18).rotateX(Math.PI / 2), P.chaleTabuaClara, 0, 3.0, 0); por(portico, coracao(0.44, 0.34).translate(0, 0, -0.17), P.koiLaranja, 0, 3.0, 0);
  const M = LUGARES.mural, mural = new THREE.Group(); mural.position.set(M.x, 0, M.z); mural.rotation.y = M.giro; g.add(mural); por(mural, new THREE.BoxGeometry(4.2, 2.5, 0.3), P.chaleMuralClaro, 0, 2.0, 0); for (const s of [-1, 1] as const) por(mural, agua(2.6, 4.4, 1.6, 0.24, 3.3, s), P.chaleTelhaVerde, 0, 0, 0); for (let i = 0; i < 12; i++) por(mural, new THREE.SphereGeometry(0.17, 7, 5), [P.koiLaranja, P.chalePortaAzul, P.chalePortaAmarela, P.chalePortaLilas][i % 4], -1.6 + (i % 6) * 0.64, 1.55 + Math.floor(i / 6) * 0.8, 0.22);
  // a fogueira, o ofurô com um hóspede, e o cais da boia
  const f = LUGARES.fogueira; for (let i = 0; i < 9; i++) por(g, new THREE.SphereGeometry(0.42, 7, 5), P.chalePedra, f.x + Math.cos(i * 0.698) * 1.3, 0.2, f.z + Math.sin(i * 0.698) * 1.3); for (let i = 0; i < 3; i++) por(g, new THREE.CylinderGeometry(0.32, 0.32, 2.6, 8).rotateZ(Math.PI / 2).rotateY(i * 2.09 + 0.5), P.chaleToraEscura, f.x + Math.sin(i * 2.09 + 0.5) * 2.9, 0.4, f.z + Math.cos(i * 2.09 + 0.5) * 2.9); por(g, new THREE.ConeGeometry(0.72, 1.9, 8), toon(P.chaleVidroAceso, { glow: 1 }), f.x, 1.05, f.z); por(g, new THREE.ConeGeometry(0.42, 1.2, 7), toon(P.koiLaranja, { glow: 0.9 }), f.x + 0.35, 0.8, f.z + 0.35);
  const o = LUGARES.ofuro; por(g, new THREE.CylinderGeometry(1.9, 1.7, 1.4, 20), toon(P.chaleTabua, { mapa: tabuinha() }), o.x, 0.7, o.z); por(g, new THREE.CylinderGeometry(1.65, 1.65, 0.1, 20), toon(P.aquarioClaro, { glow: 0.35 }), o.x, 1.4, o.z); por(g, new THREE.SphereGeometry(1, 12, 9).scale(0.62, 0.52, 0.8), 0xa9764c, o.x, 1.85, o.z); por(g, new THREE.TorusGeometry(0.72, 0.24, 8, 20).rotateX(Math.PI / 2), P.unicornioRosa, o.x, 1.55, o.z); por(g, new THREE.SphereGeometry(0.17, 7, 6), P.koiLaranja, o.x, 2.45, o.z - 0.1);
  const cs = naAgua(S.cais, -3.4); por(g, new THREE.BoxGeometry(3.4, 0.3, 2.6), toon(P.chaleTabuaClara, { mapa: tabuinha() }), cs.x, -0.2, cs.z);
  const [vx, vz] = doVip(VIP.escada.x, 7.2); por(g, new THREE.BoxGeometry(1.6, 0.24, 1.2), P.chalePedraClara, vx, 0.12, vz);
  return g;
}

// ================================================================== a mata

const pintado = (g0: THREE.BufferGeometry, tinta: (p: THREE.Vector3, c: THREE.Color) => void): THREE.BufferGeometry => { const g = g0.index ? g0.toNonIndexed() : g0; g.deleteAttribute('uv'); const p = g.attributes.position, a = new Float32Array(p.count * 3), v = V(0, 0, 0), c = C(0xffffff); for (let i = 0; i < p.count; i++) { tinta(v.fromBufferAttribute(p, i), c); a.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
/** o pinheiro de 1 m: quatro saias, escuras embaixo e claras na ponta (a cor da cópia multiplica) */
function pinheirinho(): THREE.BufferGeometry {
  const partes = [pintado(new THREE.CylinderGeometry(0.035, 0.05, 0.2, 6).translate(0, 0.1, 0), (_, c) => c.set(0x9a6a48))];
  for (let i = 0; i < 4; i++) { const r = 0.27 - i * 0.055, y0 = 0.14 + i * 0.19, h = 0.33; partes.push(pintado(new THREE.ConeGeometry(r, h, 8, 1).rotateY(i * 0.5).translate(0, y0 + h / 2, 0), (p, c) => { const k = (p.y - y0) / h; c.setRGB(0.72 + k * 0.42, 0.76 + k * 0.4, 0.7 + k * 0.34); })); }
  const g = mergeGeometries(partes) ?? partes[0]; g.computeVertexNormals(); return g;
}
/** a árvore redonda de 1 m: o tronco claro e três tufos */
function redondinha(): THREE.BufferGeometry {
  const partes = [pintado(new THREE.CylinderGeometry(0.03, 0.045, 0.5, 6).translate(0, 0.25, 0), (_, c) => c.set(0xe8dcc8))];
  for (const [x, y, z, r] of [[0, 0.66, 0, 0.29], [0.17, 0.52, 0.08, 0.2], [-0.15, 0.54, -0.07, 0.21]] as const) partes.push(pintado(new THREE.IcosahedronGeometry(r, 1).translate(x, y, z), (p, c) => { const k = suave(p.y, 0.35, 0.95); c.setRGB(0.74 + k * 0.36, 0.8 + k * 0.3, 0.72 + k * 0.3); }));
  const g = mergeGeometries(partes) ?? partes[0]; g.computeVertexNormals(); return g;
}
function mata(pai: THREE.Object3D): void {
  const mat = toon(0xffffff, { corPorVertice: true }), pinhos = new Lote(pinheirinho(), mat), bolas = new Lote(redondinha(), mat), rnd = sorteio(2512), q = new THREE.Quaternion(), e = new THREE.Euler();
  const casas: Array<readonly [number, number, number]> = [...CHALES.map((c) => [c.x, c.z, 5.6] as const), [VIP.x + 1.5, VIP.z + 1, 8], [-7, CASA.z, 6], [7, CASA.z, 6], [LUGARES.fogueira.x, LUGARES.fogueira.z, 4.4], [LUGARES.ofuro.x, LUGARES.ofuro.z, 3], [LUGARES.mural.x, LUGARES.mural.z, 3.6], [LUGARES.portico.x, LUGARES.portico.z, 3.4], [RODA_DA_SORTE.x + 3, RODA_DA_SORTE.z, 3.4], [...daVovo(RODA_DA_SORTE.x + 3, RODA_DA_SORTE.z), 3.4]];
  const postas: Array<[number, number, number]> = [];
  for (let i = 0; i < 2600 && postas.length < 300; i++) {
    const a = rnd() * 6.283, r = Math.sqrt(rnd()) * (ILHA.alcance - 1.4), x = ILHA.cx + Math.cos(a) * r, z = ILHA.cz + Math.sin(a) * r, perto = (x + z) / 40, serrana = serra(x, z) > 1;
    if (doRio(x, z).fora < 2.6 || TRILHA(x, z) < 1.5 || (penhasco(x, z) > 0.05 && penhasco(x, z) < 0.95)) continue;
    // (do lado da câmera só mato baixo na frente das casas: um pinheiro ali tapa o chalé inteiro)
    const h = serrana ? 6 + rnd() * 3.4 : Math.max(2.6, 6.4 - perto * 3.6) * (0.75 + rnd() * 0.5);
    if (casas.some(([cx, cz, cr]) => { const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz); return d < cr || (dx + dz > 0 && Math.abs(dx - dz) < cr * 1.1 && d < cr + h * 1.1); })) continue;
    if (postas.some(([px, pz, pr]) => Math.hypot(px - x, pz - z) < (pr + h * 0.2) * (serrana ? 0.75 : 1))) continue;
    postas.push([x, z, h * 0.2]); q.setFromEuler(e.set((rnd() - 0.5) * 0.08, rnd() * 6.28, (rnd() - 0.5) * 0.08));
    const y = altura(x, z) - 0.12, redonda = !serrana && rnd() < 0.28;
    if (redonda) bolas.por(null, V(x, y, z), q.clone(), V(h * 0.8, h * 0.72, h * 0.8), [P.gramaDaSerra, P.pinheiroAltoClaro, 0xa9c95a, 0xf2b8c6][Math.floor(rnd() * 3.35)]); else pinhos.por(null, V(x, y, z), q.clone(), V(h, h * (0.95 + rnd() * 0.2), h), [P.pinheiroAltoMeio, P.pinheiroAltoClaro, P.pinheiroAltoAzulado, P.pinheiroAltoMeio][Math.floor(rnd() * 4)]);
  }
  pinhos.montar(pai); bolas.montar(pai);
}

// ================================================================== as nuvens

/** a nuvem fofa: sete bolotas de barriga chata, branca em cima e azulada embaixo */
export function geoNuvem(gomos = 2): THREE.BufferGeometry {
  const partes = ([[0, 0.1, 0, 0.5], [0.46, 0.02, 0.06, 0.38], [-0.47, 0.03, -0.03, 0.4], [0.2, 0.3, -0.08, 0.36], [-0.2, 0.26, 0.1, 0.34], [0.1, 0.0, 0.34, 0.33], [-0.06, 0.0, -0.36, 0.33]] as const).map(([x, y, z, r]) => new THREE.IcosahedronGeometry(r, gomos).translate(x, y, z));
  const g = mergeGeometries(partes) ?? partes[0]; g.deleteAttribute('uv'); const p = g.attributes.position, cor = new Float32Array(p.count * 3), alto = C(P.destinoNuvem), baixo = C(P.destinoNuvemSombra), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < -0.12) p.setY(i, -0.12 + (y + 0.12) * 0.25); c.lerpColors(baixo, alto, suave(y, -0.25, 0.28)); cor.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(cor, 3)); return g;
}

interface Nuvenzinha { a: number; r0: number; y0: number; t0: number; r1: number; y1: number; t1: number; giro: number; espera: number; fase: number }

// ================================================================== a ilha

export class MaqueteDoResort {
  readonly group = new THREE.Group();
  /** o que flutua */ readonly ilha = new THREE.Group();
  /** em metros do resort */ readonly mundo = new THREE.Group();
  readonly agua: AguaDoRio;
  /** 0 embrulhada em nuvem, 1 aberta */ nuvens = 0;
  /** 0 de dia, 1 de noite: as luzinhas ganham halo */ noite = 0;
  /** 0 a 1: as janelas acendendo uma a uma */ luzes = 0;
  /** o avião da faixa */ aviaoNoAr = 0;
  private t = 0;
  private readonly lote: THREE.InstancedMesh; private readonly dados: Nuvenzinha[] = [];
  private readonly halos: THREE.InstancedMesh; private readonly pontosDeLuz: Array<readonly [THREE.Vector3, number, number]> = [];
  private readonly roda = new THREE.Group(); private readonly outraRoda: THREE.Object3D; private readonly boia = new THREE.Group(); private readonly peixe: THREE.Mesh; private readonly fumacas: FumacaDeChamine[] = [];
  private readonly aviao = new THREE.Group(); private readonly faixa: THREE.Mesh; private readonly brilhoDeBaixo: THREE.Mesh;
  private readonly M = new THREE.Matrix4(); private readonly Q = new THREE.Quaternion(); private readonly E = new THREE.Euler(); private readonly A = V(0, 0, 0); private readonly B = V(0, 0, 0); private readonly cor = new THREE.Color();
  constructor() {
    const g = this.group; g.userData.peca = 'maquete-do-resort'; g.add(this.ilha); this.ilha.position.y = ILHA.topo; this.ilha.add(this.mundo); this.mundo.scale.setScalar(K); this.mundo.position.set(-ILHA.cx * K, 0, -ILHA.cz * K); this.mundo.updateMatrix();
    // ---- o pedestal: três degraus torneados em azul-noite com os fios de latão, e a luz que segura a ilha
    const pe = new THREE.Group(); g.add(pe); pe.name = 'pedestal';
    por(pe, torneado([[0.0001, 0], [1.24, 0], [1.24, 0.07], [1.18, 0.1], [1.0, 0.11], [0.97, 0.2], [0.8, 0.22], [0.76, 0.3], [0.62, 0.32], [0.0001, 0.32]], 64), P.destinoNoite);
    for (const [r, y, t] of [[1.235, 0.075, 0.018], [0.975, 0.205, 0.016], [0.765, 0.305, 0.016]] as const) por(pe, new THREE.TorusGeometry(r, t, 8, 72).rotateX(Math.PI / 2), P.destinoLatao, 0, y, 0);
    por(pe, new THREE.CylinderGeometry(0.56, 0.56, 0.02, 48), toon(P.aquarioLuz, { glow: 0.95 }), 0, 0.325, 0); for (let i = 0; i < 12; i++) por(pe, new THREE.SphereGeometry(0.022, 8, 6), toon(P.destinoEstrela, { glow: 1 }), Math.cos(i * Math.PI / 6) * 1.1, 0.108, Math.sin(i * Math.PI / 6) * 1.1);
    fundir(juntarCores(pe));
    const feixe = por(g, new THREE.CylinderGeometry(0.95, 0.52, 0.5, 40, 1, true), feixeDeLuz(P.aquarioLuz, 0.5), 0, 0.57, 0); feixe.userData.semSombra = true; feixe.name = 'feixe'; feixe.rotation.x = Math.PI; feixe.scale.set(0.55, 1, 0.55);
    this.brilhoDeBaixo = por(g, new THREE.PlaneGeometry(4.6, 4.6).rotateX(-Math.PI / 2), luzNoChao(P.aquarioClaro, 0.34), 0, 0.012, 0); this.brilhoDeBaixo.userData.semSombra = true;
    // ---- a estante da plaquinha, virada para a câmera de sempre
    const placa = new THREE.Group(); placa.rotation.y = Math.PI / 4; g.add(placa); por(placa, tubo([[0, 0.1, 1.15], [0, 0.2, 1.5], [0, 0.42, 1.62]], 0.026, 12, 8), P.destinoLatao); const chapa = new THREE.Group(); chapa.position.set(0, 0.5, 1.66); chapa.rotation.x = -0.62; placa.add(chapa);
    por(chapa, new THREE.BoxGeometry(1.12, 0.36, 0.035), P.destinoLatao); por(chapa, new THREE.PlaneGeometry(1.06, 1.06 / 3.4), toon(0xffffff, { mapa: placaDoNome('latao') }), 0, 0, 0.0195); placa.name = 'plaquinha'; fundir(juntarCores(placa));

    // ---- o chão, a água e as quedas
    const W = this.mundo; const chao = terreno(); W.add(chao, barriga()); const { fita, saida, topo } = fitaDoRio();
    const furos = [...PEDRAS_DE_PULAR.map(([s, l, r]) => ({ s, l, r: r * 1.4, esteira: 1 }))]; const rio = rioDosChales(furos, { escala: K, fita, calma: CALMA }); this.agua = rio.agua; W.add(rio.malha);
    const mat = aguaQueCai(rio.agua.uniforms.uTempo, { agua: P.rioMeio, crista: P.rioCrista, espuma: P.rioEspuma }, 0.5), cima = noRio(S.cachoeira);
    W.add(queda(topo.filter((_, i) => i > 1 && i < topo.length - 2), PENHASCO - 0.32, PENHASCO + 0.7, V(cima.tx, 0, cima.tz), 0.9, mat));
    const fim = noRio(sFim(saida)); W.add(queda(saida, nivel(sFim(saida)) * FUNDO + 0.02, 9.5, V(fim.tx, 0, fim.tz), 2.2, mat));

    // ---- as casas
    const casas = new THREE.Group(); W.add(casas); const JEITO: ReadonlyArray<readonly [number, number]> = [[P.chaleTelhaVinho, P.chalePortaVermelha], [P.chaleTelhaEscura, P.chalePortaAzul], [P.chaleTelhaVerde, P.chalePortaAmarela], [P.chaleTelha, P.chalePortaVerde], [P.chaleTelhaClara, P.chalePortaLilas], [P.chaleTelhaAzul, P.chalePortaVermelha]];
    CHALES.forEach((c, i) => casas.add(chale({ x: c.x, z: c.z, giro: c.giro, telha: JEITO[i][0], porta: JEITO[i][1], coracao: i === 0, escala: i === 0 ? 1.5 : 1.3, chamine: i % 2 === 0 })));
    casas.add(casaGrande(), chaleVip()); const varas = new Lote(new THREE.CylinderGeometry(0.1, 0.13, 1, 6), toon(0xffffff)); casas.add(miudezas(varas)); varas.montar(W); fundir(juntarCores(casas)); mata(W);
    // ---- a roda d'água, que gira
    const R = RODA_DA_SORTE; this.roda.name = 'rodinha'; this.roda.position.set(R.x, R.eixo * 1.4 - 0.3, R.z); this.roda.scale.setScalar(1.35); W.add(this.roda); for (const z of [-0.55, 0.55]) por(this.roda, new THREE.TorusGeometry(R.raio, 0.13, 6, 26), P.chaleToraEscura, 0, 0, z); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, m = por(this.roda, new THREE.BoxGeometry(0.62, 0.1, 1.3), [P.chaleTabua, P.chaleTabuaClara][i % 2], Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0); m.rotation.z = a; if (i < 5) { const raio = por(this.roda, new THREE.BoxGeometry(R.raio * 2, 0.14, 0.12), P.chaleTora, 0, 0, 0.5); raio.rotation.z = a; } } por(this.roda, new THREE.CylinderGeometry(0.24, 0.24, 2.2, 10).rotateX(Math.PI / 2), P.chaleLatao); fundir(juntarCores(this.roda));
    // (e a da vovó, depois da ponte: a mesma rodinha, girando junto)
    const vovo = new THREE.Group(); vovo.position.set(RODA_DA_VOVO.x, 0, RODA_DA_VOVO.z); vovo.rotation.y = RODA_DA_VOVO.giro; this.outraRoda = this.roda.clone(); this.outraRoda.position.set(0, this.roda.position.y, 0); vovo.add(this.outraRoda); W.add(vovo);
    // ---- os dois na boia, descendo o rio
    this.boia.name = 'boinha'; this.boia.scale.setScalar(1.5); W.add(this.boia); por(this.boia, new THREE.TorusGeometry(0.95, 0.3, 9, 24).rotateX(Math.PI / 2), P.koiLaranja); por(this.boia, new THREE.CylinderGeometry(0.78, 0.78, 0.12, 18), P.koiCreme, 0, -0.08, 0);
    for (const [s, q] of [[-1, ARI], [1, RENAN]] as const) { por(this.boia, new THREE.CapsuleGeometry(0.24, 0.3, 4, 9), q.shirt, s * 0.36, 0.34, 0); por(this.boia, new THREE.SphereGeometry(0.36, 12, 9), q.skin, s * 0.36, 0.92, 0.03); por(this.boia, new THREE.SphereGeometry(0.42, 11, 8).scale(1, 0.86, 1), q.hair.color, s * 0.36, 1.04, -0.09); } fundir(juntarCores(this.boia));
    // ---- a carpa que pula no remanso
    this.peixe = peixeParado('carpa'); this.peixe.name = 'carpa-que-pula'; this.peixe.scale.setScalar(1.15); W.add(this.peixe);
    for (const [x, y, z, t] of [[CASA.x - 5.6, CASA.piso + 8.4, CASA.z - 1.6, 2.4], [CHALES[0].x + 0.3, 9.2, CHALES[0].z - 2.6, 1.7]] as const) { const f = new FumacaDeChamine(7, t, t); f.malha.position.set(x, y, z); W.add(f.malha); this.fumacas.push(f); }

    // ---- as luzinhas: cada janela, cada lampião da trilha, a fogueira
    const janela = (x: number, y: number, z: number, t: number, quando: number): void => { this.pontosDeLuz.push([V(x, y, z), t, quando]); };
    LAMPIOES.forEach(([x, z], i) => { janela(x, altura(x, z) + 2.5, z, 3.6, 0.1 + i / LAMPIOES.length * 0.7); });
    CHALES.forEach((c, i) => { const s = Math.sin(c.giro), k = Math.cos(c.giro); janela(c.x + s * 4.2 + k * 0.6, altura(c.x, c.z) + 2.3, c.z + k * 4.2 - s * 0.6, 7.5, 0.15 + i * 0.12); });
    janela(CASA.x, CASA.piso + 3.4, CASA.z + CASA.fundo + 1, 15, 0.02); { const [x, z] = doVip(0.6, 3.4); janela(x, altura(VIP.x, VIP.z) + 3, z, 11, 0.55); } janela(LUGARES.fogueira.x, 1.4, LUGARES.fogueira.z, 8, 0.75);
    const postes = new Lote(new THREE.CylinderGeometry(0.09, 0.12, 2.5, 6).translate(0, 1.25, 0), toon(0xffffff)), vidros = new Lote(new THREE.SphereGeometry(0.34, 8, 6), toon(P.chaleVidroAceso, { glow: 1 })), q0 = new THREE.Quaternion(); for (const [x, z] of LAMPIOES) { postes.por(null, V(x, altura(x, z), z), q0, 1, P.chaleFerro); vidros.por(null, V(x, altura(x, z) + 2.5, z), q0, 1); } postes.montar(W); vidros.montar(W);
    this.halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.destinoEstrela, 0.85), this.pontosDeLuz.length); this.halos.name = 'halos-da-maquete'; this.halos.frustumCulled = false; this.halos.userData.semSombra = true; this.halos.renderOrder = 6; W.add(this.halos); this.pontosDeLuz.forEach(([p, t], i) => { this.halos.setMatrixAt(i, this.M.makeScale(t, t, t).setPosition(p)); this.halos.setColorAt(i, this.cor.setScalar(0)); });

    // ---- as nuvens: embrulham a ilha, e abertas ficam em volta da barriga dela
    const rnd = sorteio(303), coberta: Array<[number, number, number, number]> = [[0, 0, 0.52, 0.66], [2.4, 0.3, 0.5, 0.6], [5.4, 0.34, 0.46, 0.62]]; for (let i = 0; i < 8; i++) coberta.push([i * 0.785 + 0.3, 0.82, 0.34, 0.58]); for (let i = 0; i < 13; i++) coberta.push([i * 0.483, 1.36, 0.14, 0.5]); for (const q of [0.35, 0.8, 1.25]) coberta.push([q, 1.14, 0.36, 0.46]);
    // (as de trás sobem para tapar a serra; abertas, elas deixam livre a frente da plaquinha)
    coberta.forEach(([a, r, y, t], i) => { const atras = Math.max(0, -Math.cos(a - Math.PI / 4)) * (r / 1.36), b = Math.PI / 4 + 0.62 + ((i * 0.618) % 1) * (Math.PI * 2 - 1.24); this.dados.push({ a, r0: r, y0: y + atras * 0.24, t0: t * (0.94 + rnd() * 0.14), r1: 1.16 + rnd() * 0.42, y1: -0.36 - rnd() * 0.24, t1: 0.17 + rnd() * 0.12, giro: a + THREE.MathUtils.euclideanModulo(b - a + Math.PI, Math.PI * 2) - Math.PI, espera: (1 - r / 1.5) * 0.22 + rnd() * 0.16, fase: rnd() * 6 }); });
    this.lote = new THREE.InstancedMesh(geoNuvem(), toon(0xffffff, { corPorVertice: true, glow: 0.22 }), this.dados.length); this.lote.name = 'nuvens-da-ilha'; this.lote.frustumCulled = false; this.lote.userData.semSombra = true; this.ilha.add(this.lote);

    // ---- o aviãozinho com a faixa do nome, dando a volta
    const av = this.aviao; av.name = 'aviao-da-faixa'; this.ilha.add(av); const corpo = new THREE.Group(); av.add(corpo); por(corpo, new THREE.CapsuleGeometry(0.022, 0.1, 6, 12).rotateX(Math.PI / 2), P.koiCreme); por(corpo, new THREE.BoxGeometry(0.2, 0.007, 0.04), P.aeroCoral, 0, 0.022, 0.012); por(corpo, new THREE.BoxGeometry(0.2, 0.007, 0.036), P.aeroCoral, 0, -0.014, 0.012); for (const s of [-1, 1]) por(corpo, new THREE.CylinderGeometry(0.0025, 0.0025, 0.034, 5), P.destinoLatao, s * 0.075, 0.004, 0.012); por(corpo, new THREE.BoxGeometry(0.07, 0.006, 0.026), P.aeroCoral, 0, 0.006, -0.062); por(corpo, new THREE.BoxGeometry(0.006, 0.036, 0.028), P.aeroMarca, 0, 0.022, -0.062); por(corpo, new THREE.CylinderGeometry(0.026, 0.026, 0.004, 16).rotateX(Math.PI / 2), toon(0xffffff, { opacity: 0.45 }), 0, 0, 0.078).userData.semSombra = true; fundir(juntarCores(corpo));
    const tecido = new THREE.PlaneGeometry(0.62, 0.62 / 3.4, 14, 1).rotateY(-Math.PI / 2).translate(0, 0, -0.46); this.faixa = por(av, tecido, toon(0xffffff, { mapa: placaDoNome('noite') })); this.faixa.name = 'faixa'; const verso = por(av, tecido.clone().scale(-1, 1, 1), toon(0xffffff, { mapa: placaDoNome('noite') })); void verso; this.verso = verso;
    { const p = verso.geometry.attributes.uv; for (let i = 0; i < p.count; i++) p.setX(i, 1 - p.getX(i)); const ix = verso.geometry.index; if (ix) for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); } }
    for (const m of [this.faixa, verso]) m.userData.semSombra = true;
    this.update(0);
  }
  private readonly verso: THREE.Mesh;

  /** de metros do resort para a sala (com a ilha onde ela está agora) */
  ponto(x: number, y: number, z: number, alvo = new THREE.Vector3()): THREE.Vector3 { return alvo.set((x - ILHA.cx) * K, y * K + this.ilha.position.y, (z - ILHA.cz) * K).add(this.group.position); }
  /** a água em (s, l), `alto` metros acima dela */
  noRio(s: number, l: number, alto: number, alvo = new THREE.Vector3()): THREE.Vector3 { const p = noRio(s); return this.ponto(p.x + p.nx * l, nivel(s) * FUNDO + alto, p.z + p.nz * l, alvo); }
  static readonly S = S;

  update(dt: number): void {
    this.t += dt; const t = this.t; this.agua.tique(dt * 1.6);
    this.ilha.position.y = ILHA.topo + Math.sin(t * 0.7) * 0.018;
    // as nuvens
    const k = this.nuvens;
    this.dados.forEach((n, i) => { const q = suave(k, n.espera, n.espera + 0.58), a = n.a + (n.giro - n.a) * q + Math.sin(t * 0.11 + n.fase) * 0.09, r = n.r0 + (n.r1 - n.r0) * q + Math.sin(q * Math.PI) * 0.55, y = n.y0 + (n.y1 - n.y0) * q + Math.sin(q * Math.PI) * 0.26 + Math.sin(t * 0.8 + n.fase) * 0.014, e = n.t0 + (n.t1 - n.t0) * q; this.A.set(Math.cos(a) * r, y, Math.sin(a) * r); this.Q.setFromEuler(this.E.set(0, n.fase + a * 0.3, 0)); this.lote.setMatrixAt(i, this.M.compose(this.A, this.Q, this.B.set(e * 1.1, e, e))); }); this.lote.instanceMatrix.needsUpdate = true;
    // as luzes: acendem uma a uma, e de noite abrem o halo
    this.pontosDeLuz.forEach(([, , quando], i) => { const a = suave(this.luzes, quando * 0.85, quando * 0.85 + 0.12), pulso = a * (0.22 + this.noite * 0.78) * (1 + Math.sin(t * 2.1 + i) * 0.06); this.halos.setColorAt(i, this.cor.setScalar(pulso)); }); if (this.halos.instanceColor) this.halos.instanceColor.needsUpdate = true;
    this.roda.rotation.z = this.outraRoda.rotation.z = -t * 0.8; for (const f of this.fumacas) f.update(dt);
    // a boia: do cais até antes da barragem, rodando devagar (embaixo da casa grande e da ponte ela passa)
    const trecho = S.barragem - 4 - S.cais, s = S.cais + (t * 0.95) % trecho, some = Math.min(1, (s - S.cais) / 1.2, (S.barragem - 4 - s) / 1.2), l = Math.sin(s * 0.33) * 1.3, p = noRio(s); this.boia.position.set(p.x + p.nx * l, nivel(s) * FUNDO + 0.28 + Math.sin(t * 2.6) * 0.06, p.z + p.nz * l); this.boia.rotation.set(Math.sin(t * 1.9) * 0.05, t * 0.35, Math.cos(t * 1.7) * 0.05); this.boia.scale.setScalar(1.5 * Math.max(0.001, some));
    // a carpa: um pulo a cada seis segundos
    const c = (t % 6) / 1.25, onde = noRio(S.remanso - 1.5); this.peixe.visible = c < 1; if (c < 1) { const anda = (c - 0.5) * 4.6; this.peixe.position.set(onde.x + onde.tx * anda - onde.nx * 2, nivel(S.remanso) * FUNDO - 0.9 + Math.sin(c * Math.PI) * 4.4, onde.z + onde.tz * anda - onde.nz * 2); this.peixe.rotation.set((c - 0.5) * 2.5, Math.atan2(onde.tx, onde.tz), 0); }
    // o avião da faixa
    const v = this.aviaoNoAr; this.aviao.visible = v > 0.01; if (v > 0.01) {
      const a = -t * 0.32, r = 1.34; this.aviao.position.set(Math.cos(a) * r, 0.62 + Math.sin(t * 0.9) * 0.03 + (1 - v) * 0.5, Math.sin(a) * r); this.aviao.rotation.set(0, -a + Math.PI, Math.sin(t * 0.9) * 0.05); this.aviao.scale.setScalar(Math.max(0.001, v));
      for (const m of [this.faixa, this.verso]) { const g = m.geometry.attributes.position; for (let i = 0; i < g.count; i++) { const z = g.getZ(i), q = (-z - 0.15) / 0.62; g.setX(i, Math.sin(q * 6 - t * 6) * 0.018 * q + q * q * 0.16 + (m === this.verso ? 0.0012 : 0)); } g.needsUpdate = true; }
    }
  }
}
const sFim = (saida: ReadonlyArray<{ x: number; z: number }>): number => { const m = saida[Math.floor(saida.length / 2)]; return doRio(m.x, m.z).s; };
