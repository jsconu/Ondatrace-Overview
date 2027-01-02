// Start the silent tour when it comes into view. Respect manual pauses.
(() => {
  const video=document.querySelector('.hub-tour video');
  if(!video || !('IntersectionObserver' in window))return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false, resume=true;
  function update(){
    if(document.hidden || !visible){
      if(!video.paused){
        resume=true;
        video.pause();
      }
    }else if(resume && !reduced.matches){
      resume=false;
      video.muted=true;
      video.play().catch(()=>{}); // Native controls remain available.
    }
  }
  new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.5;
    update();
  },{threshold:[0,.5]}).observe(video);
  document.addEventListener('visibilitychange',update);
  reduced.addEventListener('change',()=>{
    if(reduced.matches)video.pause();
    else update();
  });
})();

(() => {
  const compact=matchMedia('(max-width:760px),(hover:none) and (pointer:coarse)');
  const flight={ready:false, progress:0, x:0, y:0, size:0};
  // Track the fleet in the artwork's 640 x 360 coordinate system. The
// bow points right and up. Every scenery layer slides aft on that axis.
(() => {
  const fleet = document.querySelector('.fleet');
  if (!fleet) return;
  const shipLinks = [...document.querySelectorAll('.fleet-link')];
  const fleetNav = document.querySelector('.fleet-links');
  const shipNames = shipLinks.map(link => link.getAttribute('aria-label').replace(/^Explore /,''));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const image = new Image();
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.style.cssText='display:block;width:100%;height:100%';
  // Do not flash the original compass-marked artwork while fabric is prepared.
  fleet.style.backgroundImage='none';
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
  // Restore the original ivory fabric where the painted compass stars were.
  // Interpolate the surrounding lit folds, keeping a little nearby cloth grain.
  // Only the three affected pieces of animated sailcloth are touched.
  const compassMarks={340:[414,101,21,21],265:[315,130,15,15],464:[507,132,15,16]};
  function removeCompass(piece,left,top,mark){
    const c=piece.getContext('2d'),w=piece.width,h=piece.height;
    const data=c.getImageData(0,0,w,h), pixels=data.data,original=new Uint8ClampedArray(pixels);
    const [mx,my,rx,ry]=mark.map((v,i)=>(v-(i===0?left:i===1?top:0))*3);
    const read=(x,y,k)=>original[(Math.max(0,Math.min(h-1,Math.round(y)))*w+Math.max(0,Math.min(w-1,Math.round(x))))*4+k];
    for(let y=Math.max(0,Math.floor(my-ry));y<Math.min(h,Math.ceil(my+ry));y++){
      for(let x=Math.max(0,Math.floor(mx-rx));x<Math.min(w,Math.ceil(mx+rx));x++){
        const u=(x-mx)/rx,v=(y-my)/ry,r=Math.hypot(u,v);
        if(r>=1)continue;
        const i=(y*w+x)*4;if(!original[i+3])continue;
        const amount=Math.min(1,(1-r)*7);
        const dx=rx*Math.sqrt(Math.max(0,1-v*v))+3;
        const dy=ry*Math.sqrt(Math.max(0,1-u*u))+3;
        const L=mx-dx,R=mx+dx,T=my-dy,B=my+dy;
        const a=(x-L)/(R-L),b=(y-T)/(B-T);
        const wh=read(L,y,3)*read(R,y,3),wv=read(x,T,3)*read(x,B,3);
        if(!wh&&!wv)continue;
        for(let k=0;k<3;k++){
          const horizontal=read(L,y,k)*(1-a)+read(R,y,k)*a;
          const vertical=read(x,T,k)*(1-b)+read(x,B,k)*b;
          const base=(horizontal*wh+vertical*wv)/(wh+wv);
          const donor=wh?L-3:x, donorY=wh?y:T-3;
          const grain=read(donor,donorY,k)-(read(donor-1,donorY,k)+read(donor+1,donorY,k))*.5;
          pixels[i+k]=pixels[i+k]*(1-amount)+(base+grain*.55)*amount;
        }
      }
    }
    // Small turquoise or dark threads at the tips can survive the feathered
    // border. Replace them with neighboring cream-colored threads.
    const restored=new Uint8ClampedArray(pixels);
    for(let y=Math.max(0,Math.floor(my-ry*1.2));y<Math.min(h,Math.ceil(my+ry*1.2));y++){
      for(let x=Math.max(0,Math.floor(mx-rx*1.2));x<Math.min(w,Math.ceil(mx+rx*1.2));x++){
        const i=(y*w+x)*4;
        if(!restored[i+3]||Math.hypot((x-mx)/rx,(y-my)/ry)>1.2)continue;
        if(restored[i]>restored[i+1]*1.03&&restored[i]>restored[i+2]*1.12)continue;
        let total=0,colors=[0,0,0];
        for(const distance of [5,10,16,24,32])for(let a=0;a<8;a++){
          const sx=Math.round(x+distance*Math.cos(a*Math.PI/4)),sy=Math.round(y+distance*Math.sin(a*Math.PI/4));
          if(sx<0||sy<0||sx>=w||sy>=h)continue;
          const j=(sy*w+sx)*4;
          if(restored[j+3]<240||restored[j]<=restored[j+1]*1.05||restored[j+1]<=restored[j+2]*1.08)continue;
          const weight=1/(distance*distance);total+=weight;
          for(let k=0;k<3;k++)colors[k]+=restored[j+k]*weight;
        }
        if(total)for(let k=0;k<3;k++)pixels[i+k]=colors[k]/total;
      }
    }
    c.putImageData(data,0,0);
  }
  function cutFabric(brushes) {
    function cut(left,right,top,bottom,path,flag,end=top) {
      const shape=new Path2D(path);
      const piece=document.createElement('canvas');
      piece.width=(right-left)*3;
      piece.height=(bottom-top)*3;
      const c=piece.getContext('2d');
      c.scale(3,3);c.translate(-left,-top);
      c.clip(shape);c.drawImage(image,0,0,640,360);
      if(!flag&&compassMarks[left])removeCompass(piece,left,top,compassMarks[left]);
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
  function route(x,y,near,far,z=1) {
    let from={x,y,z},to=from,start=0,duration=0,approach=false;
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
  // A five-ship formation. Each has its own insignia and a small independent
  // flight envelope so interactive targets never cross.
  const formation = [
    [365,164,.66], // PMO, flagship
    [215,78,.40],
    [515,82,.42],
    [225,260,.43],
    [510,258,.46]
  ];
  const courses=formation.map(([x,y,z])=>
    route(x,y,[x-7,x+7,y-5,y+5,z*.98,z*1.03],[x-10,x+10,y-7,y+7,z*.93,z*.97],z));
  // Each hull carries its name in a brass-edged wooden nameboard, aligned
  // to the rise of the original hull. Lettering stays readable at fleet scale.
  function drawShipName(c,index){
    c.save();c.translate(352,250);c.rotate(-.157);
    c.font='bold 13px Georgia, serif';c.textAlign='center';c.textBaseline='middle';
    const name=shipNames[index],width=Math.min(174,c.measureText(name).width+16);
    const plate=new Path2D();
    plate.moveTo(-width/2+4,-9);plate.lineTo(width/2-4,-9);
    plate.lineTo(width/2,-5);plate.lineTo(width/2,5);plate.lineTo(width/2-4,9);
    plate.lineTo(-width/2+4,9);plate.lineTo(-width/2,5);plate.lineTo(-width/2,-5);plate.closePath();
    const wood=c.createLinearGradient(0,-9,0,9);
    wood.addColorStop(0,'#29403a');wood.addColorStop(.48,'#152c2b');wood.addColorStop(1,'#0b1718');
    c.fillStyle=wood;c.shadowColor='#090b09';c.shadowBlur=1.8;c.shadowOffsetY=1;c.fill(plate);
    c.shadowBlur=0;c.shadowOffsetY=0;c.lineWidth=.9;c.strokeStyle='#b68b4e';c.stroke(plate);
    c.fillStyle='#e9d6a7';c.fillText(name,0,.6,width-11);
    c.restore();
  }

  // A small, diverse crew in period-inspired work clothes: individual
  // complexions, hair styles, jackets and hair coverings are varied by ship.
  // Figures are drawn in the artwork's coordinate system and move with it.
  const crewStyles=[
    {skin:'#b8794f',hair:'#241f1c',coat:'#467e73',pants:'#342c24',style:'braid'},
    {skin:'#744a38',hair:'#211c18',coat:'#b4844f',pants:'#303a38',style:'short'},
    {skin:'#e4b58a',hair:'#6a3825',coat:'#875c65',pants:'#26383b',style:'bun'},
    {skin:'#c79765',hair:'#2c2421',coat:'#9e916b',pants:'#394545',style:'wrap'},
    {skin:'#9c6346',hair:'#322521',coat:'#506a99',pants:'#252a2b',style:'short'},
    {skin:'#efc6a1',hair:'#a87547',coat:'#46716d',pants:'#5a4032',style:'long'},
    {skin:'#593b2c',hair:'#22201c',coat:'#9b6453',pants:'#2f3938',style:'bun'},
    {skin:'#d6a176',hair:'#332921',coat:'#81835d',pants:'#3e3227',style:'short'}
  ];
  function sailor(c,x,y,size,style,phase,task,direction=1){
    c.save();c.translate(x,y);c.scale(size*direction,size);
    const step=Math.sin(phase), lean=task==='climb'?.45:task==='haul'?.7*Math.sin(phase):.2*step;
    const stroke=(color,width,points)=>{
      c.beginPath();c.moveTo(points[0][0],points[0][1]);
      for(let j=1;j<points.length;j++)c.lineTo(points[j][0],points[j][1]);
      c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();
    };
    const leg=task==='walk'?step*1.5:task==='climb'?step*.9:.25*step;
    // Boots and articulated legs.
    stroke('#171d1c',1.65,[[-.85,-4.5],[-1.1-leg,-2.4],[-1.05-leg,0],[-.1-leg,0]]);
    stroke(style.pants,1.12,[[-.85,-4.5],[-1.1-leg,-2.4],[-1.05-leg,-.45]]);
    stroke('#151c1a',1.65,[[.85,-4.5],[1.1+leg,-2.6],[1.2+leg,task==='climb'?-1.2:0],[2+leg,task==='climb'?-1.2:0]]);
    stroke(style.pants,1.12,[[.85,-4.5],[1.1+leg,-2.6],[1.2+leg,-.55]]);
    // Jacket, shaded hem and warm highlights from cabin lanterns.
    c.beginPath();c.moveTo(-1.5+lean,-8.7);c.quadraticCurveTo(0+lean,-9.4,1.6+lean,-8.7);
    c.lineTo(1.3,-4.7);c.lineTo(-1.2,-4.7);c.closePath();
    c.fillStyle=style.coat;c.fill();c.lineWidth=.35;c.strokeStyle='#212822';c.stroke();
    stroke('#e0ba7955',.43,[[lean-1.05,-8.25],[-.8,-5.3]]);
    stroke('#25241f',.45,[[-1.08,-5],[1.15,-5]]);
    // Arms alternate between walking, pulling ropes and climbing.
    let handL=[-2.0,-5.6+step*.85],handR=[2.0,-5.6-step*.85];
    if(task==='haul'){handL=[2.9,-7.9+step*.9];handR=[3.4,-6.9+step*.6]}
    if(task==='climb'){handL=[-1.9,-11.3+step*1.35];handR=[2.0,-11.3-step*1.35]}
    for(const [sign,hand] of [[-1,handL],[1,handR]]){
      stroke('#222a24',1.35,[[lean+sign*1.28,-8.15],[sign*1.95,(hand[1]-8.15)*.5],hand]);
      stroke(style.coat,.93,[[lean+sign*1.28,-8.15],[sign*1.95,(hand[1]-8.15)*.5],hand]);
      c.beginPath();c.arc(hand[0],hand[1],.53,0,Math.PI*2);c.fillStyle=style.skin;c.fill();
    }
    // Face and individual hair silhouettes.
    if(style.style==='long'||style.style==='braid'){
      stroke(style.hair,1.35,[[lean-1,-11],[lean-1.6,-9.4],[lean-1.2,-7.9]]);
      if(style.style==='long')stroke(style.hair,1.3,[[lean+.95,-10.8],[lean+1.5,-9],[lean+1.25,-8]]);
    }
    c.fillStyle=style.skin;c.beginPath();c.ellipse(lean,-10.5,1.23,1.48,.1,0,Math.PI*2);c.fill();
    c.beginPath();c.ellipse(lean-.06,-11.1,1.3,.85,0,Math.PI,2*Math.PI);
    c.fillStyle=style.style==='wrap'?'#c3aa78':style.hair;c.fill();
    if(style.style==='bun'){c.beginPath();c.arc(lean-.95,-11.7,.57,0,Math.PI*2);c.fill()}
    if(style.style==='wrap')stroke('#c3aa78',.55,[[lean-1,-11.04],[lean+1,-10.98]]);
    c.fillStyle='#261f1b';c.fillRect(lean+.47,-10.62,.29,.29);
    c.restore();
  }
  function drawCrew(c,t,index){
    const person=i=>crewStyles[(i+index*3)%crewStyles.length];
    const q=t+index*1.73;
    // Pairs of deckhands move and haul along the rail in independent cycles.
    sailor(c,288+8*Math.sin(q*.55),216,1.04,person(0),q*3,'walk',Math.cos(q*.55)>0?1:-1);
    sailor(c,330+5*Math.sin(q*.38+2),218,.97,person(1),q*2.6+1,'haul',1);
    sailor(c,419+7*Math.sin(q*.48+1),202,.92,person(2),q*3.2,'walk',Math.cos(q*.48+1)>0?1:-1);
    sailor(c,461,187,.87,person(3),q*2.1,'haul',-1);
    // A climber alternates reaches along the main shrouds.
    const climb=.49+.30*Math.sin(q*.32);
    sailor(c,345+34*climb,216-79*climb,.88,person(4),q*3.0,'climb',1);
    // The cabin crew periodically rise into the warm window light.
    for(const [j,x,y] of [[0,216,192],[1,231,192],[2,246,210]]){
      const pop=.5+.5*Math.sin(q*(.55+j*.09)+j*2.5);
      if(pop<.25)continue;
      c.save();c.beginPath();c.roundRect(x-2.2,y-6.3,4.4,7.5,.7);c.clip();
      sailor(c,x,y+7-5*pop,.69,person(5+j),q*1.7+j,'rest',1);
      c.restore();
    }
  }
  function positionLink(index,pose,hide=false){
    const link=shipLinks[index]; if(!link)return;
    const {x,y,z}=pose;
    link.style.left=(x+(365-380)*z)/640*100+'%';
    link.style.top=(y+(166-155)*z)/360*100+'%';
    link.style.width=370*z/640*100+'%';
    link.style.height=260*z/360*100+'%';
    link.hidden=hide;
  }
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
    function render(c,id,index=0){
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
      if(id===0){drawCrew(c,time,index);drawShipName(c,index);}
    }
    const poses=reduce.matches ? formation.map(([x,y,z])=>({x,y,z})) : courses.map(course=>course(time));
    function drawShip(index,pose){
      ctx.save();
      ctx.translate(pose.x,pose.y);
      ctx.scale(pose.z,pose.z);
      ctx.translate(-380,-155);
      render(ctx,0,index);
      ctx.restore();
    }
    const f=flight.progress;
    for(const index of [1,2,3,4,0]){
      positionLink(index,poses[index],index===0&&f>0);
      if(index!==0||f===0)drawShip(index,poses[index]);
    }
    fleetNav.hidden=false;
    const main=poses[0];
    flagship.style.display=f>0&&f<1?'block':'none';
    if(f>0&&f<1){
      lead.setTransform(w/640,0,0,h/360,0,0);
      lead.clearRect(0,0,640,360);
      render(lead,0,0);
      const rect=fleet.getBoundingClientRect(),unit=rect.width/640;
      const sx=rect.left+main.x*unit, sy=rect.top+scrollY+main.y*unit;
      const size=main.z*unit*(1-f)+flight.size/400*f;
      const x=sx+(flight.x-sx)*f, y=sy+(flight.y-sy)*f-40*Math.sin(Math.PI*f);
      flagship.style.transform='translate('+(x-380*size)+'px,'+(y-155*size)+'px) scale('+size*640/w+')';
      flagship.style.opacity=Math.min(1,(1-f)*9);
    }
    if(!reduce.matches&&(visible||(f>0&&f<1)))frame=requestAnimationFrame(draw);
  }
  let texture;
  function update(){
    cancelAnimationFrame(frame);
    last=0;
    if((!visible&&!(flight.progress>0&&flight.progress<1))||document.hidden||!texture){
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
    fleet.style.backgroundImage='none';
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
  image.onerror=()=>{fleet.style.backgroundImage='';flight.redraw=null;flight.schedule()};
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


// Hero category names and ships both navigate to the exact skills column.
(() => {
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let timer, active;
  function highlight(target){
    clearTimeout(timer);
    active?.classList.remove('sk-highlight');
    active=target;
    target.classList.add('sk-highlight');
    timer=setTimeout(()=>{target.classList.remove('sk-highlight');active=null},4200);
  }
  for(const link of document.querySelectorAll('.fleet-link,.jump a[data-area]')){
    link.addEventListener('click',event=>{
      if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      const target=document.getElementById(link.hash.slice(1));
      if(!target)return;
      event.preventDefault();
      history.pushState(null,'',link.hash);
      target.focus({preventScroll:true});
      target.scrollIntoView({behavior:motion.matches?'instant':'smooth',block:'start',inline:'nearest'});
      highlight(target);
    });
  }
  function fromHash(){
    const target=document.getElementById(location.hash.slice(1));
    if(target?.classList.contains('sk-col'))highlight(target);
  }
  addEventListener('hashchange',fromHash);fromHash();
})();
