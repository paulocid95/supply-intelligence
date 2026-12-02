// Cena 8: pedido de compra. A tabela editável marca os itens sozinha, vira um arquivo Excel com a aba
// Resumo e uma aba por fornecedor, e o cursor clica em "Baixar pedido de compra (Excel)".
import {Check, Download, FileSpreadsheet, NotebookPen} from 'lucide-react';
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CursorAlvo, EstadoCursor} from '../componentes/CursorAlvo';
import {Gradiente} from '../componentes/Texto';
import {Cabecalho, estiloFase, painel} from '../componentes/Ui';
import {cor, gradienteBotao} from '../tema';
import {entre, fase, mola, pulso, trajeto, useFormato} from '../util';

export const DURACAO_CENA_08 = 330;

const T = {tabela: 10, excel: 120, abas: 150, botao: 215, clique: 262};

const ITENS = [
  {produto: 'iPhone 15 128GB', fornecedor: 'Fornecedor B', qtd: 60, preco: 'R$ 4.200,25', subtotal: 'R$ 252.015,00'},
  {produto: 'Smartwatch X2', fornecedor: 'Fornecedor A', qtd: 20, preco: 'R$ 899,00', subtotal: 'R$ 17.980,00'},
  {produto: 'Fone JBL Tune', fornecedor: 'Fornecedor B', qtd: 30, preco: 'R$ 349,90', subtotal: 'R$ 10.497,00'},
  {produto: 'Carregador USB-C', fornecedor: 'Fornecedor C', qtd: 50, preco: 'R$ 49,90', subtotal: 'R$ 2.495,00'},
];
const ABAS = ['Resumo', 'Fornecedor A', 'Fornecedor B', 'Fornecedor C'];

export const Cena08Pedido: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, u, largura, altura, vertical} = useFormato();
  const cx = largura / 2;
  const saida = entre(frame, DURACAO_CENA_08 - 16, DURACAO_CENA_08);

  const w = (vertical ? 960 : 1300) * u;
  const linhaH = (vertical ? 120 : 84) * u;
  const topo = altura * (vertical ? 0.27 : 0.28);
  const fTabela = fase(frame, fps, T.tabela, T.excel + 8);
  const fExcel = fase(frame, fps, T.excel, DURACAO_CENA_08 + 20);

  // Excel: janela com grade e abas
  const exH = (vertical ? 640 : 480) * u;
  const aba = Math.min(ABAS.length - 1, Math.max(0, Math.floor((frame - T.abas) / 16)));
  const botao = {w: (vertical ? 700 : 620) * u, h: 92 * u};
  const botaoX = cx - botao.w / 2, botaoY = topo + exH + 50 * u;
  const rBotao = {x: botaoX, y: botaoY, w: botao.w, h: botao.h, raio: 18 * u};
  const clicou = mola(frame, fps, T.clique, {damping: 12, stiffness: 140});

  const estadoCursor = (f: number): EstadoCursor => ({
    ...trajeto(f, [
      {f: T.botao, x: cx + 500 * u, y: altura * 0.98},
      {f: T.botao + 30, x: botaoX + botao.w * 0.62, y: botaoY + botao.h * 0.6},
    ]),
    trava: pulso(f, fps, T.botao + 26, DURACAO_CENA_08 - 20, {damping: 18, stiffness: 190}),
    alvo: rBotao,
    aperto: pulso(f, fps, T.clique - 4, T.clique + 4, {damping: 20, stiffness: 300}),
    visivel: entre(f, T.botao, T.botao + 12) * (1 - entre(f, DURACAO_CENA_08 - 24, DURACAO_CENA_08 - 10)),
  });

  return (
    <AbsoluteFill style={{opacity: 1 - saida}}>
      <Cabecalho numero="05" Icone={NotebookPen} rotulo="Pedido de compra" corDestaque={cor.verdeOk}>
        {vertical ? <>Pedido pronto<br /><Gradiente>para enviar</Gradiente></> : <>Pedido pronto <Gradiente>para enviar</Gradiente></>}
      </Cabecalho>

      {/* Tabela editável */}
      {fTabela.v > 0.01 && (
        <div style={{...painel(u, {left: cx - w / 2, top: topo, width: w, padding: `${30 * u}px ${36 * u}px`}),
          ...estiloFase(u, fTabela), transform: `${estiloFase(u, fTabela).transform} scale(${1 - entre(frame, T.excel - 6, T.excel + 8) * 0.15})`}}>
          <div style={{fontSize: 32 * u, fontWeight: 700, marginBottom: 14 * u}}>Pedido de compra</div>
          {ITENS.map((it, i) => {
            const marca = mola(frame, fps, T.tabela + 26 + i * 14, {damping: 11, stiffness: 180});
            const e = mola(frame, fps, T.tabela + 6 + i * 5, {damping: 15});
            return (
              <div key={it.produto} style={{
                display: 'flex', alignItems: 'center', gap: 22 * u, height: linhaH, borderTop: `1px solid ${cor.linha}`,
                opacity: e, transform: `translateY(${(1 - e) * 30 * u}px)`,
              }}>
                <div style={{width: 40 * u, height: 40 * u, borderRadius: 10 * u, display: 'grid', placeItems: 'center', flexShrink: 0,
                  background: marca > 0.05 ? `rgba(79,224,166,${0.9 * marca})` : 'transparent', border: `${2 * u}px solid ${marca > 0.05 ? cor.verdeOk : 'rgba(140,170,255,.4)'}`}}>
                  <Check size={28 * u} color="#06281c" strokeWidth={3.5} style={{transform: `scale(${marca})`}} />
                </div>
                <div style={{flex: 1, display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: vertical ? 4 * u : 20 * u}}>
                  <span style={{fontSize: 28 * u, fontWeight: 600, width: vertical ? undefined : 330 * u}}>{it.produto}</span>
                  <span style={{fontSize: 25 * u, color: cor.sub}}>{it.fornecedor} · {it.qtd} un</span>
                </div>
                <span style={{fontSize: 28 * u, fontWeight: 700, color: marca > 0.5 ? cor.verdeOk : cor.texto}}>{it.subtotal}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Arquivo Excel */}
      {fExcel.v > 0.01 && (
        <AbsoluteFill style={estiloFase(u, fExcel)}>
          <div style={{...painel(u, {left: cx - w / 2, top: topo, width: w, height: exH, overflow: 'hidden', padding: 0,
            border: `1px solid rgba(63,212,138,.35)`})}}>
            <div style={{height: 76 * u, display: 'flex', alignItems: 'center', gap: 16 * u, padding: `0 ${28 * u}px`,
              background: 'linear-gradient(90deg, rgba(33,163,102,.35), rgba(33,163,102,.12))', borderBottom: `1px solid rgba(63,212,138,.3)`}}>
              <FileSpreadsheet size={36 * u} color="#3fd48a" />
              <span style={{fontSize: 28 * u, fontWeight: 700}}>pedido_de_compra.xlsx</span>
            </div>
            {/* Grade de células */}
            <div style={{padding: `${20 * u}px ${28 * u}px`}}>
              {[aba === 0 ? ['Fornecedor', 'Itens', 'Total', 'Chegada'] : ['Produto', 'Qtd', 'Preço', 'Subtotal'],
                ...(aba === 0
                  ? [['Fornecedor A', '1', 'R$ 17.980,00', '09/12'], ['Fornecedor B', '2', 'R$ 262.512,00', '06/12'], ['Fornecedor C', '1', 'R$ 2.495,00', '05/12']]
                  : ITENS.filter((it) => it.fornecedor === ABAS[aba]).map((it) => [it.produto, String(it.qtd), it.preco, it.subtotal]))]
                .map((linha, i) => {
                  const e = mola(frame, fps, Math.max(T.excel + 10, T.abas + aba * 16) + i * 4, {damping: 15});
                  return (
                    <div key={`${aba}-${i}`} style={{display: 'grid', gridTemplateColumns: '2fr 0.7fr 1.3fr 1.1fr', height: (vertical ? 92 : 70) * u,
                      alignItems: 'center', borderBottom: `1px solid rgba(140,170,255,.1)`, opacity: e,
                      fontSize: (i === 0 ? 22 : 25) * u, fontWeight: i === 0 ? 700 : 500, color: i === 0 ? cor.sub : cor.texto,
                      textTransform: i === 0 ? 'uppercase' : 'none', letterSpacing: i === 0 ? '.05em' : 0}}>
                      {linha.map((c, j) => <span key={j} style={{paddingRight: 10 * u, whiteSpace: 'nowrap', overflow: 'hidden'}}>{c}</span>)}
                    </div>
                  );
                })}
            </div>
            {/* Abas */}
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 70 * u, display: 'flex', alignItems: 'flex-end',
              gap: 6 * u, padding: `0 ${20 * u}px`, borderTop: `1px solid rgba(140,170,255,.15)`, background: 'rgba(6,10,23,.5)'}}>
              {ABAS.map((a, i) => {
                const e = mola(frame, fps, T.abas - 20 + i * 6, {damping: 12, stiffness: 160});
                const ativa = i === aba;
                return (
                  <div key={a} style={{padding: `${12 * u}px ${vertical ? 16 * u : 24 * u}px`, borderRadius: `${12 * u}px ${12 * u}px 0 0`,
                    fontSize: (vertical ? 21 : 24) * u, fontWeight: 700, whiteSpace: 'nowrap',
                    background: ativa ? 'rgba(63,212,138,.22)' : 'rgba(255,255,255,.04)', color: ativa ? '#eafff6' : cor.sub,
                    borderTop: `${3 * u}px solid ${ativa ? '#3fd48a' : 'transparent'}`, opacity: e, transform: `translateY(${(1 - e) * 30 * u}px)`}}>
                    {a}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Botão de download */}
          {(() => {
            const e = mola(frame, fps, T.botao, {damping: 13});
            const onda = entre(frame, T.clique, T.clique + 24);
            return (
              <div style={{position: 'absolute', left: botaoX, top: botaoY, width: botao.w, height: botao.h, borderRadius: 18 * u,
                background: gradienteBotao, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 * u, overflow: 'hidden',
                fontSize: 30 * u, fontWeight: 700, opacity: e, transform: `translateY(${(1 - e) * 30 * u}px) scale(${1 - pulso(frame, fps, T.clique - 4, T.clique + 4) * 0.05})`,
                boxShadow: `0 ${12 * u}px ${36 * u}px -${8 * u}px rgba(80,110,240,.8), 0 0 ${60 * u * clicou}px rgba(79,224,166,${0.5 * (1 - onda)})`}}>
                <div style={{position: 'absolute', left: '62%', top: '60%', width: 60 * u, height: 60 * u, borderRadius: '50%',
                  background: 'rgba(255,255,255,.5)', transform: `translate(-50%, -50%) scale(${onda * 14})`, opacity: onda > 0 ? 1 - onda : 0}} />
                {clicou > 0.5 ? <Check size={34 * u} color="#fff" strokeWidth={3} /> : <Download size={32 * u} color="#fff" />}
                {clicou > 0.5 ? 'Pedido baixado' : 'Baixar pedido de compra (Excel)'}
              </div>
            );
          })()}
          <CursorAlvo estado={estadoCursor} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
