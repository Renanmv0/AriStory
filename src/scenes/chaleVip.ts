import type { SceneDef } from '../core/types';
import { PALETTE as P } from '../palette';
import { CameraDePerto, relogio } from '../eventos/aeroporto/ajudantes';
import { CENA_DO_VIP } from '../eventos/chales/acesso';
import { dentroDoVip, maisRaros, pisoDoSalao } from '../eventos/chales/dentroDoVip';
import { CENA_DOS_CHALES } from '../eventos/ViagemDosBebitos';
import { Redomas, SALAO as S, SalaDoFogo, Vitrola, assentarOSalao, banhoDoVip, camaDoVip, cantoDeLer, cascaDoSalao, cozinhaDoVip } from '../world/chales/chaleVipPorDentro';
import { CLOSET, ClosetDoVip } from '../world/chales/guardaRoupas';
import { assoalhoDeMadeira } from '../world/texturasDeChao';

/**
 * O CHALÉ VIP POR DENTRO (`docs/CHALES.md`): um salão só, mais espaçoso que os chalezinhos, com a cachoeira no janelão. As
 * peças e as medidas moram em `world/chales/chaleVipPorDentro.ts`, e o que se faz lá em `eventos/chales/dentroDoVip.ts`.
 */
export const chaleVip: SceneDef = {
  id: CENA_DO_VIP,
  name: 'O Chalé VIP',
  subtitle: 'a chave era de verdade',
  musica: () => 'chales',
  ambient: { sky: 0xe6d8c4, indoor: true, sunColor: 0xffe9c6, sunIntensity: 1.05, ambientColor: 0xfdf0de, ambientIntensity: 1.35, sunDir: [9, 15, 11] },
  spawn: { x: S.porta.x, z: S.fundo - 1.2, facing: Math.PI },
  entries: { porta: { x: S.porta.x, z: S.fundo - 1.2, facing: Math.PI } },
  build(w) {
    const g = w.game, X = S.meia, Z = S.fundo;
    w.ground({ width: X * 2 + 0.3, depth: Z * 2 + 0.3, color: P.chaleTabuaClara, textura: assoalhoDeMadeira() }); w.setBounds(-X + 0.2, -Z + 0.2, X - 0.05, Z - 0.05);
    w.add(cascaDoSalao()); w.add(cozinhaDoVip()); w.add(camaDoVip()); w.add(cantoDeLer()); w.add(banhoDoVip()); for (const o of assentarOSalao()) w.add(o);
    const fogo = new SalaDoFogo(), redomas = new Redomas(maisRaros(g)), vitrola = new Vitrola(); w.add(fogo.group); w.add(redomas.group); w.add(vitrola.group);
    w.onUpdate((dt) => { fogo.update(dt); redomas.update(dt); vitrola.update(dt); });

    const closet = new ClosetDoVip(); closet.group.position.set(S.closet.x, 0, S.closet.z); closet.group.rotation.y = Math.PI / 2; w.add(closet.group);

    // ---- os colisores
    w.blockBox(0, -Z - 0.1, X, 0.2); w.blockBox(-X - 0.1, 0, 0.2, Z); w.blockBox(X + 0.1, 0, 0.12, Z); w.blockBox(0, Z + 0.1, X, 0.12);
    w.blockBox(-5.0, -Z + 0.36, 1.85, 0.36); w.blockBox(S.ilha.x, S.ilha.z + 0.06, 1.15, 0.5); for (const s of [-0.55, 0.55]) w.blockCircle(S.ilha.x + s, S.ilha.z + 0.86, 0.17);
    for (const [x, z] of S.redomas) w.blockCircle(x, z, 0.34); w.blockCircle(2.45, -4.85, 0.3);
    w.blockBox(S.cama.x, S.cama.z + 0.33, 1.25, 1.53); for (const s of [-1, 1]) w.blockBox(S.cama.x + s * 1.55, S.cama.z - 0.98, 0.25, 0.24);
    const F = S.fogo; w.blockCircle(F.x, F.z, 0.72); w.blockCircle(F.x + 0.35, F.z - 1.28, 0.3); for (let i = 0; i <= 12; i++) { const a = Math.PI * 1.25 + (i / 12 - 0.5) * 2.55; w.blockCircle(F.x + Math.sin(a) * (F.sofa + 0.02), F.z + Math.cos(a) * (F.sofa + 0.02), 0.42); }
    w.blockBox(S.vitrola.x, S.vitrola.z, 0.26, 1.16); w.blockCircle(S.poltrona.x, S.poltrona.z, 0.56); w.blockCircle(S.poltrona.x + Math.sin(S.poltrona.giro) * 0.92, S.poltrona.z + Math.cos(S.poltrona.giro) * 0.92, 0.3); w.blockCircle(-6.35, 4.55, 0.25); w.blockCircle(-6.3, 3.1, 0.2); w.blockCircle(-6.5, 2.22, 0.28); w.blockBox(S.closet.x, S.closet.z, CLOSET.fundo / 2 + 0.03, CLOSET.meia + 0.03);
    w.blockBox(5.62, Z - 3.98, 1.32, 0.14); w.blockBox(S.banho.x, S.banho.z, 1.05, 0.62, -0.35); w.blockCircle(6.35, 4.55, 0.25); w.blockCircle(6.45, 0.95, 0.3);

    let armou = false; w.onUpdate(() => { if (!armou) { armou = true; g.relevo(pisoDoSalao); } });
    const t = relogio(w), cam = new CameraDePerto(g, t); dentroDoVip(w, { cam, t, vitrola, closet });
    w.door({ x: S.porta.x, z: Z - 0.35, radius: 0.95, to: CENA_DOS_CHALES, entry: 'vip', label: 'Sair para o deque', icon: '🚪' });
  },
};
