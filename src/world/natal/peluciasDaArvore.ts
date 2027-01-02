import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { fofo } from './papaiNoel';

/*
 * AS PELÚCIAS DA ÁRVORE DA SALA (pedido do Renan: "pequenas pelúcias de alguns
 * personagens" na árvore do Natal dos dois): oito bichinhos de pelúcia de
 * ~11 cm, pendurados num laço de fita — o Pelusa, o Gatito, o Mano, o Cookie,
 * a Gina, o Jean-Luc, a Estella e o Capy. Cada um é a cara do personagem em
 * versão de enfeite: cabeça grande, corpinho curto, olho de miçanga e a pele
 * felpuda (a `fofo` do Papai Noel amassa a esfera em pelo curto).
 *
 * Contrato: a origem é o PONTO DE PENDURAR (o laço), o bicho pende para baixo
 * (`-Y`) e olha para `+Z`. Quem monta a árvore gira cada uma para fora.
 */

export type QuemNaPelucia = 'pelusa' | 'gatito' | 'mano' | 'cookie' | 'gina' | 'jeanLuc' | 'estella' | 'capy';
export const PELUCIAS: readonly QuemNaPelucia[] = ['pelusa', 'gatito', 'mano', 'cookie', 'gina', 'jeanLuc', 'estella', 'capy'];

/** a esfera felpuda de raio 1 (uma só para todas: escala por malha) */
let felpa: THREE.BufferGeometry | null = null;
function esferaFelpuda(): THREE.BufferGeometry {
  if (!felpa) felpa = fofo(new THREE.SphereGeometry(1, 16, 12), 0.035, 9, 3);
  return felpa;
}
let lisa: THREE.BufferGeometry | null = null;
function esferaLisa(): THREE.BufferGeometry {
  if (!lisa) lisa = new THREE.SphereGeometry(1, 12, 9);
  return lisa;
}

/** uma bolota (felpuda ou lisa) de cor, posição e tamanho dados */
function bolota(pai: THREE.Object3D, cor: number, x: number, y: number, z: number, sx: number, sy = sx, sz = sx, felpuda = true): THREE.Mesh {
  const m = new THREE.Mesh(felpuda ? esferaFelpuda() : esferaLisa(), toon(cor));
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  pai.add(m);
  return m;
}

/** os dois olhos de miçanga e o brilhinho de cada um */
function olhos(pai: THREE.Object3D, y: number, z: number, abertura: number, r = 0.0062): void {
  for (const lado of [-1, 1]) {
    bolota(pai, P.gatitoBordado, lado * abertura, y, z, r, r, r * 0.7, false);
    bolota(pai, P.peluciaBranca, lado * abertura + 0.0022, y + 0.0024, z + r * 0.55, r * 0.32, r * 0.32, r * 0.2, false);
  }
}

/** as bochechas cor-de-rosa (bordadas: achatadas contra a cara) */
function bochechas(pai: THREE.Object3D, y: number, z: number, abertura: number, cor: number = P.pinguimBochecha): void {
  for (const lado of [-1, 1]) bolota(pai, cor, lado * abertura, y, z, 0.0085, 0.006, 0.003, false);
}

/** orelha de cone (gato, ovelha, capivara), com o miolo de outra cor */
function orelha(pai: THREE.Object3D, cor: number, miolo: number, x: number, y: number, z: number, alto: number, giroZ: number): void {
  const o = new THREE.Mesh(new THREE.ConeGeometry(alto * 0.62, alto, 8), toon(cor));
  o.position.set(x, y, z);
  o.rotation.z = giroZ;
  pai.add(o);
  const d = new THREE.Mesh(new THREE.ConeGeometry(alto * 0.36, alto * 0.7, 8), toon(miolo));
  d.position.set(0, -alto * 0.08, alto * 0.16);
  d.scale.z = 0.5;
  o.add(d);
}

/** o laço de pendurar: a argola de fita e o fio até a cabeça */
function laco(pai: THREE.Object3D, ateY: number, cor: number = P.festaoDourado): void {
  const argola = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0028, 6, 16), toon(cor));
  argola.position.y = -0.006;
  pai.add(argola);
  const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0018, Math.abs(ateY) + 0.004, 5), toon(cor));
  fio.position.y = ateY / 2 - 0.016;
  pai.add(fio);
}

/** um gorrinho de Papai Noel minúsculo (vai em quem tem a cabeça livre) */
function gorrinho(pai: THREE.Object3D, y: number, r: number, giro = 0.25): void {
  const g = new THREE.Group();
  g.position.set(0, y, 0);
  g.rotation.z = giro;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(r, r * 1.9, 12), toon(P.papaiNoelVeludo));
  cone.position.y = r * 0.95;
  cone.rotation.z = 0.35;
  cone.position.x = -r * 0.25;
  g.add(cone);
  const barra = new THREE.Mesh(fofo(new THREE.TorusGeometry(r * 0.95, r * 0.28, 8, 20), 0.002, 120, 5), toon(P.peluciaBranca));
  barra.rotation.x = Math.PI / 2;
  g.add(barra);
  bolota(g, P.peluciaBranca, -r * 0.95, r * 1.6, 0, r * 0.3);
  pai.add(g);
}

// ------------------------------------------------- cada um

function pelusa(): THREE.Group {
  const g = new THREE.Group();
  const B = P.pelusaBranco, C = P.pelusaCinza;
  // corpo sentadinho e a cabeça grande
  bolota(g, B, 0, -0.088, -0.004, 0.026, 0.024, 0.022);
  bolota(g, C, 0, -0.082, -0.012, 0.024, 0.02, 0.016); // o dorso cinza
  const cab = new THREE.Group();
  cab.position.y = -0.052;
  g.add(cab);
  bolota(cab, B, 0, 0, 0, 0.03, 0.027, 0.027);
  // a máscara: o cinza por cima e atrás, o branco no focinho
  bolota(cab, C, 0, 0.009, -0.006, 0.029, 0.022, 0.024);
  bolota(cab, B, 0, -0.008, 0.019, 0.015, 0.011, 0.009);
  bolota(cab, P.pelusaFocinho, 0, -0.002, 0.027, 0.0035, 0.0028, 0.0025, false);
  olhos(cab, 0.004, 0.024, 0.011, 0.0052);
  orelha(cab, C, P.pelusaOrelha, -0.017, 0.024, 0, 0.018, 0.35);
  orelha(cab, C, P.pelusaOrelha, 0.017, 0.024, 0, 0.018, -0.35);
  // as patinhas brancas e a cauda listrada enrolada do lado
  for (const l of [-1, 1]) bolota(g, B, l * 0.011, -0.107, 0.014, 0.008, 0.006, 0.009);
  const cauda = new THREE.Group();
  cauda.position.set(0.024, -0.098, -0.006);
  g.add(cauda);
  for (let i = 0; i < 4; i++) bolota(cauda, i % 2 ? P.pelusaCinzaEscuro : C, 0.004 * i, 0.008 * i, -0.002 * i, 0.0068, 0.0068, 0.0068);
  laco(g, -0.024);
  return g;
}

function gatito(): THREE.Group {
  const g = new THREE.Group();
  const K = P.gatitoCaramelo, Cr = P.gatitoCreme;
  bolota(g, K, 0, -0.09, 0, 0.024, 0.022, 0.02);
  bolota(g, Cr, 0, -0.088, 0.012, 0.014, 0.015, 0.01); // a barriga
  const cab = new THREE.Group();
  cab.position.y = -0.054;
  g.add(cab);
  bolota(cab, K, 0, 0, 0, 0.032, 0.027, 0.027);
  bolota(cab, Cr, 0, -0.008, 0.019, 0.017, 0.012, 0.01); // o focinho creme
  bolota(cab, P.gatitoChocolate, 0, -0.001, 0.028, 0.0036, 0.003, 0.0025, false);
  bolota(cab, P.gatitoLingua, 0.003, -0.015, 0.025, 0.004, 0.0032, 0.003, false); // a pontinha da língua
  olhos(cab, 0.005, 0.024, 0.012, 0.005);
  // os óculos redondos do professor
  for (const l of [-1, 1]) {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.0085, 0.0013, 5, 16), toon(P.gatitoOculos));
    aro.position.set(l * 0.012, 0.005, 0.028);
    cab.add(aro);
  }
  const ponte = new THREE.Mesh(new THREE.CylinderGeometry(0.001, 0.001, 0.007, 4), toon(P.gatitoOculos));
  ponte.rotation.z = Math.PI / 2;
  ponte.position.set(0, 0.006, 0.029);
  cab.add(ponte);
  orelha(cab, K, P.gatitoChocolate, -0.019, 0.024, 0, 0.017, 0.3);
  orelha(cab, K, P.gatitoChocolate, 0.019, 0.024, 0, 0.017, -0.3);
  for (const l of [-1, 1]) bolota(g, Cr, l * 0.012, -0.108, 0.012, 0.008, 0.006, 0.009);
  laco(g, -0.022);
  return g;
}

function mano(): THREE.Group {
  const g = new THREE.Group();
  bolota(g, P.pinguimCasaco, 0, -0.07, 0, 0.03, 0.038, 0.027);
  bolota(g, P.pinguimBarriga, 0, -0.078, 0.011, 0.021, 0.028, 0.018);
  olhos(g, -0.048, 0.024, 0.01, 0.0048);
  bochechas(g, -0.056, 0.024, 0.017);
  const bico = new THREE.Mesh(new THREE.ConeGeometry(0.0055, 0.014, 8), toon(P.pinguimBico));
  bico.rotation.x = Math.PI / 2;
  bico.position.set(0, -0.054, 0.031);
  g.add(bico);
  // as asinhas, os pés e o cachecol de tricô
  for (const l of [-1, 1]) {
    const asa = bolota(g, P.pinguimCasaco, l * 0.03, -0.078, 0, 0.008, 0.02, 0.012);
    asa.rotation.z = l * 0.35;
    bolota(g, P.pinguimBico, l * 0.011, -0.107, 0.012, 0.009, 0.0045, 0.011, false);
  }
  const cachecol = new THREE.Mesh(fofo(new THREE.TorusGeometry(0.021, 0.0055, 8, 22), 0.001, 150, 2), toon(P.cachecolVinho));
  cachecol.rotation.x = Math.PI / 2;
  cachecol.position.y = -0.063;
  cachecol.scale.set(1.1, 1, 1);
  g.add(cachecol);
  const ponta = bolota(g, P.cachecolVinho, 0.012, -0.075, 0.022, 0.0055, 0.013, 0.004);
  ponta.rotation.z = -0.25;
  gorrinho(g, -0.04, 0.014, -0.2);
  laco(g, -0.018);
  return g;
}

function cookie(): THREE.Group {
  const g = new THREE.Group();
  const Pe = P.elefantePele;
  bolota(g, Pe, 0, -0.092, -0.004, 0.026, 0.022, 0.022);
  const cab = new THREE.Group();
  cab.position.y = -0.058;
  g.add(cab);
  bolota(cab, Pe, 0, 0, 0, 0.03, 0.027, 0.026);
  // as orelhonas: discos achatados de lado, com o rosa por dentro
  for (const l of [-1, 1]) {
    const o = bolota(cab, Pe, l * 0.032, 0.002, -0.004, 0.022, 0.024, 0.006);
    o.rotation.y = -l * 0.45;
    const d = bolota(cab, P.elefanteOrelha, l * 0.031, 0.001, 0.0005, 0.015, 0.017, 0.003, false);
    d.rotation.y = -l * 0.45;
  }
  // a tromba enrolando para cima (a alegria de elefante)
  const curva = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.006, 0.022), new THREE.Vector3(0, -0.02, 0.034), new THREE.Vector3(0, -0.026, 0.046),
    new THREE.Vector3(0, -0.018, 0.056), new THREE.Vector3(0, -0.008, 0.054),
  ]);
  cab.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 18, 0.0062, 8, false), toon(Pe)));
  bolota(cab, Pe, 0, -0.008, 0.054, 0.0064, 0.0064, 0.0064);
  for (const l of [-1, 1]) {
    const presa = new THREE.Mesh(new THREE.ConeGeometry(0.0028, 0.012, 6), toon(P.elefantePresa));
    presa.position.set(l * 0.011, -0.017, 0.023);
    presa.rotation.x = 2.3;
    cab.add(presa);
  }
  olhos(cab, 0.006, 0.024, 0.012, 0.0048);
  bochechas(cab, -0.004, 0.025, 0.018, P.elefanteOrelha);
  // o boné de bilheteiro (vermelho com a aba azul)
  const bone = bolota(cab, P.fabricRed, 0, 0.019, -0.002, 0.021, 0.013, 0.021, false);
  bone.rotation.x = -0.15;
  const aba = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.0025, 14, 1, false, -Math.PI / 2, Math.PI), toon(P.fabricBlue));
  aba.position.set(0, 0.02, 0.012);
  aba.rotation.y = Math.PI;
  cab.add(aba);
  for (const l of [-1, 1]) bolota(g, Pe, l * 0.012, -0.111, 0.012, 0.009, 0.006, 0.009);
  laco(g, -0.016);
  return g;
}

function gina(): THREE.Group {
  const g = new THREE.Group();
  const A = P.girafaPelo, M = P.girafaMancha;
  bolota(g, A, 0, -0.1, 0, 0.022, 0.018, 0.02);
  // o pescoço curtinho de pelúcia
  const pescoco = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.024, 4, 10), toon(A));
  pescoco.position.set(0, -0.077, 0.004);
  g.add(pescoco);
  const cab = new THREE.Group();
  cab.position.y = -0.05;
  g.add(cab);
  bolota(cab, A, 0, 0, 0, 0.025, 0.022, 0.024);
  bolota(cab, P.girafaClaro, 0, -0.01, 0.017, 0.016, 0.012, 0.012);
  for (const l of [-1, 1]) bolota(cab, P.girafaCasco, l * 0.005, -0.008, 0.028, 0.0022, 0.0018, 0.0015, false);
  olhos(cab, 0.005, 0.021, 0.011, 0.0048);
  bochechas(cab, -0.003, 0.021, 0.017);
  // os ossicones e as orelhas de lado
  for (const l of [-1, 1]) {
    const osso = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0034, 0.018, 6), toon(A));
    osso.position.set(l * 0.009, 0.026, -0.004);
    osso.rotation.z = -l * 0.2;
    cab.add(osso);
    bolota(cab, P.girafaCasco, l * 0.0108, 0.035, -0.004, 0.0045, 0.0045, 0.0045, false);
    const o = bolota(cab, A, l * 0.025, 0.012, -0.004, 0.006, 0.0105, 0.0035);
    o.rotation.z = l * 1.0;
  }
  // as manchas, achatadas contra o pelo
  const manchas: ReadonlyArray<readonly [THREE.Object3D, number, number, number, number]> = [
    [cab, -0.016, 0.01, 0.016, 0.0055], [cab, 0.018, 0.006, 0.014, 0.005], [cab, 0.0, 0.017, 0.016, 0.0045],
    [g, -0.012, -0.096, 0.016, 0.006], [g, 0.013, -0.104, 0.015, 0.0055], [g, 0.0, -0.075, 0.011, 0.0045],
  ];
  for (const [pai, x, y, z, r] of manchas) {
    const m = bolota(pai, M, x, y, z, r, r * 0.85, r * 0.35, false);
    // achatada ao longo da normal do pelo naquele ponto (do centro da bolota de baixo para fora)
    const centro = pai === cab ? new THREE.Vector3() : new THREE.Vector3(0, -0.1, 0);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(x, y, z).sub(centro).normalize());
  }
  for (const l of [-1, 1]) bolota(g, A, l * 0.011, -0.115, 0.01, 0.0075, 0.006, 0.0085);
  laco(g, -0.012);
  return g;
}

function jeanLuc(): THREE.Group {
  const g = new THREE.Group();
  const B = P.patoPena;
  bolota(g, B, 0, -0.094, -0.002, 0.026, 0.022, 0.024);
  // a camisa listrada de marinheiro (três faixas azuis no corpinho)
  for (const y of [-0.088, -0.097, -0.106]) {
    const faixa = new THREE.Mesh(new THREE.TorusGeometry(0.0235 * Math.cos((y + 0.094) * 18), 0.0016, 5, 24), toon(P.azulFranca));
    faixa.rotation.x = Math.PI / 2;
    faixa.position.y = y;
    faixa.scale.set(1.05, 1.02, 1);
    g.add(faixa);
  }
  const cab = new THREE.Group();
  cab.position.y = -0.056;
  g.add(cab);
  bolota(cab, B, 0, 0, 0, 0.027, 0.025, 0.025);
  const bico = bolota(cab, P.patoBico, 0, -0.006, 0.026, 0.013, 0.0055, 0.011, false);
  bico.rotation.x = 0.12;
  olhos(cab, 0.006, 0.022, 0.011, 0.0048);
  bochechas(cab, -0.002, 0.022, 0.017, P.patoBochecha);
  // a boina azul com o cabinho, de lado
  const boina = bolota(cab, P.azulFranca, 0.004, 0.02, -0.002, 0.024, 0.008, 0.023, false);
  boina.rotation.z = -0.22;
  const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0016, 0.007, 5), toon(P.azulFranca));
  cabo.position.set(0.002, 0.03, 0);
  cab.add(cabo);
  // o lencinho vermelho no pescoço
  bolota(g, P.vermelhoFranca, 0, -0.075, 0.014, 0.012, 0.006, 0.006, false);
  for (const l of [-1, 1]) {
    const asa = bolota(g, B, l * 0.025, -0.095, -0.002, 0.008, 0.016, 0.013);
    asa.rotation.z = l * 0.3;
    bolota(g, P.patoBico, l * 0.01, -0.115, 0.012, 0.0095, 0.0035, 0.012, false);
  }
  laco(g, -0.02);
  return g;
}

function estella(): THREE.Group {
  const g = new THREE.Group();
  const L = P.ovelhaLa;
  // o corpo de lã: um cacho de bolotas
  for (const [x, y, z, r] of [[0, -0.094, 0, 0.022], [-0.015, -0.098, 0.004, 0.015], [0.015, -0.098, 0.004, 0.015],
    [0, -0.104, 0.012, 0.015], [-0.01, -0.085, -0.006, 0.014], [0.01, -0.085, -0.006, 0.014]] as const) {
    bolota(g, L, x, y, z, r);
  }
  const cab = new THREE.Group();
  cab.position.set(0, -0.058, 0.006);
  g.add(cab);
  // a cara escura (o desenho da ovelha) e o topete de lã
  bolota(cab, P.ovelhaCara, 0, -0.004, 0.006, 0.019, 0.022, 0.017, false);
  for (const [x, y, z, r] of [[0, 0.016, 0.002, 0.012], [-0.011, 0.012, 0.0, 0.009], [0.011, 0.012, 0.0, 0.009], [0, 0.014, -0.01, 0.012]] as const) {
    bolota(cab, L, x, y, z, r);
  }
  bolota(cab, P.ovelhaFocinho, 0, -0.016, 0.02, 0.0045, 0.0032, 0.0025, false);
  for (const l of [-1, 1]) {
    bolota(cab, P.peluciaBranca, l * 0.0075, 0.0, 0.0215, 0.0038, 0.0038, 0.0015, false);
    bolota(cab, P.gatitoBordado, l * 0.0075, 0.0, 0.0225, 0.0024, 0.0024, 0.0012, false);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.0062, 0.0011, 5, 14), toon(P.ovelhaOculos));
    aro.position.set(l * 0.0078, 0.0, 0.0235);
    cab.add(aro);
    const o = bolota(cab, P.ovelhaCara, l * 0.02, 0.004, -0.002, 0.008, 0.0045, 0.0035, false);
    o.rotation.z = -l * 0.4;
  }
  // a fita métrica no pescoço (a costureira)
  const fita = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0022, 5, 20), toon(P.fitaMetrica));
  fita.rotation.x = Math.PI / 2 - 0.25;
  fita.position.set(0, -0.075, 0.006);
  g.add(fita);
  for (const l of [-1, 1]) bolota(g, P.ovelhaCasco, l * 0.011, -0.116, 0.012, 0.0055, 0.006, 0.006, false);
  laco(g, -0.02);
  return g;
}

function capy(): THREE.Group {
  const g = new THREE.Group();
  const C = P.capivaraPelo;
  // a capivara é um barril: o corpo deitado e a cabeça quadradinha na frente
  bolota(g, C, 0, -0.094, -0.004, 0.026, 0.021, 0.025);
  const cab = new THREE.Group();
  cab.position.set(0, -0.06, 0.004);
  g.add(cab);
  bolota(cab, C, 0, 0, 0, 0.024, 0.023, 0.024);
  bolota(cab, P.capivaraEscuro, 0, -0.008, 0.019, 0.016, 0.012, 0.012);
  for (const l of [-1, 1]) bolota(cab, P.capivaraFocinho, l * 0.0055, -0.005, 0.03, 0.0026, 0.002, 0.0015, false);
  olhos(cab, 0.008, 0.02, 0.012, 0.0045);
  bochechas(cab, -0.0, 0.021, 0.017);
  for (const l of [-1, 1]) bolota(cab, P.capivaraEscuro, l * 0.016, 0.02, -0.004, 0.0055, 0.0055, 0.0035);
  // a boia de salva-vidas no pescoço, vermelha e branca em gomos
  const boia = new THREE.Group();
  boia.position.set(0, -0.076, 0.004);
  boia.rotation.x = Math.PI / 2 - 0.2;
  for (let i = 0; i < 8; i++) {
    const gomo = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.0055, 7, 5, Math.PI / 4), toon(i % 2 ? P.salvaVidasBranco : P.salvaVidasVermelho));
    gomo.rotation.z = (i * Math.PI) / 4;
    boia.add(gomo);
  }
  g.add(boia);
  for (const l of [-1, 1]) bolota(g, P.capivaraEscuro, l * 0.012, -0.113, 0.014, 0.0075, 0.0055, 0.009);
  gorrinho(cab, 0.02, 0.012, 0.3);
  laco(g, -0.032);
  return g;
}

const FABRICAS: Record<QuemNaPelucia, () => THREE.Group> = { pelusa, gatito, mano, cookie, gina, jeanLuc, estella, capy };

/** a pelúcia de enfeite de um personagem (o laço na origem, pendendo para `-Y`, olhando para `+Z`) */
export function peluciaDaArvore(quem: QuemNaPelucia): THREE.Group {
  const g = FABRICAS[quem]();
  g.name = `pelucia-${quem}`;
  g.userData.pelucia = quem;
  return g;
}
