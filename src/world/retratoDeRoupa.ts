import * as THREE from 'three';
import { CharacterRig } from '../characters/CharacterRig';
import { ARI } from '../characters/cast';
import type { CharacterSpec } from '../characters/spec';
import { toon } from '../core/materials';
import type { ItemDef, SlotRoupa } from '../core/types';
import { PALETTE as P } from '../palette';
import { modeloDoItem, temModelo } from './itens';
import { caixaDe } from './medirPeca';
import { chaveDaTinta, type TintaDaPeca } from './tintas';

/**
 * O RETRATO DE CADA ROUPA: a peça de verdade, vestida num MANEQUIM de pano (o mesmo corpo da dupla, todo em linho, sem rosto) e
 * fotografada só no pedaço que interessa — o chapéu na cabeça, o vestido no busto de costureira, o sapato no pé. É o que os
 * armários mostram no lugar do quadradinho com emoji (`docs/REVISAO-DAS-TELAS.md`, §2).
 *
 * LEVE NO CELULAR: são mais de duzentas peças, então a foto só é tirada quando o cartão aparece na tela, uma por vez, no tempo
 * que sobra de cada quadro, e fica guardada (a tinta do ateliê pede foto nova, porque muda a chave). Um renderizador e um
 * manequim só, montados na primeira foto.
 */
const LADO = 288;

const MANEQUIM: CharacterSpec = {
  ...ARI, id: 'manequim', name: '', blush: undefined, accessories: [],
  skin: P.manequimLinho, eyes: P.manequimLinho, shirt: P.manequimLinho, pants: P.manequimLinho, shoes: P.manequimLinho, swim: P.manequimLinho,
  hair: { ...ARI.hair, color: P.manequimCabelo, tips: P.manequimCabelo },
};

interface Estudio { renderer: THREE.WebGLRenderer; cena: THREE.Scene; camera: THREE.PerspectiveCamera; rig: CharacterRig; busto: THREE.Group; pe: THREE.Mesh; quadril: THREE.Mesh }
let estudio: Estudio | null = null;

function montar(): Estudio {
  if (estudio) return estudio;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(LADO, LADO, false);
  const cena = new THREE.Scene();
  // a mesma luz do boneco do painel (`characters/Previa.ts`), para a cor sair igual nos dois
  cena.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.5));
  const sol = new THREE.DirectionalLight(0xfff4e0, 1.5); sol.position.set(3, 5, 4); cena.add(sol);
  const contra = new THREE.DirectionalLight(0xbfd8ff, 0.5); contra.position.set(-3, 2, -3); cena.add(contra);
  const rig = new CharacterRig(MANEQUIM);
  for (const o of rig.pedacos.rosto) o.visible = false;
  cena.add(rig.group);
  // o busto de costureira: a tampa de madeira no pescoço e o pé torneado embaixo do quadril
  const h = MANEQUIM.height, busto = new THREE.Group(), madeira = toon(P.manequimMadeira);
  const perfil = [[0, 0.062], [0.012, 0.06], [0.017, 0.05], [0.012, 0.04], [0.016, 0.034], [0.034, 0.028], [0.038, 0.012], [0.036, 0]].map(([r, y]) => new THREE.Vector2(r * h, y * h));
  const tampa = new THREE.Mesh(new THREE.LatheGeometry(perfil.reverse(), 20), madeira); tampa.position.y = h * 0.585; busto.add(tampa);
  const pe = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.013, h * 0.013, h * 0.5, 12), madeira); pe.position.y = h * 0.05;
  // o quadril de vestir calça: a calça lisa é só a perna pintada (o tronco é da camiseta), e sozinha não lia como calça
  const contorno = [[0, 0.236], [0.04, 0.238], [0.07, 0.25], [0.08, 0.272], [0.083, 0.3], [0.079, 0.345], [0.078, 0.348], [0.082, 0.35], [0.082, 0.37], [0.077, 0.372], [0, 0.366]].map(([r, y]) => new THREE.Vector2(r * h, y * h));
  const quadril = new THREE.Mesh(new THREE.LatheGeometry(contorno, 24), madeira); quadril.scale.z = 0.86; quadril.visible = false;
  rig.pedacos.corpo.add(busto, pe, quadril);
  estudio = { renderer, cena, camera: new THREE.PerspectiveCamera(24, 1, 0.05, 30), rig, busto, pe, quadril };
  return estudio;
}

/** veste, posa, enquadra e fotografa: o canvas do estúdio fica com a foto */
function fotografar(peca: ItemDef, tinta?: TintaDaPeca): HTMLCanvasElement {
  const e = montar(), { rig } = e, slot = peca.slot ?? 'tronco', h = MANEQUIM.height;
  const patins = slot === 'pes' && (peca.enfeite !== undefined || peca.id.startsWith('patins'));
  rig.vestirRoupa({ [slot]: peca.id }, tinta ? { [peca.id]: tinta } : {});
  const campeao = peca.id === 'chapeu-ping-pong'; rig.setCampeao(campeao);
  rig.setPatins(patins, patins ? peca : null);
  rig.update(1 / 60, 0); rig.abrirBracos(slot === 'maos' ? 0.12 : 0.3);
  rig.group.rotation.y = 0; rig.group.updateMatrixWorld(true);
  const p = rig.pedacos, daPeca = p.roupa(slot), crua = caixaDe(daPeca), chao = rig.group.getWorldPosition(new THREE.Vector3()).y;
  // a gargantilha e a gravatinha moram na cabeça, mas são do PESCOÇO: aparecem no busto
  const noPescoco = slot === 'cabeca' && !crua.isEmpty() && crua.max.y - chao < h * 0.66 && crua.max.z - crua.min.z > 0.06 * h;
  const naCabeca = !noPescoco && (slot === 'cabeca' || (slot === 'acessorio' && peca.presoEm === 'cabeca')), doTronco = !naCabeca && (noPescoco || slot === 'tronco' || slot === 'acessorio');
  // ---- só o pedaço que veste a peça
  const some = new Set<THREE.Object3D>(rig.group.children.filter((o) => o !== p.corpo)); // (a sombra redonda do chão)
  if (naCabeca) for (const o of p.corpo.children) { if (o !== p.cabeca) some.add(o); }
  else if (noPescoco) for (const o of p.cabeca.children) { if (!daPeca.includes(o)) some.add(o); }
  else some.add(p.cabeca);
  if (doTronco) for (const o of p.pernas) some.add(o); else { some.add(e.busto); some.add(e.pe); }
  if (slot === 'pernas' || slot === 'pes') for (const o of p.bracos) some.add(o);
  // a calça que é só perna (sem cós próprio) ganha o quadril na cor dela, e sai sozinha, sem o corpo
  const soPerna = slot === 'pernas' && peca.cor !== undefined && !peca.extraQuadril && (!peca.extra || peca.id === 'calca-de-vampiro');
  if (soPerna) {
    e.quadril.material = toon(tinta?.cor ?? peca.cor!);
    for (const o of p.corpo.children) if (!p.pernas.includes(o as THREE.Group) && !daPeca.includes(o)) some.add(o);
    some.delete(e.quadril);
  }
  if (slot === 'maos') for (const o of p.corpo.children) if (o !== p.bracos[0]) some.add(o);
  const antes = [...some].map((o) => [o, o.visible] as const);
  for (const o of some) o.visible = false;
  e.quadril.visible = soPerna;
  const costas = peca.nasCostas === true || (doTronco && slot === 'acessorio' && !crua.isEmpty() && (crua.min.z + crua.max.z) / 2 < -0.06 * h);
  rig.group.rotation.y = costas ? Math.PI - (slot === 'acessorio' && !peca.nasCostas ? 0.15 : 0.5) : slot === 'maos' ? 1.0 : slot === 'pes' ? -0.75 : naCabeca ? -0.42 : -0.32;
  rig.group.updateMatrixWorld(true);
  const roupa = daPeca.filter((o) => { for (let q: THREE.Object3D | null = o; q; q = q.parent) if (!q.visible) return false; return true; });
  // (a saia viva só cai no lugar quando é desenhada: um quadro antes de medir)
  if (doTronco || slot === 'pernas') e.renderer.render(e.cena, e.camera);
  // ---- o enquadramento: a peça e um tanto do manequim em volta
  const caixa = caixaDe(roupa), corpoTodo = (objs: readonly THREE.Object3D[]): void => { caixa.union(caixaDe(objs)); };
  if (campeao) corpoTodo(p.cabeca.children.filter((o) => o.visible && !p.cabelo.includes(o) && !p.rosto.includes(o)).slice(-1));
  let minimo = 0.2 * h, sobe = 0;
  if (slot === 'tronco') { caixa.union(new THREE.Box3(new THREE.Vector3(-0.17 * h, 0.27 * h, -0.05), new THREE.Vector3(0.17 * h, 0.6 * h, 0.05))); }
  else if (slot === 'pernas') { caixa.union(new THREE.Box3(new THREE.Vector3(-0.1 * h, 0, -0.05), new THREE.Vector3(0.1 * h, 0.37 * h, 0.05))); }
  else if (patins) caixa.set(new THREE.Vector3(-0.15 * h, 0, -0.05), new THREE.Vector3(0.15 * h, 0.21 * h, 0.05));
  else if (slot === 'pes') { caixa.union(new THREE.Box3(new THREE.Vector3(-0.1 * h, -0.005 * h, -0.05), new THREE.Vector3(0.1 * h, 0.09 * h, 0.05))); minimo = 0.17 * h; }
  else if (slot === 'maos') { const mao = new THREE.Vector3(); rig.maoEsquerdaNoMundo(mao); caixa.expandByPoint(mao); minimo = 0.16 * h; }
  else if (naCabeca) { minimo = 0.3 * h; sobe = -0.012 * h; }
  else minimo = costas ? 0.36 * h : 0.24 * h;
  const centro = caixa.getCenter(new THREE.Vector3()), t = caixa.getSize(new THREE.Vector3());
  const raio = Math.max(t.y, Math.hypot(t.x, t.z * 0.35), minimo) * (doTronco ? 0.58 : 0.55), longe = raio / Math.tan(THREE.MathUtils.degToRad(e.camera.fov / 2)), acima = slot === 'pes' ? 0.42 : slot === 'maos' ? 0.1 : 0.16;
  centro.y += sobe;
  e.camera.position.set(centro.x, centro.y + longe * Math.sin(acima), centro.z + longe * Math.cos(acima)); e.camera.lookAt(centro);
  e.renderer.render(e.cena, e.camera);
  for (const [o, v] of antes) o.visible = v;
  e.quadril.visible = false;
  return e.renderer.domElement;
}

/** um CONJUNTO inteiro no manequim, dos pés ao chapéu */
function fotografarConjunto(pecas: readonly ItemDef[], tintas: Readonly<Record<string, TintaDaPeca>>): HTMLCanvasElement {
  const e = montar(), { rig } = e, h = MANEQUIM.height, p = rig.pedacos;
  const loadout: Partial<Record<SlotRoupa, string>> = {};
  for (const peca of pecas) if (peca.slot) loadout[peca.slot] = peca.id;
  rig.vestirRoupa(loadout, tintas); rig.setCampeao(false); rig.setPatins(false, null);
  rig.update(1 / 60, 0); rig.abrirBracos(0.3); rig.group.rotation.y = -0.32;
  const some = [e.busto, e.pe, ...rig.group.children.filter((o) => o !== p.corpo)].map((o) => [o, o.visible] as const);
  for (const [o] of some) o.visible = false;
  rig.group.updateMatrixWorld(true); e.renderer.render(e.cena, e.camera);
  const caixa = caixaDe([p.corpo]), centro = caixa.getCenter(new THREE.Vector3()), t = caixa.getSize(new THREE.Vector3());
  const longe = Math.max(t.y, t.x, h) * 0.535 / Math.tan(THREE.MathUtils.degToRad(e.camera.fov / 2));
  e.camera.position.set(centro.x, centro.y + longe * 0.12, centro.z + longe); e.camera.lookAt(centro);
  e.renderer.render(e.cena, e.camera);
  for (const [o, v] of some) o.visible = v;
  return e.renderer.domElement;
}

/** um ITEM DE MÃO (o sorvete, o suco, o frisbee), o modelo de verdade sozinho, de três-quartos */
function fotografarItem(id: string): HTMLCanvasElement {
  const e = montar(), h = MANEQUIM.height, obj = modeloDoItem(id), suporte = new THREE.Group();
  if (obj) suporte.add(obj);
  // o que é chato (o frisbee, a arepita) se mostra de cima
  const cru = caixaDe([suporte]).getSize(new THREE.Vector3()), chato = cru.y < 0.42 * Math.min(cru.x, cru.z);
  suporte.rotation.set(chato ? 0.52 : 0.16, -0.5, 0); e.rig.group.visible = false; e.cena.add(suporte); suporte.updateMatrixWorld(true);
  const caixa = caixaDe([suporte]), centro = caixa.getCenter(new THREE.Vector3()), t = caixa.getSize(new THREE.Vector3());
  const longe = Math.max(t.y, Math.hypot(t.x, t.z * 0.3), 0.04 * h) * 0.57 / Math.tan(THREE.MathUtils.degToRad(e.camera.fov / 2));
  e.camera.position.set(centro.x, centro.y + longe * 0.2, centro.z + longe * 0.98); e.camera.lookAt(centro);
  e.renderer.render(e.cena, e.camera);
  e.cena.remove(suporte); e.rig.group.visible = true;
  return e.renderer.domElement;
}

// ------------------------------------------------------------------ o balcão de fotos: a fila, o guardado e o `<img>`

const prontas = new Map<string, HTMLImageElement>();
interface Pedido { chave: string; tirar: () => HTMLCanvasElement }
const esperando = new Map<string, Pedido & { quem: Set<HTMLElement> }>();
const pedidos = new WeakMap<HTMLElement, Pedido>();
let olheiro: IntersectionObserver | null = null, revelando = false;

/**
 * Põe o retrato da peça dentro de `moldura`: na hora, se já foi tirado; senão entra na fila quando a moldura aparecer na tela
 * (até lá ela mostra o cabide vazio, pelo CSS de `.retrato-de-roupa`).
 */
export function porRetrato(moldura: HTMLElement, peca: ItemDef, tinta?: TintaDaPeca): void {
  expor(moldura, { chave: `${peca.id}|${chaveDaTinta(tinta)}`, tirar: () => fotografar(peca, tinta) });
}
/** O retrato do conjunto inteiro, do mesmo jeito. */
export function porRetratoDoConjunto(moldura: HTMLElement, id: string, pecas: readonly ItemDef[], tintas: Readonly<Record<string, TintaDaPeca>> = {}): void {
  expor(moldura, { chave: `conjunto:${id}|${pecas.map((p) => chaveDaTinta(tintas[p.id])).join('|')}`, tirar: () => fotografarConjunto(pecas, tintas) });
}
/** O retrato de um item de mão; sem modelo próprio, fica o ícone que a moldura já tem. */
export function porRetratoDoItem(moldura: HTMLElement, item: ItemDef): void {
  if (temModelo(item.id)) expor(moldura, { chave: `item:${item.id}`, tirar: () => fotografarItem(item.id) });
}
function expor(moldura: HTMLElement, pedido: Pedido): void {
  const pronta = prontas.get(pedido.chave);
  moldura.classList.add('retrato-de-roupa');
  if (pronta) { pendurar(moldura, pronta, false); return; }
  pedidos.set(moldura, pedido);
  olheiro ??= new IntersectionObserver((vistos) => {
    for (const v of vistos) if (v.isIntersecting) { olheiro!.unobserve(v.target); pedir(v.target as HTMLElement); }
  }, { rootMargin: '160px 0px' });
  olheiro.observe(moldura);
}

function pendurar(moldura: HTMLElement, foto: HTMLImageElement, chegando: boolean): void {
  const img = foto.cloneNode() as HTMLImageElement;
  if (chegando) img.className = 'chegando';
  moldura.replaceChildren(img); moldura.classList.add('pronto');
}
function pedir(moldura: HTMLElement): void {
  const p = pedidos.get(moldura); if (!p) return;
  const pronta = prontas.get(p.chave); if (pronta) { pendurar(moldura, pronta, true); return; }
  const na = esperando.get(p.chave); if (na) na.quem.add(moldura); else esperando.set(p.chave, { ...p, quem: new Set([moldura]) });
  if (!revelando) { revelando = true; requestAnimationFrame(revelar); }
}
/** umas poucas por quadro: o painel continua rolando enquanto as fotos saem */
function revelar(): void {
  const fim = performance.now() + 9;
  for (const [chave, p] of esperando) {
    esperando.delete(chave);
    // (a tela já foi redesenhada ou fechada: ninguém espera mais por esta)
    const quem = [...p.quem].filter((m) => m.isConnected);
    if (quem.length) p.tirar().toBlob((b) => {
      if (!b) return;
      const foto = new Image(); foto.alt = ''; foto.draggable = false; foto.decoding = 'sync';
      foto.onload = () => { prontas.set(chave, foto); for (const m of quem) if (m.isConnected) pendurar(m, foto, true); };
      foto.src = URL.createObjectURL(b);
    }, 'image/webp', 0.92);
    if (performance.now() > fim) break;
  }
  if (esperando.size) requestAnimationFrame(revelar); else revelando = false;
}
/** quantas fotos ainda faltam sair (o teste espera zero) */
export const retratosNaFila = (): number => esperando.size;
/** (para o teste) a foto de uma peça, na hora */
export const retratoNaHora = (peca: ItemDef, tinta?: TintaDaPeca): string => fotografar(peca, tinta).toDataURL();
