import {Easing, interpolate, spring, useVideoConfig} from 'remotion';

/** Formato atual: vertical (9:16) ou horizontal (16:9). `u` é a unidade de tamanho (1 = lado menor de 1080 px). */
export const useFormato = () => {
  const {width, height, fps} = useVideoConfig();
  return {largura: width, altura: height, fps, vertical: height > width, u: Math.min(width, height) / 1080};
};

export const limitar = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const misturar = (a: number, b: number, t: number) => a + (b - a) * t;

const suave = Easing.bezier(0.22, 1, 0.36, 1);

/** Vai de `de` até `para` entre os quadros `inicio` e `fim`, com desaceleração suave. */
export const entre = (frame: number, inicio: number, fim: number, de = 0, para = 1, easing = suave) =>
  interpolate(frame, [inicio, fim], [de, para], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});

export type ConfigMola = {damping?: number; stiffness?: number; mass?: number};

/** Mola que começa no quadro `inicio` (0 antes dele, tende a 1 depois). */
export const mola = (frame: number, fps: number, inicio: number, config: ConfigMola = {}) =>
  spring({frame: Math.max(0, frame - inicio), fps, config: {damping: 14, stiffness: 120, mass: 0.8, ...config}});

/** Liga no quadro `inicio` e desliga no quadro `fim`, com mola nas duas pontas. */
export const pulso = (frame: number, fps: number, inicio: number, fim: number, config: ConfigMola = {}) =>
  mola(frame, fps, inicio, config) - mola(frame, fps, fim, config);

/**
 * Trecho de uma cena que entra no quadro `inicio` e sai até o quadro `fim`.
 * `v` é a visibilidade (0 a 1), `e` a entrada e `s` a saída, para montar o movimento.
 */
export const fase = (frame: number, fps: number, inicio: number, fim: number) => {
  const e = mola(frame, fps, inicio, {damping: 16, stiffness: 120});
  const s = entre(frame, fim - 12, fim);
  return {v: e * (1 - s), e, s};
};

export type Ponto = {f: number; x: number; y: number};

/** Posição num trajeto com pontos de passagem, com aceleração e freada em cada trecho. */
export const trajeto = (frame: number, pontos: Ponto[]) => {
  if (frame <= pontos[0].f) return {x: pontos[0].x, y: pontos[0].y};
  for (let i = 0; i < pontos.length - 1; i++) {
    const a = pontos[i], b = pontos[i + 1];
    if (frame <= b.f) {
      const t = Easing.inOut(Easing.cubic)(limitar((frame - a.f) / Math.max(1, b.f - a.f)));
      return {x: misturar(a.x, b.x, t), y: misturar(a.y, b.y, t)};
    }
  }
  const ultimo = pontos[pontos.length - 1];
  return {x: ultimo.x, y: ultimo.y};
};
