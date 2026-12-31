/* 2027: Urlaub (Wien) und "Ami & ich". Der Stand liegt in S.ami und S.trip und wird mit der Seite 2027 gespeichert.
   Bisher alles nur auf diesem Gerät; Ami kommt erst mit dem Login dazu. */
(()=>{
let c,view="orte",sub="w",day=0,hits=[],msg="",q="",net="",timer;
/* Die andere Person: in nelly ist das Ami, auf Amis Seite Nelly. */
const O=()=>c.other||"Ami";
const $=s=>document.querySelector(s);
const esc=t=>String(t==null?"":t).replace(/[&<>"]/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[x]));
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const noon=s=>new Date(s+"T12:00:00");
const dat=d=>d?noon(d).toLocaleDateString("de-DE",{weekday:"short",day:"numeric",month:"long"}):"";
const until=d=>Math.round((noon(d)-noon(iso(new Date())))/864e5);
const eur=n=>(+n||0).toLocaleString("de-DE",{style:"currency",currency:"EUR"});
const DAYS=["Mi 31.3.","Do 1.4.","Fr 2.4.","Sa 3.4."],END="2027-04-03";
/* Persönliches (Hotel, Preis) steht nicht hier: diese Datei liegt auch auf Amis Seite im Netz. */
const DEF_TRIP=()=>Object.assign({stay:{n:"",price:0,booked:false},out:{n:"",price:0,booked:false},back:{n:"",price:0,booked:false},places:[],pack:[],spent:[],todo:{}},c.defaults?c.defaults():{});
const DEF_AMI=()=>({wishes:[],pins:[]});
const A=()=>{const s=c.S();s.ami=Object.assign(DEF_AMI(),s.ami);return s.ami;};
const T=()=>{const s=c.S();s.trip=Object.assign(DEF_TRIP(),s.trip);return s.trip;};
const seg=(items,cur,attr)=>`<div class="am-ctl">${items.map(([k,n])=>`<button type="button" data-am-${attr}="${k}" aria-selected="${String(k)===String(cur)}">${n}</button>`).join("")}</div>`;
const km=(a,b)=>Math.hypot((a.la-b.la)*111,(a.lo-b.lo)*74);
const way=l=>l.slice(1).reduce((n,p,i)=>n+km(l[i],p),0)*1.3;
const today=()=>T().places.map((p,i)=>[p,i]).filter(([p])=>p.d===day);
const xy=p=>[(p.lo-16.295)*Math.cos(48.2*Math.PI/180)*WIEN.k,(48.232-p.la)*WIEN.k];
const onMap=p=>p.la>48.175&&p.la<48.232&&p.lo>16.295&&p.lo<16.415;

/* ---------- Ami & ich ---------- */
function wishRow([w,i]){
  return `<div class="am-li"><span class="am-av ${w.by==="Ami"?"a":""}">${w.by==="Ami"?O()[0]:O()==="Ami"?"N":"A"}</span><div class="am-t"><b>${esc(w.t)}</b><span class="am-sm">von ${w.by==="Ami"?O():"dir"}${w.o?", "+esc(w.o):""}${w.ok?", ausgemacht":""}</span>${w.d||c.web?"":`<button type="button" class="am-link" data-am-free="${i}">Freien Samstag finden</button>`}</div>
   ${w.by!=="Ami"&&!w.ok?`<button type="button" class="am-pill" data-am-copy="${i}">Einladung kopieren</button><button type="button" class="am-pill" data-am-yes="${i}">Zugesagt</button>`:""}<input type="date" class="am-date" value="${esc(w.d)}" data-am-date="${i}" aria-label="Wann: ${esc(w.t)}"><button type="button" class="am-x" data-am-wdel="${i}" aria-label="Löschen">✕</button></div>`;
}
function wirHtml(){
  const a=A(),all=a.wishes.map((w,i)=>[w,i]);
  const plan=all.filter(([w])=>w.d).sort((x,y)=>x[0].d.localeCompare(y[0].d)),some=all.filter(([w])=>!w.d);
  const nx=plan.find(([w])=>w.ok&&until(w.d)>=0);
  const inv=all.filter(([w])=>w.by==="Ami"&&!w.ok);
  const have=new Set(a.wishes.map(w=>w.t));
  const mine=c.S().wishes.filter(w=>!w.d&&!have.has(w.t));
  const wishes=`${nx?`<div class="am-next"><div class="am-n">${until(nx[0].d)}<small>Tage</small></div><div class="am-t"><span class="am-sm">Als Nächstes ihr zwei</span><b>${esc(nx[0].t)}</b><span class="am-sm">${esc([dat(nx[0].d),nx[0].o].filter(Boolean).join(", "))}</span></div><button type="button" class="am-pill" data-am-cal="${nx[1]}">${nx[0].cal===nx[0].d?"Im Kalender":"In den Kalender"}</button></div>`:""}
    <div class="am-sc">${inv.map(([w,i])=>`<div class="am-inv"><svg class="am-env" viewBox="0 0 46 34"><rect x="1" y="1" width="44" height="32" rx="6"/><path d="M2 5l21 15L44 5"/></svg><div class="am-t"><span class="am-sm">${O()} lädt dich ein</span><b>${esc(w.t)}</b><span class="am-sm">${esc([dat(w.d),w.o].filter(Boolean).join(", "))||"Wann, klärt ihr noch"}</span></div><button type="button" class="am-pill on" data-am-yes="${i}">Bin dabei</button><button type="button" class="am-pill" data-am-later="${i}">Anderer Tag</button></div>`).join("")}
    ${plan.length?"<h3>Mit Datum</h3>"+plan.map(wishRow).join(""):""}${some.length?"<h3>Irgendwann</h3>"+some.map(wishRow).join(""):""}${all.length?"":`<p class="am-sm" style="margin-top:14px">Noch kein Wunsch. Schreib rechts den ersten auf oder hol ihn aus deiner Wunschliste.</p>`}</div>`;
  const board=`<div class="am-sc"><div class="am-pols">${a.pins.map((p,i)=>`<div class="am-f" style="${c.photo(p.id)?`background-image:url(${c.photo(p.id)})`:""}"><button type="button" class="am-x" data-am-pdel="${i}" aria-label="Foto entfernen">✕</button>${p.t?`<span>${esc(p.t)}</span>`:""}</div>`).join("")}</div>${a.pins.length?"":`<p class="am-sm">Noch leer. Wähl unten das erste Foto aus.</p>`}</div>
    <form data-am-form="pin"><div class="am-ln"><input name="t" placeholder="Bildunterschrift" maxlength="60"><input name="f" type="file" accept="image/*" required style="padding-top:8px"></div><button class="am-go">Aufs Moodboard</button></form>`;
  return `<div class="am-cd"><div class="am-bar"><h2>${O()} &amp; ich</h2>${seg([["w","Wünsche"],["m","Moodboard"]],sub,"sub")}</div>${sub==="w"?wishes:board}${linkHtml()}</div>
   <div class="am-cd"><h2>Neuer Wunsch</h2><form data-am-form="wish"><input name="t" placeholder="Was wollt ihr machen?" maxlength="80" required><div class="am-ln"><input name="d" type="date" aria-label="Wann, wenn ihr es schon wisst"><input name="o" placeholder="Wo?" maxlength="60"></div><div class="am-ln"><select name="by" aria-label="Von wem"><option value="du">von dir</option><option value="Ami">von ${O()}</option></select><button class="am-go">Hinzufügen</button></div></form>
   ${c.web?"":`<h3>Aus deiner Wunschliste übertragen</h3><div class="am-sc">${mine.map(w=>`<div class="am-li"><div class="am-t"><b>${esc(w.t)}</b></div><button type="button" class="am-pill" data-am-move="${esc(w.t)}">Mit ${O()}</button></div>`).join("")||`<p class="am-sm">Alles übertragen.</p>`}</div>`}</div>`;
}

/* ---------- Verbinden ---------- */
const NET={ok:"Verbunden, ihr seht beide dasselbe.",offline:"Gerade offline. Ich gleiche später ab.",login:"Anmeldung abgelaufen, bitte neu anmelden."};
function linkHtml(){
  const a=c.store.get();
  if(a&&net!=="login")return `<div class="am-bar"><span class="am-sm">${NET[net]||"Verbunden."}</span><button type="button" class="am-link" data-am-logout="1">Abmelden</button></div>`;
  return `<form data-am-form="login"><span class="am-sm">${NET[net]||"Melde dich an, damit ihr beide dasselbe seht."}</span>${c.web?`<select name="me" aria-label="Wer bist du"><option value="Ami">Ich bin Ami</option><option value="Nelly">Ich bin Nelly</option></select>`:""}<div class="am-ln"><input name="m" type="email" placeholder="E-Mail" autocomplete="username" required><input name="p" type="password" placeholder="Passwort" autocomplete="current-password" required><button class="am-go">Anmelden</button></div></form>`;
}
const syncCtx={state:()=>{A();T();return c.S();},save:()=>c.save(),render:()=>c.render(),
  photoData:(_,id)=>{const p=A().pins.find(x=>x.sid===id);return p&&c.photoData(p.id);},
  photoStore:async(url,id)=>{const p=A().pins.find(x=>x.sid===id);if(p)p.id=await c.storePhoto(url);}};
async function sync(){
  if(!c||!c.S()||!c.store.get())return;
  const r=await SYNC.run(c.store,syncCtx);
  if(r!=="busy"&&r!=="aus"&&r!==net){net=r;c.render();}
}
const later=()=>{clearTimeout(timer);timer=setTimeout(sync,900);};
setInterval(()=>{if(!document.hidden)sync();},30000);

/* ---------- Urlaub ---------- */
function todos(){
  const t=T();
  return [["stay","Unterkunft buchen",t.stay.booked],["out","Hinfahrt buchen",t.out.booked],["back","Rückfahrt buchen",t.back.booked],["id","Ausweise prüfen",!!t.todo.id],
    ...DAYS.map((d,i)=>["d"+i,d+" planen",t.places.some(p=>p.d===i&&p.n!==t.stay.n)])];
}
const who=b=>b.who==="Ami"?"Ami":"du";
const BOOK={stay:"Unterkunft",out:"Hinfahrt",back:"Rückfahrt"};
/* Speichert sich selbst, sobald du etwas änderst. */
const booking=(k,title,ph)=>{const b=T()[k];return `<form data-am-form="book" data-k="${k}"><h3>${title}</h3><input name="n" value="${esc(b.n)}" placeholder="${ph}" maxlength="80"><div class="am-ln"><input name="price" type="number" min="0" step="0.01" value="${b.price||""}" placeholder="Preis in €"><select name="who" aria-label="Wer bucht und bezahlt"><option value="du">du</option><option value="Ami" ${who(b)==="Ami"?"selected":""}>${O()}</option></select><label class="am-check"><input name="booked" type="checkbox" ${b.booked?"checked":""}>gebucht</label></div></form>`;};
function store(f){
  const b=T()[f.dataset.k],d=new FormData(f);
  b.n=String(d.get("n")||"").trim();b.price=Math.max(0,+d.get("price")||0);b.who=d.get("who");b.booked=d.get("booked")==="on";c.save();later();
}
function panel(){
  const t=T(),list=today();
  if(view==="orte"){
    const d=way(list.map(x=>x[0]));
    return `${seg(DAYS.map((n,i)=>[i,n]),day,"day")}<div class="am-sc">${list.map(([p,i])=>`<div class="am-li" data-am-row="${i}"><div class="am-t"><b>${esc(p.n)}</b><a class="am-sm" href="maps://?ll=${p.la},${p.lo}&q=${encodeURIComponent(p.n)}">in Karten öffnen</a></div><button type="button" class="am-heart" data-am-heart="${i}" aria-pressed="${!!p.h}" aria-label="Herz">♥</button><button type="button" class="am-x" data-am-del="${i}" aria-label="Löschen">✕</button></div>`).join("")||`<p class="am-sm">Noch nichts für diesen Tag. Such unten den ersten Ort.</p>`}
      ${list.length>1?`<div class="am-walk"><span class="am-sm">ca. ${d.toFixed(1).replace(".",",")} km${d>5?", besser mit der U-Bahn":`, zu Fuß rund ${Math.round(d/4.5*60)} Min.`}</span><button type="button" class="am-pill" data-am-sort="1">Kürzeste Reihenfolge</button></div>`:""}
      ${msg?`<p class="am-sm" style="margin-top:10px">${esc(msg)}</p>`:""}${hits.map((h,i)=>`<button type="button" class="am-hit" data-am-add="${i}"><b>${esc(h.n)}</b> ${esc(h.a)}</button>`).join("")}</div>
      <form data-am-form="search"><input name="q" value="${esc(q)}" placeholder="Ort suchen, z. B. Albertina" maxlength="80" required><button class="am-go">Suchen</button></form>`;
  }
  if(view==="buchung")return `<div class="am-sc">${booking("stay","Unterkunft","Name und Adresse")}${booking("out","Hinfahrt, Mi 31. März","Zug oder Flug, Uhrzeit")}${booking("back","Rückfahrt, Sa 3. April","Zug oder Flug, Uhrzeit")}<button type="button" class="am-link" data-am-trip="1" style="margin-top:14px">Reise in den Kalender eintragen</button></div>`;
  if(view==="koffer")return `<div class="am-sc">${t.pack.map((p,i)=>`<div class="am-li ${p[2]?"am-done":""}"><button type="button" class="am-tick" data-am-pack="${i}" aria-pressed="${!!p[2]}" aria-label="${esc(p[0])} eingepackt">${p[2]?"✓":""}</button><div class="am-t"><b>${esc(p[0])}</b><span class="am-sm">bringt ${p[1]==="Ami"?O():"du"}</span></div><button type="button" class="am-x" data-am-kdel="${i}" aria-label="Löschen">✕</button></div>`).join("")||`<p class="am-sm">Noch nichts auf der Liste.</p>`}</div>
    <form data-am-form="pack"><div class="am-ln"><input name="t" placeholder="Was muss mit?" maxlength="60" required><select name="w"><option value="du">du</option><option value="Ami">${O()}</option></select></div><button class="am-go">Auf die Liste</button></form>`;
  if(view==="kosten"){
    const booked=Object.keys(BOOK).filter(k=>t[k].booked&&t[k].price).map(k=>[BOOK[k],t[k].price,who(t[k])]);
    const paid=w=>booked.concat(t.spent).filter(x=>x[2]===w).reduce((n,x)=>n+x[1],0),diff=(paid("du")-paid("Ami"))/2;
    const planned=t.stay.price+t.out.price+t.back.price;
    const fixed=booked.map(x=>`<div class="am-li"><div class="am-t"><b>${x[0]}</b><span class="am-sm">gebucht und bezahlt von ${x[2]==="Ami"?O():"dir"}</span></div><span>${eur(x[1])}</span></div>`).join("");
    return `<div class="am-sum"><span class="am-sm">${!diff?"Alles ausgeglichen":diff>0?O()+" schuldet dir":"Du schuldest "+O()}</span><b>${eur(Math.abs(diff))}</b><span class="am-sm">Gebucht oder geplant: ${eur(planned)}</span></div><div class="am-sc">${fixed}${t.spent.map((x,i)=>`<div class="am-li"><div class="am-t"><b>${esc(x[0])}</b><span class="am-sm">bezahlt von ${x[2]==="Ami"?O():"dir"}</span></div><span>${eur(x[1])}</span><button type="button" class="am-x" data-am-sdel="${i}" aria-label="Löschen">✕</button></div>`).join("")||(fixed?"":`<p class="am-sm">Noch nichts bezahlt.</p>`)}</div>
    <form data-am-form="spend"><input name="t" placeholder="Wofür?" maxlength="60" required><div class="am-ln"><input name="a" type="number" min="0" step="0.01" placeholder="Betrag in €" required><select name="w"><option value="du">du</option><option value="Ami">${O()}</option></select></div><button class="am-go">Eintragen</button></form>`;
  }
  const l=todos();
  return `<div class="am-sc">${l.map(([k,n,done])=>`<div class="am-li ${done?"am-done":""}"><button type="button" class="am-tick" data-am-todo="${k}" aria-pressed="${done}" aria-label="${n}">${done?"✓":""}</button><div class="am-t"><b>${n}</b>${BOOK[k]&&done?`<span class="am-sm">gebucht von ${who(T()[k])==="Ami"?O():"dir"}</span>`:""}</div></div>`).join("")}</div><p class="am-sm">${l.filter(x=>!x[2]).length} offen. Buchungen und Tage haken sich selbst ab.</p>`;
}
function urlaubHtml(){
  const t=T(),n=until("2027-03-31");
  return `<div class="am-cd am-map"><svg viewBox="0 0 1400 ${WIEN.h}" preserveAspectRatio="xMidYMid slice">${WIEN.svg}<g></g></svg>
    <div class="am-ov am-head"><b>Wien</b><span class="am-sm">31. März bis 3. April${n>0?`, noch ${n} Tage`:""}</span></div>
    <div class="am-ov am-stay">${esc(t.stay.n||"Unterkunft offen")}${t.stay.price?`, ${eur(t.stay.price)}, ${eur(t.stay.price/2)} pro Person`:""}${t.stay.booked?"":" (noch nicht gebucht)"}</div><small class="am-att">Karte © OpenStreetMap</small></div>
   <div class="am-cd">${seg([["orte","Orte"],["buchung","Buchung"],["koffer","Koffer"],["kosten","Kosten"],["todo","To-do"]],view,"view")}${panel()}</div>`;
}
/* Karte auf die Orte des Tages zuschneiden. Läuft nach dem Zeichnen, weil erst dann die Größe feststeht. */
function fit(){
  const sv=$(".am-urlaub.on .am-map svg");if(!sv)return;
  const list=today().filter(([p])=>onMap(p)),pts=list.map(([p])=>xy(p)),b=sv.getBoundingClientRect(),H=WIEN.h;
  if(!b.width)return;
  const use=pts.length?pts:[xy({la:48.205,lo:16.368})];
  const xs=use.map(p=>p[0]),ys=use.map(p=>p[1]),r=b.width/b.height;
  const w=Math.min(1400,Math.max(Math.max(...xs)-Math.min(...xs)+420,(Math.max(...ys)-Math.min(...ys)+320)*r,650)),h=w/r;
  const cx=(Math.min(...xs)+Math.max(...xs))/2+50,cy=Math.max(h/2,Math.min(H-h/2,(Math.min(...ys)+Math.max(...ys))/2));
  sv.setAttribute("viewBox",`${cx-w/2} ${cy-h/2} ${w} ${h}`);
  sv.lastElementChild.innerHTML=(pts.length>1?`<path class="am-route" d="M${pts.join(" L")}"/>`:"")+list.map(([p,i],k)=>`<g class="am-pin" data-am-pin="${i}" transform="translate(${pts[k]})"><circle r="9"/><text x="17" y="6">${esc(p.n)}</text></g>`).join("");
}

const done=()=>{c.save();c.render();later();};
function sortDay(){
  const t=T(),l=t.places.filter(p=>p.d===day),out=[l.shift()];
  while(l.length){const a=out[out.length-1];l.sort((x,y)=>km(a,x)-km(a,y));out.push(l.shift());}
  t.places=t.places.filter(p=>p.d!==day).concat(out);
}
async function calendar(w){
  if(w.cal===w.d)return;
  if(await c.call("plan",{title:w.t+" mit "+O(),day:w.d,time:"",place:w.o||"",link:""})){w.cal=w.d;c.toast("Steht in deinem Kalender");done();}
}
async function free(w){
  const r=await c.raw("freeDay",{taken:A().wishes.map(x=>x.d).filter(Boolean)});
  if(!r)return;
  if(!r.day){c.toast(r.error||"Ich habe keinen freien Samstag gefunden.");return;}
  w.d=r.day;c.toast("Frei bei dir: "+dat(r.day));done();
}
async function copy(w){
  const text=`${O()}, ich lade dich ein: ${w.t}${w.d?" am "+dat(w.d):""}${w.o?", "+w.o:""}. Bist du dabei?`;
  try{await navigator.clipboard.writeText(text);c.toast("Kopiert. In Nachrichten einfügen.");}catch(e){c.toast("Kopieren ging nicht.");}
}
async function search(){
  msg="Suche …";hits=[];c.render();
  const r=await c.raw("placeSearch",{q});
  hits=(r&&r.hits)||[];msg=hits.length?"Tipp den richtigen an.":"Nichts gefunden. Anders schreiben oder Internet prüfen.";c.render();
}

document.addEventListener("click",e=>{
  if(!c||!e.target.closest(".y-v.am"))return;
  const get=n=>{const t=e.target.closest(`[data-am-${n}]`);return t?t.getAttribute(`data-am-${n}`):null;};
  let v;const a=A(),t=T();
  /* Ein Feld mit Fokus sperrt das Neuzeichnen. */
  const f0=document.activeElement;if(f0&&/INPUT|SELECT/.test(f0.tagName)&&!e.target.closest("input,select,label"))f0.blur();
  if((v=get("view"))!==null){view=v;c.render();}
  else if((v=get("sub"))!==null){sub=v;c.render();}
  else if((v=get("day"))!==null){day=+v;hits=[];msg="";c.render();}
  else if((v=get("yes"))!==null){a.wishes[+v].ok=true;done();}
  else if((v=get("later"))!==null){Object.assign(a.wishes[+v],{ok:true,d:""});done();}
  else if(get("logout")!==null){SYNC.logout(c.store);net="";c.render();}
  else if((v=get("copy"))!==null)copy(a.wishes[+v]);
  else if((v=get("free"))!==null)free(a.wishes[+v]);
  else if((v=get("cal"))!==null)calendar(a.wishes[+v]);
  else if((v=get("move"))!==null){if(!a.wishes.some(w=>w.t===v))a.wishes.push({t:v,o:"",d:"",by:"du",ok:false});done();}
  else if((v=get("wdel"))!==null){a.wishes.splice(+v,1);done();}
  else if((v=get("pdel"))!==null){const [p]=a.pins.splice(+v,1);if(p)c.raw("photoRemove",{id:p.id});done();}
  else if((v=get("heart"))!==null){t.places[+v].h=t.places[+v].h?0:1;done();}
  else if((v=get("del"))!==null){t.places.splice(+v,1);done();}
  else if((v=get("add"))!==null){const h=hits[+v];t.places.push({n:h.n,la:h.la,lo:h.lo,d:day,h:0});hits=[];q="";msg=onMap(h)?"Gespeichert.":"Gespeichert. Liegt außerhalb der Karte.";done();}
  else if(get("sort")!==null){sortDay();done();}
  else if(get("trip")!==null){c.call("trip",{title:"Wien mit "+O(),from:noon("2027-03-31").getTime(),to:noon(END).getTime(),place:"Wien",url:""}).then(ok=>{if(ok)c.toast("Wien steht in deinem Kalender");});}
  else if((v=get("pack"))!==null){t.pack[+v][2]=t.pack[+v][2]?0:1;done();}
  else if((v=get("kdel"))!==null){t.pack.splice(+v,1);done();}
  else if((v=get("sdel"))!==null){t.spent.splice(+v,1);done();}
  else if((v=get("todo"))!==null){
    if(v==="id"){t.todo.id=!t.todo.id;done();}
    else if(t[v]&&!v.startsWith("d")){t[v].booked=!t[v].booked;done();}
    else{view="orte";day=+v.slice(1);c.render();}
  }
});
document.addEventListener("submit",async e=>{
  const f=e.target,k=f.getAttribute&&f.getAttribute("data-am-form");if(!k||!c)return;
  e.preventDefault();
  const d=new FormData(f),s=n=>String(d.get(n)||"").trim(),a=A(),t=T();
  if(document.activeElement)document.activeElement.blur();
  if(k==="search"){q=s("q");if(q)search();return;}
  if(k==="login"){try{await SYNC.login(c.store,s("m"),String(d.get("p")),s("me")||"Nelly");net="";c.render();await sync();}catch(x){c.toast("Anmelden ging nicht. E-Mail und Passwort prüfen.");}return;}
  if(k==="wish"){if(!s("t"))return;a.wishes.push({t:s("t"),o:s("o"),d:s("d"),by:s("by"),ok:false});sub="w";}
  if(k==="book")store(f);
  if(k==="pack"){if(!s("t"))return;t.pack.push([s("t"),s("w"),0]);}
  if(k==="spend"){if(!s("t")||!(+s("a")>0))return;t.spent.push([s("t"),+s("a"),s("w")]);}
  if(k==="pin"){const file=d.get("f");try{const id=await c.addPhoto(file);if(!id)throw 0;a.pins.push({id,t:s("t")});}catch(x){c.toast("Das Foto ging nicht.");return;}}
  done();
});
document.addEventListener("change",e=>{
  const bf=c&&e.target.closest&&e.target.closest('[data-am-form="book"]');
  /* Bei Textfeldern nicht neu zeichnen, sonst verschwindet das Feld, das du gerade anklickst. */
  if(bf){store(bf);if(e.target.matches("select,[type=checkbox]")){e.target.blur();c.render();}return;}
  const i=e.target.getAttribute&&e.target.getAttribute("data-am-date");if(i===null||i===undefined||!c)return;
  A().wishes[+i].d=e.target.value;e.target.blur();done();
});
document.addEventListener("mouseover",e=>{
  const r=e.target.closest&&e.target.closest("[data-am-row]");
  document.querySelectorAll(".am-pin").forEach(p=>p.classList.toggle("hi",!!r&&p.dataset.amPin===r.dataset.amRow));
});
addEventListener("resize",fit);

window.AMI={
  view(ctx,tab){
    const first=!c;c=ctx;
    requestAnimationFrame(fit);if(first)setTimeout(sync,500);
    return `<section class="y-v am am-urlaub ${tab==="urlaub"?"on":""}">${tab==="urlaub"?urlaubHtml():""}</section><section class="y-v am am-wir ${tab==="wir"?"on":""}">${tab==="wir"?wirHtml():""}</section>`;
  }
};
})();
