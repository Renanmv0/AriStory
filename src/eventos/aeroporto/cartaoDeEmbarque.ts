import { PALETTE as P } from '../../palette';
import type { MemoriaPintada } from '../../world/memoriasData';
import { hex } from '../../world/moveisDaBoutique';
import { NOME_DO_RESORT, RESORT } from '../../world/chales/nome';
import { logoDaWMB } from '../../world/aeroporto/checkin';
import { escrever, letra, pictograma } from '../../world/aeroporto/texturasDoAeroporto';

/** OS CARTÕES DE EMBARQUE dos dois, um em cima do outro, com o canhoto picotado (abre no painel de carta); `sabem`: os dois já viram o destino */
export function cartaoDeEmbarque(naJanela = true, sabem = false): MemoriaPintada {
  return {
    id: 'cartao-de-embarque', titulo: 'Cartões de embarque', lugar: 'WMB Airlines', legenda: sabem ? `Destino: ${NOME_DO_RESORT}.` : 'O destino a gente preenche depois.', proporcao: 1.32,
    pintar(ctx, w, h) {
      ctx.fillStyle = '#dfe9ec'; ctx.fillRect(0, 0, w, h);
      const um = (y: number, giro: number, nome: string, assento: string, cor: string): void => {
        const cw = w * 0.92, ch = h * 0.44, u = ch / 100;
        ctx.save(); ctx.translate(w / 2, y); ctx.rotate(giro); ctx.translate(-cw / 2, -ch / 2);
        ctx.shadowColor = 'rgba(30,50,60,0.28)'; ctx.shadowBlur = 5 * u; ctx.shadowOffsetY = 2 * u; ctx.fillStyle = '#fffdf6'; ctx.beginPath(); ctx.roundRect(0, 0, cw, ch, 5 * u); ctx.fill(); ctx.shadowColor = 'transparent';
        ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, cw, ch, 5 * u); ctx.clip(); ctx.fillStyle = cor; ctx.fillRect(0, 0, cw, 21 * u); ctx.restore();
        logoDaWMB(ctx, 6 * u, 4 * u, 13 * u, '#ffffff', hex(P.aeroPlaca));
        const rot = (t: string, v: string, x: number, yy: number, t2: number, larg: number): void => { ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#7a8b94'; ctx.font = letra(5.4 * u, 700); ctx.fillText(t, x * u, yy * u); ctx.fillStyle = '#22303a'; escrever(ctx, v, x * u, (yy + t2 * 0.86) * u, t2 * u, larg * u, 900); };
        rot('PASSAGEIRO', nome, 7, 28, 12, 78); rot('DE', 'GRU', 7, 49, 16, 40); rot('PARA', sabem ? RESORT.codigo : '???', 66, 49, 16, 40);
        ctx.save(); ctx.translate(50 * u, 63 * u); pictograma(ctx, 'decolagem', -7 * u, -8 * u, 14 * u, cor, '#fffdf6'); ctx.restore();
        rot('VOO', 'A+R 1212', 7, 77, 9, 40); rot('PORTÃO', '♥', 52, 77, 10, 20); rot('ASSENTO', assento, 76, 77, 11, 26);
        const corte = cw - 52 * u; ctx.strokeStyle = '#b8c4ca'; ctx.lineWidth = u; ctx.setLineDash([3 * u, 2.4 * u]); ctx.beginPath(); ctx.moveTo(corte, 0); ctx.lineTo(corte, ch); ctx.stroke(); ctx.setLineDash([]);
        const cx = corte / u + 6; rot('NOME', nome, cx, 28, 8.5, 42); rot('ASSENTO', assento, cx, 45, 12, 40);
        for (let i = 0, x = cx * u; i < 26; i++) { const l = ((i * 7) % 4 + 1) * 0.42 * u; ctx.fillStyle = '#22303a'; ctx.fillRect(x, 66 * u, l, 26 * u); x += l + ((i * 5) % 3 + 1) * 0.42 * u; }
        ctx.restore();
      };
      um(h * 0.27, -0.022, 'ARI', naJanela ? '12A' : '12C', hex(P.aeroCoral));
      um(h * 0.73, 0.016, 'RENAN', '12B', hex(P.aeroMarca));
    },
  };
}
