import { AVIAO } from '../aeroporto/aviaoBebito';
import { ESCADA } from './campo';
import { ESTACAO } from './estacao';

/**
 * A PLANTA DO AEROPORTINHO (`scenes/aeroportinho.ts`), num lugar só. A estação fica no meio, de frente para o `+Z`; a cerca
 * que sai do meio dela divide o mundo em dois: à esquerda o campo (o avião, a esteira, as cabritas), à direita a rua (o
 * táxi). Para ir de um ao outro se passa por dentro. A pista corre em `Z`, e o avião pousa vindo do `−Z`.
 */
export const PISTA = { x: -20, meia: 4.7, z0: -150, z1: 96, pneus: 6.3 } as const;
/** o avião parado: o pivô dele é o trem de pouso, e o nariz fica 12,3 m à frente */
export const PARADO = { x: PISTA.x, z: -6.3, nariz: 6 } as const;
export const PORTA_DO_AVIAO = { x: PARADO.x + AVIAO.raio + 0.03, z: PARADO.nariz + AVIAO.porta.z } as const;
/** o pé da escada, já no chão */
export const PE_DA_ESCADA = { x: PORTA_DO_AVIAO.x + ESCADA.patamar + (ESCADA.degraus + 1) * ESCADA.vao + 0.35, z: PORTA_DO_AVIAO.z } as const;
export const CERCA = { x: 0, z: 8.1 } as const;
export const RUA = { z: 10.4, meia: 2.05, x0: 3.6 } as const;
export const LUGARES = {
  portaDaPista: { x: ESTACAO.portaDaPista, z: ESTACAO.fundo / 2 }, portaDaRua: { x: ESTACAO.portaDaRua, z: ESTACAO.fundo / 2 },
  esteira: { x: -8.9, z: 5.35, r: 1.55 }, malas: { x: -6.35, z: 5.7 }, biruta: { x: -12.4, z: 6.75 }, torre: { x: 10.4, z: 0.6 }, taxi: { x: 8.7, z: 9.75, giro: Math.PI / 2 }, sinal: { x: PISTA.x + 3.4, z: 9.6 },
  pasto: { x0: -13.4, x1: -9.4, z0: -2.6, z1: 1.9 },
} as const;
export const LIMITES = { x0: -16.4, z0: -7.6, x1: 14.2, z1: 13 } as const;
