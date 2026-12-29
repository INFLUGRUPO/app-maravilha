// Ponte entre o Guide e o Apps Script da planilha de vagas (ferramentas/guide-apps-script.gs).
// Endereços e chaves ficam só nas variáveis da Vercel: GUIDE_SCRIPT_URL, GUIDE_SCRIPT_CHAVE e, opcionais, GUIDE_SCRIPT_URL_RESERVA e GUIDE_SCRIPT_CHAVE_RESERVA.
const ACOES = ['config', 'codigo', 'entrar', 'direto', 'meus', 'interesse', 'inscricao'];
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
  // Principal: script da conta do Réveillon. Reserva: script da atendimento3 (mesma planilha de vagas, chave própria).
  // Cada um só reconhece os códigos e as sessões que ele mesmo criou, então o Guide tenta o outro quando faz sentido.
  const RES = process.env.GUIDE_SCRIPT_URL_RESERVA, CRES = process.env.GUIDE_SCRIPT_CHAVE_RESERVA || CHAVE;
  const diag = [];
  const chama = async (u, k) => {
    let st = 0, tx = '';
    try { const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ ...envio, chave: k }), redirect: 'follow', signal: AbortSignal.timeout(25000) }); st = r.status; tx = await r.text(); const j = JSON.parse(tx); diag.push(j.erro || 'ok'); return j; }
    catch (e) { diag.push('fora ' + st + ' ' + (tx.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140) || String(e && (e.cause && e.cause.code || e.message)).slice(0, 80)) + ' | endereço ' + (/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u) ? 'no formato certo' : (/^https:/.test(u) ? 'fora do formato' : 'não é um endereço: confira se a chave não foi colada no lugar do endereço'))); return { erro: 'fora' }; }
  };
  const tentaReserva = j => RES && (j.erro === 'fora' || j.erro === 'chave' || (acao === 'codigo' && j.erro === 'cota') || (acao === 'entrar' && j.erro === 'expirou') || (['meus', 'interesse', 'inscricao'].includes(acao) && j.erro === 'sessao'));
  try {
    if (acao === 'inscricao' && ['2026-12-28-maravilha-run-club', '2026-12-30-lis-experience-yoga-nas-dunas'].includes(envio.atividade)) return res.end('{"erro":"encerrada"}'); // inscrições fechadas pela produção
    if (acao === 'inscricao') { // Run Club e LIS: só para quem tem passaporte (pacote no próprio nome)
      const a = envio.acao; envio.acao = 'meus'; const m = await chama(URL, CHAVE); envio.acao = a;
      if (m.erro) { res.statusCode = m.erro === 'fora' ? 502 : 200; return res.end(JSON.stringify({ erro: m.erro })); }
      if (!((m.perfil && m.perfil.ingressos) || []).some(x => x.pacote && !x.para)) return res.end('{"erro":"passaporte"}');
    }
    let j = await chama(URL, CHAVE);
    let via = 'principal';
    if (tentaReserva(j)) { const r = await chama(RES, CRES); if (!r.erro || j.erro === 'fora' || j.erro === 'chave' || r.erro !== 'fora') { j = r; via = 'reserva'; } }
    res.setHeader('X-Guide-Via', via); if (acao === 'config') j.via = via; // só diz qual implantação respondeu, para conferência
    if (acao === 'config' && j.erro) { res.statusCode = 502; return res.end(JSON.stringify({ erro: j.erro, diag, reserva: RES ? 'configurada' : 'GUIDE_SCRIPT_URL_RESERVA não encontrada' })); } // só a conferência mostra o motivo, sem dados de ninguém
    if (j.erro === 'fora') throw 0;
    if (j.erro === 'chave') { res.statusCode = 503; return res.end('{"erro":"desligado"}'); }
    if (acao === 'config' && j.config) res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=600');
    res.end(JSON.stringify(j));
  } catch {
    res.statusCode = 502; res.end('{"erro":"fora"}');
  }
};
