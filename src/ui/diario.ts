import './diario.css';
import type { SavedMemory } from '../core/SaveState';
import { chaveDaFoto, lerFoto } from '../core/fotosDasMemorias';
import { PALETTE as P } from '../palette';
import { NOME_DO_RESORT } from '../world/chales/nome';
import { FICHA_DE_FABRICA } from '../world/bebitoMobile/ficha';
import { miniaturaDoBebito, miniaturaDoLugar } from '../world/bebitoMobile/miniaturasDoMapa';
import { NOMES_COM_ROSTO, rostoDoElenco } from '../world/retratoDoElenco';
import { aprendeu, jaSabe } from './primeiraVez';

/**
 * O DIÁRIO É UM ÁLBUM (`docs/REVISAO-DAS-TELAS.md`, §3): um livro de capa de pano com as fotos coladas em papel, um capítulo por
 * lugar, a letra de mão e as divisórias coloridas na beira. A foto é a do próprio momento, tirada pelo jogo quando a memória nasceu
 * (`core/fotosDasMemorias.ts`); a que não tem (as de antes do álbum, ou de outro aparelho) ganha o retrato de quem estava lá ou um
 * adesivo. O que falta viver é uma cantoneira vazia, sem contar o que é. A primeira página é a folha de rosto, onde fica
 * colado o bilhete do próximo passo.
 */
interface Capitulo { id: string; nome: string; aba: string; cor: string; eDaqui: (lugar: string) => boolean; figura: () => HTMLCanvasElement | string }
const css = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;
const CAPITULOS: readonly Capitulo[] = [
  { id: 'resort', nome: `No ${NOME_DO_RESORT}`, aba: NOME_DO_RESORT, cor: css(P.abaDoResort), eDaqui: (l) => l === NOME_DO_RESORT, figura: () => rostoDoElenco('Gravetinho') },
  { id: 'viagem', nome: 'Viajando', aba: 'Viagens', cor: css(P.abaDaViagem), eDaqui: (l) => /aeroport|embarque|avião|nuvens|duty|pilotos|estradinha/i.test(l), figura: () => miniaturaDoLugar('aeroporto') },
  { id: 'estrada', nome: 'De Bebito Mobile', aba: 'Estrada', cor: css(P.abaDaEstrada), eDaqui: (l) => /estrada|zona escolar/i.test(l), figura: () => miniaturaDoBebito(FICHA_DE_FABRICA, 1) },
  { id: 'escola', nome: 'Na Escola do Gatito', aba: 'Escola', cor: css(P.abaDaEscola), eDaqui: (l) => /escola|cantina|refeitório/i.test(l), figura: () => miniaturaDoLugar('escola') },
  { id: 'clube', nome: 'No clube', aba: 'Clube', cor: css(P.abaDoClube), eDaqui: (l) => /clube|mania|piscina|estufa/i.test(l), figura: () => miniaturaDoLugar('clube') },
  { id: 'casa', nome: 'Em casa', aba: 'Casa', cor: css(P.abaDaCasa), eDaqui: (l) => /do ari|garagem|aristory_teste/i.test(l), figura: () => miniaturaDoLugar('casa') },
  { id: 'parque', nome: 'No Villa Lobos', aba: 'Parque', cor: css(P.abaDoParque), eDaqui: (l) => /villa|lago|sorveteria|boutique|abóbora/i.test(l), figura: () => miniaturaDoLugar('parque') },
  { id: 'outros', nome: 'Por aí', aba: 'Por aí', cor: css(P.abaDosOutros), eDaqui: () => true, figura: () => '' },
];
/** a ordem das abas no livro (a de cima é a de achar o lugar: do mais certo para o mais geral) */
const ORDEM = ['casa', 'parque', 'clube', 'escola', 'estrada', 'viagem', 'resort', 'outros'];

type Pagina = { tipo: 'rosto' } | { tipo: 'guarda' } | { tipo: 'fotos'; capitulo: Capitulo; primeira: boolean; memorias: (SavedMemory | null)[]; total: number };

/** um número sempre igual para a mesma memória: a inclinação, a fita e a cor do fundo dela */
const semente = (t: string): number => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
const FITAS = [P.fitaRosa, P.fitaVerde, P.fitaAzul, P.fitaAmarela, P.fitaLavanda].map(css);
const dataPorExtenso = (at: number): string => { try { return new Date(at).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return ''; } };
const esc = (t: string): string => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** quem aparece na memória: pelo título, pelo que está escrito, ou pelo nome dela no save */
function quemEstava(m: SavedMemory): string | null {
  const id = m.id.toLowerCase();
  for (const texto of [m.title, m.note]) {
    let melhor: [number, string] | null = null;
    for (const nome of NOMES_COM_ROSTO) {
      if (nome === 'Ari' || nome === 'Renan') continue;
      const onde = texto.search(new RegExp(`(^|[^\\p{L}])${nome}(?![\\p{L}])`, 'u'));
      if (onde >= 0 && (!melhor || onde < melhor[0])) melhor = [onde, nome];
    }
    if (melhor) return melhor[1];
  }
  return NOMES_COM_ROSTO.find((n) => n.length > 3 && n !== 'Renan' && id.split(/[^a-z0-9]+/).join('-').includes(n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ /g, '-'))) ?? null;
}

/** as figurinhas dos capítulos, já em imagem (um canvas clonado para a folha que vira sairia em branco) */
const figuras = new Map<string, string>();

const VISTO = 'aristory.diario';
const ultimaVista = (): number => { try { return Number(localStorage.getItem(VISTO) ?? 0); } catch { return 0; } };

export class Diario {
  private memorias: readonly SavedMemory[] = [];
  private paginas: Pagina[] = [{ tipo: 'rosto' }];
  /** a primeira página à vista */
  private aqui = 0;
  /** o que já estava visto quando o diário abriu: o resto ganha a estrelinha de novo */
  private vistoAte = 0;
  private aberta: SavedMemory | null = null;
  private folha: Animation | null = null;
  private formato = '';
  private readonly livro: HTMLElement;
  private readonly abas: HTMLElement;
  private readonly bilhete: HTMLElement;
  private readonly ampliada: HTMLElement;
  /** o som de virar a página */
  aoVirar: (() => void) | null = null;

  constructor(private readonly raiz: HTMLElement) {
    this.livro = raiz.querySelector('.paginas')!;
    this.abas = raiz.querySelector('.abas-do-diario')!;
    this.bilhete = raiz.querySelector('.lembrete')!;
    this.ampliada = raiz.querySelector('.ampliada')!;
    raiz.querySelector('.folhear.antes')!.addEventListener('click', () => this.folhear(-1));
    raiz.querySelector('.folhear.depois')!.addEventListener('click', () => this.folhear(1));
    this.abas.addEventListener('click', (e) => { const n = (e.target as HTMLElement).closest<HTMLElement>('button')?.dataset.pagina; if (n) this.irPara(Number(n)); });
    this.livro.addEventListener('click', (e) => {
      if (this.arrastou) return;
      const id = (e.target as HTMLElement).closest<HTMLElement>('.memory')?.dataset.id;
      const m = id ? this.memorias.find((x) => x.id === id) : null; if (m) this.ampliar(m);
    });
    this.ampliada.addEventListener('click', (e) => {
      const alvo = (e.target as HTMLElement).closest<HTMLElement>('.vizinha');
      if (alvo) this.vizinha(alvo.classList.contains('antes') ? -1 : 1); else this.ampliar(null);
    });
    // arrastar a página para o lado vira a folha
    let x0 = 0, y0 = 0;
    raiz.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; this.arrastou = false; });
    raiz.addEventListener('pointerup', (e) => {
      const dx = e.clientX - x0, dy = e.clientY - y0;
      if (Math.abs(dx) < 46 || Math.abs(dx) < Math.abs(dy) * 1.4 || (e.target as HTMLElement).closest('.abas-do-diario')) return;
      this.arrastou = true; if (this.aberta) this.vizinha(dx < 0 ? 1 : -1); else this.folhear(dx < 0 ? 1 : -1);
    });
    window.addEventListener('keydown', (e) => {
      if (!this.raiz.classList.contains('show')) return;
      const lado = ({ ArrowRight: 1, PageDown: 1, KeyD: 1, ArrowLeft: -1, PageUp: -1, KeyA: -1 } as Record<string, 1 | -1>)[e.code];
      if (lado) { if (this.aberta) this.vizinha(lado); else this.folhear(lado); e.preventDefault(); e.stopPropagation(); }
      else if (this.aberta && (e.code === 'Escape' || e.code === 'KeyE')) { this.ampliar(null); e.stopPropagation(); }
    }, true);
    window.addEventListener('resize', () => { if (this.raiz.classList.contains('show') && this.formato !== this.formatoDaTela()) this.remontar(); });
  }
  private arrastou = false;

  definirMemorias(m: readonly SavedMemory[]): void { this.memorias = m; if (this.raiz.classList.contains('show')) this.remontar(); }

  /** duas páginas lado a lado, ou uma só no celular em pé */
  private get duplo(): boolean { return this.formato !== 'uma'; }
  private formatoDaTela(): string { return innerWidth <= 720 && innerHeight > innerWidth ? 'uma' : innerHeight <= 520 ? 'baixa' : 'duas'; }

  abrir(): void {
    this.vistoAte = ultimaVista();
    this.formato = this.formatoDaTela(); this.raiz.dataset.formato = this.formato;
    this.montarPaginas(); this.ampliar(null);
    // com um próximo passo, abre no bilhete; senão, na foto nova; senão, onde estava
    const nova = this.vistoAte ? [...this.memorias].reverse().find((m) => m.at > this.vistoAte) : undefined;
    if (!this.bilhete.hidden) this.aqui = 0;
    else if (nova) this.aqui = this.paginas.findIndex((p) => p.tipo === 'fotos' && p.memorias.includes(nova));
    this.aqui = this.arrumar(this.aqui);
    this.desenhar();
    try { localStorage.setItem(VISTO, String(this.memorias.reduce((a, m) => Math.max(a, m.at), 0))); } catch { /* sem lugar: a estrelinha volta */ }
  }

  private remontar(): void { this.formato = this.formatoDaTela(); this.raiz.dataset.formato = this.formato; this.montarPaginas(); this.aqui = this.arrumar(this.aqui); this.desenhar(); }
  private arrumar(n: number): number { const t = Math.min(Math.max(n, 0), this.paginas.length - 1); return this.duplo ? t - (t % 2) : t; }

  private montarPaginas(): void {
    const porPagina = this.formato === 'baixa' ? 2 : 4;
    const dono = new Map<string, SavedMemory[]>();
    for (const m of [...this.memorias].sort((a, b) => a.at - b.at)) { const c = CAPITULOS.find((k) => k.eDaqui(m.place))!; (dono.get(c.id) ?? dono.set(c.id, []).get(c.id)!).push(m); }
    this.paginas = [{ tipo: 'rosto' }];
    for (const id of ORDEM) {
      const lista = dono.get(id); if (!lista) continue;
      const capitulo = CAPITULOS.find((c) => c.id === id)!;
      for (let i = 0; i < lista.length; i += porPagina) {
        const memorias: (SavedMemory | null)[] = lista.slice(i, i + porPagina); while (memorias.length < porPagina) memorias.push(null);
        this.paginas.push({ tipo: 'fotos', capitulo, primeira: i === 0, memorias, total: lista.length });
      }
    }
    if (this.paginas.length === 1) this.paginas.push({ tipo: 'guarda' });
    if (this.duplo && this.paginas.length % 2) this.paginas.push({ tipo: 'guarda' });
  }

  folhear(lado: 1 | -1): void { const passo = this.duplo ? 2 : 1, n = this.aqui + lado * passo; if (n >= 0 && n < this.paginas.length) this.irPara(n); }

  private irPara(pagina: number): void {
    const n = this.arrumar(pagina); if (n === this.aqui) return;
    this.folha?.finish();
    const lado = n > this.aqui ? 1 : -1, antes = [...this.livro.children].map((c) => c.cloneNode(true) as HTMLElement);
    this.aqui = n; this.desenhar(); this.aoVirar?.(); aprendeu('diario-folhear');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.virarFolha(lado, antes);
  }

  /** A folha que vira: a página de antes na frente, a de agora no verso, girando na lombada por cima do livro já aberto no lugar novo. */
  private virarFolha(lado: 1 | -1, antes: HTMLElement[]): void {
    const agora = [...this.livro.children] as HTMLElement[], folha = document.createElement('div'); folha.className = `folha ${lado > 0 ? 'vai' : 'volta'}`;
    const face = (el: HTMLElement | undefined, qual: string): HTMLElement => { const f = document.createElement('div'); f.className = `face ${qual}`; if (el) { el.classList.remove('parada'); f.append(el); } folha.append(f); return f; };
    let ficou: HTMLElement | null = null;
    if (this.duplo) {
      // por baixo, a página do outro lado continua a de antes até a folha cair em cima dela
      const [frente, verso, deBaixo] = lado > 0 ? [antes[1], agora[0], antes[0]] : [antes[0], agora[1], antes[1]];
      face(frente, 'frente'); face(verso.cloneNode(true) as HTMLElement, 'verso');
      ficou = deBaixo; ficou.classList.add('por-baixo', lado > 0 ? 'esq' : 'dir'); this.livro.append(ficou);
    } else if (lado > 0) { face(antes[0], 'frente'); face(undefined, 'verso'); } else { face(agora[0].cloneNode(true) as HTMLElement, 'frente'); face(undefined, 'verso'); ficou = antes[0]; ficou.classList.add('por-baixo'); this.livro.append(ficou); }
    this.livro.append(folha);
    const giro = this.duplo ? (lado > 0 ? [0, -180] : [0, 180]) : lado > 0 ? [0, -150] : [-150, 0];
    const quadros = giro.map((g) => ({ transform: `rotateY(${g}deg)`, ...(this.duplo ? {} : { opacity: Math.abs(g) > 90 ? 0 : 1 }) }));
    const a = this.folha = folha.animate(quadros, { duration: this.duplo ? 640 : 440, easing: 'cubic-bezier(0.45, 0.05, 0.3, 1)' });
    a.onfinish = () => { folha.remove(); ficou?.remove(); if (this.folha === a) this.folha = null; };
  }

  private desenhar(): void {
    const quantas = this.duplo ? 2 : 1;
    this.raiz.querySelector('.sheet')!.append(this.bilhete); // guardado, até a folha de rosto pedir
    this.livro.replaceChildren(...this.paginas.slice(this.aqui, this.aqui + quantas).map((p) => this.desenharPagina(p)));
    this.raiz.querySelector<HTMLButtonElement>('.folhear.antes')!.disabled = this.aqui === 0;
    this.raiz.querySelector<HTMLButtonElement>('.folhear.depois')!.disabled = this.aqui + quantas >= this.paginas.length;
    // as divisórias
    const aVista = new Set(this.paginas.slice(this.aqui, this.aqui + quantas).map((p) => (p.tipo === 'fotos' ? p.capitulo.id : p.tipo)));
    let atual: HTMLElement | null = null;
    this.abas.replaceChildren(...this.paginas.flatMap((p, i) => {
      if (p.tipo === 'guarda' || (p.tipo === 'fotos' && !p.primeira)) return [];
      const b = document.createElement('button'), id = p.tipo === 'fotos' ? p.capitulo.id : 'rosto';
      b.dataset.pagina = String(i); b.textContent = p.tipo === 'fotos' ? p.capitulo.aba : 'Início';
      b.style.setProperty('--aba', p.tipo === 'fotos' ? p.capitulo.cor : css(P.abaDoRosto));
      if (aVista.has(id)) { b.classList.add('ativa'); b.setAttribute('aria-current', 'page'); atual ??= b; }
      return [b];
    }));
    const a = atual as HTMLElement | null; if (a) this.abas.scrollTo({ left: a.offsetLeft - this.abas.clientWidth / 2 + a.offsetWidth / 2 });
  }

  private desenharPagina(p: Pagina): HTMLElement {
    const s = document.createElement('section'); s.className = `pagina ${p.tipo === 'rosto' ? 'folha-de-rosto' : p.tipo}`;
    if (p.tipo === 'rosto') {
      const primeira = this.memorias.reduce((a, m) => Math.min(a, m.at), Infinity), n = this.memorias.length;
      s.innerHTML = `<h2>Diário de memórias</h2><div class="nos-dois"><i class="rosto"></i><i class="rosto"></i><svg viewBox="0 0 32 30" aria-hidden="true"><path d="M16 28C6 20 2 14.500 2 9.200 2 5 5 2 9 2c3 0 5.500 1.600 7 4.500C17.500 3.600 20 2 23 2c4 0 7 3 7 7.200C30 14.500 26 20 16 28Z"/></svg></div>
        <p class="assinatura">Ari &amp; Renan</p><p class="desde">${n ? `${n === 1 ? 'um momento' : `${n} momentos`}, desde ${dataPorExtenso(primeira)}` : 'começa aqui'}</p>`;
      s.querySelectorAll<HTMLElement>('.rosto').forEach((r, i) => this.colarRosto(r, i ? 'Renan' : 'Ari'));
      if (!this.bilhete.hidden) s.append(this.bilhete);
      return s;
    }
    if (p.tipo === 'guarda') {
      s.innerHTML = this.memorias.length ? '' : '<p class="em-branco">Ainda em branco. Cada momento de vocês vira uma foto aqui.</p>';
      const g = document.createElement('div'); g.className = 'colagem'; for (let i = 0; i < (this.formato === 'baixa' ? 2 : 4); i++) g.append(this.cantoneira()); s.append(g); return s;
    }
    if (p.primeira) {
      s.classList.add('abre-capitulo');
      s.innerHTML = `<header style="--aba:${p.capitulo.cor}"><span class="figura"></span><h3>${esc(p.capitulo.nome)}</h3><small>${p.total === 1 ? 'um momento' : `${p.total} momentos`}</small></header>`;
      const figura = s.querySelector('.figura')!, pronta = figuras.get(p.capitulo.id), cola = (url: string): void => { if (url) figura.innerHTML = `<img src="${url}" alt="">`; };
      if (pronta !== undefined) cola(pronta);
      else this.naFila(() => { const f = p.capitulo.figura(), url = typeof f === 'string' ? f : f.toDataURL(); figuras.set(p.capitulo.id, url); cola(url); });
    }
    const g = document.createElement('div'); g.className = 'colagem';
    const jaNaPagina = new Set<string>();
    for (const m of p.memorias) g.append(m ? this.polaroide(m, jaNaPagina) : this.cantoneira());
    s.append(g); return s;
  }

  private cantoneira(): HTMLElement { const d = document.createElement('div'); d.className = 'cantoneira'; d.innerHTML = '<i></i>'; return d; }

  private polaroide(m: SavedMemory, jaNaPagina: Set<string>): HTMLElement {
    const b = document.createElement('button'), h = semente(m.id); b.className = `memory fita-${h % 3}${m.title.length > 21 ? ' nome-longo' : ''}`; b.dataset.id = m.id;
    b.style.setProperty('--giro', `${((h % 47) / 47 - 0.5) * 5}deg`); b.style.setProperty('--fita', FITAS[h % FITAS.length]);
    b.innerHTML = `<span class="foto"></span><b>${esc(m.title)}</b>${this.vistoAte && m.at > this.vistoAte ? '<em>nova!</em>' : ''}`;
    this.revelar(b.querySelector('.foto')!, m, jaNaPagina);
    return b;
  }

  /** A foto do momento; sem ela, o retrato de quem estava lá (uma vez por página), ou o adesivo da memória. */
  private revelar(moldura: HTMLElement, m: SavedMemory, jaNaPagina?: Set<string>): void {
    const h = semente(m.id), quem = quemEstava(m), rosto = quem && !jaNaPagina?.has(quem) ? quem : null; if (rosto) jaNaPagina?.add(rosto);
    moldura.style.setProperty('--fundo', FITAS[(h >> 2) % FITAS.length]);
    void lerFoto(chaveDaFoto(m)).then((url) => {
      if (url) { const i = new Image(); i.alt = ''; i.src = url; moldura.replaceChildren(i); moldura.classList.add('revelada'); return; }
      moldura.classList.add('sem-foto');
      if (rosto) { const r = document.createElement('i'); r.className = 'rosto'; moldura.append(r); this.colarRosto(r, rosto); const a = document.createElement('span'); a.className = 'adesivo canto'; a.textContent = m.icon; moldura.append(a); }
      else { const a = document.createElement('span'); a.className = 'adesivo'; a.textContent = m.icon; moldura.append(a); }
    });
  }

  /** um retrato por quadro: montar um bicho inteiro leva alguns milésimos, e a página não pode esperar por quatro */
  private fila: (() => void)[] = [];
  private colarRosto(moldura: HTMLElement, nome: string): void {
    this.naFila(() => { const url = rostoDoElenco(nome); if (url) { const i = new Image(); i.alt = nome; i.src = url; moldura.append(i); } });
  }
  private naFila(tarefa: () => void): void { this.fila.push(tarefa); if (this.fila.length === 1) requestAnimationFrame(this.proximaTarefa); }
  private proximaTarefa = (): void => { this.fila[0]?.(); this.fila.shift(); if (this.fila.length) requestAnimationFrame(this.proximaTarefa); };

  /** A foto na mão: grande, com o que ficou escrito atrás. */
  private ampliar(m: SavedMemory | null): void {
    this.aberta = m; this.ampliada.classList.toggle('show', !!m); this.ampliada.setAttribute('aria-hidden', String(!m));
    this.raiz.classList.toggle('ja-sabe', jaSabe('diario-foto'));
    if (!m) return;
    aprendeu('diario-foto'); this.aoVirar?.();
    this.ampliada.innerHTML = `<div class="cartao"><span class="foto"></span><h3>${esc(m.title)}</h3><p>${esc(m.note)}</p><small>${esc(m.place)} · ${dataPorExtenso(m.at)}</small></div>
      <button class="vizinha antes" aria-label="foto anterior">‹</button><button class="vizinha depois" aria-label="próxima foto">›</button>`;
    this.revelar(this.ampliada.querySelector('.foto')!, m);
    const l = this.emOrdem(), n = l.indexOf(m);
    this.ampliada.querySelector<HTMLButtonElement>('.antes')!.disabled = n <= 0; this.ampliada.querySelector<HTMLButtonElement>('.depois')!.disabled = n >= l.length - 1;
  }
  private emOrdem(): SavedMemory[] { return this.paginas.flatMap((p) => (p.tipo === 'fotos' ? p.memorias.filter((m) => m !== null) : [])); }
  private vizinha(lado: 1 | -1): void {
    const l = this.emOrdem(), m = this.aberta && l[l.indexOf(this.aberta) + lado]; if (!m) return;
    this.ampliar(m); const onde = this.arrumar(this.paginas.findIndex((p) => p.tipo === 'fotos' && p.memorias.includes(m))); if (onde !== this.aqui) { this.aqui = onde; this.desenhar(); }
  }
}
