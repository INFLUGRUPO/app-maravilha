// Programação de esporte e wellness a partir do "Cronograma atualizado" enviado pela produção (28/12).
// Mantém as festas e os itens de 26/12 do dados.js atual, e os ids antigos quando a atividade continua igual (preserva agendas salvas e inscrições).
import { readFileSync, writeFileSync } from 'fs';
const raiz = new URL('..', import.meta.url).pathname;
const win = {}; new Function('window', readFileSync(raiz + 'dados.js', 'utf8'))(win);
const antes = win.MARAVILHA.dias.flatMap(d => d.itens.map(i => ({ ...i, _d: d.data })));
const fixos = antes.filter(i => i.atos || i._d === '2026-12-26');
const LOC = { V: ['Beach Club / Ventaya', 'beach'], M: ['Vila Maravilha / Morro do Chapéu', 'quadras'], D: ['Dunas / Morro do Chapéu', ''] };
const J = 'com Jéssica Alehandra', BT = 'equipe BodyTech', SURF = 'com Junco · depende de maré e ondulação';
// [dia, início, fim, atividade, informação, categoria, local, sujeita a lotação]
const C = [
 ['2026-12-27','08:00','09:15','Opening Yoga Flow',J,'move','V',1],
 ['2026-12-27','09:30','10:30','Funcional · BodyTech','com Darlan','move','V',1],
 ['2026-12-27','10:30','13:30','Aulas de surf',SURF,'ocean','V',1],
 ['2026-12-27','08:00','11:00','Jungle Gym · BodyTech',BT,'move','M',1],
 ['2026-12-27','08:00','09:00','Beach Tennis · BodyTech',BT,'beach','M',1],
 ['2026-12-27','08:00','09:00','Hyrox Ärmel · Turma 1','com Ärmel','move','M',1],
 ['2026-12-27','09:00','10:00','Futevôlei · BodyTech',BT,'beach','M',1],
 ['2026-12-27','09:00','10:00','Hyrox Ärmel · Turma 2','com Ärmel','move','M',1],
 ['2026-12-28','05:30','08:00','Running Tour Taíba','com Alexia Marina e Victor Benecke · inscrição só para passaporte','move','V',1,'2026-12-28-maravilha-run-club'],
 ['2026-12-28','08:00','09:15','Yoga Flow · Expansão by Corona',J,'move','V',1],
 ['2026-12-28','09:30','10:30','Power Fight + Funcional · BodyTech','com Darlan e Vinicius','move','V',1],
 ['2026-12-28','11:30','14:30','Aulas de surf',SURF,'ocean','V',1],
 ['2026-12-28','08:00','11:00','Jungle Gym · BodyTech',BT,'move','M',1],
 ['2026-12-28','08:00','09:00','Futevôlei · BodyTech',BT,'beach','M',1],
 ['2026-12-28','08:00','09:00','Hyrox Ärmel · Turma 1','com Ärmel','move','M',1],
 ['2026-12-28','09:00','10:00','Beach Tennis · BodyTech',BT,'beach','M',1],
 ['2026-12-28','09:00','10:00','Hyrox Ärmel · Turma 2','com Ärmel','move','M',1],
 ['2026-12-29','08:00','09:15','Maravilha Flow',J,'move','V',1],
 ['2026-12-29','09:30','10:30','Funcional · BodyTech','com Darlan','move','V',1],
 ['2026-12-29','12:00','15:30','Aulas de surf',SURF,'ocean','V',1],
 ['2026-12-29','08:00','11:00','Jungle Gym · BodyTech',BT,'move','M',1],
 ['2026-12-29','08:00','09:00','Beach Tennis · BodyTech',BT,'beach','M',1],
 ['2026-12-29','08:00','09:00','Hyrox Ärmel · Turma 1','com Ärmel','move','M',1],
 ['2026-12-29','09:00','10:00','Futevôlei · BodyTech',BT + ' · clínica com Nathália Guitler e Ray a confirmar','beach','M',1],
 ['2026-12-29','09:00','10:00','Hyrox Ärmel · Turma 2','com Ärmel','move','M',1],
 ['2026-12-30','05:00','07:00','LIS Experience · Yoga nas Dunas','nascer do sol · ' + J + ' · inscrição só para passaporte','connect','D',1,'2026-12-30-lis-experience-yoga-nas-dunas'],
 ['2026-12-30','10:30','11:30','Power Fight + Defesa pessoal feminina','com Vinicius e Ramana','move','V',1],
 ['2026-12-30','12:45','14:00','Aulas de surf',SURF,'ocean','V',1],
 ['2026-12-30','13:00','17:00','Duotone Demo Day · cancelado','cancelado pelas condições climáticas · equipe Duotone','ocean','V',0],
 ['2026-12-30','08:00','11:00','Jungle Gym · BodyTech',BT,'move','M',1],
 ['2026-12-30','08:00','09:00','Futevôlei · BodyTech',BT,'beach','M',1],
 ['2026-12-30','08:00','09:00','Hyrox Ärmel · Turma 1','com Ärmel','move','M',1],
 ['2026-12-30','09:00','10:00','Beach Tennis · BodyTech',BT,'beach','M',1],
 ['2026-12-30','09:00','10:00','Hyrox Ärmel · Turma 2','com Ärmel','move','M',1],
 ['2026-12-31','08:00','09:15','Sculpt & Core','com Rapha Brazilian e Rachel Pollonio','move','V',1],
 ['2026-12-31','09:30','10:30','Funcional · BodyTech','com Darlan','move','V',1],
 ['2026-12-31','13:00','16:00','Aulas de surf',SURF,'ocean','V',1],
 ['2026-12-31','08:00','11:00','Beach Tennis · BodyTech',BT,'beach','M',1],
 ['2026-12-31','08:00','11:00','Jungle Gym · BodyTech',BT,'move','M',1],
 ['2026-12-31','09:00','10:00','Futevôlei · BodyTech',BT,'beach','M',1],
 ['2027-01-01','15:00','18:00','Bora Viver','com Victor Benecke','connect','V',0],
 ['2027-01-01','17:00','18:00','Aula de Movimento','com Zeca Ramos · integrada ao Bora Viver · horário a confirmar','connect','V',0],
 ['2027-01-02','08:00','09:15','New Year Yoga Flow',J,'move','V',1],
 ['2027-01-02','08:00','12:30','Aulas de surf',SURF,'ocean','V',1],
 ['2027-01-02','09:15','10:00','Power Fight + Defesa pessoal feminina','com Vinicius e Ramana','move','V',1],
 ['2027-01-02','09:00','20:00','Recovery Party & Reggae','ativação Recovery das 14h às 18h','festa','V',0],
 ['2027-01-02','08:00','11:00','Jungle Gym · BodyTech',BT,'move','M',1],
 ['2027-01-02','08:00','09:00','Futevôlei · BodyTech',BT,'beach','M',1],
 ['2027-01-02','09:00','10:00','Beach Tennis · BodyTech',BT,'beach','M',1],
];
const sem = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const slug = s => sem(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const t = (d, h) => Date.parse(`${d}T${h}:00-03:00`);
const usados = new Set();
const novos = C.map(([d, a, b, tt, info, cat, l, lot, fixo]) => {
  const ini = t(d, a), fim = t(d, b);
  // reaproveita o id antigo: mesmo dia, mesmo início e mesmo tipo de atividade
  const w = slug(tt).split('-')[0], ok = o => !o.atos && !usados.has(o.id) && o._d === d && slug(o.t).split('-')[0] === w;
  const velho = antes.find(o => ok(o) && o.hi === a && o.ate === 'até ' + b) || antes.find(o => ok(o) && o.hi === a) || antes.find(o => ok(o) && slug(o.t).startsWith(slug(tt)));
  let id = fixo || (velho && velho.id) || `${d}-${slug(tt)}-${a.replace(':', '')}`;
  usados.add(id);
  return { id, t: tt, cat, local: LOC[l][0], ...(LOC[l][1] ? { lugar: LOC[l][1] } : {}), info, hi: a, ate: 'até ' + b, ini, fim, ...(lot ? { lot: 1 } : {}), _d: d };
});
const SEM = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const todos = [...fixos, ...novos], datas = [...new Set(todos.map(i => i._d))].sort();
const dias = datas.map(d => ({ data: d, semana: SEM[new Date(d + 'T12:00:00-03:00').getUTCDay()], itens: todos.filter(i => i._d === d).sort((x, y) => x.ini - y.ini || x.t.localeCompare(y.t)).map(({ _d, ...i }) => i) }));
const ids = dias.flatMap(d => d.itens.map(i => i.id)); if (new Set(ids).size !== ids.length) throw new Error('id repetido');
const D = { atualizado: '2026-12-28', dias };
writeFileSync(raiz + 'dados.js', '// Programação pública. Gerado por ferramentas/cronograma.mjs a partir do cronograma atualizado de 28/12.\nwindow.MARAVILHA=' + JSON.stringify(D) + ';\n');
writeFileSync(raiz + 'api/_dados.json', JSON.stringify(D));
console.log(ids.length, 'itens;', novos.filter(i => antes.some(o => o.id === i.id)).length, 'ids mantidos de', novos.length);
