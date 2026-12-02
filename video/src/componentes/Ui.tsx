// Peças de interface reaproveitadas nas cenas: cabeçalho da cena, painel de vidro, etiqueta e trecho animado.
import type {LucideIcon} from 'lucide-react';
import React, {CSSProperties} from 'react';
import {useCurrentFrame} from 'remotion';
import {cor} from '../tema';
import {mola, useFormato} from '../util';

/** Cabeçalho no alto da cena: etiqueta com ícone e número + título grande. */
export const Cabecalho: React.FC<{
  numero: string;
  Icone: LucideIcon;
  rotulo: string;
  corDestaque: string;
  children: React.ReactNode;
  saida?: number;
}> = ({numero, Icone, rotulo, corDestaque, children, saida = 0}) => {
  const frame = useCurrentFrame();
  const {fps, u, altura, vertical} = useFormato();
  const e = mola(frame, fps, 0, {damping: 16});
  return (
    <div style={{
      position: 'absolute', left: 0, right: 0, top: altura * (vertical ? 0.065 : 0.075), textAlign: 'center',
      opacity: e * (1 - saida), transform: `translateY(${(1 - e) * 30 * u - saida * 30 * u}px)`,
    }}>
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 12 * u, padding: `${10 * u}px ${22 * u}px`, borderRadius: 999,
        border: `1px solid ${corDestaque}55`, background: `${corDestaque}14`, color: corDestaque, fontSize: 26 * u, fontWeight: 700,
      }}>
        <Icone size={28 * u} color={corDestaque} strokeWidth={2} />
        {numero && <span style={{opacity: 0.7}}>{numero}</span>}
        {rotulo}
      </div>
      <div style={{
        fontSize: (vertical ? 76 : 70) * u, fontWeight: 800, letterSpacing: '-.035em', marginTop: 16 * u, lineHeight: 1.08,
      }}>{children}</div>
    </div>
  );
};

/** Painel de vidro, como os cartões da página inicial. */
export const painel = (u: number, extra: CSSProperties = {}): CSSProperties => ({
  position: 'absolute', boxSizing: 'border-box', borderRadius: 26 * u,
  background: 'linear-gradient(160deg, rgba(30,44,88,.62), rgba(14,22,48,.66))', border: `1px solid ${cor.linha}`,
  boxShadow: `0 ${34 * u}px ${80 * u}px -${24 * u}px rgba(0,0,0,.75), inset 0 1px 0 rgba(255,255,255,.05)`,
  ...extra,
});

/** Etiqueta arredondada colorida (status, classe do fornecedor). */
export const Etiqueta: React.FC<{texto: string; tom: string; tamanho?: number; style?: CSSProperties}> = ({texto, tom, tamanho = 24, style}) => {
  const {u} = useFormato();
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 8 * u, padding: `${6 * u}px ${16 * u}px`, borderRadius: 999,
      fontSize: tamanho * u, fontWeight: 700, color: tom, border: `1px solid ${tom}66`, background: `${tom}1f`, whiteSpace: 'nowrap',
      ...style,
    }}>
      <span style={{width: 10 * u, height: 10 * u, borderRadius: '50%', background: tom, boxShadow: `0 0 ${10 * u}px ${tom}`}} />
      {texto}
    </span>
  );
};

/** Legenda curta que explica o trecho da cena (ex.: "Reconhece as colunas"). */
export const Legenda: React.FC<{texto: string; topo: number; v: number}> = ({texto, topo, v}) => {
  const {u, vertical} = useFormato();
  return (
    <div style={{
      position: 'absolute', left: 0, right: 0, top: topo, textAlign: 'center', opacity: v,
      transform: `translateY(${(1 - v) * 16 * u}px)`, fontSize: (vertical ? 36 : 34) * u, fontWeight: 600, color: cor.sub,
    }}>{texto}</div>
  );
};

/** Estilo de entrada e saída de um trecho (sobe ao entrar, sobe e desfoca ao sair). */
export const estiloFase = (u: number, f: {v: number; e: number; s: number}): CSSProperties => ({
  opacity: f.v,
  transform: `translateY(${(1 - f.e) * 50 * u - f.s * 40 * u}px) scale(${0.96 + f.e * 0.04})`,
  filter: f.s > 0.01 ? `blur(${f.s * 10 * u}px)` : undefined,
});
