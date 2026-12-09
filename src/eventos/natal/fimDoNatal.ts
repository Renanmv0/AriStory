import * as THREE from 'three';
import type { GameAPI, ItemDef } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { MemoriaPintada } from '../../world/memoriasData';
import { flashDaFoto } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { ARI, RENAN } from '../../characters/cast';
import { fichaDoItem } from '../../world/itens';
import { NATAL_DO_ARI, NATAL_DO_RENAN } from '../../world/figurinosDeNatal';
import { mantaNoColo } from '../../world/natal/enfeitesDaCeia';
import { anoitecerEmCasa, type NoiteEmCasa } from '../halloween/casaDeNoite';
import type { PecasDoQuarto } from '../halloween/noQuarto';
import type { PecasDaSala } from './meiaNoite';
import { DIA_DE_NATAL, FIM_DO_NATAL, FOTO_DOS_DOIS, natalAtivo } from '../Natal';
import { diaDeNatalCompleto } from './proximoPasso';
import { guardarOsEnfeitesDeNatal } from '../quintal';

/*
 * O FIM DO NATAL (`docs/NATAL.md` §5.7; as respostas do Renan, 2026-12-09).
 *
 * Feitas as quatro coisas do dia 25 no Villa-Lobos (a listinha, `proximoPasso.ts`), a casa do Ari fica DE NOITE e a
 * última noite do Natal é dos dois:
 *
 * 1. NA SALA, o sofá oferece a última noite: os dois de roupa de Natal (sem as botinas: é em casa e confortável),
 *    com a manta no colo e a árvore piscando, lembram do dia — e o Renan apoia o celular na TV para A FOTO DOS
 *    DOIS ("no final final mesmo pode ser uma foto de nós 2 com as roupas de natal e confortáveis em casa"). A foto
 *    é a tela de verdade (`g.fotografarATela`), e abre num CARTÃO com a mensagem que ele escreveu, LITERAL.
 * 2. NO QUARTO, a cama fecha o Natal ("depois que dormimos no dia 25, o parque voltaria ao normal"): os dois
 *    deitam, o abajur apaga, e é só por baixo da cortina do sono que o fim é marcado (`FIM_DO_NATAL`). Eles acordam
 *    no dia 26 com a roupa de antes da última noite; a cidade e a casa voltam a ser as de sem o Natal, e os
 *    enfeites da casa vão para o baú da garagem, para pôr no quintal (`world/natal/enfeitesDeNatalNoQuintal.ts`).
 *
 * A foto não vai para o save (é grande, e o save vai para a nuvem): ela vive no cartão daquele momento. O que fica
 * é a memória do diário.
 *
 * As falas da noite são minhas (o Renan e o Ari ainda não passaram um Natal juntos); a mensagem do cartão é dele.
 */

/** a foto dos dois já foi tirada (a sala de noite espera os dois irem dormir) — mora em `Natal.ts` */
export { FOTO_DOS_DOIS };
/** a mensagem do cartão, escrita pelo Renan (2026-12-09) — vai LITERAL, quem quer que esteja jogando */
export const MENSAGEM_DO_RENAN = 'Feliz Natal bebito, nosso primeiro natal juntos e o primeiro de muitos, te amo princeso 💗';
/** a memória do fim */
export const MEMORIA_DO_FIM = 'natal-2026-nosso-primeiro-natal';
/** a roupa de cada um antes da última noite (os ids), para vestir de volta na manhã do dia 26 */
const ROUPA_DE_ANTES = 'natal:roupa-de-antes';

/** a última noite do Natal: o dia 25 inteiro feito, e o fim ainda não chegou */
export function noiteDoDia25(g: Pick<GameAPI, 'flag'>): boolean {
  return natalAtivo(g) && g.flag(DIA_DE_NATAL) && diaDeNatalCompleto(g);
}

/** a música da casa na última noite (a mesma canção de sininhos da meia-noite) */
export function musicaDaUltimaNoite(g: Pick<GameAPI, 'flag'>): string | undefined {
  return noiteDoDia25(g) ? 'noite-de-natal' : undefined;
}

// ------------------------------------------------------------------ a roupa

const QUEM = ['ari', 'renan'] as const;
type Anotada = Partial<Record<(typeof QUEM)[number], string[]>>;

function anotarRoupaDeAntes(g: GameAPI): void {
  if (g.retomada(ROUPA_DE_ANTES)) return;
  const anotada: Anotada = {};
  for (const quem of QUEM) anotada[quem] = g.wearables(quem).filter((p): p is ItemDef => !!p).map((p) => p.id);
  g.guardarRetomada(ROUPA_DE_ANTES, anotada);
}

function vestirARoupaDeAntes(g: GameAPI): void {
  const anotada = (g.retomada(ROUPA_DE_ANTES) ?? null) as Anotada | null;
  if (!anotada) return;
  for (const quem of QUEM) {
    const pecas = (anotada[quem] ?? []).map((id) => fichaDoItem(id)).filter((p): p is ItemDef => !!p);
    g.vestirConjunto(pecas, quem);
  }
  g.guardarRetomada(ROUPA_DE_ANTES, null);
}

/** a roupa de Natal de cada um (a do Papita), em casa: sem as botinas */
const deCasa = (pecas: readonly ItemDef[]): ItemDef[] => pecas.filter((p) => p.slot !== 'pes');

// ------------------------------------------------------------------ o cartão

/** os flocos que caem devagar no papel do cartão (sorteados uma vez) */
const FLOCOS = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 157.3) % 400, y: (i * 89.7) % 500, r: 1.4 + (i % 4) * 0.7, v: 9 + (i % 5) * 4, fase: i * 1.7,
}));

/** um raminho de azevinho (duas folhas e três frutinhas) num canto do cartão */
function azevinho(ctx: CanvasRenderingContext2D, x: number, y: number, giro: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(giro);
  for (const lado of [-1, 1]) {
    ctx.save();
    ctx.rotate(lado * 0.55);
    ctx.fillStyle = '#2f6b4f';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const bico = i % 2 ? 7 : 3;
      ctx.lineTo(t * 34, -bico * Math.sin(t * Math.PI) - 2);
    }
    for (let i = 6; i >= 0; i--) {
      const t = i / 6;
      const bico = i % 2 ? 7 : 3;
      ctx.lineTo(t * 34, bico * Math.sin(t * Math.PI) + 2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1f4a36';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(32, 0);
    ctx.stroke();
    ctx.restore();
  }
  for (const [bx, by] of [[0, -4], [-5, 3], [5, 3]] as const) {
    ctx.fillStyle = '#c0283a';
    ctx.beginPath();
    ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.arc(bx - 1.3, by - 1.4, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** quebra o texto em linhas que caibam em `largura` */
function linhas(ctx: CanvasRenderingContext2D, texto: string, largura: number): string[] {
  const saida: string[] = [];
  let atual = '';
  for (const palavra of texto.split(' ')) {
    const tenta = atual ? `${atual} ${palavra}` : palavra;
    if (ctx.measureText(tenta).width > largura && atual) {
      saida.push(atual);
      atual = palavra;
    } else atual = tenta;
  }
  if (atual) saida.push(atual);
  return saida;
}

/**
 * O CARTÃO DE NATAL: o papel creme com o filete vermelho e verde, o azevinho nos cantos, a FOTO DOS DOIS numa
 * polaroid presa com fita (o recorte quadrado do meio da tela, para servir à tela deitada e à do celular em pé) e a
 * mensagem do Renan na letra dele (a Kalam, a mesma do Bebito book), com a neve caindo devagar por cima.
 */
export function cartaoDeNatal(foto: string): MemoriaPintada {
  const img = new Image();
  if (foto) img.src = foto;
  return {
    id: 'cartao-de-natal-2026', titulo: 'Feliz Natal', lugar: 'Sala da casa do Ari',
    legenda: 'O nosso primeiro Natal juntos.', proporcao: 0.8,
    pintar(ctx, w, h, t) {
      ctx.save();
      ctx.scale(w / 400, h / 500);
      // o papel
      const papel = ctx.createLinearGradient(0, 0, 0, 500);
      papel.addColorStop(0, '#fff8ea');
      papel.addColorStop(1, '#fbeed6');
      ctx.fillStyle = papel;
      ctx.fillRect(0, 0, 400, 500);
      ctx.strokeStyle = '#b8323f';
      ctx.lineWidth = 4;
      ctx.strokeRect(12, 12, 376, 476);
      ctx.strokeStyle = '#2f6b4f';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(20, 20, 360, 460);
      azevinho(ctx, 30, 30, 0.75);
      azevinho(ctx, 370, 30, Math.PI - 0.75);
      azevinho(ctx, 30, 470, -0.75);
      azevinho(ctx, 370, 470, Math.PI + 0.75);

      // a polaroid, um tiquinho torta, com a sombra no papel
      ctx.save();
      ctx.translate(200, 160);
      ctx.rotate(-0.035);
      // a foto é deitada (4 por 3): o recorte do meio da tela, que no celular em pé é a largura inteira
      const L = 272, A = 204;
      ctx.fillStyle = 'rgba(80,50,30,0.18)';
      ctx.fillRect(-L / 2 - 12 + 4, -A / 2 - 12 + 6, L + 24, A + 58);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-L / 2 - 12, -A / 2 - 12, L + 24, A + 58);
      ctx.fillStyle = '#1d2433';
      ctx.fillRect(-L / 2, -A / 2, L, A);
      if (img.complete && img.naturalWidth > 0) {
        const lw = Math.min(img.naturalWidth, img.naturalHeight * (4 / 3));
        const lh = lw * 0.75;
        ctx.drawImage(img, (img.naturalWidth - lw) / 2, (img.naturalHeight - lh) / 2, lw, lh, -L / 2, -A / 2, L, A);
      }
      // a data na barra branca da polaroid, à mão
      ctx.fillStyle = '#7a6a5c';
      ctx.textAlign = 'center';
      ctx.font = '17px Kalam, "Segoe Print", cursive';
      ctx.fillText('25/12/2026', 0, A / 2 + 32);
      // a fita que prende a polaroid no cartão
      ctx.save();
      ctx.translate(0, -A / 2 - 12);
      ctx.rotate(0.05);
      ctx.fillStyle = 'rgba(232,214,170,0.82)';
      ctx.fillRect(-34, -10, 68, 20);
      ctx.restore();
      ctx.restore();

      // a mensagem, na letra do Renan
      ctx.fillStyle = '#8c2638';
      ctx.textAlign = 'center';
      ctx.font = '23px Kalam, "Segoe Print", cursive';
      const ls = linhas(ctx, MENSAGEM_DO_RENAN, 330);
      const y0 = 372 + Math.max(0, 3 - ls.length) * 15;
      ls.forEach((l, i) => ctx.fillText(l, 200, y0 + i * 29));

      // a neve caindo devagar por cima do cartão
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.strokeStyle = 'rgba(150,170,195,0.5)';
      ctx.lineWidth = 0.6;
      for (const f of FLOCOS) {
        const y = (f.y + t * f.v) % 520 - 10;
        const x = f.x + Math.sin(t * 0.8 + f.fase) * 6;
        ctx.beginPath();
        ctx.arc(x, y, f.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    },
  };
}

// ------------------------------------------------------------------ a sala

type Tomada = readonly [THREE.Vector3, THREE.Vector3];
const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

export interface UltimaNoiteNaSala {
  /** o sofá oferece a última noite agora? */
  esperaNoSofa(): boolean;
  /** a cena inteira: o sofá, a conversa, a foto e o cartão */
  ultimaNoite(g: GameAPI): Promise<void>;
  /** o estado, para o teste */
  readonly estado: { foto: string; flash: boolean; manta: boolean };
}

const NADA: UltimaNoiteNaSala = { esperaNoSofa: () => false, ultimaNoite: async () => {}, estado: { foto: '', flash: false, manta: false } };

export function montarUltimaNoiteNaSala(w: WorldBuilder, pecas: PecasDaSala): UltimaNoiteNaSala {
  const g0 = w.game;
  if (!noiteDoDia25(g0)) return NADA;

  // a casa de noite: o luar na janela, a árvore piscando e o abajur (a mesma noite da meia-noite)
  anoitecerEmCasa(w, { janelas: pecas.janelas, claridades: pecas.claridades });
  const estado = { foto: '', flash: false, manta: false };
  w.root.userData.ultimaNoite = estado;   // para o teste (`scripts/natalFinal.mjs`)
  if (g0.flag(FOTO_DOS_DOIS)) {
    // a foto já foi: a sala espera os dois irem dormir (a cama do quarto)
    return { ...NADA, estado };
  }

  // a manta no colo dos dois: a xadrez da ceia, por cima das coxas, caindo na frente das canelas e dos pés
  const manta = mantaNoColo(1.62);
  manta.name = 'manta-no-sofa';
  manta.visible = false;
  pecas.assento.add(manta);

  // o flash da foto: o quadrado branco colado na frente da câmera de cena (como a foto do Halloween)
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), flashDaFoto(P.flashDaFoto));
  flash.name = 'flash-da-foto';
  flash.renderOrder = 999;
  flash.frustumCulled = false;
  flash.visible = false;
  w.add(flash);

  // o relógio da cena (o do jogo, e não o de parede: num celular lento a câmera e o flash chegam juntos)
  const tarefas: Array<{ dur: number; t: number; f: (k: number) => void; fim: () => void }> = [];
  const animar = (dur: number, f: (k: number) => void = () => {}): Promise<void> =>
    new Promise((fim) => tarefas.push({ dur, t: 0, f, fim }));
  let camera: { de: THREE.Vector3; para: THREE.Vector3 } | null = null;
  let alvo: Tomada | null = null;
  let flashTempo = 0;
  let viva = true;
  let rotulado = false;
  w.aoDesmontar(() => { viva = false; });
  w.onUpdate((dt) => {
    if (!rotulado) {
      rotulado = true;
      const sofa = w.interactables.find((i) => i.id === 'casa:sofa');
      if (sofa && !g0.flag(FOTO_DOS_DOIS)) { sofa.label = 'A última noite de Natal'; sofa.icon = '🎄'; }
    }
    for (let i = tarefas.length - 1; i >= 0; i--) {
      const ta = tarefas[i];
      ta.t += dt;
      const k = Math.min(1, ta.t / ta.dur);
      ta.f(k);
      if (k >= 1) {
        tarefas.splice(i, 1);
        ta.fim();
      }
    }
    if (flash.visible) {
      flashTempo += dt;
      flashDaFoto(P.flashDaFoto).opacity = Math.max(0, 1 - flashTempo / 0.7);
      if (flashTempo > 0.7) flash.visible = false;
    }
    estado.flash = flash.visible;
    if (camera && alvo) {
      const k = Math.min(1, dt * 2.2);
      camera.de.lerp(alvo[0], k);
      camera.para.lerp(alvo[1], k);
      g0.setCameraOmbro(camera.de, camera.para, 50);
    }
  });
  const filmar = (t: Tomada, deUmaVez = false): void => {
    // na tela em pé (o celular) a abertura de lado é estreita: a câmera recua na mesma linha até os dois caberem
    // lado a lado (na tela deitada, a tomada como está)
    // (mirando o meio dos dois e um pouco mais de cima, por cima da mesinha de centro)
    const tela = typeof window !== 'undefined' ? window.innerWidth / Math.max(1, window.innerHeight) : 1.4;
    const recuo = Math.max(1, 0.97 / tela);
    let [olho, mira] = [t[0].clone(), t[1].clone()];
    if (recuo > 1) {
      olho = v(olho.x, olho.y + 0.4, S.z + (olho.z - S.z) * 0.3);
      mira = v(mira.x, mira.y, S.z + (mira.z - S.z) * 0.3);
    }
    const de = mira.clone().add(olho.sub(mira).multiplyScalar(recuo));
    alvo = [de, mira];
    if (!camera || deUmaVez) camera = { de: de.clone(), para: mira.clone() };
  };

  const S = pecas.assento.position;
  // o sofá olha para a TV (`−X`): a tomada de conversa é a da meia-noite, e a FOTO é do lado da TV, de frente para
  // os dois (o Ari em `z ≈ S.z − 0,5`, o Renan em `S.z + 0,5`), mirando um tico para o `+Z` para a árvore (no
  // `+X/+Z` da sala) aparecer atrás deles
  const NO_SOFA: Tomada = [v(S.x - 2.35, 1.5, S.z + 1.1), v(S.x - 0.05, 0.92, S.z)];
  const NA_FOTO: Tomada = [v(S.x - 2.15, 1.2, S.z + 0.12), v(S.x + 0.2, 0.98, S.z + 0.42)];

  return {
    estado,
    esperaNoSofa: () => viva && !g0.flag(FOTO_DOS_DOIS),
    async ultimaNoite(g: GameAPI): Promise<void> {
      const A = ARI.name, R = RENAN.name;
      const conversa = async (falas: Array<readonly [string, string]>): Promise<void> => {
        for (const [quem, texto] of falas) {
          if (!viva) return;
          await g.say([texto], quem);
        }
      };
      g.lockPlayer(true);
      g.bloquearTroca(true);
      try {
        // de roupa de Natal, confortáveis, no sofá com a manta: por baixo da tela escura
        await g.escurecerTela(true);
        if (!viva) return;
        anotarRoupaDeAntes(g);
        g.vestirConjunto(deCasa(NATAL_DO_ARI), 'ari');
        g.vestirConjunto(deCasa(NATAL_DO_RENAN), 'renan');
        g.ridePlayer(pecas.assento, v(-0.52, 0.02, 0), 1, 0);
        g.rideCompanion(pecas.assento, v(0.52, 0.02, 0), 1, 0);
        g.setSitting(true);
        manta.visible = estado.manta = true;
        filmar(NO_SOFA, true);
        await g.escurecerTela(false);
        await animar(0.8);
        if (!viva) return;

        await conversa([
          [R, 'Pronto. Agora é só a gente de novo.'],
          [A, 'Que dia… A árvore gigante no parque, a turma toda de gorro e cachecol.'],
          [R, 'E a guerra de neve! A gente ganhou de verdade.'],
          [A, 'Você jogou uma bolinha bem na minha cara.'],
          [R, 'E você devolveu na minha nuca. Tá empatado.'],
          [A, 'O nosso primeiro Natal juntos.'],
          [R, 'Pera. Deixa eu apoiar o celular na TV… Uma foto nossa, assim, de pijama de Natal.'],
        ]);
        if (!viva) return;

        // a foto: o celular na TV, o timer, o "Xiiis!" e o flash
        filmar(NA_FOTO);
        await animar(1.4);
        if (!viva) return;
        await g.say(['Três, dois, um…'], R);
        if (!viva) return;
        for (let i = 0; i < 3; i++) {
          g.som('clique');
          await animar(0.55);
          if (!viva) return;
        }
        await g.say(['Xiiis!'], `${A} e ${R}`);
        if (!viva) return;
        // a foto é a tela DESTE quadro, sem o balão (que é HTML por cima): os dois no sofá, a árvore atrás
        await animar(0.3);
        estado.foto = await g.fotografarATela();
        if (!viva) return;
        g.som('fotoFlash');
        const de = camera ? camera.de : NA_FOTO[0];
        const para = camera ? camera.para : NA_FOTO[1];
        const dir = para.clone().sub(de).normalize();
        flash.position.copy(de).addScaledVector(dir, 0.35);
        flash.lookAt(de);
        flash.visible = true;
        flashTempo = 0;
        flashDaFoto(P.flashDaFoto).opacity = 1;
        await animar(1.0);
        if (!viva) return;
        g.soltarCoracoes(2);
        await conversa([[A, 'Deixa eu ver!']]);
        if (!viva) return;

        // o cartão: a foto e a mensagem do Renan, na letra dele (a fonte carregada antes de pintar)
        try { await document.fonts.load('23px Kalam'); } catch { /* sem a fonte, a letra de reserva */ }
        if (!viva) return;
        await g.lerCarta(cartaoDeNatal(estado.foto));
        if (!viva) return;
        g.setFlag(FOTO_DOS_DOIS);
        // a foto pintada entra no quadro do quarto (`eventos/natal/nossaFotoDeNatal.ts`, a trava é esta flag)
        g.toast('A nossa foto foi para o quadro de memórias', '🖼️');

        filmar(NO_SOFA);
        await animar(0.9);
        await conversa([
          [R, 'Bora dormir? Amanhã já é dia 26.'],
          [A, 'Bora. Mas devagarinho, que esse sofá com a manta tá bom demais.'],
        ]);
        if (!viva) return;
        await g.escurecerTela(true);
        manta.visible = estado.manta = false;
        const sofa = w.interactables.find((i) => i.id === 'casa:sofa');
        if (sofa) { sofa.label = 'Sentar no sofá'; sofa.icon = '🛋️'; }
      } finally {
        if (viva) {
          g.setSitting(false);
          g.setCameraOmbro(null);
          alvo = null;
          camera = null;
          // de pé na frente do sofá, como o sentar de sempre (`scenes/casa.ts`)
          g.releasePlayer(-1.6, 0.4, -Math.PI / 2);
          g.releaseCompanion(-1.6, 1.5, -Math.PI / 2);
          g.bloquearTroca(false);
          g.lockPlayer(false);
          await g.escurecerTela(false);
          if (g.flag(FOTO_DOS_DOIS)) g.toast('A cama do quarto do Ari fecha o Natal', '🌙');
        }
      }
    },
  };
}

// ------------------------------------------------------------------ o quarto

/**
 * A CAMA FECHA O NATAL: depois da foto, o quarto está de noite e a cama troca o "Deitar na cama" pelo "Dormir: o
 * fim do Natal". A pergunta vem antes (o fim não volta atrás), e o fim só é marcado por baixo da cortina do sono.
 */
export function montarFimDoNatalNoQuarto(w: WorldBuilder, pecas: PecasDoQuarto): void {
  const g0 = w.game;
  if (!noiteDoDia25(g0)) return;
  // a casa inteira está de noite (o quarto também, antes da foto); a cama só fecha o Natal depois dela
  const noite: NoiteEmCasa = anoitecerEmCasa(w, pecas);
  pecas.ligarAbajur(true);
  if (!g0.flag(FOTO_DOS_DOIS)) return;
  const A = ARI.name, R = RENAN.name;
  pecas.deitarNaCama.enabled = false;
  let viva = true;
  w.aoDesmontar(() => { viva = false; });
  const conversa = async (g: GameAPI, falas: ReadonlyArray<readonly [string, string]>): Promise<void> => {
    for (const [quem, texto] of falas) {
      if (!viva) return;
      await g.say([texto], quem);
    }
  };

  const dormir = w.interact({
    id: 'natal:dormir',
    x: -2.2, z: -0.5, radius: 1.6, priority: 3,
    label: 'Dormir: o fim do Natal', icon: '🌙',
    highlight: pecas.cama,
    onInteract: async (g) => {
      const quer = await g.ask('Dormir? O Natal acaba aqui, e amanhã o parque volta a ser o de sempre.', ['Dormir', 'Ainda não']);
      if (quer !== 0 || !viva) return;
      dormir.enabled = false;
      g.bloquearTroca(true);
      try {
        await pecas.deitarOsDois(g);
        await conversa(g, [
          [A, 'Que Natal…'],
          [R, 'O primeiro.'],
          [A, 'Boa noite.'],
          [R, 'Boa noite, princeso.'],
        ]);
        if (!viva) return;
        pecas.ligarAbajur(false);
        g.som('clique');
        await g.wait(1.0);
        await g.escurecerTela(true, 'sono');
        if (!viva) return;

        // POR BAIXO DA CORTINA: o Natal acaba e amanhece o dia 26
        g.setFlag(FIM_DO_NATAL);
        // a casa desmonta: os enfeites vão para o baú do quintal (`eventos/quintal.ts`)
        guardarOsEnfeitesDeNatal(g);
        g.trocarMusica(null);
        noite.amanhecer();
        vestirARoupaDeAntes(g);
        await g.wait(1.6);
        await g.escurecerTela(false, 'sono');
        g.som('passarinho');
        await g.wait(0.8);
        if (!viva) return;
        await conversa(g, [
          [A, 'Bom dia… Já é dia 26?'],
          [R, 'É. O parque já deve ter voltado ao normal.'],
          [A, 'E a nossa árvore? Vai pra caixa?'],
          [R, 'Vai pro quintal! Os enfeites tão todos no baú da garagem.'],
          [A, 'Então o Natal fica mais um pouquinho lá fora.'],
        ]);
        pecas.levantarOsDois(g);
        pecas.deitarNaCama.enabled = true;
        g.unlock({
          id: MEMORIA_DO_FIM,
          title: 'Nosso primeiro Natal',
          place: 'Casa do Ari',
          icon: '💗',
          note: 'Na noite do dia 25, depois do parque, ficamos no sofá de roupa de Natal e manta, lembrando do dia, e tiramos uma foto nossa com a árvore atrás. Dormimos, e o Natal acabou devagarinho: no dia 26 o parque voltou a ser o de sempre, e os enfeites da casa foram para o quintal.',
        });
        g.toast('Fim do especial de Natal', '🎄');
        await g.wait(2.2);
        if (viva) g.toast('Os enfeites de Natal estão no baú da garagem, para o quintal', '🎁');
      } finally {
        if (viva) g.bloquearTroca(false);
      }
    },
  });
}

// ------------------------------------------------------------------ o parque

/** o aviso do parque já foi dado (uma vez só) */
const AVISO_DE_IR_PRA_CASA = 'natal:2026:bora-pra-casa';

/**
 * NO PARQUE, quando a quarta coisa do dia 25 fica feita (a listinha toda com ✓), quem acompanha chama para casa — uma
 * vez só, e só com a dupla andando solta (depois da conversa da guerra ou da árvore, nunca no meio dela). Quem chega
 * ao parque com o dia já feito não ouve nada: o lembrete do diário já aponta a casa.
 */
export function chamarPraCasaNoParque(w: WorldBuilder): void {
  const g0 = w.game;
  if (!natalAtivo(g0) || !g0.flag(DIA_DE_NATAL) || g0.flag(AVISO_DE_IR_PRA_CASA) || diaDeNatalCompleto(g0)) return;
  let solto = 0;
  let falou = false;
  w.onUpdate((dt) => {
    if (falou || !diaDeNatalCompleto(g0)) return;
    solto = g0.emDialogo() || !g0.andandoLivre('jogador') ? 0 : solto + dt;
    if (solto < 1.5) return;
    falou = true;
    g0.setFlag(AVISO_DE_IR_PRA_CASA);
    const quem = g0.companionName();
    void g0.say(['Tudo feito! A árvore, a turma, as bolinhas e a guerra…', 'Bora pra casa? A última noite de Natal é nossa, no sofá.'], quem);
  });
}
