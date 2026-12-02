// Cursor-alvo da página inicial (dashboard/inicio/efeitos.js), em versão para vídeo: a mira gira solta
// e, quando trava num elemento, para de girar e abraça o elemento com os cantos em colchete. Sempre branca.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {limitar, misturar, useFormato} from '../util';

export type Alvo = {x: number; y: number; w: number; h: number; raio?: number};

export type EstadoCursor = {
  x: number;
  y: number;
  /** 0 = solto (girando), 1 = travado no alvo */
  trava: number;
  alvo?: Alvo | null;
  /** 0 a 1: botão do mouse apertado */
  aperto?: number;
  /** 0 a 1 */
  visivel?: number;
};

const TAMANHO = 46, CANTO = 15, ESPESSURA = 4, FOLGA = 9, PONTO = 6;
const QUARTO = Math.PI / 2;

export const CursorAlvo: React.FC<{estado: (frame: number) => EstadoCursor}> = ({estado}) => {
  const frame = useCurrentFrame();
  const {fps, u} = useFormato();

  // O giro desacelera enquanto trava: soma a velocidade de cada quadro até o atual
  const velocidade = (Math.PI * 2) / (2 * fps);
  let angulo = 0;
  for (let f = 0; f < frame; f++) angulo += velocidade * (1 - limitar(estado(f).trava));

  const e = estado(frame);
  const t = limitar(e.trava);
  const aperto = limitar(e.aperto ?? 0);
  const quartos = Math.round(angulo / QUARTO);
  const giro = angulo + (quartos * QUARTO - angulo) * t;

  const s = (TAMANHO / 2) * u * (1 - aperto * 0.16);
  const cos = Math.cos(giro), sin = Math.sin(giro);
  const livre = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([lx, ly]) => [e.x + lx * cos - ly * sin, e.y + lx * sin + ly * cos]);

  let noAlvo = livre;
  let raio = 2 * u;
  if (e.alvo) {
    const a = e.alvo, f = FOLGA * u * (1 - aperto * 0.4);
    const mx = a.x + a.w / 2, my = a.y + a.h / 2;
    const cx = mx + (e.x - mx) * 0.06, cy = my + (e.y - my) * 0.06;   // leve inclinação na direção do mouse
    const hw = a.w / 2 + f, hh = a.h / 2 + f;
    noAlvo = [[cx - hw, cy - hh], [cx + hw, cy - hh], [cx + hw, cy + hh], [cx - hw, cy + hh]];
    raio = misturar(2 * u, Math.min((a.raio ?? 0) + f, CANTO * u), t);
  }
  const deslocamento = ((quartos % 4) + 4) % 4;
  const graus = (giro * 180) / Math.PI;

  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'difference', opacity: e.visivel ?? 1}}>
      {livre.map((p, i) => {
        const destino = noAlvo[(i + deslocamento) % 4];
        const x = misturar(p[0], destino[0], t), y = misturar(p[1], destino[1], t);
        return (
          <span key={i} style={{
            position: 'absolute', left: 0, top: 0, width: CANTO * u, height: CANTO * u, boxSizing: 'border-box',
            borderStyle: 'solid', borderColor: '#fff', borderWidth: `${ESPESSURA * u}px 0 0 ${ESPESSURA * u}px`,
            borderTopLeftRadius: raio, transformOrigin: '0 0',
            transform: `translate(${x}px, ${y}px) rotate(${i * 90 + graus}deg)`,
          }} />
        );
      })}
      <span style={{
        position: 'absolute', left: 0, top: 0, width: PONTO * u, height: PONTO * u, borderRadius: '50%', background: '#fff',
        transform: `translate(${e.x}px, ${e.y}px) translate(-50%, -50%) scale(${1 - aperto * 0.35})`,
      }} />
    </div>
  );
};
