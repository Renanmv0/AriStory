import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { granito } from '../texturasDeCasa';
import { sorteio } from '../texturasDeChao';
import { PISTA } from '../../minigames/curling/regras';

/*
 * A PISTA DE CURLING NO RIO CONGELADO (`docs/NATAL.md` §5.12; pedido do Renan, 2026-12-15: "um jogo de curling de
 * verdade para podermos jogar durante o natal… nesse lago que fica depois da tenda de camping"). As peças que o rio
 * ganha no dia 25 — quem põe no mundo, dá colisor e mexe é a cena (`eventos/natal/curlingNoRio.ts`):
 *
 * - o DESENHO DA PISTA (`desenhoDaPista`): o gelo com o "pebble" (as gotinhas que a gente borrifa para a pedra
 *   correr), as duas CASAS pintadas debaixo do gelo (azul, branco, vermelho e o botão), a linha do meio, as linhas
 *   do tee, do fundo e as duas hog, o emblema da Cabana entre as hog e o caminho gasto de quem desliza na largada;
 * - o DESENHO DO RIO (`desenhoDoRio`): o gelo do rio inteiro, um azulejo de 18 m que repete na corrente — a neve
 *   acumulada nas duas margens, as estrias do vento, as manchas de gelo limpo e umas trincas;
 * - as PEDRAS (`PedrasDeCurling`): oito pedras de granito torneadas num LOTE (o corpo com o pé que corre, a faixa de
 *   batida e o topo abaulado) e as alças de pescoço de ganso noutro, cada uma na cor do time;
 * - a VASSOURA (`vassouraDeCurling`), o APOIO DA LARGADA (`apoioDaLargada`, o "hack" de borracha), o PLACAR de lousa
 *   (`PlacarDoCurling`, escrito a giz conforme a partida anda) e a CORDA DE BANDEIRINHAS com a placa de gelo fino
 *   que fecha o pedaço do rio onde se joga.
 *
 * O quadro da pista: a origem é o meio do apoio da largada, a pedra corre para `+Z` (o `s` das regras) e o `x` das
 * regras (a direita de quem lança) é o `−X` local. Tudo com a base em `y = 0`.
 */

const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
const css = (cor: number, a = 1): string => {
  const c = new THREE.Color(cor);
  return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`;
};

/** onde a pista começa e acaba no `s` (atrás do apoio, até a tabela do fundo) e a largura pintada */
export const DESENHO_DA_PISTA = { inicio: -1.3, fim: PISTA.tabela + 0.1, largura: PISTA.largura + 0.2 } as const;
/** o centro da casa de perto (a de enfeite, a mesma medida da de lá) */
export const CASA_DE_PERTO = 3.4;

// ============================================================ o desenho da pista

let pistaPronta: THREE.CanvasTexture | null = null;

/**
 * O GELO DA PISTA, um canvas só (448 px na largura; o `y` do canvas cresce com o `s`, a largada em cima). O UV é o do
 * `PlaneGeometry` do decalque (0 a 1), então nada de repeat. O desenho é QUASE BRANCO fora das casas: quem dá o azul
 * do gelo é a cor do material (`P.geloPiso`), e o shader do gelo põe a fundura e o cintilar por cima.
 */
export function desenhoDaPista(): THREE.CanvasTexture {
  if (pistaPronta) return pistaPronta;
  const D = DESENHO_DA_PISTA;
  const comp = D.fim - D.inicio;
  const W = 448;
  const H = Math.round((W * comp) / D.largura);
  const px = W / D.largura;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');
  if (c) {
    const rnd = sorteio(1712);
    // o `x` das regras (positivo à direita de quem lança) e o `s` no canvas
    const X = (x: number): number => W / 2 - x * px;
    const Y = (s: number): number => (s - D.inicio) * px;
    c.fillStyle = 'rgb(238,245,250)';
    c.fillRect(0, 0, W, H);

    // ------------------------------------------- o pebble: as gotinhas congeladas
    for (let i = 0; i < 9000; i++) {
      const x = rnd() * W, y = rnd() * H;
      const r = 0.6 + rnd() * 1.1;
      c.fillStyle = rnd() < 0.5 ? `rgba(255,255,255,${0.35 + rnd() * 0.4})` : `rgba(170,196,214,${0.12 + rnd() * 0.12})`;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
    // a nuvem do gelo grosso, bem de leve (o shader faz a fundura de verdade)
    for (let i = 0; i < 40; i++) {
      const x = rnd() * W, y = rnd() * H, r = px * (0.4 + rnd() * 1.2);
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(160,196,222,${0.08 + rnd() * 0.08})`);
      g.addColorStop(1, 'rgba(160,196,222,0)');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }

    // ------------------------------------------- as duas casas, debaixo do gelo
    const casa = (s: number): void => {
      const cx = X(0), cy = Y(s);
      const aneis: Array<[number, string]> = [
        [PISTA.aneis[0], css(P.casaDoCurlingAzul, 0.88)],
        [PISTA.aneis[1], 'rgba(250,252,255,0.95)'],
        [PISTA.aneis[2], css(P.casaDoCurlingVermelha, 0.88)],
        [PISTA.aneis[3], 'rgba(250,252,255,1)'],
      ];
      for (const [r, cor] of aneis) {
        c.fillStyle = cor;
        c.beginPath();
        c.arc(cx, cy, r * px, 0, Math.PI * 2);
        c.fill();
      }
      // a borda de cada anel um pouco mais escura (a tinta empoça na beira do traço)
      for (const [r] of aneis) {
        c.strokeStyle = 'rgba(40,60,90,0.22)';
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(cx, cy, r * px, 0, Math.PI * 2);
        c.stroke();
      }
      // o pebble também passa por cima da tinta: ela fica debaixo do gelo
      for (let i = 0; i < 700; i++) {
        const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * PISTA.aneis[0] * px;
        c.fillStyle = `rgba(255,255,255,${0.18 + rnd() * 0.3})`;
        c.fillRect(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 1.4, 1.4);
      }
    };
    casa(PISTA.botao);
    casa(CASA_DE_PERTO);

    // ------------------------------------------- as linhas
    const linhaDeLado = (s: number, grossa: number, cor: string): void => {
      c.fillStyle = cor;
      c.fillRect(X(PISTA.largura / 2), Y(s) - grossa / 2, X(-PISTA.largura / 2) - X(PISTA.largura / 2), grossa);
    };
    const azul = css(P.linhaDoCurling, 0.75);
    // as hog: grossas e vermelhas (a de lá é a que a pedra tem que passar)
    linhaDeLado(PISTA.hog, px * 0.1, css(P.casaDoCurlingVermelha, 0.85));
    linhaDeLado(CASA_DE_PERTO + (PISTA.botao - PISTA.hog), px * 0.1, css(P.casaDoCurlingVermelha, 0.85));
    // os tees e os fundos: finos
    linhaDeLado(PISTA.botao, 2.5, azul);
    linhaDeLado(CASA_DE_PERTO, 2.5, azul);
    linhaDeLado(PISTA.fundo, 2.5, azul);
    linhaDeLado(CASA_DE_PERTO - (PISTA.fundo - PISTA.botao), 2.5, azul);
    // a linha do meio, da largada ao fundo de lá
    c.fillStyle = azul;
    c.fillRect(X(0) - 1, Y(0.2), 2, Y(PISTA.fundo) - Y(0.2));
    // as duas marquinhas do apoio da largada
    c.fillStyle = css(P.linhaDoCurling, 0.4);
    c.fillRect(X(0.5), Y(-0.02), X(-0.5) - X(0.5), 2);

    // ------------------------------------------- o emblema da Cabana, entre as hog
    {
      const s = (PISTA.hog + CASA_DE_PERTO + (PISTA.botao - PISTA.hog)) / 2;
      const cx = X(0), cy = Y(s), r = px * 0.82;
      c.fillStyle = css(P.caixilhoDaCabana, 0.72);
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.85)';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(cx, cy, r - 5, 0, Math.PI * 2);
      c.stroke();
      // o floco de neve no meio
      c.strokeStyle = 'rgba(255,255,255,0.92)';
      c.lineWidth = 3;
      c.lineCap = 'round';
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const ex = Math.cos(a), ey = Math.sin(a);
        const R = r * 0.42;
        c.beginPath();
        c.moveTo(cx, cy);
        c.lineTo(cx + ex * R, cy + ey * R);
        c.stroke();
        for (const t of [0.55, 0.8]) {
          const bx = cx + ex * R * t, by = cy + ey * R * t;
          for (const lado of [-1, 1]) {
            const b = a + lado * 0.7;
            c.beginPath();
            c.moveTo(bx, by);
            c.lineTo(bx + Math.cos(b) * R * 0.25, by + Math.sin(b) * R * 0.25);
            c.stroke();
          }
        }
      }
      // o nome em volta, em arco (de cabeça para cima para quem olha da largada)
      c.fillStyle = 'rgba(255,255,255,0.92)';
      c.font = `bold ${Math.round(px * 0.15)}px sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const arco = (texto: string, meio: number, raio: number, sentido: 1 | -1): void => {
        const passo = 0.19 * sentido;
        const ini = meio - ((texto.length - 1) / 2) * passo;
        for (let i = 0; i < texto.length; i++) {
          const a = ini + i * passo;
          c.save();
          c.translate(cx + Math.cos(a) * raio, cy + Math.sin(a) * raio);
          c.rotate(a + (sentido === 1 ? Math.PI / 2 : -Math.PI / 2));
          c.fillText(texto[i], 0, 0);
          c.restore();
        }
      };
      // o canvas está de cabeça para baixo para quem olha da largada (o `y` cresce para longe): o "de cima" é o de baixo
      arco('CURLING', Math.PI / 2, r * 0.74, -1);
      arco('DA CABANA', -Math.PI / 2, r * 0.74, 1);
    }

    // ------------------------------------------- o gasto: o deslize da largada e as voltas na casa
    c.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const x0 = (rnd() - 0.5) * 0.35, x1 = x0 + (rnd() - 0.5) * 0.2;
      c.strokeStyle = `rgba(255,255,255,${0.12 + rnd() * 0.2})`;
      c.lineWidth = 1 + rnd() * 1.6;
      c.beginPath();
      c.moveTo(X(x0), Y(0.15 + rnd() * 0.3));
      c.lineTo(X(x1), Y(1.2 + rnd() * 2.4));
      c.stroke();
    }
    // a escova da vassoura deixa leques foscos na frente da casa
    for (let i = 0; i < 60; i++) {
      const s = PISTA.hog + rnd() * (PISTA.fundo - PISTA.hog);
      const x = (rnd() - 0.5) * 1.8;
      c.strokeStyle = `rgba(255,255,255,${0.08 + rnd() * 0.12})`;
      c.lineWidth = px * 0.15;
      c.beginPath();
      c.moveTo(X(x - 0.1), Y(s));
      c.lineTo(X(x + 0.1), Y(s + (rnd() - 0.5) * 0.04));
      c.stroke();
    }

    // ------------------------------------------- a geada encostada na borda de neve
    for (const lado of [-1, 1]) {
      const borda = lado < 0 ? 0 : W;
      const g = c.createLinearGradient(borda, 0, borda - lado * px * 0.35, 0);
      g.addColorStop(0, 'rgba(255,255,255,0.85)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(lado < 0 ? 0 : W - px * 0.35, 0, px * 0.35, H);
    }
    for (const [y0, sentido] of [[0, 1], [H, -1]] as const) {
      const g = c.createLinearGradient(0, y0, 0, y0 + sentido * px * 0.3);
      g.addColorStop(0, 'rgba(255,255,255,0.8)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(0, sentido > 0 ? 0 : H - px * 0.3, W, px * 0.3);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  pistaPronta = tex;
  return tex;
}

// ============================================================ o desenho do rio

let rioPronto: THREE.CanvasTexture | null = null;

/**
 * O GELO DO RIO: um azulejo de `lado` metros (a largura do rio) que repete na corrente (`repeat.y`). Nas duas
 * margens a neve acumulada, com a beira ondulada; no meio as estrias do vento (a neve fina varrida em diagonal), as
 * manchas de gelo limpo, mais azuis, e umas trincas compridas. Tudo desenhado três vezes no `y` (em cima, no lugar
 * e embaixo), para atravessar a emenda do azulejo.
 */
export function desenhoDoRio(comprimento: number, lado = 18): THREE.CanvasTexture {
  if (rioPronto) return rioPronto;
  const S = 512;
  const px = S / lado;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const c = canvas.getContext('2d');
  if (c) {
    const rnd = sorteio(2512);
    c.fillStyle = 'rgb(232,241,247)';
    c.fillRect(0, 0, S, S);
    const tres = (desenhar: (dy: number) => void): void => { for (const dy of [-S, 0, S]) desenhar(dy); };

    // as manchas de gelo limpo (mais fundo, mais azul)
    for (let i = 0; i < 22; i++) {
      const x = S * (0.18 + rnd() * 0.64), y = rnd() * S;
      const rx = px * (0.8 + rnd() * 2.6), ry = rx * (1.4 + rnd() * 1.4);
      const a = 0.08 + rnd() * 0.1;
      tres((dy) => {
        c.save();
        c.translate(x, y + dy);
        c.scale(rx / ry, 1);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, ry);
        g.addColorStop(0, `rgba(118,168,204,${a})`);
        g.addColorStop(0.7, `rgba(140,184,214,${a * 0.6})`);
        g.addColorStop(1, 'rgba(150,190,220,0)');
        c.fillStyle = g;
        c.fillRect(-ry, -ry, ry * 2, ry * 2);
        c.restore();
      });
    }
    // as estrias do vento: a neve fininha varrida na diagonal
    c.lineCap = 'round';
    for (let i = 0; i < 160; i++) {
      const x = rnd() * S, y = rnd() * S;
      const comp = px * (0.8 + rnd() * 3.5);
      const ang = -1.1 + (rnd() - 0.5) * 0.25;
      const alfa = 0.12 + rnd() * 0.28;
      const larg = 1.2 + rnd() * 3.5;
      tres((dy) => {
        c.strokeStyle = `rgba(255,255,255,${alfa})`;
        c.lineWidth = larg;
        c.beginPath();
        c.moveTo(x, y + dy);
        c.quadraticCurveTo(x + Math.cos(ang) * comp * 0.5 + 6, y + dy + Math.sin(ang) * comp * 0.5, x + Math.cos(ang) * comp, y + dy + Math.sin(ang) * comp);
        c.stroke();
      });
    }
    // as trincas: uma linha que anda e se bifurca
    const trinca = (x: number, y: number, a: number, comp: number, nivel: number): void => {
      let px0 = x, py0 = y;
      const passos = 8;
      for (let k = 0; k < passos; k++) {
        a += (rnd() - 0.5) * 0.7;
        const nx = px0 + Math.cos(a) * comp / passos, ny = py0 + Math.sin(a) * comp / passos;
        tres((dy) => {
          c.strokeStyle = `rgba(90,130,165,${0.22 - nivel * 0.06})`;
          c.lineWidth = 1.4 - nivel * 0.3;
          c.beginPath();
          c.moveTo(px0, py0 + dy);
          c.lineTo(nx, ny + dy);
          c.stroke();
          c.strokeStyle = 'rgba(255,255,255,0.35)';
          c.lineWidth = 0.8;
          c.beginPath();
          c.moveTo(px0 + 1, py0 + dy + 1);
          c.lineTo(nx + 1, ny + dy + 1);
          c.stroke();
        });
        if (nivel < 2 && rnd() < 0.25) trinca(nx, ny, a + (rnd() < 0.5 ? 0.9 : -0.9), comp * 0.4, nivel + 1);
        px0 = nx;
        py0 = ny;
      }
    };
    for (let i = 0; i < 5; i++) trinca(S * (0.25 + rnd() * 0.5), rnd() * S, rnd() * Math.PI * 2, px * (2 + rnd() * 3), 0);

    // a neve das margens: um degradê com a beira ondulada (as ondas fecham na emenda do azulejo)
    for (const lado0 of [0, 1]) {
      const fundo = S * 0.13;
      for (let k = 0; k < 14; k++) {
        const t = k / 13;
        const ondas = 2 + (k % 3);
        const fase = rnd() * 6.28;
        c.fillStyle = `rgba(255,255,255,${0.13})`;
        c.beginPath();
        const borda = lado0 === 0 ? 0 : S;
        c.moveTo(borda, -2);
        for (let y = -2; y <= S + 2; y += 4) {
          const largura = fundo * (1 - t * 0.85) + Math.sin((y / S) * Math.PI * 2 * ondas + fase) * px * 0.35 * (1 - t * 0.5);
          c.lineTo(lado0 === 0 ? largura : S - largura, y);
        }
        c.lineTo(borda, S + 2);
        c.closePath();
        c.fill();
      }
      // os montinhos de neve soprada encostados na margem
      for (let i = 0; i < 26; i++) {
        const x = lado0 === 0 ? px * (0.3 + rnd() * 2.2) : S - px * (0.3 + rnd() * 2.2);
        const y = rnd() * S;
        const r = px * (0.25 + rnd() * 0.55);
        tres((dy) => {
          const g = c.createRadialGradient(x, y + dy, 0, x, y + dy, r);
          g.addColorStop(0, 'rgba(255,255,255,0.55)');
          g.addColorStop(1, 'rgba(255,255,255,0)');
          c.fillStyle = g;
          c.fillRect(x - r, y + dy - r, r * 2, r * 2);
        });
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, comprimento / lado);
  rioPronto = tex;
  return tex;
}

// ============================================================ as pedras

/** o perfil torneado da pedra, de baixo (o pé que corre no gelo) para cima (o topo abaulado) */
const PERFIL_DA_PEDRA: Array<[number, number]> = [
  [0.0, 0.016], [0.052, 0.015], [0.063, 0.007], [0.068, 0.0], [0.074, 0.003], [0.1, 0.014], [0.126, 0.027],
  [0.142, 0.042], [0.149, 0.054], [0.15, 0.068], [0.147, 0.082], [0.137, 0.095], [0.12, 0.106], [0.095, 0.113],
  [0.068, 0.116], [0.045, 0.118], [0.0, 0.119],
];
/** a altura do topo da pedra (onde a alça se apoia) */
export const ALTURA_DA_PEDRA = 0.119;

function geometriaDaPedra(): THREE.BufferGeometry {
  const geo = new THREE.LatheGeometry(PERFIL_DA_PEDRA.map(([r, y]) => new THREE.Vector2(r, y)), 32);
  // a cor por vértice: o pé que corre (escuro), a faixa de batida (o anel polido do meio) e o granito
  const pos = geo.getAttribute('position');
  const cores = new Float32Array(pos.count * 3);
  const corpo = new THREE.Color(P.pedraDeCurling), faixa = new THREE.Color(P.pedraDeCurlingFaixa), pe = new THREE.Color(P.pedraDeCurlingPe);
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), r = Math.hypot(pos.getX(i), pos.getZ(i));
    const cor = y < 0.009 ? pe : y > 0.046 && y < 0.083 && r > 0.144 ? faixa : corpo;
    cor.toArray(cores, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  // o granito pelo UV do torno (a volta e a altura), esticado para o grão sair miúdo
  const uv = geo.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3.2, uv.getY(i) * 0.9);
  return geo;
}

/** a alça de pescoço de ganso: o pé redondo no topo da pedra e o cabo que sobe e vai para trás (para `−Z`) */
function geometriaDaAlca(): THREE.BufferGeometry {
  const y0 = ALTURA_DA_PEDRA - 0.004;
  const pe = new THREE.CylinderGeometry(0.036, 0.042, 0.026, 16);
  pe.translate(0, y0 + 0.013, 0.012);
  const curva = new THREE.CatmullRomCurve3([
    v(0, y0 + 0.02, 0.03), v(0, y0 + 0.048, 0.012), v(0, y0 + 0.058, -0.03), v(0, y0 + 0.056, -0.09), v(0, y0 + 0.05, -0.125),
  ]);
  const cabo = new THREE.TubeGeometry(curva, 18, 0.0135, 8, false);
  // a ponta arredondada do cabo
  const ponta = new THREE.SphereGeometry(0.0135, 8, 6);
  ponta.translate(0, y0 + 0.05, -0.125);
  for (const g of [pe, cabo, ponta]) {
    g.deleteAttribute('uv');
  }
  return mergeGeometries([pe.toNonIndexed(), cabo.toNonIndexed(), ponta.toNonIndexed()]);
}

/** o disquinho escuro do parafuso, debaixo da alça */
function geometriaDoParafuso(): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(0.05, 0.052, 0.006, 18);
  g.translate(0, ALTURA_DA_PEDRA + 0.001, 0);
  g.deleteAttribute('uv');
  return g;
}

export type TimeDaPedra = 'dupla' | 'cabana';

/**
 * AS PEDRAS DE CURLING, num lote: oito de jogo (quatro de cada time) mais as `extras` que a cena quiser (as da
 * prateleira da cabana são as mesmas oito: a cena só muda o lugar). Três malhas para todas: o corpo de granito, o
 * disquinho do parafuso e a alça na cor do time. A cena posiciona por `por(i, x, z, giro)` no MUNDO e esconde com
 * `esconder(i)`; o lote não sabe nada de regra.
 */
export class PedrasDeCurling {
  readonly group = new THREE.Group();
  private readonly corpo: THREE.InstancedMesh;
  private readonly parafuso: THREE.InstancedMesh;
  private readonly alca: THREE.InstancedMesh;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly p = new THREE.Vector3();
  private readonly um = new THREE.Vector3(1, 1, 1);
  private readonly zero = new THREE.Matrix4().makeScale(0, 0, 0);
  readonly times: TimeDaPedra[];

  constructor(times: readonly TimeDaPedra[]) {
    this.times = [...times];
    const n = times.length;
    this.group.name = 'pedras-de-curling';
    this.group.userData.peca = 'pedras-de-curling';
    this.corpo = new THREE.InstancedMesh(geometriaDaPedra(), toon(0xffffff, { mapa: granito(0.3), corPorVertice: true }), n);
    this.parafuso = new THREE.InstancedMesh(geometriaDoParafuso(), toon(P.parafusoDaAlca), n);
    this.alca = new THREE.InstancedMesh(geometriaDaAlca(), toon(0xffffff), n);
    const cor = new THREE.Color();
    for (let i = 0; i < n; i++) this.alca.setColorAt(i, cor.setHex(times[i] === 'dupla' ? P.alcaDaDupla : P.alcaDaCabana));
    if (this.alca.instanceColor) this.alca.instanceColor.needsUpdate = true;
    for (const l of [this.corpo, this.parafuso, this.alca]) {
      // as pedras andam pela pista inteira: a esfera de um lugar só não vale
      l.frustumCulled = false;
      l.castShadow = true;
      this.group.add(l);
    }
    for (let i = 0; i < n; i++) this.esconder(i);
  }

  get quantas(): number { return this.times.length; }

  /** a pedra `i` no mundo: o pé em `y`, girada `giro` em volta do eixo (a alça aponta para `−Z` no giro zero) */
  por(i: number, x: number, z: number, giro: number, y = 0, tombo = 0): void {
    this.e.set(tombo, giro, 0, 'YXZ');
    this.q.setFromEuler(this.e);
    this.m.compose(this.p.set(x, y, z), this.q, this.um);
    this.corpo.setMatrixAt(i, this.m);
    this.parafuso.setMatrixAt(i, this.m);
    this.alca.setMatrixAt(i, this.m);
    this.sujar();
  }

  esconder(i: number): void {
    this.corpo.setMatrixAt(i, this.zero);
    this.parafuso.setMatrixAt(i, this.zero);
    this.alca.setMatrixAt(i, this.zero);
    this.sujar();
  }

  private sujar(): void {
    this.corpo.instanceMatrix.needsUpdate = true;
    this.parafuso.instanceMatrix.needsUpdate = true;
    this.alca.instanceMatrix.needsUpdate = true;
  }
}

/** uma pedra solta (a do teste de foto, e a que a cena quiser segurar na mão): o mesmo desenho do lote */
export function pedraDeCurling(time: TimeDaPedra): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'pedra-de-curling';
  g.add(new THREE.Mesh(geometriaDaPedra(), toon(0xffffff, { mapa: granito(0.3), corPorVertice: true })));
  g.add(new THREE.Mesh(geometriaDoParafuso(), toon(P.parafusoDaAlca)));
  g.add(new THREE.Mesh(geometriaDaAlca(), toon(time === 'dupla' ? P.alcaDaDupla : P.alcaDaCabana)));
  for (const m of g.children) m.castShadow = true;
  return g;
}

// ============================================================ a vassoura

/**
 * A VASSOURA DE CURLING: o cabo de fibra (com a pegada de borracha em cima e o anel na cor do time), a junta de
 * girar e a cabeça retangular com a escova de tecido. A origem é o MEIO DA ESCOVA, no chão; o cabo sobe inclinado
 * `inclinacao` (rad) para `−Z` (de quem varre, que vai atrás da cabeça). `comprimento` é o cabo.
 */
export function vassouraDeCurling(time: TimeDaPedra = 'dupla', comprimento = 1.22, inclinacao = 0.7): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'vassoura-de-curling';
  const cabo = toon(P.caboDaVassoura);
  const escova = toon(P.escovaDaVassoura);
  const clara = toon(P.escovaDaVassouraClara);
  const anel = toon(time === 'dupla' ? P.alcaDaDupla : P.alcaDaCabana);
  // a cabeça: a base rígida de quina redonda e a escova embaixo, um tico mais larga
  const base = new THREE.Mesh(new RoundedBoxGeometry(0.21, 0.035, 0.07, 2, 0.012), cabo);
  base.position.y = 0.04;
  g.add(base);
  const pano = new THREE.Mesh(new RoundedBoxGeometry(0.225, 0.024, 0.08, 2, 0.01), escova);
  pano.position.y = 0.012;
  g.add(pano);
  // a costura branca em volta do pano
  const costura = new THREE.Mesh(new THREE.BoxGeometry(0.229, 0.006, 0.084), clara);
  costura.position.y = 0.022;
  g.add(costura);
  // a junta de girar: um tambor de lado
  const junta = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.05, 10), clara);
  junta.rotation.z = Math.PI / 2;
  junta.position.y = 0.068;
  g.add(junta);
  // o cabo, inclinado para trás (40°), com a pegada e o anel
  const pivo = new THREE.Group();
  pivo.name = 'cabo-da-vassoura';
  pivo.position.y = 0.068;
  pivo.rotation.x = -inclinacao;
  g.add(pivo);
  const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.0145, 0.0145, comprimento, 10), cabo);
  tubo.position.y = comprimento / 2;
  pivo.add(tubo);
  const pegada = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.24, 10), toon(P.parafusoDaAlca));
  pegada.position.y = comprimento - 0.16;
  pivo.add(pegada);
  const argola = new THREE.Mesh(new THREE.CylinderGeometry(0.0195, 0.0195, 0.05, 10), anel);
  argola.position.y = comprimento * 0.52;
  pivo.add(argola);
  const tampa = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), anel);
  tampa.position.y = comprimento;
  pivo.add(tampa);
  return g;
}

// ============================================================ o apoio da largada

/** O APOIO DA LARGADA (o "hack"): duas sapatas de borracha inclinadas, embutidas no gelo, para o pé empurrar. */
export function apoioDaLargada(): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'apoio-da-largada';
  const borracha = toon(P.apoioDaLargada);
  for (const lado of [-1, 1]) {
    const sapata = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.07, 0.18, 2, 0.02), borracha);
    sapata.position.set(lado * 0.1, 0.022, -0.03);
    sapata.rotation.x = -0.32;
    g.add(sapata);
    // as estrias da borracha, por cima
    for (let k = 0; k < 4; k++) {
      const estria = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.008, 0.012), toon(P.fogaoDeFerroBrilho));
      estria.position.set(lado * 0.1, 0.06 - k * 0.012, -0.075 + k * 0.035);
      estria.rotation.x = -0.32;
      g.add(estria);
    }
  }
  // a placa de base, rente ao gelo
  const placa = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.012, 0.26, 2, 0.005), borracha);
  placa.position.set(0, 0.004, -0.03);
  g.add(placa);
  return g;
}

// ============================================================ o placar

/**
 * O PLACAR DE LOUSA, na margem: a moldura de madeira em dois pés, o telhadinho com neve e a lousa escrita a giz —
 * o nome dos dois times, um quadradinho por end e o total. A cena chama `escrever` quando a partida anda (o canvas
 * é redesenhado e sobe de novo para a placa de vídeo, uma vez por lance). Frente para `+Z`.
 */
export class PlacarDoCurling {
  readonly group = new THREE.Group();
  private readonly canvas = document.createElement('canvas');
  private readonly textura: THREE.CanvasTexture;
  static readonly LARGURA = 1.7;
  static readonly ALTURA = 0.86;

  constructor() {
    const g = this.group;
    g.userData.peca = 'placar-do-curling';
    this.canvas.width = 512;
    this.canvas.height = 260;
    this.textura = new THREE.CanvasTexture(this.canvas);
    this.textura.colorSpace = THREE.SRGBColorSpace;
    this.textura.anisotropy = 4;
    const L = PlacarDoCurling.LARGURA, A = PlacarDoCurling.ALTURA;
    const y0 = 0.82;
    const madeira = toon(P.molduraDoPlacar);
    // os pés
    for (const lado of [-1, 1]) {
      const pe = new THREE.Mesh(new THREE.BoxGeometry(0.09, y0 + A + 0.32, 0.09), madeira);
      pe.position.set(lado * (L / 2 + 0.02), (y0 + A + 0.32) / 2, -0.03);
      g.add(pe);
    }
    // a lousa (a frente é a textura) e a moldura em volta, 2 cm à frente da lousa
    const lousa = new THREE.Mesh(new THREE.PlaneGeometry(L, A), toon(0xffffff, { mapa: this.textura }));
    lousa.name = 'lousa-do-placar';
    lousa.position.set(0, y0 + A / 2, 0.012);
    g.add(lousa);
    const fundo = new THREE.Mesh(new THREE.BoxGeometry(L + 0.04, A + 0.04, 0.03), madeira);
    fundo.position.set(0, y0 + A / 2, -0.008);
    g.add(fundo);
    for (const [w0, h0, x, y] of [
      [L + 0.14, 0.07, 0, y0 + A + 0.035], [L + 0.14, 0.07, 0, y0 - 0.035],
      [0.07, A, -(L / 2 + 0.035), y0 + A / 2], [0.07, A, L / 2 + 0.035, y0 + A / 2],
    ] as const) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(w0, h0, 0.05), madeira);
      r.position.set(x, y, 0.01);
      g.add(r);
    }
    // o telhadinho de duas águas, com neve
    const telha = toon(P.telhaDaCabana);
    const neve = toon(P.neveEmCima);
    for (const lado of [-1, 1]) {
      const agua = new THREE.Mesh(new THREE.BoxGeometry(L + 0.3, 0.035, 0.26), telha);
      agua.position.set(0, y0 + A + 0.2, lado * 0.1);
      agua.rotation.x = lado * 0.55;
      g.add(agua);
      const capa = new THREE.Mesh(new RoundedBoxGeometry(L + 0.26, 0.05, 0.22, 2, 0.02), neve);
      capa.position.set(0, y0 + A + 0.235, lado * 0.105);
      capa.rotation.x = lado * 0.55;
      g.add(capa);
    }
    // o pote de giz pendurado no pé
    const pote = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.09, 10), toon(P.caixilhoDaCabana));
    pote.position.set(L / 2 + 0.02, y0 - 0.12, 0.08);
    g.add(pote);
    const giz = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.08, 6), toon(P.giz));
    giz.position.set(L / 2 + 0.03, y0 - 0.06, 0.08);
    giz.rotation.z = 0.25;
    g.add(giz);
    for (const m of g.children) m.castShadow = true;
    this.escrever({ nos: [], eles: [], end: 0, nomeNos: 'Ari e Renan', nomeEles: 'Cabana' });
  }

  /** escreve o placar inteiro de novo: os pontos de cada end (o que ainda não foi jogado fica em branco) */
  escrever(o: { nos: number[]; eles: number[]; end: number; nomeNos: string; nomeEles: string; ends?: number }): void {
    const c = this.canvas.getContext('2d');
    if (!c) return;
    const W = this.canvas.width, H = this.canvas.height;
    const rnd = sorteio(77 + o.nos.length * 13 + o.eles.length * 7);
    c.fillStyle = css(P.lousaDoPlacar);
    c.fillRect(0, 0, W, H);
    // a lousa nunca é limpa direito: as nuvens de giz apagado
    for (let i = 0; i < 26; i++) {
      const x = rnd() * W, y = rnd() * H, r = 20 + rnd() * 50;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,255,255,${0.03 + rnd() * 0.04})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const giz = css(P.giz, 0.92);
    c.fillStyle = giz;
    c.strokeStyle = giz;
    c.textBaseline = 'middle';
    c.font = 'bold 30px sans-serif';
    c.textAlign = 'center';
    c.fillText('CURLING DA CABANA', W / 2, 30);
    // a grade: os nomes, um quadradinho por end e o total
    const ends = Math.max(o.ends ?? 2, o.nos.length, o.eles.length);
    const x0 = 196, larg = (W - x0 - 86) / ends;
    c.lineWidth = 3;
    c.lineCap = 'round';
    const tremido = (x1: number, y1: number, x2: number, y2: number): void => {
      c.beginPath();
      c.moveTo(x1 + (rnd() - 0.5) * 2, y1 + (rnd() - 0.5) * 2);
      c.lineTo(x2 + (rnd() - 0.5) * 2, y2 + (rnd() - 0.5) * 2);
      c.stroke();
    };
    const linhas = [62, 108, 168, 228];
    for (const y of linhas) tremido(14, y, W - 14, y);
    for (let k = 0; k <= ends; k++) tremido(x0 + k * larg, 62, x0 + k * larg, 228);
    tremido(W - 86, 62, W - 86, 228);
    c.font = 'bold 26px sans-serif';
    c.textAlign = 'center';
    for (let k = 0; k < ends; k++) {
      c.fillStyle = k === o.end ? css(P.alcaDaCabana, 0.95) : giz;
      c.fillText(k < 2 ? `${k + 1}º` : 'extra', x0 + (k + 0.5) * larg, 86);
    }
    c.fillStyle = giz;
    c.fillText('total', W - 43, 86);
    const linha = (nome: string, pts: number[], y: number, cor: number): void => {
      c.textAlign = 'left';
      c.font = 'bold 28px sans-serif';
      // a bolinha na cor da alça
      c.fillStyle = css(cor, 0.95);
      c.beginPath();
      c.arc(30, y, 10, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = giz;
      c.fillText(nome, 48, y);
      c.textAlign = 'center';
      c.font = 'bold 36px sans-serif';
      pts.forEach((p, k) => c.fillText(String(p), x0 + (k + 0.5) * larg, y));
      c.fillText(String(pts.reduce((a, b) => a + b, 0)), W - 43, y);
    };
    linha(o.nomeNos, o.nos, 138, P.alcaDaDupla);
    linha(o.nomeEles, o.eles, 198, P.alcaDaCabana);
    // e o desenho que o Rocco deixou no canto: uma patinha
    c.fillStyle = css(P.giz, 0.55);
    for (const [dx, dy, r] of [[0, 0, 9], [-11, -12, 4], [-3, -16, 4], [6, -15, 4], [12, -9, 4]] as const) {
      c.beginPath();
      c.arc(W - 34 + dx, H - 16 + dy, r, 0, Math.PI * 2);
      c.fill();
    }
    this.textura.needsUpdate = true;
  }
}

// ============================================================ a corda de bandeirinhas

/**
 * A CORDA DE BANDEIRINHAS que fecha o pedaço do rio onde se joga: estacas de madeira com a ponta de neve, a corda
 * caindo entre elas e as bandeirinhas triangulares (vermelho, verde e branco, num lote só). Corre de `x = 0` a
 * `x = comprimento`, na altura do joelho.
 */
export function cordaDeBandeirinhas(comprimento: number, semente = 1): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'corda-de-bandeirinhas';
  const rnd = sorteio(semente * 97 + 5);
  const estacas = Math.max(2, Math.round(comprimento / 2.6) + 1);
  const passo = comprimento / (estacas - 1);
  const ALTO = 0.78;
  const madeira = toon(P.estacaDaCorda);
  const neve = toon(P.neveEmCima);
  for (let i = 0; i < estacas; i++) {
    const x = i * passo;
    const estaca = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, ALTO + 0.05, 7), madeira);
    estaca.position.set(x, (ALTO + 0.05) / 2, 0);
    estaca.rotation.z = (rnd() - 0.5) * 0.06;
    g.add(estaca);
    const chapeu = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), neve);
    chapeu.scale.y = 0.7;
    chapeu.position.set(x, ALTO + 0.045, 0);
    g.add(chapeu);
    // o montinho de neve no pé
    const monte = new THREE.Mesh(new THREE.SphereGeometry(0.16, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), neve);
    monte.scale.y = 0.4;
    monte.position.set(x, 0, 0);
    g.add(monte);
  }
  // a corda, caindo entre as estacas
  const pontos: THREE.Vector3[] = [];
  const bandeiras: Array<{ p: THREE.Vector3; cor: number }> = [];
  const cores = [P.bandeirinhaDaCordaVermelha, P.bandeirinhaDaCordaVerde, P.bandeirinhaDaCordaBranca];
  let k = 0;
  for (let i = 0; i < estacas - 1; i++) {
    const n = 12;
    for (let j = i === 0 ? 0 : 1; j <= n; j++) {
      const t = j / n;
      pontos.push(v(i * passo + t * passo, ALTO - 0.03 - Math.sin(Math.PI * t) * 0.16, 0));
    }
    for (let j = 1; j < 6; j++) {
      const t = j / 6;
      bandeiras.push({ p: v(i * passo + t * passo, ALTO - 0.03 - Math.sin(Math.PI * t) * 0.16, 0), cor: cores[k++ % 3] });
    }
  }
  const corda = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos), pontos.length * 2, 0.008, 5, false), toon(P.cordaDaPista));
  g.add(corda);
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.07, 0, 0, 0.07, 0, 0, 0, -0.15, 0]), 3));
  tri.computeVertexNormals();
  const lote = new THREE.InstancedMesh(tri, toon(0xffffff, { doubleSide: true }), bandeiras.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), um = new THREE.Vector3(1, 1, 1), cor = new THREE.Color();
  bandeiras.forEach((b, i) => {
    e.set((rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.4, 0);
    m.compose(b.p, q.setFromEuler(e), um);
    lote.setMatrixAt(i, m);
    lote.setColorAt(i, cor.setHex(b.cor));
  });
  lote.name = 'bandeirinhas';
  g.add(lote);
  return g;
}

/** a plaquinha de "GELO FINO" na estaca (frente para `+Z`) */
export function placaDeGeloFino(): THREE.Group {
  const g = new THREE.Group();
  g.userData.peca = 'placa-de-gelo-fino';
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const c = canvas.getContext('2d');
  if (c) {
    c.fillStyle = css(P.placaDeGeloFino);
    c.fillRect(0, 0, 256, 160);
    c.strokeStyle = '#2b2a30';
    c.lineWidth = 10;
    c.strokeRect(8, 8, 240, 144);
    c.fillStyle = '#2b2a30';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'bold 40px sans-serif';
    c.fillText('GELO FINO', 128, 58);
    c.font = 'bold 24px sans-serif';
    c.fillText('só até a corda!', 128, 108);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const estaca = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.2, 7), toon(P.estacaDaCorda));
  estaca.position.y = 0.6;
  g.add(estaca);
  const costas = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.38, 0.025), toon(P.estacaDaCorda));
  costas.position.set(0, 1.08, 0.03);
  g.add(costas);
  const frente = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.34), toon(0xffffff, { mapa: tex }));
  frente.position.set(0, 1.08, 0.044);
  g.add(frente);
  const neve = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.05, 0.08, 2, 0.02), toon(P.neveEmCima));
  neve.position.set(0, 1.285, 0.03);
  g.add(neve);
  return g;
}
