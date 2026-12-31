// Portret z warstw: tło ze skrzydłami anioła, skrzydła motyla, aureola, włosy z tyłu, ciało, włosy z przodu.
// Współrzędne w całym pliku to piksele rysunku 1146 na 1714.
const W=1146,H=1714,N=24,KL=19;
// oczy: górna i dolna krawędź szpary powiek (x, y), środek tęczówki
const OKO=[{a:463,b:544,u:[[463,448],[475,438],[484,430],[500,426],[515,426],[528,432],[538,440],[544,446]],l:[[463,449],[470,458],[480,465],[490,468],[505,465.5],[520,461],[532,456],[544,447]]},
 {a:631,b:711,u:[[631,429],[640,415],[650,406],[665,402],[680,402],[695,406],[705,411],[711,414]],l:[[631,430],[636,434],[645,437.5],[655,440],[670,440.5],[688,437],[700,429],[711,415]]}];
const naT=(t,x)=>{let i=1;while(i<t.length-1&&t[i][0]<x)i++;const[a,b]=[t[i-1],t[i]];return a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])))};
const LUT=new Float32Array(N*4);for(let i=0;i<N;i++)OKO.forEach((o,k)=>{const x=o.a+(o.b-o.a)*i/(N-1);LUT[i*4+k*2]=naT(o.u,x);LUT[i*4+k*2+1]=naT(o.l,x)});

const VS=`#version 300 es
in vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}`;
const FSk=wst=>`#version 300 es
${wst}
precision highp float;in vec2 v;out vec4 wy;
uniform sampler2D tT,tS,tA,tB,tC,tP,tO,tU,tL,tN,tK;uniform highp sampler2DArray tF;uniform sampler2D tZ;uniform vec3 kla;uniform float okno;uniform vec2 zam2;uniform vec4 ust0,ust1;uniform float ustk,wes,te,jas;uniform vec3 poza;
uniform float t,odd,trz,blask,rum,sz;uniform vec3 gl;   // gl: obrót, pochylenie, przechył
uniform vec2 tul,suk,wl,oko,pow_,brwi,brwiW,kac,rece;uniform vec4 lut[${N}];
const vec2 R=vec2(${W}.,${H}.);
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float ga(vec2 p,vec2 c,vec2 r){p=(p-c)/r;return exp(-dot(p,p));}
vec4 tx(sampler2D s,vec2 p){vec2 u=p/R;return texture(s,u,-.5)*step(0.,u.x)*step(u.x,1.);}
vec2 kw(vec2 p){return(p+vec2(284.,0.))/1714.;}   // rysunki z Gemini zajmują kwadrat szerszy niż pierwszy obrazek
vec4 tk(sampler2D s,vec2 p){return texture(s,kw(p),-.5);}
// --- przesunięcia: każde mówi, o ile punkt rysunku odjechał od swojego miejsca ---
vec2 glowa(vec2 s){vec2 d=s-vec2(605.,690.);float c=cos(gl.z),n=sin(gl.z);vec2 o=vec2(c*d.x-n*d.y,n*d.x+c*d.y)-d;
 // twarz przesuwa się w całości, więc jej proporcje zostają; środek wyprzedza brzegi tylko odrobinę
 float e=length((s-vec2(604.,400.))/vec2(330.,360.)),z=.74*(1.-ss(.72,1.5,e))+.13*ga(s,vec2(604.,440.),vec2(230.,260.));
 return o+gl.xy*z;}
vec2 tulow(vec2 s){float w=1.-ss(500.,${H}.,s.y);float kl=ga(s,vec2(600.,900.),vec2(420.,330.));
 vec2 o=tul*w+odd*vec2((s.x-600.)*.012,-4.5)*kl+vec2(0.,-2.)*odd*(1.-ss(600.,800.,s.y));
 // sylwetka: lewe i prawe ramię, biodra w przeciwną stronę
 o+=vec2(poza.x*.25,-poza.x)*ga(s,vec2(300.,760.),vec2(190.,210.))+vec2(-poza.y*.25,-poza.y)*ga(s,vec2(850.,890.),vec2(170.,210.));
 o.x+=poza.z*ga(s,vec2(590.,1400.),vec2(520.,260.));
 return o;}
vec2 suknia(vec2 s){
 vec2 o=suk*.55*ga(s,vec2(590.,1090.),vec2(270.,190.));                                             // stanik sukni: ta sama bezwładność co reszta materiału, tylko słabsza
 float l=(1.-ss(20.,260.,s.x))*ss(960.,1180.,s.y),p=ss(800.,1090.,s.x)*ss(1120.,1380.,s.y),d=ss(1230.,1650.,s.y)*.55,w=max(max(l,p),d);
 o+=w*suk*1.5+w*vec2(5.*sin(s.y*.011-t*.9)+2.5*sin(s.y*.023+s.x*.01-t*1.5),6.*sin(s.x*.012+s.y*.006-t*.8));
 o+=rece.x*vec2(.5,1.)*ga(s,vec2(250.,1250.),vec2(120.,330.))+rece.y*vec2(-.6,1.)*ga(s,vec2(800.,1180.),vec2(150.,300.));
 return o;}
vec2 wlosy(vec2 s){float l=(1.-ss(40.,430.,s.x))*ss(620.,820.,s.y),p=ss(790.,1146.,s.x)*ss(560.,1150.,s.y),f=(1.-ss(480.,600.,s.x))*ss(700.,1230.,s.y)*.8,k=max(max(l,p),f);
 float f1=s.y*.0085+s.x*.004,strona=s.x<600.?-1.:1.;
 return k*(wl+vec2(9.*sin(f1-t*.85)+4.*sin(f1*2.3-t*1.45+1.),7.*sin(s.x*.009*strona-t*.7)+3.*sin(s.x*.02*strona-t*1.2)));}
vec2 dW(vec2 s){return glowa(s)*(1.-ss(590.,1040.,s.y+max(0.,abs(s.x-605.)-150.)*1.8*ss(470.,650.,s.y)))+tulow(s)+suk*.55*ga(s,vec2(590.,1090.),vec2(270.,190.))*(1.-ss(560.,700.,s.x))+wlosy(s);}
vec2 dC(vec2 s){float szyja=mix(1.,1.-ss(105.,210.,abs(s.x-607.)),ss(590.,660.,s.y));return glowa(s)*(1.-ss(600.,790.,s.y))*szyja+tulow(s)+suknia(s);}
vec2 zW(vec2 p){vec2 s=p-dW(p);s=p-dW(s);return p-dW(s);}
vec2 zC(vec2 p){vec2 s=p-dC(p);s=p-dC(s);return p-dC(s);}
// --- twarz ---
vec3 usta(vec2 e,vec4 u){return mix(texture(tU,vec2((e.x+u.y)/8.,(e.y+u.x)/6.)).rgb,texture(tU,vec2((e.x+u.z)/8.,(e.y+u.x)/6.)).rgb,u.w);}
vec4 kl1(vec2 u,float n){return texture(tF,vec3(u,n),-.5);}
vec4 cialo(vec2 s){vec2 u=kw(s);u.y=(u.y-640./1714.)/(1074./1714.);if(u.y<0.)return vec4(0.);vec4 a=kl1(u,kla.x);if(kla.z>0.)a=mix(a,kl1(u,kla.y),kla.z);
 return a*ss(0.,.013,u.y);}
vec2 gX,gY;   // o ile zmienia się położenie między sąsiednimi punktami ekranu
vec4 twarz(vec2 s){float gsz=1.-ss(655.,700.,s.y+max(0.,abs(s.x-607.)-70.)*.9);if(gsz<=0.||abs(s.x-600.)>225.||s.y<180.)return vec4(0.);
 // brwi
 float bL=ga(s,vec2(500.,383.),vec2(52.,19.)),bP=ga(s,vec2(656.,361.),vec2(56.,19.));
 s.y+=brwi.x*9.*bL+brwi.y*9.*bP-brwiW.x*9.*clamp((s.x-492.)/40.,-.7,1.)*bL-brwiW.y*9.*clamp((662.-s.x)/44.,-.7,1.)*bP;
 // usta: kąciki, szerokość, otwarcie
 float gM=ga(s,vec2(606.,565.),vec2(70.,34.));s.x-=(s.x-606.)*sz*.2*gM;
 float kL=ga(s,vec2(566.,566.),vec2(24.,20.)),kP=ga(s,vec2(646.,553.),vec2(24.,20.));
 s+=kac.x*vec2(4.,8.)*kL+kac.y*vec2(-4.,8.)*kP;
 vec2 q=s;
 // oczy: powieka schodzi, a skóra nad nią się rozciąga
 vec4 iris=vec4(0.);float szp=0.;
 for(int k=0;k<2;k++){float a=k==0?463.:631.,b=k==0?544.:711.,f=(q.x-a)/(b-a);if(f<=0.||f>=1.)continue;
  float g=f*${N-1}.;int i=int(g);vec4 e=mix(lut[i],lut[min(i+1,${N-1})],fract(g));float U=k==0?e.x:e.z,L=k==0?e.y:e.w,z=k==0?pow_.x:pow_.y;
  float U2=z>=0.?mix(U,L-1.5,min(z,1.)):U+z*7.*sin(f*3.1416);
  if(q.y<U2&&q.y>U-36.){float d=U2-q.y,c=15.,g0=U2-(U-36.),g1=36.,ds=d<c?d:c+(d-c)*(g1-c)/(g0-c);q.y=U-ds;}
  else if(q.y>=U2&&q.y<U2+1.8)q.y=U-1.;else if(q.y>=U2&&q.y<U+3.)q.y=U+3.;
  float m=ss(-.8,1.4,s.y-U2)*ss(-.8,1.4,L-s.y);
  if(m>0.){vec2 c=k==0?vec2(507.,441.):vec2(669.5,418.);vec2 r=(s-c-oko)/64.+.5;vec4 ir=textureGrad(tO,vec2((clamp(r.x,.01,.99)+float(k))*.5,clamp(r.y,.01,.99)),gX/vec2(128.,64.)*.7,gY/vec2(128.,64.)*.7);iris=ir*m;szp=m;
   iris.rgb*=mix(.72,1.,ss(0.,9.,s.y-U2));}}
 vec4 c=textureGrad(tC,q/R,gX/R*.7,gY/R*.7);c.rgb=c.rgb*(1.-iris.a)+iris.rgb*c.a;
 // usta z rysunków: zawsze gotowa klatka, dlatego nic nie jest dorysowywane kodem
 float um=1.-ss(.86,.98,length((s-vec2(606.4,565.6))/vec2(77.,52.)));if(um>0.){vec2 e=(s-vec2(529.06,509.4))/vec2(154.69,112.5);c.rgb=mix(c.rgb,mix(usta(e,ust0),usta(e,ust1),ustk),um);}
 // oczy zamknięte od śmiechu
 vec2 lo=(s-vec2(430.6,354.7))/vec2(314.06,140.625);if(wes>0.&&lo.x>0.&&lo.x<1.&&lo.y>0.&&lo.y<1.){vec4 l=texture(tL,lo);c.rgb=c.rgb*(1.-l.a*wes)+l.rgb*wes;}
 float ru=(ga(s,vec2(490.,492.),vec2(44.,24.))+ga(s,vec2(690.,470.),vec2(40.,24.)))*rum;c.rgb=mix(c.rgb,c.rgb*vec3(1.05,.8,.8),ru*.8);
 return c*gsz;}
// --- skrzydła ---
// anioł: obrót wokół barku, końcówki piór zostają w tyle (zam2.x kąt, zam2.y wygięcie)
vec4 anioly(vec2 p){float st=p.x<573.?1.:-1.;vec2 d=p-vec2(573.-st*58.,760.);d.x*=st;float r=length(d),a=zam2.x+zam2.y*ss(120.,900.,r)+.006*sin(t*.23+r*.004);
 d=vec2(d.x*cos(a)+d.y*sin(a),-d.x*sin(a)+d.y*cos(a));vec2 u=vec2(d.x>40.?-1.:443./926.+d.x/1.86/926.,(362.+d.y/1.86)/615.);if(st<0.)u.x=1.-u.x;
 if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);return texture(tN,u);}
// motyl: skrzydło składa się wokół zawiasu na plecach, dlatego zwęża się i lekko unosi
vec2 motyl(vec2 p){float st=p.x<573.?1.:-1.;vec2 d=p-vec2(573.-st*20.,650.);d.x*=st;float dl=ss(-40.,60.,d.y),q=trz*(1.-.25*dl),c=cos(q*1.35),b=max(0.,-d.x);
 d.y+=b*(.16*sin(q*1.35))+sin(t*1.1+b*.01)*.008*b;d.x/=c;d.y/=1.+.1*sin(q*1.35)*ss(0.,600.,b);
 vec2 u=vec2(d.x>18.?-1.:443./926.+d.x/1.72/926.,(320.+d.y/1.72)/615.);if(st<0.)u.x=1.-u.x;return u;}
float h1(float n){return fract(sin(n*91.7)*4375.8);}
// po zamachu: brokat strącony ze skrzydeł i kilka wolno spadających piór; te to sekundy od rozbłysku
vec3 brokat(vec2 p){vec3 k=vec3(0.);for(int i=0;i<34;i++){float f=float(i),a=h1(f+.3),b=h1(f*1.7+5.),st=mod(f,2.)*2.-1.;vec2 q=vec2(573.+st*(230.+300.*a),90.+620.*b);
  float u=1.-exp(-te*(.9+.6*b));q+=vec2(st*(-160.+110.*b)*u+16.*sin(te*(1.+a)+f),-70.*u*a+te*te*(5.+9.*a)+te*16.);float z=ss(0.,.25,te)*(1.-ss(3.+3.*a,4.5+3.*b,te));z*=.35+.65*pow(.5+.5*sin(te*(5.+7.*a)+f*2.),2.);
  vec2 d=p-q;float r2=dot(d,d);if(r2>2500.)continue;float gw=exp(-abs(d.x)*.55)*exp(-abs(d.y)*.09)+exp(-abs(d.y)*.55)*exp(-abs(d.x)*.09);k+=z*mix(vec3(1.,.93,.78),vec3(.85,.9,1.),b)*(exp(-r2/7.)+gw*.55+exp(-r2/260.)*.22);}return k;}
vec4 pioro(vec2 p,float f){float a=h1(f*3.1+1.),b=h1(f*5.3+2.),st=mod(f,2.)*2.-1.,u=te-a*.8;if(u<0.)return vec4(0.);
 float sw=sin(u*1.25+f*2.);vec2 q=vec2(573.+st*(250.+190.*a)-st*u*(10.+14.*b)+46.*sw,130.+330.*b+u*(58.+30.*a)-90.*(1.-exp(-u*2.)));vec2 d=p-q;if(dot(d,d)>6000.)return vec4(0.);
 float an=1.1*cos(u*1.25+f*2.)+st*.6;d=mat2(cos(an),-sin(an),sin(an),cos(an))*d;float L=46.+16.*b,x=d.x/L;d.y-=9.*(x*x-.3);float sz=(9.+4.*a)*pow(max(0.,1.-x*x),.6)*(1.-.35*x);
 float m=1.-ss(sz-1.6,sz+.6,abs(d.y)),rd=1.-ss(.5,1.6,abs(d.y)),pr=.93+.07*sin((d.x-abs(d.y)*1.6)*.9);m=max(m,rd*step(abs(x),1.22)*step(x,0.)*.9);
 float z=m*ss(0.,.5,u)*(1.-ss(6.,8.,u))*.95;return vec4(mix(vec3(1.,.96,.95),vec3(.86,.8,.9),ss(0.,13.,d.y+5.))*pr*(1.-.14*rd),1.)*z;}
vec3 na(vec3 d,vec4 s){return d*(1.-s.a)+s.rgb;}
#ifdef PRZESUNIECIA
void main(){vec2 p=vec2(573.+(v.x-.5)*okno,v.y*R.y);wy=vec4(zW(p)-p,zC(p)-p);}
#else
void main(){vec2 p=vec2(573.+(v.x-.5)*okno,v.y*R.y);gX=dFdx(p);gY=dFdy(p);
 vec2 pt=(p-R*.5)*.95+R*.5+vec2(gl.x,gl.y)*.12-tul*.12;vec3 k=tk(tT,pt).rgb;
 // skrzydła anioła: ciepłe światło przesuwa się po piórach bardzo powoli
 vec2 pa=p+tul*-.2;vec4 an=anioly(pa);an.rgb*=vec3(.97,.95,.97);an.rgb+=an.a*vec3(.12,.1,.07)*pow(.5+.5*sin(abs(p.x-573.)*.006+p.y*.008+t*.3),3.);
 k*=1.-.16*ga(p,vec2(573.,520.),vec2(700.,520.));k=na(k,an);
 // skrzydła duszy: poświata wokół i mieniące się pasma
 vec2 m=motyl(p+tul*-.3);bool w=m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.;vec4 sk=w?texture(tS,m):vec4(0.);float aura=w?textureLod(tS,m,5.).a*ss(0.,.06,min(min(m.x,1.-m.x),min(m.y,1.-m.y))):0.;m*=vec2(1600.,1060.);
 vec3 tecza=.5+.5*cos(6.283*(vec3(.62,.45,.25)+m.x*.0014*sign(p.x-573.)+m.y*.0011+t*.045));
 k+=aura*(1.-sk.a)*mix(vec3(.35,.45,.95),tecza,.45)*(.1+.3*blask);k=na(k,sk);
 float js=dot(sk.rgb,vec3(.33)),pas=pow(.5+.5*sin((abs(p.x-573.)*.011+m.y*.009)-t*1.05),5.);
 k+=sk.a*(tecza*(.06+.42*pas)*(.16+.6*js)*(.45+.75*blask));
 // aureola
 vec2 au=p-vec2(gl.x*-.12+gl.z*330.+tul.x,gl.y*.1+tul.y+5.*sin(t*.55)-2.);vec3 ah=tx(tA,au).rgb,al=textureLod(tA,au/R,4.6).rgb,al2=textureLod(tA,au/R,6.).rgb;float pu=.86+.14*sin(t*.8)+.3*blask;float ha=min(1.,max(ah.r,max(ah.g,ah.b))*3.2);k+=(al.g*1.6+al2.g*2.2)*vec3(1.,.82,.5)*(pu-.45);k=mix(k,vec3(1.,.96,.84),ha*min(1.,pu));
 if(te<9.)for(int i=0;i<4;i++)k=na(k,pioro(p,float(i)));
 k*=1.+.06*jas;
 
#ifdef WPROST
 vec2 h=zW(p),q=zC(p);
#else
 vec4 zz=texture(tZ,vec2(v.x,1.-v.y));vec2 h=p+zz.xy,q=p+zz.zw;
#endif
 k=na(k,tk(tB,h));k=na(k,cialo(q));k=na(k,twarz(q));k=na(k,tk(tK,h));k=na(k,tx(tP,h));
 if(te<9.){for(int i=4;i<7;i++)k=na(k,pioro(p,float(i)));k+=brokat(p);}
 // cały świat na chwilę jaśnieje, najmocniej wokół skrzydeł i aureoli
 k=1.-(1.-min(k,1.))*(1.-jas*vec3(.27,.23,.18)*(.45+.65*ga(p,vec2(573.,260.),vec2(620.,520.))));
 // drobiny światła
 for(int i=0;i<16;i++){float f=float(i),a=fract(sin(f*91.7)*4375.8),c=fract(sin(f*47.3)*1357.2);vec2 q=vec2(fract(a+.02*sin(t*.2+f))*R.x,fract(c-t*(.008+.012*a))*R.y);float r=length(p-q);if(r<55.)k+=vec3(1.,.93,.82)*(.5+.5*sin(t*(1.+a)+f))*(exp(-r*r/9.)*.9+exp(-r*r/190.)*.16);}
 float sk0=okno>1600.?210.:24.,br=ss(0.,sk0,p.x-573.+okno*.5)*ss(0.,sk0,573.+okno*.5-p.x);wy=vec4(min(k,1.)*br,br);}
#endif`;

class Sprezyna{constructor(k,tl){this.k=k;this.tl=tl;this.x=this.v=0}krok(c,dt){const n=Math.ceil(dt/.012);dt/=n;for(let i=0;i<n;i++){this.v+=(this.k*(c-this.x)-this.tl*this.v)*dt;this.x+=this.v*dt}return this.x}}
class Portret{
 constructor(cv){const g=this.g=cv.getContext('webgl2',{premultipliedAlpha:true,alpha:true});if(!g)throw Error('brak WebGL2');this.cv=cv;
  const sh=(ty,z)=>{const s=g.createShader(ty);g.shaderSource(s,z);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));return s},zl=wst=>{const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FSk(wst)));g.bindAttribLocation(p,0,'a');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));return p};
  // przesunięcia liczymy raz w małym obrazku, a nie w każdym punkcie ekranu: to najcięższa część rysowania
  this.uc=new Map();const T=this.tz=g.createTexture();g.activeTexture(g.TEXTURE0+12);g.bindTexture(g.TEXTURE_2D,T);let zapis=!!g.getExtension('EXT_color_buffer_float')||!!g.getExtension('EXT_color_buffer_half_float');
  if(zapis){g.texStorage2D(g.TEXTURE_2D,1,g.RGBA16F,240,240);for(const[k,w]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,w);this.fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,T,0);zapis=g.checkFramebufferStatus(g.FRAMEBUFFER)==g.FRAMEBUFFER_COMPLETE;g.bindFramebuffer(g.FRAMEBUFFER,null)}
  const p=this.p=zl(zapis?'':'#define WPROST');this.pz_=zapis?zl('#define PRZESUNIECIA'):null;this.uzyj(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
  this.u=n=>{const m=this.uk;return n in m?m[n]:m[n]=g.getUniformLocation(this.akt,n)};g.uniform4fv(this.u('lut'),LUT);g.uniform1i(this.u('tZ'),12);
  this.q={ct:0,pi:0,rol:0,oL:.72,oR:.72,byL:0,byR:0,biL:0,biR:0,lookL:0,gy:0,mcL:0,mcR:0,sz:0,ru:0,wes:0,u:0,a:0,o:0,s:0,z:0};this.ust=[{w:'u',x:0},{w:'u',x:0}];this.um=1;this.T=0;this.te=99;this.zam=99;this.rk=new Sprezyna(7,5.6);this.rkC=0;this.anK=.17;this.anW=.05;this.cisza=48;this.silne=0;this.dp=11;this.poza=[0,0,0,0,0].map(()=>new Sprezyna(3.2,3.1));this.pc=[0,0,0,0,0,0];this.nr=0;this.mr=2;this.lot=0;this.blask=0;this.faza=0;this.em0=0;this.rece=[0,0];
  this.sW=[new Sprezyna(26,4.2),new Sprezyna(30,5)];this.sS=[new Sprezyna(48,6.5),new Sprezyna(60,8)];this.sT=[new Sprezyna(14,6),new Sprezyna(18,7)]}
 uzyj(p){this.akt=p;let m=this.uc.get(p);if(!m)this.uc.set(p,m={});this.uk=m;this.g.useProgram(p)}
 async wczytaj(krok){const g=this.g,l=['tlo.webp','skrzydla.webp','aureola.webp','wlosy-tyl.webp','cialo.webp','wlosy-przod.webp','oczy.webp','usta.webp','oczy-smiech.webp','anioly.webp','wlosy-ramie.webp'],n='tT tS tA tB tC tP tO tU tL tN tK'.split(' ');
  await Promise.all(l.map(async(f,i)=>{const im=new Image();im.src=f;await im.decode();const t=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);g.generateMipmap(g.TEXTURE_2D);
   for(const[k,w]of[[g.TEXTURE_MIN_FILTER,i==7?g.LINEAR:g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,w);g.uniform1i(this.u(n[i]),i);krok?.()}));
  // klatki ciała: 19 osobnych warstw jednej tekstury
  // na telefonie w połowie rozdzielczości, bo ma mniej pamięci, a mały ekran i tak tego nie pokaże
  const F=Math.min(screen.width,screen.height)<700?2:1,KW=1372/F,KH=860/F;g.activeTexture(g.TEXTURE0+13);const t=g.createTexture();g.bindTexture(g.TEXTURE_2D_ARRAY,t);g.texStorage3D(g.TEXTURE_2D_ARRAY,3,g.RGBA8,KW,KH,KL);
  await Promise.all([0,1,2,3].map(async a=>{const im=new Image();im.src=`ciala${a}.webp`;await im.decode();for(let k=0;k<6&&a*6+k<KL;k++){const c=document.createElement('canvas');c.width=KW;c.height=KH;c.getContext('2d').drawImage(im,(k%2)*1372,Math.floor(k/2)*860,1372,860,0,0,KW,KH);g.activeTexture(g.TEXTURE0+13);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texSubImage3D(g.TEXTURE_2D_ARRAY,0,0,0,a*6+k,KW,KH,1,g.RGBA,g.UNSIGNED_BYTE,c)}}));
  g.activeTexture(g.TEXTURE0+13);g.generateMipmap(g.TEXTURE_2D_ARRAY);for(const[k,w]of[[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D_ARRAY,k,w);g.uniform1i(this.u('tF'),13)}
 // c: cele z kamery albo z własnego życia; emocja 0..1; sama: mruga bez kamery
 zamach(){this.zam=0;this.te=99;this.cisza=0;this.bl=false}
 // nowa sylwetka: przechył tułowia, opuszczenie, lewe i prawe ramię, biodra
 zmienSylwetke(){const P=[[0,0,0,0,0,0],[-24,3,8,-5,10,3],[22,2,-6,8,-10,6],[-10,-4,6,6,4,0],[14,5,-6,-4,-6,8],[-18,5,-5,7,8,12]];let n;do n=Math.floor(Math.random()*P.length);while(n==this.nr);this.nr=n;this.pc=P[n];this.rkC=P[n][5]/(KL-1);this.dp=22+Math.random()*22}
 krok(c,dt,emocja=0,sama=true,zlosc=0){const T=this.T+=dt,q=this.q,TE={u:13,a:48,o:42,s:8,z:14,wes:22,oL:32,oR:32,lookL:20,gy:18,ct:11,pi:11,rol:9,ru:4,sz:20};
  for(const n in q)q[n]+=((c[n]??0)-q[n])*(1-Math.exp(-dt*(TE[n]||11)));
  // usta: prowadzi najsilniejszy układ; zmiana układu to krótkie przeniknięcie, a przy domkniętych ustach nie widać jej wcale
  this.um=Math.min(1,this.um+dt/.065);const sil={u:q.u*.8,a:q.a,o:q.o,s:q.s*.7,z:q.z},t0=this.ust[1];if(this.um>=1){let naj=t0.w;for(const k in sil)if(sil[k]>sil[naj]+(sil[t0.w]<.12?.02:.14))naj=k;if(naj!=t0.w){this.ust=[{...t0},{w:naj,x:0}];this.um=0}}
  this.ust[1].x=q[this.ust[1].w];if(this.um<1)this.ust[0].x=q[this.ust[0].w];
  if(sama){this.mr-=dt;if(this.mr<-.15)this.mr=2+Math.random()*4}else this.mr=1;
  // głowa: miękkie ograniczenie, bo z jednego rysunku nie da się obrócić jej dalej
  const og=(x,m)=>m*Math.tanh(x/m),yaw=og(q.ct,24),pit=og(q.pi,18),rol=og(q.rol,.24);this.g3=[yaw*1.75,-pit*1.7,rol];
  // tułów idzie za głową z opóźnieniem, materiał i włosy za tułowiem
  this.dp-=dt;let zmiana=false;if(this.dp<0){this.zmienSylwetke();zmiana=true}const pz=this.poza.map((z,i)=>z.krok(this.pc[i],dt));this.pz=pz;
  // skrzydła anioła: rzadko. Złość lub bardzo silna emocja, a czasem zmiana sylwetki; zawsze z długą przerwą.
  this.cisza+=dt;this.silne=zlosc>.5||emocja>.85?this.silne+dt:0;if(this.silne>.35&&this.cisza>(zlosc>.5?40:75)||zmiana&&this.cisza>58&&(this.te==99&&!this.byl||Math.random()<.4)){this.byl=true;this.zamach()}
  {const z=this.zam+=dt,w=(a,b)=>{const x=cl((z-a)/(b-a));return x*x*(3-2*x)};// najpierw skrzydła powoli się unoszą, potem jeden szeroki ruch w dół i długi powrót
   const gora=w(0,1.55)*(1-w(1.55,2.35)),dol=w(1.55,2.35)*(1-w(2.9,7.5)),v=z>1.5&&z<3.4?Math.sin((z-1.5)/1.9*Math.PI*2):0;this.anK=.17+.16*gora-.36*dol+.012*Math.sin(T*.19);this.anW=.05+.05*gora+.26*Math.max(0,v)-.09*Math.max(0,-v)-.05*dol;
   // przy zamachu ręce rozkładają się razem ze skrzydłami
   if(z>1.1&&z<3.6)this.rkC=1;else if(z>=3.6&&z<3.8)this.rkC=this.pc[5]/(KL-1);
  // ręce: cel to zawsze gotowy rysunek, dlatego w spoczynku nic się nie rozmywa
  const c1=Math.round(Math.max(this.rkC,this.silne>.25&&zlosc<.3?.5:0)*(KL-1))/(KL-1),R=this.rk,p0=R.x;R.krok(c1,dt);if(Math.abs(R.v)<.02&&Math.abs(R.x-c1)<.012){R.x=c1;R.v=0}const dv=(R.x-p0)/dt;this.sS[0].v-=dv*dt*60;this.sS[1].v-=dv*dt*110;this.sW[1].v-=dv*dt*40;
   if(!this.bl&&z>1.75&&z<8){this.bl=true;this.te=0;for(const[o,v]of[[this.sW[0],70],[this.sW[1],-150],[this.sS[0],30],[this.sS[1],-60]])o.v+=v;this.lot=Math.max(this.lot,.6)}this.te=Math.min(99,this.te+dt);this.jas=this.te>6?0:Math.min(1,this.te/.22)*Math.exp(-Math.max(0,this.te-.35)*.85)}
  const bok=cl(c.bok||0,-1,1)*34,tx=this.sT[0].krok(yaw*.42+rol*38+3*Math.sin(T*.31)+pz[0]+bok,dt),ty=this.sT[1].krok(-pit*.18+1.5*Math.sin(T*.23+1)+pz[1],dt);this.tul=[tx,ty];
  const hx=yaw*1.1+rol*120+tx,hy=-pit*.8+ty,od=.5+.5*Math.sin(T*1.25);this.odd=od;
  this.wl=[this.sW[0].krok(hx,dt)-hx,this.sW[1].krok(hy,dt)-hy].map((x,i)=>og(x*1.3,i?16:30));
  // ręce raz na jakiś czas lekko poprawiają pozycję i pociągają za sobą suknię
  const rk=f=>{const a=Math.sin(T*.17+f)*Math.sin(T*.071+f*2.3);return 7*Math.sign(a)*Math.pow(Math.abs(a),1.6)};this.rece=[rk(.4),rk(2.9)];
  const mx=tx*1.4+this.rece[0]*.4-this.rece[1]*.4,my=ty+od*3+(this.rece[0]+this.rece[1])*.35;this.suk=[og((this.sS[0].krok(mx,dt)-mx)*1.6,9),og((this.sS[1].krok(my,dt)-my)*1.6,7)];
  // skrzydła duszy: spokojne, dopóki emocja się nie zmieni; wtedy trzepoczą i jaśnieją, a potem cichną
  const wz=Math.max(0,emocja-this.em0);this.em0+=(emocja-this.em0)*(1-Math.exp(-dt*1.6));this.lot=Math.min(1,Math.max(this.lot*Math.exp(-dt*.75),Math.min(1,wz*1.7),emocja*.22));
  this.faza+=dt*(1.1+15*Math.sqrt(this.lot));this.trz=.2+.06*Math.sin(T*.5)+(.05+.62*this.lot)*(.5-.5*Math.cos(this.faza));this.blask+=(.25+.2*Math.sin(T*.6)+this.lot*.9-this.blask)*(1-Math.exp(-dt*3));}
 rysuj(){const g=this.g,u=this.u,q=this.q,cv=this.cv,m=this.mr<=0?Math.sin(Math.min(1,-this.mr/.15)*Math.PI):0,z=o=>{const x=o<.72?1-Math.max(0,o)/.72:-(o-.72)/.5;return Math.max(x,m)};
  for(const P of[this.pz_,this.p]){if(!P)continue;this.uzyj(P);const maly=P==this.pz_;g.bindFramebuffer(g.FRAMEBUFFER,maly?this.fb:null);g.activeTexture(g.TEXTURE0+12);g.bindTexture(g.TEXTURE_2D,maly?null:this.tz);if(maly)g.viewport(0,0,240,240);else g.viewport(0,0,cv.width,cv.height);
  const f=(n,x)=>g.uniform1f(u(n),x),f2=(n,a,b)=>g.uniform2f(u(n),a,b);f('t',this.T);f('odd',this.odd);f('okno',this.okno||1714);f2('zam2',this.anK,this.anW);{const x=this.rk.x*(KL-1),a=Math.max(0,Math.min(KL-2,Math.floor(x))),m=cl((x-a-.3)/.4);g.uniform3f(u('kla'),a,a+1,m*m*(3-2*m))}f('trz',this.trz);f('blask',this.blask);f('te',this.te);f('jas',this.jas);g.uniform3f(u('poza'),this.pz[2],this.pz[3],this.pz[4]);f('rum',cl(q.ru,0,1.2));f('sz',cl(q.sz,-1,1));
  g.uniform3f(u('gl'),...this.g3);f2('tul',...this.tul);f2('suk',...this.suk);f2('wl',...this.wl);f2('rece',...this.rece);f2('oko',cl(q.lookL,-1,1)*9,cl(q.gy,-1.2,1)*6);f2('pow_',z(q.oL),z(q.oR));f2('brwi',q.byL,q.byR);f2('brwiW',q.biL,q.biR);{const z=1-cl(q.u,0,1);f2('kac',q.mcL*z*(1-q.s),q.mcR*z*(1-q.s))}f('wes',cl(q.wes));f('ustk',this.um);
  this.ust.forEach((w,i)=>{let r={u:0,a:2,o:3,s:4,z:5}[w.w],x=cl(w.x,0,w.w=='u'?2:1);if(x>1){r=1;x-=1}const K=r==0||r==3||r==5?[0,1,2,3,5,6,7]:[0,1,2,3,4,5,6,7],n=x*(K.length-1),a=Math.min(K.length-2,Math.floor(n));let m=n-a;if(K[a+1]-K[a]>1)m=cl((m-.35)/.3);g.uniform4f(u('ust'+i),r,K[a],K[a+1],m)});
  g.drawArrays(g.TRIANGLES,0,3)}}}
