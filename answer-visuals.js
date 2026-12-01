// Illustration keys refer to stable card IDs, also used for saved personal edits.
const answerVisual = (() => {
  const one = (label, ...colors) => ({
    label, dots: colors.map((color, i) => [50, 50 + (i - (colors.length - 1) / 2) * 24, color])
  });
  const view = (label, id) => ({label, dots: cards[id].lights});
  const sector = (label, type) => ({label, sector: type});
  const shapes = (label, type, count) => ({label, shape: type, count});
  const stern = () => one('Hecklicht von achtern', 'weiß');
  const anchor = () => one('Ankerlicht rundum', 'weiß');
  const pilot = () => one('Lotse', 'weiß', 'rot');
  const fishing = () => one('Andere Fischerei', 'rot', 'weiß');
  const motor = () => view('Motorboot von vorn', 12);
  const anchorPair = () => view('Vorschiff rechts', 37);
  const examples = {
    0:[stern(), anchor()], 1:[one('Wenn Seitenlichter unmöglich sind','weiß'), motor()], 2:[motor()],
    3:[one('Steuerbordseite', 'grün')], 7:[stern(),sector('Hecksektor 135°','stern')],
    15:[stern(),sector('Topplicht 225°','mast')], 19:[view('Vorschiff rechts',17)],
    32:[shapes('Ankerball am Tag','ball',1),anchor()], 33:[anchorPair()],
    34:[view('Beispiel: treibendes Motorboot in Fahrt, von vorn',12)],
    35:[anchor(),sector('360°','all')],38:[anchor(),anchorPair()],
    39:[{label:'Deckbeleuchtung und zwei Ankerlichter',deck:true}],
    43:[view('Manövrierunfähig, von achtern',43),view('Auf Grund',49)],
    48:[shapes('Tagzeichen','ball',3),view('Nachts, Beispiel',49)],
    50:[one('Ankerlicht, Beispiel unter 12 m','weiß')],51:[one('Manövrierunfähig','rot','rot')],
    60:[sector('Backbord und Steuerbord','sides')],61:[sector('Topplicht 225°','mast'),sector('Hecklicht 135°','stern'),sector('Rundumlicht 360°','all')],
    62:[pilot(),fishing()],63:[one('Manövrierunfähig','rot','rot'),one('Manövrierbehindert','rot','weiß','rot'),one('Tiefgangbehindert','rot','rot','rot')],
    64:[view('Auf Grund',49)],65:[one('180 m','weiß','weiß'),one('220 m','weiß','weiß','weiß')],
    66:[motor()],67:[sector('Zweifarbenlaterne','sides'),sector('Dreifarbenlaterne','tricolor')],
    68:[view('Beispiel bei Nacht: Motorboot von vorn',12)],69:[{label:'Flagge Alfa',flag:true}],
    70:[view('Von vorn',12),one('Von achtern: dasselbe Rundumlicht','weiß')],187:[shapes('Tag','ball',1),anchor()],
    189:[pilot(),fishing()],197:[shapes('Tagzeichen','cones',2)],198:[shapes('Bei Tag','ball',2),one('Bei Nacht','rot','rot')]
  };

  const cssColors = {rot:'#ff494e',grün:'#19d58e',weiß:'#fffdf0',gelb:'#ffe041'};
  const chartMarks = {
    backbord: ['Backbord', 'Roter Zylinder mit rechteckigem Umriss', 'seezeichen/backbord.webp'],
    steuerbord: ['Steuerbord', 'Grüner Kegel mit der Spitze nach oben', 'seezeichen/steuerbord.webp'],
    'sicheres-wasser': ['Sicheres Wasser', 'Senkrechte rot-weiße Streifen und eine rote Kugel', 'seezeichen/sicheres-wasser.webp'],
    einzelgefahr: ['Einzelgefahr', 'Schwarz-rot-schwarze Tonne mit zwei schwarzen Kugeln übereinander', 'seezeichen/einzelgefahr.webp'],
    sonderzeichen: ['Sonderzeichen', 'Gelbe Tonne mit gelbem Kreuz', 'seezeichen/sonderzeichen.webp'],
    nord: ['Nord', 'Beide Kegelspitzen zeigen nach oben', 'seezeichen/nord.webp'],
    ost: ['Ost', 'Kegelspitzen zeigen auseinander', 'seezeichen/ost.webp'],
    sued: ['Süd', 'Beide Kegelspitzen zeigen nach unten', 'seezeichen/sued.webp'],
    west: ['West', 'Kegelspitzen zeigen zueinander', 'seezeichen/west.webp']
  };
  function chartExamples(keys) {
    const group = document.createElement('span');
    group.className = 'chart-examples';
    for (const key of keys) {
      const [name, feature, src] = chartMarks[key];
      const example = document.createElement('span');
      const image = document.createElement('img');
      image.src = src;
      image.width = 302;
      image.height = 184;
      image.alt = feature + '. Links die Tonne, rechts ihr Zeichen in der Seekarte.';
      const label = document.createElement('span');
      label.textContent = name;
      example.append(image, label);
      group.append(example);
    }
    return group;
  }
  const ns = 'http://www.w3.org/2000/svg';
  function svgNode(tag, attrs) {
    const el = document.createElementNS(ns,tag);
    for (const [name,value] of Object.entries(attrs)) el.setAttribute(name,value);
    return el;
  }
  // From above, the bow points up. Bearings increase clockwise from the bow.
  function wedge(start, end, fill) {
    function rim(degrees) {
      const r=degrees*Math.PI/180;
      return [50+39*Math.sin(r),50-39*Math.cos(r)].join(' ');
    }
    return svgNode('path',{d:'M50 50 L'+rim(start)+' A39 39 0 '+(end-start>180?1:0)+' 1 '+rim(end)+' Z',fill});
  }
  function graphic(item) {
    const svg=svgNode('svg',{viewBox:'0 0 100 100',role:'img','aria-label':item.label||'Lichterbild'});
    svg.classList.add('answer-diagram');
    if(item.shape || item.flag) svg.classList.add('day-diagram');
    if(item.dots) {
      const alt=item.dots.slice().sort((a,b)=>a[1]-b[1]).map(([x,y,color])=>color+' bei '+Math.round(x)+' % von links, '+Math.round(y)+' % von oben').join('. ');
      svg.setAttribute('aria-label',(item.label?item.label+'. ':'')+alt);
      for(const [cx,cy,color] of item.dots)svg.append(svgNode('circle',{cx,cy,r:6.8,fill:cssColors[color]}));
    }else if(item.sector){
      const type=item.sector;
      if(type==='all')svg.append(svgNode('circle',{cx:50,cy:50,r:39,fill:cssColors.weiß}));
      if(type==='sides'||type==='tricolor')svg.append(wedge(-112.5,0,cssColors.rot),wedge(0,112.5,cssColors.grün));
      if(type==='mast')svg.append(wedge(-112.5,112.5,cssColors.weiß));
      if(type==='stern'||type==='tricolor')svg.append(wedge(112.5,247.5,cssColors.weiß));
      svg.append(svgNode('path',{d:'M50 34 Q58 45 56 61 L44 61 Q42 45 50 34Z',fill:'#273548',stroke:'#99a6b7','stroke-width':1.4}));
    }else if(item.deck){
      svg.append(svgNode('path',{d:'M10 62h80l-9 14H21Z',fill:'#40536b'}),svgNode('path',{d:'M16 61h66',stroke:'#f8df96','stroke-width':5}),svgNode('path',{d:'M22 61V46m54 15V29',stroke:'#7b879a','stroke-width':2}));
      svg.append(svgNode('circle',{cx:22,cy:44,r:4,fill:cssColors.weiß}),svgNode('circle',{cx:76,cy:27,r:4,fill:cssColors.weiß}));
    }else if(item.flag){
      svg.append(svgNode('path',{d:'M15 82V17',stroke:'#525a68','stroke-width':3}),svgNode('path',{d:'M17 19h65L68 39l14 21H17Z',fill:'white',stroke:'#718398','stroke-width':1.5}),svgNode('path',{d:'M49 19h33L68 39l14 21H49Z',fill:'#1477ba'}));
    }else if(item.shape==='cones'){
      svg.append(svgNode('path',{d:'M35 22h30L50 50Zm15 28 15 28H35Z',fill:'#101318'}));
    }else if(item.shape==='ball'){
      for(let i=0;i<item.count;i++)svg.append(svgNode('circle',{cx:50,cy:50+(i-(item.count-1)/2)*25,r:9,fill:'#15191f'}));
    }
    return svg;
  }
  return function answerVisual(id) {
    const card=cards[id];
    if (card?.chartMarks) return chartExamples(card.chartMarks);
    if(card?.answerArt){
      const image=document.createElement('img');
      image.src=card.answerArt;
      image.alt='Kurszeichnung. '+card.a;
      image.className='course-solution';
      return image;
    }
    const dots=card?.lights ?? cards[card?.answerLightId]?.lights;
    const data=examples[id] || (dots?[{dots}]:null);
    if(!data)return null;
    const row=document.createElement('span');row.className='answer-figures';
    for(const item of data){
      const part=document.createElement('span');part.className='answer-figure';part.append(graphic(item));
      if(item.label){const label=document.createElement('span');label.textContent=item.label;part.append(label)}
      row.append(part);
    }
    return row;
  };
})();
