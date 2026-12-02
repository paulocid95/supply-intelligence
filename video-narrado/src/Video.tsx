// Vídeo completo (versão narrada): o fundo fica por baixo de tudo (contínuo entre as cenas), as cenas se encadeiam
// por cima, cada uma com a sua narração, e a trilha toca o vídeo inteiro, mais baixa enquanto a voz fala.
import {fade} from '@remotion/transitions/fade';
import {linearTiming, TransitionSeries} from '@remotion/transitions';
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile} from 'remotion';
import {Cena01Problema, DURACAO_CENA_01} from './cenas/Cena01Problema';
import {Cena02Virada, DURACAO_CENA_02} from './cenas/Cena02Virada';
import {Cena03Recursos, DURACAO_CENA_03} from './cenas/Cena03Recursos';
import {Cena04Higienizacao, DURACAO_CENA_04} from './cenas/Cena04Higienizacao';
import {Cena05Estoque, DURACAO_CENA_05} from './cenas/Cena05Estoque';
import {Cena06Fornecedores, DURACAO_CENA_06} from './cenas/Cena06Fornecedores';
import {Cena07Previsao, DURACAO_CENA_07} from './cenas/Cena07Previsao';
import {Cena08Pedido, DURACAO_CENA_08} from './cenas/Cena08Pedido';
import {Cena09Assistente, DURACAO_CENA_09} from './cenas/Cena09Assistente';
import {Cena10Transicao, DURACAO_CENA_10} from './cenas/Cena10Transicao';
import {Cena11Formato, DURACAO_CENA_11} from './cenas/Cena11Formato';
import {Cena12Tabelas, DURACAO_CENA_12} from './cenas/Cena12Tabelas';
import {Cena13Passos, DURACAO_CENA_13} from './cenas/Cena13Passos';
import {Cena14Final, DURACAO_CENA_14} from './cenas/Cena14Final';
import {Fundo} from './componentes/Fundo';
import {cor, fonte} from './tema';

const TRANSICAO = 20;

// Cada cena e se ela entra com transição (fade) a partir da anterior. A cena 2 emenda direto no clarão da cena 1.
// `voz`: quadro (dentro da cena) em que a narração começa; `fala`: quantos quadros a fala dura
// (de public/narracao/cena-XX.json, gerados por ferramentas/gerar_narracao.py).
const CENAS: {Cena: React.FC; duracao: number; transicao: boolean; voz: number; fala: number}[] = [
  {Cena: Cena01Problema, duracao: DURACAO_CENA_01, transicao: false, voz: 8, fala: 253},
  {Cena: Cena02Virada, duracao: DURACAO_CENA_02, transicao: false, voz: 6, fala: 207},
  {Cena: Cena03Recursos, duracao: DURACAO_CENA_03, transicao: true, voz: 14, fala: 378},
  {Cena: Cena04Higienizacao, duracao: DURACAO_CENA_04, transicao: true, voz: 14, fala: 526},
  {Cena: Cena05Estoque, duracao: DURACAO_CENA_05, transicao: true, voz: 14, fala: 269},
  {Cena: Cena06Fornecedores, duracao: DURACAO_CENA_06, transicao: true, voz: 14, fala: 606},
  {Cena: Cena07Previsao, duracao: DURACAO_CENA_07, transicao: true, voz: 14, fala: 375},
  {Cena: Cena08Pedido, duracao: DURACAO_CENA_08, transicao: true, voz: 14, fala: 186},
  {Cena: Cena09Assistente, duracao: DURACAO_CENA_09, transicao: true, voz: 14, fala: 219},
  {Cena: Cena10Transicao, duracao: DURACAO_CENA_10, transicao: true, voz: 14, fala: 81},
  {Cena: Cena11Formato, duracao: DURACAO_CENA_11, transicao: true, voz: 14, fala: 329},
  {Cena: Cena12Tabelas, duracao: DURACAO_CENA_12, transicao: true, voz: 14, fala: 699},
  {Cena: Cena13Passos, duracao: DURACAO_CENA_13, transicao: true, voz: 14, fala: 568},
  {Cena: Cena14Final, duracao: DURACAO_CENA_14, transicao: true, voz: 14, fala: 216},
];

export const DURACAO_TOTAL = CENAS.reduce((s, c) => s + c.duracao - (c.transicao ? TRANSICAO : 0), 0);

// Quadro (no vídeo inteiro) em que cada cena começa: as transições sobrepõem o fim de uma ao começo da outra
const INICIOS = CENAS.reduce<number[]>((acc, c, i) => {
  if (i === 0) return [0];
  const anterior = acc[i - 1] + CENAS[i - 1].duracao;
  return [...acc, anterior - (c.transicao ? TRANSICAO : 0)];
}, []);

// Trechos com voz no vídeo inteiro, para abaixar a trilha enquanto a narração fala
const FALAS = CENAS.map((c, i) => [INICIOS[i] + c.voz, INICIOS[i] + c.voz + c.fala]);

const TRILHA_SOZINHA = 0.3, TRILHA_COM_VOZ = 0.13, RAMPA = 15;

const volumeTrilha = (f: number) => {
  // Distância (em quadros) até o trecho de voz mais próximo; 0 dentro dele
  const distancia = Math.min(...FALAS.map(([a, b]) => (f < a ? a - f : f > b ? f - b : 0)));
  return interpolate(distancia, [0, RAMPA], [TRILHA_COM_VOZ, TRILHA_SOZINHA], {extrapolateRight: 'clamp'});
};

export const Video: React.FC = () => (
  <AbsoluteFill style={{fontFamily: fonte, color: cor.texto}}>
    <Fundo />
    <Audio src={staticFile('trilha.wav')} volume={volumeTrilha} />
    <TransitionSeries>
      {CENAS.flatMap(({Cena, duracao, transicao, voz}, i) => [
        ...(transicao ? [<TransitionSeries.Transition key={`t${i}`} presentation={fade()} timing={linearTiming({durationInFrames: TRANSICAO})} />] : []),
        <TransitionSeries.Sequence key={`c${i}`} durationInFrames={duracao}>
          <Cena />
          <Sequence from={voz} layout="none">
            <Audio src={staticFile(`narracao/cena-${String(i + 1).padStart(2, '0')}.mp3`)} />
          </Sequence>
        </TransitionSeries.Sequence>,
      ])}
    </TransitionSeries>
  </AbsoluteFill>
);
