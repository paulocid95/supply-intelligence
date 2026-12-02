// Cena 13: passo a passo no app. Linha do tempo com 4 passos e, embaixo, a tela redesenhada de cada um
// (textos de dashboard/pagina_envio.py), com o cursor-alvo travando no elemento da vez. Fecha com a dica
// da planilha de exemplo.
import {BarChart3, ChevronDown, Download, FileSpreadsheet, ListChecks, Package, UploadCloud} from 'lucide-react';
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Alvo, CursorAlvo, EstadoCursor} from '../componentes/CursorAlvo';
import {Gradiente} from '../componentes/Texto';
import {Cabecalho, estiloFase, painel} from '../componentes/Ui';
import {cor, gradienteBotao} from '../tema';
import {entre, fase, mola, pulso, trajeto, useFormato} from '../util';

export const DURACAO_CENA_13 = 605;

// Início de cada passo (provisório) e da dica final
const INICIOS = [82, 131, 237, 381, 473];
const PASSOS = ['Envie', 'Confira', 'Limites', 'Revise'];

export const Cena13Passos: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, u, largura, altura, vertical} = useFormato();
  const cx = largura / 2;
  const saida = entre(frame, DURACAO_CENA_13 - 16, DURACAO_CENA_13);

  // ---------- Linha do tempo ----------
  const linhaW = (vertical ? 860 : 1100) * u, linhaY = altura * (vertical ? 0.25 : 0.3);
  const passoAtual = INICIOS.filter((i) => frame >= i - 2).length - 1;
  const progresso = entre(frame, INICIOS[0], INICIOS[3] + 20, 0, 1, (t) => t);

  // ---------- Tela ----------
  const tW = (vertical ? 960 : 1180) * u, tH = (vertical ? 760 : 520) * u;
  const tX = cx - tW / 2, tY = linhaY + (vertical ? 190 : 170) * u;
  const pad = 44 * u;

  // Alvo do cursor em cada passo (em pixels da tela inteira)
  const alvos: Alvo[] = [
    {x: tX + pad, y: tY + 130 * u, w: tW - 2 * pad, h: tH - 180 * u, raio: 24 * u},                                  // área de envio
    {x: tX + tW - pad - (vertical ? 400 : 380) * u, y: tY + (vertical ? 230 : 150) * u, w: (vertical ? 400 : 380) * u, h: 72 * u, raio: 12 * u}, // "Esta tabela é"
    {x: tX + pad, y: tY + (vertical ? 260 : 220) * u, w: (vertical ? tW - 2 * pad : (tW - 3 * pad) / 2), h: 76 * u, raio: 12 * u},  // campo Alerta
    {x: tX + pad, y: tY + tH - 130 * u, w: tW - 2 * pad, h: 86 * u, raio: 16 * u},                                   // Ver a análise
    {x: tX + pad, y: tY + tH - 160 * u, w: tW - 2 * pad, h: 96 * u, raio: 18 * u},                                   // planilha de exemplo
  ];
  const centro = (a: Alvo) => ({x: a.x + a.w * 0.6, y: a.y + a.h * 0.6});
  const pontos = [{f: INICIOS[0] - 20, x: cx + 500 * u, y: altura * 0.98}];
  INICIOS.forEach((ini, i) => {
    const ant = pontos[pontos.length - 1];
    pontos.push({f: Math.max(ini + 4, ant.f), x: ant.x, y: ant.y}, {f: ini + 26, ...centro(alvos[i])});
  });
  const estadoCursor = (f: number): EstadoCursor => {
    const i = Math.max(0, INICIOS.filter((ini) => f >= ini + 12).length - 1);
    const fim = i < INICIOS.length - 1 ? INICIOS[i + 1] + 2 : DURACAO_CENA_13 - 24;
    return {
      ...trajeto(f, pontos),
      trava: f < INICIOS[0] + 20 ? 0 : pulso(f, fps, INICIOS[i] + 22, fim, {damping: 18, stiffness: 190}),
      alvo: alvos[i],
      aperto: i === 3 ? pulso(f, fps, INICIOS[3] + 50, INICIOS[3] + 57, {damping: 20, stiffness: 300}) : 0,
      visivel: entre(f, INICIOS[0] - 20, INICIOS[0] - 6) * (1 - entre(f, DURACAO_CENA_13 - 24, DURACAO_CENA_13 - 10)),
    };
  };

  const fases = INICIOS.map((ini, i) => fase(frame, fps, ini - 4, i < INICIOS.length - 1 ? INICIOS[i + 1] + 4 : DURACAO_CENA_13 + 20));
  const titulo = (texto: string) => <div style={{fontSize: 34 * u, fontWeight: 800, marginBottom: 22 * u}}>{texto}</div>;
  const campo = (rotulo: string, valor: string, x: number, y: number, w: number, destaque = 0) => (
    <div style={{position: 'absolute', left: x, top: y - 46 * u, width: w}}>
      <div style={{fontSize: 24 * u, color: cor.sub, marginBottom: 10 * u, whiteSpace: 'nowrap'}}>{rotulo}</div>
      <div style={{height: 76 * u, borderRadius: 12 * u, border: `${1.5 * u}px solid ${destaque > 0.05 ? cor.azulClaro : 'rgba(140,170,255,.25)'}`,
        background: 'rgba(6,10,23,.6)', display: 'flex', alignItems: 'center', padding: `0 ${22 * u}px`, fontSize: 32 * u, fontWeight: 700,
        boxSizing: 'border-box'}}>{valor}</div>
    </div>
  );

  return (
    <AbsoluteFill style={{opacity: 1 - saida}}>
      <Cabecalho numero="" Icone={ListChecks} rotulo="Passo a passo no app" corDestaque={cor.verde}>
        {vertical ? <>Quatro passos<br /><Gradiente>e pronto</Gradiente></> : <>Quatro passos <Gradiente>e pronto</Gradiente></>}
      </Cabecalho>

      {/* Linha do tempo */}
      <div style={{position: 'absolute', left: cx - linhaW / 2, top: linhaY, width: linhaW, height: 4 * u, background: 'rgba(140,170,255,.15)', borderRadius: 4 * u}}>
        <div style={{width: `${progresso * 100}%`, height: '100%', borderRadius: 4 * u, background: `linear-gradient(90deg, ${cor.azulClaro}, ${cor.verde})`,
          boxShadow: `0 0 ${14 * u}px ${cor.verde}`}} />
      </div>
      {PASSOS.map((p, i) => {
        const x = cx - linhaW / 2 + (i / (PASSOS.length - 1)) * linhaW;
        const feito = mola(frame, fps, INICIOS[i] - 2, {damping: 11, stiffness: 160});
        const atual = i === passoAtual;
        return (
          <div key={p} style={{position: 'absolute', left: x, top: linhaY + 2 * u, transform: 'translate(-50%, -50%)', textAlign: 'center'}}>
            <div style={{width: 64 * u, height: 64 * u, borderRadius: '50%', display: 'grid', placeItems: 'center', margin: '0 auto',
              fontSize: 30 * u, fontWeight: 800, background: feito > 0.05 ? gradienteBotao : '#141f42',
              border: `${2 * u}px solid ${feito > 0.05 ? 'transparent' : 'rgba(140,170,255,.3)'}`,
              boxShadow: atual ? `0 0 ${30 * u}px rgba(110,130,255,.8)` : 'none', transform: `scale(${1 + (atual ? 0.15 : 0) * feito})`}}>{i + 1}</div>
            <div style={{position: 'absolute', left: '50%', top: 76 * u, transform: 'translateX(-50%)', fontSize: 26 * u, fontWeight: 700,
              color: feito > 0.05 ? cor.texto : cor.sub, whiteSpace: 'nowrap'}}>{p}</div>
          </div>
        );
      })}

      {/* Telas de cada passo */}
      {fases.map((f, i) => f.v > 0.01 && (
        <div key={i} style={{...painel(u, {left: tX, top: tY, width: tW, height: tH, padding: pad}), ...estiloFase(u, f)}}>
          {i === 0 && (
            <>
              {titulo('Envie seus arquivos')}
              <div style={{position: 'absolute', left: pad, right: pad, top: 130 * u, bottom: 50 * u, borderRadius: 24 * u,
                border: `${3 * u}px dashed rgba(140,170,255,.45)`, display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'center', gap: 16 * u}}>
                <UploadCloud size={70 * u} color={cor.azulClaro} strokeWidth={1.6} />
                <div style={{fontSize: 32 * u, fontWeight: 600}}>Arraste o Excel ou os CSVs aqui</div>
                {(() => {
                  const e = mola(frame, fps, INICIOS[0] + 30, {damping: 12});
                  return (
                    <div style={{display: 'flex', alignItems: 'center', gap: 14 * u, padding: `${12 * u}px ${22 * u}px`, borderRadius: 14 * u,
                      background: '#141f42', border: `1px solid rgba(63,212,138,.4)`, opacity: e, transform: `translateY(${(1 - e) * -40 * u}px)`}}>
                      <FileSpreadsheet size={32 * u} color="#3fd48a" />
                      <span style={{fontSize: 26 * u, fontWeight: 700}}>estoque_loja.xlsx</span>
                      <span style={{fontSize: 22 * u, color: cor.sub}}>2,4 MB</span>
                    </div>
                  );
                })()}
              </div>
            </>
          )}
          {i === 1 && (
            <>
              {titulo('Confira o que reconhecemos')}
              <div style={{display: 'flex', flexDirection: vertical ? 'column' : 'row', justifyContent: 'space-between', gap: 20 * u,
                alignItems: vertical ? 'flex-start' : 'center'}}>
                <div>
                  <div style={{display: 'flex', alignItems: 'center', gap: 12 * u, fontSize: 30 * u, fontWeight: 700}}>
                    <Package size={32 * u} color={cor.azulClaro} /> estoque_loja.xlsx · Estoque
                  </div>
                  <div style={{fontSize: 22 * u, color: cor.sub, marginTop: 6 * u}}>248 linhas · cabeçalho na linha 3</div>
                </div>
                <div style={{width: (vertical ? 400 : 380) * u, marginTop: vertical ? 10 * u : 0}}>
                  <div style={{fontSize: 22 * u, color: cor.sub, marginBottom: 8 * u}}>Esta tabela é:</div>
                  <div style={{height: 72 * u, borderRadius: 12 * u, border: `${1.5 * u}px solid rgba(140,170,255,.3)`, background: 'rgba(6,10,23,.6)',
                    display: 'flex', alignItems: 'center', gap: 12 * u, padding: `0 ${18 * u}px`, fontSize: 28 * u, fontWeight: 700, boxSizing: 'border-box'}}>
                    <Package size={28 * u} color={cor.azulClaro} /> Estoque <ChevronDown size={28 * u} color={cor.sub} style={{marginLeft: 'auto'}} />
                  </div>
                </div>
              </div>
              <div style={{marginTop: (vertical ? 50 : 60) * u, fontSize: 26 * u, color: cor.sub, marginBottom: 14 * u}}>Colunas reconhecidas:</div>
              <div style={{display: 'flex', flexWrap: 'wrap', gap: 12 * u}}>
                {[['Descrição', 'Produto'], ['Qtd', 'Quantidade'], ['Vlr unit.', 'Preço']].map(([de, para], j) => {
                  const e = mola(frame, fps, INICIOS[1] + 16 + j * 8, {damping: 13});
                  return (
                    <span key={de} style={{padding: `${10 * u}px ${18 * u}px`, borderRadius: 12 * u, fontSize: 26 * u, background: 'rgba(25,158,112,.14)',
                      border: `1px solid rgba(79,224,166,.4)`, opacity: e, transform: `scale(${0.8 + e * 0.2})`, display: 'inline-block', whiteSpace: 'nowrap'}}>
                      <code style={{color: cor.sub}}>{de}</code> → <b>{para}</b>
                    </span>
                  );
                })}
              </div>
            </>
          )}
          {i === 2 && (
            <>
              {titulo('Limites de estoque do seu negócio')}
              {campo('Alerta: até quantas unidades?', '15', pad, (vertical ? 260 : 220) * u, vertical ? tW - 2 * pad : (tW - 3 * pad) / 2,
                pulso(frame, fps, INICIOS[2] + 22, INICIOS[3]))}
              {campo('Excesso: acima de quantas unidades?', '100', vertical ? pad : pad * 2 + (tW - 3 * pad) / 2, (vertical ? 450 : 220) * u,
                vertical ? tW - 2 * pad : (tW - 3 * pad) / 2)}
              <div style={{position: 'absolute', left: pad, right: pad, bottom: 50 * u, fontSize: 26 * u, color: cor.sub,
                opacity: entre(frame, INICIOS[2] + 40, INICIOS[2] + 56)}}>
                Se não alterar, usamos o padrão do sistema: alerta até 15 unidades e excesso acima de 100.
              </div>
            </>
          )}
          {i === 3 && (
            <>
              {titulo('Revise a higienização')}
              <div style={{display: 'grid', gridTemplateColumns: vertical ? 'repeat(3, 1fr)' : 'repeat(5, 1fr)', gap: 14 * u}}>
                {[['Produtos', 248], ['Cotações', 96], ['Ocorrências', 31], ['Dias de vendas', 90], ['Descartadas', 3]].map(([r, v], j) => {
                  const e = mola(frame, fps, INICIOS[3] + 6 + j * 5, {damping: 14});
                  return (
                    <div key={r} style={{borderRadius: 16 * u, border: `1px solid ${cor.linha}`, background: 'rgba(255,255,255,.03)',
                      padding: `${16 * u}px ${18 * u}px`, opacity: e, transform: `translateY(${(1 - e) * 20 * u}px)`}}>
                      <div style={{fontSize: 21 * u, color: cor.sub, whiteSpace: 'nowrap'}}>{r}</div>
                      <div style={{fontSize: 40 * u, fontWeight: 800}}>{Math.round(Number(v) * entre(frame, INICIOS[3] + 8, INICIOS[3] + 36))}</div>
                    </div>
                  );
                })}
              </div>
              {(() => {
                const clique = mola(frame, fps, INICIOS[3] + 54, {damping: 12});
                return (
                  <div style={{position: 'absolute', left: pad, right: pad, bottom: 44 * u, height: 86 * u, borderRadius: 16 * u, background: gradienteBotao,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 * u, fontSize: 30 * u, fontWeight: 700,
                    transform: `scale(${1 - pulso(frame, fps, INICIOS[3] + 50, INICIOS[3] + 57) * 0.04})`,
                    boxShadow: `0 ${12 * u}px ${36 * u}px -${8 * u}px rgba(80,110,240,.8), 0 0 ${50 * u * clique}px rgba(120,150,255,.5)`}}>
                    <BarChart3 size={32 * u} color="#fff" /> Ver a análise dos meus dados
                  </div>
                );
              })()}
            </>
          )}
          {i === 4 && (
            <>
              {titulo('Na dúvida, use a planilha de exemplo')}
              <div style={{fontSize: 28 * u, color: cor.sub, lineHeight: 1.45, maxWidth: 900 * u}}>
                Uma planilha bagunçada de propósito, com todos os problemas que o sistema corrige. Baixe, veja como ela é
                e use como modelo para a sua.
              </div>
              {(() => {
                const brilho = (Math.sin(frame / 6) + 1) / 2;
                return (
                  <div style={{position: 'absolute', left: pad, right: pad, bottom: 64 * u, height: 96 * u, borderRadius: 18 * u,
                    background: 'rgba(255,255,255,.06)', border: `${1.5 * u}px solid rgba(91,224,176,${0.4 + brilho * 0.5})`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 * u, fontSize: 30 * u, fontWeight: 700,
                    boxShadow: `0 0 ${(20 + brilho * 40) * u}px rgba(91,224,176,${0.2 + brilho * 0.25})`}}>
                    <Download size={32 * u} color={cor.verde} /> Baixar planilha de exemplo para usar como base
                  </div>
                );
              })()}
            </>
          )}
        </div>
      ))}

      <CursorAlvo estado={estadoCursor} />
    </AbsoluteFill>
  );
};
