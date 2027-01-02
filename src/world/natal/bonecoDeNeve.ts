import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { toon } from '../../core/materials';
import type { ItemDef, MedidasCorpo } from '../../core/types';
import { novaTextura, sorteio } from '../texturasDeChao';
import { fundir } from '../fundir';
import { raioDoTronco } from '../uniformeDosGatitos';
import { alturaDaAba, naPele, torneada } from '../roupasDaBoutique';
import { corpoDe, feltro } from '../fantasias';
import { bota, trico, tuboAfinado } from '../fantasiasDaCaca';

/**
 * ===================================== O KIT DE BONECO DE NEVE (Natal)
 *
 * O prêmio da primeira vitória na guerra de neve do campinho (`docs/NATAL.md`
 * §5.3, pedido do Renan: "um kit de roupa completo de boneco de neve, bem
 * bonito, detalhado e fofo"), desenhado pela Valentina e dado aos dois:
 *
 * | vaga      | a peça                                                                 |
 * |-----------|------------------------------------------------------------------------|
 * | cabeça    | a CARTOLA de feltro, meio torta, com a fita vermelha, o raminho de azevinho, a cenoura enfiada na fita e o montinho de neve em cima |
 * | tronco    | a BARRIGA de duas bolas de neve (a de baixo maior), com a sombra azulada embaixo de cada uma, os três botões de carvão e os dois galhinhos — e as mangas de neve fofa com o punho de floco |
 * | pernas    | a calça de neve fofinha, com o floco bordado do lado de fora e a barra de pelúcia |
 * | pés       | a botinha caramelo de feltro com o punho de pelúcia e os dois pompons  |
 * | mãos      | as luvinhas de tricô vermelho com o floco de neve no dorso e o punho branco |
 * | acessório | o CACHECOL de tricô listrado: duas voltas no pescoço, o nó e as duas pontas de franja |
 *
 * Os referenciais são os da skill `aristory-roupa`: cabeça no centro do
 * crânio; tronco e acessório do corpo com y = 0 no CHÃO; pernas e pés no pivô
 * de cada perna (y = 0 no quadril); mãos e `extraBraco` no pivô de cada braço
 * (y = 0 no ombro). O que vai para o lado multiplica pelo `lado`.
 *
 * Como a abóbora do Halloween (`world/fantasiasDaCaca.ts`, de onde vem o
 * kit), a barriga é uma CASCA de grade com a cor por vértice, gorda para a
 * frente e para trás (o braço desce rente ao corpo dos lados), e o que é fofo
 * (a pelúcia, o montinho de neve, os pompons) é a mesma forma com um
 * calombinho sorteado PELA POSIÇÃO do vértice — a costura do torno recebe o
 * mesmo empurrão dos dois lados e não abre.
 */

const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;
const escuro = (cor: number, quanto = 0.78): number => new THREE.Color(cor).multiplyScalar(quanto).getHex();

// ===================================================================== o kit

/** um calombo suave que só depende da posição (a costura recebe o mesmo dos dois lados) */
function calombo(x: number, y: number, z: number, f: number, semente: number): number {
  const s = semente * 1.7;
  return (
    Math.sin(x * f + s) * Math.sin(y * f * 1.31 + s * 0.7) * 0.5
    + Math.sin(y * f * 0.83 - s) * Math.sin(z * f * 1.17 + s * 1.3) * 0.35
    + Math.sin(z * f * 2.1 + x * f * 0.6 + s * 2.3) * 0.15
  );
}

/** uma bola FOFA (pompom, montinho de neve, nó): a esfera com o calombo para fora */
function bolaFofa(r: number, amp: number, semente: number, seg = 14): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.7)));
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = v.clone().normalize();
    v.addScaledVector(n, amp * calombo(v.x, v.y, v.z, 3.2 / r, semente));
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** um anel FOFO deitado (o punho de pelúcia, a barra da calça): a rosca com o calombo, em volta do eixo Y */
function anelFofo(R: number, tubo: number, amp: number, semente: number, rz = 1): THREE.BufferGeometry {
  const geo = new THREE.TorusGeometry(R, tubo, 8, 40);
  geo.rotateX(Math.PI / 2);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const c = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    c.set(v.x, 0, v.z).setLength(R);
    const n = v.clone().sub(c).normalize();
    v.addScaledVector(n, amp * calombo(v.x, v.y * 3, v.z, 2.4 / tubo, semente));
    pos.setXYZ(i, v.x, v.y, v.z * rz);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Um FLOCO DE NEVE de seis braços, cada um com dois raminhos em V: deitado no
 * plano XY, olhando para `+Z` (o bordado da calça e o da luvinha).
 */
function floco(r: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const fio = r * 0.11;
  const esp = r * 0.12;
  const barra = (L: number, x: number, y: number, a: number): void => {
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(fio, L, 2, 6), mat);
    b.scale.z = esp / fio * 0.5;
    b.position.set(x, y, 0);
    b.rotation.z = a;
    g.add(b);
  };
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const dx = -Math.sin(a), dy = Math.cos(a);
    barra(r * 0.9, dx * r * 0.5, dy * r * 0.5, a);
    for (const s of [-1, 1]) {
      const t = 0.62;
      const ar = a + s * 0.75;
      barra(r * 0.28, dx * r * t - Math.sin(ar) * r * 0.16, dy * r * t + Math.cos(ar) * r * 0.16, ar);
    }
  }
  const meio = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.2, r * 0.2, esp, 6), mat);
  meio.rotation.x = Math.PI / 2;
  g.add(meio);
  return g;
}

/** a folha de AZEVINHO: comprida, com três pontas de cada lado, na base (0, 0) e a ponta em `+Y` */
function folhaDeAzevinho(L: number, W: number): THREE.BufferGeometry {
  const f = new THREE.Shape();
  const env = (y: number): number => Math.pow(Math.sin(Math.PI * THREE.MathUtils.clamp(y / L, 0.02, 0.98)), 0.75);
  const N = 3;
  f.moveTo(0, 0);
  for (const s of [1, -1] as const) {
    const ys = Array.from({ length: N }, (_, k) => (L * (k + 0.8)) / (N + 0.6));
    const ordem = s === 1 ? ys : [...ys].reverse();
    let anterior = s === 1 ? 0 : L;
    for (const y of ordem) {
      const meio = (anterior + y) / 2;
      f.quadraticCurveTo(s * W * 0.42 * env(meio), meio, s * W * env(y), y);
      anterior = y;
    }
    const fim = s === 1 ? L : 0;
    f.quadraticCurveTo(s * W * 0.3 * env((anterior + fim) / 2), (anterior + fim) / 2, 0, fim);
  }
  const geo = new THREE.ShapeGeometry(f, 6);
  // dobra na nervura do meio: as metades sobem um fio (folha de verdade não é chapa)
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.abs(pos.getX(i)) * 0.35);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Uma FITA de pano ao longo de uma curva (a ponta do cachecol): a seção é um
 * retângulo de quina redonda, de `largura` por `espessura`, deitada pela
 * direção `fora(t)` (a espessura aponta para fora do corpo). O UV é em metros:
 * `u` ao comprido (as listras), `v` na largura.
 */
function fita(curva: THREE.Curve<THREE.Vector3>, largura: number, espessura: number, fora: (t: number) => THREE.Vector3, segs = 24, J = 12): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const L = curva.getLength();
  const p = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    curva.getPointAt(t, p);
    const T = curva.getTangentAt(t).normalize();
    const N = fora(t).clone();
    const S = new THREE.Vector3().crossVectors(T, N).normalize();
    const N2 = new THREE.Vector3().crossVectors(S, T).normalize();
    for (let j = 0; j <= J; j++) {
      const a = (j / J) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const x = (largura / 2) * Math.sign(ca) * Math.pow(Math.abs(ca), 0.35);
      const y = (espessura / 2) * Math.sign(sa) * Math.pow(Math.abs(sa), 0.35);
      pos.push(p.x + S.x * x + N2.x * y, p.y + S.y * x + N2.y * y, p.z + S.z * x + N2.z * y);
      uv.push(t * L, x + largura / 2);
    }
  }
  const idx: number[] = [];
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < J; j++) {
      const a = i * (J + 1) + j;
      const b = (i + 1) * (J + 1) + j;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/** um carvãozinho (botão da barriga): a bolota amassada, escura */
function carvao(r: number, semente: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(r, 1);
  const pos = geo.attributes.position;
  const rnd = (x: number, y: number, z: number): number => {
    const k = Math.sin(Math.round(x * 4000) * 12.9898 + Math.round(y * 4000) * 78.233 + Math.round(z * 4000) * 37.719 + semente) * 43758.5453;
    return k - Math.floor(k);
  };
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const k = 0.82 + rnd(x, y, z) * 0.32;
    pos.setXYZ(i, x * k, y * k, z * k * 0.62);
  }
  geo.computeVertexNormals();
  return geo;
}

// ============================================================ as texturas

/** a NEVE FOFA: branco com covinhas azuladas e uns brilhinhos (multiplica a cor da peça) */
function neveFofa(lado = 0.12): THREE.CanvasTexture {
  return novaTextura('boneco-neve-fofa', lado, (ctx, s) => {
    ctx.fillStyle = 'rgb(246,248,252)';
    ctx.fillRect(0, 0, s, s);
    const rnd = sorteio(1225);
    for (let i = 0; i < 140; i++) {
      const x = rnd() * s, y = rnd() * s, r = s * (0.01 + rnd() * 0.03);
      const grad = ctx.createRadialGradient(x, y + r * 0.3, 0, x, y, r);
      grad.addColorStop(0, 'rgba(190,210,235,0.35)');
      grad.addColorStop(1, 'rgba(190,210,235,0)');
      ctx.fillStyle = grad;
      for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) {
        ctx.beginPath();
        ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    for (let i = 0; i < 60; i++) {
      ctx.beginPath();
      ctx.arc(rnd() * s, rnd() * s, s * 0.004, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/** o PELO da pelúcia: tufinhos curtos brancos e cinza-azulados */
function pelucia(lado = 0.03): THREE.CanvasTexture {
  return novaTextura('boneco-pelucia', lado, (ctx, s) => {
    ctx.fillStyle = 'rgb(242,244,248)';
    ctx.fillRect(0, 0, s, s);
    const rnd = sorteio(2512);
    for (let i = 0; i < 700; i++) {
      const x = rnd() * s, y = rnd() * s, a = rnd() * Math.PI * 2, l = s * (0.02 + rnd() * 0.04);
      ctx.strokeStyle = rnd() < 0.6 ? 'rgba(255,255,255,0.85)' : 'rgba(185,198,220,0.5)';
      ctx.lineWidth = s * 0.008;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.2, x + Math.cos(a) * l, y + Math.sin(a) * l);
      ctx.stroke();
    }
  });
}

/** as LISTRAS do cachecol: faixas largas da cor e estreitas do detalhe, com o ponto de tricô por cima */
function listrasDeTrico(cor: number, listra: number, lado = 0.11): THREE.CanvasTexture {
  return novaTextura(`boneco-listras:${cor}:${listra}`, lado, (ctx, s) => {
    ctx.fillStyle = css(cor);
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = css(listra);
    ctx.fillRect(s * 0.5, 0, s * 0.22, s);
    ctx.fillRect(s * 0.82, 0, s * 0.07, s);
    // o ponto meia: colunas de V correndo na largura (o `u` é o comprimento)
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = s * 0.012;
    for (let y = 0; y < s; y += s / 12) {
      for (let x = -s / 16; x < s; x += s / 16) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + s / 32, y + s / 24);
        ctx.lineTo(x, y + s / 12);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    for (let y = s / 24; y < s; y += s / 12) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(s, y);
      ctx.stroke();
    }
  });
}

// ================================================================ a cartola

/**
 * A CARTOLA (cabeça): a copa de feltro alta que alarga um fio em cima, a aba
 * de beira enrolada para cima dos lados, a FITA vermelha com o raminho de
 * AZEVINHO (duas folhas e três frutinhas) de um lado, a CENOURA enfiada na
 * fita do outro (o nariz de reserva do boneco) e o MONTINHO DE NEVE fofa no
 * tampo, escorrendo uma gotinha pela beira.
 */
function cartolaDeNeve(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const r = m.headR;
  const matFeltro = toon(peca?.cor ?? P.bonecoCartola, { mapa: feltro(0.05), doubleSide: true });
  const corFita = peca?.corDetalhe ?? P.bonecoFita;
  const RC = r * 0.64;
  const H = r * 0.92;
  // a aba pousa no cabelo pela beira. O `m.cabelo` mede só de orelha a orelha,
  // e os cachos do Ari nas diagonais são mais altos: com a cartola torta, a
  // beira que descia entrava neles (de um lado ou do outro). Ela fica reta,
  // com uma folga sobre o cabelo medido; o charme torto mora no montinho de neve.
  const RA = r * 1.12;
  const base = alturaDaAba(m, RA) + r * 0.09;
  const chapeu = new THREE.Group();
  chapeu.position.y = base;
  g.add(chapeu);

  // a COPA: reta, alargando um fio no alto, o tampo com a quina macia
  chapeu.add(new THREE.Mesh(torneada([
    [RC, -r * 0.02],
    [RC * 0.985, H * 0.45],
    [RC * 1.05, H * 0.93],
    [RC * 1.04, H * 0.985],
    [RC * 0.96, H + r * 0.01],
    [0.0001, H + r * 0.012],
  ], 0, () => 0, 44), matFeltro));
  // a ABA: a rosca achatada, a beira enrolando para cima dos lados
  const aba = torneada([
    [RC * 0.97, r * 0.005],
    [RA * 0.86, -r * 0.012],
    [RA * 0.99, r * 0.0],
    [RA, r * 0.03],
    [RA * 0.96, r * 0.05],
    [RA * 0.86, r * 0.026],
    [RC * 0.97, r * 0.04],
  ], 0, () => 0, 56);
  const pa = aba.attributes.position;
  for (let i = 0; i < pa.count; i++) {
    const x = pa.getX(i), z = pa.getZ(i);
    const d = Math.hypot(x, z);
    const t = THREE.MathUtils.clamp((d - RC) / (RA - RC), 0, 1);
    const lado = Math.abs(x) / Math.max(1e-5, d);
    pa.setY(i, pa.getY(i) + t * t * r * 0.16 * lado * lado);
  }
  aba.computeVertexNormals();
  chapeu.add(new THREE.Mesh(aba, matFeltro));
  // a FITA vermelha em volta da copa
  const fitaY0 = r * 0.04, fitaY1 = r * 0.24;
  chapeu.add(new THREE.Mesh(torneada([[RC * 1.006, fitaY0], [RC * 1.02, fitaY0 + r * 0.02], [RC * 1.018, fitaY1 - r * 0.02], [RC * 1.004, fitaY1]], 0, () => 0, 44), toon(corFita, { mapa: feltro(0.03) })));
  const naFita = (a: number, y: number, sai = 0): THREE.Vector3 => new THREE.Vector3(Math.sin(a) * (RC * 1.03 + sai), y, Math.cos(a) * (RC * 1.03 + sai));

  // o AZEVINHO, na frente-direita: duas folhas abertas em V e três frutinhas
  const aAz = 0.75;
  const pAz = naFita(aAz, (fitaY0 + fitaY1) / 2);
  const az = new THREE.Group();
  az.position.copy(pAz);
  az.rotation.y = aAz;
  const geoFolha = folhaDeAzevinho(r * 0.4, r * 0.14);
  const corDasFolhas = [P.bonecoAzevinho, P.bonecoAzevinhoClaro];
  for (const [k, giro] of [[0, 0.95], [1, -0.85]] as const) {
    const f = new THREE.Mesh(geoFolha, toon(corDasFolhas[k], { doubleSide: true }));
    f.rotation.set(0.25, 0, giro);
    f.position.z = r * 0.012;
    az.add(f);
    // a nervura do meio, mais clara
    const nerv = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.007, r * 0.009, r * 0.35, 4), toon(P.bonecoAzevinhoClaro));
    nerv.geometry.translate(0, r * 0.175, 0);
    nerv.rotation.copy(f.rotation);
    nerv.position.set(0, 0, r * 0.02);
    az.add(nerv);
  }
  const matFrutinha = toon(P.bonecoFrutinha);
  for (const [x, y] of [[-0.035, 0.02], [0.035, 0.03], [0, -0.03]] as const) {
    const fr = new THREE.Mesh(new THREE.SphereGeometry(r * 0.065, 12, 8), matFrutinha);
    fr.position.set(x * r * 1.6, y * r * 1.6, r * 0.07);
    az.add(fr);
    const brilho = new THREE.Mesh(new THREE.SphereGeometry(r * 0.016, 6, 4), toon(0xffffff));
    brilho.position.set(x * r * 1.6 - r * 0.02, y * r * 1.6 + r * 0.026, r * 0.125);
    az.add(brilho);
  }
  chapeu.add(az);

  // a CENOURA enfiada na fita, do lado esquerdo, apontando para cima e para trás
  const cenoura = new THREE.Group();
  const CL = r * 0.62;
  const CR = r * 0.1;
  cenoura.add(new THREE.Mesh(torneada([
    [0.0001, 0], [CR * 0.85, r * 0.004], [CR, CL * 0.1], [CR * 0.82, CL * 0.45], [CR * 0.45, CL * 0.8], [0.0001, CL],
  ], 0, () => 0, 14), toon(P.bonecoCenoura)));
  // os risquinhos da cenoura: anéis abertos, mais escuros
  for (const [t, giro] of [[0.28, 0.3], [0.5, 2.1], [0.68, 4.2]] as const) {
    const raio = THREE.MathUtils.lerp(CR, CR * 0.5, t) * 1.0;
    const risco = new THREE.Mesh(new THREE.TorusGeometry(raio, r * 0.006, 4, 12, 2.4), toon(P.bonecoCenouraRisco));
    risco.rotation.set(Math.PI / 2, 0, giro);
    risco.position.y = CL * t;
    cenoura.add(risco);
  }
  // o tufinho de folhas da cenoura
  for (const [ax, az2] of [[0.5, 0.1], [-0.4, 0.35], [0.05, -0.55]] as const) {
    const curva = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(ax * r * 0.05, -r * 0.07, az2 * r * 0.05),
      new THREE.Vector3(ax * r * 0.13, -r * 0.1, az2 * r * 0.13),
    );
    cenoura.add(new THREE.Mesh(tuboAfinado(curva, 8, r * 0.014, r * 0.004, 5), toon(P.bonecoAzevinhoClaro)));
  }
  const aCe = -1.2;
  cenoura.position.copy(naFita(aCe, (fitaY0 + fitaY1) / 2 - r * 0.02, -r * 0.03));
  // em pé na fita, inclinada para fora e para trás (como uma pena)
  cenoura.rotation.set(0, aCe, 0, 'YXZ');
  cenoura.rotateZ(0.55);
  cenoura.rotateX(-0.35);
  chapeu.add(cenoura);

  // o MONTINHO DE NEVE no tampo, com uma gotinha escorrendo pela beira
  const montinho = new THREE.Mesh(bolaFofa(RC * 0.82, RC * 0.08, 5, 18), toon(P.bonecoNeve, { mapa: neveFofa(0.06) }));
  montinho.scale.set(1.12, 0.32, 1.05);
  montinho.position.set(r * 0.02, H + r * 0.03, 0);
  chapeu.add(montinho);
  const gota = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.05, r * 0.08, 3, 8), toon(P.bonecoNeve));
  gota.position.set(-RC * 0.75, H - r * 0.02, RC * 0.55);
  gota.rotation.set(0.1, 0, 0.35);
  chapeu.add(gota);
  return fundir(g);
}

// =========================================================== a barriga de neve

/**
 * O PERFIL DA BARRIGA de duas bolas: o raio dos lados (`rx`) e o da frente e
 * de trás (`rz`) em cada altura, e o quanto cada bola enche ali. A casca é
 * gorda para a frente e para trás: dos lados, o braço desce rente ao corpo.
 */
function perfilDaBarriga(m: MedidasCorpo) {
  const { h } = m;
  const c = corpoDe(m);
  const y0 = c.quadril - h * 0.035;
  const y1 = c.quadril + m.torsoH * 0.74;
  const bola = (u: number, uc: number, hh: number): number => {
    const t = (u - uc) / hh;
    return t * t >= 1 ? 0 : Math.sqrt(1 - t * t);
  };
  /** a bola de baixo (a maior) e a de cima */
  const B1 = { uc: 0.26, hh: 0.3 };
  const B2 = { uc: 0.79, hh: 0.26 };
  const cheio = (u: number): number => Math.max(bola(u, B1.uc, B1.hh), 0.76 * bola(u, B2.uc, B2.hh));
  /** as bocas viram para dentro: a de baixo encosta na coxa, a de cima no peito */
  const fecha = (u: number): number => 1 - 0.16 * Math.pow(1 - u, 7) - 0.1 * Math.pow(u, 7);
  const rx = (u: number): number => c.r * (1.04 + 0.22 * cheio(u)) * fecha(u);
  const rz = (u: number): number => c.r * (0.88 + 0.64 * cheio(u)) * fecha(u);
  const uDe = (y: number): number => (y - y0) / (y1 - y0);
  /** o ponto da casca no ângulo `fi` (0 = frente) e na altura `y`, `sai` para fora */
  const ponto = (fi: number, y: number, sai = 0): THREE.Vector3 => {
    const u = THREE.MathUtils.clamp(uDe(y), 0, 1);
    return new THREE.Vector3(Math.sin(fi) * (rx(u) + sai), y, Math.cos(fi) * (rz(u) + sai));
  };
  return { c, y0, y1, B1, B2, bola, cheio, rx, rz, uDe, ponto };
}

/**
 * A BARRIGA DE BONECO DE NEVE (tronco): a casca de duas bolas de neve — a de
 * baixo maior, a cintura apertada entre elas —, pintada vértice a vértice
 * (a sombra azulada embaixo de cada bola, o brilho em cima e na frente), com
 * a textura de neve fofa e os TRÊS BOTÕES DE CARVÃO na bola de cima. A `cor`
 * pinta o tronco do rig por baixo (o pescoço e os ombros brancos de neve).
 */
function barrigaDeNeve(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h } = m;
  const pf = perfilDaBarriga(m);
  const { y0, y1, B1, B2, rx, rz } = pf;
  const corNeve = peca?.cor ?? P.bonecoNeve;

  // A CASCA: a grade em volta, com a cor por vértice
  {
    const NC = 96;
    const NL = 34;
    const pos: number[] = [];
    const cores: number[] = [];
    const uv: number[] = [];
    const cNeve = new THREE.Color(corNeve);
    const cSombra = new THREE.Color(P.bonecoNeveSombra).lerp(cNeve, 0.1);
    const cBrilho = new THREE.Color(P.bonecoNeveBrilho);
    const MEIO = (B1.uc + B1.hh + B2.uc - B2.hh) / 2;
    for (let i = 0; i <= NC; i++) {
      const fi = -Math.PI + (i / NC) * Math.PI * 2;
      for (let j = 0; j <= NL; j++) {
        const u = j / NL;
        const y = THREE.MathUtils.lerp(y0, y1, u);
        pos.push(Math.sin(fi) * rx(u), y, Math.cos(fi) * rz(u));
        // a sombra embaixo de cada bola (abaixo do meio dela), e o brilho em cima e na frente
        const B = u < MEIO ? B1 : B2;
        const t = (u - B.uc) / B.hh;
        const sombra = THREE.MathUtils.smoothstep(-t, 0.1, 0.95);
        const brilho = THREE.MathUtils.smoothstep(t, 0.05, 0.6) * (1 - THREE.MathUtils.smoothstep(t, 0.75, 1)) * Math.max(0, Math.cos(fi - 0.3)) * 0.8;
        const col = cNeve.clone().lerp(cSombra, sombra).lerp(cBrilho, brilho * (1 - sombra));
        cores.push(col.r, col.g, col.b);
        uv.push(fi * pf.c.r * 1.2, y);
      }
    }
    const idx: number[] = [];
    for (let i = 0; i < NC; i++) {
      for (let j = 0; j < NL; j++) {
        const a = i * (NL + 1) + j;
        const b = (i + 1) * (NL + 1) + j;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, toon(0xffffff, { corPorVertice: true, mapa: neveFofa(0.12), doubleSide: true })));
  }
  // as duas bocas: um rolinho de neve fofa
  const matRolo = toon(corNeve, { mapa: neveFofa(0.06) });
  for (const [u, y, s] of [[0, y0, 1], [1, y1, 7]] as const) {
    const anel = new THREE.Mesh(anelFofo(rx(u) * 0.985, h * 0.0085, h * 0.003, s, rz(u) / rx(u)), matRolo);
    anel.position.y = y;
    g.add(anel);
  }

  // OS TRÊS BOTÕES DE CARVÃO, descendo pela frente da bola de cima
  const matCarvao = toon(P.bonecoCarvao);
  [0.6, 0.73, 0.86].forEach((u, k) => {
    const y = THREE.MathUtils.lerp(y0, y1, u);
    const b = new THREE.Mesh(carvao(h * 0.0115, k * 3 + 1), matCarvao);
    b.position.copy(pf.ponto(0, y, h * 0.002));
    b.lookAt(b.position.x, b.position.y, b.position.z + 1);
    b.rotation.z = k * 1.3;
    g.add(b);
    // o brilhinho do carvão
    const brilho = new THREE.Mesh(new THREE.SphereGeometry(h * 0.0025, 6, 4), toon(0x8a8794));
    brilho.position.copy(b.position).add(new THREE.Vector3(-h * 0.004, h * 0.004, h * 0.006));
    g.add(brilho);
  });

  return fundir(g);
}

/**
 * A MANGA DE NEVE (`extraBraco`): branca, de neve fofa, um fio estufada no
 * cotovelo, com o PUNHO de pelúcia fofo no pulso — e o GALHINHO saindo do
 * lado de fora do antebraço, o bracinho de graveto do boneco de neve. Mora na
 * manga (e não na barriga) para ir junto com o braço: na barriga, ele
 * atravessava a mão dada e o braço de quem senta.
 */
function mangaDeNeve(m: MedidasCorpo, lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h, w } = m;
  const cor = peca?.corDetalhe ?? peca?.cor ?? P.bonecoNeve;
  const L = m.armLen;
  g.add(new THREE.Mesh(torneada([
    [h * 0.02 * w, h * 0.03],
    [h * 0.05 * w, h * 0.015],
    [h * 0.054 * w, -h * 0.012],
    [h * 0.05 * w, -L * 0.3],
    [h * 0.053 * w, -L * 0.5],
    [h * 0.048 * w, -L * 0.72],
  ], 0, () => 0, 24), toon(cor, { mapa: neveFofa(0.06), doubleSide: true })));
  const punho = new THREE.Mesh(anelFofo(h * 0.046 * w, h * 0.011, h * 0.0035, 3), toon(P.bonecoNeve, { mapa: pelucia() }));
  punho.position.y = -L * 0.73;
  g.add(punho);
  // o galhinho: sai de fora do antebraço, para o lado e para cima, com dois dedinhos e um raminho
  const matGalho = toon(P.bonecoGalho);
  const R = h * 0.05 * w;
  const de = new THREE.Vector3(lado * R * 0.9, -L * 0.5, -R * 0.15);
  const dir = new THREE.Vector3(lado * 1, 0.75, -0.15).normalize();
  const G = h * 0.07;
  const ate = de.clone().addScaledVector(dir, G);
  const meio = de.clone().lerp(ate, 0.5).add(new THREE.Vector3(0, h * 0.006, 0));
  const galho = new THREE.QuadraticBezierCurve3(de, meio, ate);
  g.add(new THREE.Mesh(tuboAfinado(galho, 10, h * 0.0062, h * 0.0026, 6), matGalho));
  for (const [t, abre, sobe, comp] of [[1, 0.5, 0.7, 0.34], [1, -0.4, -0.1, 0.3], [0.5, 0.2, 1, 0.3]] as const) {
    const p0 = galho.getPointAt(t);
    const d2 = new THREE.Vector3(lado * (1 - Math.abs(abre) * 0.4), sobe, abre).normalize();
    g.add(new THREE.Mesh(tuboAfinado(new THREE.LineCurve3(p0, p0.clone().addScaledVector(d2, G * comp)), 4, h * 0.0032, h * 0.0013, 5), matGalho));
  }
  return fundir(g);
}

// ================================================================ a calça

/**
 * A CALÇA DE NEVE (pernas): fofinha e branca, a `cor` pinta a perna do rig e
 * por cima vai o tubo de neve fofa um fio mais largo, com a BARRA de pelúcia
 * no tornozelo e um FLOCO azul bordado do lado de fora da coxa.
 */
function calcaDeNeve(m: MedidasCorpo, lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h, w } = m;
  const cor = peca?.cor ?? P.bonecoNeve;
  const TOPO = h * 0.012;
  const FIM = -m.legH * 0.82;
  g.add(new THREE.Mesh(torneada([
    [h * 0.02 * w, TOPO + h * 0.004],
    [h * 0.054 * w, TOPO],
    [h * 0.056 * w, -m.legH * 0.25],
    [h * 0.051 * w, -m.legH * 0.55],
    [h * 0.053 * w, FIM],
  ], 0, () => 0, 24), toon(cor, { mapa: neveFofa(0.06), doubleSide: true })));
  const barra = new THREE.Mesh(anelFofo(h * 0.053 * w, h * 0.013, h * 0.004, lado > 0 ? 4 : 9), toon(P.bonecoNeve, { mapa: pelucia() }));
  barra.position.y = FIM;
  g.add(barra);
  // o floco bordado, do lado de fora da coxa
  const f = floco(h * 0.022, toon(peca?.corDetalhe ?? P.bonecoFloco));
  const yF = -m.legH * 0.28;
  const a = lado * 1.1;
  const R = h * 0.0565 * w;
  f.position.set(Math.sin(a) * R, yF, Math.cos(a) * R);
  f.rotation.y = a;
  g.add(f);
  return fundir(g);
}

// ================================================================ a botinha

/**
 * A BOTINHA DE NEVE (pés), que substitui o pé: caramelo, de feltro, de bico
 * redondo e alto, com o PUNHO de pelúcia branca na boca do cano e os dois
 * POMPONS pendurados na frente por um cordãozinho.
 */
function botinhaDeNeve(m: MedidasCorpo, lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const h = m.h;
  const cor = peca?.cor ?? P.bonecoBota;
  const cano = h * 0.068;
  const { g, rCano } = bota(m, { cor, sola: peca?.corDetalhe ?? P.bonecoBotaSola, cano, abre: h * 0.003, rebaixa: 0.12, escala: 1.08, textura: feltro(0.05) });
  const chao = -m.legH;
  const matPelo = toon(P.bonecoNeve, { mapa: pelucia() });
  const punho = new THREE.Mesh(anelFofo(rCano * 1.08, h * 0.014, h * 0.0045, lado > 0 ? 2 : 6), matPelo);
  punho.position.y = chao + cano - h * 0.002;
  g.add(punho);
  // os pompons, na frente do punho, cada um num cordãozinho
  const matCordao = toon(escuro(cor, 0.7));
  for (const [s, desce] of [[-1, 0.024], [1, 0.034]] as const) {
    const topo = new THREE.Vector3(s * h * 0.008, chao + cano - h * 0.008, rCano * 1.08 + h * 0.012);
    const fim = topo.clone().add(new THREE.Vector3(s * h * 0.006, -h * desce, h * 0.006));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(topo, fim), 2, h * 0.0016, 4), matCordao));
    const pom = new THREE.Mesh(bolaFofa(h * 0.0105, h * 0.0022, s > 0 ? 11 : 13, 12), matPelo);
    pom.position.copy(fim);
    g.add(pom);
  }
  return fundir(g);
}

// ================================================================ as luvinhas

/**
 * AS LUVINHAS DE TRICÔ (mãos): gordinhas, de dedão separado, vermelhas, com
 * o FLOCO DE NEVE branco bordado no dorso e o PUNHO de pelúcia.
 */
function luvinhasDeNeve(m: MedidasCorpo, lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h, w } = m;
  const c = corpoDe(m);
  const cor = peca?.cor ?? P.bonecoLuva;
  const mat = toon(cor, { mapa: trico(0.03) });
  const mao = new THREE.Mesh(new THREE.SphereGeometry(c.raioMao * 1.14, 16, 12), mat);
  mao.position.y = c.yMao;
  mao.scale.set(1, 1.14, 0.98);
  g.add(mao);
  const polegar = new THREE.Mesh(new THREE.CapsuleGeometry(h * 0.013 * w, h * 0.015, 4, 8), mat);
  polegar.position.set(-lado * h * 0.022 * w, c.yMao + h * 0.004, h * 0.026 * w);
  polegar.rotation.set(0.5, 0, lado * 0.6);
  g.add(polegar);
  const punho = new THREE.Mesh(anelFofo(h * 0.039 * w, h * 0.011, h * 0.0035, lado > 0 ? 8 : 12), toon(peca?.corDetalhe ?? P.bonecoNeve, { mapa: pelucia() }));
  punho.position.y = c.yPulso + h * 0.002;
  g.add(punho);
  // o floco no dorso: do lado de FORA da mão
  const f = floco(h * 0.016, toon(P.bonecoNeve));
  f.position.set(lado * c.raioMao * 1.13, c.yMao + h * 0.004, 0);
  f.rotation.y = lado * Math.PI / 2;
  g.add(f);
  return fundir(g);
}

// ================================================================ o cachecol

/**
 * O CACHECOL DE TRICÔ LISTRADO (acessório, no corpo): duas VOLTAS fofas no
 * pescoço (a de cima um fio menor), o NÓ do lado direito da frente e as duas
 * PONTAS caindo — a da frente mais comprida, a outra jogada por cima do ombro
 * para as costas —, cada uma com a FRANJA na ponta. As listras correm de
 * través, como num cachecol de verdade. As pontas descem afastadas do peito o
 * bastante para passar por cima da barriga de neve do kit.
 */
function cachecolDeNeve(m: MedidasCorpo, _lado: -1 | 1 = 1, peca?: ItemDef): THREE.Object3D {
  const g = new THREE.Group();
  const { h } = m;
  const c = corpoDe(m);
  const cor = peca?.cor ?? P.bonecoCachecol;
  const listra = peca?.corDetalhe ?? P.bonecoCachecolListra;
  const mat = toon(0xffffff, { mapa: listrasDeTrico(cor, listra, h * 0.06), doubleSide: true });
  const yGola = c.topo - m.torsoH * 0.05;
  const rBase = Math.max(raioDoTronco(m, yGola) * 1.08, c.r * 0.66);
  const pf = perfilDaBarriga(m);

  // as duas voltas: tubos fechados em volta do pescoço, mais baixos na frente
  for (const [k, dy, esc, gross] of [[0, 0, 1.06, 0.022], [1, h * 0.03, 0.97, 0.019]] as const) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const frente = Math.max(0, Math.cos(a));
      pts.push(new THREE.Vector3(Math.sin(a) * rBase * esc, yGola + dy - frente * h * 0.016 + Math.sin(a * 3 + k) * h * 0.002, Math.cos(a) * rBase * esc * 0.86));
    }
    const curva = new THREE.CatmullRomCurve3(pts, true);
    const geo = new THREE.TubeGeometry(curva, 64, h * gross, 10, true);
    // o tubo achatado na vertical vira pano dobrado; o UV em metros (as listras de través)
    const pos = geo.attributes.position;
    const L = curva.getLength();
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      pos.setY(i, yGola + dy + (y - yGola - dy) * 1.25);
      uv.setXY(i, uv.getX(i) * L, uv.getY(i) * h * 0.1);
    }
    geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, mat));
  }

  // o NÓ, na frente-direita
  const aNo = 0.42;
  const pNo = new THREE.Vector3(Math.sin(aNo) * rBase * 1.16, yGola - h * 0.012, Math.cos(aNo) * rBase * 1.16 * 0.86 + h * 0.01);
  const no = new THREE.Mesh(bolaFofa(h * 0.021, h * 0.003, 17, 14), mat);
  no.position.copy(pNo);
  no.scale.set(1.1, 0.95, 0.8);
  g.add(no);

  /** a frente do corpo (com folga) em cada altura: a pele, ou a barriga de neve se ela estiver mais para fora */
  const frenteEm = (fi: number, y: number, folga: number): THREE.Vector3 => {
    const pele = naPele(m, fi, y, 1.06);
    const casca = y < pf.y1 + h * 0.02 && y > pf.y0 ? pf.ponto(fi, Math.min(y, pf.y1), 0) : pele;
    const ponto = casca.length() > pele.length() ? casca : pele;
    return ponto.clone().add(new THREE.Vector3(Math.sin(fi), 0, Math.cos(fi)).multiplyScalar(folga));
  };

  // A PONTA DA FRENTE: sai do nó e desce pela frente, balançando um pouco para o lado
  const larg = h * 0.042;
  const esp = h * 0.008;
  const pontas: Array<{ curva: THREE.Curve<THREE.Vector3>; fora: (t: number) => THREE.Vector3 }> = [];
  {
    const pts: THREE.Vector3[] = [pNo.clone().add(new THREE.Vector3(0, -h * 0.006, h * 0.004))];
    const N = 5;
    for (let k = 1; k <= N; k++) {
      const t = k / N;
      const y = pNo.y - h * 0.18 * t;
      const fi = aNo + 0.1 * t;
      pts.push(frenteEm(fi, y, h * 0.02 + h * 0.008 * t));
    }
    const curva = new THREE.CatmullRomCurve3(pts);
    pontas.push({ curva, fora: (t) => { const p = curva.getPointAt(t); return new THREE.Vector3(p.x, 0, p.z / 0.86).normalize(); } });
  }
  // A PONTA DE TRÁS: sai do nó, sobe por cima do ombro esquerdo e cai nas costas
  {
    const aOmbro = -1.15;
    const pts = [
      pNo.clone().add(new THREE.Vector3(-h * 0.01, h * 0.004, h * 0.006)),
      new THREE.Vector3(Math.sin(-0.4) * rBase * 1.22, yGola + h * 0.022, Math.cos(-0.4) * rBase * 1.22 * 0.86),
      new THREE.Vector3(Math.sin(aOmbro) * rBase * 1.3, yGola + h * 0.035, Math.cos(aOmbro) * rBase * 1.1),
      new THREE.Vector3(Math.sin(-2.3) * rBase * 1.22, yGola + h * 0.02, Math.cos(-2.3) * rBase * 1.15),
      frenteEm(-2.55, yGola - h * 0.05, h * 0.018),
      frenteEm(-2.6, yGola - h * 0.12, h * 0.024),
    ];
    const curva = new THREE.CatmullRomCurve3(pts);
    pontas.push({ curva, fora: (t) => { const p = curva.getPointAt(t); return new THREE.Vector3(p.x, t < 0.35 ? 0.6 : 0, p.z).normalize(); } });
  }
  const franja = new THREE.CylinderGeometry(h * 0.0022, h * 0.0028, 1, 4, 1);
  franja.translate(0, -0.5, 0);
  const fios = new THREE.InstancedMesh(franja, toon(0xffffff), pontas.length * 7);
  const cA = new THREE.Color(cor), cB = new THREE.Color(listra);
  const rnd = sorteio(1225);
  let n = 0;
  for (const { curva, fora } of pontas) {
    g.add(new THREE.Mesh(fita(curva, larg, esp, fora, 30), mat));
    // a franja: sete fios na boca da ponta, cada um com um comprimento
    const p = curva.getPointAt(1);
    const T = curva.getTangentAt(1).normalize();
    const S = new THREE.Vector3().crossVectors(T, fora(1)).normalize();
    for (let k = 0; k < 7; k++) {
      const x = (k / 6 - 0.5) * larg * 0.85;
      const de = p.clone().addScaledVector(S, x);
      const L = h * (0.018 + rnd() * 0.01);
      const dir = T.clone().add(new THREE.Vector3((rnd() - 0.5) * 0.2, 0, (rnd() - 0.5) * 0.2)).normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
      fios.setMatrixAt(n, new THREE.Matrix4().compose(de, q, new THREE.Vector3(1, L, 1)));
      fios.setColorAt(n, k % 2 ? cB : cA);
      n += 1;
    }
  }
  fios.instanceMatrix.needsUpdate = true;
  if (fios.instanceColor) fios.instanceColor.needsUpdate = true;
  fios.computeBoundingSphere();
  g.add(fios);
  return fundir(g);
}

export { bolaFofa, anelFofo, floco, folhaDeAzevinho, listrasDeTrico, pelucia, fita };
export { cartolaDeNeve, barrigaDeNeve, mangaDeNeve, calcaDeNeve, botinhaDeNeve, luvinhasDeNeve, cachecolDeNeve };
