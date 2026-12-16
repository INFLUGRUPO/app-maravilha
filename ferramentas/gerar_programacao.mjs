// Gera dados.js (público) a partir da programação do painel. Tudo restrito ou em validação fica de fora.
import {writeFileSync,readFileSync} from 'fs';
const src=readFileSync(process.argv[2],'utf8');
const {PROGRAMACAO:P}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
const fora=[],slug=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const fix=s=>s&&s.replace('Cinthya Luz','Cynthia Luz').replace('largada às 06h ou 07h, a validar','horário da largada a confirmar');
const dias=P.dias.map(d=>({data:d.data,semana:d.semana,itens:Object.entries(d.periodos).flatMap(([p,l])=>l.flatMap(i=>{
  if(i.restrita||i.validacao||/acesso restrito/.test(i.info||'')){fora.push(d.data+' '+i.h+' '+i.t);return[]}
  return[{id:d.data+'-'+slug(i.t),h:i.h,t:fix(i.t),cat:i.cat,local:i.local,info:fix(i.info),line:i.line?.map(([h,n])=>[h,fix(n)])}]}))}));
const ids=dias.flatMap(d=>d.itens.map(i=>i.id)); if(new Set(ids).size!==ids.length) throw 'id repetido';
writeFileSync(process.argv[3],'// Programação pública. Gerado por ferramenta: não editar à mão.\nwindow.MARAVILHA='+JSON.stringify({atualizado:P.atualizado_em,dias},null,1)+';\n');
console.log(ids.length,'públicas; fora:',fora.length);console.log(fora.join('\n'));
