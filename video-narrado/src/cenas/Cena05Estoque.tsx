// Cena 5: saúde do estoque. Indicadores contando, capital parado por categoria e o alerta de ruptura,
// no estilo da aba "Visão Geral & Ruptura" do painel.
import {AlertTriangle, Boxes, Gauge, Package, Wallet} from 'lucide-react';
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CursorAlvo, EstadoCursor} from '../componentes/CursorAlvo';
import {Gradiente} from '../componentes/Texto';
import {Cabecalho, Etiqueta, painel} from '../componentes/Ui';
import {cor} from '../tema';
import {entre, mola, pulso, trajeto, useFormato} from '../util';

export const DURACAO_CENA_05 = 360;

const CATEGORIAS = [
  ['Smartphones', 64], ['Notebooks', 48], ['Áudio', 22], ['Acessórios', 18], ['Wearables', 16], ['Tablets', 14],
] as const;
const ALERTAS = [
  {produto: 'iPhone 15 128GB', qtd: 0, status: 'Crítico', tom: cor.vermelho},
  {produto: 'Smartwatch X2', qtd: 0, status: 'Crítico', tom: cor.vermelho},
  {produto: 'Fone JBL Tune', qtd: 3, status: 'Alerta', tom: cor.amarelo},
  {produto: 'Carregador USB-C', qtd: 5, status: 'Alerta', tom: cor.amarelo},
];

// Quadros (provisórios): produtos, capital, ruptura, alerta
const K_PRODUTOS = 66, K_CAPITAL = 112, K_RUPTURA = 170, ALERTA = 206;

export const Cena05Estoque: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, u, largura, altura, vertical} = useFormato();
  const saida = entre(frame, DURACAO_CENA_05 - 16, DURACAO_CENA_05);

  // ---------- Layout ----------
  const margem = vertical ? 60 * u : (largura - 1410 * u) / 2;
  const larguraUtil = largura - 2 * margem;
  const vaoK = (vertical ? 20 : 30) * u;
  const kW = (larguraUtil - 2 * vaoK) / 3, kH = (vertical ? 190 : 170) * u;
  const kY = altura * (vertical ? 0.235 : 0.285);
  const painelY = kY + kH + (vertical ? 40 : 30) * u;
  const graficoW = vertical ? larguraUtil : 760 * u, graficoH = (vertical ? 500 : 460) * u;
  const alertaX = vertical ? margem : margem + graficoW + 30 * u;
  const alertaY = vertical ? painelY + graficoH + 40 * u : painelY;
  const alertaW = vertical ? larguraUtil : larguraUtil - graficoW - 30 * u, alertaH = (vertical ? 500 : 460) * u;

  const kpis = [
    {Icone: Package, rotulo: 'Produtos', inicio: K_PRODUTOS, valor: 248, formato: (n: number) => String(Math.round(n)), tom: cor.texto},
    {Icone: Wallet, rotulo: 'Capital parado', inicio: K_CAPITAL, valor: 182, formato: (n: number) => `R$ ${Math.round(n)} mil`, tom: cor.texto},
    {Icone: AlertTriangle, rotulo: 'Em ruptura', inicio: K_RUPTURA, valor: 7, formato: (n: number) => String(Math.round(n)), tom: cor.vermelho},
  ];
  const retKpi = (i: number) => ({x: margem + i * (kW + vaoK), y: kY, w: kW, h: kH, raio: 22 * u});

  // ---------- Cursor: trava em "Em ruptura" e depois no alerta ----------
  const rRuptura = retKpi(2);
  const rAlerta = {x: alertaX, y: alertaY, w: alertaW, h: alertaH, raio: 26 * u};
  const pontos = [
    {f: K_RUPTURA - 30, x: largura * 0.5, y: altura * 0.98},
    {f: K_RUPTURA + 4, x: rRuptura.x + rRuptura.w * 0.6, y: rRuptura.y + rRuptura.h * 0.6},
    {f: ALERTA + 4, x: rRuptura.x + rRuptura.w * 0.6, y: rRuptura.y + rRuptura.h * 0.6},
    {f: ALERTA + 26, x: rAlerta.x + rAlerta.w * 0.55, y: rAlerta.y + rAlerta.h * 0.45},
  ];
  const estadoCursor = (f: number): EstadoCursor => {
    const noAlerta = f >= ALERTA + 12;
    return {
      ...trajeto(f, pontos),
      trava: noAlerta
        ? pulso(f, fps, ALERTA + 22, DURACAO_CENA_05 - 30, {damping: 18, stiffness: 160})
        : pulso(f, fps, K_RUPTURA + 2, ALERTA + 2, {damping: 18, stiffness: 190}),
      alvo: noAlerta ? rAlerta : rRuptura,
      visivel: entre(f, K_RUPTURA - 30, K_RUPTURA - 16) * (1 - entre(f, DURACAO_CENA_05 - 30, DURACAO_CENA_05 - 14)),
    };
  };

  const maximo = Math.max(...CATEGORIAS.map(([, v]) => v));
  const alertaEntra = mola(frame, fps, ALERTA, {damping: 15});

  return (
    <AbsoluteFill style={{opacity: 1 - saida}}>
      <Cabecalho numero="02" Icone={Gauge} rotulo="Saúde do estoque" corDestaque={cor.azulClaro}>
        {vertical ? <>Seu estoque<br /><Gradiente>em um olhar</Gradiente></> : <>Seu estoque <Gradiente>em um olhar</Gradiente></>}
      </Cabecalho>

      {/* Indicadores */}
      {kpis.map((k, i) => {
        const r = retKpi(i);
        const e = mola(frame, fps, k.inicio - 6, {damping: 14});
        const n = k.valor * entre(frame, k.inicio, k.inicio + 40, 0, 1);
        const alerta = i === 2 ? (Math.sin(frame / 5) + 1) / 2 * entre(frame, k.inicio + 30, k.inicio + 40) : 0;
        const Icone = k.Icone;
        return (
          <div key={k.rotulo} style={{
            ...painel(u, {left: r.x, top: r.y, width: r.w, height: r.h, padding: `${26 * u}px ${30 * u}px`, borderRadius: r.raio,
              border: i === 2 ? `1px solid rgba(255,122,138,${0.25 + alerta * 0.5})` : `1px solid ${cor.linha}`,
              boxShadow: i === 2 ? `0 0 ${50 * u * alerta}px rgba(255,90,110,.35)` : undefined}),
            opacity: e, transform: `translateY(${(1 - e) * 40 * u}px) scale(${0.92 + e * 0.08})`,
          }}>
            <div style={{display: 'flex', alignItems: 'center', gap: 12 * u, fontSize: (vertical ? 26 : 28) * u, color: cor.sub, whiteSpace: 'nowrap'}}>
              <Icone size={30 * u} color={i === 2 ? cor.vermelho : cor.azulClaro} /> {k.rotulo}
            </div>
            <div style={{fontSize: (vertical ? 54 : 64) * u, fontWeight: 800, marginTop: 12 * u, color: k.tom, letterSpacing: '-.02em', whiteSpace: 'nowrap'}}>
              {k.formato(n)}
            </div>
          </div>
        );
      })}

      {/* Capital por categoria */}
      {(() => {
        const e = mola(frame, fps, K_CAPITAL + 4, {damping: 15});
        const barrasTopo = 110 * u, rotuloH = 60 * u;
        const areaH = graficoH - barrasTopo - rotuloH - 30 * u;
        const barraVao = 22 * u, barraW = (graficoW - 80 * u - barraVao * (CATEGORIAS.length - 1)) / CATEGORIAS.length;
        return (
          <div style={{
            ...painel(u, {left: margem, top: painelY, width: graficoW, height: graficoH, padding: `${32 * u}px ${40 * u}px`}),
            opacity: e, transform: `translateY(${(1 - e) * 50 * u}px)`,
          }}>
            <div style={{display: 'flex', alignItems: 'center', gap: 12 * u, fontSize: 30 * u, fontWeight: 700}}>
              <Boxes size={32 * u} color={cor.azulClaro} /> Capital imobilizado por categoria
            </div>
            {CATEGORIAS.map(([nome, valor], i) => {
              const cresce = mola(frame, fps, K_CAPITAL + 14 + i * 6, {damping: 12, stiffness: 90});
              const h = (valor / maximo) * areaH * cresce;
              const x = 40 * u + i * (barraW + barraVao);
              return (
                <React.Fragment key={nome}>
                  <div style={{
                    position: 'absolute', left: x, top: barrasTopo + areaH - h + 30 * u, width: barraW, height: h,
                    borderRadius: `${10 * u}px ${10 * u}px ${4 * u}px ${4 * u}px`, background: 'linear-gradient(180deg,#5aa2ff,#2f62c9)',
                    boxShadow: `0 0 ${20 * u}px rgba(90,162,255,.25)`,
                  }} />
                  <div style={{
                    position: 'absolute', left: x, width: barraW, top: barrasTopo + areaH - h - 6 * u, textAlign: 'center',
                    fontSize: 22 * u, fontWeight: 700, opacity: cresce,
                  }}>{Math.round(valor * cresce)}k</div>
                  <div style={{
                    position: 'absolute', left: x - 10 * u, width: barraW + 20 * u, top: barrasTopo + areaH + 44 * u, textAlign: 'center',
                    fontSize: 18 * u, color: cor.sub, whiteSpace: 'nowrap',
                  }}>{nome}</div>
                </React.Fragment>
              );
            })}
          </div>
        );
      })()}

      {/* Alerta de ruptura */}
      <div style={{
        ...painel(u, {left: alertaX, top: alertaY, width: alertaW, height: alertaH, padding: `${32 * u}px ${36 * u}px`,
          border: `1px solid rgba(255,122,138,${0.2 + alertaEntra * 0.25})`}),
        opacity: alertaEntra, transform: `translateX(${(1 - alertaEntra) * 120 * u}px)`,
      }}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12 * u, fontSize: 30 * u, fontWeight: 700, marginBottom: 16 * u}}>
          <AlertTriangle size={32 * u} color={cor.vermelho} /> Alerta de ruptura
        </div>
        {ALERTAS.map((a, i) => {
          const e = mola(frame, fps, ALERTA + 10 + i * 8, {damping: 14});
          return (
            <div key={a.produto} style={{
              display: 'flex', alignItems: 'center', gap: 16 * u, height: (alertaH - 130 * u) / ALERTAS.length,
              borderTop: `1px solid ${cor.linha}`, opacity: e, transform: `translateX(${(1 - e) * 40 * u}px)`,
            }}>
              <span style={{flex: 1, fontSize: 28 * u, fontWeight: 600}}>{a.produto}</span>
              <span style={{fontSize: 26 * u, color: cor.sub, width: 90 * u, textAlign: 'right'}}>{a.qtd} un</span>
              <Etiqueta texto={a.status} tom={a.tom} tamanho={22} style={{width: 150 * u, justifyContent: 'center'}} />
            </div>
          );
        })}
      </div>

      <CursorAlvo estado={estadoCursor} />
    </AbsoluteFill>
  );
};
