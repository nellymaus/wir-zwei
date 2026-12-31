/* Abgleich von "Urlaub" und "Ami & ich" über Supabase. Nur diese beiden Bereiche gehen raus, sonst nichts.
   Der öffentliche Schlüssel darf im Code stehen: ohne Login lässt die Datenbank nichts durch (supabase/setup.sql). */
(()=>{
const URL_="https://kzvbtwggkndjfwtafboe.supabase.co",KEY="sb_publishable_ujLe9V8pioqq0wDfA8GlQA_oiF66gst";
const BOOK={stay:"00000000-0000-4000-8000-000000000001",out:"00000000-0000-4000-8000-000000000002",back:"00000000-0000-4000-8000-000000000003"},TODO="00000000-0000-4000-8000-000000000004";
const LISTS=[["wish",s=>s.ami.wishes,["t","o","d","ok"],"by"],["pin",s=>s.ami.pins,["t"],null],["place",s=>s.trip.places,["n","la","lo","d","h"],null],
  ["pack",s=>s.trip.pack,["t","done"],"w"],["spend",s=>s.trip.spent,["t","a"],"w"]];
let busy=false,again=false;

/* Im Speicher heißt es "du" und "Ami" (= die andere Person), in der Datenbank stehen die Namen. */
const abs=(v,me)=>v==="Ami"?(me==="Nelly"?"Ami":"Nelly"):me;
const rel=(v,me)=>v===me?"du":"Ami";
/* Koffer und Ausgaben sind Listen [Text, Wert, Wert]. */
const read=(kind,x)=>kind==="pack"?{t:x[0],w:x[1],done:x[2]?1:0}:kind==="spend"?{t:x[0],a:x[1],w:x[2]}:x;
const stable=o=>JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));
const idOf=x=>Array.isArray(x)?(x[3]=x[3]||crypto.randomUUID()):(x.sid=x.sid||crypto.randomUUID());

function flatten(s,me){
  const out={};
  for(const [kind,list,keys,who] of LISTS)for(const x of list(s)){
    const r=read(kind,x),d={};keys.forEach(k=>d[k]=r[k]===undefined?"":r[k]);
    if(who)d.who=abs(r[who],me);
    out[idOf(x)]={kind,data:d};
  }
  for(const k in BOOK){const b=s.trip[k];out[BOOK[k]]={kind:"book",data:{k,n:b.n,price:b.price,booked:!!b.booked,who:abs(b.who,me)}};}
  out[TODO]={kind:"todo",data:{id:!!s.trip.todo.id}};
  return out;
}
/* Einen fremden Stand in die eigenen Listen übernehmen. row=null heißt gelöscht. */
function apply(s,id,kind,row,me){
  if(kind==="book"){if(row)Object.assign(s.trip[row.k],{n:row.n,price:row.price,booked:row.booked,who:rel(row.who,me)});return;}
  if(kind==="todo"){if(row)s.trip.todo.id=row.id;return;}
  const [,list,,who]=LISTS.find(l=>l[0]===kind),l=list(s),i=l.findIndex(x=>idOf(x)===id);
  if(!row){if(i>=0)l.splice(i,1);return;}
  const d=Object.assign({},row);if(who){d[who]=rel(d.who,me);delete d.who;}
  let next;
  if(kind==="pack")next=[d.t,d.w,d.done,id];else if(kind==="spend")next=[d.t,+d.a,d.w,id];else next=Object.assign({},i>=0?l[i]:{},d,{sid:id});
  if(i>=0)l[i]=next;else l.push(next);
}

async function call(path,opt,token){
  const r=await fetch(URL_+path,Object.assign({},opt,{headers:Object.assign({apikey:KEY},token?{Authorization:"Bearer "+token}:{},(opt||{}).headers)}));
  if(!r.ok)throw Object.assign(new Error("Supabase "+r.status),{status:r.status});
  return r;
}
const json=b=>({method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)});
const keep=(store,t,me)=>{store.set({access:t.access_token,refresh:t.refresh_token,until:Date.now()+(t.expires_in-60)*1000,
  me:me||store.get().me,base:(store.get()||{}).base||{}});};
async function session(store){
  const a=store.get();if(!a||!a.refresh)return null;
  if(Date.now()<a.until)return a;
  keep(store,await (await call("/auth/v1/token?grant_type=refresh_token",json({refresh_token:a.refresh}))).json());
  return store.get();
}

window.SYNC={
  async login(store,email,password,me){keep(store,await (await call("/auth/v1/token?grant_type=password",json({email,password}))).json(),me);},
  logout(store){store.set(null);},
  /* ctx: state() liefert {ami,trip}, save(), photoData(pin), photoStore(dataURL), render() */
  async run(store,ctx){
    if(busy){again=true;return "busy";}
    busy=true;
    try{
      const a=await session(store);if(!a)return "aus";
      const rows=await (await call("/rest/v1/items?select=id,kind,data,deleted&order=updated_at.asc&limit=2000",{},a.access)).json();
      const s=ctx.state(),local=flatten(s,a.me),base=a.base,remote={};
      rows.forEach(r=>remote[r.id]=r);
      const push=[];let changed=false;
      for(const id of new Set([...Object.keys(local),...Object.keys(base),...Object.keys(remote)])){
        const L=local[id],R=remote[id],B=base[id],l=L?stable(L.data):undefined,r=R&&!R.deleted?stable(R.data):undefined;
        const mine=l!==B&&!(B===undefined&&R);   /* neu verbunden: was schon online steht, gewinnt */
        if(mine){
          if(B===undefined&&!R&&L&&L.kind==="book"&&!L.data.n&&!L.data.price&&!L.data.booked)continue;
          if(l===r){if(l===undefined)delete base[id];else base[id]=l;continue;}
          const kind=L?L.kind:R&&R.kind;if(!kind)continue;
          if(L&&kind==="pin"&&!R){const data=await ctx.photoData(L.data,id);if(data)await call("/storage/v1/object/photos/"+id+".jpg",{method:"POST",headers:{"Content-Type":"image/jpeg","x-upsert":"false"},body:await (await fetch(data)).blob()},a.access).catch(e=>{if(e.status!==400&&e.status!==409)throw e;});}
          push.push({id,kind,data:L?L.data:R.data,deleted:!L});
          if(L)base[id]=l;else delete base[id];
        }else if(r!==l){
          const kind=R?R.kind:L.kind;
          apply(s,id,kind,R&&!R.deleted?R.data:null,a.me);changed=true;
          if(kind==="pin"&&R&&!R.deleted&&!L){
            const blob=await (await call("/storage/v1/object/authenticated/photos/"+id+".jpg",{},a.access)).blob().catch(()=>null);
            if(blob){const url=await new Promise(res=>{const f=new FileReader();f.onload=()=>res(f.result);f.readAsDataURL(blob);});await ctx.photoStore(url,id);}
          }
          if(r===undefined)delete base[id];else base[id]=r;
        }else if(r===undefined)delete base[id];else base[id]=r;
      }
      if(push.length)await call("/rest/v1/items",{method:"POST",headers:{"Content-Type":"application/json",Prefer:"resolution=merge-duplicates"},body:JSON.stringify(push)},a.access);
      store.set(Object.assign(store.get(),{base}));
      ctx.save();if(changed)ctx.render();
      return "ok";
    }catch(e){return e.status===400||e.status===401?"login":"offline";}
    finally{busy=false;if(again){again=false;setTimeout(()=>window.SYNC.run(store,ctx),300);}}
  }
};
})();
