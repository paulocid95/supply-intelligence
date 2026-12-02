# Vídeo de apresentação

Vídeo do Supply Intelligence feito com [Remotion](https://www.remotion.dev) (React → MP4), em duas versões:
**Horizontal** (1920 × 1080, monitor e TV) e **Vertical** (1080 × 1920, celular). Roteiro em [roteiro.md](roteiro.md).

## Comandos (dentro desta pasta)

```powershell
npm install                  # só na primeira vez
npm run studio               # abre o editor no navegador para ver e navegar pelas cenas
npm run render:horizontal    # gera out/supply-intelligence-horizontal.mp4
npm run render:vertical      # gera out/supply-intelligence-vertical.mp4
npm run checar               # confere os tipos do TypeScript
```

## Onde está cada coisa

| Onde | O quê |
| :--- | :--- |
| `src/Root.tsx` | As duas composições (Horizontal e Vertical) |
| `src/Video.tsx` | Ordem das cenas e transições; o fundo fica por baixo de todas |
| `src/cenas/` | Uma cena por arquivo, com a duração em quadros (30 por segundo) |
| `src/componentes/` | Fundo de partículas, cursor-alvo, textos animados e peças de interface (cabeçalho, painel, etiqueta) |
| `src/tema.ts` | Cores, gradientes e fonte (iguais aos da página inicial do app) |
| `src/util.ts` | Formato (vertical ou horizontal), molas e trajetos |

Os tempos das cenas são provisórios até a narração ser gravada; depois cada cena passa a durar o tempo do seu áudio.
A pasta `out/` (vídeos e quadros de teste) não vai para o Git.
