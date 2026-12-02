// Cena 1: "Sua planilha de estoque é assim?" Uma planilha bagunçada que vai se desalinhando,
// com os problemas piscando em sequência. No fim, as células são sugadas para o centro.
import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Palavras} from '../componentes/Texto';
import {cor} from '../tema';
import {entre, limitar, mola, pulso, useFormato} from '../util';

export const DURACAO_CENA_01 = 270;

const COLUNAS = [
  {titulo: 'Produto', largura: 330},
  {titulo: 'Qtd', largura: 130},
  {titulo: 'Preço', largura: 210},
  {titulo: 'Fornecedor', largura: 320},
  {titulo: 'Data', largura: 180},
];
const LINHAS = [
  ['iPhone 15 128GB', '12 un', 'R$ 1.299,90', 'FORNECEDOR B LTDA', '03/11/26'],
  ['Fone JBL Tune', '8', '349.9', 'Forn. B', '2026-11-03'],
  ['Carregador USB-C', '  25 ', 'R$49,90', 'fornecedor b', '3 nov 2026'],
  ['TOTAL', '45', '', '', ''],
  ['Smartwatch X2', '5 unid.', '899,00', 'Forn B.', '11/03/2026'],
  ['Capa iPhone 15', '40', 'R$ 39,9', 'B LTDA', '03-11-26'],
];

// Cada problema: quando acende, quais células destaca e a legenda
const PROBLEMAS = [
  {inicio: 72, fim: 132, legenda: '3 jeitos de escrever o preço', celulas: [[0, 2], [1, 2], [4, 2]]},
  {inicio: 136, fim: 198, legenda: '5 nomes para o mesmo fornecedor', celulas: [[0, 3], [1, 3], [2, 3], [4, 3], [5, 3]]},
  {inicio: 202, fim: 246, legenda: 'Linha de TOTAL no meio dos dados', celulas: [[3, 0], [3, 1], [3, 2], [3, 3], [3, 4]]},
];

const ALTURA_CABECALHO = 64, ALTURA_LINHA = 72;
const LARGURA_TABELA = COLUNAS.reduce((s, c) => s + c.largura, 0);
const ALTURA_TABELA = ALTURA_CABECALHO + LINHAS.length * ALTURA_LINHA;
const SUCCAO = 244;   // quadro em que as células começam a ser sugadas

export const Cena01Problema: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, u, largura, altura, vertical} = useFormato();

  const escala = Math.min(1, (largura - 90 * u) / (LARGURA_TABELA * u));
  const bagunca = entre(frame, 30, SUCCAO, 0, 1, (x) => x);
  const succao = entre(frame, SUCCAO, DURACAO_CENA_01 - 4, 0, 1, (x) => x * x * x);

  // Tremida digital no começo de cada problema
  const glitch = PROBLEMAS.some((p) => frame >= p.inicio && frame < p.inicio + 9);
  const gx = glitch ? (random(`gx${frame}`) - 0.5) * 22 * u : 0;
  const gy = glitch ? (random(`gy${frame}`) - 0.5) * 8 * u : 0;
  const separacao = glitch ? 3 * u : 0;

  const destaque = (l: number, c: number) =>
    Math.max(0, ...PROBLEMAS.map((p) => (p.celulas.some(([a, b]) => a === l && b === c)
      ? pulso(frame, fps, p.inicio + p.celulas.findIndex(([a, b]) => a === l && b === c) * 3, p.fim, {damping: 12}) : 0)));

  const centroX = (LARGURA_TABELA * u) / 2, centroY = (ALTURA_TABELA * u) / 2;
  const celula = (l: number, c: number, texto: string, cabecalho = false) => {
    const x = COLUNAS.slice(0, c).reduce((s, k) => s + k.largura, 0) * u;
    const y = (cabecalho ? 0 : ALTURA_CABECALHO + l * ALTURA_LINHA) * u;
    const w = COLUNAS[c].largura * u, h = (cabecalho ? ALTURA_CABECALHO : ALTURA_LINHA) * u;
    const d = cabecalho ? 0 : destaque(l, c);
    const semente = `${l}-${c}`;
    // As células se desalinham aos poucos
    const ox = cabecalho ? 0 : (random(`ox${semente}`) - 0.5) * 34 * u * bagunca;
    const oy = cabecalho ? 0 : (random(`oy${semente}`) - 0.5) * 14 * u * bagunca;
    const rot = cabecalho ? 0 : (random(`r${semente}`) - 0.5) * 7 * bagunca;
    // Sucção: cada célula vai para o centro da tabela, com um atraso próprio
    const atraso = random(`s${semente}`) * 0.35;
    const s = limitar((succao - atraso) / (1 - atraso));
    const sx = (centroX - (x + w / 2)) * s, sy = (centroY - (y + h / 2)) * s;
    return (
      <div key={`${cabecalho ? 'h' : l}-${c}`} style={{
        position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center',
        padding: `0 ${18 * u}px`, boxSizing: 'border-box', whiteSpace: 'pre', overflow: 'hidden',
        fontSize: (cabecalho ? 24 : 27) * u, fontWeight: cabecalho ? 700 : (l === 3 ? 800 : 500),
        color: d > 0.05 ? '#ffd5db' : cabecalho ? cor.sub : cor.texto, letterSpacing: cabecalho ? '.04em' : 0,
        textTransform: cabecalho ? 'uppercase' : 'none',
        background: d > 0 ? `rgba(255,122,138,${0.2 * d})` : 'transparent',
        outline: d > 0.02 ? `${2 * u}px solid rgba(255,122,138,${d})` : 'none', outlineOffset: -2 * u,
        borderRadius: 10 * u, boxShadow: d > 0.02 ? `0 0 ${30 * u * d}px rgba(255,90,110,${0.45 * d})` : 'none',
        transform: `translate(${ox + sx}px, ${oy + sy}px) rotate(${rot + s * 180}deg) scale(${(1 + d * 0.07) * (1 - s)})`,
        opacity: 1 - s * 0.6, zIndex: d > 0 ? 2 : 1,
      }}>{texto}</div>
    );
  };

  // Linhas entram caindo, uma a uma
  const entradaLinha = (l: number) => mola(frame, fps, 14 + l * 5, {damping: 13, stiffness: 110});

  const giroY = (vertical ? -6 : -11) + Math.sin(frame / 38) * 3;
  const giroX = 10 + Math.cos(frame / 45) * 2;
  const tituloSai = entre(frame, SUCCAO - 6, SUCCAO + 14);

  return (
    <AbsoluteFill>
      <Palavras
        linhas={vertical
          ? [{texto: 'Sua planilha de'}, {texto: 'estoque é assim?'}]
          : [{texto: 'Sua planilha de estoque é assim?'}]}
        inicio={2}
        style={{
          position: 'absolute', top: vertical ? altura * 0.13 : altura * 0.08, width: '100%', textAlign: 'center',
          fontSize: (vertical ? 92 : 84) * u, fontWeight: 800, letterSpacing: '-.035em', lineHeight: 1.06,
          opacity: 1 - tituloSai, transform: `translateY(${-tituloSai * 40 * u}px)`,
        }}
      />

      <div style={{
        position: 'absolute', left: '50%', top: vertical ? '50%' : '54%', width: LARGURA_TABELA * u, height: ALTURA_TABELA * u,
        transform: `translate(-50%, -50%) translate(${gx}px, ${gy}px) scale(${escala}) perspective(${1800 * u}px) rotateX(${giroX}deg) rotateY(${giroY}deg)`,
        filter: separacao ? `drop-shadow(${separacao}px 0 0 rgba(255,60,90,.75)) drop-shadow(${-separacao}px 0 0 rgba(60,200,255,.75))` : 'none',
      }}>
        {/* Moldura de vidro da planilha */}
        <div style={{
          position: 'absolute', inset: -18 * u, borderRadius: 24 * u, background: cor.vidro, border: `1px solid ${cor.linha}`,
          boxShadow: `0 ${50 * u}px ${110 * u}px -${20 * u}px rgba(0,0,0,.75)`, opacity: mola(frame, fps, 6) * (1 - succao),
        }} />
        {COLUNAS.map((c, i) => celula(-1, i, c.titulo, true))}
        {LINHAS.map((linha, l) => {
          const p = entradaLinha(l);
          return (
            <div key={l} style={{
              position: 'absolute', inset: 0, opacity: p,
              transform: `translateY(${(1 - p) * 90 * u}px) rotate(${(1 - p) * (random(`e${l}`) - 0.5) * 10}deg)`,
            }}>
              {/* Linha divisória */}
              <div style={{
                position: 'absolute', left: 0, right: 0, top: (ALTURA_CABECALHO + l * ALTURA_LINHA) * u, height: 1,
                background: cor.linha, opacity: 1 - succao,
              }} />
              {linha.map((texto, c) => celula(l, c, texto))}
            </div>
          );
        })}
      </div>

      {/* Legenda do problema da vez */}
      {PROBLEMAS.map((p) => {
        const v = pulso(frame, fps, p.inicio + 4, p.fim + 4, {damping: 15, stiffness: 150});
        if (v < 0.01) return null;
        return (
          <div key={p.inicio} style={{
            position: 'absolute', left: '50%', top: vertical ? altura * 0.77 : altura * 0.9,
            transform: `translate(-50%, -50%) translateY(${(1 - v) * 30 * u}px) scale(${0.9 + v * 0.1})`, opacity: v,
            padding: `${16 * u}px ${30 * u}px`, borderRadius: 999, whiteSpace: 'nowrap',
            border: `1px solid rgba(255,122,138,.5)`, background: 'rgba(120,20,40,.35)', color: '#ffd5db',
            fontSize: (vertical ? 40 : 36) * u, fontWeight: 700, letterSpacing: '-.01em',
            boxShadow: `0 0 ${40 * u}px rgba(255,90,110,.25)`,
          }}>{p.legenda}</div>
        );
      })}

      {/* Clarão no fim da sucção */}
      <AbsoluteFill style={{
        background: `radial-gradient(circle at 50% ${vertical ? 50 : 54}%, rgba(200,220,255,${entre(frame, DURACAO_CENA_01 - 14, DURACAO_CENA_01, 0, 0.9)}) 0%, transparent ${entre(frame, DURACAO_CENA_01 - 14, DURACAO_CENA_01, 0, 45)}%)`,
      }} />
    </AbsoluteFill>
  );
};
