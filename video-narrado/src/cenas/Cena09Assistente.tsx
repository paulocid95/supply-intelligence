// Cena 9: assistente de IA. Janela de conversa: o usuário digita "O que eu compro hoje?", a IA "pensa"
// e responde digitando, com uma tabelinha da recomendação baseada nos dados da planilha.
import {Bot, Database, SendHorizontal, Sparkles} from 'lucide-react';
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Gradiente} from '../componentes/Texto';
import {Cabecalho, Etiqueta, painel} from '../componentes/Ui';
import {cor, gradienteBotao} from '../tema';
import {entre, mola, useFormato} from '../util';

export const DURACAO_CENA_09 = 330;

const T = {janela: 6, digita: 30, envia: 78, pensa: 84, responde: 118, tabela: 200, fonte: 238};
const PERGUNTA = 'O que eu compro hoje?';
const RESPOSTA = 'Compre o iPhone 15 com o Fornecedor B: entrega em 4 dias e nota 86. O Fornecedor D é mais barato, mas tem processo judicial em aberto.';
const ATALHOS = ['Produtos Críticos Hoje', 'Fornecedores Mais Ágeis', 'Melhores Preços de Cotação'];

export const Cena09Assistente: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, u, largura, altura, vertical} = useFormato();
  const saida = entre(frame, DURACAO_CENA_09 - 16, DURACAO_CENA_09);

  const w = (vertical ? 960 : 1240) * u, h = (vertical ? 1060 : 770) * u;
  const x = (largura - w) / 2, y = altura * (vertical ? 0.25 : 0.25);
  const janela = mola(frame, fps, T.janela, {damping: 15});

  const letrasPergunta = Math.round(entre(frame, T.digita, T.envia - 6, 0, PERGUNTA.length, (t) => t));
  const enviada = mola(frame, fps, T.envia, {damping: 14, stiffness: 140});
  const pensando = frame >= T.pensa && frame < T.responde;
  const letrasResposta = Math.round(entre(frame, T.responde, T.tabela - 6, 0, RESPOSTA.length, (t) => t));
  const balaoIA = mola(frame, fps, T.pensa, {damping: 14});
  const tabela = mola(frame, fps, T.tabela, {damping: 14});
  const fonte = mola(frame, fps, T.fonte, {damping: 14});
  const cursorTexto = Math.floor(frame / 8) % 2 === 0;

  return (
    <AbsoluteFill style={{opacity: 1 - saida}}>
      <Cabecalho numero="06" Icone={Bot} rotulo="Assistente de IA" corDestaque="#c3a6ff">
        {vertical ? <>Pergunte o que quiser<br /><Gradiente>sobre os seus dados</Gradiente></> : <>Pergunte o que quiser <Gradiente>sobre os seus dados</Gradiente></>}
      </Cabecalho>

      <div style={{...painel(u, {left: x, top: y, width: w, height: h, padding: 0, overflow: 'hidden'}), opacity: janela,
        transform: `translateY(${(1 - janela) * 60 * u}px) scale(${0.95 + janela * 0.05})`}}>
        {/* Topo da janela */}
        <div style={{height: 84 * u, display: 'flex', alignItems: 'center', gap: 16 * u, padding: `0 ${30 * u}px`, borderBottom: `1px solid ${cor.linha}`}}>
          <div style={{width: 48 * u, height: 48 * u, borderRadius: 14 * u, background: gradienteBotao, display: 'grid', placeItems: 'center'}}>
            <Bot size={30 * u} color="#fff" />
          </div>
          <span style={{fontSize: 28 * u, fontWeight: 700}}>Assistente IA & Compras</span>
          <span style={{marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 8 * u, fontSize: 22 * u, color: cor.verdeOk}}>
            <Database size={22 * u} color={cor.verdeOk} /> {vertical ? 'Seus dados' : 'Usando os seus dados'}
          </span>
        </div>

        {/* Atalhos de pergunta */}
        <div style={{display: 'flex', gap: 12 * u, padding: `${22 * u}px ${30 * u}px 0`, flexWrap: 'wrap'}}>
          {ATALHOS.map((a, i) => {
            const e = mola(frame, fps, T.janela + 10 + i * 5, {damping: 14});
            return (
              <span key={a} style={{padding: `${10 * u}px ${18 * u}px`, borderRadius: 999, border: `1px solid ${cor.linha}`,
                background: 'rgba(255,255,255,.04)', fontSize: 22 * u, color: cor.sub, opacity: e * (1 - enviada * (vertical ? 0.5 : 1)), whiteSpace: 'nowrap'}}>{a}</span>
            );
          })}
        </div>

        {/* Conversa */}
        <div style={{position: 'absolute', left: 30 * u, right: 30 * u, top: ((vertical ? 260 : 200) - (vertical ? 0 : 70) * enviada) * u,
          display: 'flex', flexDirection: 'column', gap: 22 * u}}>
          {/* Pergunta enviada */}
          <div style={{alignSelf: 'flex-end', maxWidth: '75%', padding: `${18 * u}px ${26 * u}px`, borderRadius: `${24 * u}px ${24 * u}px ${6 * u}px ${24 * u}px`,
            background: gradienteBotao, fontSize: 30 * u, fontWeight: 600, opacity: enviada, transform: `translateY(${(1 - enviada) * 40 * u}px) scale(${0.9 + enviada * 0.1})`,
            transformOrigin: 'right bottom'}}>
            {PERGUNTA}
          </div>
          {/* Resposta da IA */}
          {frame >= T.pensa && (
            <div style={{alignSelf: 'flex-start', maxWidth: vertical ? '100%' : '88%', padding: `${22 * u}px ${28 * u}px`,
              borderRadius: `${24 * u}px ${24 * u}px ${24 * u}px ${6 * u}px`, background: '#141f42', border: `1px solid ${cor.linha}`,
              opacity: balaoIA, transform: `translateY(${(1 - balaoIA) * 30 * u}px)`, transformOrigin: 'left top'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 10 * u, fontSize: 22 * u, color: '#c3a6ff', fontWeight: 700, marginBottom: 10 * u}}>
                <Sparkles size={22 * u} color="#c3a6ff" /> IA
              </div>
              {pensando ? (
                <div style={{display: 'flex', gap: 10 * u, height: 40 * u, alignItems: 'center'}}>
                  {[0, 1, 2].map((i) => (
                    <span key={i} style={{width: 12 * u, height: 12 * u, borderRadius: '50%', background: '#9cc4ff',
                      opacity: 0.3 + 0.7 * Math.max(0, Math.sin((frame - i * 5) / 5)), transform: `translateY(${-Math.max(0, Math.sin((frame - i * 5) / 5)) * 6 * u}px)`}} />
                  ))}
                </div>
              ) : (
                <div style={{fontSize: (vertical ? 30 : 29) * u, lineHeight: 1.45}}>
                  {RESPOSTA.slice(0, letrasResposta)}
                  {letrasResposta < RESPOSTA.length && cursorTexto && <span style={{color: '#c3a6ff'}}>▍</span>}
                </div>
              )}
              {/* Tabela da recomendação */}
              {tabela > 0.01 && (
                <div style={{marginTop: 20 * u, borderRadius: 16 * u, border: `1px solid ${cor.linha}`, overflow: 'hidden', opacity: tabela,
                  transform: `translateY(${(1 - tabela) * 20 * u}px)`}}>
                  {[['Produto', 'Fornecedor', 'Classe', 'Preço', 'Prazo'], ['iPhone 15 128GB', 'Fornecedor B', '', 'R$ 4.200,25', '4 dias']]
                    .map((linha, i) => (
                      <div key={i} style={{display: 'grid', gridTemplateColumns: vertical ? '1.5fr 1.4fr 1fr' : '1.5fr 1.3fr 1fr 1.1fr 0.8fr',
                        gap: 10 * u, alignItems: 'center', padding: `${14 * u}px ${20 * u}px`, background: i === 0 ? 'rgba(140,170,255,.08)' : 'transparent',
                        fontSize: (i === 0 ? 20 : 24) * u, fontWeight: i === 0 ? 700 : 500, color: i === 0 ? cor.sub : cor.texto,
                        textTransform: i === 0 ? 'uppercase' : 'none'}}>
                        {(vertical ? [linha[0], linha[1], linha[2]] : linha).map((c, j) => (
                          <span key={j} style={{whiteSpace: 'nowrap'}}>
                            {i === 1 && j === 2 ? <Etiqueta texto="Bom" tom={cor.verdeOk} tamanho={20} /> : c}
                          </span>
                        ))}
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}
          {/* Qual IA respondeu */}
          <div style={{fontSize: 22 * u, color: cor.sub, opacity: fonte, paddingLeft: 6 * u}}>Respondido pelo Google Gemini</div>
        </div>

        {/* Campo de digitação */}
        <div style={{position: 'absolute', left: 30 * u, right: 30 * u, bottom: 26 * u, height: 84 * u, borderRadius: 18 * u,
          border: `1px solid rgba(140,170,255,.25)`, background: 'rgba(6,10,23,.6)', display: 'flex', alignItems: 'center',
          padding: `0 ${24 * u}px`, gap: 14 * u}}>
          <span style={{flex: 1, fontSize: 28 * u, color: letrasPergunta > 0 && frame < T.envia ? cor.texto : cor.sub}}>
            {frame < T.envia
              ? (letrasPergunta > 0 ? <>{PERGUNTA.slice(0, letrasPergunta)}{cursorTexto && '▍'}</> : 'Pergunte sobre estoque e fornecedores...')
              : 'Pergunte sobre estoque e fornecedores...'}
          </span>
          <div style={{width: 56 * u, height: 56 * u, borderRadius: 14 * u, display: 'grid', placeItems: 'center',
            background: letrasPergunta === PERGUNTA.length && frame < T.envia + 6 ? gradienteBotao : 'rgba(255,255,255,.06)'}}>
            <SendHorizontal size={28 * u} color="#fff" />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
