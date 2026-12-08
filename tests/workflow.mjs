import assert from "node:assert/strict";
const controls=new Map(),saved=new Map(),downloads=[];
function el(tag){
 return {tag,value:"",textContent:"",hidden:false,children:[],append(...xs){this.children.push(...xs);},
 replaceChildren(...xs){this.children=xs;},remove(){},click(){if(this.tag==="a")downloads.push(this);},addEventListener(){}};
}
function node(id){if(!controls.has(id))controls.set(id,el(id));return controls.get(id);}
function form(id,names){
 const f=node(id);f.fields=Object.fromEntries(names.split(" ").map(k=>[k,el("input")]));
 f.elements={namedItem:k=>f.fields[k]}; f.reset=()=>Object.values(f.fields).forEach(x=>x.value="");return f;
}
const rec=form("receive","ref party date deadline ht tva ttc evidence reason"), iss=form("issue","ref party label date ht tva approval");
globalThis.document={getElementById:node,createElement:el,body:el("body")};
globalThis.localStorage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};
globalThis.FormData=class {constructor(f){this.f=f;}*[Symbol.iterator](){for(const [k,v] of Object.entries(this.f.fields))if(k!=="approval"||v.value==="on")yield[k,v.value];}};
globalThis.fetch=async url=>({ok:true,json:async()=>({ocr:true,text:"Facture : F-103\nFournisseur : Atelier Atlas Fictif\nDate : 28/11/2026\nHT : 500,00 MAD\nTVA : 100,00 MAD\nTTC : 610,00 MAD"}),blob:async()=>new Blob(["fixture"])});
globalThis.window={print:()=>{}};
const realTimeout=globalThis.setTimeout;
globalThis.setTimeout=()=>0;
await import("../web/app.js");
const evt={preventDefault(){}};
await node("example").onclick();
await node("fixture").onclick();
assert.equal(rec.fields.ttc.value,"610,00");
node("freeze").onclick();
await node("example").onclick();assert.match(node("notice").textContent,/V1 protégée/);
await node("fixture").onclick();assert.equal(rec.fields.ttc.value,"610,00");
await node("ocr").onclick();assert.match(node("notice").textContent,/V1 protégée/);
window.confirm=()=>false;node("discard").onclick();
assert.match(node("check").textContent,/V1 conservée/);
rec.fields.evidence.value="F-103 bloc totaux";rec.fields.reason.value="Recalcul et échéance à vérifier";
rec.onsubmit(evt);assert.match(node("notice").textContent,/incohérent/);
rec.fields.ttc.value="600,00";rec.onsubmit(evt);
assert.match(node("notice").textContent,/V2 enregistrée/);
await node("fixture").onclick();node("freeze").onclick();
Object.entries({ttc:"600,00",evidence:"F-103",reason:"Recalcul"}).forEach(([k,v])=>rec.fields[k].value=v);
rec.onsubmit(evt);
assert.match(node("notice").textContent,/déjà enregistrée/);
window.confirm=()=>true;node("discard").onclick();
assert.equal(rec.fields.ref.value,"");
const entry={ref:"EX-01",party:"Client fictif",label:"Prestation de test",date:"2026-12-09",ht:"1000",tva:"200",approval:"on"};
function fillIssue(){for(const [k,v] of Object.entries(entry))iss.fields[k].value=v;}
fillIssue();iss.onsubmit(evt);fillIssue();iss.onsubmit(evt);
assert.match(node("notice").textContent,/déjà un spécimen/);
const db=JSON.parse([...saved.values()][0]);assert.equal(db.received.length,1);assert.equal(db.received[0].v1.mode,"transcription fournie F-103 (pas un OCR)");assert.equal(db.received[0].v1.fields.ttc,"610,00");assert.equal(db.received[0].v2.ttcCentimes,60000);assert.equal(db.issued.length,1);assert.equal(db.issued[0].ttcCentimes,120000);
node("register").children[1].children[0].onclick();
assert.match(node("printable").textContent,/SPÉCIMEN • NON VALABLE/);
node("report").onclick();assert.match(node("printable").textContent,/n’est pas un bilan comptable/);
node("json").onclick();node("csv").onclick();
const actual=await Promise.all(downloads.map(async a=>[a.download,await (await import("node:buffer")).resolveObjectURL(a.href).text()]));
assert.equal(JSON.parse(actual[0][1]).received[0].v2.ttcCentimes,60000);
assert.match(actual[1][1],/"600\.00"/);assert.match(actual[1][1],/"1200\.00"/);
globalThis.setTimeout=realTimeout;
console.log("OK – événements UI simulés : correction V1/V2, doublons, spécimen, synthèse et contenu des exports");

// Rechargement r?el du module avec le dossier sauvegard?.
await import("../web/app.js?reload");
assert.match(node("stats").textContent,/600[,.]00 MAD/);
assert.match(node("stats").textContent,/1.200[,.]00 MAD/);
const storageKey="lnia-facture-demo-v1";
const original=saved.get(storageKey);
saved.set(storageKey,'{"schemaVersion":1,"received":[{}],"issued":[]}');
await import("../web/app.js?corrupt");
assert.match(node("notice").textContent,/sauvegarde suspendue/);
fillIssue();iss.onsubmit(evt);
assert.equal(saved.get(storageKey),'{"schemaVersion":1,"received":[{}],"issued":[]}');
node("json").onclick();
const recovery=JSON.parse(await (await import("node:buffer")).resolveObjectURL(downloads.at(-1).href).text());
assert.equal(recovery.unreadableStorage,saved.get(storageKey));
saved.set(storageKey,original);
await import("../web/app.js?quota");
localStorage.setItem=()=>{throw Error("Quota");};
entry.ref="EX-02";fillIssue();iss.onsubmit(evt);
assert.match(node("notice").textContent,/Stockage indisponible/);
node("json").onclick();
const unsaved=JSON.parse(await (await import("node:buffer")).resolveObjectURL(downloads.at(-1).href).text());
assert.equal(unsaved.issued.length,2);
assert.equal(saved.get(storageKey),original);
console.log("OK – rechargement, stockage corrompu récupérable et quota indisponible");
