// Toutes les ressources proviennent de la même origine ; aucun document n'est envoyé.
export const LIMITS={files:10,bytes:10*1024*1024,pages:12,pixels:12_000_000};
const local=p=>new URL(p,document.baseURI).href;
let pdfLib,ocrPromise;
export async function pdfLibrary(){
 if(!pdfLib){pdfLib=await import(/* @vite-ignore */ local('./vendor/pdf/pdf.mjs'));pdfLib.GlobalWorkerOptions.workerSrc=local('./vendor/pdf/pdf.worker.mjs');}return pdfLib;
}
export async function inspectFile(file){
 if(!file.size||file.size>LIMITS.bytes)throw Error('Fichier vide ou supérieur à 10 Mio.');
 const b=new Uint8Array(await file.slice(0,8).arrayBuffer());
 const kind=b[0]===0x25&&b[1]===0x50&&b[2]===0x44&&b[3]===0x46?'application/pdf':b[0]===137&&b[1]===80&&b[2]===78&&b[3]===71&&b[4]===13&&b[5]===10&&b[6]===26&&b[7]===10?'image/png':b[0]===255&&b[1]===216&&b[2]===255?'image/jpeg':'';
 const ext=kind==='application/pdf'?/\.pdf$/i:kind==='image/png'?/\.png$/i:/\.jpe?g$/i;
 if(!kind||!ext.test(file.name)||(file.type&&file.type!==kind))throw Error('Extension, type ou signature PDF/PNG/JPEG incohérents.');
 return kind;
}
export async function fingerprint(blob){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');}
export async function openPdf(blob){
 const pdf=await pdfLibrary();
 const task=pdf.getDocument({data:new Uint8Array(await blob.arrayBuffer()),isEvalSupported:false,enableXfa:false,cMapUrl:local('./vendor/pdf/cmaps/'),cMapPacked:true,standardFontDataUrl:local('./vendor/pdf/standard_fonts/'),wasmUrl:local('./vendor/pdf/wasm/')});
 task.onPassword=()=>task.destroy();
 try{const doc=await task.promise;if(doc.numPages>LIMITS.pages){await task.destroy();throw Error('PDF limité à 12 pages.');}doc.release=()=>task.destroy();return doc;}catch(e){throw Error('PDF illisible, protégé ou non pris en charge. '+e.message);}
}
export async function renderSource(blob,kind,page=1){
 const canvas=document.createElement('canvas');let text='',pages=1;
 if(kind==='application/pdf'){
  const pdf=await openPdf(blob);
  try{
   pages=pdf.numPages;if(page<1||page>pages)throw Error('Page invalide.');
   const p=await pdf.getPage(page),base=p.getViewport({scale:1});
   const scale=Math.min(2,Math.sqrt(LIMITS.pixels/(base.width*base.height)));
   const v=p.getViewport({scale});canvas.width=Math.floor(v.width);canvas.height=Math.floor(v.height);
   await p.render({canvasContext:canvas.getContext('2d'),viewport:v}).promise;
   const content=await p.getTextContent();let lastY;
   for(const item of content.items){if(!('str'in item))continue;const y=item.transform[5];if(lastY!==undefined&&Math.abs(y-lastY)>3)text+='\n';text+=item.str+(item.hasEOL?'\n':' ');lastY=y;}
  }finally{await pdf.release();}
 }else{
  const image=await createImageBitmap(blob);
  try{if(image.width*image.height>LIMITS.pixels)throw Error('Image supérieure à 12 mégapixels : réduisez sa résolution avant import.');canvas.width=image.width;canvas.height=image.height;canvas.getContext('2d').drawImage(image,0,0);}finally{image.close();}
 }
 return {canvas,text,pages};
}
export function transformImage(source,{angle=0,left=0,top=0,right=0,bottom=0}={}){
 if([left,top,right,bottom].some(n=>!Number.isFinite(n)||n<0||n>45)||left+right>=90||top+bottom>=90||!Number.isFinite(angle)||Math.abs(angle)>360)throw Error('Recadrage ou angle invalide.');
 const x=source.width*left/100,y=source.height*top/100,w=source.width*(1-(left+right)/100),h=source.height*(1-(top+bottom)/100);
 const a=angle*Math.PI/180,c=document.createElement('canvas');c.width=Math.ceil(Math.abs(w*Math.cos(a))+Math.abs(h*Math.sin(a)));c.height=Math.ceil(Math.abs(w*Math.sin(a))+Math.abs(h*Math.cos(a)));
 if(c.width*c.height>LIMITS.pixels*2)throw Error('Image préparée trop volumineuse.');
 const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.translate(c.width/2,c.height/2);ctx.rotate(a);ctx.drawImage(source,x,y,w,h,-w/2,-h/2,w,h);return c;
}
export const png=canvas=>new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Image impossible à enregistrer.')),'image/png'));
export async function recognize(image,onProgress=()=>{}){
 if(!ocrPromise)ocrPromise=(async()=>{
  if(!globalThis.Tesseract)await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=local('./vendor/ocr/tesseract.min.js');s.onload=resolve;s.onerror=()=>reject(Error('Moteur OCR indisponible.'));document.head.append(s);});
  return Tesseract.createWorker('eng',1,{workerPath:local('./vendor/ocr/worker.min.js'),corePath:local('./vendor/ocr/core/'),langPath:local('./vendor/lang/'),workerBlobURL:false,cacheMethod:'none',logger:m=>onProgress(m.status+' '+Math.round((m.progress||0)*100)+' %')});
 })().catch(e=>{ocrPromise=null;throw e;});
 const worker=await ocrPromise;const {data}=await worker.recognize(image);return data.text;
}
export async function zipLibrary(){
 if(!globalThis.JSZip)await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=local('./vendor/zip/jszip.min.js');s.onload=resolve;s.onerror=()=>reject(Error('Export ZIP indisponible.'));document.head.append(s);});return globalThis.JSZip;
}
export function saveBlob(name,blob){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);}
export function documentStore(){
 let connection;
 const open=()=>connection??=new Promise((resolve,reject)=>{const r=indexedDB.open('lnia-atelier-documents',1);r.onupgradeneeded=()=>r.result.createObjectStore('documents',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Fermez les autres onglets de cet atelier.'));});
 return {async putMany(values){const db=await open();return new Promise((resolve,reject)=>{const t=db.transaction('documents','readwrite');for(const value of values)t.objectStore('documents').put(value);t.oncomplete=()=>resolve();t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error);});},async all(){const db=await open();return new Promise((resolve,reject)=>{const r=db.transaction('documents').objectStore('documents').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});},async put(value){const db=await open();return new Promise((resolve,reject)=>{const t=db.transaction('documents','readwrite');t.objectStore('documents').put(value);t.oncomplete=()=>resolve();t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error);});}};
}
