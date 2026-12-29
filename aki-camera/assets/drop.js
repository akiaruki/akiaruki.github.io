// Aki Cam: one drop of glass leads through the page. It floats among dust on the first screen, plays the film, and then
// travels with the scroll from stop to stop: it holds each section's picture, melts on the way, and a small note on it
// names the next stop. The shader draws glass, dust and transitions only; photographs are shown as they are.
(() => {
'use strict';
const root = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const base = root.dataset.base || '', still = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(hover: none)').matches;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, soft = (x, a = 0, b = 1) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const cv = $('#drop'), box = $('.prologue'), film = $('video', box), ping = $('.ping'), guide = $('.guide'), top = $('.top');
if (!cv || !box) return;

/* ---------- menu ---------- */
const menu = $('.menu'), page = window.AKI_PAGE;
const nav = (open) => { top.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', page ? (open ? page.close : page.menu) : open ? 'Close navigation' : 'Open navigation'); };
menu.addEventListener('click', () => nav(!top.classList.contains('open')));
document.addEventListener('click', (e) => { if (!menu.contains(e.target)) nav(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && top.classList.contains('open')) { nav(false); menu.focus(); } });
if (touch) ping.querySelector('span').textContent = ping.dataset.tap;

/* ---------- glass ---------- */
const FRAG = `precision highp float;uniform vec2 R,P,V;uniform float K,T,M,U,H,L,Ar,Br,I,W,F,Two,D,Z;uniform vec4 A,B,t0,t1;uniform vec3 G;uniform sampler2D X0,X1,X2;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float rr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float shape(vec2 p){vec2 q=p-A.xy;float sp=length(V);if(sp>2.&&L>.01){vec2 a=V/sp,b=vec2(-a.y,a.x);float s=1.+min(sp*.00042,.6)*L;q=a*dot(q,a)/s+b*dot(q,b)*sqrt(s);}
 float d=rr(q,A.zw*.5,Ar);
 if(L>.004){float r=min(A.z,A.w)*.5*(1.+.018*sin(T*1.1)),w=r*.30;float a=length(q)-r*.80;
  a=sm(a,length(q-w*vec2(cos(T*.53),sin(T*.71)))-r*.72,r*.7);a=sm(a,length(q-w*vec2(cos(T*.47+2.3),sin(T*.39+1.7)))-r*.70,r*.7);a=sm(a,length(q-w*1.12*vec2(sin(T*.61+4.),cos(T*.44+.6)))-r*.58,r*.8);d=mix(d,a+r*.075,L);}
 if(Two>.5)d=sm(d,rr(p-B.xy,B.zw*.5,Br),44.);
 if(H>.004){float e=length(q);d+=H*10.*sin(e*.06-T*14.)*exp(-e/340.);}return d;}
vec3 dust(vec2 p){vec3 c=vec3(0.);p=(p-A.xy*.35-R*K*.325)*2.;float r=length(p-(A.xy*.65-R*K*.325)*2.);p*=1.+U*(1.6+900./(r+160.));
 for(int i=0;i<5;i++){float f=float(i),s=150.+f*f*62.+f*70.,a=T*(.006+.0035*f)+f*1.7;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*(p+P*(18.+f*34.))+vec2(f*911.,T*(3.+f*3.));vec2 g=floor(q/s);float n=h1(g+f*37.);if(n<.46)continue;
  vec2 o=(vec2(h1(g+3.1),h1(g+7.7))-.5)*.62;float d=length(q-(g+.5+o)*s),bl=1.6+f*f*2.3,w=1.5+n*1.8+f*f*1.7;float l=smoothstep(w+bl,max(w-bl,0.),d)/(1.+f*f*.34);l*=.71+.29*sin(T*(.5+n)+n*40.);
  float v=h1(g+1.3);vec3 k=v<.5?mix(vec3(1.,.80,.56),vec3(1.,.95,.90),v*2.):mix(vec3(1.,.95,.96),vec3(.62,.76,1.),v*2.-1.);c+=k*l*(.20+.95*n*n*n);}
 return c*(1.+U*1.4)*D;}
vec3 room(vec2 p){vec2 q=(p-A.xy)*2.;float v=length(q/vec2(1700.,1250.));q*=vec2(.0008,.0013);float n=.65*ns(q*1.3+T*.03)+.35*ns(q*3.1-T*.04);return vec3(.0035,.0035,.0042)+G*exp(-v*v*2.4)*(.55+1.5*n*n);}
vec3 pal(float t){return .5+.5*cos(6.2832*(t+vec3(0.,.33,.62)));}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)*K;float d=shape(p);vec3 c=vec3(0.);float in_=smoothstep(.8*K,-.8*K,d);
 if(in_<1.)c=room(p)+dust(p)+(.35*G+vec3(.05,.045,.04))*exp(-max(d,0.)/60.)*.42;
 if(in_>0.){vec2 e=vec2(1.,0.);vec2 g=vec2(shape(p+e.xy)-shape(p-e.xy),shape(p+e.yx)-shape(p-e.yx));vec2 n=g/max(length(g),1e-4);bool sec=Two>.5&&length(p-B.xy)<length(p-A.xy);vec2 m=sec?B.xy:A.xy;float mn=min(A.z,A.w);
  float E=mix(mix(mn*.31,42.,M),min(26.,mn*.31),max(I,Two)),k=clamp(-d/E,0.,1.),h=1.-k,z=sqrt(max(0.,1.-h*h));vec3 b=vec3(0.);
  if(I<.995){vec2 q=m+(p-m)*.86-n*h*h*h*(45.+mn*.12);b=room(q)*1.25+dust(q)*1.25;}
  if(I>.004){vec2 q=(p-A.xy)-n*h*h*h*h*min(24.,mn*.045)*(Z>0.?.35:1.);vec3 im;vec2 rp=vec2(0.);float a=1.;
   if(W<1.){float dm=length(A.zw)*.62,fr=W*(dm+90.),x=length(p-A.xy);a=smoothstep(fr,fr-70.,x);rp=normalize(p-A.xy+1e-3)*sin((x-fr)*.07)*exp(-abs(x-fr)/46.)*14.*(1.-W);}
   im=texture2D(X1,t1.zw+(q+rp)*t1.xy).rgb;if(F>0.)im=mix(im,texture2D(X2,t1.zw+(q+rp)*t1.xy).rgb,F);if(a<1.)im=mix(texture2D(X0,t0.zw+(q+rp)*t0.xy).rgb,im,a);
   if(Z>0.)im*=smoothstep(.6*K,-.6*K,rr(p-A.xy,A.zw*.5-Z,max(2.,Ar-Z)));b=mix(b,im*(1.-.16*h*h),I);}
  vec2 u=vec2(n.x,-n.y);float l=dot(u,normalize(vec2(-.5,.86))),line=smoothstep(-3.2,-.5,d),rim=smoothstep(-E*.42,0.,d);float an=atan(m.y-p.y,p.x-m.x);vec3 ir=pal(an*.16+.12*sin(T*.3)+h*.35+T*.02);float cl=(1.-M)*(1.-.65*I);
  b+=(.028*(.7+.6*h)+Two*.022)*(1.-I);b+=line*(.20+1.05*pow(max(l,0.),2.6)+.75*pow(max(-l,0.),4.))*mix(1.,.72,I);b+=rim*rim*(.20*pow(max(l,0.),2.)+.13*pow(max(-l,0.),2.5))*mix(1.,.55,I);
  b+=ir*cl*(rim*rim*rim*.26+h*h*h*.10)*(.35+.65*pow(abs(l),1.5));
  if(L>.01){vec3 v=reflect(vec3(0.,0.,-1.),vec3(u*h,z));b+=smoothstep(.50,.62,v.y)*smoothstep(.93,.80,v.y)*smoothstep(.62,.30,abs(v.x+.24))*.17*L*(1.-M);b+=smoothstep(-.55,-.80,v.y)*smoothstep(-.98,-.86,v.y)*smoothstep(.55,.1,abs(v.x-.2))*.07*L*(1.-M)*vec3(.8,.9,1.);}
  c=mix(c,b,in_);}
 c+=(h1(gl_FragCoord.xy+fract(T)*61.)-.5)*.010;gl_FragColor=vec4(c,1.);}`;
const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
let u = null;
if (gl) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FRAG]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(p, sh); }
  gl.linkProgram(p);
  if (gl.getProgramParameter(p, gl.LINK_STATUS)) {
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    u = Object.fromEntries('R P V K T M U H L Ar Br I W F Two D Z A B t0 t1 G X0 X1 X2'.split(' ').map((n) => [n, gl.getUniformLocation(p, n)]));
    gl.uniform1i(u.X0, 0); gl.uniform1i(u.X1, 1); gl.uniform1i(u.X2, 2);
  } else console.warn(gl.getShaderInfoLog(gl.getAttachedShaders(p)[1]));
}
root.classList.add(u ? 'glass' : 'flat');
const pics = new Map();                               // address -> texture; the last two dozen are kept
async function picture(img) {
  if (!img || !u) return null; const src = img.currentSrc || img.src; if (!src) return null;
  if (pics.has(src)) { const p = pics.get(src); pics.delete(src); pics.set(src, p); return p; }
  if (!img.complete || !img.naturalWidth) await new Promise((ok, no) => { img.addEventListener('load', ok, { once: true }); img.addEventListener('error', no, { once: true }); });
  await (img.decode ? img.decode().catch(() => {}) : 0); if (pics.has(src)) return pics.get(src);
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  const p = { t, w: img.naturalWidth, h: img.naturalHeight }; pics.set(src, p);
  if (pics.size > 24) { const [k, old] = pics.entries().next().value; if (old !== now.a && old !== now.b && old !== now.f) { gl.deleteTexture(old.t); pics.delete(k); } }
  return p;
}
const cover = (p, w, h, pos, z = 0) => { w -= 2 * z; h -= 2 * z;  const s = Math.max(w / p.w, h / p.h), sx = 1 / (s * p.w), sy = 1 / (s * p.h); return [sx, sy, .5, clamp(pos, h * sy / 2, 1 - h * sy / 2)]; };

/* ---------- the stops ---------- */
const stops = $$('[data-stop]').map((el) => ({ el, id: el.id, name: el.dataset.stop, pin: $('.pin', el), port: $('.port', el), port2: $('.port2', el), img: $('.port img.still', el), over: $('.port img.fade-layer', el), film: el === box,
  dock: 'dock' in el.dataset, full: !!$('.port.full', el), pos: +(el.dataset.pos || .5), bezel: 'bezel' in el.dataset, tint: (el.dataset.tint || '.030,.028,.036').split(',').map(Number), shift: null }));
let vw = 0, vh = 0, ch = 0, unit = 1, tall = false, big = 170, dpr = 1, M = 0, U = 0, H = 0, T = 40;
const rel = (e, p) => { const a = e.getBoundingClientRect(), b = p.getBoundingClientRect(); return { x: a.left + a.width / 2, y: a.top - b.top + a.height / 2, w: a.width, h: a.height, r: Math.min(parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0, a.width / 2, a.height / 2) }; };
function measure() {
  vw = root.clientWidth; vh = box.clientHeight; ch = cv.clientHeight || vh; tall = vh > vw * 1.15;
  const [fw, fh] = tall ? [2100, 4550] : [3840, 1646]; unit = Math.max(vw / fw, vh / fh); big = (tall ? 500 : 350) * unit;
  box.style.setProperty('--r', big.toFixed(1) + 'px');
  root.classList.add('measuring'); for (const s of stops) if (s.pin) s.el.classList.remove('free');
  const free = stops.map((s) => s.pin && (s.pin.scrollHeight > vh + 3 || vh < 540)); stops.forEach((s, i) => { if (s.pin) s.el.classList.toggle('free', free[i]); s.free = free[i]; });
  const y = scrollY; root.classList.remove('measuring');
  stops.forEach((s, i) => {
    const r = s.el.getBoundingClientRect(); s.top = r.top + y; s.h = r.height;
    if (s.film) { s.a = s.b = 0; return; }
    s.docked = s.dock || (s.free && s.port2); s.rect = !s.docked && s.port ? rel(s.port, s.pin) : null; s.rect2 = !s.docked && s.port2 ? rel(s.port2, s.pin) : null;
    if (s.docked) { s.a = s.top - vh * .3; s.b = Math.max(s.a + 1, s.top + s.h - vh * .7); }
    else if (s.free) { s.a = s.b = Math.max(s.top - 10, s.top + s.rect.y - vh * .5); }
    else { s.a = s.top; s.b = s.top + s.h - vh; }
    const p = stops[i - 1]; if (p && s.a < p.b + 40) s.a = p.b + 40; if (s.b < s.a) s.b = s.a;
  });
  size();
}
function size() { const a = Math.round(vw * dpr), b = Math.round(ch * dpr); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; if (gl) gl.viewport(0, 0, a, b); } }
const DOCK = () => { const r = vw < 700 ? 25 : 30; return { x: vw - r - (vw < 700 ? 18 : 30), y: vh - r - (vw < 700 ? 20 : 30), w: r * 2, h: r * 2, r }; };
function rectOf(s, y, second) {
  if (s.film) { const c = { x: vw / 2, y: vh / 2 - y, w: big * 2, h: big * 2, r: big }, f = 326 * unit; c.x = mix(c.x + px * 13 * unit * 2, vw / 2, M); c.y = mix(c.y - py * 13 * unit * 2, vh / 2 - 133 * unit - y, M); c.w = c.h = mix(c.w, f * 2, M); c.r = c.w / 2; return c; }
  if (s.docked) return DOCK();
  const t = s.free ? s.top - y : y < s.a ? s.a - y : y > s.b ? s.b - y : 0;
  if (s.full) return { x: vw / 2, y: ch / 2 + t, w: vw + 90, h: ch + 90, r: 45 };
  const r = second && s.rect2 ? s.rect2 : s.rect, o = s.shift ? s.shift() : 0; return { x: r.x + o, y: r.y + t, w: r.w, h: r.h, r: r.r };
}
const drop = ['x', 'y', 'w', 'h', 'r'], S = {}, S2 = {}, now = { i: -1, a: null, b: null, f: null, W: 1, I: 0, at: -1 };
const blend = (a, b, w) => { const o = {}; for (const k of drop) o[k] = mix(a[k], b[k], w); return o; };
function follow(q, t, dt, snap) { for (const k of drop) { if (q[k] === undefined || snap) { q[k] = t[k]; q['v' + k] = 0; continue; } const f = 15, z = k === 'w' || k === 'h' ? .74 : .82, n = Math.max(1, Math.ceil(dt / .009)), h = dt / n; for (let i = 0; i < n; i++) { q['v' + k] += (f * f * (t[k] - q[k]) - 2 * z * f * q['v' + k]) * h; q[k] += q['v' + k] * h; } } }
async function show(s, ripple) {
  const p = await picture(s.img).catch(() => null), f = s.over ? await picture(s.over).catch(() => null) : null; if (stops[now.i] !== s) return;
  if (p !== now.b) { now.a = ripple && now.b ? now.b : null; now.b = p; now.W = now.a && !still.matches ? 0 : 1; } now.f = f; once();
}
// at rest the photograph itself lies on the glass, sharp to the pixel; while it changes, the glass shows the change
for (const s of stops) for (const i of [s.img, s.over]) if (i && u) {
  if (i === s.img) new MutationObserver(() => { if (still.matches) return; s.port.classList.add('rip'); clearTimeout(s.rip); s.rip = setTimeout(() => s.port.classList.remove('rip'), 1500); }).observe(i, { attributeFilter: ['src'] });
  i.addEventListener('load', () => { if (stops[now.i] === s) show(s, i === s.img); });
}

/* ---------- each frame ---------- */
let state = 'idle', raf = 0, last = 0, px = 0, py = 0, tx = 0, ty = 0, slow = 0, odd = 0, ready = false, since = 0, calm = false, ly = -1;
function frame(ms) {
  raf = 0; const dt = Math.min(.05, (ms - last) / 1000 || .016); if (calm && (odd ^= 1) && dt < .024 && scrollY === ly) { raf = requestAnimationFrame(frame); return; } last = ms;
  if (!still.matches) T += dt; const e = 1 - Math.exp(-dt * 3.2); px += (tx - px) * e; py += (ty - py) * e; H *= Math.exp(-dt * 3.4); if (now.W < 1) now.W = Math.min(1, now.W + dt / .95);
  const age = (ms - since) / 1000, y = Math.max(0, scrollY); ly = y;
  if (state === 'pull') { U = Math.pow(clamp(age / .95), 2.2); M = soft((age - .12) / .85); if (age > .97 && ready) begin(); } else if (state === 'back') { U = 0; M = 1 - soft((age - .15) / 1.5); if (age > 1.7) { state = 'idle'; ping.classList.add('on'); } } else if (state === 'idle') { U = 0; M = 0; }
  // where the drop is on its way
  let i = 0; while (i < stops.length - 1 && y > stops[i].b) i++; let a = stops[i], b = a, w = 0;
  if (y < a.a && i) { b = a; a = stops[i - 1]; w = soft((y - a.b) / (b.a - a.b), .14, .86); if (!a.film && a.docked) w = soft((y - a.b) / (b.a - a.b), .1, .8); }
  const q = 4 * w * (1 - w), ball = Math.min(vw, vh) * .115 + 26; let t = blend(rectOf(a, y), rectOf(b, y), w), t2 = blend(rectOf(a, y, true), rectOf(b, y, true), w);
  for (const r of [t, t2]) if (q > 0) { const g = Math.pow(q, .8); r.w = mix(r.w, ball * 2, g); r.h = mix(r.h, ball * 2, g); r.r = mix(r.r, ball, g); r.y = mix(r.y, clamp(r.y, vh * .24, vh * .76), Math.min(1, q * 1.6)); r.x += Math.sin(w * Math.PI) * vw * .05 * (i % 2 ? 1 : -1); }
  t2 = q > 0 ? blend(t2, t, soft(q, 0, .75)) : t2;
  const snap = still.matches || S.x === undefined || (a.film && w === 0 && state !== 'idle'); follow(S, t, dt, snap); follow(S2, t2, dt, snap);
  const here = w < .5 ? a : b, near = w < .5 ? 1 - soft(w, .02, .36) : soft(w, .64, .98), k = stops.indexOf(here);
  if (k !== now.i) { now.i = k; now.b = now.a = now.f = null; now.W = 1; if (here.img) show(here, false); for (const n of [k - 1, k, k + 1, k + 2]) { const s = stops[n]; if (s) for (const g of [s.img, s.over]) if (g) g.loading = 'eager'; } stops.forEach((s, n) => s.el.classList.toggle('in', n === k)); }
  now.I += ((now.b ? near : 0) - now.I) * (1 - Math.exp(-dt * 9)); if (still.matches) now.I = now.b ? near : 0; if (near < .02) now.I = Math.min(now.I, .02);
  const off = Math.abs(S.x - t.x) + Math.abs(S.y - t.y) + Math.abs(S.w - t.w) + Math.abs(S.h - t.h), on = near > .93 && off < 7 ? k : -1;
  if (on !== now.at) { now.at = on; stops.forEach((s, n) => s.el.classList.toggle('on', n === on)); label(on); }
  if (on >= 0) place(on, t);
  if (u) {
    const L = here.film ? 1 - M : clamp((here.docked ? .9 : 0) + (1 - near) * 1.15 + (here.el.dataset.wet || 0) * near) * (still.matches ? 0 : 1), two = Math.abs(S.x - S2.x) + Math.abs(S.y - S2.y) > 3 ? 1 : 0;
    const G = a.tint.map((v, n) => mix(v, b.tint[n], w)); if (here.film) { G[0] = mix(G[0], .080, M); G[1] = mix(G[1], .066, M); G[2] = mix(G[2], .050, M); }
    gl.uniform2f(u.R, cv.width, cv.height); gl.uniform2f(u.P, px, -py); gl.uniform2f(u.V, S.vx || 0, S.vy || 0); gl.uniform1f(u.K, 1 / dpr); gl.uniform1f(u.T, T); gl.uniform1f(u.M, here.film ? M : 0); gl.uniform1f(u.U, state === 'pull' ? U : 0); gl.uniform1f(u.H, H); gl.uniform1f(u.L, L);
    gl.uniform4f(u.A, S.x, S.y, Math.max(8, S.w), Math.max(8, S.h)); gl.uniform1f(u.Ar, clamp(S.r, 2, Math.min(S.w, S.h) / 2)); gl.uniform4f(u.B, S2.x, S2.y, Math.max(8, S2.w), Math.max(8, S2.h)); gl.uniform1f(u.Br, clamp(S2.r, 2, Math.min(S2.w, S2.h) / 2)); gl.uniform1f(u.Two, two); gl.uniform3f(u.G, ...G);
    now.D = (now.D || 1) + ((a.film ? mix(1, .5, w) : b.film ? 1 : .5) - (now.D || 1)) * .2; const z = here.bezel ? Math.min(S.w, S.h) * .034 : 0; gl.uniform1f(u.D, now.D); gl.uniform1f(u.Z, z);
    const p = now.b; gl.uniform1f(u.I, p ? now.I : 0); gl.uniform1f(u.W, now.a ? now.W : 1);
    if (p) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, p.t); gl.uniform4f(u.t1, ...cover(p, S.w, S.h, here.pos, z)); const o = now.a || p; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.t); gl.uniform4f(u.t0, ...cover(o, S.w, S.h, here.pos, z)); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, (now.f || p).t); gl.uniform1f(u.F, now.f ? +fade.value / 100 : 0); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  calm = off < .6 && q === 0 && now.W >= 1 && H < .01 && (state === 'idle') && !a.film;
  // a slow graphics chip gets fewer pixels rather than fewer frames
  if (dt > .027 && !calm) { if (++slow > 26 && dpr > .6) { dpr = Math.max(.6, dpr * .82); slow = 0; size(); } } else slow = Math.max(0, slow - 1);
  if (!document.hidden && !(state === 'film' && y < 2) && !(still.matches && calm)) raf = raf || requestAnimationFrame(frame);
}
const once = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
const fade = $('#fade') || { value: 0, addEventListener() {} }; fade.addEventListener('input', once);

/* ---------- the note that names the next stop ---------- */
function label(i) {
  const n = stops[i + 1], s = stops[i]; guide.classList.toggle('on', i > 0); if (i <= 0) return;
  guide.classList.toggle('up', !n); guide.classList.toggle('dock', !!s.docked); guide.href = '#' + (n || stops[0]).id; guide.querySelector('span').textContent = n ? n.name : 'Aki Cam';
}
function place(i, r) {
  const s = stops[i]; if (i <= 0) return; let x = r.x, y = r.y + r.h / 2, left = false; if (i === stops.length - 1) guide.classList.toggle('on', ly < s.a + 40);
  if (s.docked) { x = r.x - r.w / 2 - 12; y = r.y; } else if (s.full || s.rect2 || i === stops.length - 1) { x = vw / 2; y = vh - (vw < 700 ? 34 : 44); } else if (s.shift) { x = vw / 2; y += 40; } else if (vw < 900 && r.w > vw * .7) { x = r.x - r.w / 2 + 18; left = true; }
  guide.style.transform = `translate(${x.toFixed(1)}px,${Math.min(y, vh - 28).toFixed(1)}px) translate(${s.docked ? '-100%' : left ? '0' : '-50%'},-50%)`;
}
function go(s) { scrollTo({ top: Math.ceil(s.docked ? s.top - 90 : s.a + (s.free ? 0 : 2)), behavior: still.matches ? 'auto' : 'smooth' }); history.replaceState(null, '', s.film ? location.pathname + location.search : '#' + s.id); }
document.addEventListener('click', (e) => { const l = e.target.closest('a[href^="#"]'); if (!l) return; const s = stops.find((s) => '#' + s.id === l.getAttribute('href')); if (s) { e.preventDefault(); go(s); if (l !== guide) { const h = $('h1,h2', s.el); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } } } });

/* ---------- the film ---------- */
function fetchFilm() { const src = base + 'assets/film/' + (tall ? 'aki-cam-tall.mp4' : 'aki-cam-wide.mp4'); if (film.dataset.now !== src) { film.dataset.now = src; ready = false; film.src = src; film.preload = 'auto'; film.load(); } }
film.addEventListener('canplay', () => { ready = true; }); film.addEventListener('error', () => { if (state !== 'idle') rest(); }); film.addEventListener('ended', rest);
function start() {
  if (state !== 'idle') return; ping.classList.remove('on'); box.classList.add('busy'); fetchFilm();
  // some phones only let a video play from inside the tap: play now, unseen, and hold it at its first frame
  const p = film.play(); if (p) p.then(() => { if (state === 'pull') { film.pause(); film.currentTime = 0; } }).catch(() => {});
  if (scrollY > 2) scrollTo({ top: 0, behavior: 'smooth' }); state = 'pull'; since = performance.now(); H = 1; if (still.matches || !u) since -= 2000; once();
}
function begin() { state = 'film'; box.classList.add('playing'); film.currentTime = 0; const p = film.play(); if (p) p.catch(() => { film.controls = true; }); }
function rest() { film.pause(); box.classList.remove('playing', 'busy'); state = 'back'; since = performance.now(); M = 1; if (still.matches) since -= 2000; box.classList.add('seen'); once(); }
box.addEventListener('click', (e) => { if (e.target.closest('.down')) return; if (state === 'idle') start(); else if (state === 'film') rest(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && state === 'film') rest(); });
ping.addEventListener('pointerenter', () => { if (!navigator.connection?.saveData) fetchFilm(); }, { once: true });

/* ---------- pictures that change by themselves, and the row the drop rolls under ---------- */
const reel = $('[data-reel]'); if (reel && !still.matches) { const list = reel.dataset.reel.split(' ').map((s) => (/^\//.test(s) ? s : base + s)), sec = reel.closest('[data-stop]'); let n = 0; setInterval(() => { if (sec.classList.contains('on') && !document.hidden) { const i = new Image(); i.onload = () => { reel.src = list[n]; }; n = (n + 1) % list.length; i.src = list[n]; } }, 4600); }
const roll = stops.find((s) => s.el.dataset.roll); if (roll) { const rail = $('.rail', roll.el), track = $('.track', roll.el); roll.shift = () => { const m = rail.scrollWidth - rail.clientWidth; return m > 0 ? (rail.scrollLeft / m - .5) * (track.clientWidth - (roll.rect ? roll.rect.w : 0)) : 0; }; rail.addEventListener('scroll', once, { passive: true }); }

addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { tx = (e.clientX / innerWidth - .5) * 2; ty = -(e.clientY / innerHeight - .5) * 2; } }, { passive: true });
addEventListener('scroll', () => { top.classList.toggle('away', scrollY < vh * .5); top.classList.toggle('solid', scrollY > (stops[1] ? stops[1].b + 60 : 0)); if (state === 'film' && scrollY > vh * .6) rest(); calm = false; once(); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (state === 'film') document.hidden ? film.pause() : film.play().catch(() => {}); once(); });
let wait = 0, lw = 0, lh = 0; const again = () => { clearTimeout(wait); wait = setTimeout(() => { if (root.clientWidth !== lw || Math.abs(box.clientHeight - lh) > 2 || document.body.scrollHeight !== lb) { fit(); } }, 130); };
let lb = 0; function fit() { measure(); lw = vw; lh = vh; lb = document.body.scrollHeight; calm = false; once(); }
addEventListener('resize', again); new ResizeObserver(again).observe(document.body); if (document.fonts) document.fonts.ready.then(fit);

dpr = Math.min(devicePixelRatio || 1, touch ? 1.6 : 1.25); fit(); top.classList.toggle('away', scrollY < vh * .5);
const h = stops.find((s) => '#' + s.id === location.hash); if (h && !h.film) requestAnimationFrame(() => scrollTo({ top: h.docked ? h.top - 90 : h.a + 2, behavior: 'instant' }));
box.classList.add('live'); setTimeout(() => { if (state === 'idle') ping.classList.add('on'); }, 1300); setTimeout(() => box.classList.add('seen'), 7000);
})();
