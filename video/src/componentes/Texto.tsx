// Textos animados: palavras que entram uma a uma e texto com o gradiente da página inicial.
import React, {CSSProperties} from 'react';
import {useCurrentFrame} from 'remotion';
import {gradienteTexto} from '../tema';
import {mola, useFormato} from '../util';

/** Texto com o gradiente azul → roxo → verde-água, com o brilho correndo. */
export const Gradiente: React.FC<{children: React.ReactNode; style?: CSSProperties}> = ({children, style}) => {
  const frame = useCurrentFrame();
  return (
    <span style={{
      backgroundImage: gradienteTexto, backgroundSize: '200% auto', backgroundPosition: `${(frame * 1.2) % 200}% center`,
      WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', ...style,
    }}>{children}</span>
  );
};

type Linha = {texto: string; gradiente?: boolean};

/** Linhas de título em que cada palavra sobe, ganha nitidez e aparece em sequência (`passo` quadros entre elas). */
export const Palavras: React.FC<{
  linhas: Linha[];
  inicio: number;
  passo?: number;
  style?: CSSProperties;
}> = ({linhas, inicio, passo = 4, style}) => {
  const frame = useCurrentFrame();
  const {fps, u} = useFormato();
  let n = 0;
  return (
    <div style={style}>
      {linhas.map((linha, i) => (
        <div key={i} style={{whiteSpace: 'nowrap'}}>
          {linha.texto.split(' ').map((palavra, j) => {
            const p = mola(frame, fps, inicio + n++ * passo, {damping: 16, stiffness: 140});
            const estilo: CSSProperties = {
              display: 'inline-block', marginRight: '0.24em', opacity: p,
              transform: `translateY(${(1 - p) * 60 * u}px) scale(${0.92 + p * 0.08})`, filter: `blur(${(1 - p) * 10 * u}px)`,
            };
            return linha.gradiente
              ? <span key={j} style={estilo}><Gradiente>{palavra}</Gradiente></span>
              : <span key={j} style={estilo}>{palavra}</span>;
          })}
        </div>
      ))}
    </div>
  );
};
