import { createContext, useContext } from 'react';
import { Play } from 'lucide-react';

/** Nome e logo do produto (14/12: a /dentista é o Insta Odonto; as outras páginas seguem Modo Editor). */
export const Marca = createContext<{ nome: string; logo?: string; icone?: string }>({ nome: 'Modo Editor' });
/** Ícone do produto: o do Insta Odonto (imagem) ou o play do Modo Editor. */
export function IconeMarca({ className = 'brand-icon' }: { className?: string }) {
  const m = useContext(Marca);
  return m.icone ? <img className={`${className} marca-icone`} src={m.icone} alt="" aria-hidden="true" /> : <span className={className} aria-hidden="true"><Play /><span className="brand-dot" /></span>;
}
