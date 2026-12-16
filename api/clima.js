// Previsão do tempo na Taíba. Fonte: MET Norway (uso livre com crédito, CC BY 4.0). Guardada por 30 minutos no servidor.
const URL_MET = 'https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=-3.5049&lon=-38.9090';
const H = 36e5, local = t => new Date(t - 3 * H).toISOString();
const tipo = s => { s = String(s || ''); return /thunder/.test(s) ? 'raio' : /rain|sleet|snow/.test(s) ? 'chuva' : /^(cloudy|fog)/.test(s) ? 'nuvem' : /^partly/.test(s) ? 'parcial' : s ? 'sol' : ''; };
// o ícone do dia tem de combinar com o total de chuva, mesmo quando a manhã é de sol
const doDia = d => d.ic === 'raio' ? 'raio' : d.chuva < 1 ? (d.ic === 'chuva' ? 'parcial' : d.ic) : /sol|parcial/.test(d.ic) ? 'pancada' : 'chuva';
const r1 = x => Math.round(x * 10) / 10;
function resume(j, agora) {
  const S = j.properties.timeseries.map(e => ({ em: Date.parse(e.time), i: e.data.instant.details, h1: e.data.next_1_hours, h6: e.data.next_6_hours }));
  const a = S.filter(e => e.em <= agora).at(-1) || S[0], px = a.h1 || a.h6 || {}, sy = (px.summary || {}).symbol_code;
  const D = {};
  for (const e of S) {
    const l = local(e.em), d = D[l.slice(0, 10)] ||= { data: l.slice(0, 10), t: [], v: [], chuva: 0, n: 0, dist: 99, ic: '' }, p = e.h1 || e.h6;
    d.n++; d.t.push(e.i.air_temperature); d.v.push(e.i.wind_speed);
    if (e.h6) for (const k of ['air_temperature_max', 'air_temperature_min']) if (e.h6.details && e.h6.details[k] != null && +l.slice(11, 13) < 18) d.t.push(e.h6.details[k]);
    if (p && p.details) d.chuva += p.details.precipitation_amount || 0;
    const dist = Math.abs(+l.slice(11, 13) - 9), s = (e.h6 || e.h1 || {}).summary; if (s && dist < d.dist) { d.dist = dist; d.ic = tipo(s.symbol_code); }
  }
  const hoje = local(agora).slice(0, 10);
  return {
    em: agora,
    agora: { t: Math.round(a.i.air_temperature), vento: Math.round(a.i.wind_speed * 3.6), uv: Math.round(a.i.ultraviolet_index_clear_sky || 0), chuva: r1((px.details || {}).precipitation_amount || 0), ic: tipo(sy), noite: /_night/.test(sy || '') },
    dias: Object.values(D).filter(d => d.data > hoje && d.n >= 3 && d.ic).slice(0, 5).map(d => ({ data: d.data, min: Math.round(Math.min(...d.t)), max: Math.round(Math.max(...d.t)), vento: Math.round(Math.max(...d.v) * 3.6), chuva: r1(d.chuva), ic: doDia(d) }))
  };
}
module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const r = await fetch(URL_MET, { headers: { 'User-Agent': 'app-maravilha.vercel.app contato@reveillonmaravilha.com.br' }, signal: AbortSignal.timeout(7000) });
    if (!r.ok) throw new Error('MET ' + r.status);
    const c = resume(await r.json(), Date.now());
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=1800, stale-while-revalidate=7200'); res.end(JSON.stringify(c));
  } catch (e) { console.error(e); res.statusCode = 503; res.setHeader('Cache-Control', 'no-store'); res.end('{}'); }
};
module.exports.resume = resume;
