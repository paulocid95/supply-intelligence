# Histórico de mudanças

Registro das mudanças do **Supply Intelligence**, da mais recente para a mais antiga. Cada item cita o commit
correspondente. Planos futuros ficam em [docs/roadmap.md](docs/roadmap.md).

## 2026-12-02

### Vídeo de apresentação (em andamento)
- **Projeto Remotion em `video/`** com o roteiro de 14 cenas ([video/roteiro.md](video/roteiro.md)) e as cenas 1 a 9
  prontas em 16:9 e 9:16: planilha bagunçada, virada com o logo, os seis recursos, higienização, saúde do estoque,
  ranking de fornecedores, previsão de demanda, pedido de compra e assistente de IA (`47f6a09`, `212665f`,
  `33fbc25` e o commit das cenas 7 a 9).
- **Cenas 10 a 14** (parte 2, "como enviar a planilha"): formato do arquivo, as quatro tabelas e o que cada uma
  libera, os quatro passos do app com a dica da planilha de exemplo, privacidade e tela final. Com isso as 14 cenas
  estão prontas; faltam a narração e a trilha.
- **Versão narrada em `video-narrado/`** (cópia de `video/`, que segue intacta e sem áudio): narração com voz
  neural feminina (`pt-BR-ThalitaMultilingualNeural`, via `edge-tts`), trilha ambiente composta por código e mais
  baixa durante a fala, e marcos das cenas alinhados às palavras da narração. Render final de 3 min 11 s nos
  formatos horizontal e vertical.

### Página inicial
- **Vídeo de apresentação na página inicial**: seção "Entenda tudo em 3 minutos" logo abaixo do topo, com o vídeo
  narrado (horizontal no computador, vertical no celular), moldura com borda colorida girando, balões flutuantes
  ("Assista o vídeo para entender melhor!") e botão de play pulsando. Selo "🎬 Veja o vídeo de 3 min" no topo rola
  até a seção. Vídeos comprimidos (~22 MB cada) em `static/video/`, servidos pelo *static serving* do Streamlit
  (`enableStaticServing` no `.streamlit/config.toml`).
- **Cursor-alvo sempre branco** (`8944154`): deixou de ficar verde ao travar num elemento
  (`dashboard/inicio/efeitos.js`).
- **Cursor-alvo no lugar do brilho que seguia o mouse** (`03ca36d`). Adaptação em JavaScript puro do componente
  *TargetCursor* (React Bits): mira que gira e trava, com colchetes, sobre botões, cards de passo, tipos de dado e
  o link do GitHub, com rótulos ("Ver detalhes", "Ligar"/"Desligar"). Só existe na página inicial e com mouse;
  ao sair dela a seta normal volta. Código em `dashboard/inicio/efeitos.js`.

## 2026-11-19

### Visual
- **Cor de destaque verde em vez do vermelho padrão do Streamlit** (`759eaf5`, `d61c840`): botões principais em
  verde claro com texto escuro (`dashboard/estilo.py`) e `primaryColor` verde nos temas claro e escuro
  (`.streamlit/config.toml`). O vermelho ficou só para o que é problema de verdade (🔴 Perigoso, crítico, ruptura).

### Higienização (correções achadas com uma planilha realista de pet shop)
- **Fornecedores com nome contido no outro** (`9438dbc`): "Mundo Pet" e "Mundo Pet Atacado" viram uma dúvida já
  marcada como *Unir* (o usuário pode separar), uma pergunta por nome ligada ao nome principal do grupo. Antes
  ficavam separados sem aviso e o fornecedor perigoso aparecia como 🟢 Bom.
- **Categorias de outros ramos preservadas**: a tradução para categorias de eletrônicos só vale quando a maioria
  dos produtos é de eletrônicos ("ACESSORIOS" não vira mais "Carregadores"). Grafias são unificadas e categorias
  vazias são deduzidas pelos produtos da planilha que começam com a mesma palavra.
- **Custo vence preço de venda** na escolha da coluna de preço.

### Repositório
- **Repositório renomeado** para `supply-intelligence` (`40eeca0`), com links, comando de clone e estrutura de
  pastas atualizados.
- **README enxuto** com GIF de demonstração, 6 prints, versão em inglês (`README.en.md`) e detalhes técnicos
  em `docs/` (`4915197`).

### Compras e previsão
- **Pedido de compra em Excel** (`857a369`): tabela editável (incluir/quantidade) e arquivo com aba Resumo e uma
  aba por fornecedor, com subtotais e totais em fórmulas e motivo de cada item. Também baixável pela aba Compras.
- **Previsão de demanda** (`2753f7c`): calendário da loja detectado nos dados, competição por produto entre
  Holt-Winters, Croston (SBA), média móvel semanal e ingênuo sazonal (WAPE semanal), faixa de 90%, confiança,
  data de ruptura e quantidade sugerida pelo lote do fornecedor recomendado.
- **Todas as ofertas por produto** (`1a1a7c6`), com fornecedores perigosos sinalizados e ícone 🚚💨 para o mais rápido.

### Envio de planilha e IA
- **Reserva no Groq** para o assistente (`565d272`, `7196913`), com contexto enxuto e indicação de quem respondeu.
- **Painel com os dados do usuário** (`78bee52`): avisos de tabela faltando, aviso de privacidade da IA e
  download dos dados higienizados.
- **Tela de envio** (`c878274`) e **motor de higienização** (`7027686`): reconhecimento de abas e colunas,
  correção de formatos, unificação de nomes, dúvidas para o usuário e relatório de tudo o que foi corrigido.

## 2026-11-18
- **Página inicial animada** (`2bca71c`) com entradas para demonstração, planilha de exemplo e envio.
- **Planilha de exemplo bagunçada de propósito** (`333d42a`, `a05bb93`), com vendas simuladas.
- **Datas da demonstração relativas a hoje** (`b040c6c`), para os dados nunca envelhecerem.

## 2026-11-16 a 2026-11-17
- **Ranking e risco de fornecedores** (`326ba7d`, `64067ba`, `38f53a5`): histórico de ocorrências, nota de 0 a 100,
  classes 🟢/🟡/🔴 e uso da nota no simulador de compras e no assistente.
- **Painel modernizado e responsivo** (`2850e79`, `f73ac11`, `ef11c31`).

## 2026-11-10
- Painel dividido em um módulo por aba, conexão centralizada em `db.py`, regras de estoque unificadas em
  `regras_estoque.py`, suíte de testes com `pytest`, versões fixadas e Python 3.11+.
- Limite de perguntas por sessão no assistente e erros técnicos escondidos da tela.

## 2026-10-22
- Exportação em Excel estilizada e conexão resiliente ao Neon (pool, keepalive, novas tentativas).
