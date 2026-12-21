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
    if(active){
      active.setAttribute('aria-expanded','true');
      elapsed=examples.findIndex(([source])=>source===nodes.indexOf(active))*7000;
    }
    draw();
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
  const tour=document.querySelector('.hub-tour video');
  const example=canvas.parentElement.querySelector('.flow-example');
  const names=nodes.map(node=>node.getAttribute('aria-label'));
  // Source, affected team, and an illustrative approved update.
  const examples=[
    [1,3,'Release date changed'],
    [3,4,'New customer signed'],
    [4,2,'Rollout complete'],
    [2,0,'Launch approved'],
    [0,1,'Beta feedback ready']
  ];
  let current=-1,waveTime=0;
  function dot(x,y,r,fill){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle=fill;ctx.fill();
  }
  function ring(x,y,r,color,width=1){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  }
  function draw() {
    ctx.clearRect(0,0,w,h);
    const phase=waveTime/4000;
    const origins=[];
    const fade=ctx.createLinearGradient(0,0,w,0);
    fade.addColorStop(0,'#00857e00');fade.addColorStop(.15,'#00857e');
    fade.addColorStop(.85,'#00857e');fade.addColorStop(1,'#00857e00');
    ctx.save();
    ctx.strokeStyle=fade;
    for(let i=0;i<46;i++){
      const k=i/45;
      const y=x=>h*(.16+.235*(.19*Math.sin(6*x+phase*.5)+
        (.35*k-.175)*Math.cos(8*x+phase)+.11*Math.sin(10*x+3*k+phase)));
      ctx.beginPath();
      for(let step=0;step<=150;step++)ctx.lineTo(step*w/150,y(step/150));
      ctx.lineWidth=i%11===0?1.4:.8;
      ctx.globalAlpha=i%11===0 ? .95 : .36;
      ctx.stroke();
      if(i%11===0){
        const n=i/11,x=.12+.19*n;
        origins.push([x*w,y(x)]);
        nodes[n].style.transform='translate('+(x*w-22)+'px,'+(y(x)-22)+'px)';
      }
    }
    ctx.restore();

    const selected=nodes.indexOf(active);
    const index=selected<0?Math.floor(elapsed/7000)%examples.length:
      examples.findIndex(([source])=>source===selected);
    const [from,to,update]=examples[index];
    const t=reduce.matches ? .62 : elapsed%7000/7000;
    if(current!==index){
      current=index;
      example.querySelector('small').textContent=names[from]+'  →  '+names[to];
      example.querySelector('strong').textContent=update;
    }
    // Keep the nodes in the same left-to-right order as the wave.
    const center=[w*.5,h*.552];
    const points=[[.245,.724],[.17,.475],[.5,.358],[.83,.475],[.755,.724]]
      .map(([x,y])=>[x*w,y*h]);
    const radius=Math.min(w*.107,h*.068,52);
    const ink='#005853',sea='#008c80',paper='#fafaf7';
    const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
    function curve(a,b,u){
      const mid=(a[1]+b[1])/2;
      return [a[0]*(1-u)**3+3*u*(1-u)*((1-u)*bendA+u*bendB)+b[0]*u**3,
        a[1]*(1-u)**3+3*mid*u*(1-u)+b[1]*u**3];
    }
    // A single light drops out of the wave, crosses the hub and arrives.
    const start=origins[from],end=points[from],mid=(start[1]+end[1])/2;
    const bendA=from===0?w*.015:from===4?w*.985:start[0];
    const bendB=from===0?w*.015:from===4?w*.985:end[0];
    ctx.beginPath();ctx.moveTo(...start);
    ctx.bezierCurveTo(bendA,mid,bendB,mid,...end);
    ctx.lineWidth=1.3;ctx.strokeStyle='#8bc9be';ctx.stroke();
    points.forEach((point,i)=>{
      const lit=i===from||i===to;
      ctx.beginPath();ctx.moveTo(...center);ctx.lineTo(...point);
      ctx.strokeStyle=lit?'#4baea1':'#bfd8d3';ctx.lineWidth=lit?1.8:1;ctx.stroke();
    });
    const pulse=u=>Math.max(0,1-Math.abs(t-u)*7);
    function signal(u){
      if(u<.32)return curve(start,end,u/.32);
      if(u<.57)return mix(end,center,(u-.32)/.25);
      return mix(center,points[to],Math.min(1,(u-.57)/.26));
    }
    if(t<=.84){
      for(let i=9;i>=0;i--){
        const pos=signal(Math.max(0,t-i*.004));
        ctx.globalAlpha=1-i/10;
        dot(...pos,4-i*.28,sea);
      }
      ctx.globalAlpha=1;
      dot(...signal(t),2,'#abffdc');
    }
    points.forEach(([x,y],i)=>{
      const lit=i===from||i===to;
      const power=i===to?pulse(.83):i===from?pulse(.32):0;
      if(power)dot(x,y,11+power*9,'#a6e8d962');
      dot(x,y,10,paper);
      ring(x,y,9,lit?sea:'#93b8b1',1.4);
      dot(x,y,lit?5.5:3.5,lit?ink:'#81a9a3');
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font=(lit?'600 ':'400 ')+Math.max(12,Math.min(16,w*.031))+'px Arial';
      ctx.fillStyle=lit?ink:'#476a66';
      ctx.lineWidth=5;ctx.strokeStyle=paper;ctx.strokeText(names[i],x,y+21);
      ctx.fillText(names[i],x,y+21);
    });
    const [cx,cy]=center;
    dot(cx,cy,radius+8,paper);
    ring(cx,cy,radius+6+8*pulse(.57),'#8dd9c9',1.3);
    dot(cx,cy,radius,ink);
    // The four-point star echoes the mark in the Ondatrace wordmark.
    ctx.beginPath();
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4,r=radius*(i%2 ? .16 : .55);
      ctx.lineTo(cx+r*Math.cos(angle),cy+r*Math.sin(angle));
    }
    ctx.closePath();ctx.fillStyle='#adf7de';ctx.fill();
  }
  function animate(now) {
    if(now-last>=33){
      const dt=Math.min(80,now-last);
      elapsed+=dt;
      if(!active)waveTime+=dt;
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
    if(!reduce.matches && (!tour || tour.paused)) frame=requestAnimationFrame(animate);
  }
  tour?.addEventListener('play',update);
  tour?.addEventListener('pause',update);
  new ResizeObserver(update).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();}).observe(canvas);
  document.addEventListener('visibilitychange',update);
  reduce.addEventListener('change',update);
  update();
})();
(() => {
  const compact=matchMedia('(max-width:760px),(hover:none) and (pointer:coarse)');
  const flight={ready:false, progress:0, x:0, y:0, size:0};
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
  // Fabric is cut from the same artwork as the hull. A yard is the line
  // from (left, top) to (right, end); only the cloth below it can stretch.
  const sails = [
    [340,61,457,90,151,'M340 130Q375 99 354 61Q447 78 454 126L457 151Q407 108 340 130Z'],
    [338,131,469,159,201,'M338 131L456 155Q469 172 469 192Q416 171 338 201Q365 171 338 131Z'],
    [265,104,341,130,166,'M275 104Q319 111 334 126Q345 146 341 166Q304 147 265 151Q286 133 275 104Z'],
    [252,151,332,168,197,'M258 151L330 167Q325 178 330 196Q294 180 252 178Q263 168 258 151Z'],
    [464,108,528,125,162,'M470 108Q528 117 526 161Q501 143 464 150Q479 133 470 108Z'],
    [117,225,147,234,253,'M120 225L144 233L146 252Q130 241 117 244Q124 234 120 225Z'],
    [114,245,145,252,267,'M115 245L143 252L145 266Q132 259 114 266Q120 256 115 245Z'],
    [146,237,165,244,260,'M147 237L160 241L165 259L146 254Q150 247 147 237Z'],
    [581,192,598,197,208,'M582 192L596 196L598 207L581 203Z'],
    [579,203,598,209,215,'M580 204L597 209L597 214L579 213Z']
  ];
  // Pennants are pinned at the right edge. Extra space above and below
  // each silhouette leaves room for the tip to rise and fall.
  const pennants = [
    [272,392,13,50,'M272 49L296 41Q308 24 330 30Q344 34 354 23Q360 16 371 18L390 13L392 28Q384 25 378 30Q364 25 355 36Q344 46 326 38Q305 29 297 47Z'],
    [235,308,55,81,'M235 80L249 71L266 69L278 60L295 59L307 55L308 66L282 68L267 76L250 75Z'],
    [440,487,66,80,'M440 77Q449 69 457 71L465 68L486 65L487 75L468 78L451 80Z'],
    [93,132,206,219,'M93 219L113 209L132 206L132 212L115 214Z'],
    [563,589,182,191,'M563 191L576 184L589 182L589 186Z']
  ];
  const cloth=[];
  const wind=Math.random()*100;
  function cutFabric(brushes) {
    function cut(left,right,top,bottom,path,flag,end=top) {
      const shape=new Path2D(path);
      const piece=document.createElement('canvas');
      piece.width=(right-left)*3;
      piece.height=(bottom-top)*3;
      const c=piece.getContext('2d');
      c.scale(3,3);c.translate(-left,-top);
      c.clip(shape);c.drawImage(image,0,0,640,360);
      if(!flag){
        const brush=brushes[owner(left)];
        brush.save();
        brush.globalCompositeOperation='destination-out';
        brush.fill(shape);
        brush.restore();
      }
      cloth.push({piece,left,right,top,bottom,flag,end,phase:Math.random()*6.28});
    }
    for(const [l,t,r,e,b,p] of sails) cut(l,r,t,b,p,false,e);
    for(const args of pennants) cut(...args,true);
  }
  function billow(ctx,t,w,id) {
    // Incommensurate gusts give the fleet a shared breeze without a short loop.
    const gust=.82+.18*Math.sin(.83*t+wind)+.13*Math.sin(1.91*t+wind*.3);
    const scale=w/640;
    for(const {piece,left,right,top,bottom,flag,end,phase} of cloth){
      if(owner(left)!==id)continue;
      const span=right-left, height=bottom-top;
      const speed=flag?4.3:2.1;
      const beat=t*speed+phase+.46*Math.sin(1.3*t+phase);
      const amp=gust*(flag?Math.min(4.5,span*.046):Math.min(2.65,span*.026));
      // Align strip edges to physical pixels to avoid seams at fractional DPR.
      const start=Math.round(left*scale),stop=Math.round(right*scale);
      const step=Math.max(1,Math.round(scale*(flag ? .75 : 1.25)));
      for(let x=start;x<stop;x+=step){
        const dx=Math.min(step,stop-x),u=(x+dx*.5-start)/(stop-start);
        const wave=beat+u*(flag?10:4);
        const lift=amp*(Math.sin(wave)+.28*Math.sin(1.74*wave+phase));
        const offset=flag?lift*(1-u):0;
        const anchor=(end-top)*u;
        const stretch=flag?0:lift*Math.sin(Math.PI*u)/(height-anchor);
        ctx.drawImage(piece,(x-start)*piece.width/(stop-start),0,dx*piece.width/(stop-start),piece.height,
          x/scale,top+offset-anchor*stretch,dx/scale,height*(1+stretch));
      }
    }
  }
  // A luminous core, drifting vapor and embers emerge from each stern.
  // A particle's random trajectory stays fixed for its whole lifetime.
  const engines=[[224,285,1],[88,285,.52],[564,225,.34]].map(([x,y,size])=>({
    x,y,size,phase:Math.random()*20,
    particles:Array.from({length:42},(_,i)=>({
      smoke:i<15,age:Math.random(),speed:.48+Math.random()*.42,
      spread:Math.random()*2-1,seed:Math.random()*6.28
    }))
  }));
  const glow=document.createElement('canvas');
  glow.width=glow.height=64;
  const light=glow.getContext('2d'),halo=light.createRadialGradient(32,32,0,32,32,32);
  halo.addColorStop(0,'#fff6cb');halo.addColorStop(.23,'#ffbd59ad');
  halo.addColorStop(.58,'#e88d443d');halo.addColorStop(1,'#cf763000');
  light.fillStyle=halo;light.fillRect(0,0,64,64);
  function exhaust(ctx,t,id){
    ctx.save();ctx.globalCompositeOperation='screen';
    for(const {x,y,size,phase,particles} of [engines[id]]){
      ctx.save();ctx.translate(x,y);ctx.rotate(-.24);ctx.scale(size,size);
      const flicker=1+.13*Math.sin(12*t+phase)+.08*Math.sin(24.7*t-phase)+.1*Math.sin(5.1*t+phase);
      for(const p of particles){
        const a=(p.age+t*p.speed)%1;
        const trail=-a*(96+14*Math.cos(p.seed));
        const curl=a*(p.spread*10+3*Math.sin(5*a-2*t+p.seed));
        const r=p.smoke?4+13*a:.65+1.3*(1-a);
        ctx.globalAlpha=(p.smoke ? .155 : .93)*Math.sin(Math.PI*a)**.7*(1-a);
        ctx.drawImage(glow,trail-r*1.6,curl-r,r*3.2,r*2);
      }
      ctx.globalAlpha=.72;ctx.drawImage(glow,-35*flicker,-7,44*flicker,14);
      // Let the hot tip curl independently of the slowly expanding plume.
      const tip=2*Math.sin(9*t+phase)+Math.sin(16*t-phase);
      ctx.fillStyle='#ffaf4c';
      ctx.beginPath();ctx.moveTo(1,-1.2);
      ctx.quadraticCurveTo(-9,-2,-23*flicker,tip);
      ctx.quadraticCurveTo(-7,1.8,1,1.2);ctx.fill();
      ctx.globalAlpha=.99;ctx.drawImage(glow,-21*flicker,-2.6,26*flicker,5.2);
      ctx.restore();
    }
    ctx.restore();
  }
  const lines = new Path2D('M252 134L306 61L341 221 M310 71L391 17L484 76L584 134 M310 80L270 210 M391 30L330 219 M399 45L464 195 M487 73L455 195 M494 82L544 163 M345 217L380 135 M355 218L384 136 M365 216L389 137 M376 214L392 136 M281 218L306 153 M292 217L309 154');
  const stays=[lines,new Path2D('M132 208L132 226'),new Path2D('M591 183L590 199')];
  const wakes=['M48 318 Q136 322 234 282','M13 304L88 281','M503 244L565 225'].map(d=>new Path2D(d));
  const owner=left=>left<180?1:left>550?2:0;
  const between=(a,b)=>a+Math.random()*(b-a);
  // Each ship moves between alternating near and far waypoints.
  // Limit the routes to keep the headline clear and the masts in frame.
  function route(x,y,near,far) {
    let from={x,y,z:1},to=from,start=0,duration=0,approach=false;
    return t=>{
      if(t>=start+duration){
        from=to;
        start=t;
        duration=between(5,9);
        const [l,r,top,bottom,min,max]=approach?near:far;
        to={x:between(l,r),y:between(top,bottom),z:between(min,max)};
        approach=!approach;
      }
      const u=(1-Math.cos(Math.PI*(t-start)/duration))/2;
      const mix=k=>from[k]+(to[k]-from[k])*u;
      return {x:mix('x'),y:mix('y'),z:mix('z')};
    };
  }
  const courses=[
    route(380,155,[365,403,161,182,.96,1.04],[340,416,137,195,.67,.81]),
    route(132,255,[138,195,191,256,1.18,1.52],[158,263,88,162,.69,.94]),
    route(590,205,[524,574,239,277,1.55,1.96],[509,599,63,148,.82,1.14])
  ];
  const flagship=document.createElement('canvas');
  flagship.setAttribute('aria-hidden','true');
  flagship.style.cssText='display:none;position:fixed;left:0;top:0;pointer-events:none;z-index:5;transform-origin:0 0';
  const lead=flagship.getContext('2d');
  document.body.append(flagship);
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
  let layers,building=false,gas,frame,visible=false,last=0,time=0;
  function draw(now) {
    if(now&&last&&now-last<30&&(flight.progress===0||flight.progress===1)&&visible){
      frame=requestAnimationFrame(draw);
      return;
    }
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
    if (!layers) {
      layers=[hull,...escorts].map((shape,id)=>{
        const layer=document.createElement('canvas');
        layer.width=image.width;layer.height=image.height;
        const brush=layer.getContext('2d');
        brush.scale(image.width/640,image.height/360);
        brush.lineCap='round';
        brush.strokeStyle='rgba(30,23,11,.75)';
        brush.lineWidth=.62;
        brush.stroke(stays[id]);
        if(!id)paint(rig,2.4,brush);
        paint(shape,0,brush);
        return layer;
      });
      cutFabric(layers.map(layer=>layer.getContext('2d')));
    }
    function render(c,id){
      c.save();
      c.globalCompositeOperation='screen';
      c.globalAlpha=.46+.12*Math.sin(4.7*time+wind+id);
      c.lineWidth=2.1;
      c.strokeStyle=texture;
      c.stroke(wakes[id]);
      c.restore();
      exhaust(c,time,id);
      c.drawImage(layers[id],0,0,640,360);
      billow(c,time,w,id);
    }
    const [main,left,right]=courses.map(course=>course(time));
    function drawShip(id,pose,cx,cy){
      ctx.save();
      ctx.translate(pose.x,pose.y);
      ctx.scale(pose.z,pose.z);
      ctx.translate(-cx,-cy);
      render(ctx,id);
      ctx.restore();
    }
    drawShip(2,right,590,205);
    drawShip(1,left,132,255);
    const f=flight.progress;
    flagship.style.display=f>0&&f<1?'block':'none';
    if(f===0){
      drawShip(0,main,380,155);
    }else if(f<1){
      // Only allocate a separate drawing pass while flying outside the hero.
      lead.setTransform(w/640,0,0,h/360,0,0);
      lead.clearRect(0,0,640,360);
      render(lead,0);
      // Keep the launch point in viewport coordinates even on a fast scroll.
      const rect=fleet.getBoundingClientRect(),unit=rect.width/640;
      const sx=rect.left+main.x*unit, sy=rect.top+scrollY+main.y*unit;
      const size=main.z*unit*(1-f)+flight.size/400*f;
      const x=sx+(flight.x-sx)*f, y=sy+(flight.y-sy)*f-40*Math.sin(Math.PI*f);
      flagship.style.transform='translate('+(x-380*size)+'px,'+(y-155*size)+'px) scale('+size*640/w+')';
      flagship.style.opacity=Math.min(1,(1-f)*9);
    }
    if(visible||(f>0&&f<1))frame=requestAnimationFrame(draw);
  }
  let texture;
  function update(){
    cancelAnimationFrame(frame);
    last=0;
    if((!visible&&!(flight.progress>0&&flight.progress<1))||reduce.matches||document.hidden||!texture){
      flagship.style.display=canvas.style.display='none';return;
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
    flagship.width=canvas.width;
    flagship.height=canvas.height;
    flight.ready=true;
    flight.schedule();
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
  flight.redraw=()=>{if(!visible&&gas&&!reduce.matches&&!document.hidden){
    cancelAnimationFrame(frame);
    if(flight.progress>0&&flight.progress<1)draw(0);
    else flagship.style.display='none';
  }};
  image.onerror=()=>{flight.redraw=null;flight.schedule()};
  image.src='img/space-fleet.webp';
  new ResizeObserver(update).observe(fleet);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(fleet);
  document.addEventListener('visibilitychange',update);
  reduce.addEventListener('change',update);
})();
(()=>{
 const ship=document.querySelector('#voyager'),hero=document.querySelector('.intro');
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
 let queued=false,previousTime=0;
 function sail(now){
   queued=false;
   const animate=!compact.matches&&!motion.matches;
   const target=scrollY>=8?1:0;
   const elapsed=previousTime?Math.min(50,now-previousTime):16;
   previousTime=now;
   if(!animate)flight.progress=0;
   else if(!flight.ready&&scrollY>=innerHeight){travel=flight.progress=1;}
   else if(flight.ready){
     const delta=elapsed/390;
     travel=target?Math.min(1,travel+delta):Math.max(0,travel-delta);
     flight.progress=travel*travel*(3-2*travel);
     if(travel!==target)schedule();
   }
   if(!animate)travel=0;
   if(compact.matches){flight.redraw?.();return;}
   const w=innerWidth*.06,h=innerHeight,b=ship.clientWidth;
   const alpha=animate&&flight.redraw?Math.max(0,1-(1-flight.progress)*9):target;
   ship.style.visibility=alpha?'visible':'hidden';
   ship.style.opacity=alpha;
   const p=motion.matches ? .94 : Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-h)));
   const x=w/2+(w-b)*.35*Math.sin(4*Math.PI*p);
   const y=h*(.16+.76*p);
   flight.x=document.documentElement.clientWidth-w+x;
   flight.y=y;
   flight.size=b;
   ship.style.color=hero.getBoundingClientRect().bottom>y?'#ffdb8c':'#006e68';
   ship.style.transform='translate('+(x-w+b/2)+'px,'+(y-b/2)+'px) rotate('+(9*Math.cos(4*Math.PI*p))+'deg)';
   flight.redraw?.();
 }
 let travel=0;
 function schedule(){if(!queued){queued=true;requestAnimationFrame(sail)}}
 flight.schedule=schedule;
 compact.addEventListener('change',schedule);
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule);
 new ResizeObserver(schedule).observe(document.body);
 motion.addEventListener('change',schedule);
 schedule();
})();
})();
