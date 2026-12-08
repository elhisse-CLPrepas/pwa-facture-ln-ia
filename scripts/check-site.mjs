import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
const root='dist/vite';const html=await readFile(root+'/index.html','utf8');
assert.match(html,/href=".\/manifest.webmanifest"/);
const manifest=JSON.parse(await readFile(root+'/manifest.webmanifest','utf8'));
assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');assert.equal(manifest.display,'standalone');
for(const icon of manifest.icons){assert.ok((await stat(root+'/'+icon.src)).size>0);}
const sw=await readFile(root+'/sw.js','utf8');const files=JSON.parse(/const FILES=(.*?);/.exec(sw)[1]);
for(const f of files)await stat(root+'/'+(f==='./'?'index.html':f));
async function check(dir){for(const f of await readdir(dir,{withFileTypes:true})){assert.ok(!/^(?:\.git|\.env|node_modules|serveur.py)$/.test(f.name),f.name);if(f.isDirectory())await check(dir+'/'+f.name);}}
await check(root);console.log('Paquet public vérifié : manifeste, icônes et précache cohérents.');
