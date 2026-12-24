import * as THREE from 'three';
import type { WorldBuilder } from '../../world/WorldBuilder';
import type { Caramelo } from '../../entities/bichos/aeroportinho/Caramelo';
import { FICHA_DA_BURRINHA, FICHAS_DAS_CABRITAS, QuatroPatas } from '../../entities/bichos/aeroportinho/QuatroPatas';
import { BirutaDeMeia, escadaDoAviao, type TorreDoCaramelo } from '../../world/aeroportinho/campo';
import type { Estacao } from '../../world/aeroportinho/estacao';
import { LUGARES as L, PARADO, PE_DA_ESCADA, PORTA_DO_AVIAO } from '../../world/aeroportinho/planta';
import { Taxi, TAXI } from '../../world/aeroportinho/taxi';
import { aviaoBebito } from '../../world/aeroporto/aviaoBebito';
import { mala } from '../../world/aeroporto/malas';
import { fundir } from '../../world/fundir';
import { AviaoNaEstrada } from '../aeroporto/avioesNaEstrada';
import type { CameraDePerto, Relogio } from '../aeroporto/ajudantes';
import { dePosto } from '../aeroporto/turmaDoSaguao';
import { MalasNaMao } from '../aeroporto/malasNaMao';
import { LA_NO_DESTINO, MALAS_DESPACHADAS } from '../ViagemDosBebitos';

export interface DoCampo { t: Relogio; cam: CameraDePerto; estacao: Estacao; torre: TorreDoCaramelo }
export interface Campo {
  caramelo: Caramelo; esteira: QuatroPatas; cabritas: QuatroPatas[]; biruta: BirutaDeMeia; taxi: Taxi; aviao: AviaoNaEstrada; escada: THREE.Group; malas: MalasNaMao;
  /** a roda da esteira anda? (a cena para quando alguém mexe nela) */
  roda: { anda: boolean; k: number };
  update(dt: number): void;
}

export function montarOCampo(w: WorldBuilder, d: DoCampo): Campo {
  const g = w.game; void d;
  // ---- o avião e a escada (só existem com os dois lá)
  const aviao = new AviaoNaEstrada(fundir(aviaoBebito(true, true))); w.root.add(aviao.sombra); w.add(aviao.group); Object.assign(aviao.pose, { x: PARADO.x, y: 0, z: PARADO.z, giro: 0, nariz: 0, tomba: 0, v: 0 }); aviao.motor = 0;
  const escada = escadaDoAviao(); w.add(w.place(escada, PORTA_DO_AVIAO.x, 0, PORTA_DO_AVIAO.z)); w.blockBox((PORTA_DO_AVIAO.x + PE_DA_ESCADA.x) / 2 - 0.2, PE_DA_ESCADA.z, (PE_DA_ESCADA.x - PORTA_DO_AVIAO.x) / 2 - 0.2, 0.8);
  // ---- a esteira (a burrinha com as malas nos cestos)
  const E = L.esteira, tudo = { minX: -16, maxX: -4, minZ: -6, maxZ: 8 }, esteira = new QuatroPatas(tudo, FICHA_DA_BURRINHA); w.add(esteira.group); esteira.entrarEmServico(); const roda = { anda: true, k: 0.6 };
  const nosCestos = (['ari', 'renan'] as const).map((q, i) => { const m = fundir(mala(q)); m.scale.setScalar(0.62); m.position.set(0, 0.02, 0); m.rotation.set(-0.12, i ? -0.2 : 0.2, i ? -0.1 : 0.1); esteira.cestos[i].add(m); return m; });
  // ---- as cabritas
  const pasto = { minX: L.pasto.x0, maxX: L.pasto.x1, minZ: L.pasto.z0, maxZ: L.pasto.z1 }, cabritas = FICHAS_DAS_CABRITAS.map((f) => { const c = new QuatroPatas(pasto, f); w.add(c.group); c.aoSoar = () => g.som('balido'); return c; });
  const biruta = new BirutaDeMeia(); w.add(w.place(biruta.group, L.biruta.x, 0, L.biruta.z)); w.blockCircle(L.biruta.x, L.biruta.z, 0.34);
  // ---- o táxi
  const taxi = new Taxi(); w.add(w.place(taxi.group, L.taxi.x, 0, L.taxi.z, L.taxi.giro)); w.blockBox(L.taxi.x, L.taxi.z, 2.3, 0.95); void TAXI;
  const caramelo = dePosto<Caramelo>(w, 'caramelo', L.malas.x, L.malas.z, 0.35); caramelo.vestir('malas', true);
  const malas = new MalasNaMao(w);
  let u = 0;
  return {
    caramelo, esteira, cabritas, biruta, taxi, aviao, escada, malas, roda,
    update(dt) {
      u += dt; biruta.update(dt); taxi.update(dt, 0); for (const c of cabritas) { c.update(dt); if (c.tarefa !== 'alerta') c.tarefa = c.estado === 'andando' ? 'solto' : 'pastar'; }
      if (roda.anda) { roda.k += dt * 0.42 / E.r; const a = roda.k; esteira.seguir(E.x + Math.sin(a + 0.35) * E.r, E.z + Math.cos(a + 0.35) * E.r, 0.5); } esteira.update(dt);
      const la = g.flag(LA_NO_DESTINO); aviao.group.visible = la; escada.visible = la; aviao.update(dt, 1); for (const m of nosCestos) m.visible = g.flag(MALAS_DESPACHADAS);
      void u;
    },
  };
}
