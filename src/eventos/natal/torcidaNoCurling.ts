import * as THREE from 'three';
import type { GameAPI } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Bicho } from '../../entities/bichos/Bicho';
import type { CoelhaDaTorcida } from '../../entities/bichos/CoelhaDaTorcida';
import type { Gatito } from '../../entities/bichos/Gatito';
import type { Walter, GestoDoWalter } from '../../entities/bichos/Walter';
import { PALETTE as P } from '../../palette';
import { ARI, RENAN } from '../../characters/cast';
import { mug } from '../../world/furniture';
import { fundir } from '../../world/fundir';
import { FaixaDaTorcida, GritoNoAr } from '../../world/natal/faixaDaTorcida';

/*
 * A TORCIDA DO CURLING (`docs/NATAL.md` §5.12; pedido do Renan, 2026-12-15: "quando jogássemos, tivesse mais
 * personagens em volta torcendo e comentando. Como as irmãs coelhinhas ou mais alguém que não participou muito").
 *
 * Quem vem: as três irmãs (a Luna, a Sol e a Estrella, de pompom e com a faixa que pintaram), o Gatito narrando a
 * partida feito professor de física, e o Walter com duas canecas de chocolate quente na bandeja ("garçom não tem
 * time"). Eles só vêm para a PARTIDA (a cena da pedra viva é segredo da Cabana), e voltam para onde estavam no fim.
 *
 * ONDE: atrás da casa, depois da tabela do fundo, virados para a largada — é para lá que a câmera de trás da pedra
 * olha o lance inteiro, e eles ficam no fundo do quadro, com a faixa por cima das cabeças. Ninguém na frente da casa.
 *
 * O QUE FAZEM: viram a cabeça seguindo a pedra; gritam em balão ("VARRE!", "NO BOTÃO!") quando a dupla varre e quando
 * a pedra para; o Gatito comenta cada lance (um aviso no canto da tela, sem parar o jogo); e no fim de cada end e da
 * partida, uma tomada deles com uma fala. As falas de quem torce são daqui; as do Natal têm o rótulo fixo.
 */

export interface ElencoDaTorcida {
  /** a Luna, a Sol e a Estrella, nessa ordem */
  irmas: readonly CoelhaDaTorcida[];
  gatito: Gatito;
  walter: Walter;
  deServico: ReadonlySet<Bicho>;
}

/** uma fala da torcida: quem, o texto e (só o Walter, que não fala) o gesto que ele faz depois de latir */
export type FalaDaTorcida = readonly [string, string, Exclude<GestoDoWalter, 'latir'>?];

export type Torcedor = 'luna' | 'sol' | 'estrella' | 'gatito' | 'walter';
const NOME: Record<Torcedor, string> = { luna: 'Luna', sol: 'Sol', estrella: 'Estrella', gatito: 'Gatito', walter: 'Walter' };
const ICONE: Record<Torcedor, string> = { luna: '📣', sol: '📣', estrella: '📣', gatito: '🐱', walter: '🐶' };
const CONTORNO: Record<Torcedor, number> = {
  luna: P.gatitosAzulEscuro, sol: P.gatitosAzulEscuro, estrella: P.gatitosAzulEscuro, gatito: P.gritoContorno, walter: P.gritoContorno,
};

/** os lugares, no quadro da pista (`x` à direita de quem lança, `s` da largada): atrás da tabela do fundo */
export const LUGARES_DA_TORCIDA: Record<Torcedor, { x: number; s: number }> = {
  walter: { x: -3.0, s: 22.25 },
  luna: { x: -1.2, s: 22.35 },
  sol: { x: 0, s: 22.45 },
  estrella: { x: 1.2, s: 22.35 },
  gatito: { x: 3.1, s: 22.25 },
};
/** a faixa, um passo atrás deles */
export const FAIXA_DA_TORCIDA = { x: 0, s: 23.35 };

/** o que aconteceu no lance (a cena conta, a torcida reage) */
export interface ResultadoDoLance {
  quem: 'nos' | 'eles';
  /** a pedra lançada saiu (e por onde) */
  fora: 'hog' | 'fundo' | 'borda' | null;
  /** quantas pedras do outro time ela tirou do jogo */
  tirou: number;
  /** quem pontua agora, e quantas */
  lider: 'nos' | 'eles' | null;
  /** a pedra lançada parou na casa, e a que distância do botão */
  naCasa: boolean;
  aoBotao: number;
}

type V2 = { x: number; z: number };

export class TorcidaNoCurling {
  readonly presente = { sim: false };
  private readonly faixa: FaixaDaTorcida;
  private readonly gritos = new Map<Torcedor, GritoNoAr>();
  private readonly bichos: Record<Torcedor, Bicho>;
  private guardados: Array<{ b: Bicho; pos: THREE.Vector3; giro: number; visivel: boolean }> = [];
  private readonly canecas = new THREE.Group();
  /** o pulo do Walter (0 a 1; -1 parado) */
  private pulo = -1;
  /** o próximo "VARRE!" e de quem é a vez de gritar */
  private proximoVarre = 0;
  private vezDoVarre = 0;
  /** a vez de cada comentário (para não repetir a mesma frase seguida) */
  private readonly contas = new Map<string, number>();
  /** quem já gritou "vai, vai" neste lance */
  private vaiVai = false;
  /** o que o teste lê: quantos gritos e comentários saíram */
  readonly registro = { gritos: [] as string[], comentarios: [] as string[] };

  constructor(
    w: WorldBuilder,
    private readonly elenco: ElencoDaTorcida,
    private readonly daPista: (x: number, s: number) => V2,
  ) {
    const [luna, sol, estrella] = elenco.irmas;
    this.bichos = { luna, sol, estrella, gatito: elenco.gatito, walter: elenco.walter };
    // a faixa, presa nos dois mastros atrás deles (a frente para a largada: −Z no mundo)
    this.faixa = new FaixaDaTorcida(`Vai, ${ARI.name} e ${RENAN.name}!`);
    const f = daPista(FAIXA_DA_TORCIDA.x, FAIXA_DA_TORCIDA.s);
    w.place(this.faixa.group, f.x, 0, f.z, Math.PI);
    this.faixa.group.visible = false;
    // os mastros, as ponteiras, as amarras e os montinhos viram uma malha por material (o pano fica: ele mexe)
    w.add(fundir(this.faixa.group));
    // os balões
    for (const quem of Object.keys(NOME) as Torcedor[]) {
      const g = new GritoNoAr(CONTORNO[quem]);
      g.tamanho = quem === 'walter' ? 1.0 : 1.2;
      this.gritos.set(quem, g);
      w.root.add(g.sprite);
    }
    // as duas canecas de chocolate quente na bandeja do Walter (só enquanto ele torce)
    for (const [i, cor] of [P.peluciaBranca, P.cachecolCreme].entries()) {
      const m = mug(cor);
      m.scale.setScalar(0.6);
      m.position.set(0, 0, i ? -0.055 : 0.055);
      m.rotation.y = i ? 2.2 : 0.4;
      this.canecas.add(m);
    }
    this.canecas.name = 'canecas-da-torcida';
    this.canecas.visible = false;
    elenco.walter.bandeja.add(this.canecas);
    w.root.userData.torcidaDoCurling = this;
  }

  // ------------------------------------------------------------------ chegar e ir embora

  /** todos para o lugar (a tela está preta): guarda onde cada um estava */
  chegar(): void {
    this.guardados = Object.values(this.bichos).map((b) => ({ b, pos: b.group.position.clone(), giro: b.group.rotation.y, visivel: b.group.visible }));
    const alvo = this.daPista(0, 12);
    for (const [quem, b] of Object.entries(this.bichos) as Array<[Torcedor, Bicho]>) {
      const l = LUGARES_DA_TORCIDA[quem];
      const p = this.daPista(l.x, l.s);
      b.entrarEmServico();
      b.group.visible = true;
      b.group.position.set(p.x, 0, p.z);
      // o Walter de lado, virado para as irmãs: de perfil o cachorro lê melhor, e a bandeja com as canecas aparece
      const olha = quem === 'walter' ? this.daPista(0, l.s) : alvo;
      b.group.rotation.y = Math.atan2(olha.x - p.x, olha.z - p.z);
      b.encarar(olha.x, olha.z);
      // o balão de cada um, em cima da cabeça (medida agora: cada bicho tem a sua altura)
      b.group.updateMatrixWorld(true);
      const caixa = new THREE.Box3().setFromObject(b.group);
      const grito = this.gritos.get(quem)!;
      grito.sprite.position.set(p.x, 0, p.z);
      grito.sprite.userData.altura = caixa.max.y + 0.12 + (quem === 'sol' || quem === 'walter' ? 0.32 : 0);
    }
    for (const c of this.elenco.irmas) c.semPompons(false);
    this.canecas.visible = true;
    this.faixa.group.visible = true;
    this.presente.sim = true;
    this.pulo = -1;
  }

  /** todos de volta (a tela está preta) */
  ir(): void {
    if (!this.presente.sim) return;
    for (const { b, pos, giro, visivel } of this.guardados) {
      b.group.position.copy(pos);
      b.group.rotation.y = giro;
      b.group.visible = visivel;
      b.pararDeEncarar();
      if (this.elenco.deServico.has(b)) b.entrarEmServico();
      else b.voltarAPassear();
    }
    this.guardados = [];
    for (const c of this.elenco.irmas) c.pararAFesta();
    this.elenco.walter.salto = 0;
    this.canecas.visible = false;
    this.faixa.group.visible = false;
    for (const g of this.gritos.values()) {
      g.sprite.visible = false;
      g.update(10);
    }
    this.presente.sim = false;
  }

  // ------------------------------------------------------------------ todo quadro

  /** a cabeça seguindo a pedra, o vento na faixa, os balões e o pulo do Walter */
  update(dt: number, pedra: { x: number; s: number } | null): void {
    if (!this.presente.sim) return;
    this.faixa.update(dt);
    for (const g of this.gritos.values()) g.update(dt);
    if (pedra) {
      const q = this.daPista(pedra.x, pedra.s);
      for (const [quem, b] of Object.entries(this.bichos)) if (quem !== 'walter') b.encarar(q.x, q.z);
    }
    if (this.pulo >= 0) {
      this.pulo += dt / 0.55;
      const w = this.elenco.walter;
      const k = Math.min(1, this.pulo);
      w.salto = k >= 1 ? 0 : Math.max(0.001, k);
      w.group.position.y = Math.sin(k * Math.PI) * 0.32;
      if (k >= 1) {
        this.pulo = -1;
        w.group.position.y = 0;
      }
    }
    this.proximoVarre -= dt;
  }

  // ------------------------------------------------------------------ gritar, comentar, comemorar

  gritar(quem: Torcedor, texto: string, segundos = 1.7): void {
    this.gritos.get(quem)!.gritar(texto, segundos);
    this.registro.gritos.push(`${NOME[quem]}: ${texto}`);
    // o Walter não fala, late: cada "au" do balão é um tranco de cabeça (e o latido, se a cena deu voz a ele)
    if (quem === 'walter') this.latir(texto);
  }

  /**
   * O WALTER "FALA": só latidos (o Renan: "ele só late, então tudo que ele fizer deve ser demonstrado por gestos e
   * animações específicas"). Os "au" do texto viram trancos de cabeça, e o gesto diz o resto — quem está do lado
   * traduz na fala seguinte.
   */
  latir(texto: string, gesto?: Exclude<GestoDoWalter, 'latir'>): void {
    const w = this.elenco.walter;
    const aus = Math.max(1, Math.min(4, (texto.match(/au/gi) ?? []).length));
    w.aoSoar?.();
    // late primeiro e depois mostra
    w.gesto('latir', aus, gesto);
  }

  /** o balão do Walter com o gesto depois dos latidos */
  latirComGesto(texto: string, gesto: Exclude<GestoDoWalter, 'latir'>, segundos = 1.4): void {
    this.gritos.get('walter')!.gritar(texto, segundos);
    this.registro.gritos.push(`Walter: ${texto}`);
    this.latir(texto, gesto);
  }

  /** o comentário no canto da tela (não para o jogo) */
  comentar(g: GameAPI, quem: Torcedor, texto: string): void {
    g.toast(`${NOME[quem]}: “${texto}”`, ICONE[quem]);
    this.registro.comentarios.push(`${NOME[quem]}: ${texto}`);
  }

  /** escolhe a próxima frase da lista `chave` (roda, sem repetir seguida) */
  private qual<T>(chave: string, lista: readonly T[]): T {
    const n = this.contas.get(chave) ?? 0;
    this.contas.set(chave, n + 1);
    return lista[n % lista.length];
  }

  /** as três de pompom no alto, a Sol saltando, o six seven e o Walter pulando */
  comemorar(forte = false): void {
    for (const c of this.elenco.irmas) c.torcer(forte ? 2.6 : 1.8);
    if (forte) {
      this.elenco.irmas[1].saltar();
      this.elenco.gatito.sixSeven();
    }
    this.pular();
  }

  /** o Walter dá um pulinho (com as canecas na bandeja, que ele é profissional) */
  pular(): void {
    if (this.pulo < 0) this.pulo = 0;
  }

  /** "ai, não": a Estrella tímida, as outras de pompom baixo */
  lamentar(): void {
    this.elenco.irmas[2].ficarTimida(2.2);
  }

  /** a dupla varrendo (já do primeiro toque): um "VARRE!" de cada vez, revezando as irmãs, e a torcida pulando junto */
  aoVarrer(): void {
    if (!this.presente.sim || this.proximoVarre > 0) return;
    const quem = (['luna', 'sol', 'estrella'] as const)[this.vezDoVarre++ % 3];
    this.gritar(quem, this.qual('varre', ['VARRE!', 'VARRE, VARRE!', 'MAIS!', 'VAI!']), 1.2);
    this.elenco.irmas[['luna', 'sol', 'estrella'].indexOf(quem)].torcer(1.4);
    this.proximoVarre = 1.15;
  }

  /** a pedra da dupla passou da linha vermelha ainda correndo: "vai, vai, vai!" (uma vez por lance) */
  aoPassarDoHog(quem: 'nos' | 'eles'): void {
    if (this.vaiVai || !this.presente.sim) return;
    this.vaiVai = true;
    if (quem === 'nos') this.gritar('luna', 'Vai, vai, vai!', 1.4);
    else this.gritar('walter', 'Au!', 1.0);
  }

  /** a cada lance que começa */
  novoLance(): void {
    this.vaiVai = false;
    this.proximoVarre = 0;
  }

  /** a pedra parou: o grito, o gesto e o comentário do Gatito */
  aoLance(g: GameAPI, r: ResultadoDoLance): void {
    if (!this.presente.sim) return;
    if (r.quem === 'nos') {
      if (r.fora === 'hog') {
        this.gritar('estrella', 'Quase…');
        this.lamentar();
        this.comentar(g, 'gatito', this.qual('nos-hog', [
          'Parou antes da linha vermelha. Mais força na próxima!',
          'Faltou força. A física não perdoa… mas eu perdoo.',
        ]));
      } else if (r.fora) {
        this.gritar('sol', 'Ops!');
        this.comentar(g, 'gatito', this.qual('nos-fundo', [
          'Passou direto! Foi forte demais pra casa.',
          'Essa ia pra escola de tão longe que foi.',
        ]));
      } else if (r.tirou > 0) {
        this.gritar('sol', r.tirou > 1 ? 'DUAS!!' : 'TIROU!!', 2);
        this.gritar('walter', 'Au! Au!', 1.4);
        this.comemorar(true);
        this.comentar(g, 'gatito', this.qual('nos-tirou', [
          'Tirou a pedra da Cabana! Que batida!',
          'Isso é transferência de energia, turma! Dez!',
          'Bateu e limpou a casa. Six seven!',
        ]));
      } else if (r.naCasa && r.lider === 'nos' && r.aoBotao < 0.4) {
        this.gritar('luna', 'NO BOTÃO!', 2);
        this.gritar('estrella', '♥', 1.6);
        this.comemorar(true);
        this.comentar(g, 'gatito', this.qual('nos-botao', [
          'Em cima do botão! Nota dez!',
          'Bem no meio. Eu não ensinaria melhor.',
        ]));
      } else if (r.naCasa && r.lider === 'nos') {
        this.gritar('sol', 'ISSO!', 1.6);
        this.comemorar(false);
        this.comentar(g, 'gatito', this.qual('nos-pontua', [
          'Essa conta ponto pra vocês!',
          'Mais perto do meio que as da Cabana. Ponto de vocês!',
          'Boa! A Cabana vai ter que suar.',
        ]));
      } else if (r.naCasa) {
        this.gritar('luna', 'Na casa!', 1.4);
        this.comentar(g, 'gatito', this.qual('nos-casa', [
          'Tá na casa, mas a da Cabana ainda tá mais perto.',
          'Entrou na casa. Falta chegar mais no meio!',
        ]));
      } else {
        this.gritar('estrella', 'Boa guarda!', 1.5);
        this.comentar(g, 'gatito', this.qual('nos-guarda', [
          'Parou na frente da casa: uma guarda! Protege o que vier atrás.',
          'Ficou curtinha… mas atrapalha o Rocco.',
        ]));
      }
    } else {
      if (r.fora) {
        this.gritar('sol', 'Ufa!', 1.4);
        this.comemorar(false);
        this.comentar(g, 'gatito', this.qual('eles-fora', [
          'A do Rocco passou! Sorte de vocês.',
          'O Rocco errou a mão. Acontece até com capitão.',
        ]));
      } else if (r.tirou > 0) {
        this.gritar('estrella', 'Ahh…', 1.6);
        this.latirComGesto('Au.', 'murchar', 1.2);
        this.lamentar();
        this.comentar(g, 'gatito', this.qual('eles-tirou', [
          'O Rocco tirou a de vocês… dá pra devolver!',
          'Batida de capitão. Mas o end não acabou!',
        ]));
      } else if (r.naCasa && r.lider === 'eles') {
        this.gritar('luna', 'Ih…', 1.3);
        this.comentar(g, 'gatito', this.qual('eles-pontua', [
          'A Cabana tá na frente nesse end.',
          'Essa do Rocco ficou boa. Hora de responder!',
        ]));
      } else {
        // o Walter late e faz a mesura de garçom para a Cabana (e o Gatito traduz: garçom não tem time)
        this.latirComGesto('Au! Au!', 'reverencia', 1.4);
        this.comentar(g, 'gatito', this.qual('eles-outra', [
          'O Walter fez mesura pra Cabana também. Garçom não tem time.',
          'O Walter latiu pro Rocco. Acho que é "boa jogada". Acho.',
        ]));
      }
    }
  }

  /** a fala de chegada das partidas seguintes (a primeira tem a apresentação inteira) */
  revanche(): FalaDaTorcida[] {
    this.comemorar(false);
    return this.qual('revanche', [
      [['Luna', 'De novo! A faixa ainda tá molhada de neve, mas vale.']],
      [['Gatito', 'Segunda chamada! Quem não passou na primeira prova tem outra chance.']],
      [['Sol', 'A torcida voltou! A gente nem foi embora, na verdade.']],
      // o Walter não fala: late, faz a mesura, e a Sol traduz
      [['Walter', 'Au! Au!', 'reverencia'], ['Sol', 'Ele trouxe mais chocolate quente! Pros dois times, claro.']],
    ] as FalaDaTorcida[][]);
  }

  /** a fala da torcida no fim do end (depois da Josefina contar) e o gesto */
  fimDoEnd(conta: { time: 'nos' | 'eles' | null; pontos: number }, qualEnd: number): Array<[string, string]> {
    if (conta.time === 'nos') {
      this.comemorar(true);
      return [this.qual('fim-nos', [
        ['Sol', 'Ponto de vocês! A faixa tá dando sorte!'],
        ['Luna', qualEnd > 1 ? 'De novo! Vocês treinaram escondido?' : 'Primeiro end de vocês! Sabia!'],
        ['Estrella', '…Eu gritei mais alto que a Sol nessa.'],
      ] as Array<[string, string]>)];
    }
    if (conta.time === 'eles') {
      this.lamentar();
      return [this.qual('fim-eles', [
        ['Luna', 'Calma, gente! Ainda tem jogo!'],
        ['Gatito', 'A Cabana marcou. Mas a nota final ainda não saiu.'],
        ['Sol', 'Tudo bem! Torcida não desanima!'],
      ] as Array<[string, string]>)];
    }
    return [['Gatito', 'Ninguém marcou. Na física, isso se chama equilíbrio.']];
  }

  /** a última: a dança inteira da festa da torcida (vitória) ou o consolo */
  fimDaPartida(venceu: 'nos' | 'eles' | null): void {
    if (venceu === 'nos') {
      // (a Estrella dá a estrelinha para fora, para o lado do Gatito, e volta: o "fora" do corpo dela, virada para a
      // largada, é a esquerda)
      this.elenco.irmas.forEach((c, i) => c.dancarAFesta(undefined, i === 2 ? -1 : 1));
      this.elenco.gatito.sixSeven();
      this.pular();
      this.gritar('walter', 'Au! Au! Au!', 2.2);
    } else if (venceu === 'eles') {
      this.lamentar();
      this.latirComGesto('Au…', 'murchar', 1.4);
    }
  }

  /** onde está `quem`, no quadro da pista (para a câmera) */
  lugar(quem: Torcedor): { x: number; s: number } {
    return LUGARES_DA_TORCIDA[quem];
  }
}
