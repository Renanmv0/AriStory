import * as THREE from 'three';
import { toon } from '../core/materials';
import type { ItemDef, MedidasCorpo } from '../core/types';
import { PALETTE as P } from '../palette';
import { NOME_DO_RESORT, peixesEmCoracao } from './chales/nome';
import { tuboAfinado } from './fantasiasDaCaca';
import { fundir } from './fundir';
import { ACHATA, alturas, chapa, corpete, evase, mangaComprida, naPele, naPeleOlhando, noTronco, saiaViva, torneada } from './roupasDaBoutique';
import { camadaDeSola, pe } from './roupasDePiscina';
import { novaTextura, sorteio } from './texturasDeChao';
import { raioDoTronco, textoEmArco } from './uniformeDosGatitos';

/**
 * ==================================================== O CONJUNTO DE PEIXINHO
 *
 * Os roupões que ficavam pendurados nos guarda-roupas dos chalés viraram roupa de verdade (pedido do Renan, 2026-12-28): o
 * presente do Seu Aquino para os hóspedes. São três peças, em azul e em vermelho:
 *
 * | vaga   | a peça                                                                                                   |
 * |--------|----------------------------------------------------------------------------------------------------------|
 * | tronco | o ROUPÃO felpudo: a gola xale, o cinto amarrado, o peixinho no bolso e as duas carpas do resort nas costas |
 * | pés    | as PANTUFAS que são dois peixes gordinhos, de boca aberta engolindo o pé                                   |
 * | cabeça | a TOALHA enrolada no cabelo, com a torcida na frente e um peixinho de presilha                             |
 *
 * `cor` é o felpudo (nas pantufas, o peixe) e `corDetalhe` é o vivo: o ateliê pinta os dois. A saia do roupão é a `saiaViva`
 * em dois painéis transpassados, como o casaco trench: abre na passada e cai do colo de quem senta.
 */

const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

/** a FELPA: tufinhos macios fora de grade, quase brancos (o material multiplica a cor da ficha) */
function felpa(lado = 0.13): THREE.CanvasTexture {
  return novaTextura('felpa-de-roupao', lado, (c, s) => {
    const rnd = sorteio(4412); c.fillStyle = css(0xfafafa); c.fillRect(0, 0, s, s);
    for (let i = 0; i < 520; i++) {
      const x = rnd() * s, y = rnd() * s, r = s * (0.022 + rnd() * 0.02), claro = rnd() > 0.5;
      for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) {
        if (x + dx < -r || x + dx > s + r || y + dy < -r || y + dy > s + r) continue;
        const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); g.addColorStop(0, claro ? 'rgba(255,255,255,0.75)' : 'rgba(222,222,222,0.36)'); g.addColorStop(1, claro ? 'rgba(255,255,255,0)' : 'rgba(222,222,222,0)');
        c.fillStyle = g; c.beginPath(); c.arc(x + dx, y + dy, r, 0, 7); c.fill();
      }
    }
  });
}

/** o PEIXINHO bordado, olhando para `+Z`, com `e` de comprimento: o corpo gordo, o rabo de coração, a nadadeira e o olho */
function peixinho(e: number, corpo: number = P.koiLaranja, claro: number = P.koiCreme): THREE.Group {
  const g = new THREE.Group(), f = new THREE.Shape(); f.moveTo(-0.5, 0); f.bezierCurveTo(-0.44, 0.3, -0.02, 0.34, 0.24, 0.05); f.bezierCurveTo(0.34, 0.2, 0.44, 0.27, 0.5, 0.2); f.quadraticCurveTo(0.42, 0, 0.5, -0.2); f.bezierCurveTo(0.44, -0.27, 0.34, -0.2, 0.24, -0.05); f.bezierCurveTo(-0.02, -0.34, -0.44, -0.3, -0.5, 0);
  g.add(new THREE.Mesh(chapa(f, 0.05, 0.035, 8, 1), toon(corpo)));
  const mancha = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8).scale(0.1, 0.12, 0.03), toon(claro)); mancha.position.set(0.02, 0.06, 0.085); g.add(mancha);
  const olho = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8).scale(0.055, 0.06, 0.035), toon(P.koiPreto)); olho.position.set(-0.29, 0.05, 0.085); g.add(olho);
  const luz = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), toon(0xffffff)); luz.position.set(-0.305, 0.075, 0.118); g.add(luz);
  g.scale.setScalar(e); return g;
}

// ================================================================== o roupão

/**
 * A GOLA XALE: uma faixa gorda que sobe de um lado do transpasse, dá a volta atrás do pescoço e desce do outro. O caminho é
 * `(ângulo, altura)` na pele do tronco, e cada fatia é um travesseirinho — cheia no meio e fina nas beiras.
 */
function golaXale(m: MedidasCorpo, caminho: ReadonlyArray<readonly [number, number]>, larga: number, gorda: number, folga: number): { faixa: THREE.BufferGeometry; beira: THREE.BufferGeometry } {
  const R = alturas(m).r, fio = new THREE.CatmullRomCurve3(caminho.map(([a, y]) => new THREE.Vector3(a * R, y, 0)), false, 'centripetal'), N = 84, K = 9, pos: number[] = [], uv: number[] = [], idx: number[] = [], borda: THREE.Vector3[] = [];
  let andou = 0; const antes = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    const u = i / N, p = fio.getPoint(u), t = fio.getTangent(u); if (i) andou += p.distanceTo(antes); antes.copy(p);
    // (o lado de fora da gola é o de baixo: a direita de quem anda pelo caminho; afina nas duas pontas, no cinto)
    const l = larga * (0.55 + 0.45 * Math.min(1, Math.min(u, 1 - u) * 7)), nx = t.y, ny = -t.x;
    for (let k = 0; k <= K; k++) { const v = k / K, sai = gorda * Math.pow(Math.sin(Math.PI * Math.min(1, 0.04 + v * 0.93)), 0.6), q = naPele(m, (p.x + nx * l * v) / R, p.y + ny * l * v, folga), n = new THREE.Vector3(q.x, 0, q.z / ACHATA).normalize(); q.addScaledVector(n, sai); pos.push(q.x, q.y, q.z); uv.push(andou, l * v); if (k === K - 1 && i % 2 === 0) borda.push(q.clone().addScaledVector(n, gorda * 0.12)); }
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const faixa = new THREE.BufferGeometry(); faixa.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); faixa.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); faixa.setIndex(idx); faixa.computeVertexNormals();
  return { faixa, beira: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(borda), 110, m.h * 0.0032, 6) };
}

export function roupaoDePeixinho(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group(), { h } = m, c = alturas(m), FOLGA = 1.1, cor = peca?.cor ?? P.roupaoFelpudo, vivo = peca?.corDetalhe ?? P.chalePortaAzul;
  const pano = toon(cor, { mapa: felpa() }), duplo = toon(cor, { mapa: felpa(), doubleSide: true }), fita = toon(vivo, { mapa: felpa() }), fitaDupla = toon(vivo, { mapa: felpa(), doubleSide: true });
  const por = (geo: THREE.BufferGeometry, mat: THREE.Material): THREE.Mesh => { const o = new THREE.Mesh(geo, mat); g.add(o); return o; };
  const yCinto = c.cintura + h * 0.014, yGola = c.cilindroAlto + c.r * 0.52, yV = yCinto + h * 0.03;
  // ---- o corpo, com o decote em V que o transpasse deixa (atrás do pescoço ele fecha alto)
  const decote = (a: number): number => { const k = Math.min(1, Math.abs(a) / 0.58); return THREE.MathUtils.lerp(yV, yGola, k * (0.75 + 0.25 * k)); };
  por(corpete(m, { decote, folga: FOLGA }), pano);
  const metade = [0.1, 0.22, 0.38, 0.54, 0.78, 1.4, 2.3], vira = (a: number): number => (a < 0.58 ? decote(a) - h * 0.001 : yGola - h * 0.002);
  const caminho: Array<[number, number]> = [[-0.16, yCinto + h * 0.012], ...metade.map((a) => [a - 0.02, vira(a)] as [number, number]), [Math.PI, yGola - h * 0.002], ...[...metade].reverse().map((a) => [Math.PI * 2 - a + 0.02, vira(a)] as [number, number]), [Math.PI * 2 + 0.04, yCinto + h * 0.012]];
  const gola = golaXale(m, caminho, h * 0.027, h * 0.011, FOLGA + 0.012); por(gola.faixa, fitaDupla); por(gola.beira, pano);

  // ---- o bolso do peito, com o vivo na boca e o peixinho saindo dele
  const xB = h * 0.064, yB = yCinto + h * 0.05, lb = h * 0.021, ab = h * 0.034, bolso = new THREE.Shape(); bolso.moveTo(xB - lb, yB); bolso.lineTo(xB + lb, yB); bolso.lineTo(xB + lb, yB - ab * 0.72); bolso.quadraticCurveTo(xB + lb, yB - ab, xB + lb * 0.4, yB - ab); bolso.lineTo(xB - lb * 0.4, yB - ab); bolso.quadraticCurveTo(xB - lb, yB - ab, xB - lb, yB - ab * 0.72); bolso.closePath();
  por(noTronco(chapa(bolso, h * 0.003, h * 0.002, 6), m, FOLGA + 0.01), pano); const boca = new THREE.Shape(); boca.moveTo(xB - lb * 1.04, yB + h * 0.003); boca.lineTo(xB + lb * 1.04, yB + h * 0.003); boca.lineTo(xB + lb * 1.04, yB - h * 0.006); boca.lineTo(xB - lb * 1.04, yB - h * 0.006); boca.closePath(); por(noTronco(chapa(boca, h * 0.005, h * 0.002, 2), m, FOLGA + 0.01), fita);
  const p = peixinho(h * 0.04); g.add(naPeleOlhando(p, m, xB / (raioDoTronco(m, yB) * FOLGA), yB + h * 0.006, FOLGA + 0.06)); p.rotateZ(-0.9);

  // ---- nas costas, as duas carpas do resort se beijando, e o nome embaixo (baixo o bastante para a juba do Ari não cobrir)
  const yK = yCinto + h * 0.096, meia = Math.PI * raioDoTronco(m, yK) * (FOLGA + 0.008);
  const remendo = new THREE.Shape(); remendo.absarc(meia, yK, h * 0.056, 0, Math.PI * 2, false); por(noTronco(chapa(remendo, h * 0.002, h * 0.0018, 20), m, FOLGA + 0.008), fita); for (const [geo, tinta] of peixesEmCoracao(h * 0.043, h * 0.0035)) por(noTronco(geo.translate(meia, yK + h * 0.004, h * 0.003), m, FOLGA + 0.008), toon(tinta));
  textoEmArco(g, NOME_DO_RESORT.toUpperCase(), { y: yCinto + h * 0.027, raio: raioDoTronco(m, yCinto + h * 0.025) * (FOLGA + 0.035), achata: ACHATA, passo: 0.15, curva: 0, inclina: 0, alto: h * 0.02, cor: vivo, costas: true });

  // ---- o cinto felpudo, o nó e as duas pontas caindo de lado
  const rC = raioDoTronco(m, yCinto) * FOLGA + h * 0.005, cinto = torneada([[rC, yCinto - h * 0.013], [rC * 1.03, yCinto - h * 0.008], [rC * 1.03, yCinto + h * 0.008], [rC, yCinto + h * 0.013]], 0, () => 0, 56); cinto.scale(1, 1, ACHATA); por(cinto, fita);
  const no = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10).scale(h * 0.016, h * 0.0145, h * 0.011), fita); g.add(naPeleOlhando(no, m, -0.2, yCinto, FOLGA + 0.13));
  for (const s of [-1, 1]) { const alca = new THREE.Mesh(new THREE.TorusGeometry(h * 0.0125, h * 0.0052, 7, 18).scale(1.35, 0.8, 1), fita), q = new THREE.Group(); alca.position.x = s * h * 0.018; alca.rotation.z = s * 0.3; q.add(alca); g.add(naPeleOlhando(q, m, -0.2, yCinto, FOLGA + 0.13)); }
  for (const [a, cai, gira] of [[-0.27, 0.088, -0.1], [-0.1, 0.07, 0.16]] as const) { const f = new THREE.Shape(), l = h * 0.0095, L = h * cai; f.moveTo(-l * 0.8, 0); f.lineTo(l * 0.8, 0); f.lineTo(l, -L); f.lineTo(-l, -L); f.closePath(); const q = new THREE.Group(); q.add(new THREE.Mesh(chapa(f, h * 0.003, h * 0.0025, 2), fitaDupla)); g.add(naPeleOlhando(q, m, a, yCinto - h * 0.002, FOLGA + 0.17)); q.rotateZ(gira); q.rotateX(-0.22); }

  // ---- a saia, até o joelho: dois painéis transpassados com a barra no vivo
  const r0 = raioDoTronco(m, c.cintura) * FOLGA + h * 0.006, raio = evase(r0, c.r * 1.8, 6, h * 0.0035, 0.85), yTopo = yCinto + h * 0.004, yBarra = c.quadril - h * 0.135, materiais = [duplo, fitaDupla];
  g.add(saiaViva(m, { yTopo, yBarra, raio, arco: [-0.3, Math.PI + 0.1], colunas: 48, cortes: [0.92] }, materiais)); g.add(saiaViva(m, { yTopo, yBarra, raio, arco: [-Math.PI - 0.1, 0.46], colunas: 48, cortes: [0.92], camada: h * 0.005 }, materiais));
  return fundir(g);
}

/** a manga larga de quimono curto, com o punho virado no vivo */
export function mangaDoRoupao(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group(), { h, w } = m, pano = toon(peca?.cor ?? P.roupaoFelpudo, { mapa: felpa() }), fita = toon(peca?.corDetalhe ?? P.chalePortaAzul, { mapa: felpa() }), y = -h * 0.198, r = h * 0.0615 * w;
  g.add(mangaComprida(m, pano, { ombro: 0.06, cotovelo: 0.059, punho: 0.06, ate: 0.214 }));
  // (o ombro: a tampa da manga, para a pele do braço não furar o pano)
  g.add(new THREE.Mesh(new THREE.SphereGeometry(h * 0.05 * w, 18, 12), pano));
  g.add(new THREE.Mesh(torneada([[r * 0.8, y - h * 0.0205], [r * 0.98, y - h * 0.021], [r * 1.05, y - h * 0.014], [r * 1.05, y + h * 0.011], [r * 0.97, y + h * 0.0165]], 0, () => 0, 28), fita));
  return fundir(g);
}

// ================================================================== as pantufas

/** a PANTUFA-PEIXE: o corpo gordo de pelúcia, a boca aberta em volta do tornozelo, os olhões no alto do bico, as nadadeiras e o rabo no calcanhar */
export function pantufaDePeixe(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group(), h = m.h, p = pe(m), cor = peca?.cor ?? P.chalePortaAzul, claro = peca?.corDetalhe ?? P.koiCreme, pelo = toon(cor, { mapa: felpa(0.09) }), barriga = toon(claro, { mapa: felpa(0.09) }), escuro = toon(new THREE.Color(cor).multiplyScalar(0.8).getHex(), { mapa: felpa(0.09) });
  const por = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); g.add(o); return o; };
  g.add(camadaDeSola(m, p.chao, h * 0.007, P.koiCreme, 1.1));
  const A = p.meiaLargura * 1.42, B = h * 0.036, C = p.meioComprimento * 1.3, y0 = p.chao + h * 0.021, z0 = p.z + h * 0.005;
  // (a barriga senta na sola: o que passaria dela para baixo é achatado, senão o peixe furava o chão)
  const assenta = (g: THREE.BufferGeometry, piso: number): THREE.BufferGeometry => { const q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, Math.max(q.getY(i), piso)); g.computeVertexNormals(); return g; };
  por(assenta(new THREE.SphereGeometry(1, 26, 18).scale(A, B, C), -h * 0.0165), pelo, 0, y0, z0); por(assenta(new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, Math.PI * 0.56, Math.PI * 0.44).scale(A * 1.03, B * 1.04, C * 1.03), -h * 0.0175), barriga, 0, y0, z0);
  /** um ponto na pele do peixe: `x` de lado e `f` de 0 (meio) a 1 (focinho) */
  const naPeleDoPeixe = (x: number, f: number): THREE.Vector3 => new THREE.Vector3(x, y0 + B * Math.sqrt(Math.max(0, 1 - f * f - (x / A) ** 2)), z0 + f * C);
  // o tornozelo sai pela GOLA (a guelra do peixe): dois anéis gordinhos
  for (const [r, y, mat] of [[0.041, 0.047, barriga], [0.036, 0.058, escuro]] as const) por(new THREE.TorusGeometry(h * r * m.w, h * 0.0085, 9, 24).rotateX(Math.PI / 2), mat, 0, p.chao + h * y, p.z - h * 0.02);
  for (const s of [-1, 1] as const) {
    const q = naPeleDoPeixe(s * h * 0.0155, 0.6), o = new THREE.Group(); o.add(new THREE.Mesh(new THREE.SphereGeometry(h * 0.0112, 14, 10), toon(0xffffff))); const pupila = new THREE.Mesh(new THREE.SphereGeometry(h * 0.0072, 12, 9), toon(P.koiPreto)); pupila.position.set(0, h * 0.0012, h * 0.0062); o.add(pupila); const luz = new THREE.Mesh(new THREE.SphereGeometry(h * 0.0024, 7, 5), toon(0xffffff)); luz.position.set(-h * 0.0028, h * 0.004, h * 0.0118); o.add(luz); o.position.copy(q).add(new THREE.Vector3(0, h * 0.002, 0)); o.lookAt(q.x + s * h * 0.02, q.y + h * 0.045, q.z + h * 0.05); g.add(o);
    // a nadadeira de lado, aberta e um tico caída
    const f = new THREE.Shape(); f.moveTo(0, -0.012); f.bezierCurveTo(0.018, -0.016, 0.034, -0.03, 0.034, -0.012); f.bezierCurveTo(0.036, 0.004, 0.018, 0.012, 0, 0.011); const n = por(chapa(f, 0.004, 0.003, 8, 1).scale(h, h, h), escuro, s * A * 0.9, y0 + h * 0.004, z0 + C * 0.02); n.rotation.set(-Math.PI / 2 + 0.25, 0, s > 0 ? 0 : Math.PI, 'YXZ'); n.rotation.y = s * -0.22;
  }
  // a boquinha de beijo no focinho, e a crista no alto entre os olhos e a gola
  por(new THREE.TorusGeometry(h * 0.0085, h * 0.0038, 8, 18), toon(P.koiLaranja), 0, y0 + h * 0.001, z0 + C * 0.985); const crista = new THREE.Shape(); crista.moveTo(-0.016, 0); crista.bezierCurveTo(-0.012, 0.022, 0.004, 0.024, 0.014, 0.0); crista.closePath(); const k = por(chapa(crista, 0.004, 0.003, 8, 1).scale(h, h, h).translate(0, 0, -h * 0.002).rotateY(Math.PI / 2), escuro, 0, y0 + B * 0.9, z0 + C * 0.3); k.rotation.x = 0.28;
  // o rabo no calcanhar, em pé, de duas pontas
  const rabo = new THREE.Shape(); rabo.moveTo(-0.006, 0); rabo.bezierCurveTo(-0.012, 0.016, -0.036, 0.022, -0.03, 0.046); rabo.bezierCurveTo(-0.016, 0.046, -0.006, 0.04, 0, 0.031); rabo.bezierCurveTo(0.006, 0.04, 0.016, 0.046, 0.03, 0.046); rabo.bezierCurveTo(0.036, 0.022, 0.012, 0.016, 0.006, 0); rabo.closePath();
  const r = por(chapa(rabo, 0.005, 0.0035, 8, 1).scale(h, h, h), escuro, 0, y0 + h * 0.006, z0 - C * 0.97); r.rotation.x = -0.5;
  return fundir(g);
}

// ================================================================== a toalha na cabeça

/**
 * a TOALHA ENROLADA de quem saiu do banho: ela esconde o cabelo (`cobreCabelo`), estufa para cima e tomba para trás, com as
 * dobras girando até a torcida; as duas pontas cruzam na testa, e quem segura é o peixinho
 */
export function toalhaNaCabeca(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group(), r = m.headR, cor = peca?.cor ?? P.roupaoFelpudo, vivo = peca?.corDetalhe ?? P.chalePortaAzul, pano = toon(cor, { mapa: felpa() }), fita = toon(vivo, { mapa: felpa() });
  /** até onde ela desce: a linha da testa na frente, a nuca atrás */
  const ate = (fi: number): number => 0.98 + 1.0 * Math.pow(0.5 - 0.5 * Math.cos(fi), 0.62);
  const ponto = (fi: number, te: number, sai = 0): THREE.Vector3 => {
    const alto = Math.pow(Math.max(0, 1 - te / 1.25), 0.85), dobra = Math.pow(Math.max(0, Math.sin(fi * 4 + te * 3.4)), 3) * r * 0.05 * Math.min(1, te * 2.2), R = r * (1.05 + 0.2 * Math.sin(Math.PI * Math.min(1, te / ate(fi)) ** 1.5)) + sai - dobra;
    return new THREE.Vector3(Math.sin(te) * Math.sin(fi) * R, Math.cos(te) * R + alto * r * 0.44, Math.sin(te) * Math.cos(fi) * R - alto * r * 0.2);
  };
  const NC = 72, NL = 18, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= NC; i++) for (let k = 0; k <= NL; k++) { const fi = -Math.PI + (i / NC) * Math.PI * 2, te = (k / NL) * ate(fi), p = ponto(fi, te); pos.push(p.x, p.y, p.z); uv.push(fi * r, te * r); if (i < NC && k < NL) { const a = i * (NL + 1) + k, b = a + NL + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } }
  const casca = new THREE.BufferGeometry(); casca.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); casca.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); casca.setIndex(idx); casca.computeVertexNormals(); g.add(new THREE.Mesh(casca, pano));
  // as duas pontas: cada uma vem da nuca, passa por cima da orelha e sobe na testa, cruzando a outra
  for (const s of [-1, 1] as const) {
    const fio = (sai: number, desce: number): THREE.CatmullRomCurve3 => new THREE.CatmullRomCurve3(([[Math.PI * 0.98, 0.1], [2.4, 0.06], [1.6, 0.03], [0.9, 0.03], [0.35, 0.1], [0, 0.24], [-0.34, 0.46]] as const).map(([f, sobe]) => ponto(s * f, ate(f) - sobe + desce, sai * r)));
    const sai = s > 0 ? -0.005 : -0.045; g.add(new THREE.Mesh(tuboAfinado(fio(sai, 0), 70, r * 0.09, r * 0.085, 10), pano)); g.add(new THREE.Mesh(tuboAfinado(fio(sai + 0.066, 0.035), 70, r * 0.03, r * 0.027, 7), fita));
  }
  // a torcida: três cordões trançados, da testa para o alto e para trás
  const eixo = new THREE.CatmullRomCurve3([ponto(0, 0.72, r * 0.02), ponto(0, 0.4, r * 0.1), ponto(0, 0.05, r * 0.13), ponto(Math.PI, 0.4, r * 0.1), ponto(Math.PI, 0.9, r * 0.05), ponto(Math.PI, 1.4, r * 0.02)]);
  for (let k = 0; k < 3; k++) { const q: THREE.Vector3[] = [], N = 44; for (let i = 0; i <= N; i++) { const u = i / N, p = eixo.getPoint(u), t = eixo.getTangent(u), b = new THREE.Vector3(1, 0, 0), n = new THREE.Vector3().crossVectors(b, t).normalize(), a = u * 11 + (k * Math.PI * 2) / 3, d = r * 0.1 * Math.min(1, 0.35 + u * 3) * (1 - u * 0.45); q.push(p.addScaledVector(b, Math.cos(a) * d).addScaledVector(n, Math.sin(a) * d)); } g.add(new THREE.Mesh(tuboAfinado(new THREE.CatmullRomCurve3(q), 70, r * 0.115, r * 0.07, 9), k === 1 ? fita : pano)); }
  // o cabelo que escapou: os cachinhos da franja embaixo do cruzado, os de cima das orelhas e os da nuca
  const fio = toon(m.corDoCabelo ?? P.wood);
  for (const [fi, desce, tam] of [[-0.62, 0.02, 0.15], [-0.36, 0.07, 0.17], [-0.1, 0.06, 0.16], [0.16, 0.09, 0.18], [0.44, 0.05, 0.16], [0.68, 0.0, 0.14], [-1.62, 0.04, 0.14], [1.62, 0.04, 0.14], [2.55, 0.05, 0.15], [2.95, 0.09, 0.16], [-2.55, 0.05, 0.15], [-2.9, 0.08, 0.16]] as const) {
    const te = ate(fi) + desce - 0.02, R = r * 0.99, o = new THREE.Mesh(new THREE.SphereGeometry(r * tam, 12, 9).scale(1, 0.92, 0.62), fio); o.position.set(Math.sin(te) * Math.sin(fi) * R, Math.cos(te) * R, Math.sin(te) * Math.cos(fi) * R); o.lookAt(o.position.clone().multiplyScalar(2)); g.add(o);
  }
  // a presilha, em cima do cruzado
  const q = ponto(0.12, 0.8, r * 0.17), f = peixinho(r * 0.5); f.position.copy(q); f.lookAt(q.clone().add(new THREE.Vector3(0.08, 0.35, 1))); f.rotateZ(0.12); g.add(f);
  return fundir(g);
}
