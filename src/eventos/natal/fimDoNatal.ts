import * as THREE from 'three';
import type { GameAPI, ItemDef } from '../../core/types';
import type { WorldBuilder } from '../../world/WorldBuilder';
import { flashDaFoto } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { ARI, RENAN } from '../../characters/cast';
import { fichaDoItem } from '../../world/itens';
import { NATAL_DO_ARI, NATAL_DO_RENAN } from '../../world/figurinosDeNatal';
import { mantaNoColo } from '../../world/natal/enfeitesDaCeia';
import { anoitecerEmCasa, type NoiteEmCasa } from '../halloween/casaDeNoite';
import { LUZ_DA_NOITE_DE_NATAL, LUZ_NO_SOFA, luzDeNatalNaSala, luzDeNatalNoQuarto } from './luzDeNatalDeNoite';
import type { PecasDoQuarto } from '../halloween/noQuarto';
import type { PecasDaSala } from './meiaNoite';
import { DIA_DE_NATAL, FIM_DO_NATAL, FOTO_DOS_DOIS, natalAtivo } from '../Natal';
import { diaDeNatalCompleto, fotoNaArvoreFeita } from './proximoPasso';
import { guardarOsEnfeitesDeNatal } from '../quintal';
import { noiteDaVespera } from './noiteLaFora';
import { cartaoDeNatal, guardarNossaFoto } from './cartaoDoRenan';

/*
 * O FIM DO NATAL (`docs/NATAL.md` §5.7; as respostas do Renan, 2026-12-09).
 *
 * Feitas as seis coisas do dia 25 no Villa-Lobos (a listinha, `proximoPasso.ts`), a casa do Ari fica DE NOITE e a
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
// (o cartão do Renan, com a mensagem dele, mora em `cartaoDoRenan.ts`)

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
  const noite = anoitecerEmCasa(w, { janelas: pecas.janelas, claridades: pecas.claridades }, LUZ_DA_NOITE_DE_NATAL);
  luzDeNatalNaSala(w, true);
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
      if (sofa && !g0.flag(FOTO_DOS_DOIS) && fotoNaArvoreFeita(g0)) { sofa.label = 'A última noite de Natal'; sofa.icon = '🎄'; }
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
  // o sofá olha para a TV (`−X`): a tomada de conversa é a da meia-noite, e a FOTO é do lado da TV, bem DE FRENTE e
  // reta para o meio dos dois (o Ari em `z ≈ S.z − 0,5`, o Renan em `S.z + 0,5`): a árvore entra sozinha à direita.
  // (Mirando de lado para pegar a árvore, o Ari saía cortado na beira do cartão e o sofá ficava torto; o Renan viu)
  const NO_SOFA: Tomada = [v(S.x - 2.35, 1.5, S.z + 1.1), v(S.x - 0.05, 0.92, S.z)];
  const naFoto = (): Tomada => {
    const mira = v(S.x + 0.2, 1.06, S.z);
    const tela = typeof window !== 'undefined' ? window.innerWidth / Math.max(1, window.innerHeight) : 1.4;
    // o cartão recorta 4 por 3 do meio da tela: em pé, o recorte é uma faixa baixa, e a câmera recua até os dois caberem
    const recuo = Math.max(1, 1.075 / tela);
    return [mira.clone().add(v(-2.45, recuo > 1 ? 0.34 : 0.24, 0).multiplyScalar(recuo)), mira];
  };

  return {
    estado,
    // a última noite vem depois da foto da turma na árvore do parque (`fotoNaArvore.ts`)
    esperaNoSofa: () => viva && !g0.flag(FOTO_DOS_DOIS) && fotoNaArvoreFeita(g0),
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
        noite.luzDe(LUZ_NO_SOFA);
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
        alvo = naFoto();
        const naLente = alvo;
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
        const de = camera ? camera.de : naLente[0];
        const para = camera ? camera.para : naLente[1];
        const dir = para.clone().sub(de).normalize();
        flash.position.copy(de).addScaledVector(dir, 0.35);
        flash.lookAt(de);
        flash.visible = true;
        flashTempo = 0;
        flashDaFoto(P.flashDaFoto).opacity = 1;
        await animar(1.0);
        if (!viva) return;
        g.soltarCoracoes(2);
        // a surpresa prometida no pedido do Papita ("uma coisinha minha também… mas essa é surpresa"): não era a roupa
        // (`encomenda.ts`), era o cartão
        await conversa([
          [A, 'Deixa eu ver!'],
          [R, 'Pera, antes… lembra da surpresa que eu falei lá no começo, no pedido do Papita?'],
          [A, 'Que não era a roupa!'],
          [R, 'Que não era a roupa. É essa aqui.'],
        ]);
        if (!viva) return;

        // o cartão: a foto e a mensagem do Renan, na letra dele (a fonte carregada antes de pintar)
        try { await document.fonts.load('23px Kalam'); } catch { /* sem a fonte, a letra de reserva */ }
        if (!viva) return;
        await g.lerCarta(cartaoDeNatal(estado.foto));
        if (!viva) return;
        guardarNossaFoto(estado.foto);
        g.setFlag(FOTO_DOS_DOIS);

        // quem recebeu REAGE (as falas são provisórias): o cartão é o presente da noite, e fechava direto no "bora dormir"
        filmar(NO_SOFA);
        await animar(0.9);
        await conversa([[A, 'Ai, bebito… Assim eu choro.']]);
        if (!viva) return;
        g.aconchegar(true);
        g.som('beijo');
        g.soltarCoracoes(4);
        await animar(1.6);
        await conversa([
          [R, 'Não chora, não. Vem cá.'],
          [A, 'Esse cartão vai pro quadro, do lado da nossa foto. Pra eu ler sempre.'],
        ]);
        if (!viva) return;
        // a foto pintada e o cartão entram no quadro do quarto (`nossaFotoDeNatal.ts` e `cartaoDoRenan.ts`, a trava é a flag)
        g.toast('A nossa foto e o cartão estão no quadro de memórias', '🖼️');
        await animar(0.8);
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
          g.aconchegar(false);
          g.setSitting(false);
          noite.luzDe(null);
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
  // (na véspera, de volta da ceia, o quarto também fica de noite, como a sala — e a cama é a de sempre)
  if (!noiteDoDia25(g0) && !noiteDaVespera(g0)) return;
  // a casa inteira está de noite (o quarto também, antes da foto); a cama só fecha o Natal depois dela
  const noite: NoiteEmCasa = anoitecerEmCasa(w, pecas, LUZ_DA_NOITE_DE_NATAL);
  pecas.ligarAbajur(true);
  const tirarALuzDeNatal = luzDeNatalNoQuarto(w, { x: -2.2, z: -1.75 });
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
        tirarALuzDeNatal();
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
// O chamado do parque (feitas as coisas da listinha do dia 25) virou a FOTO DA TURMA na árvore, de noite
// (`eventos/natal/fotoNaArvore.ts`): o "bora pra casa" é dito no fim dela.
