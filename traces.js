// Decorative routes. Render a still frame for reduced motion and pause off screen.
(() => {
  const canvas = document.getElementById('traces');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let w, h, frame, visible = true, last = 0, elapsed = 0;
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
        const x=.29 + .15*(i/11) + .045*Math.sin(phase+i);
        ctx.beginPath();
        ctx.arc(x*w,y(x),Math.min(w/65,8),0,Math.PI*2);
        ctx.fillStyle='#005853';
        ctx.fill();
        ctx.strokeStyle='#fafaf7';
        ctx.lineWidth=2;
        ctx.stroke();
      }
    }
  }
  function animate(now) {
    if(now-last>=33) {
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
