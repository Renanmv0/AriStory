import type { SceneDef } from '../core/types';
import { Vento } from '../core/shaders';
import { Aquino } from '../entities/bichos/chales/Aquino';
import { CameraDePerto, relogio } from '../eventos/aeroporto/ajudantes';
import { CENA_DA_CASA_GRANDE } from '../eventos/chales/acesso';
import { dentroDaCasaGrande } from '../eventos/chales/dentroDaCasaGrande';
import { CENA_DOS_CHALES } from '../eventos/ViagemDosBebitos';
import { PALETTE as P } from '../palette';
import { AquarioParede, ColunaDasAguasVivas, ColunaDosCavalos } from '../world/chales/aquarios';
import { GABINETE as G, Maquete, ParedeDaGaleria, Vigia, assentosDoGabinete, cascaDoGabinete, estanteDoGabinete, mesaDoDono } from '../world/chales/casaGrandePorDentro';
import { Nemesio } from '../world/chales/peixeSecretario';
import { assoalhoDeMadeira } from '../world/texturasDeChao';

/**
 * A CASA GRANDE POR DENTRO (`docs/CHALES.md`): o gabinete do Seu Aquino, o urso dono do condomínio que é louco por peixe. As
 * peças e as medidas moram em `world/chales/casaGrandePorDentro.ts` e `world/chales/aquarios.ts`, e o que se faz lá em
 * `eventos/chales/dentroDaCasaGrande.ts`.
 */
export const casaGrande: SceneDef = {
  id: CENA_DA_CASA_GRANDE,
  name: 'A casa grande',
  subtitle: 'limpem os pés',
  musica: () => 'chales',
  ambient: { sky: 0xd9d2c0, indoor: true, sunColor: 0xffe9c6, sunIntensity: 1.05, ambientColor: 0xf6efe2, ambientIntensity: 1.35, sunDir: [9, 15, 11] },
  spawn: { x: G.porta.x, z: G.fundo - 1.2, facing: Math.PI },
  entries: { porta: { x: G.porta.x, z: G.fundo - 1.2, facing: Math.PI } },
  build(w) {
    const g = w.game, X = G.meia, Z = G.fundo, W = G.vigia, M = G.mesa;
    w.groundWithHoles({ width: X * 2 + 0.3, depth: Z * 2 + 0.3, color: P.gabineteLambriClaro, textura: assoalhoDeMadeira(), holes: [{ x: W.x, z: W.z, width: W.meia * 2, depth: W.meia * 2 }] }); w.setBounds(-X + 0.2, -Z + 0.2, X - 0.05, Z - 0.05);
    const vento = new Vento({ forca: 0.07, altura: 1 }), parede = new AquarioParede(vento), cavalos = new ColunaDosCavalos(vento), aguas = new ColunaDasAguasVivas(), galeria = new ParedeDaGaleria(), vigia = new Vigia(), maquete = new Maquete(), nemesio = new Nemesio();
    w.add(cascaDoGabinete()); w.add(w.place(parede.group, G.aquario, 0, -Z + 0.02)); w.add(w.place(cavalos.group, G.cavalos.x, 0, G.cavalos.z)); w.add(w.place(aguas.group, G.aguasVivas.x, 0, G.aguasVivas.z)); w.add(galeria.group); w.add(vigia.group); w.add(maquete.group); w.add(estanteDoGabinete()); w.add(mesaDoDono()); for (const o of assentosDoGabinete()) w.add(o); w.add(w.place(nemesio.group, G.nemesio.x, M.topo + 0.01, G.nemesio.z, G.nemesio.giro));
    const D = G.dono, aquino = new Aquino({ minX: D.x - 0.05, maxX: D.x + 0.05, minZ: D.z - 0.05, maxZ: D.z + 0.05 }); aquino.entrarEmServico(); w.add(aquino.group);
    w.onUpdate((dt) => { vento.tique(dt); parede.update(dt); cavalos.update(dt); aguas.update(dt); galeria.update(dt); vigia.update(dt); maquete.update(dt); nemesio.update(dt); aquino.update(dt); });

    // ---- os colisores
    w.blockBox(0, -Z - 0.1, X, 0.2); w.blockBox(-X - 0.1, 0, 0.2, Z); w.blockBox(X + 0.1, 0, 0.12, Z); w.blockBox(0, Z + 0.1, X, 0.12);
    w.blockBox(M.x, M.z, M.l / 2, M.f / 2); w.blockCircle(D.x, D.z, 0.55); for (const x of G.poltronas) w.blockBox(x, G.poltronaZ, 0.5, 0.46); w.blockCircle(G.cadeirao.x, G.cadeirao.z, 0.66); w.blockBox(G.cadeirao.x - 0.3, G.cadeirao.z - 1.0, 0.3, 0.21);
    w.blockCircle(G.cavalos.x, G.cavalos.z, 0.6); w.blockCircle(G.aguasVivas.x, G.aguasVivas.z, 0.6); w.blockBox(G.estante.x, -Z + 0.3, G.estante.l / 2 + 0.06, 0.32); w.blockBox(-X + 0.5, G.lareira.z, 0.62, 1.36); w.blockCircle(-X + 0.3, G.lareira.z - 1.5, 0.28);
    w.blockBox(G.maquete.x, G.maquete.z, G.maquete.l / 2 + 0.03, G.maquete.f / 2 + 0.03); w.blockCircle(-1.1, Z - 0.55, 0.26); w.blockCircle(-X + 0.55, Z - 0.6, 0.32); w.blockCircle(X - 0.5, 0.35, 0.32);

    const t = relogio(w), cam = new CameraDePerto(g, t); dentroDaCasaGrande(w, { cam, t, aquino, nemesio, parede });
    w.door({ x: G.porta.x, z: Z - 0.35, radius: 0.95, to: CENA_DOS_CHALES, entry: 'casa-grande', label: 'Sair da casa grande', icon: '🚪' });
  },
};
