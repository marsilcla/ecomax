/* Firma a distancia de la hoja de aceptación (página pública; el cliente entra con el enlace que le envía Ecomax) */
(function(){
const SB=window.supabase.createClient('https://ygytxcsdrufrwguhaear.supabase.co','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlneXR4Y3NkcnVmcndndWhhZWFyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM4MjA3NjgsImV4cCI6MjEwOTM5Njc2OH0.VUGRNDQFh2aho1tRW9E8F3La6YLX7Y1lPNoT-6qU32o',{auth:{persistSession:false,autoRefreshToken:false}});
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const POS=[['cliente',76,234,336,17,1],['fecha',460,234,220,17,1],['num',721,234,205,17,1],['ubic',76,290,336,15,1],['comercial',460,290,220,17,1],['importe',878,292,150,19,1,'r'],
 ['nombreF',84,452,404,16],['dni',538,452,404,16],['tel',84,514,404,16],['email',538,514,404,16],['dir',84,577,404,14],['cups',538,577,404,16],
 ['lugar',220,1120,232,15],['dia',509,1120,60,15,0,'c'],['mes',656,1120,180,15,0,'c'],['anyo',808,1120,20,15],['nombreF',140,1331,236,14],['dni',182,1353,194,14],['resp',744,1353,180,14]];
const FZ={x:62,y:1184,w:420,h:96};
/* empresa elegida en el presupuesto (D.mk; sin mk = Ecomax). Zonas iguales que MKH_Z de la app */
const MKZ={logo:[36,28,300,146],logoIn:[46,36,262,128],sello:[596,1278,312,20],selloY:1292.5,pie:[60,1461,904,32],pieY:1484};
function emp(){return (D&&D.mk&&D.mk.nombre)||'Ecomax';}
function mkHtml(M){if(!M)return '';const Z=MKZ,P=v=>(v/10.24)+'%',Q=v=>(v/15.36)+'%',cq=v=>(v/10.24*0.98)+'cqw',caja=(z,bg)=>'<div style="position:absolute;left:'+P(z[0])+';top:'+Q(z[1])+';width:'+P(z[2])+';height:'+Q(z[3])+';background:'+bg+'"></div>';const [lx,ly,lw,lh]=Z.logoIn;
 const lg=/^data:image\/(png|jpe?g);base64,[A-Za-z0-9+\/=]+$/.test(M.logo||'')?M.logo:'';
 return caja(Z.logo,'#fff')+'<div style="position:absolute;left:'+P(lx)+';top:'+Q(ly)+';width:'+P(lw)+';height:'+Q(lh)+';display:flex;align-items:center">'+(lg?'<img src="'+lg+'" alt="" style="max-width:100%;max-height:100%;object-fit:contain">':'<b style="font:700 '+cq(26)+' Helvetica,Arial,sans-serif;color:#1c2a6b">'+esc(M.nombre)+'</b>')+'</div>'+
  caja(Z.sello,'#fff')+'<div class="t" style="left:'+P(Z.sello[0])+';top:'+Q(Z.selloY-10.5)+';width:'+P(Z.sello[2])+';text-align:center;font-size:'+cq(12.5)+';font-style:italic;color:#a1a8b5">'+esc(M.sello||'')+'</div>'+
  caja(Z.pie,'#1c2a6b')+'<div class="t" style="left:0;top:'+Q(Z.pieY-15)+';width:100%;text-align:center;font-size:'+cq(18)+';color:#fff">'+esc(M.pie||M.nombre)+'</div>';}
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tok=(new URLSearchParams(location.search).get('t')||'').trim();
let D=null,FIRMA='';
function hoy(){const d=new Date();return {dia:String(d.getDate()),mes:MES[d.getMonth()],anyo:String(d.getFullYear()).slice(-1)};}
function hojaHtml(){const H=hoy();(D.fijo||[]).forEach(k=>{delete H[k];});const V=Object.assign({resp:D.comercial},D,H,{nombreF:$('fNom')?$('fNom').value.trim():D.nombreF,dni:$('fDni')?$('fDni').value.trim().toUpperCase():D.dni,cups:$('fCups')?$('fCups').value.trim().toUpperCase():D.cups,lugar:$('fLug')?$('fLug').value.trim():D.lugar});
 const t=POS.map(([k,X,Y,mw,sz,bl,al])=>{const v=V[k];if(!v)return '';const left=al==='r'?(X-mw):al==='c'?(X-mw/2):X;
  return '<div class="t'+(bl?' bl':'')+'" style="left:'+(left/10.24)+'%;top:'+((Y-sz*0.82)/15.36)+'%;width:'+(mw/10.24)+'%;font-size:'+(sz/10.24*0.98)+'cqw;text-align:'+(al==='r'?'right':al==='c'?'center':'left')+'">'+esc(v)+'</div>';}).join('');
 const P=v=>(v/10.24)+'%',Q=v=>(v/15.36)+'%',C=c=>'rgb('+c.map(v=>Math.round(v*255)).join(',')+')';
 const tx=(Array.isArray(D.txL)?D.txL:[]).map(b=>{const z=b.z||{},r=z.tapa||[0,0,0,0];return '<div style="position:absolute;left:'+P(r[0])+';top:'+Q(r[1])+';width:'+P(r[2])+';height:'+Q(r[3])+';background:'+C(z.bg||[1,1,1])+'"></div>'+
  (b.ls||[]).map(l=>(l.ws||[]).map(w=>'<div class="t" style="left:'+P(w.x)+';top:'+Q(l.y-b.sz*0.82)+';font-size:'+(b.sz/10.24*0.98)+'cqw;color:'+C(z.col||[0,0,0])+(w.b?';font-weight:700':'')+'">'+esc(w.w)+'</div>').join('')).join('');}).join('');
 return '<div class="hoja"'+(D.cg?' style="background-image:url(fichas/img/hoja-aceptacion-cargador.jpg)"':'')+'>'+mkHtml(D.mk)+tx+t+'<div class="firma'+(FIRMA?' ok':'')+'" id="zona" style="left:'+(FZ.x/10.24)+'%;top:'+(FZ.y/15.36)+'%;width:'+(FZ.w/10.24)+'%;height:'+(FZ.h/15.36)+'%">'+(FIRMA?'<img src="'+FIRMA+'" alt="Firma">':'✍️ Toca aquí para firmar')+'</div></div>';}
function cab(sub){const M=D&&D.mk,lg=M&&/^data:image\/(png|jpe?g);base64,[A-Za-z0-9+\/=]+$/.test(M.logo||'')?M.logo:'';return '<div class="top">'+(M?(lg?'<img src="'+lg+'" alt="'+esc(M.nombre)+'" style="object-fit:contain;background:#fff">':''):'<img src="icons/icon-192.png?v=2" alt="Ecomax">')+'<div><h1>Hoja de aceptación del presupuesto</h1><p>'+esc(sub||(M?M.nombre:'Ecomax Energía'))+'</p></div></div>';}
function msg(icon,tit,txt){$('app').innerHTML=cab()+'<div class="card ok-msg"><div class="big">'+icon+'</div><h2>'+esc(tit)+'</h2><p class="hint">'+txt+'</p>'+(D&&D.mk?(D.mk.tel?'<p class="hint">Si tienes dudas, llámanos al <a href="tel:'+esc(String(D.mk.tel).replace(/[^0-9+]/g,''))+'">'+esc(D.mk.tel)+'</a>.</p>':''):'<p class="hint">Si tienes dudas, llámanos al <a href="tel:+34654094963">654 094 963</a>.</p>')+'</div>';}
function pinta(){$('app').innerHTML=cab((D.cliente?D.cliente+' · ':'')+'Presupuesto nº '+(D.num||''))+
 '<div class="card"><h2>1. Revisa tus datos</h2><p class="hint" style="margin:0 0 10px">Comprueba que todo es correcto y completa tu DNI. El código CUPS lo encontrarás en tu factura de la luz (es opcional).</p>'+
 (D.pdf?'<p style="margin:0 0 12px"><a class="btn" href="'+esc(D.pdf)+'" target="_blank" rel="noopener">📄 Ver el presupuesto completo (PDF)</a></p>':'')+
 '<div class="grid"><label>Nombre y apellidos<input id="fNom" value="'+esc(D.nombreF||D.cliente||'')+'" autocomplete="name"></label><label>DNI / NIE / CIF<input id="fDni" value="'+esc(D.dni||'')+'" autocapitalize="characters"></label><label>Código CUPS (opcional)<input id="fCups" value="'+esc(D.cups||'')+'" autocapitalize="characters"></label><label>Firmado en (población)<input id="fLug" value="'+esc(D.lugar||'')+'"></label></div></div>'+
 '<div class="card"><h2>2. Firma en el recuadro verde</h2><div id="hojaB">'+hojaHtml()+'</div><p class="err" id="err" hidden></p>'+
 '<div class="acc">'+(FIRMA?'<button class="btn" id="otra" type="button">↺ Repetir firma</button>':'')+'<button class="btn pri" id="env" type="button"'+(FIRMA?'':' disabled')+'>✔ Enviar firmada a '+esc(emp())+'</button></div></div>';
 ['fNom','fDni','fCups','fLug'].forEach(i=>$(i).addEventListener('input',()=>{$('hojaB').innerHTML=hojaHtml();ataZona();}));ataZona();
 if($('otra'))$('otra').onclick=pad;$('env').onclick=envia;}
function ataZona(){const z=$('zona');if(z)z.onclick=pad;}
function pad(){const p=document.createElement('div');p.id='pad';p.innerHTML='<div class="pt"><b>Tu firma</b><div class="hint">Firma con el dedo en el recuadro blanco. Si giras el móvil en horizontal tendrás más espacio.</div></div><div class="pm"><canvas id="cv"></canvas></div><div class="pb"><button class="btn" data-p="no" type="button">Cancelar</button><button class="btn" data-p="borrar" type="button">🧽 Borrar</button><button class="btn az" data-p="ok" type="button">✔ Aceptar firma</button></div>';document.body.appendChild(p);document.body.style.overflow='hidden';
 const cv=$('cv'),dpr=Math.max(1,window.devicePixelRatio||1),r=cv.getBoundingClientRect();cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.lineCap='round';g.lineJoin='round';g.strokeStyle='#0b1f5c';g.fillStyle='#0b1f5c';
 let dib=false,u=null,n=0;const pt=e=>{const b=cv.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top};};
 cv.addEventListener('pointerdown',e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);dib=true;u=pt(e);g.beginPath();g.arc(u.x,u.y,1.4,0,7);g.fill();n++;});
 cv.addEventListener('pointermove',e=>{if(!dib)return;e.preventDefault();const q=pt(e);g.lineWidth=3;g.beginPath();g.moveTo(u.x,u.y);g.lineTo(q.x,q.y);g.stroke();u=q;});
 const fin=()=>{dib=false;};cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin);cv.addEventListener('pointerleave',fin);
 p.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;const a=b.dataset.p;if(a==='no'){p.remove();document.body.style.overflow='';return;}if(a==='borrar'){g.clearRect(0,0,cv.width,cv.height);n=0;return;}
  if(!n){alert('Falta la firma.');return;}const png=recorta(cv);if(!png){alert('Falta la firma.');return;}FIRMA=png;p.remove();document.body.style.overflow='';const keep={n:$('fNom').value,d:$('fDni').value,c:$('fCups').value,l:$('fLug').value};pinta();$('fNom').value=keep.n;$('fDni').value=keep.d;$('fCups').value=keep.c;$('fLug').value=keep.l;$('hojaB').innerHTML=hojaHtml();ataZona();$('env').scrollIntoView({block:'center',behavior:'smooth'});});}
function recorta(cv){const g=cv.getContext('2d'),W=cv.width,H=cv.height,d=g.getImageData(0,0,W,H).data;let x0=W,y0=H,x1=-1,y1=-1;for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){if(d[(y*W+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}
 if(x1<0)return '';const m=12;x0=Math.max(0,x0-m);y0=Math.max(0,y0-m);x1=Math.min(W,x1+m);y1=Math.min(H,y1+m);const w=x1-x0,h=y1-y0,k=Math.min(1,900/w,300/h);const o=document.createElement('canvas');o.width=Math.max(1,Math.round(w*k));o.height=Math.max(1,Math.round(h*k));o.getContext('2d').drawImage(cv,x0,y0,w,h,0,0,o.width,o.height);return o.toDataURL('image/png');}
async function envia(){const er=$('err');er.hidden=true;const f={nombre:$('fNom').value.trim(),dni:$('fDni').value.trim().toUpperCase(),cups:$('fCups').value.trim().toUpperCase().replace(/\s+/g,''),lugar:$('fLug').value.trim()};
 if(!FIRMA){er.textContent='Falta tu firma: toca el recuadro verde.';er.hidden=false;return;}if(!f.nombre){er.textContent='Escribe tu nombre y apellidos.';er.hidden=false;return;}if(!f.dni){er.textContent='Escribe tu DNI, NIE o CIF.';er.hidden=false;$('fDni').focus();return;}
 const b=$('env');b.disabled=true;b.textContent='Enviando…';
 try{const {data,error}=await SB.rpc('eq_firma_firmar',{p_token:tok,p_firma:FIRMA,p_firmante:f});if(error)throw error;
  if(!data||!data.ok){er.textContent=(data&&data.motivo)||'No se ha podido enviar.';er.hidden=false;b.disabled=false;b.textContent='✔ Enviar firmada a '+esc(emp());return;}
  msg('✅','¡Gracias! Hoja firmada y enviada',emp()+' ya ha recibido tu hoja de aceptación firmada y se pone en marcha con la tramitación. No hace falta que hagas nada más.');}
 catch(e){er.textContent='No se ha podido enviar. Revisa la conexión a internet y vuelve a pulsar «Enviar».';er.hidden=false;b.disabled=false;b.textContent='✔ Enviar firmada a '+esc(emp());}}
(async()=>{if(!/^[0-9a-f-]{36}$/i.test(tok)){msg('⚠️','Enlace no válido','Este enlace no es correcto. Pide a Ecomax que te lo vuelva a enviar.');return;}
 try{const {data,error}=await SB.rpc('eq_firma_ver',{p_token:tok});if(error)throw error;const e=data&&data.estado;
  if(e==='firmada'){msg('✅','Esta hoja ya está firmada','Ecomax ya tiene tu hoja de aceptación firmada. Gracias.');return;}
  if(e==='caducada'){msg('⌛','El enlace ha caducado','Pide a Ecomax que te envíe uno nuevo.');return;}
  if(e==='anulada'||e==='no'||!e){msg('⚠️','Este enlace ya no es válido','Puede que Ecomax te haya enviado uno más nuevo. Usa el último que hayas recibido.');return;}
  D=data.datos||{};pinta();}
 catch(e){msg('⚠️','No se ha podido cargar','Revisa la conexión a internet y vuelve a abrir el enlace.');}})();
})();
