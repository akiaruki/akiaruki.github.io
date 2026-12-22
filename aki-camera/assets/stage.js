// Aki Cam: the page's 3D stage. One fixed canvas behind the content, one scene, one phone.
// The phone docks on the still posters in the page ("slots"), flies between neighboring slots as you scroll and turns
// its back to change screens; photo cards hang in depth around it; the Astro section has a star field that turns
// around a pole and draws star trails. Shaders here do geometry, masks, transitions and stars only: photographs
// are shown as they are. Three.js r170 (vendored, MIT).
import * as THREE from './vendor/three.module.min.js';

const SCREENS = [
  { src: 'assets/img/s3-winter-720.webp', tag: 'Looks', name: 'Winter 雪明り Yukiakari' },
  { src: 'assets/img/s3-astro-sky-720.webp', tag: 'Astro', name: 'Sky guide and Tonight card' },
  { src: 'assets/img/s3-camcorder-aug96-720.webp', tag: 'Camcorder', name: 'Handy ’96' },
  { src: 'assets/img/s3-kogane-yasaka-720.webp', tag: 'Looks', name: 'アキ 黄金 Kogane' },
];
const ROOT = document.documentElement.dataset.base || '';
SCREENS.forEach((s, i) => { s.src = ROOT + s.src; if (window.AKI_PAGE) [s.tag, s.name] = window.AKI_PAGE.stage[i]; });
const CARD_PHOTOS = ['x-meguro', 'x-reel76', 'x-chalk', 'x-widedv03', 'x-teriha', 'x-fuyubare'];
// x, y, z in phone-widths around the phone, per slot that carries cards
const CARD_LAYOUT = {
  hero: [[-1.32, 0.62, -0.9], [1.34, -0.42, -0.8], [2.3, 0.72, -2.0], [-2.25, -0.55, -2.1], [1.22, 1.5, -1.7], [-1.15, -1.55, -1.5]],
  get: [[-1.3, 0.34, -0.8], [1.3, 0.26, -0.8], [2.5, 0.5, -1.7], [-2.5, 0.56, -1.7], [3.75, 0.3, -2.6], [-3.75, 0.36, -2.6]],
};
const PW = 1, PH = 2.118, SW = 0.948, SH = SW * 2622 / 1206, R = 0.158;
const FOV = 26, DIST = 9, TAU = Math.PI * 2;

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeIO = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

function roundedShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

const VERT = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const SDF = 'float rr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}';
// The phone's screen: a rounded mask, a slanted wipe between two screens with an amber edge, and a faint sheen.
const SCREEN_FRAG = `
uniform sampler2D tA,tB;uniform float uMix;uniform vec2 uSize,uTilt;uniform float uR;varying vec2 vUv;
${SDF}
void main(){
  vec2 p=(vUv-.5)*uSize;float d=rr(p,uSize*.5,uR);float aa=fwidth(d);float a=1.-smoothstep(-aa,aa,d);
  float x=vUv.x+(vUv.y-.5)*.16;float e=uMix*1.36-.18;
  float m=smoothstep(e-.012,e+.012,x);
  vec3 c=mix(texture2D(tB,vUv).rgb,texture2D(tA,vUv).rgb,m);
  float wip=step(.002,uMix)*step(uMix,.998);
  float line=(1.-smoothstep(0.,.007,abs(x-e)))*wip;
  float halo=(1.-smoothstep(0.,.09,abs(x-e)))*wip;
  c+=vec3(.92,.55,.07)*line+vec3(.92,.55,.07)*halo*.08;
  float g=vUv.x*.8+vUv.y*.6+uTilt.x*1.6-uTilt.y*.6;
  c+=vec3(1.)*smoothstep(.55,.9,g)*(1.-smoothstep(.9,1.25,g))*.03;
  gl_FragColor=vec4(c,a);
  #include <colorspace_fragment>
}`;
// A photo card: a rounded mask and an opacity. The photograph itself is untouched.
const CARD_FRAG = `
uniform sampler2D tA;uniform float uFade;uniform vec2 uSize;uniform float uR;varying vec2 vUv;
${SDF}
void main(){
  vec2 p=(vUv-.5)*uSize;float d=rr(p,uSize*.5,uR);float aa=fwidth(d);float a=1.-smoothstep(-aa,aa,d);
  gl_FragColor=vec4(texture2D(tA,vUv).rgb,a*uFade);
  #include <colorspace_fragment>
}`;
// Stars live in polar coordinates around a pole, in CSS pixels from the canvas center, and never leave the Astro section.
const STAR_COMMON = `
uniform vec2 uRes,uPole,uPtr;uniform vec3 uQuiet;uniform float uUnit,uSpin,uPar,uDpr;
float quiet(float x){return mix(1.,uQuiet.z,smoothstep(uQuiet.x,uQuiet.y,x));}
vec4 place(float r,float th,float depth){
  vec2 p=uPole+r*uUnit*vec2(cos(th),sin(th));
  p+=(uPtr*22.+vec2(0.,uPar))*(.25+depth);
  return vec4(p/(uRes*.5),0.,1.);
}`;
const CLIP = `
uniform vec2 uClip;uniform float uDpr2;
float clipA(){float y=gl_FragCoord.y/uDpr2;return smoothstep(uClip.x,uClip.x+120.,y)*(1.-smoothstep(uClip.y-120.,uClip.y,y));}`;
const STAR_VERT = `
attribute vec4 aStar;attribute vec2 aTw;uniform float uTime,uAlpha;varying float vA;varying float vTint;
${STAR_COMMON}
void main(){
  gl_Position=place(aStar.x,aStar.y+uSpin,aStar.z);
  gl_PointSize=aStar.w*uDpr;
  float tw=.62+.38*sin(uTime*(.5+aTw.x*1.3)+aTw.x*40.);
  vA=uAlpha*tw*mix(.45,1.,aStar.z)*quiet(gl_Position.x);vTint=aTw.y;
}`;
const STAR_FRAG = `
varying float vA;varying float vTint;
${CLIP}
void main(){
  float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.08,d);
  vec3 c=mix(vec3(1.),vTint<.5?vec3(.73,.69,1.):vec3(1.,.9,.74),step(.72,fract(vTint*7.))*.8);
  gl_FragColor=vec4(c,a*vA*clipA());
}`;
const TRAIL_VERT = `
attribute vec4 aStar;attribute float aT;uniform float uTrail,uAlpha;varying float vA;
${STAR_COMMON}
void main(){
  gl_Position=place(aStar.x,aStar.y+uSpin-aT*uTrail,aStar.z);
  vA=uAlpha*(1.-aT)*(1.-aT)*aStar.w*smoothstep(0.,.04,uTrail)*quiet(gl_Position.x);
}`;
const TRAIL_FRAG = `
varying float vA;
${CLIP}
void main(){gl_FragColor=vec4(.82,.8,1.,vA*clipA());}`;

export function initStage({ canvas, root, slots }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return Promise.resolve(false); }
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const lowMem = (navigator.deviceMemory || 8) <= 4;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.z = DIST;

  // Soft studio environment for the metal: generated, no image download.
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 16, 12), new THREE.MeshBasicMaterial({ color: 0x050506, side: THREE.BackSide })));
  const panel = (w, h, x, y, z, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  panel(14, 5, 0, 11, 4, 0xffffff); panel(5, 16, -12, 2, 5, 0xd0d0d6); panel(4, 14, 12, 0, 6, 0xa0a0a8); panel(10, 3, 0, -10, 6, 0x2a2a2e);
  panel(9, 9, 0, 6, -12, 0x8c8c94); panel(4, 12, -11, 0, -8, 0x55555c);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(env, 0.04).texture;
  pmrem.dispose();

  // ---------- the phone ----------
  const rig = new THREE.Group(); scene.add(rig);
  const phone = new THREE.Group(); rig.add(phone);
  const D = 0.074, BV = 0.018, zf = D / 2 + BV;
  const bodyGeo = new THREE.ExtrudeGeometry(roundedShape(PW - BV * 2, PH - BV * 2, R - BV), { depth: D, bevelEnabled: true, bevelSize: BV, bevelThickness: BV, bevelSegments: 5, curveSegments: 20 });
  bodyGeo.translate(0, 0, -D / 2);
  const metal = new THREE.MeshStandardMaterial({ color: 0x8d8d92, metalness: 1, roughness: 0.28, envMap, envMapIntensity: 1.5 });
  phone.add(new THREE.Mesh(bodyGeo, metal));
  const faceGeo = new THREE.ShapeGeometry(roundedShape(PW - 0.012, PH - 0.012, R - 0.006), 20);
  const glass = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ color: 0x030304 }));
  glass.position.z = zf + 0.0006; phone.add(glass);
  for (const [x, y, h] of [[PW / 2 + 0.004, 0.34, 0.26], [-PW / 2 - 0.004, 0.52, 0.15], [-PW / 2 - 0.004, 0.32, 0.15]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.02, h, 0.036), metal); b.position.set(x, y, 0); phone.add(b);
  }
  // the back: frosted glass, a camera plateau and three lenses, seen while the phone turns between sections
  const back = new THREE.Group(); back.rotation.y = Math.PI; back.position.z = -zf; phone.add(back);
  const backMat = new THREE.MeshStandardMaterial({ color: 0x1d1d20, metalness: 0.55, roughness: 0.5, envMap, envMapIntensity: 0.9 });
  const backGlass = new THREE.Mesh(faceGeo, backMat); backGlass.position.z = 0.0006; back.add(backGlass);
  const plateauMat = new THREE.MeshStandardMaterial({ color: 0x242428, metalness: 0.7, roughness: 0.36, envMap, envMapIntensity: 1.1 });
  const plateau = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedShape(0.44, 0.46, 0.11), { depth: 0.014, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 14 }), plateauMat);
  plateau.position.set(-0.22, PH / 2 - 0.29, 0.001); back.add(plateau);
  const ringGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.03, 40); ringGeo.rotateX(Math.PI / 2);
  const lensGeo = new THREE.CircleGeometry(0.07, 40), irisGeo = new THREE.CircleGeometry(0.034, 32);
  const lensMat = new THREE.MeshStandardMaterial({ color: 0x050507, metalness: 0.9, roughness: 0.12, envMap, envMapIntensity: 1.6 });
  const irisMat = new THREE.MeshBasicMaterial({ color: 0x0d0f16 });
  for (const [x, y] of [[-0.33, PH / 2 - 0.17], [-0.33, PH / 2 - 0.40], [-0.12, PH / 2 - 0.285]]) {
    const ring = new THREE.Mesh(ringGeo, metal); ring.position.set(x, y, 0.034); back.add(ring);
    const lens = new THREE.Mesh(lensGeo, lensMat); lens.position.set(x, y, 0.0495); back.add(lens);
    const iris = new THREE.Mesh(irisGeo, irisMat); iris.position.set(x, y, 0.0498); back.add(iris);
  }
  const flash = new THREE.Mesh(new THREE.CircleGeometry(0.026, 24), new THREE.MeshBasicMaterial({ color: 0x6d6a60 }));
  flash.position.set(-0.115, PH / 2 - 0.14, 0.024); back.add(flash);

  const loader = new THREE.TextureLoader();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const load = (src) => new Promise((res, rej) => loader.load(src, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, maxAniso); res(t); }, undefined, rej));
  const blank = new THREE.DataTexture(new Uint8Array([4, 4, 5, 255]), 1, 1); blank.needsUpdate = true;

  const screenMat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: SCREEN_FRAG, transparent: true,
    uniforms: { tA: { value: blank }, tB: { value: blank }, uMix: { value: 0 }, uSize: { value: new THREE.Vector2(SW, SH) }, uR: { value: R - 0.028 }, uTilt: { value: new THREE.Vector2() } },
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), screenMat);
  screen.position.z = zf + 0.0014; phone.add(screen);

  // a faint halo so the phone separates from the black
  const hc = document.createElement('canvas'); hc.width = hc.height = 128;
  const hx = hc.getContext('2d'); const gr = hx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(.5, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  hx.fillStyle = gr; hx.fillRect(0, 0, 128, 128);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(hc), transparent: true, opacity: 0, depthWrite: false }));
  halo.position.z = -0.6; halo.renderOrder = -2; rig.add(halo);

  // ---------- photo cards ----------
  const cardRig = new THREE.Group(); scene.add(cardRig);
  const cards = [];
  const CW = 0.86, CH = CW * 4 / 3;
  const cardGeo = new THREE.PlaneGeometry(CW, CH);
  CARD_PHOTOS.forEach((name, i) => {
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: CARD_FRAG, transparent: true, depthWrite: false,
      uniforms: { tA: { value: blank }, uFade: { value: 0 }, uSize: { value: new THREE.Vector2(CW, CH) }, uR: { value: 0.06 } } });
    const m = new THREE.Mesh(cardGeo, mat); m.renderOrder = -1; m.visible = false; cardRig.add(m);
    const c = { m, mat, i, ready: 0, fade: 0 }; cards.push(c);
    load(`${ROOT}assets/img/${name}-420.webp`).then((t) => { mat.uniforms.tA.value = t; c.ready = 1; wake(); }).catch(() => {});
  });

  // ---------- stars ----------
  const starSlot = slots.find((s) => s.stars && s.section);
  let stars = null, trails = null;
  const starU = {
    uRes: { value: new THREE.Vector2(1, 1) }, uQuiet: { value: new THREE.Vector3(-0.1, 0.12, 0.42) }, uPole: { value: new THREE.Vector2() }, uPtr: { value: new THREE.Vector2() }, uUnit: { value: 1 },
    uSpin: { value: 0 }, uPar: { value: 0 }, uDpr: { value: 1 }, uDpr2: { value: 1 }, uTime: { value: 0 }, uAlpha: { value: 0 }, uTrail: { value: 0 }, uClip: { value: new THREE.Vector2() },
  };
  if (starSlot) {
    const N = small || lowMem ? 4200 : 9000, M = small ? 44 : 80, SEG = 12;
    let seed = 20261214; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const aStar = new Float32Array(N * 4), aTw = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) {
      const bright = i < M ? 1 : Math.pow(rnd(), 5);
      aStar[i * 4] = (i < M ? 0.12 + rnd() * 0.75 : Math.sqrt(rnd()) * 1.3);       // radius, in units of the longer canvas side
      aStar[i * 4 + 1] = rnd() * TAU;
      aStar[i * 4 + 2] = i < M ? 0.7 + rnd() * 0.3 : 0.15 + 0.85 * Math.max(bright, rnd() * 0.6);   // depth: parallax and brightness
      aStar[i * 4 + 3] = i < M ? 2.4 + rnd() * 1.2 : 1.1 + bright * 2.2 + rnd() * 0.5;           // size in CSS px
      aTw[i * 2] = rnd(); aTw[i * 2 + 1] = rnd();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    g.setAttribute('aStar', new THREE.BufferAttribute(aStar, 4)); g.setAttribute('aTw', new THREE.BufferAttribute(aTw, 2));
    stars = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: STAR_VERT, fragmentShader: STAR_FRAG, uniforms: starU, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
    stars.frustumCulled = false; stars.renderOrder = -6; scene.add(stars);
    const tStar = new Float32Array(M * SEG * 2 * 4), tT = new Float32Array(M * SEG * 2);
    for (let i = 0, o = 0; i < M; i++) for (let s = 0; s < SEG; s++) for (let e = 0; e < 2; e++, o++) {
      tStar[o * 4] = aStar[i * 4]; tStar[o * 4 + 1] = aStar[i * 4 + 1]; tStar[o * 4 + 2] = aStar[i * 4 + 2]; tStar[o * 4 + 3] = 0.3 + rnd() * 0.04 + (aStar[i * 4 + 3] - 2.4) * 0.3;
      tT[o] = (s + e) / SEG;
    }
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(M * SEG * 2 * 3), 3));
    tg.setAttribute('aStar', new THREE.BufferAttribute(tStar, 4)); tg.setAttribute('aT', new THREE.BufferAttribute(tT, 1));
    trails = new THREE.LineSegments(tg, new THREE.ShaderMaterial({ vertexShader: TRAIL_VERT, fragmentShader: TRAIL_FRAG, uniforms: starU, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
    trails.frustumCulled = false; trails.renderOrder = -5; scene.add(trails);
  }

  // ---------- layout ----------
  let W = 1, H = 1, VH = 1, k = 1, ratio = 1, dprCap = Math.min(window.devicePixelRatio || 1, 2), lite = false;
  function layout() {
    W = Math.max(1, canvas.clientWidth); H = Math.max(1, canvas.clientHeight);
    const budget = small ? 2.4e6 : 3.6e6;
    ratio = Math.min(dprCap, Math.sqrt(budget / (W * H)));
    renderer.setPixelRatio(ratio); renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    k = (2 * DIST * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / H;      // world units per CSS px at z=0
    starU.uRes.value.set(W, H); starU.uUnit.value = Math.max(W, H); starU.uDpr.value = ratio; starU.uDpr2.value = ratio;
    starU.uPole.value.set(W >= 900 ? -W * 0.2 : W * 0.3, H * 0.3);
    if (W >= 900) starU.uQuiet.value.set(-0.1, 0.12, 0.42); else starU.uQuiet.value.set(-3, -2, 0.62);     // phones: text runs the full width
    wake();
  }

  // ---------- state ----------
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  const t0 = performance.now();
  let intro = 0, running = false, shown = true, raf = 0, last = 0, lastInput = t0, skip = false;
  let owner = null, wipeT = -1, nextAt = 0, cardSlot = null, capDue = false;
  const texs = [];
  slots.forEach((s, i) => { s.i = i; s.cur = 0; s.sec = s.section || s.el.closest('section'); });

  function setCaption(s) {
    if (!s.caption) return;
    const sc = SCREENS[s.screens[s.cur]];
    s.caption.textContent = ''; const d = document.createElement('i'), b = document.createElement('b');
    b.textContent = sc.tag; s.caption.append(d, b, document.createTextNode(sc.name));
  }
  function measure() {
    VH = window.innerHeight;
    for (const s of slots) {
      const r = s.el.getBoundingClientRect();
      s.cx = r.left + r.width / 2; s.cy = r.top + r.height / 2; s.h = r.height; s.d = s.cy - VH / 2;
      s.seen = r.bottom > -H * 0.6 && r.top < H * 1.6;
      const q = s.sec.getBoundingClientRect();
      s.top = q.top; s.bottom = q.bottom; s.prog = clamp((VH - q.top) / (q.height + VH));
    }
  }
  const poseOf = (s) => ({ x: (s.cx - W / 2) * k, y: -(s.cy - H / 2) * k, sc: (s.h * k) / PH, yaw: s.yaw + s.sway * (s.prog - 0.5), pitch: s.pitch, roll: s.roll });

  let slowFrames = 0, frames = 0, wasEmpty = false;
  function frame(now) {
    raf = 0;
    if (!running || !shown) return;
    const idleNow = now - lastInput > 1600;
    if (idleNow && (skip = !skip)) { raf = requestAnimationFrame(frame); return; }      // nothing is being touched: half the frame rate
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    const t = (now - t0) / 1000;
    intro = Math.min(1, intro + dt / 1.5);
    const e0 = easeOut(intro);
    ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 4); ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 4);
    measure();

    // which slot holds the phone, and how far it has flown to the next one
    let a = slots[0], b = null, e = 0;
    if (a.d <= 0) {
      for (let i = slots.length - 1; i >= 0; i--) if (slots[i].d <= 0) { a = slots[i]; b = slots[i + 1] || null; break; }
      if (b) {
        const gap = b.d - a.d;
        if (gap > 2.6 * VH) { if (-a.d > b.d) a = b; b = null; }             // too far apart to fly: the phone leaves with one slot and arrives with the other
        else e = easeIO(clamp((-a.d / gap - 0.12) / 0.76));
      }
    }
    const pa = poseOf(a), pb = b ? poseOf(b) : pa;
    const arc = Math.sin(Math.PI * e);
    const sc = mix(pa.sc, pb.sc, e) * (1 - 0.16 * arc) * (0.92 + 0.08 * e0);
    const yaw = mix(pa.yaw, pb.yaw, e) - TAU * e + (1 - e0) * 0.55 + ptr.x * 0.2 + (lite ? 0 : Math.sin(t * .45) * .035);
    const pitch = mix(pa.pitch, pb.pitch, e) + arc * 0.22 + ptr.y * 0.1;
    const px = mix(pa.x, pb.x, e), py = mix(pa.y, pb.y, e) + (lite ? 0 : Math.sin(t * .7) * .018 * sc) - (1 - e0) * 0.12 * sc;
    rig.position.set(px, py, 0); rig.scale.setScalar(sc);
    phone.rotation.set(pitch, yaw, mix(pa.roll, pb.roll, e));
    screenMat.uniforms.uTilt.value.set(yaw, pitch);
    halo.material.opacity = 0.1 * e0 * (1 - arc);
    const reach = sc * PH * 0.75 / k;
    const phoneOn = (a.seen || (b && b.seen)) && (H / 2 - py / k) > -reach && (H / 2 - py / k) < H + reach;
    rig.visible = phoneOn;

    // the screen belongs to the nearer slot; it changes while the back is turned, and wipes while the phone rests
    const own = b && e >= 0.5 ? b : a;
    if (own !== owner) {
      owner = own; wipeT = -1; capDue = false; screenMat.uniforms.uMix.value = 0; nextAt = now + 3200;
      const tx = texs[own.screens[own.cur]] || texs[own.screens[0]] || blank;
      screenMat.uniforms.tA.value = tx; screenMat.uniforms.tB.value = tx; setCaption(own);
    } else if (screenMat.uniforms.tA.value === blank && texs[own.screens[own.cur]]) {
      screenMat.uniforms.tA.value = screenMat.uniforms.tB.value = texs[own.screens[own.cur]];
    }
    if (wipeT >= 0) {
      wipeT += dt / 1.15;
      screenMat.uniforms.uMix.value = easeIO(Math.min(1, wipeT));
      if (capDue && wipeT >= 0.5) { capDue = false; setCaption(own); }
      if (wipeT >= 1) { screenMat.uniforms.tA.value = screenMat.uniforms.tB.value; screenMat.uniforms.uMix.value = 0; wipeT = -1; nextAt = now + 3400; }
    } else if (!lite && phoneOn && arc < 0.01 && own.screens.length > 1 && now > nextAt) {
      const n = (own.cur + 1) % own.screens.length, tx = texs[own.screens[n]];
      if (tx) { own.cur = n; screenMat.uniforms.tB.value = tx; wipeT = 0; capDue = true; } else nextAt = now + 400;
    }

    // photo cards stay with the slot that carries them
    let cs = null;
    for (const s of slots) if (s.cards && (!cs || Math.abs(s.d) < Math.abs(cs.d))) cs = s;
    let cardsOn = false;
    if (cs) {
      if (cs !== cardSlot) { cardSlot = cs; cards.forEach((c) => { c.fade = 0; }); }
      const p = poseOf(cs), lay = CARD_LAYOUT[cs.cards], narrow = W < 700;
      const away = cs === a ? (b ? e : 0) : cs === b ? 1 - e : 1;                 // 0 while the phone is docked here
      const spread = (narrow ? 0.6 : 1) * (1 + away * 0.35);
      cardRig.position.set(p.x, p.y, 0); cardRig.scale.setScalar(p.sc * (0.92 + 0.08 * e0));
      // the hero's cards fade as the hero leaves, so they never sit behind the next section's text
      const want = cs.seen ? e0 * (1 - smooth(0.1, 0.75, away)) * (cs.cards === 'hero' ? 1 - smooth(0.56, 0.8, cs.prog) : 1) : 0;
      for (const c of cards) {
        const [x, y, z] = lay[c.i], depth = -z;
        c.fade += (want * c.ready - c.fade) * Math.min(1, dt * 3);
        c.mat.uniforms.uFade.value = c.fade * clamp(1.02 + z * 0.3, 0.2, 1);       // farther cards sit deeper in the dark
        c.m.position.set(x * spread - ptr.x * 0.05 * depth, y + (lite ? 0 : Math.sin(t * .5 + c.i * 1.7) * .03) + ptr.y * 0.03 * depth - (cs.prog - 0.5) * depth * 0.5 - away * depth * 0.25, z);
        c.m.rotation.set(0, -x * 0.13 + ptr.x * 0.05, x * 0.012);
        c.m.visible = c.fade > 0.004 && !(narrow && cs.cards === 'hero' && Math.abs(y) > 1.2);
        cardsOn = cardsOn || c.m.visible;
      }
    }

    // stars: clipped to the Astro section, turning around the pole; trails grow as the section passes
    let starsOn = false;
    if (stars) {
      const s = starSlot, on = s.bottom > 0 && s.top < H;
      const target = on ? e0 : 0;
      starU.uAlpha.value += (target - starU.uAlpha.value) * Math.min(1, dt * 2.5);
      starsOn = on && starU.uAlpha.value > 0.003;
      stars.visible = trails.visible = starsOn;
      if (starsOn) {
        starU.uTime.value = t; starU.uSpin.value = t * 0.006 + s.prog * 0.55;
        starU.uTrail.value = smooth(0.3, 0.74, s.prog) * 0.34;
        starU.uPar.value = -s.top * 0.14; starU.uPtr.value.set(-ptr.x, ptr.y);
        starU.uClip.value.set(H - s.bottom, H - s.top);
      }
    }

    const empty = !(phoneOn || cardsOn || starsOn);
    if (!(empty && wasEmpty)) renderer.render(scene, camera);
    wasEmpty = empty;

    // adapt to the device: lower the resolution first, then stop the idle motion
    if (!idleNow && !empty) { frames++; if (dt > 0.03) slowFrames++; }
    if (frames >= 80) {
      if (slowFrames > 44) { if (dprCap > 1) { dprCap = Math.max(1, dprCap * 0.75); layout(); } else if (!lite) { lite = true; if (stars) stars.geometry.setDrawRange(0, Math.floor(stars.geometry.attributes.aStar.count / 2)); } }
      frames = slowFrames = 0;
    }
    const busy = intro < 1 || wipeT >= 0 || Math.abs(ptr.tx - ptr.x) > .002 || Math.abs(ptr.ty - ptr.y) > .002 || (stars && Math.abs((starsOn ? 1 : 0) - starU.uAlpha.value) > .01 && starU.uAlpha.value > .003);
    if (!empty) { if (!lite || busy || now - lastInput < 300) raf = requestAnimationFrame(frame); }
    // otherwise the canvas is empty: sleep until the next scroll or resize
  }
  function wake() { lastInput = performance.now(); if (!raf && running && shown) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  // ---------- lifecycle ----------
  const fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (fine) window.addEventListener('pointermove', (ev) => { ptr.tx = (ev.clientX / window.innerWidth - .5) * 2; ptr.ty = (ev.clientY / window.innerHeight - .5) * 2; wake(); }, { passive: true });
  window.addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', () => { shown = !document.hidden; if (shown) wake(); });
  let rz = 0;
  new ResizeObserver(() => { cancelAnimationFrame(rz); rz = requestAnimationFrame(layout); }).observe(canvas);
  window.addEventListener('resize', wake, { passive: true });
  canvas.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); running = false; root.classList.remove('gl'); });
  canvas.addEventListener('webglcontextrestored', () => { running = true; root.classList.add('gl'); wake(); });

  const first = slots[0].screens[0];
  return load(SCREENS[first].src).then((tx) => {
    texs[first] = tx;
    layout(); running = true; renderer.compile(scene, camera);
    last = performance.now(); frame(last);
    root.classList.add('gl');
    // the other screens arrive one at a time, after the first frame is on screen
    let p = Promise.resolve();
    SCREENS.forEach((s, i) => { if (i !== first) p = p.then(() => load(s.src)).then((x) => { texs[i] = x; renderer.initTexture(x); wake(); }).catch(() => {}); });
    return true;
  });
}
