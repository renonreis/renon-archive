import { movimentoReduzido } from '@/lib/navegador';
import { site } from '@/store/site';

/** Volta ao topo como numa primeira visita, com o boot. Sem movimento, só volta. */
export function reiniciar() {
  site.definir({ comandos: false });
  // No quadro seguinte: a mesma tecla que pediu o reboot pularia a abertura.
  requestAnimationFrame(() => {
    history.replaceState(history.state, '', location.pathname + location.search);
    scrollTo({ top: 0, behavior: 'instant' });
    if (!movimentoReduzido()) document.documentElement.dataset.boot = 'inicio';
    site.definir((s) => ({
      boots: s.boots + 1,
      dev: false,
      wasted: false,
      projeto: null,
      tecFoco: null,
      tecFixa: null,
      opcaoCanal: null,
    }));
  });
}
