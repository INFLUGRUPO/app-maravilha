# App do Réveillon Maravilha

App web instalável (PWA) para o público. Sem senha: **tudo que está aqui é público quando vai ao ar**. Não colocar vendas, financeiro nem dados de clientes.

- `index.html`, `estilo.css`, `app.js`: telas, visual (IDV 2027) e funcionamento. Dúvidas frequentes, mapa e checklist ficam em `app.js`.
- `dados.js` e `api/_dados.json`: programação pública, gerada. Não editar à mão.
- `api/avisos.js`: lê a planilha "Avisos do App Maravilha 2027" (precisa estar como "qualquer pessoa com o link pode ver"). Se não abrir, usa `api/_avisos.json`. Só devolve avisos cuja hora já passou.
- `api/agenda.js`: gera o arquivo de calendário com lembretes.
- `api/clima.js`: previsão do tempo na Taíba (MET Norway, crédito obrigatório na tela).
- `sw.js`: funcionamento sem internet. Ao mudar a lista de arquivos, subir o número em `C`.
- `fonts/kamino.woff2`: Kamino (Jayanth Nune, livre) com os acentos do português desenhados para este app. Comum Sans: licença OFL.

## Atualizar a programação
    node ferramentas/gerar_programacao.mjs ../painel.influ/painel-influ-github/api/_programacao.js

Deixa de fora o que estiver marcado no painel como restrito ou em validação. Check-in de 26/12, open bar e line-up do Luau estão no começo da ferramenta, conferidos com a página da Zig em 15/12/2026.
