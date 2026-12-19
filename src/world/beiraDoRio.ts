import * as THREE from 'three';
import { toon } from '../core/materials';
import { PALETTE as P } from '../palette';
import { acabar } from './acabamento';
import { ruidoLiso, type Distancia } from './caminhos';
import { haloDeLampada, pocaDeLuz } from './furniture';
import { type TufoDeTaboa } from './lagoDoParque';
import { veioDeMadeira } from './texturasDeCasa';
import { novaTextura, sorteio } from './texturasDeChao';

/*
 * A BEIRA DO RIO do Villa-Lobos (pedido do Renan, 2026-12-16: "eu não gosto muito dessa faixa de pedra que tem entre
 * o parque e o rio… faça uma remontagem dessa área perto do rio"; a escolha dele, a mistura da margem natural com a
 * passarela de madeira, "para sempre", e com neve no Natal).
 *
 * Era uma calçada de pedrinha reta de 6 m colada no rio, fora de onde se andava. Agora o gramado desce até a água:
 *
 *  - a MARGEM é torta, e é UMA conta (`beiraDoRio(z)`: o `x` da linha d'água em cada `z`). A água do rio é desenhada
 *    até ela (`geometriaDoRio`), a areia e a areia molhada vão por cima (`distanciaDaAreia`, `distanciaDaAreiaMolhada`)
 *    e a cena põe os colisores, os seixos e o taboal na mesma linha — nada se desencontra;
 *  - a PASSARELA de madeira (`passarelaDoRio`) corre pela beira, meio na terra e meio em cima da água em estacas, como
 *    o trapiche do lago: tábua por tábua, o degrau do lado do gramado, a corda de guarda-corpo do lado da água, as
 *    lanterninhas acesas nos postes e DUAS escadinhas que descem até a água (no dia em que ele congela, até o gelo);
 *  - os SEIXOS, as PEDRAS e os tufos de TABOA ficam na linha d'água fora da passarela.
 *
 * O que fica do nosso lado do rio é BAIXO de propósito: a câmera de sempre olha de `+X/+Z`, e tudo o que é alto aqui
 * tapa o rio (e, no Natal, a pista de curling no gramado).
 */

/** o rio: o meio no `x`, onde fica no `z`, e o tamanho (a água vai da beira de lá até a margem torta) */
export const RIO = { x: -67, z: -10, largura: 16, comprimento: 220 } as const;
/** a beira de lá (reta: ninguém chega perto dela) */
export const BEIRA_DE_LA = RIO.x - RIO.largura / 2;

/** o `x` da linha d'água no `z` (a margem do nosso lado), entre −59,8 e −58,2 */
export function beiraDoRio(z: number): number {
  return -59 + 0.42 * Math.sin(z * 0.19 + 1.1) + 0.22 * Math.sin(z * 0.47 + 2.3) + 0.1 * Math.sin(z * 1.13 + 0.4);
}

/**
 * O pedaço do rio em que se anda quando ele congela (no dia 25 do Natal): fechado pelas duas cordas de bandeirinhas
 * (ao norte e ao sul) e pela beira de lá. Fora dele, o gelo é fino.
 */
export const GELO_DO_RIO = { oeste: BEIRA_DE_LA + 0.4, norte: -7, sul: 26 } as const;

// ============================================================ a água e a areia

/**
 * A ÁGUA DO RIO, no quadro de um `w.patch(RIO.x, RIO.z, RIO.largura, RIO.comprimento)` (o `x` local é o do mundo
 * menos o meio; o `y` local é o `−z` do mundo): uma faixa da beira de lá até a margem torta, de meio em meio metro.
 * O UV é o do `PlaneGeometry` que ela substitui (0 a 1 no retângulo inteiro): o desenho do gelo do dia 25 continua
 * no mesmo lugar.
 */
export function geometriaDoRio(): THREE.BufferGeometry {
  const passo = 0.5;
  const n = Math.round(RIO.comprimento / passo);
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const w = RIO.largura, d = RIO.comprimento;
  for (let i = 0; i <= n; i++) {
    const z = RIO.z + d / 2 - i * passo;
    const yl = -(z - RIO.z);
    for (const x of [BEIRA_DE_LA, beiraDoRio(z)]) {
      const xl = x - RIO.x;
      pos.push(xl, yl, 0);
      uv.push(xl / w + 0.5, yl / d + 0.5);
    }
    if (i < n) {
      const a = i * 2;
      // de baixo para cima no `y` local e da esquerda para a direita no `x`: anti-horário, a face para `+Z` local
      idx.push(a, a + 1, a + 3, a, a + 3, a + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const nor = new Float32Array(pos.length);
  for (let k = 0; k < nor.length; k += 3) nor[k + 2] = 1;
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  return geo;
}

const larguraDaAreia = ((): ((x: number, z: number) => number) => {
  const r1 = ruidoLiso(6061);
  const r2 = ruidoLiso(6078);
  return (x, z) => 1.2 + 0.34 * Math.sin(z * 0.29 + 0.7) + 0.18 * Math.sin(z * 0.77 + 1.9)
    + (r1(x * 0.6, z * 0.6) - 0.5) * 0.5 + (r2(x * 2.4, z * 2.4) - 0.5) * 0.12;
})();

/** a faixa de areia da margem: da linha d'água (3 cm para dentro dela) até a grama, com a beira de fora torta */
export const distanciaDaAreia: Distancia = (x, z) => {
  const b = beiraDoRio(z);
  return Math.max(b - 0.03 - x, x - (b + larguraDaAreia(x, z)));
};

/** a areia molhada, rente à água */
export const distanciaDaAreiaMolhada: Distancia = (x, z) => {
  const b = beiraDoRio(z);
  return Math.max(b - 0.03 - x, x - (b + 0.2 + 0.07 * Math.sin(z * 1.7) + 0.04 * Math.sin(z * 4.3 + 1)));
};

/**
 * A AREIA DE RIO em canvas (quase branca: o material multiplica): manchas soltas mais escuras e o grão de 2 a 3 px,
 * claro e escuro, que aguenta o mipmap. Azulejo de 1,6 m.
 */
export function areiaDeRio(lado = 1.6): THREE.CanvasTexture {
  return novaTextura(`areia-do-rio:${lado}`, lado, (ctx, s) => {
    const rnd = sorteio(7121);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 18; i++) {
      const x = rnd() * s, y = rnd() * s, r = s * (0.08 + rnd() * 0.14);
      for (const [dx, dy] of [[0, 0], [s, 0], [-s, 0], [0, s], [0, -s]]) {
        const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        g.addColorStop(0, 'rgba(160,140,110,0.14)');
        g.addColorStop(1, 'rgba(160,140,110,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      }
    }
    for (let i = 0; i < 700; i++) {
      const claro = rnd() < 0.55;
      ctx.fillStyle = claro ? 'rgba(255,255,255,0.85)' : `rgba(${120 + rnd() * 40},${105 + rnd() * 30},${85 + rnd() * 20},0.35)`;
      const t = 2 + Math.floor(rnd() * 2);
      ctx.fillRect(rnd() * s, rnd() * s, t, t);
    }
  });
}

// ============================================================ a passarela

/**
 * As medidas da passarela, no mundo. Ela corre ao longo do `z`, com o lado da água no `−X`. A cena lê daqui os
 * colisores e o relevo (`alturaNaPassarela`).
 */
export const PASSARELA = {
  /** o meio dela no `x` e de onde a onde ela vai no `z` */
  x: -59.3,
  z0: -9,
  z1: 24,
  largura: 2.2,
  /** o topo das tábuas */
  altura: 0.24,
  /** o degrau do lado do gramado: a largura e o topo */
  degrau: { largura: 0.36, altura: 0.12 },
  /** as duas escadinhas que descem até a água (o `z` do meio de cada uma), a largura e quanto avançam */
  escadas: [1.5, 16] as readonly number[],
  larguraDaEscada: 1.3,
  fundoDaEscada: 1.2,
  /** o `x` (local) da fila de postes do guarda-corpo do lado da água */
  postes: -1.04,
} as const;

/** o comprimento dela */
export const COMPRIMENTO_DA_PASSARELA = PASSARELA.z1 - PASSARELA.z0;

/** está numa das duas escadinhas (só o vão dela no guarda-corpo, no `z`)? */
export function noVaoDaEscada(z: number, folga = 0): number | null {
  for (const e of PASSARELA.escadas) if (Math.abs(z - e) < PASSARELA.larguraDaEscada / 2 + folga) return e;
  return null;
}

/**
 * A altura do piso sob os pés no ponto (x, z): as tábuas, o degrau do lado do gramado e, com o rio congelado, a
 * escadinha descendo até o gelo. Fora dela, zero.
 */
export function alturaNaPassarela(x: number, z: number, congelado: boolean): number {
  if (z < PASSARELA.z0 - 0.05 || z > PASSARELA.z1 + 0.05) return 0;
  const lx = x - PASSARELA.x;
  const meia = PASSARELA.largura / 2;
  if (lx >= -meia - 0.02 && lx <= meia + 0.02) return PASSARELA.altura;
  if (lx > meia && lx <= meia + PASSARELA.degrau.largura) return PASSARELA.degrau.altura;
  if (congelado && lx < -meia && lx > -meia - PASSARELA.fundoDaEscada && noVaoDaEscada(z) !== null) {
    const t = (lx + meia + PASSARELA.fundoDaEscada) / PASSARELA.fundoDaEscada;
    return 0.02 + (PASSARELA.altura - 0.02) * t;
  }
  return 0;
}

/** os pontos de uma corda pendurada de `a` a `b`, com a barriga para baixo */
function catenaria(a: THREE.Vector3, b: THREE.Vector3, barriga: number, n = 8): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = a.clone().lerp(b, t);
    p.y -= barriga * 4 * t * (1 - t);
    pts.push(p);
  }
  return pts;
}

/**
 * A PASSARELA: o deque comprido da beira, no quadro dela (o meio em `x = 0` e no meio do comprimento, o lado da água
 * no `−X`, o comprimento no `z`). A cena a põe em (`PASSARELA.x`, meio do `z`).
 *
 * O que a faz ler como passarela de beira de rio, e não como uma tábua comprida:
 *  - as TÁBUAS atravessadas, uma por uma, com fresta, em três madeiras e cada uma um tico fora do lugar (a mão de
 *    quem pregou, a mesma do trapiche do lago);
 *  - as ESTACAS do lado da água saindo dela, e as vigas por baixo;
 *  - o DEGRAU de tábua do lado do gramado, a passarela inteira (é por ele que se sobe, de qualquer ponto);
 *  - o GUARDA-CORPO de corda do lado da água, pendurado de poste em poste, aberto nas duas ESCADINHAS;
 *  - as LANTERNINHAS acesas em cima de alguns postes (luz pintada: o vidro, o halo e a poça no deque) e a boia
 *    salva-vidas num poste do meio.
 * Madeira com veio pelo `acabar`; a cena passa pela `fundir()`.
 */
export function passarelaDoRio(): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'passarela-do-rio';
  const L = COMPRIMENTO_DA_PASSARELA;
  const { largura, altura, degrau, escadas, larguraDaEscada, fundoDaEscada } = PASSARELA;
  const meia = largura / 2;
  const meio = (PASSARELA.z0 + PASSARELA.z1) / 2;
  /** o `z` do mundo no quadro dela */
  const local = (z: number): number => z - meio;
  const rnd = sorteio(5116);
  const tons = [P.trapicheTabua, P.trapicheTabuaClara, P.trapicheTabua, P.trapicheTabuaVelha, P.trapicheTabuaClara];
  const ESPESSURA = 0.045;
  const caixa = (lx: number, ly: number, lz: number, cor: number, x: number, y: number, z: number): THREE.Mesh => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(lx, ly, lz), toon(cor));
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };

  // ------------------------------------------------------------- as tábuas
  const n = Math.floor(L / 0.19);
  const passo = L / n;
  for (let i = 0; i < n; i++) {
    const sobra = (rnd() - 0.5) * 0.07;
    const t = caixa(largura + sobra, ESPESSURA, passo - 0.022, tons[Math.floor(rnd() * tons.length)],
      (rnd() - 0.5) * 0.025, altura - ESPESSURA / 2 - rnd() * 0.004, -L / 2 + passo * (i + 0.5));
    t.rotation.y = (rnd() - 0.5) * 0.012;
  }

  // ---------------------------------------------- as vigas e as estacas
  const VIGA = 0.12;
  for (const x of [-meia + 0.12, 0, meia - 0.12]) {
    // 4 mm DENTRO das tábuas (encostar seria face coplanar com o fundo delas)
    caixa(0.08, VIGA, L - 0.06, P.trapicheViga, x, altura - ESPESSURA - VIGA / 2 + 0.004, 0);
  }
  const X_DA_ESTACA = meia + 0.03;
  const filas = Math.round(L / 1.65);
  for (let i = 0; i <= filas; i++) {
    const z = -L / 2 + 0.15 + (i * (L - 0.3)) / filas;
    for (const s of [-1, 1]) {
      // as da água descem para dentro dela; as da terra são tocos curtos (o degrau os esconde)
      const base = s < 0 ? -0.3 : -0.05;
      const topo = altura - 0.05;
      const estaca = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.078, topo - base, 9), toon(P.trapicheEstaca));
      estaca.position.set(s * X_DA_ESTACA, (topo + base) / 2, z);
      estaca.rotation.y = rnd() * 3;
      g.add(estaca);
    }
    caixa(largura + 0.04, 0.08, 0.08, P.trapicheViga, 0, altura - ESPESSURA - VIGA - 0.035, z);
  }

  // ------------------------------------------------------------- o degrau
  {
    const partes = Math.round(L / 3.3);
    const comp = L / partes;
    const xd = meia + degrau.largura / 2;
    for (let i = 0; i < partes; i++) {
      const z = -L / 2 + comp * (i + 0.5);
      caixa(degrau.largura - 0.02, 0.04, comp - 0.03, tons[i % tons.length], xd + (rnd() - 0.5) * 0.01, degrau.altura - 0.02, z);
      // os calços (2 cm abaixo do topo da tábua, e mais estreitos que ela)
      for (let k = 0; k < 3; k++) caixa(degrau.largura - 0.08, degrau.altura - 0.03, 0.12, P.trapicheViga, xd, (degrau.altura - 0.03) / 2, z - comp / 2 + 0.3 + k * (comp - 0.6) / 2);
    }
  }

  // ---------------------------------------------------------- as escadinhas
  for (const e of escadas) {
    const ze = local(e);
    const degraus = 3;
    for (let k = 0; k < degraus; k++) {
      const topo = altura - ((k + 1) * (altura - 0.02)) / (degraus + 0.4);
      const fundo = fundoDaEscada / degraus;
      caixa(fundo - 0.03, 0.04, larguraDaEscada - 0.12 + (k % 2) * 0.02, tons[(k + 1) % tons.length],
        -meia - fundo * (k + 0.5), topo - 0.02, ze);
    }
    // as duas pernas da escada (a viga inclinada de cada lado)
    const inclina = Math.atan2(altura, fundoDaEscada);
    for (const s of [-1, 1]) {
      const perna = caixa(0.06, 0.1, Math.hypot(fundoDaEscada, altura) + 0.04, P.trapicheViga, -meia - fundoDaEscada / 2, altura / 2 - 0.06, ze + s * (larguraDaEscada / 2 - 0.02));
      perna.rotation.y = Math.PI / 2;
      perna.rotation.x = -inclina;
      perna.rotation.order = 'YXZ';
    }
  }

  // ---------------------------------------------------- o guarda-corpo de corda
  const X_DO_POSTE = PASSARELA.postes;
  const zs: number[] = [];
  const nPostes = Math.round(L / 2.4);
  for (let i = 0; i <= nPostes; i++) zs.push(PASSARELA.z0 + 0.06 + (i * (L - 0.12)) / nPostes);
  const postes = zs.filter((z) => noVaoDaEscada(z, 0.15) === null);
  for (const e of escadas) postes.push(e - larguraDaEscada / 2 - 0.04, e + larguraDaEscada / 2 + 0.04);
  postes.sort((a, b) => a - b);
  const ALTO = 0.95;
  const lanternas: number[] = [];
  postes.forEach((z, i) => {
    // uma lanterninha a cada três postes, e nas duas pontas
    const comLanterna = i === 0 || i === postes.length - 1 || i % 3 === 0;
    const alto = comLanterna ? 1.18 : ALTO;
    caixa(0.085, alto, 0.085, P.trapicheViga, X_DO_POSTE, altura + alto / 2 - 0.04, local(z));
    // o pomo do poste
    const pomo = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), toon(P.trapicheEstaca));
    pomo.scale.y = 0.6;
    pomo.position.set(X_DO_POSTE, altura + alto - 0.035, local(z));
    if (!comLanterna) g.add(pomo);
    else lanternas.push(z);
  });
  const corda = toon(P.cordaDoTrapiche);
  const cordaEntre = (a: THREE.Vector3, b: THREE.Vector3, barriga: number): void => {
    const curva = new THREE.CatmullRomCurve3(catenaria(a, b, barriga));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 10, 0.017, 5, false), corda));
  };
  for (let i = 0; i + 1 < postes.length; i++) {
    const za = postes[i], zb = postes[i + 1];
    // não atravessa a escadinha
    if (noVaoDaEscada((za + zb) / 2) !== null && zb - za < larguraDaEscada + 0.3) continue;
    for (const [y, barriga] of [[ALTO - 0.12, 0.16], [0.5, 0.1]] as const) {
      cordaEntre(new THREE.Vector3(X_DO_POSTE, altura + y, local(za)), new THREE.Vector3(X_DO_POSTE, altura + y, local(zb)), barriga);
    }
  }
  // as duas pontas: a corda fecha atravessada, do poste da água até um poste no meio e outro do lado do gramado
  for (const zp of [PASSARELA.z0 + 0.06, PASSARELA.z1 - 0.06]) {
    const xs = [X_DO_POSTE, 0, meia - 0.06];
    for (const x of xs.slice(1)) caixa(0.085, ALTO, 0.085, P.trapicheViga, x, altura + ALTO / 2 - 0.04, local(zp));
    for (const x of xs.slice(1)) {
      const pomo = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), toon(P.trapicheEstaca));
      pomo.scale.y = 0.6;
      pomo.position.set(x, altura + ALTO - 0.035, local(zp));
      g.add(pomo);
    }
    for (let k = 0; k < 2; k++) {
      for (const [y, barriga] of [[ALTO - 0.12, 0.1], [0.5, 0.06]] as const) {
        cordaEntre(new THREE.Vector3(xs[k], altura + y, local(zp)), new THREE.Vector3(xs[k + 1], altura + y, local(zp)), barriga);
      }
    }
  }

  // --------------------------------------------------------- as lanterninhas
  const ferro = toon(P.bancoFerro);
  const vidro = toon(P.luzDoPoste, { glow: 0.9 });
  for (const z of lanternas) {
    const lz = local(z);
    const y0 = altura + 1.18 - 0.04;
    const l = new THREE.Group();
    l.position.set(X_DO_POSTE, y0, lz);
    g.add(l);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.04, 6), ferro);
    base.position.y = 0.02;
    l.add(base);
    const luz = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.15, 6), vidro);
    luz.position.y = 0.115;
    luz.name = '';
    l.add(luz);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const vareta = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.16, 0.012), ferro);
      vareta.position.set(Math.cos(a) * 0.065, 0.115, Math.sin(a) * 0.065);
      l.add(vareta);
    }
    const chapeu = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.08, 6), ferro);
    chapeu.position.y = 0.23;
    l.add(chapeu);
    const pino = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 5), ferro);
    pino.position.y = 0.28;
    l.add(pino);
    const halo = haloDeLampada(0.5, P.luzDoPoste, 0.5);
    halo.position.set(X_DO_POSTE, y0 + 0.12, lz);
    halo.userData.semSombra = true;
    g.add(halo);
    const poca = pocaDeLuz(0.85, P.luzDoPoste, 0.22);
    poca.position.set(X_DO_POSTE + 0.45, altura + 0.02, lz);
    poca.userData.semSombra = true;
    g.add(poca);
  }

  // --------------------------------------------------- a boia salva-vidas
  {
    const zb = local(escadas[0] + larguraDaEscada / 2 + 0.04);
    const boia = new THREE.Group();
    boia.add(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.048, 10, 28), toon(P.boiaSalvaVidas)));
    for (let k = 0; k < 4; k++) {
      const faixa = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.051, 10, 5, 0.36), toon(P.boiaSalvaVidasFaixa));
      faixa.rotation.z = k * (Math.PI / 2) + Math.PI / 4 - 0.18;
      boia.add(faixa);
    }
    // pendurada no poste do vão, virada para a água (−X)
    boia.rotation.y = Math.PI / 2;
    boia.position.set(X_DO_POSTE - 0.1, altura + 0.55, zb);
    g.add(boia);
  }

  const madeira = veioDeMadeira(0.7);
  acabar(g, [
    [P.trapicheTabua, madeira], [P.trapicheTabuaClara, madeira], [P.trapicheTabuaVelha, madeira],
    [P.trapicheViga, madeira], [P.trapicheEstaca, madeira],
  ]);
  return g;
}

// ============================================================ a beira viva

/**
 * OS SEIXOS DO RIO: pedrinhas achatadas de quatro cinzas na linha d'água, uns na areia molhada, uns aflorando na
 * água. Um lote só, com a cor por cópia (o molde dos seixos do lago). `livre` é da cena.
 */
export function seixosDoRio(quantos: number, z0: number, z1: number, livre: (x: number, z: number) => boolean): THREE.InstancedMesh {
  const geo = new THREE.IcosahedronGeometry(1, 0);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    // o ruído pela POSIÇÃO: por índice rasgaria as quinas
    const n = Math.sin(Math.round(x * 100) * 12.9898 + Math.round(y * 100) * 78.233 + Math.round(z * 100) * 37.719) * 43758.5453;
    const k = 1 + (n - Math.floor(n) - 0.5) * 0.18;
    pos.setXYZ(i, x * k, y * k * 0.45, z * k);
  }
  geo.computeVertexNormals();
  const malha = new THREE.InstancedMesh(geo, toon(0xffffff), quantos);
  malha.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(quantos * 3), 3);
  const cores = [P.seixoClaro, P.seixoMeio, P.seixoEscuro, P.seixoVerde, P.seixoMeio];
  const rnd = sorteio(31337);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
  let i = 0;
  for (let tentativa = 0; tentativa < quantos * 6 && i < quantos; tentativa++) {
    const z = z0 + rnd() * (z1 - z0);
    // a maioria em volta da linha d'água, uns poucos para dentro da água e da areia
    const desvio = -0.35 + rnd() * rnd() * 0.95;
    const x = beiraDoRio(z) + desvio;
    if (!livre(x, z)) continue;
    const tam = 0.035 + rnd() * rnd() * 0.08;
    const naAgua = desvio < -0.03;
    e.set((rnd() - 0.5) * 0.3, rnd() * 6.28, (rnd() - 0.5) * 0.3);
    q.setFromEuler(e);
    m.compose(new THREE.Vector3(x, tam * 0.3 - (naAgua ? tam * 0.35 : 0), z), q, new THREE.Vector3(tam * (1 + rnd() * 0.5), tam, tam));
    malha.setMatrixAt(i, m);
    malha.setColorAt(i, c.setHex(cores[Math.floor(rnd() * cores.length)]));
    i++;
  }
  malha.count = i;
  malha.name = 'seixos-do-rio';
  malha.userData.peca = 'seixos-do-rio';
  malha.userData.semSombra = true;
  return malha;
}

/** os tufos de taboa da beira, fora da passarela (o `z` de cada um, o raio, as folhas, a altura e as espigas) */
export function tufosDoRio(): TufoDeTaboa[] {
  const tufos: Array<[number, number, number, number, number]> = [
    [-31.5, 0.7, 36, 1.35, 3], [-27.2, 0.5, 24, 1.1, 2], [-22.8, 0.65, 34, 1.45, 3], [-17.4, 0.45, 20, 1.0, 1],
    [-12.6, 0.6, 30, 1.3, 2], [26.6, 0.55, 28, 1.2, 2], [29.8, 0.7, 36, 1.4, 3],
  ];
  // um tico para dentro da água: o junco nasce no raso
  return tufos.map(([z, raio, folhas, altura, espigas]) => ({ x: beiraDoRio(z) - 0.15, z, raio, folhas, altura, espigas }));
}

/** as pedras maiores da beira (o `z`, o tamanho e a semente da `rock()`), fora da passarela */
export const PEDRAS_DO_RIO: ReadonlyArray<readonly [number, number, number]> = [
  [-29.4, 0.85, 0.31], [-20.2, 0.6, 0.77], [-14.9, 1.0, 0.12], [-10.6, 0.55, 0.58], [25.4, 0.75, 0.44], [31.2, 0.65, 0.9],
];
