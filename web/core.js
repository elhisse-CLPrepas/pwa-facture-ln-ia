export const fmt=n=>new Intl.NumberFormat("fr-MA",{minimumFractionDigits:2,maximumFractionDigits:2}).format(n/100)+" MAD";
export function cents(s){
 const m=/^(\d{1,8})(?:[.,](\d{1,2}))?$/.exec(String(s).trim().replaceAll(/[\s\u00a0\u202f]/g,""));
 if(!m)throw Error("Saisissez un montant positif ou nul, avec deux décimales au plus.");
 return Number(m[1])*100+Number((m[2]||"").padEnd(2,"0"));
}
export function draft(t){
 const lines=t.split(/\r?\n/);
 const at=(re)=>lines.map(x=>re.exec(x)).find(Boolean)?.[1]?.trim()||"";
 const day=s=>{const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);return m?m[3]+"-"+m[2]+"-"+m[1]:"";};
 const amount=k=>at(new RegExp("^\\s*"+k+"\\s*:\\s*([0-9][0-9,. \\u00a0]*)","i"));
 return {ref:at(/^\s*Facture\s*:\s*(.+)$/i),party:at(/^\s*Fournisseur\s*:\s*(.+)$/i),date:day(at(/^\s*Date\s*:\s*(\S+)/i)),deadline:day(at(/^\s*[ÉE]ch[ée]ance\s*:\s*(\S+)/i)),ht:amount("HT"),tva:amount("TVA"),ttc:amount("TTC")};
}
export function csvCell(v){
 let s=String(v??"");
 if(/^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(s))s="'"+s;
 return '"'+s.replaceAll('"','""')+'"';
}
