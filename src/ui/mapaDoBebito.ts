import './mapaDoBebito.css';
import type { LugarDoMapa } from '../eventos/viagemRapida';
import { caminhoDoMapa, larguraDaEstrada, lugarNoMapa, pintarOMapa, type Folha, type Ponto } from './pintorDoMapa';

/**
 * O MAPA DO BEBITO MOBILE: o menu de destinos do carro (pedido do Renan, 2026-12-25: "abrisse um menu bonito, uma interface de
 * destinos"). É o mapa de estradas do porta-luvas: a folha se desdobra em sanfona, as figurinhas dos lugares são coladas uma a
 * uma e o Bebito fica parado onde a dupla está. Escolher um lugar é riscar o papel — o marca-texto pinta o caminho e a caneta
 * circula o lugar —, quem dirige fica com o volante, e a placa verde da estrada é o "vamos": o carrinho anda até lá e o mapa fecha.
 *
 * O LUGAR QUE A DUPLA AINDA NÃO CONHECE é um espaço vazio de álbum: só o vulto dele e "???" (pedido do Renan). Na primeira vez que
 * o mapa abre depois de irem até lá, a figurinha é colada por cima.
 *
 * A VIAGEM RÁPIDA (`eventos/viagemRapida.ts`, 2026-12-29): a segunda placa, ao lado da de sempre, com o mesmo destino e o mesmo
 * motorista; e a Villa Koi num CARTÃO-POSTAL preso com fita, com a linha tracejada do avião. Para onde só ela chega (`soRapido`),
 * a placa de sempre some e fica só a rápida.
 *
 * Quem pinta o papel e sabe as contas do caminho é o `pintorDoMapa.ts`; as fotos vêm de quem chama
 * (`world/bebitoMobile/miniaturasDoMapa.ts`), e o que cada viagem faz continua em `eventos/bebitoMobile/partida.ts`.
 */
export interface Lugar {
  id: LugarDoMapa; nome: string; /** já foram; dá para ir mas nunca foram (o vulto, com a estrada); ou nem abriu (o vulto, com a trilha pontilhada) */ estado: 'conhecido' | 'aberto' | 'fechado';
  /** acabaram de conhecer: a figurinha é colada agora, por cima do vulto */ novo?: boolean;
  /** o que a placa diz com ele escolhido */ placa: string; /** o recado escrito à mão do lado dele, e de quem é a letra */ recado?: readonly [string, 'ari' | 'renan'] }
export interface Motorista { id: string; nome: string; rosto: string }
export interface MapaDoBebito {
  /** onde o carro está */
  origem: LugarDoMapa;
  lugares: readonly Lugar[];
  /** aonde dá para ir daqui */
  alcanca: readonly LugarDoMapa[];
  /** aonde se chega pela viagem rápida (nada: ela ainda não abriu) */
  rapido?: readonly LugarDoMapa[];
  motoristas: readonly [Motorista, Motorista];
  /** quem começa com o volante */
  dirige: string;
  figurinha(l: LugarDoMapa, vulto: boolean): HTMLCanvasElement;
  carrinho(para: 1 | -1): HTMLCanvasElement;
  /** o aviãozinho que anda no tracejado até o postal */
  aviaozinho?(para: 1 | -1): HTMLCanvasElement;
  som(qual: 'turbina' | 'folhear' | 'rabisco' | 'clique' | 'motorDoBebito' | 'escolha' | 'carimbo'): void;
}
export interface Escolha { destino: LugarDoMapa; motorista: string; /** foi pela placa da viagem rápida */ rapida: boolean }

const SVG = 'http://www.w3.org/2000/svg';
const VOLANTE = '<svg class="mb-volante" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="#35304a" stroke-width="5.5"/><path d="M6 19c7-5 21-5 28 0M20 24v11" fill="none" stroke="#35304a" stroke-width="4.6" stroke-linecap="round"/><circle cx="20" cy="20.500" r="5.200" fill="#ff7a9c" stroke="#35304a" stroke-width="2.200"/></svg>';
/** os recados e as figurinhas ficam um tico tortos, cada um do seu jeito */
const TORTO: Record<LugarDoMapa, number> = { casa: -1.6, parque: 1.4, clube: -1.2, escola: 1.8, aeroporto: -1.4, koi: 3.2 };
const quadro = (): Promise<void> => new Promise((r) => { requestAnimationFrame(() => r()); });
const parado = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** abre o mapa; resolve com o destino e quem dirige, ou `null` se guardaram o mapa */
export function abrirOMapa(o: MapaDoBebito): Promise<Escolha | null> {
  return new Promise((pronto) => {
    const antes = document.activeElement, raiz = document.createElement('section');
    raiz.className = 'mapa-do-bebito'; raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true'); raiz.setAttribute('aria-label', 'Mapa do Bebito Mobile: pra onde vamos?');
    raiz.innerHTML = `<div class="mb-mesa"><div class="mb-folha">
      <canvas class="mb-tela"></canvas><svg class="mb-riscos" aria-hidden="true"></svg><div class="mb-lugares"></div><svg class="mb-riscos mb-caneta" aria-hidden="true"></svg><div class="mb-carro" aria-hidden="true"></div>
      <div class="mb-legenda"><div class="mb-quem" role="radiogroup" aria-label="Quem dirige?"><span>Quem dirige?</span><div>${o.motoristas.map((m) => `<button type="button" role="radio" data-quem="${m.id}"><i><img alt="" draggable="false" src="${m.rosto}"></i>${VOLANTE}<b>${m.nome}</b></button>`).join('')}</div></div>
      <button type="button" class="mb-placa" disabled><span aria-live="polite"></span><svg viewBox="0 0 34 26" aria-hidden="true"><path d="M2 13h26M18 3l11 10-11 10" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><kbd>E</kbd></button>${o.rapido?.length ? `<button type="button" class="mb-rapida" disabled><svg viewBox="0 0 40 26" aria-hidden="true"><path d="M3 4l12 9-12 9zM19 4l12 9-12 9z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg><span>Viagem rápida</span><kbd>R</kbd></button>` : ''}</div>
      <button type="button" class="mb-fechar" aria-label="Guardar o mapa"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3.200" stroke-linecap="round"/></svg></button>
    </div></div>`;
    const $ = <T extends Element>(q: string): T => raiz.querySelector<T>(q)!, folhaEl = $<HTMLElement>('.mb-folha'), tela = $<HTMLCanvasElement>('.mb-tela'), caixa = $<HTMLElement>('.mb-lugares'), carro = $<HTMLElement>('.mb-carro'), placa = $<HTMLButtonElement>('.mb-placa'), veloz = raiz.querySelector<HTMLButtonElement>('.mb-rapida'), alcance = [...new Set([...o.alcanca, ...(o.rapido ?? [])])];
    const soRapido = (l: LugarDoMapa | null): boolean => !!l && !o.alcanca.includes(l);
    const botoes = new Map<LugarDoMapa, HTMLButtonElement>(), carros = { 1: o.carrinho(1), [-1]: o.carrinho(-1) } as Record<1 | -1, HTMLCanvasElement>, avioes = o.aviaozinho && o.lugares.some((l) => l.id === 'koi') ? { 1: o.aviaozinho(1), [-1]: o.aviaozinho(-1) } as Record<1 | -1, HTMLCanvasElement> : null;
    let f!: Folha, escolhido: LugarDoMapa | null = null, dirige = o.dirige, fechado = false, indo = false, rota: Ponto[] = [], voo: readonly [number, number] | null = null, lado: 1 | -1 = 1, noAr = false;

    // -------------------------------------------------------------- a folha no tamanho da tela
    const medir = (): Folha => {
      const m = $<HTMLElement>('.mb-mesa'), w = m.clientWidth, h = m.clientHeight, emPe = h > w * 1.05, baixa = !emPe && h < 540, L = emPe ? Math.min(w, 620) : baixa ? Math.min(w, h * 2.3) : Math.min(w, 1340, h * 1.56), A = emPe ? Math.min(h, L * 2.1) : baixa ? h : Math.min(h, L * 0.665), borda = emPe || baixa ? 13 : 20;
      const legenda = emPe ? (A < 610 ? (veloz ? 128 : 118) : 140) : baixa ? Math.min(214, L * 0.27) : 106, mapa = { x: borda, y: borda, w: L - borda * 2 - (baixa ? legenda : 0), h: A - borda * 2 - (baixa ? 0 : legenda) };
      raiz.dataset.jeito = emPe ? 'em-pe' : baixa ? 'baixa' : 'larga';
      return { largura: L, altura: A, mapa, emPe, figura: emPe ? Math.min(mapa.w * 0.45, mapa.h * 0.262) : Math.min(mapa.w * 0.255, mapa.h * 0.45), dobras: emPe ? 3 : 4, lugares: o.lugares.filter((l) => l.estado !== 'fechado').map((l) => l.id).filter((l) => l !== 'koi'), trilhas: o.lugares.filter((l) => l.estado === 'fechado').map((l) => l.id).filter((l) => l !== 'koi'), postal: o.lugares.some((l) => l.id === 'koi') };
    };
    const arrumar = (): void => {
      f = medir(); const dpr = Math.min(2, devicePixelRatio || 1); folhaEl.style.width = `${f.largura}px`; folhaEl.style.height = `${f.altura}px`; folhaEl.style.setProperty('--figura', `${f.figura}px`);
      folhaEl.style.setProperty('--mapa-x', `${f.mapa.x}px`); folhaEl.style.setProperty('--mapa-w', `${f.mapa.w}px`); folhaEl.style.setProperty('--mapa-base', `${f.mapa.y + f.mapa.h}px`);
      tela.width = Math.round(f.largura * dpr); tela.height = Math.round(f.altura * dpr); const c = tela.getContext('2d')!; c.setTransform(dpr, 0, 0, dpr, 0, 0); pintarOMapa(c, f);
      raiz.querySelectorAll('.mb-riscos').forEach((s) => s.setAttribute('viewBox', `0 0 ${f.largura} ${f.altura}`));
      for (const l of o.lugares) { const b = botoes.get(l.id)!, p = lugarNoMapa(f, l.id); b.style.left = `${p.x}px`; b.style.top = `${p.y}px`; }
      riscar(false); estacionar();
    };

    // -------------------------------------------------------------- os lugares
    for (const l of o.lugares) {
      const b = document.createElement('button'), pode = alcance.includes(l.id), aqui = l.id === o.origem, conhecem = l.estado === 'conhecido'; b.type = 'button'; b.className = `mb-lugar${aqui ? ' aqui' : pode ? '' : ' longe'}${conhecem && !l.novo ? '' : ' vulto'}`; b.dataset.lugar = l.id; b.disabled = !pode; b.style.setProperty('--torto', `${TORTO[l.id]}deg`);
      b.setAttribute('aria-label', !conhecem ? 'Um lugar que a gente ainda não conhece' : aqui ? `${l.nome}, onde ${l.id === 'koi' ? 'vocês estão' : 'o carro está'}` : l.nome); if (pode) b.setAttribute('aria-pressed', 'false');
      if (conhecem) { const n = document.createElement('b'); n.textContent = l.nome; b.append(n); } if (!conhecem || (l.novo && l.id !== 'koi')) { const q = document.createElement('u'); q.textContent = '???'; b.append(q); }
      if (l.recado && l.estado !== 'fechado') { const r = document.createElement('em'); r.className = l.recado[1]; r.textContent = l.recado[0]; b.append(r); }
      botoes.set(l.id, b); caixa.append(b);
    }
    const colar = async (l: Lugar): Promise<void> => { const b = botoes.get(l.id)!; /* (o postal não tem vulto: chega de uma vez, com a fita) */ if (!(l.novo && l.id === 'koi')) b.prepend(o.figurinha(l.id, l.estado !== 'conhecido' || !!l.novo)); b.classList.add('colado'); await quadro(); };
    /** a figurinha de quem acabaram de conhecer, por cima do vulto */
    const colarANova = async (l: Lugar): Promise<void> => {
      const b = botoes.get(l.id)!, vulto = b.querySelector('canvas'), nova = o.figurinha(l.id, false); await new Promise((r) => { setTimeout(r, parado() ? 0 : 420); }); if (fechado || !b.isConnected) return;
      nova.classList.add('nova'); b.prepend(nova); b.classList.remove('vulto'); if (!parado()) await nova.animate([{ transform: 'rotate(-9deg) translateY(-34%) scale(1.34)', opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'rotate(var(--torto)) scale(0.985)', offset: 0.86 }, { transform: 'rotate(var(--torto))' }], { duration: 430, easing: 'ease-in' }).finished;
      o.som('carimbo'); nova.classList.remove('nova'); vulto?.remove(); b.querySelector('u')?.remove();
    };

    // -------------------------------------------------------------- o marca-texto, a caneta e o carrinho
    /** de onde até onde o carrinho anda: do lado de fora das duas figurinhas */
    const trecho = (q: Ponto[], de: LugarDoMapa, para: LugarDoMapa | null): Ponto[] => {
      const fora = (l: LugarDoMapa, p: Ponto): boolean => { const c = lugarNoMapa(f, l); return Math.hypot((p.x - c.x) / (f.figura * 0.5), (p.y - c.y) / (f.figura * 0.47)) > 1; };
      const i = Math.max(0, q.findIndex((p) => fora(de, p))); let j = q.length - 1; if (para) while (j > i && !fora(para, q[j])) j--; return q.slice(i, j + 1);
    };
    const porOCarro = (p: Ponto, para: 1 | -1, pulo = 0, ar = false): void => { if (para !== lado || ar !== noAr || !carro.firstChild) { lado = para; noAr = ar; carro.classList.toggle('voando', ar); carro.replaceChildren(ar && avioes ? avioes[para] : carros[para]); } carro.style.transform = `translate(${p.x}px, ${p.y - pulo}px) translate(-50%, -72%)`; };
    const estacionar = (): void => {
      if (indo) return; const outro = escolhido ?? alcance[0], q = trecho(caminhoDoMapa(f, o.origem, outro).pontos, o.origem, null), alvo = lugarNoMapa(f, outro).x;
      porOCarro(q[0], escolhido ? (alvo >= q[0].x ? 1 : -1) : q[0].x < f.mapa.x + f.mapa.w / 2 ? 1 : -1, 0, o.origem === 'koi' || (o.origem === 'aeroporto' && escolhido === 'koi'));
    };
    const traco = (onde: string, classe: string, d: string, largura: number, seg: number, espera = 0): void => {
      const p = document.createElementNS(SVG, 'path'); p.setAttribute('class', classe); p.setAttribute('d', d); p.setAttribute('stroke-width', String(largura)); $(onde).append(p); if (!seg || parado()) return;
      const n = p.getTotalLength(); p.style.strokeDasharray = `${n} ${n + 10}`; p.animate([{ strokeDashoffset: n }, { strokeDashoffset: 0 }], { duration: seg * 1000, delay: espera * 1000, easing: 'ease-in-out', fill: 'both' });
    };
    const riscar = (vivo: boolean): void => {
      raiz.querySelectorAll('.mb-riscos').forEach((s) => s.replaceChildren()); rota = []; if (!escolhido) return; ({ pontos: rota, voo } = caminhoDoMapa(f, o.origem, escolhido));
      traco('.mb-riscos', 'marca', rota.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(''), larguraDaEstrada(f) * 1.5, vivo ? 0.55 : 0);
      // a volta de caneta: passa um pouco do começo, como quem circula depressa
      const c = lugarNoMapa(f, escolhido), rx = f.figura * 0.585, ry = f.figura * 0.545, volta: string[] = []; for (let i = 0; i <= 44; i++) { const t = -2.25 + i / 44 * 6.95, k = 1 - i / 44 * 0.05 + Math.sin(t * 2 + 0.6) * 0.012; volta.push(`${i ? 'L' : 'M'}${(c.x + Math.cos(t) * rx * k).toFixed(1)} ${(c.y + f.figura * 0.05 + Math.sin(t) * ry * k).toFixed(1)}`); }
      traco('.mb-caneta', 'volta', volta.join(''), Math.max(2.6, f.figura * 0.016), vivo ? 0.42 : 0, vivo ? 0.38 : 0);
    };
    const mostrar = (): void => {
      for (const [id, b] of botoes) { b.classList.toggle('escolhido', id === escolhido); if (!b.disabled) b.setAttribute('aria-pressed', String(id === escolhido)); }
      raiz.querySelectorAll<HTMLElement>('[data-quem]').forEach((b) => { b.setAttribute('aria-checked', String(b.dataset.quem === dirige)); b.tabIndex = b.dataset.quem === dirige ? 0 : -1; });
      placa.hidden = soRapido(escolhido) || !o.alcanca.length; if (veloz) { veloz.disabled = !escolhido || !o.rapido!.includes(escolhido); veloz.classList.toggle('sozinha', placa.hidden); }
      placa.disabled = !escolhido; placa.firstElementChild!.textContent = o.lugares.find((l) => l.id === escolhido)?.placa ?? 'Pra onde vamos?';
    };
    const escolher = (l: LugarDoMapa): void => { if (indo || l === escolhido || !alcance.includes(l)) return; escolhido = l; o.som('rabisco'); mostrar(); riscar(true); estacionar(); };
    const darOVolante = (q: string): void => { if (indo || q === dirige) return; dirige = q; o.som('clique'); mostrar(); };

    // -------------------------------------------------------------- partir, ou guardar o mapa
    const partir = async (rapida = soRapido(escolhido)): Promise<void> => {
      if (!escolhido || indo || (rapida && !o.rapido?.includes(escolhido))) return; indo = true; o.som('escolha'); raiz.classList.add('partindo'); const q = trecho(rota, o.origem, escolhido), sobe = voo ? rota[voo[0]] : null, desce = voo ? rota[voo[1]] : null, i0 = sobe ? Math.max(0, q.indexOf(sobe)) : -1, i1 = desce ? (q.includes(desce) ? q.indexOf(desce) : q.length) : -1, n: number[] = [0]; let decolou = false; for (let i = 1; i < q.length; i++) n.push(n[i - 1] + Math.hypot(q[i].x - q[i - 1].x, q[i].y - q[i - 1].y));
      const total = n[n.length - 1], seg = parado() ? 0 : rapida ? 0.95 : 1.45; let inicio = 0, ronco = 0, k = 1;
      if (seg) await new Promise<void>((fim) => { const passo = (agora: number): void => {
        if (!inicio) inicio = agora; const t = Math.min(1, (agora - inicio) / 1000 / seg), s = (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2) * total; while (k < n.length - 1 && n[k] < s) k++; if (t * 5 >= ronco) { ronco++; o.som('motorDoBebito'); }
        const a = q[k - 1], b = q[k], u = (s - n[k - 1]) / (n[k] - n[k - 1] || 1), adiante = q[Math.min(q.length - 1, k + 5)].x - q[Math.max(0, k - 5)].x; porOCarro({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }, Math.abs(adiante) < f.figura * 0.05 ? lado : adiante > 0 ? 1 : -1, k > i0 && k <= i1 ? 0 : Math.abs(Math.sin(t * 30)) * 1.6 * Math.sin(t * Math.PI), k > i0 && k <= i1); if (noAr && !decolou) { decolou = true; o.som('turbina'); }
        if (t < 1 && !fechado) requestAnimationFrame(passo); else fim(); }; requestAnimationFrame(passo); });
      fechar({ destino: escolhido, motorista: dirige, rapida });
    };
    const fechar = (v: Escolha | null): void => {
      if (fechado) return; fechado = true; window.removeEventListener('keydown', tecla, true); window.removeEventListener('resize', aoMudar); if (!v) o.som('folhear'); document.body.classList.remove('no-mapa'); raiz.classList.add('saindo');
      if (antes instanceof HTMLElement && antes.isConnected) antes.focus({ preventScroll: true }); setTimeout(() => raiz.remove(), parado() ? 0 : 240); pronto(v);
    };
    let espera = 0; const aoMudar = (): void => { cancelAnimationFrame(espera); espera = requestAnimationFrame(() => { if (!fechado && !indo) arrumar(); }); };

    /** a seta leva ao lugar que está para aquele lado, contando de onde a caneta está */
    const andar = (dx: number, dy: number): void => {
      const de = lugarNoMapa(f, escolhido ?? o.origem); let melhor: LugarDoMapa | null = null, nota = Infinity;
      for (const l of alcance) { if (l === escolhido) continue; const p = lugarNoMapa(f, l), x = p.x - de.x, y = p.y - de.y, longe = Math.hypot(x, y) || 1, reto = (x * dx + y * dy) / longe; if (reto > 0.28 && longe / reto ** 1.5 < nota) { nota = longe / reto ** 1.5; melhor = l; } }
      if (melhor) { escolher(melhor); botoes.get(melhor)!.focus({ preventScroll: true }); }
    };
    const SETA: Record<string, readonly [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };
    // na CAPTURA da janela: com o mapa aberto, nenhuma tecla do jogo anda, abre o diário nem troca de personagem
    const tecla = (e: KeyboardEvent): void => {
      if (e.ctrlKey || e.metaKey || e.altKey) return; e.stopImmediatePropagation(); const foco = document.activeElement as HTMLElement | null;
      if (e.key === 'Tab') { const t = [...raiz.querySelectorAll<HTMLElement>('button:not(:disabled)')].filter((b) => b.tabIndex >= 0), i = foco ? t.indexOf(foco) : -1; e.preventDefault(); t[(i + (e.shiftKey ? -1 : 1) + t.length) % t.length]?.focus(); return; }
      if (SETA[e.code]) { e.preventDefault(); if (foco?.dataset.quem && SETA[e.code][0]) { const outro = o.motoristas[SETA[e.code][0] > 0 ? 1 : 0].id; darOVolante(outro); raiz.querySelector<HTMLElement>(`[data-quem="${outro}"]`)?.focus(); } else andar(...SETA[e.code]); return; }
      if (e.key === 'Escape') { e.preventDefault(); if (!indo) fechar(null); return; } if (e.code === 'KeyR' && !e.repeat) { e.preventDefault(); void partir(true); return; } if (e.code === 'KeyT' && !e.repeat) { e.preventDefault(); darOVolante(o.motoristas.find((m) => m.id !== dirige)!.id); return; }
      const nele = foco?.closest<HTMLElement>('.mapa-do-bebito button'); if ((e.key === 'Enter' || e.key === ' ') && nele && !(nele.dataset.lugar && nele.dataset.lugar === escolhido)) { if (e.repeat) e.preventDefault(); return; }
      e.preventDefault(); if ((e.key === 'Enter' || e.key === ' ' || e.code === 'KeyE') && !e.repeat) void partir();
    };
    raiz.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button'); e.stopPropagation(); if (!b || indo) return;
      if (b.dataset.lugar) { const l = b.dataset.lugar as LugarDoMapa; if (l === escolhido) void partir(); else escolher(l); } else if (b.dataset.quem) darOVolante(b.dataset.quem); else if (b === placa) void partir(); else if (b === veloz) void partir(true); else fechar(null);
    });

    // -------------------------------------------------------------- abrir: a sanfona e as figurinhas
    const desdobrar = async (): Promise<void> => {
      if (parado()) return; const n = f.dobras, w = f.largura / n, sanfona = document.createElement('div'), A = 82, abre: Promise<unknown>[] = [], jeito: KeyframeAnimationOptions = { duration: 640, easing: 'cubic-bezier(0.25, 0.8, 0.3, 1)', fill: 'both' }; sanfona.className = 'mb-sanfona'; let pai: HTMLElement = sanfona;
      for (let i = 0; i < n; i++) {
        const d = document.createElement('div'), t = document.createElement('canvas'), som = document.createElement('i'), px = tela.width / n; d.className = 'mb-dobra'; d.style.width = `${w}px`; d.style.left = i ? `${w}px` : '0'; t.width = Math.ceil(px) + 1; t.height = tela.height; t.style.width = `${w + 0.6}px`; t.getContext('2d')!.drawImage(tela, Math.round(i * px), 0, t.width, t.height, 0, 0, t.width, t.height); d.append(t, som); pai.append(d); pai = d;
        abre.push(d.animate([{ transform: `rotateY(${i ? (i % 2 ? -2 : 2) * A : A}deg)` }, { transform: 'rotateY(0deg)' }], jeito).finished); som.animate([{ opacity: i % 2 ? 0.1 : 0.5 }, { opacity: 0 }], jeito);
      }
      folhaEl.classList.add('abrindo'); folhaEl.append(sanfona); sanfona.animate([{ transform: `translateX(${f.largura * (1 - Math.cos(A * Math.PI / 180)) / 2}px)`, opacity: 0 }, { opacity: 1, offset: 0.12 }, { transform: 'translateX(0)', opacity: 1 }], jeito);
      await Promise.all(abre); folhaEl.classList.remove('abrindo'); sanfona.remove();
    };
    window.addEventListener('keydown', tecla, true); window.addEventListener('resize', aoMudar); document.body.append(raiz); document.body.classList.add('no-mapa'); mostrar(); arrumar(); o.som('folhear');
    void (async () => {
      await desdobrar(); raiz.classList.add('com-folha'); for (const l of o.lugares) { if (fechado) return; await colar(l); if (!parado()) await new Promise((r) => { setTimeout(r, 55); }); }
      raiz.classList.add('aberto'); for (const l of o.lugares) if (l.novo) await colarANova(l); raiz.classList.add('pronto');
    })();
  });
}
