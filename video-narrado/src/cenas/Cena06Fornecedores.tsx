// Cena 6: ranking e risco dos fornecedores. A nota de 0 a 100 num anel, o que a compõe, como o histórico
// derruba a nota, as três classes e a comparação de ofertas em que o mais barato (🔴) não é recomendado.
import {Ban, Gavel, PackageX, ShieldCheck, Star, Timer, Wallet} from 'lucide-react';
import React from 'react';
import {AbsoluteFill, interpolateColors, useCurrentFrame} from 'remotion';
import {CursorAlvo, EstadoCursor} from '../componentes/CursorAlvo';
import {Gradiente} from '../componentes/Texto';
import {Cabecalho, estiloFase, Etiqueta, painel} from '../componentes/Ui';
import {cor} from '../tema';
import {entre, fase, limitar, misturar, mola, pulso, trajeto, useFormato} from '../util';

export const DURACAO_CENA_06 = 660;

// Trechos (quadros): nota, composição, histórico, classes, ofertas
const T = {nota: 88, composicao: 152, historico: 263, classes: 382, ofertas: 488};

const PESOS = [
  {nome: 'Preço', peso: 30, tom: cor.verde},
  {nome: 'Prazo', peso: 20, tom: cor.azulClaro},
  {nome: 'Lote mínimo', peso: 10, tom: cor.lilas},
  {nome: 'Confiabilidade', peso: 40, tom: '#f0a6ff'},
];
const OCORRENCIAS = [
  {Icone: Timer, texto: 'Atraso na entrega', situacao: 'Resolvido', efeito: '−8', grave: false},
  {Icone: PackageX, texto: 'Item com defeito', situacao: 'Resolvido', efeito: '−8', grave: false},
  {Icone: Gavel, texto: 'Processo judicial', situacao: 'Em aberto', efeito: 'Perigoso direto', grave: true},
];
const NOTAS_D = [92, 84, 76, 47];   // nota do Fornecedor D a cada ocorrência
const CLASSES = [
  {nome: 'Bom', faixa: '75 ou mais', tom: cor.verdeOk, exemplo: 'Fornecedor B · 86'},
  {nome: 'Médio', faixa: '50 a 74', tom: cor.amarelo, exemplo: 'Fornecedor A · 71'},
  {nome: 'Perigoso', faixa: 'abaixo de 50', tom: cor.vermelho, exemplo: 'Fornecedor D · 47'},
];
const OFERTAS = [
  {fornecedor: 'Fornecedor D', preco: 'R$ 4.189,00', prazo: '6 dias', classe: 2},
  {fornecedor: 'Fornecedor B', preco: 'R$ 4.200,25', prazo: '4 dias', classe: 0},
  {fornecedor: 'Fornecedor A', preco: 'R$ 4.259,90', prazo: '9 dias', classe: 1},
];

const tomDaNota = (n: number) => (n >= 75 ? cor.verdeOk : n >= 50 ? cor.amarelo : cor.vermelho);
const classeDaNota = (n: number) => (n >= 75 ? 0 : n >= 50 ? 1 : 2);

export const Cena06Fornecedores: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, u, largura, altura, vertical} = useFormato();
  const cx = largura / 2;
  const saidaCena = entre(frame, DURACAO_CENA_06 - 16, DURACAO_CENA_06);

  // ---------- Anel da nota ----------
  const R = (vertical ? 185 : 200) * u, espessura = 30 * u, circ = 2 * Math.PI * R;
  const vaiParaLado = vertical ? 0 : mola(frame, fps, T.composicao - 10, {damping: 18, stiffness: 90});
  const anelX = vertical ? cx : misturar(cx, largura * 0.3, vaiParaLado);
  const anelY = altura * (vertical ? 0.37 : 0.6);
  const anelEntra = mola(frame, fps, T.nota - 10, {damping: 14});
  const anelSai = entre(frame, T.ofertas - 4, T.ofertas + 14);

  // Nota exibida: Fornecedor B (86) até o histórico; depois Fornecedor D caindo a cada ocorrência
  const noHistorico = frame >= T.historico;
  const passosD = OCORRENCIAS.map((_, i) => mola(frame, fps, T.historico + 26 + i * 26, {damping: 16, stiffness: 110}));
  const notaD = NOTAS_D[0] + passosD.reduce((s, p, i) => s + p * (NOTAS_D[i + 1] - NOTAS_D[i]), 0);
  const nota = noHistorico ? notaD : 86 * entre(frame, T.nota + 10, T.nota + 70);
  const preenchido = noHistorico ? notaD / 100 : 0.86 * entre(frame, T.nota + 10, T.nota + 70);
  const segmentado = pulso(frame, fps, T.composicao + 2, T.historico, {damping: 18});
  const tomAnel = noHistorico
    ? interpolateColors(notaD, [47, 60, 76, 92], [cor.vermelho, cor.amarelo, cor.amarelo, cor.verdeOk])
    : cor.verdeOk;
  const trocaFornecedor = entre(frame, T.historico - 6, T.historico + 8);

  // ---------- Painel da direita (ou de baixo, na vertical) ----------
  const painelX = vertical ? 60 * u : largura * 0.5;
  const painelW = vertical ? largura - 120 * u : largura * 0.5 - 150 * u;
  const painelY = vertical ? altura * 0.56 : altura * 0.6 - 230 * u;
  const painelH = (vertical ? 560 : 460) * u;
  const fComp = fase(frame, fps, T.composicao - 6, T.historico);
  const fHist = fase(frame, fps, T.historico + 4, T.classes);
  const fClasses = fase(frame, fps, T.classes, T.ofertas);

  // ---------- Ofertas ----------
  const fOfertas = fase(frame, fps, T.ofertas + 4, DURACAO_CENA_06 + 20);
  const tabelaW = (vertical ? 960 : 1320) * u;
  const linhaH = (vertical ? 170 : 128) * u;
  const tabelaY = altura * (vertical ? 0.36 : 0.36);
  const tabelaX = cx - tabelaW / 2;
  const retLinha = (i: number) => ({x: tabelaX, y: tabelaY + 110 * u + i * (linhaH + 18 * u), w: tabelaW, h: linhaH, raio: 20 * u});
  const MAIS_BARATO = T.ofertas + 30, DESCARTA = T.ofertas + 58, MELHOR = T.ofertas + 96;
  const descarta = mola(frame, fps, DESCARTA, {damping: 14});
  const melhor = mola(frame, fps, MELHOR, {damping: 11, stiffness: 150});

  const rMelhor = retLinha(1);
  const estadoCursor = (f: number): EstadoCursor => ({
    ...trajeto(f, [
      {f: T.ofertas + 20, x: cx + 300 * u, y: altura * 0.98},
      {f: DESCARTA - 6, x: retLinha(0).x + tabelaW * 0.3, y: retLinha(0).y + linhaH * 0.6},
      {f: MELHOR - 16, x: retLinha(0).x + tabelaW * 0.3, y: retLinha(0).y + linhaH * 0.6},
      {f: MELHOR - 2, x: rMelhor.x + tabelaW * 0.4, y: rMelhor.y + linhaH * 0.6},
    ]),
    trava: f < MELHOR - 14
      ? pulso(f, fps, DESCARTA - 8, MELHOR - 16, {damping: 18, stiffness: 190})
      : pulso(f, fps, MELHOR - 4, DURACAO_CENA_06 - 24, {damping: 18, stiffness: 190}),
    alvo: f < MELHOR - 10 ? retLinha(0) : rMelhor,
    aperto: pulso(f, fps, MELHOR - 2, MELHOR + 5, {damping: 20, stiffness: 300}),
    visivel: entre(f, T.ofertas + 20, T.ofertas + 32) * (1 - entre(f, DURACAO_CENA_06 - 24, DURACAO_CENA_06 - 10)),
  });

  return (
    <AbsoluteFill style={{opacity: 1 - saidaCena}}>
      <Cabecalho numero="03" Icone={ShieldCheck} rotulo="Ranking de fornecedores" corDestaque={cor.lilas}>
        {vertical ? <>Compre de quem<br /><Gradiente>é confiável</Gradiente></> : <>Compre de quem <Gradiente>é confiável</Gradiente></>}
      </Cabecalho>

      {/* Anel com a nota */}
      {anelSai < 1 && (
        <div style={{
          position: 'absolute', left: anelX - R - espessura, top: anelY - R - espessura, width: 2 * (R + espessura), height: 2 * (R + espessura),
          opacity: anelEntra * (1 - anelSai), transform: `scale(${(0.8 + anelEntra * 0.2) * (1 - anelSai * 0.2)})`,
        }}>
          <svg width={2 * (R + espessura)} height={2 * (R + espessura)} style={{transform: 'rotate(-90deg)'}}>
            <circle cx={R + espessura} cy={R + espessura} r={R} fill="none" stroke="rgba(140,170,255,.12)" strokeWidth={espessura} />
            {/* Nota única */}
            <circle cx={R + espessura} cy={R + espessura} r={R} fill="none" stroke={tomAnel} strokeWidth={espessura}
              strokeLinecap="round" strokeDasharray={`${circ * preenchido} ${circ}`} opacity={1 - segmentado}
              style={{filter: `drop-shadow(0 0 ${14 * u}px ${tomAnel})`}} />
            {/* Composição: quatro fatias pelos pesos */}
            {PESOS.map((p, i) => {
              const antes = PESOS.slice(0, i).reduce((s, k) => s + k.peso, 0) / 100;
              const enche = entre(frame, T.composicao + 6 + i * 22, T.composicao + 24 + i * 22);
              const tam = (p.peso / 100) * circ - 8 * u;
              return (
                <circle key={p.nome} cx={R + espessura} cy={R + espessura} r={R} fill="none" stroke={p.tom} strokeWidth={espessura}
                  strokeDasharray={`${Math.max(0, tam * enche)} ${circ}`} strokeDashoffset={-antes * circ} opacity={segmentado} />
              );
            })}
          </svg>
          <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{fontSize: 132 * u, fontWeight: 800, letterSpacing: '-.04em', lineHeight: 1, color: noHistorico ? tomAnel : cor.texto}}>
              {Math.round(nota)}
            </div>
            <div style={{fontSize: 26 * u, color: cor.sub, marginTop: 6 * u}}>de 100</div>
            <div style={{position: 'relative', height: 44 * u, width: 360 * u, marginTop: 12 * u}}>
              <div style={{position: 'absolute', inset: 0, textAlign: 'center', fontSize: 30 * u, fontWeight: 700, opacity: 1 - trocaFornecedor}}>Fornecedor B</div>
              <div style={{position: 'absolute', inset: 0, textAlign: 'center', fontSize: 30 * u, fontWeight: 700, opacity: trocaFornecedor}}>Fornecedor D</div>
            </div>
          </div>
          {/* Classe atual embaixo do anel */}
          <div style={{position: 'absolute', left: 0, right: 0, bottom: -70 * u, display: 'flex', justifyContent: 'center',
            opacity: entre(frame, T.nota + 60, T.nota + 74)}}>
            <Etiqueta texto={CLASSES[classeDaNota(nota)].nome} tom={CLASSES[classeDaNota(nota)].tom} tamanho={26} />
          </div>
        </div>
      )}

      {/* Composição da nota */}
      {fComp.v > 0.01 && (
        <div style={{...painel(u, {left: painelX, top: painelY, width: painelW, height: painelH, padding: `${40 * u}px ${44 * u}px`}), ...estiloFase(u, fComp)}}>
          <div style={{fontSize: 32 * u, fontWeight: 700, marginBottom: 24 * u}}>O que compõe a nota</div>
          {PESOS.map((p, i) => {
            const e = mola(frame, fps, T.composicao + 6 + i * 22, {damping: 14});
            const ativo = pulso(frame, fps, T.composicao + 6 + i * 22, T.composicao + 28 + i * 22, {damping: 16});
            return (
              <div key={p.nome} style={{display: 'flex', alignItems: 'center', gap: 22 * u, height: (painelH - 130 * u) / PESOS.length, opacity: 0.3 + e * 0.7}}>
                <span style={{width: 250 * u, fontSize: 30 * u, fontWeight: 600, color: ativo > 0.3 ? p.tom : cor.texto}}>{p.nome}</span>
                <div style={{flex: 1, height: 16 * u, borderRadius: 16 * u, background: 'rgba(140,170,255,.1)'}}>
                  <div style={{width: `${(p.peso / 40) * 100 * e}%`, height: '100%', borderRadius: 16 * u, background: p.tom,
                    boxShadow: `0 0 ${(8 + ativo * 18) * u}px ${p.tom}`}} />
                </div>
                <span style={{width: 90 * u, textAlign: 'right', fontSize: 34 * u, fontWeight: 800, color: p.tom}}>{p.peso}%</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Histórico de ocorrências */}
      {fHist.v > 0.01 && (
        <div style={{...painel(u, {left: painelX, top: painelY, width: painelW, height: painelH, padding: `${40 * u}px ${44 * u}px`}), ...estiloFase(u, fHist)}}>
          <div style={{fontSize: 32 * u, fontWeight: 700, marginBottom: 24 * u}}>Histórico de ocorrências</div>
          {OCORRENCIAS.map((o, i) => {
            const e = mola(frame, fps, T.historico + 20 + i * 26, {damping: 13, stiffness: 140});
            const tom = o.grave ? cor.vermelho : cor.amarelo;
            const Icone = o.Icone;
            return (
              <div key={o.texto} style={{
                display: 'flex', alignItems: 'center', gap: 20 * u, height: (painelH - 130 * u) / OCORRENCIAS.length,
                borderTop: `1px solid ${cor.linha}`, opacity: e, transform: `translateX(${(1 - e) * 60 * u}px)`,
              }}>
                <div style={{width: 64 * u, height: 64 * u, borderRadius: 16 * u, display: 'grid', placeItems: 'center',
                  background: `${tom}1f`, border: `1px solid ${tom}55`, flexShrink: 0}}>
                  <Icone size={34 * u} color={tom} />
                </div>
                <div style={{flex: 1}}>
                  <div style={{fontSize: 30 * u, fontWeight: 700}}>{o.texto}</div>
                  <div style={{fontSize: 24 * u, color: o.grave ? cor.vermelho : cor.sub}}>{o.situacao}</div>
                </div>
                <span style={{fontSize: (o.grave ? 26 : 34) * u, fontWeight: 800, color: tom, whiteSpace: 'nowrap'}}>{o.efeito}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Classes */}
      {fClasses.v > 0.01 && (
        <div style={{...painel(u, {left: painelX, top: painelY, width: painelW, height: painelH, padding: `${40 * u}px ${44 * u}px`}), ...estiloFase(u, fClasses)}}>
          <div style={{fontSize: 32 * u, fontWeight: 700, marginBottom: 24 * u}}>Classificação</div>
          {CLASSES.map((c, i) => {
            const e = mola(frame, fps, T.classes + 10 + i * 18, {damping: 12, stiffness: 150});
            return (
              <div key={c.nome} style={{
                display: 'flex', alignItems: 'center', gap: 20 * u, height: (painelH - 130 * u) / CLASSES.length,
                borderTop: `1px solid ${cor.linha}`, opacity: e, transform: `scale(${0.9 + e * 0.1})`, transformOrigin: 'left center',
              }}>
                <Etiqueta texto={c.nome} tom={c.tom} tamanho={30} style={{width: 230 * u, justifyContent: 'center',
                  boxShadow: i === 2 ? `0 0 ${24 * u * ((Math.sin(frame / 5) + 1) / 2)}px rgba(255,90,110,.6)` : undefined}} />
                <span style={{flex: 1, fontSize: 28 * u, color: cor.sub}}>{c.faixa}</span>
                <span style={{fontSize: 28 * u, fontWeight: 700, whiteSpace: 'nowrap'}}>{c.exemplo}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Ofertas: o mais barato é 🔴 e não é recomendado */}
      {fOfertas.v > 0.01 && (
        <AbsoluteFill style={estiloFase(u, fOfertas)}>
          <div style={{position: 'absolute', left: tabelaX, top: tabelaY, width: tabelaW, fontSize: 34 * u, fontWeight: 700}}>
            Ofertas para <span style={{color: cor.azulClaro}}>iPhone 15 128GB</span>
          </div>
          {OFERTAS.map((o, i) => {
            const r = retLinha(i);
            const e = mola(frame, fps, T.ofertas + 8 + i * 7, {damping: 15});
            const ruim = i === 0 ? descarta : 0;
            const bom = i === 1 ? melhor : 0;
            const classe = CLASSES[o.classe];
            return (
              <div key={o.fornecedor} style={{
                ...painel(u, {left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: r.raio, padding: `0 ${36 * u}px`,
                  background: ruim > 0.02 ? `rgba(120,20,40,${0.35 * ruim})` : bom > 0.02 ? `rgba(25,158,112,${0.18 * bom})` : undefined,
                  border: `${1.5 * u}px solid ${ruim > 0.02 ? `rgba(255,122,138,${0.3 + ruim * 0.5})` : bom > 0.02 ? `rgba(79,224,166,${0.3 + bom * 0.6})` : cor.linha}`,
                  boxShadow: bom > 0.02 ? `0 0 ${60 * u * bom}px -${10 * u}px rgba(79,224,166,.6)` : undefined}),
                display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: vertical ? 'flex-start' : 'center',
                justifyContent: vertical ? 'center' : 'flex-start', gap: vertical ? 10 * u : 30 * u,
                opacity: e * (1 - ruim * 0.25), transform: `translateY(${(1 - e) * 40 * u}px) scale(${1 + bom * 0.02})`,
              }}>
                <div style={{display: 'flex', alignItems: 'center', gap: 20 * u, width: vertical ? '100%' : 380 * u}}>
                  <span style={{fontSize: 34 * u, fontWeight: 700, textDecoration: ruim > 0.5 ? 'line-through' : 'none',
                    textDecorationColor: cor.vermelho}}>{o.fornecedor}</span>
                  {vertical && <Etiqueta texto={classe.nome} tom={classe.tom} tamanho={22} />}
                </div>
                <div style={{display: 'flex', alignItems: 'center', gap: 30 * u, flex: vertical ? undefined : 1}}>
                  <span style={{fontSize: 32 * u, fontWeight: 600, width: 230 * u}}>{o.preco}</span>
                  <span style={{fontSize: 30 * u, color: cor.sub, width: 120 * u}}>{o.prazo}</span>
                  {!vertical && <Etiqueta texto={classe.nome} tom={classe.tom} tamanho={24} />}
                </div>
                {/* Selos à direita */}
                <div style={{position: 'absolute', right: 30 * u, top: '50%', transform: 'translateY(-50%)', display: 'flex', gap: 12 * u}}>
                  {i === 0 && (() => {
                    const t = mola(frame, fps, MAIS_BARATO, {damping: 10, stiffness: 160});
                    return (
                      <span style={{display: 'inline-flex', alignItems: 'center', gap: 8 * u, padding: `${8 * u}px ${16 * u}px`, borderRadius: 999,
                        background: 'rgba(127,182,255,.16)', border: `1px solid ${cor.azulClaro}77`, color: cor.azulClaro, fontSize: 24 * u,
                        fontWeight: 700, transform: `scale(${t})`, opacity: t * (1 - ruim), whiteSpace: 'nowrap'}}>
                        <Wallet size={24 * u} /> Mais barato
                      </span>
                    );
                  })()}
                  {i === 1 && (
                    <span style={{display: 'inline-flex', alignItems: 'center', gap: 8 * u, padding: `${8 * u}px ${18 * u}px`, borderRadius: 999,
                      background: 'rgba(79,224,166,.2)', border: `1px solid ${cor.verdeOk}`, color: '#eafff6', fontSize: 24 * u,
                      fontWeight: 800, transform: `scale(${melhor})`, opacity: melhor, whiteSpace: 'nowrap'}}>
                      <Star size={24 * u} color={cor.verdeOk} fill={cor.verdeOk} /> Melhor opção geral
                    </span>
                  )}
                </div>
              </div>
            );
          })}
          {/* Carimbo de não recomendado sobre a oferta mais barata */}
          {descarta > 0.01 && (() => {
            const r = retLinha(0);
            return (
              <div style={{
                position: 'absolute', left: r.x + r.w * (vertical ? 0.6 : 0.76), top: r.y + r.h * (vertical ? 0.7 : 0.5),
                display: 'inline-flex', alignItems: 'center', gap: 10 * u, padding: `${10 * u}px ${20 * u}px`, borderRadius: 12 * u,
                background: '#3a0d18', border: `${2 * u}px solid ${cor.vermelho}`, color: '#ffe3e7', fontSize: 26 * u, fontWeight: 800,
                transform: `translate(-50%, -50%) scale(${misturar(1.7, 1, descarta)}) rotate(${misturar(-12, -4, descarta)}deg)`,
                opacity: limitar(descarta * 1.5), whiteSpace: 'nowrap', boxShadow: `0 ${10 * u}px ${30 * u}px rgba(0,0,0,.6)`,
              }}>
                <Ban size={28 * u} color={cor.vermelho} /> Não recomendado: processo judicial em aberto
              </div>
            );
          })()}
          <div style={{
            position: 'absolute', left: 0, right: 0, top: retLinha(2).y + linhaH + (vertical ? 70 : 60) * u, textAlign: 'center',
            fontSize: (vertical ? 34 : 34) * u, fontWeight: 600, color: cor.sub, opacity: entre(frame, MELHOR + 24, MELHOR + 40),
            padding: `0 ${60 * u}px`,
          }}>
            Um fornecedor <span style={{color: cor.vermelho, fontWeight: 800}}>Perigoso</span> nunca é recomendado,{vertical ? <br /> : ' '}
            mesmo sendo o mais barato.
          </div>
          <CursorAlvo estado={estadoCursor} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
