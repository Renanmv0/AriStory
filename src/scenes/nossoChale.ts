import type { SceneDef } from '../core/types';
import { CameraDePerto, relogio } from '../eventos/aeroporto/ajudantes';
import { CENA_DO_NOSSO_CHALE } from '../eventos/chales/acesso';
import { dentroDoNossoChale } from '../eventos/chales/dentroDoNossoChale';
import { CENA_DOS_CHALES } from '../eventos/ViagemDosBebitos';
import { PALETTE as P } from '../palette';
import { Fogareiro, RANCHO as S, camaDoRancho, cantinhosDoRancho, cascaDoRancho, sofazinho } from '../world/chales/nossoChalePorDentro';
import { ARMARIO, ArmarioDoRancho } from '../world/chales/guardaRoupas';
import { assoalhoDeMadeira } from '../world/texturasDeChao';

/**
 * O CHALÉ DO CORAÇÃO POR DENTRO (`docs/CHALES.md`), o dos dois: um cômodo só, menor que o VIP. Só se entra com a chave que o Seu
 * Aquino dá na casa grande. As peças moram em `world/chales/nossoChalePorDentro.ts`, e o que se faz lá em
 * `eventos/chales/dentroDoNossoChale.ts`.
 */
export const nossoChale: SceneDef = {
  id: CENA_DO_NOSSO_CHALE,
  name: 'O chalé do coração',
  subtitle: 'o nosso',
  musica: () => 'chales',
  ambient: { sky: 0xeadcc8, indoor: true, sunColor: 0xffe9c6, sunIntensity: 1.05, ambientColor: 0xfdf0de, ambientIntensity: 1.35, sunDir: [9, 15, 11] },
  spawn: { x: S.porta.x, z: S.fundo - 0.9, facing: Math.PI },
  entries: { porta: { x: S.porta.x, z: S.fundo - 0.9, facing: Math.PI } },
  build(w) {
    const g = w.game, X = S.meia, Z = S.fundo;
    w.ground({ width: X * 2 + 0.24, depth: Z * 2 + 0.24, color: P.chaleTabuaClara, textura: assoalhoDeMadeira() }); w.setBounds(-X + 0.15, -Z + 0.15, X - 0.05, Z - 0.05);
    const fogareiro = new Fogareiro(); w.add(cascaDoRancho()); w.add(camaDoRancho()); w.add(fogareiro.group); for (const o of sofazinho()) w.add(o); w.add(cantinhosDoRancho()); w.onUpdate((dt) => fogareiro.update(dt));
    const armario = new ArmarioDoRancho(); armario.group.position.set(S.armario.x, 0, S.armario.z); w.add(armario.group);

    // ---- os colisores (o giro da caixa tem o sinal contrário ao da peça)
    w.blockBox(0, -Z - 0.1, X, 0.2); w.blockBox(-X - 0.1, 0, 0.2, Z); w.blockBox(X + 0.09, 0, 0.1, Z); w.blockBox(0, Z + 0.09, X, 0.1);
    w.blockBox(S.cama.x, S.cama.z, 1.06, 1.24); w.blockCircle(S.cama.x - 1.36, S.cama.z - 0.9, 0.24); w.blockBox(S.fogareiro.x, S.fogareiro.z + 0.02, 0.72, 0.58); w.blockBox(S.sofa.x, S.sofa.z, 0.86, 0.44, -S.sofa.giro); w.blockCircle(S.sofa.x + 1.35, S.sofa.z + 0.85, 0.3);
    w.blockBox(-X + 0.35, (S.cozinha.z0 + S.cozinha.z1) / 2, 0.34, 1.16); w.blockCircle(S.mesa.x, S.mesa.z, 0.6); for (const s of [-1, 1]) w.blockCircle(S.mesa.x + s * 0.92, S.mesa.z - s * 0.12, 0.26); w.blockCircle(S.livro.x, S.livro.z, 0.26); w.blockBox(0.55, -1.35, 0.34, 0.17); w.blockBox(S.armario.x + 0.04, S.armario.z, ARMARIO.meia + 0.06, ARMARIO.fundo / 2 + 0.04); w.blockBox(S.armario.x - 0.78, S.armario.z + 0.6, 0.14, 0.34); w.blockCircle(3.45, 2.95, 0.24);

    const t = relogio(w), cam = new CameraDePerto(g, t); dentroDoNossoChale(w, { cam, t, armario });
    w.door({ x: S.porta.x, z: Z - 0.3, radius: 0.85, to: CENA_DOS_CHALES, entry: 'nosso-chale', label: 'Sair do chalé', icon: '🚪' });
  },
};
