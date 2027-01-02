import { tocarGravado } from './gravados';
import { chiado, sopro, dado, nota, tom, passagem } from './nucleo';

/**
 * Um som para cada ação. Todos desenhados na hora, todos curtos e doces —
 * a régua é: se tocar dez vezes seguidas ainda tem que dar vontade de ouvir.
 *
 * Afinação: quase tudo cai na pentatônica de dó (0, 2, 4, 7, 9), que é a escala
 * em que nota errada não existe. É por isso que soa "fofo" mesmo tocando por
 * cima da música.
 */
export type SomNome =
  // a CACHOEIRA ACIMA: o pulo que sobe com o embalo, em que se pisou, o que se pega e quem leva a dupla
  | 'puloDaSubida' | 'pisoDaSubida' | 'aguaDaSubida' | 'cabecada' | 'linguaDoSapo' | 'sapoNoOmbro' | 'fichaDaSubida' | 'escamaDourada' | 'troncoRacha' | 'boing' | 'escorregou' | 'carpaDourada' | 'dragaoAcorda' | 'embalo' | 'ondaDaSubida'
  // o OFURÔ LOTADO: quem entra na água, o abraço (a nota sobe com o tamanho e com a sequência), a rabada e o aperto
  | 'caiNoOfuro' | 'abracoNoOfuro' | 'encostaNoOfuro' | 'rabadaNoOfuro' | 'quaseTransborda' | 'transbordou'
  | 'sopro'
  | 'cortininha'
  | 'eco'
  | 'zurro'
  | 'motorPipoco'
  | 'manivela'
  | 'cascos'
  | 'rioCorrendo'
  | 'cachoeira'
  | 'roer'
  | 'raboNoBarro'
  // a roda da sorte: a ficha, a alavanca, a bolota pelo caminho e o que saiu dela
  | 'mordidaDaFicha'
  | 'alavancaDeMadeira'
  | 'catraca'
  | 'bolotaNoCopo'
  | 'copoAtira'
  | 'bolotaNoFunil'
  | 'bolotaRolando'
  | 'sininhoDaCalha'
  | 'carimboMolhado'
  | 'fugaDeCogumelo'
  | 'aguaDescendo'
  | 'pastaFecha'
  | 'passinhoDeCogumelo'
  | 'cartaMolhada'
  | 'perolaNoBolso'
  | 'perolaSobe'
  | 'perolaChega'
  | 'nhacDaLua'
  | 'trancou'
  | 'passoLaDentro'
  | 'portaRangendo'
  | 'gole'
  | 'tabuaEstala'
  | 'toqueDeDentro'
  | 'lurdes'
  | 'pedraRachando'
  | 'narizes'
  | 'luaCheia'
  | 'relogioDeMesa'
  | 'chaveNoGancho'
  | 'cogumeloPlantou'
  | 'espirrinho'
  | 'cochicho'
  | 'tropecinho'
  | 'bafoDeCogumelo'
  | 'molaDeCogumelo'
  | 'roncoDoCogumelao'
  | 'cocega'
  | 'puxaOAr'
  | 'passou'
  | 'espirrao'
  | 'encolheu' | 'tinaFoiEmbora'
  | 'koisinha'
  | 'pegadaDeLuz' | 'aguaSobe' | 'pedraRi' | 'bolhaDeAndar' | 'soninho' | 'chamaNoEscuro' | 'estrelinha' | 'peixeTonto' | 'peixeBoceja' | 'mu' | 'globoDoBaile' | 'trenzinho'
  | 'sorteEsquisita'
  | 'aguaDeVidro'
  | 'cairPraCima'
  | 'bolotaNaPalha'
  | 'bolotaTreme'
  | 'bolotaAbre'
  | 'sorteComum'
  | 'sorteRara'
  | 'sorteDourada'
  | 'sorteSecreta'
  | 'moedinhas'
  | 'peixinhoCurioso'
  | 'peixinhoTroca'
  | 'peixinhoMastiga'
  | 'peixinhoBeijo'
  | 'peixinhoSusto'
  | 'cestinhaDesce'
  | 'cestinhaSobe'
  | 'tralhaNoBalde'
  | 'fichaNoBalde'
  | 'passo'
  | 'pianoDoAeroporto'
  | 'avisoDoAeroporto'
  | 'teclaDoOrelhao'
  | 'chamando'
  | 'telefoneTocando'
  | 'linhaMuda'
  | 'ocupado'
  | 'aviaoPassando' | 'pneuNaPista' | 'aviaoSubindo'
  | 'turbina'
  | 'plimDoCinto'
  | 'cacarejo'
  | 'ventoDaCabine'
  | 'pibble'
  | 'pibbleFeliz'
  | 'rodinhas'
  | 'batidaDoCarrinho'
  | 'patinhoDeBorracha'
  | 'washMyBelly'
  | 'cleanMyBelly'
  | 'cleanMyBellyLongo'
  | 'gritoDoPibble'
  | 'tecla'
  | 'chavinha'
  | 'telasLigando'
  | 'motorPartindo'
  | 'limpador'
  | 'manete'
  | 'tremRecolhendo'
  | 'furaNuvem'
  | 'ovo'
  | 'prompt'
  | 'interagir'
  | 'fala'
  | 'escolha'
  | 'confirma'
  | 'porta'
  | 'tocToc'
  | 'sinosDoQuadro'
  | 'rodaGuinchando'
  | 'memoria'
  | 'toast'
  | 'trocar'
  | 'beijo'
  | 'coracao'
  | 'lancar'
  | 'pegar'
  | 'quicar'
  | 'agua'
  | 'nadar'
  | 'sorvete'
  | 'pato'
  | 'tv'
  | 'sino'
  | 'sentar'
  | 'miado'
  | 'latido'
  | 'uivo'
  | 'apito'
  | 'gluglu'
  | 'cantarolar'
  | 'cavar'
  | 'caixa'
  | 'louca'
  | 'pinguim'
  | 'balido'
  | 'menu'
  | 'diario'
  | 'recomecar'
  // a apostila do Gatito: a folha virando, o acerto e o erro (que é gentil: errar não pune)
  | 'folhear'
  | 'acertou'
  | 'errou'
  // o jato do regador e as cartas do jardim (§6 do plano: um som por carta que muda o jato)
  | 'jato'
  | 'jatoLongo'
  | 'jatoForte'
  | 'jatoArco'
  // as FERRAMENTAS da estufa (`minigames/jardim/armas.ts`): cada uma com o seu som
  | 'tiroPistola'
  | 'borrifada'
  | 'mangueira'
  | 'jatao'
  | 'carga'
  | 'respingo'
  | 'tranco'
  | 'gelo'
  | 'bolha'
  | 'estouro'
  | 'mira'
  | 'pingo'
  | 'anel'
  | 'balde'
  | 'ronco'
  | 'geiser'
  | 'arcoIris'
  | 'trovao'
  | 'chuvinha'
  | 'vapor'
  | 'sacudida'
  // as cartas do jardim que não mexem no jato
  | 'grito'
  | 'assobio'
  | 'nhac'
  | 'ardido'
  | 'clique'
  | 'martelo'
  | 'brotar'
  // a noite na clareira: o zíper da barraca, o grilo e o passarinho da manhã
  | 'ziper'
  | 'grilo'
  | 'passarinho'
  // o Bebito book: a caneta riscando o papel e o clique da caneta trocando de mão
  | 'rabisco'
  | 'caneta'
  // a cozinha do fogareiro (etapa D do acampamento)
  | 'gasDoFogareiro'
  | 'faisca'
  | 'chamaAcende'
  | 'chamaApaga'
  | 'tampaTremendo'
  | 'despejar'
  | 'fritar'
  | 'colherNaCaneca'
  | 'virar'
  | 'radioLiga'
  | 'radioDesliga'
  | 'antena'
  | 'vagaLume'
  | 'soltarVagaLumes'
  | 'constelacao'
  | 'estrelaCadente'
  // o lago de cara nova: a pedrinha quicando e afundando, o peixe pulando, a
  // garça, as asas, o tigre-d'água caindo n'água, o dedo na água, a moedinha e
  // o patinho
  | 'quique'
  | 'ploft'
  | 'tibum'
  | 'peixePula'
  | 'garca'
  | 'asas'
  | 'ploc'
  | 'gota'
  | 'moeda'
  | 'piado'
  | 'patoDeBorracha'
  // o ônibus da festa de Halloween chegando: a buzina, o motor, o freio de ar e a porta
  | 'buzina'
  | 'motorDoOnibus'
  | 'freioDoOnibus'
  | 'portaDoOnibus'
  | 'buzinaDoBebito'
  | 'motorDoBebito'
  | 'portaDoBebito'
  | 'roncoNoCarro'
  | 'cantarolarKuduro'
  | 'portaoEletrico'
  | 'freadaDoBebito'
  | 'roncoDaMoto'
  | 'derrapagemNaNeve'
  | 'aceleradaDaMoto'
  | 'apitoDeQueda'
  | 'pofNaNeve'
  | 'luzesAcendendo'
  | 'surpresa'
  | 'fotoFlash'
  | 'obturador'
  | 'palheta'
  | 'musiquinhaDoSorvete'
  | 'cornetaDoCookie'
  | 'buzinaDoJeanLuc'
  | 'carimbo'
  | 'buzinaDaTiaLiz'
  | 'tocaAqui'
  | 'esfrega'
  | 'pedraDeslizando'
  | 'pedraBatendo'
  | 'varrer'
  | 'buzinaDaLimusine'
  // a caça de doces ou travessuras: as balas caindo na cestinha de abóbora
  | 'balas'
  // o show do Jean-Luc no lago congelado: a plateia batendo palmas e o rufar antes do salto
  | 'aplausos'
  | 'rufar';

/** graus da pentatônica maior, em semitons */
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
/** dó central: a base de quase tudo aqui */
const DO = 72;

export interface Contexto {
  ctx: AudioContext;
  destino: AudioNode;
  /** relógio do AudioContext no momento do disparo */
  t: number;
  /** contador de passos/falas, para alternar em vez de repetir igual */
  n: number;
}

type Receita = (c: Contexto) => void;

/** um sininho: a fundamental que fica e o brilho que some antes */
function sininho(ctx: AudioContext, destino: AudioNode, midi: number, quando: number, dur: number, vol: number): void {
  tom(ctx, destino, { freq: nota(midi), quando, dur, vol, ataque: 0.004 }); tom(ctx, destino, { freq: nota(midi) * 3, quando, dur: dur * 0.4, vol: vol * 0.28, ataque: 0.003 }); tom(ctx, destino, { freq: nota(midi) * 4.2, quando, dur: dur * 0.18, vol: vol * 0.16, ataque: 0.002 });
}

export const EFEITOS: Record<SomNome, Receita> = {
  // o táxi velho engasgando: três pipocos graves, cada um mais perto do outro, e o suspiro do escapamento
  motorPipoco: ({ ctx, destino, t }) => {
    [0, 0.17, 0.29].forEach((d, i) => { tom(ctx, destino, { freq: 128 - i * 10, glide: 52, quando: t + d, dur: 0.17, vol: 0.13, tipo: 'triangle' }); chiado(ctx, destino, { quando: t + d, dur: 0.13, vol: 0.12, freq: 720, glide: 260 }); });
    chiado(ctx, destino, { quando: t + 0.42, dur: 0.4, vol: 0.06, freq: 900, glide: 340 });
  },
  // a manivela do táxi: uma volta (o rangido subindo) e a catraca
  manivela: ({ ctx, destino, t, n }) => {
    tom(ctx, destino, { freq: 208 + (n % 3) * 16, glide: 286 + (n % 3) * 18, quando: t, dur: 0.3, vol: 0.05, tipo: 'sawtooth' });
    for (let i = 0; i < 5; i++) chiado(ctx, destino, { quando: t + i * 0.07, dur: 0.035, vol: 0.08, freq: 1900 + (i % 2) * 500 });
  },
  // o potrinho galopando do lado do táxi: três batidas e um respiro, quatro vezes
  cascos: ({ ctx, destino, t }) => {
    for (let k = 0; k < 4; k++) [0, 0.1, 0.21].forEach((d, i) => { const q = t + k * 0.42 + d; tom(ctx, destino, { freq: 250 - i * 34, glide: 120, quando: q, dur: 0.08, vol: 0.085, tipo: 'triangle' }); chiado(ctx, destino, { quando: q, dur: 0.05, vol: 0.06, freq: 620, glide: 300 }); });
  },
  // a Esteira, a burrinha do aeroportinho: "iii-ó" duas vezes (puxa o ar fino, solta grosso e rouco), a segunda mais fraca
  zurro: ({ ctx, destino, t }) => {
    [[0, 1], [0.72, 0.8]].forEach(([d, k]) => {
      tom(ctx, destino, { freq: 420, glide: 690, quando: t + d, dur: 0.34, vol: 0.05 * k, tipo: 'sawtooth' }); chiado(ctx, destino, { quando: t + d, dur: 0.3, vol: 0.05 * k, freq: 1500, glide: 2300 });
      tom(ctx, destino, { freq: 250, glide: 168, quando: t + d + 0.3, dur: 0.52, vol: 0.085 * k, tipo: 'sawtooth' }); tom(ctx, destino, { freq: 126, glide: 86, quando: t + d + 0.3, dur: 0.5, vol: 0.075 * k, tipo: 'triangle' }); chiado(ctx, destino, { quando: t + d + 0.3, dur: 0.42, vol: 0.07 * k, freq: 640, glide: 380 });
    });
  },
  /**
   * OS CHALÉS DO RIO (`docs/CHALES.md`). `rioCorrendo` e `cachoeira` são o FUNDO: um sopro comprido que entra e sai
   * devagar (sem o ataque seco do `chiado`), tocado em fila pela cena, um por cima do outro — a água não tem emenda. O
   * `n` é o quão perto se está (1 longe, 6 na beira). O rio tem um borbulho agudo por cima; a cachoeira é só o grave.
   * `roer` são quatro mordidinhas secas de castor na madeira; `raboNoBarro`, a pancada do rabo de remo no barro molhado.
   */
  /** o "ECOOO" debaixo da casa grande: um "ê-ôô" que volta três vezes, cada vez mais longe e mais abafado */
  eco: ({ ctx, destino, t }) => {
    for (const [i, vol] of [0.07, 0.036, 0.018, 0.009].entries()) {
      const q = t + i * 0.46, f = 1 - i * 0.012;
      tom(ctx, destino, { freq: nota(69) * f, glide: nota(72) * f, quando: q, dur: 0.13, vol: vol * 0.8, ataque: 0.02, tipo: 'triangle' });
      tom(ctx, destino, { freq: nota(76) * f, glide: nota(72) * f, quando: q + 0.12, dur: 0.42, vol, ataque: 0.04, tipo: 'triangle' });
      tom(ctx, destino, { freq: nota(64) * f, glide: nota(60) * f, quando: q + 0.12, dur: 0.38, vol: vol * 0.4, ataque: 0.05, tipo: 'sine' });
    }
  },
  rioCorrendo: ({ ctx, destino, t, n }) => {
    const k = Math.min(6, Math.max(1, n)) / 6;
    sopro(ctx, destino, { quando: t, dur: 2.6, vol: 0.066 * k, freq: 620 + Math.random() * 160, q: 0.5 });
    sopro(ctx, destino, { quando: t + 0.3, dur: 2.0, vol: 0.0198 * k, freq: 2300 + Math.random() * 700, q: 0.9 });
    for (let i = 0; i < 3; i++) { const f = 520 + Math.random() * 520; tom(ctx, destino, { freq: f, glide: f * (1.25 + Math.random() * 0.3), quando: t + 0.2 + Math.random() * 1.7, dur: 0.07 + Math.random() * 0.05, vol: 0.0264 * k * k, ataque: 0.012, tipo: 'sine' }); }
  },
  cachoeira: ({ ctx, destino, t, n }) => {
    const k = Math.min(6, Math.max(1, n)) / 6;
    sopro(ctx, destino, { quando: t, dur: 2.6, vol: 0.11 * k, freq: 420, q: 0.35, tipo: 'lowpass' });
    sopro(ctx, destino, { quando: t + 0.1, dur: 2.4, vol: 0.0352 * k, freq: 1500 + Math.random() * 300, q: 0.4 });
  },
  /**
   * A CACHOEIRA ACIMA (`docs/CHALES.md`). O pulo é o som que mais toca: curtinho, e a nota sobe um grau da pentatônica a
   * cada pulo emendado (o embalo se ouve). O do outro (`n` 40) é o mesmo, longe.
   */
  puloDaSubida: ({ ctx, destino, t, n }) => {
    const dele = n >= 40, g = dele ? 0 : Math.max(0, Math.min(12, n) - 1), base = 67 + PENTA[g % 5] + 12 * Math.floor(g / 5), v = dele ? 0.024 : 0.062;
    tom(ctx, destino, { freq: nota(base - 5), glide: nota(base + 2), quando: t, dur: 0.1, vol: v, tipo: 'triangle', ataque: 0.004 });
    tom(ctx, destino, { freq: nota(base + 12), quando: t + 0.012, dur: 0.07, vol: v * 0.34 });
  },
  // em que o pé caiu: 0 pedra, 1 tronco, 2 ninfeia, 3 casco, 4 capivara (e 10 a mais é o outro, mais baixo)
  pisoDaSubida: ({ ctx, destino, t, n }) => {
    const v = n >= 10 ? 0.26 : 0.66, qual = n % 10; // (toca a cada pulo: tem que ficar perto do passo)
    if (qual === 0) { chiado(ctx, destino, { quando: t, dur: 0.05, vol: 0.075 * v, freq: 1500, glide: 700 }); tom(ctx, destino, { freq: 190, glide: 120, quando: t, dur: 0.05, vol: 0.05 * v }); return; }
    if (qual === 2) { tom(ctx, destino, { freq: 300, glide: 560, quando: t, dur: 0.075, vol: 0.085 * v }); chiado(ctx, destino, { quando: t, dur: 0.1, vol: 0.05 * v, freq: 2600, glide: 1200 }); return; }
    if (qual === 4) { tom(ctx, destino, { freq: 150, glide: 98, quando: t, dur: 0.09, vol: 0.12 * v, tipo: 'triangle' }); tom(ctx, destino, { freq: 520, glide: 700, quando: t + 0.06, dur: 0.07, vol: 0.026 * v, tipo: 'square' }); return; }
    const f = qual === 3 ? 640 : 330; tom(ctx, destino, { freq: f, glide: f * 0.72, quando: t, dur: 0.065, vol: 0.11 * v, tipo: 'triangle', ataque: 0.003 }); chiado(ctx, destino, { quando: t, dur: 0.09, vol: 0.045 * v, freq: 1900, glide: 800 });
  },
  // o fundo, em fila: a cachoeira longe (0) até a espuma nos calcanhares (10)
  aguaDaSubida: ({ ctx, destino, t, n }) => {
    const k = Math.max(0, Math.min(10, n)) / 10; sopro(ctx, destino, { quando: t, dur: 3.0, vol: 0.05 + 0.085 * k, freq: 420 - 170 * k, q: 0.4, tipo: 'lowpass' }); sopro(ctx, destino, { quando: t + 0.2, dur: 2.7, vol: 0.016 + 0.024 * k, freq: 1700 - 500 * k, q: 0.5 });
  },
  cabecada: ({ ctx, destino, t }) => { tom(ctx, destino, { freq: 420, glide: 170, quando: t, dur: 0.08, vol: 0.13, tipo: 'triangle' }); tom(ctx, destino, { freq: nota(88), glide: nota(86), quando: t + 0.05, dur: 0.16, vol: 0.026 }); },
  linguaDoSapo: ({ ctx, destino, t }) => { tom(ctx, destino, { freq: 260, glide: 1050, quando: t, dur: 0.075, vol: 0.06, tipo: 'triangle' }); tom(ctx, destino, { freq: 900, glide: 300, quando: t + 0.09, dur: 0.07, vol: 0.06, tipo: 'triangle' }); },
  // "croac": dois roncos curtinhos que tremem, o segundo mais alto
  sapoNoOmbro: ({ ctx, destino, t }) => { for (const [d, f] of [[0, 150], [0.15, 190]] as const) for (let i = 0; i < 4; i++) tom(ctx, destino, { freq: f + i * 9, glide: f * 0.86, quando: t + d + i * 0.024, dur: 0.045, vol: 0.075, tipo: 'sawtooth' }); },
  // ---- o Ofurô Lotado. `n` é o tamanho de quem entra (0 a 10): o patinho faz "plip", o Seu Aquino faz "TCHBUM"
  caiNoOfuro: ({ ctx, destino, t, n }) => { const k = Math.max(0, Math.min(10, n)) / 10, f = 720 * Math.pow(0.19, k); tom(ctx, destino, { freq: f * 0.62, glide: f * 1.25, quando: t, dur: 0.09 + k * 0.1, vol: 0.1 + k * 0.05, tipo: 'sine' }); tom(ctx, destino, { freq: f * 1.5, glide: f * 2.1, quando: t + 0.06 + k * 0.05, dur: 0.05 + k * 0.03, vol: 0.04, tipo: 'sine' }); chiado(ctx, destino, { quando: t + 0.01, dur: 0.12 + k * 0.32, vol: 0.05 + k * 0.09, freq: 2600 - k * 1500, glide: 900 - k * 400 }); },
  // (os dois se juntando: um "pop" macio e um acorde de caixinha; centena = quantos seguidos)
  // ---- a Villa Koisa (docs/O-AVESSO.md): os cogumelinhos, o cogumelão que amortece, e a travessia
  /** o CARIMBO em papel molhado: o baque da madeira e o "tchap" */
  carimboMolhado: ({ ctx, destino, t, n }) => { tom(ctx, destino, { freq: nota(55 + (n % 2) * 2), glide: nota(38), quando: t, dur: 0.09, vol: 0.12, tipo: 'triangle' }); chiado(ctx, destino, { quando: t, dur: 0.05, vol: 0.1, freq: 900 }); chiado(ctx, destino, { quando: t + 0.05, dur: 0.12, vol: 0.07, freq: 2400, glide: 900 }); },
  /** a RODA INTEIRA saindo correndo: trinta passinhos que se embolam e somem na distância */
  fugaDeCogumelo: ({ ctx, destino, t }) => { for (let i = 0; i < 34; i++) { const k = i / 34, q = t + Math.pow(k, 0.86) * 1.7, v = (0.2 + 0.8 * Math.sin(Math.min(1, k * 4) * Math.PI / 2)) * (1 - k * 0.82); tom(ctx, destino, { freq: nota([84, 88, 86, 91, 93, 81][(i * 5) % 6]), glide: nota([88, 91, 91, 93, 96, 84][(i * 5) % 6]), quando: q, dur: 0.05, vol: 0.064 * v, tipo: 'sine' }); chiado(ctx, destino, { quando: q, dur: 0.035, vol: 0.09 * v, freq: 1400 + (i % 4) * 240 }); } },
  /** a CACHOEIRA DESCENDO de onde estava: um suspiro comprido de água, cada vez mais grave, e o rio assentando */
  aguaDescendo: ({ ctx, destino, t }) => { chiado(ctx, destino, { quando: t, dur: 4.4, vol: 0.13, freq: 2600, glide: 320, sustenta: 0.6 }); chiado(ctx, destino, { quando: t + 0.3, dur: 4.0, vol: 0.09, freq: 900, glide: 220, sustenta: 0.5 }); tom(ctx, destino, { freq: nota(62), glide: nota(38), quando: t + 0.2, dur: 3.9, vol: 0.05, tipo: 'sine' }); [74, 71, 69, 66, 62].forEach((m, i) => sininho(ctx, destino, m, t + 0.6 + i * 0.68, 0.9, 0.022)); },
  /** a PASTA do Senhor Graveto fechando depressa: o couro e os dois fechos */
  pastaFecha: ({ ctx, destino, t }) => { chiado(ctx, destino, { quando: t, dur: 0.09, vol: 0.12, freq: 700 }); tom(ctx, destino, { freq: nota(45), glide: nota(36), quando: t, dur: 0.1, vol: 0.12 }); for (const [d, m] of [[0.13, 88], [0.2, 86]] as const) { tom(ctx, destino, { freq: nota(m), glide: nota(m - 7), quando: t + d, dur: 0.035, vol: 0.06, tipo: 'square' }); chiado(ctx, destino, { quando: t + d, dur: 0.03, vol: 0.09, freq: 3600 }); } },
  // ---- o final da Villa Koisa (`docs/O-AVESSO.md`, §9): a carta, as pérolas, a porta, a Lurdes e a lua
  /** papel encharcado chegando no chão */
  cartaMolhada: ({ ctx, destino, t }) => { chiado(ctx, destino, { quando: t, dur: 0.16, vol: 0.16, freq: 700, glide: 260, q: 0.9 }); tom(ctx, destino, { freq: nota(52), glide: nota(40), quando: t, dur: 0.1, vol: 0.09 }); chiado(ctx, destino, { quando: t + 0.13, dur: 0.12, vol: 0.06, freq: 2400, glide: 900 }); },
  /** um calorzinho: duas notas que respiram */
  perolaNoBolso: ({ ctx, destino, t }) => { for (const [i, n] of [74, 81].entries()) tom(ctx, destino, { freq: nota(n), quando: t + i * 0.22, dur: 0.9, vol: 0.05, ataque: 0.12 }); },
  perolaSobe: ({ ctx, destino, t }) => { for (const [i, n] of [62, 67, 69, 74, 79, 81, 86].entries()) tom(ctx, destino, { freq: nota(n), quando: t + i * 0.17, dur: 0.7, vol: 0.045, ataque: 0.03 }); },
  perolaChega: ({ ctx, destino, t, n }) => { const b = [0, 2, 4][n % 3]; for (const [i, k] of [74, 78, 81, 86].entries()) tom(ctx, destino, { freq: nota(k + b), quando: t + i * 0.05, dur: 1.5, vol: 0.055, ataque: 0.01 }); tom(ctx, destino, { freq: nota(38 + b), quando: t, dur: 1.1, vol: 0.09, ataque: 0.03 }); },
  /** uma carpa do tamanho de uma lua comendo um farelo */
  nhacDaLua: ({ ctx, destino, t }) => { chiado(ctx, destino, { quando: t, dur: 0.07, vol: 0.16, freq: 900, glide: 400 }); tom(ctx, destino, { freq: nota(57), glide: nota(45), quando: t, dur: 0.09, vol: 0.1, tipo: 'triangle' }); tom(ctx, destino, { freq: nota(62), glide: nota(69), quando: t + 0.16, dur: 0.1, vol: 0.05 }); },
  /** a fechadura do último chalé: `clec` */
  trancou: ({ ctx, destino, t, n }) => { const b = n % 2 ? 0.86 : 1; chiado(ctx, destino, { quando: t, dur: 0.03, vol: 0.2, freq: 2600 * b, q: 2 }); tom(ctx, destino, { freq: 320 * b, glide: 180 * b, quando: t + 0.012, dur: 0.06, vol: 0.13, tipo: 'triangle' }); chiado(ctx, destino, { quando: t + 0.05, dur: 0.03, vol: 0.13, freq: 1500 * b, q: 2 }); },
  /** alguém andando numa casa de madeira, do outro lado da porta: só o grave passa */
  passoLaDentro: ({ ctx, destino, t, n }) => { tom(ctx, destino, { freq: n % 2 ? 92 : 82, glide: 52, quando: t, dur: 0.13, vol: 0.17 }); chiado(ctx, destino, { quando: t, dur: 0.09, vol: 0.08, freq: 260, q: 0.8 }); if (n % 5 === 3) tom(ctx, destino, { freq: 210, glide: 262, quando: t + 0.06, dur: 0.16, vol: 0.022, tipo: 'sawtooth', ataque: 0.05 }); },
  portaRangendo: ({ ctx, destino, t, n }) => { const sobe = n % 2 === 0; for (const [q, a, b] of sobe ? [[0, 190, 236], [0.24, 228, 300], [0.5, 262, 342]] as const : [[0, 330, 262], [0.22, 280, 205]] as const) { tom(ctx, destino, { freq: a, glide: b, quando: t + q, dur: 0.3, vol: 0.042, tipo: 'sawtooth', ataque: 0.07 }); chiado(ctx, destino, { quando: t + q, dur: 0.2, vol: 0.05, freq: 1100, q: 3 }); } },
  /** slurp: comprido, sem cerimônia */
  gole: ({ ctx, destino, t }) => { chiado(ctx, destino, { quando: t, dur: 0.85, vol: 0.2, freq: 620, glide: 2700, q: 2.4, sustenta: 0.7 }); for (let i = 0; i < 9; i++) tom(ctx, destino, { freq: 300 + i * 34, glide: 420 + i * 40, quando: t + 0.05 + i * 0.085, dur: 0.05, vol: 0.035 }); tom(ctx, destino, { freq: nota(50), glide: nota(43), quando: t + 1.05, dur: 0.13, vol: 0.1 }); tom(ctx, destino, { freq: nota(64), glide: nota(57), quando: t + 1.55, dur: 0.5, vol: 0.045, ataque: 0.12, tipo: 'triangle' }); },
  tabuaEstala: ({ ctx, destino, t }) => { tom(ctx, destino, { freq: 240, glide: 172, quando: t, dur: 0.34, vol: 0.05, tipo: 'sawtooth', ataque: 0.1 }); tom(ctx, destino, { freq: 88, glide: 56, quando: t + 0.3, dur: 0.18, vol: 0.17 }); chiado(ctx, destino, { quando: t + 0.3, dur: 0.22, vol: 0.07, freq: 380 }); },
  /** dois toques mansos na madeira */
  toqueDeDentro: ({ ctx, destino, t, n }) => { for (const q of [0, 0.3]) { tom(ctx, destino, { freq: n % 2 ? 232 : 186, glide: n % 2 ? 150 : 118, quando: t + q, dur: 0.09, vol: 0.14, tipo: 'triangle' }); chiado(ctx, destino, { quando: t + q, dur: 0.04, vol: 0.07, freq: 900 }); } },
  /** a voz da Lurdes: bolhas na pentatônica */
  lurdes: ({ ctx, destino, t, n }) => { const f = [[69, 74, 72], [74, 79, 76, 81], [72, 69], [76, 81, 84]][n % 4]; for (const [i, k] of f.entries()) { tom(ctx, destino, { freq: nota(k - 5), glide: nota(k + 2), quando: t + i * 0.13, dur: 0.12, vol: 0.085, ataque: 0.02 }); tom(ctx, destino, { freq: nota(k + 7), glide: nota(k + 12), quando: t + i * 0.13 + 0.05, dur: 0.06, vol: 0.028 }); } },
  pedraRachando: ({ ctx, destino, t, n }) => { for (let i = 0; i < 5 + (n % 2) * 3; i++) chiado(ctx, destino, { quando: t + i * 0.06 + (i % 3) * 0.021, dur: 0.05, vol: 0.13, freq: 900 + ((i * 617) % 1400), q: 2.2 }); tom(ctx, destino, { freq: 96, glide: 60, quando: t, dur: 0.3, vol: 0.15 }); tom(ctx, destino, { freq: nota(81), quando: t + 0.3, dur: 0.7, vol: 0.035, ataque: 0.05 }); },
  /** toc: dois narizes do tamanho de duas luas */
  narizes: ({ ctx, destino, t }) => { tom(ctx, destino, { freq: 420, glide: 250, quando: t, dur: 0.12, vol: 0.11, tipo: 'triangle' }); tom(ctx, destino, { freq: 118, glide: 70, quando: t, dur: 0.24, vol: 0.1 }); chiado(ctx, destino, { quando: t, dur: 0.04, vol: 0.06, freq: 1600 }); for (const [i, k] of [86, 83, 88, 84].entries()) tom(ctx, destino, { freq: nota(k), quando: t + 0.2 + i * 0.09, dur: 0.14, vol: 0.03 }); },
  luaCheia: ({ ctx, destino, t }) => { for (const [i, k] of [38, 50, 57, 62, 66, 69, 74, 78, 81, 86].entries()) { tom(ctx, destino, { freq: nota(k), quando: t + i * 0.09, dur: 3.4, vol: i < 2 ? 0.09 : 0.048, ataque: 0.25 }); tom(ctx, destino, { freq: nota(k), quando: t + i * 0.09, dur: 3, vol: 0.016, ataque: 0.3, detune: 7, tipo: 'triangle' }); } },
  relogioDeMesa: ({ ctx, destino, t, n }) => { chiado(ctx, destino, { quando: t, dur: 0.022, vol: 0.09, freq: n % 2 ? 2300 : 3100, q: 3 }); tom(ctx, destino, { freq: n % 2 ? 880 : 1180, quando: t, dur: 0.03, vol: 0.022, tipo: 'triangle' }); },
  chaveNoGancho: ({ ctx, destino, t, n }) => { for (const [q, f] of [[0, 2350], [0.07, 3120], [0.19, 2640], ...(n % 2 ? [[0.34, 2900] as const] : [])] as ReadonlyArray<readonly [number, number]>) { tom(ctx, destino, { freq: f, quando: t + q, dur: 0.32, vol: 0.035 }); tom(ctx, destino, { freq: f * 1.51, quando: t + q, dur: 0.16, vol: 0.012 }); } },
  passinhoDeCogumelo: ({ ctx, destino, t, n }) => { tom(ctx, destino, { freq: nota([84, 88, 86, 91][n % 4]), glide: nota([88, 91, 91, 93][n % 4]), quando: t, dur: 0.05, vol: 0.022, tipo: 'sine' }); chiado(ctx, destino, { quando: t, dur: 0.035, vol: 0.02, freq: 1500 }); },
  cogumeloPlantou: ({ ctx, destino, t, n }) => { tom(ctx, destino, { freq: nota(67 + (n % 3) * 2), glide: nota(50), quando: t, dur: 0.11, vol: 0.06, tipo: 'sine' }); chiado(ctx, destino, { quando: t + 0.03, dur: 0.08, vol: 0.045, freq: 500 }); },
  espirrinho: ({ ctx, destino, t }) => { tom(ctx, destino, { freq: nota(79), glide: nota(93), quando: t, dur: 0.07, vol: 0.06, tipo: 'triangle' }); chiado(ctx, destino, { quando: t + 0.03, dur: 0.16, vol: 0.12, freq: 4200, glide: 1800 }); [88, 91, 96].forEach((m, i) => sininho(ctx, destino, m, t + 0.12 + i * 0.05, 0.3, 0.022)); },
  cochicho: ({ ctx, destino, t, n }) => { for (let i = 0; i < 7; i++) { chiado(ctx, destino, { quando: t + i * 0.085, dur: 0.06, vol: 0.05, freq: 2600 + ((i * 7 + n * 3) % 5) * 520 }); tom(ctx, destino, { freq: nota(76 + ((i * 5 + n) % 4) * 2), quando: t + i * 0.085, dur: 0.045, vol: 0.016, tipo: 'sine' }); } },
  tropecinho: ({ ctx, destino, t }) => { tom(ctx, destino, { freq: nota(81), glide: nota(64), quando: t, dur: 0.13, vol: 0.05, tipo: 'triangle' }); tom(ctx, destino, { freq: nota(48), glide: nota(41), quando: t + 0.13, dur: 0.1, vol: 0.085 }); chiado(ctx, destino, { quando: t + 0.13, dur: 0.1, vol: 0.06, freq: 600 }); },
  bafoDeCogumelo: ({ ctx, destino, t }) => { chiado(ctx, destino, { quando: t, dur: 0.85, vol: 0.16, freq: 380, glide: 1500, sustenta: 0.25 }); tom(ctx, destino, { freq: nota(38), glide: nota(50), quando: t, dur: 0.5, vol: 0.1 }); [79, 84, 88, 91].forEach((m, i) => sininho(ctx, destino, m, t + 0.18 + i * 0.07, 0.6, 0.028)); },
  molaDeCogumelo: ({ ctx, destino, t, n }) => { const b = n % 2 ? 50 : 45; tom(ctx, destino, { freq: nota(b), glide: nota(b + 19), quando: t, dur: 0.3, vol: 0.12, tipo: 'triangle' }); tom(ctx, destino, { freq: nota(b - 7), glide: nota(b), quando: t, dur: 0.16, vol: 0.12 }); chiado(ctx, destino, { quando: t, dur: 0.14, vol: 0.05, freq: 420 }); },
  // O COGUMELÃO (`docs/O-AVESSO.md`, §11): o ronco gordo, a pena no nariz, o "a… a… A…" que sobe com o `n`, o alívio, o espirro; e a moeda de lá, que é a de cá tocada ao contrário
  roncoDoCogumelao: ({ ctx, destino, t, n }) => { chiado(ctx, destino, { quando: t, dur: 1.5, vol: 0.11, freq: 170, glide: 420, sustenta: 0.5 }); for (let i = 0; i < 9; i++) tom(ctx, destino, { freq: nota(31 + (n % 2)) * (1 + i * 0.03), quando: t + i * 0.13, dur: 0.1, vol: 0.03 + i * 0.004, tipo: 'triangle' }); tom(ctx, destino, { freq: nota(74), glide: nota(62), quando: t + 1.7, dur: 0.75, vol: 0.028 }); },
  cocega: ({ ctx, destino, t, n }) => { for (let i = 0; i < 4; i++) { chiado(ctx, destino, { quando: t + i * 0.07, dur: 0.06, vol: 0.05, freq: 3200 + ((i + n) % 3) * 900 }); tom(ctx, destino, { freq: nota(88 + ((i * 3 + n) % 4) * 2), glide: nota(91 + ((i + n) % 3)), quando: t + i * 0.07, dur: 0.045, vol: 0.02 }); } },
  puxaOAr: ({ ctx, destino, t, n }) => { const k = n % 3, b = 45 + k * 5, d = 0.55 + k * 0.28; tom(ctx, destino, { freq: nota(b), glide: nota(b + 9), quando: t, dur: d * 1.5, vol: 0.1, tipo: 'triangle' }); tom(ctx, destino, { freq: nota(b + 12), glide: nota(b + 21), quando: t, dur: d, vol: 0.035 }); chiado(ctx, destino, { quando: t, dur: d * 1.2, vol: 0.11 + k * 0.03, freq: 300, glide: 1700 + k * 600, sustenta: 0.6 }); },
  passou: ({ ctx, destino, t }) => { chiado(ctx, destino, { quando: t, dur: 1.1, vol: 0.12, freq: 900, glide: 260, sustenta: 0.3 }); tom(ctx, destino, { freq: nota(55), glide: nota(43), quando: t, dur: 0.9, vol: 0.07 }); },
  espirrao: ({ ctx, destino, t }) => { tom(ctx, destino, { freq: nota(50), glide: nota(69), quando: t, dur: 0.12, vol: 0.067, tipo: 'triangle' }); tom(ctx, destino, { freq: nota(62), glide: nota(33), quando: t + 0.1, dur: 0.5, vol: 0.09, tipo: 'triangle' }); tom(ctx, destino, { freq: nota(38), glide: nota(26), quando: t + 0.1, dur: 0.7, vol: 0.095 }); chiado(ctx, destino, { quando: t + 0.09, dur: 1.5, vol: 0.146, freq: 2600, glide: 320, sustenta: 0.3 }); chiado(ctx, destino, { quando: t + 0.1, dur: 0.3, vol: 0.078, freq: 5200, glide: 2000 }); [91, 88, 84, 79, 76, 72].forEach((m, i) => sininho(ctx, destino, m, t + 0.5 + i * 0.1, 0.5, 0.02)); },
  /** dois viram um MENOR: as três notas do abraço, de cima para baixo, e um ar saindo; de 20 em diante é o "pof" de quem sumiu */
  encolheu: ({ ctx, destino, t, n }) => {
    const nivel = n % 100, seg = Math.floor(n / 100), G = [0, 3, 5, 7, 10]; if (nivel >= 20) { const k = nivel - 20; tom(ctx, destino, { freq: 520 + k * 60, glide: 1250 + k * 90, quando: t, dur: 0.07, vol: 0.09, tipo: 'sine' }); chiado(ctx, destino, { quando: t + 0.04, dur: 0.16, vol: 0.09, freq: 1900, glide: 700 }); sininho(ctx, destino, 88 + k, t + 0.07, 0.4, 0.035); return; }
    const m = (i: number): number => 60 + G[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5), b = 7 - Math.min(7, nivel) + Math.max(0, seg - 1) * 2; [4, 2, 0].forEach((q, i) => tom(ctx, destino, { freq: nota(m(b + q)), glide: nota(m(b + q) - 0.6), quando: t + i * 0.06, dur: 0.15 + i * 0.04, vol: 0.075 - i * 0.008, tipo: 'triangle' })); chiado(ctx, destino, { quando: t, dur: 0.2, vol: 0.045, freq: 1500, glide: 420 });
  },
  /** a corda estica e a tina vai embora para cima */
  tinaFoiEmbora: ({ ctx, destino, t }) => { tom(ctx, destino, { freq: 92, glide: 132, quando: t, dur: 0.16, vol: 0.12, tipo: 'triangle' }); tom(ctx, destino, { freq: 210, glide: 1180, quando: t + 0.12, dur: 1.0, vol: 0.07, tipo: 'sine' }); chiado(ctx, destino, { quando: t + 0.12, dur: 0.9, vol: 0.06, freq: 420, glide: 2600, sustenta: 0.4 }); },
  // A CACHOEIRA NO ESCURO (`docs/O-AVESSO.md`, §11): a trilha é uma melodia. Cada pedra que o guia acende é uma nota (`n`, o passo), e quem joga responde com a mesma, uma oitava abaixo (100 a mais; 200 a mais é pedra fria, só o pé)
  pegadaDeLuz: ({ ctx, destino, t, n }) => {
    const M = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 3, 5, 4, 3, 2, 1], G = [0, 2, 4, 7, 9], i = M[n % 100 % 16], m = 72 + G[i % 5] + 12 * Math.floor(i / 5); if (n >= 200) { chiado(ctx, destino, { quando: t, dur: 0.05, vol: 0.05, freq: 900, glide: 480 }); tom(ctx, destino, { freq: 210, glide: 140, quando: t, dur: 0.05, vol: 0.045 }); return; }
    if (n >= 100) { sininho(ctx, destino, m - 12, t, 0.5, 0.062); tom(ctx, destino, { freq: 240, glide: 170, quando: t, dur: 0.05, vol: 0.04 }); return; } sininho(ctx, destino, m, t, 0.62, 0.03);
  },
  /** a água que SOBE pega os dois: o "blub" do mergulho, e a carona para cima */
  aguaSobe: ({ ctx, destino, t }) => { tom(ctx, destino, { freq: 300, glide: 105, quando: t, dur: 0.2, vol: 0.13 }); chiado(ctx, destino, { quando: t, dur: 0.3, vol: 0.12, freq: 1300, glide: 480 }); chiado(ctx, destino, { quando: t + 0.32, dur: 1.15, vol: 0.1, freq: 420, glide: 2400, sustenta: 0.5 }); [0, 0.13, 0.25, 0.36, 0.46, 0.55, 0.63].forEach((d, i) => tom(ctx, destino, { freq: 260 + i * 70, glide: 420 + i * 105, quando: t + 0.34 + d, dur: 0.07, vol: 0.05 - i * 0.003 })); },
  /** a pedra era um cogumelinho: seis risadinhas que sobem */
  pedraRi: ({ ctx, destino, t, n }) => { for (let i = 0; i < 6; i++) { const m = 79 + [0, 3, 1, 5, 3, 8][i] + (n % 2) * 2; tom(ctx, destino, { freq: nota(m), glide: nota(m + 4), quando: t + i * 0.085, dur: 0.06, vol: 0.055, tipo: 'triangle' }); } tom(ctx, destino, { freq: nota(50), glide: nota(69), quando: t, dur: 0.24, vol: 0.09, tipo: 'triangle' }); },
  /** a bolha entre um andar e o outro: incha, desce (as notas descem com ela) e estoura na chegada */
  bolhaDeAndar: ({ ctx, destino, t }) => { tom(ctx, destino, { freq: 130, glide: 470, quando: t, dur: 0.5, vol: 0.09 }); [84, 81, 79, 76, 74, 72, 69, 67].forEach((m, i) => sininho(ctx, destino, m, t + 0.5 + i * 0.34, 1.1, 0.036)); chiado(ctx, destino, { quando: t + 0.4, dur: 2.9, vol: 0.05, freq: 1500, glide: 380, sustenta: 0.6 }); tom(ctx, destino, { freq: 620, glide: 1500, quando: t + 3.5, dur: 0.06, vol: 0.09 }); chiado(ctx, destino, { quando: t + 3.52, dur: 0.1, vol: 0.07, freq: 2600 }); },
  /** deu soninho: dois bocejos e uma caixinha acabando a corda */
  soninho: ({ ctx, destino, t }) => { for (const [d, b] of [[0, 62], [0.5, 57]] as const) { tom(ctx, destino, { freq: nota(b), glide: nota(b + 7), quando: t + d, dur: 0.34, vol: 0.05, tipo: 'triangle', ataque: 0.08 }); tom(ctx, destino, { freq: nota(b + 7), glide: nota(b - 5), quando: t + d + 0.3, dur: 0.7, vol: 0.05, tipo: 'triangle', ataque: 0.05 }); } [84, 79, 76, 72, 67].forEach((m, i) => sininho(ctx, destino, m, t + 1.2 + i * (0.26 + i * 0.05), 1.2, 0.034)); },
  /** o guia chama: um assobio de duas notas */
  chamaNoEscuro: ({ ctx, destino, t, n }) => { const b = 79 + (n % 2) * 2; tom(ctx, destino, { freq: nota(b), glide: nota(b + 2), quando: t, dur: 0.12, vol: 0.045, ataque: 0.02 }); tom(ctx, destino, { freq: nota(b + 5), glide: nota(b + 4), quando: t + 0.16, dur: 0.24, vol: 0.045, ataque: 0.02 }); },
  /** a estrelinha mostrando o passo: uma nota por pedacinho de roda, subindo com o `n` (100: começou; 200: virou para o outro lado) */
  estrelinha: ({ ctx, destino, t, n }) => { const G = [0, 2, 4, 7, 9], k = n % 100; if (n >= 200) { sininho(ctx, destino, 91, t, 0.3, 0.032); sininho(ctx, destino, 86, t + 0.09, 0.5, 0.034); return; } if (n >= 100) { [74, 79, 83, 86].forEach((m, i) => sininho(ctx, destino, m, t + i * 0.07, 0.6, 0.034)); return; } sininho(ctx, destino, 74 + G[k % 5] + 12 * Math.floor((k % 10) / 5), t, 0.42, 0.024); },
  /** tonto de feliz: o giro que desce em roda e o "blup" */
  peixeTonto: ({ ctx, destino, t }) => { for (let i = 0; i < 9; i++) tom(ctx, destino, { freq: 900 - i * 62, glide: 1120 - i * 66, quando: t + i * (0.07 + i * 0.006), dur: 0.07, vol: 0.05, tipo: 'triangle' }); tom(ctx, destino, { freq: 260, glide: 480, quando: t + 0.92, dur: 0.1, vol: 0.09 }); },
  /** o peixe entediado: um bocejo de bolha */
  peixeBoceja: ({ ctx, destino, t }) => { tom(ctx, destino, { freq: 240, glide: 420, quando: t, dur: 0.38, vol: 0.06, tipo: 'triangle', ataque: 0.1 }); tom(ctx, destino, { freq: 420, glide: 170, quando: t + 0.34, dur: 0.72, vol: 0.065, tipo: 'triangle', ataque: 0.06 }); tom(ctx, destino, { freq: 330, glide: 560, quando: t + 1.1, dur: 0.07, vol: 0.05 }); },
  /** o patinho que diz "mu", e fica satisfeito */
  mu: ({ ctx, destino, t }) => { for (const [d, v] of [[0, 1], [7, 0.45], [12, 0.3]] as const) { tom(ctx, destino, { freq: nota(53 + d) * 0.94, glide: nota(55 + d), quando: t, dur: 0.3, vol: 0.085 * v, tipo: 'sawtooth', ataque: 0.05, abafo: 720 }); tom(ctx, destino, { freq: nota(55 + d), glide: nota(50 + d), quando: t + 0.2, dur: 0.75, vol: 0.095 * v, tipo: 'sawtooth', ataque: 0.05, abafo: 560 }); } },
  /** o globo do baile descendo: o carrilhão que abre e a roda de brilhos */
  globoDoBaile: ({ ctx, destino, t }) => { [67, 71, 74, 79, 83, 86, 91].forEach((m, i) => sininho(ctx, destino, m, t + i * 0.085, 1.3, 0.04)); chiado(ctx, destino, { quando: t, dur: 1.0, vol: 0.04, freq: 2400, glide: 7200, sustenta: 0.4 }); for (const m of [55, 62, 67, 71]) tom(ctx, destino, { freq: nota(m), quando: t + 0.66, dur: 0.9, vol: 0.035, tipo: 'triangle', ataque: 0.02 }); },
  /** um bolotinha entrou no trenzinho: "piuí" de bolha */
  trenzinho: ({ ctx, destino, t, n }) => { for (const [d, g] of [[0, 0], [0.13, 0]] as const) for (const k of [0, 4]) tom(ctx, destino, { freq: nota(77 + k + (n % 3) * 2 + g), quando: t + d, dur: d ? 0.2 : 0.09, vol: 0.036, ataque: 0.012 }); },
  koisinha: ({ ctx, destino, t, n }) => { [95, 88, 83].forEach((m, i) => tom(ctx, destino, { freq: nota(m - (n % 2) * 2), glide: nota(m - 7 - (n % 2) * 2), quando: t + i * 0.055, dur: 0.16 + i * 0.06, vol: 0.05 - i * 0.006 })); sininho(ctx, destino, 76 - (n % 2) * 2, t + 0.17, 0.5, 0.034); },
  sorteEsquisita: ({ ctx, destino, t, n }) => { [64, 68, 71, 70, 75, 76].forEach((m, i) => { tom(ctx, destino, { freq: nota(m), glide: nota(m + (i % 2 ? 1 : -1)), quando: t + i * 0.115, dur: 0.3, vol: 0.07, tipo: 'triangle' }); sininho(ctx, destino, m + 12 + (n % 2), t + i * 0.115 + 0.03, 0.45, 0.02); }); tom(ctx, destino, { freq: nota(52), glide: nota(53), quando: t + 0.72, dur: 0.9, vol: 0.07 }); },
  aguaDeVidro: ({ ctx, destino, t }) => { [96, 91, 88, 84, 79, 76, 72].forEach((m, i) => sininho(ctx, destino, m, t + i * 0.13, 1.5, 0.036)); tom(ctx, destino, { freq: nota(48), glide: nota(43), quando: t, dur: 2.2, vol: 0.06 }); },
  cairPraCima: ({ ctx, destino, t }) => { tom(ctx, destino, { freq: nota(50), glide: nota(86), quando: t, dur: 1.5, vol: 0.05, tipo: 'sine' }); chiado(ctx, destino, { quando: t, dur: 1.6, vol: 0.09, freq: 300, glide: 2600, sustenta: 0.5 }); chiado(ctx, destino, { quando: t, dur: 0.3, vol: 0.09, freq: 900, glide: 300 }); },
  abracoNoOfuro: ({ ctx, destino, t, n }) => { const nivel = n % 100, seg = Math.floor(n / 100), G = [0, 2, 4, 7, 9], m = (i: number): number => 64 + G[i % 5] + 12 * Math.floor(i / 5), b = Math.min(12, Math.floor(nivel * 0.5) + Math.max(0, seg - 1) * 2), k = nivel / 10; tom(ctx, destino, { freq: 300 - k * 140, glide: 620 - k * 260, quando: t, dur: 0.09, vol: 0.1, tipo: 'triangle' }); [0, 2, 4].slice(0, seg > 1 || nivel > 4 ? 3 : 2).forEach((d, i) => sininho(ctx, destino, m(b + d), t + 0.03 + i * 0.05, 0.3 + k * 0.35, 0.06)); if (nivel > 5) tom(ctx, destino, { freq: nota(40 + G[nivel % 5]), quando: t + 0.02, dur: 0.4, vol: 0.09, tipo: 'sine' }); },
  encostaNoOfuro: ({ ctx, destino, t, n }) => { const f = [196, 175, 220][n % 3]; tom(ctx, destino, { freq: f, glide: f * 0.7, quando: t, dur: 0.06, vol: 0.045, tipo: 'sine' }); chiado(ctx, destino, { quando: t, dur: 0.05, vol: 0.02, freq: 700, glide: 400 }); },
  rabadaNoOfuro: ({ ctx, destino, t }) => { tom(ctx, destino, { freq: 190, glide: 62, quando: t, dur: 0.24, vol: 0.144, tipo: 'sine' }); tom(ctx, destino, { freq: 520, glide: 210, quando: t, dur: 0.05, vol: 0.065, tipo: 'triangle' }); chiado(ctx, destino, { quando: t, dur: 0.07, vol: 0.086, freq: 1700, glide: 600 }); chiado(ctx, destino, { quando: t + 0.05, dur: 0.75, vol: 0.065, freq: 1300, glide: 420, sustenta: 0.3 }); },
  quaseTransborda: ({ ctx, destino, t }) => { [0, 0.14].forEach((d) => tom(ctx, destino, { freq: nota(69), glide: nota(67), quando: t + d, dur: 0.1, vol: 0.055, tipo: 'triangle' })); chiado(ctx, destino, { quando: t, dur: 0.35, vol: 0.04, freq: 1500, glide: 2300 }); },
  transbordou: ({ ctx, destino, t }) => { chiado(ctx, destino, { quando: t, dur: 1.7, vol: 0.13, freq: 1900, glide: 480, sustenta: 0.45 }); chiado(ctx, destino, { quando: t + 0.12, dur: 1.2, vol: 0.09, freq: 700, glide: 260, sustenta: 0.3 }); [79, 76, 72, 67].forEach((m, i) => tom(ctx, destino, { freq: nota(m), glide: nota(m - 1), quando: t + 0.1 + i * 0.13, dur: 0.16, vol: 0.06, tipo: 'triangle' })); [0.5, 0.74, 0.93, 1.1].forEach((d, i) => tom(ctx, destino, { freq: 260 + i * 60, glide: 540 + i * 70, quando: t + d, dur: 0.07, vol: 0.05, tipo: 'sine' })); },
  fichaDaSubida: ({ ctx, destino, t }) => { [72, 76, 79, 84].forEach((m, i) => sininho(ctx, destino, m, t + i * 0.055, 0.34, 0.075)); tom(ctx, destino, { freq: 420, glide: 320, quando: t, dur: 0.05, vol: 0.08, tipo: 'triangle' }); },
  // cada escama é a nota seguinte: a quinta completa o acorde que chama a carpa
  escamaDourada: ({ ctx, destino, t, n }) => { const m = [72, 74, 76, 79, 84][Math.max(0, Math.min(4, n - 1))]; sininho(ctx, destino, m, t, 0.3, 0.075); sininho(ctx, destino, m + 12, t + 0.05, 0.18, 0.03); },
  // 1 é o estalo de quem pisou no tronco podre; 2 é ele quebrando
  troncoRacha: ({ ctx, destino, t, n }) => {
    const forte = n === 2; for (let i = 0; i < (forte ? 6 : 3); i++) { const q = t + i * (forte ? 0.028 : 0.05) + Math.random() * 0.012; chiado(ctx, destino, { quando: q, dur: 0.045, vol: forte ? 0.15 : 0.09, freq: 1300 + Math.random() * 1500, q: 1.8 }); tom(ctx, destino, { freq: 280 - i * 22, glide: 120, quando: q, dur: 0.06, vol: forte ? 0.1 : 0.05, tipo: 'triangle' }); }
    if (forte) chiado(ctx, destino, { quando: t + 0.13, dur: 0.25, vol: 0.1, freq: 900, glide: 320 });
  },
  boing: ({ ctx, destino, t, n }) => { const v = n ? 0.4 : 1; for (let i = 0; i < 5; i++) tom(ctx, destino, { freq: 150 + i * 52, glide: 260 + i * 95, quando: t + i * 0.055, dur: 0.09, vol: (0.12 - i * 0.016) * v, tipo: 'triangle' }); tom(ctx, destino, { freq: nota(76), glide: nota(91), quando: t + 0.02, dur: 0.34, vol: 0.04 * v }); },
  // "uiiiii": o escorregador de água (a carona da lontra e a descida do fim)
  escorregou: ({ ctx, destino, t }) => { tom(ctx, destino, { freq: 880, glide: 380, quando: t, dur: 0.62, vol: 0.055, tipo: 'triangle', ataque: 0.03 }); tom(ctx, destino, { freq: 890, glide: 384, quando: t + 0.05, dur: 0.6, vol: 0.028, ataque: 0.03, detune: 14 }); chiado(ctx, destino, { quando: t, dur: 0.85, vol: 0.09, freq: 2400, glide: 700, sustenta: 0.5 }); },
  carpaDourada: ({ ctx, destino, t }) => { [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => sininho(ctx, destino, m, t + i * 0.052, 0.5, 0.06)); chiado(ctx, destino, { quando: t, dur: 0.7, vol: 0.09, freq: 700, glide: 2600, sustenta: 0.4 }); tom(ctx, destino, { freq: 130, glide: 196, quando: t, dur: 0.5, vol: 0.09, tipo: 'triangle' }); },
  // o dragão acordando: um rugido grave e bem-humorado (duas serras abafadas), o gongo e a escala subindo
  dragaoAcorda: ({ ctx, destino: fora, t }) => {
    const destino = ctx.createGain(); destino.gain.value = 0.62; destino.connect(fora); // (somadas, as camadas passavam do tibum)
    const abafa = ctx.createBiquadFilter(); abafa.type = 'lowpass'; abafa.frequency.setValueAtTime(420, t); abafa.frequency.linearRampToValueAtTime(1250, t + 0.45); abafa.frequency.linearRampToValueAtTime(380, t + 1.3); abafa.connect(destino);
    for (const d of [0, 9]) { tom(ctx, abafa, { freq: 82, glide: 150, quando: t + 0.02, dur: 0.5, vol: 0.13, tipo: 'sawtooth', ataque: 0.09, detune: d }); tom(ctx, abafa, { freq: 150, glide: 96, quando: t + 0.42, dur: 0.95, vol: 0.12, tipo: 'sawtooth', ataque: 0.05, detune: d }); }
    tom(ctx, destino, { freq: nota(41), quando: t, dur: 2.2, vol: 0.12 }); tom(ctx, destino, { freq: nota(41) * 2.76, quando: t, dur: 1.4, vol: 0.035 }); [65, 69, 72, 77, 81, 84, 89].forEach((m, i) => sininho(ctx, destino, m, t + 0.5 + i * 0.075, 0.7, 0.05));
  },
  embalo: ({ ctx, destino, t }) => { [79, 84, 88, 91].forEach((m, i) => sininho(ctx, destino, m, t + i * 0.045, 0.26, 0.055)); },
  // a onda que limpa a tela entre uma subida e a outra
  ondaDaSubida: ({ ctx, destino, t }) => { chiado(ctx, destino, { quando: t, dur: 0.8, vol: 0.15, freq: 500, glide: 2900, q: 0.7, sustenta: 0.45 }); chiado(ctx, destino, { quando: t + 0.3, dur: 0.6, vol: 0.07, freq: 3200, glide: 900, q: 0.6 }); },
  roer: ({ ctx, destino, t, n }) => {
    for (let i = 0; i < 4; i++) { const q = t + i * 0.082 + Math.random() * 0.01; chiado(ctx, destino, { quando: q, dur: 0.035, vol: 0.075, freq: 2300 + ((n + i) % 3) * 420, q: 2.4 }); tom(ctx, destino, { freq: 330 + ((n + i) % 2) * 60, glide: 240, quando: q, dur: 0.028, vol: 0.035, ataque: 0.002, tipo: 'triangle' }); }
  },
  /**
   * A RODA DA SORTE (`eventos/chales/girarARoda.ts`), na ordem em que tocam. Tudo é madeira, cobre e palha; o metal fino
   * fica para os sininhos, que sobem um degrau da pentatônica a cada toque. As quatro sortes são a mesma ideia crescendo:
   * a comum é um "tcharan" de três notas, a rara sobe a escada, a dourada abre em acorde com o carrilhão por cima, e a
   * secreta não é festa: é uma caixinha de música, menor e devagar.
   */
  mordidaDaFicha: ({ ctx, destino, t, n }) => {
    // três mordidas (clac de madeira oca) e, na última, o "glup"
    tom(ctx, destino, { freq: n % 3 === 0 ? 300 : 345, glide: 190, quando: t, dur: 0.09, vol: 0.12, ataque: 0.002, tipo: 'triangle' });
    chiado(ctx, destino, { quando: t, dur: 0.05, vol: 0.09, freq: 1700, glide: 800, q: 1.4 });
    if (n % 3 === 2) tom(ctx, destino, { freq: 420, glide: 130, quando: t + 0.13, dur: 0.17, vol: 0.1, ataque: 0.012 });
  },
  alavancaDeMadeira: ({ ctx, destino, t }) => {
    for (let i = 0; i < 9; i++) tom(ctx, destino, { freq: 210 + i * 13, glide: 175 + i * 11, quando: t + i * 0.045, dur: 0.05, vol: 0.035, ataque: 0.002, tipo: 'sawtooth', abafo: 900 });
    tom(ctx, destino, { freq: 150, glide: 74, quando: t + 0.44, dur: 0.2, vol: 0.17, ataque: 0.003 });
    chiado(ctx, destino, { quando: t + 0.44, dur: 0.09, vol: 0.1, freq: 1200, glide: 500, q: 0.9 });
  },
  catraca: ({ ctx, destino, t, n }) => {
    tom(ctx, destino, { freq: n % 2 ? 610 : 520, glide: n % 2 ? 420 : 360, quando: t, dur: 0.045, vol: 0.05, ataque: 0.001, tipo: 'triangle' });
    chiado(ctx, destino, { quando: t, dur: 0.03, vol: 0.05, freq: 2100, q: 2 });
  },
  bolotaNoCopo: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.34, vol: 0.1, freq: 900, glide: 2400, q: 0.7 });
    tom(ctx, destino, { freq: 330, glide: 660, quando: t + 0.05, dur: 0.1, vol: 0.09, ataque: 0.006 });
    tom(ctx, destino, { freq: nota(81), quando: t + 0.2, dur: 0.5, vol: 0.055, tipo: 'triangle' }); tom(ctx, destino, { freq: nota(81) * 2.76, quando: t + 0.2, dur: 0.22, vol: 0.02 });
  },
  copoAtira: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: 190, glide: 520, quando: t, dur: 0.16, vol: 0.12, ataque: 0.004, tipo: 'triangle' });
    tom(ctx, destino, { freq: nota(74), quando: t + 0.02, dur: 0.6, vol: 0.05, tipo: 'triangle' });
    chiado(ctx, destino, { quando: t + 0.04, dur: 0.42, vol: 0.06, freq: 700, glide: 2900, q: 1.1 });
  },
  bolotaNoFunil: ({ ctx, destino, t }) => {
    // a volta no cobre: cada passada mais perto da outra, e mais grave
    for (let i = 0, q = 0; i < 9; i++) { tom(ctx, destino, { freq: 740 - i * 46, glide: 690 - i * 46, quando: t + q, dur: 0.15, vol: 0.05 + i * 0.004, ataque: 0.02, tipo: 'triangle' }); chiado(ctx, destino, { quando: t + q, dur: 0.13, vol: 0.05, freq: 1500 - i * 90, q: 1.6 }); q += 0.19 - i * 0.017; }
  },
  bolotaRolando: ({ ctx, destino, t, n }) => {
    tom(ctx, destino, { freq: 250 + (n % 4) * 26, glide: 205, quando: t, dur: 0.07, vol: 0.055, ataque: 0.003, tipo: 'triangle' });
    chiado(ctx, destino, { quando: t, dur: 0.11, vol: 0.05, freq: 760 + (n % 3) * 130, q: 1.2 });
  },
  sininhoDaCalha: ({ ctx, destino, t, n }) => {
    const f = nota(DO + 12 + PENTA[(n % 3) * 2]);
    tom(ctx, destino, { freq: f, quando: t, dur: 0.95, vol: 0.075, ataque: 0.003 }); tom(ctx, destino, { freq: f * 2.76, quando: t, dur: 0.34, vol: 0.024 }); tom(ctx, destino, { freq: f * 5.4, quando: t, dur: 0.12, vol: 0.01 });
  },
  bolotaNaPalha: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.24, vol: 0.108, freq: 2600, glide: 900, q: 0.6 }); chiado(ctx, destino, { quando: t + 0.16, dur: 0.14, vol: 0.0432, freq: 3000, q: 0.8 });
    tom(ctx, destino, { freq: 170, glide: 95, quando: t, dur: 0.14, vol: 0.0864, ataque: 0.004 });
  },
  bolotaTreme: ({ ctx, destino, t, n }) => {
    for (let i = 0; i < 5; i++) tom(ctx, destino, { freq: 420 + (n % 4) * 60 + (i % 2) * 50, glide: 330, quando: t + i * 0.055, dur: 0.045, vol: 0.06, ataque: 0.002, tipo: 'triangle' });
  },
  bolotaAbre: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: 240, glide: 900, quando: t, dur: 0.11, vol: 0.17, ataque: 0.002, tipo: 'triangle' }); chiado(ctx, destino, { quando: t, dur: 0.07, vol: 0.13, freq: 1900, q: 0.8 });
    chiado(ctx, destino, { quando: t + 0.05, dur: 0.6, vol: 0.05, freq: 2400, glide: 6800, q: 0.8 });
  },
  sorteComum: ({ ctx, destino, t }) => { [0, 2, 4].forEach((g, i) => sininho(ctx, destino, DO + PENTA[g], t + i * 0.11, 0.6 + i * 0.12, 0.085)); },
  sorteRara: ({ ctx, destino, t }) => {
    [0, 1, 2, 3, 4, 5].forEach((g, i) => sininho(ctx, destino, DO + PENTA[g], t + i * 0.085, 0.55 + i * 0.1, 0.075));
    for (const g of [0, 2, 5]) sininho(ctx, destino, DO + 12 + PENTA[g], t + 0.62, 1.3, 0.045);
  },
  sorteDourada: ({ ctx, destino, t }) => {
    // o acorde abre como um sol (ré-fá#-lá-dó#-mi), e o carrilhão desce por cima
    [-10, -3, 2, 6, 9].forEach((g, i) => { tom(ctx, destino, { freq: nota(DO + g), quando: t + i * 0.03, dur: 2.6, vol: 0.048, ataque: 0.05, tipo: 'triangle' }); });
    [14, 16, 18, 21, 26, 30].forEach((g, i) => sininho(ctx, destino, DO + g - 2, t + 0.1 + i * 0.1, 0.9 + i * 0.1, 0.05));
    for (let i = 0; i < 12; i++) sininho(ctx, destino, DO + 24 - [0, 3, 5, 8, 10, 12][i % 6] + 2, t + 1.0 + i * 0.085, 0.5, 0.022);
  },
  sorteSecreta: ({ ctx, destino, t }) => {
    [9, 12, 16, 14, 12, 7, 9].forEach((g, i) => sininho(ctx, destino, DO + g, t + i * 0.3, 1.5, 0.07));
    for (const g of [-3, 4]) tom(ctx, destino, { freq: nota(DO + g), quando: t, dur: 3.4, vol: 0.036, ataque: 0.5, tipo: 'triangle' });
  },
  moedinhas: ({ ctx, destino, t }) => { for (let i = 0; i < 5; i++) { const f = nota(DO + 19 + PENTA[[2, 0, 3, 1, 4][i]]); tom(ctx, destino, { freq: f, quando: t + i * 0.075, dur: 0.26, vol: 0.05, ataque: 0.002 }); tom(ctx, destino, { freq: f * 2.42, quando: t + i * 0.075, dur: 0.1, vol: 0.022 }); } },
  // ---- a PESCARIA SEM ANZOL (`eventos/chales/pescaria.ts`): tudo redondo e molhado, nada que lembre fisgada
  peixinhoCurioso: ({ ctx, destino, t, n }) => { for (let i = 0; i < 3; i++) tom(ctx, destino, { freq: 330 + (n % 3) * 40 + i * 70, glide: 520 + (n % 3) * 50 + i * 90, quando: t + i * 0.085, dur: 0.075, vol: 0.055, ataque: 0.012 }); },
  peixinhoTroca: ({ ctx, destino, t }) => { tom(ctx, destino, { freq: 250, glide: 420, quando: t, dur: 0.11, vol: 0.09, ataque: 0.01 }); for (const [i, g] of [[0, 2], [1, 4]] as const) tom(ctx, destino, { freq: nota(DO + 12 + PENTA[g]), quando: t + 0.09 + i * 0.08, dur: 0.22, vol: 0.05, ataque: 0.004, tipo: 'triangle' }); },
  peixinhoMastiga: ({ ctx, destino, t, n }) => { chiado(ctx, destino, { quando: t, dur: 0.055, vol: 0.1, freq: 1500 + (n % 2) * 400, glide: 700, q: 1.1 }); tom(ctx, destino, { freq: 210 + (n % 2) * 36, glide: 140, quando: t, dur: 0.07, vol: 0.07, ataque: 0.004 }); },
  peixinhoBeijo: ({ ctx, destino, t }) => { chiado(ctx, destino, { quando: t, dur: 0.09, vol: 0.05, freq: 2100, glide: 3600, q: 3 }); tom(ctx, destino, { freq: 620, glide: 1500, quando: t + 0.07, dur: 0.06, vol: 0.1, ataque: 0.003 }); tom(ctx, destino, { freq: nota(DO + 24), quando: t + 0.13, dur: 0.24, vol: 0.035, ataque: 0.004, tipo: 'triangle' }); },
  peixinhoSusto: ({ ctx, destino, t }) => { tom(ctx, destino, { freq: 520, glide: 190, quando: t, dur: 0.13, vol: 0.1, ataque: 0.005 }); chiado(ctx, destino, { quando: t, dur: 0.24, vol: 0.07, freq: 700, glide: 2100, q: 0.8 }); for (let i = 0; i < 4; i++) tom(ctx, destino, { freq: 380 + i * 95, glide: 620 + i * 110, quando: t + 0.1 + i * 0.05, dur: 0.05, vol: 0.04, ataque: 0.008 }); },
  // a SALA DOS DESTINOS: os dois assoprando a nuvem (o ar puxado, e o "fuuu" comprido), e a cortininha da janela (`n` par sobe, ímpar desce e bate)
  sopro: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.34, vol: 0.05, freq: 700, glide: 1900, q: 0.8, sustenta: 0.5 });
    chiado(ctx, destino, { quando: t + 0.42, dur: 1.15, vol: 0.15, freq: 1500, glide: 620, q: 0.7, sustenta: 0.6 });
    chiado(ctx, destino, { quando: t + 0.44, dur: 1.0, vol: 0.05, freq: 3400, glide: 1700, q: 0.8, sustenta: 0.5 });
  },
  cortininha: ({ ctx, destino, t, n }) => {
    const sobe = n % 2 === 0; chiado(ctx, destino, { quando: t, dur: sobe ? 0.3 : 0.13, vol: 0.09, freq: sobe ? 900 : 2100, glide: sobe ? 2100 : 800, q: 1, sustenta: 0.5 });
    for (let i = 0; i < (sobe ? 5 : 2); i++) tom(ctx, destino, { freq: 520 + i * (sobe ? 60 : -40), quando: t + i * 0.055, dur: 0.03, vol: 0.035, tipo: 'triangle' });
    if (!sobe) { tom(ctx, destino, { freq: 210, glide: 90, quando: t + 0.12, dur: 0.12, vol: 0.1, ataque: 0.003 }); chiado(ctx, destino, { quando: t + 0.12, dur: 0.07, vol: 0.1, freq: 1300, q: 0.8 }); }
  },
  cestinhaDesce: ({ ctx, destino, t }) => { tom(ctx, destino, { freq: 340, glide: 135, quando: t, dur: 0.13, vol: 0.12, ataque: 0.006 }); chiado(ctx, destino, { quando: t, dur: 0.18, vol: 0.055, freq: 1100, glide: 2300, q: 0.8 }); tom(ctx, destino, { freq: 420, glide: 640, quando: t + 0.17, dur: 0.06, vol: 0.05, ataque: 0.01 }); },
  cestinhaSobe: ({ ctx, destino, t }) => { chiado(ctx, destino, { quando: t, dur: 0.3, vol: 0.1275, freq: 800, glide: 2700, q: 0.7 }); for (let i = 0; i < 7; i++) tom(ctx, destino, { freq: 760 + ((i * 5) % 7) * 120, glide: 1150 + ((i * 3) % 5) * 130, quando: t + 0.2 + i * 0.085, dur: 0.045, vol: 0.0612, ataque: 0.003 }); },
  tralhaNoBalde: ({ ctx, destino, t, n }) => { const f = 410 + (n % 3) * 55; for (const [k, v] of [[1, 0.062], [2.76, 0.032], [5.4, 0.014]] as const) tom(ctx, destino, { freq: f * k, quando: t, dur: 0.34 / Math.sqrt(k), vol: v, ataque: 0.002 }); tom(ctx, destino, { freq: 180, glide: 90, quando: t, dur: 0.12, vol: 0.06, ataque: 0.003 }); for (let i = 0; i < 2; i++) tom(ctx, destino, { freq: f * 1.12, quando: t + 0.17 + i * 0.11, dur: 0.12, vol: 0.03 - i * 0.02, ataque: 0.002 }); },
  fichaNoBalde: ({ ctx, destino, t }) => { for (let i = 0; i < 3; i++) tom(ctx, destino, { freq: 560 + i * 60, glide: 470 + i * 50, quando: t + i * 0.09, dur: 0.06, vol: 0.1 - i * 0.025, ataque: 0.002, tipo: 'triangle' }); for (const [i, g] of [[0, 0], [1, 2], [2, 4]] as const) tom(ctx, destino, { freq: nota(DO + 12 + PENTA[g]), quando: t + 0.05 + i * 0.07, dur: 0.3, vol: 0.05, ataque: 0.003, tipo: 'triangle' }); },
  raboNoBarro: ({ ctx, destino, t, n }) => {
    tom(ctx, destino, { freq: n % 2 ? 150 : 168, glide: 62, quando: t, dur: 0.16, vol: 0.13, ataque: 0.003, tipo: 'sine' });
    chiado(ctx, destino, { quando: t, dur: 0.12, vol: 0.09, freq: 900, glide: 380, q: 0.8 });
    chiado(ctx, destino, { quando: t + 0.03, dur: 0.18, vol: 0.022, freq: 2600, glide: 1100, q: 1 });
  },

  // ---------------------------------------------------------------- andar
  // passo é o som que mais toca no jogo inteiro: tem que ser quase um sopro,
  // e alternar entre dois timbres, senão vira metrônomo
  passo: ({ ctx, destino, t, n }) => {
    const par = n % 2 === 0;
    chiado(ctx, destino, {
      quando: t,
      dur: 0.075,
      vol: 0.05,
      freq: par ? 1500 : 1150,
      glide: par ? 700 : 560,
      q: 0.9,
    });
    tom(ctx, destino, { freq: par ? 128 : 112, quando: t, dur: 0.06, vol: 0.045, tipo: 'sine' });
  },

  nadar: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.34, vol: 0.07, freq: 700, glide: 2600, q: 0.7 });
  },

  agua: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.42, vol: 0.2, freq: 2400, glide: 500, q: 0.6 });
    tom(ctx, destino, { freq: 420, glide: 120, quando: t, dur: 0.26, vol: 0.1, tipo: 'sine' });
  },

  // ------------------------------------------------------- o jato do regador
  /*
   * O JATO DO REGADOR E AS CARTAS DO JARDIM.
   *
   * O `jato` é o som que MAIS toca na rodada — um a cada cadência, a rodada
   * inteira —, então ele é quase um sopro: um "fsh" curto de água saindo do
   * crivo, alternando dois timbres com `n` para não virar metrônomo. Cada
   * carta que muda o jato muda o som dele (a tabela do §6 do plano), e todo o
   * resto é curto e baixo pela mesma razão.
   */
  jato: ({ ctx, destino, t, n }) => {
    const par = n % 2 === 0;
    chiado(ctx, destino, { quando: t, dur: 0.34, vol: 0.06, freq: par ? 3400 : 2900, glide: 1200, q: 0.8 });
    chiado(ctx, destino, { quando: t + 0.01, dur: 0.18, vol: 0.022, freq: 5600, q: 1.4, tipo: 'highpass' });
  },

  // a Mangueira: o mesmo sopro, comprido e fino — "fshhhhh"
  jatoLongo: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.95, vol: 0.055, freq: 4200, glide: 2200, q: 1.1 });
  },

  // a Pressão (e o primeiro jato de tanque cheio): um estalo de pressão na frente do sopro
  jatoForte: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: 190, glide: 90, quando: t, dur: 0.1, vol: 0.09, tipo: 'sine' });
    chiado(ctx, destino, { quando: t, dur: 0.28, vol: 0.085, freq: 2600, glide: 900, q: 0.7 });
  },

  // o Jato em arco: a água sobe assobiando e desce
  jatoArco: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: nota(DO + 12), glide: nota(DO + 19), quando: t, dur: 0.22, vol: 0.035, tipo: 'sine' });
    tom(ctx, destino, { freq: nota(DO + 19), glide: nota(DO + 7), quando: t + 0.2, dur: 0.24, vol: 0.03, tipo: 'sine' });
    chiado(ctx, destino, { quando: t, dur: 0.2, vol: 0.035, freq: 3400, glide: 1800, q: 0.8 });
  },

  /*
   * a PISTOLA D'ÁGUA: o "tic" do gatilho de plástico, um "piu" de brinquedo que
   * cai uma oitava e o esguicho curto e seco — bem mais agudo e rápido que o
   * sopro do regador. O "piu" alterna dó e ré (`n`), senão os tiros seguidos
   * viram metrônomo
   */
  tiroPistola: ({ ctx, destino, t, n }) => {
    tom(ctx, destino, { freq: nota(DO + 31), quando: t, dur: 0.018, vol: 0.03, tipo: 'square', abafo: 2400 });
    const topo = n % 2 === 0 ? DO + 24 : DO + 26;
    tom(ctx, destino, { freq: nota(topo), glide: nota(topo - 12), quando: t + 0.012, dur: 0.09, vol: 0.045, tipo: 'sine' });
    chiado(ctx, destino, { quando: t + 0.01, dur: 0.15, vol: 0.07, freq: 5200, glide: 2400, q: 1.3 });
  },

  /*
   * o BORRIFADOR: o "tic" do gatilho de plástico e o "psst" da névoa — um
   * sopro bem agudo e aerado (7 kHz descendo), mais curto e mais leve que o
   * "fsh" do regador, com uma notinha de sininho por cima que alterna mi e sol
   * (`n`), para a névoa soar leve e não virar metrônomo no aperto seguido
   */
  borrifada: ({ ctx, destino, t, n }) => {
    tom(ctx, destino, { freq: nota(DO + 36), quando: t, dur: 0.014, vol: 0.018, tipo: 'triangle' });
    chiado(ctx, destino, { quando: t + 0.006, dur: 0.2, vol: 0.05, freq: 7200, glide: 5000, q: 0.7 });
    chiado(ctx, destino, { quando: t + 0.006, dur: 0.13, vol: 0.016, freq: 2600, q: 0.9 });
    tom(ctx, destino, { freq: nota(n % 2 ? DO + 28 : DO + 31), quando: t + 0.03, dur: 0.18, vol: 0.016, tipo: 'sine' });
  },

  /*
   * a MANGUEIRA: água correndo pela borracha — um sopro mais GRAVE e cheio que
   * o do regador (1,5 kHz, e não 3 kHz), com um fiozinho de chiado em cima e um
   * "glub" de bolha a cada três jatos. Ela atira três vezes por segundo, e cada
   * sopro SEGURA o volume mais que o intervalo (`sustenta`): eles emendam num
   * jorro contínuo e baixinho, com só um empurrãozinho a cada jato — sem isso
   * soava "fsh… fsh… fsh…", de irrigador, e não de mangueira
   */
  mangueira: ({ ctx, destino, t, n }) => {
    chiado(ctx, destino, { quando: t, dur: 0.62, vol: 0.024, freq: 1500, glide: 1150, q: 0.6, sustenta: 0.6 });
    chiado(ctx, destino, { quando: t + 0.02, dur: 0.5, vol: 0.008, freq: 5200, q: 1, tipo: 'highpass', sustenta: 0.6 });
    if (n % 3 === 0) {
      tom(ctx, destino, { freq: nota(DO - 5), glide: nota(DO - 12), quando: t + 0.05, dur: 0.08, vol: 0.022, tipo: 'sine' });
    }
  },

  // o Jato carregado soltando: o jatão, grave e largo
  jatao: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: 150, glide: 60, quando: t, dur: 0.3, vol: 0.12, tipo: 'triangle' });
    chiado(ctx, destino, { quando: t, dur: 0.55, vol: 0.13, freq: 1800, glide: 500, q: 0.5 });
    chiado(ctx, destino, { quando: t + 0.02, dur: 0.3, vol: 0.05, freq: 5200, q: 1, tipo: 'highpass' });
  },

  // o Jato carregado ficando pronto: um zumbido que sobe e fecha num brilho
  carga: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: nota(DO - 12), glide: nota(DO + 7), quando: t, dur: 0.42, vol: 0.05, tipo: 'triangle', ataque: 0.2 });
    tom(ctx, destino, { freq: nota(DO + 19), quando: t + 0.36, dur: 0.3, vol: 0.05, tipo: 'sine' });
  },

  // a água batendo no bicho: um "plic" curtinho (toca muito, então é baixo)
  respingo: ({ ctx, destino, t, n }) => {
    chiado(ctx, destino, { quando: t, dur: 0.16, vol: 0.05, freq: n % 2 ? 1900 : 1600, glide: 600, q: 1 });
    tom(ctx, destino, { freq: 520, glide: 260, quando: t, dur: 0.06, vol: 0.03, tipo: 'sine' });
  },

  // a Gota pesada: o "tum" abafado do bicho sendo empurrado
  tranco: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: 120, glide: 55, quando: t, dur: 0.16, vol: 0.12, tipo: 'sine' });
    chiado(ctx, destino, { quando: t, dur: 0.1, vol: 0.04, freq: 400, q: 0.8, tipo: 'lowpass' });
  },

  // a Gota gelada: o tilintar do gelo, duas notas altas da pentatônica
  gelo: ({ ctx, destino, t, n }) => {
    const [a, b] = n % 2 ? [PENTA[5], PENTA[7]] : [PENTA[4], PENTA[6]];
    tom(ctx, destino, { freq: nota(DO + 24 + a), quando: t, dur: 0.22, vol: 0.035, tipo: 'sine' });
    tom(ctx, destino, { freq: nota(DO + 24 + b), quando: t + 0.06, dur: 0.26, vol: 0.03, tipo: 'sine' });
  },

  // a Água com sabão: o jato sai borbulhando — "ploc ploc"
  bolha: ({ ctx, destino, t }) => {
    for (const [atraso, base] of [[0, 380], [0.07, 520]] as const) {
      tom(ctx, destino, { freq: base, glide: base * 2.2, quando: t + atraso, dur: 0.07, vol: 0.05, tipo: 'sine', ataque: 0.004 });
    }
  },

  // a bolha grande estourando
  estouro: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.2, vol: 0.09, freq: 2600, glide: 800, q: 0.9 });
    tom(ctx, destino, { freq: 900, glide: 300, quando: t, dur: 0.12, vol: 0.06, tipo: 'triangle' });
  },

  // as Miras: o "tic" do alvinho fechando no bicho
  mira: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: nota(DO + 24), quando: t, dur: 0.04, vol: 0.035, tipo: 'square', abafo: 3000 });
    tom(ctx, destino, { freq: nota(DO + 31), quando: t + 0.05, dur: 0.05, vol: 0.03, tipo: 'square', abafo: 3000 });
  },

  // a Garoa: pingos caindo atrás de você
  pingo: ({ ctx, destino, t, n }) => {
    const f = n % 2 ? 1500 : 1250;
    tom(ctx, destino, { freq: f, glide: f * 0.6, quando: t, dur: 0.11, vol: 0.045, tipo: 'sine' });
  },

  // o Crivo giratório: a água girando em volta — um "vuuush" que sobe e desce
  anel: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.24, vol: 0.07, freq: 700, glide: 3200, q: 0.9 });
    chiado(ctx, destino, { quando: t + 0.2, dur: 0.26, vol: 0.06, freq: 3200, glide: 900, q: 0.9 });
  },

  // o Balde: o tanque inteiro de uma vez no chão
  balde: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.7, vol: 0.16, freq: 1500, glide: 300, q: 0.5 });
    tom(ctx, destino, { freq: 200, glide: 70, quando: t + 0.05, dur: 0.3, vol: 0.1, tipo: 'sine' });
  },

  // o Gêiser em dois tempos: o chão roncando (a rachadura)…
  ronco: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: 58, glide: 72, quando: t, dur: 0.6, vol: 0.13, tipo: 'sawtooth', abafo: 260, ataque: 0.15 });
    chiado(ctx, destino, { quando: t, dur: 0.6, vol: 0.05, freq: 220, q: 0.7, tipo: 'lowpass' });
  },
  // …e o jorro subindo
  geiser: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.9, vol: 0.15, freq: 700, glide: 3400, q: 0.5 });
    tom(ctx, destino, { freq: 110, glide: 220, quando: t, dur: 0.3, vol: 0.1, tipo: 'triangle' });
  },

  // o Arco-íris: um acorde que abre, nota por nota
  arcoIris: ({ ctx, destino, t }) => {
    [0, 2, 4, 7, 9, 12].forEach((grau, i) => {
      tom(ctx, destino, { freq: nota(DO + 12 + grau), quando: t + i * 0.045, dur: 0.5, vol: 0.035, tipo: 'sine' });
    });
  },

  // a Chuva: um trovão baixinho, longe — o jogo é fofo, não é tempestade
  trovao: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 1.1, vol: 0.13, freq: 160, q: 0.6, tipo: 'lowpass' });
    tom(ctx, destino, { freq: 48, glide: 38, quando: t + 0.05, dur: 0.9, vol: 0.08, tipo: 'sine', ataque: 0.1 });
  },
  // a chuva fina caindo (a Chuva e a Dança da chuva)
  chuvinha: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 1.2, vol: 0.05, freq: 3400, q: 0.6 });
    chiado(ctx, destino, { quando: t + 0.1, dur: 1, vol: 0.035, freq: 1800, q: 0.9 });
  },

  // o Orvalho e a Água morna: vapor chiando
  vapor: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.45, vol: 0.04, freq: 4200, glide: 5600, q: 0.9 });
  },

  // o bicho encharcado sacudindo a água: "brrr", três sacudidas rápidas
  sacudida: ({ ctx, destino, t }) => {
    for (let i = 0; i < 3; i++) {
      chiado(ctx, destino, { quando: t + i * 0.08, dur: 0.12, vol: 0.1 - i * 0.02, freq: 1300 + i * 200, glide: 700, q: 1 });
    }
  },

  // ------------------------------------------------------------ interação
  // o prompt aparecendo: uma gotinha, bem baixinho — ele pisca o tempo todo
  prompt: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: nota(DO + 12), quando: t, dur: 0.09, vol: 0.055, tipo: 'triangle' });
  },

  interagir: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: nota(DO + 4), quando: t, dur: 0.12, vol: 0.13, tipo: 'triangle' });
    tom(ctx, destino, { freq: nota(DO + 11), quando: t + 0.055, dur: 0.16, vol: 0.1, tipo: 'sine' });
  },

  // uma letra do diálogo. Toca muito, então é quase inaudível e muda de nota
  fala: ({ ctx, destino, t, n }) => {
    const grau = PENTA[n % 4] + (n % 8 < 4 ? 0 : 2);
    tom(ctx, destino, {
      freq: nota(DO + 7 + grau),
      quando: t,
      dur: 0.06,
      vol: 0.035,
      tipo: 'square',
      abafo: 2200,
    });
  },

  escolha: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: nota(DO + 7), quando: t, dur: 0.07, vol: 0.08, tipo: 'triangle' });
  },

  confirma: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: nota(DO + 4), quando: t, dur: 0.1, vol: 0.12, tipo: 'triangle' });
    tom(ctx, destino, { freq: nota(DO + 9), quando: t + 0.07, dur: 0.14, vol: 0.11, tipo: 'triangle' });
    tom(ctx, destino, { freq: nota(DO + 16), quando: t + 0.14, dur: 0.2, vol: 0.09, tipo: 'sine' });
  },

  // -------------------------------------------------------------- mundo
  // três batidinhas numa porta de tábua; `n` ímpar é a resposta, de DENTRO: mais devagar, abafada, mais longe
  tocToc: ({ ctx, destino, t, n }) => {
    const dentro = n % 2 === 1;
    for (let i = 0; i < 3; i++) {
      const q = t + i * (dentro ? 0.34 : 0.19), v = dentro ? 0.075 : 0.12 - i * 0.008;
      tom(ctx, destino, { freq: dentro ? 118 : 196, glide: dentro ? 84 : 138, quando: q, dur: 0.1, vol: v, tipo: 'triangle' });
      chiado(ctx, destino, { quando: q, dur: 0.045, vol: dentro ? 0.05 : 0.13, freq: dentro ? 420 : 1150, glide: dentro ? 260 : 620 });
    }
  },
  // os chaveiros do quadro balançando em fila: dezesseis sininhos de metal subindo a pentatônica, da esquerda para a direita
  sinosDoQuadro: ({ ctx, destino, t }) => {
    const graus = [0, 2, 4, 7, 9];
    for (let i = 0; i < 16; i++) {
      const q = t + i * 0.1 + (i % 3) * 0.012, f = nota(DO + 12 + Math.floor(i / 5) * 12 + graus[i % 5]), v = 0.05 - i * 0.0012;
      tom(ctx, destino, { freq: f, quando: q, dur: 0.7, vol: v, tipo: 'sine' });
      tom(ctx, destino, { freq: f * 2.76, quando: q, dur: 0.16, vol: v * 0.3, tipo: 'sine' });
    }
  },
  // o carrinho de chá do Seu Aquino: o "nhec" da rodinha sem óleo (`n` par sobe, ímpar desce) e a louça tremendo de leve
  rodaGuinchando: ({ ctx, destino, t, n }) => {
    const sobe = n % 2 === 0;
    tom(ctx, destino, { freq: sobe ? 940 : 1240, glide: sobe ? 1310 : 830, quando: t, dur: 0.15, vol: 0.03, tipo: 'triangle' });
    tom(ctx, destino, { freq: sobe ? 1880 : 2490, glide: sobe ? 2630 : 1660, quando: t, dur: 0.11, vol: 0.007, tipo: 'sawtooth' });
    chiado(ctx, destino, { quando: t, dur: 0.12, vol: 0.05, freq: 2600, q: 5 });
    tom(ctx, destino, { freq: 3100 + (n % 3) * 240, quando: t + 0.1, dur: 0.05, vol: 0.008, tipo: 'sine' });
  },
  porta: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.3, vol: 0.11, freq: 900, glide: 320, q: 0.8 });
    tom(ctx, destino, { freq: 180, glide: 90, quando: t + 0.16, dur: 0.2, vol: 0.09, tipo: 'sine' });
  },

  // memória nova no diário: o arpejo mais alegre do jogo
  memoria: ({ ctx, destino, t }) => {
    [0, 4, 7, 12, 16].forEach((g, i) => {
      tom(ctx, destino, {
        freq: nota(DO + g),
        quando: t + i * 0.075,
        dur: 0.42,
        vol: 0.11 - i * 0.008,
        tipo: 'triangle',
      });
    });
  },

  toast: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: nota(DO + 9), quando: t, dur: 0.14, vol: 0.09, tipo: 'sine' });
    tom(ctx, destino, { freq: nota(DO + 16), quando: t + 0.08, dur: 0.22, vol: 0.07, tipo: 'sine' });
  },

  // troca de personagem: um "vupt" que sobe, como quem troca de lugar
  trocar: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: nota(DO), glide: nota(DO + 12), quando: t, dur: 0.18, vol: 0.09, tipo: 'triangle' });
    chiado(ctx, destino, { quando: t, dur: 0.2, vol: 0.05, freq: 800, glide: 3000, q: 0.6 });
  },

  // ------------------------------------------------------------- carinho
  beijo: ({ ctx, destino, t }) => {
    // o estalinho: ruído bem curto e agudo
    chiado(ctx, destino, { quando: t, dur: 0.06, vol: 0.1, freq: 2400, glide: 1200, q: 2.5 });
    tom(ctx, destino, { freq: nota(DO + 7), quando: t + 0.02, dur: 0.1, vol: 0.08, tipo: 'sine' });
  },

  coracao: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: nota(DO + 12), quando: t, dur: 0.3, vol: 0.07, tipo: 'sine' });
    tom(ctx, destino, { freq: nota(DO + 19), quando: t + 0.09, dur: 0.36, vol: 0.05, tipo: 'sine' });
  },

  // ------------------------------------------------------------- frisbee
  lancar: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.26, vol: 0.12, freq: 600, glide: 3200, q: 0.7 });
    tom(ctx, destino, { freq: 300, glide: 900, quando: t, dur: 0.16, vol: 0.06, tipo: 'triangle' });
  },

  pegar: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.09, vol: 0.13, freq: 1400, glide: 500, q: 1.6 });
    tom(ctx, destino, { freq: nota(DO + 9), quando: t + 0.03, dur: 0.14, vol: 0.1, tipo: 'triangle' });
  },

  quicar: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: 220, glide: 110, quando: t, dur: 0.12, vol: 0.08, tipo: 'sine' });
    chiado(ctx, destino, { quando: t, dur: 0.1, vol: 0.06, freq: 900, glide: 400, q: 1 });
  },

  // ------------------------------------------------------------ cenários
  sorvete: ({ ctx, destino, t }) => {
    [0, 7, 12].forEach((g, i) => {
      tom(ctx, destino, {
        freq: nota(DO + 4 + g),
        quando: t + i * 0.09,
        dur: 0.3,
        vol: 0.1,
        tipo: 'triangle',
      });
    });
  },

  // O latido do garçom canino. Duas sílabas curtas e SECAS ("au-au"), o oposto
  // do miado: lá a curva é longa e escorregada, aqui cada uma tem 0,1 s e cai
  // rápido. Latido comprido vira uivo. O `n` alterna o grau da pentatônica,
  // senão o cachorro late a mesma nota a vida inteira.
  /**
   * O UIVO DO ROCCO, o lobo capitão dos Dogões — um "auuuu" curto e simpático, não de filme de terror.
   *
   * Uivo não cabe no `tom()`: ele SUSTENTA (o `tom` decai sozinho, que é a cara de marimba). Então é montado à mão:
   * uma serra abafada (a garganta) e um seno uma oitava abaixo (o peito), com a nota subindo do "a" até o "uuu",
   * segurando um tico e caindo no fim; um vibrato lento (um LFO na frequência) é o que faz soar bicho e não sirene.
   * O "a" do começo é um sopro curtinho. O ganho nasce em quase zero, como todo nó montado à mão (ver a skill de som).
   */
  uivo: ({ ctx, destino, t, n }) => {
    const base = nota(DO - 12 + PENTA[n % 2 === 0 ? 3 : 4]);
    const DUR = 1.05;
    chiado(ctx, destino, { quando: t, dur: 0.09, vol: 0.03, freq: 1300, glide: 800, q: 1 });
    const ganho = ctx.createGain();
    ganho.gain.value = 0.0001;
    ganho.gain.setValueAtTime(0.0001, t);
    ganho.gain.exponentialRampToValueAtTime(0.045, t + 0.14);
    ganho.gain.setValueAtTime(0.045, t + 0.5);
    // (o "uuu" caindo tem que se OUVIR: desce em reta até quase o fim, e só ali apaga de vez)
    ganho.gain.linearRampToValueAtTime(0.012, t + 0.9);
    ganho.gain.exponentialRampToValueAtTime(0.0001, t + DUR);
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.setValueAtTime(900, t);
    filtro.frequency.linearRampToValueAtTime(1500, t + 0.3);
    filtro.frequency.linearRampToValueAtTime(800, t + DUR);
    ganho.connect(filtro);
    filtro.connect(destino);
    // o vibrato: ~5,5 Hz, mais fundo no meio do uivo
    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(5.5, t);
    const fundura = ctx.createGain();
    fundura.gain.setValueAtTime(0, t);
    fundura.gain.linearRampToValueAtTime(base * 0.035, t + 0.4);
    lfo.connect(fundura);
    for (const [tipo, mult, vol] of [['sawtooth', 1, 1], ['sine', 0.5, 1.4]] as const) {
      const osc = ctx.createOscillator();
      osc.type = tipo;
      const f = osc.frequency;
      f.setValueAtTime(base * 0.62 * mult, t);
      f.exponentialRampToValueAtTime(base * mult, t + 0.24);
      f.linearRampToValueAtTime(base * 1.04 * mult, t + 0.55);
      f.exponentialRampToValueAtTime(base * 0.66 * mult, t + DUR);
      fundura.connect(f);
      const g = ctx.createGain();
      g.gain.value = vol;
      osc.connect(g);
      g.connect(ganho);
      osc.start(t);
      osc.stop(t + DUR + 0.05);
    }
    lfo.start(t);
    lfo.stop(t + DUR + 0.05);
  },

  latido: ({ ctx, destino, t, n }) => {
    const base = nota(DO + PENTA[n % 2 === 0 ? 0 : 1] - 12);
    for (const [i, atraso] of [0, 0.14].entries()) {
      tom(ctx, destino, {
        freq: base * (i === 0 ? 1.12 : 1),
        glide: base * 0.72,
        quando: t + atraso,
        dur: 0.11,
        vol: 0.09,
        tipo: 'sawtooth',
        abafo: 1100,
      });
      // o estalo do ar, que tira o som de sintetizador e bota focinho
      chiado(ctx, destino, {
        quando: t + atraso,
        dur: 0.05,
        vol: 0.035,
        freq: 2400,
      });
    }
  },

  // O miado do Pelusa. Duas vogais coladas ("mi-au"): a primeira sobe, a
  // segunda desce e é a que fecha a boca. Um tom só, plano, sai como apito de
  // brinquedo — é a CURVA que faz virar bicho. O `n` alterna entre um miado
  // curto e um mais arrastado, senão o gato repete a mesma frase a vida toda.
  miado: ({ ctx, destino, t, n }) => {
    const manhoso = n % 2 === 1;
    const base = nota(DO + PENTA[manhoso ? 2 : 3]);
    tom(ctx, destino, {
      freq: base * 0.82,
      glide: base,
      quando: t,
      dur: manhoso ? 0.2 : 0.15,
      vol: 0.075,
      tipo: 'sawtooth',
      abafo: 1500,
    });
    tom(ctx, destino, {
      freq: base,
      glide: base * 0.68,
      quando: t + (manhoso ? 0.15 : 0.1),
      // a segunda sílaba é a longa: o decaimento exponencial come o fim, e com
      // 0,3 s o "au" sumia em 0,13 s de áudio audível — saía um pio, não um miado
      dur: manhoso ? 0.55 : 0.4,
      vol: 0.085,
      ataque: 0.02,
      tipo: 'sawtooth',
      abafo: 1200,
    });
    // o sopro do ar, que tira o ar de sintetizador
    chiado(ctx, destino, {
      quando: t,
      dur: manhoso ? 0.4 : 0.28,
      vol: 0.022,
      freq: 1100,
      glide: 700,
      q: 2.2,
    });
  },

  /**
   * O APITO DA GIRAFA PORTEIRA — dois "fiu" subindo, de boas-vindas.
   *
   * Apito de guarda de verdade é estridente porque é ordem; este é convite,
   * então são duas notas curtas da pentatônica em onda triangular, e não um
   * ruído agudo. O sopro por baixo (`chiado`) é o que faz virar apito em vez de
   * flauta: sem ele o som sai limpo demais e lê como alerta de micro-ondas.
   */
  apito: ({ ctx, destino, t }) => {
    const um = nota(DO + PENTA[3]);
    const dois = nota(DO + PENTA[5]);
    // A SEGUNDA NOTA É MAIS LONGA E MAIS FORTE. O decaimento é exponencial: com
    // 0,16 e 0,26 o apito rendia 0,18 s de áudio audível e o segundo "fiu"
    // simplesmente não chegava — saía um bipe só. Medido no .wav, não no olho.
    for (const [freq, quando, dur, vol] of [[um, t, 0.2, 0.055], [dois, t + 0.17, 0.46, 0.075]] as const) {
      tom(ctx, destino, {
        freq: freq * 0.94,
        glide: freq,
        quando,
        dur,
        vol,
        ataque: 0.012,
        tipo: 'triangle',
        abafo: 3200,
      });
      chiado(ctx, destino, { quando, dur: dur * 0.7, vol: 0.014, freq: freq * 1.6, q: 6 });
    }
  },

  pato: ({ ctx, destino, t }) => {
    // quack: onda dente-de-serra caindo rápido, com um filtro fechado
    tom(ctx, destino, {
      freq: 620,
      glide: 380,
      quando: t,
      dur: 0.13,
      vol: 0.1,
      tipo: 'sawtooth',
      abafo: 1400,
    });
    tom(ctx, destino, {
      freq: 520,
      glide: 300,
      quando: t + 0.15,
      dur: 0.12,
      vol: 0.08,
      tipo: 'sawtooth',
      abafo: 1200,
    });
  },

  /**
   * O GLUGLU DO NOEL, o peru do bar de sucos.
   *
   * Peru nao faz UM som: faz uma RAJADA. O gluglu de verdade e uma sequencia
   * rapida de estalos graves que sobe de tom e acelera no fim, e e essa curva
   * que faz o ouvido reconhecer "peru" em vez de "passaro generico".
   *
   * Cada estalo e curtissimo (0,05 s) e dente-de-serra com filtro fechado, que
   * e o que da o timbre encatarrado. O tom sobe de 210 para 330 Hz ao longo da
   * rajada e o intervalo entre eles encolhe — sem essa aceleracao sai um motor
   * de barco, e nao um bicho.
   */
  gluglu: ({ ctx, destino, t }) => {
    const ESTALOS = 7;
    let quando = t;
    for (let i = 0; i < ESTALOS; i++) {
      const k = i / (ESTALOS - 1);
      const freq = 210 + k * 120;
      tom(ctx, destino, {
        freq,
        glide: freq * 0.72,
        quando,
        dur: 0.05,
        vol: 0.085 - k * 0.02,
        ataque: 0.004,
        tipo: 'sawtooth',
        abafo: 900 + k * 500,
      });
      // o intervalo encolhe de 90 para 45 ms: a rajada acelera
      quando += 0.09 - k * 0.045;
    }
    // o arremate: a nota mais aberta que fecha o gluglu
    tom(ctx, destino, {
      freq: 360,
      glide: 250,
      quando: quando + 0.02,
      dur: 0.16,
      vol: 0.075,
      ataque: 0.008,
      tipo: 'sawtooth',
      abafo: 1500,
    });
    chiado(ctx, destino, { quando: t, dur: 0.4, vol: 0.01, freq: 1800, q: 3 });
  },

  /**
   * O CANTAROLAR DA JOSEFINA, a tartaruga jardineira.
   *
   * Ela nao late nem apita: ela cantarola enquanto cuida das plantas. Sao tres
   * notas em onda SENOIDAL — a unica onda limpa da lista, e e ela que faz o som
   * parecer voz humana fechada em vez de instrumento.
   *
   * O ATAQUE E LENTO (0,1 s) e as notas se SOBREPOEM. Ataque rapido faria um
   * bipe; a sobreposicao e o que amarra as tres num trecho de melodia so, em
   * vez de tres sons soltos. Um vibrato leve, feito com o `glide` de meio tom
   * para cima, tira o ar de sintetizador.
   */
  /** uma nota do piano de brincar do aeroporto: cada toque é a próxima de uma melodia (pentatônica), com o grave de vez em quando */
  pianoDoAeroporto: ({ ctx, destino, t, n }) => {
    const M = [72, 76, 79, 81, 79, 76, 74, 72, 74, 76, 79, 84, 81, 79, 76, 74], f = nota(M[n % M.length]);
    tom(ctx, destino, { freq: f, quando: t, dur: 0.9, vol: 0.07, tipo: 'triangle' }); tom(ctx, destino, { freq: f * 2, quando: t, dur: 0.35, vol: 0.03, tipo: 'sine' }); chiado(ctx, destino, { quando: t, dur: 0.02, vol: 0.02, freq: 2400 });
    if (n % 4 === 0) tom(ctx, destino, { freq: nota([48, 45, 53, 55][(n / 4) % 4]), quando: t, dur: 1.4, vol: 0.05, tipo: 'triangle' });
  },

  /** o "bim-bom-bim" do alto-falante antes do aviso */
  avisoDoAeroporto: ({ ctx, destino, t }) => {
    [79, 76, 72].forEach((m, i) => { tom(ctx, destino, { freq: nota(m), quando: t + i * 0.3, dur: 0.9, vol: 0.09, tipo: 'sine' }); tom(ctx, destino, { freq: nota(m) * 3, quando: t + i * 0.3, dur: 0.3, vol: 0.012, tipo: 'sine' }); });
  },

  /** a tecla do orelhão: os dois tons de telefone de verdade, um da linha e um da coluna (`n` é a tecla: 0–9, 10 é o *, 11 é o #) */
  teclaDoOrelhao: ({ ctx, destino, t, n }) => {
    const k = ((n % 12) + 12) % 12, [l, c] = k === 0 ? [3, 1] : k === 10 ? [3, 0] : k === 11 ? [3, 2] : [Math.floor((k - 1) / 3), (k - 1) % 3];
    for (const f of [[697, 770, 852, 941][l], [1209, 1336, 1477][c]]) tom(ctx, destino, { freq: f, quando: t, dur: 0.19, vol: 0.036, tipo: 'sine' });
    chiado(ctx, destino, { quando: t, dur: 0.02, vol: 0.036, freq: 2400, q: 2 });
  },
  /** o telefone chamando do outro lado: o "tuuu" comprido da linha brasileira (425 Hz), abafado no fone */
  chamando: ({ ctx, destino, t }) => {
    for (let i = 0; i < 4; i++) tom(ctx, destino, { freq: 425, quando: t + i * 0.2, dur: 0.42, vol: 0.042, tipo: 'sine' });
  },
  /** o orelhão TOCANDO: a campainha de verdade, o martelinho batendo nas duas campânulas umas vinte vezes por segundo */
  telefoneTocando: ({ ctx, destino, t }) => {
    for (let i = 0; i < 22; i++) { const q = t + i * 0.048, f = i % 2 ? 1319 : 1047, v = i > 18 ? 0.6 : 1; tom(ctx, destino, { freq: f, quando: q, dur: 0.13, vol: 0.06 * v, tipo: 'sine' }); tom(ctx, destino, { freq: f * 2.76, quando: q, dur: 0.06, vol: 0.02 * v, tipo: 'sine' }); }
  },
  /** a LINHA MUDA do número proibido: um zumbido grave que não resolve, e alguém respirando do outro lado */
  linhaMuda: ({ ctx, destino, t }) => {
    for (const [f, v] of [[98, 0.05], [103.8, 0.04], [196.5, 0.012]] as const) for (const q of [0, 0.9, 1.8]) tom(ctx, destino, { freq: f, quando: t + q, dur: 2.0, vol: v, tipo: 'sine', ataque: 0.6 });
    chiado(ctx, destino, { quando: t + 0.5, dur: 1.1, vol: 0.05, freq: 520, glide: 760, sustenta: 0.5 }); chiado(ctx, destino, { quando: t + 1.9, dur: 1.4, vol: 0.05, freq: 700, glide: 380, sustenta: 0.4 });
  },
  /** deu ocupado: "tu, tu, tu" */
  ocupado: ({ ctx, destino, t }) => {
    for (let i = 0; i < 3; i++) for (const d of [0, 0.09]) tom(ctx, destino, { freq: 425, quando: t + i * 0.42 + d, dur: 0.2, vol: 0.05, tipo: 'sine' });
  },

  /** o avião decolando do outro lado do vidro: um sopro grave que sobe e vai embora */
  /** o avião pousando POR CIMA da avenida: vem crescendo, enche tudo aos 2,7 s e vai embora, com o assobio da turbina caindo de tom na passagem */
  aviaoPassando: ({ ctx, destino, t }) => {
    const PICO = 2.7;
    passagem(ctx, destino, { quando: t, dur: 7, pico: PICO, vol: 0.3, freq: [170, 1150, 150] });
    passagem(ctx, destino, { quando: t, dur: 5.4, pico: PICO - 0.12, vol: 0.1, freq: [900, 2600, 700], tipo: 'bandpass', q: 0.8 });
    // o assobio: agudo chegando, uma quarta abaixo indo embora (o Doppler)
    for (const [f, vol] of [[1174, 0.011], [1760, 0.005]] as const) {
      const osc = ctx.createOscillator(), ganho = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.linearRampToValueAtTime(f * 1.02, t + PICO - 0.35);
      osc.frequency.exponentialRampToValueAtTime(f * 0.72, t + PICO + 0.75);
      osc.frequency.linearRampToValueAtTime(f * 0.66, t + 6);
      ganho.gain.value = 0.0001;
      ganho.gain.setValueAtTime(0.0001, t);
      ganho.gain.exponentialRampToValueAtTime(vol, t + PICO - 0.1);
      ganho.gain.exponentialRampToValueAtTime(0.0001, t + 6);
      osc.connect(ganho);
      ganho.connect(destino);
      osc.start(t);
      osc.stop(t + 6.05);
    }
  },
  /** os pneus encostando na pista: o "iirc-iirc" da borracha (um trem, depois o outro) e o baque macio */
  pneuNaPista: ({ ctx, destino, t }) => {
    for (const [d, vol] of [[0, 1], [0.13, 0.7]] as const) {
      chiado(ctx, destino, { quando: t + d, dur: 0.24, vol: 0.21 * vol, freq: 2100, glide: 1250, q: 5, sustenta: 0.4 });
      tom(ctx, destino, { freq: 1020, glide: 700, quando: t + d, dur: 0.17, vol: 0.022 * vol, tipo: 'sawtooth' });
    }
    tom(ctx, destino, { freq: 92, glide: 48, quando: t + 0.02, dur: 0.34, vol: 0.12, tipo: 'sine' });
  },
  /** o outro decolando: os motores no máximo do lado do carro, e o ronco se afastando para o céu */
  aviaoSubindo: ({ ctx, destino, t }) => {
    passagem(ctx, destino, { quando: t, dur: 7.5, pico: 2.2, vol: 0.24, freq: [240, 820, 120] });
    passagem(ctx, destino, { quando: t + 0.2, dur: 5, pico: 1.9, vol: 0.055, freq: [1400, 2100, 600], tipo: 'bandpass', q: 0.9 });
  },
  turbina: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 2.6, vol: 0.09, freq: 260, glide: 900, sustenta: 0.5 }); tom(ctx, destino, { freq: 210, glide: 520, quando: t, dur: 2.2, vol: 0.022, tipo: 'sine' });
  },

  /** o aviso de apertar o cinto: duas notas de vidro, a segunda mais baixa */
  plimDoCinto: ({ ctx, destino, t }) => {
    [84, 79].forEach((m, i) => { tom(ctx, destino, { freq: nota(m), quando: t + i * 0.22, dur: 1.1, vol: 0.085, tipo: 'sine' }); tom(ctx, destino, { freq: nota(m) * 2.76, quando: t + i * 0.22, dur: 0.22, vol: 0.014, tipo: 'sine' }); });
  },

  /** a Clotilde: "có, có, có-CÓÓ" (a última sobe e segura) */
  cacarejo: ({ ctx, destino, t }) => {
    [[0, 0.07, 480, 400], [0.15, 0.07, 500, 410], [0.3, 0.08, 520, 430], [0.46, 0.34, 560, 820]].forEach(([d, dur, a, b], i) => { tom(ctx, destino, { freq: a, glide: b, quando: t + d, dur, vol: i === 3 ? 0.075 : 0.055, tipo: 'triangle' }); tom(ctx, destino, { freq: a * 2, glide: b * 2, quando: t + d, dur: dur * 0.8, vol: 0.016, tipo: 'square' }); chiado(ctx, destino, { quando: t + d, dur: 0.05, vol: 0.03, freq: 1500 }); });
  },

  /** o sopro de dentro do avião voando: é fundo, a cena emenda um no outro */
  ventoDaCabine: ({ ctx, destino, t, n }) => {
    chiado(ctx, destino, { quando: t, dur: 4.4, vol: 0.06, freq: n % 2 ? 330 : 290, glide: n % 2 ? 290 : 330, sustenta: 0.62 });
  },

  /** o PIBBLE pedindo: a vozinha de bebê em quatro sílabas ("wash my bel-ly"), aguda e mandona */
  pibble: ({ ctx, destino, t }) => {
    for (const [d, a, b, dur] of [[0, 560, 700, 0.2], [0.22, 620, 600, 0.12], [0.37, 820, 900, 0.17], [0.57, 760, 520, 0.3]] as const) { tom(ctx, destino, { freq: a, glide: b, quando: t + d, dur, vol: 0.1, tipo: 'triangle', ataque: 0.025 }); tom(ctx, destino, { freq: a * 2.01, glide: b * 2.01, quando: t + d, dur: dur * 0.9, vol: 0.028, tipo: 'sine', ataque: 0.03 }); chiado(ctx, destino, { quando: t + d, dur: 0.06, vol: 0.03, freq: 2400 }); }
  },
  /** o carrinho de bagagem: as rodinhas no granito, e uma delas (sempre tem uma) range de vez em quando */
  rodinhas: ({ ctx, destino, t, n }) => {
    chiado(ctx, destino, { quando: t, dur: 0.34, vol: 0.13, freq: 420 + (n % 3) * 60, glide: 340, q: 0.9 });
    for (let i = 0; i < 3; i++) chiado(ctx, destino, { quando: t + 0.03 + i * 0.1, dur: 0.03, vol: 0.1, freq: 1500, glide: 900, q: 1.4 });
    if (n % 3 === 0) tom(ctx, destino, { freq: 1180, glide: 1420, quando: t + 0.1, dur: 0.11, vol: 0.014, tipo: 'triangle' });
  },
  /** e a batida: o "clonc" do para-choque de borracha e o ferro tilintando */
  batidaDoCarrinho: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: 150, glide: 82, quando: t, dur: 0.16, vol: 0.12, tipo: 'sine' });
    chiado(ctx, destino, { quando: t, dur: 0.09, vol: 0.07, freq: 700, glide: 300, q: 0.9 });
    for (const [f, d] of [[1240, 0], [1660, 0.05], [1240, 0.11]] as const) tom(ctx, destino, { freq: f, quando: t + 0.02 + d, dur: 0.12, vol: 0.022, tipo: 'triangle' });
  },
  /** o PATINHO DE BORRACHA do carro do CEO: o "quíí" fanhoso de quem aperta e o "uíí" menor do ar voltando */
  patinhoDeBorracha: ({ ctx, destino, t, n }) => {
    const k = n % 2 ? 1.06 : 1;
    tom(ctx, destino, { freq: 720 * k, glide: 1520 * k, quando: t, dur: 0.17, vol: 0.075, tipo: 'sawtooth', abafo: 3400, ataque: 0.012 });
    tom(ctx, destino, { freq: 1080 * k, glide: 2280 * k, quando: t, dur: 0.15, vol: 0.03, tipo: 'triangle', ataque: 0.012 });
    chiado(ctx, destino, { quando: t, dur: 0.12, vol: 0.03, freq: 3800, glide: 5200, q: 1.2 });
    tom(ctx, destino, { freq: 1240 * k, glide: 690 * k, quando: t + 0.2, dur: 0.16, vol: 0.04, tipo: 'sawtooth', abafo: 2600, ataque: 0.02 });
  },
  // a voz DE VERDADE dele, do áudio do meme que o Renan mandou (`gravados.ts`); sem o arquivo, a vozinha desenhada
  washMyBelly: (r) => { if (!tocarGravado(r.ctx, r.destino, r.t, 'washMyBelly', 0.2)) EFEITOS.pibble(r); },
  cleanMyBelly: (r) => { if (!tocarGravado(r.ctx, r.destino, r.t, 'cleanMyBelly', 0.18)) EFEITOS.pibble(r); },
  cleanMyBellyLongo: (r) => { if (!tocarGravado(r.ctx, r.destino, r.t, 'cleanMyBellyLongo', 0.14)) EFEITOS.pibble(r); },
  gritoDoPibble: (r) => { if (!tocarGravado(r.ctx, r.destino, r.t, 'gritoDoPibble', 0.15)) EFEITOS.pibbleFeliz(r); },
  /** e o gritinho de felicidade: "iéééi" */
  pibbleFeliz: ({ ctx, destino, t }) => {
    for (const [d, a, b, dur] of [[0, 640, 1080, 0.22], [0.2, 1080, 980, 0.34]] as const) { tom(ctx, destino, { freq: a, glide: b, quando: t + d, dur, vol: 0.09, tipo: 'triangle', ataque: 0.03 }); tom(ctx, destino, { freq: a * 1.5, glide: b * 1.5, quando: t + d, dur: dur * 0.8, vol: 0.02, tipo: 'sine', ataque: 0.03 }); }
  },

  /** ---- A PARTIDA DO AVIÃO: o "tac" do bico da Clotilde no botão (o `n` alterna a altura: em fila, vira um batuquinho) */
  tecla: ({ ctx, destino, t, n }) => {
    const f = nota(76 + PENTA[n % 5]); chiado(ctx, destino, { quando: t, dur: 0.045, vol: 0.085, freq: 2600, q: 0.8 }); tom(ctx, destino, { freq: f, glide: f * 0.92, quando: t, dur: 0.07, vol: 0.07, tipo: 'triangle' }); tom(ctx, destino, { freq: 190, glide: 130, quando: t, dur: 0.05, vol: 0.06, tipo: 'sine' });
  },
  /** a chave do alto: o "cléc" de metal, mais grave e em dois tempos */
  chavinha: ({ ctx, destino, t }) => {
    for (const [d, v] of [[0, 0.07], [0.07, 0.11]] as const) { chiado(ctx, destino, { quando: t + d, dur: 0.06, vol: v, freq: 1500, q: 1.4 }); tom(ctx, destino, { freq: 330, glide: 240, quando: t + d, dur: 0.07, vol: v * 0.8, tipo: 'triangle' }); }
  },
  /** o painel acordando: um zumbido que sobe e cinco sininhos, um por tela */
  telasLigando: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: 98, glide: 196, quando: t, dur: 1.5, vol: 0.05, tipo: 'triangle' }); [72, 76, 79, 81, 84].forEach((m, i) => { tom(ctx, destino, { freq: nota(m), quando: t + 0.3 + i * 0.2, dur: 0.6, vol: 0.055, tipo: 'sine' }); });
  },
  /** o motor pegando: o assobio que sobe devagar, o "fuuum" do fogo e o sopro que fica */
  motorPartindo: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: 90, glide: 640, quando: t, dur: 3.0, vol: 0.04, tipo: 'triangle', ataque: 1.1, abafo: 1400 }); tom(ctx, destino, { freq: 180, glide: 1290, quando: t, dur: 3.0, vol: 0.014, tipo: 'sine', ataque: 1.3 });
    chiado(ctx, destino, { quando: t + 0.2, dur: 3.0, vol: 0.07, freq: 170, glide: 780, sustenta: 0.6 }); chiado(ctx, destino, { quando: t + 0.95, dur: 0.6, vol: 0.13, freq: 130, glide: 90, q: 0.7 }); tom(ctx, destino, { freq: 74, glide: 46, quando: t + 0.95, dur: 0.5, vol: 0.1, tipo: 'sine' });
  },
  /** o limpador: o rangidinho de borracha no vidro seco (ida e volta pelo `n`) */
  limpador: ({ ctx, destino, t, n }) => {
    tom(ctx, destino, { freq: n % 2 ? 760 : 620, glide: n % 2 ? 600 : 790, quando: t, dur: 0.34, vol: 0.032, tipo: 'sawtooth', abafo: 1500, ataque: 0.06 }); chiado(ctx, destino, { quando: t, dur: 0.36, vol: 0.05, freq: 1100, glide: 1700 });
  },
  /** as manetes subindo: os dentinhos do trilho passando */
  manete: ({ ctx, destino, t }) => { for (let i = 0; i < 7; i++) { chiado(ctx, destino, { quando: t + i * 0.12, dur: 0.03, vol: 0.07, freq: 1900 + i * 130 }); tom(ctx, destino, { freq: 150 + i * 14, quando: t + i * 0.12, dur: 0.05, vol: 0.05, tipo: 'triangle' }); } },
  /** o trem de pouso: o motorzinho recolhendo, e o "tum" das tampas */
  tremRecolhendo: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: 112, glide: 168, quando: t, dur: 1.5, vol: 0.055, tipo: 'sawtooth', abafo: 620, ataque: 0.12 }); chiado(ctx, destino, { quando: t, dur: 1.5, vol: 0.05, freq: 520, glide: 900, sustenta: 0.7 });
    for (const d of [1.35, 1.5]) { tom(ctx, destino, { freq: 96, glide: 52, quando: t + d, dur: 0.22, vol: 0.12, tipo: 'sine' }); chiado(ctx, destino, { quando: t + d, dur: 0.1, vol: 0.09, freq: 420 }); }
  },
  /** furar a nuvem: o sopro fechado que abre, e um brilho de vidro lá em cima */
  furaNuvem: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 2.8, vol: 0.1, freq: 240, glide: 1500, sustenta: 0.45 }); [79, 84, 88, 91].forEach((m, i) => { tom(ctx, destino, { freq: nota(m), quando: t + 1.5 + i * 0.14, dur: 1.2, vol: 0.045, tipo: 'sine' }); });
  },

  /** o ovo saindo: o "plop" redondo e o toquinho no assento */
  ovo: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: 300, glide: 760, quando: t, dur: 0.1, vol: 0.12, tipo: 'sine' }); tom(ctx, destino, { freq: 900, glide: 640, quando: t + 0.24, dur: 0.06, vol: 0.05, tipo: 'triangle' }); tom(ctx, destino, { freq: 820, glide: 600, quando: t + 0.36, dur: 0.05, vol: 0.03, tipo: 'triangle' });
  },

  cantarolar: ({ ctx, destino, t }) => {
    const NOTAS = [PENTA[2], PENTA[4], PENTA[3]];
    NOTAS.forEach((grau, i) => {
      const freq = nota(DO + 12 + grau);
      tom(ctx, destino, {
        freq,
        glide: freq * 1.03,
        quando: t + i * 0.34,
        dur: 0.52,
        vol: 0.055 - i * 0.006,
        ataque: 0.1,
        tipo: 'sine',
        abafo: 1600,
      });
    });
  },

  /**
   * CAVAR: tres pas de terra, e nada mais.
   *
   * Terra nao tem NOTA — tem so ruido. Por isso a receita e quase toda
   * `chiado`, com o filtro caindo de 900 para 240 Hz: e a queda do filtro que
   * faz o ouvido ouvir "colher raspando e terra caindo" em vez de "chuveiro".
   * O tom grave por baixo de cada pa e o baque da terra no chao, curto demais
   * para virar nota (0,07 s) — sem ele o som fica leve como areia de praia.
   *
   * As tres pas ficam mais FRACAS e mais graves a cada uma: a primeira e a que
   * quebra a terra dura, e dali em diante e so tirar o que ja esta solto.
   */
  cavar: ({ ctx, destino, t }) => {
    for (let i = 0; i < 3; i++) {
      const quando = t + i * 0.19;
      chiado(ctx, destino, {
        quando,
        dur: 0.16,
        vol: 0.11 - i * 0.02,
        freq: 900 - i * 180,
        glide: 240,
        q: 0.8,
      });
      tom(ctx, destino, {
        freq: 130 - i * 14,
        glide: 70,
        quando: quando + 0.03,
        dur: 0.07,
        vol: 0.06 - i * 0.012,
        tipo: 'sine',
      });
    }
  },

  /**
   * A REGISTRADORA fechando: o "tlim" da gaveta e o baque dela voltando.
   *
   * O tlim tem que soar METALICO, e metal aqui e duas senoides desafinadas de
   * proposito (a segunda com `detune`): afinadas viram flauta.
   */
  caixa: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: nota(DO + 19), quando: t, dur: 0.42, vol: 0.1, tipo: 'sine' });
    tom(ctx, destino, { freq: nota(DO + 24), quando: t, dur: 0.3, vol: 0.05, tipo: 'sine', detune: 22 });
    chiado(ctx, destino, { quando: t + 0.16, dur: 0.14, vol: 0.06, freq: 500, glide: 180, q: 1.2 });
    tom(ctx, destino, { freq: 150, glide: 80, quando: t + 0.2, dur: 0.12, vol: 0.07, tipo: 'sine' });
  },

  /**
   * A PILHA DE LOUCA batendo no balcao. Tres tinidos quase juntos e um baque —
   * prato nunca cai sozinho, cai a pilha. Espacados demais viram xilofone,
   * entao os intervalos sao de 40 e 30 ms, no limite do que o ouvido separa.
   */
  louca: ({ ctx, destino, t }) => {
    [0, 0.05, 0.09].forEach((atraso, i) => {
      tom(ctx, destino, {
        freq: nota(DO + 16 + i * 3),
        quando: t + atraso,
        dur: 0.15,
        vol: 0.085 - i * 0.016,
        tipo: 'triangle',
        abafo: 3600,
      });
    });
    tom(ctx, destino, { freq: 190, glide: 110, quando: t + 0.07, dur: 0.12, vol: 0.075, tipo: 'sine' });
  },

  /**
   * O GRASNADO DO MANO, o pinguim do quiosque.
   *
   * Pinguim de verdade zurra: duas notas NASAIS e curtas, a primeira mais alta
   * que a segunda. O que faz soar nasal e o `abafo` baixo (900 Hz) sobre uma
   * onda `sawtooth` — a serra tem harmonico de sobra, e o filtro derruba tudo
   * o que passa dali, que e exatamente o que um nariz faz.
   *
   * O GLIDE PARA BAIXO em cada silaba e o que separa bicho de apito: tom plano
   * sai como brinquedo, foi o que o miado ensinou.
   */
  pinguim: ({ ctx, destino, t }) => {
    for (const [i, atraso] of [0, 0.19].entries()) {
      const base = i === 0 ? 520 : 430;
      tom(ctx, destino, {
        freq: base,
        glide: base * 0.68,
        quando: t + atraso,
        dur: 0.17,
        vol: 0.085 - i * 0.012,
        ataque: 0.008,
        tipo: 'sawtooth',
        abafo: 900,
      });
      // o sopro de ar por cima, que tira o resto do ar de sintetizador
      chiado(ctx, destino, { quando: t + atraso, dur: 0.09, vol: 0.03, freq: 1800, glide: 900, q: 1.2 });
    }
  },

  /**
   * O BALIDO DA OVELHA da lojinha — o "bêêê".
   *
   * O QUE FAZ SER OVELHA E O TREMIDO, e não a nota. Um "bê" liso é um berrante;
   * o que o ouvido reconhece é a voz VIBRANDO em cima da nota. Não há vibrato no
   * `tom`, então ele é montado à mão: seis pedacinhos de 0,07 s em fila, cada um
   * alternando 6% acima e 6% abaixo da nota que está descendo. O ouvido cola os
   * seis num som só e ouve o tremido.
   *
   * O ATAQUE É O "B": um sopro curtinho antes da nota, senão a voz começa do
   * nada e sai "êêê", sem a consoante que abre o balido.
   *
   * `sawtooth` com `abafo` baixo, pelo mesmo motivo do pinguim: serra tem
   * harmônico de sobra e o filtro fechado faz ela soar pelo nariz.
   */
  balido: ({ ctx, destino, t, n }) => {
    // duas vozes, para ela não repetir igual toda vez: uma mais aguda e curta
    const manso = n % 2 === 0;
    const base = manso ? 430 : 380;
    chiado(ctx, destino, { quando: t, dur: 0.06, vol: 0.03, freq: 1400, glide: 700, q: 1 });
    const PEDACOS = manso ? 6 : 7;
    for (let i = 0; i < PEDACOS; i++) {
      const caindo = base * (1 - i * 0.022);
      const tremido = i % 2 === 0 ? 1.06 : 0.94;
      tom(ctx, destino, {
        freq: caindo * tremido,
        glide: caindo * (i % 2 === 0 ? 0.94 : 1.06),
        quando: t + 0.03 + i * 0.068,
        // cada pedaço dura um pouco mais que o passo, para eles se emendarem:
        // com 0,068 cravado sobra um buraco entre um e outro e sai um tremolo
        // picotado em vez de voz
        dur: 0.1,
        vol: (i === 0 ? 0.085 : 0.075) * (1 - i * 0.06),
        ataque: 0.01,
        tipo: 'sawtooth',
        abafo: 1000,
      });
    }
  },

  tv: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.18, vol: 0.07, freq: 3000, glide: 1200, q: 0.5 });
    tom(ctx, destino, { freq: nota(DO + 4), quando: t + 0.1, dur: 0.18, vol: 0.07, tipo: 'square', abafo: 1800 });
  },

  sino: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: nota(DO + 12), quando: t, dur: 0.9, vol: 0.09, tipo: 'sine' });
    tom(ctx, destino, { freq: nota(DO + 19), quando: t + 0.02, dur: 0.8, vol: 0.05, tipo: 'sine', detune: 6 });
  },

  sentar: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.24, vol: 0.09, freq: 700, glide: 260, q: 0.7 });
  },

  // ------------------------------------------- as cartas do jardim, fora do jato
  /*
   * O QUE AS CARTAS DE JARDINEIRO E DE JARDIM FAZEM TAMBÉM SE OUVE. Todos
   * curtos, e nenhum no registro do jato (o chiado agudo): na rodada eles
   * tocam por cima da água, e o ouvido precisa separar um do outro.
   */
  // o Grito: um "ÊI!" de megafone — serra abafada que sobe e cai, com o ar na frente
  grito: ({ ctx, destino, t }) => {
    for (const [freq, det] of [[nota(DO - 5), 0], [nota(DO + 2), 8]] as const) {
      tom(ctx, destino, {
        // 0,6 s de envelope para render ~0,35 s audíveis: o decaimento é
        // exponencial, e com 0,3 s o grito saía um "ê" de 0,17 s (medido no .wav)
        freq: freq * 0.9, glide: freq * 1.08, quando: t, dur: 0.6, vol: 0.085,
        ataque: 0.03, tipo: 'sawtooth', abafo: 1600, detune: det,
      });
    }
    chiado(ctx, destino, { quando: t, dur: 0.4, vol: 0.05, freq: 1200, glide: 800, q: 1.2 });
  },

  // o Assobio: fiu-fiuuu, três notas subindo na pentatônica
  assobio: ({ ctx, destino, t }) => {
    const notas = [DO + 12 + PENTA[2], DO + 12 + PENTA[4], DO + 12 + PENTA[5]];
    notas.forEach((n, i) => {
      tom(ctx, destino, {
        freq: nota(n) * 0.97, glide: nota(n), quando: t + i * 0.13, dur: i === 2 ? 0.4 : 0.14,
        vol: 0.05, ataque: 0.02, tipo: 'sine',
      });
    });
  },

  // a Planta carnívora fechando a boca: um estalo seco e um baque grave
  nhac: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.06, vol: 0.12, freq: 2200, q: 2 });
    tom(ctx, destino, { freq: 150, glide: 70, quando: t + 0.02, dur: 0.18, vol: 0.12, tipo: 'sine' });
  },

  // a pimenta ardendo: um chiado de frigideira e um "ui" agudo que cai
  ardido: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.7, vol: 0.05, freq: 4800, glide: 3000, q: 0.6, tipo: 'highpass' });
    tom(ctx, destino, { freq: nota(DO + 19), glide: nota(DO + 12), quando: t + 0.05, dur: 0.22, vol: 0.05, tipo: 'triangle' });
  },

  // o cadeado abrindo: dois cliques de metal
  clique: ({ ctx, destino, t }) => {
    for (const atraso of [0, 0.09]) {
      chiado(ctx, destino, { quando: t + atraso, dur: 0.08, vol: 0.2, freq: 3600, q: 3 });
      tom(ctx, destino, { freq: 1900, quando: t + atraso, dur: 0.09, vol: 0.05, tipo: 'square', abafo: 3000 });
    }
  },

  // as tábuas sendo pregadas no portão: três marteladas
  martelo: ({ ctx, destino, t }) => {
    for (const atraso of [0, 0.22, 0.44]) {
      tom(ctx, destino, { freq: 240, glide: 120, quando: t + atraso, dur: 0.12, vol: 0.11, tipo: 'triangle' });
      chiado(ctx, destino, { quando: t + atraso, dur: 0.05, vol: 0.08, freq: 2600, q: 1.5 });
    }
  },

  // o que brota: um arpejo curtinho subindo, como uma muda se esticando
  brotar: ({ ctx, destino, t }) => {
    [0, 2, 4, 5].forEach((g, i) => {
      tom(ctx, destino, { freq: nota(DO + PENTA[g]), quando: t + i * 0.07, dur: 0.22, vol: 0.05, tipo: 'triangle' });
    });
  },

  // ------------------------------------------------------------------ ui
  menu: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: nota(DO + 2), quando: t, dur: 0.1, vol: 0.09, tipo: 'triangle' });
    tom(ctx, destino, { freq: nota(DO + 9), quando: t + 0.06, dur: 0.14, vol: 0.07, tipo: 'triangle' });
  },

  diario: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.22, vol: 0.09, freq: 1200, glide: 3000, q: 0.6 });
  },

  // a folha da apostila virando: o papel levanta (sobe) e assenta do outro lado (desce)
  folhear: ({ ctx, destino, t, n }) => {
    chiado(ctx, destino, { quando: t, dur: 0.2, vol: 0.075, freq: 1500 + (n % 2) * 250, glide: 4200, q: 0.5 });
    chiado(ctx, destino, { quando: t + 0.17, dur: 0.16, vol: 0.05, freq: 3000, glide: 1100, q: 0.7 });
  },

  // resposta certa na apostila: dois sininhos subindo, curtinhos
  acertou: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: nota(DO + 12), quando: t, dur: 0.1, vol: 0.085, tipo: 'triangle' });
    tom(ctx, destino, { freq: nota(DO + 19), quando: t + 0.07, dur: 0.2, vol: 0.075, tipo: 'sine' });
  },

  // resposta errada: um "hum" macio que desce — aviso, nunca castigo
  errou: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: nota(DO + 4), glide: nota(DO + 2), quando: t, dur: 0.13, vol: 0.07, tipo: 'triangle' });
    tom(ctx, destino, { freq: nota(DO - 3), quando: t + 0.11, dur: 0.2, vol: 0.06, tipo: 'triangle', abafo: 1600 });
  },

  recomecar: ({ ctx, destino, t }) => {
    [0, 4, 7, 12].forEach((g, i) => {
      tom(ctx, destino, {
        freq: nota(DO - 12 + g),
        quando: t + i * 0.11,
        dur: 0.5,
        vol: 0.1,
        tipo: 'triangle',
      });
    });
  },
  /*
   * A CANETA NO PAPEL, uma letra do Bebito book: um risquinho de chiado agudo
   * e curtíssimo, bem baixo — toca a cada tecla, então tem que sumir debaixo
   * de tudo (a régua do `passo`). O `n` muda o filtro e o tamanho: duas
   * letras seguidas nunca riscam igual.
   */
  rabisco: ({ ctx, destino, t, n }) => {
    // o chiado passa-banda perde quase toda a energia no filtro: o pico de
    // verdade sai em ~0,04, o mesmo da letra do diálogo (medido no .wav)
    chiado(ctx, destino, {
      quando: t, dur: 0.05 + (n % 3) * 0.012, vol: 0.064, sustenta: 0.4,
      freq: 3000 + (n % 4) * 380, glide: 2200 + (n % 2) * 1100, q: 1.4,
    });
  },

  // a caneta trocando de mão: o botão de esferográfica — o clique descendo e a ponta saindo
  caneta: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.03, vol: 0.12, freq: 4400, q: 3 });
    tom(ctx, destino, { freq: nota(DO + 24), quando: t, dur: 0.035, vol: 0.03, tipo: 'triangle' });
    chiado(ctx, destino, { quando: t + 0.075, dur: 0.028, vol: 0.1, freq: 3100, q: 3 });
    tom(ctx, destino, { freq: nota(DO + 19), quando: t + 0.075, dur: 0.045, vol: 0.028, tipo: 'triangle' });
  },

  // ------------------------------------------- a cozinha do fogareiro
  /*
   * O GÁS SAINDO do fogareiro aceso: um chiado agudo e baixinho, que a
   * cozinha toca a cada 0,55 s com `sustenta` e duração maior que o
   * intervalo — um sopro emenda no outro (a técnica da mangueira) e soa
   * contínuo, como gás de verdade.
   */
  gasDoFogareiro: ({ ctx, destino, t, n }) => {
    chiado(ctx, destino, { quando: t, dur: 0.8, vol: 0.016, freq: 5200 + (n % 2) * 300, q: 0.7, tipo: 'highpass', sustenta: 0.7 });
  },

  // o acendedor piezo: um estalo seco e agudo, com um "tic" de metal por cima
  faisca: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.03, vol: 0.13, freq: 6000, q: 4 });
    tom(ctx, destino, { freq: nota(DO + 31), quando: t, dur: 0.025, vol: 0.02, tipo: 'square', abafo: 5000 });
  },

  // a chama pegando: o "fum" grave do gás inflamando, que abre e assenta
  chamaAcende: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.42, vol: 0.13, freq: 500, glide: 1600, q: 0.6, tipo: 'lowpass' });
    tom(ctx, destino, { freq: 95, glide: 62, quando: t, dur: 0.3, vol: 0.07, tipo: 'sine' });
  },

  // fechou o gás: um "puf" curtinho
  chamaApaga: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.2, vol: 0.14, freq: 900, glide: 260, q: 0.8, tipo: 'lowpass' });
  },

  // a tampa da panelinha pulando na boca: dois tilintares de alumínio
  tampaTremendo: ({ ctx, destino, t, n }) => {
    tom(ctx, destino, { freq: nota(DO + 26 + (n % 2) * 2), quando: t, dur: 0.05, vol: 0.035, tipo: 'triangle' });
    tom(ctx, destino, { freq: nota(DO + 31), quando: t + 0.045, dur: 0.06, vol: 0.026, tipo: 'triangle' });
    chiado(ctx, destino, { quando: t, dur: 0.03, vol: 0.035, freq: 4200, q: 3 });
  },

  /*
   * DESPEJAR: o fio de líquido caindo na caneca — um chiado de banda do meio
   * que dura o despejo inteiro, mais três "glub" subindo (o nível chegando
   * perto da boca deixa o som mais agudo, como numa caneca de verdade).
   */
  despejar: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 1.6, vol: 0.05, freq: 1100, glide: 1700, q: 1.6, sustenta: 0.75 });
    [0.25, 0.7, 1.15].forEach((d, i) => {
      tom(ctx, destino, { freq: nota(DO - 5 + i * 4), glide: nota(DO + i * 4), quando: t + d, dur: 0.09, vol: 0.03, tipo: 'sine' });
    });
  },

  // a manteiga e a arepa no budare quente: o chiado de fritura, com os estalinhos
  fritar: ({ ctx, destino, t, n }) => {
    chiado(ctx, destino, { quando: t, dur: 0.7, vol: 0.028, freq: 4800, q: 0.6, tipo: 'highpass', sustenta: 0.5 });
    for (let i = 0; i < 5; i++) {
      const d = ((n * 7 + i * 13) % 17) / 17 * 0.55;
      chiado(ctx, destino, { quando: t + d, dur: 0.018, vol: 0.05, freq: 3000 + i * 400, q: 3 });
    }
  },

  // a colher batendo na lata ou na beira da panela: um "tlim" fininho
  colherNaCaneca: ({ ctx, destino, t, n }) => {
    tom(ctx, destino, { freq: nota(DO + 24 + (n % 3) * 2), quando: t, dur: 0.09, vol: 0.04, tipo: 'sine' });
    tom(ctx, destino, { freq: nota(DO + 36), quando: t, dur: 0.04, vol: 0.012, tipo: 'sine' });
  },

  // a arepa caindo (ou virando) no budare: um "tuc" macio
  virar: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.06, vol: 0.07, freq: 700, q: 1.2, tipo: 'lowpass' });
    tom(ctx, destino, { freq: 210, glide: 160, quando: t, dur: 0.07, vol: 0.05, tipo: 'sine' });
  },

  // ------------------------------------------------- o radinho de pilha
  /*
   * LIGAR O RADINHO: o clique do botão de volume (um estalo de plástico) e a
   * estática da sintonia — o chiado que varre de grave para agudo enquanto a
   * agulha corre, com um assobio fininho de estação passando no meio. ~1 s,
   * o tempo da agulha chegar no coraçãozinho do mostrador.
   */
  radioLiga: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.025, vol: 0.3, freq: 2600, q: 3 });
    tom(ctx, destino, { freq: nota(DO + 7), quando: t, dur: 0.03, vol: 0.03, tipo: 'square', abafo: 3000 });
    chiado(ctx, destino, { quando: t + 0.08, dur: 0.95, vol: 0.085, freq: 900, glide: 3600, q: 1.4, tipo: 'bandpass', sustenta: 0.6 });
    tom(ctx, destino, { freq: nota(DO + 19), glide: nota(DO + 24), quando: t + 0.42, dur: 0.22, vol: 0.012, tipo: 'sine' });
  },

  // desligar: o mesmo clique, e a estática que some num "fff" descendo
  radioDesliga: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.025, vol: 0.3, freq: 2300, q: 3 });
    chiado(ctx, destino, { quando: t + 0.02, dur: 0.28, vol: 0.07, freq: 2600, glide: 700, q: 1.2, tipo: 'bandpass' });
  },

  // a antena telescópica esticando: os gomos estalando um depois do outro, subindo
  antena: ({ ctx, destino, t }) => {
    for (const [i, grau] of [0, 4, 7].entries()) {
      const q = t + i * 0.12;
      tom(ctx, destino, { freq: nota(DO + 24 + grau), quando: q, dur: 0.05, vol: 0.04, tipo: 'triangle' });
      chiado(ctx, destino, { quando: q, dur: 0.02, vol: 0.11, freq: 5200, q: 4 });
    }
  },

  // ------------------------------------------------- o pote de vaga-lumes
  // pegou um: o "plim" de vidro de quando ele entra, e a tampa de lata fechando
  vagaLume: ({ ctx, destino, t, n }) => {
    const grau = [0, 4, 7, 9, 12][n % 5];
    tom(ctx, destino, { freq: nota(DO + 19 + grau), quando: t, dur: 0.22, vol: 0.06, tipo: 'sine' });
    tom(ctx, destino, { freq: nota(DO + 31 + grau), quando: t + 0.01, dur: 0.12, vol: 0.016, tipo: 'sine' });
    chiado(ctx, destino, { quando: t + 0.42, dur: 0.03, vol: 0.16, freq: 3400, q: 3 });
    tom(ctx, destino, { freq: nota(DO + 7), quando: t + 0.42, dur: 0.04, vol: 0.03, tipo: 'triangle' });
  },

  // abriu o pote: a tampa estalando e os vaga-lumes subindo num arpejo brilhante
  soltarVagaLumes: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.04, vol: 0.16, freq: 3000, q: 3 });
    for (const [i, grau] of [0, 4, 7, 12, 16, 19].entries()) {
      tom(ctx, destino, { freq: nota(DO + 12 + grau), quando: t + 0.08 + i * 0.075, dur: 0.3, vol: 0.05 - i * 0.004, tipo: 'sine' });
    }
    chiado(ctx, destino, { quando: t + 0.08, dur: 0.55, vol: 0.03, freq: 6500, glide: 9000, q: 0.8, tipo: 'highpass' });
  },

  // ------------------------------------------------- olhar as estrelas
  // acharam o coração: um carrilhão de vidro bem baixinho, descendo devagar
  constelacao: ({ ctx, destino, t }) => {
    for (const [i, grau] of [24, 19, 16, 12].entries()) {
      tom(ctx, destino, { freq: nota(DO + grau), quando: t + i * 0.16, dur: 0.6, vol: 0.04, tipo: 'sine' });
      tom(ctx, destino, { freq: nota(DO + grau) * 2, quando: t + i * 0.16, dur: 0.15, vol: 0.008, tipo: 'sine' });
    }
  },

  // a estrela cadente: um "fiiu" agudo que desce e um brilhinho no fim
  estrelaCadente: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 1.1, vol: 0.035, freq: 7800, glide: 2600, q: 2.2, tipo: 'bandpass', sustenta: 0.5 });
    tom(ctx, destino, { freq: nota(DO + 31), glide: nota(DO + 19), quando: t, dur: 1.0, vol: 0.022, tipo: 'sine' });
    for (const [i, grau] of [28, 31, 36].entries()) {
      tom(ctx, destino, { freq: nota(DO + grau), quando: t + 0.95 + i * 0.07, dur: 0.25, vol: 0.022, tipo: 'sine' });
    }
  },

  // ------------------------------------------------- a noite na clareira
  /*
   * O ZÍPER DA BARRACA fechando (e abrindo): os dentinhos passando um a um —
   * uma fila de estalinhos de ruído, cada vez mais agudos e mais juntos —
   * por cima de um "zzzz" contínuo que sobe. ~0,8 s, o tempo do puxador dar a
   * volta no D da porta.
   */
  ziper: ({ ctx, destino, t, n }) => {
    const sobe = n % 2 === 0;
    chiado(ctx, destino, {
      quando: t, dur: 0.82, vol: 0.05, freq: sobe ? 1700 : 3300, glide: sobe ? 3300 : 1700, q: 1.2, sustenta: 0.75,
    });
    // os dentes: o filtro estreito come quase todo o ruído, então o volume
    // de cada estalinho é alto para ele sobressair do "zzzz" (medido no .wav)
    let quando = t;
    for (let i = 0; i < 16; i++) {
      const k = sobe ? i / 15 : 1 - i / 15;
      chiado(ctx, destino, { quando, dur: 0.028, vol: 0.2, freq: 2200 + k * 2200, q: 2.4, tipo: 'bandpass' });
      quando += 0.06 - 0.025 * (i / 15);
    }
  },

  // O GRILO: três trinadinhos agudos e curtos, baixinho (é fundo de noite)
  grilo: ({ ctx, destino, t, n }) => {
    const freq = n % 3 === 0 ? 4400 : n % 3 === 1 ? 4150 : 4600;
    for (let i = 0; i < 3; i++) {
      tom(ctx, destino, { freq, glide: freq * 0.97, quando: t + i * 0.075, dur: 0.045, vol: 0.022, ataque: 0.006, tipo: 'sine' });
    }
  },

  // O PASSARINHO da manhã: dois piados que sobem e descem, na pentatônica
  passarinho: ({ ctx, destino, t, n }) => {
    const alto = n % 2 === 0 ? DO + 24 : DO + 26;
    tom(ctx, destino, { freq: nota(alto), glide: nota(alto + 7), quando: t, dur: 0.09, vol: 0.05, ataque: 0.008, tipo: 'sine' });
    tom(ctx, destino, { freq: nota(alto + 9), glide: nota(alto + 4), quando: t + 0.14, dur: 0.12, vol: 0.045, ataque: 0.008, tipo: 'sine' });
  },

  // ---------------------------------------------------------------- o lago
  /*
   * A PEDRINHA QUICANDO: um "tic" de pedra na água — o estalinho seco e um
   * plim curto por cima, subindo na pentatônica a cada quique (o `n` conta as
   * vezes, e os quiques de uma pedra vêm em fila), então a sequência inteira
   * soa como uma escadinha acelerando.
   */
  quique: ({ ctx, destino, t, n }) => {
    const grau = PENTA[n % 6];
    chiado(ctx, destino, { quando: t, dur: 0.07, vol: 0.12, freq: 2600, glide: 1400, q: 1.4 });
    tom(ctx, destino, { freq: nota(DO + 12 + grau), glide: nota(DO + 7 + grau), quando: t, dur: 0.11, vol: 0.05, ataque: 0.004, tipo: 'sine' });
  },

  // a pedra afundando: o "plop" redondo, que desce, e a bolhinha depois
  ploft: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: 520, glide: 170, quando: t, dur: 0.2, vol: 0.12, ataque: 0.004, tipo: 'sine' });
    chiado(ctx, destino, { quando: t, dur: 0.22, vol: 0.06, freq: 900, glide: 300, q: 0.9 });
    tom(ctx, destino, { freq: 700, glide: 1100, quando: t + 0.24, dur: 0.06, vol: 0.03, tipo: 'sine' });
  },

  // TIBUM: forte demais, a pedra entra de bico e espirra água para todo lado
  tibum: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: 300, glide: 90, quando: t, dur: 0.28, vol: 0.14, ataque: 0.004, tipo: 'sine' });
    chiado(ctx, destino, { quando: t, dur: 0.5, vol: 0.13, freq: 2200, glide: 500, q: 0.6 });
  },

  // o peixe saindo (e voltando) da água: um "tchup" curto e úmido
  peixePula: ({ ctx, destino, t, n }) => {
    const sai = n % 2 === 0;
    chiado(ctx, destino, { quando: t, dur: sai ? 0.16 : 0.24, vol: 0.09, freq: sai ? 1900 : 1400, glide: sai ? 3200 : 600, q: 0.9 });
    tom(ctx, destino, { freq: sai ? 380 : 460, glide: sai ? 720 : 200, quando: t, dur: 0.12, vol: 0.06, tipo: 'sine' });
  },

  /*
   * A GARÇA: garça não canta, ela GRASNA — um "kraac" rouco e grave, duas
   * sílabas. Dente-de-serra grave, abafado, com um chiado áspero por baixo
   * para tirar o ar de buzina.
   */
  garca: ({ ctx, destino, t }) => {
    for (const [atraso, f0, f1, dur] of [[0, 210, 150, 0.2], [0.24, 185, 120, 0.26]] as const) {
      tom(ctx, destino, { freq: f0, glide: f1, quando: t + atraso, dur, vol: 0.1, tipo: 'sawtooth', abafo: 900, ataque: 0.012 });
      tom(ctx, destino, { freq: f0 * 1.51, glide: f1 * 1.5, quando: t + atraso, dur, vol: 0.035, tipo: 'square', abafo: 1200, ataque: 0.012 });
      chiado(ctx, destino, { quando: t + atraso, dur, vol: 0.05, freq: 700, q: 1.6, tipo: 'bandpass' });
    }
  },

  // as asas grandes batendo: três sopros graves, um por batida
  asas: ({ ctx, destino, t }) => {
    for (let i = 0; i < 3; i++) {
      chiado(ctx, destino, { quando: t + i * 0.22, dur: 0.18, vol: 0.09 - i * 0.015, freq: 380, glide: 900, q: 0.7, tipo: 'bandpass' });
    }
  },

  // o tigre-d'água caindo do tronco: um "ploc" pequeno e agudo
  ploc: ({ ctx, destino, t, n }) => {
    const f = n % 2 ? 820 : 720;
    tom(ctx, destino, { freq: f, glide: f * 0.42, quando: t, dur: 0.11, vol: 0.09, ataque: 0.003, tipo: 'sine' });
    chiado(ctx, destino, { quando: t, dur: 0.1, vol: 0.04, freq: 1600, glide: 700, q: 1.1 });
  },

  // o dedo (o mouse) tocando a água: um "plim" de gota, bem leve
  gota: ({ ctx, destino, t, n }) => {
    const f = n % 3 === 0 ? 1320 : n % 3 === 1 ? 1180 : 1480;
    tom(ctx, destino, { freq: f, glide: f * 0.55, quando: t, dur: 0.14, vol: 0.06, ataque: 0.003, tipo: 'sine' });
    tom(ctx, destino, { freq: f * 2.02, glide: f * 1.1, quando: t, dur: 0.05, vol: 0.012, tipo: 'sine' });
  },

  // a moedinha girando no ar: o "tlin" metálico de moeda batendo no dedo
  moeda: ({ ctx, destino, t }) => {
    for (const [atraso, grau] of [[0, 28], [0.05, 33]] as const) {
      tom(ctx, destino, { freq: nota(DO + grau), quando: t + atraso, dur: 0.35, vol: 0.035, tipo: 'triangle' });
      tom(ctx, destino, { freq: nota(DO + grau) * 2.76, quando: t + atraso, dur: 0.12, vol: 0.012, tipo: 'sine' });
    }
  },

  // o patinho: um "piu" agudinho, que sobe (às vezes dois)
  // o PATO DE BORRACHA do Capy apertado: o ar saindo pelo apitinho ("fuíííc", subindo) e voltando, mais fraco e descendo
  patoDeBorracha: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: nota(86), glide: nota(93), quando: t, dur: 0.17, vol: 0.085, ataque: 0.012, tipo: 'triangle' });
    tom(ctx, destino, { freq: nota(98), glide: nota(105), quando: t, dur: 0.15, vol: 0.03, ataque: 0.012, tipo: 'sine' });
    chiado(ctx, destino, { quando: t, dur: 0.16, vol: 0.05, freq: 3400, glide: 5200 });
    tom(ctx, destino, { freq: nota(91), glide: nota(81), quando: t + 0.22, dur: 0.2, vol: 0.05, ataque: 0.02, tipo: 'triangle' });
    chiado(ctx, destino, { quando: t + 0.22, dur: 0.18, vol: 0.03, freq: 4200, glide: 2400 });
  },
  piado: ({ ctx, destino, t, n }) => {
    const f = n % 2 ? 2700 : 2450;
    tom(ctx, destino, { freq: f, glide: f * 1.3, quando: t, dur: 0.08, vol: 0.035, ataque: 0.006, tipo: 'sine' });
    if (n % 3 === 0) tom(ctx, destino, { freq: f * 1.05, glide: f * 1.35, quando: t + 0.12, dur: 0.07, vol: 0.03, ataque: 0.006, tipo: 'sine' });
  },

  /*
   * AS BALAS NA CESTA (a caça de doces ou travessuras do Halloween): um
   * punhado de balinhas de papel caindo na cestinha de plástico — seis
   * toquinhos secos, cada um descendo de tom (o plástico oco), cada vez mais
   * fracos e mais juntos, e no fim um "plim" de duas notas, que é a festa.
   */
  balas: ({ ctx, destino, t, n }) => {
    const toques = [0, 0.06, 0.11, 0.17, 0.215, 0.27];
    toques.forEach((atraso, i) => {
      const f = 1350 + ((i * 7 + n * 3) % 5) * 170;
      tom(ctx, destino, { freq: f, glide: f * 0.6, quando: t + atraso, dur: 0.05, vol: 0.085 - i * 0.008, ataque: 0.003, tipo: 'triangle' });
    });
    tom(ctx, destino, { freq: nota(DO + 24), quando: t + 0.34, dur: 0.32, vol: 0.05, ataque: 0.008, tipo: 'sine' });
    tom(ctx, destino, { freq: nota(DO + 28), quando: t + 0.4, dur: 0.34, vol: 0.042, ataque: 0.008, tipo: 'sine' });
  },

  // ------------------------------------------- o show do Jean-Luc no gelo (NATAL.md §5.11)
  // A PLATEIA APLAUDINDO: uns trinta estalinhos de palma (chiados curtíssimos, cada mão num filtro), espalhados
  // em ~1,6 s, mais juntos no começo e rareando no fim, e um "uuh!" de dois tons por baixo. O n muda a semente.
  aplausos: ({ ctx, destino, t, n }) => {
    const sorte = dado(91 + n * 17);
    for (let i = 0; i < 34; i++) {
      const u = sorte();
      const q = t + Math.pow(u, 1.6) * 1.6;
      const forca = 1 - Math.pow(u, 1.6) * 0.75;
      chiado(ctx, destino, { quando: q, dur: 0.03 + sorte() * 0.02, vol: 0.16 * forca, freq: 1100 + sorte() * 1500, q: 0.9 + sorte() * 0.6 });
    }
    tom(ctx, destino, { freq: nota(DO - 5), glide: nota(DO + 2), quando: t + 0.02, dur: 0.45, vol: 0.018, ataque: 0.05, tipo: 'triangle', abafo: 1200 });
    tom(ctx, destino, { freq: nota(DO - 1), glide: nota(DO + 4), quando: t + 0.06, dur: 0.4, vol: 0.014, ataque: 0.05, tipo: 'triangle', abafo: 1200 });
  },

  // O RUFAR DE TAMBOR antes do salto: um rulo de caixa que CRESCE por ~1,9 s (toques de chiado cada vez mais
  // juntos e mais fortes, com a pele grave por baixo) e o prato no fim.
  rufar: ({ ctx, destino, t }) => {
    const DUR = 1.9;
    let q = 0;
    let i = 0;
    while (q < DUR) {
      const k = q / DUR;
      chiado(ctx, destino, { quando: t + q, dur: 0.05, vol: 0.05 + 0.12 * k, freq: 2600 - 400 * (i % 2), q: 0.8 });
      if (i % 2 === 0) tom(ctx, destino, { freq: 190 + (i % 4) * 6, quando: t + q, dur: 0.05, vol: 0.02 + 0.05 * k, tipo: 'triangle' });
      q += 0.065 - 0.03 * k;
      i++;
    }
    chiado(ctx, destino, { quando: t + DUR, dur: 0.9, vol: 0.09, freq: 7000, glide: 5200, q: 0.6, tipo: 'highpass' });
    tom(ctx, destino, { freq: 120, glide: 70, quando: t + DUR, dur: 0.22, vol: 0.08, tipo: 'sine' });
  },

  /*
   * O ÔNIBUS DA FESTA (a cena da chegada, `eventos/halloween/chegadaDoOnibus.ts`).
   *
   * A BUZINA é o "fon-fon" simpático de ônibus de bairro, e não uma sirene:
   * duas notas de terça (mi e sol, graves, na pentatônica do jogo) tocadas
   * juntas, em dente-de-serra abafado (a corneta) com um quadrado baixinho
   * por cima (o metal), em duas buzinadas — a segunda mais comprida.
   */
  buzina: ({ ctx, destino, t }) => {
    for (const [atraso, dur] of [[0, 0.17], [0.25, 0.36]] as const) {
      for (const grau of [-20, -17]) {
        tom(ctx, destino, { freq: nota(DO + grau), quando: t + atraso, dur, vol: 0.055, ataque: 0.012, tipo: 'sawtooth', abafo: 1300, detune: grau === -20 ? -6 : 6 });
        tom(ctx, destino, { freq: nota(DO + grau) * 2, quando: t + atraso, dur, vol: 0.016, ataque: 0.012, tipo: 'square', abafo: 1800 });
      }
    }
  },

  // o motor: um "brum" grave descendo, com o ronco do escapamento por baixo (a cena toca em fila)
  motorDoOnibus: ({ ctx, destino, t, n }) => {
    const f = n % 2 ? 62 : 58;
    tom(ctx, destino, { freq: f, glide: f * 0.82, quando: t, dur: 0.55, vol: 0.09, ataque: 0.03, tipo: 'sawtooth', abafo: 260 });
    chiado(ctx, destino, { quando: t, dur: 0.5, vol: 0.05, freq: 180, glide: 120, q: 0.8, tipo: 'lowpass' });
  },

  // o freio de ar: o "pssshh" de ônibus parando, e o tranco grave antes
  freioDoOnibus: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: 95, glide: 60, quando: t, dur: 0.16, vol: 0.08, tipo: 'sine' });
    chiado(ctx, destino, { quando: t + 0.08, dur: 0.7, vol: 0.075, freq: 4200, glide: 2400, q: 0.6, sustenta: 0.35 });
  },

  // a porta pneumática: o sopro de ar ("tsss") e o "clac" das folhas no fim; `n` par abre, ímpar fecha
  portaDoOnibus: ({ ctx, destino, t, n }) => {
    const abre = n % 2 === 0;
    chiado(ctx, destino, { quando: t, dur: 0.34, vol: 0.06, freq: abre ? 2600 : 3200, glide: abre ? 3600 : 2200, q: 0.7, sustenta: 0.3 });
    tom(ctx, destino, { freq: abre ? 240 : 200, glide: 110, quando: t + 0.3, dur: 0.08, vol: 0.07, ataque: 0.003, tipo: 'square', abafo: 700 });
  },

  // --------------------------------------------------------- o Bebito Mobile
  /*
   * A BUZINA do carrinho: o "bi-bi!" agudo e alegre de carro pequeno (o
   * ônibus faz "fon-fon", grave). Duas notas de terça uma oitava e meia
   * acima das do ônibus, em quadrado abafado (a cornetinha), curtas e
   * iguais — duas buzinadinhas de quem chegou.
   */
  buzinaDoBebito: ({ ctx, destino, t }) => {
    for (const atraso of [0, 0.19]) {
      for (const grau of [4, 7]) {
        tom(ctx, destino, { freq: nota(DO + grau), quando: t + atraso, dur: 0.12, vol: 0.05, ataque: 0.008, tipo: 'square', abafo: 2200, detune: grau === 4 ? -5 : 5 });
        tom(ctx, destino, { freq: nota(DO + grau) * 2, quando: t + atraso, dur: 0.12, vol: 0.012, ataque: 0.008, tipo: 'triangle' });
      }
    }
  },

  // o motorzinho: um "pó-pó-pó" macio de carro pequeno (três estalinhos graves por toque; a cena toca em fila)
  motorDoBebito: ({ ctx, destino, t, n }) => {
    const f = n % 2 ? 98 : 92;
    for (let i = 0; i < 3; i++) {
      tom(ctx, destino, { freq: f, glide: f * 0.78, quando: t + i * 0.085, dur: 0.075, vol: 0.06, ataque: 0.006, tipo: 'triangle', abafo: 420 });
    }
    chiado(ctx, destino, { quando: t, dur: 0.26, vol: 0.03, freq: 240, glide: 170, q: 0.8, tipo: 'lowpass', sustenta: 0.5 });
  },

  // a freada do carrinho: o pneu cantando curtinho (dois apitos de borracha descendo) e o tranco no fim
  freadaDoBebito: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: 1150, glide: 760, quando: t, dur: 0.22, vol: 0.05, ataque: 0.01, tipo: 'sawtooth', abafo: 2600 });
    tom(ctx, destino, { freq: 1420, glide: 900, quando: t + 0.02, dur: 0.2, vol: 0.03, ataque: 0.01, tipo: 'square', abafo: 2400 });
    chiado(ctx, destino, { quando: t, dur: 0.26, vol: 0.07, freq: 1700, glide: 900, q: 1.2, sustenta: 0.5 });
    tom(ctx, destino, { freq: 120, glide: 70, quando: t + 0.24, dur: 0.1, vol: 0.07, ataque: 0.004, tipo: 'sine' });
  },

  /*
   * A CHEGADA DO CAPY DE MOTO NA CEIA DE NATAL (`eventos/natal/chegadaDoCapy.ts`). O ronco é o "vrrrrAAAUUUN" de
   * moto passando: um motor SUSTENTADO (o `tom` decai sozinho, então é montado à mão, como o uivo), a nota subindo
   * enquanto ela chega e caindo depois que passa (o efeito Doppler), com o pipoco do escapamento por baixo (um
   * tremolo de ~32 Hz no volume) e o chiado do vento. `n` par: a chegada de longe (mais comprida e abafada);
   * ímpar: a passada rente à câmera (curta e aberta).
   */
  roncoDaMoto: ({ ctx, destino, t, n }) => {
    const longe = n % 2 === 0;
    const DUR = longe ? 1.9 : 1.1, PICO = longe ? 1.35 : .42;
    const base = nota(DO - 24 + PENTA[2]);
    const ganho = ctx.createGain();
    ganho.gain.value = 0.0001;
    ganho.gain.setValueAtTime(0.0001, t);
    ganho.gain.exponentialRampToValueAtTime(longe ? 0.012 : 0.03, t + 0.12);
    ganho.gain.exponentialRampToValueAtTime(longe ? 0.064 : 0.075, t + PICO);
    ganho.gain.linearRampToValueAtTime(0.016, t + PICO + (DUR - PICO) * 0.7);
    ganho.gain.exponentialRampToValueAtTime(0.0001, t + DUR);
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.setValueAtTime(longe ? 500 : 900, t);
    filtro.frequency.linearRampToValueAtTime(1500, t + PICO);
    filtro.frequency.exponentialRampToValueAtTime(420, t + DUR);
    ganho.connect(filtro);
    filtro.connect(destino);
    // o pipoco do escapamento: o volume treme a ~32 Hz
    const pipoco = ctx.createOscillator();
    pipoco.type = 'square';
    pipoco.frequency.setValueAtTime(30, t);
    pipoco.frequency.linearRampToValueAtTime(38, t + PICO);
    const fundo = ctx.createGain();
    fundo.gain.value = 0.35;
    const trem = ctx.createGain();
    trem.gain.value = 0.65;
    pipoco.connect(fundo);
    fundo.connect(trem.gain);
    trem.connect(ganho);
    pipoco.start(t);
    pipoco.stop(t + DUR + 0.05);
    for (const [tipo, mult, vol, det] of [['sawtooth', 1, 1, 0], ['sawtooth', 1, 0.7, 14], ['square', 2, 0.18, 0]] as const) {
      const osc = ctx.createOscillator();
      osc.type = tipo;
      osc.detune.setValueAtTime(det, t);
      const f = osc.frequency;
      f.setValueAtTime(base * 0.8 * mult, t);
      f.exponentialRampToValueAtTime(base * 1.5 * mult, t + PICO);
      f.exponentialRampToValueAtTime(base * 0.9 * mult, t + DUR);
      const g = ctx.createGain();
      g.gain.value = vol;
      osc.connect(g);
      g.connect(trem);
      osc.start(t);
      osc.stop(t + DUR + 0.05);
    }
    chiado(ctx, destino, { quando: t + PICO * 0.5, dur: DUR - PICO * 0.4, vol: 0.035, freq: 900, glide: 380, q: 0.6, sustenta: 0.4 });
  },

  // a derrapagem de lado na neve: o "chhhhrrrr" do pneu arando a neve (dois chiados, o grave e o fofo) e o pneu cantando baixinho
  derrapagemNaNeve: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 1.7, vol: 0.08, freq: 700, glide: 300, q: 0.7, tipo: 'lowpass', sustenta: 0.7 });
    chiado(ctx, destino, { quando: t + 0.04, dur: 1.5, vol: 0.045, freq: 2600, glide: 1200, q: 0.8, sustenta: 0.6 });
    tom(ctx, destino, { freq: 1250, glide: 720, quando: t, dur: 0.9, vol: 0.02, ataque: 0.05, tipo: 'sawtooth', abafo: 2000 });
  },

  /*
   * a acelerada no meio do drift (o prelúdio da chegada do Capy): duas puxadas de giro no motor — "vrã… vrããã" — e o
   * pipoco do escapamento quando ele solta o acelerador. O mesmo motor do ronco (a base, o tremor de ~34 Hz do
   * escapamento e o filtro abrindo), só que curto e com dois picos.
   */
  aceleradaDaMoto: ({ ctx, destino, t }) => {
    const DUR = 0.8;
    const base = nota(DO - 24 + PENTA[2]);
    const ganho = ctx.createGain();
    ganho.gain.value = 0.0001;
    ganho.gain.setValueAtTime(0.0001, t);
    ganho.gain.exponentialRampToValueAtTime(0.055, t + 0.06);
    ganho.gain.exponentialRampToValueAtTime(0.024, t + 0.2);
    ganho.gain.exponentialRampToValueAtTime(0.07, t + 0.34);
    ganho.gain.exponentialRampToValueAtTime(0.02, t + 0.56);
    ganho.gain.exponentialRampToValueAtTime(0.0001, t + DUR);
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.setValueAtTime(650, t);
    filtro.frequency.linearRampToValueAtTime(1500, t + 0.08);
    filtro.frequency.linearRampToValueAtTime(900, t + 0.2);
    filtro.frequency.linearRampToValueAtTime(1900, t + 0.36);
    filtro.frequency.exponentialRampToValueAtTime(450, t + DUR);
    ganho.connect(filtro);
    filtro.connect(destino);
    const pipoco = ctx.createOscillator();
    pipoco.type = 'square';
    pipoco.frequency.setValueAtTime(32, t);
    pipoco.frequency.linearRampToValueAtTime(42, t + 0.36);
    pipoco.frequency.linearRampToValueAtTime(30, t + DUR);
    const fundo = ctx.createGain();
    fundo.gain.value = 0.35;
    const trem = ctx.createGain();
    trem.gain.value = 0.65;
    pipoco.connect(fundo);
    fundo.connect(trem.gain);
    trem.connect(ganho);
    pipoco.start(t);
    pipoco.stop(t + DUR + 0.05);
    for (const [tipo, mult, vol, det] of [['sawtooth', 1, 1, 0], ['sawtooth', 1, 0.7, 12], ['square', 2, 0.16, 0]] as const) {
      const osc = ctx.createOscillator();
      osc.type = tipo;
      osc.detune.setValueAtTime(det, t);
      const f = osc.frequency;
      f.setValueAtTime(base * 0.9 * mult, t);
      f.exponentialRampToValueAtTime(base * 1.6 * mult, t + 0.11);
      f.exponentialRampToValueAtTime(base * 1.15 * mult, t + 0.21);
      f.exponentialRampToValueAtTime(base * 1.95 * mult, t + 0.37);
      f.exponentialRampToValueAtTime(base * 0.95 * mult, t + DUR);
      const g = ctx.createGain();
      g.gain.value = vol;
      osc.connect(g);
      g.connect(trem);
      osc.start(t);
      osc.stop(t + DUR + 0.05);
    }
    // o pipoco: três estalinhos graves quando ele solta o acelerador
    for (const [k, vol] of [[0.5, 0.05], [0.585, 0.035], [0.69, 0.028]] as const) {
      chiado(ctx, destino, { quando: t + k, dur: 0.07, vol, freq: 520, glide: 220, q: 0.9, tipo: 'lowpass' });
    }
  },

  /*
   * o apito de queda: o "fiiiiuuuu" de desenho de quem cai lá do alto (um apito de êmbolo descendo, com o vibrato de
   * quem sopra) — e o Capy é salva-vidas: é o apito dele. Mais forte no meio, e some antes do pof.
   */
  apitoDeQueda: ({ ctx, destino, t }) => {
    const DUR = 0.95;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(nota(DO + 24 + PENTA[3]), t);
    osc.frequency.exponentialRampToValueAtTime(nota(DO + 7), t + DUR);
    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(7, t);
    const fundura = ctx.createGain();
    fundura.gain.setValueAtTime(28, t);
    lfo.connect(fundura);
    fundura.connect(osc.frequency);
    const ganho = ctx.createGain();
    ganho.gain.value = 0.0001;
    ganho.gain.setValueAtTime(0.0001, t);
    ganho.gain.exponentialRampToValueAtTime(0.055, t + 0.08);
    ganho.gain.linearRampToValueAtTime(0.07, t + DUR * 0.5);
    ganho.gain.exponentialRampToValueAtTime(0.0001, t + DUR);
    osc.connect(ganho);
    ganho.connect(destino);
    for (const o of [osc, lfo]) { o.start(t); o.stop(t + DUR + 0.05); }
    chiado(ctx, destino, { quando: t, dur: DUR * 0.8, vol: 0.012, freq: 3200, glide: 1500, q: 1.2 });
  },

  // o mergulho no montinho de neve: o "pof" fofo e grave (o tranco abafado) e a nuvem de neve espirrando; `n` ímpar é o de sair dele, mais leve
  pofNaNeve: ({ ctx, destino, t, n }) => {
    const sai = n % 2 === 1;
    tom(ctx, destino, { freq: sai ? 220 : 150, glide: sai ? 120 : 52, quando: t, dur: sai ? 0.18 : 0.32, vol: sai ? 0.08 : 0.15, ataque: 0.004, tipo: 'sine' });
    chiado(ctx, destino, { quando: t, dur: sai ? 0.3 : 0.55, vol: sai ? 0.07 : 0.12, freq: 1400, glide: 260, q: 0.5, tipo: 'lowpass' });
    chiado(ctx, destino, { quando: t + 0.03, dur: sai ? 0.22 : 0.4, vol: 0.04, freq: 3000, glide: 1500, q: 0.7 });
  },

  // o portão de correr da garagem: o "clac" do contator e o zumbido do motorzinho, com a roldana no trilho por cima
  portaoEletrico: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.03, vol: 0.16, freq: 1900, q: 2 });
    tom(ctx, destino, { freq: nota(DO - 24), glide: nota(DO - 22), quando: t + 0.04, dur: 0.75, vol: 0.05, ataque: 0.08, tipo: 'sawtooth', abafo: 520 });
    tom(ctx, destino, { freq: nota(DO - 12), quando: t + 0.04, dur: 0.7, vol: 0.016, ataque: 0.1, tipo: 'square', abafo: 900 });
    chiado(ctx, destino, { quando: t + 0.06, dur: 0.7, vol: 0.03, freq: 700, glide: 900, sustenta: 0.6 });
  },

  // a porta do carro: o "clec" do trinco e o "tum" abafado de lata (`n` par abre, ímpar bate)
  portaDoBebito: ({ ctx, destino, t, n }) => {
    const abre = n % 2 === 0;
    chiado(ctx, destino, { quando: t, dur: 0.035, vol: 0.2, freq: 2600, q: 2.2 });
    tom(ctx, destino, { freq: abre ? 190 : 140, glide: abre ? 150 : 82, quando: t + (abre ? 0.03 : 0.05), dur: abre ? 0.08 : 0.15, vol: abre ? 0.09 : 0.11, ataque: 0.004, tipo: 'sine' });
  },

  // o ronco baixinho de quem cochila no carro: um ciclo de respiração — puxa o ar (um chiado grave que sobe, com
  // o motorzinho da garganta embaixo) e solta devagar (desce). Dois por ronco, o segundo um tico mais fraco
  roncoNoCarro: ({ ctx, destino, t, n }) => {
    const fraco = n % 2 === 0 ? 1 : 0.8;
    chiado(ctx, destino, { quando: t, dur: 0.95, vol: 0.05 * fraco, freq: 330, glide: 520, q: 0.9, tipo: 'lowpass', sustenta: 0.5 });
    tom(ctx, destino, { freq: 52, glide: 66, quando: t, dur: 0.95, vol: 0.035 * fraco, ataque: 0.25, tipo: 'sawtooth', abafo: 260 });
    chiado(ctx, destino, { quando: t + 1.15, dur: 1.05, vol: 0.045 * fraco, freq: 300, glide: 160, q: 0.9, tipo: 'lowpass', sustenta: 0.4 });
    tom(ctx, destino, { freq: 66, glide: 42, quando: t + 1.15, dur: 1.05, vol: 0.03 * fraco, ataque: 0.2, tipo: 'sawtooth', abafo: 240 });
  },

  // o Ari cantarolando "Dança Kuduro" no banco do passageiro: não é a música — é como ela soa na cabeça de quem canta
  // baixinho no carro: um "lá-lá-lá" sincopado em oito notas, na pentatônica menor, com o suingue da batida (130 bpm)
  cantarolarKuduro: ({ ctx, destino, t }) => {
    const passo = 60 / 130 / 2;
    const notas: Array<[number, number, number]> = [
      [0, 0, 0.7], [1, 0, 0.45], [3, 3, 0.7], [4, 5, 0.45], [5.5, 3, 0.45], [6, 0, 0.8], [8, -2, 0.45], [9, 0, 0.9],
    ];
    for (const [pos, grau, dur] of notas) {
      const quando = t + pos * passo;
      const f = nota(57 + grau);
      // a vogal: uma onda macia com o filtro abrindo (o "lá"), e um chiadinho de ar por cima
      tom(ctx, destino, { freq: f, glide: f * 1.012, quando, dur: dur * 0.5, vol: 0.05, ataque: 0.03, tipo: 'triangle', abafo: 1500 });
      tom(ctx, destino, { freq: f * 2, quando, dur: dur * 0.3, vol: 0.012, ataque: 0.03, tipo: 'sine' });
      chiado(ctx, destino, { quando, dur: 0.08, vol: 0.012, freq: 3200, q: 1.5 });
    }
  },

  // ------------------------------------------- a festa surpresa (o salão da abóbora)
  // as luzes acendendo no escuro: o "tec" do interruptor e um arpejo de vidro subindo,
  // uma nota por fio de luzinha que pega
  luzesAcendendo: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.035, vol: 0.14, freq: 2400, q: 2.5 });
    tom(ctx, destino, { freq: 180, glide: 120, quando: t, dur: 0.05, vol: 0.05, ataque: 0.003, tipo: 'square', abafo: 900 });
    for (const [i, grau] of [0, 4, 7, 12, 16, 19, 24].entries()) {
      tom(ctx, destino, { freq: nota(DO + 12 + grau), quando: t + 0.1 + i * 0.09, dur: 0.35, vol: 0.045 - i * 0.003, tipo: 'sine' });
      tom(ctx, destino, { freq: nota(DO + 24 + grau), quando: t + 0.1 + i * 0.09, dur: 0.08, vol: 0.01, tipo: 'triangle' });
    }
  },

  // o "SURPRESA!": três línguas de sogra desenrolando (o "fuuuu" de papel que sobe de
  // tom, um pouco fora do tempo uma da outra) e o estouro do confete por cima
  surpresa: ({ ctx, destino, t }) => {
    for (const [i, grau] of [0, 4, 7].entries()) {
      const q = t + i * 0.07;
      const f = nota(DO + grau);
      tom(ctx, destino, { freq: f * 0.9, glide: f, quando: q, dur: 0.55, vol: 0.04, ataque: 0.03, tipo: 'sawtooth', abafo: 1500, detune: (i - 1) * 9 });
      tom(ctx, destino, { freq: f * 1.8, glide: f * 2, quando: q, dur: 0.5, vol: 0.012, ataque: 0.03, tipo: 'square', abafo: 2200 });
      chiado(ctx, destino, { quando: q, dur: 0.5, vol: 0.02, freq: 1600, glide: 2600, q: 1.4, sustenta: 0.6 });
    }
    chiado(ctx, destino, { quando: t + 0.05, dur: 0.18, vol: 0.12, freq: 2800, glide: 900, q: 0.9 });
    tom(ctx, destino, { freq: 700, glide: 240, quando: t + 0.05, dur: 0.1, vol: 0.06, tipo: 'triangle' });
    chiado(ctx, destino, { quando: t + 0.2, dur: 0.8, vol: 0.03, freq: 6000, glide: 8000, q: 0.8, tipo: 'highpass' });
  },

  // a foto de todos: o "clic-clac" do obturador e o zumbido do flash carregando, subindo
  // ------------------------------------------------- a Kombi de sorvete do Mano
  // A MUSIQUINHA DE SORVETEIRO, de caixinha de música: uma frase alegre na
  // pentatônica (sobe, dá a voltinha e desce para a tônica), em colcheias com
  // uma nota comprida no fim de cada metade. O timbre é o "plim" de caixinha
  // (seno com o harmônico de oitava curtinho), agudo e baixinho: é um carro
  // passando, não a trilha. Toca quando a Kombi chega e quando ela vai embora.
  musiquinhaDoSorvete: ({ ctx, destino, t }) => {
    const passo = 0.15;
    const frase: Array<[number, number]> = [
      [0, 1], [4, 1], [7, 1], [12, 1], [9, 1], [7, 1], [4, 2],
      [2, 1], [4, 1], [7, 1], [9, 1], [7, 1], [4, 1], [0, 3],
    ];
    let quando = t;
    for (const [grau, dura] of frase) {
      const f = nota(DO + 7 + grau);
      tom(ctx, destino, { freq: f, quando, dur: 0.22 + dura * 0.1, vol: 0.05, ataque: 0.004, tipo: 'sine' });
      tom(ctx, destino, { freq: f * 2, quando, dur: 0.1, vol: 0.016, ataque: 0.003, tipo: 'sine' });
      quando += passo * dura;
    }
  },

  /**
   * A CORNETA DO CARRINHO DO COOKIE (`world/carrinhoDoCookie.ts`): a buzina de
   * pera que a tromba dele aperta — "fon-FON", duas notas de palhacinho, a
   * segunda mais alta e mais comprida. Cada uma é um quadrado abafado que cai
   * um tico de tom no fim (a pera murchando), com o sopro de ar por baixo.
   */
  cornetaDoCookie: ({ ctx, destino, t }) => {
    for (const [atraso, grau, dur] of [[0, 4, 0.13], [0.2, 7, 0.22]] as const) {
      const f = nota(DO - 12 + grau);
      tom(ctx, destino, { freq: f * 1.04, glide: f * 0.94, quando: t + atraso, dur, vol: 0.062, ataque: 0.012, tipo: 'square', abafo: 1500 });
      tom(ctx, destino, { freq: f * 2.08, glide: f * 1.88, quando: t + atraso, dur: dur * 0.8, vol: 0.018, ataque: 0.012, tipo: 'triangle' });
      chiado(ctx, destino, { quando: t + atraso, dur: dur * 0.9, vol: 0.03, freq: 900, glide: 600, q: 1.2 });
    }
  },

  /**
   * A buzina do 2CV do Jean-Luc: o "pin-pon" das sirenes francesas, em duas
   * notas da pentatônica (lá e mi, descendo), fanhoso e de lata — um quadrado
   * abafado com o dente-de-serra baixinho uma oitava acima (a lata) e um
   * chiadinho de ar. Não é sirene: é curto, uma vez só.
   */
  buzinaDoJeanLuc: ({ ctx, destino, t }) => {
    for (const [atraso, grau, dur] of [[0, 9, 0.17], [0.21, 4, 0.24]] as const) {
      const f = nota(DO - 12 + grau);
      tom(ctx, destino, { freq: f, glide: f * 0.985, quando: t + atraso, dur, vol: 0.056, ataque: 0.01, tipo: 'square', abafo: 1900 });
      tom(ctx, destino, { freq: f * 2, glide: f * 1.97, quando: t + atraso, dur: dur * 0.85, vol: 0.016, ataque: 0.01, tipo: 'sawtooth', abafo: 2600 });
      chiado(ctx, destino, { quando: t + atraso, dur: dur * 0.7, vol: 0.02, freq: 1300, glide: 900, q: 1.4 });
    }
  },

  /**
   * O carimbo da Gina no vidro: o "tum" grave e abafado da borracha batendo,
   * o "tec" seco do cabo de madeira por cima e um plim de aprovado no fim,
   * subindo na pentatônica.
   */
  carimbo: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: nota(DO - 24), glide: nota(DO - 31), quando: t, dur: 0.12, vol: 0.12, ataque: 0.004, tipo: 'sine' });
    chiado(ctx, destino, { quando: t, dur: 0.05, vol: 0.07, freq: 1800, glide: 700, q: 1.6 });
    tom(ctx, destino, { freq: nota(DO + 7), quando: t + 0.006, dur: 0.035, vol: 0.03, ataque: 0.002, tipo: 'square', abafo: 2200 });
    tom(ctx, destino, { freq: nota(DO + 12), quando: t + 0.2, dur: 0.12, vol: 0.05, ataque: 0.01, tipo: 'triangle' });
    tom(ctx, destino, { freq: nota(DO + 16), quando: t + 0.29, dur: 0.18, vol: 0.05, ataque: 0.01, tipo: 'triangle' });
  },

  /**
   * A buzina do conversível da Tia Liz: de carrão antigo, em três notas
   * subindo na pentatônica (dó, mi, sol), redonda — um dente-de-serra bem
   * abafado com o seno uma oitava abaixo (o "fom" grave de buzina de carro
   * grande) —, e a última nota mais comprida, de festa.
   */
  buzinaDaTiaLiz: ({ ctx, destino, t }) => {
    for (const [atraso, grau, dur] of [[0, 0, 0.11], [0.13, 4, 0.11], [0.26, 7, 0.26]] as const) {
      const f = nota(DO - 12 + grau);
      tom(ctx, destino, { freq: f, glide: f * 0.99, quando: t + atraso, dur, vol: 0.05, ataque: 0.01, tipo: 'sawtooth', abafo: 1400 });
      tom(ctx, destino, { freq: f / 2, quando: t + atraso, dur, vol: 0.04, ataque: 0.01, tipo: 'sine' });
    }
  },

  /**
   * O TOCA AQUI do Flynn pela janela: o "pá!" de duas palmas se encontrando
   * (um chiado curtíssimo e aberto, com o grave do impacto por baixo) e um
   * "plim" de duas notas subindo (sol e dó), de comemoração.
   */
  /**
   * O Gatito esfregando o ônibus: a esponja indo e voltando na lataria ("fsh-fsh", dois chiados de pano molhado,
   * o segundo mais curto) e, de vez em quando, o rangidinho da fibra no metal (`n` par) — o "nhec" agudo e curto
   * de quem esfrega com vontade. É fundo: baixinho, tocado a cada ~0,9 s com a dupla perto.
   */
  esfrega: ({ ctx, destino, t, n }) => {
    chiado(ctx, destino, { quando: t, dur: 0.16, vol: 0.047, freq: 1500, glide: 2300, q: 0.7, sustenta: 0.4 });
    chiado(ctx, destino, { quando: t + 0.2, dur: 0.12, vol: 0.036, freq: 2100, glide: 1400, q: 0.7, sustenta: 0.4 });
    if (n % 2 === 0) tom(ctx, destino, { freq: nota(DO + 28), glide: nota(DO + 31), quando: t + 0.08, dur: 0.06, vol: 0.012, ataque: 0.006, tipo: 'triangle' });
  },

  /**
   * O CURLING NO RIO CONGELADO (o Natal, `eventos/natal/jogoDeCurling.ts`). `pedraDeslizando` é o ronco do granito no
   * gelo pontilhado: um chiado grave e comprido (passa-baixa) com um seno bem grave por baixo, tocado em fila enquanto
   * a pedra anda (emenda um no outro, como o gás do fogareiro); o `n` alterna o grave para não virar metrônomo. É fundo.
   */
  pedraDeslizando: ({ ctx, destino, t, n }) => {
    chiado(ctx, destino, { quando: t, dur: 0.62, vol: 0.06, freq: n % 2 ? 260 : 220, glide: n % 2 ? 230 : 250, q: 0.7, tipo: 'lowpass', sustenta: 0.6 });
    tom(ctx, destino, { freq: n % 2 ? 62 : 58, quando: t, dur: 0.6, vol: 0.035, ataque: 0.08, tipo: 'sine' });
  },

  // a batida de uma pedra na outra: o "toc" seco de granito (dois estalinhos agudos e o baque grave por baixo)
  pedraBatendo: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.05, vol: 0.12, freq: 2600, glide: 1400, q: 1.1 });
    tom(ctx, destino, { freq: nota(DO + 19), glide: nota(DO + 14), quando: t, dur: 0.06, vol: 0.06, ataque: 0.002, tipo: 'triangle' });
    tom(ctx, destino, { freq: nota(DO + 26), quando: t + 0.004, dur: 0.035, vol: 0.03, ataque: 0.002, tipo: 'square', abafo: 3200 });
    tom(ctx, destino, { freq: 170, glide: 80, quando: t, dur: 0.14, vol: 0.09, ataque: 0.003, tipo: 'sine' });
  },

  // a vassoura no gelo: o "fsh" curtinho da escova (o `n` alterna o filtro: o vai e o vem)
  varrer: ({ ctx, destino, t, n }) => {
    chiado(ctx, destino, { quando: t, dur: 0.1, vol: 0.06, freq: n % 2 ? 3200 : 2500, glide: n % 2 ? 2000 : 3600, q: 0.8, sustenta: 0.3 });
  },

  tocaAqui: ({ ctx, destino, t }) => {
    chiado(ctx, destino, { quando: t, dur: 0.045, vol: 0.13, freq: 2300, glide: 1200, q: 0.8 });
    chiado(ctx, destino, { quando: t + 0.004, dur: 0.03, vol: 0.06, freq: 4200, q: 1.4 });
    tom(ctx, destino, { freq: nota(DO - 17), glide: nota(DO - 24), quando: t, dur: 0.07, vol: 0.07, ataque: 0.003, tipo: 'sine' });
    tom(ctx, destino, { freq: nota(DO + 7), quando: t + 0.09, dur: 0.1, vol: 0.045, ataque: 0.008, tipo: 'triangle' });
    tom(ctx, destino, { freq: nota(DO + 12), quando: t + 0.17, dur: 0.18, vol: 0.05, ataque: 0.008, tipo: 'triangle' });
  },

  /**
   * A buzina da limusine da Valentina: chique e sem pressa — dois "fom" largos e graves (um acorde de terça,
   * dó e mi, em dente-de-serra bem abafado com o seno uma oitava abaixo) e um terceiro mais comprido subindo para
   * o sol, como quem anuncia uma estrela.
   */
  buzinaDaLimusine: ({ ctx, destino, t }) => {
    for (const [atraso, graus, dur] of [[0, [0, 4], 0.16], [0.22, [0, 4], 0.16], [0.46, [4, 7], 0.42]] as const) {
      for (const grau of graus) {
        const f = nota(DO - 12 + grau);
        tom(ctx, destino, { freq: f, quando: t + atraso, dur, vol: 0.038, ataque: 0.02, tipo: 'sawtooth', abafo: 1100 });
        tom(ctx, destino, { freq: f / 2, quando: t + atraso, dur, vol: 0.03, ataque: 0.02, tipo: 'sine' });
      }
    }
  },

  fotoFlash: ({ ctx, destino, t }) => {
    tom(ctx, destino, { freq: 2400, glide: 5200, quando: t, dur: 0.35, vol: 0.018, ataque: 0.02, tipo: 'sine' });
    chiado(ctx, destino, { quando: t + 0.36, dur: 0.03, vol: 0.14, freq: 3200, q: 2.5 });
    tom(ctx, destino, { freq: 520, glide: 300, quando: t + 0.36, dur: 0.04, vol: 0.05, ataque: 0.002, tipo: 'square', abafo: 1800 });
    chiado(ctx, destino, { quando: t + 0.44, dur: 0.03, vol: 0.1, freq: 2600, q: 2.5 });
    tom(ctx, destino, { freq: 440, glide: 260, quando: t + 0.44, dur: 0.04, vol: 0.04, ataque: 0.002, tipo: 'square', abafo: 1600 });
  },

  /**
   * O OBTURADOR da sessão de fotos (a prova do Noel na boutique): sem o zumbido
   * de carregar do `fotoFlash` — é câmera de estúdio, foto atrás de foto. O
   * "clic-clac" da cortina e o motorzinho puxando o filme (o `n` muda o tom,
   * para a sequência não virar metrônomo).
   */
  // o painel de palhetas do aeroporto: a leva de plaquinhas batendo, três "tac" secos bem juntos
  palheta: ({ ctx, destino, t, n }) => {
    for (let i = 0; i < 3; i++) {
      const q = t + i * 0.021 + (n % 3) * 0.004;
      chiado(ctx, destino, { quando: q, dur: 0.03, vol: 0.085, freq: 2300 + ((n + i) % 3) * 420, q: 2.2 });
      tom(ctx, destino, { freq: 420 + ((n + i) % 2) * 60, quando: q, dur: 0.025, vol: 0.02, tipo: 'triangle' });
    }
  },
  obturador: ({ ctx, destino, t, n }) => {
    const k = n % 2 ? 0.92 : 1;
    chiado(ctx, destino, { quando: t, dur: 0.025, vol: 0.13, freq: 3400 * k, q: 2.5 });
    tom(ctx, destino, { freq: 560 * k, glide: 320, quando: t, dur: 0.035, vol: 0.05, ataque: 0.002, tipo: 'square', abafo: 1900 });
    chiado(ctx, destino, { quando: t + 0.07, dur: 0.025, vol: 0.1, freq: 2700 * k, q: 2.5 });
    tom(ctx, destino, { freq: 430 * k, glide: 250, quando: t + 0.07, dur: 0.035, vol: 0.04, ataque: 0.002, tipo: 'square', abafo: 1600 });
    // o motorzinho do avanço: um zumbido curto e grave subindo
    tom(ctx, destino, { freq: 170, glide: 240, quando: t + 0.13, dur: 0.16, vol: 0.022, ataque: 0.01, tipo: 'sawtooth', abafo: 900 });
    chiado(ctx, destino, { quando: t + 0.13, dur: 0.16, vol: 0.02, freq: 1400, q: 1.2 });
  },
};


