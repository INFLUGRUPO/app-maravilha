# App do Réveillon Maravilha

App web instalável (PWA) para o público do evento. Site estático, sem etapa de build e sem senha: **tudo que está aqui é público quando vai ao ar**. Não colocar dados de vendas, financeiro ou clientes.

- `index.html`: telas e funcionamento
- `dados.js`: programação pública (gerada, não editar à mão)
- `sw.js`: funcionamento sem internet
- `manifest.webmanifest`: nome e ícone na tela inicial

## Atualizar a programação
Com o repositório do painel ao lado deste:

    node ferramentas/gerar_programacao.mjs ../painel.influ/painel-influ-github/api/_programacao.js dados.js

A ferramenta deixa de fora as atividades marcadas no painel como restritas ou em validação.

## Vercel
Importar o repositório com Framework Preset "Other" e sem comando de build. Cada envio para `main` publica sozinho.
