const by = id => document.getElementById(id);
const library = by('library');
const face = by('face');
const chapterIcons = {
 'Seekarte & Navigation':'Compass', 'Kartenzeichen':'MapPinned', 'Kartenkürzel':'CaseSensitive',
 'Leuchtfeuer':'Lighthouse', 'Seezeichen':'Buoy', 'Lichterführung':'Ship',
 'Ausweichregeln':'Route', 'Schallsignale':'Volume2', 'Seenot & Seefunk':'Radio',
 'Funkalphabet & Flaggen':'Flag', 'Wetter':'CloudSun', 'Motor & Technik':'Wrench',
 'Seemannschaft & Knoten':'Anchor', 'Vorschriften & Ausrüstung':'ShieldCheck',
 'Seemanns-ABC':'BookOpenText', 'Prüfungsfälle & Ablegen':'ClipboardCheck'
};
const chapters = Object.keys(chapterIcons);
const icons = {...chapterIcons, 'Gemischte Runde':'Shuffle', 'Alle Karten':'Layers', 'Noch üben':'RotateCcw'};
function chapterIcon(name){
 const ns='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(ns,'svg'), use=document.createElementNS(ns,'use');
 svg.setAttribute('class','chapter-icon');svg.setAttribute('aria-hidden','true');
 svg.setAttribute('viewBox','0 0 24 24');use.setAttribute('href','#icon-'+icons[name]);
 svg.append(use);return svg;
}
const groups = ['Gemischte Runde','Alle Karten','Noch üben',...chapters];
const colors = {'weiß':'#fffdf0','rot':'#ff494e','grün':'#19d58e','gelb':'#ffe041'};
const weakKey = 'ac-nautik-v26-karten-1', sessionKey = 'nautik-gesamt-runde-v1';
const all = cards.map((_,i)=>i);
// Begin with the sailboat seen from ahead, starboard and port before the ambiguous white light.
// Card IDs stay stable for saved rounds and review marks.
const reverseLights = all.filter(id => cards[id].answerLightId !== undefined);
const studyOrder = [...all.slice(4,8),...all.slice(0,4),...all.slice(8)].filter(id => cards[id].answerLightId === undefined);
// Space the new recall questions through the chapter without renumbering saved cards.
reverseLights.forEach((id, index) => studyOrder.splice(2 + 7 * index, 0, id));
function load(key, fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
const savedWeak=load(weakKey,[]);
let weak=new Set(Array.isArray(savedWeak)?savedWeak.filter(i=>Number.isInteger(i)&&cards[i]):[]);
// Saved marks on the former single-white-light duplicates refer to the one remaining picture.
if(!load('nautik-white-light-review-v2',false)){
 const duplicates=[1,2,3,7,15,19,32,33,34,35];
 if(duplicates.some(i=>weak.has(i))){duplicates.forEach(i=>weak.delete(i));weak.add(0);save(weakKey,[...weak])}
 save('nautik-white-light-review-v2',true);
}
let sessionExists=false, group=groups[0], ids=[], pos=0, back=false, grades=new Map();
let shuffledOrder=false;
const navChapter='Seekarte & Navigation';
const navTopics={
 'Kartengrundlagen':[71,72,74,75],
 'Koordinaten & Distanzen':[73,76,77,78,79],
 'Kurs & Kompass':[80,81,82,83,84],
 'Koppeln & Rechnen':[85,86,87]
};
let selectedTopic='';
function shuffled(list){const copy=[...list];for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}return copy}
const topic=i=>i<71?'Lichterführung':cards[i].g;
// The printed practice questions on pp. 66–70 reuse cards from several chapters.
// Each entry keeps the same ID and personal progress in both places.
const examCards = [
 35, 43, 49, 68, 69, 72, 76, 78, 128, 146, 157, 158,
 159, 160, 164, 165, 166, 168, 172, 177, 178, 183, 184, 185,
 186, 187, 190, 192, 193, 196, 212, 213, 232, 256, 263, 275,
 277, 278, 293, 295, 297, 298, 299, 300, 320, 321, 322, 323,
 324, 325, 326, 327, 328, 329, 0, 1, 13, 20, 24, 27,
 32, 42, 51, 81, 82, 91, 111, 112, 117, 129, 136, 137,
 141, 142, 143, 155, 162, 173, 188, 194, 195, 197, 204, 246,
 248, 251, 253, 258, 330, 331, 332, 333, 334, 335, 336, 337,
 44, 64, 75, 130, 149, 174, 189, 191, 198, 338, 339, 340,
 341, 342, 343
];
function items(g,subtopic=''){
 if(g===navChapter && Object.hasOwn(navTopics,subtopic))return [...navTopics[subtopic]];
 if(g==='Prüfungsfälle & Ablegen')return [...examCards];
 if(g==='Alle Karten')return [...studyOrder];
 if(g==='Noch üben')return [...weak];
 if(g==='Gemischte Runde')return shuffled(chapters).slice(0,10).map(ch=>shuffled(all.filter(i=>topic(i)===ch))[0]);
 return studyOrder.filter(i=>topic(i)===g);
}
function menus(){
 const list=by('nav');list.replaceChildren();
 const needle=by('filter').value.toLocaleLowerCase('de').trim();
 for(const g of groups.filter(g=>g.toLocaleLowerCase('de').includes(needle))){
  const b=document.createElement('button');b.append(chapterIcon(g),g);b.classList.toggle('active',g===group);
  if(g===group){const check=document.createElement('span');check.className='chapter-check';check.textContent='✓';check.setAttribute('aria-hidden','true');b.append(check)}
  b.onclick=()=>{library.close();chooseGroup(g)};list.append(b)
 }
 if(!list.childElementCount){const p=document.createElement('p');p.textContent='Kein Kapitel gefunden.';list.append(p)}
}
function openLibrary(){by('filter').value='';menus();library.showModal();if(matchMedia('(min-width:741px)').matches)by('filter').focus();else by('close').focus()}
function remember(){save(sessionKey,{group,selectedTopic,ids,pos,grades:[...grades],back,shuffledOrder})}
function start(g,mix=false,subtopic=''){
 selectedTopic=g===navChapter && Object.hasOwn(navTopics,subtopic)?subtopic:'';
 const pool=items(g,selectedTopic);
 shuffledOrder=pool.length>0 && (mix || g==='Gemischte Runde');
 sessionExists=true;group=g;ids=mix?shuffled(pool):pool;pos=0;back=false;grades.clear();openReader()
}
function chooseGroup(name){
 if(name===group && pos<ids.length)openReader();else start(name);
}
function displayReader(active){
 by('reader').hidden=!active;by('home').hidden=active;
 by('browse').hidden=!active;by('allTopics').hidden=active;window.scrollTo(0,0);
}
function openReader(){
 if(location.hash!=='#lernen')history.pushState(null,'','#lernen');
 displayReader(true);render();
}
function listChapters(){
 const grid=by('chapterGrid'),query=by('homeFilter').value.trim().toLocaleLowerCase('de');
 grid.replaceChildren();
 for(const name of chapters.filter(ch=>ch.toLocaleLowerCase('de').includes(query))){
  const tile=document.createElement('button'),symbol=document.createElement('span'),label=document.createElement('span');
  tile.type='button';tile.className='chapter-tile';symbol.className='tile-symbol';
  symbol.append(chapterIcon(name));label.textContent=name;
  tile.append(symbol,label);tile.onclick=()=>chooseGroup(name);grid.append(tile);
 }
 by('homeEmpty').hidden=grid.childElementCount>0;
}
function showHome(){
 displayReader(false);listChapters();
 const ongoing=pos<ids.length;
 by('heroCaption').textContent=ongoing?(selectedTopic||group)+' · Karte '+(pos+1)+' von '+ids.length:'Lernkarten zu Navigation, Seemannschaft und Küstenfahrt. Mit Revierfragen zu Kroatien.';
 by('homeStart').textContent=ongoing?'Runde fortsetzen':'Gemischte Runde';
 by('homeStart').onclick=()=>ongoing?openReader():start(groups[0]);
 by('homeWeak').hidden=!weak.size;by('homeWeak').textContent='Noch üben ('+weak.size+')';
}
function overview(){
 if(location.hash!=='#uebersicht')history.pushState(null,'','#uebersicht');
 showHome();
}
function followAddress(){
 if(location.hash==='#lernen'){if(sessionExists)openReader();else start(groups[0])}else showHome();
}
by('homeFilter').oninput=listChapters;
by('allTopics').onclick=()=>chooseGroup('Alle Karten');
by('homeWeak').onclick=()=>start('Noch üben');
by('homeLink').onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();overview()};
window.addEventListener('hashchange',followAddress);
function draw(c){
 const plot=by('plot');plot.replaceChildren();by('field').hidden=!c.lights&&!c.flag;
 by('field').className=c.lights?'night':c.flag?'signal-flag':'';
 if(c.lights){plot.setAttribute('aria-label',c.lights.slice().sort((a,b)=>a[1]-b[1]).map(([x,y,k])=>k+' bei '+x+' Prozent von links und '+y+' Prozent von oben').join(', '));
 for(const [x,y,k] of c.lights){const s=document.createElement('i');s.className='dot';s.style.cssText='left:'+x+'%;top:'+y+'%;--color:'+colors[k];plot.append(s)}}
 if(c.flag){plot.setAttribute('aria-label','Weiß-blaue Flagge mit gegabeltem Ende');let f=document.createElement('i');f.className='flag';plot.append(f)}
 const im=by('art');im.hidden=!c.art;if(c.art){im.src=c.art;im.alt=c.artAlt||'Abbildung zur Frage'}else im.removeAttribute('src');
 by('artCaption').textContent=c.artCaption||'';by('artCaption').hidden=!c.artCaption;
}
function showSide(){
 face.classList.toggle('flipped',back);face.setAttribute('aria-pressed',String(back));
 const c=getCard(ids[pos]);
 face.setAttribute('aria-label',(back?'Lösung: '+c.a:'Frage: '+c.q)+(back?'. Zurückdrehen':'. Aufdecken'));
 const description=back?[c.chartMarks?'answerPictures':'',c.e?'answer':''].filter(Boolean).join(' '):(c.lights?'plot':c.artAlt?'art':'');
 if(description)face.setAttribute('aria-describedby',description);else face.removeAttribute('aria-describedby');
 by('front').setAttribute('aria-hidden',String(back));by('reverse').setAttribute('aria-hidden',String(!back));
 by('grades').style.visibility=back?'visible':'hidden';remember()
}
function render(){
 face.classList.add('instant');const end=pos>=ids.length;
 by('topicFilter').hidden=group!==navChapter;by('navTopic').value=selectedTopic;
 by('study').hidden=end;by('done').hidden=!end;by('deck').replaceChildren(chapterIcon(group),group);by('bar').style.width=(ids.length?pos/ids.length*100:0)+'%';
 by('test').disabled=!ids.length;
 const mixButton=by('mix');
 mixButton.disabled=!ids.length;
 mixButton.dataset.shuffled=String(shuffledOrder);
 mixButton.title=shuffledOrder?'Zufallsreihenfolge aktiv · erneut mischen':'Stapel mischen';
 mixButton.setAttribute('aria-label',mixButton.title);
 if(end){by('doneTitle').textContent=ids.length?'Runde beendet':'Noch keine Karten';by('sum').textContent=ids.length?[...grades.values()].filter(Boolean).length+' von '+ids.length+' als gewusst markiert.':'Karten aus „Noch üben“ erscheinen hier.';by('retry').hidden=!weak.size;by('restart').hidden=!ids.length;remember();return}
 const c=getCard(ids[pos]);by('question').textContent=c.q;by('solution').textContent=c.a;by('answer').textContent=c.e||'';by('source').textContent=(c.edited?'Eigene Fassung · ':'')+'S. '+c.page;
 const picture=answerVisual(ids[pos]);by('answerPictures').replaceChildren(...(picture?[picture]:[]));by('answerPictures').hidden=!picture;
 by('answerBody').scrollTop=0;by('front').firstElementChild.scrollTop=0;
 draw(c);showSide();by('pos').textContent=(pos+1)+' / '+ids.length;by('prev').disabled=pos===0;
 by('next').setAttribute('aria-label',pos===ids.length-1?'Runde beenden':'Nächste Karte');
 void face.offsetHeight;face.classList.remove('instant');
}
function step(n){pos=Math.max(0,Math.min(ids.length,pos+n));back=false;render()}
function grade(ok){const i=ids[pos];grades.set(i,ok);if(ok)weak.delete(i);else weak.add(i);save(weakKey,[...weak]);step(1)}
by('browse').onclick=openLibrary;by('pick').onclick=overview;by('close').onclick=()=>library.close();by('filter').oninput=menus;
library.addEventListener('click',e=>{if(e.target===library){const r=library.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)library.close()}});
by('prev').onclick=()=>step(-1);by('next').onclick=()=>step(1);by('again').onclick=()=>grade(false);by('known').onclick=()=>grade(true);
by('retry').onclick=()=>start('Noch üben',true);by('restart').onclick=()=>start(group,true,selectedTopic);by('mix').onclick=()=>start(group,true,selectedTopic);
by('navTopic').onchange=e=>start(navChapter,false,e.target.value);
bindCardEditor(()=>ids[pos],()=>{if(!by('reader').hidden)render()});
by('test').onclick=()=>beginTest(ids);
window.addEventListener('naut-test-result',e=>{for(const i of e.detail.missedIds)weak.add(i);save(weakKey,[...weak])});
let touch=null,ignoreClickUntil=0;
face.addEventListener('touchstart',e=>{touch=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
face.addEventListener('touchcancel',()=>{touch=null});
face.addEventListener('touchend',e=>{if(!touch)return;const dx=e.changedTouches[0].clientX-touch[0],dy=e.changedTouches[0].clientY-touch[1];touch=null;
 if(Math.abs(dx)>54&&Math.abs(dx)>1.6*Math.abs(dy)){ignoreClickUntil=performance.now()+400;step(dx<0?1:-1)}},{passive:true});
face.onclick=()=>{if(performance.now()<ignoreClickUntil)return;back=!back;showSide()};
document.addEventListener('keydown',e=>{if(by('reader').hidden||document.querySelector('dialog[open]')||e.target.closest('select,input,textarea')||e.altKey||e.ctrlKey||e.metaKey||pos>=ids.length)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
 else if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();face.click()}});
const prior=load(sessionKey,null);
if(prior&&groups.includes(prior.group)&&Array.isArray(prior.ids)&&prior.ids.every(i=>Number.isInteger(i)&&cards[i])&&Number.isInteger(prior.pos)&&prior.pos>=0&&prior.pos<=prior.ids.length){
 sessionExists=true;group=prior.group;ids=prior.ids;pos=prior.pos;grades=new Map(prior.grades);back=!!prior.back
 if(group===navChapter&&Object.hasOwn(navTopics,prior.selectedTopic))selectedTopic=prior.selectedTopic;
 if(typeof prior.shuffledOrder==='boolean')shuffledOrder=prior.shuffledOrder;
 else if(group==='Gemischte Runde')shuffledOrder=true;
 else{
  // Earlier rounds stored only the card order. Compare cards still in both pools.
  const ranks=new Map(items(group,selectedTopic).map((id,index)=>[id,index]));
  const positions=ids.filter(id=>ranks.has(id)).map(id=>ranks.get(id));
  shuffledOrder=positions.some((rank,index)=>index>0 && rank<positions[index-1]);
 }
}
followAddress();
