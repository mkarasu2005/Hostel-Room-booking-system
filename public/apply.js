async function loadBlocks(){
  try{
    const {data} = await api('/api/blocks');
    const sel = document.getElementById('block');
    sel.innerHTML = data.map(b=>`<option value="${b.BlockID}">${b.Name}</option>`).join('');
  }catch(e){ toast(document.getElementById('msg'),'Failed to load blocks','danger'); }
}
async function submitApp(){
  const payload = {
    fullName: document.getElementById('fullName').value.trim(),
    email: document.getElementById('email').value.trim(),
    department: document.getElementById('department').value.trim(),
    year: document.getElementById('year').value.trim(),
    gender: document.getElementById('gender').value,
    blockId: document.getElementById('block').value,
    roomType: document.getElementById('roomType').value
  };
  const msg = document.getElementById('msg');
  try{
    const res = await api('/api/apply',{ method:'POST', body: JSON.stringify(payload)});
    toast(msg, 'Application submitted!','success');
  }catch(e){
    toast(msg, 'Error: '+e.message, 'danger');
  }
}
window.addEventListener('DOMContentLoaded',()=>{
  loadBlocks();
  document.getElementById('submitBtn').addEventListener('click', submitApp);
});