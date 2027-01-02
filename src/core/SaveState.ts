import { normalizarBebitoBook, type BebitoBookNoSave } from '../minigames/bebitoBook';

/** um ponto onde a dupla soltou vaga-lumes: a cena, o lugar no mundo dela e quantos */
export interface VagaLumesSoltosNoSave {
  cena: string;
  x: number;
  z: number;
  n: number;
}

/** quantos pontos o save guarda (o mesmo teto do lote das poças de luz) */
const TETO_DE_VAGA_LUMES = 24;

function normalizarVagaLumesSoltos(bruto: unknown): VagaLumesSoltosNoSave[] {
  if (!Array.isArray(bruto)) return [];
  const ok = bruto.filter((p): p is VagaLumesSoltosNoSave =>
    !!p && typeof p === 'object' && typeof p.cena === 'string' &&
    Number.isFinite(p.x) && Number.isFinite(p.z) && Number.isInteger(p.n) && p.n > 0 && p.n <= 99);
  return ok.slice(-TETO_DE_VAGA_LUMES).map((p) => ({ cena: p.cena, x: +p.x.toFixed(2), z: +p.z.toFixed(2), n: p.n }));
}
import { SLOTS_ROUPA, type Coleta, type DecoracaoNoSave, type ItemDef, type Loadout, type SlotRoupa, type Vaga } from './types';

import { fichaDoItem } from '../world/itens';
import { TESTE_DE_NATAL } from '../eventos/Natal';
import { TESTE_DO_AEROPORTO } from '../eventos/ViagemDosBebitos';
import { EDICAO_DO_HALLOWEEN, HALLOWEEN_NO_JOGO } from '../eventos/Halloween';
import type { ParteDaTinta, TintaDaPeca } from '../world/tintas';
import { copiarFicha, normalizarFicha, type FichaDoBebitoMobile } from '../world/bebitoMobile/ficha';
import { chaveiroPorId, normalizarChaveiros, type ChaveirosNoSave, type RodaDagua } from '../world/chaveirosData';
import { contasNovas, espirrar, type ContasDoAvesso, type OQueEspirrou } from '../minigames/cogumelao';
import { girar, hoje, normalizarRoda, precoDe, rodaNova, type OQueSaiu, type RodaNoSave } from '../minigames/rodaDagua';

/**
 * Vagas da mochila (o que se carrega na mao).
 *
 * Nada no codigo supoe um numero: o auto-stash, o slot principal e a leitura do
 * save saem todos daqui, e a grade da tela e `auto-fit`. Mexer neste numero e a
 * unica coisa que precisa acontecer para a mochila crescer — foi de 5 para 10
 * quando o guarda-roupa passou a por peca de roupa na mao.
 */
export const SLOTS_MAO = 10;
/** vagas de acessorio (o que se veste) */
export const SLOTS_VESTIVEL = 6;

/**
 * Roupa que so muda a aparencia — a que mora no guarda-roupa e so se troca la.
 *
 * A conta e por exclusao de proposito: `vestivel` sem `funcional` e cosmetico.
 * Assim uma peca nova nasce cosmetica por padrao (que e o caso comum) e so
 * vira equipamento quem declarar isso na ficha.
 */
export function ehCosmetico(item: ItemDef): boolean {
  return item.tipo === 'vestivel' && item.funcional !== true;
}

/**
 * Um item pode morar nesta lista?
 *
 * Sao TRES lugares, nao dois, e cada um com a sua regra:
 * - `mao`: item de mao e vestimenta FUNCIONAL (os patins). Roupa cosmetica nao
 *   entra — era ela que enchia as 10 vagas de vestido e deixava a mesma peca
 *   aparecendo na mochila e no corpo ao mesmo tempo;
 * - `vestivel`: qualquer `vestivel`, na vaga da parte do corpo dele. Sorvete
 *   nao se veste;
 * - `acervo` (o guarda-roupa): so cosmetico. Patins nao mora no armario, mora
 *   com a pessoa.
 */
function podeMorarEm(item: ItemDef, lista: 'mao' | 'vestivel' | 'acervo'): boolean {
  if (lista === 'vestivel') return item.tipo === 'vestivel';
  if (lista === 'acervo') return ehCosmetico(item);
  return !ehCosmetico(item);
}

/**
 * A vaga de vestimenta em que uma peca mora, pelo corpo.
 *
 * As 6 vagas SAO as 6 partes, na ordem de `SLOTS_ROUPA`. Nao ha escolha: um
 * gorro so pode ir para a vaga da cabeca. E isso que faz o painel conseguir
 * dizer "o que esta na cabeca" sem procurar, e que impede duas calcas.
 *
 * Devolve -1 para vestivel de catalogo antigo, sem `slot` declarado.
 */
function vagaDoCorpo(item: ItemDef): number {
  return item.slot ? SLOTS_ROUPA.indexOf(item.slot) : -1;
}

/**
 * As 9 vagas, guardadas do jeito mais burro possivel: dois arrays de tamanho
 * FIXO em que `null` e vaga vazia.
 *
 * E de proposito que nao e uma lista que cresce. A vaga tem endereco — o slot
 * 2 e o slot 2 tanto na tela quanto no save — e e isso que faz o "slot
 * principal" ser um numero (`ativo`) em vez de uma copia do item, que sairia
 * do lugar sozinha na primeira vez que a lista fosse reordenada.
 */
export interface SaveInventario {
  /** 10 vagas; a de indice `ativo` e a que esta de fato na mao */
  mao: (ItemDef | null)[];
  /** 0..9 */
  ativo: number;
  /** 6 vagas de vestimenta: uma por parte do corpo (`SLOTS_ROUPA`) */
  vestiveis: (ItemDef | null)[];
  /**
   * O guarda-roupa: roupa cosmetica que a pessoa tem e nao esta usando.
   *
   * E uma LISTA que cresce, e nao vagas com endereco, porque aqui nao existe
   * "slot principal" nem arrastar: o painel do armario so precisa mostrar tudo
   * separado por parte do corpo. Sem tamanho maximo de proposito — armario nao
   * enche, e a peca que nao coubesse teria que sumir em algum lugar.
   */
  acervo: ItemDef[];
}

export interface SavedMemory {
  id: string;
  title: string;
  place: string;
  note: string;
  icon: string;
  at: number;
}

interface SaveData {
  version: number;
  scene: string;
  flags: Record<string, boolean>;
  memories: SavedMemory[];
  stats: Record<string, number>;
  /**
   * A CARTEIRA — em reais, e UMA SÓ para os dois.
   *
   * Ela mora no nível de cima do save, e não dentro de `inventarios`, e isso é
   * a regra escrita na estrutura em vez de escrita num comentário: não existe
   * "a carteira do Ari" para ficar fora de sincronia com "a carteira do
   * Renan". Os dois são um casal; o dinheiro é do casal.
   *
   * É o cofre de TODO minigame que pagar daqui para a frente, e a moeda de
   * TODA loja que o jogo vier a ter — por isso ela é um número simples e as
   * únicas portas são `ganhar` e `gastar`, que nunca deixam o saldo negativo.
   */
  carteira: number;
  /**
   * O QUE JA FOI COMPRADO NA BOUTIQUE — so os ids, e uma lista so para os dois.
   *
   * Peca paga vira ESTOQUE do guarda-roupa, igual as pecas do armario do Ari:
   * o armario repoe tudo a cada abertura, entao descartar uma peca comprada
   * nao perde a compra, so tira ela do corpo. Guardar o id aqui (e nao contar
   * com o inventario) e o que faz a compra sobreviver ao descarte — e e por
   * isso que a lista e do casal, como a carteira que pagou por ela.
   */
  compradas: string[];
  /**
   * Os ids das pecas de PREMIO ja resgatadas no quadro de inscricoes.
   *
   * Lista separada da de compras porque as duas respondem perguntas
   * diferentes: `compradas` responde "ja pagaram por isso?" (e e o que impede
   * a arara de cobrar duas vezes), esta responde "ja pegaram o premio?". O
   * efeito no guarda-roupa e o mesmo — a peca volta a cada abertura, entao
   * descartar uma nao perde nada.
   */
  premios: string[];
  /**
   * O LIVRO DAS CARTAS DO JARDIM: as cartas que a dupla já escolheu alguma
   * vez, em qualquer rodada. A mão de uma rodada morre com ela; isto não —
   * é a coleção, e o livro da bancada desenha as que estão aqui.
   */
  livro: string[];
  /**
   * OS ENFEITES DA ESTUFA: cada um comprado na lojinha da Josefina, guardado
   * ou posto num lugar do chão (`DecoracaoNoSave`). A estufa monta os postos
   * ao entrar; o painel da loja conta os guardados.
   */
  decoracoes: DecoracaoNoSave[];
  /**
   * A APOSTILA DO GATITO: as estrelas de cada lição concluída (a MELHOR vez,
   * de 1 a 3) e as lições que o Gatito já deu numa aula — só essas o livro
   * deixa ler. As regras moram em `minigames/aula/apostila.ts`.
   */
  apostila: ApostilaNoSave;
  /**
   * O BEBITO BOOK, o caderninho dos planos da barraca: o que cada um escreveu
   * em cada página (linha por linha, com a letra de quem escreveu), a data da
   * folha de rosto e a fitinha de marcar página. As regras moram em
   * `minigames/bebitoBook.ts`.
   */
  bebitoBook: BebitoBookNoSave;
  /**
   * OS VAGA-LUMES SOLTOS: cada vez que a dupla abriu o pote, a cena, o ponto
   * (no mundo dela) e quantos saíram. Hoje só a clareira tem noite, e é lá
   * que eles brilham; o parque de noite (futuro) lê esta lista para se
   * iluminar onde eles soltaram. Os mais antigos saem quando passa do teto.
   */
  vagaLumesSoltos: VagaLumesSoltosNoSave[];
  /**
   * OS PONTOS DE RETORNO dos minigames, pela chave ('jardim'): o retrato de
   * uma rodada no começo da onda, para a página que recarregou no meio dela
   * continuar dali (o celular do Ari descarta a aba). O save não sabe o que
   * tem dentro — quem grava e quem lê é o minigame, que confere tudo ao ler.
   */
  retomadas: Record<string, unknown>;
  /**
   * AS ROUPAS TINGIDAS NO ATELIÊ DA ESTELLA, POR PESSOA (decisão do Renan: a
   * calça que o Ari pintou não pinta a do Renan). Pessoa → id da peça → o que
   * foi trocado (a cor principal e/ou o detalhe). A peça continua a mesma:
   * só a cor muda, e só no corpo de quem pintou. Ver `world/tintas.ts`.
   */
  tintas: Record<string, Record<string, TintaDaPeca>>;
  /**
   * A FICHA DO BEBITO MOBILE, o carro do casal (um só para os dois, como a
   * carteira): a pintura, a placa e o que vai em cada vaga. O modelo se
   * monta lendo isto (`world/bebitoMobile/`). Se os dois JÁ GANHARAM o carro
   * é uma flag da quest, e não mora aqui: a ficha existe desde sempre, de
   * fábrica, e é o que a edição futura vai mexer.
   */
  bebitoMobile: FichaDoBebitoMobile;
  /**
   * OS CHAVEIROS (`world/chaveirosData.ts`): quantos de cada a dupla tem, e qual cada um leva na cintura. Só existe no
   * save depois do primeiro: enquanto a viagem está desligada, o save do jogo continua igual ao de antes.
   */
  chaveiros?: ChaveirosNoSave;
  /** A RODA D'ÁGUA dos chalés (`minigames/rodaDagua`): as fichas, as moedinhas e as garantias. Como os chaveiros, só depois da primeira */
  roda?: RodaNoSave;
  /** uma mochila POR PESSOA, chaveada pelo id da ficha ('ari', 'renan') */
  inventarios: Record<string, SaveInventario>;
}

/** Save de antes do ateliê (ou mexido à mão): só cor que é número inteiro. */
function normalizarTintas(cru: unknown): Record<string, Record<string, TintaDaPeca>> {
  const fora: Record<string, Record<string, TintaDaPeca>> = {};
  if (!cru || typeof cru !== 'object' || Array.isArray(cru)) return fora;
  const cor = (v: unknown): number | undefined =>
    typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 0xffffff ? v : undefined;
  for (const [quem, pecas] of Object.entries(cru as Record<string, unknown>)) {
    if (!pecas || typeof pecas !== 'object') continue;
    for (const [id, t] of Object.entries(pecas as Record<string, unknown>)) {
      if (!t || typeof t !== 'object') continue;
      const tinta: TintaDaPeca = {};
      const c = cor((t as TintaDaPeca).cor);
      const d = cor((t as TintaDaPeca).detalhe);
      if (c !== undefined) tinta.cor = c;
      if (d !== undefined) tinta.detalhe = d;
      if (c !== undefined || d !== undefined) (fora[quem] ??= {})[id] = tinta;
    }
  }
  return fora;
}

function vagasVazias(quantas: number): (ItemDef | null)[] {
  return Array.from({ length: quantas }, () => null);
}

function inventarioVazio(): SaveInventario {
  return {
    mao: vagasVazias(SLOTS_MAO),
    ativo: 0,
    vestiveis: vagasVazias(SLOTS_VESTIVEL),
    acervo: [],
  };
}

/**
 * Devolve um inventario com o tamanho certo, venha o que vier do localStorage.
 *
 * Save antigo (de antes da mochila existir) nao tem o campo; save mexido a mao
 * pode ter array de tamanho errado. Nos dois casos o jogo tem que abrir, e nao
 * explodir num `.length` — entao aqui as vagas sao sempre recortadas para 5 e 4.
 */
function normalizarTodos(
  bruto: Record<string, Partial<SaveInventario>> | undefined,
  loadoutsAntigos: Record<string, unknown> | undefined,
): Record<string, SaveInventario> {
  const todos: Record<string, SaveInventario> = {};
  const antigos = (loadoutsAntigos && typeof loadoutsAntigos === 'object') ? loadoutsAntigos : {};
  const quemTodos = new Set([...Object.keys(bruto ?? {}), ...Object.keys(antigos)]);
  for (const quem of quemTodos) {
    todos[quem] = normalizar((bruto ?? {})[quem], antigos[quem]);
  }
  return todos;
}

function normalizar(
  bruto: Partial<SaveInventario> | undefined,
  loadoutAntigo?: unknown,
): SaveInventario {
  const vazio = inventarioVazio();
  if (!bruto && !loadoutAntigo) return vazio;

  /**
   * Roupa cosmetica achada num lugar que ela nao pode mais morar.
   *
   * Ela NAO some: vai para o guarda-roupa. Antes desta refatoracao as pecas
   * moravam nas vagas de mao, entao todo save existente tem vestido ocupando
   * vaga de item — descartar seria apagar o armario de quem ja jogou.
   */
  const resgatadas: ItemDef[] = [];

  const encaixar = (lista: unknown, quantas: number, qual: 'mao' | 'vestivel'): (ItemDef | null)[] => {
    const vagas = vagasVazias(quantas);
    if (!Array.isArray(lista)) return vagas;
    for (let i = 0; i < quantas; i++) {
      const item = lista[i] as ItemDef | null | undefined;
      if (!item || typeof item.id !== 'string') {
        vagas[i] = null;
        continue;
      }
      // A CATEGORIA VEM DO CATALOGO, nunca do que estava salvo. Save gravado
      // por uma versao que reescrevia o `tipo` ao mover de lista deixaria o
      // chapeu preso como item de mao para sempre.
      const ficha = fichaDoItem(item.id);
      const certo = ficha ? { ...item, ...ficha } : item;
      if (podeMorarEm(certo, qual)) {
        vagas[i] = certo;
        continue;
      }
      // e, pela mesma razao, sorvete carimbado de vestivel por aquela versao
      // antiga nao continua ocupando uma vaga de acessorio
      vagas[i] = null;
      if (qual === 'mao' && ehCosmetico(certo)) resgatadas.push(certo);
    }
    return vagas;
  };
  const ativo = typeof bruto?.ativo === 'number' ? Math.floor(bruto.ativo) : 0;
  const vestiveis = encaixar(bruto?.vestiveis, SLOTS_VESTIVEL, 'vestivel');

  // As vagas de vestimenta viraram TIPADAS: a 0 e a cabeca, a 1 o tronco... Um
  // save gravado antes disso tem o chapeu na vaga 0 por acaso e os patins na 1.
  // Recoloca cada um na vaga do seu corpo; quem nao tem `slot` no catalogo cai
  // fora, em vez de ficar ocupando a vaga de outra parte.
  const arrumado = vagasVazias(SLOTS_VESTIVEL);
  for (const item of vestiveis) {
    if (!item) continue;
    const vaga = vagaDoCorpo(item);
    if (vaga >= 0 && arrumado[vaga] === null) {
      arrumado[vaga] = item;
      continue;
    }
    // A peca MUDOU DE PARTE DO CORPO no catalogo e a vaga nova ja esta
    // ocupada — o oculos escuro saiu da cabeca para o acessorio (pedido do
    // Renan: oculos junto com chapeu), e quem estava de oculos E de presilha
    // tem duas pecas para uma vaga. A que sobra vai para o guarda-roupa, e nao
    // para o lixo: o save nao apaga peca de ninguem.
    if (ehCosmetico(item)) resgatadas.push(item);
  }

  // Migracao do guarda-roupa que morava fora do inventario: quem estava de
  // camisa listrada continua de camisa listrada, agora como item na vaga do
  // tronco. Roda uma vez; depois disso o inventario e a unica verdade.
  if (loadoutAntigo && typeof loadoutAntigo === 'object') {
    for (const [slot, id] of Object.entries(loadoutAntigo as Record<string, unknown>)) {
      if (typeof id !== 'string') continue;
      const ficha = fichaDoItem(id);
      if (!ficha || ficha.slot !== slot) continue;
      const vaga = SLOTS_ROUPA.indexOf(slot as SlotRoupa);
      if (vaga >= 0 && arrumado[vaga] === null) arrumado[vaga] = ficha;
    }
  }

  const mao = encaixar(bruto?.mao, SLOTS_MAO, 'mao');

  // O acervo salvo, mais o que foi resgatado das vagas de mao acima. Peca
  // repetida entra uma vez so: o mesmo id nao pode estar em dois lugares.
  const acervo: ItemDef[] = [];
  const jaTem = (id: string): boolean =>
    acervo.some((i) => i.id === id) ||
    arrumado.some((i) => i?.id === id) ||
    mao.some((i) => i?.id === id);
  const crus = Array.isArray(bruto?.acervo) ? (bruto.acervo as ItemDef[]) : [];
  for (const item of [...crus, ...resgatadas]) {
    if (!item || typeof item.id !== 'string') continue;
    const ficha = fichaDoItem(item.id);
    const certo = ficha ? { ...item, ...ficha } : item;
    if (!podeMorarEm(certo, 'acervo') || jaTem(certo.id)) continue;
    acervo.push(certo);
  }

  return {
    mao,
    ativo: ativo >= 0 && ativo < SLOTS_MAO ? ativo : 0,
    vestiveis: arrumado,
    acervo,
  };
}

/** o save de verdade, o de quem joga pelo link de sempre */
const KEY_DO_JOGO = 'aristory.save.v1';
/**
 * O SAVE DE TESTE DO HALLOWEEN (`docs/HALLOWEEN.md`). Quem abre o jogo com
 * `?halloween` joga num save à parte: ele NASCE como cópia do save de
 * verdade (para testar com o progresso de sempre), e tudo o que acontece ali
 * fica só ali. Desde a etapa 8 o evento está aberto para quem joga, no save
 * de verdade, pelo link de sempre — o `?halloween` ficou para os testes.
 */
const KEY_DO_TESTE = 'aristory.save.v1.halloween';
const NO_TESTE = typeof location !== 'undefined' && new URLSearchParams(location.search).has('halloween');
/**
 * O SAVE DE TESTE DO BEBITO MOBILE (`eventos/BebitoMobile.ts`): com `?bebito`
 * o carro, a quest e as viagens aparecem antes da hora, num save à parte que
 * nasce como cópia do de verdade — dá para jogar a surpresa inteira sem
 * gastá-la no save do jogo.
 */
const KEY_DO_BEBITO = 'aristory.save.v1.bebito';
const NO_BEBITO = !NO_TESTE && typeof location !== 'undefined' && new URLSearchParams(location.search).has('bebito');
/**
 * O SAVE DE TESTE DA PORTARIA DO CLUBE (`eventos/portariaDoClube.ts`): com
 * `?portaria` o desbloqueio do minigame vale antes da chave, num save à parte
 * que nasce como cópia do de verdade — a "primeira vez" na guarita nova não é
 * gasta no save do jogo.
 */
const KEY_DA_PORTARIA = 'aristory.save.v1.portaria';
const NO_PORTARIA = !NO_TESTE && !NO_BEBITO && typeof location !== 'undefined' && new URLSearchParams(location.search).has('portaria');
/**
 * O SAVE DE TESTE DO AEROPORTO (`eventos/ViagemDosBebitos.ts`): com `?aeroporto`, à
 * parte, e nasce como cópia do de verdade (as roupas da dupla vão junto).
 */
const KEY_DO_AEROPORTO = 'aristory.save.v1.aeroporto';
const NO_AEROPORTO = !TESTE_DE_NATAL && !NO_TESTE && !NO_BEBITO && !NO_PORTARIA && TESTE_DO_AEROPORTO;
/**
 * O SAVE DOS TESTES DA CONTA (`core/nuvem/`, docs/CONTA.md): com `?contaFalsa`
 * a conta na nuvem liga com um banco de mentira, num save à parte que nasce
 * VAZIO (não copia o de verdade: o teste da conta começa do zero).
 */
const KEY_DA_CONTA = 'aristory.save.v1.conta';
const NA_CONTA_FALSA = !TESTE_DE_NATAL && !NO_TESTE && !NO_BEBITO && !NO_PORTARIA && !NO_AEROPORTO && typeof location !== 'undefined' &&
  new URLSearchParams(location.search).has('contaFalsa');
const KEY = TESTE_DE_NATAL ? 'aristory.save.v1.natal-2026' : NO_TESTE ? KEY_DO_TESTE : NO_BEBITO ? KEY_DO_BEBITO : NO_PORTARIA ? KEY_DA_PORTARIA
  : NO_AEROPORTO ? KEY_DO_AEROPORTO : NA_CONTA_FALSA ? KEY_DA_CONTA : KEY_DO_JOGO;
/**
 * A conta na nuvem só vale para o save de verdade (`real`) ou para o dos
 * testes dela (`falsa`); nas outras páginas de teste, nunca.
 */
export const NUVEM_DESTA_PAGINA: 'real' | 'falsa' | null =
  NA_CONTA_FALSA ? 'falsa' : KEY === KEY_DO_JOGO ? 'real' : null;
/** a chave do save desta página (o de verdade, ou o de um teste) */
export const CHAVE_DO_SAVE = KEY;
/**
 * Onde fica a CÓPIA do save de antes de uma troca (o backup restaurado, a
 * nuvem): nenhuma troca apaga um progresso sem deixar ele guardado aqui.
 */
export const CHAVE_DA_COPIA = `${KEY}.antes`;
/** o progresso de antes do último código do computador do quarto (`eventos/codigos/`), para dar para desfazer */
const CHAVE_DO_PONTO = `${KEY}.antesDoCodigo`;
export interface PontoDeVolta { nome: string; quando: number }

/**
 * A EDIÇÃO DO HALLOWEEN no save de verdade (`eventos/Halloween.ts`).
 *
 * Na primeira vez que o jogo abre numa edição, o save esquece as fases de
 * antes dela (as flags `halloween:*`) e anota a edição. Na de 2026 isso é o
 * que tira o rastro do tempo em que o evento era construído escondido (antes
 * do save de teste, a etapa 1 jogada com `?halloween` gravava aqui — as
 * flags e a memória do convite); numa edição nova, é o que deixa a dupla
 * jogar a história de novo. As fantasias, as coroas e as outras memórias
 * ficam. Com o evento desligado, o save não é tocado: religado na mesma
 * edição, cada um continua de onde parou.
 */
function abrirEdicaoDoHalloween(dados: SaveData): void {
  if (!HALLOWEEN_NO_JOGO) return;
  const marca = `halloween:edicao-${EDICAO_DO_HALLOWEEN}`;
  if (dados.flags[marca]) return;
  for (const flag of Object.keys(dados.flags)) {
    if (flag.startsWith('halloween:')) delete dados.flags[flag];
  }
  if (EDICAO_DO_HALLOWEEN === '2026') dados.memories = dados.memories.filter((m) => !m.id.startsWith('halloween-'));
  dados.flags[marca] = true;
}

/**
 * Lê a lista de enfeites de um save desconhecido: o que não tiver `uid`
 * numérico e `id` texto sai, e posição com número estragado vira "guardado"
 * — enfeite perdido no chão não pode quebrar a cena, e no guardado ele volta
 * a ser escolhível.
 */
function normalizarDecoracoes(bruto: unknown): DecoracaoNoSave[] {
  if (!Array.isArray(bruto)) return [];
  const lista: DecoracaoNoSave[] = [];
  const vistos = new Set<number>();
  for (const d of bruto as Array<Partial<DecoracaoNoSave>>) {
    if (!d || typeof d.id !== 'string' || typeof d.uid !== 'number' || vistos.has(d.uid)) continue;
    vistos.add(d.uid);
    const p = d.posta;
    const ok = p && [p.x, p.z, p.giro].every((n) => typeof n === 'number' && Number.isFinite(n));
    // (enfeite sem `cena` é de antes do quintal: estava na estufa)
    const cena = p?.cena === 'quintal' ? 'quintal' : 'estufa';
    const aCaminho = !ok && d.aCaminho === true;
    // (preso em parede, em cima, pendurado ou de ponta a ponta: o resto do lugar)
    const ENCAIXES = ['parede', 'emCima', 'pendurado', 'pontaAPonta'] as const;
    const encaixe = ENCAIXES.find((e) => e === p?.encaixe);
    const num = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
    const ate = p?.ate && num(p.ate.x) && num(p.ate.y) && num(p.ate.z) ? { x: p.ate.x, y: p.ate.y, z: p.ate.z } : undefined;
    const presa = encaixe && num(p?.y) && (encaixe !== 'pontaAPonta' || ate)
      ? { encaixe, y: p!.y, ...(typeof p?.sup === 'string' ? { sup: p.sup } : {}), ...(ate ? { ate } : {}) }
      : null;
    // (encaixe estragado: volta ao baú, nunca some)
    const fica = ok && (!encaixe || presa);
    lista.push({
      uid: d.uid, id: d.id,
      posta: fica ? { x: p!.x, z: p!.z, giro: p!.giro, cena, ...(presa ?? {}) } : null,
      ...(aCaminho ? { aCaminho } : {}),
    });
  }
  return lista;
}

/** o progresso da apostila, do jeito que vai para o save */
interface ApostilaNoSave {
  estrelas: Record<string, number>;
  abertas: string[];
  /** o que a dupla escreveu na página de ANOTAÇÕES de cada lição (só texto, por `id` de lição) */
  anotacoes: Record<string, string>;
}

/** o tamanho máximo de uma página de anotações: uma folha pautada cheia, e sobra */
export const TETO_DE_ANOTACOES = 2000;

/** Save antigo não tem apostila; estrela fora de 1–3 ou id que não é texto somem. */
function normalizarApostila(bruto: unknown): ApostilaNoSave {
  const a = (bruto ?? {}) as Partial<ApostilaNoSave>;
  const estrelas: Record<string, number> = {};
  if (a.estrelas && typeof a.estrelas === 'object') {
    for (const [id, n] of Object.entries(a.estrelas)) {
      const v = Math.floor(Number(n));
      if (v >= 1 && v <= 3) estrelas[id] = v;
    }
  }
  const abertas = Array.isArray(a.abertas) ? a.abertas.filter((id): id is string => typeof id === 'string') : [];
  // save de antes das anotações: nenhuma; texto que não é texto ou em branco some
  const anotacoes: Record<string, string> = {};
  if (a.anotacoes && typeof a.anotacoes === 'object') {
    for (const [id, t] of Object.entries(a.anotacoes)) {
      if (typeof t === 'string' && t.trim()) anotacoes[id] = t.slice(0, TETO_DE_ANOTACOES);
    }
  }
  return { estrelas, abertas, anotacoes };
}

const EMPTY: SaveData = {
  version: 1,
  scene: '',
  flags: {},
  memories: [],
  stats: {},
  carteira: 0,
  compradas: [],
  premios: [],
  livro: [],
  decoracoes: [],
  apostila: { estrelas: {}, abertas: [], anotacoes: {} },
  bebitoBook: { comecadoEm: null, quemComecou: null, marcador: null, folhas: {} },
  vagaLumesSoltos: [],
  retomadas: {},
  tintas: {},
  bebitoMobile: normalizarFicha(undefined),
  inventarios: {},
};

/** Progresso guardado no proprio navegador: flags, memorias e contadores. */
export class SaveState {
  private data: SaveData;

  constructor() {
    this.data = SaveState.read();
    this.ultimo = this.noDisco();
    // a edição do Halloween também num save que acabou de nascer: sem a marca,
    // o próximo carregamento esqueceria as fases que ele já tiver jogado
    if (!NO_TESTE) abrirEdicaoDoHalloween(this.data);
  }

  private static read(): SaveData {
    try {
      // o save de teste começa do progresso de verdade, na primeira vez
      const raw = localStorage.getItem(KEY) ?? (!TESTE_DE_NATAL && (NO_TESTE || NO_BEBITO || NO_PORTARIA || NO_AEROPORTO) ? localStorage.getItem(KEY_DO_JOGO) : null);
      if (!raw) return structuredClone(EMPTY);
      return SaveState.normalizar(JSON.parse(raw) as Partial<SaveData>);
    } catch {
      return structuredClone(EMPTY);
    }
  }

  /**
   * CONFERE UM SAVE EM TEXTO antes de ele tomar o lugar do de agora (o backup
   * colado, a cópia da nuvem). O `read()` não serve de juiz: ele transforma
   * qualquer coisa em save vazio, em silêncio — aqui, o que não for um save da
   * versão 1 com as partes no formato certo é RECUSADO.
   */
  static validar(texto: string): boolean {
    try {
      const p = JSON.parse(texto) as Record<string, unknown>;
      const objeto = (v: unknown): boolean => !!v && typeof v === 'object' && !Array.isArray(v);
      if (!objeto(p) || p.version !== 1) return false;
      if (!objeto(p.flags) || !objeto(p.stats) || !Array.isArray(p.memories)) return false;
      if (p.scene !== undefined && typeof p.scene !== 'string') return false;
      if (p.inventarios !== undefined && !objeto(p.inventarios)) return false;
      SaveState.normalizar(p as Partial<SaveData>);
      return true;
    } catch {
      return false;
    }
  }

  private static normalizar(parsed: Partial<SaveData>): SaveData {
    {
      // `loadouts` era o guarda-roupa paralelo; hoje ele so serve de entrada
      // para a migracao, e some do save na primeira gravacao
      const antigos = (parsed as { loadouts?: Record<string, unknown> }).loadouts;
      const dados: SaveData = {
        version: 1,
        scene: parsed.scene ?? '',
        flags: parsed.flags ?? {},
        memories: parsed.memories ?? [],
        stats: parsed.stats ?? {},
        // save antigo não tem carteira: quem já jogava começa com zero, e não
        // com `NaN` — que envenenaria toda soma dali para a frente
        carteira: Math.max(0, Math.floor(Number(parsed.carteira) || 0)),
        // save de antes da boutique nao tem a lista: comeca vazia, e nunca
        // `undefined` — quem le isso faz `.includes` sem perguntar
        compradas: Array.isArray(parsed.compradas)
          ? parsed.compradas.filter((id): id is string => typeof id === 'string')
          : [],
        // idem: save de antes do quadro de inscricoes nao tem premio nenhum
        premios: Array.isArray(parsed.premios)
          ? parsed.premios.filter((id): id is string => typeof id === 'string')
          : [],
        // save de antes do livro das cartas: coleção vazia
        livro: Array.isArray(parsed.livro)
          ? parsed.livro.filter((id): id is string => typeof id === 'string')
          : [],
        // save de antes da lojinha: estufa sem enfeite nenhum
        decoracoes: normalizarDecoracoes(parsed.decoracoes),
        // save de antes da escola ter aula: nenhuma lição dada ainda
        apostila: normalizarApostila(parsed.apostila),
        // save de antes do caderninho: em branco
        bebitoBook: normalizarBebitoBook(parsed.bebitoBook),
        // save de antes do pote: nenhum vaga-lume solto
        vagaLumesSoltos: normalizarVagaLumesSoltos(parsed.vagaLumesSoltos),
        // save de antes do ponto de retorno: nenhuma rodada para continuar
        retomadas: parsed.retomadas && typeof parsed.retomadas === 'object' && !Array.isArray(parsed.retomadas)
          ? { ...parsed.retomadas }
          : {},
        // save de antes do ateliê de tinta: nada pintado
        tintas: normalizarTintas(parsed.tintas),
        // save de antes do carro: a ficha de fábrica; vaga ou detalhe que mudou depois é consertado na leitura
        bebitoMobile: normalizarFicha(parsed.bebitoMobile),
        inventarios: normalizarTodos(parsed.inventarios, antigos),
      };
      const chaveiros = normalizarChaveiros(parsed.chaveiros);
      if (chaveiros) dados.chaveiros = chaveiros;
      const roda = normalizarRoda(parsed.roda);
      if (roda) dados.roda = roda;
      return dados;
    }
  }

  /** um save do começo, em texto (a conta nova que escolhe começar do zero) */
  static textoDoZero(): string {
    const dados = structuredClone(EMPTY);
    if (!NO_TESTE) abrirEdicaoDoHalloween(dados);
    return JSON.stringify(dados);
  }

  /** o save inteiro em texto (o backup e a nuvem) */
  emTexto(): string {
    return JSON.stringify(this.data);
  }

  /**
   * TROCA O SAVE DESTA PÁGINA por outro (o backup restaurado, a cópia da
   * nuvem) — só se ele passar na `validar`. O de agora fica guardado na
   * `CHAVE_DA_COPIA`, e o save CONGELA até a página recarregar: sem isso, o
   * jogo que ainda está rodando gravaria o progresso velho da memória por
   * cima do novo no próximo passo.
   */
  substituirPor(texto: string, guardarCopia = true): boolean {
    if (!SaveState.validar(texto)) return false;
    try {
      // (a nuvem pede para NÃO guardar quando o de agora já está na conta: senão
      // uma troca à toa apagaria da cópia um progresso que perdeu de verdade)
      const atual = localStorage.getItem(KEY);
      if (atual && guardarCopia) localStorage.setItem(CHAVE_DA_COPIA, atual);
      localStorage.setItem(KEY, texto);
    } catch {
      return false;
    }
    this.congelado = true;
    return true;
  }

  /** guarda o progresso de agora para poder voltar a ele (um só: o mais novo) */
  guardarPonto(nome: string): boolean {
    try { localStorage.setItem(CHAVE_DO_PONTO, JSON.stringify({ nome, quando: Date.now(), save: this.emTexto() })); return true; } catch { return false; }
  }
  private lerPonto(): (PontoDeVolta & { save: string }) | null {
    try {
      const p = JSON.parse(localStorage.getItem(CHAVE_DO_PONTO) ?? 'null') as (PontoDeVolta & { save: string }) | null;
      return p && typeof p.nome === 'string' && Number.isFinite(p.quando) && typeof p.save === 'string' ? p : null;
    } catch { return null; }
  }
  /** o ponto guardado; só vale se o save de agora tem a marca `flag` dele (outra conta no mesmo aparelho não o vê) */
  pontoDeVolta(flag: (nome: string) => string): PontoDeVolta | null {
    const p = this.lerPonto();
    return p && this.flag(flag(p.nome)) ? { nome: p.nome, quando: p.quando } : null;
  }
  /** volta ao ponto guardado (o de agora vai para a cópia de sempre); quem chama recarrega a página */
  voltarAoPonto(): boolean {
    const p = this.lerPonto();
    if (!p || !this.substituirPor(p.save)) return false;
    try { localStorage.removeItem(CHAVE_DO_PONTO); } catch { /* sem espaço ou sem permissão: o progresso já voltou */ }
    return true;
  }

  /** depois de uma troca, nada mais grava até a página recarregar */
  private congelado = false;

  /**
   * DUAS ABAS DO JOGO no mesmo aparelho dividem o mesmo save, e cada uma guarda o dela na memória: a antiga, ao gravar
   * qualquer coisa, apagava o que se jogou na nova. A aba que descobre que outra gravou depois dela PARA de gravar, e
   * recarrega quando alguém volta a ela (`main.ts`).
   */
  abaVelha = false;
  /** o texto que esta aba gravou (ou leu) por último */
  private ultimo: string | null = null;
  private noDisco(): string | null { try { return localStorage.getItem(KEY); } catch { return null; } }
  outraAbaGravou(): boolean {
    const disco = this.noDisco();
    if (!this.congelado && disco !== null && disco !== this.ultimo) this.abaVelha = true;
    return this.abaVelha;
  }

  /** quem quer saber de cada gravação (a nuvem): recebe o save em texto */
  static aoGravar: ((texto: string) => void) | null = null;

  private persist(): void {
    if (this.congelado || this.abaVelha) return;
    try {
      const texto = JSON.stringify(this.data);
      localStorage.setItem(KEY, texto);
      this.ultimo = texto;
      SaveState.aoGravar?.(texto);
    } catch {
      /* modo anonimo ou storage cheio: o jogo continua, so nao salva */
    }
  }

  get scene(): string {
    return this.data.scene;
  }

  set scene(id: string) {
    this.data.scene = id;
    this.persist();
  }

  flag(key: string): boolean {
    return this.data.flags[key] === true;
  }

  setFlag(key: string, value = true): void {
    this.data.flags[key] = value;
    this.persist();
  }

  // ------------------------------------------------------- o Bebito Mobile

  /** A ficha do carro (uma cópia: quem quer mudar passa por `salvarFichaDoBebitoMobile`). */
  fichaDoBebitoMobile(): FichaDoBebitoMobile {
    return copiarFicha(this.data.bebitoMobile);
  }

  /** Guarda a ficha do carro, já conferida (cor, placa e detalhe tortos voltam ao padrão). */
  salvarFichaDoBebitoMobile(ficha: FichaDoBebitoMobile): void {
    this.data.bebitoMobile = normalizarFicha(ficha);
    this.persist();
  }

  // ------------------------------------------------------------- tintas

  /** As peças que esta pessoa pintou no ateliê (id → tinta). */
  tintasDe(quem: string): Readonly<Record<string, TintaDaPeca>> {
    return this.data.tintas[quem] ?? {};
  }

  /**
   * Pinta uma parte de uma peça de uma pessoa. `null` devolve aquela parte à
   * cor original; a peça que volta inteira ao original sai da lista.
   */
  pintar(quem: string, id: string, parte: ParteDaTinta, cor: number | null): void {
    const dela = (this.data.tintas[quem] ??= {});
    const tinta: TintaDaPeca = { ...dela[id] };
    if (cor === null) delete tinta[parte];
    else tinta[parte] = cor;
    if (tinta.cor === undefined && tinta.detalhe === undefined) delete dela[id];
    else dela[id] = tinta;
    if (Object.keys(dela).length === 0) delete this.data.tintas[quem];
    this.persist();
  }

  // ------------------------------------------------------------- carteira

  get carteira(): number {
    return this.data.carteira;
  }

  /** Entra dinheiro. Devolve o saldo novo. */
  ganhar(quanto: number): number {
    this.data.carteira += Math.max(0, Math.round(quanto));
    this.persist();
    return this.data.carteira;
  }

  /**
   * Sai dinheiro, e SÓ se tiver. Devolve `false` sem tirar nada quando falta —
   * é o que deixa a loja perguntar "dá para comprar?" e pagar na mesma chamada,
   * sem duas leituras que podem discordar entre si.
   */
  gastar(quanto: number): boolean {
    const preco = Math.max(0, Math.round(quanto));
    if (preco > this.data.carteira) return false;
    this.data.carteira -= preco;
    this.persist();
    return true;
  }

  // ------------------------------------------------------- o que foi pago

  /** ids de tudo que ja foi comprado na boutique, na ordem em que foi pago */
  get compradas(): readonly string[] {
    return this.data.compradas;
  }

  /** Ja pagaram por esta peca alguma vez? Nao olha o inventario de proposito. */
  comprou(id: string): boolean {
    return this.data.compradas.includes(id);
  }

  /** Anota a compra. Idempotente: pagar de novo pela mesma peca nao existe. */
  registrarCompra(id: string): void {
    if (this.data.compradas.includes(id)) return;
    this.data.compradas.push(id);
    this.persist();
  }

  /** ids das pecas de premio ja resgatadas no quadro de inscricoes */
  get premios(): readonly string[] {
    return this.data.premios;
  }

  /** Ja pegaram este premio? */
  ganhouPremio(id: string): boolean {
    return this.data.premios.includes(id);
  }

  /** Anota o premio resgatado. Idempotente, como a compra. */
  registrarPremio(id: string): void {
    if (this.data.premios.includes(id)) return;
    this.data.premios.push(id);
    this.persist();
  }

  // ------------------------------------------------------- os chaveiros

  /** quantos a dupla tem de cada um */
  get chaveiros(): Readonly<Record<string, number>> {
    return this.data.chaveiros?.tem ?? {};
  }

  /** o que esta pessoa leva na cintura */
  chaveiroDe(quem: string): string | null {
    return this.data.chaveiros?.usa[quem] ?? null;
  }

  /** Mais um na coleção do casal. Devolve quantos deste há agora (0: não existe chaveiro com esse id). */
  ganharChaveiro(id: string): number {
    if (!chaveiroPorId(id)) return 0;
    const c = (this.data.chaveiros ??= { tem: {}, usa: {} });
    c.tem[id] = Math.min(999, (c.tem[id] ?? 0) + 1);
    this.persist();
    return c.tem[id];
  }

  /** Pendura (ou tira, com `null`): só o que a dupla tem. */
  pendurarChaveiro(quem: string, id: string | null): boolean {
    const c = this.data.chaveiros;
    if (!c || (id !== null && !c.tem[id])) return false;
    if (id === null) delete c.usa[quem]; else c.usa[quem] = id;
    this.persist();
    return true;
  }

  // ------------------------------------------------------- a roda d'água

  /** as fichas e as moedinhas que a dupla tem, e quantas vezes a roda girou */
  get roda(): Readonly<RodaNoSave> {
    return this.data.roda ?? rodaNova();
  }

  /** moedinhas que o rio devolveu (a pescaria); valem na troca como as dos repetidos */
  ganharMoedinhas(n: number): number {
    const r = (this.data.roda ??= rodaNova());
    r.moedinhas = Math.max(0, Math.min(9999, r.moedinhas + Math.floor(n)));
    this.persist();
    return r.moedinhas;
  }

  ganharFichas(n: number): number {
    const r = (this.data.roda ??= rodaNova());
    r.fichas = Math.max(0, Math.min(999, r.fichas + Math.floor(n)));
    this.persist();
    return r.fichas;
  }

  /** A ficha da casa, uma por dia: `true` se a de hoje ainda não tinha sido pega. */
  pegarFichaDoDia(): boolean {
    const r = (this.data.roda ??= rodaNova()), d = hoje();
    if (r.dia === d) return false;
    r.dia = d;
    this.ganharFichas(1);
    return true;
  }

  /** GIRAR: gasta uma ficha e já põe na coleção o que saiu (a animação vem depois: recarregar no meio não perde nada). */
  girarARoda(qual: RodaDagua = 'vovô'): OQueSaiu | null {
    const r = this.data.roda;
    if (!r || r.fichas < 1) return null;
    r.fichas--;
    const saiu = girar(r, this.chaveiros, Math.random, qual);
    this.ganharChaveiro(saiu.id);
    return saiu;
  }

  /** TROCAR moedinhas pelo que falta. */
  trocarMoedinhas(id: string): boolean {
    const r = this.data.roda, preco = precoDe(id, this.chaveiros);
    if (!r || preco === null || r.moedinhas < preco) return false;
    r.moedinhas -= preco;
    this.ganharChaveiro(id);
    return true;
  }

  // ------------------------------------------------------- as koisinhas, do lado de lá

  get avesso(): Readonly<ContasDoAvesso> { return this.data.roda?.avesso ?? contasNovas(); }
  private contasDeLa(): ContasDoAvesso { return ((this.data.roda ??= rodaNova()).avesso ??= contasNovas()); }
  ganharKoisinhas(n: number): number { const c = this.contasDeLa(); c.koisinhas = Math.max(0, Math.min(999, c.koisinhas + Math.floor(n))); this.persist(); return c.koisinhas; }
  /** a da casa, uma por dia: `true` se a de hoje ainda não tinha sido pega */
  pegarKoisinhaDoDia(): boolean { const c = this.contasDeLa(), d = hoje(); if (c.dia === d) return false; c.dia = d; this.ganharKoisinhas(1); return true; }
  /** A CÓCEGA: gasta uma koisinha e já põe na coleção o que voou (a animação vem depois) */
  fazerCocega(): OQueEspirrou | null { const c = this.contasDeLa(); if (c.koisinhas < 1) return null; c.koisinhas--; const veio = espirrar(c, this.chaveiros); this.ganharChaveiro(veio.id); return veio; }

  // ------------------------------------------------ os enfeites da estufa

  get decoracoes(): readonly DecoracaoNoSave[] {
    return this.data.decoracoes;
  }

  /** Troca a lista inteira (a estufa é quem sabe onde cada um está). */
  salvarDecoracoes(lista: readonly DecoracaoNoSave[]): void {
    this.data.decoracoes = normalizarDecoracoes(lista);
    this.persist();
  }

  // ------------------------------------------------ a apostila do Gatito

  /** as estrelas de cada lição concluída e as lições já dadas numa aula */
  get apostila(): {
    estrelas: Readonly<Record<string, number>>;
    abertas: readonly string[];
    anotacoes: Readonly<Record<string, string>>;
  } {
    return this.data.apostila;
  }

  /** O texto da página de anotações de uma lição (em branco apaga). Guardado na hora. */
  anotarLicao(id: string, texto: string): void {
    const t = texto.slice(0, TETO_DE_ANOTACOES);
    if (t.trim()) this.data.apostila.anotacoes[id] = t;
    else delete this.data.apostila.anotacoes[id];
    this.persist();
  }

  /** O Gatito deu a lição numa aula: a partir daqui o livro deixa ler. */
  abrirLicao(id: string): void {
    if (this.data.apostila.abertas.includes(id)) return;
    this.data.apostila.abertas.push(id);
    this.persist();
  }

  /** Lição concluída: guarda as estrelas se forem a MELHOR vez. Devolve se melhorou. */
  concluirLicao(id: string, estrelas: number): boolean {
    const n = Math.max(1, Math.min(3, Math.floor(estrelas)));
    if ((this.data.apostila.estrelas[id] ?? 0) >= n) return false;
    this.data.apostila.estrelas[id] = n;
    this.persist();
    return true;
  }

  // ------------------------------------------------ o Bebito book

  /** o caderninho dos planos, do jeito que está no save */
  get bebitoBook(): Readonly<BebitoBookNoSave> {
    return this.data.bebitoBook;
  }

  /** O caderno inteiro, de uma vez: o livro manda depois de cada letra (com um respiro). */
  salvarBebitoBook(caderno: BebitoBookNoSave): void {
    this.data.bebitoBook = normalizarBebitoBook(caderno);
    this.persist();
  }

  // ------------------------------------------------ os vaga-lumes soltos

  get vagaLumesSoltos(): readonly VagaLumesSoltosNoSave[] {
    return this.data.vagaLumesSoltos;
  }

  /** mais um ponto de vaga-lumes soltos (os mais antigos saem quando passa do teto) */
  soltarVagaLumes(ponto: VagaLumesSoltosNoSave): void {
    this.data.vagaLumesSoltos = normalizarVagaLumesSoltos([...this.data.vagaLumesSoltos, ponto]);
    this.persist();
  }

  // ------------------------------------------------ o livro das cartas

  /** as cartas do jardim já escolhidas alguma vez, na ordem em que apareceram */
  get livro(): readonly string[] {
    return this.data.livro;
  }

  /** Põe a carta no livro. Devolve se ela era NOVA (a primeira vez que saiu). */
  desbloquearCarta(id: string): boolean {
    if (this.data.livro.includes(id)) return false;
    this.data.livro.push(id);
    this.persist();
    return true;
  }

  // ------------------------------------------------ os pontos de retorno

  /** o ponto de retorno guardado nesta chave (uma cópia), ou `null` */
  retomada(chave: string): unknown {
    const dados = this.data.retomadas[chave];
    return dados === undefined || dados === null ? null : structuredClone(dados);
  }

  /**
   * Grava (ou apaga, com `null`) o ponto de retorno desta chave. Guarda uma
   * CÓPIA: o save regrava tudo a cada `persist`, e um objeto vivo da rodada
   * guardado por referência sairia diferente na gravação seguinte.
   */
  guardarRetomada(chave: string, dados: unknown): void {
    if (dados === null || dados === undefined) delete this.data.retomadas[chave];
    else this.data.retomadas[chave] = structuredClone(dados);
    this.persist();
  }

  bump(key: string, by = 1): number {
    this.data.stats[key] = (this.data.stats[key] ?? 0) + by;
    this.persist();
    return this.data.stats[key];
  }

  stat(key: string): number {
    return this.data.stats[key] ?? 0;
  }

  get memories(): readonly SavedMemory[] {
    return this.data.memories;
  }

  hasMemory(id: string): boolean {
    return this.data.memories.some((m) => m.id === id);
  }

  /**
   * Guarda uma memoria nova. Devolve `false` se ela ja existia — e e esse
   * `false` que impede o jogo de anunciar duas vezes a mesma lembranca.
   *
   * MEMORIA JA GUARDADA TEM O TEXTO ATUALIZADO. O titulo e a legenda ficam
   * congelados no save no instante em que a lembranca entrou, entao renomear
   * um personagem deixava o diario com o nome velho para sempre: a girafa
   * virou Gina e a entrada continuava dizendo "A girafa da portaria". A `at`
   * NAO muda — o dia em que aquilo aconteceu continua sendo aquele.
   */
  addMemory(m: Omit<SavedMemory, 'at'>): boolean {
    const jaTem = this.data.memories.find((x) => x.id === m.id);
    if (jaTem) {
      Object.assign(jaTem, m, { at: jaTem.at });
      this.persist();
      return false;
    }
    this.data.memories.push({ ...m, at: Date.now() });
    this.persist();
    return true;
  }

  // ------------------------------------------------------------- mochila
  //
  // Tudo aqui pede `quem`: o id da ficha do dono. Nao ha mochila "do jogador" —
  // ha a do Ari e a do Renan, e o T so muda qual delas a tela mostra. E o que
  // deixa o morango na mao do Renan mesmo quando quem anda e o Ari.

  /** A mochila de alguem, criada vazia na primeira vez que e pedida. */
  private de(quem: string): SaveInventario {
    let inv = this.data.inventarios[quem];
    if (!inv) {
      inv = inventarioVazio();
      this.data.inventarios[quem] = inv;
    }
    return inv;
  }

  maos(quem: string): ReadonlyArray<ItemDef | null> {
    return this.de(quem).mao;
  }

  vestiveis(quem: string): ReadonlyArray<ItemDef | null> {
    return this.de(quem).vestiveis;
  }

  /** O guarda-roupa: o que a pessoa tem de roupa e nao esta vestindo. */
  acervo(quem: string): ReadonlyArray<ItemDef> {
    return this.de(quem).acervo;
  }

  /**
   * O que a pessoa esta vestindo, lido das vagas.
   *
   * Nao ha estado separado: a vaga E o loadout. Foi assim que o guarda-roupa
   * deixou de ser um segundo armazenamento paralelo ao inventario.
   */
  loadout(quem: string): Loadout {
    const l: Loadout = {};
    this.de(quem).vestiveis.forEach((item, i) => {
      if (item) l[SLOTS_ROUPA[i]] = item.id;
    });
    return l;
  }

  slotAtivo(quem: string): number {
    return this.de(quem).ativo;
  }

  /** Fora de 0..4 e ignorado: a vaga principal sempre existe. */
  setSlotAtivo(quem: string, i: number): void {
    if (i < 0 || i >= SLOTS_MAO) return;
    this.de(quem).ativo = i;
    this.persist();
  }

  /** O item da vaga principal, que e o que esta de fato na mao. */
  itemAtivo(quem: string): ItemDef | null {
    const inv = this.de(quem);
    return inv.mao[inv.ativo] ?? null;
  }

  achouItem(quem: string, id: string): boolean {
    const inv = this.de(quem);
    return inv.mao.some((i) => i?.id === id)
      || inv.vestiveis.some((i) => i?.id === id)
      || inv.acervo.some((i) => i.id === id);
  }

  /**
   * Coleta com auto-stash.
   *
   * A vaga principal tem prioridade; ocupada, a varredura comeca na VIZINHA
   * dela e da a volta — `(ativo + n) % 5`. Isso visita as outras quatro exatamente
   * uma vez, sem precisar pular a principal no meio do laco, e faz o item novo
   * cair ao lado do que ja esta na mao em vez de sempre no comeco da lista.
   *
   * Nada e escrito antes de haver vaga confirmada: nao existe caminho em que um
   * item entre por cima de outro.
   */
  pegar(quem: string, item: ItemDef): Coleta {
    if (this.achouItem(quem, item.id)) return 'repetido';
    // acessorio tenta vestir primeiro: ganhou o chapeu de campeao, ja sai com
    // ele na cabeca
    if (item.tipo === 'vestivel' && this.vestir(quem, item)) return 'guardado';
    // vaga do corpo ocupada: roupa cosmetica cai no guarda-roupa, nao na mao.
    // E a diferenca entre "guardei a peca" e "estou carregando um vestido".
    if (ehCosmetico(item)) return this.guardarNoAcervo(quem, item);
    const inv = this.de(quem);

    if (inv.mao[inv.ativo] === null) {
      inv.mao[inv.ativo] = item;
      this.persist();
      return 'mao';
    }

    for (let n = 1; n < SLOTS_MAO; n++) {
      const i = (inv.ativo + n) % SLOTS_MAO;
      if (inv.mao[i] === null) {
        inv.mao[i] = item;
        this.persist();
        return 'guardado';
      }
    }
    return 'cheio';
  }

  /**
   * Guarda na mochila SEM vestir.
   *
   * O `pegar` veste o acessorio na hora, e e o certo para um premio ou uma
   * compra — ninguem ganha patins para deixar na mochila. Mas o armario
   * ENTREGA: as pecas tem que chegar na mao para a pessoa escolher o que vestir,
   * senao abrir o armario ja veste tudo sozinho e nao sobra nada para olhar.
   */
  guardar(quem: string, item: ItemDef): Coleta {
    if (this.achouItem(quem, item.id)) return 'repetido';
    // roupa nao ocupa vaga de mao: ela vai para o armario, que e de onde o
    // painel do guarda-roupa tira o que mostrar
    if (ehCosmetico(item)) return this.guardarNoAcervo(quem, item);
    const inv = this.de(quem);
    if (inv.mao[inv.ativo] === null) {
      inv.mao[inv.ativo] = item;
      this.persist();
      return 'mao';
    }
    for (let n = 1; n < SLOTS_MAO; n++) {
      const i = (inv.ativo + n) % SLOTS_MAO;
      if (inv.mao[i] === null) {
        inv.mao[i] = item;
        this.persist();
        return 'guardado';
      }
    }
    return 'cheio';
  }

  /**
   * Poe uma peca no guarda-roupa.
   *
   * Nunca devolve `cheio`: o armario nao tem tamanho. Devolve `guardado` para
   * quem chama poder dizer "foi pro armario" sem saber onde o armario mora.
   */
  guardarNoAcervo(quem: string, item: ItemDef): Coleta {
    if (!podeMorarEm(item, 'acervo')) return 'cheio';
    if (this.achouItem(quem, item.id)) return 'repetido';
    this.de(quem).acervo.push(item);
    this.persist();
    return 'guardado';
  }

  /** Tira uma peca do guarda-roupa e devolve a ficha dela, se estava la. */
  tirarDoAcervo(quem: string, id: string): ItemDef | null {
    const acervo = this.de(quem).acervo;
    const i = acervo.findIndex((item) => item.id === id);
    if (i < 0) return null;
    const [item] = acervo.splice(i, 1);
    this.persist();
    return item;
  }

  /**
   * Veste um acessorio numa vaga escolhida (ou na primeira livre).
   *
   * Item de mao e RECUSADO, nao convertido. A versao antiga carimbava
   * `tipo: 'vestivel'` no que chegasse, e era por isso que dava para vestir
   * sorvete: o dado mentia sobre o proprio item para caber na vaga.
   *
   * Peca que a pessoa JA TEM so entra se ela estiver no armario — vestir uma
   * roupa guardada e tirar ela de la e por no corpo, e e o caminho normal do
   * painel. O que nao pode existir e a mesma peca em dois lugares, e e por
   * isso que a saida do armario acontece aqui dentro, no mesmo movimento.
   */
  vestir(quem: string, item: ItemDef): boolean {
    if (!podeMorarEm(item, 'vestivel')) return false;
    // a vaga NAO e escolhida por quem chama: ela vem do corpo
    const onde = vagaDoCorpo(item);
    if (onde < 0) return false;
    const vagas = this.de(quem).vestiveis;
    if (vagas[onde] !== null) return false;
    if (this.achouItem(quem, item.id) && !this.tirarDoAcervo(quem, item.id)) {
      // ja esta no corpo ou na mochila: quem move de la e o `mover`, que sabe
      // esvaziar a vaga de origem
      return false;
    }
    vagas[onde] = item;
    this.persist();
    return true;
  }

  despir(quem: string, slot: number): void {
    if (slot < 0 || slot >= SLOTS_VESTIVEL) return;
    this.de(quem).vestiveis[slot] = null;
    this.persist();
  }

  /**
   * Move um item de uma vaga para outra, dentro da mesma mochila.
   *
   * Destino ocupado TROCA os dois em vez de apagar — e a mesma regra do
   * auto-stash: nada se perde por acidente. Mas a troca so acontece se AS DUAS
   * pontas couberem: sorvete nao vira acessorio por ter caido numa vaga de
   * vestimenta.
   *
   * O `ativo` nao precisa de manutencao: ele e um indice, nao uma copia. Sair
   * da vaga principal esvazia a mao sozinho; entrar nela enche.
   */
  mover(quem: string, de: Vaga, para: Vaga): boolean {
    const inv = this.de(quem);
    const lista = (v: Vaga): (ItemDef | null)[] =>
      v.lista === 'mao' ? inv.mao : inv.vestiveis;
    const cabe = (v: Vaga): boolean =>
      v.indice >= 0 && v.indice < (v.lista === 'mao' ? SLOTS_MAO : SLOTS_VESTIVEL);

    if (!cabe(de) || !cabe(para)) return false;
    if (de.lista === para.lista && de.indice === para.indice) return false;

    const origem = lista(de);
    const destino = lista(para);
    const item = origem[de.indice];
    if (!item) return false; // arrastar vaga vazia nao faz nada

    // A TRAVA DE CATEGORIA. O item tem que caber na lista de destino pelo que
    // ELE e, e a troca so vale se o item deslocado tambem couber de volta.
    //
    // E aqui que "roupa so troca no armario" acontece de verdade: um vestido
    // na vaga do tronco nao cabe na lista `mao`, entao arrastar ele para fora
    // do corpo simplesmente nao vale. Os patins cabem, porque sao funcionais.
    if (!podeMorarEm(item, para.lista)) return false;
    // e, na vestimenta, tem que ser A vaga daquela parte do corpo: bota nao
    // entra na vaga da cabeca so porque o dedo soltou ali
    if (para.lista === 'vestivel' && vagaDoCorpo(item) !== para.indice) return false;
    const trocado = destino[para.indice];
    if (trocado && !podeMorarEm(trocado, de.lista)) return false;
    if (de.lista === 'vestivel' && trocado && vagaDoCorpo(trocado) !== de.indice) return false;

    destino[para.indice] = item;
    origem[de.indice] = trocado ?? null;
    this.persist();
    return true;
  }

  /** Tira o item de onde quer que ele esteja — vaga, corpo ou armario. */
  largar(quem: string, id: string): boolean {
    const inv = this.de(quem);
    let achou = false;
    for (const vagas of [inv.mao, inv.vestiveis]) {
      const i = vagas.findIndex((item) => item?.id === id);
      if (i >= 0) {
        vagas[i] = null;
        achou = true;
      }
    }
    const noArmario = inv.acervo.findIndex((item) => item.id === id);
    if (noArmario >= 0) {
      inv.acervo.splice(noArmario, 1);
      achou = true;
    }
    if (achou) this.persist();
    return achou;
  }

  reset(): void {
    this.data = structuredClone(EMPTY);
    if (!NO_TESTE) abrirEdicaoDoHalloween(this.data);
    this.persist();
  }
}
