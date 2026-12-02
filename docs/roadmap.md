[← Voltar ao README](../README.md)

# 🗺️ Planos futuros

Ideias e pendências do **Supply Intelligence**, em ordem de prioridade sugerida. Nada aqui foi começado.
O que já foi feito está no [histórico de mudanças](../CHANGELOG.md).

## 1. Melhorias menores achadas no teste do pet shop

O teste com uma planilha realista de pet shop (`planilha_teste_petshop.xlsx`, na raiz do projeto) encontrou estes
pontos, que não atrapalham a análise mas deixam a experiência pior:

- **Nomes de fornecedor de exibição feios:** "BIOHIGIENE PET IND. E COM. LTDA" aparece como
  "Biohigiene Pet Industria E Comercio". Ideia: preferir a grafia mais curta e bem escrita do grupo, sem
  "Indústria e Comércio", e não capitalizar preposições ("De", "Do").
- **Ocorrências de validade:** "Produto vencido" e "Lote com validade curta" caem em "Outros problemas".
  Para mercado, farmácia e pet shop isso é grave. Ideia: novo tipo "Validade vencida ou curta" com peso alto
  (exige mexer em `regras_fornecedores.py`, `higienizacao/entidades.py` e nos rótulos).
- **Contagem confusa no relatório:** "Categorias padronizadas: 59" conta linhas de produto, não categorias.
  Ideia: mostrar "9 categorias padronizadas (59 produtos)".
- **Ícones de eletrônicos no card "Volume físico":** a animação joga 📱🎧🔌 dentro da caixa
  (`dashboard/componentes.py`, efeito `caixa`). Ideia: ícones neutros (📦🏷️🛒).
- **Acentos das categorias:** "RACOES" vira "Racoes", sem restaurar o acento. Baixa prioridade.

## 2. Testar outro ramo

Gerar uma planilha realista de outro tipo de loja (material de construção, farmácia ou papelaria) e passá-la
pelo app inteiro, como foi feito com o pet shop, para achar novos problemas de reconhecimento e limpeza.

## 3. Planilha de pet shop como segundo exemplo

A planilha do pet shop já está no repositório; falta oferecer as duas opções na página inicial ("loja de eletrônicos" e
"pet shop"). O script que gerou a planilha **não está no repositório** (ficou numa pasta temporária); seria
preciso recriá-lo, de preferência como `gerar_planilha_petshop.py`, com semente fixa para ser reproduzível.

## 4. Vendas por canal (adiado)

Separar loja física e online na previsão. **Decisão: não fazer por enquanto.** Na maioria das lojas pequenas o
estoque é um só, e o que importa para comprar é a venda total, que já é prevista; o perfil por dia da semana já
absorve o domingo com só vendas online. Só vale a pena se surgir um usuário com estoques separados por canal.
Versão leve possível: se a planilha tiver coluna de canal, mostrar um gráfico de vendas por canal, mantendo a
previsão pelo total.

## 5. Vídeo na página inicial

Quando o vídeo de apresentação (`video/`, em andamento) estiver pronto, colocá-lo na página inicial do app,
tocando a versão vertical no celular e a horizontal no computador. Falta decidir onde hospedar os MP4 (o
Streamlit Cloud não é bom para arquivos grandes; opções: GitHub Releases, YouTube não listado ou um CDN).

## Limites conhecidos (não são tarefas)

- Datas especiais do ano (Natal, Black Friday) precisam de 1 a 2 anos de histórico para serem previstas.
- Com vendas online todos os dias, a loja física fechada no domingo não aparece como "dia fechado" no
  calendário, porque as vendas são somadas.
- Fornecedores com grafias só parecidas (ex.: "Bio Higiene Pet" e "BioHigiene Pet") continuam separados até o
  usuário confirmar a união.
