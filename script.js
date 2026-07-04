const TARGET = new Date('2026-08-08T14:40:00+09:00');
const ids = ['days','hours','minutes','seconds'];
let prev = {};
function pad(n){ return String(n).padStart(2,'0'); }
function updateCountdown(){
  const now = new Date();
  let diff = Math.max(0, TARGET - now);
  const days = Math.floor(diff / 86400000); diff %= 86400000;
  const hours = Math.floor(diff / 3600000); diff %= 3600000;
  const minutes = Math.floor(diff / 60000); diff %= 60000;
  const seconds = Math.floor(diff / 1000);
  const values = {days:String(days), hours:pad(hours), minutes:pad(minutes), seconds:pad(seconds)};
  ids.forEach(id=>{
    const el = document.getElementById(id);
    if(prev[id] !== values[id]){
      el.textContent = values[id];
      el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
      setTimeout(()=>el.classList.remove('flash'),220);
      prev[id] = values[id];
    }
  });
}
updateCountdown(); setInterval(updateCountdown,1000);

const canvas=document.getElementById('sparkCanvas');
const ctx=canvas.getContext('2d');
let W,H,DPR,particles=[];
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=canvas.width=Math.floor(innerWidth*DPR);H=canvas.height=Math.floor(innerHeight*DPR);canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';ctx.setTransform(DPR,0,0,DPR,0,0)}
addEventListener('resize',resize,{passive:true});resize();
function rand(a,b){return a+Math.random()*(b-a)}
function spawn(){
  const lineY=innerHeight*0.775;
  const x=rand(-innerWidth*.08,innerWidth*1.08);
  const wave=Math.sin((x/innerWidth)*Math.PI*2+performance.now()/900)*15;
  const p={x,y:lineY+wave+rand(-7,7),vx:rand(-.18,.18),vy:rand(-1.75,-.48),r:rand(.7,2.7),life:rand(60,135),max:0,tw:rand(.035,.10),rot:rand(0,Math.PI),star:Math.random()<.22};
  p.max=p.life;particles.push(p);
  if(Math.random()<.10){const s={x:x+rand(-5,5),y:lineY+wave,vx:rand(-.08,.08),vy:rand(-2.45,-1.05),r:rand(2.8,5.6),life:rand(34,72),max:0,tw:rand(.04,.09),rot:rand(0,Math.PI),star:true};s.max=s.life;particles.push(s)}
  if(particles.length>260)particles.splice(0,particles.length-260);
}
function drawStar(x,y,r,a){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.22,-r*.22);ctx.lineTo(r,0);ctx.lineTo(r*.22,r*.22);ctx.lineTo(0,r);ctx.lineTo(-r*.22,r*.22);ctx.lineTo(-r,0);ctx.lineTo(-r*.22,-r*.22);ctx.closePath();ctx.fill();ctx.restore()}
function draw(){
  ctx.clearRect(0,0,innerWidth,innerHeight);
  for(let i=0;i<6;i++)spawn();
  ctx.globalCompositeOperation='lighter';
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];p.life--;p.x+=p.vx;p.y+=p.vy;p.vy-=0.0025;p.x+=Math.sin(p.life*p.tw)*.15;p.rot+=.035;
    const t=p.life/p.max;if(t<=0){particles.splice(i,1);continue}
    const a=Math.sin(t*Math.PI)*.92;
    const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*6);
    g.addColorStop(0,`rgba(255,250,220,${a})`);g.addColorStop(.25,`rgba(255,207,91,${a*.86})`);g.addColorStop(1,'rgba(255,160,20,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,p.r*5.5,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=`rgba(255,240,185,${a})`;
    if(p.star)drawStar(p.x,p.y,p.r*2.0,p.rot);else{ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}
  }
  requestAnimationFrame(draw);
}
draw();
