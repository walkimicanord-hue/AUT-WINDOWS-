const $=s=>document.querySelector(s);
const lock=$('#lock'),desktop=$('#desktop'),setupForm=$('#setupForm'),loginForm=$('#loginForm'),msg=$('#lockMessage');
const key='aut_windows_password_hash';
async function hash(value){const data=new TextEncoder().encode(value);const digest=await crypto.subtle.digest('SHA-256',data);return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function showDesktop(){lock.hidden=true;desktop.hidden=false;startClock()}
function showLock(){desktop.hidden=true;lock.hidden=false;setupForm.hidden=!!localStorage.getItem(key);loginForm.hidden=!setupForm.hidden;msg.textContent=''}
if(localStorage.getItem(key)){setupForm.hidden=true;loginForm.hidden=false}
setupForm.addEventListener('submit',async e=>{e.preventDefault();const p=$('#newPassword').value;if(p.length<4){msg.textContent='Usa al menos 4 caracteres.';return}localStorage.setItem(key,await hash(p));$('#newPassword').value='';showDesktop()});
loginForm.addEventListener('submit',async e=>{e.preventDefault();if(await hash($('#password').value)===localStorage.getItem(key)){ $('#password').value='';showDesktop()}else msg.textContent='Contraseña incorrecta.'});
$('#logoutButton').addEventListener('click',showLock);
$('#startButton').addEventListener('click',()=>$('#startMenu').hidden=!$('#startMenu').hidden);
$('#closeWindow').addEventListener('click',()=>$('#window').hidden=true);
function startClock(){const tick=()=>$('#clock').textContent=new Date().toLocaleTimeString('es-DO',{hour:'2-digit',minute:'2-digit'});tick();setInterval(tick,30000)}
const contents={
 files:`<h2>Explorador de archivos</h2><p>Esta versión de demostración muestra el espacio de archivos del navegador. Para acceder a documentos reales se necesita integrar el selector de archivos de Android.</p><button class="tile" id="pickFile">Elegir archivo</button><p id="picked"></p>`,
 browser:`<h2>Navegador</h2><p>Abre Chrome o el navegador predeterminado de tu teléfono.</p><a href="https://www.google.com/chrome/" target="_blank" rel="noopener">Información y descarga oficial de Chrome ↗</a><p class="muted">La navegación real se realiza en la aplicación del navegador, no dentro de esta ventana.</p>`,
 store:`<h2>AUT STORE</h2><p>Tienda de aplicaciones (catálogo de ejemplo).</p><span class="tile">📝 Documentos · versión web</span><span class="tile">🎨 Dibujo · próximamente</span><span class="tile">🎵 Música · próximamente</span><p class="muted">Solo se deben instalar aplicaciones desde fuentes oficiales y compatibles con Android.</p>`,
 games:`<h2>AUT GAMES</h2><span class="tile">🎮 Roblox</span><span class="tile">⛏️ Minecraft</span><span class="tile">🏎️ Juegos Android</span><p>Los juegos se instalan desde Google Play o sus páginas oficiales.</p>`,
 settings:`<h2>Configuración</h2><p>Personaliza el fondo, revisa la información del prototipo o bloquea la sesión.</p><button class="tile" id="changePassword">Cambiar contraseña</button><p class="muted">La contraseña de este prototipo solo protege esta interfaz local; no sustituye el bloqueo seguro de Android.</p>`,
 calculator:`<h2>Calculadora</h2><input id="calcInput" placeholder="Ej. 12*8+4"><button class="tile" id="calcGo">Calcular</button><p id="calcResult"></p>`,
 paint:`<h2>Paint básico</h2><canvas id="paintCanvas" width="280" height="150" style="width:100%;background:white;border-radius:10px;touch-action:none"></canvas><p class="muted">Dibuja con el dedo dentro del área blanca.</p>`
};
function openApp(app){$('#startMenu').hidden=true;$('#window').hidden=false;$('#windowTitle').textContent=({files:'Explorador',browser:'Chrome',store:'AUT STORE',games:'AUT GAMES',settings:'Configuración',calculator:'Calculadora',paint:'Paint'})[app]||app;$('#windowBody').innerHTML=contents[app]||'<p>Aplicación de demostración.</p>';
if(app==='files')$('#pickFile').onclick=async()=>{try{const [f]=await window.showOpenFilePicker();$('#picked').textContent='Seleccionado: '+f.name}catch(e){$('#picked').textContent='No se seleccionó ningún archivo.'}};
if(app==='settings')$('#changePassword').onclick=async()=>{const p=prompt('Escribe la nueva contraseña (mínimo 4 caracteres):');if(p&&p.length>=4){localStorage.setItem(key,await hash(p));alert('Contraseña actualizada en este navegador.')}else if(p)alert('Debe tener al menos 4 caracteres.')};
if(app==='calculator')$('#calcGo').onclick=()=>{const v=$('#calcInput').value;if(!/^[0-9+\-*/(). %]+$/.test(v)){ $('#calcResult').textContent='Expresión no válida';return}try{$('#calcResult').textContent='Resultado: '+Function('"use strict";return ('+v+')')()}catch(e){$('#calcResult').textContent='No se pudo calcular'}};
if(app==='paint'){const c=$('#paintCanvas'),ctx=c.getContext('2d');let drawing=false;const pos=e=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};c.onpointerdown=e=>{drawing=true;c.setPointerCapture(e.pointerId);ctx.beginPath();ctx.moveTo(...pos(e))};c.onpointermove=e=>{if(drawing){ctx.lineWidth=3;ctx.lineCap='round';ctx.strokeStyle='#174a9a';ctx.lineTo(...pos(e));ctx.stroke()}};c.onpointerup=()=>drawing=false}
}
document.querySelectorAll('[data-app]').forEach(b=>b.addEventListener('click',()=>openApp(b.dataset.app)));
const cursor=$('#cursor');let cx=50,cy=50;function move(dx,dy){cx=Math.max(2,Math.min(98,cx+dx));cy=Math.max(5,Math.min(92,cy+dy));cursor.style.left=cx+'%';cursor.style.top=cy+'%'}
document.addEventListener('keydown',e=>{if(desktop.hidden)return;const step=e.shiftKey?5:2;if(e.key==='ArrowLeft')move(-step,0);if(e.key==='ArrowRight')move(step,0);if(e.key==='ArrowUp')move(0,-step);if(e.key==='ArrowDown')move(0,step)});
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
