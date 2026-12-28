'use strict';
const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ST={idee:'Idee',geplant:'Geplant',besorgt:'Besorgt',geschenkt:'Geschenkt'}, NEXT={geplant:'besorgt',besorgt:'geschenkt'};
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const RE={super:'Kam super an',ok:'War okay',nein:'Kam nicht so an'};
const PRE=[['Weihnachten','yearly',12,24],['Nikolaus','yearly',12,6],['Valentinstag','yearly',2,14],['Ostern','ostern'],['Muttertag','muttertag'],['Vatertag','vatertag']];
let items=new Map(), loaded=false, install=null, sheet=null, open={}, busy=false, shown=[], sugg=null, toastT;

/* Daten */
const all=k=>[...items.values()].filter(x=>x.kind===k);
const persons=()=>all('person').sort((a,b)=>a.name.localeCompare(b.name,'de'));
const gifts=()=>all('gift');
const uid=()=>'x'+crypto.getRandomValues(new Uint32Array(2)).reduce((s,n)=>s+n.toString(36),'');
const day0=(d=new Date())=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
const easter=y=>{const a=y%19,b=y/100|0,c=y%100,d=b>>2,e=b%4,f=(b+8)/25|0,g=(b-f+1)/3|0,h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114;return new Date(y,(n/31|0)-1,n%31+1)};
const inst=(o,y)=>{
  if(o.rule==='ostern')return easter(y);
  if(o.rule==='vatertag'){const e=easter(y);return new Date(y,e.getMonth(),e.getDate()+39)}
  if(o.rule==='muttertag')return new Date(y,4,14-(new Date(y,4,7).getDay()));
  const [yy,m,d]=o.date.split('-').map(Number);return new Date(o.rule==='once'?yy:y,m-1,d)};
const next=o=>{const y=new Date().getFullYear(),d=inst(o,y);return o.rule==='once'||d>=day0()?d:inst(o,y+1)};
const last=o=>{const y=new Date().getFullYear(),d=inst(o,y);return o.rule==='once'||d<=day0()?d:inst(o,y-1)};
const bday=p=>({id:'geb-'+p.id,name:'Geburtstag',rule:'yearly',date:`2000-${p.bm}-${p.bd}`,personIds:[p.id],person:p,remind:p.remind,remindDone:p.remindDone});
const occasions=()=>[...all('occasion'),...persons().filter(p=>p.bd&&p.bm).map(bday)];
const occ=id=>occasions().find(o=>o.id===id);
const occName=o=>o.person?'Geburtstag von '+o.person.name:o.name;
const days=d=>Math.round((d-day0())/864e5);
const inDays=n=>n===0?'Heute':n===1?'Morgen':n<0?(n===-1?'Gestern':`Vor ${-n} Tagen`):`In ${n} Tagen`;
const eur=n=>new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR',minimumFractionDigits:n%1?2:0,maximumFractionDigits:2}).format(n);
const num=s=>{s=String(s).replace(/[€\s]/g,'');if(!s)return null;if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return /^\d+(\.\d+)?$/.test(s)?Math.round(+s*100)/100:NaN};
const deNum=n=>n==null?'':String(n).replace('.',',');
const cost=g=>g.group&&g.share!=null?g.share:g.price||0;
const names=g=>(g.personIds||[]).map(i=>items.get(i)?.name).filter(Boolean).join(', ');
const strip=({id,...d})=>d;
const errText=e=>e?.name==='QuotaExceededError'?'Der Speicher auf diesem Gerät ist voll.':'Das Speichern hat nicht geklappt. Versuche es noch einmal.';
let db=null;
const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const store=m=>{if(!db)throw new Error('Speicher nicht bereit');return db.transaction('eintraege',m).objectStore('eintraege')};
const put=async o=>{await req(store('readwrite').put(o));items.set(o.id,o);planSync()};
const del=async id=>{await req(store('readwrite').delete(id));items.delete(id);planSync()};
const reload=async()=>{items=new Map((await req(store('readonly').getAll())).map(x=>[x.id,x]))};
const toast=(msg,undo,label='Rückgängig')=>{clearTimeout(toastT);const t=$('toast');t.replaceChildren(msg);if(undo){const b=document.createElement('button');b.textContent=label;b.onclick=async()=>{t.hidden=true;try{await undo();render()}catch(e){toast(errText(e))}};t.append(b)}t.hidden=false;toastT=setTimeout(()=>t.hidden=true,7000)};

/* Erinnerungen */
const LEAD=[[0,'Am selben Tag'],[1,'1 Tag'],[3,'3 Tage'],[7,'1 Woche'],[14,'2 Wochen'],[21,'3 Wochen'],[30,'1 Monat'],[60,'2 Monate']];
const leadText=n=>n===0?'am selben Tag':(LEAD.find(l=>l[0]===n)?.[1]||n+' Tage')+' vorher';
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const waiting=(o,y)=>(o.personIds||[]).filter(id=>items.has(id)&&!gifts().some(g=>g.occasionId===o.id&&g.year===y&&g.personIds?.includes(id)&&['besorgt','geschenkt'].includes(g.status)));
const due=o=>{const d=next(o),n=days(d),l=(o.remind||[]).filter(r=>r>=n);if(n<0||!l.length)return;const key=iso(d)+'/'+Math.min(...l),w=waiting(o,d.getFullYear());if(o.remindDone===key||(o.personIds?.length&&!w.length))return;return{o,n,key,w}};
// Fertige Terminliste. Der Service Worker (sw.js) liest sie für Mitteilungen, der Kalenderexport nutzt sie auch.
const planList=()=>{const Y=new Date().getFullYear(),l=[];for(const o of occasions())for(const y of o.rule==='once'?[inst(o).getFullYear()]:[Y,Y+1,Y+2]){const d=inst(o,y);if(y<Y)continue;for(const t of o.remind||[]){const nm=a=>a.map(i=>items.get(i)?.name).filter(Boolean);l.push({am:iso(new Date(d.getFullYear(),d.getMonth(),d.getDate()-t)),anlass:occName(o),datum:iso(d),offen:nm(waiting(o,y)),personen:nm(o.personIds||[]),tage:t,id:o.id})}}return l.sort((a,b)=>a.am<b.am?-1:a.am>b.am?1:a.anlass.localeCompare(b.anlass))};
let planT,planBusy=false;
const planSync=()=>{clearTimeout(planT);planT=setTimeout(async()=>{if(!loaded||planBusy)return;const l=planList();if(JSON.stringify(l)===JSON.stringify(items.get('erinnerungen')?.liste||[]))return;planBusy=true;try{await put({id:'erinnerungen',kind:'plan',liste:l})}catch(e){console.warn(e)}finally{planBusy=false}},300)};
const remFields=(l=[])=>`<div class="f"><span>Wann erinnern?</span>${chips('checkbox','r',LEAD.map(([n,t])=>[String(n),n?t+' vorher':t]),l.map(String))}<input id="f-rown" style="margin-top:8px" inputmode="numeric" autocomplete="off" value="${esc(l.filter(n=>!LEAD.some(x=>x[0]===n)).join(', '))}" placeholder="Eigene Tage vorher, z. B. 10, 45" aria-label="Eigene Abstände in Tagen vorher"></div>`;
const readRem=()=>{const own=val('f-rown').split(/[,;\s]+/).filter(Boolean);if(own.some(v=>!/^\d+$/.test(v)||+v>330)){fail('Eigene Erinnerungen bitte als Tage von 0 bis 330 eingeben, getrennt durch Kommas.');throw 0}return [...new Set([...picked('r'),...own].map(Number))].sort((a,b)=>b-a)};

/* Ansichten */
const meta=(g,who)=>[who&&esc(names(g)),g.price!=null&&eur(g.price),g.group?'Gruppengeschenk'+(g.partners?' mit '+esc(g.partners):'')+(g.share!=null?`, mein Anteil ${eur(g.share)}`:''):'Einzelgeschenk',g.occName&&esc(g.occName)+(g.status!=='idee'&&g.year?' '+g.year:''),!g.occName&&g.status!=='idee'&&g.year,g.reaction&&RE[g.reaction]].filter(Boolean).join(' · ');
const giftRow=(g,who)=>{const n=NEXT[g.status];return `<div class="gift"><button data-do="gift" data-id="${esc(g.id)}"><strong>${esc(g.title)}</strong><span class="small soft">${meta(g,who)}</span> <span class="pill ${esc(g.status)}">${ST[g.status]||''}</span></button>${g.status==='idee'?`<button class="txt" data-do="plan" data-id="${esc(g.id)}">Einplanen</button>`:n?`<button class="txt" data-do="step" data-id="${esc(g.id)}">Ist ${ST[n].toLowerCase()}</button>`:''}</div>`};
const missed=()=>gifts().filter(g=>{if(!NEXT[g.status]||!g.occasionId)return;const o=occ(g.occasionId);return o&&inst(o,g.year)<day0()});

function viewOccs(){
  const list=occasions().map(o=>({o,d:next(o)})), up=list.filter(x=>x.d>=day0()).sort((a,b)=>a.d-b.d), past=list.filter(x=>x.d<day0()).sort((a,b)=>b.d-a.d);
  const f=up[0], m=missed();
  if(loaded)$('tag').innerHTML=f?`<p class="soft">Als Nächstes</p><b>${inDays(days(f.d))}</b><h1>${esc(occName(f.o))}</h1>`:persons().length?`<h1>Welcher Anlass kommt als Nächstes?</h1><p class="soft" style="margin:8px 0 12px">Leg zum Beispiel Weihnachten an oder trag Geburtstage bei den Personen ein.</p><button class="main" data-do="occasion">Anlass anlegen</button>`:`<h1>Für wen suchst du Geschenke?</h1><p class="soft" style="margin:8px 0 12px">Mit Geburtstag erscheint die Person gleich hier in der Übersicht.</p><button class="main" data-do="person">Erste Person anlegen</button>`;
  const du=occasions().map(due).filter(Boolean).sort((a,b)=>a.n-b.n);
  $('offen').innerHTML=(du.length?`<div class="box"><h3>Zeit für Geschenke</h3>${du.map(x=>`<div class="gift"><div><strong>${esc(occName(x.o))}</strong><span class="small soft">${inDays(x.n)}${x.w.length?' · noch offen: '+esc(x.w.map(i=>items.get(i).name).join(', ')):''}</span></div><button class="txt" data-do="seen" data-o="${esc(x.o.id)}" data-k="${x.key}">Ausblenden</button></div>`).join('')}</div>`:'')+(m.length?`<div class="box"><h3>Schon überreicht?</h3><p class="small soft">Der Anlass ist vorbei. Abgehakt wandern die Geschenke in den Verlauf.</p>${m.map(g=>giftRow({...g,status:'besorgt'},true)).join('')}${m.length>1?'<button class="main" style="margin-top:10px" data-do="given">Alle als geschenkt markieren</button>':''}</div>`:'');
  $('occs').innerHTML=[...up,...past].map(({o,d},i)=>{
    const y=d.getFullYear(), gs=gifts().filter(g=>g.occasionId===o.id&&g.year===y&&g.status!=='idee');
    const ids=[...new Set([...(o.personIds||[]),...gs.flatMap(g=>g.personIds||[])])].filter(id=>items.has(id));
    const ok=ids.filter(id=>gs.some(g=>g.personIds.includes(id)&&g.status!=='geplant')).length, s=gs.reduce((a,g)=>a+cost(g),0);
    const age=o.person?.by?`wird ${y-o.person.by}`:'';
    return `<details ${open[o.id]??(i===0&&up.length)?'open':''} data-occ="${esc(o.id)}"><summary><div class="day"><b>${d.getDate()}</b>${MON[d.getMonth()].slice(0,3)}</div><div><h3>${esc(occName(o))}</h3><p class="small soft">${[inDays(days(d)),age,s&&eur(s)+(o.budget?' von '+eur(o.budget):''),!s&&o.budget&&'Budget '+eur(o.budget)].filter(Boolean).join(' · ')}</p></div><span class="cnt small">${ids.length?`${ok} von ${ids.length} besorgt`:''}</span></summary>
    ${ids.map(id=>{const own=gs.filter(g=>g.personIds.includes(id));return `<div class="per"><div class="head"><button class="txt" style="color:inherit" data-do="open" data-id="${esc(id)}">${esc(items.get(id).name)}</button><button class="txt" data-do="gift" data-p="${esc(id)}" data-o="${esc(o.id)}">Geschenk planen</button></div>${own.map(g=>giftRow(g)).join('')||'<p class="small soft">Noch nichts geplant</p>'}</div>`}).join('')||'<p class="empty">Noch keine Personen zugeordnet.</p>'}
    <button class="txt" data-do="remind" data-o="${esc(o.id)}">${o.remind?.length?'Erinnerung: '+o.remind.map(leadText).join(', '):'Erinnerung einstellen'}</button><br>${o.person?'':`<button class="txt" data-do="occasion" data-id="${esc(o.id)}">Anlass bearbeiten</button>`}</details>`}).join('')||(loaded?'<p class="empty">Hier stehen deine Anlässe nach Datum sortiert, mit allen Beschenkten und dem Stand der Dinge.</p>'+(items.size?'':'<button class="sec" data-do="backup">Sicherung einlesen</button>'):'');
}
function viewPersons(){
  const q=$('q-person').value.toLowerCase().trim(), l=persons().filter(p=>`${p.name} ${p.relation||''} ${p.likes||''}`.toLowerCase().includes(q));
  $('persons').innerHTML=l.map(p=>{const g=gifts().filter(g=>g.personIds?.includes(p.id)),i=g.filter(x=>x.status==='idee').length,v=g.filter(x=>x.status==='geschenkt').length;return `<button class="pers" data-do="open" data-id="${esc(p.id)}"><span class="ini">${esc([...p.name][0]?.toUpperCase())}</span><span><strong>${esc(p.name)}</strong><br><span class="small soft">${[esc(p.relation),p.bd&&`${+p.bd}. ${MON[p.bm-1]}`,`${i} ${i===1?'Idee':'Ideen'}`,`${v} geschenkt`].filter(Boolean).join(' · ')}</span></span></button>`}).join('')||(loaded?`<p class="empty">${q?'Niemand gefunden.':'Noch keine Personen angelegt.'}</p>`:'<p class="empty">Wird geladen.</p>');
}
function viewPerson(id){
  const p=items.get(id); if(!p){$('detail').innerHTML=`<p class="empty">${loaded?'Diese Person gibt es nicht mehr.':'Wird geladen.'}</p><a class="txt" href="#personen">Zu allen Personen</a>`;return}
  const g=gifts().filter(g=>g.personIds?.includes(id)), by=s=>g.filter(x=>s.includes(x.status)), old=by(['geschenkt']).sort((a,b)=>b.year-a.year), ideas=by(['idee']), plan=by(['geplant','besorgt']);
  $('detail').innerHTML=`<a class="txt" href="#personen">Alle Personen</a><div class="head" style="margin-top:10px"><h1>${esc(p.name)}</h1><button class="sec" data-do="person" data-id="${esc(id)}">Bearbeiten</button></div>
  <p class="soft">${[esc(p.relation),p.bd&&`Geburtstag am ${+p.bd}. ${MON[p.bm-1]}${p.by?' '+p.by:''}`,p.budget!=null&&`Budget ${eur(p.budget)}`].filter(Boolean).join(' · ')}</p>
  ${p.likes?`<p class="likes">${esc(p.likes)}</p>`:'<p class="soft small" style="margin-top:8px">Noch keine Interessen notiert. Damit werden Vorschläge deutlich passender.</p>'}
  <div class="block"><div class="head"><h2>Ideen</h2><button class="txt" data-do="gift" data-p="${esc(id)}" data-s="idee">Idee notieren</button></div>${ideas.map(x=>giftRow(x)).join('')||'<p class="soft">Noch keine Ideen notiert.</p>'}
  <button class="main" style="margin-top:14px" data-do="suggest" data-id="${esc(id)}">Vorschläge holen</button></div>
  <div class="block"><div class="head"><h2>In Planung</h2><button class="txt" data-do="gift" data-p="${esc(id)}">Geschenk planen</button></div>${plan.map(x=>giftRow(x)).join('')||'<p class="soft">Gerade nichts geplant.</p>'}</div>
  <div class="block"><div class="head"><h2>Schon geschenkt</h2><button class="txt" data-do="gift" data-p="${esc(id)}" data-s="geschenkt">Nachtragen</button></div>${old.map(x=>giftRow(x)).join('')||'<p class="soft">Trag frühere Geschenke nach, dann verschenkst du nichts doppelt.</p>'}</div>`;
}
function viewGifts(){
  const years=[...new Set(gifts().filter(g=>g.status!=='idee').map(g=>g.year).filter(Boolean))].sort((a,b)=>b-a), y=$('q-year'), cur=y.value;
  y.innerHTML='<option value="">Alle Jahre</option>'+years.map(v=>`<option>${esc(v)}</option>`).join(''); y.value=years.includes(+cur)?cur:'';
  const q=$('q-gift').value.toLowerCase().trim(), s=$('q-status').value, ord=Object.keys(ST);
  const l=gifts().filter(g=>(!s||g.status===s)&&(!y.value||g.status!=='idee'&&g.year===+y.value)&&`${g.title} ${names(g)} ${g.occName||''} ${g.note||''}`.toLowerCase().includes(q)).sort((a,b)=>ord.indexOf(a.status)-ord.indexOf(b.status)||(b.year||0)-(a.year||0)||a.title.localeCompare(b.title,'de'));
  const c=l.filter(g=>g.status!=='idee');
  $('sum').innerHTML=l.length?`<strong style="font:700 30px Gabarito,sans-serif;color:var(--berry)">${eur(c.reduce((a,g)=>a+cost(g),0))}</strong> <span class="soft">eigene Ausgaben für ${c.length} ${c.length===1?'Geschenk':'Geschenke'}, Ideen nicht mitgezählt</span>`:'';
  $('gifts').innerHTML=l.map(g=>giftRow(g,true)).join('')||(loaded?`<p class="empty">${gifts().length?'Dazu passt kein Geschenk.':'Noch keine Geschenke eingetragen.'}</p>`:'<p class="empty">Wird geladen.</p>');
}
const route=()=>{const h=location.hash.slice(1);return h.startsWith('person-')?['person',h.slice(7)]:[['personen','geschenke'].includes(h)?h:'anlaesse']};
function render(){
  const [v,id]=route();
  for(const s of ['anlaesse','personen','person','geschenke'])$('v-'+s).hidden=s!==v;
  document.querySelectorAll('nav a').forEach(a=>{const on=a.hash==='#'+(v==='person'?'personen':v);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  ({anlaesse:viewOccs,personen:viewPersons,person:()=>viewPerson(id),geschenke:viewGifts})[v]();
}

/* Formulare */
const fld=(id,l,h)=>`<div class="f"><label for="${id}">${l}</label>${h}</div>`;
const inp=(id,l,v,x='')=>fld(id,l,`<input id="${id}" value="${esc(v)}" autocomplete="off" ${x}>`);
const chips=(type,name,list,sel)=>`<div class="chips">${list.map(([v,l])=>`<label><input type="${type}" name="${name}" id="${name}-${esc(v)}" value="${esc(v)}" ${sel.includes(v)?'checked':''}><span>${esc(l)}</span></label>`).join('')}</div>`;
const shell=(t,body,delTxt)=>`<form novalidate><div class="head"><h2>${t}</h2><button type="button" class="txt" data-do="close">Abbrechen</button></div>${body}<p class="err" id="f-err" role="alert" hidden></p><div class="act">${delTxt?`<button type="button" class="txt" data-do="delete">${delTxt}</button>`:'<span></span>'}<button class="main" id="f-save">Speichern</button></div></form>`;
const picked=n=>[...$('sheet').querySelectorAll(`input[name="${n}"]:checked`)].map(e=>e.value);
const val=i=>$(i).value.trim();
const FORMS={
  person(a,x){const p=x||{};return shell(x?'Person bearbeiten':'Neue Person',
    inp('f-name','Name',p.name,'maxlength="80"')+inp('f-rel','Beziehung',p.relation,'placeholder="z. B. Schwester, Kollege" maxlength="80"')+
    `<div class="f"><span>Geburtstag</span><div class="three"><select id="f-bd" aria-label="Tag"><option value="">Tag</option>${Array.from({length:31},(_,i)=>`<option ${p.bd==i+1?'selected':''}>${i+1}</option>`).join('')}</select><select id="f-bm" aria-label="Monat"><option value="">Monat</option>${MON.map((m,i)=>`<option value="${i+1}" ${p.bm==i+1?'selected':''}>${m}</option>`).join('')}</select><input id="f-by" inputmode="numeric" maxlength="4" placeholder="Jahr" aria-label="Geburtsjahr, freiwillig" value="${esc(p.by)}"></div></div>`+
    fld('f-likes','Interessen, Größen, Wünsche',`<textarea id="f-likes" rows="4" maxlength="2000" placeholder="z. B. liest Krimis, wandert gern, keine Schokolade">${esc(p.likes)}</textarea>`)+inp('f-budget','Übliches Budget in Euro',deNum(p.budget),'inputmode="decimal"')+`<div id="w-rem">${remFields(x?p.remind:[21])}</div>`,x&&'Person löschen')},
  occasion(a,x){const o=x||{rule:'yearly',personIds:[]};return shell(x?'Anlass bearbeiten':'Neuer Anlass',
    (x?'':`<div class="chips">${PRE.map((p,i)=>`<button type="button" class="sec" data-do="preset" data-i="${i}">${p[0]}</button>`).join('')}</div>`)+
    inp('f-name','Bezeichnung',o.name,'maxlength="80"')+
    fld('f-rule','Wann?',`<select id="f-rule">${[['yearly','Jedes Jahr am gleichen Tag'],['once','Einmalig'],['ostern','Ostersonntag'],['muttertag','Muttertag'],['vatertag','Vatertag (Christi Himmelfahrt)']].map(([v,l])=>`<option value="${v}" ${o.rule===v?'selected':''}>${l}</option>`).join('')}</select>`)+
    `<div id="w-date">${inp('f-date','Datum',o.date,'type="date"')}</div>`+
    `<div class="f"><span>Wer wird beschenkt?</span>${persons().length?chips('checkbox','p',persons().map(p=>[p.id,p.name]),o.personIds||[]):'<p class="soft">Noch keine Personen angelegt. Du kannst sie später zuordnen.</p>'}</div>`+inp('f-budget','Gesamtbudget in Euro',deNum(o.budget),'inputmode="decimal"')+remFields(x?o.remind:[21]),x&&'Anlass löschen')},
  gift(a,x){const g=x||{personIds:a.p?[a.p]:[],occasionId:a.o||'',status:a.s||'geplant'}, st=a.plan?'geplant':g.status;
    return shell(x?'Geschenk bearbeiten':st==='idee'?'Neue Idee':'Neues Geschenk',
    inp('f-title','Was?',g.title,'maxlength="160"')+'<p class="err small" id="f-dup" hidden></p>'+
    `<div class="f"><span>Für wen?</span>${chips('checkbox','p',persons().map(p=>[p.id,p.name]),g.personIds)}<input id="f-newp" style="margin-top:8px" maxlength="80" placeholder="Neue Person eintippen" aria-label="Neue Person" autocomplete="off"></div>`+
    `<div class="f"><span>Status</span>${chips('radio','s',Object.entries(ST),[st])}</div>`+
    `<div class="two">${fld('f-occ','Anlass','<select id="f-occ"></select>')}<div id="w-year">${inp('f-year','Jahr',g.year,'inputmode="numeric" maxlength="4"')}</div></div><p class="small soft" id="f-occh" role="status" hidden></p>`+
    `<div class="f"><span>Einzel oder Gruppe?</span>${chips('radio','g',[['0','Einzelgeschenk'],['1','Gruppengeschenk']],[g.group?'1':'0'])}</div>`+
    `<div class="two">${inp('f-price','Preis in Euro',deNum(g.price),'inputmode="decimal"')}<div id="w-share">${inp('f-share','Mein Anteil',deNum(g.share),'inputmode="decimal" placeholder="sonst voller Preis"')}</div></div>`+
    `<div id="w-with">${inp('f-with','Wer schenkt mit?',g.partners,'maxlength="200"')}</div>`+
    inp('f-link','Link',g.link,'type="url" inputmode="url" placeholder="https://"')+(/^https:\/\//.test(g.link||'')?`<a class="txt" href="${esc(g.link)}" target="_blank" rel="noopener">Link öffnen</a>`:'')+
    fld('f-note','Notiz',`<textarea id="f-note" rows="2" maxlength="1000">${esc(g.note)}</textarea>`)+
    `<div id="w-re">${fld('f-re','Wie kam es an?',`<select id="f-re"><option value="">Keine Angabe</option>${Object.entries(RE).map(([v,l])=>`<option value="${v}" ${g.reaction===v?'selected':''}>${l}</option>`).join('')}</select>`)}</div>`,x&&'Löschen')},
  remind(a){const o=occ(a.o);return shell('Erinnerung',`<p>${esc(occName(o))} · ${inDays(days(next(o)))}</p>${remFields(o.remind)}<p class="small soft">Du kannst mehrere Zeitpunkte wählen. Ist für alle etwas besorgt, entfällt die Erinnerung. Mitteilungen und Kalender richtest du unter Geschenke, Einstellungen ein.</p>`)},
  suggest(a){const p=items.get(a.id);const up=occasions().filter(o=>(o.personIds||[]).includes(p.id));return `<form novalidate><div class="head"><h2>Vorschläge für ${esc(p.name)}</h2><button type="button" class="txt" data-do="close">Schließen</button></div>
    ${fld('f-occ','Anlass',`<select id="f-occ"><option value="">Egal</option>${up.map(o=>`<option>${esc(o.name)}</option>`).join('')}</select>`)}
    <div class="two">${inp('f-price','Höchstens, in Euro',deNum(p.budget),'inputmode="decimal"')}${fld('f-kind','Art',`<select id="f-kind"><option value="">Egal</option><option>Einzelgeschenk</option><option>Gruppengeschenk</option></select>`)}</div>
    ${inp('f-wish','Besondere Wünsche',a.wish,'maxlength="300" placeholder="z. B. etwas Selbstgemachtes"')}
    <p class="err" id="f-err" role="alert" hidden></p><div class="act"><button class="main" id="f-save">Vorschläge holen</button><button type="button" class="sec" data-do="ask">Frage an eine KI senden</button></div>
    <p class="small soft">Vorschläge kommen aus der eingebauten Sammlung und funktionieren offline. „Frage an eine KI senden“ gibt Interessen, Alter und bisherige Geschenke als fertigen Text an eine App deiner Wahl, ohne den Namen aus dem Namensfeld.</p><div id="ideas" aria-live="polite"></div></form>`},
  backup(){return `<div id="sug"><div class="head"><h2>Einstellungen</h2><button class="txt" data-do="close">Schließen</button></div>
    ${install?'<div><button class="main" data-do="install">App installieren</button></div>':''}
    <h3>Erinnerungen aufs Handy</h3><p class="small soft">Der Kalender ist der zuverlässige Weg: Jede Erinnerung der nächsten zwei Jahre wird ein Termin um 9 Uhr. Lässt sich die Datei am Handy nicht öffnen, importiere sie am Computer unter calendar.google.com. Spätere Änderungen übernimmst du mit einer neuen Datei, überholte Termine löschst du im Kalender selbst.</p><div class="row"><button class="sec" data-do="ics">Kalenderdatei erstellen</button></div>
    <p class="small soft">Mitteilungen gehen nur mit installierter App in Chrome auf Android. Wann im Hintergrund geprüft wird, entscheidet Android, sie können also später kommen oder ausbleiben.</p><div class="row"><button class="sec" data-do="push">Mitteilungen einschalten</button></div>
    <h3>Daten sichern</h3><p class="small soft">Alles liegt nur auf diesem Gerät. Löschst du die Browserdaten oder wechselst das Handy, hilft nur eine Sicherung.</p><div class="row"><button class="sec" data-do="export">Sicherung speichern</button><button class="sec" data-do="copy">Als Text kopieren</button></div>
    <h3>Sicherung einlesen</h3>${fld('f-file','Datei','<input type="file" id="f-file" accept=".json,application/json">')}${fld('f-paste','Oder Text einfügen','<textarea id="f-paste" rows="3"></textarea>')}<div class="row"><button class="sec" data-do="paste">Text einlesen</button></div><p class="small soft">Vorhandene Einträge bleiben. Gleiche Einträge werden durch den Stand der Sicherung ersetzt.</p><p class="err" id="f-err" role="alert" hidden></p></div>`}
};
let yearTouched=false;
function openSheet(type,a={}){
  const x=type!=='suggest'&&type!=='backup'&&a.id?items.get(a.id):null; if(a.id&&!items.get(a.id)||type==='remind'&&!occ(a.o))return;
  sheet={type,a,x,id:x?.id||a.newId||uid(),sure:false}; sheet.a.newId=sheet.id; yearTouched=!!x&&!a.plan&&x.status!=='idee'; shown=[]; sugg=null;
  $('sheet').innerHTML=FORMS[type](a,x); sync(); if(!$('sheet').open)$('sheet').showModal(); $('sheet').scrollTop=0;
  if(!x)$('sheet').querySelector('#f-title,#f-name')?.focus();
}
function closeSheet(){sheet=null;if($('sheet').open)$('sheet').close();$('sheet').innerHTML=''}
function fillOcc(){ // nur Anlässe der gewählten Empfänger
  const el=$('f-occ'),{a,x}=sheet,first=!el.options.length,ps=picked('p'),np=val('f-newp'),hint=$('f-occh');
  if(el.value==='+'){a.more=true;el.value=''}
  let cur=first?(x?x.occasionId:a.o)||'':el.value;
  const mine=o=>(o.personIds||[]).some(i=>ps.includes(i)), any=ps.length||np, list=occasions();
  const show=list.filter(o=>!any||mine(o)||(a.more&&!o.person)||(x&&o.id===x.occasionId)), more=any&&!a.more&&list.some(o=>!o.person&&!show.includes(o));
  const os=show.map(o=>[o.id,occName(o)]); if(x?.occasionId&&!list.some(o=>o.id===x.occasionId))os.push([x.occasionId,(x.occName||'Anlass')+' (gelöscht)']);
  const html='<option value="">Ohne Anlass</option>'+os.map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join('')+(more?'<option value="+">Anderen Anlass zuordnen</option>':'');
  if(el._h!==html){el._h=html;const lost=cur&&!os.some(o=>o[0]===cur)?occ(cur):null;el.innerHTML=html;el.value=lost?'':cur;if(lost)yearTouched=false;
    hint.textContent=lost?`„${occName(lost)}“ ist dieser Auswahl nicht zugeordnet.`:a.more&&any?'Wähle jetzt den Anlass. Beim Speichern wird er den Beschenkten zugeordnet.':'';hint.hidden=!hint.textContent}
}
function sync(){ // blendet abhängige Felder ein und aus
  if(sheet?.type==='occasion')$('w-date').hidden=!['yearly','once'].includes($('f-rule').value);
  if(sheet?.type==='person')$('w-rem').hidden=!($('f-bd').value&&$('f-bm').value);
  if(sheet?.type!=='gift')return;
  fillOcc();
  const s=picked('s')[0], gr=picked('g')[0]==='1';
  $('w-year').hidden=s==='idee';$('w-share').hidden=$('w-with').hidden=!gr;$('w-re').hidden=s!=='geschenkt';
  if(!yearTouched){const o=occ($('f-occ').value);$('f-year').value=(o?(s==='geschenkt'?last(o):next(o)):new Date()).getFullYear()}
  const t=val('f-title').toLowerCase(), ps=picked('p'), w=t.split(/[^\p{L}\d]+/u).filter(w=>w.length>3);
  const d=t.length>3&&gifts().find(g=>g.id!==sheet.id&&g.status==='geschenkt'&&g.personIds?.some(i=>ps.includes(i))&&(g.title.toLowerCase()===t||w.length&&w.every(k=>g.title.toLowerCase().includes(k))));
  $('f-dup').hidden=!d; if(d)$('f-dup').textContent=`Ähnliches gab es schon: ${d.title}${d.year?' ('+d.year+')':''}`;
}
const fail=m=>{const e=$('f-err');if(e){e.textContent=m;e.hidden=!m;if(m)e.scrollIntoView({block:'nearest'})}return null};
const money=(i,l)=>{const n=num(val(i));if(Number.isNaN(n)){fail(`Bitte prüfe „${l}“, dort steht keine gültige Zahl.`);throw 0}return n};
function collect(){
  if(sheet.type==='remind'){const o=occ(sheet.a.o);if(!o)return fail('Diesen Anlass gibt es nicht mehr.');return {...items.get(o.person?o.person.id:o.id),remind:readRem(),remindDone:''}}
  const base={...(sheet.x||{}),id:sheet.id,kind:sheet.type,created:sheet.x?.created||Date.now()};
  if(sheet.type==='person'){
    const n=val('f-name'),d=$('f-bd').value,m=$('f-bm').value,y=val('f-by'); if(!n)return fail('Bitte gib einen Namen ein.');
    if(!!d!==!!m)return fail('Beim Geburtstag fehlt noch Tag oder Monat.'); if(y&&!d)return fail('Zum Geburtsjahr fehlen Tag und Monat.');
    if(d&&+d>new Date(2000,+m,0).getDate())return fail('Diesen Tag gibt es in dem Monat nicht.');
    if(y&&!(+y>1900&&+y<=new Date().getFullYear()))return fail('Bitte gib das Geburtsjahr vierstellig ein.');
    return {...base,name:n,relation:val('f-rel'),bd:d?+d:null,bm:m?+m:null,by:y?+y:null,likes:val('f-likes'),budget:money('f-budget','Übliches Budget'),remind:readRem()}}
  if(sheet.type==='occasion'){
    const n=val('f-name'),r=$('f-rule').value,d=$('f-date').value; if(!n)return fail('Bitte gib dem Anlass einen Namen.'); if(['yearly','once'].includes(r)&&!d)return fail('Bitte wähle ein Datum.');
    return {...base,name:n,rule:r,date:d,personIds:picked('p'),budget:money('f-budget','Gesamtbudget'),remind:readRem()}}
  const t=val('f-title'),ps=picked('p'),s=picked('s')[0],gr=picked('g')[0]==='1',oid=$('f-occ').value,o=occ(oid),y=+val('f-year'),np=val('f-newp'); let l=val('f-link');
  if(!t)return fail('Bitte gib ein, was du schenkst.'); if(!ps.length&&!np)return fail('Bitte wähle, für wen das Geschenk ist.');
  if(s!=='idee'&&!(y>1950&&y<2200))return fail('Bitte gib das Jahr vierstellig ein.'); if(l&&!/^https?:\/\//.test(l))l='https://'+l;
  return {...base,title:t,personIds:ps,status:s,occasionId:oid,occName:o?o.name:oid?sheet.x?.occName||'':'',year:s==='idee'?null:o?.rule==='once'?inst(o).getFullYear():y,group:gr,price:money('f-price','Preis'),share:gr?money('f-share','Mein Anteil'):null,partners:gr?val('f-with'):'',link:l,note:val('f-note'),reaction:s==='geschenkt'?$('f-re').value:''}
}
async function save(){
  if(busy)return; fail(''); let o; try{o=collect()}catch(e){if(e===0)return;throw e} if(!o)return;
  const cur=sheet, b=$('f-save'); busy=true;b.disabled=true;b.textContent='Speichert…';
  try{
    if(o.kind==='gift'){const np=val('f-newp');if(np){let p=persons().find(p=>p.name.toLowerCase()===np.toLowerCase());if(!p){p={id:cur.pid??=uid(),kind:'person',name:np,relation:'',bd:null,bm:null,by:null,likes:'',budget:null,created:Date.now()};await put(p)}if(!o.personIds.includes(p.id))o.personIds.push(p.id)}}
    await put(o);
    if(o.kind==='gift'&&cur.a.more){const oc=items.get(o.occasionId),neu=oc&&o.personIds.filter(i=>!oc.personIds?.includes(i));if(neu?.length)await put({...oc,personIds:[...(oc.personIds||[]),...neu]})}
    if(sheet===cur)closeSheet(); toast('Gespeichert'); render();
  }catch(e){if(sheet===cur){fail(errText(e));b.disabled=false;b.textContent='Speichern'}else toast(errText(e))}finally{busy=false}
}
async function remove(btn){
  const x=sheet.x; let gone=[x], changed=[];
  if(x.kind==='person'){const g=gifts().filter(g=>g.personIds?.includes(x.id));gone.push(...g.filter(g=>g.personIds.length===1));changed=[...g.filter(g=>g.personIds.length>1),...all('occasion').filter(o=>o.personIds?.includes(x.id))];
    if(!sheet.sure){sheet.sure=true;btn.textContent=gone.length>1?`Wirklich löschen? Auch ${gone.length-1} ${gone.length===2?'Geschenk':'Geschenke'}`:'Wirklich löschen?';return}}
  btn.disabled=true;
  try{for(const c of changed)await put({...c,personIds:c.personIds.filter(i=>i!==x.id)});for(const g of gone.slice().reverse())await del(g.id);
    closeSheet();if(x.kind==='person')location.hash='personen';render();toast('Gelöscht',async()=>{for(const o of [...gone,...changed])await put(o)})}
  catch(e){btn.disabled=false;fail(errText(e))}
}
const patch=async(list,ch,msg)=>{try{for(const g of list)await put({...g,...ch});render();toast(msg,async()=>{for(const g of list)await put(g)})}catch(e){render();toast(errText(e))}};

/* Vorschläge: Ideensammlung und Auswahl stehen in ideen.js */
const wishes=()=>{
  const p=items.get(sheet.a.id), g=gifts().filter(g=>g.personIds?.includes(p.id)), now=new Date();
  return{p,g,max:money('f-price','Höchstens'),art:$('f-kind').value,occ:$('f-occ').value,wish:val('f-wish'),age:p.by?now.getFullYear()-p.by-(new Date(now.getFullYear(),p.bm-1,p.bd)>now?1:0):null}};
function suggest(){
  fail(''); let q; try{q=wishes()}catch{return}
  const t=f=>q.g.filter(f).map(x=>x.title).join(' ');
  const find=()=>findeIdeen({text:`${q.p.likes||''}. ${q.wish}`,beliebt:t(x=>x.reaction==='super'),unbeliebt:t(x=>x.reaction==='nein'),alter:q.age,max:q.max,art:q.art,ausschluss:[...q.g.map(x=>x.title),...shown]});
  sugg=find(); if(!sugg.length&&shown.length){shown=[];sugg=find()}
  if(!sugg.length){$('ideas').innerHTML='';return fail('Dazu habe ich nichts Passendes. Erhöhe den Preis oder ändere die Art.')}
  shown.push(...sugg.map(s=>s.t)); drawIdeas(); $('f-save').textContent='Andere Vorschläge'; $('ideas').scrollIntoView({block:'start',behavior:'smooth'});
}
async function ask(){
  fail(''); let q; try{q=wishes()}catch{return}
  const l=f=>q.g.filter(f).map(x=>'- '+x.title+(x.year?` (${x.year})`:'')+(x.reaction?', '+RE[x.reaction]:'')).join('\n')||'- nichts';
  const text=`Schlage mir fünf konkrete Geschenke vor, jeweils mit einem Satz Begründung und ungefährem Preis.\n\nBeziehung: ${q.p.relation||'keine Angabe'}\nAlter: ${q.age??'keine Angabe'}\nInteressen: ${q.p.likes||'keine Angabe'}\nAnlass: ${q.occ||'offen'}\nHöchstpreis: ${q.max!=null?eur(q.max):'offen'}\nArt: ${q.art||'Einzel- oder Gruppengeschenk'}${q.wish?'\nBesondere Wünsche: '+q.wish:''}\n\nSchon geschenkt, bitte nicht wiederholen:\n${l(x=>x.status==='geschenkt')}\n\nSchon als Idee notiert:\n${l(x=>x.status!=='geschenkt')}`;
  try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);toastIn('Text kopiert. Füge ihn in Claude oder eine andere KI ein.')}}catch(e){if(e.name!=='AbortError')fail('Teilen ist hier nicht möglich.')}
}
const drawIdeas=()=>$('ideas').innerHTML=sugg.map((s,i)=>`<div class="idea"><h3>${esc(s.t)}</h3><p style="margin:4px 0">${esc(s.w)}</p><div class="head"><span class="small soft">${s.p?'etwa '+eur(s.p)+' · ':''}${s.g?'Gruppengeschenk':'Einzelgeschenk'}</span><button type="button" class="sec" data-do="keep" data-i="${i}" ${s.ok?'disabled':''}>${s.ok?'Gemerkt':'Als Idee merken'}</button></div></div>`).join('')+'<p class="small soft">Preise sind Schätzungen.</p>';

/* Sicherung */
const dump=()=>JSON.stringify({app:'geschenkeplaner',version:1,eintraege:[...items.values()].filter(okItem)},null,1);
const okItem=o=>o&&/^x[a-z0-9]{4,40}$/.test(o.id)&&(o.kind==='person'&&typeof o.name==='string'||o.kind==='occasion'&&typeof o.name==='string'&&(['ostern','muttertag','vatertag'].includes(o.rule)||/^\d{4}-\d\d-\d\d$/.test(o.date))||o.kind==='gift'&&typeof o.title==='string'&&ST[o.status])&&(o.kind==='person'||Array.isArray(o.personIds));
async function restore(text){
  let l;try{l=JSON.parse(text).eintraege.filter(okItem)}catch{l=[]} if(!l.length)return fail('Darin steckt keine Sicherung des Geschenkeplaners.');
  try{for(const o of l)await put(o);closeSheet();render();toast(`${l.length} Einträge eingelesen`)}catch(e){render();fail(errText(e))}
}

const saveFile=(name,type,data)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
const toastIn=m=>{const e=$('f-err');e.textContent=m;e.hidden=false}; // Meldung im offenen Dialog
/* Kalenderdatei: jede Erinnerung als eigener Termin, weil viele Kalender beim Import Alarme verwerfen */
function ics(){
  const now=new Date(),end=new Date(now.getFullYear()+2,now.getMonth(),now.getDate()),z=s=>s.replace(/-/g,''),t=s=>s.replace(/\\/g,'\\\\').replace(/([,;])/g,'\\$1').replace(/\r?\n/g,' ');
  const fold=s=>{let out='',n=0;for(const c of s){const b=new TextEncoder().encode(c).length;if(n+b>74){out+='\r\n ';n=1}out+=c;n+=b}return out};
  const l=planList().filter(x=>x.am>=iso(now)&&x.am<=iso(end)&&!(x.personen.length&&!x.offen.length)), stamp=now.toISOString().replace(/[-:]|\.\d+/g,'');
  if(!l.length)return fail('Es gibt keine anstehenden Erinnerungen. Stelle sie zuerst bei den Anlässen ein.');
  const ev=l.flatMap(x=>{const[y,m,d]=x.datum.split('-');return['BEGIN:VEVENT',`UID:${x.id}-${x.datum}-${x.tage}@geschenkeplaner`,'DTSTAMP:'+stamp,`DTSTART:${z(x.am)}T090000`,`DTEND:${z(x.am)}T091500`,'SUMMARY:'+t(`Geschenk: ${x.anlass}, ${x.tage?`in ${x.tage} ${x.tage===1?'Tag':'Tagen'}`:'heute'}`),'DESCRIPTION:'+t(`Anlass am ${+d}.${+m}.${y}.${x.offen.length?' Noch offen: '+x.offen.join(', ')+'.':''}`),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Geschenk besorgen','TRIGGER:PT0M','END:VALARM','END:VEVENT']});
  saveFile('geschenke-erinnerungen.ics','text/calendar',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Geschenkeplaner//DE','CALSCALE:GREGORIAN',...ev,'END:VCALENDAR',''].map(fold).join('\r\n'));
  toastIn(`${l.length} ${l.length===1?'Termin':'Termine'} erstellt. Öffne die Datei mit deinem Kalender.`);
}
async function push(){
  if(!('Notification' in window)||!('serviceWorker' in navigator))return fail('Dieser Browser kann keine Mitteilungen anzeigen. Nutze die Kalenderdatei.');
  if(await Notification.requestPermission()!=='granted')return fail('Mitteilungen sind nicht erlaubt. Du kannst das in den Android-Einstellungen der App ändern.');
  toastIn(await background()?'Mitteilungen sind eingeschaltet.':'Hintergrundprüfung ist hier nicht verfügbar. Installiere die App zuerst über Chrome oder nutze die Kalenderdatei.');
}
const background=async()=>{try{const g=await navigator.serviceWorker.ready;await g.periodicSync.register('erinnerungen',{minInterval:12*36e5});return true}catch{return false}};

/* Bedienung */
const DO={
  person:d=>openSheet('person',{id:d.id}),occasion:d=>openSheet('occasion',{id:d.id}),backup:()=>openSheet('backup'),remind:d=>openSheet('remind',{o:d.o}),
  seen:d=>{const o=occ(d.o);patch([items.get(o.person?o.person.id:o.id)],{remindDone:d.k},'Erinnerung ausgeblendet')},suggest:d=>openSheet('suggest',{id:d.id}),
  gift:d=>{const[v,id]=route();openSheet('gift',{id:d.id,p:d.p||(v==='person'&&!d.id?id:''),o:d.o,s:d.s})},plan:d=>openSheet('gift',{id:d.id,plan:true}),
  open:d=>{location.hash='person-'+d.id},close:closeSheet,ask,ics,push,paste:()=>{fail('');restore(val('f-paste'))},install:async()=>{const i=install;install=null;closeSheet();await i.prompt()},
  delete:(d,b)=>remove(b),
  step:d=>{const g=items.get(d.id),late=missed().includes(g),s=late?'geschenkt':NEXT[g.status];patch([g],{status:s},s==='geschenkt'?'In den Verlauf verschoben':'Als besorgt markiert')},
  given:()=>patch(missed(),{status:'geschenkt'},'In den Verlauf verschoben'),
  preset:d=>{const[n,r,m,t]=PRE[d.i],z=v=>String(v).padStart(2,'0');$('f-name').value=n;$('f-rule').value=r;$('f-date').value=m?`${new Date().getFullYear()}-${z(m)}-${z(t)}`:'';sync()},
  keep:async(d,b)=>{const s=sugg[d.i],id=sheet.a.id;b.disabled=true;try{await put({id:s.id??=uid(),kind:'gift',title:s.t,personIds:[id],status:'idee',occasionId:'',occName:'',year:null,group:s.g,price:s.p,share:null,partners:'',link:'',note:s.w,reaction:'',created:Date.now()});s.ok=true;b.textContent='Gemerkt';render()}catch(e){b.disabled=false;fail(errText(e))}},
  export:()=>saveFile(`geschenkeplaner-sicherung-${iso(new Date())}.json`,'application/json',dump()),
  copy:async()=>{try{await navigator.clipboard.writeText(dump());closeSheet();toast('In die Zwischenablage kopiert')}catch{fail('Kopieren ist hier nicht erlaubt.')}}
};
document.addEventListener('click',e=>{
  const s=e.target.closest('summary');if(s){const d=s.parentElement;open[d.dataset.occ]=!d.open}
  const b=e.target.closest('[data-do]');if(!b||b.disabled)return;
  if(!loaded&&['person','occasion','gift','backup'].includes(b.dataset.do)){toast('Einen Moment, die Daten laden noch.');return}
  DO[b.dataset.do](b.dataset,b)});
$('sheet').addEventListener('submit',e=>{e.preventDefault();sheet.type==='suggest'?suggest():save()});
$('sheet').addEventListener('input',e=>{if(e.target.id==='f-year')yearTouched=true;if(e.target.id==='f-occ')yearTouched=false;if(e.target.id!=='f-file')sync()});
$('sheet').addEventListener('change',e=>{if(e.target.id==='f-file'&&e.target.files[0]){fail('');e.target.files[0].text().then(restore)}});
$('sheet').addEventListener('close',()=>{if(sheet)closeSheet()});
for(const i of ['q-person','q-gift','q-status','q-year'])$(i).addEventListener('input',render);
addEventListener('hashchange',()=>{closeSheet();render();scrollTo(0,0)});
addEventListener('visibilitychange',()=>{if(!document.hidden&&loaded)reload().then(render)});

/* Start */
const note=t=>{$('note').textContent=t;$('note').hidden=!t};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e});
async function start(){
  render();
  try{
    const r=indexedDB.open('geschenkeplaner',1); r.onupgradeneeded=()=>r.result.createObjectStore('eintraege',{keyPath:'id'});
    db=await req(r); db.onversionchange=()=>db.close(); await reload(); loaded=true; render(); planSync(); navigator.storage?.persist?.();
  }catch(e){note('Auf diesem Gerät kann nichts gespeichert werden. Privates Surfen beenden und neu laden.');return}
  if(!('serviceWorker' in navigator))return;
  try{
    const g=await navigator.serviceWorker.register('sw.js'), neu=w=>toast('Neue Version verfügbar',()=>{navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});w.postMessage('aktualisieren')},'Laden');
    if(g.waiting&&navigator.serviceWorker.controller)neu(g.waiting);
    g.addEventListener('updatefound',()=>{const w=g.installing;w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)neu(w)})});
    if(window.Notification?.permission==='granted')background();
  }catch(e){console.warn('Offline-Betrieb nicht verfügbar',e)}
}
start();
