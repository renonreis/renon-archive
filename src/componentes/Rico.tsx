import { Fragment } from 'react';

/** Textos do conteúdo: `*âmbar itálico*` e `**destaque**`. */
export function Rico({ children, forte = 'text-tinta' }: { children: string; forte?: string }) {
  return children.split(/(\*\*.+?\*\*|\*.+?\*)/g).map((parte, i) => {
    if (parte.startsWith('**'))
      return (
        <b key={i} className={`font-normal ${forte}`}>
          {parte.slice(2, -2)}
        </b>
      );
    if (parte.startsWith('*') && parte.length > 1)
      return (
        <em key={i} className="text-ambar">
          {parte.slice(1, -1)}
        </em>
      );
    return <Fragment key={i}>{parte}</Fragment>;
  });
}
