# Vídeo de apresentação (versão narrada)

Cópia de [`../video/`](../video/README.md) com **narração** e **trilha de fundo**, feita com
[Remotion](https://www.remotion.dev) (React → MP4) em duas versões: **Horizontal** (1920 × 1080) e **Vertical**
(1080 × 1920). A pasta `video/` continua sendo a versão sem áudio, intacta. Roteiro em [roteiro.md](roteiro.md).

- **Narração:** voz neural feminina `pt-BR-ThalitaMultilingualNeural` (Microsoft, via `edge-tts`), um arquivo por
  cena em `public/narracao/cena-XX.mp3`, com o instante de cada palavra em `cena-XX.json`.
- **Trilha:** composta por código (`ferramentas/gerar_trilha.py`): pad quente, piano elétrico em arpejo leve e
  baixo macio, em Dó maior a 76 bpm, sem bateria. Sem direitos autorais. Fica mais baixa enquanto a voz fala.
- **Tempos:** os marcos de cada cena foram alinhados às palavras da narração (ex.: o cartão acende quando a voz
  cita o recurso).

## Comandos (dentro desta pasta)

```powershell
npm install                  # só na primeira vez
npm run studio               # abre o editor no navegador para ver e navegar pelas cenas
npm run render:horizontal    # gera out/supply-intelligence-narrado-horizontal.mp4
npm run render:vertical      # gera out/supply-intelligence-narrado-vertical.mp4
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

## Áudio

```powershell
pip install edge-tts numpy scipy
python ferramentas/gerar_narracao.py        # regrava public/narracao/ a partir dos blocos "Narração" do roteiro
python ferramentas/gerar_trilha.py 191.1    # regrava public/trilha.wav com a duração do vídeo em segundos
```

Se o texto de uma cena mudar: gerar de novo só essa cena (`python ferramentas/gerar_narracao.py 6`), atualizar a
`fala` dela em `src/Video.tsx` (quadros = segundos × 30) e realinhar os marcos da cena aos instantes do `.json`.

| Onde | O quê |
| :--- | :--- |
| `src/Video.tsx` | `voz` (quadro em que a narração começa na cena), `fala` (duração da fala) e o volume da trilha |
| `public/narracao/` | `cena-01.mp3` … `cena-14.mp3` e os `.json` com o tempo de cada palavra |
| `public/trilha.wav` | Trilha de fundo |
| `ferramentas/` | Scripts Python que geram a narração e a trilha |

Duração final: 5.732 quadros (3 min 11 s). Saída: `out/supply-intelligence-narrado-horizontal.mp4` e
`out/supply-intelligence-narrado-vertical.mp4`.

## Como as cenas são escritas

- **Tamanhos em `u`:** `u` = lado menor do vídeo ÷ 1080, então o mesmo número serve nas duas versões. Use
  `vertical` (de `useFormato()`) para trocar o layout (grade 2 × 3 em vez de 3 × 2, título em duas linhas etc.).
- **Marcos de tempo:** cada cena tem uma constante `T` (ou constantes soltas) com o quadro em que cada trecho
  começa, alinhado à narração do roteiro. Ao encaixar o áudio, é aqui que se ajusta.
- **Animação:** `mola` (entrada com mola), `pulso` (liga e desliga), `entre` (vai de A a B entre dois quadros),
  `fase` + `estiloFase` (trecho que entra e sai do palco) e `trajeto` (caminho do cursor), todos em `util.ts`.
- **Cursor-alvo:** `<CursorAlvo estado={(f) => ({x, y, trava, alvo, aperto, visivel})} />`. `trava` de 0 a 1
  faz a mira parar de girar e abraçar o `alvo` (um retângulo em pixels); `aperto` simula o clique.
- **Fundo:** fica em `Video.tsx`, fora das cenas, para as partículas não pularem nas transições.
- **Textos:** copiar os rótulos reais do app (ex.: "Baixar pedido de compra (Excel)", "Esta tabela é:") para o
  vídeo bater com o que o usuário vê no site. Números de exemplo seguem os da página inicial (248 produtos,
  R$ 182 mil, Fornecedor B nota 86, Fornecedor D 47 com processo judicial).
