const labels=['Réception','Préparation','Contrôle V1/V2','Spécimen','Dossier et exports'];
let current=1;
export function navigate(step){
 if(!Number.isInteger(step)||step<1||step>5)return;
 const hash='#etape-'+step;
 if(location.hash===hash)render(step);else location.hash=hash;
}
function render(step,focus=true){
 if(current!==step)document.getElementById('notice').textContent='';
 current=step;
 for(const panel of document.querySelectorAll('[data-step]'))panel.hidden=Number(panel.dataset.step)!==step;
 for(const link of document.querySelectorAll('[data-step-link]')){const selected=Number(link.dataset.stepLink)===step;if(selected)link.setAttribute('aria-current','step');else link.removeAttribute('aria-current');}
 document.getElementById('journeyPosition').textContent='Étape '+step+' sur 5';
 document.getElementById('stepHint').textContent=labels[step-1];
 document.getElementById('previousStep').disabled=step===1;
 document.getElementById('nextStep').disabled=step===5;
 document.getElementById('nextStep').textContent=step===5?'Fin du parcours ✓':'Suivant →';
 document.title=labels[step-1]+' · PWA-FACTURE-LN-IA';
 if(focus){window.scrollTo({top:0,behavior:'instant'});document.getElementById('stepTitle'+step).focus({preventScroll:true});}
}
export function initNavigation(){
 let installPrompt=null;const install=document.getElementById('installApp');
 const installed=()=>{install.textContent='Installée ✓';install.disabled=true;};
 if(window.matchMedia('(display-mode: standalone)').matches)installed();
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;});
 window.addEventListener('appinstalled',installed);
 install.onclick=async()=>{
  if(!installPrompt){document.getElementById('notice').textContent='Ouvrez le menu du navigateur : « Installer l’application » ou « Ajouter à l’écran d’accueil », si cette option est proposée.';return;}
  try{await installPrompt.prompt();const choice=await installPrompt.userChoice;if(choice.outcome==='accepted')document.getElementById('notice').textContent='Installation demandée au navigateur.';}catch{document.getElementById('notice').textContent='Utilisez le menu du navigateur pour installer l’application.';}finally{installPrompt=null;}
 };

 const fromHash=()=>{const match=/^#etape-([1-5])$/.exec(location.hash);return match?Number(match[1]):1;};
 window.addEventListener('hashchange',()=>render(fromHash()));
 document.getElementById('previousStep').onclick=()=>navigate(current-1);
 document.getElementById('nextStep').onclick=()=>navigate(current+1);
 render(fromHash(),false);
}
