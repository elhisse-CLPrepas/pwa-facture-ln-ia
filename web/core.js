export const fmt=n=>new Intl.NumberFormat("fr-MA",{minimumFractionDigits:2,maximumFractionDigits:2}).format(n/100)+" MAD";
export function cents(s){
 const m=/^(\d{1,8})(?:[.,](\d{1,2}))?$/.exec(String(s).trim().replaceAll(/[\s\u00a0\u202f]/g,""));
 if(!m)throw Error("Saisissez un montant positif ou nul, avec deux décimales au plus.");
 return Number(m[1])*100+Number((m[2]||"").padEnd(2,"0"));
}
export function validDate(s){
 if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s.startsWith("0000"))return false;
 const d=new Date(s+"T00:00:00Z");
 return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===s;
}
export function validDatabase(x){
 const text=(o,keys)=>o&&keys.every(k=>typeof o[k]==="string");
 const amounts=o=>o&&["ht","tva","ttc"].every(k=>Number.isSafeInteger(o[k+"Centimes"])&&o[k+"Centimes"]>=0)&&o.htCentimes+o.tvaCentimes===o.ttcCentimes;
 return !!(x&&x.schemaVersion===1&&Array.isArray(x.received)&&Array.isArray(x.issued)
 &&x.received.every(r=>r&&text(r,["at","decision"])&&r.v1&&text(r.v1,["raw","mode","at"])&&text(r.v1.fields,["ref","party","date","deadline","ht","tva","ttc","evidence","reason"])&&text(r.v2,["ref","party","date","deadline","evidence","reason"])&&validDate(r.v2.date)&&(!r.v2.deadline||validDate(r.v2.deadline))&&amounts(r.v2))
 &&x.issued.every(r=>text(r,["id","ref","party","label","date","at"])&&validDate(r.date)&&amounts(r))
 &&new Set(x.issued.map(r=>r.id)).size===x.issued.length);
}
export function draft(t){
 const lines=t.split(/\r?\n/);
 const at=(re)=>lines.map(x=>re.exec(x)).find(Boolean)?.[1]?.trim()||"";
 const day=s=>{const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);const iso=m?m[3]+"-"+m[2]+"-"+m[1]:"";return validDate(iso)?iso:"";};
 const amount=k=>at(new RegExp("^\\s*"+k+"\\s*:\\s*([0-9][0-9,. \\u00a0]*)","i"));
 return {ref:at(/^\s*Facture\s*:\s*(.+)$/i),party:at(/^\s*Fournisseur\s*:\s*(.+)$/i),date:day(at(/^\s*Date\s*:\s*(\S+)/i)),deadline:day(at(/^\s*[ÉE]ch[ée]ance\s*:\s*(\S+)/i)),ht:amount("HT"),tva:amount("TVA"),ttc:amount("TTC")};
}
export function csvCell(v){
 let s=String(v??"");
 if(/^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(s))s="'"+s;
 return '"'+s.replaceAll('"','""')+'"';
}
