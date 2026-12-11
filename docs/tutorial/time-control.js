(() => {
  const panel = document.querySelector('[data-editor]');
  if (!panel) return;
  const get = name => panel.querySelector('[data-' + name + ']');
  const graph = get('graph'), handles = get('handles');
  const target = get('target'), valueInput = get('value'), timeInput = get('time');
  const play = get('play');
  const signAndIndex = {first:[0,1], incoming:[1,-1], middle:[1,0], outgoing:[1,1], last:[2,-1]};
  const clamp = (value,min,max) => Math.max(min, Math.min(max,value));
  const original = () => [0,.5,1].map(value => ({value, time:value, handleValue:.15, handleTime:.15}));
  let points = original();
  let elapsed = .5;
  let playing = false;
  let raf = 0, origin = 0, drag = null;
  function svg(tag, parent, attributes) {
    const element = document.createElementNS('http://www.w3.org/2000/svg',tag);
    for (const [key,value] of Object.entries(attributes)) element.setAttribute(key,value);
    parent.append(element);
    return element;
  }
  for (const p of [0,25,50,75,100]) {
    svg('path',get('grid'),{d:'M '+p+' 0 v100 M0 '+p+' h100',fill:'none',stroke:'#e1e4dc','stroke-width':.55});
  }
  const controls = {};
  for (const name of ['first','incoming','outgoing','last','middle']) {
    const g = svg('g', handles, {'data-key':name});
    const line = svg('line',g,{stroke:'#858b86','stroke-width':.7,'pointer-events':'none'});
    const point = name === 'middle' ? svg('circle',g,{r:2.1,fill:'#262823'}) :
      svg('rect',g,{width:3.3,height:3.3,fill:'#b66414'});
    const hit = svg('circle',g,{r:5,fill:'transparent'});
    controls[name] = {line,point,hit};
  }
  for (const [x,y] of [[0,100],[100,0]]) svg('circle', handles, {cx:x,cy:y,r:1.8,fill:'#262823','pointer-events':'none'});
  function coords(name) {
    const [i, sign] = signAndIndex[name], p = points[i];
    return [p.value+sign*p.handleValue, p.time+sign*p.handleTime];
  }
  function segment(i) {
    const a=points[i], b=points[i+1], span=b.time-a.time;
    return [[a.value,a.time],[a.value+a.handleValue,a.time+clamp(a.handleTime,0,span)],
      [b.value-b.handleValue,b.time-clamp(b.handleTime,0,span)],[b.value,b.time]];
  }
  function cubic(values,u,col) {
    const v=1-u;
    return v*v*v*values[0][col]+3*v*v*u*values[1][col]+3*v*u*u*values[2][col]+u*u*u*values[3][col];
  }
  function at(t) {
    if (t===0 || t===1) return t;
    const curve=segment(t<=points[1].time?0:1);
    let lo=0, hi=1;
    for(let i=0;i<28;i++){
      const u=(lo+hi)/2;
      if(cubic(curve,u,1)<t) lo=u; else hi=u;
    }
    return cubic(curve,(lo+hi)/2,0);
  }
  function preview() {
    const v=at(elapsed);
    get('linear').style.left=elapsed*100+'%';
    get('custom').style.left=v*100+'%';
    get('dot').setAttribute('cx',v*100);
    get('dot').setAttribute('cy',(1-elapsed)*100);
  }
  function rangeFor(name) {
    if (name==='middle') return [0,1,.05,.95];
    const [i,s]=signAndIndex[name], p=points[i];
    const span=i===1 ? Math.min(p.time,1-p.time) : Math.abs(points[1].time-p.time);
    const valueSpan=i===1?Math.min(p.value,1-p.value):1;
    return [Math.max(0,p.value-valueSpan),Math.min(1,p.value+valueSpan),
      s>0?p.time:p.time-span,s>0?p.time+span:p.time];
  }
  function draw() {
    const screen=([x,t])=>(x*100)+' '+((1-t)*100);
    get('path').setAttribute('d','M0 100 '+[0,1].map(i=>'C'+segment(i).slice(1).map(screen).join(' ')).join(' '));
    for (const [name,{line,point,hit}] of Object.entries(controls)) {
      const [v,t]=coords(name), base=points[signAndIndex[name][0]];
      const x=v*100, y=(1-t)*100;
      line.setAttribute('x1',base.value*100);line.setAttribute('y1',(1-base.time)*100);
      line.setAttribute('x2',x);line.setAttribute('y2',y);
      hit.setAttribute('cx',x);hit.setAttribute('cy',y);
      if (name==='middle') {point.setAttribute('cx',x);point.setAttribute('cy',y);}
      else {point.setAttribute('x',x-1.65);point.setAttribute('y',y-1.65);}
    }
    const [v,t]=coords(target.value), bounds=rangeFor(target.value);
    for(const [control,label,n,lo,hi] of [[valueInput,get('v-label'),v,bounds[0],bounds[1]],[timeInput,get('t-label'),t,bounds[2],bounds[3]]]) {
      control.min=Math.round(lo*100);control.max=Math.round(hi*100);control.value=Math.round(n*100);
      label.value=control.value+'%';
    }
    preview();
  }
  function edit(v,t) {
    const name=target.value, [i,sign]=signAndIndex[name], p=points[i];
    const [x0,x1,t0,t1]=rangeFor(name);
    v=clamp(v,x0,x1);t=clamp(t,t0,t1);
    if (!sign) {
      p.value=v;p.time=t;
      p.handleTime=Math.min(p.handleTime,t,1-t);
      p.handleValue=clamp(p.handleValue,-Math.min(v,1-v),Math.min(v,1-v));
      points[0].handleTime=Math.min(points[0].handleTime,t);
      points[2].handleTime=Math.min(points[2].handleTime,1-t);
    } else {p.handleValue=(v-p.value)*sign;p.handleTime=(t-p.time)*sign;}
    draw();
  }
  function pointer(event) {
    const matrix=graph.getScreenCTM();
    if (!matrix) return;
    const pos=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
    edit(pos.x/100,1-pos.y/100);
  }
  graph.addEventListener('pointerdown', event=>{
    const name=event.target.closest('[data-key]')?.dataset.key;
    if (!name || drag!==null) return;
    target.value=name;drag=event.pointerId;
    graph.setPointerCapture(drag);draw();
  });
  graph.addEventListener('pointermove', event=>{if(event.pointerId===drag) pointer(event);});
  graph.addEventListener('lostpointercapture', ()=>{drag=null;});
  target.addEventListener('change',draw);
  valueInput.addEventListener('input',()=>edit(Number(valueInput.value)/100,coords(target.value)[1]));
  timeInput.addEventListener('input',()=>edit(coords(target.value)[0],Number(timeInput.value)/100));
  function tick(now) {
    elapsed=Math.min(1,(now-origin)/1800);preview();
    if(elapsed<1) raf=requestAnimationFrame(tick); else setPlay(false);
  }
  function setPlay(on) {
    playing=on;cancelAnimationFrame(raf);
    play.textContent=on?'一時停止':'再生する';
    if (on) {elapsed=0;origin=performance.now();preview();raf=requestAnimationFrame(tick);}
  }
  play.addEventListener('click',()=>setPlay(!playing));
  get('reset').addEventListener('click',()=>{points=original();draw();});
  get('save').addEventListener('click',()=>{
    const blob=new Blob([JSON.stringify({points},null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url;a.download='Avility-TimeControl.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden) setPlay(false);});
  panel.hidden=false;draw();
})();
