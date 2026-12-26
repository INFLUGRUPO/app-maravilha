# App do Réveillon Maravilha

App web instalável (PWA) para o público. Sem senha: **tudo que está aqui é público quando vai ao ar**. Não colocar vendas, financeiro nem dados de clientes.

- `index.html`, `estilo.css`, `app.js`: telas, visual (IDV 2027) e funcionamento. Dúvidas frequentes, mapa e checklist ficam em `app.js`.
- `dados.js` e `api/_dados.json`: programação pública, gerada. Não editar à mão.
- `api/avisos.js`: lê a planilha "Avisos do App Maravilha 2027" (precisa estar como "qualquer pessoa com o link pode ver"). Se não abrir, usa `api/_avisos.json`. Só devolve avisos cuja hora já passou.
- `api/agenda.js`: gera o arquivo de calendário com lembretes.
- `api/clima.js`: previsão do tempo na Taíba (MET Norway, crédito obrigatório na tela).
- `guia.js`: lugares do Guia da Taíba.
- `sw.js`: funcionamento sem internet. Ao mudar a lista de arquivos, subir o número em `C`.
- `fonts/kamino.woff2`: Kamino (Jayanth Nune, livre) com os acentos do português desenhados para este app. Comum Sans: licença OFL.

## Atualizar a programação
    node ferramentas/gerar_programacao.mjs ../painel.influ/painel-influ-github/api/_programacao.js

Deixa de fora o que estiver marcado no painel como restrito ou em validação. Check-in de 26/12, open bar e line-up do Luau estão no começo da ferramenta, conferidos com a página da Zig em 15/12/2026.

## Desenho
Conceito: um dia na Taíba. O único momento expressivo é o horizonte da tela Hoje, com sol ou lua na posição da hora real. O resto é quieto: areia, petróleo e a linha de onda.
Kamino só em título de tela e nome de festa. Nada de bloco de cor atrás de cabeçalho, negrito em lista ou cartão dentro de cartão. Detalhes ficam fechados até a pessoa tocar.

No computador (900 px ou mais) o menu vai para a lateral e o conteúdo abre em grade. `qr.svg` aponta para app-maravilha.vercel.app: gerar de novo se o endereço mudar.

## Entrada (nome e ingressos)
Na primeira abertura, o app pede o nome e os ingressos comprados (tela `#entrada`, em `index.html`; lógica em `app.js`). Dá para usar sem entrar.
- É uma identificação informada pela pessoa, sem conferência com a Zig. Não é prova de compra nem vale como ingresso.
- Fica só no aparelho (`maravilha-perfil` no localStorage). O nome não vai para servidor nenhum; só aparece no WhatsApp ou e-mail do atendimento, quando a própria pessoa envia.
- Pacotes e as festas de cada um: constante `PACOTES` em `app.js`.
- Por segurança, o QR code não aparece no app: a retirada é só no app da Zig.

## Página para baixar o app
`baixar/index.html`, em https://app-maravilha.vercel.app/baixar. É o link de divulgação (Instagram, site, QR code `qr-baixar.svg`). Reconhece o aparelho: no Android, o botão abre a instalação; no iPhone, mostra os passos; dentro do Instagram, Facebook ou TikTok, ensina a abrir no navegador; no computador, mostra o QR. Se o endereço mudar, troque `LINK`, as tags `og:` e gere o QR de novo.

## Guide Maravilha: login por e-mail e vagas nas aulas
- O app se chama Guide Maravilha (o endereço continua app-maravilha.vercel.app).
- Login: a pessoa digita o e-mail da conta na Zig e recebe um código de 6 números (vale 10 min). O Apps Script `ferramentas/guide-apps-script.gs` confere a planilha "Réveillon Maravilha 2027 - Base Zig" e devolve só nome e ingressos. Nunca lê ticket_code, access_code, CPF, telefone ou valores.
- Aulas: planilha "Guide Maravilha 2027 - Vagas e interesse nas aulas" (id 1uPFrltpSnU7L-R1zcZ_JPU9Z05tjC2KYYFYbUQ64rhY). Aba Aulas: tipo (interesse ou formulario), vagas, fim da lista de espera, link do formulário. Aba Interesse: pedidos (o script escreve). Aba Mapa de calor: contagem por aula.
- Ponte: `api/guide.js`. Precisa das variáveis da Vercel GUIDE_SCRIPT_URL e GUIDE_SCRIPT_CHAVE. Sem elas, o login cai na entrada manual e os botões de vaga somem.

## Programação oficial e inscrições
- Esportes e wellness: `ferramentas/programacao_oficial.mjs` (conferida em 25/12 com a planilha oficial Central de Resultados e com as artes do design; quando divergem, valem as artes). Rodar `node ferramentas/programacao_oficial.mjs` regera dados.js e api/_dados.json e grava em /tmp/aulas2.json as linhas para a aba Aulas.
- Inscrição dentro do Guide (Run Club e LIS): perguntas em `formularios.js`; respostas vão para a aba "Inscrições" da planilha de vagas (criada pelo script na primeira inscrição). Tem dados de saúde: compartilhar só com quem avalia a segurança.

## Entrada sem código (25/12)
A pedido da produção, a entrada é só com o e-mail da Zig (ação `direto` do script), sem código. Risco aceito: quem souber o e-mail de outra pessoa vê nome e ingressos dela e pode mexer nos pedidos de vaga dela. As respostas dos formulários nunca são mostradas. Se o script estiver numa versão sem `direto`, o Guide volta ao código por e-mail.
