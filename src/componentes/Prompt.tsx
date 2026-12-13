import type { ComponentProps, ReactNode } from 'react';

export const Cursor = () => (
  <span
    aria-hidden
    className="ml-1.5 inline-block h-3.5 w-[7px] animate-piscar bg-ambar align-[-2px]"
  />
);

/** `renon@arquivo:~$ comando` */
export function Prompt({
  children,
  seta,
  cursor = false,
}: {
  children: ReactNode;
  seta?: string;
  cursor?: boolean;
}) {
  return (
    <>
      <span aria-hidden className="text-discreto">
        renon@arquivo:~$
      </span>{' '}
      <span className="text-tinta transition-colors group-hover:text-ambar">{children}</span>
      {seta && (
        <span aria-hidden className="text-ambar">
          {' '}
          {seta}
        </span>
      )}
      {cursor && <Cursor />}
    </>
  );
}

export function LinkPrompt({
  children,
  seta,
  cursor,
  className = '',
  ...props
}: ComponentProps<'a'> & { seta?: string; cursor?: boolean }) {
  return (
    <a {...props} className={`group pointer-events-auto inline-block text-[13px]/5 ${className}`}>
      <Prompt seta={seta} cursor={cursor}>
        {children}
      </Prompt>
    </a>
  );
}

export function Rotulo({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`text-rotulo tracking-[0.12em] text-ambar ${className}`}>{children}</div>;
}
