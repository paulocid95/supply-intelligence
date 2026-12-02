// Vídeo completo: o fundo fica por baixo de tudo (contínuo entre as cenas) e as cenas se encadeiam por cima.
import {fade} from '@remotion/transitions/fade';
import {linearTiming, TransitionSeries} from '@remotion/transitions';
import React from 'react';
import {AbsoluteFill} from 'remotion';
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
const CENAS: {Cena: React.FC; duracao: number; transicao: boolean}[] = [
  {Cena: Cena01Problema, duracao: DURACAO_CENA_01, transicao: false},
  {Cena: Cena02Virada, duracao: DURACAO_CENA_02, transicao: false},
  {Cena: Cena03Recursos, duracao: DURACAO_CENA_03, transicao: true},
  {Cena: Cena04Higienizacao, duracao: DURACAO_CENA_04, transicao: true},
  {Cena: Cena05Estoque, duracao: DURACAO_CENA_05, transicao: true},
  {Cena: Cena06Fornecedores, duracao: DURACAO_CENA_06, transicao: true},
  {Cena: Cena07Previsao, duracao: DURACAO_CENA_07, transicao: true},
  {Cena: Cena08Pedido, duracao: DURACAO_CENA_08, transicao: true},
  {Cena: Cena09Assistente, duracao: DURACAO_CENA_09, transicao: true},
  {Cena: Cena10Transicao, duracao: DURACAO_CENA_10, transicao: true},
  {Cena: Cena11Formato, duracao: DURACAO_CENA_11, transicao: true},
  {Cena: Cena12Tabelas, duracao: DURACAO_CENA_12, transicao: true},
  {Cena: Cena13Passos, duracao: DURACAO_CENA_13, transicao: true},
  {Cena: Cena14Final, duracao: DURACAO_CENA_14, transicao: true},
];

export const DURACAO_TOTAL = CENAS.reduce((s, c) => s + c.duracao - (c.transicao ? TRANSICAO : 0), 0);

export const Video: React.FC = () => (
  <AbsoluteFill style={{fontFamily: fonte, color: cor.texto}}>
    <Fundo />
    <TransitionSeries>
      {CENAS.flatMap(({Cena, duracao, transicao}, i) => [
        ...(transicao ? [<TransitionSeries.Transition key={`t${i}`} presentation={fade()} timing={linearTiming({durationInFrames: TRANSICAO})} />] : []),
        <TransitionSeries.Sequence key={`c${i}`} durationInFrames={duracao}>
          <Cena />
        </TransitionSeries.Sequence>,
      ])}
    </TransitionSeries>
  </AbsoluteFill>
);
