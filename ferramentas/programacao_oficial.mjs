// Programação de esportes e wellness conferida em 25/12/2026 com a planilha oficial
// (Maravilha_2027_Central_de_Resultados, aba Programação Esportes & Wellness) e com as artes do design.
// Regra (decidida pela Camila em 25/12): vale a planilha oficial. Entra o que está Confirmada + Liberada.
// As festas (line-up) continuam em dados.js e são conferidas com a aba Programação Festas.
// Uso: node ferramentas/programacao_oficial.mjs  -> reescreve dados.js e api/_dados.json e imprime as vagas para a planilha.
import { readFileSync, writeFileSync } from 'fs';
const raiz = new URL('..', import.meta.url).pathname;
const MIN = 6e4, base = d => Date.parse(d + 'T00:00:00-03:00');
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Lê a cópia da aba Programação Esportes & Wellness (ferramentas/oficial_esportes.json, valores da planilha).
// Entra o que está Confirmada + Liberada. Linhas iguais (dia, início, fim, atividade) entram uma vez só.
const V = JSON.parse(readFileSync(raiz + 'ferramentas/oficial_esportes.json', 'utf8')).values.filter(r => /^\d\d\/\d\d\/\d{4}/.test(r[0] || ''));
const nome = t => t.trim().replace(/\s+/g, ' ')
  .replace(/^(BodyTech |Bodytech )?Training Session \/ Jungle Gym( \/ Musculação)?$/i, 'BT Training Session · Jungle Gym')
  .replace(/^Maravilha Run Club \(corrida\)$/, 'Maravilha Run Club').replace(/^Yoga Flow: Expansão \(CORONA\)$/, 'Yoga Flow · Expansão by Corona')
  .replace(/^Yoga Flow: Desapego - Bodytech$/i, 'Yoga Flow · Desapego · BodyTech').replace(/^Sculpt e Core.*/, 'Sculpt & Core')
  .replace(/^Lis Experience.*/i, 'LIS Experience · Yoga nas Dunas').replace(/^Power Fight \+ Defesa Pessoal Feminina.*/i, 'Power Fight + Defesa pessoal feminina')
  .replace(/^Dia de Jogo.*/, 'Dia de Jogo').replace(/^Aulas de Surf$/i, 'Aulas de surf').replace(/ \| Turma (\d)/, ' · Turma $1')
  .replace(/^Power Fight e Funcional Maravilha by BodyTech$/, 'Power Fight e Funcional Maravilha · BodyTech').replace(/ - Body[Tt]ech$/, ' · BodyTech');
const quem = h => { h = (h || '').replace(/\s*\+\s*Body[Tt]ech/g, '').replace(/\s*\(responsável\)/, '').replace(/\s+/g, ' ').trim(); return !h || /Produção Maravilha|Atrações musicais|Sem parceiro/.test(h) ? '' : /^Equipe/i.test(h) ? 'equipe ' + h.replace(/^Equipe\s*/i, '').replace(/bodytech/i, 'BodyTech') : 'com ' + h.replace(/\s*\/\s*/g, ' e '); };
const local = l => l.replace(/Villa/g, 'Vila').replace(/\s*\/\s*/g, ' / ').replace(/\s+/g, ' ').trim();
const cat = t => /surf|kite|duotone|downwind/i.test(t) ? 'ocean' : /tennis|futevôlei|altinha|dia de jogo/i.test(t) ? 'beach' : /recovery party/i.test(t) ? 'festa' : /lis experience|bora viver/i.test(t) ? 'connect' : 'move';
const A = [], visto = new Set();
for (const r of V) {
  const [dd, lo, ini, fim, at, prof, st, com, vg, ac] = r.map(x => (x || '').trim());
  if (!at || st !== 'Confirmada' || com !== 'Liberada' || !/^\d\d:\d\d$/.test(ini)) continue;
  const d = dd.slice(6, 10) + '-' + dd.slice(3, 5) + '-' + dd.slice(0, 2), t = nome(at);
  const f = /^\d\d:\d\d$/.test(fim) ? fim : String(+ini.slice(0, 2) + 1).padStart(2, '0') + ini.slice(2);
  const k = [d, ini, f, t].join('|'); if (visto.has(k)) continue; visto.add(k);
  const run = /Run Club/.test(t), lis = /^LIS/.test(t), v = parseInt(vg, 10) || 0;
  let info = run ? 'corrida · horário da largada a confirmar · com Alexia Marina e Victor Benecke' : lis ? 'nascer do sol · com Jessica Alehandra · acesso restrito a convidados' : quem(prof);
  if (!run && !lis && /surf/i.test(t)) info += ' · depende de maré e ondulação';
  if (!run && !lis && /Restrito/i.test(ac)) info += (info ? ' · ' : '') + 'acesso restrito';
  if (/Pago/i.test(ac)) info += (info ? ' · ' : '') + 'atividade paga';
  A.push([d, ini, f, t, cat(t), run ? 'Vila Maravilha → Mirante → Ventaya' : lis ? 'Dunas / Morro do Chapéu' : local(lo), info.replace(/^ · /, ''), run || lis ? v : v, run || lis ? 'f' : v > 0 && !/Restrito/i.test(ac) ? 'i' : '']);
}
global.window = {}; await import(raiz + 'dados.js?' + Date.now());
const velho = window.MARAVILHA, SEM = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const lugar = l => l.startsWith('Beach Club') ? 'beach' : /^Vila Maravilha( \/ Morro do Chapéu)?$/.test(l) ? 'quadras' : undefined;
const usados = new Set();
const novos = A.map(([d, a, b, t, cat, local, info, vagas, tipo]) => {
  const m = s => +s.slice(0, 2) * 60 + +s.slice(3);
  let id = d + '-' + slug(t); if (usados.has(id)) id += '-' + a.replace(':', ''); if (usados.has(id)) id += '-' + b.replace(':', ''); usados.add(id);
  return { id, t, cat, local, lugar: lugar(local), info: info + (tipo === 'f' ? ' · inscrição pelo Guide' : ''), hi: a, ate: 'até ' + b, ini: base(d) + m(a) * MIN, fim: base(d) + m(b) * MIN, ...(vagas ? { lot: 1 } : {}), _v: vagas, _t: tipo, _d: d };
});
const fixos = velho.dias.flatMap(d => d.itens.filter(i => i.atos || d.data === '2026-12-26').map(i => (delete i.dia, { ...i, _d: d.data })));
// Line-up do Luau conforme a aba Programação Festas, sem Rodrigo Sá (Coletivo Missa), confirmado em 25/12
fixos.forEach(i => { if (i.atos) i.atos.forEach(x => { if (/Lorio/.test(x.n)) x.n = 'Lorio e Cynthia Luz'; }); });
// Line-up conforme "Logística geral - line up novo" (Morro do Chapéu), recebido em 26/12. O último horário de cada noite é o fim.
const LINEUP = {
  '2026-12-27-luau-uaradei': [['20:00', 'Ray Ferreira'], ['21:00', 'Luau do Uaradei com Lorio e Cynthia Luz'], ['23:00', 'Carol Emmerick'], ['00:30', 'DJ A'], ['02:00']],
  '2026-12-28-alma-brasileira': [['20:00', 'Luisa Viscardi (SP)'], ['22:00', 'Os Garotin (RJ)'], ['00:00', 'DJ A (DF)'], ['02:00']],
  '2026-12-29-brisa': [['22:00', 'Isa Gaby (CE)'], ['23:00', 'Tato'], ['00:30', 'Aline Rocha'], ['02:00', 'Bhaskar'], ['04:00']],
  '2026-12-30-samba-mar': [['17:00', 'Ray Ferreira'], ['19:30', 'DJ A'], ['22:00', 'Benzadeus'], ['00:00', 'DJ A'], ['02:00']],
  '2026-12-31-reveillon-maravilha': [['21:00', 'Banda a confirmar'], ['22:00', 'DJ A'], ['23:30', 'Papatinho'], ['00:30', 'Chicco Aquino'], ['02:00', 'Camila Jun'], ['03:30', 'Isa Gaby b2b Bia Portela (CE)'], ['05:00', 'Marco Hanna (CE)'], ['06:30']]
};
fixos.forEach(i => { const L = LINEUP[i.id]; if (!L) return;
  const mm = s => +s.slice(0, 2) * 60 + +s.slice(3), t0 = mm(L[0][0]), t = s => base(i._d) + (mm(s) < t0 - 360 ? mm(s) + 1440 : mm(s)) * MIN;
  i.hi = L[0][0]; i.ate = 'até ' + L[L.length - 1][0]; i.ini = t(L[0][0]); i.fim = t(L[L.length - 1][0]);
  i.atos = L.slice(0, -1).map(([h, n], k) => ({ h, n, ini: t(h), fim: t(L[k + 1][0]) })); });
const todos = [...fixos, ...novos], datas = [...new Set(todos.map(i => i._d))].sort();
const dias = datas.map(d => ({ data: d, semana: SEM[new Date(d + 'T12:00:00-03:00').getUTCDay()], itens: todos.filter(i => i._d === d).sort((x, y) => x.ini - y.ini || x.t.localeCompare(y.t)).map(({ _d, _v, _t, ...i }) => i) }));
const ids = dias.flatMap(d => d.itens.map(i => i.id)); if (new Set(ids).size !== ids.length) throw new Error('id repetido: ' + ids.filter((x, k) => ids.indexOf(x) !== k));
const D = { atualizado: '2026-12-26', dias };
writeFileSync(raiz + 'dados.js', '// Programação pública. Gerado por ferramentas/programacao_oficial.mjs: não editar à mão.\nwindow.MARAVILHA=' + JSON.stringify(D) + ';\n');
writeFileSync(raiz + 'api/_dados.json', JSON.stringify(D));
const aulas = [['id (não mude)', 'Dia', 'Hora', 'Atividade', 'Tipo', 'Vagas', 'Fim da lista de espera', 'Link do formulário', 'No app']].concat(
  novos.filter(i => i._t).map(i => [i.id, i._d.split('-').reverse().join('/'), i.hi, i.t, i._t === 'f' ? 'formulario' : 'interesse', i._v, Math.ceil(i._v * 1.5), '', 'sim']));
writeFileSync('/tmp/aulas2.json', JSON.stringify(aulas));
console.log(ids.length, 'itens;', aulas.length - 1, 'aulas com vaga');
