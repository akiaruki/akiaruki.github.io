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
// Two layers: the air (haze and dust, soft, drawn small) and the drop (drawn at the screen's full sharpness, only where
// it is). One picture, one place: nothing in the page fades over it.
const HEAD = `precision highp float;uniform vec2 R,P;uniform float K,T,M,U,D;uniform vec4 A;uniform vec3 G;uniform float Ch,Wv;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 dust(vec2 p){vec3 c=vec3(0.);if(D<.004)return c;vec2 C=R*K*.5,o0=A.xy*.12-C*.12;p=(p-C-o0)*2.;float r=length(p-(A.xy-C-o0)*2.*M);p*=1.+U*(1.6+900./(r+160.));
 for(int i=0;i<4;i++){float f=float(i),s=190.+f*f*70.+f*90.,a=T*(.005+.003*f)+f*1.7;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*(p+P*(18.+f*34.))+vec2(f*911.,T*(3.+f*3.));vec2 g=floor(q/s);float n=h1(g+f*37.);if(n<.50)continue;
  vec2 o=(vec2(h1(g+3.1),h1(g+7.7))-.5)*.56;float d=length(q-(g+.5+o)*s),w=2.2+n*1.8+f*f*2.6,b=2.6+f*f*3.4;float l=smoothstep(w+b,max(w-b,0.),d)/(1.+f*f*.55);l*=.80+.20*sin(T*(.35+n*.6)+n*40.);
  float v=h1(g+1.3);vec3 k=v<.5?mix(vec3(1.,.80,.56),vec3(1.,.95,.90),v*2.):mix(vec3(1.,.95,.96),vec3(.62,.76,1.),v*2.-1.);c+=k*l*(.16+.80*n*n*n);}
 return c*(1.+U*1.4)*D;}
// the opening: light rushes into the drop while it breathes in (Ch), and flies out of it after the burst (Wv, seconds)
vec3 rays(vec2 p){vec3 c=vec3(0.);if(Ch<.004&&Wv<0.)return c;vec2 q=p-A.xy;float r=length(q),an=atan(q.y,q.x)/6.2832+.5,far=length(R)*K*.62,r0=min(A.z,A.w)*.5;
 for(int i=0;i<3;i++){float f=float(i),n=46.+f*37.,k=an*n+f*.37,id=mod(floor(k),n),v=h1(vec2(id,f*17.+3.)),w=h1(vec2(id*1.7,f*9.+8.));if(v<.42)continue;float off=abs(fract(k)-.5)/n*6.2832*r,wd=.55+w*.9,hd,ln,a;
  if(Wv<0.){float t=clamp(Ch*1.55-w*.55,0.,1.);hd=mix(far*(.35+.6*v),r0*.96,t*t);ln=mix(6.,150.,t);a=sin(3.1416*t)*.55*step(r0,r);a*=smoothstep(hd-2.,hd,r)*smoothstep(hd+ln,hd,r);}
  else{float t=max(0.,Wv-.16*w);hd=r0*.7+far*1.5*(1.-exp(-t*(1.1+3.4*v*v)));ln=(26.+240.*v)*min(1.,t*7.)*exp(-t*1.6)+6.;a=smoothstep(0.,.05,t)*exp(-t*2.6)*(.12+.60*w*w);a*=smoothstep(hd,hd-3.,r)*smoothstep(hd-ln,hd,r)*step(r0*.9,r);}
  vec3 t=w<.5?mix(vec3(1.,.74,.46),vec3(1.,.95,.90),w*2.):mix(vec3(1.,.95,.96),vec3(.62,.74,1.),w*2.-1.);c+=t*a*smoothstep(wd+1.,wd-.4,off);}
 return c;}
vec3 room(vec2 p){vec2 q=(p-A.xy)*2.;float v=length(q/vec2(1900.,1400.));float n=mix(.5,.65*ns(q*vec2(.0009,.0014)+T*.02)+.35*ns(q*vec2(.0019,.0030)-T*.025),M);return vec3(.0032,.0032,.0038)+G*exp(-v*v*2.0)*(.62+1.2*n*n);}
float dither(){return (fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.*1.6;}`;
// while the drop bursts open the air lies above the film, and the wave opens a hole in it (Ho, its radius)
const AIR = HEAD + `uniform float Ho;void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)*K;float o=Ho>0.?smoothstep(Ho-1.5,Ho+1.5,length(p-A.xy)):1.;gl_FragColor=o>0.?vec4(room(p)+dust(p)+rays(p)+dither(),1.)*o:vec4(0.);}`;
const DROP = HEAD + `uniform float H,L,Ar,Br,I,W,F,S,Z,Y,N,VH,Rr,Bw,Fl,Ra,Rs,Fs;uniform vec4 tw;uniform vec2 Vc;uniform vec4 B,t0,t1;uniform vec2 V;uniform sampler2D X0,X1,X2;
float sm(float a,float b,float k){if(k<.5)return min(a,b);float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float rr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float shape(vec2 p){vec2 q=p-A.xy;float sp=length(V);if(sp>2.&&L>.01){vec2 a=V/sp,b=vec2(-a.y,a.x);float s=1.+min(sp*.00022,.26)*L;q=a*dot(q,a)/s+b*dot(q,b)*sqrt(s);}
 float d=rr(q,A.zw*.5,Ar);
 if(L>.004){float r=min(A.z,A.w)*.5*(1.+.016*sin(T*1.1)),w=r*.30;float a=length(q)-r*.80;
  a=sm(a,length(q-w*vec2(cos(T*.53),sin(T*.71)))-r*.72,r*.7);a=sm(a,length(q-w*vec2(cos(T*.47+2.3),sin(T*.39+1.7)))-r*.70,r*.7);a=sm(a,length(q-w*1.12*vec2(sin(T*.61+4.),cos(T*.44+.6)))-r*.58,r*.8);d=mix(d,a+r*.075,L);}
 if(S>.001)d=sm(d,rr(p-B.xy,B.zw*.5,Br),52.*S*(1.-Y));
 if(H>.004){float e=length(q);d+=H*9.*sin(e*.06-T*14.)*exp(-e/340.);}return d;}
vec3 pal(float t){return .5+.5*cos(6.2832*(t+vec3(0.,.33,.62)));}
vec3 world(vec2 p){return texture2D(X1,tw.zw+(p-Vc)*tw.xy).rgb;}
// the wave: a ring of thick glass that bends what is under it, the film inside, the dust outside, with its colors a little apart
vec4 wave(vec2 p){vec2 q=p-A.xy;float r=length(q);vec2 n=q/max(r,1.);vec3 add=vec3(1.,.80,.58)*Fl*(exp(-r*r/(Rr*Rr*.10+9000.))*.85+exp(-r*r/(Rr*Rr*.9+60000.))*.30);float x=(r-Rr)/Bw,a=0.;vec3 c=vec3(0.);
 if(abs(x)<1.){float h=1.-x*x,o=x*h*Bw*1.25;vec3 f;vec2 p1=p-n*o,p0=p-n*o*.90,p2=p-n*o*1.12;f=vec3(world(p0).r,world(p1).g,world(p2).b);float rr=length(p1-A.xy),in_=smoothstep(Rr+Bw*.10,Rr-Bw*.10,rr);
  c=mix(room(p1)*1.4+dust(p1)*1.3+rays(p1),f*(1.+.5*Rs),in_);float e=abs(x),l=dot(vec2(n.x,-n.y)*sign(x),normalize(vec2(-.5,.86))),an=atan(-n.y,n.x);
  c+=smoothstep(.90,.985,e)*(.10+.75*pow(max(l,0.),2.2)+.40*pow(max(-l,0.),3.))*Rs;c+=pal(an*.32+x*.42+T*.12)*pow(e,2.4)*(.16+.30*pow(abs(l),1.4))*Rs;c+=vec3(1.,.93,.85)*pow(max(0.,1.-abs(x+.28)*3.2),3.)*(.05+.22*max(l,0.))*Rs;
  a=smoothstep(1.,1.-2.5*K/Bw,e);if(x<0.)a=max(a,Fs);}
 else if(x<0.){a=Fs;c=world(p);}
 float y=(r-Rr*.72)/max(10.,Bw*.16);add+=pal(atan(-n.y,n.x)*.32+.3)*exp(-y*y)*.07*Rs;
 return vec4(c*a+add*(1.-a*.4),a);}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)*K;vec4 wv=vec4(0.);if(Rr>0.){wv=wave(p);if(Ra<=0.){gl_FragColor=vec4(wv.rgb+dither()*wv.a,wv.a);return;}}
 float d=shape(p),in_=smoothstep(.75*K,-.75*K,d);
 vec3 c=(.34*G+vec3(.040,.036,.032))*exp(-max(d,0.)/58.)*.40*(1.-smoothstep(90.,150.,d));if(in_<=0.){gl_FragColor=Rr>0.?wv:vec4(c,0.);return;}
 vec2 e=vec2(1.,0.);vec2 g=vec2(shape(p+e.xy)-shape(p-e.xy),shape(p+e.yx)-shape(p-e.yx));vec2 n=g/max(length(g),1e-4);bool sec=S>.001&&length(p-B.xy)<length(p-A.xy);vec2 m=sec?B.xy:A.xy;float mn=min(A.z,A.w);
 float E=mix(mix(mn*.31,42.,M),min(22.,mn*.31),Y),k=clamp(-d/E,0.,1.),h=1.-k,z=sqrt(max(0.,1.-h*h));vec3 b=vec3(0.);
 if(I<.997){vec2 q=m+(p-m)*.88-n*h*h*h*(38.+mn*.12)*(1.-.8*Y);if(Ch>.004){vec2 w=q-m;float t=Ch*Ch*4.6*exp(-dot(w,w)/(mn*mn*.10));q=m+mat2(cos(t),-sin(t),sin(t),cos(t))*w*(1.+Ch*.8);}b=room(q)*(1.25+Ch*2.)+dust(q)*mix(1.25,.4,Y)*(1.+Ch*2.2);}
 if(I>.003){vec2 q=(p-A.xy)-n*h*h*h*h*min(9.,mn*.03)*(Z>0.?.5:1.);vec2 rp=vec2(0.);float a=1.;
  if(W<1.){float dm=length(A.zw)*.62,fr=W*(dm+110.),x=length(p-A.xy);a=smoothstep(fr,fr-110.,x);rp=normalize(p-A.xy+1e-3)*sin((x-fr)*.055)*exp(-abs(x-fr)/58.)*11.*(1.-W);}
  vec3 im=texture2D(X1,t1.zw+(q+rp)*t1.xy).rgb;if(F>0.)im=mix(im,texture2D(X2,t1.zw+(q+rp)*t1.xy).rgb,F);if(a<1.)im=mix(texture2D(X0,t0.zw+(q+rp)*t0.xy).rgb,im,a);
  if(Z>0.)im*=smoothstep(.6*K,-.6*K,rr(p-A.xy,A.zw*.5-Z,max(2.,Ar-Z)));if(N>0.){float y=p.y/VH;im*=1.-N*(.58*(1.-smoothstep(0.,.46,y))+.80*smoothstep(.52,.96,y));}b=mix(b,im*(1.-.10*h*h),I);}
 vec2 u=vec2(n.x,-n.y);float l=dot(u,normalize(vec2(-.5,.86))),line=smoothstep(-2.4,-.4,d),rim=smoothstep(-E*.42,0.,d);float an=atan(m.y-p.y,p.x-m.x);vec3 ir=pal(an*(.16+.16*Ch)+.12*sin(T*.3)+h*.35+T*.02+Ch*Ch*1.5);float cl=(1.-M)*(1.-.80*Y);
 b+=(.026*(.7+.6*h)+S*.016)*(1.-I);b+=line*(.16+.95*pow(max(l,0.),2.6)+.62*pow(max(-l,0.),4.))*mix(1.,.62,Y);b+=rim*rim*(.20*pow(max(l,0.),2.)+.13*pow(max(-l,0.),2.5))*mix(1.,.42,Y);
 b+=ir*cl*(rim*rim*rim*.26+h*h*h*.10)*(.35+.65*pow(abs(l),1.5))*(1.+Ch*2.4);if(Ch>.004){float c0=length(p-m)/mn;b+=(vec3(1.,.82,.62)*exp(-c0*c0*26.)*Ch*Ch*.95+ir*exp(-c0*c0*7.)*Ch*.12);}
 if(L>.01){vec3 v=reflect(vec3(0.,0.,-1.),vec3(u*h,z));b+=smoothstep(.50,.62,v.y)*smoothstep(.93,.80,v.y)*smoothstep(.62,.30,abs(v.x+.24))*.15*L*(1.-M);b+=smoothstep(-.55,-.80,v.y)*smoothstep(-.98,-.86,v.y)*smoothstep(.55,.1,abs(v.x-.2))*.06*L*(1.-M)*vec3(.8,.9,1.);}
 vec4 o=vec4(mix(c,b+dither(),in_),in_);if(Rr>0.)o=mix(wv,o+vec4(wv.rgb*.5,0.),Ra*in_);gl_FragColor=o;}`;
const layer = (canvas, frag, alpha) => {
  const o = { alpha, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }, gl = canvas.getContext('webgl2', o) || canvas.getContext('webgl', o); if (!gl) return null;
  const p = gl.createProgram();
  for (const [t, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, frag]]) { const sh = gl.createShader(t); gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(p, sh); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getShaderInfoLog(gl.getAttachedShaders(p)[1])); return null; }
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const at = {}, u = (n) => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n))), set = (v) => { for (const n in v) { const x = v[n], l = u(n); if (!l) continue; if (typeof x === 'number') gl.uniform1f(l, x); else gl['uniform' + x.length + 'f'](l, ...x); } };
  return { gl, set, u, canvas, two: 'WebGL2RenderingContext' in window && gl instanceof WebGL2RenderingContext };
};
const glass = layer(cv, DROP, true), air = glass && layer($('#air'), AIR, true), gl = glass && glass.gl, u = !!(glass && air);
if (u) { gl.uniform1i(glass.u('X0'), 0); gl.uniform1i(glass.u('X1'), 1); gl.uniform1i(glass.u('X2'), 2); }
root.classList.add(u ? 'glass' : 'flat');
const pics = new Map();                               // address -> texture; the last two dozen are kept
async function picture(img) {
  if (!img || !u) return null; const src = img.currentSrc || img.src; if (!src) return null;
  if (pics.has(src)) { const p = pics.get(src); pics.delete(src); pics.set(src, p); return p; }
  if (!img.complete || !img.naturalWidth) await new Promise((ok, no) => { img.addEventListener('load', ok, { once: true }); img.addEventListener('error', no, { once: true }); });
  await (img.decode ? img.decode().catch(() => {}) : 0); if (pics.has(src)) return pics.get(src);
  const bit = window.createImageBitmap ? await createImageBitmap(img).catch(() => null) : null; if (pics.has(src)) return pics.get(src);
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, bit || img); if (bit) bit.close();
  if (glass.two) { gl.generateMipmap(gl.TEXTURE_2D); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, glass.two ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  const p = { t, w: img.naturalWidth, h: img.naturalHeight }; pics.set(src, p);
  if (pics.size > 26) for (const [k, old] of pics) if (old !== now.a && old !== now.b && old !== now.f && old !== first && !stops.some((s) => s.tex === old)) { gl.deleteTexture(old.t); pics.delete(k); break; }
  return p;
}
const cover = (p, w, h, pos, z = 0) => { w -= 2 * z; h -= 2 * z; const s = Math.max(w / p.w, h / p.h), sx = 1 / (s * p.w), sy = 1 / (s * p.h); return [sx, sy, .5, clamp(pos, h * sy / 2, 1 - h * sy / 2)]; };

/* ---------- the stops ---------- */
const stops = $$('[data-stop]').map((el) => ({ el, id: el.id, name: el.dataset.stop, pin: $('.pin', el), port: $('.port', el), port2: $('.port2', el), img: $('.port img.still', el), over: $('.port img.fade-layer', el), film: el === box,
  dock: 'dock' in el.dataset, full: !!$('.port.full', el), pos: +(el.dataset.pos || .5), bezel: 'bezel' in el.dataset, shade: +(el.dataset.shade || 1), tint: (el.dataset.tint || '.030,.028,.036').split(',').map(Number), shift: null }));
const LENS = 272, UP = 0;                              // the film's own lens: its size, and how far it stands above the middle
let vw = 0, vh = 0, ch = 0, unit = 1, tall = false, big = 170, dpr = 1, want = 1, M = 0, U = 0, H = 0, T = 40;
const rel = (e, p) => { const a = e.getBoundingClientRect(), b = p.getBoundingClientRect(); return { x: a.left + a.width / 2, y: a.top - b.top + a.height / 2, w: a.width, h: a.height, r: Math.min(parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0, a.width / 2, a.height / 2) }; };
function measure() {
  vw = root.clientWidth; vh = box.clientHeight; ch = cv.clientHeight || vh; tall = vh > vw * 1.15;
  const [fw, fh] = tall ? [2440, 5286] : [3840, 1646]; unit = Math.max(vw / fw, vh / fh); big = (tall ? 470 : 340) * unit;
  box.style.setProperty('--r', big.toFixed(1) + 'px'); box.style.setProperty('--up', (UP * unit).toFixed(1) + 'px');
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
}
function size() { dpr = want; const fit = (c, g, k) => { const a = Math.round(vw * k), b = Math.round(ch * k); if (c.width !== a || c.height !== b) { c.width = a; c.height = b; g.viewport(0, 0, a, b); } }; if (u) { fit(cv, gl, dpr); fit(air.canvas, air.gl, 1); } }
const DOCK = () => { const r = vw < 700 ? 25 : 30; return { x: vw - r - (vw < 700 ? 18 : 30), y: vh - r - (vw < 700 ? 20 : 30), w: r * 2, h: r * 2, r }; };
function rectOf(s, y, second) {
  if (s.film) { const c = { x: vw / 2, y: vh / 2 - UP * unit - y, w: big * 2, h: big * 2, r: big }, f = LENS * unit; c.x = mix(c.x + px * 13 * unit * 2, vw / 2, MV); c.y = mix(c.y - py * 13 * unit * 2, vh / 2 - UP * unit - y, MV); c.w = c.h = mix(c.w, f * 2, MV) * (1 - SQ); c.r = c.w / 2; return c; }
  if (s.docked) return DOCK();
  const t = s.free ? s.top - y : y < s.a ? s.a - y : y > s.b ? s.b - y : 0;
  if (s.full) return { x: vw / 2, y: ch / 2 + t, w: vw + 90, h: ch + 90, r: 45 };
  const r = second && s.rect2 ? s.rect2 : s.rect, o = s.shift ? s.shift() : 0; return { x: r.x + o, y: r.y + t, w: r.w, h: r.h, r: r.r };
}
const drop = ['x', 'y', 'w', 'h', 'r'], S = {}, S2 = {}, now = { i: -1, a: null, b: null, f: null, W: 1, at: -1 };
const blend = (a, b, w) => { const o = {}; for (const k of drop) o[k] = mix(a[k], b[k], w); return o; };
function follow(q, t, dt, snap) { for (const k of drop) { if (q[k] === undefined || snap) { q[k] = t[k]; q['v' + k] = 0; continue; } const f = 26, n = Math.max(1, Math.ceil(dt / .006)), h = dt / n; for (let i = 0; i < n; i++) { q['v' + k] += (f * f * (t[k] - q[k]) - 2 * f * q['v' + k]) * h; q[k] += q['v' + k] * h; } } }
// every stop's picture is ready before the drop gets there
async function prepare(s) { if (!s || !s.img || !u) return; s.img.loading = 'eager'; const p = await picture(s.img).catch(() => null), f = s.over ? await picture(s.over).catch(() => null) : null; if (p) { if (s.tex && s.tex !== p && stops[now.i] === s && !still.matches) { now.a = s.tex; now.W = 0; } s.tex = p; s.fad = f; once(); } }
for (const s of stops) for (const i of [s.img, s.over]) if (i && u) i.addEventListener('load', () => { if (s.tex) prepare(s); });

/* ---------- each frame ---------- */
let BW = .1, FS = 0, CH = 0, WV = -1, R0 = 0, FL = 0, RA = 1, RS = 0, MV = 0, SQ = 0, first = null, let_at = 0, state = 'idle', raf = 0, last = 0, px = 0, py = 0, tx = 0, ty = 0, slow = 0, odd = 0, ready = false, since = 0, ly = -1;
const six = (x, a, b) => { x = clamp((x - a) / (b - a)); return x * x * x * (x * (x * 6 - 15) + 10); };
const say = (s, a, b) => { if (s.va !== a) { s.va = a; s.el.style.setProperty('--a', a.toFixed(3)); s.el.classList.toggle('gone', a <= .001); } if (s.vb !== b) { s.vb = b; s.el.style.setProperty('--b', b.toFixed(3)); } };
function frame(ms) {
  raf = 0; const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms; if (want !== dpr) size();
  if (!still.matches) T += dt; const e = 1 - Math.exp(-dt * 3.2); px += (tx - px) * e; py += (ty - py) * e; H *= Math.exp(-dt * 3.4); if (now.W < 1) now.W = Math.min(1, now.W + dt / 1.05);
  const age = (ms - since) / 1000, y = Math.max(0, scrollY); ly = y;
  if (state === 'pull') breathe(age); else if (state === 'open') burst((ms - let_at) / 1000, y); else if (state === 'back') fold(age, y); else if (state === 'idle') { U = M = MV = CH = SQ = FL = RS = R0 = FS = 0; WV = -1; RA = 1; }
  // Where the drop is on its way. Everything follows from the scroll alone: the picture lets go, the frame closes to a
  // drop, the drop travels, opens, and the next picture fills it.
  let i = 0; while (i < stops.length - 1 && y > stops[i].b) i++; let a = stops[i], b = a, w = 0;
  if (y < a.a && i) { b = a; a = stops[i - 1]; w = clamp((y - a.b) / (b.a - a.b)); }
  const go = six(w, .12, .78), shut = six(w, .03, .40) * (1 - six(w, .47, .93)), ball = Math.min(vw, vh) * .105 + 26, C = blend(rectOf(a, y), rectOf(b, y), go), C2 = blend(rectOf(a, y, true), rectOf(b, y, true), go);
  for (const r of [C, C2]) if (shut > 0) { r.w = mix(r.w, ball * 2, shut); r.h = mix(r.h, ball * 2, shut); r.r = mix(r.r, ball, shut); r.y = mix(r.y, clamp(r.y, vh * .26, vh * .74), shut); }
  const t = C, t2 = shut > 0 ? blend(C2, C, six(shut, 0, .8)) : C2, snap = still.matches || S.x === undefined || (a.film && w === 0 && state !== 'idle'); follow(S, t, dt, snap); follow(S2, t2, dt, snap);
  const here = w < .5 ? a : b, k = stops.indexOf(here), near = w < .5 ? 1 - six(w, .02, .29) : six(w, .60, .92);
  if (k !== now.i) { now.i = k; now.a = null; now.W = 1; for (const n of [k, k + 1, k - 1, k + 2]) prepare(stops[n]); }
  now.b = here.tex || null; now.f = here.fad || null;
  // the words of the two stops in play come and go with the scroll
  for (const s of stops) { const f = s === a && s === b ? 1 : s === a ? 1 - six(w, .02, .34) : s === b ? six(w, .50, .90) : 0; say(s, s.free || s.dock || s.film ? 1 : f, s === a && s === b ? 1 : s === a ? 1 - six(w, 0, .07) : s === b ? six(w, .93, 1) : 0); }
  const off = Math.abs(S.x - t.x) + Math.abs(S.y - t.y) + Math.abs(S.w - t.w) + Math.abs(S.h - t.h), on = (w < .02 || w > .98) && off < 6 ? k : -1;
  if (on !== now.at) { now.at = on; stops.forEach((s, n) => s.el.classList.toggle('on', n === on)); label(on); }
  if (on >= 0) place(on, t);
  if (u) {
    const L = here.film ? 1 - M : Math.max(here.docked ? .9 : 0, six(shut, .82, 1), (here.el.dataset.wet || 0) * near) * (still.matches ? 0 : 1), sep = Math.hypot(S.x - S2.x, S.y - S2.y), two = soft(sep, 4, 190);
    const gg = six(w, .2, .8), G = a.tint.map((v, n) => mix(v, b.tint[n], gg)); if (here.film) { G[0] = mix(G[0], .080, M); G[1] = mix(G[1], .066, M); G[2] = mix(G[2], .050, M); }
    const den = (s) => (s.film ? 1 : .26), z = here.bezel ? Math.min(S.w, S.h) * .034 : 0, I = now.b ? near : 0, mn = Math.min(S.w, S.h), open = clamp(1 - shut);
    const all = { Ho: here.film ? R0 : 0, Ch: CH, Wv: WV, K: 1, R: [air.canvas.width, air.canvas.height], P: [px, -py], T, M: here.film ? M : 0, U: here.film ? U : 0, D: mix(den(a), den(b), gg), A: [S.x, S.y, Math.max(8, S.w), Math.max(8, S.h)], G };
    if (!(here.full && near > .999 && off < 2)) { air.set(all); air.gl.drawArrays(air.gl.TRIANGLES, 0, 3); }
    glass.set(Object.assign(all, { K: 1 / dpr, R: [cv.width, cv.height], V: [S.vx || 0, S.vy || 0], H, L, Ar: clamp(S.r, 2, mn / 2), B: [S2.x, S2.y, Math.max(8, S2.w), Math.max(8, S2.h)], Br: clamp(S2.r, 2, Math.min(S2.w, S2.h) / 2), S: two, Z: z, I, W: now.a ? now.W : 1, N: here.full ? near * here.shade : 0, VH: vh, Rr: here.film ? R0 : 0, Bw: Math.max(16, Math.min(vw, vh) * BW), Fl: FL, Ra: RA, Rs: RS, Fs: FS, Vc: [vw / 2, vh / 2 - y], tw: first ? cover(first, vw, vh, .5) : [0, 0, .5, .5], Y: here.film ? 0 : here.docked || here.el.dataset.wet ? 0 : open }));
    const p = now.b; if (here.film && R0 > 0 && first) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, first.t); }
    if (p) { const o = (now.a && now.W < 1 && now.a) || p; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, p.t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.t); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, (now.f || p).t); glass.set({ t1: cover(p, S.w, S.h, here.pos, z), t0: cover(o, S.w, S.h, here.pos, z), F: now.f ? +fade.value / 100 : 0 }); }
    // only the rectangle around the drop is drawn
    gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); const g = here.film && R0 > 0 ? 9999 : 156, x0 = Math.min(S.x - S.w / 2, S2.x - S2.w / 2) - g, x1 = Math.max(S.x + S.w / 2, S2.x + S2.w / 2) + g, y0 = Math.min(S.y - S.h / 2, S2.y - S2.h / 2) - g, y1 = Math.max(S.y + S.h / 2, S2.y + S2.h / 2) + g;
    const X = clamp(Math.floor(x0 * dpr), 0, cv.width), Q = clamp(Math.floor(cv.height - y1 * dpr), 0, cv.height), Wd = clamp(Math.ceil(x1 * dpr), 0, cv.width) - X, Hd = clamp(Math.ceil(cv.height - y0 * dpr), 0, cv.height) - Q;
    if (Wd > 0 && Hd > 0) { gl.enable(gl.SCISSOR_TEST); gl.scissor(X, Q, Wd, Hd); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  }
  // a slow graphics chip gets fewer pixels rather than fewer frames; the change waits for the next drawing
  if (dt > .024) { if (++slow > 40 && want > 1) { want = Math.max(1, want * .8); slow = -60; } } else slow = Math.max(slow < 0 ? slow + 1 : 0, slow - 1);
  if (!document.hidden && !(state === 'film' && y < 2) && !(still.matches && off < .5 && now.W >= 1)) raf = raf || requestAnimationFrame(frame);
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
  if (s.docked) { x = r.x - r.w / 2 - 12; y = r.y; } else if (s.full || s.rect2 || i === stops.length - 1) { x = vw / 2; y = vh - (vw < 700 ? 34 : 44); } else if (s.shift) { x = vw / 2; y += 38; } else if (vw < 900 && r.w > vw * .7) { x = r.x - r.w / 2 + 18; left = true; }
  guide.style.transform = `translate(${x.toFixed(1)}px,${Math.min(y, vh - 28).toFixed(1)}px) translate(${s.docked ? '-100%' : left ? '0' : '-50%'},-50%)`;
}
function go(s) { scrollTo({ top: Math.ceil(s.docked ? s.top - 90 : s.a + (s.free ? 0 : 2)), behavior: still.matches ? 'auto' : 'smooth' }); history.replaceState(null, '', s.film ? location.pathname + location.search : '#' + s.id); }
document.addEventListener('click', (e) => { const l = e.target.closest('a[href^="#"]'); if (!l) return; const s = stops.find((s) => '#' + s.id === l.getAttribute('href')); if (s) { e.preventDefault(); go(s); if (l !== guide) { const h = $('h1,h2', s.el); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } } } });

/* ---------- the film ---------- */
// The film comes in pieces of one second: a server that has to look for a large file first sends nothing of it for half
// a minute, a small one is there at once. The first pieces are fetched while the drop floats, the rest with the click.
const PIECES = 28, KIND = 'video/mp4; codecs="avc1.64002a"'; let job = null;
function fetchFilm(all) {
  const kind = tall ? 'tall' : 'wide', gone = job && job.fed > 1 && (!film.buffered.length || film.buffered.start(0) > .1);
  if (film.dataset.now !== kind || gone) {
    film.dataset.now = kind; ready = false; const MS = window.ManagedMediaSource || window.MediaSource, j = job = { fed: 0, go: null, whole: null }; j.whole = new Promise((ok) => { j.go = ok; });
    const single = () => { if (job !== j) return; job = null; film.src = base + 'assets/film/aki-cam-' + kind + '.mp4'; film.preload = 'auto'; film.load(); if (state === 'pull') { const p = film.play(); if (p) p.catch(() => {}); } };
    if (!MS || !MS.isTypeSupported(KIND)) single(); else pieces(j, kind, new MS()).catch(single);
    if (u) { const i = new Image(); i.onload = () => picture(i).then((p) => { first = p; }).catch(() => {}); i.src = base + 'assets/film/open-' + kind + '.webp'; }
  }
  if (all && job) job.go();
}
async function pieces(j, kind, ms) {
  film.disableRemotePlayback = true; film.src = URL.createObjectURL(ms); film.preload = 'auto'; await new Promise((ok) => ms.addEventListener('sourceopen', ok, { once: true })); URL.revokeObjectURL(film.src);
  const sb = ms.addSourceBuffer(KIND), got = [], name = (i) => (i ? String(i - 1).padStart(2, '0') + '.m4s' : 'init.mp4');
  const load = async (i) => { for (let t = 0; ; t++) { try { const r = await fetch(base + 'assets/film/' + kind + '/' + name(i)); if (!r.ok) throw new Error(r.status); return await r.arrayBuffer(); } catch (e) { if (t > 2) throw e; await new Promise((ok) => setTimeout(ok, 400 * (t + 1))); } } };
  const ask = (i) => { if (i <= PIECES && !got[i]) { got[i] = load(i); got[i].catch(() => {}); } }; for (let i = 0; i < 3; i++) ask(i);
  for (let i = 0; i <= PIECES; i++) {
    if (i > 2) { await j.whole; for (let k = i; k < i + 5; k++) ask(k); } const part = await got[i]; if (job !== j) return; got[i] = 1;
    for (;;) { try { sb.appendBuffer(part); break; } catch (e) { if (e.name !== 'QuotaExceededError') throw e; if (film.currentTime > 4 && !sb.updating) { sb.remove(0, film.currentTime - 3); await new Promise((ok) => sb.addEventListener('updateend', ok, { once: true })); } else await new Promise((ok) => setTimeout(ok, 500)); } }
    await new Promise((ok) => sb.addEventListener('updateend', ok, { once: true })); j.fed = i;
  }
  if (ms.readyState === 'open') ms.endOfStream();
}
film.addEventListener('canplay', () => { ready = true; if (state === 'pull') once(); }); film.addEventListener('error', () => { if (!film.getAttribute('src')) return; if (state === 'pull') give_up(); else { film.dataset.now = ''; job = null; if (state !== 'idle') rest(); } }); film.addEventListener('ended', rest);
function start() {
  if (state !== 'idle') return; ping.classList.remove('on'); box.classList.add('busy'); fetchFilm(true);
  // some phones only let a video play from inside the tap: play now, unseen, and hold it at its first frame
  const p = film.play(); if (p) p.then(() => { if (state === 'pull') { film.pause(); film.currentTime = 0; } }).catch(() => {});
  if (scrollY > 2) scrollTo({ top: 0, behavior: 'smooth' }); state = 'pull'; since = performance.now(); H = 1; if (still.matches || !u) since -= 2000; else { root.classList.add('opening'); box.classList.add('playing'); } once();
}
// 1 · The drop breathes in: it draws together, its colors run, the dust and the light rush into it. It holds its breath
//     until the film is ready, so waiting looks like part of the show.
function give_up() { state = 'back'; since = performance.now() - 960; R0 = 0; box.classList.remove('playing', 'busy'); root.classList.remove('opening'); film.pause(); film.dataset.now = ''; job = null; once(); }
function breathe(age) {
  if (age > 12 && !ready) { give_up(); return; }
  const plain = still.matches || !u; if (plain) { if (ready) begin(); return; }
  const k = clamp(age / .52), hold = age > .52 ? Math.sin((age - .52) * 9) * .012 : 0; CH = soft(k); U = .55 * Math.pow(k, 1.7) + Math.max(0, age - .52) * .05; MV = soft(age, .02, .50); SQ = .30 * Math.pow(soft(k), 1.25) + hold - .05 * Math.sin(Math.min(1, age / .16) * 3.1416) * (age < .16 ? 1 : 0);
  if (age > .54 && ready && scrollY < 3) open(); else if (age > .54 && ready && scrollY >= 3 && age > 1.6) { CH = SQ = 0; begin(); }
}
// 2 · It lets go: a wave of glass runs over the screen, and the film's world stands behind it. The film's own lens is
//     where the drop was, at the same size, so the drop has only shed its skin.
const reach = (y) => Math.hypot(vw / 2, Math.max(vh / 2 - UP * unit, vh / 2 + UP * unit)) + Math.min(vw, vh) * .26;
function open() { state = 'open'; let_at = performance.now(); if (film.currentTime > .05) film.currentTime = 0; const p = film.play(); if (p) p.catch(() => { film.controls = true; }); }
function burst(t, y) {
  const lens = LENS * unit, d = 1.12, k = clamp(t / d), e = (1 - Math.exp(-3.1 * k)) / (1 - Math.exp(-3.1)); WV = t; CH = Math.max(0, 1 - t / .10); MV = 1; M = soft(t, 0, .14); U = .55 * Math.exp(-t * 16) - .055 * soft(t, 0, .5);
  SQ = .30 * Math.exp(-t * 15) * Math.cos(t * 21); R0 = mix(lens * .98, reach(y), e); BW = mix(.045, .185, soft(k, 0, .5)); RS = 1 - .55 * soft(k, .35, 1); FL = Math.exp(-t * 5.2) * soft(t, -.03, .07); RA = 1 - soft(t, .03, .14); FS = first && film.readyState > 2 ? 1 - soft(t, .16, .34) : 1;
  if (k >= 1) begin();
}
function begin() { const run = state === 'open'; state = 'film'; root.classList.remove('opening'); R0 = FL = RS = CH = SQ = U = FS = 0; WV = -1; RA = 1; M = MV = 1; box.classList.add('playing'); if (!run) { film.currentTime = 0; const p = film.play(); if (p) p.catch(() => { film.controls = true; }); } if (scrollY > vh * .6) rest(); }
// 3 · And back: the wave returns, the film folds into the drop.
function fold(age, y) {
  const lens = LENS * unit, d = .95; WV = -1; CH = 0; U = 0; FL = 0;
  if (R0 > 0 || age < d) { const k = clamp(age / d), e = k * k * (3 - 2 * k); R0 = mix(reach(y), lens * .9, Math.pow(e, .8)); RS = .55 + .45 * k; BW = mix(.165, .05, soft(k, .4, 1)); RA = soft(k, .80, 1); M = MV = 1; SQ = 0; if (k >= 1) { R0 = 0; RA = 1; RS = 0; box.classList.remove('playing'); setTimeout(() => { if (state === 'back' || state === 'idle') root.classList.remove('opening'); }, 90); H = .8; } return; }
  const q = age - d; M = MV = 1 - soft(q, 0, .9); SQ = .10 * Math.exp(-q * 5) * Math.sin(q * 13); if (q > 1.1) { state = 'idle'; ping.classList.add('on'); }
}
function rest() {
  film.pause(); box.classList.remove('busy'); state = 'back'; since = performance.now(); M = MV = 1; box.classList.add('seen');
  if (still.matches || !u || scrollY > 3) { since -= still.matches || !u ? 4000 : 960; R0 = 0; box.classList.remove('playing'); root.classList.remove('opening'); } else { root.classList.add('opening'); R0 = 1; }
  once();
}
box.addEventListener('click', (e) => { if (e.target.closest('.down')) return; if (state === 'idle') start(); else if (state === 'film') rest(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && state === 'film') rest(); });
ping.addEventListener('pointerenter', () => { if (!navigator.connection?.saveData) fetchFilm(true); }, { once: true });

/* ---------- pictures that change by themselves, and the row the drop rolls under ---------- */
const reel = $('[data-reel]'); if (reel && !still.matches) { const list = reel.dataset.reel.split(' ').map((s) => (/^\//.test(s) ? s : base + s)), sec = reel.closest('[data-stop]'); let n = 0; setInterval(() => { if (sec.classList.contains('on') && !document.hidden) { const i = new Image(); i.onload = () => { reel.src = list[n]; }; n = (n + 1) % list.length; i.src = list[n]; } }, 4600); }
const roll = stops.find((s) => s.el.dataset.roll); if (roll) {
  const rail = $('.rail', roll.el), track = $('.track', roll.el), figs = $$('figure', rail), span = () => rail.scrollWidth - rail.clientWidth, bar = document.createElement('input');
  roll.shift = () => { const m = span(); return m > 0 ? (rail.scrollLeft / m - .5) * (track.clientWidth - (roll.rect ? roll.rect.w : 0)) : 0; };
  // the drop is the handle of a real slider: mouse, finger and arrow keys
  bar.type = 'range'; bar.min = 0; bar.max = 1000; bar.step = 1; bar.className = 'roller'; bar.setAttribute('aria-label', rail.getAttribute('aria-label')); track.append(bar);
  const mid = (f) => f.offsetLeft + f.offsetWidth / 2 - rail.clientWidth / 2, close = () => figs.reduce((a, f) => (Math.abs(mid(f) - rail.scrollLeft) < Math.abs(mid(a) - rail.scrollLeft) ? f : a), figs[0]);
  let held = 0, back = 0; const free = () => { clearTimeout(back); rail.classList.add('held'); };
  const land = (f) => { const x = Math.max(0, Math.min(span(), mid(f))); rail.scrollTo({ left: x, behavior: still.matches ? 'auto' : 'smooth' }); clearTimeout(back); back = setTimeout(() => { if (!held) rail.classList.remove('held'); }, 620); };
  const tell = () => { if (held !== 1) bar.value = Math.round(rail.scrollLeft / Math.max(1, span()) * 1000); const c = $('figcaption', close()); if (c) bar.setAttribute('aria-valuetext', [...c.childNodes].map((n) => n.textContent.trim()).filter(Boolean).join(', ')); once(); };
  rail.addEventListener('scroll', tell, { passive: true });
  bar.addEventListener('pointerdown', () => { held = 1; free(); }); bar.addEventListener('input', () => { free(); rail.scrollLeft = bar.value / 1000 * span(); once(); });
  const drop1 = () => { if (held === 1) { held = 0; land(close()); } }; for (const e of ['pointerup', 'pointercancel', 'change']) bar.addEventListener(e, drop1);
  bar.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); free(); land(figs[Math.max(0, Math.min(figs.length - 1, figs.indexOf(close()) + d))]); });
  // with a mouse the photographs themselves can be pulled, or clicked to bring one to the middle
  let x0 = 0, l0 = 0, moved = 0, vx = 0, px0 = 0, t0 = 0;
  rail.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; held = 2; x0 = px0 = e.clientX; l0 = rail.scrollLeft; moved = 0; vx = 0; t0 = e.timeStamp; free(); rail.setPointerCapture(e.pointerId); });
  rail.addEventListener('pointermove', (e) => { if (held !== 2) return; const dt = Math.max(1, e.timeStamp - t0); vx = vx * .7 + (px0 - e.clientX) / dt * .3; px0 = e.clientX; t0 = e.timeStamp; moved = Math.max(moved, Math.abs(e.clientX - x0)); rail.scrollLeft = l0 + x0 - e.clientX; });
  const let_go = (e) => { if (held !== 2) return; held = 0; if (moved < 6) { const f = figs.find((f) => { const r = f.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right; }); land(f || close()); } else { const x = rail.scrollLeft + vx * 190; land(figs.reduce((a, f) => (Math.abs(mid(f) - x) < Math.abs(mid(a) - x) ? f : a), figs[0])); } };
  rail.addEventListener('pointerup', let_go); rail.addEventListener('pointercancel', let_go); rail.addEventListener('dragstart', (e) => e.preventDefault()); tell();
}

addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { tx = (e.clientX / innerWidth - .5) * 2; ty = -(e.clientY / innerHeight - .5) * 2; } }, { passive: true });
addEventListener('scroll', () => { top.classList.toggle('away', scrollY < vh * .5); top.classList.toggle('solid', scrollY > (stops[1] ? stops[1].b + 60 : 0)); if (state === 'film' && scrollY > vh * .6) rest(); once(); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (state === 'film') document.hidden ? film.pause() : film.play().catch(() => {}); once(); });
let wait = 0, lw = 0, lh = 0; const again = () => { clearTimeout(wait); wait = setTimeout(() => { if (root.clientWidth !== lw || Math.abs(box.clientHeight - lh) > 2 || document.body.scrollHeight !== lb) { fit(); } }, 130); };
document.addEventListener('aki-shape', () => { measure(); once(); });
let lb = 0; function fit() { measure(); if (u) size(); lw = vw; lh = vh; lb = document.body.scrollHeight; once(); }
addEventListener('resize', again); new ResizeObserver(again).observe(document.body); if (document.fonts) document.fonts.ready.then(fit);

want = Math.min(devicePixelRatio || 1, touch ? 2.5 : 2); fit(); size(); top.classList.toggle('away', scrollY < vh * .5);
const h = stops.find((s) => '#' + s.id === location.hash); if (h && !h.film) requestAnimationFrame(() => scrollTo({ top: h.docked ? h.top - 90 : h.a + 2, behavior: 'instant' }));
// the pictures are fetched and handed over one by one while nothing moves, so no flight has to wait for one
if (u && !navigator.connection?.saveData) (async () => { await new Promise((ok) => setTimeout(ok, 1600)); for (const s of stops) { if (!s.img || s.tex) continue; await new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 900 }) : setTimeout(ok, 160))); await prepare(s); } })();
// The first time a browser draws a new kind of element it has to prepare for it, and that can hold a frame. So every
// stop is drawn once, unseen, while the screen is still black; then the drop comes up.
const settled = (least, most) => new Promise((ok) => { const t0 = performance.now(); let l = t0, calm = 0, over = 0; const end = () => { if (!over) { over = 1; ok(); } }; setTimeout(end, most); const f = (n) => { calm = n - l < 26 ? calm + 1 : 0; l = n; if (n - t0 > least && calm > 7) end(); else if (!over) requestAnimationFrame(f); }; requestAnimationFrame(f); });
async function warm() {
  const w = document.createElement('div'), icon = $('.brand img').src; w.className = 'warm'; w.inert = true; w.setAttribute('aria-hidden', 'true'); document.body.append(w);
  for (const s of stops) { if (!s.pin) continue; const c = s.el.cloneNode(true); c.removeAttribute('data-stop'); c.removeAttribute('style'); c.classList.add('on');
    for (const x of $$('source', c)) x.remove(); for (const i of $$('img', c)) { i.removeAttribute('srcset'); i.loading = 'eager'; i.decoding = 'sync'; i.src = icon; } for (const x of $$('.vhs', c)) x.classList.add('run'); for (const x of $$('.pro-card', c)) x.classList.add('live'); for (const x of $$('canvas', c)) { const g = x.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, 60); g.lineTo(40, 9); g.lineTo(90, 70); g.fill(); }
    $$('figure', c).forEach((x, n) => { x.style.transform = `perspective(1300px) translate3d(0,-9px,-40px) rotateY(${n * 7 - 13}deg)`; x.style.opacity = n % 2 ? '.8' : '1'; const k = $('figcaption', x); if (k) k.style.opacity = n % 2 ? '.4' : '1'; }); w.append(c); await new Promise((ok) => { requestAnimationFrame(ok); setTimeout(ok, 120); }); }
  if (u && first) { R0 = 200; RS = FL = 1; WV = .3; CH = .5; RA = .5; FS = .5; const keep = state; state = 'warm'; for (let n = 0; n < 3; n++) { once(); await new Promise((ok) => { requestAnimationFrame(() => requestAnimationFrame(ok)); setTimeout(ok, 160); }); } state = keep; once(); }
  await settled(260, 2400); w.remove();
}
const rise = () => { if (!navigator.connection?.saveData && scrollY < vh) setTimeout(fetchFilm, 700); root.classList.add('up'); box.classList.add('live'); setTimeout(() => { if (state === 'idle') ping.classList.add('on'); }, 1100); setTimeout(() => box.classList.add('seen'), 7000); };
if (u) { const i = new Image(); i.onload = () => picture(i).then((p) => { first = first || p; }).catch(() => {}); i.src = base + 'assets/film/' + (tall ? 'open-tall.webp' : 'open-wide.webp'); }
if (u && scrollY < 4 && !h) (document.fonts ? Promise.race([document.fonts.ready, new Promise((ok) => setTimeout(ok, 700))]) : Promise.resolve()).then(warm).catch(() => {}).then(rise); else rise();
})();
