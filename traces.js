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
// Track the fleet in the artwork's 640 x 360 coordinate system. The
// bow points right and up. Every scenery layer slides aft on that axis.
(() => {
  const fleet = document.querySelector('.fleet');
  if (!fleet) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const image = new Image();
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.style.cssText='display:block;width:100%;height:100%';
  const hull = new Path2D(
    'M199 177L203 169L208 174L206 190L200 190Z M211 169L218 160L223 169L221 183L212 185Z M228 160L235 148L243 162L241 179L229 180Z M188 226L192 199 219 181 240 174 270 185 291 200 287 221 317 215 344 224 390 207 410 210 459 193 481 186 513 175 548 160 539 176 520 201 494 220 464 255 Q456 264 435 269 L234 298 232 281 221 282 208 262 196 253Z '+
    'M249 178 Q263 165 257 148 L331 164 Q325 174 331 197 Q299 180 249 178Z '+
    'M261 150 Q287 132 274 103 Q317 111 336 127 Q347 150 340 166 Q297 147 261 150Z '+
    'M275 101 Q296 93 283 81 Q330 87 335 116 Q307 100 275 101Z '+
    'M336 202 Q365 171 337 130 L453 146 Q469 168 470 192 Q415 168 336 202Z '+
    'M339 129 Q377 97 353 60 Q412 70 435 90 Q461 109 457 151 Q402 111 339 129Z '+
    'M354 59 Q376 49 364 39 Q423 49 427 81Z '+
    'M461 151 Q484 138 469 106 Q533 116 527 163 Q492 143 461 151Z '+
    'M469 106 Q484 101 475 88 Q509 91 512 116Z');
  const escorts = [
    new Path2D('M81 280L85 248 98 243 95 231 113 234 122 222 116 216 141 223 146 235 157 235 165 256 153 251 147 266 186 255 166 270 149 291 85 295Z'),
    new Path2D('M558 219L563 208 576 202 573 194 584 197 582 189 595 191 604 199 608 208 619 203 598 225 565 228Z')
  ];
  const rig = new Path2D('M252 132L254 181 M309 53L310 220 M392 9L396 211 M487 65L494 184 M509 174L586 133L548 162 M252 134L249 177');
  const flags = new Path2D('M276 45C315 14 316 54 358 26L391 15 M237 80Q279 58 308 63 M440 78Q468 68 487 71 M94 217L132 211 M560 190L592 185');
  const lines = new Path2D('M132 208L132 226 M591 183L590 199 M252 134L306 61L341 221 M310 71L391 17L484 76L584 134 M310 80L270 210 M391 30L330 219 M399 45L464 195 M487 73L455 195 M494 82L544 163 M345 217L380 135 M355 218L384 136 M365 216L389 137 M376 214L392 136 M281 218L306 153 M292 217L309 154');
  const wake = new Path2D('M48 318 Q136 322 234 282 M13 304L88 281 M503 244L565 225');
  // Build a periodic, domain-warped gas cloud once. The matching edges
  // let the camera travel continuously without reversing or crossfading.
  async function nebula() {
    const tex=document.createElement('canvas');
    const W=tex.width=1152,H=tex.height=576;
    const c=tex.getContext('2d'), pixels=c.createImageData(W,H);
    let seed=6943;
    const grid=Float32Array.from({length:65536},()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296));
    function noise(x,y,n) {
      x*=n; y*=n/2;
      const a=Math.floor(x), b=Math.floor(y);
      let u=x-a, v=y-b;
      u*=u*(3-2*u); v*=v*(3-2*v);
      const x1=a&(n-1),x2=(a+1)&(n-1),y1=(b&(n/2-1))*256,y2=((b+1)&(n/2-1))*256;
      return (grid[y1+x1]*(1-u)+grid[y1+x2]*u)*(1-v)+(grid[y2+x1]*(1-u)+grid[y2+x2]*u)*v;
    }
    for(let j=0,i=0;j<H;j++) {
      if(j%16===0) await new Promise(requestAnimationFrame);
      for(let k=0;k<W;k++,i+=4) {
      const x=k/W,y=j/H;
      const a=x+.056*noise(x,y,8)+.017*noise(x,y,32);
      const b=y+.14*noise(x+.4,y,8)+.044*noise(x,y,32)+.014*noise(x,y,128);
      const ridge=Math.sin(Math.PI*(b+a-.79));
      const gas=noise(a,b,8)*.38+noise(a,b,16)*.25+noise(a,b,32)*.17+
        noise(a,b,64)*.10+noise(a,b,128)*.06+noise(a,b,256)*.04;
      const filament=1/(1+2600*(ridge+.22*(noise(a,b,32)-.5))**2);
      const light=Math.max(0,gas-.29)**2*(1+10/(1+ridge*ridge*75)+7*filament);
      pixels.data[i]=1+30*light**2;
      pixels.data[i+1]=11+139*light;
      pixels.data[i+2]=15+135*light;
      pixels.data[i+3]=255;
    }
    }
    c.putImageData(pixels,0,0);
    return tex;
  }
  const stars=Array.from({length:490},(_,i)=>({
    x:Math.random()*660,y:Math.random()*380,
    speed:[2,4,7,10,16,28,58,115][i%8], alpha:.18+Math.random()*.6
  }));
  let layer,building=false,gas,frame,visible=false,last=0,time=0;
  function draw(now) {
    if(last) time+=Math.min(.06,(now-last)/1000);
    last=now;
    const w=canvas.width,h=canvas.height;
    ctx.setTransform(w/640,0,0,h/360,0,0);
    const x=-(time*7%920),y=time*1.54%460-460;
    for(let i=0;i<2;i++)for(let j=0;j<2;j++)ctx.drawImage(gas,x+i*920,y+j*460,920.5,460.5);
    ctx.lineCap='round';
    for(const s of stars){
      const d=s.speed*time;
      const px=(s.x-d%660+660)%660-10,py=(s.y+d*.22)%380-10;
      const len=.1+s.speed*.035;
      ctx.globalAlpha=s.alpha;
      ctx.lineWidth=.37+s.speed*.003;
      ctx.strokeStyle='#caf9ff';
      ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+len,py-len*.22);ctx.stroke();
    }
    ctx.globalAlpha=1;
    function paint(path,width=0,ctx=canvas.getContext("2d")) {
      ctx.save();
      if(width){
        ctx.globalCompositeOperation='source-over';
        ctx.lineWidth=width;ctx.strokeStyle=texture;ctx.stroke(path);
      } else {ctx.clip(path);ctx.drawImage(image,0,0,640,360);}
      ctx.restore();
    }
    const moon=new Path2D();
    const shift=(time*2+600)%720-600;
    ctx.save();ctx.translate(-shift,shift*.22);moon.arc(77,48,16,0,Math.PI*2);paint(moon);ctx.restore();
    ctx.save();
    ctx.translate(0,1.25*Math.sin(time*.35));
    if (!layer) {
      layer=document.createElement('canvas');
      layer.width=image.width; layer.height=image.height;
      const brush=layer.getContext('2d');
      brush.scale(image.width/640,image.height/360);
      brush.lineCap='round';
      paint(escorts[0],0,brush);paint(escorts[1],0,brush);
      brush.strokeStyle='rgba(30,23,11,.75)';
      brush.lineWidth=.62;
      brush.stroke(lines);
      paint(rig,2.4,brush);paint(flags,5,brush);
      paint(hull,0,brush);

    }
    ctx.save();
    ctx.globalCompositeOperation="screen";
    ctx.lineWidth=2.1;
    ctx.strokeStyle=texture;
    ctx.stroke(wake);
    ctx.restore();
    ctx.drawImage(layer,0,0,640,360);
    ctx.restore();
    frame=requestAnimationFrame(draw);
  }
  let texture;
  function update(){
    cancelAnimationFrame(frame);
    last=0;
    if(!visible||reduce.matches||document.hidden||!texture){
      canvas.style.display='none';return;
    }
    if(!gas) {
      if(!building) {
        building=true;
        nebula().then(result=>{gas=result;update()});
      }
      return;
    }
    canvas.style.display='block';
    const ratio=Math.min(2,devicePixelRatio||1);
    canvas.width=Math.min(1920,Math.round(fleet.clientWidth*ratio));
    canvas.height=Math.round(canvas.width*9/16);
    draw(0);
  }
  image.onload=()=>{
    texture=ctx.createPattern(image,'no-repeat');
    texture.setTransform(new DOMMatrix().scale(640/image.width,360/image.height));
    canvas.style.display='none';
    fleet.append(canvas);
    fleet.style.animation='none';
    update();
  };
  image.src='img/space-fleet.webp';
  new ResizeObserver(update).observe(fleet);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(fleet);
  document.addEventListener('visibilitychange',update);
  reduce.addEventListener('change',update);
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
