let current = null;
async function load(){
  const key = document.getElementById('key').value.trim();
  const msg = document.getElementById('msg');
  if(!key){ toast(msg,'Enter admin key','warn'); return; }
  try{
    const {data} = await api('/api/admin/pending?key='+encodeURIComponent(key));
    const tb = document.querySelector('#tbl tbody');
    tb.innerHTML = data.map(a=>`
      <tr onclick="selectRow(${a.ApplicationID})">
        <td><input type="radio" name="sel" value="${a.ApplicationID}"/></td>
        <td>${a.ApplicationID}</td>
        <td>${a.FullName}</td>
        <td>${a.Email}</td>
        <td>${a.PreferredBlock || '-'}</td>
        <td>${new Date(a.AppliedDate).toLocaleString()}</td>
      </tr>`).join('');
    toast(msg, data.length? 'Loaded '+data.length+' pending':'No pending applications', data.length?'success':'warn');
  }catch(e){ toast(msg, 'Error: '+e.message, 'danger'); }
}
function selectRow(id){
  current = id;
  document.getElementById('allocateBtn').disabled = !current;
  const radios = document.querySelectorAll('input[name="sel"]');
  radios.forEach(r=>{ r.checked = (parseInt(r.value)===id); });
}
async function allocate(){
  const key = document.getElementById('key').value.trim();
  const msg = document.getElementById('msg');
  if(!current){ toast(msg,'Select an application first','warn'); return; }
  try{
    const res = await api('/api/admin/allocate?key='+encodeURIComponent(key),{
      method:'POST', body: JSON.stringify({ applicationId: current })
    });
    toast(msg, res.result ? (res.result.OutStatus + (res.result.OutBedID? ' (Bed '+res.result.OutBedID+')':'')) : 'Done','success');
    await load();
    document.getElementById('allocateBtn').disabled = true;
  }catch(e){ toast(msg, 'Error: '+e.message, 'danger'); }
}
window.addEventListener('DOMContentLoaded',()=>{
  document.getElementById('loadBtn').addEventListener('click', load);
  document.getElementById('allocateBtn').addEventListener('click', allocate);
});