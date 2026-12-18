// Decorative routes. Render a still frame for reduced motion and pause off screen.
(() => {
  const canvas = document.getElementById('traces');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let w, h, frame, visible = true, last = 0, elapsed = 0;
  const paths = [
    [.52,.47,-.16],[.59,.30,.34],[.55,.34,-.46],[.46,.40,.88],
    [.56,w<760?.275:.23,.11],[.59,.26,-.29],[.43,.56,-1.11],[.47,.30,.55]
  ];
  function draw() {
    ctx.clearRect(0,0,w,h);
    const scale = Math.max(w, h * 1.28);
    const arcs = paths.map(([a,b,angle]) => [scale*a,h*b,angle]);
    ctx.save();
    ctx.translate(w/2,h*.46);
    ctx.setLineDash([2,4]);
    ctx.strokeStyle = 'rgba(28,78,79,.29)';
    for (const [a,b,angle] of arcs) {
      ctx.beginPath();
      ctx.ellipse(0,0,a,b,angle,0,Math.PI*2);
      ctx.stroke();
    }
    // Short paths keep the moving points outside the headline.
    function current(i, pos, speed, color, size) {
      const [a,b,angle] = arcs[i];
      const phase = pos + Math.sin(elapsed / 6800)*.095;
      ctx.save();
      ctx.rotate(angle);
      for(let j=28;j>=0;j--) {
        const t = phase - speed*j;
        const k = 1-j/29;
        ctx.fillStyle = 'rgba('+color+','+(k*k*.48)+')';
        ctx.beginPath();
        ctx.arc(a*Math.cos(t),b*Math.sin(t),size*(.5+.5*k),0,Math.PI*2);
        ctx.fill();
      }
      ctx.restore();
    }
    const small = w < 760;
    const r = Math.min(30,w*.033);
    current(4,small?4.62:4.27,small?.008:.012,'255,177,12',r);
    current(4,small?1.46:1.03,small?-.008:-.012,'0,185,174',r*1.12);
    ctx.restore();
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
