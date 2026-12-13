/** A pessoa está escrevendo num campo: atalhos de uma tecla não valem. */
export const digitando = (e: KeyboardEvent) =>
  e.target instanceof HTMLElement &&
  (e.target.isContentEditable || e.target.matches('input:not([type=range]), textarea, select'));
