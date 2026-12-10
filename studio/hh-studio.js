/* HandelsHaus · Studio. Solar artwork and nebula shader from the Studio FAST reference.
   The page owns the content. All selectors below are specific to this integration. */
(() => {
'use strict';
const motionPref = matchMedia('(prefers-reduced-motion: reduce)');
function canvas(layer) {
  const cv = document.createElement('canvas');
  layer.append(cv);
  return cv;
}
function initSun(host, layer) {
const cv=canvas(layer), fx=canvas(layer);
const gl=cv.getContext('webgl',{antialias:false,alpha:false,preserveDrawingBuffer:true});
if (!gl) return;
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;
uniform vec2 uRes;uniform float uTime;uniform vec3 uSun;uniform float uFade;uniform vec2 uArc;
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb3(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
float fb3s(vec3 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*n3(p);p=p*2.07+vec3(4.1,1.3,7.7);a*=.5;}return s/.875;}
float fb2(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.02+vec2(3.1,1.7);a*=.5;}return s;}
vec3 gold(float x){x=clamp(x,0.,1.4);
 vec3 c=mix(vec3(.03,.012,.004),vec3(.26,.10,.02),smoothstep(0.,.3,x));
 c=mix(c,vec3(.72,.36,.06),smoothstep(.25,.55,x));
 c=mix(c,vec3(1.,.66,.20),smoothstep(.5,.82,x));
 c=mix(c,vec3(1.,.88,.58),smoothstep(.8,1.05,x));
 c=mix(c,vec3(1.,.97,.88),smoothstep(1.05,1.35,x));return c;}
mat3 rotY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rotX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
void main(){
 vec2 fc=gl_FragCoord.xy;float t=uTime;
 vec2 p=(fc-uSun.xy)/uSun.z;float r=length(p);float ang=atan(p.y,p.x);
 vec3 col=vec3(0.);
 // фон: глубокий синий + редкие звёзды
 vec2 uv=fc/uRes;
 col=vec3(0.);
 float st=h21(floor(fc/1.5));col+=vec3(.75,.8,1.)*step(.9985,st)*(.35+.65*h21(floor(fc/1.5)+3.))*smoothstep(1.25,1.6,r);
 if(r<1.){
  float z=sqrt(1.-r*r);vec3 n=vec3(p,z);
  vec3 q=rotX(.18)*rotY(t*.012)*n;
  vec3 w=vec3(fb3s(q*2.4+vec3(0.,t*.04,0.)),fb3s(q*2.4+vec3(5.2,1.3,t*.035)),fb3s(q*2.4+vec3(2.,7.,1.)));
  float s=fb3(q*4.5+1.6*w+vec3(t*.02));                      // крупное поле
  float rn=1.-abs(2.*fb3(q*13.+2.2*w+vec3(0.,t*.05,0.))-1.);  // волокнистая сетка
  float net=pow(rn,5.);
  float g=fb3s(q*34.+vec3(t*.22,0.,t*.15));                  // мелкое кипение
  float act=smoothstep(.55,.72,fb3s(q*1.7+vec3(7.3,2.,1.)));
  float rn2=1.-abs(2.*fb3s(q*22.+3.*w+vec3(t*.08))-1.);      // яркие петельки в активных областях
  float fl=fb3s(q*vec3(3.,7.5,3.)+vec3(t*.03,0.,-t*.02)+.8*w.x);
  float fil=smoothstep(.04,0.,abs(fl-.5))*smoothstep(.35,.6,fb3s(q*1.3+vec3(3.,t*.01,8.)));
  float b=.30+.30*s+.5*net*(.5+.7*s)+.1*(g-.5)+act*(.15+.75*pow(rn2,6.))+.1*act*s;b*=1.12;
  b*=1.-.8*fil;
  float limb=pow(1.-z,2.6);b+=.38*limb;
  col=gold(b);
  col+=vec3(1.,.7,.28)*.25*pow(1.-z,5.);
 }else{
  float d=r-1.;vec2 dir=p/r;
  float rays=fb3s(vec3(dir*7.,d*2.4-t*.06))*.9+fb3s(vec3(dir*21.+3.,d*5.-t*.12))*.4;
  float cor=exp(-d*7.)*(.45+1.25*rays)+exp(-d*2.2)*(.08+.22*rays*rays)+exp(-d*.7)*.04;
  float cl=smoothstep(.5,.72,fb3s(vec3(dir*3.+vec3(0.,0.,t*.01).xy,d*3.2-t*.04)));
  cor*=1.-.6*cl*exp(-d*1.8);
  float L=0.;
  // корональные петли (магнитные арки): 18 штук разного размера — от низких тонких до высоких широких и толстых;
  // по каждой течёт вещество: яркие сгустки бегут от одной ножки к другой (из одних петель вытекает, в другие втекает)
  for(int i=0;i<18;i++){
   float fi=float(i);
   float r1=fract(sin(fi*12.9)*43.7),r2=fract(sin(fi*78.2)*13.1),r3=fract(sin(fi*3.7)*9.1),r4=fract(sin(fi*41.3)*7.9);
   float a0=uArc.x+(fi+.5)/18.*(uArc.y-uArc.x)+.03*sin(fi*7.3);
   float big=step(.72,r4);                  // каждая четвёртая — крупная арка
   float span=mix(.008+.03*r1,.05+.05*r1,big);
   float hgt=mix(.03+.09*r2,.14+.16*r2,big)*(1.+.06*sin(t*.2+fi));
   float da=mod(ang-a0+3.14159265,6.2831853)-3.14159265;   // угол вдоль края от середины петли — обе ножки на краю
   float ly=r-1.;
   float u=da/span;                         // -1..1 между ножками
   if(abs(u)>1.)continue;
   float arch=hgt*sqrt(max(0.,1.-u*u));     // высота дуги
   float dd=abs(ly-arch);
   float wid=mix(.0007+.0018*r3,.0045+.0075*r3,big);   // толщина: от нити до жгута
   float m=exp(-dd/wid)+.22*exp(-dd/(wid*5.)); // ядро + мягкое свечение вокруг
   float dir=r2<.5?1.:-1.;                  // куда течёт вещество
   float flow=pow(.5+.5*sin(u*(4.+3.*r1)*dir-t*(.35+.4*r3)+fi*1.7),3.);
   float bri=(.3+.7*flow)*(.55+.45*n2(vec2(u*4.+fi,t*.25+fi)))*(.7+.3*sin(t*(.3+.2*r1)+fi*2.1));
   L+=m*bri*(.55+.45*abs(u))*mix(.9,1.25,big);
  }
  cor+=L*.75*(1.-smoothstep(.1,.4,d));
  col+=(vec3(1.,.55,.14)*.9+vec3(.25,.22,.15)*smoothstep(.6,1.4,cor))*cor*1.1+vec3(1.,.75,.35)*L*.18*exp(-d*4.);
 }
 // тонкая полоса излучения по самому краю
 col+=vec3(1.,.8,.42)*exp(-abs(r-1.)*160.)*.35;
 // виньетка + зерно
 
 col+=h21(fc+fract(t*7.)*917.)*.012*smoothstep(1.05,1.4,r);
 col=1.-exp(-col*1.45);col=pow(col,vec3(1.02));
 gl_FragColor=vec4(col*uFade,1.);
}`;
function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if (!gl.getProgramParameter(pr,gl.LINK_STATUS)) return;gl.useProgram(pr);
const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
const U={};['uRes','uTime','uSun','uFade','uArc'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));

/* ---------- раскладка: диск справа на половину шапки (десктоп), сверху над заголовком (телефон) ---------- */
const cx=fx.getContext('2d'); if (!cx) return;
let W=0,H=0,DPR=1,scale=.5,FXD=1,MOB=false,still=null;
let A0=Math.PI*.95,A1=Math.PI*1.62;                   // дуга края, с которой срывается плазма: верх-лево; на телефоне — низ
const SUN={x:0,y:0,r:0};
function layout(){
  const b=host.getBoundingClientRect();W=Math.max(1,b.width);H=Math.max(1,b.height);
  DPR=Math.min(2,window.devicePixelRatio||1);MOB=W<=900;
  // ширину холста трогаем, только если она изменилась: присваивание очищает картинку
  const cw=Math.round(W*DPR*scale),ch=Math.round(H*DPR*scale),fw=Math.round(W*FXD),fh=Math.round(H*FXD);
  if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
  if(fx.width!==fw||fx.height!==fh){fx.width=fw;fx.height=fh}
  // как в sun-1: край диска справа, видна большая часть; на телефоне диск сверху, текст снизу
  // десктоп: левый край диска ~ на 64% ширины — правее текста, корона до текста не достаёт
  // телефон: сверху видна нижняя часть большого диска, край — на 64% ширины от верха (текст начинается ниже, см. site.css)
  SUN.r=MOB?W*.95:Math.min(H*.5,W*.34);
  SUN.x=MOB?W*.66:W*.98;SUN.y=MOB?W*.64-W*.95:H*.53;
  [A0,A1]=MOB?[Math.PI*.42,Math.PI*.98]:[Math.PI*.95,Math.PI*1.62];
  if(still)still();                                       // стоп-кадр: после смены размера перерисовать
}
layout();addEventListener('resize',layout);
if('ResizeObserver' in window)new ResizeObserver(layout).observe(host);

/* ---------- плазма (canvas 2D, сложение света) — из sun-1 ---------- */
let seed=7;function rnd(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646}
function nz(x,y){return Math.sin(x*1.7+Math.sin(y*2.3))*Math.cos(y*1.3-Math.sin(x*.7))}
const P=[];
function spawn(burst,aFix){
  const a=aFix!=null?aFix+(rnd()-.5)*.08:A0+rnd()*(A1-A0);
  const nx=Math.cos(a),ny=Math.sin(a);
  const sp=burst?(.35+rnd()*.9):(.08+rnd()*.22);
  P.push({x:SUN.x+nx*SUN.r*.995,y:SUN.y+ny*SUN.r*.995,
    vx:nx*sp*SUN.r*.0016+(rnd()-.5)*.25,vy:ny*sp*SUN.r*.0016-(burst?.6:.18)*rnd(),
    life:0,max:burst?(9+rnd()*7):(10+rnd()*10),s:burst?(1.2+rnd()*1.4):(.7+rnd()*1.3),
    hot:burst?.7+rnd()*.3:.35+rnd()*.5,tr:[]});
}
let nextBurst=2,burstA=Math.PI*1.25,burstLeft=0;
const SLOW=.22, SLOW2=.23;   // плазма плывёт очень медленно; SLOW2 (15.10) — движение в замедленном времени, итог ~8× медленнее (замер ~17 px/с вместо ~135)
function stepP(dt,t){
  const rate=MOB?6:12;for(let i=0;i<rate*dt;i++)spawn(false);
  if(t>nextBurst){burstLeft=2.4;burstA=A0+.15+rnd()*(A1-A0-.3);nextBurst=t+22+rnd()*10}
  if(burstLeft>0){burstLeft-=dt;for(let i=0;i<22*dt;i++)spawn(true,burstA)}
  for(let i=P.length-1;i>=0;i--){const q=P[i];q.life+=dt;if(q.life>q.max){P.splice(i,1);continue}
    q.tr.push(q.x,q.y);if(q.tr.length>16)q.tr.splice(0,2);
    const k=.9*nz(q.x*.004+t*.05,q.y*.004);
    const dx=q.x-SUN.x,dy=q.y-SUN.y,dl=Math.hypot(dx,dy)||1;
    const md=dt*SLOW2, damp=Math.pow(.992,60*md);          // затухание не зависит от частоты кадров
    q.vx+=(dx/dl*.35+k*1.6)*md*6;q.vy+=(dy/dl*.35-.55+nz(q.y*.004+t*.07,q.x*.004)*1.6)*md*6;
    q.vx*=damp;q.vy*=damp;q.x+=q.vx*md*60*SLOW;q.y+=q.vy*md*60*SLOW;}
}
function drawP(fade){
  cx.setTransform(FXD,0,0,FXD,0,0);cx.clearRect(0,0,W,H);
  cx.globalCompositeOperation='lighter';
  for(const q of P){const k=q.life/q.max;const a=Math.sin(Math.PI*Math.min(1,k*1.15))*(1-k*.4)*fade;
    const tr=q.tr;if(q.s>2.4&&tr.length>4){cx.lineCap='round';
      for(let j=2;j<tr.length;j+=2){const f=j/tr.length;cx.strokeStyle=`rgba(255,${Math.round(170+70*q.hot)},${Math.round(80+90*q.hot)},${.07*a*f})`;
        cx.lineWidth=q.s*(.8+2.4*f);cx.beginPath();cx.moveTo(tr[j-2],tr[j-1]);cx.lineTo(tr[j],tr[j+1]);cx.stroke();}}
    // у текста частицы гаснут (десктоп — левее 42% ширины)
    const fadeX=Math.min(1,Math.max(0,(q.x-W*.42)/(W*.12)));if(!MOB&&fadeX<=0)continue;
    const R=q.s*(1.6+k*2.2);
    const g=cx.createRadialGradient(q.x,q.y,0,q.x,q.y,R*3);
    const af=a*(MOB?1:fadeX);
    g.addColorStop(0,`rgba(255,${Math.round(205+45*q.hot)},${Math.round(130+100*q.hot)},${.55*af})`);
    g.addColorStop(.35,`rgba(240,150,50,${.18*af})`);g.addColorStop(1,'rgba(200,100,25,0)');
    cx.fillStyle=g;cx.beginPath();cx.arc(q.x,q.y,R*3,0,7);cx.fill();
  }
}

/* ---------- кадр ---------- */
const FADE_IN=2.4;
const sstep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
function render(t,fade){
  gl.viewport(0,0,cv.width,cv.height);
  gl.uniform2f(U.uRes,cv.width,cv.height);gl.uniform1f(U.uTime,t);gl.uniform1f(U.uFade,fade);
  if(MOB)gl.uniform2f(U.uArc,3.95,5.1);else gl.uniform2f(U.uArc,2.0,4.25);
  const s=DPR*scale;gl.uniform3f(U.uSun,SUN.x*s,(H-SUN.y)*s,SUN.r*s);
  gl.drawArrays(gl.TRIANGLES,0,3);
}
let clock=0,last=performance.now(),visible=true,raf=0,frames=0,acc=0;
const POSTER=true;      // fast: есть заставка — стартуем с её кадра (t=FADE_IN), плазма прогрета так же
if(POSTER){for(let tt=0;tt<FADE_IN;tt+=1/30)stepP(1/30,tt);clock=FADE_IN;}
let lastDraw=-1e9,pclock=clock;const CAP=1000/30-2;          // fast: шейдер и плазма — не чаще 30 раз в секунду (движение медленное)
function frame(now){
  raf=0;
  const dt=Math.min((now-last)/1000,.1);last=now;clock+=dt;
  if(now-lastDraw>=CAP){lastDraw=now;
    stepP(Math.min(clock-pclock,.1),clock);pclock=clock;
    const fade=sstep(0,FADE_IN,clock);
    render(clock,fade);drawP(fade);
    if(!frame.ok){frame.ok=1;host.classList.add('hh-studio-live')}}
  acc+=dt;frames++;                                      // считаем обращения браузера: если их меньше 42/с — машина не успевает
  if(acc>1.5){const fps=frames/acc;
    if(fps<42&&scale>.3){scale*=.88;layout()}else if(fps>58&&scale<.6){scale*=1.07;layout()}
    acc=0;frames=0}
  loop();
}
function loop(){if(!raf&&visible&&!document.hidden&&!motionPref.matches&&!gl.isContextLost()){last=performance.now();raf=requestAnimationFrame(frame)}}
if('IntersectionObserver' in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;loop()},{rootMargin:'120px 0px'}).observe(host);
document.addEventListener('visibilitychange',loop);
motionPref.addEventListener('change', () => {
  if (!motionPref.matches) { frame.ok = 0; loop(); }
});
cv.addEventListener('webglcontextlost', () => host.classList.remove('hh-studio-live'));
loop();

}
const nebulaFragment = `precision highp float; varying vec2 vUv; uniform float uT, uScroll; uniform vec2 uRes;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
      return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 6; i++){ v += a * n(p); p = p * 2.03 + 17.0; a *= 0.5; } return v; }
    void main(){
      vec2 px = vUv * uRes;                       // CSS-пиксели стека
      vec2 p = px / 520.0;
      p.y += uScroll * 0.00035;                   // лёгкий параллакс от прокрутки
      float t = uT * 0.012;
      vec2 q = vec2(fbm(p + vec2(t, -t * 0.6)), fbm(p * 1.3 + vec2(-t * 0.8, t) + 4.2));
      float gas = fbm(p * 0.9 + q * 1.7 + vec2(t * 0.5, 0.0));
      float dust = fbm(p * 2.2 + q * 2.4 - vec2(0.0, t * 0.7));
      gas = smoothstep(0.34, 0.9, gas);
      float side = mix(0.38, 1.0, smoothstep(0.18, 0.78, vUv.x));   // под текстом слева тише
      vec3 base = vec3(0.051, 0.118, 0.2);        // #0D1E33
      vec3 cool = vec3(0.62, 0.70, 0.78);         // steel
      vec3 warm = vec3(0.89, 0.78, 0.57);         // champagne
      vec3 col = base;
      col += cool * gas * 0.3 * side;
      col += warm * pow(gas, 2.2) * smoothstep(0.42, 0.78, dust) * 0.24 * side;
      col *= 1.0 - 0.35 * smoothstep(0.55, 0.85, dust) * gas;   // тёмные прожилки пыли
      // звёзды: сетка 6 px, редкие, чёткие, медленно мерцают
      vec2 g = floor(px / 6.0), f = fract(px / 6.0) - 0.5;
      float r = h(g);
      if (r > 0.9965) { float tw = 0.65 + 0.35 * sin(uT * (0.4 + h(g + 3.1)) + r * 40.0);
        col += vec3(0.95, 0.92, 0.86) * smoothstep(0.24, 0.0, length(f)) * tw * (0.7 + 0.6 * h(g + 7.7)); }
      gl_FragColor = vec4(col, 1.0);
    }`;
function initNebula(host, layer) {
  const cv = canvas(layer);
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  attach(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 vUv; void main(){vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}');
  attach(gl.FRAGMENT_SHADER, nebulaFragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const time = gl.getUniformLocation(program, 'uT');
  const size = gl.getUniformLocation(program, 'uRes');
  const scroll = gl.getUniformLocation(program, 'uScroll');
  const start = performance.now();
  let visible = true, raf = 0, last = -Infinity;
  function frame(now) {
    raf = 0;
    if (!visible || document.hidden || gl.isContextLost()) return;
    if (now - last >= 32) {
      last = now;
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      const cw = Math.max(1, Math.floor(w / 2)), ch = Math.max(1, Math.floor(h / 2));
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
      gl.viewport(0, 0, cw, ch);
      gl.uniform2f(size, w, h);
      gl.uniform1f(time, motionPref.matches ? 30 : (now - start) / 1000);
      gl.uniform1f(scroll, motionPref.matches ? 0 : window.scrollY);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      host.classList.add('hh-studio-live');
    }
    if (!motionPref.matches) queue();
  }
  function queue() {
    if (!raf && visible && !document.hidden && !gl.isContextLost()) raf = requestAnimationFrame(frame);
  }
  function redraw() { last = -Infinity; queue(); }
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; queue(); },
    {rootMargin: '200px 0px'}).observe(host);
  if ('ResizeObserver' in window) new ResizeObserver(redraw).observe(host);
  window.addEventListener('resize', redraw);
  document.addEventListener('visibilitychange', redraw);
  motionPref.addEventListener('change', redraw);
  cv.addEventListener('webglcontextlost', () => host.classList.remove('hh-studio-live'));
  queue();
}
function background(host) {
  if (host.querySelector(':scope > .hh-studio-layer')) return;
  const layer = document.createElement('div');
  layer.className = 'hh-studio-layer';
  layer.setAttribute('aria-hidden', 'true');
  host.prepend(layer);
  try {
    if (host.dataset.hhStudio === 'sun') {
      // Keep the supplied still as long as reduced motion is requested.
      if (motionPref.matches) {
        const onChange = () => {
          if (motionPref.matches) return;
          motionPref.removeEventListener('change', onChange);
          initSun(host, layer);
        };
        motionPref.addEventListener('change', onChange);
      } else initSun(host, layer);
    } else initNebula(host, layer);
  } catch (err) { console.warn('Studio background:', err.message); }
}
function start() {
  document.querySelectorAll('[data-hh-studio="sun"]').forEach(background);
  document.querySelectorAll('[data-hh-studio="nebula"]').forEach(host => {
    if (!('IntersectionObserver' in window)) return;
    const lazy = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { lazy.disconnect(); background(host); }
    }, {rootMargin:'200px 0px'});
    lazy.observe(host);
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
else start();
})();
