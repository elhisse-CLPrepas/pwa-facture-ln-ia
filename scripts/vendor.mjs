import {mkdir,copyFile,cp,readdir,writeFile,readFile} from 'node:fs/promises';
const root='web/vendor';await mkdir(root,{recursive:true});
for(const [src,dst] of [['pdfjs-dist/build/pdf.mjs','pdf/pdf.mjs'],['pdfjs-dist/build/pdf.worker.mjs','pdf/pdf.worker.mjs'],['tesseract.js/dist/tesseract.min.js','ocr/tesseract.min.js'],['tesseract.js/dist/worker.min.js','ocr/worker.min.js'],['jszip/dist/jszip.min.js','zip/jszip.min.js'],['@tesseract.js-data/eng/4.0.0/eng.traineddata.gz','lang/eng.traineddata.gz']]){
 await mkdir(root+'/'+dst.slice(0,dst.lastIndexOf('/')),{recursive:true});await copyFile('node_modules/'+src,root+'/'+dst);
}
await mkdir(root+'/ocr/core',{recursive:true});
for(const f of await readdir('node_modules/tesseract.js-core'))if(f.endsWith('.wasm')||f.endsWith('.wasm.js'))await copyFile('node_modules/tesseract.js-core/'+f,root+'/ocr/core/'+f);
for(const dir of ['cmaps','standard_fonts','wasm'])await cp('node_modules/pdfjs-dist/'+dir,root+'/pdf/'+dir,{recursive:true});
const deps=['pdfjs-dist','tesseract.js','tesseract.js-core','@tesseract.js-data/eng','jszip'];let notes='# Ressources distribuées localement\n\n';
for(const dep of deps){const pkg=JSON.parse(await readFile('node_modules/'+dep+'/package.json','utf8'));notes+=dep+' '+pkg.version+' — '+(pkg.license||'voir source')+'\n';for(const f of ['LICENSE','LICENSE.md','LICENSE.txt']){try{await copyFile('node_modules/'+dep+'/'+f,root+'/'+dep.replaceAll('/','-')+'-'+f);}catch{}}}
notes+='\nModèle eng : tessdata, Apache-2.0. Source : https://github.com/tesseract-ocr/tessdata. Distribution npm @tesseract.js-data/eng 1.0.0.\n';await writeFile(root+'/VERSIONS.txt',notes);
console.log('Ressources PDF/OCR/ZIP copiées localement.');
