// Fundo vivo da página inicial: rede de partículas e manchas de luz se movendo devagar.
import React, {useMemo} from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {cor} from '../tema';
import {useFormato} from '../util';

const QUANTIDADE = 85;

// Mantém a partícula dentro da tela, "quicando" nas bordas
const refletir = (p: number, max: number) => {
  const m = ((p % (2 * max)) + 2 * max) % (2 * max);
  return m < max ? m : 2 * max - m;
};

const MANCHAS = [
  {cor: '#1f4fd1', tam: 620, x: -0.06, y: -0.1, periodo: 330},
  {cor: '#6a3fd6', tam: 560, x: 0.86, y: 0.42, periodo: 420},
  {cor: '#0f8f6a', tam: 520, x: 0.3, y: 0.86, periodo: 375},
];

export const Fundo: React.FC = () => {
  const frame = useCurrentFrame();
  const {largura, altura, u} = useFormato();

  const pontos = useMemo(
    () =>
      Array.from({length: QUANTIDADE}, (_, i) => ({
        x: random(`x${i}`) * largura,
        y: random(`y${i}`) * altura,
        vx: (random(`vx${i}`) - 0.5) * 0.9 * u,
        vy: (random(`vy${i}`) - 0.5) * 0.9 * u,
      })),
    [largura, altura, u],
  );
  const pos = pontos.map((p) => ({x: refletir(p.x + p.vx * frame, largura), y: refletir(p.y + p.vy * frame, altura)}));

  const alcance = 190 * u;
  const linhas: React.ReactNode[] = [];
  for (let i = 0; i < pos.length; i++) {
    for (let j = i + 1; j < pos.length; j++) {
      const d = Math.hypot(pos[i].x - pos[j].x, pos[i].y - pos[j].y);
      if (d < alcance) {
        linhas.push(
          <line key={`${i}-${j}`} x1={pos[i].x} y1={pos[i].y} x2={pos[j].x} y2={pos[j].y}
            stroke={`rgba(110,150,255,${(0.24 * (1 - d / alcance)).toFixed(3)})`} strokeWidth={1.2 * u} />,
        );
      }
    }
  }

  return (
    <AbsoluteFill style={{background: cor.fundo, overflow: 'hidden'}}>
      {MANCHAS.map((m, i) => {
        const t = (frame / m.periodo) * Math.PI * 2;
        const dx = Math.sin(t) * 90 * u, dy = Math.cos(t * 0.8) * 70 * u, esc = 1 + Math.sin(t * 0.6) * 0.12;
        return (
          <div key={i} style={{
            position: 'absolute', left: m.x * largura, top: m.y * altura, width: m.tam * u, height: m.tam * u,
            borderRadius: '50%', background: m.cor, opacity: 0.42, filter: `blur(${130 * u}px)`,
            transform: `translate(${dx}px, ${dy}px) scale(${esc})`,
          }} />
        );
      })}
      <svg width={largura} height={altura} style={{position: 'absolute', inset: 0}}>
        {linhas}
        {pos.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={2 * u} fill="rgba(140,180,255,.7)" />)}
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(3,5,12,.55) 100%)'}} />
    </AbsoluteFill>
  );
};
