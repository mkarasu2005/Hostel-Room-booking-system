async function search(){
  const email = document.getElementById('email').value.trim();
  const msg = document.getElementById('msg');
  if(!email){ toast(msg,'Email is required','warn'); return; }
  try{
    const {data} = await api('/api/status?email='+encodeURIComponent(email));
    const tb = document.querySelector('#tbl tbody');
    tb.innerHTML = data.map(a=>`
      <tr>
        <td>${a.ApplicationID}</td>
        <td>${a.Status}</td>
        <td>${new Date(a.AppliedDate).toLocaleString()}</td>
        <td>${a.BedLabel || '-'}</td>
        <td>${a.RoomNumber || '-'}</td>
        <td>${a.BlockName || '-'}</td>
      </tr>`).join('');
    toast(msg, data.length? 'Loaded '+data.length+' record(s)':'No applications found', data.length?'success':'warn');
  }catch(e){ toast(msg, 'Error: '+e.message, 'danger'); }
}
window.addEventListener('DOMContentLoaded',()=>{
  document.getElementById('searchBtn').addEventListener('click', search);
});