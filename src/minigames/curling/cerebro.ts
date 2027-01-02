/**
 * O CÉREBRO DO CURLING: como o Rocco escolhe o lance (`docs/NATAL.md` §5.12).
 *
 * Ele SIMULA: experimenta uma grade de lances (o efeito para os dois lados, a mira, a força, e varrer ou não) numa
 * cópia do gelo, dá nota à posição em que cada um termina, e fica com o melhor — refinando em volta dele com o passo
 * do jogo. Assim ele coloca a pedra na casa quando está vazia, tira a da dupla quando ela está no botão, e põe a
 * guarda na frente da dele quando ainda faltam pedras. Depois ERRA, como gente: a mira e a força saem com um erro
 * sorteado do tamanho do `JeitoDoCurling` (o do Rocco é bom, não perfeito).
 *
 * O mesmo cérebro joga pela dupla no teste do balanço (com o erro de quem joga pela tela).
 */
import { Gelo, FISICA, PISTA, RAIO_DA_CASA, aoBotao, naCasa, normal, pontuar, type Lance, type TimeDoCurling } from './regras';
import { outro, type Partida } from './partida';

export interface JeitoDoCurling {
  /** o erro da mira (desvio, rad) e o da força (desvio, de 0 a 1) */
  erroMira: number;
  erroForca: number;
  /** varre a própria pedra quando o plano manda (o Rocco corre do lado) */
  varre: boolean;
}

/** o Rocco: capitão, atleta, bom de mira — mas não perfeito */
export const JEITO_DO_ROCCO: JeitoDoCurling = { erroMira: 0.009, erroForca: 0.04, varre: true };

export interface Plano {
  lance: Lance;
  /** quanto varrer a pedra inteira (0 a 1) */
  varrer: number;
  /** a nota que o cérebro deu (para o teste) */
  nota: number;
  /** o que ele quis fazer */
  intencao: 'colocar' | 'tirar' | 'guarda';
}

/** a nota de uma posição para `time`, faltando `faltam` pedras no end */
export function notaDaPosicao(gelo: Gelo, time: TimeDoCurling, faltam: number): number {
  const conta = pontuar(gelo.pedras);
  let nota = conta.time === time ? conta.pontos : conta.time ? -conta.pontos : 0;
  const dentro = gelo.pedras.filter(naCasa).sort((a, b) => aoBotao(a) - aoBotao(b));
  const melhor = (t: TimeDoCurling) => dentro.find((p) => p.time === t);
  const nossa = melhor(time), deles = melhor(outro(time));
  if (nossa) nota += 0.3 * (1 - aoBotao(nossa) / (RAIO_DA_CASA + PISTA.raioDaPedra));
  if (deles) nota -= 0.3 * (1 - aoBotao(deles) / (RAIO_DA_CASA + PISTA.raioDaPedra));
  nota += 0.06 * dentro.filter((p) => p.time === time).length;
  // a guarda: com pedras ainda por vir, uma pedra nossa na frente da casa protege a nossa melhor
  if (faltam > 2 && nossa) {
    const guardas = gelo.pedras.filter((p) => !p.fora && p.time === time && p.s > PISTA.hog + 0.3 &&
      p.s < PISTA.botao - RAIO_DA_CASA - 0.2 && Math.abs(p.x - nossa.x) < 0.45);
    if (guardas.length) nota += 0.25;
  }
  return nota;
}

/** simula um lance numa cópia do gelo e devolve a cópia parada */
function simular(gelo: Gelo, time: TimeDoCurling, n: number, lance: Lance, varrer: number, h: number): Gelo {
  const g = gelo.copia();
  const p = g.lancar(time, n, lance);
  p.varrer = varrer;
  g.ateParar(30, undefined, h);
  g.cobrarHog();
  return g;
}

export function escolherLance(partida: Partida, rng: () => number, jeito: JeitoDoCurling = JEITO_DO_ROCCO): Plano {
  const vez = partida.vez();
  if (!vez) throw new Error('não é a vez de ninguém');
  const { time, n } = vez;
  const gelo = partida.gelo;
  const faltam = partida.faltam() - 1;
  const varreres = jeito.varre ? [0, 0.7] : [0];
  let melhor: { lance: Lance; varrer: number; nota: number } | null = null;
  const ver = (lance: Lance, varrer: number, h: number): number => {
    const g = simular(gelo, time, n, lance, varrer, h);
    // um tico de preferência pela pedra que fica no jogo (e não some à toa)
    const nossa = g.pedras[g.pedras.length - 1];
    return notaDaPosicao(g, time, faltam) + (nossa.fora ? -0.05 : 0);
  };
  // a grade grossa, com o passinho grande
  const H_GROSSO = 1 / 60;
  for (const giro of [1, -1] as const) {
    for (const varrer of varreres) {
      for (let mira = -0.12; mira <= 0.1201; mira += 0.012) {
        for (let forca = 0.1; forca <= 1.0001; forca += 0.05) {
          const lance = { mira, forca, giro };
          const nota = ver(lance, varrer, H_GROSSO);
          if (!melhor || nota > melhor.nota) melhor = { lance, varrer, nota };
        }
      }
    }
  }
  // o refino, com o passinho do jogo
  const base = melhor!;
  let fino = { ...base, nota: ver(base.lance, base.varrer, FISICA.SUBPASSO) };
  for (let dm = -0.009; dm <= 0.0091; dm += 0.003) {
    for (let df = -0.04; df <= 0.0401; df += 0.01) {
      const lance = { mira: base.lance.mira + dm, forca: Math.min(1, Math.max(0, base.lance.forca + df)), giro: base.lance.giro };
      const nota = ver(lance, base.varrer, FISICA.SUBPASSO);
      if (nota > fino.nota) fino = { lance, varrer: base.varrer, nota };
    }
  }
  // a intenção (para a cena dizer, e o teste conferir)
  const forte = fino.lance.forca > 0.62;
  const curta = fino.lance.forca < 0.2;
  const intencao: Plano['intencao'] = forte ? 'tirar' : curta ? 'guarda' : 'colocar';
  // e o erro de gente
  const lance: Lance = {
    mira: fino.lance.mira + normal(rng) * jeito.erroMira,
    forca: Math.min(1, Math.max(0, fino.lance.forca + normal(rng) * jeito.erroForca)),
    giro: fino.lance.giro,
  };
  return { lance, varrer: fino.varrer, nota: fino.nota, intencao };
}
