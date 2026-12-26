(() => {
  const section = document.querySelector('.freight');
  const find = selector => section.querySelector(selector);
  const panel = find('.depot'), truck = find('.vehicle'), lanes = find('.lines');
  const stops = [...section.querySelectorAll('.stops button')];
  const links = section.querySelectorAll('.stops i');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const names = ['Shell lubricants','Hero spare parts','CEAT tyres'];
  const clamp = x => Math.max(0, Math.min(1,x));
  // Source coordinates use a 1536 × 1024 grid. Placement uses a 368 × 618 truck bed.
  // Entries use [left, top, width, height, shape, optional source rectangle].
  const silver = [29,38,265,343], red = [329,59,228,312], blue = [597,96,135,274];
  const lid = [772,94,260,270], drum = [1056,79,288,295], cap = [1368,82,137,277];
  const treads = [[402,502,149,485],[103,503,142,484],[697,502,143,485],
                  [984,506,147,481],[1279,502,145,485]];
  const loads = [
    [
      [94,373,86,125,'can'],[184,373,86,125,'can'],
      [274,373,90,125,'can',silver],[368,373,85,125,'can',red],
      [90,501,149,77,'carton',[90,744,149,77],'loads'],
      ...[243,314,385].map(x=>[x,505,68,150,'bottle',blue]),
      [90,580,149,77,'carton',[90,823,149,74],'loads'],
      [92,661,171,171,'round',drum],[275,664,165,165,'round',lid],
      ...Array.from({length:6},(_,i)=>[92+i*60,840,56,119,'upright',cap])
    ],
    [
      [590,371,146,134],[747,371,100,88],[853,375,91,130],[747,461,100,43],
      [590,512,83,58],[683,510,97,98,'round'],[786,510,49,51,'round'],
      [590,574,83,49],[838,511,31,168,'spring'],[871,511,31,168,'spring'],
      [906,511,43,168],[590,627,83,104],[698,602,140,141,'round'],
      [679,625,26,115],[841,684,109,56],[590,735,84,62],
      [679,743,126,122],[811,746,62,52],[877,744,71,119],
      [590,801,84,62],[811,801,62,62],[586,867,184,94],[774,871,173,92]
    ],
    [
      ...[1077,1266].map(x => [x,368,184,195,'round']),
      ...[1,3,0,1,3,4,3,1].map((pattern,i) =>
        [1082+i*46,575,42,177,'tread bike',treads[pattern]]),
      ...treads.map((source,i) => [1082+i*73,765,70,196,'tread',source])
    ]
  ];
  const goods = find('.goods');
  let activeLoad = -1, animations = [];
  function loadBed(index) {
    if (index === activeLoad) return;
    animations.forEach(animation => animation.cancel());
    animations = [];
    activeLoad = index;
    goods.replaceChildren();
    if (index < 0) return;
    const items = loads[index];
    const origin = 88 + 496 * index;
    items.forEach(([x,y,w,h,shape='carton',source,sheet='variety'],n) => {
      const [sx,sy,sw,sh] = source || [x,y,w,h];
      const piece = document.createElement('i');
      piece.className = 'parcel '+shape;
      if (source) piece.style.backgroundImage = 'url(assets/'+sheet+'.webp)';
      Object.assign(piece.style,{
        left: (x-origin)/368*100+'%', top:(y-349)/618*100+'%',
        width:w/368*100+'%', height:h/618*100+'%',
        backgroundSize:1536/sw*100+'% '+1024/sh*100+'%',
        backgroundPosition:sx/(1536-sw)*100+'% '+sy/(1024-sh)*100+'%'
      });
      goods.append(piece);
      if (reduced.matches || !piece.animate) return;
      const side = x-origin+w/2 < 184 ? -1 : 1;
      const standing = piece.classList.contains('tread');
      const angle = side * (standing ? 3 : index === 2 ? 48 : 8);
      const start = side * (standing ? 26 : 132)/w*100;
      const drop = piece.animate([
        {opacity:0, transform:'translate('+start+'%,-36%) rotate('+angle+'deg) scale(1.22)', easing:'ease-out'},
        {opacity:1, transform:'translate('+start*.23+'%,-13%) rotate('+angle*.28+'deg) scale(1.14)', offset:.42, easing:'ease-in'},
        {opacity:1, transform:'scale(.975)',offset:.81,easing:'ease-out'},
        {opacity:1, transform:'scale(1)'}
      ], {duration:index===2?420:370,delay:n*[90,72,110][index],fill:'backwards'});
      animations.push(drop);
    });
  }
  let current = -1;
  function show(index, progress) {
    links.forEach((line,i) => line.style.setProperty('--progress',clamp(progress-i)));
    if (current === index) return;
    current = index;
    stops.forEach((button,i) => {
      button.classList.toggle('past', i < index);
      if (i === index) button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    });
    find('small').textContent = 'Load 0'+(index+1)+' / 03';
    find('strong').textContent = names[index];
  }
  function distance() {
    return parseFloat(getComputedStyle(panel).top) - section.getBoundingClientRect().top;
  }
  function update(){
    if (reduced.matches) {
      truck.style.transform = lanes.style.transform = '';
      animations.forEach(a => a.finish());
      loadBed(Math.max(0,current));
      show(Math.max(0,current),Math.max(0,current));
      return;
    }
    const y = distance(), height = panel.offsetHeight;
    const p = clamp(y / (section.offsetHeight-height));
    const entering = clamp(-y / (height*.68));
    truck.style.transform = 'translateY('+(entering*entering*90)+'%)';
    lanes.style.transform = 'translateY('+(clamp((y/height+.68)/2.5)*48)+'%)';
    const index = p < .3 ? 0 : p < .68 ? 1 : 2;
    loadBed(y < -height*.26 ? -1 : index);
    // Let a fast swipe catch up before the next stop.
    const phase = (p-[0,.3,.68][index])/[.3,.38,.32][index];
    if (phase > .62) {
      for (const animation of animations) {
        if (animation.playState === 'running' && animation.playbackRate === 1)
          animation.updatePlaybackRate(2.5);
      }
    }
    show(index, clamp((p-.1)/.2)+clamp((p-.48)/.2));
  }
  function go(index){
    const i = (index+3)%3;
    if (reduced.matches) { loadBed(i); show(i,i); }
    else scrollTo({top:scrollY-distance()+(section.offsetHeight-panel.offsetHeight)*[0,.41,.8][i],behavior:'smooth'});
  }
  stops.forEach((button,i) => button.onclick = () => go(i));
  find('.manifest button:first-child').onclick = () => go(current-1);
  find('.manifest button:last-child').onclick = () => go(current+1);
  reduced.addEventListener('change', update);
  window.addEventListener('resize',update);
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      update();
      window.addEventListener('scroll',update,{passive:true});
    } else window.removeEventListener('scroll',update);
  }).observe(section);
  update();
})();
