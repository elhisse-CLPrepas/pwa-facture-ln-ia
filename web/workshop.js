import {csvCell} from './core.js';
import {LIMITS,inspectFile,fingerprint,renderSource,transformImage,png,recognize,zipLibrary,saveBlob,documentStore} from './documents.js';
const $=id=>document.getElementById(id);
export async function startWorkshop({locked,load,ledger,restoreLedger,notify,onExtracting,onSelect}){
 const store=documentStore();let docs=[],active=null,source=null,prepared=null,pageText='',pageNumber=1,working=false,storageWarning=false;
 const say=t=>{$('workshopStatus').textContent=t+(storageWarning?' Sauvegarde navigateur indisponible : exportez le ZIP avant de recharger.':'');};
 const run=fn=>async()=>{if(working){say('Une opération est déjà en cours.');return;}working=true;try{await fn();}catch(e){say(e.message+' Les documents restent disponibles en mémoire ; exportez avant de recharger.');}finally{working=false;}};
 const persist=async d=>{try{await store.put(d);}catch{storageWarning=true;say('Document conservé en mémoire.');}};
 function list(){const ul=$('documents');ul.replaceChildren();for(const d of docs){const li=document.createElement('li'),b=document.createElement('button');b.textContent='Pièce '+(docs.indexOf(d)+1)+' • '+d.name+' • '+d.status;b.onclick=run(async()=>{if(locked())return;await select(d);});li.append(b);ul.append(li);} $('documentCount').textContent=docs.length+' document(s) dans le dossier pédagogique.';}
 function paint(canvas,id){const target=$(id);target.width=canvas.width;target.height=canvas.height;target.getContext('2d').drawImage(canvas,0,0);target.hidden=false;}
 function settings(){return Object.fromEntries(['angle','left','top','right','bottom'].map(k=>[k,Number($(k).value)]));}
 function preview(){if(!source)return;prepared=transformImage(source,settings());paint(prepared,'preparedCanvas');}
 async function select(d,page=1){
  const result=await renderSource(d.original,d.kind,page);active=d;source=result.canvas;pageText=result.text;pageNumber=page;
  $('pageNumber').value=String(page);$('pageNumber').max=String(result.pages);$('pageCount').textContent='/ '+result.pages;
  for(const k of ['angle','left','top','right','bottom'])$(k).value='0';
  paint(source,'sourceCanvas');preview();onSelect();say(d.id+' • page '+page+' • original conservé.');
 }
 $('incoming').onchange=run(async()=>{
  if(locked())return;const files=[...$('incoming').files];if(files.length+docs.length>LIMITS.files)throw Error('Dossier limité à 10 fichiers.');
  const results=[];for(const f of files){try{
   const kind=await inspectFile(f),hash=await fingerprint(f);if(docs.some(d=>d.hash===hash)){results.push(f.name+' : doublon de fichier refusé');continue;}
   const view=await renderSource(f,kind);const id='DOC-'+crypto.randomUUID();
   const d={id,name:f.name,kind,hash,channel:$('channel').value,importedAt:new Date().toISOString(),status:'à contrôler',pages:view.pages,original:f,normalized:[],reviews:[]};
   docs.push(d);await persist(d);results.push(f.name+' : reçu');
  }catch(e){results.push(f.name+' : '+e.message);}}
  list();say(results.join(' | '));$('incoming').value='';
 });
 $('showPage').onclick=run(async()=>{if(locked())return;if(!active)throw Error('Sélectionnez un document.');await select(active,Number($('pageNumber').value));});
 $('preparePreview').onclick=run(async()=>{if(locked())return;preview();});
 $('savePrepared').onclick=run(async()=>{
  if(locked())return;if(!active)throw Error('Sélectionnez un document.');preview();
  const blob=await png(prepared);const item={page:pageNumber,at:new Date().toISOString(),settings:settings(),blob,hash:await fingerprint(blob)};
  active.normalized=active.normalized.filter(x=>x.page!==pageNumber);active.normalized.push(item);await persist(active);say('Préparation validée pour la page '+pageNumber+'. Original inchangé.');
 });
 $('extractPage').onclick=run(async()=>{
  if(locked())return;if(!active)throw Error('Sélectionnez un document.');
  const chosen=active.normalized.find(x=>x.page===pageNumber);const transformed=chosen&&Object.values(chosen.settings).some(Boolean);
  onExtracting(true);try{say('Extraction en cours…');
  const image=chosen?.blob||await png(source);
  const text=pageText.trim()&&!transformed?pageText:await recognize(image,say);
  const mode=pageText.trim()&&!transformed?'texte PDF navigateur':'OCR navigateur';
  await load(new File([image],active.id+'-p'+pageNumber+'.png',{type:'image/png'}),text,mode,{documentId:active.id,sourceName:active.name,hash:active.hash,page:pageNumber,channel:active.channel});
  say('Proposition chargée dans le formulaire de contrôle : '+mode+'. Relisez la page avant validation.');}finally{onExtracting(false);}
 });
 $('rejectDocument').onclick=run(async()=>{if(locked())return;if(!active)throw Error('Sélectionnez un document.');const reason=window.prompt('Motif du refus pédagogique :');if(!reason?.trim())return;active.status='refusé';active.rejection={reason:reason.trim(),at:new Date().toISOString()};await persist(active);list();say('Refus enregistré ; original conservé.');});
 $('exportWorkshop').onclick=run(async()=>{
  const Zip=await zipLibrary(),zip=new Zip(),manifest=[];
  for(const d of docs){
   const ext=d.kind==='application/pdf'?'pdf':d.kind==='image/png'?'png':'jpg',path='01-RECEPTION/'+d.id+'.'+ext;
   zip.file(path,d.original);const preparedPaths=[];
   for(const n of d.normalized){const p='02-NORMALISES/'+d.id+'-p'+n.page+'.png';zip.file(p,n.blob);preparedPaths.push({...n,blob:undefined,path:p});}
   const {original,normalized,...meta}=d;manifest.push({...meta,path,normalized:preparedPaths});
   zip.file((d.status==='validé pour la démonstration'?'04-VALIDES-DEMO/':'03-A-CONTROLER/')+d.id+'.json',JSON.stringify({...meta,normalized:preparedPaths},null,2));
  }
  const register=ledger();
  zip.file('05-EXPORTS/dossier.json',JSON.stringify({schemaVersion:1,exportedAt:new Date().toISOString(),documents:manifest,ledger:register},null,2));
  const rows=[['Type','Référence','Tiers fictif','Date','TTC MAD'],...register.received.map(r=>['reçue',r.v2.ref,r.v2.party,r.v2.date,(r.v2.ttcCentimes/100).toFixed(2)]),...register.issued.map(r=>['spécimen',r.id,r.party,r.date,(r.ttcCentimes/100).toFixed(2)])];
  zip.file('05-EXPORTS/registre.csv','\uFEFF'+rows.map(r=>r.map(csvCell).join(';')).join('\r\n'));
  zip.file('05-EXPORTS/synthese.txt','SYNTHÈSE PÉDAGOGIQUE — NON VALABLE\n'+docs.length+' document(s) reçu(s), dont '+docs.filter(d=>d.status==='refusé').length+' refusé(s).\n'+register.received.length+' facture(s) contrôlée(s). '+register.issued.length+' spécimen(s) distinct(s).\nCe document ne constitue pas un bilan comptable.');
  saveBlob('ATELIER-FACTURES.zip',await zip.generateAsync({type:'blob',compression:'DEFLATE'}));say('ZIP exporté : originaux, préparations et données de contrôle.');
 });
 $('restoreWorkshop').onchange=run(async()=>{
  if(locked())return;if(docs.length||ledger().received.length||ledger().issued.length)throw Error('Restaurez dans un atelier vide, avec un nouveau profil de navigateur.');
  const file=$('restoreWorkshop').files[0];if(!file)return;if(file.size>120*1024*1024)throw Error('ZIP limité à 120 Mio.');
  const Zip=await zipLibrary(),zip=await Zip.loadAsync(file),entry=zip.file('05-EXPORTS/dossier.json');if(!entry)throw Error('Dossier de sauvegarde absent.');
  // Les tailles décompressées sont vérifiées avant lecture pour limiter les archives abusives.
  let size=0;for(const f of Object.values(zip.files)){size+=f._data?.uncompressedSize||0;}if(size>200*1024*1024)throw Error('Archive décompressée trop volumineuse.');
  const m=JSON.parse(await entry.async('string'));if(m.schemaVersion!==1||!Array.isArray(m.documents)||m.documents.length>10)throw Error('Version de sauvegarde invalide.');
  const staged=[];const ids=new Set();
  for(const d of m.documents){
   if(typeof d.id!=='string'||!/^DOC-[a-zA-Z0-9-]+$/.test(d.id)||ids.has(d.id)||typeof d.name!=='string'||!Array.isArray(d.normalized)||!Array.isArray(d.reviews))throw Error('Document de sauvegarde invalide.');ids.add(d.id);
   const expected='01-RECEPTION/'+d.id+'.'+(d.kind==='application/pdf'?'pdf':d.kind==='image/png'?'png':'jpg');
   if(d.path!==expected||!zip.file(expected))throw Error('Original manquant.');
   const original=new File([await zip.file(expected).async('blob')],d.name,{type:d.kind});await inspectFile(original);if(await fingerprint(original)!==d.hash)throw Error('Empreinte originale différente.');await renderSource(original,d.kind);
   const normalized=[];for(const n of d.normalized){if(!Number.isInteger(n.page)||n.page<1||n.page>d.pages||n.path!=='02-NORMALISES/'+d.id+'-p'+n.page+'.png'||!zip.file(n.path))throw Error('Préparation invalide.');const blob=await zip.file(n.path).async('blob');await inspectFile(new File([blob],n.path.split('/').at(-1),{type:'image/png'}));if(await fingerprint(blob)!==n.hash)throw Error('Empreinte de préparation différente.');await renderSource(blob,'image/png');normalized.push({...n,blob});}
   staged.push({...d,original,normalized});
  }
  // Valider l'ensemble du registre et les liens avant toute écriture.
  if(!restoreLedger(m.ledger,true))throw Error('Registre invalide.');
  for(const r of m.ledger.received)if(r.v1.provenance&&!ids.has(r.v1.provenance.documentId))throw Error('Lien de provenance manquant.');
  await store.putMany(staged);
  restoreLedger(m.ledger);docs=staged;list();say('Dossier restauré. Vérifiez le registre et les originaux.');$('restoreWorkshop').value='';
 });
 try{docs=await store.all();list();}catch{storageWarning=true;say('Stockage navigateur indisponible : conservez la session et exportez le ZIP.');}
 return {async reviewed(record){const d=docs.find(x=>x.id===record.v1.provenance?.documentId);if(!d)return;d.reviews.push(record);d.status='validé pour la démonstration';await persist(d);list();},async openExample(file){if(locked())return;const kind=await inspectFile(file),hash=await fingerprint(file);let d=docs.find(x=>x.hash===hash);if(!d){if(docs.length>=10)throw Error('Dossier limité à 10 fichiers.');const view=await renderSource(file,kind);d={id:'DOC-'+crypto.randomUUID(),name:file.name,kind,hash,channel:'exemple fictif',importedAt:new Date().toISOString(),status:'à contrôler',pages:view.pages,original:file,normalized:[],reviews:[]};docs.push(d);await persist(d);list();}await select(d);}};
}
