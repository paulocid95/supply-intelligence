// Cena 14: privacidade e chamada final. O cadeado se fecha ("seus dados ficam só na sua sessão") e o vídeo
// termina parado na tela final, com o logo, o título e os botões da página inicial e o cursor-alvo girando.
import {Lock, LockOpen, Package, Rocket, Upload} from 'lucide-react';
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CursorAlvo, EstadoCursor} from '../componentes/CursorAlvo';
import {Palavras} from '../componentes/Texto';
import {cor, gradienteBotao} from '../tema';
import {entre, fase, mola, pulso, trajeto, useFormato} from '../util';

export const DURACAO_CENA_14 = 360;

const T = {cadeado: 8, fecha: 40, final: 145, botoes: 205, cursor: 223};

export const Cena14Final: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, u, largura, altura, vertical} = useFormato();
  const cx = largura / 2, cy = altura / 2;

  const fCadeado = fase(frame, fps, T.cadeado, T.final + 6);
  const fecha = mola(frame, fps, T.fecha, {damping: 10, stiffness: 160});
  const brilho = entre(frame, T.fecha + 4, T.fecha + 30);

  // ---------- Tela final ----------
  const logo = mola(frame, fps, T.final, {damping: 14});
  const botoes = mola(frame, fps, T.botoes, {damping: 13});
  const bW = (vertical ? 760 : 520) * u, bH = 100 * u, vao = 24 * u;
  const bY = vertical ? cy + 330 * u : cy + 110 * u;
  const b1 = vertical ? {x: cx - bW / 2, y: bY} : {x: cx - bW - vao / 2, y: bY};
  const b2 = vertical ? {x: cx - bW / 2, y: bY + bH + vao} : {x: cx + vao / 2, y: bY};
  const rB1 = {x: b1.x, y: b1.y, w: bW, h: bH, raio: 18 * u};

  const estadoCursor = (f: number): EstadoCursor => ({
    ...trajeto(f, [
      {f: T.cursor, x: cx + 600 * u, y: altura * 0.98},
      {f: T.cursor + 34, x: b1.x + bW * 0.62, y: b1.y + bH * 0.6},
    ]),
    trava: pulso(f, fps, T.cursor + 30, DURACAO_CENA_14 + 100, {damping: 18, stiffness: 160}),
    alvo: rB1,
    visivel: entre(f, T.cursor, T.cursor + 12),
  });

  return (
    <AbsoluteFill>
      {/* Cadeado */}
      {fCadeado.v > 0.01 && (
        <AbsoluteFill style={{opacity: fCadeado.v, transform: `scale(${0.9 + fCadeado.e * 0.1 + fCadeado.s * 0.15})`,
          filter: fCadeado.s > 0.01 ? `blur(${fCadeado.s * 10 * u}px)` : undefined}}>
          <div style={{position: 'absolute', left: cx, top: cy - (vertical ? 160 : 110) * u, transform: 'translate(-50%, -50%)'}}>
            {/* Anel de luz que pulsa quando fecha */}
            <div style={{position: 'absolute', left: '50%', top: '50%', width: 260 * u, height: 260 * u, borderRadius: '50%',
              border: `${3 * u}px solid rgba(79,224,166,${0.7 * (1 - brilho)})`, transform: `translate(-50%, -50%) scale(${1 + brilho * 0.9})`}} />
            <div style={{width: 220 * u, height: 220 * u, borderRadius: '50%', display: 'grid', placeItems: 'center',
              background: `radial-gradient(circle, rgba(79,224,166,${0.12 + fecha * 0.18}), rgba(14,22,48,.8) 70%)`,
              border: `1px solid rgba(79,224,166,${0.3 + fecha * 0.5})`, boxShadow: `0 0 ${80 * u * fecha}px rgba(79,224,166,.35)`}}>
              {fecha > 0.5
                ? <Lock size={110 * u} color={cor.verdeOk} strokeWidth={1.7} style={{transform: `scale(${0.9 + fecha * 0.1})`}} />
                : <LockOpen size={110 * u} color={cor.sub} strokeWidth={1.7} />}
            </div>
          </div>
          <div style={{position: 'absolute', left: 60 * u, right: 60 * u, top: cy + (vertical ? 20 : 60) * u, textAlign: 'center'}}>
            <div style={{fontSize: (vertical ? 66 : 64) * u, fontWeight: 800, letterSpacing: '-.03em', lineHeight: 1.1}}>
              Seus dados ficam só{vertical ? <br /> : ' '}na sua sessão
            </div>
            <div style={{fontSize: 34 * u, color: cor.sub, marginTop: 18 * u, opacity: entre(frame, T.fecha + 10, T.fecha + 26)}}>
              Nada é gravado. Tudo some quando você fecha a página.
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Tela final */}
      {frame >= T.final - 2 && (
        <AbsoluteFill>
          <div style={{position: 'absolute', left: cx, top: vertical ? cy - 470 * u : cy - 330 * u, transform: `translate(-50%, -50%) scale(${0.8 + logo * 0.2})`,
            display: 'flex', alignItems: 'center', gap: 22 * u, opacity: logo, whiteSpace: 'nowrap'}}>
            <div style={{width: 92 * u, height: 92 * u, borderRadius: 24 * u, background: gradienteBotao, display: 'grid', placeItems: 'center',
              boxShadow: `0 ${14 * u}px ${40 * u}px -${8 * u}px rgba(80,110,240,.8)`}}>
              <Package size={54 * u} color="#fff" strokeWidth={1.8} />
            </div>
            <span style={{fontSize: 64 * u, fontWeight: 800, letterSpacing: '-.04em'}}>Supply Intelligence</span>
          </div>
          <Palavras
            inicio={T.final + 10}
            passo={4}
            linhas={vertical
              ? [{texto: 'Sua planilha'}, {texto: 'bagunçada vira'}, {texto: 'decisão de compra', gradiente: true}]
              : [{texto: 'Sua planilha bagunçada vira'}, {texto: 'decisão de compra', gradiente: true}]}
            style={{position: 'absolute', left: 0, right: 0, top: vertical ? cy - 330 * u : cy - 230 * u, textAlign: 'center',
              fontSize: (vertical ? 104 : 100) * u, fontWeight: 800, letterSpacing: '-.04em', lineHeight: 1.05}}
          />
          {[{...b1, rotulo: 'Ver demonstração ao vivo', Icone: Rocket, primario: true}, {...b2, rotulo: 'Analisar minha planilha', Icone: Upload, primario: false}]
            .map((b, i) => {
              const Icone = b.Icone;
              return (
                <div key={b.rotulo} style={{position: 'absolute', left: b.x, top: b.y, width: bW, height: bH, borderRadius: 18 * u, boxSizing: 'border-box',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 * u, fontSize: 32 * u, fontWeight: 700,
                  background: b.primario ? gradienteBotao : 'rgba(255,255,255,.06)', border: b.primario ? 'none' : `1px solid ${cor.linha}`,
                  boxShadow: b.primario ? `0 ${14 * u}px ${40 * u}px -${8 * u}px rgba(80,110,240,.8)` : 'none',
                  opacity: mola(frame, fps, T.botoes + i * 6, {damping: 13}), transform: `translateY(${(1 - mola(frame, fps, T.botoes + i * 6, {damping: 13})) * 40 * u}px)`}}>
                  <Icone size={34 * u} color="#fff" /> {b.rotulo}
                </div>
              );
            })}
          <div style={{position: 'absolute', left: 0, right: 0, top: vertical ? b2.y + bH + 60 * u : bY + bH + 60 * u, textAlign: 'center',
            fontSize: 30 * u, color: cor.sub, opacity: botoes, letterSpacing: '.01em'}}>
            estoque-dashboard-live.streamlit.app
          </div>
          <CursorAlvo estado={estadoCursor} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
