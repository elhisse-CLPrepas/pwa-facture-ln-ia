import {cp,mkdir,readdir,lstat,readFile,writeFile} from 'node:fs/promises';
import JSZip from 'jszip';
import {build} from 'vite';
await build();
const destination='dist/vite';
async function check(dir){for(const f of await readdir(dir,{withFileTypes:true})){const p=dir+'/'+f.name;if((await lstat(p)).isSymbolicLink())throw Error('Lien symbolique interdit : '+p);if(f.isDirectory())await check(p);}}
await check('web');
for(const name of ['vendor','exemples','guide-assets','guide.html','guide.css','guide.pdf','manifest.webmanifest','icone-192.png','icone-512.png','.htaccess','.nojekyll'])await cp('web/'+name,destination+'/'+name,{recursive:true});
let html=await readFile(destination+'/index.html','utf8');html=html.replace(/href="[^"]+\.webmanifest"/,'href="./manifest.webmanifest"').replace("style-src 'self' 'unsafe-inline';","style-src 'self';");await writeFile(destination+'/index.html',html);
// Les chemins d’assets dépendent du build Vite : le cache suit ses empreintes.
const assets=(await readdir(destination+'/assets')).filter(f=>/\.(?:js|css|png)$/.test(f)).map(f=>'./assets/'+f);
let sw=await readFile('web/sw.js','utf8');sw=sw.replace(/const NAME=.*?;/,'const NAME="pwa-facture-ln-ia-vite-'+Date.now()+'";').replace(/const FILES=.*?;/,'const FILES='+JSON.stringify(['./','./index.html','./manifest.webmanifest','./icone-192.png','./icone-512.png',...assets])+';');await writeFile(destination+'/sw.js',sw);
const zip=new JSZip();
async function add(dir,prefix=''){for(const f of await readdir(dir,{withFileTypes:true})){const p=dir+'/'+f.name;if(f.isDirectory())await add(p,prefix+f.name+'/');else zip.file(prefix+f.name,await readFile(p));}}
await add(destination);await writeFile('dist/PWA-FACTURE-LN-IA-site.zip',await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'}));console.log('Site statique prêt : '+destination+' et dist/PWA-FACTURE-LN-IA-site.zip');
