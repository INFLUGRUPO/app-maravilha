// Ponte entre o Guide e o Apps Script da planilha de vagas (ferramentas/guide-apps-script.gs).
// O endereço e a chave do script ficam só nas variáveis da Vercel: GUIDE_SCRIPT_URL, GUIDE_SCRIPT_CHAVE e, opcional, GUIDE_SCRIPT_URL_RESERVA.
const ACOES = ['config', 'codigo', 'entrar', 'meus', 'interesse', 'inscricao'];
const corta = (s, n) => String(s ?? '').slice(0, n);

async function corpo(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { return {}; } }
  let t = ''; for await (const c of req) { t += c; if (t.length > 40000) break; }
  try { return JSON.parse(t || '{}'); } catch { return {}; }
}

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  const URL = process.env.GUIDE_SCRIPT_URL, CHAVE = process.env.GUIDE_SCRIPT_CHAVE;
  if (!URL || !CHAVE) { res.statusCode = 503; return res.end('{"erro":"desligado"}'); }
  const q = req.method === 'POST' ? await corpo(req) : (req.query || {});
  const acao = corta(q.acao, 20);
  if (!ACOES.includes(acao)) { res.statusCode = 400; return res.end('{"erro":"acao"}'); }
  if (acao !== 'config' && req.method !== 'POST') { res.statusCode = 405; return res.end('{"erro":"metodo"}'); }
  const envio = { chave: CHAVE, acao, email: corta(q.email, 120), codigo: corta(q.codigo, 10), token: corta(q.token, 400), atividade: corta(q.atividade, 120), quer: q.quer === true };
  if (acao === 'inscricao') envio.respostas = Array.isArray(q.respostas) ? q.respostas.slice(0, 80).map(r => [corta(r && r[0], 120), corta(r && r[1], 1500)]) : [];
  const chama = async u => JSON.parse(await (await fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(envio), redirect: 'follow', signal: AbortSignal.timeout(25000) })).text());
  try {
    let j = await chama(URL);
    // Limite diário de e-mails da conta principal: a implantação reserva (outra conta, mesmo script) envia o código.
    if (j.erro === 'cota' && process.env.GUIDE_SCRIPT_URL_RESERVA) j = await chama(process.env.GUIDE_SCRIPT_URL_RESERVA);
    if (j.erro === 'chave') { res.statusCode = 503; return res.end('{"erro":"desligado"}'); }
    if (acao === 'config' && j.config) res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=600');
    res.end(JSON.stringify(j));
  } catch {
    res.statusCode = 502; res.end('{"erro":"fora"}');
  }
};
