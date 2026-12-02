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

## Situação das cenas

| Cena | Arquivo | Duração provisória | Situação |
| :--- | :--- | :--- | :--- |
| 1. O problema | `Cena01Problema.tsx` | 270 quadros (9 s) | Pronta |
| 2. A virada | `Cena02Virada.tsx` | 300 (10 s) | Pronta |
| 3. Os seis recursos | `Cena03Recursos.tsx` | 450 (15 s) | Pronta |
| 4. Higienização | `Cena04Higienizacao.tsx` | 540 (18 s) | Pronta |
| 5. Saúde do estoque | `Cena05Estoque.tsx` | 360 (12 s) | Pronta |
| 6. Ranking de fornecedores | `Cena06Fornecedores.tsx` | 600 (20 s) | Pronta |
| 7. Previsão de demanda | `Cena07Previsao.tsx` | 450 (15 s) | Pronta |
| 8. Pedido de compra | `Cena08Pedido.tsx` | 330 (11 s) | Pronta |
| 9. Assistente de IA | `Cena09Assistente.tsx` | 330 (11 s) | Pronta |
| 10. Transição (parte 2) | `Cena10Transicao.tsx` | 150 (5 s) | Pronta |
| 11. Formato do arquivo | `Cena11Formato.tsx` | 330 (11 s) | Pronta |
| 12. As quatro tabelas | `Cena12Tabelas.tsx` | 600 (20 s) | Pronta |
| 13. Passo a passo no app | `Cena13Passos.tsx` | 540 (18 s) | Pronta |
| 14. Privacidade e final | `Cena14Final.tsx` | 360 (12 s) | Pronta |

Total provisório: 5.370 quadros (cerca de 2 min 59 s), com transições de 20 quadros entre as cenas.

Próximos passos: encaixar os áudios `cena-XX.mp3` (pasta `public/`, com `<Audio>` do Remotion, um por cena) e
ajustar cada duração e os marcos de tempo ao áudio; trilha de fundo opcional; render final das duas versões.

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
