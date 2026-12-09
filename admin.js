const cfg = window.SUPABASE_CONFIG || {};
const READY = Boolean(
  window.supabase &&
  typeof window.supabase.createClient === 'function' &&
  /^https:\/\/.+/.test(String(cfg.url || '')) &&
  String(cfg.publishableKey || '').length > 20
);
const supabase = READY ? window.supabase.createClient(cfg.url, cfg.publishableKey) : null;

const $=id=>document.getElementById(id);

function status(msg){ $('loginStatus').textContent=msg; }
function money(v){return `S/ ${Number(v||0).toFixed(2)}`;}

if(READY) status('Listo para ingresar.');
if(!READY){
  status('Primero configura URL y publishable key en config.js.');
  $('login').disabled=true;
}

$('login').addEventListener('click',async()=>{
  if(!READY)return;
  const email=$('email').value.trim(),password=$('password').value;
  if(!email||!password){status('Ingresa correo y contraseña.');return;}
  $('login').disabled=true;status('Verificando acceso…');
  try{
    const {error}=await supabase.auth.signInWithPassword({email,password});
    if(error){status(error.code==='invalid_credentials'||/invalid login credentials/i.test(error.message)?'Correo o contraseña incorrectos. Comprueba el correo administrador o usa Recuperar contraseña.':error.message);return;}
    await showAdmin();
  }catch(error){status('No se pudo conectar. '+(error.message||''));}
  finally{$('login').disabled=false;}
});
$('recover').addEventListener('click',async()=>{
  if(!READY)return;
  const email=$('email').value.trim();if(!email||!$('email').checkValidity()){status('Escribe tu correo administrativo para recuperar la contraseña.');return;}
  $('recover').disabled=true;
  try{const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:new URL('./',location.href).href});
    if(error)throw error;status('Si la cuenta existe, revisa tu correo y sigue el enlace para establecer una contraseña nueva.');
  }catch(error){status('No se pudo enviar el enlace: '+error.message);}
  finally{$('recover').disabled=false;}
});
$('logout').addEventListener('click',async()=>{await supabase.auth.signOut();location.reload();});

async function showAdmin(){
  const {data: auth,error: authError}=await supabase.auth.getUser();
  if(authError || !auth?.user){status('Inicia sesión nuevamente.');return;}
  const {data: profile,error}=await supabase.from('profiles').select('role').eq('id',auth.user.id).maybeSingle();
  if(error || profile?.role!=='admin'){
    status(error?'No se pudo comprobar tu permiso administrativo. '+error.message:'Esta cuenta no tiene acceso administrativo.');
    await supabase.auth.signOut();return;
  }
  $('loginCard').classList.add('hidden');$('adminApp').classList.remove('hidden');$('logout').classList.remove('hidden');
  await Promise.all([loadProducts(),loadOrders()]);
}

async function loadProducts(){
  const {data,error}=await supabase.from('productos').select('*').order('id');
  if(error){$('productsStatus').textContent='Error cargando productos: '+error.message;return;}
  $('productsStatus').textContent=`${data.length} productos encontrados.`;
  $('productRows').innerHTML=data.map(p=>`<tr>
    <td>${esc(p.nombre)}</td><td>${esc(p.categoria||'')}</td><td>${esc(p.unidad||'')}</td>
    <td><input class="price-input" type="number" min="0" step="0.01" value="${Number(p.precio||0).toFixed(2)}" data-price="${p.id}"></td>
    <td><select data-active="${p.id}"><option value="true" ${p.activo?'selected':''}>Sí</option><option value="false" ${!p.activo?'selected':''}>No</option></select></td>
    <td><button class="primary" data-save="${p.id}">Guardar</button></td></tr>`).join('');
  document.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>saveProduct(b.dataset.save));
}

async function saveProduct(id){
  const raw=document.querySelector(`[data-price="${CSS.escape(id)}"]`).value;
  const price=Number(raw);
  const active=document.querySelector(`[data-active="${CSS.escape(id)}"]`).value==='true';
  if(!raw.trim()||!Number.isFinite(price)||price<0){alert('Precio inválido.');return;}
  const {data,error}=await supabase.from('productos').update({precio:price,activo:active}).eq('id',id).select('id').maybeSingle();
  if(error||!data){alert('No se pudo guardar: '+(error?.message||'Sin permiso o producto inexistente.'));return;}
  await loadProducts();
}

async function loadOrders(){
  const {data,error}=await supabase.from('pedidos').select('*').order('fecha',{ascending:false}).limit(50);
  if(error){$('orderRows').innerHTML=`<tr><td colspan="7">No se pudieron cargar pedidos: ${esc(error.message)}</td></tr>`;return;}
  $('orderRows').innerHTML=(data||[]).map(o=>`<tr>
    <td>${esc(o.id)}</td><td>${esc(o.nombre_cliente||'')}</td><td>${esc(o.telefono||'')}</td><td>${money(o.total)}</td><td>${esc(o.forma_pago||'')}</td>
    <td><select data-order-status="${o.id}">${['Pendiente','Confirmado','Preparando','En camino','Entregado','Cancelado'].map(s=>`<option ${s.toLowerCase()===String(o.estado||'pendiente').toLowerCase()?'selected':''}>${s}</option>`).join('')}</select></td>
    <td><button class="primary" data-order-save="${o.id}">Guardar</button></td></tr>`).join('');
  document.querySelectorAll('[data-order-save]').forEach(b=>b.onclick=()=>saveOrderStatus(b.dataset.orderSave));
}

async function saveOrderStatus(id){
  const el=document.querySelector(`[data-order-status="${CSS.escape(id)}"]`);
  const {data,error}=await supabase.from('pedidos').update({estado:el.value}).eq('id',id).select('id').maybeSingle();
  if(error||!data){alert('No se pudo actualizar: '+(error?.message||'Sin permiso o pedido inexistente.'));return;} await loadOrders();
}

function esc(v){return String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');}

if(READY){supabase.auth.getSession().then(({data})=>{if(data.session)showAdmin();}).catch(()=>status('No se pudo restaurar la sesión.'));}
