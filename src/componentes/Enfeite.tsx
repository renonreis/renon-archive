/**
 * Texto que é desenho: aparece na tela, mas não está na página. O CSS o escreve, então buscadores,
 * IAs e leitores de tela passam direto. Só pra cópia do que já está dito em outro lugar.
 */
export const Enfeite = ({ children, className = '' }: { children: string; className?: string }) => (
  <span
    aria-hidden
    data-texto={children}
    className={`whitespace-pre before:content-[attr(data-texto)] ${className}`}
  />
);
