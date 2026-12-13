(function(){
var f=document.getElementById('f'),go=document.getElementById('go'),err=document.getElementById('err'),out=document.getElementById('out'),ta=document.getElementById('lettera'),det=document.getElementById('dettagli'),cnt=document.getElementById('cnt'),tipo=document.getElementById('tipo');
det.addEventListener('input',function(){cnt.textContent=det.value.length});
tipo.addEventListener('change',function(){var v=tipo.value;if(history.replaceState)history.replaceState(null,'',v==='altro'?'/':'/'+v)});
function showErr(m){err.textContent=m;err.hidden=false}
f.addEventListener('submit',function(e){e.preventDefault();err.hidden=true;
var d={};new FormData(f).forEach(function(v,k){d[k]=String(v)});
if(!d.destinatario.trim())return showErr('Indica a chi è rivolta la lettera.');
if(d.dettagli.trim().length<15)return showErr('Descrivi la situazione con qualche parola in più.');
go.disabled=true;go.innerHTML='<span class="spin"></span> Sto scrivendo… (fino a 30 secondi)';
fetch('/api/lettera',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)})
.then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j}})})
.then(function(x){if(!x.ok)throw new Error(x.j.error||'Errore');ta.value=x.j.lettera;out.hidden=false;out.scrollIntoView({behavior:'smooth'})})
.catch(function(e){showErr(e.message&&e.message!=='Failed to fetch'?e.message:'Connessione non riuscita, riprova.')})
.finally(function(){go.disabled=false;go.textContent='✍️ Scrivi la mia lettera'})});
document.getElementById('copy').addEventListener('click',function(){var b=this;(navigator.clipboard?navigator.clipboard.writeText(ta.value):Promise.reject()).catch(function(){ta.select();document.execCommand('copy')}).then(function(){b.textContent='✅ Copiata';setTimeout(function(){b.textContent='📋 Copia'},2000)})});
document.getElementById('dl').addEventListener('click',function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ta.value],{type:'text/plain;charset=utf-8'}));a.download='lettera.txt';a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},1000)});
document.getElementById('print').addEventListener('click',function(){var p=document.getElementById('printable');if(!p){p=document.createElement('div');p.id='printable';document.body.appendChild(p)}p.textContent=ta.value;window.print()});
document.getElementById('share').addEventListener('click',function(){var data={title:'La mia lettera',text:ta.value};if(navigator.share){navigator.share(data).catch(function(){})}else{window.open('https://wa.me/?text='+encodeURIComponent(ta.value),'_blank','noopener')}});
})();