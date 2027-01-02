import * as THREE from 'three';
import { acesoPorVertice, toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import type { FiguraDaPrimeiraLeva } from '../chaveirosData';
import { geoBarquinho } from '../chales/barquinho';
import { Forja, coracao, girarRodas, halos, lacinho, naCasca, rosto, type Monta, type P3 } from './forja';

/** a primeira leva: a turma, a casquinha, o Bebito, o coração partido, o cogumelo e a chave do chalé */
export const PRIMEIRA_LEVA: Record<FiguraDaPrimeiraLeva, Monta> = {
  pelusa: (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.44, 0.39, 0.38];
    f.bola(P.pelusaBranco, R, C, undefined, 26);
    // a touca cinza: uma calota um fio por fora, tombada para trás (na frente ela para logo acima dos olhos)
    f.peca(new THREE.SphereGeometry(1, 34, 14, 0, Math.PI * 2, 0, Math.PI * 0.53).rotateX(-0.34), P.pelusaCinza, C, undefined, [R[0] * 1.014, R[1] * 1.014, R[2] * 1.014]);
    for (const s of [-1, 1]) {
      f.peca(new THREE.ConeGeometry(0.155, 0.27, 12), P.pelusaCinza, [s * 0.27, 0.36, 0], [0, 0, -s * 0.36], [1, 1, 0.62]);
      f.peca(new THREE.ConeGeometry(0.1, 0.19, 10), P.pelusaOrelha, [s * 0.262, 0.345, 0.06], [0.06, 0, -s * 0.36], [1, 1, 0.5]);
      f.tubo(P.pelusaCinzaEscuro, [[s * 0.26, -0.11, 0.3], [s * 0.42, -0.08, 0.27], [s * 0.54, -0.05, 0.2]], 0.008, 4, 4);
      f.tubo(P.pelusaCinzaEscuro, [[s * 0.25, -0.16, 0.29], [s * 0.41, -0.17, 0.26], [s * 0.52, -0.19, 0.2]], 0.008, 4, 4);
      f.bola(P.pelusaBranco, [0.095, 0.075, 0.07], [s * 0.065, -0.14, 0.335], undefined, 12);
    }
    rosto(f, C, R, { ax: 0.44, ay: 0.0, tam: 0.062 });
    f.bola(P.pelusaFocinho, [0.052, 0.036, 0.034], [0, -0.092, 0.4], undefined, 10);
    f.tubo(P.chaveiroOlho, [[-0.078, -0.168, 0.395], [-0.06, -0.192, 0.398], [-0.03, -0.195, 0.404], [0, -0.165, 0.41], [0.03, -0.195, 0.404], [0.06, -0.192, 0.398], [0.078, -0.168, 0.395]], 0.0085, 18, 4);
    if (rara) { lacinho(f, P.gravataBorboleta, [0, -0.4, 0.2], 0.24); f.bola(P.gatoSino, [0.075, 0.075, 0.075], [0, -0.52, 0.2], undefined, 12); f.bola(P.chaveiroOlho, [0.018, 0.018, 0.012], [0, -0.54, 0.272], undefined, 6); }
    return { topo: 0.39 };
  },

  walter: (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.39, 0.38, 0.36];
    f.bola(P.cachorroPelo, R, C, undefined, 26);
    f.bola(P.cachorroPeito, [0.21, 0.16, 0.19], [0, -0.13, 0.27], undefined, 18);
    f.bola(P.cachorroFocinho, [0.095, 0.066, 0.06], [0, -0.055, 0.45], undefined, 14); f.bola(0xffffff, [0.028, 0.014, 0.012], [-0.03, -0.022, 0.498], undefined, 8);
    f.tubo(P.cachorroFocinho, [[-0.1, -0.165, 0.43], [-0.078, -0.198, 0.436], [-0.04, -0.203, 0.45], [0, -0.165, 0.464], [0.04, -0.203, 0.45], [0.078, -0.198, 0.436], [0.1, -0.165, 0.43]], 0.01, 18, 4);
    f.bola(P.chaveiroBlush, [0.05, 0.06, 0.025], [0, -0.235, 0.41], [0.4, 0, 0], 10);
    for (const s of [-1, 1]) f.bola(P.cachorroOrelha, [0.085, 0.25, 0.15], [s * 0.385, -0.03, 0.02], [0, 0, s * 0.24], 16);
    rosto(f, C, R, { ax: 0.44, ay: 0.2, tam: 0.06, blush: null });
    lacinho(f, P.gravataBorboleta, [0, -0.39, 0.17], 0.2);
    if (!rara) return { topo: 0.38 };
    f.torno(P.chaveiroLouca, [[0.25, 0], [0.262, 0.03], [0.258, 0.15], [0.25, 0.17]], 20, [0, 0.29, 0]);
    for (let i = 0; i < 6; i++) f.bola(P.chaveiroLouca, [0.155, 0.14, 0.155], [Math.cos(i * Math.PI / 3) * 0.17, 0.52, Math.sin(i * Math.PI / 3) * 0.17], undefined, 12);
    f.bola(P.chaveiroLouca, [0.19, 0.14, 0.19], [0, 0.59, 0], undefined, 14);
    return { topo: 0.72 };
  },

  cookie: (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.35, 0.35, 0.33];
    f.bola(P.elefantePele, R, C, undefined, 26);
    for (const s of [-1, 1]) {
      f.bola(P.elefantePele, [0.25, 0.29, 0.06], [s * 0.45, 0.0, -0.08], [0, -s * 0.42, s * 0.1], 18);
      f.bola(P.elefanteOrelha, [0.18, 0.215, 0.04], [s * 0.457, -0.01, -0.045], [0, -s * 0.42, s * 0.1], 16);
      f.peca(new THREE.ConeGeometry(0.034, 0.16, 8), P.elefantePresa, [s * 0.13, -0.24, 0.33], [Math.PI - 0.55, 0, -s * 0.16]);
    }
    f.tubo(P.elefantePele, [[0, -0.02, 0.27], [0, -0.17, 0.42], [0.02, -0.36, 0.41], [0.08, -0.48, 0.44], [0.13, -0.48, 0.54]], 0.105, 16, 10, 0.058);
    for (let i = 0; i < 4; i++) f.peca(new THREE.TorusGeometry(0.093 - i * 0.009, 0.0085, 4, 14, Math.PI * 0.9), P.elefanteEscuro, [0.002 + i * 0.012, -0.17 - i * 0.075, 0.41 - i * 0.004], [Math.PI / 2 - 0.25, 0, Math.PI * 0.05]);
    f.bola(P.elefanteOrelha, [0.036, 0.036, 0.02], [0.142, -0.48, 0.592], undefined, 10);
    rosto(f, C, R, { ax: 0.5, ay: 0.1, tam: 0.052, by: -0.2, bx: 0.86 });
    // o quepe da bilheteria
    f.torno(P.fabricBlue, [[0.255, 0], [0.265, 0.03], [0.24, 0.12], [0.15, 0.19], [0, 0.215]], 20, [0, 0.24, 0]);
    f.torno(P.fabricRed, [[0.262, 0], [0.278, 0.01], [0.276, 0.045], [0.262, 0.05]], 20, [0, 0.235, 0]);
    f.bola(P.fabricBlue, [0.2, 0.022, 0.13], [0, 0.245, 0.26], [0.25, 0, 0], 14);
    f.bola(P.fabricRed, [0.035, 0.03, 0.035], [0, 0.46, 0], undefined, 8);
    if (rara) {
      const b = new THREE.Shape(); b.moveTo(-0.17, -0.085); b.lineTo(0.17, -0.085); b.absarc(0.17, 0, 0.028, -Math.PI / 2, Math.PI / 2, true); b.lineTo(0.17, 0.085); b.lineTo(-0.17, 0.085); b.absarc(-0.17, 0, 0.028, Math.PI / 2, -Math.PI / 2, true);
      f.chapa(P.gold, b, 0.022, 0.004, [0.2, -0.53, 0.56], [0, 0.1, 0.24]); f.chapa(P.fabricRed, coracao(0.05), 0.03, 0.004, [0.2, -0.53, 0.56], [0, 0.1, 0.24]);
    }
    return { topo: 0.47 };
  },

  'jean-luc': (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.35, 0.37, 0.34];
    f.bola(P.patoPena, R, C, undefined, 26);
    f.bola(P.patoBico, [0.185, 0.055, 0.2], [0, -0.09, 0.36], [0.12, 0, 0], 18); f.bola(P.patoBico, [0.12, 0.075, 0.1], [0, -0.045, 0.3], undefined, 14);
    f.bola(P.patoBicoEscuro, [0.15, 0.04, 0.16], [0, -0.15, 0.33], [0.24, 0, 0], 16);
    for (const s of [-1, 1]) f.bola(P.patoBicoEscuro, [0.014, 0.01, 0.018], [s * 0.05, -0.022, 0.4], undefined, 6);
    rosto(f, C, R, { ax: 0.5, ay: 0.14, tam: 0.058, olho: rara ? P.chaveiroOlho : P.azulFranca, by: -0.16, bx: 0.78 });
    // a boina, tombada para um lado
    f.bola(P.azulFranca, [0.35, 0.115, 0.33], [0.05, 0.335, -0.01], [0, 0, -0.16], 24); f.torno(P.azulFranca, [[0.225, 0], [0.24, 0.02], [0.235, 0.07]], 20, [0, 0.235, 0]);
    f.peca(new THREE.CylinderGeometry(0.018, 0.022, 0.09, 6), P.azulFranca, [0.06, 0.46, -0.01], [0, 0, -0.3]);
    // o lenço listrado da camisa, no pé da cabeça
    f.torno(P.camisaDoJeanLuc, [[0.15, -0.45], [0.222, -0.42], [0.238, -0.36], [0.2, -0.28]], 22);
    for (const [y, r] of [[-0.415, 0.222], [-0.352, 0.237]] as const) f.peca(new THREE.TorusGeometry(r, 0.0165, 6, 24).rotateX(Math.PI / 2), P.azulFranca, [0, y, 0]);
    if (rara) {
      for (const s of [-1, 1]) { const q = naCasca(C, R, s * 0.44, 0.13, 0.028); f.bola(P.chaveiroOlho, [0.118, 0.098, 0.026], q.onde, q.giro, 16); const b = naCasca(C, R, s * 0.44 - 0.1, 0.22, 0.052); f.bola(P.chaveiroVidro, [0.03, 0.014, 0.008], b.onde, b.giro, 8); }
      f.tubo(P.chaveiroOlho, [[-0.07, 0.055, 0.365], [0, 0.075, 0.38], [0.07, 0.055, 0.365]], 0.013, 6, 5);
      f.peca(new THREE.CylinderGeometry(0.16, 0.16, 0.035, 22).rotateX(Math.PI / 2), P.vermelhoFranca, [0.4, -0.27, 0.14], [0, 0, -0.5]); f.peca(new THREE.TorusGeometry(0.16, 0.017, 6, 22), P.wood, [0.4, -0.27, 0.14]);
      f.peca(new THREE.CylinderGeometry(0.027, 0.034, 0.17, 8), P.wood, [0.293, -0.468, 0.14], [0, 0, -0.5]);
    }
    return { topo: 0.44 };
  },

  josefina: (f, rara) => {
    // em pé, como pelúcia: o casco nas costas, a barriga clara na frente
    const casco: P3 = [0, -0.36, -0.06], RC: P3 = [0.42, 0.42, 0.25];
    f.bola(P.tartarugaCasco, RC, casco, undefined, 24);
    for (const [ax, ay] of [[1.0, 0.55], [-1.0, 0.55], [1.15, -0.1], [-1.15, -0.1], [1.0, -0.7], [-1.0, -0.7], [2.6, 0.5], [-2.6, 0.5], [Math.PI, -0.1], [2.3, -0.4], [-2.3, -0.4]] as const) { const q = naCasca(casco, RC, ax, ay); f.peca(new THREE.CylinderGeometry(0.078, 0.092, 0.03, 6).rotateX(Math.PI / 2), P.tartarugaEscudo, q.onde, q.giro); }
    f.peca(new THREE.TorusGeometry(1, 0.075, 8, 28), P.tartarugaBarriga, [0, -0.36, 0.02], undefined, [0.385, 0.385, 0.5]);
    f.bola(P.tartarugaBarriga, [0.33, 0.35, 0.18], [0, -0.38, 0.06], undefined, 20);
    for (const y of [-0.27, -0.43]) f.tubo(P.tartarugaEscudo, [[-0.24, y, 0.18], [0, y - 0.03, 0.245], [0.24, y, 0.18]], 0.009, 6, 4);
    for (const s of [-1, 1]) { f.bola(P.tartarugaPele, [0.085, 0.13, 0.085], [s * 0.37, -0.22, 0.12], [0.3, 0, s * 0.75], 12); f.bola(P.tartarugaPele, [0.115, 0.085, 0.13], [s * 0.19, -0.76, 0.12], undefined, 12); }
    const C: P3 = [0, 0.13, 0.06], R: P3 = [0.27, 0.24, 0.25];
    f.bola(P.tartarugaPele, R, C, undefined, 22); f.bola(P.tartarugaPele, [0.15, 0.1, 0.12], [0, 0.06, 0.25], undefined, 14);
    rosto(f, C, R, { ax: 0.52, ay: 0.16, tam: 0.046, by: -0.2, bx: 0.8 });
    f.tubo(P.chaveiroOlho, [[-0.07, 0.045, 0.352], [0, 0.015, 0.372], [0.07, 0.045, 0.352]], 0.0085, 6, 4);
    lacinho(f, P.lacoDaJosefina, [0.13, 0.33, 0.14], 0.17, -0.3);
    if (rara) {
      f.torno(P.aventalDoNoel, [[0, -0.1], [0.1, -0.1], [0.11, 0.06], [0.1, 0.075]], 16, [-0.02, -0.34, 0.3]); f.peca(new THREE.CylinderGeometry(0.018, 0.03, 0.19, 8), P.aventalDoNoel, [0.13, -0.31, 0.3], [0, 0, -0.95]);
      f.bola(P.aventalFaixa, [0.03, 0.045, 0.045], [0.215, -0.25, 0.3], [0, 0, 0.6], 10); f.peca(new THREE.TorusGeometry(0.07, 0.014, 5, 14, Math.PI * 1.15), P.aventalDoNoel, [-0.12, -0.33, 0.3], [0, 0, 1.4]);
      f.peca(new THREE.ConeGeometry(0.03, 0.07, 8), P.leafDark, [-0.02, -0.235, 0.3]); for (let i = 0; i < 5; i++) f.bola(P.florCamelia, [0.034, 0.034, 0.018], [-0.02 + Math.cos(i * 1.257) * 0.045, -0.175 + Math.sin(i * 1.257) * 0.045, 0.33], undefined, 8); f.bola(P.gold, [0.026, 0.026, 0.02], [-0.02, -0.175, 0.342], undefined, 8);
    }
    return { topo: 0.37, z: 0.04 };
  },

  capy: (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.36, 0.33, 0.32];
    f.bola(P.capivaraPelo, R, C, undefined, 26);
    f.peca(new THREE.CapsuleGeometry(0.17, 0.13, 6, 14).rotateZ(Math.PI / 2), P.capivaraPelo, [0, -0.13, 0.25], undefined, [1, 0.94, 0.86]);
    f.bola(P.capivaraFocinho, [0.13, 0.055, 0.05], [0, -0.045, 0.385], [-0.25, 0, 0], 14);
    for (const s of [-1, 1]) { f.bola(P.capivaraPelo, [0.02, 0.018, 0.012], [s * 0.05, -0.05, 0.436], undefined, 6); f.bola(P.capivaraEscuro, [0.075, 0.08, 0.045], [s * 0.26, 0.27, -0.05], [0, 0, -s * 0.4], 12); const k = naCasca(C, R, s * 0.95, -0.2, 0.002); f.bola(P.chaveiroBlush, [0.052, 0.036, 0.014], k.onde, k.giro, 10); }
    f.tubo(P.capivaraFocinho, [[0, -0.09, 0.412], [0, -0.155, 0.4]], 0.0085, 3, 4); f.tubo(P.capivaraFocinho, [[-0.095, -0.17, 0.372], [-0.072, -0.195, 0.374], [-0.036, -0.196, 0.386], [0, -0.155, 0.4], [0.036, -0.196, 0.386], [0.072, -0.195, 0.374], [0.095, -0.17, 0.372]], 0.0085, 18, 4);
    // os óculos de natação, a lente de ponta a ponta
    f.peca(new THREE.CylinderGeometry(1.03, 1.03, 0.125, 26, 1, true, -1.02, 2.04), P.oculosEsportivoLente, [0, 0.105, 0], undefined, [0.36, 1, 0.325]);
    for (const y of [0.045, 0.165]) f.peca(new THREE.TorusGeometry(1.03, 0.045, 5, 26, 2.1).rotateZ(Math.PI / 2 - 1.05).rotateX(Math.PI / 2), P.salvaVidasBranco, [0, y, 0], undefined, [0.36, 0.36, 0.325]);
    f.peca(new THREE.CylinderGeometry(1.012, 1.012, 0.05, 24, 1, true, 1.0, Math.PI * 2 - 2.0), P.salvaVidasBranco, [0, 0.105, 0], undefined, [0.36, 1, 0.325]);
    for (const [x, g] of [[-0.12, 0.1], [-0.075, 0.07]] as const) f.peca(new THREE.CapsuleGeometry(0.009, g * 0.7, 3, 5), P.oculosEsportivoReflexo, [x, 0.105, Math.sqrt(Math.max(0, 1 - (x / 0.372) ** 2)) * 0.342], [0, 0, -0.5]);
    if (!rara) return { topo: 0.33 };
    // a RARA: na boia de unicórnio (a do ofurô, `boiaDeUnicornio` em `world/aeroporto/coisasDoCapy.ts`). A cabeça dela fica do
    // lado, um tico à frente: na frente, ela tapava o focinho dele
    const rosa = P.unicornioRosa, giro = 0.5, S = 1.42, onde: P3 = [0.44, -0.24, 0.15], cg = Math.cos(giro), sg = Math.sin(giro), u = (x: number, y: number, z: number): P3 => [onde[0] + (x * cg + z * sg) * S, onde[1] + y * S, onde[2] + (z * cg - x * sg) * S], vira: P3 = [0, giro, 0];
    f.peca(new THREE.TorusGeometry(0.31, 0.105, 14, 40).rotateX(Math.PI / 2), rosa, [0, -0.4, 0], undefined, [1.15, 1, 0.92]);
    f.tubo(rosa, [u(-0.055, -0.115, -0.02), u(-0.02, -0.05, 0), u(0, 0.045, 0.01)], 0.086, 8, 14); f.bola(rosa, [0.074 * S, 0.076 * S, 0.082 * S], u(0, 0.055, 0.012), vira, 18); f.bola(P.unicornioClaro, [0.056 * S, 0.049 * S, 0.062 * S], u(0, 0.028, 0.082), vira, 14);
    for (const q of [-1, 1]) { f.peca(new THREE.ConeGeometry(0.024 * S, 0.06 * S, 9).scale(1, 1, 0.6).rotateZ(-q * 0.32), rosa, u(q * 0.05, 0.135, -0.006), vira); f.peca(new THREE.ConeGeometry(0.012 * S, 0.036 * S, 7).scale(1, 1, 0.5).rotateZ(-q * 0.32), P.unicornioClaro, u(q * 0.0495, 0.131, 0.01), vira); f.bola(P.chaveiroOlho, [0.0125 * S, 0.018 * S, 0.0105 * S], u(q * 0.063, 0.066, 0.05), vira, 9); f.bola(0xffffff, [0.0045 * S, 0.0062 * S, 0.0045 * S], u(q * 0.0665, 0.073, 0.0585), vira, 5); f.bola(P.unicornioCrina, [0.0055 * S, 0.0065 * S, 0.0055 * S], u(q * 0.02, 0.036, 0.139), vira, 6); }
    f.peca(new THREE.ConeGeometry(0.021 * S, 0.125 * S, 12).translate(0, 0.05 * S, 0).rotateX(0.42), P.boutiqueOuro, u(0, 0.118, 0.046), vira);
    f.tubo(P.unicornioClaro, Array.from({ length: 20 }, (_, i) => { const k = i / 19, r = 0.0215 * (1 - k) + 0.001, a = k * Math.PI * 6, y = -0.006 + k * 0.112, z = Math.cos(a) * r; return u(Math.sin(a) * r, 0.118 + y * Math.cos(0.42) - z * Math.sin(0.42), 0.046 + y * Math.sin(0.42) + z * Math.cos(0.42)); }), 0.0052, 38, 4);
    [P.unicornioCrina, P.unicornioLilas, P.unicornioCrina, P.unicornioLilas, P.unicornioCrina].forEach((cor, i) => { const k = i / 4; f.bola(cor, [0.031 * S, 0.037 * S, 0.033 * S], u(-0.004, 0.128 - k * 0.2, -0.046 - Math.sin(k * 2.4) * 0.03), vira, 10); }); f.bola(P.unicornioLilas, [0.027 * S, 0.022 * S, 0.034 * S], u(0.008, 0.128, 0.02), vira, 10);
    // o rabinho, do outro lado do anel
    for (const [x, y, z, r, cor] of [[-0.45, -0.33, -0.06, 0.05, P.unicornioCrina], [-0.5, -0.29, -0.07, 0.043, P.unicornioLilas], [-0.535, -0.31, -0.075, 0.033, P.unicornioCrina]] as const) f.bola(cor, [r, r, r], [x, y, z], undefined, 9);
    return { topo: 0.33 };
  },

  gravetinho: (f, rara) => {
    f.bola(P.castorPelo, [0.29, 0.29, 0.23], [0, -0.52, 0], undefined, 20); f.bola(P.castorBarriga, [0.19, 0.19, 0.1], [0, -0.52, 0.155], undefined, 16);
    // o rabo de remo xadrez, à mostra do lado
    f.bola(P.castorRabo, [0.14, 0.27, 0.035], [-0.34, -0.55, -0.1], [0, 0.25, 0.75], 16);
    for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) f.peca(new THREE.CapsuleGeometry(0.0075, 0.2, 2, 4), P.castorRaboRisco, [-0.34 + i * 0.062, -0.55 + i * 0.066, -0.063], [0, 0, 0.75 + s * 0.78]);
    for (const s of [-1, 1]) { f.bola(P.castorPe, [0.11, 0.055, 0.15], [s * 0.15, -0.79, 0.08], [0, s * 0.3, 0], 12); if (!rara) f.bola(P.castorPelo, [0.062, 0.14, 0.066], [s * 0.26, -0.45, 0.1], [0.25, 0, s * 0.4], 10); }
    const C: P3 = [0, 0, 0], R: P3 = [0.35, 0.3, 0.3];
    f.bola(P.castorPelo, R, C, undefined, 26);
    for (const s of [-1, 1]) {
      f.bola(P.castorBochecha, [0.14, 0.13, 0.13], [s * 0.19, -0.09, 0.12], undefined, 14); f.bola(P.castorFocinho, [0.105, 0.085, 0.085], [s * 0.066, -0.1, 0.245], undefined, 14);
      f.bola(P.castorPeloEscuro, [0.075, 0.078, 0.045], [s * 0.225, 0.235, -0.02], undefined, 12); f.bola(P.castorBarriga, [0.045, 0.048, 0.02], [s * 0.225, 0.232, 0.02], undefined, 10);
      f.bola(P.chaveiroBlush, [0.042, 0.03, 0.013], [s * 0.255, -0.1, 0.222], [0, s * 0.75, 0], 8);
      f.peca(new THREE.BoxGeometry(0.047, 0.09, 0.022), P.castorLencoClaro, [s * 0.025, -0.2, 0.29], [0.06, 0, 0]);
    }
    rosto(f, C, R, { ax: 0.42, ay: 0.2, tam: 0.05, blush: null });
    f.bola(P.castorNariz, [0.062, 0.045, 0.042], [0, -0.035, 0.322], undefined, 12); f.bola(0xffffff, [0.017, 0.01, 0.008], [-0.018, -0.014, 0.358], undefined, 6);
    if (!rara) {
      // o barquinho de papel com o rio do mapa, a folha de vela e as boinhas de braço
      f.peca(geoBarquinho(0.8, 20), P.papelDoMapa, [0, 0.19, 0]); f.tubo(P.mapaRio, [[-0.03, 0.5, 0.055], [0.02, 0.44, 0.088], [0.0, 0.38, 0.122], [0.07, 0.335, 0.135]], 0.017, 10, 5); f.chapa(P.chalePortaVermelha, coracao(0.036), 0.012, 0.004, [-0.2, 0.355, 0.19], [0, -0.5, 0]);
      f.tubo(P.gravetoMarrom, [[0.01, 0.51, 0.02], [0.06, 0.55, 0.03]], 0.011, 3, 5); f.bola(P.castorFolha, [0.05, 0.1, 0.02], [0.135, 0.59, 0.035], [0, 0, -1.05], 12);
      for (const s of [-1, 1]) for (const [k, cor, d] of [[0.036, P.boinhaCoral, 0.036], [0, P.boinhaBranca, 0.03], [-0.036, P.boinhaCoral, 0.036]] as const) f.peca(new THREE.TorusGeometry(0.078, d, 7, 18).rotateX(Math.PI / 2), cor, [s * 0.265 - s * k * 0.39, -0.455 + k * 1.35, 0.1], [0.25, 0, s * 0.4]);
    }
    if (rara) {
      // o capacete da obra e o graveto nos braços
      f.torno(P.castorCapacete, [[0.33, 0], [0.335, 0.02], [0.27, 0.035], [0.262, 0.07], [0.235, 0.16], [0.15, 0.225], [0, 0.245]], 22, [0, 0.13, 0], [-0.1, 0, 0], [1, 1, 0.94]); f.peca(new THREE.TorusGeometry(0.235, 0.026, 6, 16, Math.PI), P.castorCapacete, [0, 0.15, -0.01], [-0.1, Math.PI / 2, 0]);
      f.peca(new THREE.CylinderGeometry(0.046, 0.05, 0.62, 9).rotateZ(Math.PI / 2 + 0.14), P.gravetoMarrom, [0, -0.44, 0.24]); for (const s of [-1, 1]) { f.peca(new THREE.ConeGeometry(0.048, 0.09, 9).rotateZ(-s * Math.PI / 2 + 0.14), P.roidoClaro, [s * 0.345, -0.44 + s * 0.049, 0.24]); f.bola(P.castorPelo, [0.066, 0.13, 0.066], [s * 0.22, -0.4, 0.17], [-0.5, 0, s * 0.5], 10); f.bola(P.castorPe, [0.05, 0.05, 0.05], [s * 0.17, -0.45 + s * 0.02, 0.29], undefined, 8); }
      return { topo: 0.36 };
    }
    return { topo: 0.53 };
  },

  pibble: (f, rara) => {
    const C: P3 = [0, 0, 0], R: P3 = [0.35, 0.33, 0.32];
    f.bola(P.pibblePelo, R, C, undefined, 26);
    for (const s of [-1, 1]) {
      f.bola(P.pibblePelo, [0.13, 0.11, 0.05], [s * 0.33, 0.16, -0.02], [0, -s * 0.3, s * 0.45], 12); f.bola(P.pibbleRosa, [0.085, 0.07, 0.03], [s * 0.335, 0.15, 0.022], [0, -s * 0.3, s * 0.45], 10);
      f.bola(P.pibblePelo, [0.135, 0.125, 0.12], [s * 0.105, -0.17, 0.23], undefined, 14); // as bochechas de bulldog
      // o sorriso, subindo pelas bochechas (o risco que caía do nariz para os lados lia como boca triste)
      f.tubo(P.pibbleTraco, ([[0.002, -0.17], [0.035, -0.205], [0.085, -0.22], [0.135, -0.2], [0.17, -0.15]] as const).map(([x, y]): P3 => [s * x, y, 0.234 + 0.12 * Math.sqrt(Math.max(0, 1 - ((x - 0.105) / 0.135) ** 2 - ((y + 0.17) / 0.125) ** 2))]), 0.0095, 12, 5);
    }
    // o olhão molhado, com os dois brilhos
    for (const s of [-1, 1]) { const q = naCasca(C, R, s * 0.52, 0.06); f.bola(P.chaveiroOlho, [0.085, 0.08, 0.034], q.onde, q.giro, 14); const a = naCasca(C, R, s * 0.52 - 0.07, 0.14, 0.03), b = naCasca(C, R, s * 0.52 + 0.09, -0.04, 0.028); f.bola(0xffffff, [0.03, 0.03, 0.012], a.onde, a.giro, 8); f.bola(0xffffff, [0.016, 0.016, 0.008], b.onde, b.giro, 6); }
    f.bola(P.pibblePeloEscuro, [0.066, 0.045, 0.045], [0, -0.075, 0.345], undefined, 12);
    f.tubo(P.pibbleTraco, [[0, -0.11, 0.345], [0, -0.14, 0.325], [0, -0.172, 0.312]], 0.0085, 4, 5); f.bola(P.chaveiroBlush, [0.04, 0.05, 0.028], [0, -0.225, 0.306], [0.2, 0, 0], 12);
    if (!rara) { // de gravata de diretor, no peito rosa
      f.bola(P.pibblePelo, [0.27, 0.24, 0.21], [0, -0.48, 0], undefined, 18); f.bola(P.pibbleRosa, [0.2, 0.19, 0.12], [0, -0.5, 0.115], undefined, 16);
      const g = new THREE.Shape(); g.moveTo(-0.03, 0.1); g.lineTo(0.03, 0.1); g.lineTo(0.06, -0.09); g.lineTo(0, -0.14); g.lineTo(-0.06, -0.09); g.closePath(); f.chapa(P.aeroCoral, g, 0.03, 0.006, [0, -0.46, 0.232], [-0.12, 0, 0]); f.bola(P.aeroCoral, [0.04, 0.032, 0.028], [0, -0.345, 0.245], undefined, 8);
      for (const s of [-1, 1]) { f.bola(P.pibblePelo, [0.066, 0.12, 0.066], [s * 0.255, -0.44, 0.07], [0.2, 0, s * 0.35], 10); f.bola(P.pibblePata, [0.095, 0.06, 0.12], [s * 0.13, -0.7, 0.09], undefined, 10); }
      return { topo: 0.33 };
    }
    f.torno(P.chaveiroLouca, [[0, -0.31], [0.27, -0.31], [0.37, -0.23], [0.41, 0], [0.445, 0.02], [0.44, 0.045], [0.4, 0.035]], 28, [0, -0.45, 0.02], undefined, [1.12, 1, 0.8]);
    f.torno(P.aeroCoral, [[0.392, -0.13], [0.412, -0.11], [0.415, -0.07], [0.402, -0.055]], 28, [0, -0.45, 0.02], undefined, [1.12, 1, 0.8]);
    for (const [x, z] of [[-0.26, 0.17], [0.26, 0.17], [-0.26, -0.13], [0.26, -0.13]] as const) f.bola(P.gold, [0.05, 0.055, 0.05], [x, -0.775, z], undefined, 8);
    for (let i = 0; i < 17; i++) { const a = i * 2.4, r = 0.18 + 0.2 * ((i * 0.618) % 1), t = 0.055 + 0.04 * ((i * 0.37) % 1); f.bola(P.chaveiroEspuma, [t, t, t], [Math.cos(a) * r * 1.12, -0.41 + t * 0.4, 0.02 + Math.sin(a) * r * 0.8], undefined, 9); }
    f.bola(P.chaveiroEspuma, [0.13, 0.075, 0.12], [0.02, 0.33, 0.02], undefined, 12); f.bola(P.chaveiroEspuma, [0.085, 0.07, 0.08], [-0.09, 0.32, 0.06], undefined, 10); f.bola(P.chaveiroEspuma, [0.07, 0.07, 0.07], [0.04, 0.4, 0.02], undefined, 10);
    f.bola(P.chaveiroPatinho, [0.085, 0.06, 0.07], [0.27, -0.37, 0.25], [0, 0.4, 0], 12); f.bola(P.chaveiroPatinho, [0.052, 0.052, 0.052], [0.29, -0.295, 0.28], undefined, 10); f.bola(P.patoBico, [0.03, 0.013, 0.026], [0.305, -0.3, 0.33], [0, 0.4, 0], 8); for (const s of [-1, 1]) f.bola(P.chaveiroOlho, [0.009, 0.011, 0.007], [0.295 + s * 0.022, -0.28, 0.327 - s * 0.006], undefined, 6);
    return { topo: 0.44 };
  },

  casquinha: (f, rara) => {
    f.peca(new THREE.CylinderGeometry(0.27, 0.03, 0.6, 24, 1, false), P.casquinhaWaffle, [0, -0.62, 0]);
    for (const s of [-1, 1]) for (let k = 0; k < 8; k++) f.tubo(P.casquinhaGrelha, Array.from({ length: 8 }, (_, i): P3 => { const q = i / 7, a = k * Math.PI / 4 + s * q * 1.5, raio = 0.272 - q * 0.236; return [Math.sin(a) * raio, -0.33 - q * 0.575, Math.cos(a) * raio]; }), 0.0095, 9, 4);
    f.torno(P.casquinhaWaffle, [[0.255, -0.36], [0.29, -0.345], [0.295, -0.3], [0.262, -0.285]], 24);
    const bola = (cor: number, x: number, y: number, z: number, r: number): void => { f.bola(cor, [r, r * 0.95, r], [x, y, z], undefined, 20); for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2; f.bola(cor, [r * 0.26, r * (0.18 + 0.08 * Math.sin(i * 2.7)), r * 0.24], [x + Math.cos(a) * r * 0.86, y - r * 0.56, z + Math.sin(a) * r * 0.86], undefined, 8); } };
    const topo = rara ? 0.36 : 0.13;
    if (rara) { bola(P.capivaraPelo, -0.15, -0.17, 0.02, 0.2); bola(P.chaveiroPistache, 0.16, -0.16, 0.02, 0.2); bola(P.morango, 0, 0.1, 0.02, 0.21); } else bola(P.morango, 0, -0.14, 0, 0.29);
    const C: P3 = rara ? [0, 0.1, 0.02] : [0, -0.14, 0], r = rara ? 0.21 : 0.29;
    for (let i = 0; i < (rara ? 16 : 12); i++) { const q = naCasca(C, [r, r, r], i * 2.4, 0.35 + 0.85 * ((i * 0.618) % 1), 0.004); f.peca(new THREE.CapsuleGeometry(0.0125, 0.036, 2, 5), [P.fabricBlue, P.gold, P.chaveiroPistache, 0xffffff][i % 4], q.onde, [q.giro[0], q.giro[1], i * 1.3]); }
    if (!rara) { // o rostinho
      rosto(f, C, [r, r, r], { ax: 0.34, ay: 0.0, tam: 0.036, by: -0.24, bx: 0.62 }); f.tubo(P.chaveiroOlho, [[-0.04, -0.19, 0.287], [0, -0.208, 0.288], [0.04, -0.19, 0.287]], 0.0075, 6, 4);
    }
    f.bola(P.cerejaDoMano, [0.075, 0.072, 0.075], [0.0, topo - 0.03, 0.05], undefined, 14); f.bola(0xffffff, [0.018, 0.018, 0.01], [-0.025, topo, 0.115], undefined, 6); f.tubo(P.leafDark, [[0, topo + 0.03, 0.05], [0.03, topo + 0.1, 0.05], [0.09, topo + 0.13, 0.05]], 0.0095, 5, 4);
    return { topo };
  },

  bebito: (f, rara, _lado, ouro) => {
    // de perfil: é o lado que se vê pendurado
    const baixo = new THREE.Shape(); baixo.moveTo(-0.5, -0.36); baixo.lineTo(0.5, -0.36); baixo.quadraticCurveTo(0.56, -0.34, 0.55, -0.22); baixo.quadraticCurveTo(0.53, -0.08, 0.34, -0.06); baixo.lineTo(-0.42, -0.04); baixo.quadraticCurveTo(-0.56, -0.08, -0.55, -0.24); baixo.quadraticCurveTo(-0.55, -0.35, -0.5, -0.36);
    f.chapa(P.bebitoAzulCeu, baixo, 0.44, 0.06);
    const alto = new THREE.Shape(); alto.moveTo(-0.38, -0.08); alto.quadraticCurveTo(-0.36, 0.17, -0.22, 0.2); alto.lineTo(0.08, 0.2); alto.quadraticCurveTo(0.2, 0.18, 0.31, -0.08); alto.closePath();
    f.chapa(P.bebitoAzulCeu, alto, 0.36, 0.05);
    const teto = new THREE.Shape(); teto.moveTo(-0.345, 0.115); teto.quadraticCurveTo(-0.31, 0.205, -0.21, 0.212); teto.lineTo(0.08, 0.212); teto.quadraticCurveTo(0.165, 0.2, 0.225, 0.115); teto.closePath(); f.chapa(P.bebitoCreme, teto, 0.375, 0.05);
    for (const s of [-1, 1]) {
      const v = (a: number, b: number, c: number, d: number): THREE.Shape => { const h = new THREE.Shape(); h.moveTo(a, -0.045); h.lineTo(b, -0.045); h.lineTo(d, 0.07); h.lineTo(c, 0.07); h.closePath(); return h; };
      f.chapa(P.chaveiroVidro, v(-0.36, -0.08, -0.34, -0.08), 0.014, 0.003, [0, 0, s * 0.181]); f.chapa(P.chaveiroVidro, v(-0.035, 0.26, -0.035, 0.205), 0.014, 0.003, [0, 0, s * 0.181]);
      f.peca(new THREE.BoxGeometry(0.98, 0.024, 0.012), P.bebitoCromo, [0, -0.215, s * 0.222]); f.peca(new THREE.CapsuleGeometry(0.01, 0.055, 2, 5).rotateZ(Math.PI / 2), P.bebitoCromo, [-0.02, -0.12, s * 0.226]);
      f.bola(P.bebitoFarol, [0.03, 0.056, 0.056], [0.545, -0.18, s * 0.13], undefined, 12); f.bola(P.bebitoLanterna, [0.024, 0.045, 0.04], [-0.55, -0.19, s * 0.14], undefined, 10);
    }
    for (const x of [-0.565, 0.565]) f.peca(new THREE.CapsuleGeometry(0.028, 0.34, 3, 8).rotateX(Math.PI / 2), P.bebitoCromo, [x, -0.32, 0]);
    if (rara) { f.peca(new THREE.BoxGeometry(0.075, 0.026, 0.4), P.bebitoLacoRosa, [-0.07, 0.255, 0]); for (const s of [-1, 1]) f.peca(new THREE.BoxGeometry(0.075, 0.3, 0.02), P.bebitoLacoRosa, [-0.07, 0.1, s * 0.196]); lacinho(f, P.bebitoLacoRosa, [-0.07, 0.3, 0.08], 0.21); }
    const rodas = (raiz: THREE.Group): void => {
      const r = new Forja(ouro); r.torno(P.bebitoPneu, [[0.0, -0.05], [0.085, -0.055], [0.135, -0.05], [0.148, -0.03], [0.148, 0.03], [0.135, 0.05], [0.085, 0.055], [0, 0.05]], 18, undefined, [Math.PI / 2, 0, 0]);
      for (const s of [-1, 1]) { r.peca(new THREE.RingGeometry(0.075, 0.098, 18), P.bebitoBandaBranca, [0, 0, s * 0.0565], [s < 0 ? Math.PI : 0, 0, 0]); r.bola(P.bebitoCromo, [0.066, 0.066, 0.026], [0, 0, s * 0.05], undefined, 10); for (let i = 0; i < 4; i++) r.bola(P.bebitoChassi, [0.013, 0.013, 0.01], [Math.cos(i * 1.571) * 0.042, Math.sin(i * 1.571) * 0.042, s * 0.07], undefined, 6); }
      const m = new THREE.InstancedMesh(r.geometria(), toon(0xffffff, { corPorVertice: true }), 4); m.name = 'rodas'; m.userData.onde = [[-0.32, 0.2], [0.33, 0.2], [-0.32, -0.2], [0.33, -0.2]]; m.userData.y = -0.36; m.frustumCulled = false; raiz.add(m); girarRodas(m, 0);
    };
    return { topo: rara ? 0.27 : 0.25, extra: rodas };
  },

  'meio-coracao': (f, rara, lado) => {
    // um coração partido em ziguezague: o Ari leva uma metade e o Renan a outra; no retrato aparecem as duas
    const L = 0.46, quebra: Array<[number, number]> = [[0, 0.2], [0.075, 0.09], [-0.065, -0.03], [0.07, -0.16], [-0.04, -0.29], [0, -0.46]];
    const metade = (s: 1 | -1): THREE.Shape => {
      const h = new THREE.Shape(); h.moveTo(0, -L); h.bezierCurveTo(s * L * 0.35, -L * 0.62, s * L, -L * 0.22, s * L, L * 0.3); h.bezierCurveTo(s * L, L * 0.86, s * L * 0.26, L * 0.98, 0, L * 0.44);
      for (const [x, y] of quebra.slice(1, -1)) h.lineTo(x, y);
      h.closePath(); return h;
    };
    const letra = (qual: 'A' | 'R', x: number): void => {
      const h = new THREE.Shape(), t = 0.034;
      if (qual === 'A') { h.moveTo(-0.1, -0.13); h.lineTo(-0.1 + t * 1.2, -0.13); h.lineTo(-0.03, -0.045); h.lineTo(0.03, -0.045); h.lineTo(0.1 - t * 1.2, -0.13); h.lineTo(0.1, -0.13); h.lineTo(0.022, 0.13); h.lineTo(-0.022, 0.13); h.closePath(); const o = new THREE.Path(); o.moveTo(-0.018, -0.005); o.lineTo(0.018, -0.005); o.lineTo(0, 0.07); o.closePath(); h.holes.push(o); }
      else { h.moveTo(-0.085, -0.13); h.lineTo(-0.085 + t, -0.13); h.lineTo(-0.085 + t, -0.025); h.lineTo(-0.02, -0.025); h.lineTo(0.05, -0.13); h.lineTo(0.092, -0.13); h.lineTo(0.026, -0.018); h.bezierCurveTo(0.1, 0.0, 0.1, 0.13, 0, 0.13); h.lineTo(-0.085, 0.13); h.closePath(); const o = new THREE.Path(); o.moveTo(-0.05, 0.012); o.lineTo(-0.05, 0.095); o.lineTo(0, 0.095); o.bezierCurveTo(0.05, 0.095, 0.05, 0.012, 0, 0.012); o.closePath(); h.holes.push(o); }
      for (const s of [-1, 1]) f.chapa(P.chaveiroCoracaoVivo, h, 0.03, 0.005, [x, 0.03, s * 0.088], [0, s < 0 ? Math.PI : 0, 0], [0.95, 0.95, 1]);
    };
    const abre = lado ? 0 : 0.045;
    for (const s of [-1, 1] as const) {
      if (lado === 'ari' && s === 1) continue; if (lado === 'renan' && s === -1) continue;
      const x = lado ? -s * 0.2 : s * abre;
      f.chapa(P.chaveiroCoracao, metade(s), 0.17, 0.035, [x, 0, 0], undefined, [0.93, 0.93, 1]);
      // o reflexo de esmalte no alto da curva
      for (const z of [-1, 1]) f.tubo(P.chaveiroCoracaoVivo, [[x + s * 0.36, 0.2, z * 0.082], [x + s * 0.33, 0.29, z * 0.083], [x + s * 0.24, 0.335, z * 0.082]], 0.017, 6, 5);
      // cada um leva a inicial do outro
      if (rara) letra(s === -1 ? 'R' : 'A', x + s * 0.235); else for (const z of [-1, 1]) f.chapa(P.chaveiroCoracaoVivo, coracao(0.075), 0.03, 0.006, [x + s * 0.235, 0.05, z * 0.084]);
    }
    return { topo: 0.36 };
  },

  cogumelo: (f, rara, _lado, ouro) => {
    const chapeu = rara ? P.cogumeloDaNoite : P.cogumeloChapeu, pinta = rara ? P.cogumeloDaNoiteClaro : 0xffffff, C: P3 = [0, -0.1, 0], R: P3 = [0.42, 0.36, 0.4];
    f.torno(rara ? P.cogumeloDaNoitePe : P.cogumeloPe, [[0, -0.6], [0.2, -0.6], [0.245, -0.52], [0.225, -0.36], [0.185, -0.2], [0.19, -0.1]], 22);
    f.torno(rara ? P.cogumeloDaNoiteClaro : P.cogumeloPe, [[0.14, -0.13], [0.3, -0.165], [0.4, -0.14]], 26); // as lâminas de baixo
    const cap = new Forja(ouro), alvo = rara && !ouro ? cap : f;
    alvo.peca(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), chapeu, C, undefined, R); alvo.peca(new THREE.TorusGeometry(0.4, 0.034, 8, 28).rotateX(Math.PI / 2), chapeu, [0, -0.148, 0], undefined, [1.02, 1, 0.97]);
    for (const [ax, ay, t] of [[0, 0.62, 0.085], [0.95, 0.42, 0.07], [-0.9, 0.35, 0.075], [1.9, 0.7, 0.08], [-2.0, 0.55, 0.07], [3.0, 0.4, 0.085], [0.5, 1.15, 0.06], [-0.55, 0.12, 0.04], [0.42, 0.1, 0.042]] as const) { const q = naCasca(C, R, ax, ay, 0.002); alvo.bola(pinta, [t, t, 0.02], q.onde, q.giro, 12); }
    rosto(f, [0, -0.38, 0], [0.225, 0.3, 0.225], { ax: 0.42, ay: 0.04, tam: 0.034, by: -0.2, bx: 0.8 }); f.tubo(P.chaveiroOlho, [[-0.035, -0.425, 0.222], [0, -0.445, 0.226], [0.035, -0.425, 0.222]], 0.0075, 6, 4);
    f.bola(P.castorFolha, [0.09, 0.012, 0.045], [0.2, -0.585, 0.12], [0, -0.5, 0.35], 10);
    const acende = (raiz: THREE.Group): void => { const m = new THREE.Mesh(cap.geometria(), acesoPorVertice()); m.name = 'chapeu-aceso'; raiz.add(m); halos(raiz, P.cogumeloDaNoite, [[0, -0.05, 0.12, 1.25]], 'halo'); };
    return { topo: 0.26, extra: rara && !ouro ? acende : undefined };
  },

  'chave-do-chale': (f) => {
    // a chave antiga: a cabeça é um coração vazado, os dentes têm um coraçãozinho recortado
    const pontos: P3[] = []; for (let i = 0; i < 28; i++) { const t = (i / 28) * Math.PI * 2; pontos.push([0.0165 * 16 * Math.sin(t) ** 3, -0.02 + 0.0165 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)), 0]); }
    const volta = new THREE.CatmullRomCurve3(pontos.map((q) => new THREE.Vector3(...q)), true); f.peca(new THREE.TubeGeometry(volta, 60, 0.052, 9, true), P.ouroDeJoia);
    f.chapa(P.chaveiroCoracao, coracao(0.115), 0.07, 0.022, [0, -0.0, 0]); for (const z of [-1, 1]) f.bola(P.chaveiroCoracaoVivo, [0.022, 0.014, 0.008], [-0.055, 0.045, z * 0.036], [0, 0, 0.5], 8);
    for (const [y, r, t] of [[-0.33, 0.085, 0.03], [-0.385, 0.066, 0.024]] as const) f.peca(new THREE.TorusGeometry(r * 0.72, t, 8, 18).rotateX(Math.PI / 2), P.ouroDeJoia, [0, y, 0]);
    f.peca(new THREE.CylinderGeometry(0.043, 0.043, 0.66, 12), P.ouroDeJoia, [0, -0.66, 0]); f.bola(P.ouroDeJoia, [0.058, 0.05, 0.058], [0, -0.99, 0], undefined, 12);
    const dente = new THREE.Shape(); dente.moveTo(0, 0.12); dente.lineTo(0.21, 0.12); dente.lineTo(0.21, 0.045); dente.lineTo(0.15, 0.045); dente.lineTo(0.15, -0.02); dente.lineTo(0.235, -0.02); dente.lineTo(0.235, -0.12); dente.lineTo(0, -0.12); dente.closePath(); f.chapa(P.ouroDeJoia, dente, 0.06, 0.01, [0.02, -0.83, 0]);
    // a etiqueta de madeira do chalé, amarrada na cabeça da chave
    const casa = new THREE.Shape(); casa.moveTo(-0.13, -0.14); casa.lineTo(0.13, -0.14); casa.lineTo(0.13, 0.03); casa.lineTo(0.0, 0.17); casa.lineTo(-0.13, 0.03); casa.closePath(); f.chapa(P.wood, casa, 0.05, 0.01, [-0.24, -0.5, 0.05], [0, 0, 0.16]);
    for (const z of [0.082, 0.018]) f.chapa(P.chaveiroCoracao, coracao(0.055), 0.012, 0.003, [-0.236, -0.53, z], [0, 0, 0.16]); f.tubo(P.chaleTelhaVinho, [[-0.21, -0.36, 0.05], [-0.18, -0.26, 0.06], [-0.13, -0.2, 0.03]], 0.014, 6, 5);
    return { topo: 0.17, extra: (raiz) => halos(raiz, P.chaveiroOuroClaro, [[-0.23, 0.12, 0.1, 0.2], [0.2, -0.05, 0.1, 0.16], [0.06, -0.62, 0.1, 0.18]], 'faiscas') };
  },
};

