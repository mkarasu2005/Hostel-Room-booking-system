async function api(url, opts={}){
  const res = await fetch(url, { headers:{'Content-Type':'application/json'}, ...opts });
  if(!res.ok){ const t = await res.text(); throw new Error(t); }
  return res.json();
}
function toast(el, msg, type='info'){
  el.textContent = msg;
  el.className = 'badge';
  if(type==='success') el.style.background = 'var(--success)';
  else if(type==='warn') el.style.background = 'var(--warn)';
  else if(type==='danger') el.style.background = 'var(--danger)';
  else el.style.background = '#1f2b44';
  el.style.color = '#051225';
  el.style.fontWeight = '700';
}