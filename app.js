{
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const sem = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const PC = matchMedia('(min-width:900px)'); PC.addEventListener?.('change', () => { if (vista === 'programacao' && vis === 'dias') mapaDia(); });
const HORA = 36e5, DIA = 24 * HORA, agora = () => Date.now();
const base = d => Date.parse(d + 'T00:00:00-03:00');            // a Taíba está em UTC-3 o ano todo
const iso = t => new Date(t - 3 * HORA).toISOString().slice(0, 10);
const hhmm = t => new Date(t - 3 * HORA).toISOString().slice(11, 16), dm = d => d.slice(8, 10) + '/' + d.slice(5, 7);
const ler = (k, p) => { try { return JSON.parse(localStorage.getItem(k)) ?? p; } catch { return p; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const ic = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;

const dias = window.MARAVILHA.dias, todos = dias.flatMap(d => d.itens.map(i => Object.assign(i, { dia: d })));
const porId = Object.fromEntries(todos.map(i => [i.id, i])), festas = todos.filter(i => i.atos);
const FIM = Math.max(...todos.map(i => i.fim)), PRIMEIRA = festas[0].ini;
const VANS = ['das 19h à 1h', 'das 19h à 1h', 'das 21h às 3h', 'das 16h à 1h', 'das 20h às 5h30'];
const DESC = ['Um luau à beira-mar, música brasileira e o Assado da Taíba para abrir os cinco dias de festa.', 'Diferentes sons do Brasil na mesma pista.', 'A música eletrônica assume a noite e leva o Maravilha do vento à pista.', 'O último pôr do sol antes da virada tem samba.', 'Todo mundo se encontra para atravessar a virada junto.'];
const LUGARES = {
  arena: ['Arena das festas', 'As cinco festas, no Morro do Chapéu', -3.5184065, -38.8801846],
  quadras: ['Jungle Gym e quadras', 'Treinos, futevôlei e beach tennis', -3.5148253, -38.8868052],
  beach: ['Beach Club Maravilha', 'No Ventaya, das 8h às 18h', -3.5049304, -38.9089831],
  hotel: ['Vila Marola', 'Hotel oficial', -3.4889649, -38.9235756],
  lagoa: ['Lagoa do Kite', 'Água lisa para aprender e treinar', -3.4714616, -38.9324598]
};
const rota = k => `https://www.google.com/maps/dir/?api=1&destination=${LUGARES[k][2]},${LUGARES[k][3]}`;
const PACOTES = { 'Maravilha Experience': [0, 1, 2, 3, 4], 'GoKite by Duotone': [0, 1, 2, 3, 4], 'Pacote Mar': [0, 2, 4], 'Pacote Vento': [1, 3, 4], 'Ingresso avulso': [] };
const ASSUNTOS = ['Ingresso', 'Pulseira', 'Transporte', 'Esporte e wellness', 'Achados e perdidos', 'Acessibilidade', 'Outro assunto'];
const MALA = [['Documento com foto', 'Confira antes de sair, todos os dias.'], ['Ingresso aberto na Zig', 'Deixe a sua conta conectada no celular.'], ['Ida e volta combinadas', 'O movimento para o litoral aumenta no fim do ano.'], ['Protetor, óculos e chapéu', 'A semana é de sol forte.'], ['Garrafa de água', 'Sol, esporte e cinco festas pedem hidratação.'], ['Roupas leves e chinelo', 'A Taíba continua sendo praia quando a pista começa.'], ['Equipamento de esporte', 'Se for usar o seu. O evento não se responsabiliza por danos ou perdas.']];
const PASSE = 'Maravilha Experience, GoKite by Duotone, Pacote Vento e Pacote Mar';
const FAQ = [
  ['Quem pode fazer as atividades de esporte e wellness?', 'Quem tem um dos pacotes: ' + PASSE + '. Ingresso avulso de festa não dá acesso às atividades. As inscrições da Maravilha Run Club e da LIS Experience também são só para quem tem passaporte.'],
  ['Como chego à Taíba?', 'A Taíba fica a cerca de 75 km do aeroporto de Fortaleza, entre 1h15 e 1h30 de carro. Dá para ir de carro próprio, alugado ou transfer contratado. O trajeto até a Taíba não está incluído nos ingressos.'],
  ['Preciso de carro durante a semana?', 'Não precisa. De 27 a 31/12, as vans do Maravilha passam de hora em hora pelos pontos da Taíba, de dia das 8h às 18h e à noite nos horários de cada festa. O transfer é comprado na Zig e vale para todos os dias. Aplicativos de transporte podem não ter carros na vila, e o concierge indica táxi, buggy e quadriciclo.'],
  ['Quais festas têm open bar?', 'Alma Brasileira (28/12), Brisa (29/12) e Réveillon Maravilha (31/12) têm open bar premium. No Luau Uaradei (27/12) e no Samba & Mar (30/12) o bar tem consumo à parte.'],
  ['Menor de 18 anos pode entrar?', 'O evento é para maiores de 18. Menores entram só com pai, mãe ou responsável legal. Avós e irmãos maiores de 18 também podem acompanhar, com autorização dos pais. Menores de 12 não pagam, mas precisam de cortesia nominal emitida antes pela organização, sujeita à disponibilidade. A partir de 12 anos completos, o ingresso é pago. Valem as regras do Juízo da Infância e da Juventude de São Gonçalo do Amarante.'],
  ['As atividades de esporte e wellness estão incluídas?', 'As atividades da programação estão incluídas nos pacotes. As aulas de kitesurf são pagas à parte, exceto no pacote GoKite by Duotone. Algumas pedem inscrição prévia, indicada em cada atividade.'],
  ['Como faço a inscrição prévia?', 'Só a Maravilha Run Club e a LIS Experience têm inscrição: na Programação, toque em Inscrever e preencha o formulário no próprio Guide. As outras aulas não têm agendamento: as vagas são por ordem de chegada no local.'],
  ['Posso levar o meu equipamento?', 'Pode. A organização não se responsabiliza por danos, perdas ou extravios.'],
  ['O ingresso é transferível? E se eu precisar cancelar?', 'O ingresso é pessoal e intransferível. O cancelamento é pedido direto à Zig, em até 7 dias úteis após a compra, e não é aceito nas 48 horas antes do início do evento, em 26/12.'],
  ['O que tem na vila?', 'Mercados, farmácias, restaurantes, lojas e serviços essenciais. No fim do ano a vila enche, então resolva compras e reservas cedo.'],
  ['Como entro no Guide?', 'Digite o e-mail da sua conta na Zig, o mesmo da compra ou o que recebeu o ingresso. O Guide traz o seu nome e os seus ingressos. Não pedimos senha.'],
  ['O Guide guarda os meus dados?', 'O seu nome, os seus ingressos e a sua agenda ficam salvos no seu aparelho. Quando você pede vaga numa aula, o seu nome e e-mail vão para a lista da equipe. Se trocar de celular ou limpar o navegador, é só entrar de novo. Para apagar, abra Meu ingresso e toque em Sair e apagar meus dados.'],
  ['Como funcionam as vagas nas aulas?', 'As aulas não têm agendamento pelo Guide. As vagas são por ordem de chegada no local, e as marcadas com Sujeito a lotação podem encher: chegue antes. O coração salva a aula na sua agenda, como uma lista de desejos, e não reserva vaga. A Maravilha Run Club e a LIS Experience têm inscrição própria, no botão Inscrever. A LIS é restrita a convidados.'],
  ['O Guide funciona sem internet?', 'A programação, a sua agenda e as informações abrem sem sinal depois do primeiro acesso. Avisos novos, mapa completo e ingresso precisam de internet.']
];

let favs = new Set(ler('maravilha-favs', [])), vis = 'dias', filtro = 'tudo', busca = '', vista = '';
let avisos = ler('maravilha-avisos', []), lidos = new Set(ler('maravilha-lidos', [])), novos = new Set(), assunto = ler('maravilha-sac', {}).assunto || '';
const hoje0 = iso(agora()); let dia = dias.some(d => d.data === hoje0) ? hoje0 : hoje0 > dias[dias.length - 1].data ? dias[dias.length - 1].data : dias[1].data;
const AVULSO = 'Ingresso avulso', antigo = ler('maravilha-pacote', null); // quem já tinha escolhido pacote encontra a escolha preenchida
let perfil = { nome: '', pac: [], av: [], ...ler('maravilha-perfil', PACOTES[antigo] ? { pac: [antigo], av: antigo === AVULSO ? festas.map((f, k) => k).filter(k => favs.has(festas[k].id)) : [] } : {}) };
perfil.pac = perfil.pac.filter(p => PACOTES[p]); // ignora nome de pacote que deixou de existir
const minhasFestas = () => perfil.nome ? festas.map((f, k) => k).filter(k => perfil.av.includes(k) || perfil.pac.some(p => PACOTES[p].includes(k))) : [];
const compras = () => perfil.nome ? perfil.pac.map(p => p === AVULSO ? 'Avulso: ' + perfil.av.map(k => festas[k].t).join(', ') : p).join(' + ') : '';
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2600); };

const abertos = new Set(); // linhas abertas continuam abertas quando a tela se atualiza
document.addEventListener('toggle', e => { const k = e.target.dataset?.ab; if (k) e.target.open ? abertos.add(k) : abertos.delete(k); }, true);
const ab = k => `data-ab="${k}"${abertos.has(k) ? ' open' : ''}`;
const seta = '<svg class="seta" aria-hidden="true"><use href="#i-seta"/></svg>';
const CAP = { agendada: 'Agendada', espera: 'Na espera', aguardando: 'Aguardando' };
const logado = () => !!(perfil.token && perfil.zig); // salvar e inscrever só com o e-mail da Zig
const passaporte = () => logado() && (perfil.ing || []).some(x => x.pacote && !x.para); // pacote no próprio nome
const fav = i => {
  const t = tipoAtv(i), aberto = t && agora() < i.fim && apiOn !== false, s = inter[i.id], sit = s && SIT[s.situacao];
  if (false) return `<button class="fav ab ${sit ? s.situacao : 'livre'}" data-aula="${i.id}" data-quer="${sit ? 0 : 1}" aria-pressed="${!!sit}" aria-label="${sit ? sitTxt(s) + ' em ' + esc(i.t) + '. Tocar duas vezes libera a vaga' : 'Pedir vaga em ' + esc(i.t)}">${ic('cor')}<span>${sit ? CAP[s.situacao] + (s.fila && s.situacao !== 'agendada' ? ' ' + s.fila + 'º' : '') : 'Pedir vaga'}</span></button>`;
  if (aberto && t === 'formulario') { const f = cfg?.[i.id]?.form;
    if (sit) return `<span class="fav ab agendada" aria-label="Inscrição enviada">${ic('cor')}<span>${TARJA[i.id] ? 'Inscrição recebida' : 'Inscrito'}</span></span>`;
    if (f) return `<a class="fav ab livre" href="${esc(f)}" target="_blank" rel="noopener">Inscrever</a>`;
    if (ENCERRADAS.has(i.id)) return `<span class="fav ab exc">Inscrições encerradas</span>`;
    if (!passaporte()) return `<span class="fav ab exc" title="Inscrição só para quem tem passaporte">Só passaporte</span>`;
    if (formDe(i.id)) return `<button class="fav ab livre" data-insc="${i.id}" aria-label="Fazer inscrição em ${esc(i.t)}">Inscrever</button>`; }
  if (!logado() || (!i.atos && !passaporte())) return ''; // atividades: só passaporte; noites: quem entrou com o e-mail
  const on = favs.has(i.id); return `<button class="fav cap" data-fav="${i.id}" aria-pressed="${on}" aria-label="${on ? 'Tirar ' + esc(i.t) + ' da agenda' : 'Salvar ' + esc(i.t) + ' na agenda'}">${ic('cor')}<small>${on ? 'Na agenda' : 'Salvar'}</small></button>`;
};
const duracao = i => { if (i.hi === 'Dia') return ''; const m = Math.round((i.fim - i.ini) / 6e4); return m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : ''); };
const quem = i => { if (!i.info || i.atos) return ''; const x = i.info.split(' · ')[0], ult = sem(x).split(/\s+/).pop(); // "Equipe BodyTech" em "Beach Tennis · BodyTech" não acrescenta nada
  return ult.length > 2 && sem(i.t).includes(ult) ? '' : x[0].toUpperCase() + x.slice(1); };
const item = (i, av = '', quando = '') => {
  const n = agora(), ja = n >= i.ini && n < i.fim && i.hi !== 'Dia', dur = /^até/.test(i.ate) ? i.hi + ' ' + i.ate : i.hi === 'Dia' ? 'Dia todo' : i.hi + ' ' + i.ate;
  const sub = [chip(i).replace(/, $/, ''), ja ? '<span class="ja">Agora</span>' : quando, gemeos.has(i.id) ? esc(i.ate) : '', esc(quem(i))].filter(Boolean).join(' · ');
  return `<div class="it" data-it="${i.id}"${i.lugar ? ` data-lugar="${i.lugar}"` : ''}><div class="hr">${i.hi === 'Dia' ? 'Dia todo' : i.hi}${duracao(i) ? `<small>${duracao(i)}</small>` : ''}</div><details ${ab(i.id)}><summary><h3>${esc(i.t)}</h3>${sub ? `<p class="sub">${sub}</p>` : ''}<p class="loc">${esc(i.local)}</p>${TARJA[i.id] ? `<p class="lot tarja">${TARJA[i.id]}</p>` : i.lot && !tipoAtv(i) ? '<p class="lot">Sujeito a lotação, chegue antes</p>' : ''}${av ? `<p class="ja">${esc(av)}</p>` : ''}</summary><div class="mais"><span>${esc(dur)}</span>${(x => x ? `<span>${esc(x[0].toUpperCase() + x.slice(1)).replace(/ · /g, '<br>')}</span>` : '')(i.atos ? i.info : (i.info || '').split(' · ').slice(1).join(' · '))}${i.atos ? `<span>${i.atos.map(a => a.h + ' ' + esc(a.n)).join('<br>')}</span>` : ''}${i.lugar ? `<a href="${rota(i.lugar)}" target="_blank" rel="noopener">Abrir rota</a>` : ''}${acaoAtv(i)}</div></details>${fav(i)}</div>`;
};
const gemeos = new Set(todos.filter(i => todos.some(o => o !== i && o.dia === i.dia && o.hi === i.hi && o.t === i.t)).map(i => i.id));
const rotulo = d => { const k = Math.round((base(d) - base(iso(agora()))) / DIA); return k === 0 ? 'Hoje' : k === 1 ? 'Amanhã' : dm(d); };

/* Hoje: o horizonte acompanha a hora real na Taíba */
function cena() {
  const n = agora(), h = (n - base(iso(n))) / HORA, nasce = 5.4, poe = 17.7, dia = h >= nasce && h < poe;
  const f = dia ? (h - nasce) / (poe - nasce) : ((h - poe + 24) % 24) / (24 - poe + nasce);
  const e = $('#cena'); e.className = 'cena ' + (!dia ? 'noite' : h < 7.5 ? 'manha' : h < 16 ? 'dia' : 'tarde');
  e.style.setProperty('--x', 18 + f * 64 + '%'); e.style.setProperty('--y', 57 - Math.sin(Math.PI * f) * 27 + '%');
  $('meta[name=theme-color]').content = getComputedStyle(e).getPropertyValue('--c1').trim();
}
function telaHoje() {
  cena();
  const n = agora(), h = iso(n), falta = Math.round((base(dias[1].data) - base(h)) / DIA), noite = festas.find(f => n >= f.ini && n < f.fim) || festas.find(f => n < f.ini && iso(f.ini) === h);
  const ato = noite && noite.atos.find(t => n >= t.ini && n < t.fim);
  const [b, c] = falta > 1 ? [`Faltam ${falta} dias`, 'para a primeira noite, o Luau Uaradei'] : falta === 1 ? ['Bem-vindo à Taíba', 'Hoje é dia de check-in e do primeiro mergulho']
    : noite ? [noite.t, n >= noite.ini ? (ato ? 'No palco agora: ' + ato.n : 'Acontecendo agora') : 'Hoje, às ' + noite.hi]
    : n > FIM ? ['Até a próxima', 'Obrigado por viver essa semana com a gente'] : h === '2027-01-01' ? ['Feliz 2027', 'O Beach Club está aberto, sem pressa'] : ['A vida é uma maravilha', 'Último dia, com recovery e música no Beach Club'];
  $('#c1').textContent = perfil.nome ? 'Olá, ' + perfil.nome.split(' ')[0] : ''; $('#ting-s').textContent = perfil.nome ? (perfil.pac.length > 1 ? perfil.pac[0] + ' + ' + (perfil.pac.length - 1) : perfil.pac[0] || 'Ver meus ingressos') : 'O QR code fica no app da Zig';
  $('#c2').textContent = b; $('#c3').textContent = c;
  const u = avisos[0], novo = u && !lidos.has(u.id);
  $('#destaque').innerHTML = u ? `<a class="ln" href="#avisos">${ic('sino')}<span>${esc(u.titulo)}<small>${u.tipo === 'urgente' ? '<span class="ja">Aviso urgente</span>' : novo ? '<span class="ja">Aviso novo</span>' : 'Último aviso'}</small></span>${seta}</a>` : '';
  const ja = todos.filter(i => i !== noite && (i.hi === 'Dia' ? i.dia.data === h && n < i.fim : n >= i.ini && n < i.fim)), prox = todos.filter(i => i.ini > n).sort((x, y) => x.ini - y.ini);
  $('#agora').innerHTML = ja.length ? `<div class="bl"><h2>${ja.every(i => i.hi === 'Dia') ? 'Hoje na Taíba' : 'Agora'}</h2>${ja.map(i => item(i)).join('')}</div>` : '';
  $('#tprox').textContent = !prox.length ? 'A semana acabou' : n < dias[0].itens[0].ini ? 'Os primeiros momentos' : 'A seguir';
  const meusProx = logado() ? prox.filter(i => favs.has(i.id) && !i.atos).slice(0, 3) : [];
  $('#meus').innerHTML = meusProx.length ? `<div class="bl"><h2>Na sua agenda</h2>${meusProx.map(i => item(i, '', rotulo(i.dia.data))).join('')}<a class="lk" href="#agenda">Ver minha agenda</a></div>` : '';
  $('#prox').innerHTML = prox.filter(i => !meusProx.includes(i)).slice(0, 3).map(i => item(i, '', rotulo(i.dia.data))).join('');
  const kf = festas.findIndex(f => n < f.fim); if (kf > 0 && !telaHoje.rolou) { telaHoje.rolou = 1; requestAnimationFrame(() => { const t = $('#trilho'); t.scrollLeft = t.children[kf].offsetLeft - t.children[0].offsetLeft; }); }
  telaClima(); $('#bmala').hidden = n > PRIMEIRA + DIA;
}

/* Clima: guarda a última previsão para abrir sem sinal; some se tiver mais de 12 horas */
let clima = ler('maravilha-clima', null);
const CEU = { sol: 'Céu aberto', parcial: 'Sol entre nuvens', nuvem: 'Nublado', chuva: 'Chuva', pancada: 'Sol e pancadas', raio: 'Chuva com raios' };
const num = x => String(x).replace('.', ',');
function porDoSol(d) { // cálculo astronômico para a Taíba (3,50° S, 38,91° O)
  const n = (base(d) - base(d.slice(0, 4) + '-01-01')) / DIA + 1, g = 2 * Math.PI / 365 * (n - 1 + .25);
  const eq = 229.18 * (75e-6 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
  const de = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + 907e-6 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
  const r = Math.PI / 180, la = -3.505 * r, ha = Math.acos(Math.cos(90.833 * r) / (Math.cos(la) * Math.cos(de)) - Math.tan(la) * Math.tan(de)) / r;
  return hhmm(base(d) + (720 - 4 * (-38.909 - ha) - eq - 180) * 6e4);
}
function telaClima() {
  const n = agora(), bom = clima && clima.agora && n - clima.em <= 12 * HORA && n <= FIM + DIA; $('#clima').disabled = !bom; if (!bom) { $('#cl-d').hidden = true; $('#cl-r').innerHTML = 'Tempo na Taíba<small>Sem previsão agora</small>'; return; }
  const a = clima.agora, velho = n - clima.em > 3 * HORA, h = iso(n), ds = clima.dias.filter(d => d.data > h);
  const ceu = a.ic === 'parcial' && a.noite ? 'Poucas nuvens' : a.ic === 'sol' && a.noite ? 'Céu limpo' : CEU[a.ic] || '';
  const dica = velho ? '' : a.ic === 'raio' ? 'Há previsão de raios. Saia do mar e da areia aberta.' : a.ic === 'chuva' ? 'Leve capa e proteja o celular.' : a.uv >= 6 ? 'Sol muito forte agora. Reforce o protetor e beba água.' : a.vento >= 30 ? 'Vento forte na praia. Prenda chapéu e canga.' : '';
  $('#cl-ic').setAttribute('href', '#t-' + (velho ? 'parcial' : a.noite && /sol|parcial/.test(a.ic) ? 'lua' : a.ic || 'sol'));
  $('#cl-r').innerHTML = velho ? `Tempo na Taíba<small>Previsão das ${hhmm(clima.em)}</small>` : `<b class="gr">${a.t}°</b>${ceu}<small>Vento de ${a.vento} km/h</small>`;
  $('#cl-d').innerHTML = `${dica ? `<p>${dica}</p>` : ''}<ul class="cl-i"><li>Pôr do sol<b>${porDoSol(h)}</b></li>${velho || a.noite ? '' : `<li>Índice UV<b>${a.uv}</b></li>`}</ul>
  <ul class="cl-s">${ds.map(d => `<li>${new Date(base(d.data) + 12 * HORA).toLocaleDateString('pt-BR', { weekday: 'short', timeZone: 'America/Fortaleza' }).replace('.', '')}<svg role="img" aria-label="${CEU[d.ic]}"><use href="#t-${d.ic}"/></svg><b>${d.max}°</b><span>${d.min}°</span><small>${d.chuva >= .5 ? num(Math.round(d.chuva)) : 0} mm</small></li>`).join('')}</ul>
  <p class="sec">Previsão: <a href="https://www.met.no/en" target="_blank" rel="noopener">MET Norway</a></p>`;
}
async function buscaClima() {
  if (clima && agora() - clima.em < HORA / 2) return;
  try { const r = await fetch('api/clima'); if (!r.ok) return; const j = await r.json(); if (!j.agora) return; clima = j; gravar('maravilha-clima', j); if (vista === 'hoje') telaClima(); } catch {}
}
const feito = new Set(ler('maravilha-mala', []));
$('#mala').classList.add('mala');
const contaMala = () => $('#nmala').textContent = feito.size ? `${feito.size} de ${MALA.length} prontos` : 'O que não pode faltar na mala';
$('#mala').innerHTML = MALA.map(([t, d], k) => `<label><input type="checkbox" data-mala="${k}" ${feito.has(k) ? 'checked' : ''}><span>${t}</span></label>`).join(''); contaMala();
$('#mala').onchange = e => { const k = +e.target.dataset.mala; e.target.checked ? feito.add(k) : feito.delete(k); gravar('maravilha-mala', [...feito]); contaMala(); };

$('#trilho').innerHTML = festas.map((f, k) => `<button class="cartaz c${k}" data-festa="${k}"><span>${f.dia.semana}, ${dm(f.dia.data)}</span><span class="k">${esc(f.t)}</span></button>`).join('');
$('#trilho').addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); $('#trilho').scrollBy({ left: k * 162, behavior: 'smooth' }); } });

/* Como funciona e boas práticas */
const REGRAS = {
  vaga: ['Como montar a sua agenda', 'As aulas não têm agendamento: vale a ordem de chegada', [
    '<b>As atividades de esporte e wellness são exclusivas para os pacotes ' + PASSE + '.</b> Quem tem só ingresso avulso de festa não tem acesso às atividades.',
    'Entre com o e-mail da sua conta na Zig e toque no coração para <b>Salvar</b> uma atividade ou noite na sua agenda. É a sua lista de desejos: salve quantas quiser. Sem entrar com o e-mail, não dá para salvar.',
    'Salvar na agenda não reserva vaga. As aulas não têm agendamento pelo Guide, e a entrada é por ordem de chegada no local.',
    'As aulas marcadas com <span class="lot">Sujeito a lotação, chegue antes</span> têm espaço limitado e podem encher. Chegue 10 minutos antes.',
    'Na Minha agenda, você pode pôr tudo no calendário do celular, que avisa 30 minutos antes das atividades e 1 hora antes das festas.',
    'A Maravilha Run Club e a LIS Experience têm inscrição própria, só para quem tem passaporte: entre com o e-mail da Zig, toque em <b>Inscrever</b> e preencha o formulário no Guide.']],
  esporte: ['Boas práticas no esporte', 'Chegue 10 minutos antes e use protetor', [
    'Chegue 10 minutos antes. As vagas são por ordem de chegada, e as aulas com lotação podem encher.',
    'Protetor solar em todas as atividades, mesmo cedo ou com tempo nublado. Boné ou viseira e óculos escuros ajudam.',
    'Leve garrafa de água e toalha. Sol forte e treino pedem hidratação.',
    'Use roupa leve de treino. Na areia, o treino costuma ser descalço; na corrida, vá de tênis.',
    'Nas aulas no mar, como surf e kite, é preciso saber nadar e seguir o instrutor. Elas dependem de vento, onda e maré.',
    'Avise o instrutor se tiver lesão, dor ou alguma condição de saúde.',
    'Nas atividades ao nascer do sol, como a Run Club e a LIS, combine o transporte na véspera.',
    'Pode levar o seu equipamento. O evento não se responsabiliza por danos ou perdas.']],
  festa: ['Boas práticas nas festas', 'Pé na areia, ecocopo e QR code aberto', [
    'As festas são pé na areia. Vá de chinelo, sandália baixa ou tênis. Salto não combina com areia.',
    'Tem praça de alimentação na arena.',
    'Leve o seu ecocopo.',
    'Leve documento com foto e deixe o QR code aberto no app da Zig antes de sair. O sinal na Taíba pode oscilar.',
    'Open bar na Alma Brasileira, na Brisa e no Réveillon Maravilha. No Luau Uaradei e no Samba & Mar, o bar tem consumo à parte.',
    'Beba água entre um drinque e outro. Se beber, não dirija: as vans do Maravilha passam de hora em hora nos pontos, em horário próprio de cada noite.',
    'No Samba & Mar, que começa à tarde, vale protetor. À noite, repelente ajuda.']]
};
const regra = k => { const [t, sub, l] = REGRAS[k]; return `<details class="ln regra" ${ab('r-' + k)}><summary><span>${t}<small>${sub}</small></span>${seta}</summary><div class="dentro"><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>${k === 'festa' ? '<a class="lk" href="#vans">Ver as vans</a>' : ''}</div></details>`; };
const bloco = k => { const [t, sub, l] = REGRAS[k]; return `<section class="cb"><h2>${t}</h2><p class="cb-sub">${sub}</p><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>${k === 'festa' ? '<a class="lk" href="#vans">Ver as vans</a>' : ''}</section>`; };
const comece = () => `<div class="cb-topo"><p>A semana tem aulas de esporte e wellness todas as manhãs e uma festa por noite. Aqui está o que você precisa saber antes de montar a sua agenda.</p>
  <div class="cb-ex"><div><span class="fav cap" aria-hidden="true">${ic('cor')}<small>Salvar</small></span><p>Salva a atividade ou a noite na sua agenda. Precisa entrar com o e-mail da Zig. Não reserva vaga.</p></div><div><span class="lot">Sujeito a lotação, chegue antes</span><p>Aula com espaço limitado, por ordem de chegada.</p></div><div><span class="fav ab livre">Inscrever</span><p>Run Club e LIS, só para quem tem passaporte. Abre o formulário de inscrição.</p></div></div></div>
  ${bloco('vaga')}${bloco('esporte')}${bloco('festa')}<div class="cb-fim"><a class="btn" href="#programacao">Ver a programação do dia</a><a class="btn b2" href="#festas">Ver as noites</a></div>`;

/* Mapa de verdade: Leaflet + base OpenStreetMap, carregados só quando alguém abre um mapa */
let carregaL;
const leaflet = () => carregaL ||= new Promise((ok, nao) => { if (window.L) return ok(L);
  const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'vendor/leaflet.css'; document.head.append(c);
  const j = document.createElement('script'); j.src = 'vendor/leaflet.js'; j.onload = () => ok(L); j.onerror = () => { carregaL = null; nao(); }; document.head.append(j); });
const pino = (n, on) => L.divIcon({ className: '', html: `<span class="pino${on ? ' on' : ''}"><b>${n ?? ''}</b></span>`, iconSize: [30, 30], iconAnchor: [15, 28], popupAnchor: [0, -26] });
function criaMapa(el, pontos, zoom) {
  const m = L.map(el, { scrollWheelZoom: false, attributionControl: true, zoomControl: true });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, detectRetina: true, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m);
  const b = L.latLngBounds(pontos.length ? pontos : Object.values(LUGARES).map(l => [l[2], l[3]])); m.fitBounds(b, { padding: [34, 34], maxZoom: zoom || 15 });
  return m;
}
let mDia, gDia, pinos = {};
async function mapaDia() {
  const el = $('#mapa-dia'); if (!el || el.offsetParent === null) return;
  try { await leaflet(); } catch { el.innerHTML = '<p class="nota">O mapa precisa de internet.</p>'; return; }
  const its = [...$$('#lista .it[data-lugar]')].map(e => porId[e.dataset.it]).filter(Boolean), grupos = {};
  its.forEach(i => (grupos[i.lugar] = grupos[i.lugar] || []).push(i));
  if (!mDia) { mDia = criaMapa(el, Object.keys(grupos).map(k => [LUGARES[k][2], LUGARES[k][3]])); gDia = L.layerGroup().addTo(mDia); } else mDia.invalidateSize();
  gDia.clearLayers(); pinos = {};
  const ks = Object.keys(grupos); if (!ks.length) { $('#mapa-leg').textContent = 'As atividades deste filtro não têm um ponto no mapa.'; return; }
  ks.forEach(k => { const l = LUGARES[k], g = grupos[k];
    pinos[k] = L.marker([l[2], l[3]], { icon: pino(g.length) }).addTo(gDia).bindPopup(`<b>${esc(l[0])}</b><ul class="pop">${g.map(i => `<li><button data-vai="${i.id}">${i.hi === 'Dia' ? 'Dia todo' : i.hi} ${esc(i.t)}</button></li>`).join('')}</ul><a href="${rota(k)}" target="_blank" rel="noopener">Abrir rota</a>`, { maxWidth: 260 }); });
  mDia.fitBounds(L.latLngBounds(ks.map(k => [LUGARES[k][2], LUGARES[k][3]])), { padding: [40, 40], maxZoom: 15 });
  $('#mapa-leg').textContent = `${its.length} ${its.length === 1 ? 'atividade' : 'atividades'} em ${ks.length} ${ks.length === 1 ? 'lugar' : 'lugares'}. Toque num ponto para ver o que acontece lá.`;
}
const acende = (k, on) => { const p = pinos[k]; if (p) p.setIcon(pino(p.options.icon.options.html.match(/<b>(\d*)</)[1], on)); };
document.addEventListener('mouseover', e => { const r = e.target.closest?.('#lista .it[data-lugar]'); if (r !== acende.r) { if (acende.r) acende(acende.r.dataset.lugar, false); acende.r = r; if (r) acende(r.dataset.lugar, true); } });
let mGeral;
async function mapaGeral() {
  const el = $('#mapa-real'); if (!el) return;
  try { await leaflet(); } catch { return; }
  $('#mapasvg').hidden = true; el.hidden = false;
  if (mGeral) return mGeral.invalidateSize();
  mGeral = criaMapa(el, Object.values(LUGARES).map(l => [l[2], l[3]]), 14);
  Object.entries(LUGARES).forEach(([k, l]) => L.marker([l[2], l[3]], { icon: pino('') }).addTo(mGeral).bindPopup(`<b>${esc(l[0])}</b><br>${esc(l[1])}<br><a href="${rota(k)}" target="_blank" rel="noopener">Abrir rota</a>`));
}

$$('[data-ate]').forEach(e => { if (agora() >= Date.parse(e.dataset.ate)) e.remove(); });

/* Programação */
const FILT = [['tudo', 'Tudo'], ['move', 'Yoga e treino'], ['beach', 'Areia'], ['ocean', 'Mar'], ['connect', 'Experiências'], ['festa', 'Festas']];
const passa = i => filtro === 'tudo' || i.cat === filtro || (filtro === 'festa' && i.cat === 'virada');
const PER = [['Dia todo', i => i.hi === 'Dia'], ['Manhã', i => +hhmm(i.ini).slice(0, 2) < 12], ['Tarde', i => +hhmm(i.ini).slice(0, 2) < 18], ['Noite', () => true]];
const periodos = l => { const r = PER.map(() => []); l.forEach(i => r[PER.findIndex(p => p[1](i))].push(i)); return `<div class="cols">${r.map((x, k) => x.length ? `<div class="per"><p class="subt so-pc">${PER[k][0]}</p>${x.map(i => item(i)).join('')}</div>` : '').join('')}</div>`; };
function lista() {
  const q = sem(busca.trim());
  if (q) {
    const l = todos.filter(i => passa(i) && sem([i.t, i.local, i.info, ...(i.atos || []).map(a => a.n)].join(' ')).includes(q));
    $('#lista').innerHTML = l.length ? `<div class="cols">${dias.filter(d => l.some(i => i.dia === d)).map(d => `<div class="per"><p class="subt">${d.semana}, ${dm(d.data)}</p>${l.filter(i => i.dia === d).map(i => item(i)).join('')}</div>`).join('')}</div>` : `<p class="vazio">Nada encontrado para “${esc(busca)}”. Tente outra palavra, como yoga, surf ou o nome de um artista.</p><button class="btn b2" id="blimpa">Limpar busca</button>`;
  } else { const l = dias.find(d => d.data === dia).itens.filter(passa); $('#lista').innerHTML = l.length ? periodos(l) : '<p class="vazio">Nada desse tipo neste dia. Escolha outro dia ou toque em Tudo.</p>'; }
  if (PC.matches || $('#pmapa').classList.contains('on')) mapaDia();
}
function telaProg() {
  $$('[data-vis]').forEach(b => b.setAttribute('aria-pressed', b.dataset.vis === vis));
  for (const v of ['comece', 'dias', 'festas', 'agenda']) $('#v-' + v).hidden = v !== vis;
  if (vis === 'comece') { $('#v-comece').innerHTML = comece(); gravar('maravilha-comecou', 1); }
  $('#dias').hidden = vis !== 'dias';
  if (vis === 'dias') {
    $('#dias').innerHTML = dias.map(d => `<button data-dia="${d.data}" aria-label="${d.semana}, ${dm(d.data)}" aria-pressed="${d.data === dia && !busca}">${d.semana.slice(0, 3)}<span>${d.data.slice(8)}</span></button>`).join('');
    $('#filt').innerHTML = FILT.map(([k, n]) => `<button data-filt="${k}" aria-pressed="${k === filtro}">${n}</button>`).join('');
    $('#aviso-prog').innerHTML = `<p><b>Esporte e wellness são exclusivos para os pacotes</b> ${PASSE}. Ingresso avulso de festa não dá acesso às atividades.</p>${!logado() ? '<p>Para salvar atividades na sua agenda, <button class="lk" id="bedita">entre com o e-mail da Zig</button>.</p>' : !passaporte() ? '<p>Pelos ingressos no seu e-mail, as atividades de esporte e wellness não estão incluídas.</p>' : ''}`; lista();
  } else if (vis === 'festas') {
    const n = agora(), meu = minhasFestas();
    if (!telaProg.abriu) { telaProg.abriu = 1; const p = festas.find(f => n < f.fim); if (PC.matches) festas.forEach(f => abertos.add('f-' + f.id)); else if (p) abertos.add('f-' + p.id); }
    $('#v-festas').innerHTML = `<div class="legenda">${regra('festa')}</div>` + festas.map((f, k) => `<div class="festa" id="f${k}"><details ${ab('f-' + f.id)}><summary><span class="tag"><span>${dm(f.dia.data)}</span><span>${f.dia.semana}</span></span><span class="k">${esc(f.t)}</span><span class="sec">${f.hi} ${esc(f.ate)}${meu.includes(k) ? ', você tem ingresso' : ''}</span></summary><div class="dentro"><p>${DESC[k]} ${esc(f.bar)}.</p><ul class="atos">${f.atos.map(a => `<li class="${n >= a.ini && n < a.fim ? 'on' : ''}"><span>${a.h}</span>${esc(a.n)}</li>`).join('')}</ul><p class="sec">Vans do Maravilha: ${VANS[k]}, de hora em hora nos pontos.</p><a class="lk" href="${rota('arena')}" target="_blank" rel="noopener">Abrir rota para a arena</a></div></details>${fav(f)}</div>`).join('')
      + '<div class="bl"><h2>Secret Sunset</h2><p class="sec">Um pôr do sol em um cenário secreto da Taíba, incluído em todos os pacotes. Data, horário e local saem em Avisos, mais perto da hora.</p></div>';
  } else {
    if (!logado()) { $('#v-agenda').innerHTML = '<p class="vazio">Para montar a sua agenda, entre com o e-mail da sua conta na Zig. O Guide traz as suas festas e guarda o que você salvar.</p><button class="btn b2" id="bedita">Entrar com o e-mail da Zig</button>'; return; }
    const l = [...favs].map(x => porId[x]).filter(Boolean).sort((a, b) => a.ini - b.ini);
    $('#v-agenda').innerHTML = l.length ? `<a class="btn b2" href="api/agenda?ids=${l.map(i => i.id).join(',')}">Pôr no calendário do celular</a><p class="nota">O calendário lembra você 30 minutos antes das atividades e 1 hora antes das festas. Se mudar a agenda, toque de novo.</p>`
      + '<div class="cols">' + dias.filter(d => l.some(i => i.dia === d)).map(d => `<div class="per"><p class="subt">${d.semana}, ${dm(d.data)}</p>${l.filter(i => i.dia === d).map(i => { const c = i.hi !== 'Dia' && l.find(o => o !== i && o.hi !== 'Dia' && o.ini < i.fim && i.ini < o.fim); return item(i, c ? 'Coincide com ' + c.t : ''); }).join('')}</div>`).join('') + '</div>'
      : '<p class="vazio">Toque no coração do que você não quer perder.</p><a class="btn b2" href="#programacao">Ver a programação</a>';
  }
}

/* Entrada: nome e ingressos informados pela pessoa. Fica só no aparelho; nada disso vai para servidor. */
const CEL = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? 'ios' : /Android/.test(navigator.userAgent) ? 'android' : '';
const LOJA = { ios: ['iPhone', 'https://apps.apple.com/br/app/zig/id1154643255'], android: ['Android', 'https://play.google.com/store/apps/details?id=com.cubostecnologia.zigcliente'] };
$('#bzig').innerHTML = (CEL ? [CEL] : ['ios', 'android']).map(k => `<a class="btn" href="${LOJA[k][1]}" target="_blank" rel="noopener">${CEL ? 'Abrir ou baixar o app da Zig' : 'App da Zig para ' + LOJA[k][0]}</a>`).join('');
let ras = { pac: [], av: [] };
const pintaE = () => {
  $$('[data-ep]').forEach(b => b.setAttribute('aria-pressed', ras.pac.includes(b.dataset.ep))); $$('[data-ef]').forEach(b => b.setAttribute('aria-pressed', ras.av.includes(+b.dataset.ef)));
  $('#eav').hidden = !ras.pac.includes(AVULSO); $('#eerro').textContent = '';
};
$('#epac').innerHTML = Object.keys(PACOTES).map(p => `<button type="button" data-ep="${p}">${p}</button>`).join('');
$('#efes').innerHTML = festas.map((f, k) => `<button type="button" data-ef="${k}">${esc(f.t)}, ${dm(f.dia.data)}</button>`).join('');

/* Login com o e-mail da Zig: o servidor confere a Base Zig e manda um código. Só nome e ingressos voltam, nunca o QR code. */
const API = async (acao, d = {}) => {
  try {
    const r = await fetch('api/guide', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ acao, ...d }) });
    const j = await r.json().catch(() => ({ erro: 'fora' })); if (r.status === 503) { apiOn = false; j.erro = 'desligado'; } return j;
  } catch { return { erro: 'rede' }; }
};
let apiOn = null, cfg = ler('maravilha-aulas', null), inter = ler('maravilha-inter', {}), eEmail = '', motivo = '';
const er = t => $('#eerro').textContent = t;
const DOM = { gmail: ['gmial', 'gmai', 'gamil', 'gmal', 'gnail', 'gmaill', 'gmil', 'gimail', 'gemail', 'gmsil'], hotmail: ['hotmal', 'hotmial', 'hotmai', 'hotmil', 'hotamil', 'hormail', 'hotnail', 'hotmaill'], outlook: ['outlok', 'outllok', 'otlook', 'outloo', 'outloock'], yahoo: ['yaho', 'yahooo', 'yhoo', 'yahho'], icloud: ['iclod', 'icoud', 'icloude', 'iclould'] };
function corrige(e) { // nome@gmial.con vira nome@gmail.com; devolve '' se não houver o que sugerir
  const [u, d] = e.split('@'); if (!d) return ''; let [n, ...t] = d.split('.'); let fim = t.join('.');
  for (const [certo, er] of Object.entries(DOM)) if (er.includes(n)) n = certo;
  fim = ({ con: 'com', comm: 'com', cmo: 'com', coom: 'com', 'com.be': 'com.br', 'com.bt': 'com.br', 'con.br': 'com.br', 'combr': 'com.br', 'com.brr': 'com.br' })[fim] || (DOM[n] && ({ cm: 'com', co: 'com', om: 'com' })[fim]) || fim;
  if (n === 'gmail' && fim !== 'com') fim = 'com';
  const s = u + '@' + n + '.' + fim; return s !== e ? s : '';
}
let pend = null; // o que a pessoa queria fazer antes de entrar: continua sozinho depois do login
const depoisDeEntrar = () => { const x = pend; pend = null; if (!x) return; const i = porId[x.id]; if (!i) return;
  setTimeout(() => { if (x.tipo === 'insc') abreInscricao(x.id); else { const b = document.createElement('button'); b.textContent = ''; queroAula(x.id, true, b); } }, 350); };
function passo(k, foco) { ['e1', 'e2', 'fentra'].forEach(x => $('#' + x).hidden = x !== k); er(''); $('#etit').textContent = k === 'fentra' ? (perfil.nome ? 'Seus dados' : 'Boas-vindas') : 'Entre no Guide'; if (foco) setTimeout(() => $(foco).focus(), 60); }
function abreEntrada(texto) {
  ras = { pac: [...perfil.pac], av: [...perfil.av] }; $('#enome').value = perfil.zig ? '' : perfil.nome; $('#email').value = perfil.email || eEmail;
  $('#eok').textContent = perfil.nome && !perfil.zig ? 'Salvar' : 'Entrar'; $$('[data-pula]').forEach(b => b.textContent = perfil.nome ? 'Cancelar' : 'Ver o Guide sem entrar');
  pintaE(); passo(perfil.nome && !perfil.zig && !texto ? 'fentra' : 'e1'); if (texto) er(texto);
  $('#entrada').showModal(); $('#entrada').scrollTop = 0; $('#etit').focus({ preventScroll: true });
}
function fechaEntrada() { pend = null; $('#entrada').close(); if (!perfil.nome) { perfil.pulou = true; gravar('maravilha-perfil', perfil); } }
$$('[data-pula]').forEach(b => b.onclick = fechaEntrada); $('#entrada').addEventListener('cancel', e => { e.preventDefault(); fechaEntrada(); });
$('#evolta').onclick = () => passo('e1', '#email'); $('#etroca').onclick = () => passo('e1', '#email');
const espera = (b, t) => { b.disabled = true; b.dataset.t = b.dataset.t || b.textContent; b.textContent = t; }, solta = b => { b.disabled = false; b.textContent = b.dataset.t; };
let tReenv;
function reenvio() { const b = $('#ereenv'); let s = 60; b.disabled = true; clearInterval(tReenv); const p = () => { b.textContent = s > 0 ? `Reenviar código em ${s}s` : 'Reenviar código'; if (s-- <= 0) { b.disabled = false; clearInterval(tReenv); } }; p(); tReenv = setInterval(p, 1000); }
async function pedeCodigo() {
  const email = $('#email').value.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { er('Confira o e-mail. Ele precisa ter @ e um domínio, como nome@gmail.com.'); $('#email').focus(); return; }
  const sug = corrige(email); if (sug && $('#email').dataset.visto !== email) { $('#email').dataset.visto = email; $('#eerro').innerHTML = `Você quis dizer <button type="button" class="lk" id="esug">${esc(sug)}</button>? Se o seu e-mail estiver certo, toque em Entrar de novo.`; return; }
  const b = $('#e1ok'); espera(b, 'Entrando…'); const j = await API('direto', { email }); solta(b);
  if (j.perfil) { aplicaZig(j.perfil, email, j.token); $('#entrada').close(); mostra(pend ? false : true); sincroniza(true); toast(`Olá, ${perfil.nome.split(' ')[0] || 'boas-vindas'}! Suas festas estão na agenda`); depoisDeEntrar(); return; }
  const msg = { 'sem-ingresso': 'Não encontramos ingresso para este e-mail. Use o e-mail da sua conta na Zig, o mesmo da compra ou o que recebeu o ingresso.', tentativas: 'Muitas tentativas com este e-mail. Tente de novo mais tarde.', email: 'Confira o e-mail digitado.', rede: 'Sem internet. Tente de novo quando tiver sinal.' };
  if (j.erro === 'acao') { // script ainda na versão antiga: segue pelo código por e-mail
    const k = await API('codigo', { email }); if (k.erro) return er('Não conseguimos entrar agora. Tente de novo em instantes ou entre sem e-mail.');
    eEmail = email; $('#emostra').textContent = email; $('#ecod').value = ''; passo('e2', '#ecod'); reenvio(); return;
  }
  if (j.erro === 'desligado') { er('A entrada por e-mail não está disponível agora. Tente de novo em alguns minutos ou toque em Ver o Guide sem entrar.'); return; }
  er(msg[j.erro] || 'Não conseguimos entrar agora. Tente de novo em instantes ou entre sem e-mail.');
}
$('#e1').onsubmit = e => { e.preventDefault(); pedeCodigo(); };
$('#ereenv').onclick = async () => { $('#email').value = eEmail; const j = await API('codigo', { email: eEmail }); er(j.erro ? 'Não conseguimos reenviar agora.' : 'Enviamos um novo código. Confira o Spam e a aba Promoções. Se não chegar, confira se este é o e-mail da sua conta na Zig.'); reenvio(); };
$('#e2').onsubmit = async e => {
  e.preventDefault(); const codigo = $('#ecod').value.replace(/\D/g, '');
  if (codigo.length !== 6) { er('O código tem 6 números.'); $('#ecod').focus(); return; }
  const b = $('#e2ok'); espera(b, 'Conferindo…'); const j = await API('entrar', { email: eEmail, codigo }); solta(b);
  const msg = { codigo: `Código incorreto.${j.restam ? ` Restam ${j.restam} tentativas.` : ''}`, expirou: 'Esse código venceu ou não é deste e-mail. Toque em Reenviar código.', tentativas: 'Muitas tentativas. Peça um novo código.',
    'sem-ingresso': 'Não encontramos ingresso para este e-mail. Use o e-mail da sua conta na Zig.', rede: 'Sem internet. Tente de novo quando tiver sinal.' };
  if (!j.perfil) return er(msg[j.erro] || 'Não deu certo agora. Tente de novo em instantes.');
  aplicaZig(j.perfil, eEmail, j.token); $('#entrada').close(); mostra(pend ? false : true); sincroniza(true);
  toast(`Olá, ${perfil.nome.split(' ')[0] || 'boas-vindas'}! Suas festas estão na agenda`); depoisDeEntrar();
};
function aplicaZig(p, email, token) {
  const ing = (p.ingressos || []).filter(x => x.pacote || x.festa != null || x.outro), meus = ing.filter(x => !x.para), bs = meus.length ? meus : ing;
  const pac = [...new Set(bs.filter(x => PACOTES[x.pacote]).map(x => x.pacote))], av = [...new Set(bs.filter(x => x.festa != null).map(x => x.festa))].sort();
  if (av.length) pac.push(AVULSO);
  const antes = minhasFestas(); perfil = { nome: p.nome || perfil.nome || 'Você', pac, av, email, token: token || perfil.token, ing, zig: true };
  const depois = minhasFestas(); antes.forEach(k => depois.includes(k) || favs.delete(festas[k].id)); depois.forEach(k => antes.includes(k) || favs.add(festas[k].id));
  gravar('maravilha-perfil', perfil); gravar('maravilha-favs', [...favs]); if (!$('#snome').value) { $('#snome').value = perfil.nome; guardaSac(); }
}
$('#fentra').onsubmit = e => {
  e.preventDefault(); const nome = $('#enome').value.trim().replace(/\s+/g, ' ');
  if (nome.length < 2) { er('Escreva o seu nome.'); $('#enome').focus(); return; }
  if (!ras.pac.length) return er('Escolha o que você comprou. Se ainda não comprou, toque em Ver o Guide sem entrar.');
  if (ras.pac.includes(AVULSO) && !ras.av.length) return er('Escolha as festas do seu ingresso avulso.');
  const antes = minhasFestas(); perfil = { nome, pac: Object.keys(PACOTES).filter(p => ras.pac.includes(p)), av: ras.pac.includes(AVULSO) ? [...ras.av].sort() : [] };
  const depois = minhasFestas(); antes.forEach(k => depois.includes(k) || favs.delete(festas[k].id)); depois.forEach(k => antes.includes(k) || favs.add(festas[k].id));
  gravar('maravilha-perfil', perfil); gravar('maravilha-favs', [...favs]); if (!$('#snome').value) { $('#snome').value = nome; guardaSac(); }
  $('#entrada').close(); mostra(true); toast('Festas salvas na sua agenda');
};
function sair() {
  perfil = { nome: '', pac: [], av: [] }; favs.clear(); inter = {}; assunto = ''; $('#snome').value = $('#smsg').value = ''; pintaAss();
  try { ['maravilha-perfil', 'maravilha-favs', 'maravilha-sac', 'maravilha-pacote', 'maravilha-inter'].forEach(k => localStorage.removeItem(k)); } catch {}
  vai('hoje'); abreEntrada();
}
/* Atualiza vagas, links de formulário, ingressos e situação das aulas, quando há internet. */
let ultSync = 0;
async function sincroniza(forca) {
  if (!forca && agora() - ultSync < 2 * 60e3) return; ultSync = agora();
  try { const r = await fetch('api/guide?acao=config'); if (r.status === 503) apiOn = false; else if (r.ok) { const j = await r.json(); if (j.config) { cfg = j.config; apiOn = true; gravar('maravilha-aulas', cfg); } } } catch {}
  if (perfil.token) {
    const j = await API('meus', { token: perfil.token });
    if (j.interesses) { inter = j.interesses; gravar('maravilha-inter', inter); if (j.perfil) aplicaZig(j.perfil, perfil.email, perfil.token); }
    else if (j.erro === 'sessao') { delete perfil.token; gravar('maravilha-perfil', perfil); }
  }
  if (vista === 'programacao' || vista === 'ingresso' || vista === 'hoje') TELA[vista]();
}

/* Aulas: inscrição por formulário (Running Tour e LIS) ou "Quero participar" com fila calculada pela planilha de vagas */
const tipoAtv = i => (t => t === 'formulario' ? t : '')(tipoBase(i)); // as aulas não são agendadas pelo Guide: só a Run Club e a LIS têm inscrição
const tipoBase = i => cfg ? cfg[i.id]?.tipo || '' : i.atos || i.hi === 'Dia' || !['move', 'beach', 'ocean', 'connect'].includes(i.cat) ? '' : /run club|lis experience/i.test(i.t) ? 'formulario' : 'interesse';
const formDe = id => /run-club|running/.test(id) ? 'running' : /lis-experience/.test(id) ? 'lis' : '';
const SIT = { agendada: ['Agendada', 'Chegue 10 minutos antes para confirmar a vaga no local.'], espera: ['Lista de espera', 'Você entra se alguém desistir. O agendamento não garante a vaga.'], aguardando: ['Aguardando vaga', 'Vale ir: no dia, quem falta libera lugar, mas a lista de espera vem antes.'] };
const sitTxt = s => SIT[s.situacao] ? SIT[s.situacao][0] + (s.fila && s.situacao !== 'agendada' ? `, ${s.fila}º da fila` : '') : '';
const TARJA = { '2026-12-30-lis-experience-yoga-nas-dunas': 'Sujeito a lotação. A inscrição não garante a vaga.' };
const ENCERRADAS = new Set(['2026-12-28-maravilha-run-club', '2026-12-30-lis-experience-yoga-nas-dunas']); // inscrições fechadas pela produção
const chip = i => { if (TARJA[i.id] && inter[i.id]) return '<span class="ja">Inscrição recebida</span>, '; const s = inter[i.id]; if (s && SIT[s.situacao] && tipoAtv(i)) return `<span class="ja">${sitTxt(s)}</span>, `; const t = tipoAtv(i); return ''; };
const pill = i => true ? '' : // o botão ao lado do nome já diz que tem vaga ou inscrição
  inter[i.id] ? '' : (t => t && agora() < i.fim && apiOn !== false ? ` <span class="pv">${t === 'formulario' ? 'Inscrição' : 'Vagas limitadas'}</span>` : '')(tipoAtv(i));
function acaoAtv(i) {
  const t = tipoAtv(i); if (!t || agora() > i.fim) return '';
  const s = inter[i.id];
  if (s && TARJA[i.id]) return `<span class="st"><b>Inscrição recebida</b>. ${TARJA[i.id]}</span>`;
  if (s && SIT[s.situacao]) return `<span class="st"><b>${sitTxt(s)}</b>. ${SIT[s.situacao][1]}</span>${t === 'interesse' ? '<span>Para liberar a vaga, toque duas vezes no botão da aula.</span>' : '<span>Para cancelar a inscrição, fale com a gente em Ajuda.</span>'}`;
  if (t === 'formulario') {
    if (ENCERRADAS.has(i.id)) return '<span>As inscrições estão encerradas.</span>';
    return cfg?.[i.id]?.form || (formDe(i.id) && apiOn !== false) ? '<span>Inscrição própria. Toque em Inscrever para preencher o formulário.</span>' : '<span>Inscrição pela organização. Fale com a gente em Ajuda.</span>';
  }
  return '';
}
async function queroAula(id, quer, b) {
  if (!perfil.token) { pend = { tipo: 'aula', id }; abreEntrada(`Entre com o e-mail da sua conta na Zig e o pedido de vaga em ${porId[id]?.t || 'aula'} segue sozinho.`); return; }
  const cor = b.classList.contains('fav');
  if (!quer && !b.dataset.ok) { b.dataset.ok = 1; if (cor) { toast('Toque de novo no coração para liberar a vaga'); setTimeout(() => delete b.dataset.ok, 4000); } else b.textContent = 'Toque de novo para liberar a vaga'; return; }
  if (cor) { b.disabled = true; b.classList.add('carrega'); } else espera(b, quer ? 'Enviando…' : 'Liberando…');
  const j = await API('interesse', { token: perfil.token, atividade: id, quer });
  if (j.interesses) {
    inter = j.interesses; gravar('maravilha-inter', inter); const s = inter[id];
    toast(!quer ? 'Vaga liberada' : s ? sitTxt(s) + (s.situacao === 'agendada' ? '. Até lá!' : '') : 'Pedido enviado');
    quer ? favs.add(id) : favs.delete(id); gravar('maravilha-favs', [...favs]);
  } else if (j.erro === 'sessao') { delete perfil.token; gravar('maravilha-perfil', perfil); abreEntrada('Sua sessão venceu. Entre de novo com o e-mail da Zig.'); }
  else toast(j.erro === 'rede' ? 'Sem internet. Tente de novo com sinal.' : 'Não deu certo agora. Tente de novo em instantes.');
  TELA[vista]?.();
}

/* Formulário de inscrição dentro do Guide. As respostas ficam só na memória até o envio; nada vai para o aparelho. */
let insc = null; const respostas = {};
const limpaR = s => s.replace(/\s*\*$/, ''), obrig = s => /\*$/.test(s);
const fid = (k, n) => `f${k}_${n}`;
function campo(c, k, n, R) {
  const [tipo, rot, x = {}] = c, id = fid(k, n), v = R[rot] ?? (x.de ? perfil[x.de] || '' : ''), se = x.se ? ` data-se="${esc(JSON.stringify(x.se))}"` : x.seSim ? ' data-sesim="1"' : '';
  const lab = `${esc(limpaR(rot))}${obrig(rot) ? '' : ' <small>(opcional)</small>'}`.replace(' (opcional) <small>(opcional)</small>', ' <small>(opcional)</small>');
  const dica = x.dica ? `<small class="dica">${esc(x.dica)}</small>` : '';
  if (tipo === 'info') return `<p class="sec info">${esc(rot)}</p>`;
  if (tipo === 'termo') return `<details class="termo"><summary>Ler o ${esc(rot)}</summary>${x.map(t => `<p>${esc(t)}</p>`).join('')}</details>`;
  if (tipo === 'ok') return `<label class="aceite"${se}><input type="checkbox" data-rot="${esc(rot)}" ${v === 'Sim' ? 'checked' : ''}><span>${esc(limpaR(rot))}</span></label>`;
  if (tipo === 'op' || tipo === 'sn') { const ops = tipo === 'sn' ? ['Sim', 'Não'] : x; return `<fieldset class="q${tipo === 'sn' ? ' sn' : ''}"${se}><legend>${lab}</legend><div class="opc">${ops.map(o => `<label><input type="radio" name="${id}" value="${esc(o)}" data-rot="${esc(rot)}" ${v === o ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div></fieldset>`; }
  const at = { txt: 'type="text"', tel: 'type="tel" inputmode="tel" autocomplete="tel"', data: 'type="date" min="1920-01-01" max="2026-12-31"', cpf: 'type="text" inputmode="numeric" maxlength="14"', area: '' }[tipo];
  const ent = tipo === 'area' ? `<textarea id="${id}" rows="2" maxlength="1200" data-rot="${esc(rot)}">${esc(v)}</textarea>` : `<input id="${id}" ${at} maxlength="${tipo === 'cpf' ? 14 : 120}" ${x.ac ? `autocomplete="${x.ac}"` : ''} ${x.so ? 'readonly' : ''} data-rot="${esc(rot)}" value="${esc(v)}">`;
  return `<div class="q"${se}><label for="${id}">${lab}</label>${dica}${ent}</div>`;
}
function abreInscricao(id) {
  if (!perfil.token) { pend = { tipo: 'insc', id }; abreEntrada('Entre com o e-mail da sua conta na Zig e o formulário de inscrição abre em seguida.'); return; }
  if (ENCERRADAS.has(id)) { toast('As inscrições desta atividade estão encerradas.'); return; }
  if (!passaporte()) { toast('A inscrição é só para quem tem passaporte: ' + PASSE + '.'); return; }
  const F = FORMS[formDe(id)]; if (!F) return; insc = { id, F }; const R = respostas[id] = respostas[id] || {};
  $('#itit').textContent = F.nome; $('#iresumo').innerHTML = esc(F.resumo) + (TARJA[id] ? `<b class="tarja-f">${TARJA[id]}</b>` : ''); $('#ierro').textContent = '';
  $('#icampos').innerHTML = F.secoes.map((s, k) => `<section class="isec"><h2>${esc(s.t)}</h2>${s.d ? `<p class="sec">${esc(s.d)}</p>` : ''}${s.c.map((c, n) => campo(c, k, n, R)).join('')}</section>`).join('');
  visiveis(); $('#insc').showModal(); $('#insc').scrollTop = 0; $('#itit').focus({ preventScroll: true });
}
function guardaR() {
  if (!insc) return; const R = respostas[insc.id];
  $$('#icampos [data-rot]').forEach(e => { const k = e.dataset.rot; if (e.type === 'radio') { if (e.checked) R[k] = e.value; } else if (e.type === 'checkbox') R[k] = e.checked ? 'Sim' : ''; else R[k] = e.value; });
}
function visiveis() {
  guardaR(); const R = insc ? respostas[insc.id] : {};
  $$('#icampos [data-se]').forEach(e => { const [k, v] = JSON.parse(e.dataset.se); e.hidden = R[k] !== v; });
  $$('#icampos .isec').forEach(s => { const sim = [...s.querySelectorAll('.sn input:checked')].some(x => x.value === 'Sim'); s.querySelectorAll('[data-sesim]').forEach(e => e.hidden = !sim); });
}
$('#icampos').addEventListener('change', visiveis); $('#icampos').addEventListener('input', guardaR);
$('#icampos').addEventListener('input', e => { if (e.target.inputMode === 'numeric' && /CPF/.test(e.target.dataset.rot)) { const d = e.target.value.replace(/\D/g, '').slice(0, 11); e.target.value = d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'); } });
const fechaInsc = () => { guardaR(); $('#insc').close(); };
$('#ifecha').onclick = fechaInsc; $('#insc').addEventListener('cancel', e => { e.preventDefault(); fechaInsc(); });
$('#finsc').onsubmit = async e => {
  e.preventDefault(); guardaR(); const R = respostas[insc.id], pares = [];
  $$('#icampos .q, #icampos .aceite').forEach(b => b.classList.remove('falta'));
  let falta = null;
  insc.F.secoes.forEach((s, k) => s.c.forEach((c, n) => {
    const [tipo, rot] = c; if (['info', 'termo'].includes(tipo)) return;
    const el = $('#icampos').querySelector(`[data-rot="${CSS.escape(rot)}"]`), box = el && el.closest('.q,.aceite');
    if (!box || box.hidden || box.closest('[hidden]')) return;
    let v = (R[rot] || '').trim();
    if (tipo === 'tel' && v && v.replace(/\D/g, '').length < 10) v = '';
    if (tipo === 'data' && v && !(v >= '1920-01-01' && v <= '2026-12-31')) v = '';
    if (tipo === 'cpf' && v && v.replace(/\D/g, '').length !== 11) { box.classList.add('falta'); falta = falta || box; return; }
    if (obrig(rot) && !v) { box.classList.add('falta'); falta = falta || box; return; }
    pares.push([limpaR(rot), tipo === 'data' && v ? v.split('-').reverse().join('/') : v]);
  }));
  if (falta) { const nf = $$('#icampos .falta').length; $('#ierro').textContent = nf === 1 ? 'Falta 1 resposta obrigatória, marcada em vermelho.' : `Faltam ${nf} respostas obrigatórias, marcadas em vermelho. Levamos você até a primeira.`; falta.scrollIntoView({ behavior: 'smooth', block: 'center' }); falta.querySelector('input,textarea')?.focus({ preventScroll: true }); return; }
  pares.push(['Data do aceite', new Date().toLocaleString('pt-BR', { timeZone: 'America/Fortaleza' })]);
  const b = $('#iok'); espera(b, 'Enviando…'); const j = await API('inscricao', { token: perfil.token, atividade: insc.id, respostas: pares }); solta(b);
  if (j.interesses) {
    inter = j.interesses; gravar('maravilha-inter', inter); favs.add(insc.id); gravar('maravilha-favs', [...favs]);
    delete respostas[insc.id]; $('#ierro').textContent = ''; $('#insc').close(); const s = inter[insc.id]; toast(TARJA[insc.id] ? 'Inscrição recebida. ' + TARJA[insc.id] : 'Inscrição enviada' + (s ? `: ${sitTxt(s).toLowerCase()}` : '')); TELA[vista]?.(); return;
  }
  if (j.erro === 'encerrada') { $('#ierro').textContent = 'As inscrições desta atividade estão encerradas.'; return; }
  if (j.erro === 'passaporte') { $('#ierro').textContent = 'A inscrição é só para quem tem passaporte (' + PASSE + ') no próprio nome. Se você tem um pacote em outro e-mail, entre com ele.'; return; }
  if (j.erro === 'sessao') { delete perfil.token; gravar('maravilha-perfil', perfil); $('#insc').close(); abreEntrada('Sua sessão venceu. Entre de novo e as suas respostas continuam aqui.'); return; }
  $('#ierro').textContent = j.erro === 'rede' ? 'Sem internet. Suas respostas continuam aqui; tente de novo com sinal.' : 'Não conseguimos enviar agora. Suas respostas continuam aqui; tente de novo em instantes.';
};

/* Ingresso */
const nomeIng = x => (x.pacote || (x.festa != null ? festas[x.festa].t + ', ' + dm(festas[x.festa].dia.data) : x.outro || 'Ingresso')) + (x.cortesia ? ' (cortesia)' : '');
function telaIngresso() {
  const m = minhasFestas();
  const lista = perfil.ing ? perfil.ing.filter(x => !x.para).map(nomeIng).concat(perfil.ing.filter(x => x.para).map(x => `Para ${x.para}: ${nomeIng(x)}`)) : [compras()];
  $('#dono').innerHTML = perfil.nome ? `<h2>${esc(perfil.nome)}</h2>${lista.map(t => `<p>${esc(t)}</p>`).join('')}${perfil.zig ? '<p class="fonte">Dados da sua conta na Zig</p>' : ''}` : '';
  $('#minhas').innerHTML = perfil.nome ? `<h2>Suas festas</h2>${m.map(k => `<div class="lug"><span>${esc(festas[k].t)}</span><small>${dm(festas[k].dia.data)}, ${festas[k].hi}</small></div>`).join('')}<div class="acoes">${perfil.zig ? (perfil.token ? '' : '<button class="lk" id="bedita">Entrar de novo</button>') : '<button class="lk" id="bedita">Editar nome e ingressos</button><button class="lk" id="bzigin">Entrar com o e-mail da Zig</button>'}<button class="lk" id="bsai">Sair e apagar meus dados</button></div>`
    : '<h2>Deixe o Guide com as suas festas</h2><p class="sec">Entre com o e-mail da sua conta na Zig. O Guide traz o seu nome e os seus ingressos, sem senha.</p><button class="btn b2" id="bedita">Entrar</button>';
}

/* Avisos */
const DEST = { programacao: 'Ver programação', festas: 'Ver festas', agenda: 'Ver minha agenda', ingresso: 'Ver meu ingresso', ajuda: 'Ir para ajuda', mapa: 'Ver mapa' };
function badge() { const k = avisos.filter(a => !lidos.has(a.id)).length, b = $('#badge'); b.hidden = !k; b.textContent = k; try { k ? navigator.setAppBadge?.(k) : navigator.clearAppBadge?.(); } catch {} }
function telaAvisos() {
  avisos.forEach(a => { if (!lidos.has(a.id)) { novos.add(a.id); lidos.add(a.id); } }); gravar('maravilha-lidos', [...lidos]); badge();
  $('#lavisos').innerHTML = avisos.map(a => `<article class="av ${novos.has(a.id) ? 'novo' : ''} ${a.tipo}"><p class="qd">${a.tipo === 'urgente' ? 'Urgente, ' : ''}${rotulo(iso(a.em)).toLowerCase()} às ${hhmm(a.em)}</p><h3>${esc(a.titulo)}</h3><p>${esc(a.texto).replace(/\n/g, '<br>')}</p>${DEST[a.ir] ? `<a class="lk" href="#${a.ir}">${DEST[a.ir]}</a>` : ''}</article>`).join('') || '<p class="vazio">Nenhum aviso por enquanto.</p>';
  $('#navisos').textContent = navigator.onLine === false ? 'Você está sem internet. Estes são os últimos avisos recebidos.' : 'Durante o evento, sai um aviso de manhã sobre o dia e outro no fim da tarde sobre o dia seguinte.';
}
async function buscaAvisos() {
  try {
    const r = await fetch('api/avisos'); if (!r.ok) return; const j = await r.json(); if (!Array.isArray(j.avisos)) return;
    avisos = j.avisos; gravar('maravilha-avisos', avisos); badge();
    if (vista === 'avisos') telaAvisos(); else if (vista === 'hoje') telaHoje();
  } catch {}
}

/* Guia da Taíba */
let gf = 'tudo';
function telaGuia() {
  $('#gfilt').innerHTML = [['tudo', 'Tudo'], ...GUIA.map(g => [g.id, g.nome])].map(([k, n]) => `<button data-gf="${k}" aria-pressed="${k === gf}">${n}</button>`).join('');
  $('#glista').innerHTML = GUIA.filter(g => gf === 'tudo' || g.id === gf).map(g => `<div class="bl"><h2>${esc(g.titulo)}</h2>${g.itens.map(([n, d, ig, q, l]) => `<div class="gl"><h3>${esc(n)}</h3><p>${esc(d)}</p><div><a href="${l ? rota(l) : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((q || n) + ', Taíba, São Gonçalo do Amarante, CE')}" target="_blank" rel="noopener" aria-label="${esc(n)} no mapa">Mapa</a>${ig ? `<a href="https://www.instagram.com/${ig}/" target="_blank" rel="noopener">@${ig}</a>` : ''}</div></div>`).join('')}</div>`).join('');
}

/* Ajuda */
$('#faq').innerHTML = FAQ.map(([p, r]) => `<details class="ln"><summary><span>${p}</span>${seta}</summary><div class="dentro"><p class="sec">${r}</p></div></details>`).join('');
$('#lugares').innerHTML = Object.entries(LUGARES).map(([k, l]) => `<div class="lug"><div>${l[0]}<small>${l[1]}</small></div><a href="${rota(k)}" target="_blank" rel="noopener" aria-label="Rota para ${l[0]}">Ver rota</a></div>`).join('');
{ // mapa ilustrativo a partir das coordenadas reais
  const X = g => 50 + (g + 38.9324598) / .0522752 * 230, Y = l => 40 + (-3.4714616 - l) / .0469449 * 206;
  const P = Object.values(LUGARES).map(l => [X(l[3]), Y(l[2]), l[0]]).sort((a, b) => a[0] - b[0]);
  const costa = 'M10 0 C40 18 66 34 78 62 S100 104 124 118 S176 150 196 178 S262 214 296 232 S340 252 360 256';
  const rot = [[12, 4], [12, 4], [0, 22], [-12, 24], [-10, 26]];
  $('#mapasvg').innerHTML = `<svg viewBox="0 0 360 300" role="img" aria-label="Mapa ilustrativo: da Lagoa do Kite, ao norte, até a arena das festas, no Morro do Chapéu"><rect width="360" height="300" fill="#b5d3de"/><path d="${costa} V300 H0 V0Z" fill="#f9e5cc"/><path d="${costa}" fill="none" stroke="#ea7450" stroke-width="1.6"/><g fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"><path d="M190 40q14-9 28 0t28 0t28 0t28 0"/><path d="M230 70q14-9 28 0t28 0t28 0"/><path d="M256 130q14-9 28 0t28 0"/></g><text x="214" y="104" fill="#264a56" font-size="13" font-family="Comum">Oceano Atlântico</text>${P.map((p, k) => `<circle cx="${p[0]}" cy="${p[1]}" r="5.500" fill="#c7191b"/>`).join('')}<g fill="#264a56" font-size="12.500" font-family="Comum" text-anchor="end">${P.map(p => `<text x="${Math.max(p[0] - 15, 0)}" y="${p[1] + 14}" ${p[0] < 130 ? 'text-anchor="start" ' + `transform="translate(${-Math.max(p[0] - 15, 0) + 10} 12)"` : ''}>${p[2]}</text>`).join('')}</g></svg><p class="nota">Mapa ilustrativo. Para dirigir, use as rotas da lista.</p>`;
}
const pintaAss = () => $('#assuntos').innerHTML = ASSUNTOS.map(a => `<button type="button" data-ass="${a}" aria-pressed="${a === assunto}">${a}</button>`).join('');
const rasc = ler('maravilha-sac', {}); $('#snome').value = rasc.nome || ''; $('#smsg').value = rasc.msg || ''; pintaAss();
const guardaSac = () => gravar('maravilha-sac', { assunto, nome: $('#snome').value, msg: $('#smsg').value });
$('#fsac').addEventListener('input', guardaSac);
function montaSac() {
  const m = $('#smsg').value.trim(); $('#serro').textContent = '';
  if (!assunto) { $('#serro').textContent = 'Escolha um assunto para a gente encaminhar certo.'; return; }
  if (m.length < 5) { $('#serro').textContent = 'Escreva a sua mensagem.'; $('#smsg').focus(); return; }
  const n = $('#snome').value.trim();
  return `Olá! Vim pelo Guide Maravilha.\nAssunto: ${assunto}${n ? '\nNome: ' + n : ''}${perfil.nome ? '\nIngresso: ' + compras() : ''}\n\n${m}`;
}
const abre = u => { const a = document.createElement('a'); a.href = u; if (/^http/.test(u)) { a.target = '_blank'; a.rel = 'noopener'; } document.body.append(a); a.click(); a.remove(); };
$('#fsac').onsubmit = e => { e.preventDefault(); const t = montaSac(); if (t) abre('https://wa.me/5561996602627?text=' + encodeURIComponent(t)); };
$('#smail').onclick = () => { const t = montaSac(); if (t) abre('mailto:contato@reveillonmaravilha.com.br?subject=' + encodeURIComponent('App Maravilha: ' + assunto) + '&body=' + encodeURIComponent(t)); };

/* Navegação: cada endereço leva a uma tela e, se for o caso, a um ponto dela */
const ROTA = { hoje: ['hoje'], inicio: ['hoje'], comece: ['programacao', 'comece'], programacao: ['programacao', 'dias'], festas: ['programacao', 'festas'], noites: ['programacao', 'festas'], agenda: ['programacao', 'agenda'], ingresso: ['ingresso'], avisos: ['avisos'], ajuda: ['ajuda'], info: ['ajuda'], mapa: ['mapa'], guia: ['guia'], vans: ['vans'], atendimento: ['atendimento'], duvidas: ['duvidas'] };
const TELA = { hoje: telaHoje, programacao: telaProg, ingresso: telaIngresso, avisos: telaAvisos, guia: telaGuia, mapa: mapaGeral }, MAE = { guia: 'hoje', mapa: 'ajuda', vans: 'ajuda', atendimento: 'ajuda', duvidas: 'ajuda' };
function mostra(rolar) {
  const r = ROTA[location.hash.slice(1)] || ROTA.hoje, mesma = vista === r[0]; if (vista === 'avisos' && r[0] !== 'avisos') novos.clear();
  vista = r[0]; if (r[1]) vis = r[1]; if (location.hash === '#programacao' && !ler('maravilha-comecou', 0)) vis = 'comece';
  $$('main>section').forEach(s => s.classList.toggle('on', s.id === vista));
  $$('.tabs a').forEach(a => a.hash === '#' + (MAE[vista] || vista) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  TELA[vista]?.();
  if (rolar) { const y = vista === 'programacao' && mesma ? $('.fixo').previousElementSibling.offsetHeight : 0; scrollTo(0, y ? Math.min(scrollY, y) : 0); }
}
const troca = () => document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches ? document.startViewTransition(() => mostra(true)) : mostra(true);
const vai = h => location.hash === '#' + h ? mostra(true) : location.hash = h;
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (a && a.classList.contains('volta') && passos > 0) { e.preventDefault(); history.back(); return; }
  if (a && a.hash === location.hash) { mostra(true); return; }
  const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
  if (s.fav && !logado()) { abreEntrada('Para salvar na sua agenda, entre com o e-mail da sua conta na Zig.'); return; }
  if (s.fav) {
    const on = !favs.has(s.fav); on ? favs.add(s.fav) : favs.delete(s.fav); gravar('maravilha-favs', [...favs]); toast(on ? 'Salvo na sua agenda' : 'Tirado da sua agenda');
    if (vista === 'programacao' && vis === 'agenda') telaProg(); else $$(`[data-fav="${s.fav}"]`).forEach(x => { x.setAttribute('aria-pressed', on); const c = x.querySelector('small'); if (c) c.textContent = on ? 'Na agenda' : 'Salvar'; });
  }
  if (s.vis) { const h = s.vis === 'dias' ? 'programacao' : s.vis; if (h === location.hash.slice(1)) mostra(true); else location.hash = h; }
  if (b.id === 'clima') { const d = $('#cl-d'); d.hidden = !d.hidden; b.setAttribute('aria-expanded', !d.hidden); }
  if (s.festa) { telaProg.abriu = 1; festas.forEach((f, k) => abertos[PC.matches || k === +s.festa ? 'add' : 'delete']('f-' + f.id)); vai('festas'); setTimeout(() => PC.matches ? $('#f' + s.festa + ' summary').focus() : scrollTo(0, $('#f' + s.festa).getBoundingClientRect().top + scrollY - $('.fixo').offsetHeight), 260); }
  if (s.dia) mudaDia(s.dia);
  if (b.id === 'blupa') { const c = $('#cbusca'); c.hidden = !c.hidden; b.setAttribute('aria-expanded', !c.hidden); if (vis !== 'dias') vai('programacao'); if (c.hidden) { busca = $('#busca').value = ''; telaProg(); } else $('#busca').focus(); }
  if (s.gf) { gf = s.gf; telaGuia(); $('#guia [aria-pressed=true]').scrollIntoView({ inline: 'center', block: 'nearest' }); scrollTo(0, 0); }
  if (s.filt) { filtro = s.filt; $$('[data-filt]').forEach(x => x.setAttribute('aria-pressed', x === b)); lista(); }
  if (s.ep) { ras.pac = ras.pac.includes(s.ep) ? ras.pac.filter(x => x !== s.ep) : [...ras.pac, s.ep]; pintaE(); }
  if (s.ef) { const k = +s.ef; ras.av = ras.av.includes(k) ? ras.av.filter(x => x !== k) : [...ras.av, k]; pintaE(); }
  if (b.id === 'bedita') abreEntrada(perfil.zig ? 'Entre de novo com o e-mail da sua conta na Zig.' : '');
  if (b.id === 'bzigin') abreEntrada('Use o e-mail da sua conta na Zig.');
  if (s.aula) queroAula(s.aula, s.quer === '1', b);
  if (b.id === 'bmapa') { const on = $('#pmapa').classList.toggle('on'); b.setAttribute('aria-expanded', on); b.lastChild.textContent = on ? 'Esconder mapa' : 'Ver no mapa'; if (on) mapaDia(); }
  if (s.vai) { const r = $(`#lista .it[data-it="${s.vai}"]`); mDia?.closePopup(); if (r) { abertos.add(s.vai); r.querySelector('details').open = true; r.scrollIntoView({ behavior: 'smooth', block: 'center' }); r.classList.add('pisca'); setTimeout(() => r.classList.remove('pisca'), 1600); } }
  if (s.van) { $$('[data-van]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#van-dia').hidden = s.van !== 'dia'; $('#van-noite').hidden = s.van !== 'noite'; }
  if (b.id === 'esug') { $('#email').value = b.textContent; er(''); pedeCodigo(); }
  if (b.id === 'blimpa') { busca = $('#busca').value = ''; telaProg(); $('#busca').focus(); }
  if (s.insc) abreInscricao(s.insc);
  if (b.id === 'bsai') { if (b.dataset.ok) sair(); else { b.dataset.ok = 1; b.textContent = 'Toque de novo para apagar nome, ingressos e agenda'; } }
  if (s.ass) { assunto = s.ass; guardaSac(); pintaAss(); $('#serro').textContent = ''; }
  if (s.sac) { assunto = s.sac; guardaSac(); pintaAss(); vai('atendimento'); }
});
function mudaDia(d) { dia = d; busca = $('#busca').value = ''; telaProg(); const y = $('.fixo').previousElementSibling.offsetHeight; if (scrollY > y) scrollTo(0, y); }
{ // deslizar para os lados troca o dia
  let x, y; const v = $('#v-dias');
  v.addEventListener('touchstart', e => { const t = e.touches[0]; x = e.target.closest('.filt,input') || t.clientX < 28 || e.touches.length > 1 ? null : t.clientX; y = t.clientY; }, { passive: true });
  v.addEventListener('touchend', e => { if (x == null || busca) return; const t = e.changedTouches[0], dx = t.clientX - x, k = dias.findIndex(d => d.data === dia) + (dx < 0 ? 1 : -1); if (Math.abs(dx) > 64 && Math.abs(t.clientY - y) < 44 && dias[k]) mudaDia(dias[k].data); }, { passive: true });
}
$('#busca').addEventListener('input', e => { busca = e.target.value; $$('[data-dia]').forEach(b => b.setAttribute('aria-pressed', !busca && b.dataset.dia === dia)); lista(); });
$('#busca').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
let passos = 0; addEventListener('hashchange', () => { passos++; troca(); }); mostra(); if (!perfil.nome && !perfil.pulou) abreEntrada(); badge(); buscaAvisos(); buscaClima(); sincroniza(true);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (vista === 'hoje' || vista === 'programacao') TELA[vista](); buscaAvisos(); buscaClima(); sincroniza(); } });
addEventListener('online', () => { buscaAvisos(); buscaClima(); });
setInterval(() => { if (document.hidden) return; if (vista === 'hoje') telaHoje(); }, 6e4); setInterval(() => { if (!document.hidden) { buscaAvisos(); buscaClima(); } }, 3e5);

/* Instalação */
const instalado = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
if (!instalado) $('#instala').hidden = false;
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
