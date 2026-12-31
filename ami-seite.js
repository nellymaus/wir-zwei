/* Amis Seite: dieselben zwei Reiter wie in nelly, ohne alles andere. Der Stand liegt im Browser und wird abgeglichen. */
(()=>{
const load=k=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const S=load("state")||{wishes:[]},PH=load("photos")||{};
let tab="wir",tt;
const toast=m=>{const t=document.getElementById("toast2");t.textContent=m;clearTimeout(tt);tt=setTimeout(()=>t.textContent="",2600);};
const addPhoto=url=>{const id=crypto.randomUUID();PH[id]=url;put("photos",PH);return id;};
const shrink=f=>new Promise((res,rej)=>{const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{const k=Math.min(1,1000/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=i.width*k|0;c.height=i.height*k|0;c.getContext("2d").drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL("image/jpeg",.82));};i.onerror=rej;i.src=u;});
function ics(a){
  const day=a.day.replace(/-/g,""),end=new Date(a.day+"T12:00:00");end.setDate(end.getDate()+1);
  const t=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//nelly//DE","BEGIN:VEVENT",`UID:${day}-${Date.now()}@nelly`,`DTSTAMP:${day}T000000Z`,`DTSTART;VALUE=DATE:${day}`,`DTEND;VALUE=DATE:${end.toISOString().slice(0,10).replace(/-/g,"")}`,`SUMMARY:${a.title}`,`LOCATION:${a.place}`,"END:VEVENT","END:VCALENDAR"].join("\r\n");
  const l=document.createElement("a");l.href="data:text/calendar;charset=utf-8,"+encodeURIComponent(t);l.download="termin.ics";l.click();return true;
}
async function places(q){
  try{const r=await fetch("https://photon.komoot.io/api/?limit=5&lang=de&lat=48.2082&lon=16.3738&bbox=16.18,48.11,16.58,48.33&q="+encodeURIComponent(q));
    return {hits:(await r.json()).features.map(f=>({n:f.properties.name||f.properties.street,a:f.properties.street||"",lo:f.geometry.coordinates[0],la:f.geometry.coordinates[1]})).filter(h=>h.n)};}catch(e){return {hits:[]};}
}
const ctx={web:true,get other(){return (load("link")||{}).me==="Nelly"?"Ami":"Nelly";},S:()=>S,save:()=>put("state",S),toast,render:()=>render(),
  store:{get:()=>load("link"),set:v=>v?put("link",v):localStorage.removeItem("link")},
  photo:id=>PH[id],photoData:id=>PH[id],storePhoto:async url=>addPhoto(url),addPhoto:async f=>addPhoto(await shrink(f)),
  raw:async(cmd,a)=>{if(cmd==="placeSearch")return places(a.q);if(cmd==="photoRemove"){delete PH[a.id];put("photos",PH);}return {};},
  call:async(cmd,a)=>cmd==="plan"?ics(a):cmd==="trip"?ics({title:a.title,day:"2027-03-31",place:"Wien"}):false};
function render(){
  const f=document.activeElement;if(f&&/INPUT|SELECT/.test(f.tagName))return;
  document.getElementById("tabs").innerHTML=[["wir",ctx.other+" &amp; ich"],["urlaub","Urlaub"]].map(([k,n])=>`<button type="button" aria-selected="${tab===k}" data-tab="${k}">${n}</button>`).join("");
  document.getElementById("root").innerHTML=AMI.view(ctx,tab);
}
document.addEventListener("click",e=>{const t=e.target.closest("[data-tab]");if(t){tab=t.dataset.tab;render();}});
render();
})();
