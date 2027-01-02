import type { WorldBuilder } from '../../world/WorldBuilder';
import { colisoresDoEstacionamento } from '../../world/chales/estacionamentoDeTerra';
import { RODA } from '../../world/chales/cantinhos';
import { TRONCOS_CAIDOS } from '../../world/chales/floresta';
import { BARRANCO, CASA, CHALES, EIXO_DA_BARRAGEM, EIXO_DA_PONTE, LIMITES, LUGARES, PEDRAS_DE_PULAR, PONTE, RODA_DA_SORTE, RODA_DA_VOVO, S, VIP, daVovo, doRio, doVip, naAgua, noRio, noVovo, pisoEm } from '../../world/chales/planta';
import { RECEPCAO, naRecepcao } from '../../world/chales/recepcao';
import { LAMPIOES } from '../../world/chales/trilhas';
import { PESQUEIRO, TOPO_DO_PESQUEIRO, noPesqueiro } from '../../world/chales/pesqueiro';
import { POCO, doPocoDaSubida } from '../../world/chales/pocoDaSubidaPlanta';
import { CAIS } from '../../world/chales/travessias';

/**
 * ONDE SE ANDA nos chalés. O rio é uma CORRENTE de caixas pelas duas beiras (o pé chega na água, e não entra), aberta
 * só na ponte, nas pedras de pular e no cais — cada um com o seu guarda-corpo. O resto é o de sempre: a casa grande
 * são as duas pernas, o chalé é uma caixa com a varandinha, a árvore é um círculo.
 */

/** o quadro da ponte: quanto ao longo (`a`) e quanto de lado (`b`) */
const naPonte = (x: number, z: number): { a: number; b: number } => { const dx = x - EIXO_DA_PONTE.x, dz = z - EIXO_DA_PONTE.z; return { a: dx * EIXO_DA_PONTE.ux + dz * EIXO_DA_PONTE.uz, b: -dx * EIXO_DA_PONTE.uz + dz * EIXO_DA_PONTE.ux }; };
const noCais = (x: number, z: number): { a: number; b: number } => { const dx = x - CAIS.x, dz = z - CAIS.z; return { a: dx * CAIS.ux + dz * CAIS.uz, b: -dx * CAIS.uz + dz * CAIS.ux }; };

/** o quadro do pesqueiro (`a` da água para a terra) */
const noTablado = (x: number, z: number): { a: number; b: number } => { const Q = PESQUEIRO, dx = x - Q.x, dz = z - Q.z; return { a: dx * Q.ux + dz * Q.uz, b: -dx * Q.uz + dz * Q.ux }; };

/** a altura em que se pisa: a da planta, o cais e o pesqueiro */
export function pisoDosChales(x: number, z: number): number {
  const c = noCais(x, z);
  if (Math.abs(c.b) < CAIS.largura / 2 + 0.05 && c.a > CAIS.dentro - 0.1 && c.a < CAIS.fora + 0.15) return 0.035;
  const q = noTablado(x, z), Q = PESQUEIRO;
  if (Math.abs(q.b) < Q.largura / 2 + 0.05 && q.a > Q.dentro - 0.1 && q.a < Q.fora + 0.12) return TOPO_DO_PESQUEIRO;
  return pisoEm(x, z);
}

/** do lado de lá não há roda d'água, nem o deque dela: pisa-se na grama */
export function pisoDoAvesso(x: number, z: number): number { const D = RODA_DA_SORTE.deque, dentro = (a: number, b: number): boolean => a > D.x0 - 0.15 && a < D.x1 + 0.15 && b > D.z0 - 0.15 && b < D.z1 + 0.15; return dentro(x, z) || dentro(...noVovo(x, z)) ? 0 : pisoDosChales(x, z); }

/** a caixa comprida de (x0, z0) a (x1, z1) */
function muro(w: WorldBuilder, x0: number, z0: number, x1: number, z1: number, meia = 0.12): void { w.blockBox((x0 + x1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0) / 2, meia, Math.atan2(z1 - z0, x1 - x0)); }
const daPonte = (a: number, b: number): [number, number] => [EIXO_DA_PONTE.x + EIXO_DA_PONTE.ux * a - EIXO_DA_PONTE.uz * b, EIXO_DA_PONTE.z + EIXO_DA_PONTE.uz * a + EIXO_DA_PONTE.ux * b];
const doCais = (a: number, b: number): [number, number] => [CAIS.x + CAIS.ux * a - CAIS.uz * b, CAIS.z + CAIS.uz * a + CAIS.ux * b];

export function colisoresDosChales(w: WorldBuilder, troncos: ReadonlyArray<readonly [number, number, number]>, semRodas = false): void {
  // ---- a beira do rio, dos dois lados
  const L = PONTE.largura / 2, passo = 0.9;
  for (const lado of [1, -1] as const) for (let s = S.cachoeira - 2; noRio(s).z < 38; s += passo) {
    const p = noRio(s), l = lado * (p.meia - 0.95), x = p.x + p.nx * l, z = p.z + p.nz * l, beira = naAgua(s, lado * (p.meia - 0.2)), q = naPonte(beira.x, beira.z), c = noCais(beira.x, beira.z);
    if (Math.abs(q.b) < L + 0.35 && Math.abs(q.a) < PONTE.meia + 1) continue; // a boca da ponte
    if (Math.abs(s - S.pedras) < 1.05) continue; // a das pedras
    if (Math.abs(c.b) < CAIS.largura / 2 + 0.3 && c.a > 0) continue; // a do cais
    const f = noTablado(beira.x, beira.z); if (Math.abs(f.b) < PESQUEIRO.largura / 2 + 0.25 && f.a > 0) continue; // e a do pesqueiro
    w.blockBox(x, z, passo * 0.62 + 0.1, 0.62, Math.atan2(p.tz, p.tx));
  }
  // ---- a ponte: os dois guarda-corpos de ponta a ponta
  for (const b of [-1, 1]) { muro(w, ...daPonte(-PONTE.meia - 0.1, b * (L + 0.02)), ...daPonte(PONTE.meia + 0.1, b * (L + 0.02)), 0.1); }
  // ---- as pedras de pular: uma cerquinha invisível de cada lado do zigue-zague
  const pedras = PEDRAS_DE_PULAR.map(([s, l]) => ({ s, l }));
  for (const d of [-1, 1]) for (let i = 0; i < pedras.length - 1; i++) { const a = naAgua(pedras[i].s + d * 0.98, pedras[i].l), b = naAgua(pedras[i + 1].s + d * 0.98, pedras[i + 1].l); muro(w, a.x, a.z, b.x, b.z, 0.16); }
  // ---- o cais: os lados por cima d'água e a ponta
  const M = CAIS.largura / 2, beira = noRio(CAIS.s).meia + 0.4;
  for (const b of [-1, 1]) muro(w, ...doCais(CAIS.dentro, b * M), ...doCais(beira + 0.7, b * M), 0.1);
  muro(w, ...doCais(CAIS.dentro - 0.02, -M), ...doCais(CAIS.dentro - 0.02, M), 0.1);
  muro(w, ...doCais(CAIS.fora - 1.7, -M - 0.5), ...doCais(CAIS.fora + 1.0, -M - 0.5), 0.3); // o cavalete das boias
  // ---- o pesqueiro: os lados, a ponta (as almofadas), e o cavalete das varas na terra
  const Tb = PESQUEIRO, fm = Tb.largura / 2, terra = Tb.fora - Tb.dentro; for (const b of [-1, 1]) muro(w, ...noPesqueiro(0, b * fm), ...noPesqueiro(2.75, b * fm), 0.1);
  muro(w, ...noPesqueiro(0.42, -fm), ...noPesqueiro(0.42, fm), 0.3); muro(w, ...noPesqueiro(terra - 1.2, fm + 0.28), ...noPesqueiro(terra + 0.3, fm + 0.28), 0.14); w.blockCircle(...noPesqueiro(terra - 0.35, -(fm + 0.12)), 0.12);
  // ---- a barragem atravessada, e a casa grande: uma perna em cada margem
  const e = EIXO_DA_BARRAGEM; muro(w, e.x - e.ux * (e.meia + 1.7), e.z - e.uz * (e.meia + 1.7), e.x + e.ux * (e.meia + 1.7), e.z + e.uz * (e.meia + 1.7), 1.3);
  for (const s of [-1, 1]) w.blockBox(CASA.x + s * (CASA.dentro + CASA.fora) / 2, CASA.z, (CASA.fora - CASA.dentro) / 2 + 0.05, CASA.fundo + 0.05);
  w.blockBox(CASA.x + CASA.fora + 0.35, CASA.z + 0.05, 0.35, 0.95); // a lenha encostada
  // atrás da perna da esquerda ninguém passa (a casa taparia os dois)
  muro(w, CASA.x - CASA.fora, CASA.z - CASA.fundo, -15.4, -27.8, 0.5);
  // ---- os chalezinhos, os troncos e o que mais fura o chão
  for (const c of CHALES) w.blockBox(c.x + Math.sin(c.giro) * 0.2, c.z + Math.cos(c.giro) * 0.2, 2.72, 3.3, -c.giro);
  // ---- o Chalé VIP: o "A" até a ponta do beiral, a ala, a beira do deque (só a escadinha sobe), o sofá, o fogo e a banheira
  const V = VIP, caixaDoVip = (x0: number, z0: number, x1: number, z1: number): void => { const [x, z] = doVip((x0 + x1) / 2, (z0 + z1) / 2); w.blockBox(x, z, (x1 - x0) / 2, (z1 - z0) / 2, -V.giro); }, beiraDoVip = (x0: number, z0: number, x1: number, z1: number): void => muro(w, ...doVip(x0, z0), ...doVip(x1, z1), 0.1);
  caixaDoVip(-V.meia, V.fundo, V.meia, V.frente + 0.1); caixaDoVip(V.ala.x0, V.ala.z0, V.ala.x1, V.ala.z1 + 0.1); for (const s of [-1, 1]) caixaDoVip(s > 0 ? 2.75 : -V.meia, V.frente, s > 0 ? V.meia : -2.75, V.beiral + 0.1);
  const [da, db] = V.deques, E = V.escada; beiraDoVip(da[0], da[1], da[0], da[3]); beiraDoVip(da[0], da[3], E.x - E.meia, da[3]); beiraDoVip(E.x + E.meia, da[3], da[2], da[3]); beiraDoVip(da[2], da[3], da[2], db[3]); beiraDoVip(da[2], db[3], db[2], db[3]); beiraDoVip(db[2], db[3], db[2], db[1]); for (const s of [-1, 1]) beiraDoVip(E.x + s * E.meia, da[3], E.x + s * E.meia, da[3] + E.fundo);
  caixaDoVip(V.sofa.x - 1.2, V.sofa.z - 0.5, V.sofa.x + 1.2, V.sofa.z + 0.4); caixaDoVip(V.fogo.x - 0.86, V.fogo.z - 0.4, V.fogo.x + 0.86, V.fogo.z + 0.4); caixaDoVip(V.banheira.x - V.banheira.meia - 0.6, V.banheira.z - V.banheira.meia, V.banheira.x + V.banheira.meia, V.banheira.z + V.banheira.meia); caixaDoVip(2.1, 5.95, 3.0, 6.4);
  for (const [x, z, r] of troncos) w.blockCircle(x, z, r);
  for (const [x, z, giro, comp, r] of TRONCOS_CAIDOS) w.blockBox(x, z, comp / 2, r, -giro);
  for (const [x, z] of LAMPIOES) w.blockCircle(x, z, 0.16);
  colisoresDoEstacionamento(w, (x0, z0, x1, z1, meia) => muro(w, x0, z0, x1, z1, meia));
  // ---- o pé da Cachoeira Acima: o limite de sempre vira parede, aberta só no largo dele; o morrinho, a pedra e a tabuinha
  const Z = LIMITES.z1 + 0.54, B = POCO; muro(w, LIMITES.x0 - 1, Z, B.x0, Z); muro(w, B.x0, Z, B.x0, B.z1 + 0.6); muro(w, 8.4, Z, LIMITES.x1 + 1, Z);
  const [mx, mz] = doPocoDaSubida(-0.3, -4.2); w.blockBox(mx, mz, 4.05, 5.1, -B.giro); { const c = Math.cos(B.pedra.giro), s = Math.sin(B.pedra.giro); w.blockBox(B.pedra.x, B.pedra.z, 0.95, 0.42, -B.pedra.giro); w.blockCircle(B.pedra.x + c * 1.42 + s * 0.42, B.pedra.z - s * 1.42 + c * 0.42, 0.45); }
  // ---- os cantinhos
  const P = LUGARES.portico; for (const s of [-1, 1]) w.blockCircle(P.x, P.z + s * 2.35, 0.55);
  const Re = naRecepcao(0, 0, -0.2); w.blockBox(Re.x, Re.z, RECEPCAO.meia + 0.08, 0.55, -RECEPCAO.giro); // (o balcão e o caixote de trás)
  const F = LUGARES.fogueira; w.blockCircle(F.x, F.z, 0.62); for (const [x, z, giro, comp] of RODA) w.blockBox(F.x + x, F.z + z, comp / 2, 0.24, -giro); w.blockCircle(F.x + 1.75, F.z + 1.55, 0.28);
  const Mu = LUGARES.mural; w.blockBox(Mu.x, Mu.z, 2.55, 0.42, -Mu.giro);
  w.blockCircle(LUGARES.ofuro.x, LUGARES.ofuro.z, 1.3);
  { const L = LUGARES.lotado, c = Math.cos(L.giro), s = Math.sin(L.giro); w.blockBox(L.x, L.z, 1.24, 0.8, -L.giro); w.blockCircle(L.x + c * 1.98 + s * 0.35, L.z - s * 1.98 + c * 0.35, 0.16); } // (a tina do Ofurô Lotado e o poste da plaquinha)
  w.blockBox(LUGARES.rede.x, LUGARES.rede.z, 1.75, 0.55, -LUGARES.rede.giro);
  // ---- a roda d'água: a beira do deque com a corda, o castor de madeira, o poste do caracol, o ninho e o lampião
  // (e a da vovó, a mesma máquina noutro trecho do rio)
  const D = RODA_DA_SORTE; if (!semRodas) for (const [no, giro] of [[(x: number, z: number): [number, number] => [x, z], 0], [daVovo, RODA_DA_VOVO.giro]] as const) {
    const caixa = (x: number, z: number, a: number, b: number): void => w.blockBox(...no(x, z), a, b, -giro), bola = (x: number, z: number, r: number): void => w.blockCircle(...no(x, z), r);
    caixa(D.deque.x0 + 0.05, -5.0, 0.2, 1.55); bola(D.totem.x, D.totem.z, 0.5); bola(D.poste.x, D.poste.z, 0.55); bola(D.ninho.x, D.ninho.z, 0.34); bola(D.deque.x1 - 0.12, D.deque.z0 + 0.12, 0.14); caixa(3.52, -5.2, 0.22, 0.75); caixa(D.deque.x1 - 1.0, D.deque.z0 + 0.14, 0.7, 0.16);
  }
  const Q = LUGARES.roendo; w.blockCircle(Q.x, Q.z, 0.42); if (semRodas) return; // (na Villa Koisa a árvore é a de xícaras: não há tocos nem tronco caído em volta)
  w.blockCircle(Q.x + 1.9, Q.z - 1.35, 0.36); w.blockCircle(Q.x - 1.7, Q.z + 1.75, 0.32); muro(w, Q.x + 2.3, Q.z, Q.x + 3.5, Q.z + 1.9, 0.2);
}
void BARRANCO; void doRio;
