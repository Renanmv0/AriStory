/**
 * O PEDIDO DO DIA (pedido do Renan, 2026-12-29: "Por enquanto, quem faz pedido são os 5 moradores, ou o Nemésio, ou o Aquino, ou o
 * Gravetinho, ou a Dona Tora, ou o seu Toco"): um morador por dia, uma coisinha simples, uma ficha para a roda.
 *
 * Aqui ficam os TEXTOS e as REGRAS, sem three e sem cena (o `scripts/pedidoDoDia.mjs` confere sozinho): quinze pedidos, três de
 * cada um. Os cinco se revezam, então cada um aparece uma vez a cada cinco dias, e o mesmo pedido só volta em quinze (e aí a coisa
 * perdida está noutro lugar). As falas são PROVISÓRIAS (minhas, até o Renan mandar as dele).
 */
export type Morador = 'toco' | 'tora' | 'gravetinho' | 'nemesio' | 'aquino';
export const MORADORES: readonly Morador[] = ['toco', 'nemesio', 'tora', 'aquino', 'gravetinho'];
export const DE_DENTRO: readonly Morador[] = ['nemesio', 'aquino'];
export const CHAMADO: Readonly<Record<Morador, string>> = { toco: 'o Seu Toco', tora: 'a Dona Tora', gravetinho: 'o Gravetinho', nemesio: 'o Nemésio', aquino: 'o Seu Aquino' };
/** "do Seu Toco", "pra Dona Tora" */
export const DO: Readonly<Record<Morador, string>> = { toco: 'do Seu Toco', tora: 'da Dona Tora', gravetinho: 'do Gravetinho', nemesio: 'do Nemésio', aquino: 'do Seu Aquino' };
export const PRO: Readonly<Record<Morador, string>> = { toco: 'pro Seu Toco', tora: 'pra Dona Tora', gravetinho: 'pro Gravetinho', nemesio: 'pro Nemésio', aquino: 'pro Seu Aquino' };

/** quem fala (`A` e `R` são os dois), o texto, e a pose de quem é da casa */
export type Linha = readonly [quem: 'A' | 'R' | Morador, texto: string, pose?: string];
export type Peca = 'oculos' | 'marmita' | 'cone' | 'colher' | 'lenco' | 'pao' | 'barco' | 'pedrinha' | 'monoculo' | 'memorando' | 'gravata' | 'folha';
export type Local = 'rede' | 'fogueira' | 'mirante' | 'prainha' | 'carpas' | 'ofuro' | 'fonte' | 'mural' | 'portico' | 'caisDoAlto' | 'poco';

interface Comum {
  id: string; de: Morador;
  /** o que está escrito no recado da caixinha (a dica do dia entra no fim) */
  recado: readonly string[]; assinatura: string;
  /** o pedido dito por ele (quem passa direto pela caixinha) */
  pede: readonly Linha[];
  /** a conversa de quando fica pronto: a ficha cai no fim dela */
  entrega: readonly Linha[];
}
/** achar UMA coisa: cada lugar possível traz a sua dica */
export interface Achar extends Comum { jeito: 'achar'; peca: Peca; nome: string; onde: ReadonlyArray<readonly [Local, string]>; achou: readonly Linha[] }
/** juntar TRÊS coisas espalhadas */
export interface Juntar extends Comum { jeito: 'juntar'; peca: Peca; nome: string; plural: string; onde: readonly Local[]; achou: readonly [Linha, Linha, Linha] }
/** levar uma coisa de um para o outro */
export interface Levar extends Comum { jeito: 'levar'; peca: Peca; nome: string; origem: Morador; destino: Morador; pega: readonly Linha[] }
/** o esconde-esconde do Gravetinho: quem se acha é ele */
export interface Esconde extends Comum { jeito: 'esconde'; onde: readonly Local[] }
/** o censo do Nemésio: olhar, contar e voltar com o número */
export interface Contar extends Comum { jeito: 'contar'; oQue: ReadonlyArray<{ id: 'carpas' | 'assentos' | 'chales'; pergunta: string; dica: string }>; errou: readonly Linha[] }
/** ir dar um recado a quem não sai do lugar (a Lurdes, a carpa da fonte) */
export interface Visitar extends Comum { jeito: 'visitar'; label: string; la: readonly Linha[] }
export type Pedido = Achar | Juntar | Levar | Esconde | Contar | Visitar;

export const PEDIDOS: Readonly<Record<Morador, readonly [Pedido, Pedido, Pedido]>> = {
  toco: [
    {
      id: 'oculos', de: 'toco', jeito: 'achar', peca: 'oculos', nome: 'os óculos', assinatura: 'Toco (o de capacete)',
      recado: ['Perdi os meus óculos.', 'Sem eles eu roo a árvore errada.'],
      onde: [['rede', 'Da última vez, eu tava deitado na rede.'], ['fogueira', 'Da última vez, eu tava esquentando o pé na fogueira.'], ['mirante', 'Da última vez, eu tava lá do outro lado, olhando o lago.']],
      pede: [['toco', 'Quem tá aí?'], ['A', 'É a gente, Seu Toco!'], ['toco', 'Ah. Sem os meus óculos, vocês são dois postes.'], ['R', 'Eu sou o poste mais bonito?'], ['toco', 'Me acha os óculos que eu te digo.', 'pensar']],
      achou: [['R', 'Achei! Tá roído na pontinha.'], ['A', 'Então é dele mesmo.']],
      entrega: [['A', 'Seu Toco, os seus óculos!'], ['toco', '…', 'pensar'], ['toco', 'Essa árvore é desse TAMANHO?'], ['R', 'O senhor não sabia?'], ['toco', 'Se eu soubesse, tinha começado por outra.', 'feliz']],
    },
    {
      id: 'marmita', de: 'toco', jeito: 'levar', peca: 'marmita', nome: 'a marmita', origem: 'tora', destino: 'toco', assinatura: 'Toco (com fome)',
      recado: ['Esqueci a marmita com a Tora.', 'Não posso sair daqui agora. A árvore tá QUASE.'],
      pede: [['toco', 'Vocês tão indo pra barragem?'], ['A', 'A gente pode ir.'], ['toco', 'A minha marmita ficou lá, com a Tora. Eu não posso largar a árvore. Tá quase.'], ['R', 'Tá quase desde março.'], ['toco', 'Por isso mesmo.', 'pensar']],
      pega: [['tora', 'Esqueceu a marmita de novo? Toma. Casca de bétula com casca de bétula.'], ['R', 'E o recheio?'], ['tora', 'Casca de bétula.', 'feliz']],
      entrega: [['A', 'Olha a marmita!'], ['toco', 'Opa. Deixa eu adivinhar…', 'pensar'], ['toco', 'BÉTULA! É hoje!', 'feliz'], ['R', 'Ela falou que é bétula todo dia.'], ['toco', 'E todo dia eu fico feliz. Isso se chama casamento.']],
    },
    {
      id: 'cones', de: 'toco', jeito: 'juntar', peca: 'cone', nome: 'o cone', plural: 'cones', assinatura: 'Toco (a obra parou)',
      recado: ['O vento levou os meus três cones.', 'Sem cone não é obra. É só um castor do lado de uma árvore.'],
      onde: ['mirante', 'fogueira', 'fonte', 'prainha', 'poco'],
      pede: [['toco', 'Para tudo. Obra embargada.'], ['A', 'O que foi?'], ['toco', 'O vento levou os meus três cones. Sem cone não é obra. É só um castor do lado de uma árvore.'], ['R', 'Quando você fala assim, é triste mesmo.']],
      achou: [['R', 'Um cone! Eu sempre quis um cone.'], ['A', 'Não põe na cabeça, Renan.'], ['R', 'Três. E eu só pus um na cabeça.']],
      entrega: [['A', 'Três cones, chefe!'], ['toco', 'Chefe. Gostei.', 'feliz'], ['R', 'O vento carrega cone desse tamanho?'], ['toco', 'Foi o vento ou foi o Gravetinho. Um dos dois tava rindo.', 'pensar']],
    },
  ],
  tora: [
    {
      id: 'colher', de: 'tora', jeito: 'achar', peca: 'colher', nome: 'a colher de pau', assinatura: 'Tora 🌼',
      recado: ['Sumiu a minha colher de pau, a de mexer o barro.', '(E o mingau. Eu lavo.)'],
      onde: [['prainha', 'Acho que deixei na prainha, secando.'], ['carpas', 'Eu parei pra ver as carpas de pano com ela na mão.'], ['ofuro', 'Fui molhar o pé no ofurô. Não conta pro Aquino.']],
      pede: [['tora', 'Meus amores, vocês não viram a minha colher de pau? A de mexer o barro.'], ['A', 'Barro se mexe com colher?'], ['tora', 'Barro e mingau. Eu lavo no meio.'], ['R', 'A gente acha a colher. O mingau não precisa.']],
      achou: [['A', 'Achei a colher! Tem barro.'], ['R', 'Ou mingau.']],
      entrega: [['tora', 'Minha colher! Eu já tava mexendo com o braço do Toco!', 'feliz'], ['toco', 'EU OUVI!'], ['tora', 'Senta aí que sai um mingau!'], ['R', 'A gente ACABOU de almoçar.'], ['A', 'Os dois. Muito.']],
    },
    {
      id: 'lencos', de: 'tora', jeito: 'juntar', peca: 'lenco', nome: 'o lenço', plural: 'lenços', assinatura: 'Tora 🌼',
      recado: ['O vento levou os meus três lenços do varal!', 'O de trabalhar, o de passear e o de ficar brava.'],
      onde: ['carpas', 'rede', 'ofuro', 'mural', 'fonte', 'portico'],
      pede: [['tora', 'Ai, o meu varal! O vento levou os três lenços!'], ['A', 'A gente procura! De que cor eles são?'], ['tora', 'O verde é de trabalhar, o amarelo é de passear e o vermelho é de ficar brava.'], ['R', 'Esse a gente devolve primeiro.']],
      achou: [['A', 'Um lenço! Tem cheirinho de sabão.'], ['R', 'Mais um. Esse vento tem bom gosto.'], ['A', 'Três! Cadê o vermelho? Ah, tá aqui. Cuidado.']],
      entrega: [['A', 'Os três lenços, Dona Tora!'], ['tora', 'O de trabalhar, o de passear… e o vermelho.'], ['toco', 'ELA PÔS O VERMELHO?!'], ['R', 'Ele começou a roer mais rápido.'], ['tora', 'Viu? Nem precisei pôr.', 'feliz']],
    },
    {
      id: 'pao-de-mel', de: 'tora', jeito: 'levar', peca: 'pao', nome: 'o pão de mel', origem: 'tora', destino: 'aquino', assinatura: 'Tora 🌼',
      recado: ['Fiz um pão de mel pro Seu Aquino. Ele anda trabalhando demais, coitado.', 'Vocês passam aqui, na barragem, e levam pra ele?'],
      pede: [['tora', 'Chegaram na hora! Vocês levam um pão de mel pro Seu Aquino?'], ['A', 'Leva! Quer dizer… a gente leva inteiro.'], ['tora', 'Ele vai dizer que não precisava. Não acreditem.']],
      pega: [['tora', 'Segura retinho, que o mel ainda tá quente.'], ['R', 'Leva você, Ari. Eu não confio em mim perto de pão de mel.']],
      entrega: [['A', 'A Dona Tora mandou um pão de mel pro senhor.'], ['aquino', 'Não precisava.', 'serio'], ['R', 'Ela falou que o senhor ia dizer isso.'], ['aquino', '…', 'pensar'], ['aquino', 'TEM FORMATO DE PEIXE!', 'animado'], ['nemesio', 'Doutor. A compostura.'], ['aquino', 'Eu não consigo comer isso. Ele está SORRINDO pra mim.', 'emocionado'], ['A', 'E agora?'], ['aquino', 'Moldura. Ah, e ela deixou uma ficha paga comigo. A Tora pensa em tudo.', 'mesa']],
    },
  ],
  gravetinho: [
    {
      id: 'barco', de: 'gravetinho', jeito: 'achar', peca: 'barco', nome: 'o barquinho', assinatura: 'GRAVETINHO (capitão)',
      recado: ['SOCORO!!!', 'O meu BARCO foi embora sem MIM.', 'Ele é de papel mas é muito CORAJOZO.'],
      onde: [['prainha', 'Eu vi ele indo pra PRAINHA.'], ['caisDoAlto', 'Eu vi ele lá em CIMA, no cais da cachoeira. Ele sobe!'], ['poco', 'Eu vi ele lá EMBAIXO, onde a gente sobe pulando.']],
      pede: [['gravetinho', 'EMERGÊNCIA! O meu barco foi embora sem mim!'], ['A', 'O que tá na sua cabeça?'], ['gravetinho', 'Esse é o CHAPÉU. O outro é o BARCO.'], ['R', 'São iguais.'], ['gravetinho', 'Fala baixo que eles ficam TRISTES.']],
      achou: [['A', 'Achei o barquinho! Ele encalhou.'], ['R', 'Tá molhado, mas tá de pé.']],
      entrega: [['gravetinho', 'ELE VOLTOU!', 'feliz'], ['A', 'Como ele se chama?'], ['gravetinho', 'Barco.'], ['R', 'Faz sentido.'], ['gravetinho', 'Ele tá todo molhado. Aposto que ele viu o MAR.']],
    },
    {
      id: 'pedrinhas', de: 'gravetinho', jeito: 'juntar', peca: 'pedrinha', nome: 'a pedra mágica', plural: 'pedras mágicas', assinatura: 'GRAVETINHO (colessionador)',
      recado: ['Eu perdi as minhas 3 pedras MAJICAS.', 'Uma BRILHA, uma é REDONDA e a outra é a MELHOR.'],
      onde: ['mural', 'carpas', 'prainha', 'portico', 'rede', 'poco'],
      pede: [['gravetinho', 'Eu perdi as minhas três pedras MÁGICAS!'], ['R', 'Como a gente sabe quais são?'], ['gravetinho', 'Uma brilha, uma é redonda e a outra é a MELHOR.'], ['A', 'Entendi tudo.']],
      achou: [['A', 'Essa brilha!'], ['R', 'Redondinha. É mágica, com certeza.'], ['A', 'E essa… é uma pedra.']],
      entrega: [['A', 'A que brilha, a redonda… e essa aqui.'], ['gravetinho', 'ESSA É A MELHOR!', 'feliz'], ['R', 'E o que ela faz?'], ['gravetinho', 'Nada.'], ['gravetinho', 'Ela é TÃO boa que nem precisa.']],
    },
    {
      id: 'esconde', de: 'gravetinho', jeito: 'esconde', assinatura: '(NINGUÉM escreveu isso)',
      recado: ['Eu tô ESCONDIDO e vocês NÃO vão me achar.', 'Dica: a minha folha NÃO tá aparecendo.'],
      onde: ['mural', 'ofuro', 'mirante', 'fogueira'],
      pede: [['gravetinho', 'Vamo brincar de esconde-esconde? Vocês contam até DEZ!'], ['A', 'Conta com a gente!'], ['gravetinho', 'Eu só sei até sete. Eu vou me esconder no resort TODO!'], ['R', 'Um… dois…'], ['gravetinho', 'ESPERA! Eu nem saí ainda!']],
      entrega: [['R', 'Ari. Tem uma folha andando ali.'], ['gravetinho', 'Eu não tô aqui.'], ['A', 'Achei!'], ['gravetinho', 'COMO?! Eu tava INVISÍVEL!'], ['R', 'A folha, Gravetinho.'], ['gravetinho', 'Essa folha é uma TRAIDORA.', 'feliz']],
    },
  ],
  nemesio: [
    {
      id: 'monoculo', de: 'nemesio', jeito: 'achar', peca: 'monoculo', nome: 'o monóculo', assinatura: 'Nemésio, secretário (e peixe)',
      recado: ['Informo, com pesar, que o meu monóculo caiu pela janela.', 'Sem ele, confundo o doutor Aquino com o sofá.'],
      onde: [['fonte', 'Testemunhas o viram rolando na direção da fonte.'], ['fogueira', 'Testemunhas o viram rolando na direção da fogueira.'], ['ofuro', 'Testemunhas o viram rolando na direção do ofurô.']],
      pede: [['nemesio', 'Quem está aí? O sofá se mexeu!'], ['aquino', 'Sou eu, Nemésio.', 'serio'], ['nemesio', 'O sofá FALOU!'], ['A', 'Cadê o seu monóculo?'], ['nemesio', 'Caiu pela janela. Uma tragédia administrativa.']],
      achou: [['R', 'Um monóculo de peixe. Olha o tamanho.'], ['A', 'Põe, Renan! Põe!']],
      entrega: [['A', 'Nemésio, o seu monóculo!'], ['nemesio', 'Que nitidez! Que cores! Que… quem é aquele urso?!'], ['aquino', 'Sou eu, Nemésio.', 'serio'], ['nemesio', 'O senhor é ENORME, doutor!'], ['aquino', 'Você trabalha aqui há nove anos.', 'pensar']],
    },
    {
      id: 'censo', de: 'nemesio', jeito: 'contar', assinatura: 'Nemésio, secretário (e peixe)',
      recado: ['Preciso fechar o relatório do mês e não posso sair para contar. Eu sou um peixe.'],
      oQue: [
        { id: 'carpas', pergunta: 'Quantas carpas de pano há no mastro, na beira do rio?', dica: 'as carpas de pano do mastro, na beira do rio' },
        { id: 'assentos', pergunta: 'Quantos troncos de sentar há em volta da fogueira?', dica: 'os troncos de sentar em volta da fogueira' },
        { id: 'chales', pergunta: 'Quantos chalezinhos há no condomínio? O VIP e esta casa não contam.', dica: 'os chalezinhos do condomínio, sem o VIP e a casa grande' },
      ],
      pede: [['nemesio', 'Que bom que chegaram! O relatório do mês está incompleto. Blub.'], ['R', 'Falta o quê?'], ['nemesio', 'Falta alguém com PERNAS.']],
      errou: [['nemesio', 'Hum. O relatório do mês passado discorda.'], ['A', 'A gente conta de novo!']],
      entrega: [['nemesio', 'Perfeito! Vou anotar imediatamente.'], ['nemesio', '… A tinta dissolveu.'], ['R', 'O senhor escreve embaixo d’água?'], ['nemesio', 'Há nove anos!'], ['A', 'E alguém já conseguiu ler um relatório?'], ['nemesio', 'Ninguém NUNCA reclamou!']],
    },
    {
      id: 'memorando', de: 'nemesio', jeito: 'levar', peca: 'memorando', nome: 'o memorando', origem: 'nemesio', destino: 'aquino', assinatura: 'Nemésio, secretário (e peixe)',
      recado: ['URGENTE. Preciso que entreguem um memorando ao doutor Aquino. Pessoalmente.', 'O assunto é delicado. Retirem comigo, no aquário.'],
      pede: [['nemesio', 'Preciso de dois mensageiros de confiança!'], ['A', 'É com a gente!']],
      pega: [['nemesio', 'Entreguem ao doutor Aquino. Em mãos. Ele fica… ali.'], ['R', 'Ali do lado?'], ['nemesio', 'Um metro e vinte. É longe para quem mora em sessenta litros.']],
      entrega: [['R', 'Memorando urgente do Nemésio.'], ['aquino', 'Ele está do meu lado.', 'serio'], ['nemesio', 'É o protocolo, doutor.'], ['aquino', '“Bom dia.”', 'pensar'], ['aquino', 'Só isso?', 'serio'], ['nemesio', 'Vire a folha, doutor.'], ['aquino', '“O senhor está muito elegante hoje.”', 'emocionado'], ['A', 'Eu vou chorar.'], ['aquino', 'Eu já estou.', 'emocionado']],
    },
  ],
  aquino: [
    {
      id: 'gravata', de: 'aquino', jeito: 'achar', peca: 'gravata', nome: 'a gravata', assinatura: 'Aquino, a Direção',
      recado: ['Perdi a minha gravata de peixinhos.', 'É a dos dias importantes. Todo dia em que eu uso ela fica importante.'],
      onde: [['carpas', 'Eu fui mostrar a gravata para as carpas de pano.'], ['rede', 'Eu testei a rede do condomínio. Por três horas. A trabalho.'], ['mirante', 'Eu fiz uma reunião do outro lado do rio, olhando o lago. Comigo mesmo.']],
      pede: [['aquino', 'Fechem a porta.', 'serio'], ['R', 'Aconteceu alguma coisa?'], ['aquino', 'Eu perdi a gravata de peixinhos.', 'pensar'], ['A', 'A gente acha!'], ['aquino', 'Discrição. Os peixes não podem saber.', 'serio'], ['nemesio', 'Eu já sei, doutor.']],
      achou: [['A', 'Achei a gravata! Olha os peixinhos!'], ['R', 'Ela dá em nós dois de cachecol.']],
      entrega: [['A', 'Seu Aquino, a gravata!'], ['aquino', 'A GRAVATA!', 'animado'], ['aquino', 'Hã. Obrigado. Podem deixar na mesa.', 'serio'], ['R', 'São quarenta peixinhos. Eu contei.'], ['aquino', 'Quarenta e um. O Gerson fica atrás do nó.', 'emocionado']],
    },
    {
      id: 'lurdes', de: 'aquino', jeito: 'visitar', label: 'Dar bom dia pra Lurdes', assinatura: 'Aquino, a Direção',
      recado: ['A carpa da fonte se chama Lurdes.', 'Se ninguém dá bom dia, ela passa a tarde cuspindo torto. Eu estou em reunião. Podem ir no meu lugar?'],
      pede: [['aquino', 'Eu tenho um assunto na fonte e não posso sair daqui.', 'serio'], ['A', 'Que assunto?'], ['aquino', 'Dar bom dia pra Lurdes. A carpa. Se ninguém fala com ela, ela cospe torto.', 'pensar'], ['R', 'Ela é de pedra.'], ['aquino', 'Por fora.', 'emocionado']],
      la: [['A', 'Bom dia, Lurdes! O Seu Aquino mandou um beijo.'], ['R', 'Eu me sinto um pouco…'], ['R', 'Ela cuspiu em mim.'], ['A', 'É carinho, Renan!']],
      entrega: [['aquino', 'E ela?', 'pensar'], ['R', 'Cuspiu em mim.'], ['aquino', 'No ombro ou no rosto?', 'encostar'], ['R', 'No rosto.'], ['aquino', 'ELA GOSTOU DE VOCÊ!', 'animado'], ['aquino', 'Em mim, só no ombro. Em nove anos.', 'emocionado']],
    },
    {
      id: 'folhas', de: 'aquino', jeito: 'juntar', peca: 'folha', nome: 'a folha do relatório', plural: 'folhas do relatório', assinatura: 'Aquino, a Direção',
      recado: ['O vento levou três folhas do meu relatório.', 'São gráficos importantes. Por favor, não olhem.'],
      onde: ['fonte', 'mirante', 'carpas', 'portico', 'fogueira', 'prainha'],
      pede: [['aquino', 'A janela estava aberta. Três folhas do relatório saíram por ela.', 'serio'], ['A', 'A gente busca!'], ['aquino', 'São gráficos. Muito chatos. Não precisam olhar.', 'pensar'], ['R', 'O senhor tá suando.'], ['aquino', 'Eu sou um urso de terno.', 'serio']],
      achou: [['A', 'Renan. Isso é um desenho de peixe.'], ['R', 'Esse tem chapéu.'], ['A', 'Esse é o Nemésio de SUPER-HERÓI!']],
      entrega: [['R', 'Os seus… gráficos.'], ['aquino', 'Vocês olharam.', 'serio'], ['A', 'A gente não viu o do Nemésio de capa.'], ['nemesio', 'Como disse?!'], ['aquino', 'É uma projeção. De crescimento.', 'pensar'], ['nemesio', 'Eu fico MUITO bem de capa.']],
    },
  ],
};

// ------------------------------------------------------------------ a escolha do dia

/** quantos dias desde 1970 (o dia do calendário de quem joga, `aaaa-mm-dd`) */
export function numeroDoDia(dia: string): number { const [a, m, d] = dia.split('-').map(Number); return Math.floor(Date.UTC(a, m - 1, d) / 864e5); }
/** um sorteio que é sempre o mesmo no mesmo dia */
export const sorteDoDia = (n: number, sal: number): number => { let h = Math.imul(n ^ 0x9e37, 2654435761) ^ Math.imul(sal + 1, 1597334677); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; };

export interface PedidoDeHoje { pedido: Pedido; /** a posição na lista inteira (vai no save) */ indice: number; /** onde estão as coisas de hoje */ locais: readonly Local[]; /** a frase que ajuda a achar */ dica: string; /** qual das perguntas do censo */ questao: number }
export const TODOS: readonly Pedido[] = MORADORES.flatMap((m) => PEDIDOS[m]);
const precisaDoDono = (p: Pedido): boolean => DE_DENTRO.includes(p.de) || (p.jeito === 'levar' && (DE_DENTRO.includes(p.origem) || DE_DENTRO.includes(p.destino)));

/** a vez de quem (sem conhecer o Seu Aquino, só os três castores pedem: os outros dois moram atrás daquela porta) */
export function indiceDoDia(n: number, conhecemODono: boolean): number {
  const volta = Math.floor(n / MORADORES.length); let m = MORADORES[n % MORADORES.length], i = volta % 3;
  if (!conhecemODono) { if (DE_DENTRO.includes(m)) m = (['toco', 'gravetinho', 'tora'] as const)[n % 3]; while (precisaDoDono(PEDIDOS[m][i])) i = (i + 1) % 3; }
  return MORADORES.indexOf(m) * 3 + i;
}
export function montarOPedido(n: number, indice: number): PedidoDeHoje {
  const pedido = TODOS[indice] ?? TODOS[0], nada = { pedido, indice, locais: [] as Local[], dica: '', questao: 0 };
  if (pedido.jeito === 'achar') { const [l, dica] = pedido.onde[Math.floor(sorteDoDia(n, 3) * pedido.onde.length)]; return { ...nada, locais: [l], dica }; }
  if (pedido.jeito === 'esconde') return { ...nada, locais: [pedido.onde[Math.floor(sorteDoDia(n, 3) * pedido.onde.length)]] };
  if (pedido.jeito === 'juntar') { const l = [...pedido.onde]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(sorteDoDia(n, 10 + i) * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return { ...nada, locais: l.slice(0, 3) }; }
  if (pedido.jeito === 'contar') { const questao = Math.floor(sorteDoDia(n, 5) * pedido.oQue.length); return { ...nada, questao, dica: pedido.oQue[questao].pergunta }; }
  return nada;
}
