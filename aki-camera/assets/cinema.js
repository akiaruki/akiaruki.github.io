(() => {
'use strict';
// Independent scene and guided tour clocks.
const one = s => document.querySelector(s);
const nav = one('.top'), menu = one('.menu'), cover = one('.opening');
const prefs = matchMedia('(prefers-reduced-motion: reduce)');
function toggleNav(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', page ? (open ? page.close : page.menu) : open ? 'Close navigation' : 'Open navigation');
}
menu.onclick = () => toggleNav(!nav.classList.contains('open'));
document.addEventListener('click', e => { if (!menu.contains(e.target)) toggleNav(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { toggleNav(false); menu.focus(); } });
function scroll() {
  const y = scrollY - cover.offsetTop;             // the film's screen comes before this one
  nav.classList.toggle('solid', y > 24);
  if (y > cover.clientHeight * 1.2) return;
  cover.style.setProperty('--scroll', prefs.matches ? 0 : Math.max(0,Math.min(1,y / cover.clientHeight)));
}
addEventListener('scroll',scroll,{passive:true}); scroll();
const page = window.AKI_PAGE;                      // a page in another language brings its own names
const path = (document.documentElement.dataset.base||'')+'assets/cam331/';
const scenes = [
  ['kyoto','Kyoto, Japan','黄金 Kogane','Your first frame.','Choose a Look and see its color before you shoot. The camera guide introduces each control in turn.'],
  ['fuji','Fujiyoshida, Japan','Golden grids','Frame it your way.','Pick from nine composition guides. With Adjustable, hold a grid line and drag it to fit the scene.'],
  ['train','Kamakura, Japan','Handy ’96','Roll the tape.','Switch to Video and choose a camcorder. Ten sets pair retro color with a recording light, counter and tape sound.'],
  ['stars','Okinawa, Japan','Astro guide','Stay after dark.','Use the sky guide to find the Milky Way. Pro can stack stars or trace their trails. Astro works on every rear lens.']
];
if (page) page.scenes.forEach(([place,name],i) => { scenes[i][1]=place; scenes[i][2]=name; });
const selector = [...document.querySelectorAll('.picker button')], cycle = one('.cycle');
const land = one('.landscape'), phone = one('.handset'), rig = one('.rig'), meter = one('.elapsed');
const leak = document.createElement('div');
leak.className = 'light-leak'; land.after(leak);
const cache = new Map();
function load(i) {
  if (!cache.has(i)) {
    const slug=scenes[i][0], loadOne=async suffix => {
      const img = new Image(); img.alt=''; img.dataset.n=i; img.src=path+slug+suffix+'.webp';
      await img.decode(); return img;
    };
    cache.set(i, Promise.all([loadOne(innerWidth<760?'-sm':''),loadOne('-phone')]).catch(e=>{cache.delete(i); throw e;}));
  }
  return cache.get(i);
}
// Eight rotating blades meet at the centre of the display. The screen swaps at full closure.
function shutter(old, screen) {
  if (!old || old === screen) return;
  const iris = document.createElement('canvas');
  iris.width = 420; iris.height = 906; iris.className = 'iris';
  const g = iris.getContext('2d');
  if (!g) return;
  phone.append(old, iris);
  const begin = performance.now();
  function draw(now) {
    if (!iris.isConnected) return;
    const u = Math.min(1, (now-begin) / 720);
    if (u >= .34) old.remove();
    if (u >= 1) { iris.remove(); return; }
    const open = u < .34 ? 1 - u / .34 : (u-.34) / .66;
    const r = 522 * open * open;
    g.clearRect(0,0,420,906);
    g.save();
    g.translate(210,453);
    g.rotate(.64 * (1-open));
    const offset = r * Math.tan(Math.PI / 8);
    for (let i=0; i<8; i++){
      g.rotate(Math.PI / 4);
      const shade = g.createLinearGradient(0,-r,0,-r-245);
      shade.addColorStop(0,'#393735');shade.addColorStop(.12,'#242321');shade.addColorStop(1,'#0c0b0b');
      g.fillStyle = shade;
      g.beginPath(); g.moveTo(-offset,-r); g.lineTo(offset,-r);
      g.lineTo(offset+800,-r-800);g.lineTo(-offset,-r-1132);
      g.closePath();g.fill();g.strokeStyle='#141312';g.lineWidth=1.6;g.stroke();
    }
    g.restore();
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

let warming=-1, current=0, target=0, ticket=0, started=0, visible=true, playing=!(prefs.matches||navigator.connection?.saveData);
let px=0, py=0, tx=0, ty=0, since=0, time=0, id=0;
const duration=10500;
function setPlaying(value){
  playing=value;cycle.classList.toggle('off',!playing);cycle.setAttribute('aria-label',page?(playing?page.pause:page.play):playing?'Pause scenes':'Play scenes');
  sync();
}
const ease='cubic-bezier(.22,.72,.19,1)';
async function select(index, manual=false) {
  if(manual) setPlaying(false);
  const n=(index+4)%4, serial=++ticket;
  target=n;started=0;meter.style.strokeDashoffset=1;
  if(n===current)return;
  try{
    const [img,screen]=await load(n);
    if(ticket!==serial)return;
    const [,place,caption]=scenes[n];
    const prev=land.lastElementChild;
    land.replaceChildren(prev,img);
    const old = phone.querySelector('img');
    phone.replaceChildren(screen);
    cover.dataset.scene=n; current=n;
    selector.forEach((b,k)=>b.setAttribute('aria-pressed',String(n===k)));
    one('.scene-name span').textContent=place;
    one('.scene-name b').textContent=caption;
    one('.frame-id b').textContent='0'+(n+1);
    if(!prefs.matches && img.animate) {
      const cut=img.animate([{opacity:0,clipPath:'circle(0% at 71% 44%)'},{opacity:1,offset:.35},{opacity:1,clipPath:'circle(130% at 71% 44%)'}],{duration:1050,easing:ease});
      cut.finished.then(()=>{if(land.lastElementChild===img)prev.remove();}).catch(()=>{});
      phone.animate([{transform:'rotateY(15deg) rotateZ(-3deg) scale(.94)'},{transform:'rotateY(-5deg) scale(1.02)',offset:.53},{transform:'none'}],{duration:1100,easing:ease});
      shutter(old, screen);
      leak.animate([{transform:'translateX(57%)',opacity:0},{opacity:.62,offset:.25},{transform:'translateX(-85%)',opacity:0}],{duration:890,easing:ease});
      one('.scene-name').animate([{transform:'translateY(8px)',opacity:0},{opacity:1,transform:'none'}],{duration:650,easing:ease});
    } else prev.remove();
  }catch{if(ticket===serial){target=current;setPlaying(false);}}
}
selector.forEach((b,i)=>b.onclick=()=>select(i,true));
cycle.onclick=()=>setPlaying(!playing);
let startX=0,startY=0;
rig.addEventListener('pointerdown',e=>{startX=e.clientX;startY=e.clientY;rig.setPointerCapture(e.pointerId);});
rig.addEventListener('pointerup',e=>{
  if(Math.abs(e.clientX-startX)>40 && Math.abs(e.clientY-startY)<65)select(target+(e.clientX<startX?1:-1),true);
});
cover.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||prefs.matches)return;
  tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;
  sync();
});
cover.addEventListener('pointerleave',()=>{tx=ty=0;sync();});
// Scene-specific particle layers. Work at a capped resolution and skip frames in the background.
const canvas=one('#weather'), ctx=canvas.getContext('2d');
const dust=Array.from({length:210},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28]);
let lastDraw=0;
function resize(){
  const ratio=Math.min(1.35,devicePixelRatio,1620/innerWidth);
  canvas.width=Math.round(cover.clientWidth*ratio);canvas.height=Math.round(cover.clientHeight*ratio);
  scroll();
}
addEventListener('resize',resize);resize();
function paint(){
  if(!ctx||time-lastDraw<33)return;
  lastDraw=time;
  const t=time*.001, w=canvas.width,h=canvas.height, unit=Math.max(.7,w/1440);
  ctx.clearRect(0,0,w,h);
  const astro=current===3, snow=current===1;
  ctx.fillStyle=astro?'#e4efff':snow?'white':'#ffdfaa';
  for(let i=0;i<(astro?210:snow?94:50);i++){
    const [u,v,d,p]=dust[i], speed=.35+d*d, a=p+t*(.35+d);
    const x=u*w+(Math.sin(a*.45)*28+px*17)*speed, y=astro?v*h:((v*h+(snow?1:-1)*t*speed*(snow?34:10))%h+h)%h;
    const size=astro?.4+d*d*1.4:(.65+2.1*d*d)*unit;
    ctx.globalAlpha=(.4+.28*Math.sin(a))*(astro?.92:.65);
    if(!snow&&!astro&&i%6===0){
      ctx.globalAlpha*=.16;ctx.beginPath();ctx.arc(x,y,size*5,0,6.29);ctx.fill();
    }
    ctx.beginPath();ctx.arc(x,y,size,0,6.29);ctx.fill();
  }
  if(astro){
    ctx.strokeStyle='#cfeaff';ctx.lineWidth=1;
    for(let i=0;i<49;i++){
      const [u,v,d,p]=dust[i];const angle=p+t*.018;
      ctx.globalAlpha=.05+d*.22;ctx.beginPath();ctx.arc(w*.66,h*.47,w*(.07+u*.53),angle,angle+v*.46);ctx.stroke();
    }
  }
  if(current===2){
    ctx.globalAlpha=.065;for(let n=0;n<h;n+=5)ctx.fillRect(0,n, w,1);
    ctx.globalAlpha=.11;ctx.fillRect(0,(t*125)%h,w,3);
  }
}
function tick(now){
  id=0;
  const dt=since?Math.min(64,now-since):0;since=now;
  if(playing){
    time+=dt;started+=dt;
    meter.style.strokeDashoffset=1-Math.min(1,started/duration);
    if(started>duration-2400 && !navigator.connection?.saveData){
      const nextIndex=(current+1)%4;
      if(!cache.has(nextIndex) && warming!==nextIndex){warming=nextIndex;load(nextIndex).catch(()=>{});}
    }
    if(started>=duration && target===current)select(current+1);
    if(!prefs.matches)paint();
  }
  const moving=Math.abs(px-tx)+Math.abs(py-ty)>.002;
  if(moving){
    px+=(tx-px)*.085;py+=(ty-py)*.085;
    cover.style.setProperty('--mx',px.toFixed(4));cover.style.setProperty('--my',py.toFixed(4));
  }
  if(moving||playing)id=requestAnimationFrame(tick);
}
function sync(){
  const on=visible&&!document.hidden&&!tour.open;
  cover.classList.toggle('running',on&&playing&&!prefs.matches);
  if(!on){cancelAnimationFrame(id);id=since=0;}
  else if(!id)id=requestAnimationFrame(tick);
}
// The tour is an accessible, skippable sequence rather than a video download.
const tour=document.createElement('dialog');
tour.className='tour';tour.setAttribute('aria-labelledby','tour-title');
tour.innerHTML='<div class="tour-frame"><div class="tour-shots"></div><div class="tour-script"><small></small><h2 id="tour-title"></h2><p></p></div><button class="close" aria-label="Close tour" autofocus>×</button><div class="transport"><button aria-label="Previous chapter">←</button><button aria-label="Pause tour">Ⅱ</button><button aria-label="Next chapter">→</button><div class="track"></div></div></div>';
document.body.append(tour);
const track=one('.track'), [back,pause,next]=tour.querySelectorAll('.transport button');
let part=0, active=false, playhead=0, clock=0, tourId=0, shotId=0;
scenes.forEach(([key,place,label,title],i)=>{
  const b=document.createElement('button');b.setAttribute('aria-label',title);b.innerHTML='<span></span>';b.onclick=()=>chapter(i);track.append(b);
});
function run(value){
  active=value;clock=0;
  pause.textContent=active?'Ⅱ':'▶';pause.setAttribute('aria-label',active?'Pause tour':'Play tour');
  tour.classList.toggle('playing',active);
  cancelAnimationFrame(tourId);if(active)tourId=requestAnimationFrame(advance);
}
function advance(now){
  if(clock&&!document.hidden)playhead+=Math.min(now-clock,120);
  clock=now;
  track.children[part].firstChild.style.transform='scaleX('+Math.min(1,playhead/6900)+')';
  if(playhead>=6900){
    if(part===3){run(false);return;}
    chapter(part+1);
  }
  tourId=requestAnimationFrame(advance);
}
async function chapter(i){
  part=(i+4)%4;playhead=0;const job=++shotId;
  const [slug,place,label,title,body]=scenes[part];
  one('.tour-script small').textContent='0'+(part+1)+'  /  '+label;
  one('.tour-script h2').textContent=title;
  one('.tour-script p').textContent=body;
  [...track.children].forEach((b,j)=>{b.firstChild.style.transform='scaleX('+(j<part?1:0)+')';b.setAttribute('aria-current',String(j===part));});
  const shots=one('.tour-shots');
  const scene=new Image(),device=new Image();
  scene.alt='';device.alt=label+' in Aki Cam';scene.src=path+slug+'-sm.webp';device.src=path+slug+'-phone.webp';
  await Promise.all([scene.decode(),device.decode()]).catch(()=>{});
  if(job!==shotId)return;
  shots.replaceChildren(scene,device);
  if(!prefs.matches)one('.tour-script').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:620,easing:ease});
}
back.onclick=()=>chapter(part-1);next.onclick=()=>chapter(part+1);
pause.onclick=()=>{if(playhead>=6900)chapter(0);run(!active);};
const watchButton=one('.watch');
let tourPress=null;
function openTour(){
  if(tour.open) return;
  tour.showModal();sync();chapter(0);run(!prefs.matches);
}
// Some touch browsers omit the compatibility click after a fast horizontal swipe.
// Honor a short, stationary touch that starts and ends on this button only.
if(watchButton){
watchButton.addEventListener('pointerdown',e=>{
  tourPress=e.pointerType==='touch'&&e.isPrimary ? {id:e.pointerId,x:e.clientX,y:e.clientY} : null;
});
watchButton.addEventListener('pointercancel',()=>{tourPress=null;});
watchButton.addEventListener('pointerup',e=>{
  const start=tourPress;tourPress=null;
  if(!start||e.pointerId!==start.id||Math.hypot(e.clientX-start.x,e.clientY-start.y)>9)return;
  if(watchButton.contains(document.elementFromPoint(e.clientX,e.clientY)))openTour();
});
watchButton.onclick=openTour;
}

one('.tour .close').onclick=()=>tour.close();
tour.onclick=e=>{if(e.target===tour)tour.close();};
tour.onclose=()=>{run(false);sync();};
tour.onkeydown=e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')back.click();};
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(cover);
document.addEventListener('visibilitychange',sync);
prefs.addEventListener('change',()=>{
  if(prefs.matches){setPlaying(false);run(false);tx=ty=0;ctx?.clearRect(0,0,canvas.width,canvas.height);}
  scroll();
});
setPlaying(playing);


})();
