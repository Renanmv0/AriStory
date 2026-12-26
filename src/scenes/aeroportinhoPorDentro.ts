import type { SceneDef } from '../core/types';
import { caixote } from '../world/props';
import { CameraDePerto, relogio } from '../eventos/aeroporto/ajudantes';
import { MalasNaMao } from '../eventos/aeroporto/malasNaMao';
import { montarASalinha } from '../eventos/aeroportinho/naSalinha';
import { CENA_DA_SALINHA } from '../eventos/ViagemDosBebitos';
import { PALETTE as P } from '../palette';
import { ladrilhoHidraulico } from '../world/aeroportinho/estacao';
import { Alfandega, CafeDaSalinha, cascaDaSalinha, esperaDaSalinha, livroDeVisitas, quadroDeVoosDaSalinha, SALINHA as M } from '../world/aeroportinho/salinha';
import { fundir } from '../world/fundir';
import { claridadeDaJanela, relogioDeParede, sombrasDeContato } from '../world/furniture';
import { jiboiaEmVaso } from '../world/moveisDaCasa';

/**
 * O AEROPORTINHO POR DENTRO: o terminal inteiro numa sala (a alfândega, a espera, o café) e um funcionário só, que jura que são
 * vários primos. As peças moram em `world/aeroportinho/salinha.ts` e as conversas em `eventos/aeroportinho/naSalinha.ts`.
 */
export const aeroportinhoPorDentro: SceneDef = {
  id: CENA_DA_SALINHA,
  name: 'O terminal',
  subtitle: 'é este cômodo',
  musica: () => 'aeroportinho',
  ambient: { sky: 0xdfe6d2, indoor: true, sunColor: 0xffedcd, sunIntensity: 1.15, ambientColor: 0xf7f0e4, ambientIntensity: 1.32, sunDir: [9, 15, 11] },
  spawn: { x: M.portas[0], z: M.fundo - 0.9, facing: Math.PI },
  entries: { 'da-pista': { x: M.portas[0], z: M.fundo - 0.9, facing: Math.PI }, 'da-rua': { x: M.portas[1], z: M.fundo - 0.9, facing: Math.PI } },
  build(w) {
    const g = w.game, X = M.meia, Z = M.fundo; w.ground({ width: X * 2 + 0.36, depth: Z * 2 + 0.36, color: 0xffffff, textura: ladrilhoHidraulico() }); w.setBounds(-X + 0.2, -Z + 0.2, X - 0.05, Z - 0.05);
    const alfandega = new Alfandega(), cafe = new CafeDaSalinha(); w.add(cascaDaSalinha()); w.add(alfandega.group); w.add(cafe.group); w.add(esperaDaSalinha()); w.add(quadroDeVoosDaSalinha()); w.add(w.place(livroDeVisitas(), M.livro.x, 0, M.livro.z, -0.5));
    for (const [q, lado, cor] of [[M.dele, 1, P.wood], [M.noCafe, -1, P.casinhaRosa]] as const) { w.add(fundir(w.place(caixote(0.56, M.caixote.alto, cor), q.x, 0, q.z, lado * 0.06))); w.blockBox(q.x, q.z, 0.28, 0.28); }
    w.add(w.place(relogioDeParede(0.24), -X + 0.05, 2.1, 0.25, Math.PI / 2)); w.add(w.place(jiboiaEmVaso(0.95, P.casinhaRosa), -1.5, 0, -Z + 0.42)); w.add(w.place(jiboiaEmVaso(0.8, P.casinhaAzul), -X + 0.42, 0, 2.45));
    w.add(w.place(claridadeDaJanela(1.9, 1.05, 1.82), 0, 0, -Z + 0.05)); w.add(w.place(claridadeDaJanela(1.1, 1.05, 1.65), -X + 0.05, 0, 1.35, Math.PI / 2));
    // ---- os colisores
    w.blockBox(0, -Z - 0.1, X, 0.2); w.blockBox(-X - 0.1, 0, 0.2, Z); w.blockBox(X + 0.1, 0, 0.12, Z); w.blockBox(0, Z + 0.1, X, 0.12);
    const A = M.alfandega, C = M.cafe, S = M.sofa; w.blockBox(A.x, A.z, A.l / 2 + 0.07, A.f / 2 + 0.07); w.blockBox(C.x, C.z, C.l / 2 + 0.06, C.f / 2 + 0.06); w.blockBox(M.fogao.x, M.fogao.z, 1.0, 0.45); w.blockBox(S.x, S.z, 1.16, 0.42); w.blockCircle(0, -0.95, 0.42); w.blockCircle(-1.5, -Z + 0.42, 0.28); w.blockCircle(-X + 0.42, 2.45, 0.26); w.blockCircle(M.livro.x, M.livro.z, 0.28); w.blockBox(M.achados.x, M.achados.z, 0.36, 0.5);
    w.add(sombrasDeContato([{ x: A.x, y: 0.02, z: A.z, largura: 2.3, fundura: 1.2, giro: 0 }, { x: C.x, y: 0.02, z: C.z, largura: 3.8, fundura: 1.2, giro: 0 }, { x: S.x, y: 0.02, z: S.z, largura: 2.8, fundura: 1.2, giro: 0 }, { x: M.achados.x, y: 0.02, z: M.achados.z, largura: 0.95, fundura: 1.3, giro: 0 }, { x: M.fogao.x, y: 0.02, z: M.fogao.z, largura: 2.4, fundura: 1.3, giro: 0 }], 0.4));
    const t = relogio(w), cam = new CameraDePerto(g, t); new MalasNaMao(w); montarASalinha(w, { t, cam, alfandega });
    w.onUpdate((dt) => { alfandega.update(dt); cafe.update(dt); });
  },
};
