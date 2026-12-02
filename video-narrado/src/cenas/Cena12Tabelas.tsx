// Cena 12: as quatro tabelas. Só o Estoque é obrigatório; Cotações, Ocorrências e Vendas acendem uma a uma,
// com as colunas obrigatórias em chips e o que cada uma libera no painel (textos de dashboard/pagina_envio.py).
import {AlertTriangle, ClipboardList, Coins, Package, TrendingUp, Unlock} from 'lucide-react';
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CursorAlvo, EstadoCursor} from '../componentes/CursorAlvo';
import {Gradiente} from '../componentes/Texto';
import {Cabecalho} from '../componentes/Ui';
import {cor} from '../tema';
import {entre, mola, pulso, trajeto, useFormato} from '../util';

export const DURACAO_CENA_12 = 740;

const TABELAS = [
  {Icone: Package, nome: 'Estoque', colunas: ['produto', 'quantidade', 'preço'], libera: 'Visão geral, alertas de ruptura, tabela e assistente de IA', tom: cor.azulClaro, obrigatoria: true},
  {Icone: Coins, nome: 'Cotações', colunas: ['produto', 'fornecedor', 'preço'], libera: 'Fornecedores e simulador de compras', tom: cor.verde, obrigatoria: false},
  {Icone: AlertTriangle, nome: 'Ocorrências', colunas: ['fornecedor', 'tipo', 'data'], libera: 'Ranking & Risco com a nota de confiabilidade', tom: cor.amarelo, obrigatoria: false},
  {Icone: TrendingUp, nome: 'Vendas', colunas: ['data', 'produto', 'quantidade vendida'], libera: 'Previsão de demanda e sugestão de compra', tom: cor.lilas, obrigatoria: false},
];
// Quadro em que a narração cita cada tabela (provisório) e em que as opcionais aparecem
const CITACOES = [14, 262, 410, 560];
const OPCIONAIS = 172;

export const Cena12Tabelas: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, u, largura, altura, vertical} = useFormato();
  const saida = entre(frame, DURACAO_CENA_12 - 16, DURACAO_CENA_12);

  const colunas = vertical ? 2 : 4;
  const cW = (vertical ? 470 : 405) * u, cH = (vertical ? 640 : 560) * u, vao = (vertical ? 30 : 28) * u;
  const gradeW = colunas * cW + (colunas - 1) * vao, linhas = TABELAS.length / colunas;
  const gradeH = linhas * cH + (linhas - 1) * vao;
  const gX = (largura - gradeW) / 2, gY = altura * (vertical ? 0.6 : 0.6) - gradeH / 2;
  const ret = (i: number) => ({x: gX + (i % colunas) * (cW + vao), y: gY + Math.floor(i / colunas) * (cH + vao), w: cW, h: cH, raio: 26 * u});

  const ativoEm = (f: number) => {
    let a = -1;
    CITACOES.forEach((c, i) => { if (f >= c - 2) a = i; });
    return a;
  };
  const ativo = ativoEm(frame);

  const pontos = [{f: 0, x: largura / 2, y: altura * 0.98}];
  CITACOES.forEach((c, i) => {
    const r = ret(i), ant = pontos[pontos.length - 1];
    pontos.push({f: Math.max(c - 14, ant.f), x: ant.x, y: ant.y}, {f: c + 4, x: r.x + r.w * 0.6, y: r.y + r.h * 0.55});
  });
  const estadoCursor = (f: number): EstadoCursor => {
    const i = ativoEm(f + 2);
    const fim = i < CITACOES.length - 1 ? CITACOES[i + 1] - 14 : DURACAO_CENA_12 - 30;
    return {
      ...trajeto(f, pontos),
      trava: i < 0 ? 0 : pulso(f, fps, CITACOES[i] + 2, fim, {damping: 18, stiffness: 190}),
      alvo: i < 0 ? null : ret(i),
      visivel: entre(f, 4, 14) * (1 - entre(f, DURACAO_CENA_12 - 30, DURACAO_CENA_12 - 14)),
    };
  };

  return (
    <AbsoluteFill style={{opacity: 1 - saida}}>
      <Cabecalho numero="" Icone={ClipboardList} rotulo="O que a sua planilha precisa ter" corDestaque={cor.azulClaro}>
        {vertical ? <>Só o estoque<br /><Gradiente>é obrigatório</Gradiente></> : <>Só o estoque <Gradiente>é obrigatório</Gradiente></>}
      </Cabecalho>

      {TABELAS.map((t, i) => {
        const r = ret(i);
        const entra = mola(frame, fps, t.obrigatoria ? 6 : OPCIONAIS + (i - 1) * 8, {damping: 14});
        const aceso = i === ativo ? mola(frame, fps, CITACOES[i] - 2, {damping: 12, stiffness: 160}) : 0;
        const visitado = i <= ativo;
        const liberou = visitado ? mola(frame, fps, CITACOES[i] + 34, {damping: 13}) : 0;
        const Icone = t.Icone;
        return (
          <div key={t.nome} style={{
            position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, boxSizing: 'border-box', borderRadius: r.raio,
            padding: 34 * u, display: 'flex', flexDirection: 'column', gap: 20 * u, overflow: 'hidden',
            background: `linear-gradient(160deg, rgba(30,44,88,${0.5 + aceso * 0.25}), rgba(14,22,48,.62))`,
            border: `${1.5 * u}px solid ${aceso > 0.05 ? t.tom : visitado ? `${t.tom}66` : cor.linha}`,
            boxShadow: `0 ${30 * u}px ${70 * u}px -${20 * u}px rgba(0,0,0,.7), 0 0 ${60 * u * aceso}px -${10 * u}px ${t.tom}`,
            opacity: entra * (visitado ? 1 : 0.55), transform: `translateY(${(1 - entra) * 70 * u - aceso * 10 * u}px) scale(${0.9 + entra * 0.1})`,
          }}>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
              <div style={{width: 84 * u, height: 84 * u, borderRadius: 22 * u, display: 'grid', placeItems: 'center',
                background: `${t.tom}22`, border: `1px solid ${t.tom}55`, transform: `scale(${1 + aceso * 0.1})`}}>
                <Icone size={46 * u} color={t.tom} strokeWidth={1.8} />
              </div>
              <span style={{padding: `${6 * u}px ${16 * u}px`, borderRadius: 999, fontSize: 22 * u, fontWeight: 700,
                color: t.obrigatoria ? '#eafff6' : cor.sub, background: t.obrigatoria ? 'rgba(79,224,166,.2)' : 'rgba(255,255,255,.05)',
                border: `1px solid ${t.obrigatoria ? cor.verdeOk : cor.linha}`}}>
                {t.obrigatoria ? 'Obrigatória' : 'Opcional'}
              </span>
            </div>
            <div style={{fontSize: 42 * u, fontWeight: 800, letterSpacing: '-.02em'}}>{t.nome}</div>
            <div style={{display: 'flex', flexWrap: 'wrap', gap: 10 * u}}>
              {t.colunas.map((c, j) => {
                const e = visitado ? mola(frame, fps, CITACOES[i] + 6 + j * 6, {damping: 11, stiffness: 170}) : 0;
                return (
                  <span key={c} style={{padding: `${8 * u}px ${16 * u}px`, borderRadius: 12 * u, fontSize: 25 * u, fontWeight: 600,
                    background: `${t.tom}${e > 0.05 ? '26' : '0d'}`, border: `1px solid ${t.tom}${e > 0.05 ? '88' : '33'}`,
                    color: e > 0.05 ? cor.texto : cor.sub, transform: `scale(${0.85 + Math.max(e, 0) * 0.15})`, display: 'inline-block',
                    whiteSpace: 'nowrap'}}>{c}</span>
                );
              })}
            </div>
            <div style={{marginTop: 'auto', borderTop: `1px solid ${cor.linha}`, paddingTop: 20 * u, opacity: 0.35 + liberou * 0.65}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 10 * u, fontSize: 22 * u, fontWeight: 700, color: liberou > 0.05 ? t.tom : cor.sub,
                textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8 * u}}>
                <Unlock size={24 * u} color={liberou > 0.05 ? t.tom : cor.sub} /> Libera
              </div>
              <div style={{fontSize: 26 * u, lineHeight: 1.35}}>{t.libera}</div>
            </div>
            {/* Brilho que corre de cima a baixo ao liberar */}
            <div style={{position: 'absolute', left: 0, right: 0, height: 120 * u, top: -120 * u + entre(frame, CITACOES[i] + 30, CITACOES[i] + 60) * (r.h + 240 * u),
              background: `linear-gradient(180deg, transparent, ${t.tom}33, transparent)`, opacity: visitado ? 1 : 0}} />
          </div>
        );
      })}

      <CursorAlvo estado={estadoCursor} />
    </AbsoluteFill>
  );
};
