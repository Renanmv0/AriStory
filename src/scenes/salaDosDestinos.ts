import * as THREE from 'three';
import type { SceneAmbient, SceneDef } from '../core/types';
import { LUZ, montarOsDestinos } from '../eventos/aeroporto/destinos';
import { CameraDePerto, relogio, ritmoDoAeroporto } from '../eventos/aeroporto/ajudantes';
import { CENA_DOS_DESTINOS } from '../eventos/ViagemDosBebitos';
import { toon } from '../core/materials';
import { PALETTE as P } from '../palette';
import { ILHA, MaqueteDoResort } from '../world/aeroporto/maqueteDoResort';
import { cascaDosDestinos, estanteDeFolhetos, EstrelasDaSala, malasDeViajante, muretaDaNoite, PainelDaRota, palmeiraDaSala, ParedeDeAviao, rosaDoChao, ROTA, SALA } from '../world/aeroporto/salaDosDestinos';
import { granitoDoSaguao } from '../world/aeroporto/texturasDoAeroporto';
import { fundir } from '../world/fundir';
import { claridadeDaJanela, pocaDeLuz, sombrasDeContato } from '../world/furniture';
import { namoradeira } from '../world/moveisDaBoutique';

/**
 * =============================================== A SALA DOS DESTINOS (aeroporto grande)
 *
 * A salinha azul-noite ao lado do painel de partidas (pedido do Renan, 2026-12-25): a planta e as peças estão em
 * `world/aeroporto/salaDosDestinos.ts`, a ilhinha em `world/aeroporto/maqueteDoResort.ts` e o que se faz aqui em
 * `eventos/aeroporto/destinos.ts`. Só existe no `?aeroporto`.
 */
export const LUZ_DA_SALA: SceneAmbient = { ...LUZ, fogNear: 60, fogFar: 140, sunDir: [6, 13, 9] };
export const depuracaoDosDestinos: { maquete?: MaqueteDoResort; parede?: ParedeDeAviao; rota?: PainelDaRota; ritmo: typeof ritmoDoAeroporto } = { ritmo: ritmoDoAeroporto };

export const salaDosDestinos: SceneDef = {
  id: CENA_DOS_DESTINOS,
  name: 'Sala dos destinos',
  subtitle: 'pra onde, bebito?',
  ambient: LUZ_DA_SALA,
  spawn: { x: SALA.porta.x, z: SALA.z1 - 1.0, facing: Math.PI },
  entries: { 'do-saguao': { x: SALA.porta.x, z: SALA.z1 - 1.0, facing: Math.PI } },
  build(w) {
    const { x0, x1, z0, z1 } = SALA, W = x1 - x0, D = z1 - z0, t = relogio(w), cam = new CameraDePerto(w.game, t);
    // ---- o chão: o granito azul-noite polido, a passadeira da porta e a rosa dos ventos em volta da ilha
    w.ground({ width: W + 0.3, depth: D + 0.3, color: P.destinoPiso, textura: granitoDoSaguao(), brilho: 0.24 });
    const rosa = w.disc(SALA.ilha.x, SALA.ilha.z, 3.05, 0xffffff, 0.01); rosa.geometry = new THREE.CircleGeometry(3.05, 96); rosa.material = toon(0xffffff, { decal: true, mapa: rosaDoChao() });
    // (o granito claro do saguão aparecendo na soleira)
    w.patch(SALA.porta.x, z1 + 1.0, SALA.porta.meia * 2 + 0.2, 1.7, P.aeroGranito, 0, 0.012, granitoDoSaguao());

    // ---- as paredes, as muretas e a porta
    w.add(fundir(cascaDosDestinos())); w.blockBox(0, z0 - 0.02, W / 2, 0.3); w.blockBox(x0 - 0.02, 0, 0.22, D / 2);
    const vao = SALA.porta; for (const [a, b] of [[x0, vao.x - vao.meia], [vao.x + vao.meia, x1]] as const) { w.add(fundir(w.place(muretaDaNoite(b - a), (a + b) / 2, 0, z1))); w.blockBox((a + b) / 2, z1, (b - a) / 2, 0.14); }
    w.add(fundir(w.place(muretaDaNoite(D), x1, 0, 0, Math.PI / 2))); w.blockBox(x1, 0, 0.14, D / 2);
    w.blockBox(vao.x - vao.meia - 0.1, z1 + 1.2, 0.1, 1.2); w.blockBox(vao.x + vao.meia + 0.1, z1 + 1.2, 0.1, 1.2); w.blockBox(vao.x, z1 + 0.95, vao.meia, 0.12);

    // ---- a parede de avião, a rota e as estrelas
    const parede = new ParedeDeAviao(); w.add(w.place(parede.group, 0, 0, z0 + 0.06)); w.blockBox(0, z0 + 0.3, SALA.avioneta.meia, 0.28);
    const rota = new PainelDaRota(); w.add(w.place(rota.group, x0 + 0.1, ROTA.y, ROTA.z, Math.PI / 2));
    const estrelas = new EstrelasDaSala(); w.add(estrelas.malha);

    // ---- a ilhinha
    const maquete = new MaqueteDoResort(); w.add(w.place(maquete.group, SALA.ilha.x, 0, SALA.ilha.z)); w.blockCircle(SALA.ilha.x, SALA.ilha.z, ILHA.colisor);

    // ---- o sofá, a estante de folhetos, as malas e a palmeira
    const S = SALA.sofa, F = SALA.folhetos; w.add(fundir(w.place(namoradeira(P.destinoVeludo, 2.1), S.x, 0, S.z, Math.PI / 2))); w.blockBox(S.x, S.z, 0.4, 1.08);
    const folhetos = w.add(fundir(w.place(estanteDeFolhetos(), F.x, 0, F.z, 0.5))); w.blockCircle(F.x, F.z, 0.27);
    const malas = w.add(fundir(w.place(malasDeViajante(), x1 - 0.95, 0, z0 + 1.15, -0.42))); w.blockBox(x1 - 0.95, z0 + 1.15, 0.62, 0.4, 0.42);
    w.add(fundir(w.place(palmeiraDaSala(), x0 + 0.72, 0, z0 + 0.95))); w.blockCircle(x0 + 0.72, z0 + 0.95, 0.36);

    // ---- a luz pintada: a janela aberta jogando o dia no chão, a poça do sofá, a dos folhetos e o clarão da porta
    const dia = claridadeDaJanela(1.5, 1.9, 2.1); w.add(w.place(dia, 0, 0, z0 + 0.4));
    for (const [x, z, r, f] of [[S.x + 0.7, S.z, 1.7, 0.3], [F.x + 0.35, F.z, 1.0, 0.26], [x1 - 1.0, z0 + 1.5, 1.2, 0.2], [vao.x, z1 + 0.2, 1.6, 0.34]] as const) { const l = pocaDeLuz(r, P.luzDeAbajur, f); l.position.set(x, 0.014, z); w.add(l); }
    w.root.add(sombrasDeContato([{ x: S.x, y: 0.02, z: S.z, largura: 1.15, fundura: 2.6 }, { x: F.x, y: 0.02, z: F.z, largura: 0.75, fundura: 0.75 }, { x: x1 - 0.95, y: 0.02, z: z0 + 1.15, largura: 1.6, fundura: 1.0, giro: -0.42 }, { x: x0 + 0.72, y: 0.02, z: z0 + 0.95, largura: 0.95, fundura: 0.95 }, { x: SALA.ilha.x, y: 0.02, z: SALA.ilha.z, largura: 3.3, fundura: 3.3 }], 0.6, 0x0b1226));

    Object.assign(depuracaoDosDestinos, { maquete, parede, rota });
    w.onUpdate((dt) => { const q = dt * ritmoDoAeroporto.vezes; maquete.update(q); parede.update(q); rota.update(dt); estrelas.update(dt); });
    montarOsDestinos(w, { t, cam, maquete, parede, rota, folhetos, malas });
    w.door({ x: vao.x, z: z1 + 0.35, radius: 1.15, to: 'aeroporto', entry: 'destinos', label: 'Voltar pro saguão', icon: '🛫' });
  },
};
