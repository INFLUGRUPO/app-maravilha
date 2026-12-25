// Programação de esportes e wellness conferida em 25/12/2026 com a planilha oficial
// (Maravilha_2027_Central_de_Resultados, aba Programação Esportes & Wellness) e com as artes do design.
// Regra: entra o que está Confirmada + Liberada na planilha e o que aparece nas artes. Quando as duas divergem, valem as artes
// (é o que foi divulgado). Restritas e em validação que não estão nas artes ficam de fora.
// As festas (line-up) continuam em dados.js e são conferidas com a aba Programação Festas.
// Uso: node ferramentas/programacao_oficial.mjs  -> reescreve dados.js e api/_dados.json e imprime as vagas para a planilha.
import { readFileSync, writeFileSync } from 'fs';
const raiz = new URL('..', import.meta.url).pathname;
const MIN = 6e4, base = d => Date.parse(d + 'T00:00:00-03:00');
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const BC = 'Beach Club / Ventaya', VM = 'Vila Maravilha', MC = 'Vila Maravilha / Morro do Chapéu';
const BT = 'equipe BodyTech', JES = 'com Jessica Alehandra';
// [data, início, fim, título, categoria, local, informação, vagas, tipo]  tipo: i = Quero participar, f = formulário, '' = livre sem vaga
const A = [
  ['2026-12-27', '08:00', '09:15', 'Opening Yoga Flow · BodyTech', 'move', BC, JES, 40, 'i'],
  ['2026-12-27', '08:00', '09:00', 'Beach Tennis · BodyTech', 'beach', VM, BT, 15, 'i'],
  ['2026-12-27', '08:00', '09:00', 'Hyrox Ärmel · Turma 1', 'move', MC, 'com Ärmel', 15, 'i'],
  ['2026-12-27', '08:00', '11:00', 'BT Training Session · Jungle Gym', 'move', VM, BT, 20, 'i'],
  ['2026-12-27', '09:00', '10:00', 'Hyrox Ärmel · Turma 2', 'move', MC, 'com Ärmel', 15, 'i'],
  ['2026-12-27', '09:00', '10:00', 'Futevôlei · BodyTech', 'beach', VM, BT, 15, 'i'],
  ['2026-12-27', '09:30', '10:00', 'Funcional Maravilha · BodyTech', 'move', BC, 'com Darlan', 40, 'i'],
  ['2026-12-27', '10:30', '13:30', 'Aulas de surf', 'ocean', BC, 'com Junco · depende de maré e ondulação', 15, 'i'],
  ['2026-12-28', '05:30', '08:00', 'Maravilha Run Club', 'move', 'Vila Maravilha → Mirante → Ventaya', 'corrida · horário da largada a confirmar · com Alexia Marina e Victor Benecke', 50, 'f'],
  ['2026-12-28', '08:00', '09:15', 'Yoga Flow · Expansão by Corona', 'move', BC, JES, 40, 'i'],
  ['2026-12-28', '08:00', '11:00', 'BT Training Session · Jungle Gym', 'move', VM, BT, 20, 'i'],
  ['2026-12-28', '08:00', '09:00', 'Futevôlei · BodyTech', 'beach', VM, BT, 15, 'i'],
  ['2026-12-28', '08:00', '09:00', 'Hyrox Ärmel & Rev Maravilha · Turma 1', 'move', MC, 'com Ärmel', 20, 'i'],
  ['2026-12-28', '09:00', '10:00', 'Hyrox Ärmel & Rev Maravilha · Turma 2', 'move', MC, 'com Ärmel', 20, 'i'],
  ['2026-12-28', '09:00', '10:00', 'Beach Tennis · BodyTech', 'beach', VM, BT, 15, 'i'],
  ['2026-12-28', '09:30', '10:30', 'Power Fight e Funcional Maravilha · BodyTech', 'move', BC, 'com Darlan e Vinicius Ryuscci', 40, 'i'],
  ['2026-12-28', '11:30', '14:30', 'Aulas de surf', 'ocean', BC, 'com Junco · depende de maré e ondulação', 15, 'i'],
  ['2026-12-28', '14:00', '16:00', 'Altinha Sunset', 'beach', BC, 'com Street Alta', 20, 'i'],
  ['2026-12-29', '08:00', '09:15', 'Maravilha Flow · BodyTech', 'move', BC, JES, 40, 'i'],
  ['2026-12-29', '08:00', '09:00', 'Beach Tennis · BodyTech', 'beach', VM, BT, 15, 'i'],
  ['2026-12-29', '08:00', '09:00', 'Hyrox Ärmel & Rev Maravilha · Turma 1', 'move', MC, 'com Ärmel', 20, 'i'],
  ['2026-12-29', '09:00', '10:00', 'Hyrox Ärmel & Rev Maravilha · Turma 2', 'move', MC, 'com Ärmel', 20, 'i'],
  ['2026-12-29', '09:00', '10:00', 'Futevôlei · BodyTech', 'beach', VM, BT, 15, 'i'],
  ['2026-12-29', '09:30', '10:30', 'Funcional Maravilha · BodyTech', 'move', BC, 'com Darlan', 40, 'i'],
  ['2026-12-29', '10:00', '11:00', 'BT Training Session · Jungle Gym', 'move', VM, BT, 20, 'i'],
  ['2026-12-29', '11:00', '13:00', 'Kite Clinic', 'ocean', BC, 'com Breno Veras e Manu Nagib · atividade paga · depende do vento', 20, 'i'],
  ['2026-12-29', '12:00', '15:30', 'Aulas de surf', 'ocean', BC, 'com Junco · depende de maré e ondulação', 15, 'i'],
  ['2026-12-30', '05:00', '07:00', 'LIS Experience · Yoga nas Dunas', 'connect', 'Dunas / Morro do Chapéu', 'nascer do sol · com Jessica Alehandra · acesso restrito a convidados', 15, 'f'],
  ['2026-12-30', '08:00', '09:15', 'Sculpt & Core', 'move', BC, 'com Rapha Brazilian e Rachel Pollonio', 40, 'i'],
  ['2026-12-30', '08:00', '09:00', 'Hyrox Ärmel & Rev Maravilha · Turma 1', 'move', MC, 'com Ärmel', 20, 'i'],
  ['2026-12-30', '09:00', '10:00', 'Hyrox Ärmel & Rev Maravilha · Turma 2', 'move', MC, 'com Ärmel', 20, 'i'],
  ['2026-12-30', '08:00', '09:00', 'Futevôlei · BodyTech', 'beach', VM, BT, 15, 'i'],
  ['2026-12-30', '09:00', '10:00', 'Beach Tennis · BodyTech', 'beach', VM, BT, 15, 'i'],
  ['2026-12-30', '10:00', '11:00', 'BT Training Session · Jungle Gym', 'move', VM, BT, 20, 'i'],
  ['2026-12-30', '10:30', '11:30', 'Power Fight + Defesa pessoal feminina', 'move', BC, 'com Vinicius Ryuscci e Ramana Toscanelli', 40, 'i'],
  ['2026-12-30', '12:45', '14:00', 'Aulas de surf', 'ocean', BC, 'com Junco · depende de maré e ondulação', 15, 'i'],
  ['2026-12-30', '13:00', '17:00', 'Duotone Demo Day', 'ocean', BC, 'teste de equipamentos com a equipe Duotone · depende do vento', 10, 'i'],
  ['2026-12-30', '16:00', '18:30', 'Altinha Sunset', 'beach', BC, 'com Street Alta', 20, 'i'],
  ['2026-12-31', '08:00', '09:15', 'Yoga Flow · Desapego · BodyTech', 'move', BC, JES, 40, 'i'],
  ['2026-12-31', '08:00', '11:00', 'BT Training Session · Jungle Gym', 'move', VM, BT, 15, 'i'],
  ['2026-12-31', '08:00', '11:00', 'Beach Tennis · BodyTech', 'beach', VM, BT, 20, 'i'],
  ['2026-12-31', '09:00', '10:00', 'Futevôlei · BodyTech', 'beach', VM, BT, 15, 'i'],
  ['2026-12-31', '09:30', '10:30', 'Funcional Maravilha · BodyTech', 'move', BC, 'com Darlan', 40, 'i'],
  ['2026-12-31', '13:00', '16:00', 'Aulas de surf', 'ocean', BC, 'com Junco · depende de maré e ondulação', 15, 'i'],
  ['2027-01-01', '16:00', '18:00', 'Bora Viver', 'connect', BC, 'fim de tarde no Beach Club', 0, ''],
  ['2027-01-02', '08:00', '09:15', 'New Year Yoga Flow · BodyTech', 'move', BC, JES, 40, 'i'],
  ['2027-01-02', '08:00', '09:00', 'Futevôlei · BodyTech', 'beach', VM, BT, 15, 'i'],
  ['2027-01-02', '08:00', '12:30', 'Aulas de surf', 'ocean', BC, 'com Junco · depende de maré e ondulação', 15, 'i'],
  ['2027-01-02', '09:00', '20:00', 'Recovery Party & Reggae', 'festa', BC, 'música ao vivo, reggae e convivência', 0, ''],
  ['2027-01-02', '09:00', '10:00', 'Beach Tennis · BodyTech', 'beach', VM, BT, 15, 'i'],
  ['2027-01-02', '09:15', '10:00', 'Power Fight + Defesa pessoal feminina', 'move', BC, 'com Vinicius Ryuscci e Ramana Toscanelli', 40, 'i'],
  ['2027-01-02', '10:00', '11:00', 'BT Training Session · Jungle Gym', 'move', VM, BT, 20, 'i'],
  ['2027-01-02', '14:00', '18:00', 'Recovery Party', 'festa', BC, 'música, recuperação muscular e bem-estar', 0, ''],
  ['2027-01-02', '16:00', '18:30', 'Altinha Sunset', 'beach', BC, 'com Street Alta', 20, 'i']
];
global.window = {}; await import(raiz + 'dados.js?' + Date.now());
const velho = window.MARAVILHA, SEM = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const lugar = l => l.startsWith('Beach Club') ? 'beach' : /^Vila Maravilha( \/ Morro do Chapéu)?$/.test(l) ? 'quadras' : undefined;
const novos = A.map(([d, a, b, t, cat, local, info, vagas, tipo]) => {
  const m = s => +s.slice(0, 2) * 60 + +s.slice(3);
  return { id: d + '-' + slug(t), t, cat, local, lugar: lugar(local), info: info + (tipo === 'f' ? ' · inscrição pelo Guide' : ''), hi: a, ate: 'até ' + b, ini: base(d) + m(a) * MIN, fim: base(d) + m(b) * MIN, _v: vagas, _t: tipo, _d: d };
});
const fixos = velho.dias.flatMap(d => d.itens.filter(i => i.atos || d.data === '2026-12-26' || i.id === '2026-12-28-samba-sunset').map(i => (delete i.dia, { ...i, _d: d.data })));
// Line-up do Luau conforme a aba Programação Festas, sem Rodrigo Sá (Coletivo Missa), confirmado em 25/12
fixos.forEach(i => { if (i.atos) i.atos.forEach(x => { if (/Lorio/.test(x.n)) x.n = 'Lorio e Cynthia Luz'; }); });
const todos = [...fixos, ...novos], datas = [...new Set(todos.map(i => i._d))].sort();
const dias = datas.map(d => ({ data: d, semana: SEM[new Date(d + 'T12:00:00-03:00').getUTCDay()], itens: todos.filter(i => i._d === d).sort((x, y) => x.ini - y.ini || x.t.localeCompare(y.t)).map(({ _d, _v, _t, ...i }) => i) }));
const ids = dias.flatMap(d => d.itens.map(i => i.id)); if (new Set(ids).size !== ids.length) throw new Error('id repetido: ' + ids.filter((x, k) => ids.indexOf(x) !== k));
const D = { atualizado: '2026-12-25', dias };
writeFileSync(raiz + 'dados.js', '// Programação pública. Gerado por ferramentas/programacao_oficial.mjs: não editar à mão.\nwindow.MARAVILHA=' + JSON.stringify(D) + ';\n');
writeFileSync(raiz + 'api/_dados.json', JSON.stringify(D));
const aulas = [['id (não mude)', 'Dia', 'Hora', 'Atividade', 'Tipo', 'Vagas', 'Fim da lista de espera', 'Link do formulário', 'No app']].concat(
  novos.filter(i => i._t).map(i => [i.id, i._d.split('-').reverse().join('/'), i.hi, i.t, i._t === 'f' ? 'formulario' : 'interesse', i._v, Math.ceil(i._v * 1.5), '', 'sim']));
writeFileSync('/tmp/aulas2.json', JSON.stringify(aulas));
console.log(ids.length, 'itens;', aulas.length - 1, 'aulas com vaga');
