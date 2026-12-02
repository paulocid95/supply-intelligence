// Cena 4: higienização. Em cinco trechos que se sucedem no mesmo palco: reconhece as colunas, corrige
// valores, junta as grafias do fornecedor, pergunta na dúvida (Unir / Manter separados) e mostra o relatório.
import {ArrowRight, Check, CheckCircle2, ClipboardList, Sparkles} from 'lucide-react';
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CursorAlvo, EstadoCursor} from '../componentes/CursorAlvo';
import {Gradiente} from '../componentes/Texto';
import {Cabecalho, estiloFase, Legenda, painel} from '../componentes/Ui';
import {cor} from '../tema';
import {entre, fase, limitar, misturar, mola, pulso, useFormato} from '../util';

export const DURACAO_CENA_04 = 540;

// Trechos (quadros): colunas, valores, fornecedores, dúvida, relatório
const T = {colunas: 40, valores: 140, fornecedores: 222, duvida: 310, relatorio: 392};

const COLUNAS = [
  ['Descrição', 'Produto'],
  ['Qtd. estoque', 'Quantidade'],
  ['Vlr unit.', 'Preço'],
  ['Forn.', 'Fornecedor'],
];
const VALORES = [
  {campo: 'Preço', antes: 'R$ 1.299,90', depois: '1.299,90'},
  {campo: 'Quantidade', antes: '12 un', depois: '12'},
  {campo: 'Data', antes: '03/11/26', depois: '03/11/2026'},
];
const GRAFIAS = ['FORNECEDOR B LTDA', 'Forn. B', 'fornecedor b', 'Forn B.', 'B LTDA'];
const RELATORIO = [
  ['Linhas de TOTAL/subtotal removidas', '1'],
  ['Preços convertidos para número (R$, milhar, vírgula decimal)', '38'],
  ['Quantidades com texto corrigidas (ex.: “12 un”, “12,0”)', '21'],
  ['Grafias diferentes unificadas em 6 fornecedores', ''],
  ['Nomes de produto padronizados (espaços e maiúsculas)', '17'],
];

export const Cena04Higienizacao: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, u, largura, altura, vertical} = useFormato();
  const cx = largura / 2;
  const palcoY = altura * (vertical ? 0.52 : 0.6);
  const legendaY = palcoY - (vertical ? 400 : 300) * u;
  const saidaCena = entre(frame, DURACAO_CENA_04 - 16, DURACAO_CENA_04);

  const fColunas = fase(frame, fps, T.colunas, T.valores);
  const fValores = fase(frame, fps, T.valores, T.fornecedores);
  const fForn = fase(frame, fps, T.fornecedores, T.duvida);
  const fDuvida = fase(frame, fps, T.duvida, T.relatorio);
  const fRelatorio = fase(frame, fps, T.relatorio, DURACAO_CENA_04 + 20);

  // ---------- Trecho 1: colunas reconhecidas ----------
  const chipW = (vertical ? 330 : 380) * u, setaW = (vertical ? 130 : 190) * u, linhaH = 96 * u, vaoLinha = 24 * u;
  const blocoW = chipW * 2 + setaW;
  const colunasTopo = palcoY - (COLUNAS.length * linhaH + (COLUNAS.length - 1) * vaoLinha) / 2;

  // ---------- Trecho 4: dúvida ----------
  const duvidaW = (vertical ? 960 : 1200) * u, duvidaH = (vertical ? 480 : 440) * u;
  const duvidaX = cx - duvidaW / 2, duvidaY = palcoY - duvidaH / 2;
  const botaoUnir = {x: duvidaX + 50 * u, y: duvidaY + duvidaH - 120 * u, w: 220 * u, h: 76 * u, raio: 16 * u};
  const CLIQUE = T.duvida + 46;
  const escolhido = mola(frame, fps, CLIQUE, {damping: 13, stiffness: 160});
  const estadoCursor = (f: number): EstadoCursor => ({
    x: misturar(cx + 520 * u, botaoUnir.x + botaoUnir.w * 0.6, entre(f, T.duvida + 6, T.duvida + 34)),
    y: misturar(palcoY + 380 * u, botaoUnir.y + botaoUnir.h * 0.6, entre(f, T.duvida + 6, T.duvida + 34)),
    trava: pulso(f, fps, T.duvida + 30, T.relatorio - 14, {damping: 18, stiffness: 190}),
    alvo: botaoUnir,
    aperto: pulso(f, fps, CLIQUE - 4, CLIQUE + 3, {damping: 20, stiffness: 300}),
    visivel: entre(f, T.duvida + 4, T.duvida + 14) * (1 - entre(f, T.relatorio - 14, T.relatorio)),
  });

  // ---------- Trecho 5: relatório ----------
  const relW = (vertical ? 960 : 1240) * u;
  const itemH = (vertical ? 108 : 78) * u;
  const relH = 130 * u + RELATORIO.length * itemH;

  return (
    <AbsoluteFill style={{opacity: 1 - saidaCena}}>
      <Cabecalho numero="01" Icone={Sparkles} rotulo="Higienização" corDestaque={cor.verde}>
        {vertical ? <>Sua planilha,<br /><Gradiente>limpa e padronizada</Gradiente></> : <>Sua planilha, <Gradiente>limpa e padronizada</Gradiente></>}
      </Cabecalho>

      {/* 1. Reconhece as colunas */}
      {fColunas.v > 0.01 && (
        <AbsoluteFill style={estiloFase(u, fColunas)}>
          <Legenda texto="Reconhece as colunas, mesmo com nomes diferentes" topo={legendaY} v={1} />
          {COLUNAS.map(([de, para], i) => {
            const ini = T.colunas + 10 + i * 12;
            const e = mola(frame, fps, ini, {damping: 15});
            const seta = entre(frame, ini + 8, ini + 24);
            const ok = mola(frame, fps, ini + 20, {damping: 11, stiffness: 160});
            const y = colunasTopo + i * (linhaH + vaoLinha);
            const x0 = cx - blocoW / 2;
            return (
              <React.Fragment key={de}>
                <div style={{
                  ...painel(u, {left: x0, top: y, width: chipW, height: linhaH, borderRadius: 18 * u}),
                  display: 'flex', alignItems: 'center', padding: `0 ${26 * u}px`, opacity: e,
                  transform: `translateX(${(1 - e) * -60 * u}px)`, fontFamily: 'Consolas, monospace', fontSize: 32 * u, color: cor.sub,
                }}>{de}</div>
                <div style={{
                  position: 'absolute', left: x0 + chipW + 20 * u, top: y + linhaH / 2 - 2 * u, height: 4 * u, borderRadius: 4 * u,
                  width: (setaW - 40 * u) * seta, background: `linear-gradient(90deg, ${cor.azulClaro}, ${cor.verde})`,
                  boxShadow: `0 0 ${12 * u}px ${cor.verde}88`,
                }} />
                <ArrowRight size={38 * u} color={cor.verde} strokeWidth={2.4} style={{
                  position: 'absolute', left: x0 + chipW + setaW - 44 * u, top: y + linhaH / 2 - 19 * u, opacity: seta,
                }} />
                <div style={{
                  ...painel(u, {left: x0 + chipW + setaW, top: y, width: chipW, height: linhaH, borderRadius: 18 * u,
                    border: `${1.5 * u}px solid rgba(79,224,166,${0.2 + ok * 0.5})`, background: `rgba(25,158,112,${0.08 + ok * 0.1})`}),
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${26 * u}px`,
                  opacity: limitar(seta * 1.5), transform: `scale(${0.9 + ok * 0.1})`, fontSize: 34 * u, fontWeight: 700,
                }}>
                  {para}
                  <CheckCircle2 size={36 * u} color={cor.verdeOk} style={{transform: `scale(${ok})`}} />
                </div>
              </React.Fragment>
            );
          })}
        </AbsoluteFill>
      )}

      {/* 2. Corrige preços, quantidades e datas */}
      {fValores.v > 0.01 && (
        <AbsoluteFill style={estiloFase(u, fValores)}>
          <Legenda texto="Corrige preços, quantidades e datas" topo={legendaY} v={1} />
          {VALORES.map((v, i) => {
            const w = (vertical ? 900 : 980) * u, h = 120 * u, vao = 30 * u;
            const y = palcoY - (VALORES.length * h + (VALORES.length - 1) * vao) / 2 + i * (h + vao);
            const e = mola(frame, fps, T.valores + 6 + i * 8, {damping: 15});
            const troca = mola(frame, fps, T.valores + 26 + i * 14, {damping: 14, stiffness: 130});
            return (
              <div key={v.campo} style={{
                ...painel(u, {left: cx - w / 2, top: y, width: w, height: h, borderRadius: 22 * u}),
                display: 'flex', alignItems: 'center', padding: `0 ${34 * u}px`, gap: 30 * u, opacity: e,
                transform: `translateY(${(1 - e) * 40 * u}px)`,
              }}>
                <div style={{width: 210 * u, fontSize: 28 * u, color: cor.sub, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em'}}>{v.campo}</div>
                <div style={{position: 'relative', flex: 1, height: h, overflow: 'hidden'}}>
                  <div style={{
                    position: 'absolute', top: '50%', left: 0, fontSize: 44 * u, fontWeight: 600, color: '#ffb3bd',
                    fontFamily: 'Consolas, monospace', whiteSpace: 'pre',
                    transform: `translateY(-50%) translateY(${-troca * 90 * u}px)`, opacity: 1 - troca, filter: `blur(${troca * 8 * u}px)`,
                    textDecoration: troca > 0.02 ? 'line-through' : 'none',
                  }}>{v.antes}</div>
                  <div style={{
                    position: 'absolute', top: '50%', left: 0, display: 'flex', alignItems: 'center', gap: 18 * u,
                    fontSize: 48 * u, fontWeight: 800, color: cor.verdeOk,
                    transform: `translateY(-50%) translateY(${(1 - troca) * 90 * u}px)`, opacity: troca,
                  }}>
                    {v.depois}
                    <Check size={40 * u} color={cor.verdeOk} strokeWidth={3} />
                  </div>
                </div>
              </div>
            );
          })}
        </AbsoluteFill>
      )}

      {/* 3. Junta as grafias do mesmo fornecedor */}
      {fForn.v > 0.01 && (
        <AbsoluteFill style={estiloFase(u, fForn)}>
          <Legenda texto="Junta os nomes repetidos do mesmo fornecedor" topo={legendaY} v={1} />
          {GRAFIAS.map((g, i) => {
            const ang = (i / GRAFIAS.length) * Math.PI * 2 - Math.PI / 2;
            const raioX = (vertical ? 300 : 470) * u, raioY = (vertical ? 260 : 190) * u;
            const e = mola(frame, fps, T.fornecedores + 4 + i * 5, {damping: 12});
            const junta = entre(frame, T.fornecedores + 40 + i * 2, T.fornecedores + 62, 0, 1, (x) => x * x);
            const flutua = Math.sin((frame + i * 20) / 14) * 8 * u;
            const x = cx + Math.cos(ang) * raioX * (1 - junta), y = palcoY + Math.sin(ang) * raioY * (1 - junta) + flutua * (1 - junta);
            return (
              <div key={g} style={{
                position: 'absolute', left: x, top: y, padding: `${16 * u}px ${28 * u}px`, borderRadius: 999, whiteSpace: 'nowrap',
                transform: `translate(-50%, -50%) scale(${e * (1 - junta * 0.6)}) rotate(${(1 - e) * 20}deg)`, opacity: e * (1 - junta),
                background: 'rgba(20,31,66,.9)', border: `1px solid rgba(140,170,255,.35)`, fontSize: 34 * u, fontWeight: 600,
                fontFamily: 'Consolas, monospace',
              }}>{g}</div>
            );
          })}
          {(() => {
            const m = mola(frame, fps, T.fornecedores + 58, {damping: 10, stiffness: 140});
            const brilho = Math.max(0, 1 - entre(frame, T.fornecedores + 58, T.fornecedores + 80)) * 0.8;
            return (
              <>
                <div style={{
                  position: 'absolute', left: cx, top: palcoY, transform: `translate(-50%, -50%) scale(${m})`, opacity: m,
                  padding: `${24 * u}px ${44 * u}px`, borderRadius: 999, fontSize: 52 * u, fontWeight: 800, whiteSpace: 'nowrap',
                  background: 'rgba(25,158,112,.2)', border: `${2 * u}px solid ${cor.verdeOk}`, color: '#eafff6',
                  boxShadow: `0 0 ${(40 + brilho * 80) * u}px rgba(79,224,166,${0.35 + brilho * 0.4})`,
                  display: 'flex', alignItems: 'center', gap: 18 * u,
                }}>
                  <CheckCircle2 size={50 * u} color={cor.verdeOk} />
                  Fornecedor B
                </div>
                <div style={{
                  position: 'absolute', left: 0, right: 0, top: palcoY + 110 * u, textAlign: 'center', fontSize: 34 * u, fontWeight: 600,
                  color: cor.sub, opacity: entre(frame, T.fornecedores + 66, T.fornecedores + 80),
                }}>5 grafias → 1 fornecedor</div>
              </>
            );
          })()}
        </AbsoluteFill>
      )}

      {/* 4. Pergunta quando tem dúvida */}
      {fDuvida.v > 0.01 && (
        <AbsoluteFill style={estiloFase(u, fDuvida)}>
          <Legenda texto="Pergunta para você quando tem dúvida" topo={legendaY} v={1} />
          <div style={{
            ...painel(u, {left: duvidaX, top: duvidaY, width: duvidaW, height: duvidaH, padding: 50 * u,
              border: `1px solid rgba(255,200,87,.35)`}),
          }}>
            <div style={{fontSize: 28 * u, color: cor.amarelo, fontWeight: 600, marginBottom: 20 * u}}>
              Parece a mesma coisa escrita de jeitos diferentes
            </div>
            <div style={{fontSize: (vertical ? 40 : 42) * u, lineHeight: 1.3}}>
              Fornecedor: <b>Mundo Pet</b> parece ser <b>Mundo Pet Atacado</b>?
            </div>
            <div style={{color: cor.sub, fontSize: 28 * u, marginTop: 8 * u}}>Um nome contém o outro</div>
          </div>
          {/* Botões Unir / Manter separados (como o controle segmentado do app) */}
          {[{rotulo: 'Unir', x: botaoUnir.x, w: botaoUnir.w}, {rotulo: 'Manter separados', x: botaoUnir.x + botaoUnir.w + 16 * u, w: 340 * u}].map((b, i) => {
            const sel = i === 0 ? escolhido : 0;
            return (
              <div key={b.rotulo} style={{
                position: 'absolute', left: b.x, top: botaoUnir.y, width: b.w, height: botaoUnir.h, borderRadius: 16 * u,
                display: 'grid', placeItems: 'center', fontSize: 32 * u, fontWeight: 700, boxSizing: 'border-box',
                background: sel > 0.02 ? `rgba(79,224,166,${0.25 * sel})` : 'rgba(255,255,255,.05)',
                border: `${1.5 * u}px solid ${sel > 0.02 ? `rgba(79,224,166,${0.4 + sel * 0.6})` : cor.linha}`,
                color: sel > 0.5 ? '#eafff6' : cor.texto, transform: `scale(${1 + sel * 0.04 - pulso(frame, fps, CLIQUE - 4, CLIQUE + 3) * 0.05})`,
              }}>{b.rotulo}</div>
            );
          })}
          <CursorAlvo estado={estadoCursor} />
        </AbsoluteFill>
      )}

      {/* 5. Relatório */}
      {fRelatorio.v > 0.01 && (
        <AbsoluteFill style={estiloFase(u, fRelatorio)}>
          <Legenda texto="E mostra tudo o que foi corrigido" topo={palcoY - relH / 2 - 80 * u} v={1} />
          <div style={{
            ...painel(u, {left: cx - relW / 2, top: palcoY - relH / 2, width: relW, height: relH, padding: `${40 * u}px ${48 * u}px`}),
          }}>
            <div style={{display: 'flex', alignItems: 'center', gap: 16 * u, fontSize: 36 * u, fontWeight: 800, marginBottom: 18 * u}}>
              <ClipboardList size={40 * u} color={cor.azulClaro} /> Relatório da higienização
            </div>
            {RELATORIO.map(([texto, qtd], i) => {
              const e = mola(frame, fps, T.relatorio + 14 + i * 10, {damping: 14});
              return (
                <div key={texto} style={{
                  display: 'flex', alignItems: 'center', gap: 18 * u, height: itemH, borderTop: `1px solid ${cor.linha}`,
                  opacity: e, transform: `translateX(${(1 - e) * 50 * u}px)`, fontSize: (vertical ? 30 : 29) * u,
                }}>
                  <CheckCircle2 size={34 * u} color={cor.verdeOk} style={{flexShrink: 0, transform: `scale(${e})`}} />
                  <span style={{flex: 1}}>{texto}</span>
                  {qtd && <b style={{fontSize: 34 * u, color: cor.verdeOk}}>{qtd}</b>}
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
