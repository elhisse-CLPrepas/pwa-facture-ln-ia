import {cp,mkdir,readdir,lstat,readFile,writeFile} from 'node:fs/promises';
import JSZip from 'jszip';
const destination='dist/site-'+new Date().toISOString().replaceAll(/[:.]/g,'-');await mkdir(destination,{recursive:true});
async function check(dir){for(const f of await readdir(dir,{withFileTypes:true})){const p=dir+'/'+f.name;if((await lstat(p)).isSymbolicLink())throw Error('Lien symbolique interdit : '+p);if(f.isDirectory())await check(p);}}
await check('web');await cp('web',destination,{recursive:true});const zip=new JSZip();
async function add(dir,prefix=''){for(const f of await readdir(dir,{withFileTypes:true})){const p=dir+'/'+f.name;if(f.isDirectory())await add(p,prefix+f.name+'/');else zip.file(prefix+f.name,await readFile(p));}}
await add(destination);await writeFile('dist/PWA-FACTURE-LN-IA-site.zip',await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'}));console.log('Site statique prêt : '+destination+' et dist/PWA-FACTURE-LN-IA-site.zip');
