// Vídeo completo: o fundo fica por baixo de tudo (contínuo entre as cenas) e as cenas se encadeiam por cima.
import {fade} from '@remotion/transitions/fade';
import {linearTiming, TransitionSeries} from '@remotion/transitions';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cena01Problema, DURACAO_CENA_01} from './cenas/Cena01Problema';
import {Cena02Virada, DURACAO_CENA_02} from './cenas/Cena02Virada';
import {Cena03Recursos, DURACAO_CENA_03} from './cenas/Cena03Recursos';
import {Fundo} from './componentes/Fundo';
import {cor, fonte} from './tema';

const TRANSICAO = 20;

export const DURACAO_TOTAL = DURACAO_CENA_01 + DURACAO_CENA_02 + DURACAO_CENA_03 - TRANSICAO;

export const Video: React.FC = () => (
  <AbsoluteFill style={{fontFamily: fonte, color: cor.texto}}>
    <Fundo />
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={DURACAO_CENA_01}>
        <Cena01Problema />
      </TransitionSeries.Sequence>
      <TransitionSeries.Sequence durationInFrames={DURACAO_CENA_02}>
        <Cena02Virada />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: TRANSICAO})} />
      <TransitionSeries.Sequence durationInFrames={DURACAO_CENA_03}>
        <Cena03Recursos />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
