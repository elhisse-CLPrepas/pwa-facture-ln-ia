import {cents,fmt,draft,csvCell,validDate,validDatabase} from "./core.js";
const $=id=>document.getElementById(id);
const rec=$("receive"),issue=$("issue");
const key="lnia-facture-demo-v1";
const initial=()=>({schemaVersion:1,received:[],issued:[]});
let db=initial(),scan,url,raw="",mode="saisie manuelle",frozen=null,busy=false,provenance=null,workshop=null,unsupportedCurrency=false,documentBusy=false;
const notice=t=>{$("notice").textContent=t;};
let recovery=null,storageBlocked=false;
try{const v=localStorage.getItem(key);if(v){recovery=v;const x=JSON.parse(v);if(!validDatabase(x))throw Error();db=x;recovery=null;}}catch{storageBlocked=true;notice("Stockage local illisible ou indisponible : sauvegarde suspendue. Exportez le JSON pour récupérer les données ; utilisez ensuite un nouveau profil.");}
const clean=s=>String(s??"").trim();
const snap=f=>Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,clean(v)]));
const stamp=()=>new Date().toISOString();
function locked(){
 if(frozen||busy||documentBusy){notice("V1 protégée ou lecture en cours : validez la V2 ou abandonnez explicitement le contrôle avant de changer de pièce.");return true;}
 return false;
}
function fill(t,label){
 if(frozen)return;
 unsupportedCurrency=/\b(?:EUR|USD|GBP|CHF|CAD|AED)\b|[€$£]/i.test(t);
 raw=t;mode=label;$("raw").textContent=t;
 const a=draft(t);
 Object.entries(a).forEach(([k,v])=>rec.elements.namedItem(k).value=v);
 rec.elements.namedItem("evidence").value="";
 rec.elements.namedItem("reason").value="";
 frozen=null;
 calc();notice(unsupportedCurrency?"Devise autre que MAD détectée : validation bloquée dans cet atelier MAD.":"Relisez les champs avec la pièce, puis conservez la V1.");
}
function show(file){
 if(frozen)return;
 provenance=null;unsupportedCurrency=false;scan=file;
 if(url)URL.revokeObjectURL(url);
 url=URL.createObjectURL(file);$("preview").src=url;$("preview").hidden=false;
 rec.reset(); frozen=null;raw="";mode="saisie manuelle";$("raw").textContent="";calc();
}
$("scan").onchange=e=>{
 if(locked()){e.currentTarget.value="";return;}
 const f=e.currentTarget.files[0];if(!f)return;
 if(!["image/png","image/jpeg"].includes(f.type)||f.size>5*1024*1024){notice("Choisissez un PNG/JPEG valide de 5 Mio maximum.");return;}
 show(f);notice("Scan prêt. Lancez la lecture locale ou saisissez les champs.");
};
const ex="./exemples/F-103-scan-fictif.png";
$("example").onclick=async()=>{if(locked())return false;try{const r=await fetch(ex);if(!r.ok)throw Error();show(new File([await r.blob()],"F-103-scan-fictif.png",{type:"image/png"}));notice("Scan F-103 affiché. Lancez l’OCR.");return true;}catch{notice("Scan de démonstration indisponible.");return false;}};
$("fixture").onclick=async()=>{if(!await $("example").onclick())return;fill("Facture : F-103\nFournisseur : Atelier Atlas Fictif\nDate : 28/11/2026\nHT : 500,00 MAD\nTVA : 100,00 MAD\nTTC : 610,00 MAD\nEcheance :", "transcription fournie F-103 (pas un OCR)");};
$("ocr").onclick=async()=>{
 if(locked())return;
 if(!scan||busy){if(!scan)notice("Chargez d’abord un scan.");return;}
 const current=scan;busy=true;$("ocr").disabled=true;
 try{const {recognize}=await import('./documents.js');const text=await recognize(current,t=>$("ocrState").textContent=t);if(scan===current)fill(text,"OCR navigateur");}
 catch(e){notice("Lecture impossible : "+e.message+". Utilisez la saisie manuelle ou la transcription fournie.");}
 finally{busy=false;$("ocr").disabled=false;$("ocrState").textContent="OCR dans le navigateur ; aucun document transmis.";}
};
$("ocrState").textContent="OCR dans le navigateur (modèle eng) ; première lecture plus lente. Aucun document transmis.";

function calc(){
 const d=snap(rec),out=[];
 try{const sum=cents(d.ht)+cents(d.tva), read=cents(d.ttc);out.push("TTC recalculé : "+fmt(sum)+(sum!==read?" • Écart : "+fmt(read-sum):" • Cohérent"));}catch{out.push("Renseignez les trois montants pour contrôler le TTC.");}
 if(!d.deadline)out.push("Échéance : à vérifier.");
 if(frozen)out.push("V1 conservée : TTC "+frozen.fields.ttc+" MAD.");
 $("check").textContent=out.join(" ");
}
rec.addEventListener("input",calc);
$("freeze").onclick=()=>{
 if(busy||documentBusy){notice("Attendez la fin de la lecture OCR avant de conserver la V1.");return;}
 const d=snap(rec);
 if(frozen){notice("V1 déjà conservée. Modifiez seulement les champs de V2.");return;}
 if(!d.ref){notice("Renseignez d’abord la référence.");return;}
 frozen={fields:d,raw,mode,sourceName:provenance?.sourceName??scan?.name??null,provenance,at:stamp()};calc();notice("V1 conservée. Vous pouvez corriger et justifier en V2.");
};
$("discard").onclick=()=>{
 if(busy||documentBusy){notice("Attendez la fin de la lecture OCR.");return;}
 if(!window.confirm("Abandonner le contrôle en cours et sa V1 non validée ? Exportez le JSON avant si vous souhaitez la conserver."))return;
 frozen=null;rec.reset();raw="";mode="saisie manuelle";scan=null;
 $("raw").textContent="";$("scan").value="";$("preview").hidden=true;
 if(url){URL.revokeObjectURL(url);url=null;}
 calc();notice("Contrôle abandonné. Vous pouvez charger une nouvelle pièce.");
};
function save(){
 if(storageBlocked)return false;
 try{localStorage.setItem(key,JSON.stringify(db));return true;}catch{return false;}
}
function current(text){const ok=save();render();notice(text+(ok?"":" Stockage indisponible : exportez maintenant, sans recharger."));}
const eq=(a,b)=>a.toLocaleLowerCase("fr")===b.toLocaleLowerCase("fr");
rec.onsubmit=e=>{
 e.preventDefault();if(!frozen){notice("Conservez la V1 avant validation.");return;}
 const d=snap(rec);try{
 if(unsupportedCurrency)throw Error("Devise non prise en charge : aucune conversion automatique vers MAD.");
 if(!d.ref||!d.party||!d.evidence||!d.reason)throw Error("Référence, fournisseur, source et motif sont requis.");
 if(!validDate(d.date)||(d.deadline&&!validDate(d.deadline)))throw Error("Date de facture ou échéance invalide.");
 const ht=cents(d.ht),tva=cents(d.tva),ttc=cents(d.ttc);
 if(ht+tva!==ttc)throw Error("TTC incohérent : corrigez avant de valider.");
 if(db.received.some(x=>eq(x.v2.ref,d.ref)&&eq(x.v2.party,d.party)))throw Error("Cette facture est déjà enregistrée pour ce fournisseur.");
 db.received.push({v1:frozen,v2:{...d,htCentimes:ht,tvaCentimes:tva,ttcCentimes:ttc},at:stamp(),decision:d.deadline?"Contrôlée pour la démonstration":"Contrôlée pour la démonstration ; échéance à vérifier"});
 workshop?.reviewed(db.received.at(-1)).catch(e=>notice("Contrôle enregistré ; dossier documentaire non sauvegardé : "+e.message));
 rec.reset();frozen=null;provenance=null;raw="";mode="saisie manuelle";$("raw").textContent="";scan=null;$("scan").value="";$("preview").hidden=true;if(url){URL.revokeObjectURL(url);url=null;}calc();current("V2 enregistrée avec sa V1 et son contrôle.");
 }catch(err){notice(err.message);}
};
function renderIssue(){const d=snap(issue);try{$("issueTotal").textContent="TTC calculé : "+fmt(cents(d.ht)+cents(d.tva));}catch{$("issueTotal").textContent="Renseignez HT et TVA pour calculer le TTC.";}}
issue.oninput=renderIssue;
issue.onsubmit=e=>{
 e.preventDefault();const d=snap(issue);
 try{if(!d.ref||!d.party||!d.label||d.approval!=="on")throw Error("Renseignez les champs et confirmez le contrôle.");
 if(db.issued.some(x=>eq(x.ref,d.ref)))throw Error("Cette référence de travail a déjà un spécimen.");
 if(!validDate(d.date))throw Error("Date du spécimen invalide.");
 const ht=cents(d.ht),tva=cents(d.tva);
 db.issued.push({...d,id:"DEMO-"+String(db.issued.length+1).padStart(4,"0"),htCentimes:ht,tvaCentimes:tva,ttcCentimes:ht+tva,at:stamp()});issue.reset();renderIssue();current("Spécimen enregistré, aucun envoi.");
 }catch(err){notice(err.message);}
};
const total=(list,f)=>list.reduce((n,x)=>n+f(x),0);
function summary(){return db.received.length+" facture(s) reçue(s) contrôlée(s) : "+fmt(total(db.received,x=>x.v2.ttcCentimes))+" TTC. "+db.issued.length+" spécimen(s) émis : "+fmt(total(db.issued,x=>x.ttcCentimes))+" TTC. Échéances à vérifier : "+db.received.filter(x=>!x.v2.deadline).length+".";}
function print(s){$("printable").textContent=s;window.print();}
function specimen(d){return "SPÉCIMEN • NON VALABLE\n\n"+d.id+" • "+d.date+"\nClient fictif : "+d.party+"\nObjet : "+d.label+"\nHT : "+fmt(d.htCentimes)+"\nTVA saisie (exercice) : "+fmt(d.tvaCentimes)+"\nTTC : "+fmt(d.ttcCentimes)+"\n\nAucun envoi ni valeur fiscale ou comptable.";}
function render(){
 $("stats").textContent=summary();const ul=$("register");ul.replaceChildren();
 for(const x of db.received){const li=document.createElement("li");li.textContent=x.v2.ref+" • reçue • "+fmt(x.v2.ttcCentimes)+" • "+x.decision;ul.append(li);}
 for(const x of db.issued){const li=document.createElement("li"),b=document.createElement("button");li.textContent=x.id+" • SPÉCIMEN • NON VALABLE • "+fmt(x.ttcCentimes);b.textContent="Imprimer";b.onclick=()=>print(specimen(x));li.append(b);ul.append(li);}
}
function download(name,data,type){
 const u=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement("a");a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);
}
$("json").onclick=()=>download("LN-IA-dossier-demo.json",JSON.stringify({...db,exportedAt:stamp(),pendingV1:frozen,...(recovery!==null?{unreadableStorage:recovery}:{})},null,2),"application/json;charset=utf-8");
$("csv").onclick=()=>{
 const rows=[["Type","Référence","Tiers fictif","Date","TTC MAD","Décision"],...db.received.map(x=>["reçue",x.v2.ref,x.v2.party,x.v2.date,(x.v2.ttcCentimes/100).toFixed(2),x.decision]),...db.issued.map(x=>["spécimen",x.id,x.party,x.date,(x.ttcCentimes/100).toFixed(2),"Non valable"])];
 download("LN-IA-registre-demo.csv","\uFEFF"+rows.map(row=>row.map(csvCell).join(";")).join("\r\n"),"text/csv;charset=utf-8");
};
$("report").onclick=()=>print("LN-IA • SYNTHÈSE PÉDAGOGIQUE\n\n"+summary()+"\n\n"+[...db.received.map(x=>x.v2.ref+" • "+x.v2.evidence+" • "+x.v2.reason),...db.issued.map(x=>x.id+" • "+fmt(x.ttcCentimes)+" • SPÉCIMEN")].join("\n")+"\n\nCe document n’est pas un bilan comptable.");
render();calc();renderIssue();if(!import.meta.env?.DEV&&"serviceWorker"in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});

if(document.querySelector){
 const {initNavigation,navigate}=await import("./navigation.js");initNavigation();
 const {startWorkshop}=await import('./workshop.js');
 workshop=await startWorkshop({locked,onSelect:()=>navigate(2),onExtracting:v=>{documentBusy=v;},notify:notice,ledger:()=>({...db,pendingV1:frozen}),restoreLedger:(value,checkOnly=false)=>{
  if(!validDatabase(value)||storageBlocked)return false;
  if(!checkOnly){db=value;current("Registre restauré.");}return true;
 },load:async(file,text,label,origin)=>{if(frozen)return;show(file);provenance=origin;fill(text,label);rec.elements.namedItem('evidence').value=origin.documentId+', page '+origin.page;navigate(3);}});
}
