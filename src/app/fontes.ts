import { Instrument_Serif, JetBrains_Mono } from 'next/font/google';

// Baixadas no build e servidas por nós: o visitante não fala com o Google.
const serif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--fonte-serif',
});
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--fonte-mono' });

export const fontes = `${serif.variable} ${mono.variable}`;
