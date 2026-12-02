// Cena 11: formato do arquivo. Um Excel com abas e um CSV caem na área de envio, aparecem os limites
// (5 MB e 10.000 linhas por arquivo) e cabeçalhos com nomes diferentes viram a mesma coluna "Produto".
import {ArrowRight, CheckCircle2, FileSpreadsheet, FileText, FileUp, UploadCloud} from 'lucide-react';
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Gradiente} from '../componentes/Texto';
import {Cabecalho, estiloFase, Legenda, painel} from '../componentes/Ui';
import {cor} from '../tema';
import {entre, fase, limitar, mola, useFormato} from '../util';

export const DURACAO_CENA_11 = 370;

const T = {arquivos: 14, selos: 100, colunas: 238};
const SELOS = ['Excel (.xlsx) com abas', 'ou arquivos CSV', 'até 5 MB', 'até 10.000 linhas por arquivo'];
const CABECALHOS = ['Descrição', 'Item', 'Nome do produto'];

export const Cena11Formato: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, u, largura, altura, vertical} = useFormato();
  const cx = largura / 2;
  const palcoY = altura * (vertical ? 0.5 : 0.56);
  const saida = entre(frame, DURACAO_CENA_11 - 16, DURACAO_CENA_11);

  const fArquivos = fase(frame, fps, T.arquivos - 10, T.colunas + 6);
  const fColunas = fase(frame, fps, T.colunas - 6, DURACAO_CENA_11 + 20);

  const zonaW = (vertical ? 900 : 980) * u, zonaH = (vertical ? 460 : 380) * u;
  const zonaY = palcoY - (vertical ? 120 : 60) * u;
  const arquivos = [
    {nome: 'estoque_loja.xlsx', detalhe: 'Estoque · Cotações · Vendas', Icone: FileSpreadsheet, tom: '#3fd48a', dx: -1},
    {nome: 'ocorrencias.csv', detalhe: 'CSV separado', Icone: FileText, tom: cor.azulClaro, dx: 1},
  ];

  return (
    <AbsoluteFill style={{opacity: 1 - saida}}>
      <Cabecalho numero="" Icone={FileUp} rotulo="Formato do arquivo" corDestaque={cor.azulClaro}>
        {vertical ? <>Envie do jeito<br /><Gradiente>que sai do sistema</Gradiente></> : <>Envie do jeito <Gradiente>que sai do sistema</Gradiente></>}
      </Cabecalho>

      {fArquivos.v > 0.01 && (
        <AbsoluteFill style={estiloFase(u, fArquivos)}>
          {/* Área de envio */}
          <div style={{
            position: 'absolute', left: cx - zonaW / 2, top: zonaY - zonaH / 2, width: zonaW, height: zonaH, boxSizing: 'border-box',
            borderRadius: 30 * u, border: `${3 * u}px dashed rgba(140,170,255,.45)`, background: 'rgba(18,28,58,.55)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 40 * u, gap: 12 * u,
          }}>
            <UploadCloud size={70 * u} color={cor.azulClaro} strokeWidth={1.6} />
            <div style={{fontSize: 32 * u, fontWeight: 600}}>Arraste o Excel ou os CSVs aqui</div>
          </div>
          {/* Arquivos caindo na área */}
          {arquivos.map((a, i) => {
            const cai = mola(frame, fps, T.arquivos + i * 16, {damping: 12, stiffness: 110});
            const w = (vertical ? 400 : 420) * u, h = 110 * u;
            const destinoX = cx + a.dx * (vertical ? 215 : 230) * u, destinoY = zonaY + (vertical ? 120 : 90) * u;
            const Icone = a.Icone;
            return (
              <div key={a.nome} style={{
                ...painel(u, {left: destinoX - w / 2, top: destinoY - h / 2, width: w, height: h, borderRadius: 18 * u, background: '#141f42',
                  border: `1px solid ${a.tom}55`}),
                display: 'flex', alignItems: 'center', gap: 18 * u, padding: `0 ${22 * u}px`, opacity: limitar(cai * 2),
                transform: `translateY(${(1 - cai) * -420 * u}px) rotate(${(1 - cai) * a.dx * 18}deg)`,
              }}>
                <div style={{width: 64 * u, height: 64 * u, borderRadius: 14 * u, background: `${a.tom}22`, display: 'grid', placeItems: 'center', flexShrink: 0}}>
                  <Icone size={40 * u} color={a.tom} strokeWidth={1.8} />
                </div>
                <div style={{minWidth: 0}}>
                  <div style={{fontSize: 28 * u, fontWeight: 700, whiteSpace: 'nowrap'}}>{a.nome}</div>
                  <div style={{fontSize: 22 * u, color: cor.sub, whiteSpace: 'nowrap'}}>{a.detalhe}</div>
                </div>
              </div>
            );
          })}
          {/* Selos com os limites */}
          <div style={{position: 'absolute', left: 60 * u, right: 60 * u, top: zonaY + zonaH / 2 + 50 * u, display: 'flex',
            flexWrap: 'wrap', justifyContent: 'center', gap: 16 * u}}>
            {SELOS.map((s, i) => {
              const e = mola(frame, fps, T.selos + i * 12, {damping: 11, stiffness: 150});
              const limite = i >= 2;
              return (
                <span key={s} style={{
                  padding: `${14 * u}px ${26 * u}px`, borderRadius: 999, fontSize: (vertical ? 30 : 30) * u, fontWeight: 700, whiteSpace: 'nowrap',
                  border: `1px solid ${limite ? 'rgba(255,200,87,.5)' : 'rgba(127,182,255,.4)'}`,
                  background: limite ? 'rgba(201,133,0,.14)' : 'rgba(57,135,229,.12)', color: limite ? cor.amarelo : '#cfe2ff',
                  opacity: e, transform: `scale(${0.6 + e * 0.4})`, display: 'inline-block',
                }}>{s}</span>
              );
            })}
          </div>
        </AbsoluteFill>
      )}

      {fColunas.v > 0.01 && (
        <AbsoluteFill style={estiloFase(u, fColunas)}>
          <Legenda texto="Os nomes das colunas não precisam ser iguais aos nossos" topo={palcoY - (vertical ? 330 : 260) * u} v={1} />
          {CABECALHOS.map((c, i) => {
            const e = mola(frame, fps, T.colunas + 6 + i * 7, {damping: 14});
            const junta = entre(frame, T.colunas + 50, T.colunas + 74, 0, 1, (t) => t * t);
            const w = (vertical ? 380 : 400) * u, h = 92 * u, vao = 28 * u;
            const origemX = vertical ? cx - w / 2 : cx - 560 * u;
            const origemY = vertical ? palcoY - 250 * u + i * (h + vao) : palcoY - 150 * u + i * (h + vao);
            const destinoX = vertical ? cx - w / 2 : cx + 160 * u, destinoY = vertical ? palcoY + 230 * u : palcoY - h / 2 + 4 * u;
            return (
              <div key={c} style={{
                ...painel(u, {left: origemX + (destinoX - origemX) * junta, top: origemY + (destinoY - origemY) * junta, width: w, height: h,
                  borderRadius: 18 * u}),
                display: 'flex', alignItems: 'center', padding: `0 ${26 * u}px`, fontFamily: 'Consolas, monospace', fontSize: 32 * u,
                color: cor.sub, opacity: e * (1 - limitar((junta - 0.7) / 0.3)), transform: `translateX(${(1 - e) * -50 * u}px)`,
              }}>{c}</div>
            );
          })}
          {!vertical && (
            <ArrowRight size={60 * u} color={cor.verde} strokeWidth={2.2} style={{position: 'absolute', left: cx - 120 * u, top: palcoY - 30 * u,
              opacity: entre(frame, T.colunas + 24, T.colunas + 40)}} />
          )}
          {(() => {
            const ok = mola(frame, fps, T.colunas + 72, {damping: 10, stiffness: 150});
            const w = (vertical ? 380 : 400) * u, h = 92 * u;
            const x = vertical ? cx - w / 2 : cx + 160 * u, y = vertical ? palcoY + 230 * u : palcoY - h / 2 + 4 * u;
            return (
              <div style={{
                ...painel(u, {left: x, top: y, width: w, height: h, borderRadius: 18 * u, background: `rgba(25,158,112,${0.1 + ok * 0.12})`,
                  border: `${2 * u}px solid rgba(79,224,166,${0.2 + ok * 0.7})`, boxShadow: `0 0 ${50 * u * ok}px rgba(79,224,166,.35)`}),
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${26 * u}px`, fontSize: 38 * u,
                fontWeight: 800, opacity: ok, transform: `scale(${0.8 + ok * 0.2})`,
              }}>
                Produto
                <CheckCircle2 size={40 * u} color={cor.verdeOk} />
              </div>
            );
          })()}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
