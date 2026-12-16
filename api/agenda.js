// Devolve a agenda da pessoa (ou uma atividade) como arquivo de calendário, com lembrete.
const D = require('./_dados.json');
const itens = Object.fromEntries(D.dias.flatMap(d => d.itens).map(i => [i.id, i]));
const esc = s => String(s || '').replace(/[\;,]/g, '\\$&').replace(/\n/g, '\\n');
const dt = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, '');
const dobra = l => { const o = []; let a = ''; for (const c of l) { if (Buffer.byteLength(a + c) > 73) { o.push(a); a = ' '; } a += c; } return [...o, a].join('\r\n'); };
module.exports = (req, res) => {
  const ids = [...new Set(String((req.query || {}).ids || '').split(','))].filter(i => Object.hasOwn(itens, i)).slice(0, 80);
  if (!ids.length) { res.statusCode = 404; return res.end('Nenhuma atividade encontrada.'); }
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Influ//Reveillon Maravilha//PT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Réveillon Maravilha'];
  for (const id of ids) {
    const i = itens[id];
    L.push('BEGIN:VEVENT', `UID:${id}@reveillonmaravilha`, `DTSTAMP:${dt(Date.parse(D.atualizado))}`, `DTSTART:${dt(i.ini)}`, `DTEND:${dt(i.fim)}`,
      `SUMMARY:${esc(i.t)}`, `LOCATION:${esc(i.local + ', Taíba, CE')}`,
      `DESCRIPTION:${esc([i.info, i.bar, i.atos && i.atos.map(a => a.h + ' ' + a.n).join('\n'), 'Horários sujeitos a alteração. Confira no app.'].filter(Boolean).join('\n'))}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(i.t)}`, `TRIGGER:-PT${i.atos ? 60 : 30}M`, 'END:VALARM', 'END:VEVENT');
  }
  L.push('END:VCALENDAR');
  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', 'inline; filename="maravilha.ics"');
  res.setHeader('Cache-Control', 'no-store');
  res.end(L.map(dobra).join('\r\n') + '\r\n');
};
