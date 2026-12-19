// Decorative routes. Render a still frame for reduced motion and pause off screen.
(() => {
  const canvas = document.getElementById('traces');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let w, h, frame, visible = true, last = 0, elapsed = 0;
  const nodes=Array.from(document.querySelectorAll('.team'));
  let active=null;
  function show(node){
    if(active)active.setAttribute('aria-expanded','false');
    active=node;
    if(active)active.setAttribute('aria-expanded','true');
  }
  nodes.forEach(node=>{
    node.onpointerenter=e=>{if(e.pointerType==='mouse')show(node)};
    node.onpointerleave=e=>{if(e.pointerType==='mouse'&&active===node)show(null)};
    node.onfocus=()=>{if(node.matches(':focus-visible'))show(node)};
    node.onblur=()=>{if(active===node)show(null)};
    node.onclick=e=>show(e.pointerType==='touch'&&active===node?null:node);
  });
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.team'))show(null)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')show(null)});
  function draw() {
    ctx.clearRect(0,0,w,h);
    const phase = elapsed / 4000;
    // Vary the phase across strands to form a flowing wave.
    for (let i=0;i<46;i++) {
      const k=i/45;
      const y = x => h*(.50 + .19*Math.sin(6*x+phase*.5) +
        (.35*k-.175)*Math.cos(8*x+phase) + .11*Math.sin(10*x+3*k+phase));
      ctx.beginPath();
      for(let step=0;step<=240;step++) {
        const x=step/240;
        ctx.lineTo(x*w,y(x));
      }
      ctx.lineWidth=i%11===0 ? 1.6 : 1;
      ctx.strokeStyle=i%11===0 ? '#006963' : 'rgba(8,139,132,.46)';
      ctx.stroke();
      if(i%11===0) {
        const n=i/11,x=.12+.19*n;
        nodes[n].style.transform='translate('+(x*w-22)+'px,'+(y(x)-22)+'px)';
      }
    }
  }
  function animate(now) {
    if(active){last=now} else if(now-last>=33) {
      elapsed += Math.min(60,now-last);
      last=now;
      draw();
    }
    frame=requestAnimationFrame(animate);
  }
  function update() {
    cancelAnimationFrame(frame);
    if(!visible || document.hidden) return;
    const dpr=Math.min(devicePixelRatio || 1,2);
    w=canvas.clientWidth; h=canvas.clientHeight;
    canvas.width=w*dpr; canvas.height=h*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    draw();
    if(!reduce.matches) frame=requestAnimationFrame(animate);
  }
  new ResizeObserver(update).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();}).observe(canvas);
  document.addEventListener('visibilitychange',update);
  reduce.addEventListener('change',update);
  update();
})();
(()=>{
 const stars=document.querySelector('.stars');
 // Offset each star along its path so the sky starts full and never resets as a group.
 for(let i=1;i<=165;i++){
   const star=document.createElement('i');
   const depth=(i%7)/6, period=42-31*depth;
   const progress=(i*.618034)%1;
   star.style.cssText=`--x:${100*(1-progress)}%;--y:${i*37.719%100}%;--size:${.9+1.6*depth}px;--light:${.38+.52*depth};--period:${period}s;--delay:${-period*progress}s`;
   stars.append(star);
 }
 const skyObserver=new IntersectionObserver(([entry])=>{
   for(const star of stars.children) star.style.animationPlayState=entry.isIntersecting?'running':'paused';
 });
 skyObserver.observe(stars);
 const ship=document.querySelector('#voyager'),trail=document.querySelector('#course'),path=trail.firstElementChild,hero=document.querySelector('.intro');
 const stops=[...document.querySelectorAll('main>section,.hub-product')];
 const motion=matchMedia('(prefers-reduced-motion:reduce)');
 ship.onclick=()=>{
   const limit=document.documentElement.scrollHeight-innerHeight;
   const positions=stops.map(s=>Math.min(limit,Math.max(0,s.getBoundingClientRect().top+scrollY-20)));
   const index=positions.findLastIndex(y=>y<=scrollY+Math.min(140,innerHeight*.17));
   let previous=Math.max(0,index-1);
   while(previous>0&&positions[previous]>=scrollY-2)previous--;
   scrollTo({top:positions[previous],behavior:motion.matches?'instant':'smooth'});
 };
 let queued=false;
 function sail(){
   queued=false;
   const w=motion.matches?innerWidth*(innerWidth<=760 ? .08 : .06):trail.clientWidth,h=innerHeight,b=ship.clientWidth;
   ship.style.visibility=scrollY<8?'hidden':'visible';
   trail.style.visibility=ship.style.visibility;
   if(!b)return;
   const p=motion.matches ? .94 : Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));
   const pos=t=>w/2+(w-b)*.35*Math.sin(4*Math.PI*t);
   const y=t=>h*(.16+.76*t);
   const edge=hero.getBoundingClientRect().bottom;
   ship.style.color=edge>y(p)?'#ffdb8c':'#006e68';
   ship.style.transform='translate('+(pos(p)-w+b/2)+'px,'+(y(p)-b/2)+'px) rotate('+(9*Math.cos(4*Math.PI*p))+'deg)';
   trail.style.color=edge>y(p)?'#ffdb8c':'#006e68';
   let d='';
   for(let t=p-.22;t<=p-.5*b/h/.76;t+=.004)d+=(d?'L':'M')+pos(t)+' '+y(t);
   path.setAttribute('d',d);
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(sail)}}
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule);
 new ResizeObserver(schedule).observe(document.body);
 matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',schedule);
 sail();
})();
