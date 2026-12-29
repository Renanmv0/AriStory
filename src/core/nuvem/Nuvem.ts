/**
 * A CONTA NA NUVEM — o motor que leva o save do aparelho para a conta Google
 * de quem joga, e traz de volta em outro aparelho (docs/CONTA.md).
 *
 * Cada conta tem UM save na nuvem; o do aparelho continua sendo o que o jogo
 * usa (`SaveState`, no `localStorage`), e este motor só copia de um lado para
 * o outro. As regras, nesta ordem de importância:
 *
 * 1. NUNCA SE PERDE PROGRESSO SEM PERGUNTAR. Quando os dois lados mudaram
 *    (jogou no celular sem internet e no computador), o jogo JUNTA os dois
 *    (`juntar.ts`) a partir da BASE, o save da última vez em que estavam
 *    iguais (em `…nuvem.base`). Quando não há base, quando o aparelho
 *    encontra a conta pela primeira vez com um progresso diferente, ou quando
 *    um dos lados tem MENOS memórias (o "Recomeçar", um save que o
 *    navegador estragou), o jogo PERGUNTA com o resumo dos dois. E o lado que
 *    perde fica guardado: o do aparelho na cópia `…antes` (a mesma do
 *    backup), o da nuvem no campo `anterior` do documento.
 * 2. QUEM É MAIS NOVO É A REVISÃO, não o relógio. Cada gravação na nuvem sobe
 *    a revisão em um, numa transação que confere se ninguém gravou no meio. O
 *    aparelho lembra a revisão e o "jeito" (hash) do save da última vez que
 *    os dois estavam iguais (a MARCA, em `…nuvem`): o que mudou aqui é o save
 *    que já não bate com o hash; o que mudou lá é a revisão que subiu.
 * 3. O RESTO É SOZINHO: só um lado mudou → vai (a cada 30 s, ao sair da aba
 *    e antes do "Sair") ou vem (ao abrir o jogo e ao voltar para a aba). Vir
 *    troca o save e RECARREGA a página, como o backup restaurado: o jogo
 *    nunca troca o save com a cena rodando. E espera uma hora CALMA (`calmo`):
 *    ninguém perde uma partida, nem responde a pergunta com o dedo que estava
 *    pulando na Cachoeira Acima.
 * 4. ENTRE PERGUNTAR À CONTA E OUVIR A RESPOSTA O JOGO CONTINUA. Quem decide lê
 *    o save do aparelho de novo na hora, e nunca usa o de antes da conversa.
 *
 * O motor não conhece o Firebase: ele recebe um `BackendDaNuvem` (o de
 * verdade, `firebase.ts`, ou o falso dos testes, `nuvemFalsa.ts`).
 */
import { juntarSaves } from './juntar';
import { ErroDaNuvem, type BackendDaNuvem, type ContaDaNuvem, type DocDaNuvem } from './tipos';

/** o que a pergunta mostra de cada lado */
export interface ResumoDoSave {
  memorias: number;
  carteira: number;
  fichas: number;
  chaveiros: number;
  /** save do começo, sem nada jogado */
  vazio: boolean;
}

export interface PerguntaDaNuvem {
  /**
   * - `primeira-vez`: este aparelho encontrou a conta agora, e os dois têm progresso diferente;
   * - `os-dois-mudaram`: jogou aqui e em outro aparelho desde a última vez que se falaram;
   * - `menos-progresso`: este aparelho tem menos memórias que a conta (recomeçou?);
   * - `outra-conta`: a conta é nova, e o progresso deste aparelho é o de OUTRA conta
   *   que saiu daqui (o celular de um, emprestado para o outro entrar).
   */
  motivo: 'primeira-vez' | 'os-dois-mudaram' | 'menos-progresso' | 'outra-conta';
  aqui: ResumoDoSave;
  /** (na `outra-conta` a conta não tem save: vem vazio, e `quando` 0) */
  conta: ResumoDoSave & { quando: number; aparelho: string };
  /** a última tentativa de responder não deu certo (sem internet) */
  aviso?: string;
}

export type EstadoDaNuvem =
  | { tipo: 'carregando' }
  | { tipo: 'fora'; aviso?: string }
  | { tipo: 'entrando' }
  | { tipo: 'em-dia'; conta: ContaDaNuvem; quando: number }
  | { tipo: 'guardando'; conta: ContaDaNuvem }
  | { tipo: 'sem-internet'; conta: ContaDaNuvem }
  | { tipo: 'perguntando'; conta: ContaDaNuvem; pergunta: PerguntaDaNuvem }
  | { tipo: 'trazendo'; conta: ContaDaNuvem }
  /** outro aparelho jogou, e aqui alguém está no meio de alguma coisa: espera a hora calma */
  | { tipo: 'esperando'; conta: ContaDaNuvem }
  | { tipo: 'erro'; conta: ContaDaNuvem | null; aviso: string };

/** o que o motor precisa do jogo */
export interface PontesDaNuvem {
  /** a chave do save desta página (`CHAVE_DO_SAVE`) */
  chave: string;
  /** o save como estava ANTES do jogo abrir (o jogo regrava ao abrir, e isso não é "mudou aqui") */
  textoNaAbertura: string | null;
  /**
   * Troca o save do aparelho (`SaveState.substituirPor`); `false` se não for
   * um save válido. `guardarCopia` falso não mexe na cópia `…antes` (o de
   * agora já está na conta, não perde nada).
   */
  trocarSave(texto: string, guardarCopia: boolean): boolean;
  /** um save do começo, em texto */
  saveDoZero(): string;
  /** recarrega a página com o save novo */
  recarregar(): void;
  /** ninguém está no meio de um minigame, de uma cena ou de uma fala? (só aí o save troca, ou a pergunta abre) */
  calmo(): boolean;
}

/** a lembrança da última vez que o aparelho e a conta estavam iguais */
interface Marca {
  uid: string;
  revisao: number;
  hash: string;
}

/** o último envio, anotado antes de sair */
interface Ida extends Marca { texto?: string }

/** o documento passa de 1 MiB no Firestore; o `anterior` só vai junto se couber com folga */
const TETO_DO_DOCUMENTO = 900_000;

/** um hash de texto (cyrb53): só para saber se o save mudou */
export function hashDoSave(texto: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < texto.length; i++) {
    const c = texto.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

export function resumir(texto: string | null): ResumoDoSave {
  try {
    const s = JSON.parse(texto ?? '') as { memories?: unknown[]; carteira?: number; stats?: object; roda?: { fichas?: number }; chaveiros?: { tem?: object } };
    const memorias = Array.isArray(s.memories) ? s.memories.length : 0;
    const carteira = Math.max(0, Math.floor(Number(s.carteira) || 0));
    const contadores = s.stats && typeof s.stats === 'object' ? Object.keys(s.stats).length : 0;
    // (as flags não contam: o jogo de começo já tem a da edição do Halloween)
    return { memorias, carteira, fichas: Math.max(0, Math.floor(Number(s.roda?.fichas) || 0)), chaveiros: Object.keys(s.chaveiros?.tem ?? {}).length, vazio: memorias === 0 && carteira === 0 && contadores === 0 };
  } catch {
    return { memorias: 0, carteira: 0, fichas: 0, chaveiros: 0, vazio: true };
  }
}

/**
 * O save daqui tem menos que o da conta? (e aí subir sozinho apagaria
 * progresso). Pelas MEMÓRIAS, que jogando só aumentam — o dinheiro se gasta,
 * e as flags sobem e descem (o carro muda de lugar, a edição do Halloween
 * apaga as dela) —, e pelo save do começo contra um jogado.
 */
function temMenos(aqui: string, conta: string): boolean {
  const a = resumir(aqui);
  const c = resumir(conta);
  return a.memorias < c.memorias || (a.vazio && !c.vazio);
}

/** "iPhone · Safari", "Windows · Chrome": só para a pergunta dizer de onde veio */
export function nomeDoAparelho(ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''): string {
  const sistema = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android'
    : /Macintosh/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : 'aparelho';
  const navegador = /Edg\//.test(ua) ? 'Edge' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /CriOS|Chrome/.test(ua) ? 'Chrome'
    : /Safari/.test(ua) ? 'Safari' : 'navegador';
  return `${sistema} · ${navegador}`;
}

/** a TRILHA da conta (`DocDaNuvem.aparelho`): por ela um aparelho sabe que um envio sem resposta chegou, mesmo que outro já tenha gravado depois */
const PASSOS_DA_TRILHA = 8;
const curto = (hash: string): string => hash.slice(-7);
const trilhaDe = (doc: DocDaNuvem | null): string[] => doc?.aparelho.split(' #')[1]?.split(',') ?? [];
const soONome = (aparelho: string): string => aparelho.split(' #')[0];

export class Nuvem {
  estado: EstadoDaNuvem = { tipo: 'carregando' };
  /** a tela se redesenha por aqui */
  aoMudar: ((estado: EstadoDaNuvem) => void) | null = null;

  private backend: BackendDaNuvem | null = null;
  private conta: ContaDaNuvem | null = null;
  /** uma conversa com a nuvem de cada vez */
  private ocupado = false;
  /** o documento da conta que a pergunta aberta mostra (`null` na `outra-conta`: a conta não tem save) */
  private docDaPergunta: DocDaNuvem | null = null;
  /** conta as mudanças de estado (para saber se um passo mexeu nele) */
  private mudancas = 0;

  constructor(
    private readonly pontes: PontesDaNuvem,
    private readonly carregarBackend: () => Promise<BackendDaNuvem>,
  ) {}

  /** ao abrir o jogo: carrega o banco, vê se alguém já entrou neste aparelho, e se acerta com a conta */
  async iniciar(): Promise<void> {
    try {
      this.backend = await this.carregarBackend();
    } catch {
      this.mudar({ tipo: 'erro', conta: null, aviso: 'Não deu para carregar a conta agora. Tente de novo mais tarde.' });
      return;
    }
    let conta: ContaDaNuvem | null = null;
    try {
      conta = await this.backend.pronto();
    } catch {
      conta = null;
    }
    if (!conta) {
      this.mudar({ tipo: 'fora' });
      return;
    }
    this.conta = conta;
    await this.sincronizar();
  }

  /** o banco já carregou (antes disso o botão de entrar não abre o Google) */
  get pronta(): boolean {
    return !!this.backend;
  }

  /**
   * ENTRAR COM O GOOGLE. É chamado direto no toque do botão, e o pedido ao
   * banco sai antes de qualquer `await` — senão o Safari bloqueia a janela.
   */
  entrar(): void {
    if (!this.backend || this.conta) return;
    const pedido = this.backend.entrar();
    this.mudar({ tipo: 'entrando' });
    pedido.then(
      async (conta) => {
        this.conta = conta;
        await this.sincronizar();
      },
      (e: unknown) => {
        const erro = e instanceof ErroDaNuvem ? e : null;
        this.mudar({ tipo: 'fora', aviso: erro?.tipo === 'cancelado' ? undefined : erro?.message ?? 'Não deu para entrar agora.' });
      },
    );
  }

  /** SAIR: guarda o que falta, sai da conta e esquece a marca (o progresso continua no aparelho) */
  async sair(): Promise<void> {
    if (!this.conta || !this.backend) return;
    if (this.estado.tipo !== 'perguntando') await this.enviar();
    try {
      await this.backend.sair();
    } catch {
      /* saiu deste aparelho de qualquer jeito */
    }
    this.esquecerMarca();
    this.conta = null;
    this.docDaPergunta = null;
    this.mudar({ tipo: 'fora' });
  }

  /** o passo do relógio (a cada 30 s): leva o que mudou, ou tenta de novo depois de uma falha */
  async tique(): Promise<void> {
    const t = this.estado.tipo;
    if (t === 'em-dia' || t === 'guardando') await this.enviar();
    else if (t === 'esperando') { if (this.pontes.calmo()) await this.conferir(); }
    else if (t === 'sem-internet' || (t === 'erro' && this.conta)) await this.conferir();
  }

  /** ao voltar para a aba: vê se outro aparelho jogou, e traz (ou pergunta) */
  async conferir(): Promise<void> {
    const t = this.estado.tipo;
    if (!this.conta || t === 'perguntando' || t === 'trazendo' || t === 'entrando') return;
    await this.sincronizar();
  }

  /**
   * LEVA O SAVE DESTE APARELHO para a conta, se ele mudou desde a última vez.
   * Numa transação: se outro aparelho gravou no meio, ou se aqui tem menos
   * progresso que lá, não grava — pergunta.
   */
  async enviar(): Promise<void> {
    const conta = this.conta;
    if (!conta || !this.backend || this.ocupado) return;
    if (this.estado.tipo === 'perguntando' || this.estado.tipo === 'trazendo' || this.estado.tipo === 'esperando') return;
    const texto = this.textoLocal();
    const marca = this.marcaDa(conta);
    if (!texto) return;
    if (marca && marca.hash === hashDoSave(texto)) return;
    const esperada = marca?.revisao ?? 0;
    this.ocupado = true;
    this.mudar({ tipo: 'guardando', conta });
    let motivo: 'conflito' | 'menos' | null = null;
    let nova = 0;
    try {
      const { atual, gravou } = await this.backend.transacao(conta.uid, (atual) => {
        motivo = null;
        if (atual && atual.revisao !== esperada) {
          motivo = 'conflito';
          return null;
        }
        if (atual && temMenos(texto, atual.save)) {
          motivo = 'menos';
          return null;
        }
        nova = (atual?.revisao ?? 0) + 1;
        this.anotarQueVai(conta.uid, nova, texto);
        const novo = this.documento(texto, nova, atual);
        // o perdedor de uma pergunta antiga continua guardado (o documento é regravado inteiro)
        if (atual?.anterior && atual.anterior.length + texto.length < TETO_DO_DOCUMENTO) novo.anterior = atual.anterior;
        return novo;
      });
      this.ocupado = false;
      if (gravou) {
        this.gravarMarca(conta.uid, nova, hashDoSave(texto), texto);
        this.mudar({ tipo: 'em-dia', conta, quando: Date.now() });
      } else if (atual) {
        this.acertar(motivo === 'menos' ? 'menos-progresso' : marca ? 'os-dois-mudaram' : 'primeira-vez', atual);
      }
    } catch (e) {
      this.ocupado = false;
      this.falhou(e);
    }
  }

  /**
   * A RESPOSTA À PERGUNTA: `conta` traz o save da conta para cá (o daqui fica
   * na cópia `…antes`); `aqui` leva o daqui para a conta (o de lá fica no
   * `anterior` do documento).
   */
  async escolher(lado: 'conta' | 'aqui'): Promise<void> {
    const conta = this.conta;
    const doc = this.docDaPergunta;
    if (!conta || !this.backend || this.estado.tipo !== 'perguntando') return;
    const motivo = this.estado.pergunta.motivo;
    if (lado === 'conta') {
      // na `outra-conta`, "o da conta" é começar do zero (a conta ainda não tem save)
      if (doc) this.adotar(doc);
      else this.comecarDoZero();
      return;
    }
    const texto = this.textoLocal() ?? '';
    let nova = 0;
    this.ocupado = true;
    this.mudar({ tipo: 'guardando', conta });
    try {
      const { atual, gravou } = await this.backend.transacao(conta.uid, (atual) => {
        // alguém gravou depois da pergunta: pergunta de novo, com o de agora
        if ((atual?.revisao ?? 0) !== (doc?.revisao ?? 0)) return null;
        nova = (atual?.revisao ?? 0) + 1;
        const novo = this.documento(texto, nova, atual);
        if (atual && atual.save.length + texto.length < TETO_DO_DOCUMENTO) novo.anterior = atual.save;
        return novo;
      });
      this.ocupado = false;
      if (gravou) {
        this.docDaPergunta = null;
        this.gravarMarca(conta.uid, nova, hashDoSave(texto), texto);
        this.mudar({ tipo: 'em-dia', conta, quando: Date.now() });
      } else if (atual) this.perguntar('os-dois-mudaram', atual, texto);
    } catch (e) {
      this.ocupado = false;
      // a pergunta continua de pé: nada foi decidido
      const pergunta = this.montarPergunta(motivo, doc, texto);
      pergunta.aviso = e instanceof ErroDaNuvem ? e.message : 'Não deu para guardar agora.';
      this.mudar({ tipo: 'perguntando', conta, pergunta });
    }
  }

  // ------------------------------------------------------------------ por dentro

  /** o acerto entre o aparelho e a conta (ao abrir, ao entrar, ao voltar para a aba) */
  private async sincronizar(): Promise<void> {
    const conta = this.conta;
    if (!conta || !this.backend || this.ocupado) return;
    this.ocupado = true;
    let doc: DocDaNuvem | null;
    try {
      doc = await this.backend.ler(conta.uid);
    } catch (e) {
      this.ocupado = false;
      this.falhou(e);
      return;
    }
    this.ocupado = false;
    // (lido AGORA, depois da resposta: a internet demora, e quem joga não espera)
    const texto = this.textoLocal();
    let marca = this.marcaDa(conta);
    if (marca && doc && doc.revisao > marca.revisao && this.fuiEuQueGravei(conta.uid, doc)) {
      this.gravarMarca(conta.uid, doc.revisao, hashDoSave(doc.save), doc.save);
      marca = this.marcaDa(conta) ?? marca;
    }

    // PRIMEIRA VEZ deste aparelho com esta conta
    if (!marca) {
      if (!doc) {
        // a conta ainda não tem save: este vira o dela — a não ser que ele seja o de
        // OUTRA conta que saiu deste aparelho (aí pergunta: levar, ou começar do zero)
        const dono = this.ultimoDono();
        if (texto && dono && dono !== conta.uid && !resumir(texto).vazio) {
          this.perguntar('outra-conta', null, texto);
          return;
        }
        if (texto) await this.enviar();
        else {
          this.gravarMarca(conta.uid, 0, '');
          this.mudar({ tipo: 'em-dia', conta, quando: 0 });
        }
        return;
      }
      if (!texto || resumir(texto).vazio) return this.acertar('trazer', doc);
      if (hashDoSave(texto) === hashDoSave(doc.save)) {
        this.gravarMarca(conta.uid, doc.revisao, hashDoSave(texto), texto);
        this.mudar({ tipo: 'em-dia', conta, quando: doc.quando });
        return;
      }
      return this.acertar('primeira-vez', doc);
    }

    const revisao = doc?.revisao ?? 0;
    if (doc && revisao > marca.revisao) {
      return this.acertar('os-dois-mudaram', doc);
    }
    if (revisao < marca.revisao) {
      // a nuvem andou para trás (o documento foi apagado): este aparelho manda
      this.gravarMarca(conta.uid, revisao, '');
    }
    const antes = this.mudancas;
    await this.enviar();
    // nada para levar: está em dia (e um "sem internet" de antes sai do botão)
    if (this.mudancas === antes) this.mudar({ tipo: 'em-dia', conta, quando: doc?.quando ?? 0 });
  }

  /**
   * A CONTA TEM OUTRO PROGRESSO: traz, junta ou pergunta — tudo com o save do aparelho como ele está NESTE instante. No meio de
   * um minigame não faz nada disso: espera, e o relógio volta aqui.
   */
  private acertar(motivo: 'trazer' | PerguntaDaNuvem['motivo'], doc: DocDaNuvem): void {
    const conta = this.conta;
    if (!conta) return;
    if (!this.pontes.calmo()) {
      this.mudar({ tipo: 'esperando', conta });
      this.voltarQuandoCalmar();
      return;
    }
    const texto = this.textoLocal(), marca = this.marcaDa(conta);
    if (motivo === 'trazer') return this.adotar(doc);
    if (motivo === 'os-dois-mudaram' && marca) {
      // (o envio que ficou sem resposta e chegou é a base mais nova: senão o que ele levou contaria duas vezes)
      const ida = this.ida(conta.uid), chegou = ida?.texto && trilhaDe(doc).includes(curto(ida.hash)) ? ida : null;
      const mudou = hashDoSave(texto ?? '') !== (chegou ?? marca).hash, base = chegou?.texto ?? this.baseDa(marca);
      // outro aparelho jogou: se aqui ninguém mexeu (o jogo regravar ao abrir não é mexer), vem sozinho
      if (!mudou || (texto && texto === this.aberto && hashDoSave(this.pontes.textoNaAbertura ?? '') === marca.hash)) return this.adotar(doc);
      if (texto && base && !temMenos(texto, base) && !temMenos(doc.save, base)) {
        const junto = juntarSaves(base, texto, doc.save);
        // (a marca fica com o da conta: ao recarregar, o jogo vê que aqui tem mais e manda)
        if (junto && !temMenos(junto, texto) && !temMenos(junto, doc.save) && this.trocar(junto, doc, true)) return;
      }
    }
    this.perguntar(motivo, doc, texto ?? '');
  }

  private vigia: ReturnType<typeof setInterval> | null = null;
  private voltarQuandoCalmar(): void {
    this.vigia ??= setInterval(() => {
      if (this.estado.tipo === 'esperando' && !this.pontes.calmo()) return;
      clearInterval(this.vigia!);
      this.vigia = null;
      if (this.estado.tipo === 'esperando') void this.conferir();
    }, 1500);
  }

  /** o save com que o jogo ficou logo depois de abrir (ele regrava ao abrir): `ligar.ts` conta */
  aberto: string | null = null;

  /** troca o save do aparelho, anota que a conta tem `doc`, e recarrega */
  private trocar(texto: string, doc: DocDaNuvem, guardarCopia: boolean): boolean {
    const conta = this.conta;
    if (!conta || !this.pontes.trocarSave(texto, guardarCopia)) return false;
    this.docDaPergunta = null;
    this.gravarMarca(conta.uid, doc.revisao, hashDoSave(doc.save), doc.save);
    this.mudar({ tipo: 'trazendo', conta });
    setTimeout(() => this.pontes.recarregar(), 1400);
    return true;
  }

  /** traz o save da conta para o aparelho, e recarrega */
  private adotar(doc: DocDaNuvem): void {
    const conta = this.conta;
    if (!conta) return;
    // o de agora só vai para a cópia `…antes` se ele PERDE alguma coisa: se já é o
    // que estava na conta (ou é o do começo), a cópia guarda o que tinha
    const local = this.textoLocal();
    const marca = this.marcaDa(conta);
    const perde = !!local && !resumir(local).vazio && (!marca || hashDoSave(local) !== marca.hash);
    if (!this.trocar(doc.save, doc, perde)) this.mudar({ tipo: 'erro', conta, aviso: 'O progresso da conta veio estragado. O deste aparelho continua como está.' });
  }

  /** a conta nova escolheu começar do zero: o aparelho recomeça, e o de antes fica na cópia */
  private comecarDoZero(): void {
    const conta = this.conta;
    if (!conta || !this.pontes.trocarSave(this.pontes.saveDoZero(), true)) return;
    this.docDaPergunta = null;
    // revisão 0 e hash vazio: ao recarregar, o do começo vira o save da conta
    this.gravarMarca(conta.uid, 0, '');
    this.mudar({ tipo: 'trazendo', conta });
    setTimeout(() => this.pontes.recarregar(), 1400);
  }

  private perguntar(motivo: PerguntaDaNuvem['motivo'], doc: DocDaNuvem | null, texto: string): void {
    if (!this.conta) return;
    this.docDaPergunta = doc;
    this.mudar({ tipo: 'perguntando', conta: this.conta, pergunta: this.montarPergunta(motivo, doc, texto) });
  }

  private montarPergunta(motivo: PerguntaDaNuvem['motivo'], doc: DocDaNuvem | null, texto: string): PerguntaDaNuvem {
    return {
      motivo,
      aqui: resumir(texto),
      conta: doc ? { ...resumir(doc.save), quando: doc.quando, aparelho: soONome(doc.aparelho) } : { ...resumir(null), quando: 0, aparelho: '' },
    };
  }

  private falhou(e: unknown): void {
    const conta = this.conta;
    if (!conta) return;
    if (e instanceof ErroDaNuvem && e.tipo === 'sem-internet') this.mudar({ tipo: 'sem-internet', conta });
    else this.mudar({ tipo: 'erro', conta, aviso: e instanceof ErroDaNuvem ? e.message : 'Não deu para falar com a conta agora.' });
  }

  private documento(texto: string, revisao: number, atual: DocDaNuvem | null): DocDaNuvem {
    const trilha = [curto(hashDoSave(texto)), ...trilhaDe(atual)].slice(0, PASSOS_DA_TRILHA);
    return { save: texto, revisao, quando: Date.now(), aparelho: `${nomeDoAparelho()} #${trilha.join(',')}` };
  }

  private textoLocal(): string | null {
    try {
      return localStorage.getItem(this.pontes.chave);
    } catch {
      return null;
    }
  }

  private get chaveDaMarca(): string {
    return `${this.pontes.chave}.nuvem`;
  }

  private marcaDa(conta: ContaDaNuvem): Marca | null {
    try {
      const m = JSON.parse(localStorage.getItem(this.chaveDaMarca) ?? 'null') as Marca | null;
      return m && m.uid === conta.uid && Number.isInteger(m.revisao) && typeof m.hash === 'string' ? m : null;
    } catch {
      return null;
    }
  }

  /** a última conta que usou este aparelho (fica mesmo depois do "Sair") */
  private ultimoDono(): string | null {
    try {
      return localStorage.getItem(`${this.chaveDaMarca}.dono`);
    } catch {
      return null;
    }
  }

  /** a BASE: o save da última vez em que os dois estavam iguais, só se for mesmo o da marca */
  private baseDa(marca: Marca): string | null {
    try {
      const b = localStorage.getItem(`${this.chaveDaMarca}.base`);
      if (b && hashDoSave(b) === marca.hash) return b;
    } catch { /* sem storage */ }
    const a = this.pontes.textoNaAbertura;
    return a && hashDoSave(a) === marca.hash ? a : null;
  }

  private gravarMarca(uid: string, revisao: number, hash: string, base: string | null = null): void {
    // (sem lugar para a base, fica sem ela: aí o jogo pergunta, como antes)
    // (e a conversa que estava no ar acabou)
    try { localStorage.removeItem(`${this.chaveDaMarca}.indo`); localStorage.removeItem(`${this.chaveDaMarca}.base`); if (base) localStorage.setItem(`${this.chaveDaMarca}.base`, base); } catch { /* idem */ }
    try {
      localStorage.setItem(this.chaveDaMarca, JSON.stringify({ uid, revisao, hash }));
      localStorage.setItem(`${this.chaveDaMarca}.dono`, uid);
    } catch {
      /* sem storage: a próxima abertura pergunta de novo, e nada se perde */
    }
  }

  /**
   * O ENVIO QUE FICOU SEM RESPOSTA: o celular fecha a aba (ou a internet cai) depois de a conta guardar e antes de o jogo
   * saber. A marca ficava para trás, e na volta o jogo achava que OUTRO aparelho tinha jogado: perguntava à toa e parava de
   * guardar até alguém responder. Antes de cada envio fica anotado o que vai; se o da conta é esse mesmo, fui eu.
   */
  private anotarQueVai(uid: string, revisao: number, texto: string): void {
    const ida: Ida = { uid, revisao, hash: hashDoSave(texto), texto }, chave = `${this.chaveDaMarca}.indo`;
    try { localStorage.setItem(chave, JSON.stringify(ida)); } catch {
      // (sem lugar para o texto, pelo menos quem foi)
      try { localStorage.setItem(chave, JSON.stringify({ ...ida, texto: undefined })); } catch { /* sem storage: pergunta, como antes */ }
    }
  }
  private ida(uid: string): Ida | null {
    try {
      const m = JSON.parse(localStorage.getItem(`${this.chaveDaMarca}.indo`) ?? 'null') as Ida | null;
      return m && m.uid === uid && typeof m.hash === 'string' ? m : null;
    } catch { return null; }
  }

  private fuiEuQueGravei(uid: string, doc: DocDaNuvem): boolean {
    const m = this.ida(uid);
    return !!m && m.revisao === doc.revisao && m.hash === hashDoSave(doc.save);
  }

  private esquecerMarca(): void {
    try {
      localStorage.removeItem(this.chaveDaMarca);
      localStorage.removeItem(`${this.chaveDaMarca}.base`);
    } catch {
      /* idem */
    }
  }

  private mudar(estado: EstadoDaNuvem): void {
    this.mudancas++;
    this.estado = estado;
    this.aoMudar?.(estado);
  }
}
