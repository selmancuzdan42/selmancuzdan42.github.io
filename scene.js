// An original pixel panorama drawn on a low-resolution grid.
function playIntro(canvas, reveal, finish) {
  const c = canvas.getContext('2d');
  if (!c) return finish();
  const scale = Math.max(2, Math.min(innerWidth/185,innerHeight/230));
  const w = canvas.width = Math.round(innerWidth / scale);
  const h = canvas.height = Math.round(innerHeight / scale);
  const mid = Math.floor(w/2), horizon = Math.floor(h*.78);
  const cap = t => Math.max(0, Math.min(1,t));
  const out = t => 1 - (1-cap(t))**3;
  let seed = 73;
  function rand() { seed = (Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296 }
  function box(x,y,a,b,col){
    c.fillStyle=col;
    c.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b));
  }
  function disc(x,y,r,color) {
    for(let dy=-r;dy<=r;dy++){
      const dx=Math.floor(Math.sqrt(r*r-dy*dy));
      box(x-dx,y+dy,2*dx+1,1,color);
    }
  }
  const skyline=Array.from({length:3},(_,layer)=>{
    const houses=[];
    for(let x=-20;x<w+25;){
      const width=Math.floor(4+rand()*10);
      const roof=horizon-Math.floor((.04+.1*rand()+.09*Math.abs(x-mid)/w)*h*(1-layer*.28));
      const windows=[];
      for(let j=2;j<width-1;j+=3)for(let k=3;k<horizon-roof-1;k+=3){
        if(rand()<.35) windows.push([j,k,rand(),rand()<.32?'#ffc776':'#60ccff']);
      }
      houses.push({x,width,roof,windows});
      x+=width;
    }
    return houses;
  });
  const stars=Array.from({length:Math.min(340,w*h/490)},()=>[rand()*w,rand()*h*.63,rand()*7]);
  const sky=c.createLinearGradient(0,0,0,horizon);
  ['#020517','#061441','#0b3e91','#1395f8'].forEach((shade,i)=>sky.addColorStop([0,.5,.82,1][i],shade));
  const water=c.createLinearGradient(0,horizon,0,h);
  water.addColorStop(0,'#073173');water.addColorStop(1,'#03081b');
  // 13 by 10, matching the small site emblem.
  const mask=['0010000000100','0001000001000','0000111110000','0001111111000','0111111111110','1110011100111','1110011100111','1011111111101','1011000001101','0001100011000'];
  const glyphs=['01111/10000/10000/01110/00001/00001/11110','11110/00001/00001/01110/00001/00001/11110','10000/10000/10000/10000/10000/10000/11111','10001/11011/10101/10101/10001/10001/10001','10010/10010/10010/11111/00010/00010/00010','10001/11001/11001/10101/10011/10011/10001'];
  const unit=Math.max(1,Math.min(3, Math.floor(w/80),Math.floor(h/110)));
  const size=unit+1, particles=[];
  mask.forEach((row,y)=>[...row].forEach((v,x)=>{
    if(v==='0')return;
    const a=rand()*2*Math.PI;
    particles.push([mid+(x-6.5)*size,h*.34+(y-5)*size,Math.sin(a)*w*.66,Math.cos(a)*h*.58,rand()*.24,y]);
  }));
  const curtain=Array.from({length:Math.ceil(w/6)},()=>rand()*.15);
  c.imageSmoothingEnabled=false;
  let start;
  function draw(now){
    if(!canvas.isConnected) return;
    if(start===undefined) {
      start=now;
      canvas.parentElement.style.background='transparent';
    }
    const t=(now-start)/1000;
    if(t>=2.65){finish();return}
    if(t>=2.17) reveal();
    c.globalAlpha=1;
    box(0,0,w,h,sky);
    for(const [x,y,phase] of stars){
      if(Math.abs(x-mid)<19*unit && y>h*.245 && y<h*.55) continue;
      c.globalAlpha=.55+.45*Math.sin(phase+4*t);
      box(x,y,1,1,'#ccf7ff');
      if(phase>6.5 && c.globalAlpha>.82){box(x-1,y,3,1,'#95dbff');box(x,y-1,1,3,'#95dbff')}
    }
    c.globalAlpha=1;
    const moonX=Math.floor(w*.8),moonY=Math.floor(h*.17),r=Math.round(Math.min(w,h)*.051);
    const aura=c.createRadialGradient(moonX,moonY,1,moonX,moonY,r*3);
    aura.addColorStop(0,'#57dcff70');aura.addColorStop(1,'#4baaff00');
    box(moonX-r*3,moonY-r*3,6*r,6*r,aura);
    for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){
      if(dx*dx+dy*dy<=r*r && (dx+.42*r)**2+(dy+.34*r)**2>r*r)
        box(moonX+dx,moonY+dy,1,1,'#e7ffff');
    }
    for(let s=0;s<2;s++){
      const f=(t-.12-s*.8)*1.5;
      if(f<0||f>1) continue;
      for(let k=0;k<28;k++){
        c.globalAlpha=(1-k/28)*Math.sin(Math.PI*f);
        box((s?.68:.38)*w-f*w*.32+k,h*(.03+.22*f)+s*8-k*.44,2,1,'#d3faff');
      }
    }
    c.globalAlpha=1;
    skyline.forEach((row,n)=>{
      const shift=Math.round((1-out((t-n*.12)/.93))*h*.22);
      const color=['#08509e','#072961','#061335'][n];
      for(const house of row){
        const {x,width,roof,windows}=house, y=roof+shift;
        if(y>horizon) continue;
        c.globalAlpha=1;
        box(x,y,width,horizon-y,color);
        for(const [j,k,phase,tint] of windows){
          if(y+k>=horizon||t<phase*.95+.25+n*.12) continue;
          c.globalAlpha=.52+.24*Math.cos(t*4+phase*40)+n*.1;
          box(x+j,y+k,1,1,tint);
        }
        c.globalAlpha=1;
      }
      if(n===1){
        const x=w*.145,y=horizon-h*.21+shift;
        box(x-5,y,11,horizon-y,color);
        box(x-7,y+2,15,3,'#04183a');
        for(let i=0;i<=7;i++)box(x-i,y-13+i*2,1+2*i,2,'#071b40');
        box(x,y-18,1,7,color);
        for(let i=-4;i<=4;i+=2)box(x+i,y+1,1,2,'#ffcd76');
        const z=w*.86,m=horizon-h*.155+shift;
        disc(z,m,12,color);box(z-12,m,25,16,color);
        for(const d of [-20,-15,15,20]){
          box(z+d,m-15,2,37,color);box(z+d-1,m-11,4,1,'#ffcd76');box(z+d,m-20,1,6,color);
        }
      }
    });
    // Suspension bridge, with a light travelling along its span.
    const span=Math.min(w*.47,h*.87),deck=horizon-Math.floor(h*.065);
    const lift=Math.round((1-out((t-.28)/.8))*h*.23);
    const height=Math.floor(h*.136);
    for(let i=-span*.83;i<=span*.83;i++){
      const u=Math.abs(i)/span, x=mid+i;
      const y=deck+lift-height*(u<.5?.12+.88*(u*2)**2:1-(u-.5)*2.5);
      if(y>horizon)continue;
      if(Math.floor(i)%5===0)box(x,y,1,Math.min(deck+lift,horizon)-y,'#2573ad');
      box(x,y,1,1,t>.48+(i/span+.85)*.6?'#84eaff':'#114581');
    }
    for(const x of [mid-span*.5,mid+span*.5]){
      box(x-2,deck-height+lift-2,5,height+24,'#031733');
      box(x-1,deck-height+lift,1,height,'#47dfff');
      box(x-1,deck-height+lift-3,2,1,'#ff8290');
    }
    box(mid-.83*span,deck+lift,span*1.66,3,'#020d21');
    for(let i=0;i<span*1.66*cap(t-.42);i+=3)box(mid-.83*span+i,deck+lift,2,1,'#ffd388');
    box(0,horizon,w,h-horizon,water);
    for(let y=0;y<h-horizon;y++){
      c.globalAlpha=.64*(1-y/(h-horizon));
      const offset=Math.sin(y*27+t*4)*(1+y*.13);
      c.drawImage(canvas,0,horizon-1-y,w,1,Math.round(offset),horizon+y,w,1);
    }
    c.globalAlpha=1;
    for(const [x,y,dx,dy,delay,row] of particles){
      const f=out((t-delay)/.83);
      c.globalAlpha=cap(f*2);
      box(x+dx*(1-f),y+dy*(1-f)+Math.sin(t*5)*1.3,size,size, f<.98?'#b9f7ff':row<5?'#70e5ff':'#33b5ff');
    }
    c.globalAlpha=1;
    glyphs.forEach((char,i)=>{
      const f=out((t-.68-i*.073)/.3);
      if(!f)return;
      c.globalAlpha=f;
      char.split('/').forEach((line,j)=>[...line].forEach((v,k)=>{
        if(v==='1')box(mid+(i*6+k-17.5)*unit,h*.49+unit*(j-3.5)+(1-f)*12,unit,unit,'#f6fcff');
      }));
    });
    c.globalAlpha=1;
    if(t<.45) {c.globalAlpha=1-cap(t/.45);box(0,0,w,h,'#030719');c.globalAlpha=1}
    if(t>1.94){
      curtain.forEach((lag,i)=>{
        const f=cap((t-1.94-lag-.15*Math.abs(i*6-mid)/mid)/.4);
        if(!f)return;
        const y=h-Math.ceil(h*f*f);
        c.clearRect(i*6,y,6,h-y);
        box(i*6,y-2,6,2,'#5fd9ff');
        box(i*6,y-6,6,4,'#2786ff88');
      });
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
