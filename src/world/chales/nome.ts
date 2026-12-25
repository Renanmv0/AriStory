import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ARI, RENAN } from '../../characters/cast';
import type { GameAPI } from '../../core/types';
import { CHEGARAM_NA_CIDADEZINHA, DESTINO_VISTO } from '../../eventos/ViagemDosBebitos';
import { PALETTE as P } from '../../palette';
import { hex, serifa, texturaDePlaca } from '../moveisDaBoutique';

/**
 * =============================================== O NOME DO RESORT, NUM LUGAR SÓ
 *
 * O Renan (2026-12-25): "Vamos colocar o nome do resort algo relacionado com peixe […] um nome fofo, mas que soe bonito,
 * que soe como um lugar chique". Quem escolhe é ele: enquanto isso vale o `PROVISORIO`, e trocar é trocar UMA linha aqui
 * (o pórtico, a sala dos destinos, o painel de partidas, os cartões, as memórias e as falas leem tudo deste arquivo).
 *
 * `?aeroporto&nome=petit-poisson` mostra o jogo com outro nome da lista, para comparar nas placas de verdade.
 */
type Fala = readonly [string, string];
const A = ARI.name, R = RENAN.name;

export interface NomeDoResort {
  /** o nome inteiro, e as três letras do cartão de embarque */ nome: string; codigo: string; /** "a Villa Koi", "o Petit Poisson" */ artigo: 'a' | 'o';
  /** o painel de palhetas: até 14 letras, sem acento */ painel: string;
  /** os dois lendo o nome pela primeira vez (falas PROVISÓRIAS) */ lendo: readonly Fala[];
  /** o Seu Aquino contando por que se chama assim */ dono: readonly string[];
  /** a do Nemésio, VERDADEIRA */ curiosidade: string;
  /** e como a conversa acaba (`dono` é o Seu Aquino) */ fecho: readonly Fala[];
}

export const NOMES = {
  'villa-koi': {
    nome: 'Villa Koi', codigo: 'KOI', artigo: 'a', painel: 'VILLA KOI',
    lendo: [[R, 'Villa… Koi.'], [A, 'Koi é carpa. Aquele peixão colorido de laguinho.'], [R, 'A gente vai dormir num lugar com nome de peixe.'], [A, 'De peixe CHIQUE.']],
    dono: ['Koi é carpa, em japonês. Fui eu que batizei.', 'São três letras. Eu levei dois anos.'],
    curiosidade: 'Em japonês, "koi" é carpa. Escrito de outro jeito, a mesma palavra é amor.', fecho: [[A, 'Então é Villa AMOR.'], ['dono', 'É Villa CARPA. …Mas pode ser os dois.']],
  },
  'petit-poisson': {
    nome: 'Petit Poisson', codigo: 'PTP', artigo: 'o', painel: 'PETIT POISSON',
    lendo: [[R, 'Petit… Poison?'], [A, 'PoiSSon! É peixinho, em francês. Poison é veneno.'], [R, 'Um S faz muita diferença.'], [A, 'Faz a diferença entre férias e hospital.']],
    dono: ['Petit Poisson. Peixinho, em francês.', 'Eu queria Grand Poisson. O Nemésio achou que era sobre mim.'],
    curiosidade: 'Na França, a pegadinha do primeiro de abril se chama "peixe de abril": as crianças colam um peixe de papel nas costas dos outros.', fecho: [[R, 'E já colaram no senhor?'], ['dono', 'Todo ano. Eu finjo que não percebi.']],
  },
  'vila-peixe-lua': {
    nome: 'Vila Peixe-Lua', codigo: 'LUA', artigo: 'a', painel: 'VILA PEIXE-LUA',
    lendo: [[R, 'Vila Peixe-Lua.'], [A, 'Existe peixe-lua?'], [R, 'Existe. É redondo e tem cara de quem acabou de acordar.'], [A, 'Então é você.']],
    dono: ['Vila Peixe-Lua. O mais elegante dos redondos.', 'Eu me identifiquei.'],
    curiosidade: 'O peixe-lua é um dos peixes com osso mais pesados do mundo. E toma sol deitado de lado, boiando.', fecho: [[A, 'De lado? Boiando? No sol?'], ['dono', 'É o meu plano de aposentadoria.']],
  },
  'vila-lambari': {
    nome: 'Vila Lambari', codigo: 'LMB', artigo: 'a', painel: 'VILA LAMBARI',
    lendo: [[R, 'Vila Lambari.'], [A, 'Lambari é aquele peixinho prateado, miudinho.'], [R, 'Nome de peixe pequeno pra um lugar desse tamanho?'], [A, 'É pra ele não ficar metido.']],
    dono: ['Vila Lambari. Porque aqui dentro ninguém é grande demais.', 'Eu bati a cabeça na porta quando inaugurei, mas o princípio é esse.'],
    curiosidade: 'Lambari não é um peixe só: são mais de cem espécies diferentes com o mesmo apelido.', fecho: [[R, 'Todos se chamam lambari?'], ['dono', 'Igual Silva.']],
  },
} as const satisfies Record<string, NomeDoResort>;

/** o nome que vale enquanto o Renan não escolhe */
const PROVISORIO: keyof typeof NOMES = 'villa-koi';
const pedido = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('nome');
export const RESORT: NomeDoResort = NOMES[pedido && pedido in NOMES ? pedido as keyof typeof NOMES : PROVISORIO];
export const NOME_DO_RESORT = RESORT.nome;

/** sabem o nome do lugar: viram na sala, ou já chegaram lá uma vez */
export const sabemODestino = (g: Pick<GameAPI, 'flag'>): boolean => g.flag(DESTINO_VISTO) || g.flag(CHEGARAM_NA_CIDADEZINHA);

// ================================================================== o desenho: dois peixinhos se beijando, e o coração

/**
 * MEIO CORAÇÃO É UM PEIXE: o rabo na ponta de baixo, o corpo engordando na curva de fora e a boca no vão de cima. De `−1` a
 * `1` nos dois eixos, `lado` 1 é o da direita. O mesmo contorno serve ao canvas (a placa, o folheto, o cartão) e à geometria
 * (o pórtico, a plaquinha de latão).
 */
const EIXO = new THREE.CatmullRomCurve3(([[0.2, -0.6], [0.44, -0.38], [0.7, -0.02], [0.76, 0.34], [0.62, 0.62], [0.33, 0.655], [-0.012, 0.465]] as const).map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal');
/** fino no pé do rabo, gordo no meio, e a cabeça ainda redonda: é a barriga que separa peixe de cobra */
const gordura = (u: number): number => 0.055 + 0.25 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.02 + u * 0.8)), 1.5);
const PASSOS = 34;
interface Contorno { corpo: THREE.Vector2[]; rabo: THREE.Vector2[]; barbatana: THREE.Vector2[]; lado: THREE.Vector2[]; olho: THREE.Vector2; blush: THREE.Vector2; manchas: Array<readonly [THREE.Vector2, number]> }
function contornoDoPeixe(lado: 1 | -1): Contorno {
  const no = (u: number, fora: number): THREE.Vector2 => { const p = EIXO.getPointAt(u), t = EIXO.getTangentAt(u); return new THREE.Vector2((p.x + t.y * fora) * lado, p.y - t.x * fora); };
  const liso = (pontos: readonly THREE.Vector2[], n: number): THREE.Vector2[] => new THREE.CatmullRomCurve3(pontos.map((p) => new THREE.Vector3(p.x, p.y, 0)), false, 'centripetal').getPoints(n).map((p) => new THREE.Vector2(p.x, p.y));
  const a: THREE.Vector2[] = [], b: THREE.Vector2[] = [];
  for (let i = 0; i <= PASSOS; i++) { const u = i / PASSOS, r = gordura(u) * (u > 0.78 ? Math.sqrt(Math.max(0, 1 - ((u - 0.78) / 0.22) ** 2.2)) : 1); a.push(no(u, r * 1.02)); b.push(no(u, -r * 0.9)); }
  // (alisado: a garganta e o focinho sem quina)
  let corpo = [...a, ...b.reverse()]; for (let v = 0; v < 7; v++) corpo = corpo.map((p, i, l) => (i === 0 || i === PASSOS * 2 + 1 ? p : p.clone().multiplyScalar(0.5).addScaledVector(l[i - 1], 0.25).addScaledVector(l[(i + 1) % l.length], 0.25)));
  // o rabo é um leque de duas pontas, solto do corpo (os dois se cruzam na ponta de baixo do coração)
  const ponta = (x: number, y: number): THREE.Vector2 => new THREE.Vector2(x * lado, y);
  const rabo = liso([no(0.03, 0.05), ponta(0.3, -0.8), ponta(0.27, -1.0), ponta(0.12, -0.93), ponta(0.05, -0.87), ponta(-0.06, -0.88), ponta(-0.2, -0.86), ponta(-0.12, -0.69), no(0.03, -0.05)], 26);
  const barbatana = liso([no(0.34, gordura(0.34) - 0.05), no(0.38, gordura(0.38) + 0.07), no(0.48, gordura(0.48) + 0.13), no(0.6, gordura(0.6) + 0.11), no(0.7, gordura(0.7) - 0.03)], 16);
  // a nadadeira do peito, aberta para dentro do coração
  const nadadeira = liso([no(0.66, -gordura(0.66) + 0.06), no(0.6, -gordura(0.6) - 0.05), no(0.5, -gordura(0.5) - 0.11), no(0.47, -gordura(0.47) - 0.02), no(0.56, -gordura(0.56) + 0.05)], 14);
  return { corpo, rabo, barbatana, lado: nadadeira, olho: no(0.83, 0.05), blush: no(0.8, -0.09), manchas: [[no(0.22, 0.02), 0.1], [no(0.46, 0.09), 0.16], [no(0.68, 0.15), 0.1], [no(0.5, -0.16), 0.07]] };
}

/** os DOIS PEIXES EM CORAÇÃO num canvas, com o meio em (x, y) e `t` de meia altura; `ouro` pinta os dois de uma cor só */
export function pintarOsPeixes(c: CanvasRenderingContext2D, x: number, y: number, t: number, ouro?: string): void {
  c.save(); c.translate(x, y); c.scale(t, -t); c.lineJoin = 'round';
  const forma = (pontos: readonly THREE.Vector2[]): void => { c.beginPath(); pontos.forEach((p, i) => { if (i) c.lineTo(p.x, p.y); else c.moveTo(p.x, p.y); }); c.closePath(); };
  for (const lado of [1, -1] as const) {
    const q = contornoDoPeixe(lado), corpo = lado > 0 ? hex(P.koiLaranja) : hex(P.koiCreme), mancha = lado > 0 ? hex(P.koiCreme) : hex(P.koiLaranja);
    c.fillStyle = ouro ?? (lado > 0 ? hex(P.koiLaranjaFundo) : '#f3dfc2'); for (const f of [q.rabo, q.barbatana, q.lado]) { forma(f); c.fill(); }
    if (!ouro) { c.strokeStyle = 'rgba(120,60,30,0.3)'; c.lineWidth = 0.016; for (const f of [q.rabo, q.barbatana, q.lado]) { forma(f); c.stroke(); } }
    c.fillStyle = ouro ?? corpo; forma(q.corpo); c.fill();
    if (!ouro) { c.save(); forma(q.corpo); c.clip(); c.fillStyle = mancha; for (const [p, r] of q.manchas) { c.beginPath(); c.ellipse(p.x, p.y, r, r * 0.82, 0.6 * lado, 0, 7); c.fill(); } c.restore(); c.strokeStyle = 'rgba(120,60,30,0.35)'; c.lineWidth = 0.018; forma(q.corpo); c.stroke(); }
    if (!ouro) { c.fillStyle = 'rgba(255,120,130,0.55)'; c.beginPath(); c.arc(q.blush.x, q.blush.y, 0.05, 0, 7); c.fill(); }
    c.fillStyle = ouro ? 'rgba(20,36,74,0.95)' : hex(P.koiPreto); c.beginPath(); c.arc(q.olho.x, q.olho.y, 0.05, 0, 7); c.fill();
    if (!ouro) { c.fillStyle = '#fff'; c.beginPath(); c.arc(q.olho.x + 0.014, q.olho.y + 0.018, 0.018, 0, 7); c.fill(); }
  }
  c.restore();
}

/** os dois peixes em GEOMETRIA (a meia altura é `t`, a frente em `+Z`): `[a geometria, a cor]`, para a peça juntar com o resto dela */
export function peixesEmCoracao(t: number, prof: number, ouro?: number): Array<readonly [THREE.BufferGeometry, number]> {
  const chapa = (pontos: readonly THREE.Vector2[], p: number, z: number): THREE.BufferGeometry => {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pontos.map((v) => v.clone().multiplyScalar(t))), { depth: p, bevelEnabled: true, bevelThickness: p * 0.3, bevelSize: Math.min(p * 0.3, t * 0.02), bevelSegments: 2, curveSegments: 4 });
    return g.translate(0, 0, z);
  };
  const saida: Array<readonly [THREE.BufferGeometry, number]> = [];
  for (const lado of [1, -1] as const) {
    const q = contornoDoPeixe(lado), corpo = lado > 0 ? P.koiLaranja : P.koiCreme, fina = mergeGeometries([q.rabo, q.barbatana, q.lado].map((f) => chapa(f, prof * 0.55, prof * (lado > 0 ? 0.1 : 0.18))));
    saida.push([chapa(q.corpo, prof, 0), ouro ?? corpo]); if (fina) saida.push([fina, ouro ?? (lado > 0 ? P.koiLaranjaFundo : P.koiCreme)]);
    if (ouro === undefined) for (const [p, r] of q.manchas) saida.push([new THREE.SphereGeometry(1, 14, 8).scale(r * t * 0.86, r * t * 0.7, prof * 0.2).translate(p.x * t, p.y * t, prof * 1.27), lado > 0 ? P.koiCreme : P.koiLaranja]);
    saida.push([new THREE.SphereGeometry(t * 0.052, 10, 8).translate(q.olho.x * t, q.olho.y * t, prof * 1.3), P.koiPreto]);
  }
  return saida;
}

// ================================================================== as placas

export type JeitoDaPlaca = 'latao' | 'noite' | 'madeira';
/** a PLACA com os peixes e o nome (deitada; `proporcao` é largura sobre altura) */
export function placaDoNome(jeito: JeitoDaPlaca, proporcao = 3.4): THREE.CanvasTexture {
  return texturaDePlaca(`resort-placa-${RESORT.nome}-${jeito}-${proporcao}`, 1024, Math.round(1024 / proporcao), (c, w, h) => {
    const fundo = c.createLinearGradient(0, 0, 0, h);
    if (jeito === 'latao') { fundo.addColorStop(0, hex(P.destinoLataoClaro)); fundo.addColorStop(0.5, '#e3b862'); fundo.addColorStop(1, hex(P.destinoLatao)); }
    else if (jeito === 'noite') { fundo.addColorStop(0, hex(P.destinoNoite)); fundo.addColorStop(1, hex(P.destinoNoiteFunda)); }
    // a tábua: o veio deitado, claro, com o nome pirografado
    if (jeito === 'madeira') { c.fillStyle = '#e9c594'; c.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const y = h * (i + 0.5) / 26, o = Math.sin(i * 2.7) * h * 0.02; c.strokeStyle = i % 3 ? 'rgba(150,95,45,0.13)' : 'rgba(150,95,45,0.24)'; c.lineWidth = 1.5 + (i % 4); c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + o * 2, w * 0.62, y - o * 2.4, w, y + o); c.stroke(); } }
    if (jeito !== 'madeira') { c.fillStyle = fundo; c.fillRect(0, 0, w, h); c.strokeStyle = jeito === 'latao' ? 'rgba(110,72,18,0.75)' : hex(P.destinoLatao); c.lineWidth = h * 0.02; c.beginPath(); c.roundRect(h * 0.06, h * 0.06, w - h * 0.12, h * 0.88, h * 0.07); c.stroke(); }
    const t = h * 0.33; pintarOsPeixes(c, h * 0.52, h * 0.53, t, undefined);
    c.fillStyle = jeito === 'latao' ? '#4a2f10' : jeito === 'noite' ? hex(P.destinoLataoClaro) : '#5a3218'; c.textAlign = 'center'; c.textBaseline = 'middle';
    let px = h * 0.5; const livre = w - h * 1.12; c.font = serifa(px); while (c.measureText(RESORT.nome).width > livre && px > 8) { px -= 2; c.font = serifa(px); }
    c.fillText(RESORT.nome, h * 0.98 + livre / 2, h * 0.46);
    c.font = serifa(h * 0.125, true); c.fillText('chalés do rio', h * 0.98 + livre / 2, h * 0.8);
  });
}
