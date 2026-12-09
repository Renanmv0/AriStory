import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE as P } from '../../palette';
import { brilhoEmLote, flat, toon } from '../../core/materials';
import { geoLaco } from './arvoreDaSala';
import { texturaDePlaca } from '../moveisDaBoutique';

/*
 * OS ENFEITES NA NEVE EM VOLTA DA CEIA (a etapa 2 da ceia viva, `docs/NATAL.md` §1.5; o Renan escolheu os "enfeites
 * na neve" para o "vazio triste" em volta da festa). Ficam quase todos FORA da cerca, na neve escura entre ela e os
 * pinheiros — onde o print dele mostrava o nada:
 *
 *  - o TRENÓ de madeira pintada (`trenoDeNatal`): as laterais em voluta, os patins dourados que enrolam na frente, o
 *    banco com a manta e os presentes de laço no fundo;
 *  - a BENGALA DOCE gigante (`bengalaGigante`): um tubo só com a listra em espiral pintada num canvas;
 *  - a RENA DE LUZ (`renaDeLuz`): a escultura de fio aceso dos jardins de Natal — o fio `flat` (brilha no escuro) e o
 *    brilho de cada lampadinha num lote; de pé ou pastando;
 *  - o LAMPIÃO de ferro (`lampiaoDaCeia`): pé torneado, a gaiola de vidro acesa e o halo — a poça no chão é da cena
 *    (o lote de poças da ceia).
 *
 * Contrato de peça: base em y = 0, de frente para +Z, centrada; quem põe no lugar é a cena. Tudo é estático (a
 * cena pode passar por `fundirComoFundo`), e o que brilha é `flat`/`brilhoEmLote`, luz pintada.
 */

/** uma geometria de tubo por uma lista de pontos */
function tubo(pontos: THREE.Vector3[], raio: number, partes = 24, lados = 6, fechado = false): THREE.BufferGeometry {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos, fechado), partes, raio, lados, fechado);
}

/** junta geometrias de mesmo material numa malha */
function malha(geos: THREE.BufferGeometry[], mat: THREE.Material, nome = ''): THREE.Mesh {
  const soltas = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  // o laço (`geoLaco`) não tem UV: junto dele, ninguém leva (a cor é lisa)
  if (soltas.some((g) => !g.getAttribute('uv'))) for (const g of soltas) g.deleteAttribute('uv');
  const m = new THREE.Mesh(mergeGeometries(soltas)!, mat);
  for (const g of geos) g.dispose();
  m.name = nome;
  return m;
}

const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

// ===================================================================== o trenó

/**
 * O TRENÓ de madeira pintada: ~1,6 m de comprido, a frente (a voluta dos patins) para +Z.
 */
export function trenoDeNatal(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'treno-de-natal';
  g.userData.peca = 'treno-de-natal';
  const LADO = 0.4; // meia largura, de lateral a lateral

  // ---- as laterais em voluta: o perfil de lado (z para a frente, y para cima), extrudado na espessura da tábua
  const perfil = new THREE.Shape();
  perfil.moveTo(-0.72, 0.2);
  perfil.lineTo(0.5, 0.2);
  perfil.bezierCurveTo(0.66, 0.2, 0.74, 0.34, 0.74, 0.5); // o bico subindo
  perfil.bezierCurveTo(0.74, 0.7, 0.6, 0.8, 0.5, 0.72); // a voluta enrolando para trás
  perfil.bezierCurveTo(0.42, 0.66, 0.46, 0.56, 0.54, 0.58);
  perfil.bezierCurveTo(0.44, 0.5, 0.3, 0.5, 0.15, 0.54); // a cintura baixa do banco
  perfil.bezierCurveTo(-0.15, 0.58, -0.4, 0.58, -0.52, 0.7);
  perfil.bezierCurveTo(-0.6, 0.8, -0.66, 0.9, -0.76, 0.9); // o encosto alto
  perfil.bezierCurveTo(-0.8, 0.86, -0.78, 0.4, -0.72, 0.2);
  const lateral = new THREE.ExtrudeGeometry(perfil, { depth: 0.05, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 2, curveSegments: 10 });
  lateral.translate(0, 0, -0.025);
  lateral.rotateY(-Math.PI / 2); // o x do perfil vira o z do mundo
  const laterais: THREE.BufferGeometry[] = [];
  for (const lado of [-1, 1]) {
    const l = lateral.clone();
    l.translate(lado * LADO, 0, 0);
    laterais.push(l);
  }
  lateral.dispose();
  g.add(malha(laterais, toon(P.trenoVermelho)));

  // ---- o fundo, o encosto e o painel da frente, numa cor mais funda (o "dentro" do trenó)
  const dentro: THREE.BufferGeometry[] = [];
  const fundo = new THREE.BoxGeometry(LADO * 2 - 0.02, 0.05, 1.3);
  fundo.translate(0, 0.23, -0.07);
  const encosto = new THREE.BoxGeometry(LADO * 2 - 0.02, 0.6, 0.05);
  encosto.rotateX(-0.12);
  encosto.translate(0, 0.54, -0.72);
  const painel = new THREE.BoxGeometry(LADO * 2 - 0.02, 0.3, 0.05);
  painel.rotateX(0.35);
  painel.translate(0, 0.38, 0.54);
  dentro.push(fundo, encosto, painel);
  g.add(malha(dentro, toon(P.trenoVermelhoEscuro)));

  // ---- o friso dourado: corre pela borda de cima das laterais, e os patins que enrolam na frente
  const ouro: THREE.BufferGeometry[] = [];
  const borda = perfil.getPoints(14).filter((p) => p.y > 0.45 || p.x > 0.55);
  for (const lado of [-1, 1]) {
    const pts = borda.map((p) => v(lado * (LADO + 0.028), p.y, p.x));
    ouro.push(tubo(pts, 0.012, 60, 5));
    // o patim: corre rente ao chão e enrola na frente
    const patim = [v(0, 0.06, -0.86), v(0, 0.035, -0.6), v(0, 0.03, 0.2), v(0, 0.06, 0.62), v(0, 0.22, 0.86),
      v(0, 0.42, 0.88), v(0, 0.48, 0.76), v(0, 0.4, 0.7)].map((p) => p.setX(lado * (LADO - 0.03)));
    ouro.push(tubo(patim, 0.024, 48, 7));
    // a ponta de trás do patim, virada para cima
    ouro.push(tubo([v(lado * (LADO - 0.03), 0.06, -0.86), v(lado * (LADO - 0.03), 0.11, -0.94), v(lado * (LADO - 0.03), 0.16, -0.92)], 0.022, 8, 7));
    // os três pés que seguram a caixa no patim
    for (const z of [-0.5, 0, 0.42]) {
      const pe = new THREE.CylinderGeometry(0.016, 0.02, 0.18, 6);
      pe.translate(lado * (LADO - 0.03), 0.13, z);
      ouro.push(pe);
    }
  }
  // a barra que liga os dois patins na frente
  ouro.push(tubo([v(-LADO + 0.03, 0.42, 0.79), v(0, 0.44, 0.8), v(LADO - 0.03, 0.42, 0.79)], 0.016, 8, 6));
  g.add(malha(ouro, toon(P.trenoDourado)));

  // ---- o banco com a manta xadrez dobrada por cima (uma almofada fofa, na cor da manta)
  const almofada = new THREE.CapsuleGeometry(0.09, LADO * 2 - 0.2, 4, 10);
  almofada.rotateZ(Math.PI / 2);
  almofada.scale(1, 0.75, 2.4);
  almofada.translate(0, 0.33, -0.36);
  const manta = new THREE.CapsuleGeometry(0.05, LADO * 2 - 0.14, 3, 8);
  manta.rotateZ(Math.PI / 2);
  manta.scale(1, 0.7, 3.2);
  manta.translate(0, 0.42, -0.42);
  g.add(malha([almofada, manta], toon(P.mantaDoTreno)));

  // ---- os presentes no banco e no fundo, de laço
  const caixas: Array<[x: number, y: number, z: number, l: number, a: number, p: number, giro: number, cor: number, fita: number]> = [
    [-0.15, 0.44, -0.5, 0.3, 0.28, 0.26, 0.2, P.presenteVerde, P.lacoDoArco],
    [0.17, 0.42, -0.42, 0.26, 0.22, 0.24, -0.35, P.lacoDoArco, P.trenoDourado],
    [0.0, 0.68, -0.52, 0.22, 0.22, 0.2, 0.6, P.presenteAzul, P.trenoDourado],
    [0.08, 0.36, 0.1, 0.24, 0.18, 0.22, 0.15, P.trenoDourado, P.lacoDoArco],
  ];
  const porCor = new Map<number, THREE.BufferGeometry[]>();
  const poe = (cor: number, geo: THREE.BufferGeometry): void => {
    const l = porCor.get(cor);
    if (l) l.push(geo);
    else porCor.set(cor, [geo]);
  };
  const laco = geoLaco();
  for (const [x, y, z, l, a, p, giro, cor, fita] of caixas) {
    const m = new THREE.Matrix4().makeRotationY(giro).setPosition(x, y, z);
    poe(cor, new THREE.BoxGeometry(l, a, p).applyMatrix4(m));
    // as duas fitas cruzadas, um tico maiores que a caixa (sem face com face)
    poe(fita, new THREE.BoxGeometry(l + 0.012, a + 0.012, 0.045).applyMatrix4(m));
    poe(fita, new THREE.BoxGeometry(0.045, a + 0.014, p + 0.012).applyMatrix4(m));
    const lc = laco.clone();
    lc.scale(0.11, 0.11, 0.11);
    lc.translate(0, a / 2 + 0.05, 0);
    poe(fita, lc.applyMatrix4(m));
  }
  laco.dispose();
  for (const [cor, geos] of porCor) g.add(malha(geos, toon(cor)));
  return g;
}

// ===================================================================== a bengala doce

let listraDaBengala: THREE.CanvasTexture | null = null;
/** a listra em diagonal: num ladrilho só, repetido pelo comprimento do tubo, ela vira a espiral */
function texturaDeBengala(): THREE.CanvasTexture {
  if (listraDaBengala) return listraDaBengala;
  const tela = document.createElement('canvas');
  tela.width = tela.height = 128;
  const c = tela.getContext('2d')!;
  c.fillStyle = '#fbf6ef';
  c.fillRect(0, 0, 128, 128);
  const faixa = (de: number, largura: number, cor: string): void => {
    c.fillStyle = cor;
    for (const d of [-128, 0, 128]) {
      c.beginPath();
      c.moveTo(de + d, 0);
      c.lineTo(de + d + largura, 0);
      c.lineTo(de + d + largura + 128, 128);
      c.lineTo(de + d + 128, 128);
      c.closePath();
      c.fill();
    }
  };
  const vermelha = '#' + P.fitaDeBengala.toString(16).padStart(6, '0');
  faixa(0, 40, vermelha);
  faixa(62, 9, vermelha);
  // um brilho de açúcar ao longo do tubo
  c.fillStyle = 'rgba(255,255,255,0.18)';
  c.fillRect(0, 40, 128, 10);
  listraDaBengala = new THREE.CanvasTexture(tela);
  listraDaBengala.colorSpace = THREE.SRGBColorSpace;
  listraDaBengala.wrapS = listraDaBengala.wrapT = THREE.RepeatWrapping;
  listraDaBengala.anisotropy = 4;
  return listraDaBengala;
}

/**
 * A BENGALA DOCE gigante, fincada na neve: `alto` do chão ao topo do gancho, e o gancho virado para +X. Para o outro
 * lado, a cena GIRA a peça (espelhar com escala negativa inverte as faces e a `fundir()` deixa de fora).
 */
export function bengalaGigante(alto = 1.7): THREE.Group {
  const g = new THREE.Group();
  g.name = 'bengala-gigante';
  g.userData.peca = 'bengala-gigante';
  const r = 0.075;
  const curva = new THREE.CatmullRomCurve3([
    v(0, -0.05, 0), v(0, alto * 0.45, 0), v(0, alto - 0.3, 0), v(0.03, alto - 0.12, 0), v(0.17, alto - 0.01, 0),
    v(0.33, alto - 0.04, 0), v(0.42, alto - 0.18, 0), v(0.42, alto - 0.36, 0),
  ]);
  const comprido = curva.getLength();
  const geo = new THREE.TubeGeometry(curva, 90, r, 14, false);
  // a ponta do gancho: uma meia bola fechando o tubo
  const ponta = new THREE.SphereGeometry(r, 14, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  ponta.translate(0.42, alto - 0.36, 0);
  const tex = texturaDeBengala();
  const doce = new THREE.Mesh(geo, toon(0xffffff, { mapa: tex }));
  // uma volta da listra a cada ~2 circunferências de comprimento (a diagonal do ladrilho vira a espiral)
  const voltas = Math.max(1, Math.round(comprido / (2 * Math.PI * r * 1.4)));
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * voltas);
  uv.needsUpdate = true;
  g.add(doce);
  g.add(new THREE.Mesh(ponta, toon(P.fitaDeBengala)));
  // o laço de veludo na curva, e o montinho de neve no pé
  const laco = geoLaco();
  laco.scale(0.2, 0.2, 0.2);
  laco.translate(0.02, alto - 0.42, r + 0.04);
  g.add(new THREE.Mesh(laco, toon(P.lacoDoArco)));
  const monte = new THREE.SphereGeometry(0.22, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  monte.scale(1, 0.38, 1);
  g.add(new THREE.Mesh(monte, toon(P.neveEmCima)));
  return g;
}

// ===================================================================== a rena de luz

/**
 * A RENA DE LUZ: a escultura de fio aceso dos jardins de Natal (~1,8 m até a ponta da galhada), olhando para +X.
 * `pastando` abaixa o pescoço até a neve. O fio é `flat` (brilha no escuro) e cada lampadinha tem o brilho num lote.
 */
export function renaDeLuz(pastando = false): THREE.Group {
  const g = new THREE.Group();
  g.name = 'rena-de-luz';
  g.userData.peca = 'rena-de-luz';
  const tracos: THREE.Vector3[][] = [];
  const fechados: THREE.Vector3[][] = [];
  // o corpo: duas elipses (os dois lados) e três costelas atravessadas
  for (const z of [-0.1, 0.1]) {
    const lado: THREE.Vector3[] = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      lado.push(v(Math.cos(a) * 0.5, 1.0 + Math.sin(a) * 0.21 * (Math.cos(a) > 0 ? 1.05 : 1), z));
    }
    fechados.push(lado);
  }
  for (const x of [-0.28, 0.0, 0.28]) {
    const k = Math.sqrt(1 - (x / 0.5) ** 2);
    const costela: THREE.Vector3[] = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      costela.push(v(x, 1.0 + Math.sin(a) * 0.21 * k, Math.cos(a) * 0.1));
    }
    fechados.push(costela);
  }
  // o pescoço e a cabeça (H é a nuca); a cabeça desenhada de lado e girada junto com o pescoço
  const H = pastando ? v(0.74, 0.42, 0) : v(0.66, 1.56, 0);
  const giro = pastando ? -1.25 : 0;
  const naCabeca = (dx: number, dy: number, z = 0): THREE.Vector3 =>
    v(H.x + dx * Math.cos(giro) - dy * Math.sin(giro), H.y + dx * Math.sin(giro) + dy * Math.cos(giro), z);
  for (const z of [-0.05, 0.05]) {
    tracos.push(pastando
      ? [v(0.38, 1.12, z), v(0.56, 0.96, z), v(0.68, 0.7, z), naCabeca(0, 0, z)]
      : [v(0.36, 1.14, z), v(0.5, 1.3, z), v(0.6, 1.46, z), naCabeca(0, 0, z)]);
  }
  fechados.push([naCabeca(-0.05, 0.06), naCabeca(0.1, 0.06), naCabeca(0.25, -0.02), naCabeca(0.25, -0.1), naCabeca(0.08, -0.1), naCabeca(-0.06, -0.04)]);
  // as orelhas
  for (const z of [-0.06, 0.06]) tracos.push([naCabeca(-0.02, 0.05, z), naCabeca(-0.12, 0.12, z * 1.8), naCabeca(-0.06, 0.05, z)]);
  // a galhada: o tronco de cada chifre e as duas pontas
  for (const z of [-0.07, 0.07]) {
    const zz = z * 1.6;
    tracos.push([naCabeca(-0.02, 0.06, z), naCabeca(-0.08, 0.22, zz), naCabeca(-0.18, 0.38, zz), naCabeca(-0.14, 0.52, zz * 1.2)]);
    tracos.push([naCabeca(-0.08, 0.24, zz), naCabeca(0.04, 0.32, zz), naCabeca(0.08, 0.42, zz)]);
    tracos.push([naCabeca(-0.17, 0.38, zz), naCabeca(-0.06, 0.46, zz), naCabeca(-0.02, 0.56, zz)]);
  }
  // as pernas: as da frente quase retas, as de trás com o jarrete para trás
  for (const z of [-0.1, 0.1]) {
    tracos.push([v(0.3, 0.86, z), v(0.33, 0.46, z), v(0.3, 0.2, z), v(0.32, 0.0, z)]);
    tracos.push([v(-0.36, 0.86, z), v(-0.42, 0.46, z), v(-0.32, 0.22, z), v(-0.34, 0.0, z)]);
  }
  // o rabinho
  tracos.push([v(-0.49, 1.08, 0), v(-0.6, 1.17, 0), v(-0.58, 1.05, 0)]);

  const geos: THREE.BufferGeometry[] = [];
  const lampadas: THREE.Vector3[] = [];
  const marcar = (curva: THREE.Curve<THREE.Vector3>, comprido: number): void => {
    const n = Math.max(2, Math.round(comprido / 0.13));
    for (let i = 0; i < n; i++) lampadas.push(curva.getPointAt(i / n));
  };
  for (const pts of tracos) {
    const curva = new THREE.CatmullRomCurve3(pts);
    const comprido = curva.getLength();
    geos.push(new THREE.TubeGeometry(curva, Math.max(6, Math.round(comprido * 30)), 0.014, 4, false));
    marcar(curva, comprido);
  }
  for (const pts of fechados) {
    const curva = new THREE.CatmullRomCurve3(pts, true);
    const comprido = curva.getLength();
    geos.push(new THREE.TubeGeometry(curva, Math.max(10, Math.round(comprido * 30)), 0.014, 4, true));
    marcar(curva, comprido);
  }
  g.add(malha(geos, flat(P.renaDeLuz)));
  // o narizinho vermelho aceso
  const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(P.luzDoPiscaVermelha));
  nariz.position.copy(naCabeca(0.27, -0.06));
  g.add(nariz);
  // o brilho de cada lampadinha, num lote só (o halo vira para a câmera no shader)
  const halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.renaDeLuz, 0.5), lampadas.length + 1);
  halos.name = 'brilho-da-rena';
  const m = new THREE.Matrix4();
  lampadas.forEach((p, i) => halos.setMatrixAt(i, m.makeScale(0.2, 0.2, 0.2).setPosition(p)));
  halos.setMatrixAt(lampadas.length, m.makeScale(0.32, 0.32, 0.32).setPosition(nariz.position));
  halos.instanceMatrix.needsUpdate = true;
  halos.computeBoundingSphere();
  halos.renderOrder = 3;
  halos.userData.semSombra = true;
  g.add(halos);
  return g;
}

// ===================================================================== o lampião

/** a altura do vidro aceso do lampião (o halo, e onde a cena mede a luz) */
export const ALTO_DA_LUZ_DO_LAMPIAO = 1.86;

/**
 * O LAMPIÃO de ferro da festa (~2,1 m): o pé torneado, a haste com o anel e o laço, as volutas que seguram a gaiola,
 * a gaiola de seis vidros acesos, o chapéu e o pináculo, e o halo morno em volta do vidro.
 */
export function lampiaoDaCeia(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'lampiao-da-ceia';
  g.userData.peca = 'lampiao-da-ceia';
  const ferro: THREE.BufferGeometry[] = [];
  const Y = ALTO_DA_LUZ_DO_LAMPIAO;
  // o pé torneado
  ferro.push(new THREE.LatheGeometry([
    new THREE.Vector2(0, 0), new THREE.Vector2(0.17, 0), new THREE.Vector2(0.17, 0.05), new THREE.Vector2(0.12, 0.09),
    new THREE.Vector2(0.075, 0.18), new THREE.Vector2(0.05, 0.3), new THREE.Vector2(0.06, 0.34), new THREE.Vector2(0.035, 0.38),
    new THREE.Vector2(0, 0.38),
  ], 14));
  const haste = new THREE.CylinderGeometry(0.03, 0.036, Y - 0.38 - 0.18, 10);
  haste.translate(0, 0.38 + (Y - 0.56) / 2, 0);
  ferro.push(haste);
  const anel = new THREE.TorusGeometry(0.045, 0.014, 6, 14);
  anel.rotateX(Math.PI / 2);
  anel.translate(0, 1.1, 0);
  ferro.push(anel);
  // as duas volutas segurando o fundo da gaiola
  for (const lado of [-1, 1]) {
    ferro.push(tubo([v(0, Y - 0.32, 0), v(lado * 0.09, Y - 0.3, 0), v(lado * 0.13, Y - 0.2, 0), v(lado * 0.09, Y - 0.16, 0), v(lado * 0.07, Y - 0.2, 0)], 0.011, 16, 5));
  }
  // o fundo da gaiola, os seis montantes, o chapéu e o pináculo
  const fundo = new THREE.CylinderGeometry(0.1, 0.07, 0.06, 6);
  fundo.translate(0, Y - 0.15, 0);
  ferro.push(fundo);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const montante = new THREE.CylinderGeometry(0.011, 0.011, 0.27, 4);
    montante.rotateZ(0.13);
    montante.rotateY(-a);
    montante.translate(Math.cos(a) * 0.103, Y + 0.01, Math.sin(a) * 0.103);
    ferro.push(montante);
  }
  const chapeu = new THREE.ConeGeometry(0.17, 0.16, 6);
  chapeu.translate(0, Y + 0.22, 0);
  ferro.push(chapeu);
  const aba = new THREE.CylinderGeometry(0.16, 0.16, 0.025, 6);
  aba.translate(0, Y + 0.14, 0);
  ferro.push(aba);
  const pinaculo = new THREE.SphereGeometry(0.03, 8, 6);
  pinaculo.translate(0, Y + 0.32, 0);
  ferro.push(pinaculo);
  g.add(malha(ferro, toon(P.ferroDoLampiao)));
  // a gaiola de vidro acesa (seis vidros num prisma), um tico para dentro dos montantes
  const vidro = new THREE.CylinderGeometry(0.115, 0.085, 0.26, 6, 1, true);
  vidro.translate(0, Y, 0);
  g.add(new THREE.Mesh(vidro, flat(P.vidroDaLanterna)));
  // a chaminha lá dentro
  const chama = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6).scale(1, 1.8, 1), flat(P.luzDaVela));
  chama.position.y = Y - 0.04;
  g.add(chama);
  // o laço de veludo no anel da haste
  const laco = geoLaco();
  laco.scale(0.13, 0.13, 0.13);
  laco.translate(0, 1.1, 0.05);
  g.add(new THREE.Mesh(laco, toon(P.lacoDoArco)));
  // o halo morno em volta do vidro
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), brilhoEmLote(P.luzDasLanternas, 0.75));
  halo.name = 'halo-do-lampiao';
  halo.scale.setScalar(0.95);
  halo.position.y = Y;
  halo.renderOrder = 3;
  halo.userData.semSombra = true;
  g.add(halo);
  return g;
}

// ===================================================================== a manta no tronco

/** o xadrez da manta: o vermelho com as listras creme cruzadas e o fio verde no meio delas */
function xadrezDaManta(): THREE.CanvasTexture {
  const hex = (cor: number): string => '#' + cor.toString(16).padStart(6, '0');
  const t = texturaDePlaca('manta-xadrez-da-ceia', 256, 256, (c, l, a) => {
    c.fillStyle = hex(P.mantaXadrez);
    c.fillRect(0, 0, l, a);
    for (let i = 0; i < 4; i++) {
      const p = i * 64 + 18;
      c.globalAlpha = 0.55;
      c.fillStyle = hex(P.mantaXadrezListra);
      c.fillRect(p, 0, 16, a);
      c.fillRect(0, p, l, 16);
      c.globalAlpha = 0.75;
      c.fillStyle = hex(P.mantaDoTreno);
      c.fillRect(p + 6, 0, 4, a);
      c.fillRect(0, p + 6, l, 4);
      c.globalAlpha = 1;
    }
    // o cruzamento das listras fica mais claro, como no tecido de verdade
    c.fillStyle = 'rgba(255,245,225,.35)';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) c.fillRect(i * 64 + 18, j * 64 + 18, 16, 16);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/**
 * A MANTA XADREZ dobrada por cima de um tronco caído (`troncoCaido` de `world/acampamento.ts`, deitado no X): uma
 * fita de pano que sobe por trás, passa por cima do tronco e cai mais comprida na frente (+Z), com uma ondinha de
 * pano no comprimento. `raio` é o do tronco; base em y = 0, como a dele.
 */
export function mantaNoTronco(raio = 0.21, largura = 0.62): THREE.Group {
  const g = new THREE.Group();
  g.name = 'manta-no-tronco';
  g.userData.peca = 'manta-no-tronco';
  const c = raio * 0.92; // o eixo do tronco
  const R = raio * 1.1 + 0.012;
  // o caminho do pano, de trás para a frente: cai por trás, dá a volta por cima e cai na frente
  const caminho: Array<[y: number, z: number, solto: number]> = [];
  caminho.push([c - 0.06, -R - 0.004, 1]);
  for (let i = 0; i <= 16; i++) {
    const t = -Math.PI / 2 + (i / 16) * Math.PI;
    caminho.push([c + Math.cos(t) * R, Math.sin(t) * R, Math.abs(Math.sin(t)) ** 3]);
  }
  for (let i = 1; i <= 4; i++) caminho.push([c - i * 0.06, R + 0.006 + i * 0.004, 1]);
  // a fita: `n` colunas no X, uma fileira por ponto do caminho; o UV em metros (o xadrez não estica)
  const n = 18;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  let s = 0;
  caminho.forEach(([y, z, solto], j) => {
    if (j > 0) s += Math.hypot(y - caminho[j - 1][0], z - caminho[j - 1][1]);
    for (let i = 0; i <= n; i++) {
      const x = -largura / 2 + (i / n) * largura;
      // a ondinha do pano: só onde ele está solto (nas pontas que caem), nada em cima do tronco
      const onda = Math.sin(x * 21 + j * 0.4) * 0.012 * solto;
      const fora = Math.hypot(y - c, z) > 0.001 ? 1 : 0;
      const ny = (y - c) / Math.max(0.001, Math.hypot(y - c, z));
      const nz = z / Math.max(0.001, Math.hypot(y - c, z));
      pos.push(x, y + ny * onda * fora, z + nz * onda * fora);
      uv.push(x / 0.5, s / 0.5);
    }
  });
  for (let j = 0; j < caminho.length - 1; j++) {
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i;
      const b = a + n + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const manta = new THREE.Mesh(geo, toon(0xffffff, { mapa: xadrezDaManta(), doubleSide: true }));
  g.add(manta);
  // a franja nas duas pontas que caem: um lote de fiozinhos creme
  const fio = new THREE.CylinderGeometry(0.004, 0.004, 0.05, 4);
  fio.translate(0, -0.025, 0);
  const pontas = [caminho[0], caminho[caminho.length - 1]];
  const franja = new THREE.InstancedMesh(fio, toon(P.mantaXadrezListra), (n + 1) * 2);
  const m = new THREE.Matrix4();
  let k = 0;
  for (const [y, z] of pontas) {
    for (let i = 0; i <= n; i++) {
      const x = -largura / 2 + (i / n) * largura;
      m.makeRotationZ(Math.sin(i * 1.7) * 0.15).setPosition(x, y, z);
      franja.setMatrixAt(k++, m);
    }
  }
  franja.instanceMatrix.needsUpdate = true;
  franja.computeBoundingSphere();
  franja.name = 'franja-da-manta';
  g.add(franja);
  return g;
}

/**
 * A MANTA NO COLO (a última noite do Natal, `eventos/natal/fimDoNatal.ts`): a mesma manta xadrez da ceia, agora
 * deitada sobre as pernas de quem está sentado no sofá — o pano começa no colo (`−Z`), passa por cima dos pés (no
 * sofá as pernas ficam esticadas para a frente) e cai até perto do chão. Medidas no quadro do assento (a frente é
 * `+Z`): `alto` é a altura em cima da ponta dos pés, `joelho` onde o pano faz a curva e `frente` onde a barra pousa.
 */
export function mantaNoColo(largura = 1.6, alto = 0.75, joelho = 0.44, frente = 0.64): THREE.Group {
  const g = new THREE.Group();
  g.name = 'manta-no-colo';
  g.userData.peca = 'manta-no-colo';
  const r = 0.08; // o raio da dobra na ponta dos pés
  const caminho: Array<[y: number, z: number, solto: number]> = [];
  // o colo: o pano assenta nas coxas e sobe devagar até a ponta dos pés (no sofá as pernas ficam esticadas, com os
  // pés em pé na frente — a manta passa por cima deles, como uma tenda baixinha)
  for (let i = 0; i <= 5; i++) {
    const t = i / 5;
    caminho.push([alto - 0.1 * (1 - t) ** 1.5, -0.14 + t * (joelho + 0.14), 0]);
  }
  // a dobra dos joelhos: um quarto de volta
  for (let i = 1; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2);
    caminho.push([alto - r + Math.cos(a) * r, joelho + Math.sin(a) * r, (i / 6) ** 2 * 0.5]);
  }
  // a queda: do joelho até a barra, abrindo para a frente por cima dos pés
  const topo = alto - r, zTopo = joelho + r;
  for (let i = 1; i <= 7; i++) {
    const t = i / 7;
    caminho.push([topo - t * (topo - 0.07), zTopo + (frente - zTopo) * t * t, 0.5 + t * 0.5]);
  }
  const n = 22;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  let s = 0;
  caminho.forEach(([y, z, solto], j) => {
    if (j > 0) s += Math.hypot(y - caminho[j - 1][0], z - caminho[j - 1][1]);
    // a normal do pano: perpendicular à tangente do caminho, para fora
    const [ya, za] = caminho[Math.max(0, j - 1)];
    const [yb, zb] = caminho[Math.min(caminho.length - 1, j + 1)];
    const ty = yb - ya, tz = zb - za, tl = Math.hypot(ty, tz) || 1;
    const ny = tz / tl, nz = -ty / tl;
    for (let i = 0; i <= n; i++) {
      const x = -largura / 2 + (i / n) * largura;
      // as dobrinhas do pano: no meio das duas pessoas ele afunda um pouco, e onde cai ondula
      const vale = Math.exp(-((x / 0.14) ** 2)) * 0.035 * (1 - solto * 0.6);
      const onda = Math.sin(x * 19 + j * 0.5) * 0.014 * solto;
      pos.push(x, y + ny * (onda - vale), z + nz * (onda - vale));
      uv.push(x / 0.5, s / 0.5);
    }
  });
  for (let j = 0; j < caminho.length - 1; j++) {
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i;
      const b = a + n + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, toon(0xffffff, { mapa: xadrezDaManta(), doubleSide: true })));
  // a franja na barra que pousa na frente dos pés
  const fio = new THREE.CylinderGeometry(0.004, 0.004, 0.05, 4);
  fio.translate(0, -0.025, 0);
  const franja = new THREE.InstancedMesh(fio, toon(P.mantaXadrezListra), n + 1);
  const m = new THREE.Matrix4();
  const [yb, zb] = caminho[caminho.length - 1];
  for (let i = 0; i <= n; i++) {
    const x = -largura / 2 + (i / n) * largura;
    m.makeRotationZ(Math.sin(i * 1.7) * 0.15).setPosition(x, yb, zb);
    franja.setMatrixAt(i, m);
  }
  franja.instanceMatrix.needsUpdate = true;
  franja.computeBoundingSphere();
  franja.name = 'franja-da-manta';
  g.add(franja);
  return g;
}
