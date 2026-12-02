// Cena 3: os seis recursos. Cartões de vidro entram em cascata e cada um acende quando a narração o cita,
// com o cursor-alvo travando nele. No fim, todos acendem e o primeiro cresce até ocupar a tela.
import {Bot, FileSpreadsheet, Gauge, ShieldCheck, Sparkles, TrendingUp} from 'lucide-react';
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CursorAlvo, EstadoCursor} from '../componentes/CursorAlvo';
import {Gradiente} from '../componentes/Texto';
import {cor} from '../tema';
import {entre, limitar, misturar, mola, pulso, trajeto, useFormato} from '../util';

export const DURACAO_CENA_03 = 450;

const RECURSOS = [
  {Icone: Sparkles, titulo: 'Higienização', texto: 'Limpa e padroniza a planilha', cor: cor.verde},
  {Icone: Gauge, titulo: 'Saúde do estoque', texto: 'Capital parado, alertas e rupturas', cor: cor.azulClaro},
  {Icone: ShieldCheck, titulo: 'Ranking de fornecedores', texto: 'Nota de 0 a 100 e risco', cor: cor.lilas},
  {Icone: TrendingUp, titulo: 'Previsão de demanda', texto: 'Quando cada produto acaba', cor: '#6ec8ff'},
  {Icone: FileSpreadsheet, titulo: 'Pedido de compra', texto: 'Excel pronto por fornecedor', cor: cor.verdeOk},
  {Icone: Bot, titulo: 'Assistente de IA', texto: 'Respostas com os seus dados', cor: '#c3a6ff'},
];

// Quadro em que a narração cita cada recurso (provisório, até a narração ser gravada)
const CITACOES = [16, 63, 114, 165, 225, 272];
const TODOS = 392, ZOOM = 408;

export const Cena03Recursos: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, u, largura, altura, vertical} = useFormato();

  // Grade: 3 × 2 na horizontal, 2 × 3 na vertical
  const colunas = vertical ? 2 : 3;
  const cartaoW = (vertical ? 470 : 520) * u, cartaoH = (vertical ? 400 : 300) * u, vao = (vertical ? 34 : 40) * u;
  const gradeW = colunas * cartaoW + (colunas - 1) * vao;
  const linhas = RECURSOS.length / colunas;
  const gradeH = linhas * cartaoH + (linhas - 1) * vao;
  const gradeX = (largura - gradeW) / 2, gradeY = vertical ? altura * 0.6 - gradeH / 2 : altura * 0.58 - gradeH / 2;
  const retangulo = (i: number) => ({
    x: gradeX + (i % colunas) * (cartaoW + vao),
    y: gradeY + Math.floor(i / colunas) * (cartaoH + vao),
    w: cartaoW, h: cartaoH, raio: 26 * u,
  });

  const ativoEm = (f: number) => {
    let a = -1;
    CITACOES.forEach((c, i) => { if (f >= c - 2) a = i; });
    return a;
  };
  const ativo = ativoEm(frame);
  const todos = mola(frame, fps, TODOS, {damping: 18});
  const zoom = entre(frame, ZOOM, DURACAO_CENA_03, 0, 1, (x) => x * x * (3 - 2 * x));

  // ---------- Cursor: passeia de cartão em cartão, travando em cada um ----------
  const centro = (i: number) => {
    const r = retangulo(i);
    return {x: r.x + r.w * 0.62, y: r.y + r.h * 0.58};
  };
  const pontos = [{f: 0, x: largura / 2, y: altura * 0.97}];
  CITACOES.forEach((c, i) => {
    const anterior = pontos[pontos.length - 1];
    pontos.push({f: Math.max(c - 12, anterior.f), x: anterior.x, y: anterior.y});
    pontos.push({f: c + 2, ...centro(i)});
  });
  pontos.push({f: TODOS, ...centro(RECURSOS.length - 1)}, {f: TODOS + 26, x: largura / 2, y: altura * 0.97});
  const estadoCursor = (f: number): EstadoCursor => {
    const i = ativoEm(f + 2);
    const fimTrava = i < CITACOES.length - 1 ? CITACOES[i + 1] - 12 : TODOS;
    return {
      ...trajeto(f, pontos),
      trava: i < 0 ? 0 : pulso(f, fps, CITACOES[i], fimTrava, {damping: 18, stiffness: 190}),
      alvo: i < 0 ? null : retangulo(i),
      aperto: i < 0 ? 0 : pulso(f, fps, CITACOES[i] + 4, CITACOES[i] + 9, {damping: 20, stiffness: 300}),
      visivel: entre(f, 0, 10) * (1 - entre(f, TODOS, TODOS + 16)),
    };
  };

  const tituloEntra = mola(frame, fps, 0, {damping: 16});
  const sai = entre(frame, ZOOM, ZOOM + 20);

  return (
    <AbsoluteFill>
      <div style={{
        position: 'absolute', left: 0, right: 0, top: vertical ? altura * 0.08 : altura * 0.1, textAlign: 'center',
        opacity: tituloEntra * (1 - sai), transform: `translateY(${(1 - tituloEntra) * 30 * u}px)`,
      }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 12 * u, padding: `${10 * u}px ${24 * u}px`, borderRadius: 999,
          border: `1px solid ${cor.linha}`, background: 'rgba(57,135,229,.08)', color: '#9cc4ff', fontSize: 26 * u, fontWeight: 600,
        }}>
          <span style={{width: 12 * u, height: 12 * u, borderRadius: '50%', background: '#35d39a',
            boxShadow: `0 0 0 ${(frame % 50) / 50 * 14 * u}px rgba(53,211,154,${0.6 * (1 - (frame % 50) / 50)})`}} />
          O que ele faz
        </div>
        <div style={{fontSize: (vertical ? 84 : 76) * u, fontWeight: 800, letterSpacing: '-.035em', marginTop: 18 * u, lineHeight: 1.08}}>
          {vertical ? <>Da planilha à<br /><Gradiente>decisão de compra</Gradiente></> : <>Da planilha à <Gradiente>decisão de compra</Gradiente></>}
        </div>
      </div>

      {RECURSOS.map((r, i) => {
        const ret = retangulo(i);
        const entra = mola(frame, fps, 4 + i * 5, {damping: 14, stiffness: 110});
        const aceso = Math.max(i === ativo ? mola(frame, fps, CITACOES[i] - 2, {damping: 12, stiffness: 160}) : 0, todos);
        const visitado = i <= ativo ? 1 : 0;
        // No fim: o primeiro cartão cresce até ocupar a tela; os outros se afastam
        const mx = ret.x + ret.w / 2 - largura / 2, my = ret.y + ret.h / 2 - altura / 2;
        const zx = i === 0 ? -mx * zoom : mx * zoom * 1.6, zy = i === 0 ? -my * zoom : my * zoom * 1.6;
        const ze = i === 0 ? 1 + zoom * 3.2 : 1 - zoom * 0.3;
        const Icone = r.Icone;
        return (
          <div key={i} style={{
            position: 'absolute', left: ret.x, top: ret.y, width: ret.w, height: ret.h, boxSizing: 'border-box',
            borderRadius: ret.raio, padding: 34 * u, overflow: 'hidden',
            background: `linear-gradient(160deg, rgba(30,44,88,${0.55 + aceso * 0.25}), rgba(14,22,48,.6))`,
            border: `${1.5 * u}px solid ${aceso > 0.05 ? r.cor : visitado ? 'rgba(140,170,255,.32)' : cor.linha}`,
            boxShadow: `0 ${30 * u}px ${70 * u}px -${20 * u}px rgba(0,0,0,.7), 0 0 ${60 * u * aceso}px -${10 * u}px ${r.cor}`,
            opacity: entra * (i === 0 ? 1 : 1 - limitar(zoom * 2.5)), zIndex: i === 0 ? 2 : 1,
            transform: `translate(${zx}px, ${zy - aceso * 12 * u + (1 - entra) * 80 * u}px) scale(${(0.85 + entra * 0.15 + aceso * 0.03) * ze})`,
            display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          }}>
            {/* Brilho interno que acende */}
            <div style={{
              position: 'absolute', inset: 0, opacity: aceso * 0.9,
              background: `radial-gradient(${380 * u}px circle at 25% 20%, ${r.cor}33, transparent 60%)`,
            }} />
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative'}}>
              <div style={{
                width: 92 * u, height: 92 * u, borderRadius: 24 * u, display: 'grid', placeItems: 'center',
                background: `${r.cor}${aceso > 0.05 ? '2e' : '18'}`, border: `1px solid ${r.cor}55`,
                transform: `scale(${1 + aceso * 0.1}) rotate(${aceso * -6}deg)`,
              }}>
                <Icone size={50 * u} color={r.cor} strokeWidth={1.8} />
              </div>
              <span style={{fontSize: 26 * u, fontWeight: 700, color: aceso > 0.05 ? r.cor : cor.sub, letterSpacing: '.08em'}}>
                {String(i + 1).padStart(2, '0')}
              </span>
            </div>
            <div style={{position: 'relative'}}>
              <div style={{fontSize: (vertical ? 40 : 38) * u, fontWeight: 700, letterSpacing: '-.02em', lineHeight: 1.12}}>{r.titulo}</div>
              <div style={{fontSize: (vertical ? 27 : 26) * u, color: cor.sub, marginTop: 8 * u, lineHeight: 1.3}}>{r.texto}</div>
            </div>
            {/* Barra de progresso que corre quando o cartão é citado */}
            <div style={{
              position: 'absolute', left: 0, bottom: 0, height: 4 * u, background: r.cor, boxShadow: `0 0 ${12 * u}px ${r.cor}`,
              width: `${limitar(entre(frame, CITACOES[i], (CITACOES[i + 1] ?? TODOS) - 4, 0, 1, (x) => x)) * 100 * (i <= ativo ? 1 : 0)}%`,
              opacity: 1 - zoom,
            }} />
          </div>
        );
      })}

      <CursorAlvo estado={estadoCursor} />

      {/* Escurece no fim para emendar na próxima cena */}
      <AbsoluteFill style={{background: cor.fundo, opacity: misturar(0, 0.85, entre(frame, ZOOM + 18, DURACAO_CENA_03))}} />
    </AbsoluteFill>
  );
};
