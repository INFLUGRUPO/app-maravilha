/**
 * Guide Maravilha: login por e-mail da Zig e interesse nas aulas.
 * Pode ficar dentro da planilha de vagas (Extensões > Apps Script) ou num projeto próprio em script.google.com.
 * A conta que implanta precisa editar a planilha de vagas e ler a "Réveillon Maravilha 2027 - Base Zig".
 * Fora da planilha, rode a função configurar pelo editor e leia a chave em Execuções (Registro de execução).
 *
 * O que ele faz:
 *  - codigo:    recebe um e-mail; se houver ingresso para ele na Base Zig, envia um código de 6 dígitos (vale 10 min).
 *  - direto:   entra só com o e-mail (decisão da produção em 25/12: sem código). Devolve nome e ingressos, sem QR code.
 *  - entrar:    confere o código e devolve nome, ingressos (sem QR code) e uma sessão assinada.
 *  - meus:      com a sessão, devolve os ingressos atualizados e a situação de cada interesse.
 *  - interesse: com a sessão, marca ou desmarca interesse numa aula e devolve a posição.
 *  - inscricao: com a sessão, grava as respostas do formulário (aba Inscrições) e põe a pessoa na fila da atividade.
 *  - config:    devolve as aulas, vagas e links de formulário da aba Aulas (sem dados pessoais).
 * Nunca lê nem devolve ticket_code, access_code, CPF, telefone ou valores.
 */
const BASE_ZIG = '1whqPKxdaJsO5ABdFzWMXIgSZhZ2kTTAnH0nGhWwH7Ik';
const VAGAS = '1uPFrltpSnU7L-R1zcZ_JPU9Z05tjC2KYYFYbUQ64rhY'; // Guide Maravilha 2027 - Vagas e interesse nas aulas
const planilha = () => SpreadsheetApp.openById(VAGAS);
// Remetente que o cliente vê. A implantação principal roda na própria conta reveillonmaravilha@gmail.com (o e-mail sai dela).
// Uma implantação reserva, em outra conta, envia com este nome e com respostas para este endereço quando a principal atinge o limite diário.
const REMETENTE = 'reveillonmaravilha@gmail.com', NOME_REMETENTE = 'Réveillon Maravilha';
const FIM_DO_EVENTO = Date.parse('2027-01-10T00:00:00-03:00'); // as sessões valem até aqui
const PROPS = PropertiesService.getScriptProperties();

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Guide').addItem('Configurar (mostra a chave)', 'configurar').addItem('Testar leitura da Base Zig', 'testarBase').addToUi();
}
function configurar() {
  if (!PROPS.getProperty('SEGREDO')) PROPS.setProperty('SEGREDO', Utilities.getUuid() + Utilities.getUuid());
  if (!PROPS.getProperty('CHAVE')) PROPS.setProperty('CHAVE', Utilities.getUuid().replace(/-/g, ''));
  MailApp.getRemainingDailyQuota(); GmailApp.getAliases(); // pede as autorizações de envio de e-mail agora
  const de = GmailApp.getAliases().indexOf(REMETENTE) >= 0 ? 'Os códigos saem como ' + REMETENTE + '.' : 'Os códigos saem desta conta, com respostas para ' + REMETENTE + '. Para sair como ' + REMETENTE + ', adicione-o em Gmail > Configurações > Contas > Enviar e-mail como.';
  const msg = 'Chave para a Vercel (GUIDE_SCRIPT_CHAVE):\n\n' + PROPS.getProperty('CHAVE') + '\n\nNão coloque esta chave na planilha nem envie por e-mail.\n\n' + de;
  aviso(msg);
}
function testarBase() {
  const t = tabela();
  const n = new Set(t.linhas.map(l => l.email)).size;
  aviso('Base Zig lida: ' + t.linhas.length + ' ingressos, ' + n + ' e-mails. Envios de e-mail restantes hoje: ' + MailApp.getRemainingDailyQuota());
}

function aviso(m) { try { SpreadsheetApp.getUi().alert(m); } catch (e) { Logger.log(m); console.log(m); } }

function doPost(e) { let q = {}; try { q = JSON.parse(e.postData.contents || '{}'); } catch (x) {} return saida(trata(q)); }
function doGet() { return saida({ erro: 'use POST' }); }
function saida(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function trata(q) {
  const chave = PROPS.getProperty('CHAVE');
  if (!chave || q.chave !== chave) return { erro: 'chave' };
  try {
    if (q.acao === 'config') return { config: aulas() };
    if (q.acao === 'codigo') return codigo(q.email);
    if (q.acao === 'entrar') return entrar(q.email, q.codigo);
    if (q.acao === 'direto') return direto(q.email);
    if (q.acao === 'meus') return meus(sessao(q.token));
    if (q.acao === 'interesse') return interesse(sessao(q.token), String(q.atividade || ''), q.quer === true);
    if (q.acao === 'inscricao') return inscricao(sessao(q.token), String(q.atividade || ''), q.respostas);
    return { erro: 'acao' };
  } catch (x) { return { erro: String(x && x.message || x) }; }
}

/* ---------- Login ---------- */
const norm = e => String(e || '').trim().toLowerCase();
const hash = s => Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s + PROPS.getProperty('SEGREDO')));

function codigo(email) {
  email = norm(email);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 120) return { erro: 'email' };
  const c = CacheService.getScriptCache();
  // Resposta igual com ou sem ingresso, para ninguém descobrir quem vai ao evento testando e-mails.
  if (c.get('espera:' + email)) return { ok: true, espere: true };
  const n = +(c.get('hora:' + email) || 0);
  if (n >= 5) return { ok: true };
  c.put('espera:' + email, '1', 60); c.put('hora:' + email, String(n + 1), 3600);
  const p = perfil(email);
  if (!p) return { ok: true };
  if (MailApp.getRemainingDailyQuota() < 1) { c.remove('espera:' + email); c.put('hora:' + email, String(n), 3600); return { erro: 'cota' }; } // o Guide tenta a implantação reserva
  const hex = Utilities.getUuid().replace(/-/g, '');
  const cod = String(100000 + parseInt(hex.slice(0, 12), 16) % 900000);
  c.put('cod:' + email, JSON.stringify({ h: hash(cod), t: 0 }), 600);
  const nome = p.nome.split(' ')[0] || '';
  const assunto = cod + ' é o seu código do Guide Maravilha';
  const texto = `Olá${nome ? ', ' + nome : ''}!\n\nSeu código para entrar no Guide Maravilha é ${cod}. Ele vale por 10 minutos.\n\nSe não foi você, ignore este e-mail.\n\nO seu ingresso continua no app da Zig.`;
  const html = `<div style="font-family:Arial,sans-serif;color:#264a56;max-width:460px"><p>Olá${nome ? ', ' + nome : ''}!</p><p>Seu código para entrar no Guide Maravilha é:</p><p style="font-size:32px;letter-spacing:6px;font-weight:bold;color:#c7191b">${cod}</p><p>Ele vale por 10 minutos. Se não foi você, ignore este e-mail.</p><p style="color:#4b636c;font-size:13px">O seu ingresso continua no app da Zig.</p></div>`;
  const op = { htmlBody: html, name: NOME_REMETENTE, replyTo: REMETENTE };
  if (GmailApp.getAliases().indexOf(REMETENTE) >= 0) op.from = REMETENTE;
  GmailApp.sendEmail(email, assunto, texto, op);
  return { ok: true };
}

// Entrada só com o e-mail, sem código (decidido pela produção em 25/12/2026). Limite de 30 tentativas por e-mail por hora.
function direto(email) {
  email = norm(email);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 120) return { erro: 'email' };
  const c = CacheService.getScriptCache(), n = +(c.get('dir:' + email) || 0);
  if (n >= 30) return { erro: 'tentativas' };
  c.put('dir:' + email, String(n + 1), 3600);
  const p = perfil(email);
  if (!p) return { erro: 'sem-ingresso' };
  return { perfil: p, token: assina(email) };
}

function entrar(email, cod) {
  email = norm(email); cod = String(cod || '').replace(/\D/g, '');
  const c = CacheService.getScriptCache(), k = 'cod:' + email, v = c.get(k);
  if (!v) return { erro: 'expirou' };
  const o = JSON.parse(v);
  if (o.t >= 5) { c.remove(k); return { erro: 'tentativas' }; }
  if (hash(cod) !== o.h) { o.t++; c.put(k, JSON.stringify(o), 600); return { erro: 'codigo', restam: 5 - o.t }; }
  c.remove(k);
  const p = perfil(email);
  if (!p) return { erro: 'sem-ingresso' };
  return { perfil: p, token: assina(email) };
}

function assina(email) {
  const corpo = Utilities.base64EncodeWebSafe(email + '|' + FIM_DO_EVENTO);
  const sig = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(corpo, PROPS.getProperty('SEGREDO')));
  return corpo + '.' + sig;
}
function sessao(token) {
  const [corpo, sig] = String(token || '').split('.');
  if (!corpo || !sig) throw new Error('sessao');
  const certo = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(corpo, PROPS.getProperty('SEGREDO')));
  if (certo !== sig) throw new Error('sessao');
  const [email, fim] = Utilities.newBlob(Utilities.base64DecodeWebSafe(corpo)).getDataAsString().split('|');
  if (Date.now() > +fim) throw new Error('sessao');
  return email;
}

/* ---------- Base Zig ---------- */
function tabela() {
  const c = CacheService.getScriptCache(), salvo = c.get('base');
  if (salvo) return JSON.parse(salvo);
  const v = SpreadsheetApp.openById(BASE_ZIG).getSheetByName('Ingressos').getDataRange().getDisplayValues();
  const cab = v[0], col = n => cab.indexOf(n);
  const C = { pe: col('participant.email'), be: col('buyer.email'), pf: col('participant.first_name'), pl: col('participant.last_name'), bn: col('buyer.name'),
    setor: col('sector_name'), lote: col('lot_name'), tipo: col('ticket_type'), os: col('order_status') };
  const linhas = v.slice(1).filter(l => !l[C.os] || /finalizad/i.test(l[C.os])).map(l => ({
    email: norm(l[C.pe]), comprador: norm(l[C.be]), nome: (l[C.pf] + ' ' + l[C.pl]).trim(), nomeComprador: String(l[C.bn] || '').trim(),
    setor: String(l[C.setor] || '').trim(), cortesia: /cortesia/i.test(l[C.lote] + ' ' + l[C.tipo]) }));
  const t = { linhas };
  try { c.put('base', JSON.stringify(t), 300); } catch (e) {} // 5 minutos; se passar do tamanho do cache, lê sempre
  return t;
}
const FESTA = { '27/12': 0, '28/12': 1, '29/12': 2, '30/12': 3, '31/12': 4 };
function produto(setor) {
  const s = setor.toUpperCase();
  if (/EXPERIENCE/.test(s)) return { pacote: 'Maravilha Experience' };
  if (/GOKITE/.test(s)) return { pacote: 'GoKite by Duotone' };
  if (/PACOTE MAR\b/.test(s)) return { pacote: 'Pacote Mar' };
  if (/PACOTE VENTO/.test(s)) return { pacote: 'Pacote Vento' };
  const d = s.match(/(\d{2}\/\d{2})/);
  if (d && d[1] in FESTA) return { festa: FESTA[d[1]] };
  return { outro: setor };
}
function perfil(email) {
  if (!email) return null;
  const t = tabela().linhas, meus = t.filter(l => l.email === email), comprados = t.filter(l => l.comprador === email && l.email !== email);
  if (!meus.length && !comprados.length) return null;
  const nome = meus.length ? meus[0].nome : (comprados[0].nomeComprador || '');
  const ingressos = meus.map(l => Object.assign(produto(l.setor), { cortesia: l.cortesia }))
    .concat(comprados.map(l => Object.assign(produto(l.setor), { cortesia: l.cortesia, para: l.nome.split(' ')[0] || 'outra pessoa' })));
  return { nome, ingressos };
}

/* ---------- Aulas e interesse ---------- */
function aulas() {
  const c = CacheService.getScriptCache(), salvo = c.get('aulas');
  if (salvo) return JSON.parse(salvo);
  const v = planilha().getSheetByName('Aulas').getDataRange().getDisplayValues().slice(1), r = {};
  v.forEach(l => {
    const id = String(l[0]).trim(); if (!id || /^n/i.test(String(l[8]).trim())) return;
    const tipo = /form/i.test(l[4]) ? 'formulario' : 'interesse';
    const vagas = parseInt(l[5], 10) || 30, fim = Math.max(parseInt(l[6], 10) || vagas + 15, vagas);
    r[id] = { tipo, vagas, fim, form: /^https:\/\//.test(String(l[7]).trim()) ? String(l[7]).trim() : '', dia: l[1], hora: l[2], nome: l[3] };
  });
  c.put('aulas', JSON.stringify(r), 60);
  return r;
}
function situacao(pos, a) { return pos <= a.vagas ? 'agendada' : pos <= a.fim ? 'espera' : 'aguardando'; }
function meus(email) {
  const A = aulas(), v = aba('Interesse').getDataRange().getValues().slice(1), filas = {};
  v.forEach(l => { if (l[7] === 'ativo') (filas[l[3]] = filas[l[3]] || []).push({ e: l[1], t: new Date(l[0]).getTime() }); });
  const r = {};
  Object.keys(filas).forEach(id => {
    const f = filas[id].sort((x, y) => x.t - y.t), pos = f.findIndex(x => x.e === email) + 1, a = A[id];
    if (pos && a) r[id] = { pos, situacao: situacao(pos, a), fila: pos > a.vagas ? pos - a.vagas : 0 };
  });
  return { perfil: perfil(email), interesses: r };
}
function interesse(email, id, quer) {
  const a = aulas()[id];
  if (!a || a.tipo !== 'interesse') return { erro: 'atividade' };
  const lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    const s = aba('Interesse'), v = s.getDataRange().getValues();
    const k = v.findIndex((l, i) => i > 0 && l[1] === email && l[3] === id && l[7] === 'ativo');
    if (quer && k < 0) {
      const p = perfil(email);
      s.appendRow([new Date(), email, p ? p.nome : '', id, a.dia, a.hora, a.nome, 'ativo', '']);
    } else if (!quer && k > 0) {
      s.getRange(k + 1, 8, 1, 2).setValues([['cancelado', new Date()]]);
    }
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return meus(email);
}
function aba(n) { return planilha().getSheetByName(n); }

/* ---------- Inscrição por formulário (Running Tour, LIS) ---------- */
// Grava na aba "Inscrições" (criada na primeira vez). Uma coluna por pergunta, pelo texto da pergunta.
// Tem dados de saúde: compartilhe esta planilha só com quem avalia a segurança das atividades.
function inscricao(email, id, respostas) {
  const a = aulas()[id];
  if (!a || a.tipo !== 'formulario') return { erro: 'atividade' };
  if (!Array.isArray(respostas) || !respostas.length || JSON.stringify(respostas).length > 30000) return { erro: 'respostas' };
  const pares = respostas.slice(0, 80).map(r => [String(r[0] || '').replace(/\s*\*$/, '').slice(0, 120), String(r[1] == null ? '' : r[1]).slice(0, 1500)]).filter(r => r[0]);
  const lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    const ss = planilha();
    const s = ss.getSheetByName('Inscrições') || ss.insertSheet('Inscrições');
    const fixos = ['Quando', 'E-mail do login', 'id', 'Atividade', 'Dia'];
    let cab = s.getLastRow() ? s.getRange(1, 1, 1, s.getLastColumn()).getValues()[0].map(String) : [];
    if (!cab.length) { cab = fixos.slice(); s.getRange(1, 1, 1, cab.length).setValues([cab]).setFontWeight('bold'); s.setFrozenRows(1); }
    pares.forEach(([k]) => { if (cab.indexOf(k) < 0) { cab.push(k); s.getRange(1, cab.length).setValue(k).setFontWeight('bold'); } });
    const linha = cab.map(() => '');
    [new Date(), email, id, a.nome, a.dia].forEach((v, i) => linha[i] = v);
    pares.forEach(([k, v]) => linha[cab.indexOf(k)] = v.replace(/^[=+\-@]/, "'$&"));
    s.appendRow(linha);
    const f = aba('Interesse'), v = f.getDataRange().getValues();
    if (!v.some((l, i) => i > 0 && l[1] === email && l[3] === id && l[7] === 'ativo')) {
      const p = perfil(email); f.appendRow([new Date(), email, p ? p.nome : '', id, a.dia, a.hora, a.nome, 'ativo', '']);
    }
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return Object.assign(meus(email), { inscrito: id });
}
