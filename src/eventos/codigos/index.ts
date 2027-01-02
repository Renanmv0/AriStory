import type { GameAPI, ItemDef } from '../../core/types';
import type { CofreDeCodigos, EntregaDoCodigo } from '../../ui/appSecreto';
import { PECAS_DE_NATAL } from '../../world/figurinosDeNatal';
import {
  COROAS_DO_CONCURSO, FANTASIAS_DA_CACA, FANTASIAS_DA_ESTELLA, KIT_CISNE_DE_INVERNO, KIT_DE_BONECO_DE_NEVE, KIT_ESTRELA_DA_PONTA,
  KIT_INVERNO_EM_PARIS, KIT_QUEBRA_NOZES, UNIFORME_DA_CABANA,
} from '../../world/itens';
import { FIM_DO_NATAL, marcarNatalAte } from '../Natal';
import { HISTORIA_DO_NOEL } from '../figurinos';
import { KIT_DAS_COELHAS } from '../natal/apresentacaoDasCoelhas';
import { FLAG_DO_UNIFORME_DA_CABANA } from '../natal/jogoDeCurling';
import { PRESENTES_DOURADOS, PRESENTINHOS, REAIS_DO_PRESENTINHO, flagDoPresenteDourado, flagDoPresentinho } from '../natal/presentinhosDoParque';
import { KIT_DA_DANCA, KIT_DO_CHOCOLATE, KIT_DO_SHOW } from '../natal/showNoGelo';
import { ENFEITES_DE_NATAL_GUARDADOS, guardarOsEnfeitesDeNatal } from '../quintal';
import { embaralhar } from './conferir';
import { MEMORIAS_DO_NATAL } from './memoriasDoNatal';

/**
 * =============================================== OS CÓDIGOS DO COMPUTADOR DO QUARTO
 *
 * O pedido do Renan (2026-12-28): "como se fosse um site ou um aplicativo secreto, que pudéssemos colocar códigos que
 * fizéssemos coisas específicas para facilitar nossa vida […] é só para nós não termos que repetir coisas". Cada um joga na
 * sua conta; o que os dois já viveram juntos numa, o código põe na outra.
 *
 * A tela é `ui/appSecreto.ts` (o `nao_abra.exe` da área de trabalho). Aqui mora o que cada código entrega. Um código novo é
 * uma ficha em `CODIGOS`: o embaralho dele (`scripts/embaralharCodigo.mjs`; o código em si NUNCA fica escrito no repositório,
 * que é público), o que ele vai fazer (contado na hora, só o que falta) e o que faz. Vale uma vez por save.
 */
interface Codigo {
  id: string; embaralho: string;
  icone: string; nome: string; frase: string;
  /** o que falta nesta conta, uma linha por coisa */
  entregas(g: GameAPI): EntregaDoCodigo[];
  aplicar(g: GameAPI): void;
}
const flagDoCodigo = (id: string): string => `codigo:${id}`;
const quantas = (n: number, um: string, varios: string): string => `${n} ${n === 1 ? um : varios}`;
const faltam = (g: GameAPI, pecas: readonly ItemDef[]): ItemDef[] => [...new Map(pecas.map((p) => [p.id, p])).values()].filter((p) => !g.jaGanhou(p.id));

// ------------------------------------------------------------------ o Natal

const ROUPAS_DO_NATAL: readonly ItemDef[] = [
  ...Object.values(PECAS_DE_NATAL), ...KIT_DE_BONECO_DE_NEVE, ...KIT_QUEBRA_NOZES, ...KIT_CISNE_DE_INVERNO, ...KIT_INVERNO_EM_PARIS,
  ...KIT_ESTRELA_DA_PONTA, ...UNIFORME_DA_CABANA,
];
/** o que as cenas marcam por fora da história: os kits dados, a história do Noel (os looks dele no caderno) e as memórias que também são flag */
const FLAGS_DO_NATAL: readonly string[] = [
  KIT_DO_SHOW.flag, KIT_DA_DANCA.flag, KIT_DO_CHOCOLATE.flag, KIT_DAS_COELHAS, FLAG_DO_UNIFORME_DA_CABANA, 'natal:dia:guerra-kit-de-neve', HISTORIA_DO_NOEL,
];
const presentesFechados = (g: GameAPI): number => PRESENTINHOS.filter((p) => !g.flag(flagDoPresentinho(p.n))).length + PRESENTES_DOURADOS.filter((p) => !g.flag(flagDoPresenteDourado(p.n))).length;

const natal: Codigo = {
  id: 'natal-2026', embaralho: '7d358a9589bab1902609051c888bd056475438a2c17d6428b471790a2eaee176',
  icone: '🎄', nome: 'O Natal de 2026', frase: 'Faz de conta que vocês já jogaram tudo nesta conta.',
  entregas(g) {
    const roupas = faltam(g, ROUPAS_DO_NATAL).length, memorias = MEMORIAS_DO_NATAL.filter((m) => !g.temMemoria(m.id)).length, fechados = presentesFechados(g), l: EntregaDoCodigo[] = [];
    if (!g.flag(FIM_DO_NATAL)) l.push({ icone: '🌙', texto: 'O evento termina e tudo volta ao normal' });
    if (roupas) l.push({ icone: '🧣', texto: `${quantas(roupas, 'roupa', 'roupas')} de Natal para vocês dois` });
    if (memorias) l.push({ icone: '💌', texto: `${quantas(memorias, 'memória', 'memórias')} no diário` });
    if (fechados || !g.flag(ENFEITES_DE_NATAL_GUARDADOS)) l.push({ icone: '🎁', texto: 'Os enfeites de Natal no baú da garagem' });
    if (fechados) l.push({ icone: '💰', texto: `R$ ${fechados * REAIS_DO_PRESENTINHO} dos presentinhos do parque` });
    if (!g.flag('natal:2026:caderno-de-figurinos') || !g.flag(HISTORIA_DO_NOEL)) l.push({ icone: '📒', texto: 'O caderno de figurinos da turma, completo' });
    return l;
  },
  aplicar(g) {
    const reais = presentesFechados(g) * REAIS_DO_PRESENTINHO;
    for (const p of ROUPAS_DO_NATAL) g.ganharPeca(p);
    if (!g.flag(FIM_DO_NATAL)) marcarNatalAte(g, 'fim');
    for (const f of FLAGS_DO_NATAL) g.setFlag(f);
    for (const m of MEMORIAS_DO_NATAL) g.setFlag(m.id);
    g.guardarMemorias(MEMORIAS_DO_NATAL);
    guardarOsEnfeitesDeNatal(g);
    if (reais) g.ganhar(reais);
  },
};

// ------------------------------------------------------------------ o Halloween (só as roupas: o evento continua fora do jogo)

const ROUPAS_DO_HALLOWEEN: readonly ItemDef[] = [...FANTASIAS_DA_ESTELLA, ...Object.values(FANTASIAS_DA_CACA).flat(), ...COROAS_DO_CONCURSO];
const halloween: Codigo = {
  id: 'halloween-2026', embaralho: 'e79eeba06b749494be28ba01ebcdf20ed7cc4f7a789f335f60757a9422add333',
  icone: '🎃', nome: 'As fantasias do Halloween', frase: 'A festa já foi, mas o armário não precisa saber.',
  entregas(g) {
    const fantasias = faltam(g, [...FANTASIAS_DA_ESTELLA, ...Object.values(FANTASIAS_DA_CACA).flat()]).length, coroas = faltam(g, COROAS_DO_CONCURSO).length, l: EntregaDoCodigo[] = [];
    if (fantasias) l.push({ icone: '🧛', texto: `${quantas(fantasias, 'peça', 'peças')} de fantasia para vocês dois` });
    if (coroas) l.push({ icone: '👑', texto: coroas === 1 ? 'A coroa do concurso' : 'As duas coroas do concurso' });
    return l;
  },
  aplicar(g) { for (const p of ROUPAS_DO_HALLOWEEN) g.ganharPeca(p); },
};

const CODIGOS: readonly Codigo[] = [natal, halloween];

/** o que a tela precisa saber (ela não conhece nem o save nem os códigos) */
export function cofreDeCodigos(g: GameAPI): CofreDeCodigos {
  return {
    async tentar(texto) {
      const embaralho = await embaralhar(texto), c = CODIGOS.find((q) => q.embaralho === embaralho);
      if (!c) return { tipo: 'errado' };
      const { icone, nome, frase } = c, entregas = c.entregas(g);
      if (g.flag(flagDoCodigo(c.id)) || !entregas.length) return { tipo: 'usado', icone, nome };
      return {
        tipo: 'certo', icone, nome, frase, entregas,
        usar: () => {
          // sem a cópia não dá para voltar atrás: melhor não mexer
          if (!g.guardarPonto(c.id)) return false;
          g.setFlag(flagDoCodigo(c.id));
          c.aplicar(g);
          return true;
        },
      };
    },
    ultimo() {
      const p = g.pontoDeVolta(flagDoCodigo), c = p && CODIGOS.find((q) => q.id === p.nome);
      return p && c ? { nome: c.nome, quando: p.quando } : null;
    },
    desfazer: () => g.voltarAoPonto(),
  };
}
