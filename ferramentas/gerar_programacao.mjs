// Gera dados.js e api/_dados.json (públicos) a partir da programação do painel.
// Tudo restrito ou em validação fica de fora. Uso: node ferramentas/gerar_programacao.mjs <_programacao.js> [pasta do app]
import {writeFileSync,readFileSync} from 'fs';
const raiz=process.argv[3]||new URL('..',import.meta.url).pathname;
const src=readFileSync(process.argv[2],'utf8');
const {PROGRAMACAO:P}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
const MIN=6e4,HORA=60*MIN,base=d=>Date.parse(d+'T00:00:00-03:00');
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const fix=s=>s&&s.replace('largada às 06h ou 07h, a validar','horário da largada a confirmar').replace('Villa Maravilha','Vila Maravilha');
// Conferido em 15/12/2026 com a página oficial de vendas na Zig e com o site do evento.
const LINE={'Lorio, Cinthya Luz e Coletivo Missa':'Luau Uaradei com Rodrigo Lorio, Cynthia Luz e Rodrigo Sá'};
const BAR={'2026-12-27':'Bar com consumo à parte','2026-12-28':'Open bar premium','2026-12-29':'Open bar premium','2026-12-30':'Bar com consumo à parte','2026-12-31':'Open bar premium'};
const EXTRA=[{data:'2026-12-26',semana:'Sábado',periodos:{dia_todo:[
  {h:'Dia todo',t:'Check-in e retirada de pulseiras',cat:'connect',local:'Concierge Vila Maravilha',info:'horário de atendimento a confirmar · leve documento com foto e o ingresso'},
  {h:'Dia todo',t:'Abertura do Beach Club',cat:'connect',local:'Beach Club / Ventaya',info:'primeiro mergulho da semana · horário de abertura a confirmar'}]}}];
const LUGAR=l=>/Arena/.test(l)?'arena':/^Beach Club/.test(l)?'beach':/Morro do Chapéu$|^Vila Maravilha$/.test(l)&&!/Dunas/.test(l)?'quadras':undefined;
const fora=[];
const dias=[...EXTRA,...P.dias].map(d=>({data:d.data,semana:d.semana,itens:Object.values(d.periodos).flat().flatMap(i=>{
  if(i.restrita||i.validacao||/acesso restrito/.test(i.info||'')){fora.push(d.data+' '+i.h+' '+i.t);return[]}
  const z=base(d.data),t=[...i.h.matchAll(/(\d\d):(\d\d)/g)].map(m=>(m[1]*60+ +m[2])*MIN);
  let ini,fim,hi,ate;
  if(!t.length){ini=z+8*HORA;fim=z+18*HORA;hi='Dia';ate='todo'}
  else{ini=z+t[0];let f=t.at(-1);if(!/–/.test(i.h))f+=HORA;else if(f<=t[0])f+=24*HORA;fim=z+f;
    hi=i.h.match(/\d\d:\d\d/)[0];ate=/A partir/.test(i.h)?'em diante':i.h.slice(i.h.indexOf(hi)+5).replace(/^–/,'até ').trim()}
  const o={id:d.data+'-'+slug(i.t),t:fix(i.t),cat:i.cat,local:fix(i.local),lugar:LUGAR(fix(i.local)),info:fix(i.info),hi,ate,ini,fim};
  if(i.line){o.bar=BAR[d.data];o.atos=i.line.map(([h,n])=>{const[a,b]=h.split('h');let m=a*60+ +(b||0);if(a<12)m+=1440;return{h:a+':'+(b||'00'),n:LINE[n]||n,ini:z+m*MIN}});o.atos.forEach((a,k)=>a.fim=o.atos[k+1]?.ini??fim)}
  return[o]}).sort((a,b)=>a.ini-b.ini)}));
const ids=dias.flatMap(d=>d.itens.map(i=>i.id)); if(new Set(ids).size!==ids.length) throw 'id repetido';
const D={atualizado:P.atualizado_em,dias};
writeFileSync(raiz+'/dados.js','// Programação pública. Gerado por ferramenta: não editar à mão.\nwindow.MARAVILHA='+JSON.stringify(D)+';\n');
writeFileSync(raiz+'/api/_dados.json',JSON.stringify(D));
console.log(ids.length,'públicas; fora:',fora.length);
