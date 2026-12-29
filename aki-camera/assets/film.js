// Aki Cam: the first screen. A drop of glass floats among dust; a tap draws the dust in and the film begins from
// the same drop, and gives it back when it ends. The shader draws glass and dust only. Nothing is loaded before the tap.
(() => {
'use strict';
const box = document.querySelector('.prologue'); if (!box) return;
const $ = (s) => box.querySelector(s), cv = $('canvas'), film = $('video'), ping = $('.ping'), top = document.querySelector('.top');
const base = (document.documentElement.dataset.base || '') + 'assets/film/', still = matchMedia('(prefers-reduced-motion: reduce)');
if (matchMedia('(hover: none)').matches) ping.querySelector('span').textContent = ping.dataset.tap;

const FRAG = `precision highp float;uniform vec2 R,P;uniform float K,T,M,U,B,H;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec2 mid(){return vec2(0.,mix(14.*sin(T*.7),133.,M))+P*26.*(1.-M);}
float shape(vec2 p){float q=1.-M;p-=mid();float r=mix(B,326.,M);r*=1.+.018*sin(T*1.1)*q;
 float a=length(p)-r*(1.-.20*q);if(q>.001){float w=r*.30;
 a=sm(a,length(p-w*vec2(cos(T*.53),sin(T*.71)))-r*.72,r*.7);a=sm(a,length(p-w*vec2(cos(T*.47+2.3),sin(T*.39+1.7)))-r*.70,r*.7);
 a=sm(a,length(p-w*1.12*vec2(sin(T*.61+4.),cos(T*.44+.6)))-r*.58,r*.8);a=mix(length(p)-r,a+r*.075,q);}
 float d=length(p);a+=H*22.*sin(d*.03-T*14.)*exp(-d/700.);return a;}
vec3 dust(vec2 p){vec3 c=vec3(0.);vec2 m=mid();p-=m;float r=length(p);p*=1.+U*(1.6+900./(r+160.));float sw=U*1.5*exp(-r/900.);p=mat2(cos(sw),-sin(sw),sin(sw),cos(sw))*p;
 for(int i=0;i<5;i++){float f=float(i),s=150.+f*f*62.+f*70.,a=T*(.006+.0035*f)+f*1.7;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*(p+P*(18.+f*34.))+vec2(f*911.,T*(3.+f*3.));vec2 g=floor(q/s);float n=h1(g+f*37.);if(n<.46)continue;
  vec2 o=(vec2(h1(g+3.1),h1(g+7.7))-.5)*.62;float d=length(q-(g+.5+o)*s),blur=1.6+f*f*2.3,rr=1.5+n*1.8+f*f*1.7;float l=smoothstep(rr+blur,max(rr-blur,0.),d)/(1.+f*f*.34);
  l*=.42+.58*sin(T*(.5+n)+n*40.)*.5+.29;float w=h1(g+1.3);vec3 k=w<.5?mix(vec3(1.,.80,.56),vec3(1.,.95,.90),w*2.):mix(vec3(1.,.95,.96),vec3(.62,.76,1.),w*2.-1.);c+=k*l*(.20+.95*n*n*n);}
 return c*(1.+U*1.4);}
vec3 room(vec2 p){float v=length((p-mid())/vec2(1500.,1100.));vec2 q=p*vec2(.0008,.0013);float n=.65*ns(q*1.3+T*.03)+.35*ns(q*3.1-T*.04);vec3 g=mix(vec3(.030,.028,.036),vec3(.080,.066,.050),M);return vec3(.0035,.0035,.0042)+g*exp(-v*v*2.6)*(.55+1.5*n*n);}
vec3 pal(float t){return .5+.5*cos(6.2832*(t+vec3(0.,.33,.62)));}
void main(){vec2 p=(gl_FragCoord.xy-R*.5)*K;float d=shape(p);vec3 c=room(p)+dust(p);
 if(d<2.*K){vec2 e=vec2(2.,0.);vec2 g=vec2(shape(p+e.xy)-shape(p-e.xy),shape(p+e.yx)-shape(p-e.yx));vec2 n=g/max(length(g),1e-4);float a=smoothstep(.8*K,-.8*K,d);
  float E=mix(B*.62,84.,M),k=clamp(-d/E,0.,1.),h=1.-k,z=sqrt(max(0.,1.-h*h));vec2 m=mid();vec2 q=m+(p-m)*.86-n*h*h*h*(90.+B*.25);
  vec3 b;b=room(q)*1.25+dust(q)*vec3(1.25);b.r+=dust(q-n*h*16.).r*.35;b.b+=dust(q+n*h*16.).b*.35;
  vec2 L=normalize(vec2(-.5,.86));float l=dot(n,L),line=smoothstep(-6.5*max(1.,K*.8),-1.*K,d),rim=smoothstep(-E*.42,0.,d);
  float an=atan(p.y-m.y,p.x-m.x);vec3 ir=pal(an*.16+.12*sin(T*.3)+h*.35+T*.02);
  b+=.028*(.7+.6*h)+line*(.20+1.05*pow(max(l,0.),2.6)+.75*pow(max(-l,0.),4.));
  b+=rim*rim*(.20*pow(max(l,0.),2.)+.13*pow(max(-l,0.),2.5));
  b+=ir*(1.-M)*(rim*rim*rim*.26+h*h*h*.10)*(.35+.65*pow(abs(l),1.5));
  vec3 N=vec3(n*h,z);vec3 V=reflect(vec3(0.,0.,-1.),N);float win=smoothstep(.50,.62,V.y)*smoothstep(.93,.80,V.y)*smoothstep(.62,.30,abs(V.x+.24));b+=win*.17*(1.-M)*vec3(1.,.98,.95);
  float low=smoothstep(-.55,-.80,V.y)*smoothstep(-.98,-.86,V.y)*smoothstep(.55,.1,abs(V.x-.2));b+=low*.07*(1.-M)*vec3(.8,.9,1.);
  c=mix(c,b,a);}
 c+=vec3(.10,.09,.08)*exp(-max(d,0.)/120.)*.22;c+=(h1(gl_FragCoord.xy+fract(T)*61.)-.5)*.010;
 c=mix(c,1.-exp(-c*1.5),smoothstep(.7,1.3,max(c.r,max(c.g,c.b)))*.5);gl_FragColor=vec4(c,1.);}`;

const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
let u = null;
if (gl) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FRAG]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(p, sh); }
  gl.linkProgram(p);
  if (gl.getProgramParameter(p, gl.LINK_STATUS)) {
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    u = Object.fromEntries('R P K T M U B H'.split(' ').map((n) => [n, gl.getUniformLocation(p, n)]));
  } else console.warn(gl.getShaderInfoLog(gl.getAttachedShaders(p)[1]));
}
if (!u) box.classList.add('flat');

// the film's own frame, in its units; the screen shows it the way object-fit: cover does
let tall = false, unit = 1, big = 340, dpr = 1, w = 0, h = 0;
function measure() {
  w = box.clientWidth; h = box.clientHeight; tall = h > w * 1.15;
  const [fw, fh] = tall ? [2100, 4550] : [3840, 1646], s = Math.max(w / fw, h / fh);
  unit = 1 / s; big = tall ? 500 : 350; const r = big * s;
  box.style.setProperty('--r', r.toFixed(1) + 'px');
  size();
}
function size() { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); if (gl) gl.viewport(0, 0, cv.width, cv.height); }

let state = 'idle', seen = true, raf = 0, last = 0, T = 40, M = 0, U = 0, H = 0, px = 0, py = 0, tx = 0, ty = 0, slow = 0, ready = false, since = 0;
const clamp = (x) => Math.max(0, Math.min(1, x)), soft = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
function frame(now) {
  raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  if (!still.matches) T += dt;
  const f = 1 - Math.exp(-dt * 3.2); px += (tx - px) * f; py += (ty - py) * f; H *= Math.exp(-dt * 3.4);
  const age = (now - since) / 1000;
  if (state === 'pull') { U = Math.pow(clamp(age / .95), 2.2); M = soft((age - .12) / .85); if (age > .97 && ready) begin(); }
  else if (state === 'back') { U = 0; M = 1 - soft((age - .15) / 1.5); if (age > 1.7) { state = 'idle'; ask(); } }
  if (u) {
    gl.uniform2f(u.R, cv.width, cv.height); gl.uniform2f(u.P, px, py); gl.uniform1f(u.K, unit / dpr); gl.uniform1f(u.T, T); gl.uniform1f(u.M, M);
    gl.uniform1f(u.U, state === 'pull' ? U : 0); gl.uniform1f(u.B, big); gl.uniform1f(u.H, H); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // a slow graphics chip gets fewer pixels rather than fewer frames
  if (dt > .026) { if (++slow > 24 && dpr > .6) { dpr = Math.max(.6, dpr * .8); slow = 0; size(); } } else slow = Math.max(0, slow - 1);
  wake();
}
const wake = () => { if (!raf && seen && !document.hidden && state !== 'film' && !(still.matches && state === 'idle')) raf = requestAnimationFrame(frame); };
const once = () => { last = performance.now(); raf = raf || requestAnimationFrame(frame); };

function fetchFilm() {
  const src = base + (tall ? 'aki-cam-tall.mp4' : 'aki-cam-wide.mp4');
  if (film.dataset.now !== src) { film.dataset.now = src; ready = false; film.src = src; film.preload = 'auto'; film.load(); }
}
film.addEventListener('canplay', () => { ready = true; });
film.addEventListener('error', () => { if (state !== 'idle') rest(); });
function ask() { ping.classList.add('on'); }
function start() {
  if (state !== 'idle') return;
  ping.classList.remove('on'); box.classList.add('busy'); fetchFilm();
  // some phones only let a video play from inside the tap: play now, unseen, and hold it at its first frame
  const p = film.play(); if (p) p.then(() => { if (state === 'pull') { film.pause(); film.currentTime = 0; } }).catch(() => {});
  state = 'pull'; since = performance.now(); H = 1; if (still.matches || !u) since -= 2000; once();
}
function begin() {
  state = 'film'; box.classList.add('playing');
  film.currentTime = 0; const p = film.play(); if (p) p.catch(() => { film.controls = true; });
}
function rest() {   // the glass comes back where the film left it
  film.pause(); box.classList.remove('playing', 'busy'); state = 'back'; since = performance.now(); M = 1; if (still.matches) since -= 2000; once();
  box.classList.add('seen');
}
film.addEventListener('ended', rest);
box.addEventListener('click', (e) => { if (e.target.closest('.down')) return; if (state === 'idle') start(); else if (state === 'film') rest(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && state === 'film') { rest(); } });
ping.addEventListener('pointerenter', () => { if (!navigator.connection?.saveData) fetchFilm(); }, { once: true });
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { tx = (e.clientX / innerWidth - .5) * 2; ty = -(e.clientY / innerHeight - .5) * 2; } }, { passive: true });

new IntersectionObserver(([e]) => {
  seen = e.isIntersecting; if (top) top.classList.toggle('away', e.intersectionRatio > .5);
  if (!seen && state === 'film') { film.pause(); } else if (seen && state === 'film') film.play().catch(() => {});
  last = performance.now(); wake();
}, { threshold: [0, .5, 1] }).observe(box);
document.addEventListener('visibilitychange', () => { last = performance.now(); if (state === 'film') document.hidden ? film.pause() : seen && film.play().catch(() => {}); wake(); });
let wait = 0; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { if (box.clientWidth !== w || Math.abs(box.clientHeight - h) > 90) { measure(); once(); } }, 120); });

dpr = Math.min(devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.6 : 1.25); measure(); once();
box.classList.add('live'); setTimeout(ask, 1300); setTimeout(() => box.classList.add('seen'), 7000);
})();
