/**
 * O PAINEL DA CONTA no menu (docs/CONTA.md): entrar com o Google, ver se o
 * progresso está guardado, sair — e A PERGUNTA, quando o aparelho e a conta
 * têm progressos diferentes e o jogo não decide sozinho.
 *
 * Ele se põe sozinho dentro do menu (o botão "Conta" acima do backup e a
 * vista `.conta`, que toma o lugar dos botões como a do backup). Só existe
 * quando a nuvem existe: sem a configuração do Firebase, o menu é o de antes.
 */
import type { Ui } from './Ui';
import { comIcone } from './icones';
import type { EstadoDaNuvem, Nuvem, PerguntaDaNuvem, ResumoDoSave } from '../core/nuvem/Nuvem';

const esc = (t: string): string =>
  t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function quandoFoi(ms: number): string {
  if (!ms) return '';
  const d = new Date(ms);
  const hoje = new Date();
  const hora = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  if (d.toDateString() === hoje.toDateString()) return `hoje às ${hora}`;
  const ontem = new Date(hoje.getTime() - 864e5);
  if (d.toDateString() === ontem.toDateString()) return `ontem às ${hora}`;
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} às ${hora}`;
}

function resumoEmTexto(r: ResumoDoSave): string {
  if (r.vazio) return 'do começo, sem nada jogado';
  const memorias = r.memorias === 1 ? '1 memória' : `${r.memorias} memórias`;
  const daRoda = r.fichas || r.chaveiros ? ` · ${r.fichas === 1 ? '1 ficha' : `${r.fichas} fichas`} · ${r.chaveiros === 1 ? '1 chaveiro' : `${r.chaveiros} chaveiros`}` : '';
  return `${memorias} · R$ ${r.carteira.toLocaleString('pt-BR')} na carteira${daRoda}`;
}

const TITULO_DA_PERGUNTA: Record<PerguntaDaNuvem['motivo'], string> = {
  'primeira-vez': 'Este aparelho já tem um progresso',
  'os-dois-mudaram': 'Jogou aqui e em outro aparelho',
  'menos-progresso': 'Este aparelho tem menos progresso que a conta',
  'outra-conta': 'Este aparelho estava com outra conta',
};

const EXPLICA_DA_PERGUNTA: Record<PerguntaDaNuvem['motivo'], string> = {
  'primeira-vez': 'A conta já tem um progresso guardado, e o deste aparelho é diferente. Com qual vocês continuam?',
  'os-dois-mudaram': 'Desde a última vez que este aparelho falou com a conta, o jogo andou aqui e em outro lugar. Com qual vocês continuam?',
  'menos-progresso': 'Recomeçaram o jogo, ou o navegador apagou alguma coisa? A conta tem mais memórias que este aparelho. Com qual vocês continuam?',
  'outra-conta': 'A sua conta ainda não tem progresso, e o progresso deste aparelho é de outra conta que entrou aqui antes. Ele é seu?',
};

export class PainelDaConta {
  private readonly menu: HTMLElement;
  private readonly botao: HTMLButtonElement;
  private readonly vista: HTMLElement;

  constructor(
    private readonly ui: Ui,
    private readonly nuvem: Nuvem,
    private readonly som: (nome: 'escolha' | 'confirma' | 'memoria') => void,
  ) {
    this.menu = document.querySelector<HTMLElement>('#ui .menu')!;
    const sheet = this.menu.querySelector<HTMLElement>('.sheet')!;

    this.botao = document.createElement('button');
    this.botao.className = 'conta-btn';
    sheet.querySelector('.backup-btn')!.before(this.botao);
    this.botao.addEventListener('click', () => {
      this.som('escolha');
      this.menu.classList.add('vendo-conta');
    });

    this.vista = document.createElement('div');
    this.vista.className = 'conta';
    sheet.querySelector('.backup')!.before(this.vista);

    // o "Recomeçar" avisa que a conta continua guardada
    const aviso = document.createElement('p');
    aviso.className = 'so-com-conta';
    aviso.textContent = 'Só neste aparelho: a conta continua com o progresso, e o jogo pergunta antes de trocar o de lá.';
    this.menu.querySelector('.confirma .linha')?.before(aviso);

    nuvem.aoMudar = (e) => this.desenhar(e);
    this.desenhar(nuvem.estado);
  }

  private abrirNaConta(): void {
    if (!this.ui.menuOpen) this.ui.toggleMenu();
    this.menu.classList.remove('vendo-backup', 'vendo-controles', 'perguntando');
    this.menu.classList.add('vendo-conta');
  }

  private desenhar(e: EstadoDaNuvem): void {
    const conta = 'conta' in e ? e.conta : null;
    this.menu.classList.toggle('com-conta', !!conta);
    this.botao.classList.toggle('pendente', e.tipo === 'perguntando');
    const estado = e.tipo === 'perguntando' ? 'falta escolher' : e.tipo === 'em-dia' || e.tipo === 'guardando' ? 'guardado' : e.tipo === 'sem-internet' ? 'sem internet' : '';
    this.botao.innerHTML = comIcone('conta', conta || e.tipo === 'perguntando' ? 'Conta' : 'Entrar na conta') + (estado ? `<small>${estado}</small>` : '');

    const quem = conta
      ? `<p class="quem">Entrou como <b>${esc(conta.nome || conta.email)}</b>${conta.nome && conta.email ? `<br><small>${esc(conta.email)}</small>` : ''}</p>`
      : '';
    let corpo = '';
    switch (e.tipo) {
      case 'carregando':
        corpo = '<p class="explica">Carregando a conta…</p>';
        break;
      case 'fora':
        corpo = `
          <p class="explica">Entre com a sua conta Google para o progresso ficar guardado nela, e jogar no celular, no computador, onde quiser. Cada um entra com a sua conta: o save é de quem entrou.</p>
          ${e.aviso ? `<p class="estado erro">${esc(e.aviso)}</p>` : ''}
          <button class="entrar" ${this.nuvem.pronta ? '' : 'disabled'}><b>G</b> Entrar com o Google</button>`;
        break;
      case 'entrando':
        corpo = '<p class="explica">Abrindo o Google… escolha a sua conta na janela que abriu.</p>';
        break;
      case 'em-dia':
        corpo = `${quem}
          <p class="estado">✓ Progresso guardado na conta${e.quando ? ` <small>(${quandoFoi(e.quando)})</small>` : ''}</p>
          <p class="explica">O jogo guarda sozinho enquanto vocês jogam. Em outro aparelho, é só entrar com a mesma conta.</p>
          <button class="guardar">Guardar agora</button>
          <button class="sair">Sair da conta</button>`;
        break;
      case 'guardando':
        corpo = `${quem}<p class="estado">Guardando na conta…</p>`;
        break;
      case 'sem-internet':
        corpo = `${quem}
          <p class="estado erro">Sem internet agora.</p>
          <p class="explica">O progresso continua salvo neste aparelho, e vai para a conta quando a internet voltar.</p>
          <button class="sair">Sair da conta</button>`;
        break;
      case 'trazendo':
        corpo = `${quem}<p class="estado">Trazendo o que vocês jogaram em outro aparelho… o jogo já volta.</p>`;
        break;
      case 'esperando':
        corpo = `${quem}
          <p class="estado">Outro aparelho também jogou.</p>
          <p class="explica">Assim que vocês pararem um pouquinho, o jogo junta os dois progressos.</p>`;
        break;
      case 'erro':
        corpo = `${quem}
          <p class="estado erro">${esc(e.aviso)}</p>
          ${conta ? '<button class="sair">Sair da conta</button>' : ''}`;
        break;
      case 'perguntando': {
        const p = e.pergunta;
        const outra = p.motivo === 'outra-conta';
        const deOnde = [p.conta.aparelho ? `no ${p.conta.aparelho}` : '', quandoFoi(p.conta.quando)].filter(Boolean).join(', ');
        corpo = `${quem}
          <div class="pergunta${p.motivo === 'primeira-vez' || outra ? ' neutra' : ''}">
            <p class="titulo">${TITULO_DA_PERGUNTA[p.motivo]}</p>
            <p class="explica">${EXPLICA_DA_PERGUNTA[p.motivo]}</p>
            <div class="lado aqui"><b>Neste aparelho</b><span>${resumoEmTexto(p.aqui)}</span></div>
            ${outra
              ? '<div class="lado nuvem"><b>Na sua conta</b><span>ainda sem progresso</span></div>'
              : `<div class="lado nuvem"><b>Na conta</b><span>${resumoEmTexto(p.conta)}</span>${deOnde ? `<small>guardado ${esc(deOnde)}</small>` : ''}</div>`}
            ${p.aviso ? `<p class="estado erro">${esc(p.aviso)}</p>` : ''}
            ${outra
              ? `<button class="usar-aqui">📱 É meu: levar para a minha conta</button>
                 <button class="usar-conta">🌱 Não é: começar do zero na minha conta</button>
                 <p class="explica miuda">Começando do zero, este progresso fica guardado como cópia (e continua na conta de quem é).</p>`
              : `<button class="usar-conta">☁️ Continuar com o da conta</button>
                 <button class="usar-aqui">📱 Continuar com o deste aparelho</button>
                 <p class="explica miuda">O outro não se perde: fica guardado como cópia.</p>`}
          </div>`;
        break;
      }
    }
    this.vista.innerHTML = `<h3>Conta</h3>${corpo}<button class="voltar">Voltar</button>`;

    this.vista.querySelector('.voltar')!.addEventListener('click', () => {
      this.som('escolha');
      this.menu.classList.remove('vendo-conta');
    });
    // entrar: o pedido ao Google sai DIRETO deste toque (o Safari)
    this.vista.querySelector('.entrar')?.addEventListener('click', () => this.nuvem.entrar());
    this.vista.querySelector('.guardar')?.addEventListener('click', () => {
      this.som('confirma');
      void this.nuvem.enviar();
    });
    this.vista.querySelector('.sair')?.addEventListener('click', () => {
      this.som('escolha');
      void this.nuvem.sair();
    });
    this.vista.querySelector('.usar-conta')?.addEventListener('click', () => {
      this.som('memoria');
      void this.nuvem.escolher('conta');
    });
    this.vista.querySelector('.usar-aqui')?.addEventListener('click', () => {
      this.som('confirma');
      void this.nuvem.escolher('aqui');
    });

    // a pergunta e o "trazendo" se mostram sozinhos: ninguém decide sem ver
    if (e.tipo === 'perguntando' || e.tipo === 'trazendo') this.abrirNaConta();
  }
}
