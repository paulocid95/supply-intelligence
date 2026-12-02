// Cena 2: a virada. Explosão de partículas, logo do Supply Intelligence, o cursor-alvo arrasta a planilha
// para a área de envio e o título "Sua planilha bagunçada vira decisão de compra em segundos." aparece.
import {CheckCircle2, FileSpreadsheet, Package, UploadCloud} from 'lucide-react';
import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {CursorAlvo, EstadoCursor} from '../componentes/CursorAlvo';
import {Palavras} from '../componentes/Texto';
import {cor, gradienteBotao} from '../tema';
import {entre, limitar, misturar, mola, pulso, trajeto, useFormato} from '../util';

export const DURACAO_CENA_02 = 300;

const ESTILHACOS = 54;

// Marcos da cena (em quadros)
const LOGO = 6, LOGO_SOBE = 62, ZONA = 66, ARQUIVO = 72, PEGA = 96, SOLTA = 134, RECEBIDO = 138, FECHA = 162, TITULO = 170;

export const Cena02Virada: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, u, largura, altura, vertical} = useFormato();
  const cx = largura / 2, cy = altura / 2;

  // ---------- Explosão inicial ----------
  const explosao = entre(frame, 0, 34, 0, 1);
  const estilhacos = Array.from({length: ESTILHACOS}, (_, i) => {
    const ang = random(`a${i}`) * Math.PI * 2, dist = (180 + random(`d${i}`) * 720) * u * explosao;
    const tam = (6 + random(`t${i}`) * 16) * u;
    const tons = [cor.azulClaro, cor.lilas, cor.verde];
    return (
      <div key={i} style={{
        position: 'absolute', left: cx + Math.cos(ang) * dist, top: cy + Math.sin(ang) * dist, width: tam, height: tam,
        borderRadius: 3 * u, background: tons[i % 3], opacity: (1 - explosao) * 0.95,
        transform: `translate(-50%, -50%) rotate(${explosao * 360 * (random(`r${i}`) - 0.5)}deg)`,
        boxShadow: `0 0 ${14 * u}px ${tons[i % 3]}`,
      }} />
    );
  });

  // ---------- Logo ----------
  const logoEntra = mola(frame, fps, LOGO, {damping: 12, stiffness: 90});
  const logoSobe = mola(frame, fps, LOGO_SOBE, {damping: 18, stiffness: 90});
  const logoY = misturar(cy, vertical ? altura * 0.16 : altura * 0.13, logoSobe);
  const logoEscala = misturar(1, vertical ? 0.62 : 0.5, logoSobe) * (0.6 + logoEntra * 0.4);
  const letras = 'Supply Intelligence';
  const letrasVisiveis = Math.round(entre(frame, LOGO + 8, LOGO + 34, 0, letras.length, (x) => x));

  // ---------- Área de envio e arquivo ----------
  const zonaW = (vertical ? 860 : 820) * u, zonaH = (vertical ? 420 : 340) * u;
  const zonaY = vertical ? cy + 40 * u : cy + 60 * u;
  const zona = pulso(frame, fps, ZONA, FECHA, {damping: 16, stiffness: 120});
  const recebido = mola(frame, fps, RECEBIDO, {damping: 11, stiffness: 140});
  const arqW = 400 * u, arqH = 104 * u;
  const inicioArq = {x: cx + (vertical ? 180 : 520) * u, y: zonaY + (vertical ? 420 : 300) * u};
  const entradaArq = mola(frame, fps, ARQUIVO, {damping: 14, stiffness: 100});
  const arq = frame < PEGA + 6
    ? {x: inicioArq.x + (1 - entradaArq) * 260 * u, y: inicioArq.y + (1 - entradaArq) * 160 * u}
    : trajeto(frame, [{f: PEGA + 6, ...inicioArq}, {f: SOLTA, x: cx, y: zonaY + 50 * u}]);
  const absorvido = entre(frame, RECEBIDO, RECEBIDO + 14);
  const arqLevantado = pulso(frame, fps, PEGA + 2, SOLTA, {damping: 14, stiffness: 160});

  // ---------- Cursor-alvo ----------
  const estadoCursor = (f: number): EstadoCursor => {
    const a = f < PEGA + 6
      ? {x: inicioArq.x, y: inicioArq.y}
      : trajeto(f, [{f: PEGA + 6, ...inicioArq}, {f: SOLTA, x: cx, y: zonaY + 50 * u}]);
    const pos = trajeto(f, [
      {f: ARQUIVO - 8, x: cx + 760 * u, y: cy + 520 * u},
      {f: PEGA - 6, x: a.x + 40 * u, y: a.y + 10 * u},
      {f: SOLTA + 2, x: cx + 40 * u, y: zonaY + 60 * u},
      {f: SOLTA + 24, x: cx + zonaW / 2 + 140 * u, y: zonaY + zonaH / 2 + 120 * u},
    ]);
    const seguindo = f >= PEGA + 6 && f <= SOLTA ? {x: a.x + 40 * u, y: a.y + 10 * u} : pos;
    return {
      ...seguindo,
      trava: pulso(f, fps, PEGA - 4, SOLTA + 2, {damping: 16, stiffness: 170}),
      alvo: {x: a.x - arqW / 2, y: a.y - arqH / 2, w: arqW, h: arqH, raio: 18 * u},
      aperto: pulso(f, fps, PEGA + 2, SOLTA, {damping: 20, stiffness: 260}),
      visivel: entre(f, ARQUIVO - 8, ARQUIVO + 4) * (1 - entre(f, SOLTA + 14, SOLTA + 30)),
    };
  };

  return (
    <AbsoluteFill>
      {/* Clarão vindo da cena anterior */}
      <AbsoluteFill style={{
        background: `radial-gradient(circle at 50% 50%, rgba(200,220,255,${0.9 * (1 - entre(frame, 0, 18))}) 0%, transparent ${45 + explosao * 40}%)`,
      }} />
      {estilhacos}

      {/* Logo */}
      <div style={{
        position: 'absolute', left: cx, top: logoY, display: 'flex', alignItems: 'center', gap: 30 * u,
        transform: `translate(-50%, -50%) scale(${logoEscala})`, opacity: logoEntra,
        flexDirection: 'row', whiteSpace: 'nowrap',
      }}>
        <div style={{
          width: 150 * u, height: 150 * u, borderRadius: 38 * u, background: gradienteBotao, display: 'grid', placeItems: 'center',
          boxShadow: `0 ${20 * u}px ${60 * u}px -${10 * u}px rgba(80,110,240,.8), inset 0 1px 0 rgba(255,255,255,.3)`,
          transform: `rotate(${(1 - logoEntra) * -40}deg)`,
        }}>
          <Package size={86 * u} color="#fff" strokeWidth={1.8} />
        </div>
        <div style={{fontSize: 118 * u, fontWeight: 800, letterSpacing: '-.04em'}}>
          {letras.split('').map((l, i) => (
            <span key={i} style={{opacity: i < letrasVisiveis ? 1 : 0, display: 'inline-block',
              transform: `translateY(${i < letrasVisiveis ? 0 : 20 * u}px)`}}>{l === ' ' ? ' ' : l}</span>
          ))}
        </div>
      </div>

      {/* Área de envio, como no app */}
      {zona > 0.01 && (
        <div style={{
          position: 'absolute', left: cx - zonaW / 2, top: zonaY - zonaH / 2, width: zonaW, height: zonaH,
          borderRadius: 30 * u, border: `${3 * u}px dashed ${recebido > 0.05 ? `rgba(79,224,166,${0.5 + recebido * 0.5})` : 'rgba(140,170,255,.45)'}`,
          background: recebido > 0.05 ? `rgba(25,158,112,${0.1 + recebido * 0.1})` : 'rgba(18,28,58,.55)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 * u,
          opacity: zona, transform: `scale(${0.85 + zona * 0.15 + recebido * 0.03 - entre(frame, FECHA - 4, FECHA + 8) * 0.1})`,
          boxShadow: recebido > 0.05 ? `0 0 ${80 * u * recebido}px rgba(79,224,166,.35)` : 'none',
        }}>
          {recebido > 0.05 ? (
            <>
              <CheckCircle2 size={96 * u} color={cor.verdeOk} strokeWidth={2} style={{transform: `scale(${recebido})`}} />
              <div style={{fontSize: 40 * u, fontWeight: 700, color: cor.verdeOk}}>estoque_loja.xlsx recebido</div>
            </>
          ) : (
            <>
              <UploadCloud size={88 * u} color={cor.azulClaro} strokeWidth={1.6}
                style={{transform: `translateY(${Math.sin(frame / 7) * 5 * u}px)`}} />
              <div style={{fontSize: 38 * u, fontWeight: 600}}>Arraste o Excel ou os CSVs aqui</div>
              <div style={{fontSize: 28 * u, color: cor.sub}}>Excel ou CSV até 5 MB</div>
            </>
          )}
        </div>
      )}

      {/* Arquivo arrastado */}
      {frame >= ARQUIVO && absorvido < 1 && (
        <div style={{
          position: 'absolute', left: arq.x - arqW / 2, top: arq.y - arqH / 2, width: arqW, height: arqH, boxSizing: 'border-box',
          borderRadius: 18 * u, background: '#141f42', border: `1px solid rgba(140,170,255,.3)`,
          display: 'flex', alignItems: 'center', gap: 20 * u, padding: `0 ${24 * u}px`,
          opacity: entradaArq * (1 - absorvido),
          transform: `scale(${(1 + arqLevantado * 0.06) * (1 - absorvido * 0.7)}) rotate(${arqLevantado * -3}deg)`,
          boxShadow: `0 ${(20 + arqLevantado * 30) * u}px ${(40 + arqLevantado * 40) * u}px -${10 * u}px rgba(0,0,0,.7)`,
        }}>
          <div style={{width: 64 * u, height: 64 * u, borderRadius: 14 * u, background: 'rgba(33,163,102,.18)', display: 'grid', placeItems: 'center'}}>
            <FileSpreadsheet size={40 * u} color="#3fd48a" strokeWidth={1.8} />
          </div>
          <div>
            <div style={{fontSize: 30 * u, fontWeight: 700}}>estoque_loja.xlsx</div>
            <div style={{fontSize: 24 * u, color: cor.sub}}>2,4 MB · 4 abas</div>
          </div>
        </div>
      )}

      <CursorAlvo estado={estadoCursor} />

      {/* Título */}
      <Palavras
        inicio={TITULO}
        passo={5}
        linhas={vertical
          ? [{texto: 'Sua planilha'}, {texto: 'bagunçada vira'}, {texto: 'decisão de', gradiente: true}, {texto: 'compra', gradiente: true}, {texto: 'em segundos.'}]
          : [{texto: 'Sua planilha bagunçada vira'}, {texto: 'decisão de compra', gradiente: true}, {texto: 'em segundos.'}]}
        style={{
          position: 'absolute', left: 0, right: 0, top: '50%', textAlign: 'center',
          transform: `translateY(-50%) scale(${1 + entre(frame, TITULO, DURACAO_CENA_02, 0, 0.04, (x) => x)})`,
          fontSize: (vertical ? 116 : 112) * u, fontWeight: 800, letterSpacing: '-.04em', lineHeight: 1.04,
        }}
      />
      {/* Linha de luz sob o título */}
      <div style={{
        position: 'absolute', left: '50%', top: vertical ? cy + 400 * u : cy + 250 * u, height: 4 * u, borderRadius: 4 * u,
        width: entre(frame, TITULO + 40, TITULO + 80) * (vertical ? 600 : 760) * u,
        transform: 'translateX(-50%)', background: 'linear-gradient(90deg, transparent, #7fb6ff, #a99cff, #5be0b0, transparent)',
        boxShadow: `0 0 ${24 * u}px rgba(127,182,255,.7)`, opacity: limitar(entre(frame, TITULO + 40, TITULO + 60)),
      }} />
    </AbsoluteFill>
  );
};
