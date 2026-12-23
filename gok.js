// Hangi anime: canlı gökyüzü (WebGL), havada süzülen ışıklar ve cevap anındaki kesme efekti.
(function (root) {
const FS = `precision highp float;uniform vec2 r;uniform float t,g,k,m;uniform vec3 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float b(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float star(vec2 p,float s,float c){vec2 q=p*s,i=floor(q),f=fract(q)-.5;float a=h(i);if(a<c)return 0.;vec2 o=vec2(h(i+3.),h(i+7.))-.5;float d=length(f-o*.6),w=(a-c)/(1.-c);return (1.-smoothstep(0.,.10+.10*w,d))*(.35+.65*w)*(.72+.28*sin(t*(.6+2.*w)+a*90.));}
void main(){vec2 u=gl_FragCoord.xy/r,p=(gl_FragCoord.xy-.5*r)/r.y;float y=u.y,asp=r.x/r.y;
 vec3 nt=mix(mix(vec3(.36,.38,.66),vec3(.13,.20,.46),smoothstep(0.,.42,y)),vec3(.035,.055,.16),smoothstep(.3,1.,y));
 nt+=vec3(.62,.30,.40)*exp(-y*6.5)*.55;
 vec2 q=mat2(.86,.5,-.5,.86)*p;float bd=exp(-pow((q.y-.06)*3.4,2.)),nb=b(q*vec2(2.6,4.)+4.);
 nt+=(vec3(.28,.34,.64)*nb+vec3(.50,.32,.54)*nb*nb*nb)*bd*.50;
 nt+=vec3(.86,.92,1.)*(star(p,46.,.90)+star(p+5.,92.,.87)*.7+star(q+9.,170.,.80-.22*bd)*.45)*smoothstep(.12,.5,y)*(1.-.55*o.z);
 vec2 v=p-o.xy,dr=normalize(vec2(1.,.62)),dn=vec2(-dr.y,dr.x);float a=dot(v,dr),e=dot(v,dn);
 if(a>0.){nt+=vec3(.62,.80,1.)*exp(-abs(e)/(.0022+a*.055))*exp(-a*(3.4-1.4*k))*(.62+.9*k);nt+=vec3(.95,.62,.86)*exp(-abs(e+a*.16)/(.002+a*.032))*exp(-a*4.4)*(.34+.5*k);}
 nt+=vec3(.8,.92,1.)*min(1.6,.00016*(1.+2.*k)/(dot(v,v)+.00006));
 float au=exp(-pow((y-.5-.07*sin(p.x*5.+t*1.5)-.03*sin(p.x*13.-t*2.3))*7.,2.));nt+=vec3(.22,.62,.78)*au*m*(.35+.3*n(vec2(p.x*24.,t)));
 vec3 dt=mix(mix(vec3(.90,.94,.96),vec3(.60,.79,.93),smoothstep(0.,.5,y)),vec3(.42,.65,.88),smoothstep(.35,1.,y));
 dt=mix(dt,vec3(.80,.96,.98),au*m*.7);
 vec3 c=mix(nt,dt,g);
 vec2 cp=vec2(p.x*1.55+t*.010,p.y*2.7);float wr=b(cp*1.3+t*.006),f=b(cp+wr*.55);
 float th=.80-(.50-y)*.95-.16*abs(p.x)/max(asp,.6),de=smoothstep(th,th+.20,f+.18);
 float lt=clamp((f-b(cp+vec2(.10,.17)+wr*.55))*3.6+.48,0.,1.);
 vec3 cn=mix(vec3(.085,.115,.28),vec3(.42,.47,.80),lt)+vec3(.60,.30,.36)*exp(-y*5.5)*.42*lt,cd=mix(vec3(.66,.77,.88),vec3(1.),smoothstep(.1,.8,lt));
 c=mix(c,mix(cn,cd,g),de*mix(.90,.96,g));
 c+=(h(gl_FragCoord.xy+t)-.5)/160.;gl_FragColor=vec4(c,1.);}`;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function start(sky, air) {
  const g = sky.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }), S = { day: 0, dayTo: 0, k: 0, mic: 0, micTo: 0, cut: 0, yan: 0, yanTo: 0 };
  let U = null;
  if (g) {
    const sh = (T, s) => { const x = g.createShader(T); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(x)); return x; };
    const P = g.createProgram(); g.attachShader(P, sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); g.attachShader(P, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(P);
    if (g.getProgramParameter(P, g.LINK_STATUS)) { g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const l = g.getAttribLocation(P, 'a'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0); U = Object.fromEntries(['r', 't', 'g', 'k', 'm', 'o'].map((n) => [n, g.getUniformLocation(P, n)])); }
  }
  if (!U) sky.style.display = 'none';
  const c = air.getContext('2d'); let W = 0, H = 0, D = 1, bits = [], lines = [], now = 3, last = 0, seen = true;
  function size() {
    W = air.clientWidth; H = air.clientHeight; D = Math.min(2, devicePixelRatio || 1); if (!W || !H) return;
    const q = Math.min(1, Math.sqrt(520000 / (W * H))); sky.width = W * q; sky.height = H * q; if (U) g.viewport(0, 0, sky.width, sky.height); air.width = W * D; air.height = H * D;
    bits = Array.from({ length: Math.round(16 + W / 45) }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, s: i % 3 ? .8 + Math.random() * 1.5 : 3 + Math.random() * 3.5, v: 5 + Math.random() * 12, p: Math.random() * 6.3, petal: i % 3 === 0 }));
    draw(now);
  }
  function draw(t) {
    if (!W || !H) return;
    if (U) { g.uniform2f(U.r, sky.width, sky.height); g.uniform1f(U.t, t); g.uniform1f(U.g, S.day); g.uniform1f(U.k, S.k); g.uniform1f(U.m, S.mic);
      const q = S.yan, ax = Math.min(.2, W / H * .24), bx = (W / 2 - Math.min(90, Math.max(26, W * .05))) / H, by = .5 - (W < 700 ? 72 : 100) / H;   // sonuç gelince kuyruklu yıldız yazıdan uzağa, sağ üste kayar
      g.uniform3f(U.o, ax + (bx - ax) * q, .2 + (by - .2) * q, q); g.drawArrays(g.TRIANGLES, 0, 3); }
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
    for (const b of bits) {
      const x = b.x + Math.sin(t * .5 + b.p) * 16, y = b.y, al = .28 + .3 * Math.sin(t * .8 + b.p * 3);
      if (b.petal) { c.save(); c.translate(x, y); c.rotate(t * .5 + b.p); c.scale(1, .35 + .5 * Math.abs(Math.sin(t * .9 + b.p))); c.fillStyle = S.day > .5 ? 'rgba(255,255,255,.85)' : 'rgba(214,196,236,.62)'; c.beginPath(); c.moveTo(-b.s, 0); c.quadraticCurveTo(0, -b.s * 1.1, b.s * 1.2, 0); c.quadraticCurveTo(0, b.s * 1.1, -b.s, 0); c.fill(); c.restore(); }
      else { c.fillStyle = S.day > .5 ? `rgba(255,255,255,${al + .2})` : `rgba(190,214,255,${Math.max(0, al)})`; c.beginPath(); c.arc(x, y, b.s, 0, 7); c.fill(); }
    }
    if (S.cut > 0) {   // hız çizgileri: kenardan içeri, incelerek kaybolur
      const q = S.cut, cx = W / 2, cy = H * .44, R = Math.hypot(W, H) * .6; c.fillStyle = S.day > .5 ? '#1d3a66' : '#cfe0ff'; c.globalAlpha = .5 * q;
      for (const l of lines) { const w = l.w * q * q, r0 = R * (.46 + l.o + (1 - q) * .5), a = l.a; c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * .8); c.lineTo(cx + Math.cos(a - w) * R * 1.3, cy + Math.sin(a - w) * R * 1.3); c.lineTo(cx + Math.cos(a + w) * R * 1.3, cy + Math.sin(a + w) * R * 1.3); c.fill(); }
      c.globalAlpha = 1;
    }
  }
  function loop(ms) {
    requestAnimationFrame(loop); if (!seen || document.hidden || ms - last < 31) return;
    const dt = Math.min(.1, (ms - last) / 1000); last = ms; const to = (a, b, s) => a + (b - a) * Math.min(1, dt * s);
    if (calm()) { if (S.day !== S.dayTo || S.mic !== S.micTo || S.yan !== S.yanTo) { S.day = S.dayTo; S.mic = S.micTo; S.yan = S.yanTo; draw(now); } return; }
    S.day = to(S.day, S.dayTo, 3.5); S.mic = to(S.mic, S.micTo, 4); S.yan = to(S.yan, S.yanTo, 5); S.k = Math.max(0, S.k - dt * .55); S.cut = Math.max(0, S.cut - dt * 2.1);
    now += dt; for (const b of bits) { b.y += b.v * dt; b.x -= b.v * dt * .8; if (b.y > H + 8) { b.y = -8; b.x = Math.random() * W * 1.2; } if (b.x < -20) b.x = W + 10; } draw(now);
  }
  new ResizeObserver(size).observe(air); new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(air); requestAnimationFrame(loop);
  return { day(v, hard) { S.dayTo = v ? 1 : 0; if (hard) { S.day = S.dayTo; draw(now); } }, yana(v) { S.yanTo = v ? 1 : 0; }, listen(v) { S.micTo = v ? 1 : 0; }, cut() { if (calm()) return; S.k = 1; S.cut = 1; lines = Array.from({ length: 46 }, () => ({ a: Math.random() * 6.283, w: .006 + Math.random() * .02, o: Math.random() * .22 })); } };
}
root.Gok = { start };
})(self);
