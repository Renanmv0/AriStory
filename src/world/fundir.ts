import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon } from '../core/materials';

/**
 * =============================================== FUNDIR: menos desenho, mesma imagem
 *
 * As peças bonitas são feitas de muitos pedaços (livro, ripa, puxador,
 * almofada), e o three desenha cada malha separada: a sala do Ari chegou a 436
 * desenhos por quadro, perto do parque inteiro. Esta função junta, dentro de
 * uma peça, os pedaços que usam o MESMO material numa malha só — um desenho
 * em vez de vinte —, sem mudar nada do que se vê: os vértices são os mesmos,
 * só que já transformados para o lugar onde estavam.
 *
 * QUEM SE MEXE JUNTO VIRA UMA MALHA SÓ DENTRO DO GRUPO QUE SE MEXE. A peça é
 * percorrida e cada grupo com NOME (`dobradica`, `tambor`, `floreira`…) é
 * uma fronteira: o que está dentro dele se junta lá dentro, e o grupo continua
 * existindo com o mesmo nome — a porta continua abrindo, o tambor continua
 * girando. O que não tem nome é posição fixa, e se junta com o resto da peça.
 *
 * FICA DE FORA, intacto:
 *  - malha com NOME (`tela`, `cupula`, `edredom`): a cena procura e troca;
 *  - malha com qualquer coisa em `userData` (`livro`, `semSombra`…): alguém
 *    olha para ela;
 *  - outra peça dentro da peça (`userData.peca`): é fundida por conta
 *    própria, como fronteira;
 *  - `InstancedMesh` (já é um desenho só), sprite, linha;
 *  - material transparente ou decalque (sem `depthWrite`): neles a ORDEM de
 *    pintura entre os pedaços decide quem fica por cima (as fotos tortas do
 *    quadro de memórias), e numa malha só essa ordem mudaria;
 *  - pedaço espelhado (escala negativa vira a face do avesso).
 *
 * Os pedaços que se juntam precisam ter também o mesmo `renderOrder` e os
 * mesmos atributos de geometria; quem não fecha com ninguém fica como estava.
 *
 * `?semFundir` na URL desliga tudo — é como o teste compara a foto de antes
 * com a de depois no mesmo enquadramento.
 */
const DESLIGADO = typeof location !== 'undefined' && new URLSearchParams(location.search).has('semFundir');

export function fundir<T extends THREE.Object3D>(peca: T): T {
  if (DESLIGADO) return peca;
  peca.updateMatrixWorld(true);
  fundirDentro(peca);
  return peca;
}

/**
 * FUNDIR O QUE É SÓ FUNDO: casas vizinhas, canteiros, sebes e moitas que
 * ninguém procura pelo nome, ninguém mexe e ninguém toca. Aqui as fronteiras
 * de dentro (o nome de cada grupo, o `userData.peca` de cada peça) só
 * atrapalham: cada canteiro e cada casa seriam juntados por conta própria, e
 * dez canteiros de mesmas cores continuariam sendo dez vezes os mesmos
 * desenhos. Esta versão APAGA os nomes e o `userData` de dentro e junta o
 * grupo inteiro por material — a frente da casa do Ari caiu de 933 desenhos
 * por quadro para um terço disso com a mesma imagem.
 *
 * NÃO use em nada que a cena acha pelo nome, que se mexe por um pivô com nome
 * ou que alguém mede pelo `userData`: isso é o `fundir()` de sempre.
 */
export function fundirComoFundo<T extends THREE.Object3D>(peca: T): T {
  // a marca de fundo: quem procura um bicho vivo pela etiqueta (o caderno de
  // figurinos) sabe que este não se troca mais
  peca.userData.fundo = true;
  if (DESLIGADO) return peca;
  peca.traverse((o) => {
    if (o === peca) return;
    o.name = '';
    // (o que não faz sombra continua sem fazer: luz pintada, planta de vento)
    o.userData = o.userData.semSombra ? { semSombra: true } : {};
  });
  return fundir(peca);
}

/** junta os pedaços de `raiz` que não estão atrás de outra fronteira */
function fundirDentro(raiz: THREE.Object3D): void {
  const inversa = new THREE.Matrix4().copy(raiz.matrixWorld).invert();
  const grupos = new Map<string, THREE.Mesh[]>();
  const fronteiras: THREE.Object3D[] = [];

  const visitar = (o: THREE.Object3D): void => {
    for (const filho of [...o.children]) {
      if (ehFronteira(filho)) {
        fronteiras.push(filho);
        continue;
      }
      const m = filho as THREE.Mesh;
      if (podeFundir(m)) {
        const mat = m.material as THREE.Material;
        const chave = `${mat.uuid}|${m.renderOrder}|${assinatura(m.geometry)}`;
        const lista = grupos.get(chave);
        if (lista) lista.push(m);
        else grupos.set(chave, [m]);
      }
      visitar(filho);
    }
  };
  visitar(raiz);

  for (const lista of grupos.values()) {
    if (lista.length < 2) continue;
    const relativa = new THREE.Matrix4();
    const geos = lista.map((m) => {
      relativa.multiplyMatrices(inversa, m.matrixWorld);
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      g.applyMatrix4(relativa);
      return g;
    });
    const junta = mergeGeometries(geos, false);
    for (const g of geos) g.dispose();
    if (!junta) continue;
    const malha = new THREE.Mesh(junta, lista[0].material);
    malha.renderOrder = lista[0].renderOrder;
    malha.castShadow = lista.some((m) => m.castShadow);
    malha.receiveShadow = lista.some((m) => m.receiveShadow);
    raiz.add(malha);
    for (const m of lista) {
      salvarFilhos(m, raiz);
      m.removeFromParent();
      m.geometry.dispose();
    }
  }
  // o pai que ficou vazio (um pivô cujos pedaços foram todos juntados) sai
  podarVazios(raiz);

  for (const f of fronteiras) {
    f.updateMatrixWorld(true);
    fundirDentro(f);
  }
}

/**
 * O que mora DENTRO de uma malha juntada (o papel colado na capa, o vidro na moldura) e não entrou na junção passa para o
 * dono, no mesmo lugar: a malha sai de cena, e levava os filhos dela junto.
 */
function salvarFilhos(m: THREE.Object3D, dono: THREE.Object3D): void { for (const f of [...m.children]) dono.attach(f); }

function ehFronteira(o: THREE.Object3D): boolean {
  if ((o as THREE.Mesh).isMesh) return false;
  return o.name !== '' || o.userData.peca !== undefined || o.userData.naoFundir === true;
}

function podeFundir(m: THREE.Mesh): boolean {
  if (!m.isMesh || (m as THREE.InstancedMesh).isInstancedMesh || (m as unknown as THREE.SkinnedMesh).isSkinnedMesh) return false;
  if (m.name !== '' || Object.keys(m.userData).length > 0) return false;
  if (Array.isArray(m.material)) return false;
  const mat = m.material as THREE.Material;
  if (mat.transparent || !mat.depthWrite) return false;
  if (m.matrixWorld.determinant() < 0) return false;
  return m.geometry.getAttribute('position') !== undefined && m.geometry.getAttribute('normal') !== undefined;
}

/** só se juntam geometrias com os mesmos atributos (nome e tamanho) */
function assinatura(g: THREE.BufferGeometry): string {
  return Object.keys(g.attributes)
    .sort()
    .map((n) => `${n}:${g.getAttribute(n).itemSize}`)
    .join(',') + (Object.keys(g.morphAttributes).length ? '|morph' : '');
}

function podarVazios(o: THREE.Object3D): void {
  for (const filho of [...o.children]) {
    podarVazios(filho);
    const vazio = filho.children.length === 0 && !(filho as THREE.Mesh).isMesh &&
      !(filho as THREE.Sprite).isSprite && filho.type === 'Group' && filho.name === '' &&
      Object.keys(filho.userData).length === 0;
    if (vazio) filho.removeFromParent();
  }
}

/**
 * AS PEÇAS DE COR LISA VIRAM UMA MALHA SÓ, com a cor nos vértices.
 *
 * Nasceu no balcão de tingimento da boutique, que tem dezenas de miudezas de uma cor cada (os tecidos dobrados, os
 * potinhos, os pincéis, a tina, o balde, o latão), e a `fundir()` só junta o
 * que divide MATERIAL — cada cor era um desenho a mais por quadro. Aqui elas
 * viram uma malha de `toon(branco, corPorVertice)`, o material das árvores: o
 * toon multiplica a cor do material (branca) pela do vértice (a da peça), e a
 * imagem é a mesma (comparada pixel a pixel com a de antes).
 *
 * Fica de fora o que não pode: o que tem textura (o carvalho, o tampo, a
 * plaquinha), o que brilha, o transparente, o de dois lados, o lote, e o que
 * mora num grupo com nome (a tinta da tina, que gira).
 *
 * Chame ANTES da `fundir()` (na peça pronta), e só em peça cujo material
 * de cor lisa ninguém troca em tempo de jogo. Usam: o balcão de tingimento
 * e a barraquinha do Walter do Halloween.
 */
export function juntarPorCor(raiz: THREE.Group): void {
  // `?semFundir` desliga esta junção também: é como o `zfighting.mjs` mede
  // caixa por caixa, e como se compara a foto de antes
  if (DESLIGADO) return;
  raiz.updateMatrixWorld(true);
  const inversa = new THREE.Matrix4().copy(raiz.matrixWorld).invert();
  const pedacos: THREE.BufferGeometry[] = [];
  const sair: THREE.Mesh[] = [];
  const temNome = (o: THREE.Object3D | null): boolean => {
    for (let p = o; p && p !== raiz; p = p.parent) if (p.name) return true;
    return false;
  };
  raiz.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || (m as THREE.InstancedMesh).isInstancedMesh || Array.isArray(m.material)) return;
    const mat = m.material as THREE.MeshToonMaterial;
    if (!mat.isMeshToonMaterial || mat.map || mat.transparent || mat.side !== THREE.FrontSide || mat.vertexColors) return;
    if (mat.emissiveIntensity > 0 && mat.emissive.getHex() !== 0) return;
    if (temNome(m) || Object.keys(m.userData).length > 0) return;
    const geo = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone());
    for (const nome of Object.keys(geo.attributes)) if (nome !== 'position' && nome !== 'normal') geo.deleteAttribute(nome);
    geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inversa, m.matrixWorld));
    const n = geo.attributes.position.count;
    const cor = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) cor.set([mat.color.r, mat.color.g, mat.color.b], i * 3);
    geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
    pedacos.push(geo);
    sair.push(m);
  });
  if (pedacos.length < 2) return;
  const junta = mergeGeometries(pedacos);
  if (!junta) return;
  for (const m of sair) { salvarFilhos(m, raiz); m.removeFromParent(); }
  raiz.add(new THREE.Mesh(junta, toon(0xffffff, { corPorVertice: true })));
}

/**
 * AS CORES DE UM MESMO VEIO VIRAM UMA MALHA SÓ, com a cor nos vértices — a `juntarPorCor` para peça de madeira.
 *
 * Num chalé tudo é tora e tábua com o MESMO desenho de veio em oito tons, e a `fundir()` separa por material: eram oito
 * desenhos (e mais oito na sombra) em cada grupo. Aqui os pedaços se juntam por MAPA (ou por não terem mapa), a cor de
 * cada um vai para os vértices e o material é `toon(branco, { mapa, corPorVertice })`: o toon multiplica cor, vértice e
 * mapa, então a imagem é a mesma.
 *
 * Vale nas mesmas fronteiras da `fundir()` (grupo com nome continua se mexendo, malha com nome fica de fora), e só entra o
 * material que saiu puro do `toon(cor)` ou `toon(cor, { mapa })`: brilho, transparência, dois lados e clone ficam como
 * estão. Chame ANTES da `fundir()`: `fundir(juntarCores(peca))`.
 */
export function juntarCores<T extends THREE.Object3D>(raiz: T): T {
  if (DESLIGADO) return raiz;
  raiz.updateMatrixWorld(true);
  const dentro = (dono: THREE.Object3D): void => {
    const inversa = new THREE.Matrix4().copy(dono.matrixWorld).invert(), relativa = new THREE.Matrix4();
    const porMapa = new Map<THREE.Texture | null, THREE.Mesh[]>(), fronteiras: THREE.Object3D[] = [];
    const visitar = (o: THREE.Object3D): void => {
      for (const filho of o.children) {
        if (ehFronteira(filho)) { fronteiras.push(filho); continue; }
        const m = filho as THREE.Mesh;
        if (podeFundir(m) && m.renderOrder === 0) {
          const mat = m.material as THREE.MeshToonMaterial;
          if (mat.isMeshToonMaterial && !mat.vertexColors && mat === toon(mat.color.getHex(), mat.map ? { mapa: mat.map } : {}) && (!mat.map || m.geometry.getAttribute('uv'))) porMapa.set(mat.map, [...(porMapa.get(mat.map) ?? []), m]);
        }
        visitar(filho);
      }
    };
    visitar(dono);
    for (const [mapa, lista] of porMapa) {
      if (new Set(lista.map((m) => m.material)).size < 2) continue; // (uma cor só: a `fundir()` resolve)
      const geos = lista.map((m) => {
        const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(), { r, g: v, b } = (m.material as THREE.MeshToonMaterial).color;
        for (const nome of Object.keys(g.attributes)) if (nome !== 'position' && nome !== 'normal' && !(nome === 'uv' && mapa)) g.deleteAttribute(nome);
        g.applyMatrix4(relativa.multiplyMatrices(inversa, m.matrixWorld));
        const n = g.attributes.position.count, cor = new Float32Array(n * 3); for (let i = 0; i < n; i++) { cor[i * 3] = r; cor[i * 3 + 1] = v; cor[i * 3 + 2] = b; }
        return g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
      });
      const junta = mergeGeometries(geos); for (const g of geos) g.dispose(); if (!junta) continue;
      const malha = new THREE.Mesh(junta, toon(0xffffff, { corPorVertice: true, ...(mapa ? { mapa } : {}) })); malha.castShadow = lista.some((m) => m.castShadow); malha.receiveShadow = lista.some((m) => m.receiveShadow);
      dono.add(malha); for (const m of lista) { salvarFilhos(m, dono); m.removeFromParent(); }
    }
    for (const f of fronteiras) dentro(f);
  };
  dentro(raiz);
  return raiz;
}
