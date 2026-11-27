const CONFIG={
  intro:"Зима приготовила для тебя маленький сюрприз. Сотри иней пальцем, и всё станет ясно.",
  imgSize:{w:412,h:600},
  colors:["#ffd36e","#ff6b6b","#5fe3d0","#9ec5ff","#fff4d6"],
  bulbs:[[205,44,1],[203,125],[187,163],[222,160],[160,230],[200,202],[247,200],[255,244],[203,262],[120,300],[152,291],[230,305],[280,297],[240,370],[98,352],[132,382],[295,365],[210,333],[330,420],[375,430],[37,447],[212,418],[193,454],[113,466],[85,490],[305,485],[363,505],[60,525],[173,518],[140,540],[232,529],[330,540],[287,550],[187,562]],
  snow:{images:["snow1.png","snow2.png","snow3.png"],count:70,size:[16,46],speed:[35,140],spin:[0.3,2.2]}
};
const $=s=>document.querySelector(s),rnd=(a,b)=>a+Math.random()*(b-a);

const cv=$("#snow"),cx=cv.getContext("2d");let W,H,boost=1,DPR=Math.min(devicePixelRatio||1,2);
function resize(){W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0)}
addEventListener("resize",resize);resize();
const fb=document.createElement("canvas");fb.width=fb.height=64;
(function(c){c.translate(32,32);c.strokeStyle="#fff";c.lineWidth=3;c.lineCap="round";
 for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,26);c.moveTo(0,14);c.lineTo(7,20);c.moveTo(0,14);c.lineTo(-7,20);c.stroke()}})(fb.getContext("2d"));
const imgs=CONFIG.snow.images.map(src=>{const i=new Image();i.onload=()=>i.ok=true;i.src=src;return i});
const S=CONFIG.snow;
const flakes=Array.from({length:S.count},()=>({x:rnd(0,W),y:rnd(-H,H),s:rnd(...S.size),vy:rnd(...S.speed),
 spin:rnd(...S.spin)*(Math.random()<.5?-1:1),rot:rnd(0,6.28),amp:rnd(8,35),ph:rnd(0,6.28),i:Math.floor(rnd(0,imgs.length)),a:rnd(.6,1)}));
let last=performance.now(),T=0;
function frame(now){const dt=Math.min((now-last)/1000,.05);last=now;T+=dt;boost+=(1-boost)*dt*.8;
 cx.clearRect(0,0,W,H);
 for(const f of flakes){f.y+=f.vy*dt*boost;f.x+=Math.sin(T*.8+f.ph)*f.amp*dt;f.rot+=f.spin*dt*boost;
  if(f.y>H+60){f.y=-60;f.x=rnd(0,W)}if(f.x<-60)f.x=W+60;if(f.x>W+60)f.x=-60;
  const im=imgs[f.i],src=im&&im.ok?im:fb;
  cx.save();cx.globalAlpha=f.a;cx.translate(f.x,f.y);cx.rotate(f.rot);cx.drawImage(src,-f.s/2,-f.s/2,f.s,f.s);cx.restore()}
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);

const tree=$("#tree"),lights=$("#lights"),goBtn=$("#go");let lit=false;
CONFIG.bulbs.forEach(([x,y,big],n)=>{
 const b=document.createElement("span");b.className="bulb"+(big?" big":"");
 b.style.left=(x/CONFIG.imgSize.w*100)+"%";b.style.top=(y/CONFIG.imgSize.h*100)+"%";
 b.style.setProperty("--c",big?"#ffe08a":CONFIG.colors[n%CONFIG.colors.length]);
 b.style.setProperty("--d",(y/CONFIG.imgSize.h*1.8+rnd(0,.25)).toFixed(2)+"s");
 b.style.setProperty("--t",rnd(1.6,3.2).toFixed(2)+"s");
 lights.appendChild(b)});

function lightUp(){if(lit)return;lit=true;goBtn.disabled=true;boost=3;
 tree.classList.add("lit");
 $("#s1 h1").textContent="Загорелась!";
 $("#s1 p").textContent="Смотри, как красиво.";
 setTimeout(()=>$("#s1").classList.add("melt"),3600);
 setTimeout(()=>{$("#s1").classList.remove("active");$("#s2").classList.add("active");startS2()},4900)}
tree.addEventListener("click",lightUp);goBtn.addEventListener("click",lightUp);

function typeText(el,text,cb){let i=0;(function n(){el.textContent=text.slice(0,++i);
 if(i<text.length)setTimeout(n,38);else{el.classList.add("done");cb&&cb()}})()}
function startS2(){typeText($("#intro"),CONFIG.intro,()=>{$("#win").classList.add("show");setTimeout(initFrost,60)});$("#intro").classList.add("type")}

function initFrost(){const c=$("#frost"),r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);
 c.width=r.width*d;c.height=r.height*d;const g=c.getContext("2d");g.scale(d,d);
 const w=r.width,h=r.height,grad=g.createLinearGradient(0,0,w,h);
 grad.addColorStop(0,"#cfe3f7");grad.addColorStop(.5,"#e9f3ff");grad.addColorStop(1,"#b9d3ec");
 g.fillStyle=grad;g.fillRect(0,0,w,h);
 for(let i=0;i<500;i++){g.fillStyle=`rgba(255,255,255,${rnd(.2,.8)})`;g.beginPath();g.arc(rnd(0,w),rnd(0,h),rnd(.5,2.4),0,6.28);g.fill()}
 g.strokeStyle="rgba(255,255,255,.7)";g.lineWidth=1;
 for(let i=0;i<26;i++){let x=rnd(0,w),y=rnd(0,h);g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=rnd(-22,22);y+=rnd(-22,22);g.lineTo(x,y)}g.stroke()}
 g.fillStyle="#5a7da3";g.font="italic 500 1.35rem "+getComputedStyle(document.body).getPropertyValue("--serif");g.textAlign="center";
 g.fillText("сотри иней пальцем ❄",w/2,h/2+6);
 const cols=18,rows=10,seen=new Set();let px=null,done=false;
 function wipe(e){if(done||e.buttons===0&&e.pointerType==="mouse")return;
  const b=c.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
  g.globalCompositeOperation="destination-out";g.lineCap=g.lineJoin="round";g.lineWidth=54;g.beginPath();
  g.moveTo(px?px.x:x,px?px.y:y);g.lineTo(x,y);g.stroke();px={x,y};
  seen.add(Math.floor(x/w*cols)+"-"+Math.floor(y/h*rows));
  if(seen.size>cols*rows*.42){done=true;c.classList.add("gone");reveal()}}
 c.addEventListener("pointerdown",e=>{px=null;c.setPointerCapture(e.pointerId);wipe(e)});
 c.addEventListener("pointermove",wipe);c.addEventListener("pointerup",()=>px=null)}

function reveal(){boost=3;setTimeout(()=>$("#after").classList.add("show"),900);tick();setInterval(tick,1000)}
function tick(){const n=new Date(),t=new Date(n.getFullYear()+1,0,1,0,0,0);
 let s=Math.max(0,Math.floor((t-n)/1000));const d=Math.floor(s/86400);s%=86400;const h=Math.floor(s/3600);s%=3600;
 $("#count").textContent=`до Нового года: ${d} д ${String(h).padStart(2,"0")} ч ${String(Math.floor(s/60)).padStart(2,"0")} м ${String(s%60).padStart(2,"0")} с`}
$("#yes").onclick=()=>{boost=6;$("#reply").textContent="И тебе хорошего года ❄"};
