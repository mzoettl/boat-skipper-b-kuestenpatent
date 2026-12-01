// Store only personal changes, so untouched fields still receive future course corrections.
const editKey = id => 'nautik-card-v1:' + id;
const editableFields = ['q','a','e'];

function getCard(id) {
  const base=cards[id];
  let changes;
  try { changes=JSON.parse(localStorage.getItem(editKey(id))) } catch { return base }
  if(!changes || typeof changes!=='object')return base;
  const fields={};
  for(const field of editableFields){
    if(typeof changes[field]==='string' && (field==='e'||changes[field].trim()) && changes[field] !== (base[field]||''))fields[field]=changes[field];
  }
  return Object.keys(fields).length ? {...base,...fields,edited:true}:base;
}

function bindCardEditor(currentId,refresh) {
  const dialog=document.getElementById('editor'),form=document.getElementById('editForm');
  const inputs={q:document.getElementById('editQuestion'),a:document.getElementById('editAnswer'),e:document.getElementById('editExplanation')};
  const error=document.getElementById('editError');
  let editing,opened;
  function fill(card){
    for(const field of editableFields){inputs[field].value=card[field]||'';inputs[field].setCustomValidity('')}
    error.hidden=true;
  }
  function fail(message){error.textContent=message;error.hidden=false}
  function open(){
    editing=currentId();
    if(!cards[editing])return;
    opened=getCard(editing);fill(opened);
    document.getElementById('resetEdit').hidden=!opened.edited;
    dialog.showModal();
  }
  document.getElementById('editCard').onclick=open;
  document.getElementById('cancelEdit').onclick=()=>dialog.close();
  document.getElementById('resetEdit').onclick=()=>fill(cards[editing]);
  for(const field of editableFields)inputs[field].oninput=()=>inputs[field].setCustomValidity('');
  form.onsubmit=event=>{
    event.preventDefault();
    const changes={},latest=getCard(editing),base=cards[editing];
    for(const field of editableFields){
      const entered=inputs[field].value.trim(),initial=opened[field]||'',current=latest[field]||'';
      if(field!=='e'&&!entered){inputs[field].setCustomValidity('Bitte Text eingeben.');inputs[field].reportValidity();return}
      if(entered!==initial && current!==initial && entered!==current){
        fail('Dieses Feld wurde in einem anderen Tab geändert. Öffne die Karte erneut, um beide Fassungen abzugleichen.');return;
      }
      const value=entered===initial ? current:entered;
      if(value!==(base[field]||''))changes[field]=value;
    }
    try{
      if(Object.keys(changes).length)localStorage.setItem(editKey(editing),JSON.stringify(changes));
      else localStorage.removeItem(editKey(editing));
    }catch{fail('Der Browser konnte deine Änderung nicht speichern. Deine Eingabe bleibt hier geöffnet.');return}
    dialog.close();refresh();
  };
  window.addEventListener('storage',event=>{
    if((event.key===null||event.key===editKey(currentId()))&&!dialog.open)refresh();
  });
}
