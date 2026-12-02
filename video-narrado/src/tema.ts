// Identidade visual do vídeo: a mesma da página inicial do app (dashboard/inicio/estilo.css).
import {loadFont} from '@remotion/google-fonts/Inter';

export const {fontFamily: fonte} = loadFont('normal', {
  weights: ['400', '500', '600', '700', '800'],
  subsets: ['latin', 'latin-ext'],
});

export const cor = {
  fundo: '#060a17',
  texto: '#e8eefc',
  sub: '#9aa8c7',
  linha: 'rgba(140,170,255,.14)',
  vidro: 'rgba(18,28,58,.55)',
  azul: '#3987e5',
  azulClaro: '#7fb6ff',
  roxo: '#6a5ae0',
  lilas: '#a99cff',
  verde: '#5be0b0',
  verdeOk: '#4fe0a6',
  amarelo: '#ffc857',
  vermelho: '#ff7a8a',
};

export const gradienteTexto = 'linear-gradient(100deg,#7fb6ff 0%,#a99cff 40%,#5be0b0 80%,#7fb6ff 100%)';
export const gradienteBotao = 'linear-gradient(135deg,#3987e5,#6a5ae0)';
