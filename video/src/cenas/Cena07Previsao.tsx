// Cena 7: previsão de demanda. O histórico de vendas se desenha, quatro modelos "correm" pelo futuro,
// vence o de menor erro, a faixa de incerteza se abre e aparece quando o produto acaba e quanto comprar.
import {Hourglass, ShoppingCart, TrendingUp, Trophy} from 'lucide-react';
import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Gradiente} from '../componentes/Texto';
import {Cabecalho, Etiqueta, painel} from '../componentes/Ui';
import {cor} from '../tema';
import {entre, mola, useFormato} from '../util';

export const DURACAO_CENA_07 = 450;

// Trechos (quadros): histórico, corrida dos modelos, vencedor, quando acaba
const T = {historico: 20, corrida: 102, vencedor: 185, acaba: 240};

const DIAS_HIST = 42, DIAS_PREV = 21, Y_MAX = 46;
const onda = (d: number) => Math.sin((2 * Math.PI * d) / 7);
const HIST = Array.from({length: DIAS_HIST}, (_, d) => 22 + 8 * onda(d) + (random(`h${d}`) - 0.5) * 9);
const MODELOS = [
  {nome: 'Holt-Winters', erro: '12%', tom: cor.verde, valor: (j: number) => 23 + 8 * onda(DIAS_HIST + j) * (1 - j * 0.01)},
  {nome: 'Croston', erro: '19%', tom: cor.amarelo, valor: (j: number) => 21 + (random(`c${j}`) - 0.5) * 2},
  {nome: 'Média móvel', erro: '17%', tom: cor.lilas, valor: (j: number) => 22 + 4.5 * onda(DIAS_HIST + j)},
  {nome: 'Ingênuo sazonal', erro: '24%', tom: '#6ec8ff', valor: (j: number) => HIST[DIAS_HIST - 7 + (j % 7)]},
];
const DIA_ACABA = 5;

export const Cena07Previsao: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, u, largura, altura, vertical} = useFormato();
  const saida = entre(frame, DURACAO_CENA_07 - 16, DURACAO_CENA_07);

  // ---------- Painel do gráfico ----------
  const pW = (vertical ? 960 : 1480) * u, pH = (vertical ? 1000 : 620) * u;
  const pX = (largura - pW) / 2, pY = altura * (vertical ? 0.24 : 0.27);
  const legW = vertical ? 0 : 400 * u;
  const gX = 50 * u, gY = 120 * u, gW = pW - legW - 90 * u, gH = pH - (vertical ? 470 : 190) * u;
  const x = (d: number) => gX + (d / (DIAS_HIST + DIAS_PREV - 1)) * gW;
  const y = (v: number) => gY + gH - (v / Y_MAX) * gH;
  const caminho = (pts: [number, number][]) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)},${b.toFixed(1)}`).join(' ');

  const pHist = caminho(HIST.map((v, d) => [x(d), y(v)]));
  const desenhoHist = entre(frame, T.historico, T.historico + 60, 0, 1, (t) => t);
  const vencedor = mola(frame, fps, T.vencedor, {damping: 14});
  const faixa = mola(frame, fps, T.acaba - 10, {damping: 16});
  const acaba = mola(frame, fps, T.acaba + 30, {damping: 12, stiffness: 140});
  const compra = mola(frame, fps, T.acaba + 70, {damping: 12, stiffness: 140});
  const entraPainel = mola(frame, fps, 6, {damping: 15});

  const futuro = (f: (j: number) => number): [number, number][] =>
    [[x(DIAS_HIST - 1), y(HIST[DIAS_HIST - 1])], ...Array.from({length: DIAS_PREV}, (_, j) => [x(DIAS_HIST + j), y(f(j))] as [number, number])];
  const largura90 = (j: number) => (2.5 + j * 0.45) * faixa;
  const faixaPts = [
    ...Array.from({length: DIAS_PREV}, (_, j) => `${x(DIAS_HIST + j)},${y(MODELOS[0].valor(j) + largura90(j))}`),
    ...Array.from({length: DIAS_PREV}, (_, j) => DIAS_PREV - 1 - j).map((j) => `${x(DIAS_HIST + j)},${y(MODELOS[0].valor(j) - largura90(j))}`),
  ].join(' ');

  return (
    <AbsoluteFill style={{opacity: 1 - saida}}>
      <Cabecalho numero="04" Icone={TrendingUp} rotulo="Previsão de demanda" corDestaque="#6ec8ff">
        {vertical ? <>Saiba quando cada<br /><Gradiente>produto acaba</Gradiente></> : <>Saiba quando cada <Gradiente>produto acaba</Gradiente></>}
      </Cabecalho>

      <div style={{...painel(u, {left: pX, top: pY, width: pW, height: pH}), opacity: entraPainel,
        transform: `translateY(${(1 - entraPainel) * 60 * u}px) scale(${0.95 + entraPainel * 0.05})`}}>
        <div style={{position: 'absolute', left: 50 * u, top: 40 * u, display: 'flex', alignItems: 'center', gap: 16 * u}}>
          <span style={{fontSize: 32 * u, fontWeight: 700}}>iPhone 15 128GB</span>
          <span style={{fontSize: 26 * u, color: cor.sub}}>vendas por dia</span>
        </div>

        <svg width={pW} height={pH} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          {/* Grade */}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <line key={t} x1={gX} x2={gX + gW} y1={gY + gH * t} y2={gY + gH * t} stroke="rgba(140,170,255,.08)" strokeWidth={1.5 * u} />
          ))}
          {/* Hoje */}
          <line x1={x(DIAS_HIST - 1)} x2={x(DIAS_HIST - 1)} y1={gY - 10 * u} y2={gY + gH} stroke="rgba(232,238,252,.35)"
            strokeWidth={2 * u} strokeDasharray={`${8 * u} ${8 * u}`} opacity={entre(frame, T.corrida - 20, T.corrida)} />
          <text x={x(DIAS_HIST - 1) - 12 * u} y={gY + 22 * u} fill={cor.sub} fontSize={24 * u} textAnchor="end"
            opacity={entre(frame, T.corrida - 20, T.corrida)}>hoje</text>
          {/* Faixa provável de 90% */}
          <polygon points={faixaPts} fill="rgba(91,224,176,.16)" opacity={faixa} />
          {/* Histórico */}
          <path d={`${pHist} L${x(DIAS_HIST - 1)},${gY + gH} L${x(0)},${gY + gH} Z`} fill="url(#area)" opacity={desenhoHist * 0.9} />
          <defs>
            <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="rgba(90,162,255,.35)" /><stop offset="1" stopColor="rgba(90,162,255,0)" />
            </linearGradient>
          </defs>
          <path d={pHist} fill="none" stroke="#5aa2ff" strokeWidth={4 * u} strokeLinejoin="round" pathLength={1}
            strokeDasharray="1 1" strokeDashoffset={1 - desenhoHist} />
          {/* Modelos correndo */}
          {MODELOS.map((m, i) => {
            const corre = entre(frame, T.corrida + 8 + i * 5, T.corrida + 70 + i * 5, 0, 1, (t) => t);
            const apaga = i === 0 ? 0 : vencedor * 0.85;
            return (
              <path key={m.nome} d={caminho(futuro(m.valor))} fill="none" stroke={m.tom} strokeWidth={(i === 0 ? 4 + vencedor * 2 : 3.5) * u}
                strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - corre} opacity={1 - apaga}
                style={i === 0 ? {filter: `drop-shadow(0 0 ${10 * u * vencedor}px ${m.tom})`} : undefined} />
            );
          })}
          {/* Quando acaba */}
          <line x1={x(DIAS_HIST - 1 + DIA_ACABA)} x2={x(DIAS_HIST - 1 + DIA_ACABA)} y1={gY} y2={gY + gH} stroke={cor.vermelho}
            strokeWidth={3 * u} strokeDasharray={`${10 * u} ${8 * u}`} opacity={acaba} />
        </svg>

        {/* Selo do quando acaba */}
        <div style={{position: 'absolute', left: x(DIAS_HIST - 1 + DIA_ACABA), top: gY - 6 * u, transform: `translate(-50%, -100%) scale(${acaba})`,
          opacity: acaba, whiteSpace: 'nowrap'}}>
          <span style={{display: 'inline-flex', alignItems: 'center', gap: 10 * u, padding: `${10 * u}px ${20 * u}px`, borderRadius: 999,
            background: '#3a0d18', border: `${1.5 * u}px solid ${cor.vermelho}`, color: '#ffe3e7', fontSize: 26 * u, fontWeight: 800}}>
            <Hourglass size={26 * u} color={cor.vermelho} /> Acaba em {DIA_ACABA} dias
          </span>
        </div>

        {/* Ranking dos modelos */}
        <div style={vertical
          ? {position: 'absolute', left: 50 * u, right: 50 * u, top: gY + gH + 70 * u, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 * u}
          : {position: 'absolute', right: 40 * u, top: gY, width: legW - 20 * u, display: 'flex', flexDirection: 'column', gap: 14 * u}}>
          {MODELOS.map((m, i) => {
            const e = mola(frame, fps, T.corrida + 8 + i * 5, {damping: 14});
            const ganhou = i === 0 ? vencedor : 0;
            return (
              <div key={m.nome} style={{
                display: 'flex', alignItems: 'center', gap: 12 * u, padding: `${14 * u}px ${18 * u}px`, borderRadius: 16 * u,
                background: ganhou > 0.02 ? `rgba(25,158,112,${0.2 * ganhou})` : 'rgba(255,255,255,.03)',
                border: `${1.5 * u}px solid ${ganhou > 0.02 ? `rgba(91,224,176,${0.3 + ganhou * 0.6})` : cor.linha}`,
                opacity: e * (i === 0 ? 1 : 1 - vencedor * 0.55), transform: `translateX(${(1 - e) * 40 * u}px) scale(${1 + ganhou * 0.04})`,
              }}>
                <span style={{width: 14 * u, height: 14 * u, borderRadius: '50%', background: m.tom, flexShrink: 0}} />
                <span style={{flex: 1, fontSize: 25 * u, fontWeight: 600, whiteSpace: 'nowrap'}}>{m.nome}</span>
                {i === 0 && ganhou > 0.02
                  ? <Trophy size={28 * u} color={cor.amarelo} style={{transform: `scale(${ganhou}) rotate(${(1 - ganhou) * -30}deg)`}} />
                  : null}
                <span style={{fontSize: 24 * u, color: cor.sub, whiteSpace: 'nowrap'}}>erro {m.erro}</span>
              </div>
            );
          })}
        </div>

        {/* Rodapé: confiança e quanto comprar */}
        <div style={{position: 'absolute', left: 50 * u, bottom: 34 * u, display: 'flex', gap: 16 * u, flexWrap: 'wrap', alignItems: 'center'}}>
          <span style={{opacity: vencedor}}><Etiqueta texto="Confiança alta" tom={cor.verdeOk} tamanho={24} /></span>
          <span style={{opacity: faixa, fontSize: 24 * u, color: cor.sub}}>Faixa provável de 90%</span>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 10 * u, padding: `${10 * u}px ${20 * u}px`, borderRadius: 999,
            background: 'rgba(25,158,112,.22)', border: `${1.5 * u}px solid ${cor.verdeOk}`, color: '#eafff6', fontSize: 26 * u,
            fontWeight: 800, opacity: compra, transform: `scale(${compra})`,
          }}>
            <ShoppingCart size={26 * u} color={cor.verdeOk} /> Comprar 60 unidades
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
