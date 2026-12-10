'use strict';
(() => {
  const script = document.currentScript;
  const image = path => {
    const node = new Image();
    node.src = new URL(path, script.src).href;
    return node;
  };
  const cast = image('../site/assets/crowd.png');
  const buildings = image('../age-and-tm59/archetypes.png');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.max(0,Math.min(1,n));
  const ease = n => {n=clamp(n);return n*n*(3-2*n);};
  const mix = (a,b,t) => a+(b-a)*t;
  function sprite(ctx,img,cols,rows,i,x,y,size) {
    if(!img.complete || !img.naturalWidth) return;
    const w=img.naturalWidth/cols,h=img.naturalHeight/rows;
    ctx.drawImage(img,i%cols*w,Math.floor(i/cols)*h,w,h,x-size/2,y-size,size,size);
  }
  for(const root of document.querySelectorAll('.street-walk')) {
    const pin=root.querySelector('.street-pin');
    const surface=root.querySelector('canvas');
    const label=root.querySelector('.street-current');
    const watermark=root.querySelector('.street-watermark');
    const beats=[...root.querySelectorAll('.street-beat')];
    const ctx=surface.getContext('2d');
    if(!ctx || !beats.length) continue;
    const neighbours=beats.flatMap((_,i)=>Array.from({length:22},(_,j)=>({
      world:i+(j%11-5)*.073+Math.sin(j*7.9+i)*.018,
      depth:j<11?.32+(j%4)*.075:.67+(j%4)*.072,
      art:(i*5+j*7)%12,
      jitter:Math.sin(j*1.7+i)*.08
    })));
    let pending=false,lastTitle='',width=0,height=0,pixelRatio=1;
    function draw(){
      const w=surface.clientWidth,h=surface.clientHeight;
      if(!w||!h)return;
      const dpr=Math.min(devicePixelRatio||1,2);
      if(w!==width||h!==height||dpr!==pixelRatio){
        surface.width=Math.round(w*dpr);surface.height=Math.round(h*dpr);
        width=w;height=h;pixelRatio=dpr;
      }
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,w,h);
      const pinTop=pin.getBoundingClientRect().top;
      const marker=Math.max(0,pinTop)+h*.19;
      const stops=beats.map(beat=>beat.getBoundingClientRect().top);
      let p=0;
      if(typeof window.__STREET_PROGRESS==='number'){
        p=Math.max(0,Math.min(stops.length-1,window.__STREET_PROGRESS));
      }else if(marker>=stops.at(-1))p=stops.length-1;
      else for(let i=0;i<stops.length-1;i++){
        if(marker>=stops[i]&&marker<stops[i+1]){
          const local=(marker-stops[i])/(stops[i+1]-stops[i]);
          p=i+ease((local-.43)/.48);
          break;
        }
      }
      if(reduced.matches)p=Math.round(p);
      const active=Math.round(p);
      const focus=1-ease(Math.abs(p-active)*2);
      const span=w*.84,center=w*.5,baseline=h*.86;
      const title=beats[active].dataset.home;
      if(title!==lastTitle){
        label.textContent='';
        const position=document.createElement('span');
        position.textContent=(active+1)+' of '+beats.length;
        label.append(position,document.createTextNode(title));
        watermark.textContent=beats[active].dataset.era;
        lastTitle=title;
      }
      watermark.style.transform='translateX('+((active-p)*span*.3)+'px)';
      for(let i=Math.max(0,active-1);i<=Math.min(beats.length-1,active+1);i++){
        const proximity=1-ease(Math.abs(p-i));
        const x=center+(i-p)*span;
        ctx.globalAlpha=mix(.12,1,proximity);
        sprite(ctx,buildings,4,2,i,x,baseline+5,Math.min(w*.67,h*.61)*mix(.80,1,proximity));
      }

      const crowd=neighbours.filter(n=>Math.abs(n.world-p)<1.05).map(n=>{
        let x=center+(n.world-p)*span;
        const distance=x-center;
        const push=focus*ease(1-Math.abs(distance)/(w*.35))*w*.19;
        x+=distance<0?-push:push;
        return {x,y:baseline-((1-n.depth)*h*.17),size:Math.min(w*.125,h*.21)*(.56+n.depth*.42+n.jitter),art:n.art,featured:false};
      });
      const residentX=center+(active-p)*span*.22;
      crowd.push({x:residentX,y:baseline+h*.015,size:Math.min(w*.245,h*.37)*mix(.72,1,focus),art:Number(beats[active].dataset.resident),featured:true});
      crowd.sort((a,b)=>a.y-b.y);
      for(const figure of crowd){
        ctx.save();
        ctx.globalAlpha=figure.featured?mix(.3,1,focus):mix(.84,.49,focus);
        ctx.fillStyle='rgba(77,100,159,.22)';
        ctx.beginPath();ctx.ellipse(figure.x,figure.y-figure.size*.045,figure.size*.24,figure.size*.046,0,0,Math.PI*2);ctx.fill();
        ctx.filter=figure.featured?'none':'saturate(.32)';
        sprite(ctx,cast,4,3,figure.art,figure.x,figure.y,figure.size);
        ctx.restore();
      }
      ctx.globalAlpha=1;
      ctx.textAlign='center';
      ctx.font='600 12px system-ui';
      for (let i=Math.max(0,active-1);i<=Math.min(beats.length-1,active+1);i++) {
        const markX=center+(i-p)*span;
        ctx.fillStyle=i===active?'#1846a3':'#767676';
        ctx.fillRect(markX-.5,h*.903,1,7);
        ctx.fillText(String(i+1).padStart(2,'0'),markX,h*.954);
      }
    }
    function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;draw();});}
    addEventListener('scroll',schedule,{passive:true});
    addEventListener('resize',schedule,{passive:true});
    addEventListener('street-progress',schedule);
    reduced.addEventListener('change',schedule);
    cast.addEventListener('load',schedule);
    buildings.addEventListener('load',schedule);
    draw();
  }
})();
