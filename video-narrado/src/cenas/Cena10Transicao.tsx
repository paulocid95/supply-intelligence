// Cena 10: abre a parte 2. Linhas de grade de planilha se desenham pela tela e o título
// "Como enviar a sua planilha" aparece no centro.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Palavras} from '../componentes/Texto';
import {cor} from '../tema';
import {entre, mola, useFormato} from '../util';

export const DURACAO_CENA_10 = 150;

export const Cena10Transicao: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, u, largura, altura, vertical} = useFormato();
  const saida = entre(frame, DURACAO_CENA_10 - 16, DURACAO_CENA_10);
  const passo = 120 * u;
  const horizontais = Math.ceil(altura / passo), verticais = Math.ceil(largura / passo);
  const etiqueta = mola(frame, fps, 4, {damping: 15});

  return (
    <AbsoluteFill style={{opacity: 1 - saida}}>
      {/* Grade de planilha que se desenha e some */}
      <svg width={largura} height={altura} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: horizontais}, (_, i) => {
          const p = entre(frame, i * 1.5, 30 + i * 1.5);
          return <line key={`h${i}`} x1={0} x2={largura * p} y1={i * passo} y2={i * passo} stroke="rgba(127,182,255,.12)" strokeWidth={1.5 * u} />;
        })}
        {Array.from({length: verticais}, (_, i) => {
          const p = entre(frame, 6 + i * 1.2, 36 + i * 1.2);
          return <line key={`v${i}`} x1={i * passo} x2={i * passo} y1={0} y2={altura * p} stroke="rgba(127,182,255,.12)" strokeWidth={1.5 * u} />;
        })}
      </svg>
      {/* Vinheta para o título se destacar da grade */}
      <AbsoluteFill style={{background: `radial-gradient(ellipse at center, ${cor.fundo} 25%, transparent 70%)`}} />

      <div style={{position: 'absolute', left: 0, right: 0, top: '50%', transform: 'translateY(-50%)', textAlign: 'center'}}>
        <div style={{display: 'inline-block', padding: `${10 * u}px ${26 * u}px`, borderRadius: 999, border: `1px solid ${cor.linha}`,
          background: 'rgba(57,135,229,.08)', color: '#9cc4ff', fontSize: 28 * u, fontWeight: 600, opacity: etiqueta,
          transform: `translateY(${(1 - etiqueta) * 20 * u}px)`, marginBottom: 24 * u}}>
          Parte 2
        </div>
        <Palavras
          inicio={10}
          passo={5}
          linhas={vertical
            ? [{texto: 'Agora, veja'}, {texto: 'como enviar'}, {texto: 'a sua planilha', gradiente: true}]
            : [{texto: 'Agora, veja como enviar'}, {texto: 'a sua planilha', gradiente: true}]}
          style={{fontSize: (vertical ? 112 : 110) * u, fontWeight: 800, letterSpacing: '-.04em', lineHeight: 1.05}}
        />
      </div>
    </AbsoluteFill>
  );
};
