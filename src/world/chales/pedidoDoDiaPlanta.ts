import type { Local } from '../../eventos/chales/pedidoDoDia/pedidos';

/** a caixinha de recados, na trilha da entrada: quem chega dá de cara com ela */
export const CAIXINHA = { x: -22.4, z: 18.6, giro: 0.7 } as const;
/** onde as coisas do pedido do dia aparecem: [x, z, giro] (o `scripts/pedidoDoDia.mjs` confere que se chega a pé em todos) */
export const LOCAIS: Readonly<Record<Local, readonly [number, number, number]>> = {
  rede: [-18.6, 9.4, 0.6], fogueira: [15.2, 8.3, 0.7], mirante: [11.2, 16.0, 0.8], prainha: [-7.2, 20.4, 0.5], carpas: [-14.3, 7.0, 0.7], ofuro: [-9.2, -5.6, 0.7], fonte: [16.6, -0.4, 0.4],
  mural: [-22.0, 13.4, 0.7], portico: [-23.8, 23.6, 0.6], caisDoAlto: [11.4, -22.6, 0.7], poco: [-3.6, 32.4, 0.6],
};
