import React from 'react';
import {Composition} from 'remotion';
import {DURACAO_TOTAL, Video} from './Video';

export const Root: React.FC = () => (
  <>
    <Composition id="Horizontal" component={Video} durationInFrames={DURACAO_TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="Vertical" component={Video} durationInFrames={DURACAO_TOTAL} fps={30} width={1080} height={1920} />
  </>
);
