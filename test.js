/* Practice runs independently of the order of the flashcard deck. */
(() => {
  const shuffle = list => {
    const result = [...list];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[j], result[i]] = [result[i], result[j]];
    }
    return result;
  };
  const make = (tag, value, className) => {
    const node = document.createElement(tag);
    if (value !== undefined) node.textContent = value;
    if (className) node.className = className;
    return node;
  };
  const button = (caption, action, css) => {
    const node = make('button', caption, css);
    node.type = 'button';
    node.onclick = action;
    return node;
  };
  // Each row supplies a complete question with mutually exclusive answers.
  // Stable card IDs keep quiz variants attached across wording revisions.
  const bank = [
    [71, 'Welche Karte zeigt die meisten Hafendetails?', '1 : 5.000', '1 : 50.000', '1 : 200.000'],
    [75, 'Womit misst du die Wassertiefe?', 'Lot', 'Logge', 'Barometer'],
    [77, 'Vier Seemeilen nördlich von 45° 58′ N liegt ungefähr …', '46° 02′ N', '45° 54′ N', '46° 04′ N'],
    [80, 'Welcher Kurs führt nach Südwesten?', '225°', '135°', '315°'],
    [81, 'Wie heißt der Winkel zwischen geografischem und magnetischem Norden?', 'Missweisung', 'Deviation', 'Abdrift'],
    [82, 'Wie heißt die Kompassabweichung durch das Magnetfeld an Bord?', 'Deviation', 'Missweisung', 'Abdrift'],
    [83, 'Kartenkurs 090°, Missweisung 4° Ost, Deviation 0°. Welcher Kompasskurs passt?', '086°', '094°', '090°'],
    [85, '9 kn über Grund für 40 Minuten. Welche Strecke legst du zurück?', '6 sm', '4 sm', '13,5 sm'],
    [86, '18 sm bei 12 kn. Wie lange dauert die Fahrt?', '90 Minuten', '40 Minuten', '60 Minuten'],
    [90, 'Welche Farbe bedeutet Ž auf der kroatischen Karte?', 'Gelb', 'Grün', 'Rot'],
    [94, 'Vier Sekunden an, vier Sekunden aus. Welche Kennung passt?', 'IZO 8s', 'IZO 4s', 'Bl(4)8s'],
    [99, 'Welches Muster zeigt ein Morsefeuer M(A)?', 'Kurz–lang', 'Lang–kurz', 'Kurz–kurz'],
    [106, 'Beide Kegelspitzen zeigen nach oben. Wo liegt das sichere Wasser?', 'Nördlich', 'Südlich', 'Östlich', 'Westlich'],
    [107, 'Beide Kegelspitzen zeigen nach unten. Wo liegt das sichere Wasser?', 'Südlich', 'Nördlich', 'Östlich', 'Westlich'],
    [108, 'Die Kegelspitzen weisen voneinander weg. Welches Zeichen siehst du?', 'Ost', 'West', 'Nord', 'Süd'],
    [109, 'Die Kegelspitzen zeigen zueinander. Welches Zeichen siehst du?', 'West', 'Ost', 'Nord', 'Süd'],
    [119, 'Ein kurzer Ton bei Sichtkontakt zeigt welches Manöver an?', 'Kursänderung nach Steuerbord', 'Kursänderung nach Backbord', 'Antrieb arbeitet rückwärts'],
    [120, 'Welches Manöver kündigt ein Maschinenfahrzeug mit zwei kurzen Tönen an?', 'Kursänderung nach Backbord', 'Kursänderung nach Steuerbord', 'Antrieb arbeitet rückwärts'],
    [129, 'Auf welchem UKW-Kanal erfolgt der gesprochene Seenotruf?', '16', '70', '72'],
    [134, 'Das Boot droht zu sinken und braucht sofort Hilfe. Welcher Ruf passt?', 'MAYDAY', 'PAN PAN', 'SÉCURITÉ'],
    [136, 'Dringender medizinischer Rat ohne unmittelbare Lebensgefahr. Welcher Ruf passt?', 'PAN PAN', 'MAYDAY', 'SÉCURITÉ'],
    [137, 'Du warnst vor gefährlichem Treibgut. Welcher Ruf passt?', 'SÉCURITÉ', 'PAN PAN', 'MAYDAY'],
    [141, 'Wie heißt der kalte, böige Fallwind aus Nordost an der Adria?', 'Bora', 'Jugo', 'Maestral'],
    [143, 'Welcher typische Sommerwind der Adria frischt nachmittags aus Nordwest auf?', 'Maestral', 'Jugo', 'Bora'],
    [148, 'Was lässt ein rotierender Wolkentrichter über dem Meer vermuten?', 'Wasserhose', 'Seewind', 'Seenebel'],
    [159, 'In welcher Schaltstellung startest du den Bootsmotor?', 'Neutral', 'Voraus', 'Zurück'],
    [167, 'Welcher Knoten bildet ein festes Auge?', 'Palstek', 'Webeleinstek', 'Kreuzknoten'],
    [168, 'Welchen Knoten lehrt das Skript für zwei ungleich dicke Leinen?', 'Doppelter Schotstek', 'Palstek', 'Klampenschlag'],
    [179, 'Welches Gerät alarmiert bei Seenot über Satellit?', 'EPIRB', 'Echolot', 'NAVTEX-Empfänger'],
    [184, 'Wie heißt der tiefste Innenbereich des Bootsrumpfs?', 'Bilge', 'Pantry', 'Kajüte'],
    [193, 'Wie lang ist eine Kabellänge?', '185,2 m', '18,52 m', '1.852 m'],
    [208, 'Was schützt den Rumpf am Liegeplatz vor dem Steg?', 'Fender', 'Klampe', 'Winsch']
  ];
  const knots = ['Palstek', 'Klampenschlag', 'Webeleinstek', 'Doppelter Schotstek', 'Kreuzknoten'];
  const abc = 'Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu'.split(' ');
  function quizItem(id) {
    const c = getCard(id);
    let question = c.q, answer = c.a, explanation = c.e, options = [], visual = false;
    if(c.edited)return {id,question,answer,explanation:c.e,visual:!!(c.lights||c.art||c.flag),options};
    const row = bank.find(([cardId]) => cardId === id);
    if (c.quizAnswer) {
      const choices=['Das helle Boot', 'Das dunkle Boot', 'Beide Boote'];
      answer=c.quizAnswer;
      options=choices.filter(choice=>choice!==answer);
      explanation=c.a+' '+c.e;
      visual=true;
    } else if (row) [, question, answer, ...options] = row;
    else if (c.art && knots.includes(c.a)) {
      question = 'Wie heißt dieser Knoten?';
      options = knots.filter(x => x !== answer);
      visual = true;
    } else if (c.g === 'Funkalphabet & Flaggen' && abc.includes(answer)) {
      options = abc.filter(x => x !== answer);
    } else if (c.g === 'Kartenkürzel') {
      const unique = [...new Set(cards.filter(item => item.g === c.g).map(item => item.a))];
      options = unique.filter(x => x !== answer);
    } else visual = !!(c.lights || c.art || c.flag);
    return {id, question, answer, explanation, visual, options: options.length ? shuffle([answer,...shuffle(options).slice(0,3)]) : []};
  }
  function illustration(card) {
    if (card.art) {
      const img = make('img'); img.src = card.art; img.alt = card.artAlt || 'Abbildung zur Frage'; img.className = 'nt-art';
      if(!card.artCaption)return img;
      const figure=make('figure',undefined,'nt-figure');
      figure.append(img,make('figcaption',card.artCaption));return figure;
    }
    if (card.flag) {
      const box = make('div',undefined,'nt-flag'); box.setAttribute('role','img'); box.setAttribute('aria-label','Weiß-blaue Signalflagge mit gegabeltem Ende'); return box;
    }
    const colors = {'weiß':'#fffdf0','rot':'#ff494e','grün':'#19d58e','gelb':'#ffe041'};
    const box = make('div', undefined, 'nt-lights');
    box.setAttribute('role','img');
    box.setAttribute('aria-label',card.lights.map(([x,y,k])=>k+' bei '+Math.round(x)+' Prozent von links und '+Math.round(y)+' Prozent von oben').join(', '));
    for (const [x,y,k] of card.lights) {
      const dot = make('i'); dot.style.left=x+'%';dot.style.top=y+'%';dot.style.background=colors[k];box.append(dot);
    }
    return box;
  }
  function ensureStyles() {
    if (document.getElementById('naut-test-style')) return;
    const css = make('style');
    css.id='naut-test-style';
    css.textContent=`
    .naut-test{width:min(540px,calc(100% - 24px));max-height:90svh;padding:20px;overflow:auto}
    .naut-test .nt-header,.naut-test .nt-actions{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
    .naut-test .nt-header{margin-bottom:14px}.naut-test .nt-header button{border:none;font-size:24px;width:42px;height:42px}
    .naut-test label,.naut-test small{display:block;margin:8px 0;color:#525b72}.naut-test h3{font-size:20px;line-height:1.3;margin:14px 0;letter-spacing:-.025em}
    .naut-test select,.naut-test textarea{width:100%;padding:12px;border:1px solid #bfc4d1;border-radius:9px;font:inherit;background:white;color:inherit;box-sizing:border-box}
    .naut-test .nt-options{display:grid;gap:8px;margin:14px 0}.naut-test button{padding:9px 14px;min-height:42px}
    .naut-test .nt-options button{text-align:left;background:#fafafe}.naut-test .nt-options button[aria-pressed=true]{background:#ecebff;border-color:#615bce}
    .naut-test .nt-actions{margin-top:18px;justify-content:flex-end}.naut-test .nt-primary{background:#4945c1;color:white;border-color:#4945c1}
    .naut-test button.nt-primary:hover:enabled{background:#3f3ba8}.naut-test .nt-score{font-size:30px;font-weight:700}
    .naut-test details{background:#f5f6fa;border-radius:8px;padding:10px;margin:8px 0}.naut-test summary{cursor:pointer;font-weight:600}
    .naut-test .nt-lights{width:116px;height:116px;position:relative;background:#000;margin:12px auto}.naut-test .nt-lights i{position:absolute;width:14%;aspect-ratio:1;border-radius:100%;transform:translate(-50%,-50%)}
    .naut-test .nt-art{display:block;max-width:min(90%,220px);height:120px;object-fit:contain;margin:12px auto}
    .naut-test .nt-flag{width:90px;height:66px;background:linear-gradient(90deg,#eef1f4 50%,#2b72b4 50%);clip-path:polygon(0 0,100% 0,75% 50%,100% 100%,0 100%);margin:12px auto}
    `;
    document.head.append(css);
  }
  window.beginTest = function beginTest(pool) {
    if (document.querySelector('dialog.naut-test[open]')) return;
    const eligible = shuffle([...new Set(pool)].filter(i => Number.isInteger(i) && cards[i])).map(quizItem);
    ensureStyles();
    const dialog = make('dialog', undefined, 'naut-test');
    dialog.setAttribute('aria-label','Übungstest');
    const head = make('div', undefined, 'nt-header'), title = make('h2','Übungstest'), body = make('div');
    const close = button('×',()=>dialog.close());close.setAttribute('aria-label','Test schließen');
    head.append(title,close);dialog.append(head,body);document.body.append(dialog);
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    dialog.addEventListener('keydown',e=>e.stopPropagation());
    const actionBar = (...nodes) => {const bar=make('div',undefined,'nt-actions');bar.append(...nodes);return bar;};
    const draft = make('select');draft.id='nt-length';
    const label=make('label','Anzahl der Fragen');label.htmlFor=draft.id;
    const max=eligible.length;
    [...new Set([Math.min(5,max),Math.min(8,max),Math.min(15,max)])].filter(Boolean).forEach(n=>draft.add(new Option(n,n)));
    let list=[],pos=0,attempts=[];
    function start(items) {
      list=items;pos=0;attempts=list.map(()=>({response:'',ok:null}));
      showQuestion();
    }
    function submit() {
      const firstWritten=list.findIndex((v,i)=>!v.options.length && attempts[i].ok===null);
      if(firstWritten>=0) reviewWritten(firstWritten);else finish();
    }
    function showQuestion() {
      const item=list[pos],attempt=attempts[pos],c=cards[item.id];
      body.replaceChildren(make('small',(pos+1)+' / '+list.length),make('h3',item.question));
      if(item.visual)body.append(illustration(c));
      const go=button(pos===list.length-1?'Auswerten':'Weiter',()=>{
        if(item.options.length)attempt.ok=attempt.response===item.answer;
        if(pos+1<list.length){pos++;showQuestion()}else submit();
      },'nt-primary');
      go.disabled=!attempt.response.trim();
      if(item.options.length){
        const answers=make('div',undefined,'nt-options');
        for(const option of item.options){
          const choice=button(option,()=>{
            attempt.response=option;go.disabled=false;
            for(const btn of answers.children)btn.setAttribute('aria-pressed',String(btn===choice));
          });
          choice.setAttribute('aria-pressed',String(option===attempt.response));answers.append(choice);
        }
        body.append(answers);
      }else{
        const input=make('textarea');input.rows=2;input.value=attempt.response;input.setAttribute('aria-label','Deine Antwort');input.placeholder='Deine Antwort';input.addEventListener('input',()=>{attempt.response=input.value;go.disabled=!input.value.trim()});body.append(input);
      }
      const previous=button('Zurück',()=>{pos--;showQuestion()});previous.disabled=pos===0;
      body.append(actionBar(previous,go));dialog.scrollTop=0;
    }
    function reviewWritten(i){
      const item=list[i],attempt=attempts[i];
      body.replaceChildren(make('small','Eigene Antwort prüfen'),make('h3',item.question));
      if(item.visual)body.append(illustration(cards[item.id]));
      body.append(make('small','Deine Antwort'),make('p',attempt.response),make('small','Musterlösung'),make('p',item.answer));
      const picture=answerVisual(item.id);
      if(picture)body.append(picture);
      if(item.explanation)body.append(make('p',item.explanation));
      const judge=ok=>{attempt.ok=ok;submit()};
      body.append(actionBar(button('Noch üben',()=>judge(false)),button('Richtig',()=>judge(true),'nt-primary')));dialog.scrollTop=0;
    }
    function finish(){
      const missed=list.filter((_,i)=>!attempts[i].ok);
      const score=make('p',(list.length-missed.length)+' / '+list.length+' richtig','nt-score');
      body.replaceChildren(score);
      for(let i=0;i<list.length;i++)if(!attempts[i].ok){
        const item=list[i],d=make('details');
        d.append(make('summary',item.question));if(item.visual)d.append(illustration(cards[item.id]));
        d.append(make('small','Deine Antwort'),make('p',attempts[i].response),make('small','Lösung'),make('p',item.answer));
        const picture=answerVisual(item.id);
        if(picture)d.append(picture);
        if(item.explanation)d.append(make('p',item.explanation));
        body.append(d);
      }
      const actions=actionBar(button('Schließen',()=>dialog.close()));
      if(missed.length)actions.append(button('Fehler wiederholen',()=>start(shuffle(missed)),'nt-primary'));body.append(actions);
      window.dispatchEvent(new CustomEvent('naut-test-result',{detail:{correctIds:list.filter((_,i)=>attempts[i].ok).map(i=>i.id),missedIds:missed.map(i=>i.id)}}));dialog.scrollTop=0;
    }
    if(max)body.append(label,draft,actionBar(button('Test starten',()=>{
      const seen=new Set(), varied=[], repeats=[];
      for(const item of shuffle(eligible)){
        const key=JSON.stringify([item.question,item.answer]);
        (seen.has(key)?repeats:varied).push(item);seen.add(key);
      }
      start([...varied,...repeats].slice(0,Number(draft.value)));
    },'nt-primary')));else body.append(make('p','Dieser Stapel enthält noch keine Karten.'));
    dialog.showModal();
  };
})();
