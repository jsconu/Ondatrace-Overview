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
// Project the star field from a point ahead of the bow. A star's apparent
// speed and exposure length increase as its distance from the camera falls.
(() => {
  const sky = document.querySelector('.stars');
  const fleet = document.querySelector('.fleet');
  if (!sky || !fleet) return;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  sky.append(canvas);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let w, h, area, stars, visible = false, frame = 0, last = 0;

  function resize() {
    w = sky.clientWidth;
    h = sky.clientHeight;
    const pixel = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * pixel);
    canvas.height = Math.round(h * pixel);
    canvas.style.cssText = 'display:block;width:100%;height:100%';
    ctx.setTransform(pixel, 0, 0, pixel, 0, 0);
    ctx.lineCap = 'round';
    area = new Path2D();
    area.rect(0, 0, w, h);
    const count = Math.min(420, Math.max(115, Math.round(w*h/3200)));
    stars = Array.from({length:count}, (_, i) => ({
      u:Math.random(), v:Math.random(), z:Math.random(),
      speed:[.025,.03,.04,.05,.08,.1,.12,.18,.25,.36][i%10],
      color:['#c6faff','#87e8e5','#fff1cc','#d8eeff'][i%4]
    }));
  }

  // Keep moving light behind the hulls and sails in the fleet artwork.
  const ships = new Path2D(
    'M185 214 L203 171 247 147 262 108 276 85 288 67 312 68 335 80 358 39 391 23 438 56 448 83 485 81 523 118 531 157 558 163 529 201 506 213 460 263 229 298 Z '+
    'M80 280 L94 247 116 213 142 214 176 248 166 271 148 291 86 295 Z '+
    'M561 221 L574 192 590 184 613 208 598 225 564 227 Z');
  function draw(now) {
    const dt = last ? Math.min(.05, (now-last)/1000) : 0;
    last = now;
    const box = fleet.getBoundingClientRect();
    const bounds = sky.getBoundingClientRect();
    const scale = box.width * (innerWidth<=760 ? 1.06 : 1) / 640;
    const left = box.left-bounds.left + (box.width-640*scale)/2;
    const top = box.top-bounds.top + (box.height-360*scale)/2;
    const x0 = w*.935, y0 = fleet.offsetTop + fleet.offsetHeight*.33;
    ctx.clearRect(0,0,w,h);
    const space = new Path2D(area);
    space.addPath(ships, new DOMMatrix([scale,0,0,scale,left,top]));
    ctx.save();
    ctx.clip(space, 'evenodd');
    for (const star of stars) {
      const {speed, color} = star;
      // Sample the exit point on the frame boundary, then project along its ray.
      const dx = star.u*w-x0, dy = star.v*h-y0;
      const edge = Math.max(1e-6, dx/(dx>0?w-x0:-x0), dy/(dy>0?h-y0:-y0));
      const z = star.z;
      const t = .09 + 1.03*(1-z)*.43/(.43+z);
      const x = x0 + dx*t/edge, y = y0 + dy*t/edge;
      const exposure = Math.min(.12, speed*.058*.633/(t*(.43+z)**2));
      ctx.globalAlpha = Math.min(.94,(1-z)**2*1.9)*(.48+speed);
      const tailX = x-(x-x0)*exposure, tailY = y-(y-y0)*exposure;
      if (Math.abs(tailX-x)+Math.abs(tailY-y)>4) {
        const streak = ctx.createLinearGradient(tailX,tailY,x,y);
        streak.addColorStop(0,color+'00');
        streak.addColorStop(1,color);
        ctx.strokeStyle=streak;
      } else ctx.strokeStyle=color;
      ctx.lineWidth = .55 + .85*(1-z) + speed*.65;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(tailX,tailY);
      ctx.stroke();
      star.z -= speed*dt;
      if (star.z<=0) {
        star.z=1;
        star.u=Math.random();
        star.v=Math.random();
      }
    }
    ctx.restore();
    frame=requestAnimationFrame(draw);
  }
  function update() {
    cancelAnimationFrame(frame);
    last=0;
    canvas.style.display=reduced.matches?'none':'block';
    if (visible && !document.hidden && !reduced.matches) frame=requestAnimationFrame(draw);
  }
  resize();
  new ResizeObserver(()=>{ resize(); update(); }).observe(sky);
  new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting; update(); }).observe(sky);
  document.addEventListener('visibilitychange',update);
  reduced.addEventListener('change',update);
})();
(()=>{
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
