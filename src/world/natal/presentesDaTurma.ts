import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { texturaDePlaca } from '../moveisDaBoutique';
import { veioDeMadeira } from '../texturasDeCasa';
import { estrela } from '../uniformeDosGatitos';
import { veludo } from '../roupasDaBoutique';

/*
 * OS PRESENTES DA TURMA DA ESCOLA NA CEIA (`docs/NATAL.md`, §2.2), um por
 * amigo, e o CADERNO DE FIGURINOS que a Estella dá à dupla (§2.3). Cada peça
 * nasce DEITADA, com o fundo no `y = 0` e o comprimento em `x` — é como ela
 * fica na mesa depois de aberta; a cena a ergue e gira para mostrar.
 */

const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

function malha(geo: THREE.BufferGeometry, mat: THREE.Material, pai: THREE.Object3D, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  pai.add(m);
  return m;
}

/** um laço de fita de duas voltas com as pontas (no plano XY, olhando `+Z`) */
function laco(r: number, cor: number): THREE.Group {
  const g = new THREE.Group();
  const mat = toon(cor);
  for (const lado of [-1, 1] as const) {
    const volta = malha(new THREE.TorusGeometry(r, r * 0.32, 8, 18), mat, g, lado * r * 0.95, 0, 0);
    volta.scale.set(1, 0.62, 0.55);
    volta.rotation.z = lado * 0.35;
    const ponta = malha(new THREE.BoxGeometry(r * 0.5, r * 1.5, r * 0.18), mat, g, lado * r * 0.45, -r * 0.95, 0);
    ponta.rotation.z = lado * 0.4;
  }
  malha(new THREE.SphereGeometry(r * 0.38, 10, 8), mat, g);
  return g;
}

// ---------------------------------------------------------------- Tia Liz

/** a COLHER DE PAU com "LIZ" gravado no cabo e um laço vermelho */
export function colherDePau(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'presente-tia-liz';
  const madeira = toon(P.colherDePau, { mapa: veioDeMadeira(0.12) });
  // o cabo: afina para o fim e engrossa perto da concha, deitado em x
  const cabo = malha(new THREE.CylinderGeometry(0.0085, 0.012, 0.21, 12), madeira, g, -0.045, 0.012, 0);
  cabo.rotation.z = Math.PI / 2;
  const fim = malha(new THREE.SphereGeometry(0.0085, 10, 8), madeira, g, -0.15, 0.012, 0);
  fim.scale.set(1.2, 1, 1);
  // a concha: oval rasa, com a cavidade escura de uso
  const concha = malha(new THREE.SphereGeometry(1, 20, 12), madeira, g, 0.09, 0.016, 0);
  concha.scale.set(0.05, 0.016, 0.037);
  const fundo = malha(new THREE.SphereGeometry(1, 16, 10), toon(P.colherDePauEscura), g, 0.092, 0.0255, 0);
  fundo.scale.set(0.036, 0.008, 0.026);
  // o nome gravado (a madeira queimada)
  const tex = texturaDePlaca('colher-da-liz', 256, 48, (c, w, h) => {
    c.fillStyle = css(P.colherDePau);
    c.fillRect(0, 0, w, h);
    c.fillStyle = css(P.colherDePauEscura);
    c.font = 'italic bold 34px Georgia';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('Tia Liz ♥', w / 2, h / 2 + 2);
  });
  const nome = malha(new THREE.PlaneGeometry(0.11, 0.018), toon(0xffffff, { mapa: tex, decal: true }), g, -0.07, 0.0215, 0);
  nome.rotation.x = -Math.PI / 2;
  const fita = laco(0.016, P.papaiNoelVeludo);
  fita.position.set(0.035, 0.026, 0);
  fita.rotation.x = -Math.PI / 2;
  g.add(fita);
  return g;
}

// ---------------------------------------------------------------- as três irmãs

/** o CADERNINHO DE CAPA DE LUA da Luna: capa azul-noite, a lua e as estrelinhas douradas, o elástico */
export function caderninhoDeLua(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'presente-luna';
  const [L, A, E] = [0.13, 0.024, 0.17];
  malha(new THREE.BoxGeometry(L, 0.004, E), toon(P.capaDeLua), g, 0, 0.002, 0);
  malha(new THREE.BoxGeometry(L - 0.006, A - 0.008, E - 0.008), toon(P.folhaDeCaderno), g, 0.002, A / 2, 0);
  malha(new THREE.BoxGeometry(L, 0.004, E), toon(P.capaDeLua), g, 0, A - 0.002, 0);
  malha(new THREE.BoxGeometry(0.008, A, E), toon(P.capaDeLua), g, -L / 2 + 0.003, A / 2, 0);
  // a lua crescente: o círculo menos outro círculo deslocado
  const lua = new THREE.Shape();
  lua.absarc(0, 0, 0.034, Math.PI * 0.32, Math.PI * 1.68, false);
  lua.absarc(0.014, 0, 0.027, Math.PI * 1.55, Math.PI * 0.45, true);
  const ouro = toon(P.luaDourada, { glow: 0.15 });
  const luaM = malha(new THREE.ExtrudeGeometry(lua, { depth: 0.003, bevelEnabled: false, curveSegments: 16 }), ouro, g, -0.008, A + 0.0005, -0.01);
  luaM.rotation.x = -Math.PI / 2;
  for (const [x, z, r] of [[0.035, -0.045, 0.011], [0.03, 0.03, 0.008], [-0.03, 0.05, 0.006]] as const) {
    const e = estrela(r, P.luaDourada);
    e.rotation.x = -Math.PI / 2;
    e.position.set(x, A, z);
    g.add(e);
  }
  // o elástico, dando a volta na capa
  malha(new THREE.BoxGeometry(0.008, A + 0.004, E + 0.004), toon(P.lenteEscura), g, L / 2 - 0.02, A / 2, 0);
  return g;
}

/** a FITA DE GINÁSTICA DOURADA da Sol: a varetinha e a fita em espiral */
export function fitaDourada(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'presente-sol';
  const vara = malha(new THREE.CylinderGeometry(0.004, 0.005, 0.2, 8), toon(P.peluciaBranca), g, -0.06, 0.006, 0);
  vara.rotation.z = Math.PI / 2;
  malha(new THREE.SphereGeometry(0.008, 8, 6), toon(P.luaDourada), g, -0.162, 0.006, 0);
  // a fita: uma faixa em hélice (a largura em pé, como fita de ginástica girando)
  const pos: number[] = [], ind: number[] = [];
  const N = 120, voltas = 4.2, R = 0.03, comp = 0.2, w = 0.016;
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = t * voltas * Math.PI * 2;
    const r = R * (0.6 + 0.4 * t);
    const x = 0.04 + t * comp, y = 0.035 + Math.sin(a) * r, z = Math.cos(a) * r;
    // a largura corre ao longo do eixo da hélice (x), um tico inclinada
    pos.push(x - w / 2, y, z, x + w / 2, y, z);
    if (i < N) { const k = i * 2; ind.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(ind);
  geo.computeVertexNormals();
  const fita = malha(geo, toon(P.luaDourada, { glow: 0.22, doubleSide: true }), g);
  fita.name = 'fita-em-espiral';
  return g;
}

/** a VARINHA DE ESTRELA da Estrella, com as três fitinhas caindo da estrela */
export function varinhaDeEstrela(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'presente-estrella';
  const vara = malha(new THREE.CylinderGeometry(0.0045, 0.0055, 0.2, 8), toon(P.varinhaRosa), g, -0.04, 0.006, 0);
  vara.rotation.z = Math.PI / 2;
  const topo = estrela(0.045, P.luaDourada);
  topo.material = toon(P.luaDourada, { glow: 0.3 });
  topo.rotation.set(-Math.PI / 2, 0, 0);
  topo.position.set(0.1, 0.004, 0);
  g.add(topo);
  [P.varinhaRosa, P.fitaLilas, P.fitaCeleste].forEach((cor, i) => {
    const k = i - 1;
    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.07, 0.006, 0), new THREE.Vector3(0.03, 0.006, k * 0.025), new THREE.Vector3(-0.01, 0.006, k * 0.02 + 0.01), new THREE.Vector3(-0.05, 0.006, k * 0.04),
    ]);
    const tubo = malha(new THREE.TubeGeometry(curva, 20, 0.0035, 5, false), toon(cor), g);
    tubo.scale.y = 0.6;
  });
  return g;
}

// ---------------------------------------------------------------- o Flynn e o Rocco

/** a BOLA DE BASQUETE com o laço de Natal em cima */
export function bolaComLaco(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'presente-flynn';
  const r = 0.075;
  malha(new THREE.SphereGeometry(r, 28, 20), toon(P.bolaDeBasquete), g, 0, r, 0);
  const costura = toon(P.costuraDaBola);
  for (const [rx, ry] of [[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]] as const) {
    const t = malha(new THREE.TorusGeometry(r * 1.005, 0.0022, 6, 48), costura, g, 0, r, 0);
    t.rotation.set(rx, ry, 0);
  }
  for (const lado of [-1, 1] as const) {
    const curva = malha(new THREE.TorusGeometry(r * 0.72, 0.0022, 6, 40), costura, g, lado * r * 0.69, r, 0);
    curva.rotation.y = Math.PI / 2;
  }
  const l = laco(0.028, P.papaiNoelVeludo);
  l.position.set(0, r * 2 + 0.008, 0.01);
  g.add(l);
  return g;
}

/** a MUNHEQUEIRA vermelha dos Dogões com "BOM JOGO" bordado */
export function munhequeira(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'presente-rocco';
  const tex = texturaDePlaca('munhequeira-dos-dogoes', 512, 96, (c, w, h) => {
    c.fillStyle = css(P.munhequeiraVermelha);
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#f4f1ea';
    c.fillRect(0, 10, w, 7);
    c.fillRect(0, h - 17, w, 7);
    c.font = 'bold 44px Arial Black, Arial, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('BOM JOGO', w * 0.3, h / 2 + 2);
    c.fillText('★  D  ★', w * 0.78, h / 2 + 2);
    // o felpo: pontinhos claros e escuros
    for (let i = 0; i < 900; i++) {
      c.fillStyle = i % 2 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
      c.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
  });
  const fora = malha(new THREE.CylinderGeometry(0.047, 0.047, 0.055, 32, 1, true), toon(0xffffff, { mapa: tex }), g, 0, 0.0275, 0);
  fora.name = 'munhequeira';
  malha(new THREE.CylinderGeometry(0.039, 0.039, 0.055, 32, 1, true), toon(P.munhequeiraVermelha, { doubleSide: true }), g, 0, 0.0275, 0);
  for (const y of [0.0005, 0.0545]) {
    const borda = malha(new THREE.TorusGeometry(0.043, 0.0045, 6, 32), toon(P.munhequeiraVermelha), g, 0, y, 0);
    borda.rotation.x = Math.PI / 2;
  }
  return g;
}

// ---------------------------------------------------------------- a Valentina e o Pietro

/** uma estrela de cinco pontas como `Shape` (de pé no plano XY) */
function formaDeEstrela(raio: number, miolo = 0.5): THREE.Shape {
  const f = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i / 10) * Math.PI * 2;
    const r = i % 2 ? raio * miolo : raio;
    if (i === 0) f.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else f.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  f.closePath();
  return f;
}

/** os ÓCULOS ESCUROS DE ESTRELA da Valentina: armação rosa, lente escura, as hastes dobradas */
export function oculosDeEstrela(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'presente-valentina';
  const frente = new THREE.Group();
  // de pé, de frente para +Z, apoiado nas hastes dobradas
  frente.position.set(0, 0.036, 0.02);
  frente.rotation.x = -0.25;
  g.add(frente);
  const rosa = toon(P.armacaoRosa);
  for (const lado of [-1, 1] as const) {
    const aro = formaDeEstrela(0.036, 0.52);
    aro.holes.push(new THREE.Path(formaDeEstrela(0.026, 0.52).getPoints().reverse()));
    malha(new THREE.ExtrudeGeometry(aro, { depth: 0.005, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 1 }), rosa, frente, lado * 0.042, 0, 0);
    malha(new THREE.ShapeGeometry(formaDeEstrela(0.027, 0.52)), toon(P.lenteEscura, { opacity: 0.85 }), frente, lado * 0.042, 0, 0.0025);
    // um brilho na lente
    const brilho = malha(new THREE.CircleGeometry(0.005, 8), toon(P.peluciaBranca, { glow: 0.5 }), frente, lado * 0.042 - 0.008, 0.008, 0.004);
    brilho.scale.set(1, 1.6, 1);
    // a haste, dobrada para trás e para dentro
    const haste = malha(new THREE.BoxGeometry(0.005, 0.005, 0.08), rosa, frente, lado * 0.075, 0.004, -0.04);
    haste.rotation.y = -lado * 0.45;
  }
  const ponte = malha(new THREE.TorusGeometry(0.008, 0.0025, 6, 12, Math.PI), rosa, frente, 0, 0.004, 0.003);
  ponte.rotation.z = 0;
  return g;
}

/** uma LUVA BRANCA de motorista (a direita; `lado = -1` espelha), deitada de palma para baixo, com o P bordado */
function luva(lado: -1 | 1): THREE.Group {
  const g = new THREE.Group();
  const branco = toon(P.luvaBranca);
  const palma = malha(new THREE.SphereGeometry(1, 16, 10), branco, g, 0, 0.012, 0);
  palma.scale.set(0.038, 0.013, 0.045);
  [[-0.024, 0.06, 0.03], [-0.008, 0.068, 0.034], [0.008, 0.066, 0.033], [0.023, 0.058, 0.028]].forEach(([x, z, comp]) => {
    const dedo = malha(new THREE.CapsuleGeometry(0.0085, comp, 4, 8), branco, g, x * lado, 0.011, z - 0.015);
    dedo.rotation.x = Math.PI / 2;
    dedo.rotation.z = x * 2.2 * lado;
  });
  const polegar = malha(new THREE.CapsuleGeometry(0.009, 0.026, 4, 8), branco, g, -0.044 * lado, 0.011, 0.012);
  polegar.rotation.set(Math.PI / 2, 0, 0.9 * lado);
  const punho = malha(new THREE.CylinderGeometry(0.036, 0.034, 0.03, 18, 1, true), toon(P.luvaBranca, { doubleSide: true }), g, 0, 0.014, -0.058);
  punho.rotation.x = Math.PI / 2;
  punho.scale.set(1, 1, 0.45);
  const tex = texturaDePlaca('luva-do-pietro', 96, 96, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = css(P.luaDourada);
    c.font = 'italic bold 78px Georgia';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('P', w / 2, h / 2 + 4);
  });
  const bordado = malha(new THREE.PlaneGeometry(0.03, 0.03), toon(0xffffff, { mapa: tex, decal: true, opacity: 0.999 }), g, 0, 0.0256, -0.005);
  bordado.rotation.x = -Math.PI / 2;
  return g;
}

/** as LUVAS BRANCAS novas do Pietro, o par lado a lado */
export function luvasBrancas(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'presente-pietro';
  for (const lado of [-1, 1] as const) {
    const l = luva(lado);
    l.position.set(lado * 0.045, lado === 1 ? 0.012 : 0, 0);
    l.rotation.y = lado * 0.18;
    g.add(l);
  }
  return g;
}

// ---------------------------------------------------------------- o caderno da Estella

/**
 * O CADERNO DE FIGURINOS da Estella: um caderno de croquis de espiral, a capa
 * de linho com o croqui de um vestido e o nome, as amostras de tecido saindo
 * pela borda e a fita métrica dando a volta.
 */
export function cadernoDeFigurinos(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'caderno-de-figurinos';
  const [L, A, E] = [0.2, 0.03, 0.26];
  const tex = texturaDePlaca('capa-do-caderno-de-figurinos', 400, 520, (c, w, h) => {
    c.fillStyle = css(P.capaDoCaderno);
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = i % 2 ? 'rgba(255,255,255,0.18)' : 'rgba(120,80,60,0.08)';
      c.fillRect(Math.random() * w, Math.random() * h, 3, 1);
    }
    c.strokeStyle = css(P.papaiNoelVeludo);
    c.lineWidth = 5;
    c.strokeRect(18, 18, w - 36, h - 36);
    c.fillStyle = css(P.papaiNoelVeludo);
    c.font = 'italic bold 62px Georgia';
    c.textAlign = 'center';
    c.fillText('Figurinos', w / 2, 100);
    // o croqui: um vestido de linha só, com a cintura marcada
    c.strokeStyle = '#5b4a5e';
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(w / 2, 165, 18, 0, Math.PI * 2);
    c.moveTo(w / 2, 183); c.lineTo(w / 2, 200);
    c.moveTo(w / 2 - 28, 205); c.quadraticCurveTo(w / 2, 198, w / 2 + 28, 205);
    c.lineTo(w / 2 + 16, 265); c.lineTo(w / 2 + 70, 380); c.quadraticCurveTo(w / 2, 400, w / 2 - 70, 380);
    c.lineTo(w / 2 - 16, 265); c.closePath();
    c.stroke();
    c.fillStyle = 'rgba(192,71,90,0.35)';
    c.fill();
    c.font = 'italic 34px Georgia';
    c.fillStyle = '#6f5a8c';
    c.fillText('com carinho, Estella', w / 2, 460);
  });
  const capaMat = toon(0xffffff, { mapa: tex });
  const verso = toon(P.capaDoCaderno);
  // as folhas, a capa de baixo e a de cima (com o desenho)
  malha(new THREE.BoxGeometry(L, 0.004, E), verso, g, 0, 0.002, 0);
  malha(new THREE.BoxGeometry(L - 0.01, A - 0.008, E - 0.008), toon(P.folhaDeCaderno), g, 0.003, A / 2, 0);
  // a capa gira na espiral (a dobradiça na lombada, `x = -L/2`): a cena abre o caderno
  const dobradica = new THREE.Group();
  dobradica.name = 'dobradica-da-capa';
  dobradica.position.set(-L / 2, A - 0.002, 0);
  g.add(dobradica);
  // o avesso da capa (que aparece quando ela abre): a dedicatória, à mão
  const dedicatoria = texturaDePlaca('dedicatoria-do-caderno', 400, 520, (c, w, h) => {
    c.fillStyle = css(P.capaDoCaderno);
    c.fillRect(0, 0, w, h);
    // o avesso da capa aparece girado meia volta quando ela abre: o desenho nasce girado também
    c.translate(w, h);
    c.rotate(Math.PI);
    c.fillStyle = '#6f5a8c';
    c.font = 'italic 34px Georgia';
    c.textAlign = 'left';
    ['Para a dupla:', '', 'a turma inteira', 'cabe nestas', 'páginas. Vistam', 'a gente com', 'carinho!'].forEach((l, i) => c.fillText(l, 40, 90 + i * 48));
    c.fillStyle = css(P.papaiNoelVeludo);
    c.font = 'italic bold 38px Georgia';
    c.fillText('— Estella ♥', 150, 470);
  });
  const capa = new THREE.Mesh(new THREE.BoxGeometry(L, 0.004, E), [verso, verso, capaMat, toon(0xffffff, { mapa: dedicatoria }), verso, verso]);
  capa.position.x = L / 2;
  capa.name = 'capa-do-caderno';
  dobradica.add(capa);
  // a primeira folha: o croqui do Noel de Papai Noel, a lápis
  const croqui = texturaDePlaca('croqui-do-papai-noel', 400, 520, (c, w, h) => {
    c.fillStyle = css(P.folhaDeCaderno);
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(120,100,90,0.18)';
    for (let y = 40; y < h; y += 26) { c.beginPath(); c.moveTo(20, y); c.lineTo(w - 20, y); c.stroke(); }
    c.strokeStyle = '#4b3c3c';
    c.lineWidth = 3;
    c.lineCap = 'round';
    // o peru de gorro: o corpo, o leque, o gorro com o pompom
    c.beginPath(); c.ellipse(w / 2, 300, 95, 85, 0, 0, Math.PI * 2); c.stroke();
    for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(w / 2, 280); c.lineTo(w / 2 + Math.sin(i * 0.32) * 170, 280 - Math.cos(i * 0.32) * 150); c.stroke(); }
    c.fillStyle = 'rgba(194,42,54,0.55)';
    c.beginPath(); c.ellipse(w / 2, 300, 92, 82, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(42,34,40,0.8)'; c.fillRect(w / 2 - 92, 300, 184, 16);
    c.fillStyle = 'rgba(242,193,78,0.9)'; c.fillRect(w / 2 - 14, 297, 28, 22);
    c.beginPath(); c.arc(w / 2, 190, 30, 0, Math.PI * 2); c.stroke();
    c.fillStyle = 'rgba(194,42,54,0.7)';
    c.beginPath(); c.moveTo(w / 2 - 32, 175); c.quadraticCurveTo(w / 2 + 10, 110, w / 2 + 60, 150); c.lineTo(w / 2 + 30, 175); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2 + 62, 152, 10, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#c0475a';
    c.font = 'italic bold 40px Georgia';
    c.textAlign = 'center';
    c.fillText('Noel — Papai Noel', w / 2, 460);
  });
  const folha = malha(new THREE.PlaneGeometry(L - 0.014, E - 0.014), toon(0xffffff, { mapa: croqui }), g, 0.003, A - 0.0035, 0);
  folha.rotation.x = -Math.PI / 2;
  // a espiral: os anéis de arame na lombada
  const arame = toon(P.arameDaEspiral);
  for (let i = 0; i < 11; i++) {
    const anel = malha(new THREE.TorusGeometry(0.011, 0.0018, 6, 14), arame, g, -L / 2, A / 2, -E / 2 + 0.02 + i * ((E - 0.04) / 10));
    anel.rotation.y = 0;
  }
  // as amostras de tecido saindo pela borda direita (veludo, xadrez, tricô e pelúcia)
  [[P.papaiNoelVeludo, -0.08], [P.cachecolPinho, -0.02], [P.cachecolVinho, 0.04], [P.peluciaBranca, 0.095]].forEach(([cor, z], i) => {
    const amostra = malha(new THREE.BoxGeometry(0.05, 0.002, 0.04), toon(cor, { mapa: veludo() }), g, L / 2 + 0.006, 0.008 + i * 0.005, z);
    amostra.rotation.y = (i - 1.5) * 0.15;
  });
  // a fita métrica, solta por cima da capa (mora na dobradiça: abre junto com ela)
  const fita = toon(P.fitaMetrica);
  const tira = malha(new THREE.BoxGeometry(0.016, 0.0015, E * 0.92), fita, capa, -L * 0.22, 0.0028, 0);
  tira.rotation.y = 0.08;
  const ponta = malha(new THREE.BoxGeometry(0.016, 0.0015, 0.06), fita, capa, -L * 0.2, 0.0028, E / 2 + 0.012);
  ponta.rotation.y = -0.35;
  return g;
}

/** o presente de cada amigo, pela etiqueta */
export const PRESENTES_DA_TURMA: Record<string, () => THREE.Group> = {
  'tia-liz': colherDePau,
  luna: caderninhoDeLua,
  sol: fitaDourada,
  estrella: varinhaDeEstrela,
  flynn: bolaComLaco,
  rocco: munhequeira,
  valentina: oculosDeEstrela,
  pietro: luvasBrancas,
};
