// Avisos do evento. Fonte: planilha Google da equipe; se ela não abrir, usa api/_avisos.json.
// Só devolve o que já passou da hora marcada: aviso futuro não vaza.
const RESERVA = require('./_avisos.json');
const PLANILHA = '1pnv-lsK6mRDahVQSoHgAaP73oSyygEwJXhGZ9WwUQFk';
const limpa = s => String(s ?? '').trim();
function csv(t) {
  const L = [[]]; let c = '', q = false;
  for (let i = 0; i < t.length; i++) { const k = t[i];
    if (q) { if (k === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += k; }
    else if (k === '"') q = true; else if (k === ',') { L.at(-1).push(c); c = ''; }
    else if (k === '\n') { L.at(-1).push(c.replace(/\r$/, '')); c = ''; L.push([]); } else c += k; }
  L.at(-1).push(c.replace(/\r$/, '')); return L;
}
function aviso(l) {
  const d = limpa(l[0]).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/), h = limpa(l[1]).match(/^(\d{1,2})[:h](\d{2})?/);
  const titulo = limpa(l[3]); if (!d || !h || !titulo || /^n/i.test(limpa(l[6]))) return null;
  const n = x => String(x).padStart(2, '0');
  const em = Date.parse(`${d[3]}-${n(d[2])}-${n(d[1])}T${n(h[1])}:${h[2] || '00'}:00-03:00`); if (!em) return null;
  const tipo = limpa(l[2]).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const ir = limpa(l[5]).toLowerCase();
  return { id: em + '-' + titulo.toLowerCase().slice(0, 40), em, tipo: ['hoje', 'amanha', 'urgente'].includes(tipo) ? tipo : 'geral', titulo: titulo.slice(0, 120), texto: limpa(l[4]).slice(0, 900),
    ir: ['programacao', 'festas', 'agenda', 'ingresso', 'ajuda', 'mapa'].includes(ir) ? ir : '' };
}
const monta = (linhas, agora) => linhas.map(aviso).filter(a => a && a.em <= agora).sort((a, b) => b.em - a.em);
module.exports = async (req, res) => {
  let linhas = RESERVA, fonte = 'app';
  try {
    const r = await fetch(`https://docs.google.com/spreadsheets/d/${PLANILHA}/export?format=csv&gid=1683771992`, { signal: AbortSignal.timeout(6000) });
    if (r.ok && /csv/.test(r.headers.get('content-type') || '')) { const l = csv(await r.text()); if (/^data/i.test(limpa(l[0][0]))) { linhas = l.slice(1); fonte = 'planilha'; } }
  } catch { /* planilha fora do ar: segue com a reserva */ }
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
  res.end(JSON.stringify({ fonte, avisos: monta(linhas, Date.now()) }));
};
module.exports.csv = csv; module.exports.monta = monta;
