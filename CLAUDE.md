# Supply Intelligence: contexto para assistentes de IA

Leia este arquivo antes de qualquer tarefa. Ele resume o projeto, as regras de trabalho combinadas com o autor e
onde está cada coisa. Histórico em [CHANGELOG.md](CHANGELOG.md); planos em [docs/roadmap.md](docs/roadmap.md).

## Como trabalhar com o autor (Paulo)

- **Responder sempre em português do Brasil**, inclusive perguntas de esclarecimento.
- **Perguntar antes de implementar algo novo.** Para recursos novos ou escolhas de comportamento, fazer as
  perguntas (em português) e esperar a confirmação. Correções pedidas diretamente podem ser feitas.
- **Nunca fazer commit nem push.** O autor faz isso. Ao terminar, entregar os comandos em blocos `bash`
  separados (`git add ...`, `git commit -m "..."`, `git push`), com mensagem curta em inglês no padrão
  *conventional commits* (`feat(escopo): ...`, `fix(...)`, `docs: ...`, `style: ...`).
- **Lembrar do Reboot** do app no Streamlit Cloud depois de um push que mude código ou `.streamlit/config.toml`
  (mudanças só em documentação não precisam).
- **Segredos:** nunca escrever chaves ou a `DATABASE_URL` em arquivos versionados nem repeti-las na conversa.
  Ficam só em `.streamlit/secrets.toml` (no `.gitignore`) e nos Secrets do Streamlit Cloud;
  `.streamlit/secrets.toml.example` tem só marcadores. O autor decidiu não trocar as chaves; não insistir nisso.
- Antes de afirmar que algo funciona, rodar os testes e, para mudanças visuais, abrir o app e conferir
  (tema claro e escuro).

## O projeto

Portfólio de engenharia e análise de dados. O usuário envia a planilha da loja (Excel ou CSV, do jeito que sai
do sistema) e recebe: dados limpos, saúde do estoque, ranking de fornecedores por preço, prazo, lote e risco,
previsão de demanda, pedido de compra em Excel e um assistente de IA. Também há uma demonstração com dados de
uma loja de eletrônicos vindos do banco.

- **No ar:** https://estoque-dashboard-live.streamlit.app (Streamlit Community Cloud, deploy pelo `main`)
- **GitHub:** https://github.com/paulocid95/supply-intelligence (antes `pipeline-de-engenharia-e-analise-de-estoque`)
- **Pasta local:** `C:\Users\paulo\OneDrive\Projetos Antigravity\supply-intelligence` (Windows)
- **Stack:** Python 3.14 local (3.11+ exigido), Streamlit 1.67, pandas, Plotly, statsmodels, openpyxl,
  SQLAlchemy + Neon PostgreSQL, Google Gemini com reserva no Groq (via `httpx`).
- **Idioma:** interface, código (nomes de funções e variáveis), docs e testes em português.

## Comandos

```powershell
.venv\Scripts\python -m pytest -q          # 218 testes, ~10 s
.venv\Scripts\streamlit.exe run app.py     # app local em http://localhost:8501
```

O `.venv` foi recriado depois que a pasta foi renomeada; se os atalhos `.exe` quebrarem de novo, recriar com
`python -m venv .venv` e `pip install -r requirements-dev.txt`.

## Mapa do código

| Onde | O quê |
| :--- | :--- |
| `app.py` | Roteia pela query `?tela=`: (vazio) página inicial, `envio`, `meus_dados`, `painel` (demonstração) |
| `dashboard/pagina_inicial.py` + `dashboard/inicio/` | Página inicial: HTML via `st.html`, `estilo.css` e `efeitos.js` (rede de partículas, cursor-alvo sempre branco, seção do vídeo, passos, antes/depois). O JS vai em base64 por causa do filtro do `st.html`, e o CSS não pode ter nada parecido com tag HTML (ex.: `<angle>`), senão o filtro descarta o `<style>` inteiro |
| `static/video/` | Vídeo narrado comprimido (horizontal e vertical) e capas, servidos em `/app/static/` (`enableStaticServing`). Para atualizar, recomprimir os MP4 de `video-narrado/out/` |
| `dashboard/pagina_envio.py` | Tela de envio: reconhecimento, limites, dúvidas (Unir/Manter separados), relatório e o painel com os dados do usuário |
| `dashboard/painel.py` + `dashboard/aba_*.py` | Painel com 7 abas; `estilo.py` tem o CSS do painel (botões verdes) |
| `dashboard/pedido.py` | Editor e download do pedido de compra |
| `higienizacao/` | Motor de limpeza: `leitura` → `colunas` (tipo da aba e colunas) → `conversores`/`texto` → `entidades` (fornecedores, categorias, ocorrências) → `processador` (orquestra e gera o relatório) → `exportacao` |
| `regras_estoque.py`, `regras_fornecedores.py` | Status do estoque; nota 0–100 e classe 🟢/🟡/🔴 dos fornecedores |
| `previsao_demanda.py` | Calendário da loja, competição de modelos, ruptura e quantidade sugerida |
| `pedido_compra.py` | Itens do pedido e Excel (aba Resumo + uma aba por fornecedor, com fórmulas) |
| `assistente_estoque.py` | Contexto e chamadas ao Gemini (cascata de modelos) e ao Groq; limite de 10 perguntas por sessão |
| `planilha_exemplo.py` | Planilha de exemplo bagunçada de propósito |
| `pipeline_completo.py` e scripts `gerar_*`, `carregar_dados.py` | Pipeline ETL que carrega a demonstração no Neon |
| `.streamlit/config.toml` | Cor de destaque verde (`[theme.light]` e `[theme.dark]`) |
| `docs/` | Documentação detalhada e imagens do README |
| `video/`, `video-narrado/` | Vídeo de apresentação em Remotion (React → MP4), sem e com áudio, separado do app. Veja a seção abaixo |

## Vídeo de apresentação (`video/`, em andamento)

Vídeo para o site que mostra o que o app faz e como enviar a planilha, em duas versões: **Horizontal**
1920 × 1080 (monitor e TV) e **Vertical** 1080 × 1920 (celular). Roteiro completo, cena a cena, em
[video/roteiro.md](video/roteiro.md); estrutura do código e comandos em [video/README.md](video/README.md).

- **Duas pastas:** `video/` é a versão **sem áudio** e deve ficar intacta. `video-narrado/` é a cópia **com
  narração e trilha** (render final feito; ver [video-narrado/README.md](video-narrado/README.md)). Mudanças de
  áudio e tempo vão só em `video-narrado/`.
- **Situação:** as 14 cenas estão prontas. A versão narrada dura 3 min 11 s e tem os marcos das cenas alinhados à
  fala.
- **Narração:** voz `pt-BR-ThalitaMultilingualNeural` (Microsoft, via `edge-tts`, escolhida pelo autor), gerada
  por `video-narrado/ferramentas/gerar_narracao.py`. A **trilha** é composta por código
  (`ferramentas/gerar_trilha.py`), sem direitos autorais.
- **Decisões do autor:** Remotion; telas **redesenhadas** no estilo do app (não capturas), fiéis aos textos reais
  do app (copiar rótulos do código); visual da página inicial (fundo de partículas, gradiente azul → roxo →
  verde-água, fonte Inter); o **cursor-alvo branco** aparece clicando nos elementos; vermelho só para problemas.
- **Renderizar à vontade:** o autor não se importa com o uso de CPU; renderizar as prévias em resolução cheia.
- **Conferir antes de mostrar:** gerar quadros soltos com `npx remotion still <Horizontal|Vertical> out/quadros/x.png
  --frame=N --scale=0.5`, olhar as imagens nos dois formatos e só então renderizar o MP4 completo.
- `node_modules/` e `out/` (vídeos e quadros de teste) das duas pastas ficam fora do Git.

## Decisões que não devem ser desfeitas sem conversar

- Regras de negócio ficam em módulos **sem acesso ao banco e sem Streamlit**, cobertas por testes.
- Os dados enviados pelo usuário ficam **só na sessão**; nada é gravado no banco.
- Um fornecedor 🔴 Perigoso **nunca** é recomendado (nem no pedido, nem pela IA), mesmo sendo o mais barato.
- Na higienização, casos duvidosos são perguntados; só nomes contidos um no outro já vêm marcados para unir.
- Categorias de eletrônicos só são aplicadas quando a maioria dos produtos é de eletrônicos.
- Entre custo e preço de venda, a coluna de preço usada é o custo.
- Vermelho só para problemas reais; ações e destaques usam verde.

## Planilha de teste

- `planilha_teste_petshop.xlsx` (raiz, versionada): planilha de teste realista de um pet shop fictício (dados
  100% inventados), usada para achar os problemas corrigidos em 2026-11-19. O script que a gerou não está no
  repositório.
