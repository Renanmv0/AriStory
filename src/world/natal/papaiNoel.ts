import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { novaTextura, sorteio } from '../texturasDeChao';
import { veludo } from '../roupasDaBoutique';
import { filhoEm } from '../halloween/fantasiasDoClube';
import type { Bicho } from '../../entities/bichos/Bicho';

/*
 * O NOEL DE PAPAI NOEL (`docs/NATAL.md`, §2.1): o peru do bar de sucos vestido
 * de Papai Noel, por fora da classe (como as fantasias do Halloween): o casaco
 * de veludo com a barra de pelúcia, a tira da frente, o cinto de fivela
 * dourada, as mangas com punho, o gorro, a barba por cima da papada, o bigode,
 * e as botas de verniz — e o leque da cauda aparecendo por trás, que é a piada.
 *
 * Tudo mora nos grupos que JÁ se mexem: o casaco no corpo, a manga na asa, o
 * gorro e o bigode na cabeça, a barba no barbelo (ela balança com a papada), a
 * bota na perna. O kit de pelúcia (`pelucia`, `fofo`, `anelFofo`, `gorroDeNoel`)
 * também serve aos gorros da turma (`gorrosDaTurma.ts`).
 */

// ---------------------------------------------------------------- o kit de pelúcia

/** a pelúcia: pontinhos macios claros e sombreados, sem direção */
export function texturaDePelucia(): THREE.CanvasTexture {
  return novaTextura('pelucia-natal', 0.06, (ctx, s) => {
    ctx.fillStyle = 'rgb(236,236,236)';
    ctx.fillRect(0, 0, s, s);
    const rnd = sorteio(1225);
    for (let i = 0; i < 260; i++) {
      const x = rnd() * s, y = rnd() * s, r = 3 + rnd() * 7;
      const claro = rnd() < 0.55;
      for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) {
        const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        g.addColorStop(0, claro ? 'rgba(255,255,255,0.9)' : 'rgba(190,190,195,0.5)');
        g.addColorStop(1, 'rgba(236,236,236,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      }
    }
  });
}

/** o material da pelúcia branca (um só para tudo) */
export const pelucia = (): THREE.MeshToonMaterial => toon(P.peluciaBranca, { mapa: texturaDePelucia() });

/**
 * FOFA a malha: cada vértice anda pela normal um tanto sorteado por uma soma de
 * senos da posição (mesma posição, mesmo deslocamento — as emendas não abrem).
 * É o que tira o ar de cano de PVC de uma barra de pelúcia.
 */
export function fofo(geo: THREE.BufferGeometry, amplitude: number, frequencia = 90, semente = 1): THREE.BufferGeometry {
  geo.computeVertexNormals();
  const pos = geo.getAttribute('position');
  const nor = geo.getAttribute('normal');
  const f = frequencia, s = semente;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = Math.sin(x * f + s) * Math.sin(y * f * 1.3 + 2 * s) * Math.sin(z * f * 0.9 + 3 * s)
      + 0.5 * Math.sin((x + y) * f * 2.1 + s) * Math.sin((y - z) * f * 1.7);
    const d = amplitude * (0.55 + 0.45 * n);
    pos.setXYZ(i, x + nor.getX(i) * d, y + nor.getY(i) * d, z + nor.getZ(i) * d);
  }
  geo.computeVertexNormals();
  return geo;
}

/** um ANEL de pelúcia deitado (no plano XZ), elíptico: barra de casaco, punho, aba de gorro */
export function anelFofo(rx: number, rz: number, tubo: number, material: THREE.Material = pelucia(), semente = 1): THREE.Mesh {
  const pontos: THREE.Vector3[] = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    pontos.push(new THREE.Vector3(Math.cos(a) * rx, 0, Math.sin(a) * rz));
  }
  const curva = new THREE.CatmullRomCurve3(pontos, true);
  const geo = new THREE.TubeGeometry(curva, 64, tubo, 10, true);
  return new THREE.Mesh(fofo(geo, tubo * 0.28, 2.6 / tubo, semente), material);
}

/** uma TIRA de pelúcia ao longo de pontos */
export function tiraFofa(pontos: THREE.Vector3[], tubo: number, material: THREE.Material = pelucia(), semente = 2): THREE.Mesh {
  const curva = new THREE.CatmullRomCurve3(pontos);
  const geo = new THREE.TubeGeometry(curva, Math.max(16, pontos.length * 6), tubo, 9, false);
  return new THREE.Mesh(fofo(geo, tubo * 0.26, 2.6 / tubo, semente), material);
}

/** um POMPOM: a bola de pelúcia, fofa */
export function pompom(r: number, material: THREE.Material = pelucia()): THREE.Mesh {
  return new THREE.Mesh(fofo(new THREE.SphereGeometry(r, 18, 14), r * 0.16, 2.4 / r, 3), material);
}

/**
 * O GORRO DE PAPAI NOEL, o mesmo molde da touquinha da dupla (os gomos de
 * veludo dobrando a ponta para o lado), medido pelo raio da BOCA (`r`): a aba
 * de pelúcia, o cone e o pompom. A boca fica no `y = 0` do grupo; a ponta cai
 * para `+X` (gire o grupo para escolher o lado).
 */
export function gorroDeNoel(r: number, cor: number = P.papaiNoelVeludo, comAba = true): THREE.Group {
  const g = new THREE.Group();
  g.name = 'gorro-de-noel';
  // [x, y, largura] do centro de cada anel, em raios da boca
  const aneis = [[0, 0, 1], [0.02, 0.28, 0.95], [0.1, 0.58, 0.78], [0.27, 0.84, 0.56], [0.5, 1.0, 0.37], [0.76, 0.98, 0.22], [0.95, 0.8, 0.11], [1.0, 0.66, 0.04]];
  const pos: number[] = [], uv: number[] = [], indices: number[] = [];
  const N = 28;
  aneis.forEach(([x, y, larg], i) => {
    for (let j = 0; j <= N; j++) {
      const a = (j / N) * Math.PI * 2;
      const f = larg * (1 + 0.02 * Math.cos(5 * a));
      pos.push((x + Math.cos(a) * f) * r, y * r, Math.sin(a) * f * r);
      uv.push(j / N, i / (aneis.length - 1));
    }
  });
  for (let i = 0; i < aneis.length - 1; i++) for (let j = 0; j < N; j++) {
    const a = i * (N + 1) + j, b = a + 1;
    indices.push(a, b, a + N + 1, b, b + N + 1, a + N + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const tex = veludo();
  g.add(new THREE.Mesh(geo, toon(cor, { mapa: tex, doubleSide: true })));
  if (comAba) {
    const aba = anelFofo(r * 1.0, r * 1.0, r * 0.22, pelucia(), 5);
    aba.position.y = r * 0.04;
    g.add(aba);
  }
  const bolinha = pompom(r * 0.3);
  bolinha.position.set(1.0 * r, 0.6 * r, 0);
  g.add(bolinha);
  return g;
}

/** quanto o objeto andou no mundo desde o último quadro (m/s), suavizado */
export function medidorDePasso(obj: THREE.Object3D): () => { dt: number; vel: number; t: number } {
  const antes = new THREE.Vector3(), agora = new THREE.Vector3();
  let t0 = performance.now(), vel = 0, primeiro = true;
  return () => {
    const t = performance.now();
    const dt = Math.min(0.1, Math.max(0.001, (t - t0) / 1000));
    t0 = t;
    obj.getWorldPosition(agora);
    const v = primeiro ? 0 : agora.distanceTo(antes) / dt;
    primeiro = false;
    antes.copy(agora);
    vel += (Math.min(3, v) - vel) * Math.min(1, dt * 6);
    return { dt, vel, t: t / 1000 };
  };
}


/** o pompom do gorro: a ponta mole bambeia com o passo e com a cabeça */
export function balancarOPompom(gorro: THREE.Object3D): void {
  const malhas = gorro.children.filter((o) => (o as THREE.Mesh).isMesh) as THREE.Mesh[];
  const bolinha = malhas[malhas.length - 1];
  const cone = malhas[0];
  if (!bolinha || !cone || bolinha === cone) return;
  const p0 = bolinha.position.clone();
  const passo = medidorDePasso(gorro);
  const r = p0.length();
  cone.onBeforeRender = () => {
    const { vel, t } = passo();
    const bamba = Math.sin(t * 2.3) * 0.04 + Math.sin(t * 11) * Math.min(0.08, vel * 0.05);
    bolinha.position.set(p0.x, p0.y + bamba * r, p0.z + Math.sin(t * 1.9) * 0.03 * r);
  };
}

// ---------------------------------------------------------------- o Noel

/** o perfil do casaco (raio, altura) no corpo do Noel, de baixo para cima */
export const CASACO: ReadonlyArray<readonly [number, number]> = [
  [0.196, 0.118], [0.216, 0.128], [0.211, 0.2], [0.207, 0.26], [0.202, 0.33], [0.174, 0.41], [0.093, 0.458],
];
export const FUNDO_Z = 1.17;
/** o raio do casaco numa altura (por interpolação do perfil) */
export function raioDoCasaco(y: number): number {
  for (let i = 1; i < CASACO.length; i++) {
    const [r0, y0] = CASACO[i - 1], [r1, y1] = CASACO[i];
    if (y <= y1) return r0 + (r1 - r0) * THREE.MathUtils.clamp((y - y0) / (y1 - y0), 0, 1);
  }
  return CASACO[CASACO.length - 1][0];
}

/**
 * Tira o UNIFORME do bar de sucos (o avental, as alças, o bolso, o crachá e a
 * viseira) — só esconde: o `trocarLook` e a prova da boutique desfazem pelo
 * retrato do grupo. Devolve a cabeça e o corpo (ou `null` sem eles).
 */
export function esconderOUniformeDoNoel(noel: Bicho): { cabeca: THREE.Object3D; corpo: THREE.Object3D } | null {
  const cabeca = noel.group.getObjectByName('cabeca-do-noel');
  const corpo = noel.group.getObjectByName('pescoco-do-noel')?.parent;
  if (!cabeca || !corpo) return null;
  for (const [x, y, z] of [[0, 0.275, 0.13], [-0.075, 0.375, 0.075], [0.075, 0.375, 0.075], [0, 0.235, 0.235], [0.075, 0.325, 0.2]] as const) {
    const peca = filhoEm(corpo, x, y, z);
    if (peca) peca.visible = false;
  }
  for (const [x, y, z] of [[0, 0.048, 0.002], [0, 0.042, 0.055]] as const) {
    const peca = filhoEm(cabeca, x, y, z);
    if (peca) peca.visible = false;
  }
  return { cabeca, corpo };
}

/**
 * Veste o Noel de Papai Noel. Devolve o grupo da roupa do corpo (o resto mora
 * na cabeça, nas asas e nas pernas, achados pelo nome e pela posição).
 */
export function vestirNoelDePapaiNoel(noel: Bicho): THREE.Group {
  const roupa = new THREE.Group();
  roupa.name = 'roupa-de-papai-noel';
  // o vendedor de suco tira o uniforme: o avental, as alças, o bolso, o crachá e a viseira
  const partes = esconderOUniformeDoNoel(noel);
  if (!partes) return roupa;
  const { cabeca, corpo } = partes;
  corpo.add(roupa);

  const veludoVermelho = toon(P.papaiNoelVeludo, { mapa: veludo() });
  const branco = pelucia();

  // ------------------------------------------------- o casaco
  // torneado em volta do corpo inteiro (o lombo não fura), mais largo que o
  // jaleco do Halloween; a barra dobra para dentro no começo do perfil
  const geo = new THREE.LatheGeometry(CASACO.map(([r, y]) => new THREE.Vector2(r, y)), 40);
  geo.scale(1, 1, FUNDO_Z);
  const casaco = new THREE.Mesh(geo, veludoVermelho);
  casaco.name = 'casaco-de-papai-noel';
  roupa.add(casaco);

  // a barra de pelúcia
  const barra = anelFofo(raioDoCasaco(0.128) + 0.006, (raioDoCasaco(0.128) + 0.006) * FUNDO_Z, 0.03, branco, 7);
  barra.position.y = 0.128;
  roupa.add(barra);
  // a tira da frente, do pescoço à barra, interrompida pelo cinto
  const naFrente = (y: number, folga: number): THREE.Vector3 => new THREE.Vector3(0, y, raioDoCasaco(y) * FUNDO_Z + folga);
  // a tira é ACHATADA contra o casaco (um tubo redondo, visto de cima, sobrava
  // 3 cm na frente do pano e passava por cima do cinto)
  const tira = (ys: number[], semente: number): THREE.Mesh => {
    const m = tiraFofa(ys.map((y) => naFrente(y, 0.004)), 0.022, branco, semente);
    const pos = m.geometry.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i), zc = raioDoCasaco(y) * FUNDO_Z + 0.004;
      pos.setZ(i, zc + (pos.getZ(i) - zc) * 0.42);
    }
    m.geometry.computeVertexNormals();
    return m;
  };
  roupa.add(tira([0.15, 0.17, 0.19, 0.2], 4));
  roupa.add(tira([0.262, 0.29, 0.33, 0.37, 0.405], 6));
  // a gola: o anel de pelúcia em volta do pescoço, tapando a junta
  const gola = anelFofo(0.062, 0.058, 0.022, branco, 9);
  gola.position.set(0, 0.43, 0.088);
  gola.rotation.x = -0.32;
  roupa.add(gola);

  // ------------------------------------------------- o cinto e a fivela
  const faixa: THREE.Vector2[] = [];
  for (let k = 0; k <= 4; k++) {
    const y = 0.205 + (k / 4) * 0.05;
    faixa.push(new THREE.Vector2(raioDoCasaco(y) + 0.007, y));
  }
  const cintoGeo = new THREE.LatheGeometry(faixa, 40);
  cintoGeo.scale(1, 1, FUNDO_Z);
  const cinto = new THREE.Mesh(cintoGeo, toon(P.cintoDoNoel));
  cinto.name = 'cinto-do-noel';
  roupa.add(cinto);
  // a fivela: um quadro dourado com o furo no meio, e o pino
  const fora = new THREE.Shape();
  const [L, A] = [0.078, 0.062];
  fora.moveTo(-L / 2, -A / 2); fora.lineTo(L / 2, -A / 2); fora.lineTo(L / 2, A / 2); fora.lineTo(-L / 2, A / 2); fora.closePath();
  const furo = new THREE.Path();
  const [l, a] = [0.046, 0.032];
  furo.moveTo(-l / 2, -a / 2); furo.lineTo(-l / 2, a / 2); furo.lineTo(l / 2, a / 2); furo.lineTo(l / 2, -a / 2); furo.closePath();
  fora.holes.push(furo);
  const ouro = toon(P.fivelaDourada, { glow: 0.12 });
  const fivela = new THREE.Mesh(new THREE.ExtrudeGeometry(fora, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 4 }), ouro);
  fivela.name = 'fivela-do-noel';
  fivela.position.copy(naFrente(0.23, 0.009));
  roupa.add(fivela);
  const pino = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.034, 0.008), ouro);
  pino.position.copy(naFrente(0.23, 0.016));
  roupa.add(pino);

  // ------------------------------------------------- as mangas
  // dentro do grupo da asa (ela bate, a manga vai junto); as penas da ponta
  // escapam pelo punho, como a mão saindo da manga
  for (const asa of corpo.children) {
    if (Math.abs(Math.abs(asa.position.x) - 0.155) > 1e-3 || Math.abs(asa.position.y - 0.315) > 1e-3) continue;
    const manga = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), veludoVermelho);
    manga.scale.set(0.06, 0.114, 0.15);
    manga.position.z = 0.012;
    manga.name = 'manga-de-papai-noel';
    asa.add(manga);
    const punho = anelFofo(0.05, 0.088, 0.016, branco, 11);
    punho.rotation.x = Math.PI / 2;
    punho.position.set(0, -0.006, -0.118);
    asa.add(punho);
  }

  // ------------------------------------------------- as botas
  for (const perna of corpo.children) {
    if (Math.abs(Math.abs(perna.position.x) - 0.075) > 1e-3 || Math.abs(perna.position.y - 0.175) > 1e-3) continue;
    for (const dedo of perna.children) if (Math.abs(dedo.position.y + 0.105) < 1e-3) dedo.visible = false;
    const verniz = toon(P.botaDeVerniz);
    const cano = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.028, 0.062, 16), verniz);
    cano.position.y = -0.078;
    perna.add(cano);
    const pe = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), verniz);
    pe.scale.set(0.034, 0.02, 0.056);
    pe.position.set(0, -0.096, 0.026);
    perna.add(pe);
    const brilho = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), toon(P.brilhoDeVerniz));
    brilho.scale.set(0.01, 0.004, 0.018);
    brilho.position.set(0.008, -0.078, 0.05);
    brilho.rotation.x = -0.4;
    perna.add(brilho);
    const punho = anelFofo(0.033, 0.033, 0.012, branco, 13);
    punho.position.y = -0.046;
    perna.add(punho);
  }

  // ------------------------------------------------- o gorro, a barba e o bigode
  const gorro = gorroDeNoel(0.047);
  gorro.position.set(0, 0.04, -0.008);
  gorro.rotation.set(-0.28, 0.35, -0.12);
  cabeca.add(gorro);
  balancarOPompom(gorro);

  const barbelo = cabeca.children.find((o) => o instanceof THREE.Group && Math.abs(o.position.y + 0.03) < 1e-3 && Math.abs(o.position.z - 0.032) < 1e-3);
  const barbaGeo = new THREE.SphereGeometry(1, 22, 16);
  const bp = barbaGeo.getAttribute('position');
  for (let i = 0; i < bp.count; i++) {
    const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i);
    // mais larga em cima, afinando em ponta embaixo; a parte de cima recua para abraçar o rosto
    const k = (y + 1) / 2;
    const largura = 0.38 + 0.62 * Math.pow(k, 0.55);
    bp.setXYZ(i, x * largura, y - (y < -0.6 ? (y + 0.6) * 0.35 : 0), z * (0.7 + 0.3 * k) - k * k * 0.35);
  }
  const barba = new THREE.Mesh(fofo(barbaGeo, 0.09, 7.5, 5), branco);
  barba.name = 'barba-de-papai-noel';
  barba.scale.set(0.046, 0.058, 0.03);
  barba.position.set(0, -0.034, 0.018);
  (barbelo ?? cabeca).add(barba);

  for (const lado of [-1, 1] as const) {
    const bigode = new THREE.Group();
    bigode.position.set(lado * 0.012, -0.022, 0.066);
    bigode.rotation.set(0, lado * 0.5, lado * 0.32);
    const fio = pompom(1, branco);
    fio.scale.set(0.017, 0.0065, 0.008);
    fio.position.x = lado * 0.01;
    bigode.add(fio);
    const ponta = pompom(1, branco);
    ponta.scale.set(0.0055, 0.0055, 0.0055);
    ponta.position.set(lado * 0.025, 0.006, 0);
    bigode.add(ponta);
    cabeca.add(bigode);
  }
  return roupa;
}

// ---------------------------------------------------------------- o saco de presentes

/** a aniagem: a trama grossa de juta, com os fios soltos */
function texturaDeAniagem(): THREE.CanvasTexture {
  return novaTextura('aniagem-do-saco', 0.09, (ctx, s) => {
    ctx.fillStyle = 'rgb(214,214,214)';
    ctx.fillRect(0, 0, s, s);
    const rnd = sorteio(1224);
    const passo = s / 16;
    for (let i = 0; i < 16; i++) {
      for (let j = 0; j < 16; j++) {
        const x = i * passo, y = j * passo;
        const em = (i + j) % 2 === 0;
        const t = 180 + Math.floor(rnd() * 60);
        ctx.fillStyle = `rgb(${t},${t},${t})`;
        if (em) ctx.fillRect(x + 1, y + passo * 0.18, passo - 2, passo * 0.64);
        else ctx.fillRect(x + passo * 0.18, y + 1, passo * 0.64, passo - 2);
      }
    }
    for (let i = 0; i < 40; i++) {
      ctx.strokeStyle = `rgba(120,120,120,${0.15 + rnd() * 0.2})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const x = rnd() * s, y = rnd() * s;
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (rnd() - 0.5) * 20, y + (rnd() - 0.5) * 20, x + (rnd() - 0.5) * 26, y + (rnd() - 0.5) * 26);
      ctx.stroke();
    }
  });
}

/**
 * O SACO DE PRESENTES do Papai Noel: aniagem estufada (o perfil torneado com
 * os gomos amassados), a boca franzida com a corda e o laço, e os embrulhos
 * aparecendo por cima. O fundo fica no `y = 0`. A `boca-do-saco` é de onde os
 * presentes saem voando na ceia.
 */
export function sacoDePresentes(altura = 0.5): THREE.Group {
  const g = new THREE.Group();
  g.name = 'saco-de-presentes';
  const h = altura;
  const perfil = [[0.0, 0.0], [0.17, 0.02], [0.27, 0.12], [0.3, 0.3], [0.27, 0.5], [0.19, 0.68], [0.1, 0.8], [0.085, 0.84], [0.12, 0.92], [0.16, 0.97]]
    .map(([r, y]) => new THREE.Vector2(r * h, y * h));
  const geo = new THREE.LatheGeometry(perfil, 36);
  // os gomos amassados: o raio balança em volta (mais embaixo, onde o saco pesa)
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const a = Math.atan2(z, x), k = y / h;
    const amassa = 1 + 0.06 * Math.sin(a * 5 + k * 4) * Math.sin(k * Math.PI) + 0.03 * Math.sin(a * 11 - k * 9);
    pos.setXYZ(i, x * amassa, y, z * amassa);
  }
  geo.computeVertexNormals();
  const saco = new THREE.Mesh(geo, toon(P.sacoDeAniagem, { mapa: texturaDeAniagem(), doubleSide: true }));
  saco.name = 'aniagem';
  g.add(saco);
  // a corda franzindo a boca, e o laço com as pontas caindo
  const corda = toon(P.cordaDoSaco);
  const volta = new THREE.Mesh(new THREE.TorusGeometry(0.088 * h, 0.014 * h, 8, 28), corda);
  volta.rotation.x = Math.PI / 2;
  volta.position.y = 0.835 * h;
  g.add(volta);
  for (const lado of [-1, 1] as const) {
    const alca = new THREE.Mesh(new THREE.TorusGeometry(0.045 * h, 0.011 * h, 6, 16), corda);
    alca.position.set(lado * 0.06 * h, 0.85 * h, 0.09 * h);
    alca.rotation.set(0.2, lado * 0.5, lado * 0.6);
    g.add(alca);
    const ponta = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.835 * h, 0.095 * h), new THREE.Vector3(lado * 0.03 * h, 0.76 * h, 0.13 * h), new THREE.Vector3(lado * 0.02 * h, 0.66 * h, 0.15 * h),
    ]), 10, 0.009 * h, 6, false), corda);
    g.add(ponta);
  }
  // os embrulhos espiando pela boca
  const cores: Array<[number, number]> = [[P.papaiNoelVeludo, P.fivelaDourada], [P.cachecolPinho, P.peluciaBranca], [P.fivelaDourada, P.papaiNoelVeludo]];
  cores.forEach(([papel, fita], i) => {
    const e = embrulho(0.1 * h + i * 0.012 * h, papel, fita);
    e.position.set((i - 1) * 0.07 * h, 0.9 * h + (i % 2) * 0.03 * h, (i === 1 ? -0.03 : 0.02) * h);
    e.rotation.set(0.25 * (i - 1), i * 0.7, 0.3 * (1 - i));
    g.add(e);
  });
  const boca = new THREE.Object3D();
  boca.name = 'boca-do-saco';
  boca.position.y = 0.95 * h;
  g.add(boca);
  return g;
}

/**
 * UM EMBRULHO de presente: a caixa de quina macia, a tampa (um grupo próprio,
 * `tampa`, para saltar), a fita cruzada e o laço de duas voltas. O fundo fica no
 * `y = 0`; `lado` é a aresta.
 */
export function embrulho(lado: number, papel: number, fita: number): THREE.Group {
  const g = new THREE.Group();
  g.name = 'embrulho';
  const s = lado;
  const mPapel = toon(papel), mFita = toon(fita);
  const caixa = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.78, s), mPapel);
  caixa.position.y = s * 0.39;
  g.add(caixa);
  for (const giro of [0, Math.PI / 2]) {
    const tira = new THREE.Mesh(new THREE.BoxGeometry(s * 0.18, s * 0.79, s * 1.012), mFita);
    tira.position.y = s * 0.39;
    tira.rotation.y = giro;
    g.add(tira);
  }
  const tampa = new THREE.Group();
  tampa.name = 'tampa';
  tampa.position.y = s * 0.78;
  const t = new THREE.Mesh(new THREE.BoxGeometry(s * 1.08, s * 0.2, s * 1.08), mPapel);
  t.position.y = s * 0.06;
  tampa.add(t);
  for (const giro of [0, Math.PI / 2]) {
    const tira = new THREE.Mesh(new THREE.BoxGeometry(s * 0.18, s * 0.202, s * 1.09), mFita);
    tira.position.y = s * 0.06;
    tira.rotation.y = giro;
    tampa.add(tira);
  }
  for (const lado of [-1, 1] as const) {
    const volta = new THREE.Mesh(new THREE.TorusGeometry(s * 0.17, s * 0.05, 6, 14), mFita);
    volta.position.set(lado * s * 0.15, s * 0.26, 0);
    volta.rotation.set(0, Math.PI / 2, lado * 0.7);
    volta.scale.set(1, 1, 0.6);
    tampa.add(volta);
  }
  const no = new THREE.Mesh(new THREE.SphereGeometry(s * 0.07, 8, 6), mFita);
  no.position.y = s * 0.2;
  tampa.add(no);
  g.add(tampa);
  return g;
}
