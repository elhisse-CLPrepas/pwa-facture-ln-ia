import assert from "node:assert/strict";
import vm from "node:vm";
import {readFile} from "node:fs/promises";
const listeners={},entries=new Map();let fail=false,status=200,body="version récente",writes=0;
const cache={addAll:async()=>{},match:async r=>entries.get(typeof r==="string"?r:r.url)?.clone(),put:async(r,v)=>{writes++;entries.set(typeof r==="string"?r:r.url,v);}};
const context={URL,Response,Promise,self:{location:{origin:"http://127.0.0.1:8792"},registration:{scope:"http://127.0.0.1:8792/"},addEventListener:(k,v)=>listeners[k]=v},caches:{open:async()=>cache},fetch:async()=>{if(fail)throw Error("offline");return new Response(body,{status});}};
vm.runInNewContext(await readFile(new URL("../web/sw.js",import.meta.url),"utf8"),context);
function request(path,method="GET"){
 let result;listeners.fetch({request:{url:"http://127.0.0.1:8792"+path,method},respondWith:p=>result=p});return result;
}
assert.equal(await (await request("/app.js")).text(),"version récente");
fail=true;assert.equal(await (await request("/app.js")).text(),"version récente");
assert.equal((await request("/core.js")).status,503);
assert.equal(request("/api/status"),undefined);
assert.equal(request("/api/ocr","POST"),undefined);
fail=false;status=404;await request("/app.js");assert.equal(writes,1);
fail=true;assert.equal(await (await request("/app.js")).text(),"version récente");
fail=false;status=200;cache.put=async()=>{throw Error("quota");};
assert.equal((await request("/app.js")).status,200);
console.log("OK – actualisation du cache, repli hors connexion, erreurs et API exclue");

assert.equal(request('/participant-scan.png'),undefined);
assert.equal(request('/dossier.json'),undefined);
fail=false;status=200;cache.put=async(r,v)=>entries.set(typeof r==="string"?r:r.url,v);
assert.equal((await request('/vendor/pdf/pdf.mjs')).status,200);
fail=true;assert.equal((await request('/vendor/pdf/pdf.mjs')).status,200);
console.log('OK – ressources techniques accessibles hors connexion après chargement, documents participants hors cache');

fail=false;status=200;await request('/');fail=true;
assert.equal((await request('/#etape-5')).status,200);
console.log('OK – rechargement hors connexion depuis un fragment de navigation');
