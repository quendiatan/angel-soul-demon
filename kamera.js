// Kamera -> liczby, którymi porusza się portret. Obraz z kamery nigdzie się nie wyświetla i nigdzie nie jest wysyłany.
// Strony są jak w lustrze: Twoje lewe oko to oko po lewej stronie ekranu.
const CZUL={obrot:1.2,pochyl:1.15,usta:1.7,wzrok:1.5}; // czułość: większa liczba to mocniejsza reakcja
const deg=180/Math.PI,KRZYWE='DFJVW'; // KRZYWE: rysunki ust, które mają prawą i lewą stronę

// surowe pomiary z jednej klatki; m to macierz głowy (kolumnami), b to siły ruchów twarzy, l to punkty twarzy (już z proporcjami obrazu)
// Same siły ruchów słabo widzą mówienie, więc rozchylenie, szerokość i kąciki ust mierzymy wprost z punktów, w stosunku do rozstawu oczu.
function pomiar(m,b,l,t){const g=n=>b[n]||0,r={};for(const n of['eyeBlink','eyeWide','eyeSquint','browOuterUp','browDown','mouthSmile','mouthPress','mouthUpperUp','mouthLowerDown'])for(const[s,e]of[['L','Left'],['R','Right']])r[n+s]=g(n+e);
 for(const n of['browInnerUp','jawOpen','mouthRollLower','mouthRollUpper','mouthPucker','mouthFunnel','mouthShrugLower'])r[n]=g(n);
 const od=(a,b)=>[0,1,2].map(i=>l[a][i]-l[b][i]),dl=v=>Math.hypot(...v),E=dl(od(33,263)),y=od(152,10),Y=dl(y),wys=k=>{const v=od(13,k);return(v[0]*y[0]+v[1]*y[1]+v[2]*y[2])/Y/E};
 // grubość warg (dw, gw) i to, jak daleko w bok odsunięte są usta (bg)
 const ob=od(263,33),bg=[0,1,2].reduce((a,i)=>a+(l[61][i]+l[291][i]-l[33][i]-l[263][i])/2*ob[i],0)/E/E;
 const gap=dl(od(13,14))/E,dw=dl(od(14,17))/E;
 return{...r,gap,dw,gw:dl(od(0,13))/E,bg,jz:t?jezykZ(t,gap,dw,b):0,szer:dl(od(61,291))/E,kL:wys(291),kR:wys(61),yaw:-Math.atan2(m[8],m[10])*deg,pitch:Math.asin(cl(m[9],-1,1))*deg,rol:-Math.atan2(m[4],m[5]),
 lookL:g('eyeLookInLeft')-g('eyeLookOutLeft'),lookR:g('eyeLookOutRight')-g('eyeLookInRight'),
 ...szpara(l,E),bw:(wyb(l,55,133,y)+wyb(l,285,362,y))/2/Y/E,br:dl(od(107,336))/E,gy:(g('eyeLookDownLeft')+g('eyeLookDownRight')-g('eyeLookUpLeft')-g('eyeLookUpRight'))/2,bok:g('mouthRight')-g('mouthLeft')}}
// jak szeroko otwarte są oczy (e) i jak szerokie są na obrazie (w); prawdziwa odległość powiek mówi o wiele więcej niż gotowe „mrugnięcie” od 0 do 1
const OCZY={L:[263,362,386,374,385,380,387,373],R:[33,133,159,145,158,153,160,144]};
const wyb=(l,a,b,y)=>(l[b][0]-l[a][0])*y[0]+(l[b][1]-l[a][1])*y[1]+(l[b][2]-l[a][2])*y[2]; // jak wysoko nad kącikiem oka jest brew
function szpara(l,E){const r={};for(const s of'LR'){const o=OCZY[s],d=(a,b)=>Math.hypot(l[a][0]-l[b][0],l[a][1]-l[b][1],l[a][2]-l[b][2]);r['e'+s]=(d(o[2],o[3])+d(o[4],o[5])+d(o[6],o[7]))/3/E;r['w'+s]=Math.hypot(l[o[0]][0]-l[o[1]][0],l[o[0]][1]-l[o[1]][1])/E}return r}
const PUNKTY=[0,17,55,285,107,336,10,13,14,61,152,291,...OCZY.L,...OCZY.R],punkty=(l,w,h)=>Object.fromEntries(PUNKTY.map(k=>[k,[l[k].x*w,l[k].y*h,l[k].z*w]]));

// Wystawiony język. Biblioteka go nie zna, więc patrzymy na mały wycinek ust (40 na 48 punktów): przy otwartych ustach w środku zwykle jest ciemno albo widać zęby,
// a język daje jasny, czerwony pas od górnej wargi aż po dolną. Wycinek istnieje tylko w pamięci, przez ułamek sekundy.
let LATA=null;function lata(im,l,w,h){const g=LATA??=new OffscreenCanvas(40,48).getContext('2d',{willReadFrequently:true}),a=l[33],b=l[263],q=l[13],dx=(b.x-a.x)*w,dy=(b.y-a.y)*h,k=40/Math.hypot(dx,dy,(b.z-a.z)*w);
 g.setTransform(1,0,0,1,0,0);g.fillRect(0,0,40,48);g.translate(20,10);g.scale(k,k);g.rotate(-Math.atan2(dy,dx));g.translate(-q.x*w,-q.y*h);g.imageSmoothingQuality='high';g.drawImage(im,0,0);return g.getImageData(0,0,40,48).data}
function jezykZ(t,gap,dw,b){const sm=((b.mouthSmileLeft||0)+(b.mouthSmileRight||0))/2,jo=b.jawOpen||0;if(gap<.11||jo<.08||b.mouthPucker>.4)return 0;const n=t.length/1920,V=[],C=[],kon=Math.min(48,Math.max(14,Math.round(10+(gap+dw*.5)*40)));
 for(let y=12;y<kon;y++){let r=0,g=0,u=0;for(let x=15;x<25;x++){const i=(y*40+x)*n;r+=t[i]/10;g+=t[i+1]/10;u+=t[i+2]/10}V.push(r);C.push((r-g)/(r+g+u+30))}
 const S=[...V].sort((a,b)=>a-b),jas=Math.min(...V)/S[Math.round((S.length-1)*.8)],cz=Math.min(...C.slice(V.length/3|0))/Math.max(.02,...C);
 // przy szerokim uśmiechu i śmiechu język bywa widać w środku, więc wtedy musi być naprawdę wyraźny
 return prog(jas,.6,.74)*prog(cz,.44,.58)*prog(gap,.11,.15)*prog(jo,.09,.16)*Math.max(1-prog(sm,.25,.4),prog(jo,.17,.23)*prog(gap,.24,.29)*prog(jas,.74,.84))}

// Punkt zero: środkowa wartość z pierwszych klatek, bo kamera zwykle patrzy trochę z góry, a każda twarz w spoczynku jest inna.
const POZA=new Set(['yaw','pitch','rol','lookL','lookR','gy','bok','szer','kL','kR','eL','eR','wL','wR','bw','br','dw','gw','bg']),GORA={eyeSquintL:.75,eyeSquintR:.75,browDownL:.7,browDownR:.7,mouthSmileL:.2,mouthSmileR:.2,gap:.03};
// Pierwsze klatki bywają złe (ktoś patrzy jeszcze w dół na przycisk), więc przez następne 8 sekund punkt zero poprawia się sam na spokojnych chwilach.
// Potem powoli dostraja się już tylko wzrok i szerokość oczu, bo ludzie poprawiają się na krześle i patrzą w inne miejsce ekranu.
const WZROK=['lookL','lookR','gy','eL','eR','wL','wR'];
class Zero{constructor(){this.od()}od(){this.l=[];this.z=null;this.c=null;this.s=[];this.T=0;this.o=this.r=0}
 srodek(l,k){const s=l.map(q=>q[k]).sort((a,b)=>a-b),m=s[s.length>>1];return POZA.has(k)?m:Math.min(m,GORA[k]??.35)}
 dodaj(p,dt=.033){if(!this.z){this.l.push(p);if(this.l.length<24)return false;this.z={};for(const k in p)this.z[k]=this.srodek(this.l,k);this.c={...this.z};return true}
  const z=this.z,S=this.s;this.T+=dt;this.o+=dt;this.r+=dt;
  if(this.o>.1){this.o=0;const spokoj=(p.mouthSmileL+p.mouthSmileR)/2<Math.max(.25,z.mouthSmileL+.12)&&p.gap<z.gap+.05&&p.mouthPucker<z.mouthPucker+.3&&Math.abs(p.yaw-(this.T<8?0:z.yaw))<(this.T<8?22:12)&&(p.eL+p.eR)>.55*(z.eL+z.eR);if(spokoj){S.push(p);if(S.length>200)S.shift()}}
  if(this.r>.5&&S.length>=20){this.r=0;const k=this.T<8.5?Object.keys(z):WZROK;for(const n of k)this.c[n]=this.srodek(S,n)}
  const a=1-Math.exp(-dt/(this.T<9?.6:3));for(const n in z)z[n]+=(this.c[n]-z[n])*a;return true}}

// Czytnik pamięta ostatnią sekundę: odróżnia mówienie od miny i pilnuje, żeby mina nie migała.
// Przy mówieniu usta ciągle zmieniają kierunek; mina idzie w jedną stronę i zostaje. akt to droga ust minus to, co z niej zostało.
const prog=(x,a,b)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
class Czytnik{constructor(){this.h=[];this.mowa=0;this.s={};this.ow={h:[],f:1,d:0,zam:false,t:0,tj:0,jedno:0,m:1,dno:.22}}
 klatka(p,z,dt){const H=this.h;this.dt=dt;for(const q of H)q.w+=dt;H.push({w:0,g:p.gap,sz:p.szer,L:p.mouthSmileL,R:p.mouthSmileR});while(H.length>2&&H[0].w>.95)H.shift();
  let a=0;for(const[k,u]of[['g',1],['sz',.6]]){let d=0;for(let i=1;i<H.length;i++)d+=Math.abs(H[i][k]-H[i-1][k]);a+=(d-Math.abs(H[H.length-1][k]-H[0][k]))*u}this.akt=a;
  // samo uśmiechnięcie się i powrót to jeden zwrot, mowa ma ich kilka na sekundę
  let zw=0,kier=0,e=H[0].g;for(const q of H){const d=q.g-e;if(kier>=0&&d<-.022){if(kier)zw++;kier=-1;e=q.g}else if(kier<=0&&d>.022){if(kier)zw++;kier=1;e=q.g}else if(kier*d>0)e=q.g}
  const cel=prog(a,.15,.32)*(zw>1?1:zw?.3:0);this.mowa+=(cel-this.mowa)*(1-Math.exp(-dt*(cel>this.mowa?12:3.2)))}
 // Powieki. f: 1 to Twoje zwykłe otwarcie, 0 zamknięte, powyżej 1 wytrzeszczone. Kaja idzie za f płynnie, a zamyka oczy tylko wtedy, gdy Ty je zamykasz.
 powieki(p,z,dt){const O=this.ow,zs=(z.eL+z.eR)/2;if(O.zs)O.m=Math.max(Math.min(O.m,1),O.m*O.zs/zs);O.zs=zs;const E=Math.max(zs,.055)*O.m,D=O.dno*E,f=s=>cl((p['e'+s]*cl(zs/z['e'+s],.88,1.14)-D)/(E-D),0,2),a=f('L'),b=f('R');
  // przy obrocie głowy dalsze oko widać słabo, więc liczy się bliższe
  const wl=p.wL**4,wr=p.wR**4,u=wl/(wl+wr),widac=prog(Math.min(u,1-u),.12,.28),sr=lerp(a*u+b*(1-u),(a+b)/2,widac),rz=(a-b)*widac;
  // powolne dostrojenie: gdy ktoś zaczął ze zmrużonymi oczami, zwykłe otwarcie nie może zostać wytrzeszczem
  O.dl=sr>1.35?(O.dl||0)+dt:0;if(sr>.6)O.m=cl(O.m*(1+(Math.min(sr,1.6)-1)*dt/(O.dl>2.5?4:40)),.8,2);
  // jak wąskie jest Twoje oko, gdy jest zamknięte: uczymy się tego z mrugnięć, żeby spuszczony wzrok nie był mylony z zamkniętymi oczami
  {const g=Math.min(p.eL/z.eL,p.eR/z.eR)*zs/E;if(g<O.dno+.03&&widac>.5)O.dno+=(cl(g,.13,.3)-O.dno)*Math.min(1,dt*(g<O.dno?6:.6))}
  O.h.push([0,sr]);for(const q of O.h)q[0]+=dt;while(O.h[0][0]>.26+dt)O.h.shift();const szczyt=Math.max(...O.h.map(q=>q[1]));
  // mrugnięcie to szybki spadek; powolne przymykanie zostawia wąską szparę
  O.t+=dt;const mrug=szczyt-sr>.45&&sr<.5&&Math.min(a,b)<.45&&Math.max(a,b)<.62;
  if(!O.zam&&(mrug&&!(O.ost<.3)||sr<(p.gy-z.gy>.3?.05:.1))){O.zam=true;O.t=0}else if(O.zam&&O.t>.07&&(sr>(O.t<.3?.4:.2)&&!mrug||O.t>.17&&sr>.09&&p.gy-z.gy>.25)){O.zam=false;O.ost=0}
  O.ost=(O.ost??1)+dt;
  // jedno oko: dopiero wyraźne i przytrzymane
  const jest=Math.abs(rz)>.5&&Math.min(a,b)<.28&&Math.max(a,b)>.5&&!O.zam;O.tj=jest?O.tj+dt:0;if(O.tj>=.13)O.jedno=rz<0?-1:1;else if(O.jedno&&(Math.abs(rz)<.32||O.zam))O.jedno=0;
  // drobne drżenie znika, większy ruch przechodzi od razu
  const r=Math.abs(sr-O.f);O.f+=(sr-O.f)*(1-Math.exp(-dt*(3+70*Math.max(0,r-.04))));O.d+=(rz-O.d)*(1-Math.exp(-dt*4));
  const d=Math.sign(O.d)*Math.max(0,Math.abs(O.d)-.14)*.8,na=v=>v<1?Math.max(p.gy-z.gy>.25?.36:.2,.72*Math.pow(v,.78)):Math.min(1.2,.72+(v-1)*.85);
  O.oL=O.zam||O.jedno<0?0:na(O.jedno?Math.max(.6,a):O.f+d/2);O.oR=O.zam||O.jedno>0?0:na(O.jedno?Math.max(.6,b):O.f-d/2);O.sr=O.f;return O}
 // Siła uśmiechu 0..1, bez progów: ile uśmiechu u Ciebie, tyle u Kai. Rośnie od uśmiechu, który trwa, a schodzi dopiero, gdy naprawdę zejdzie z twarzy, więc śmiech nie urywa się między falami.
 sila(sm,sur,dt){const w=this.obw??0,e=Math.max(sm,w-dt*1.9,Math.min(sur,1)*prog(w,.22,.42));this.obw=e;const c=Math.pow(cl((e-.07)/.55),1.15);this.moc=(this.moc??0)+(c-(this.moc??0))*(1-Math.exp(-dt*(c>(this.moc??0)?13:6)));return this.moc}
 // uśmiech przy mówieniu liczy się dopiero, gdy trwa: bierzemy najmniejszy z ostatnich 0,6 s
 trwa(k,x){let m=x;for(const q of this.h)if(q.w<.6)m=Math.min(m,q[k]);return lerp(x,m,this.mowa)}
 // Odcień miny 0..1. Nic się tu nie włącza ani nie wyłącza: odcień płynnie narasta i opada razem z Twoją twarzą, a kilka naraz się sumuje.
 // po: jak spokojnie narasta, trzyma: jak długo wybrzmiewa (sekundy)
 poz(n,x,po=.08,trzyma=0){const l=this.s[n]??0,c=cl(x);const r=l+(c-l)*(1-Math.exp(-this.dt/(c>l?.03+po*.8:.09+trzyma)));return this.s[n]=r<.004?0:r}}

// Miny, które Kaja robi sama w reakcji na kamerę. p: rysunek miny, jak: podpowiedź na przycisku.
const obie=(n,v)=>({[n+'L']:v,[n+'R']:v});
const Z_KAMERY={
 cien:{n:'Cień uśmiechu',jak:'uśmiechnij się lekko',p:{lan:'S',lt:.9,mcL:.38,mcR:.55,...obie('o',.68),...obie('by',.14),...obie('bi',-.4),gy:.1,zr:1.15,ru:.3,zy:1}},
 zyczliwy:{n:'Życzliwy uśmiech',jak:'uśmiechnij się wyraźnie',p:{lan:'A',lt:1,mo:.2,...obie('mc',.9),...obie('o',.93),...obie('dl',.3),...obie('by',.3),...obie('bi',-.8),zr:1.3,ru:.4,zy:1}},
 smiech:{n:'Szczery śmiech',jak:'roześmiej się',p:{lan:'A',lt:3,...obie('mc',1),mo:.85,...obie('o',0),wes:1,...obie('by',.3),ru:.6,zy:.8}},
 chochlik:{n:'Chochlik',jak:'wyszczerz zaciśnięte zęby albo uśmiechnij się z brodą w dół, patrząc w ekran',p:{lan:'B',lt:1,...obie('mc',1.1),mo:.1,...obie('dl',.32),...obie('o',.74),...obie('by',.12),...obie('bi',.8),zr:.9}},
 krzywy:{n:'Krzywy uśmieszek',jak:'unieś jeden kącik ust',p:{lan:'D',lt:1,mcL:.1,mcR:1.05,ux:.25,mo:.1,...obie('dl',.18),...obie('o',.86),byR:.42,byL:.1,biL:.25,biR:.1}},
 wstyd:{n:'Zawstydzona',jak:'uśmiechnij się i spuść wzrok',p:{lan:'C',lt:1,...obie('mc',.6),mo:.1,...obie('o',.86),...obie('by',.35),...obie('bi',-1),gy:.35,zr:1.2,ru:1.3,zy:1,hy:.2}},
 wdol:{n:'Spuszcza wzrok',jak:'popatrz w dół',p:{gy:.75,...obie('o',.5),...obie('bi',-.4),...obie('by',.08),...obie('mc',-.08),zr:1.1}},
 milczy:{n:'Przemilcza',jak:'zaciśnij usta',p:{lan:'N',lt:.85,mp:.95,mcL:-.16,mcR:-.05,...obie('bi',-.25),...obie('o',.62)}},
 brwi:{n:'Ciche zdziwienie',jak:'unieś same brwi',p:{...obie('by',.62),...obie('bi',-.25),...obie('o',1),mp:.15,zr:.9}},
 brew:{n:'Powątpiewa',jak:'unieś jedną brew',p:{byR:.95,byL:-.12,biL:.35,biR:0,...obie('o',.6),mcL:-.12,mcR:.06}},
 skupienie:{n:'Skupiona',jak:'lekko ściągnij brwi',p:{...obie('bi',.45),...obie('by',-.12),...obie('o',.56),...obie('dl',.2),mp:.3,zr:.9}},
 zdziwienie:{n:'Zdziwienie',jak:'unieś brwi i otwórz usta',p:{...obie('o',1.22),...obie('by',.95),mo:.8,sz:-.55,zr:.6}},
 smutek:{n:'Smutek',jak:'zrób podkówkę',p:{lan:'K',lt:1,...obie('mc',-.6),...obie('o',.86),...obie('bi',-.95),...obie('by',.35),gy:-.1,zr:1.4}},
 zlosc:{n:'Złość',jak:'zmarszcz brwi',p:{...obie('bi',.95),...obie('by',-.35),...obie('o',.6),...obie('dl',.35),...obie('mc',-.35),mp:.35,zr:.75}},
 dziobek:{n:'Dzióbek',jak:'ściągnij usta i przytrzymaj',p:{lan:'O',lt:1,dz:1,...obie('mc',0),...obie('o',.8),...obie('by',.35),...obie('bi',-.3),ru:.45,zr:1.15}},
 ucieka:{n:'Ucieka wzrokiem',jak:'uśmiechnij się i popatrz w bok',p:{...obie('look',.75),mcL:.5,mcR:.6,...obie('by',.22),...obie('bi',-.35),ru:.55,zr:1.1,zy:1}},
 szuka:{n:'Szuka słowa',jak:'mów i popatrz w bok',p:{...obie('look',-.7),gy:-.2,mo:.22,...obie('by',.28),...obie('bi',-.35),...obie('o',.74),zr:1.1}},
 blogo:{n:'Uśmiech z zamkniętymi oczami',jak:'uśmiechnij się i zamknij oczy',p:{lan:'S',lt:2,...obie('o',0),...obie('mc',.6),...obie('by',.22),...obie('bi',-.25),ru:.45,zy:1}},
 zasluchana:{n:'Zasłuchana',jak:'przymknij powieki i rozchyl usta',p:{lan:'G',lt:.8,...obie('o',.52),mo:.14,...obie('by',.12),...obie('bi',-.35),zr:1.25}},
 przechyl:{n:'Przechyla głowę',jak:'przechyl głowę na bok',p:{rol:.14,byR:.3,byL:.08,...obie('bi',-.28),mcR:.22,mcL:.12,...obie('o',.66),zr:1.1,zy:1}},
 mruzy:{n:'Mruży oczy',jak:'zmruż oczy',p:{...obie('o',.5),...obie('dl',.6),...obie('bi',.4),byR:.25,mp:.3}},
 gora:{n:'Przewraca oczami',jak:'popatrz wysoko w górę',p:{gy:-1.7,...obie('o',.9),...obie('by',.3),mcL:-.35,mcR:-.1,mp:.3}},
 ukos:{n:'Zerka z ukosa',jak:'popatrz mocno w bok',p:{...obie('look',.95),...obie('o',.6),byR:.45,biL:.25,mcR:.15}},
 oczko:{n:'Oczko',jak:'mrugnij jednym okiem',p:{oR:0,oL:.85,byL:.3,byR:-.1,mcR:.75,mcL:.35,zy:.6,ru:.3}},
 zaduma:{n:'Zaduma',jak:'zamknij oczy na chwilę',p:{...obie('o',0),...obie('by',.15),...obie('bi',-.35),...obie('mc',.3),zy:.8,ru:.25}},
 wystawia:{n:'Wystawia język',jak:'wystaw język i przytrzymaj',p:{jez:1,mo:.45,...obie('mc',.45),...obie('o',.8),...obie('by',.2)}},
 przygryza:{n:'Przygryza wargę',jak:'wciągnij dolną wargę pod zęby',p:{lan:'T',lt:1,...obie('o',.66),...obie('by',.1),...obie('bi',-.45),...obie('look',-.35),gy:.15,ru:.25}},
 skrzywiona:{n:'Krzywi się',jak:'odsuń rozchylone usta w bok',p:{lan:'W',lt:1,...obie('o',.6),byR:.35,biL:.2,...obie('look',.5),...obie('dl',.2)}},
 grzywka:{n:'Kryje się za grzywką',jak:'pochyl głowę',p:{gr:.9,hy:.55,...obie('bi',-.45),...obie('o',.62)}}};

// Wzorce: układy twarzy odczytane ze stopklatek i narysowane na Kai od nowa. Kamera rozpoznaje je i nakłada częściowo, przycisk pokazuje cały wzorzec. ct obrót, pi góra i dół, rol przechył głowy.
const WZORCE=[{n:"2. Powstrzymuje uśmiech",p:{lan:'E',lt:1,pu:1,mcL:0.35,mcR:0.35,oL:0.6,oR:0.6,dlL:0.5,dlR:0.5,biL:-0.55,biR:-0.55,byL:0.22,byR:0.22,ru:0.6,lookL:0.1,lookR:0.1,ct:-3},k:"powstrzymuje",jak:"zaciśnij usta w trakcie uśmiechu"},
 {n:"3. Krzywy kącik",p:{lan:'F',lt:1,mcL:0.05,mcR:0.85,ux:0.35,mp:0.2,byL:0.15,byR:0.8,biL:-0.2,biR:-0.2,oL:0.62,oR:0.82,lookL:-0.6,lookR:-0.6,gy:0.1,rol:0.2,ct:-3}},
 {n:"4. Szuka myśli",p:{lan:'G',lt:1,oL:0,oR:0,byL:0.7,byR:0.7,biL:-0.45,biR:-0.45,mo:0.16,zb:0.4,sz:0.1,pi:14,ct:-4},k:"mysli",jak:"zamknij oczy, unieś głowę i rozchyl usta"},
 {n:"5. Zażenowany grymas",p:{lan:'H',lt:1,oL:0,oR:0,byL:0.5,byR:0.5,biL:-0.55,biR:-0.55,mo:0.15,zb:1,sz:0.85,mcL:-0.3,mcR:-0.3,ct:13,rol:0.03},k:"grymas",jak:"rozciągnij usta i pokaż zęby bez uśmiechu"},
 {n:"6. Zerka spod grzywki",p:{oL:0.62,oR:0.58,dlL:0.35,dlR:0.35,lookL:-0.6,lookR:-0.6,gy:-0.5,biL:0.15,biR:0.15,byL:0.1,byR:0.1,mcL:1,mcR:0.8,lan:"A",lt:1.1,ru:0.5,pi:-15,ct:-8,rol:0.06,gr:0.2}},
 {n:"8. Ulga",p:{lan:'S',lt:2,oL:0,oR:0,byL:0.3,byR:0.3,biL:-0.4,biR:-0.4,pu:0.55,mcL:0.2,mcR:0.2,ru:0.25,ct:4,rol:-0.08},k:"ulga",jak:"zamknij oczy i lekko zmruż policzki"},
 {n:"9. Kwaśna mina",p:{lan:'J',lt:1,oL:0.42,oR:0.5,dlL:0.35,dlR:0.35,lookL:0.5,lookR:0.5,byL:0.35,byR:0.1,biL:0.1,biR:0.1,nos:0.3,dz:0.25,mcL:-0.25,mcR:0.08,ux:-0.2,mp:0.3,ct:13,pi:5},k:"kwasna",jak:"zbierz usta i zmruż oczy"},
 {n:"10. Smutek w środku",p:{lan:'K',lt:1,oL:0,oR:0,byL:0.4,byR:0.4,biL:-0.85,biR:-0.85,mcL:-0.5,mcR:-0.5,dz:0.15,pi:-2,ct:-4,rol:-0.07}},
 {n:"11. Zadowolona z siebie",p:{lan:'F',lt:1,lr:true,oL:0.42,oR:0.4,dlL:0.45,dlR:0.45,lookL:0.35,lookR:0.35,byL:0.12,byR:0.12,mcL:0.9,mcR:0.2,ux:-0.25,mp:0.15,ct:20,pi:8,rol:0.12,ru:0.2},k:"zadowolona",jak:"zaciśnij usta z jednej strony i zmruż oczy"},
 {n:"12. Błogi uśmiech",p:{oL:0,oR:0,byL:0.4,byR:0.4,biL:-0.35,biR:-0.35,lan:"A",lt:1.2,mcL:0.8,mcR:0.8,zy:1,ru:0.45,ct:12,pi:12,rol:0.14},k:"blogi",jak:"uśmiechnij się z zębami i zamknij oczy"},
 {n:"13. Uuu",p:{lan:'M',lt:1,oL:0.5,oR:0.5,byL:0.35,byR:0.35,biL:0.25,biR:0.25,dz:0.55,sz:-1,mo:0.34,mcL:0,mcR:0},k:"uuu",jak:"zrób długie „u”"},
 {n:"14. Ugryzła się w język",p:{lan:'N',lt:1,oL:0.52,oR:0.52,gy:0.5,byL:0.55,byR:0.55,biL:-0.65,biR:-0.65,mp:1,sz:0.5,mcL:0.05,mcR:0.05},k:"jezyk",jak:"zaciśnij usta i spuść wzrok"},
 {n:"15. Niewinna",p:{lan:'O',lt:1,oL:0.92,oR:0.92,lookL:0.85,lookR:0.85,gy:0,byL:0.75,byR:0.75,biL:-0.4,biR:-0.4,dz:0.35,mcL:0.05,mcR:0.05,zr:1.2,ct:5},k:"niewinna",jak:"unieś brwi i popatrz w bok"},
 {n:"16. Oburzone och",p:{lan:'P',lt:1,oL:0.62,oR:0.62,byL:0.1,byR:0.1,biL:0.4,biR:0.4,mo:0.75,sz:-0.9,dz:0.3,gy:0,zr:0.85,nos:0.15},k:"och",jak:"zrób duże „o”"},
 {n:"17. Nieufna",p:{lan:'V',lt:1,oL:0.6,oR:0.72,lookL:0.75,lookR:0.75,gy:-0.25,byL:-0.1,byR:0.5,biL:0.45,biR:0.1,mcL:-0.1,mcR:-0.3,mp:0.35,pi:-10,ct:3},k:"nieufna",jak:"pochyl głowę i spójrz z ukosa"},
 {n:"18. Rozmarzona",p:{lan:'S',lt:.9,oL:0.78,oR:0.78,lookL:0.8,lookR:0.8,gy:-0.2,byL:0.45,byR:0.45,biL:-0.4,biR:-0.4,mo:0.18,zb:0.3,mcL:0.3,mcR:0.3,zr:1.3,ct:22,pi:8,rol:0.17},k:"rozmarzona",jak:"unieś głowę i popatrz w bok"}];

// pomiar bez punktu zero -> cele dla portretu. R: Czytnik
function cele(p,z,R=new Czytnik(),dt=.033){const o=(k,s=1)=>Math.max(0,p[k]-z[k])/(1-z[k])*s,c={...NEUTRAL};R.klatka(p,z,dt);const mowa=R.mowa,cisza=1-mowa;
 const po=R.powieki(p,z,dt),jedno=po.jedno,mL=po.oL?cl((1-po.oL/.72)*1.25):1,mR=po.oR?cl((1-po.oR/.72)*1.25):1,szeroko=prog(po.sr,1.18,1.5);
 const szer=Math.max((o('eyeWideL')+o('eyeWideR'))/2,szeroko*.4),sq=(o('eyeSquintL')+o('eyeSquintR'))/2,bd=(o('browDownL')+o('browDownR'))/2;
 for(const s of'LR'){c['o'+s]=po['o'+s];c['dl'+s]=cl(o('eyeSquint'+s,1.1));
  const wg=o('browInnerUp',.5)+o('browOuterUp'+s,.6);c['by'+s]=cl(wg*1.5-o('browDown'+s,.6),-.5,1.2)*lerp(1,.85,mowa);c['bi'+s]=cl(o('browDown'+s,1.3)-Math.max(0,o('browInnerUp')-o('browOuterUp'+s))*.95,-1,1)*lerp(1,.8,mowa);
  c['look'+s]=cl((p['look'+s]-z['look'+s])*CZUL.wzrok,-1.1,1.1)}
 // wzrok razem, chyba że to prawdziwy zez
 if(c.lookL-c.lookR<1)c.lookL=c.lookR=(c.lookL+c.lookR)/2;
 {const b=c.byL-c.byR,w=.35*prog(Math.abs(b),.1,.35);c.byL+=b*w;c.byR-=b*w}
 const gy=p.gy-z.gy;c.gy=cl(gy*(gy<0?2.4:1.3),-1.75,.9);{const w=prog(-c.gy,.35,.8);for(const s of'LR')if(c['o'+s]>.3)c['o'+s]=lerp(c['o'+s],Math.max(c['o'+s],.66),w)}
 c.ct=(p.yaw-z.yaw)*CZUL.obrot;c.pi=(p.pitch-z.pitch)*CZUL.pochyl;c.rol=cl((p.rol-z.rol)*.85,-.45,.45);

 // --- usta: najpierw kształt mówienia, potem uśmiech ---
 const uL=Math.max(0,R.trwa('L',p.mouthSmileL)-z.mouthSmileL)/(1-z.mouthSmileL),uR=Math.max(0,R.trwa('R',p.mouthSmileR)-z.mouthSmileR)/(1-z.mouthSmileR),wr=p.szer/z.szer-1,sur0=(o('mouthSmileL')+o('mouthSmileR'))/2,gor0=(o('mouthUpperUpL')+o('mouthUpperUpR'))/2,dol0=(o('mouthLowerDownL')+o('mouthLowerDownR'))/2,grym=R.poz('grymas',prog(wr,.05,.12)*prog(p.gap-z.gap,.03,.07)*(1-prog(p.gap-z.gap,.14,.2))*prog(Math.min(gor0,dol0),.07,.17)*(1-prog(sur0,.38,.55))*lerp(1,.5,mowa),.06,.1),sm=Math.max((uL+uR)/2,sur0*prog(sur0,.34,.6)*prog(wr,.08,.18))*(1-.8*grym),us=Math.max(cl((sm-.05)/.33),R.moc||0),otw=Math.max(0,p.gap-z.gap-.012);
 c.otw=otw;c.mo=cl(Math.pow(otw/.27,.8)*(CZUL.usta/1.7)*lerp(1.12,.85,us),0,1.35);
 // „u” i „o” zbierają usta, „i” i „e” je rozciągają; „m”, „b”, „p” zaciskają, „f” i „w” chowają dolną wargę pod zęby
 c.sz=cl(wr*3.7,-1,1);if(c.sz>0)c.sz*=1-us;c.fw=cl(o('mouthRollLower',1.8)-.2)*mowa*cl(1-c.mo*2.5);c.mp=Math.max(mowa*.4*(1-prog(otw,.002,.02)),cl((o('mouthPressL')+o('mouthPressR'))*.65)*cisza*(1-prog(otw,.01,.03))*(1-us));
 const gorna=(o('mouthUpperUpL')+o('mouthUpperUpR'))/2,dolna=(o('mouthLowerDownL')+o('mouthLowerDownR'))/2;c.zb=Math.max(cl(gorna*1.3+dolna*1.2+Math.max(0,c.sz)*.7-.12)*cl(c.mo*6)*(1-prog(-c.sz,.1,.5))*(1-us),0);
 // zęby zaciśnięte: usta rozchylone, a szczęka nie opadła
 const szcz=(1-prog(p.jawOpen-z.jawOpen,.03,.09))*prog(otw,.035,.07)*(1-prog(otw,.16,.22))*prog(gorna+dolna+Math.max(0,c.sz),.12,.35);c.zb=Math.max(c.zb,szcz*.95*(1-us));c.mo=lerp(c.mo,Math.min(c.mo,.13),szcz);
 c.ug=cl(o('mouthRollLower',1.4)-.3)*cisza*(1-prog(otw,.01,.04));const wb=z.bok-p.bok,bgr=(p.bg-z.bg)*(1-prog(Math.abs(c.ct),14,28)),wbk=cl(Math.sign(wb)*prog(Math.abs(wb),.12,.38)+Math.sign(bgr)*prog(Math.abs(bgr),.03,.075)*.9,-1,1)*cisza;c.ux=-.22*wbk;
 const A=(uL-uR)*.8+((p.kL-z.kL)-(p.kR-z.kR))*4+.6*wbk,aP=((p.mouthPressL-z.mouthPressL)-(p.mouthPressR-z.mouthPressR))*(1-prog(otw,.01,.04)),press=Math.max(o('mouthPressL'),o('mouthPressR')),zamk=1-prog(otw,.004,.025),kd=(p.kL+p.kR-z.kL-z.kR)/2,szcze=p.jawOpen-z.jawOpen;
 const sur=sur0*(1-.8*grym),moc=R.sila(sm,sur,dt)*(1-.75*grym),u=Math.max(us,moc),bezU=1-u;
 // przygryziona warga: dolna warga robi się dużo cieńsza, a górna prawie nie (przy zwykłym zaciśnięciu cienieją obie)
 const cd=1-p.dw/z.dw,cg=1-p.gw/z.gw,gryz=R.poz('gryzie',Math.max(prog(cd,.17,.32)*(1-prog(cg,.2,.34)),prog(o('mouthRollLower'),.3,.65)*(1-prog(o('mouthRollUpper'),.45,.8)))*(1-prog(otw,.02,.05))*(1-moc)*cisza*(1-prog(o('mouthPucker'),.4,.7)),.08,.1);
 // powstrzymywany uśmiech: usta zaciśnięte zaraz po uśmiechu albo razem z nim
 R.pam=Math.max(moc,(R.pam??0)-dt*.3);const powst=R.poz('powstrzymuje',zamk*prog(Math.max(press,o('mouthShrugLower')*.8),.13,.31)*Math.max(prog(R.pam,.12,.45),us*.8,prog(Math.min(press*1.3,o('mouthShrugLower')),.2,.4))*(1-prog(moc,.6,.9))*(1-gryz),.12,.15);
 // kąciki ust: każdy osobno, w górę i w dół, w takim stopniu jak u Ciebie
 const smut=Math.max(prog(-kd,.008,.04)*(1-prog(otw,.01,.05)),prog(o('mouthShrugLower'),.08,.3)*.9)*(1-prog(Math.abs(c.pi),8,15)*.6)*bezU*lerp(1,.4,mowa)*(1-.9*powst)*(1-gryz)*(1-prog(o('mouthPucker'),.45,.8));
 for(const s of'LR'){const v=s=='L'?uL:uR,w=Math.max(v,Math.min(moc,.25+v*1.3));c['mc'+s]=cl(w*(.8+.35*moc)+(s=='L'?1:-1)*cl(A,-.6,.6)*.22*u,0,1.05)-smut*.75}
 {const w=prog(Math.abs(aP),.16,.42)*(1-moc)*(1-powst);if(w>0){const k=aP>0?'mcL':'mcR';c[k]=Math.max(c[k],.85*w);c.ux+=(aP>0?-1:1)*.25*w;R.poz('zadowolona',w*Math.max(.55,prog((mL+mR)/2,.2,.5)),.1,.1)}else R.poz('zadowolona',0,.1,.1)}
 c.dz=prog(o('mouthPucker'),.4,.9)*(1-prog(c.mo,.15,.4))*bezU*lerp(1,.2,mowa);c.zy=u;

 // --- odcienie: rozpoznany nastrój tylko lekko dociąga to, co i tak widać z Twojej twarzy ---
 const krz=prog(Math.abs(A),.22,.6),nis=1-p.bw/z.bw,bdA=(p.browDownL+p.browDownR-z.browDownL-z.browDownR)/2,oczy=(mL+mR)/2,X={},opada=Math.max(prog(szcze,.09,.22),prog(otw,.15,.24));
 // chochlik: szczerzenie zębów (dolna warga schodzi, a szczęka zostaje), broda w dół i spojrzenie spod brwi, ściągnięta albo uniesiona jedna brew. Każdy znak dokłada swoje, żaden nie jest konieczny.
 const spodelba=prog(-c.pi,5,12)*prog(-c.gy,.06,.36),zmarsz=Math.max(prog(bdA,.06,.2),prog(nis,.06,.14)*prog(1-p.br/z.br,.01,.05)*(1-prog(Math.abs(c.pi),6,10))),brewki=prog(Math.abs(c.byL-c.byR),.35,.75),szczerz=prog(dolna,.17,.34)*prog(gorna,.15,.4)*prog(otw,.025,.06)*(1-prog(szcze,.14,.26))*(1-prog(otw,.15,.22)),chytre=prog(oczy+sq*.4,.2,.5);
 // Same ściągnięte brwi to za mało: przy zwykłym śmiechu ze zmrużonymi oczami brwi też schodzą. Chochlik patrzy na Ciebie, więc przy spuszczonym wzroku go nie ma.
 const znaki=(1-(1-.85*szczerz)*(1-.88*spodelba)*(1-.75*zmarsz*(1-chytre))*(1-.5*brewki)*(1-.35*krz)*(1-.2*chytre*(1-opada)))*(1-prog(c.gy,.35,.65))*(1-.65*prog(Math.abs(c.lookL),.45,.8));
 X.chochlik=R.poz('chochlik',prog(moc,.4,.8)*prog(znaki,.4,.8)*(1-.6*opada*prog(oczy,.3,.6)),.3,.12);
 const wbok=prog(Math.abs(c.ct),13,24);
 X.smiech=R.poz('smiech',(1-wbok)*moc*prog(Math.max(sm,sur),.4,.66)*prog(oczy+sq*.5,.3,.58)*Math.max(.82,opada)*(1-prog(c.gy,.3,.5)*(1-prog(sq,.12,.3))*(1-prog(otw,.12,.2))*(po.zam?0:1))*(jedno?0:1)*(1-X.chochlik*.8),.05,.28);
 const bok=prog(Math.abs(c.lookL),.2,.6),wd=Math.max(prog(c.gy,.2,.6),prog(-c.pi,6,15)*(1-spodelba)),bw2=(c.byL+c.byR)/2,dby=(c.byL-c.byR)/1.7;
 X.krzywy=R.poz('krzywy',Math.max(u,Math.abs(wbk))*krz*(1-X.smiech),.1,.1);
 X.wstyd=R.poz('wstyd',us*wd*(1-X.chochlik)*(1-X.smiech*.8),.12,.2);
 X.ucieka=R.poz('ucieka',us*bok*(1-X.chochlik*.5),.08,.15);
 X.zyczliwy=R.poz('zyczliwy',moc*(1-X.chochlik),.03);
 X.cien=R.poz('cien',prog(us,.05,.5)*(1-moc),.08);
 X.blogo=R.poz('blogo',us*(po.zam&&po.t>.22?1:0)*(1-X.smiech),.03,.1);
 X.zdziwienie=R.poz('zdziwienie',Math.max(prog(c.mo,.4,.9),prog(szer,.15,.5)*.7)*Math.max(prog(szer,.08,.4),prog(bw2,.3,.8))*bezU*lerp(1,.5,mowa),.08);
 X.zlosc=R.poz('zlosc',prog(bd,.12,.45)*bezU,.1);
 X.smutek=R.poz('smutek',Math.max(smut,prog(-(c.biL+c.biR)/2,.4,.9)*prog(-kd,.004,.03)*bezU)*(1-X.zlosc),.12,.15);
 X.brew=R.poz('brew',prog(Math.abs(dby),.2,.6)*bezU,.08);
 X.brwi=R.poz('brwi',prog(bw2,.25,.7)*(1-prog(c.mo,.3,.6))*bezU*(1-X.brew),.08);
 X.skupienie=R.poz('skupienie',prog(bd,.05,.2)*bezU*(1-X.zlosc),.15,.1);
 X.wdol=R.poz('wdol',prog(c.gy,.25,.65)*(po.zam?0:1)*bezU,.08);
 X.milczy=R.poz('milczy',(1-powst)*(1-gryz)*(1-prog(Math.abs(aP),.16,.42))*prog(Math.max((o('mouthPressL')+o('mouthPressR'))/2,o('mouthRollLower')),.18,.5)*(1-prog(otw,.01,.03))*bezU*cisza,.1);
 X.dziobek=R.poz('dziobek',c.dz*cisza,.08);
 X.gora=R.poz('gora',prog(-c.gy,.8,1.5)*bezU,.08);
 X.ukos=R.poz('ukos',prog(Math.abs(c.lookL),.4,.8)*bezU*(1-X.gora)*cisza,.08);
 X.szuka=R.poz('szuka',bok*bezU*Math.max(mowa,prog(otw,.03,.07)),.1);
 X.zasluchana=R.poz('zasluchana',prog(oczy,.15,.42)*(po.zam||jedno?0:1)*prog(otw,.006,.025)*(1-prog(otw,.08,.16))*bezU*cisza*(1-X.wdol),.15);
 X.przechyl=R.poz('przechyl',prog(Math.abs(c.rol),.06,.18)*(1-X.zlosc),.1);
 X.oczko=R.poz('oczko',jedno?1:0,.05);
 X.zaduma=R.poz('zaduma',prog(oczy,.7,.9)*(jedno?0:1)*bezU*cisza*(po.zam?1:0),.6);
 X.mruzy=R.poz('mruzy',prog(oczy+sq*.5,.3,.6)*(po.zam||jedno?0:1)*(1-X.wdol)*bezU*(1-X.zasluchana)*cisza,.12);
 X.grzywka=R.poz('grzywka',prog(-c.pi,9,18)*(1-X.chochlik),.2);

 // wzorce ze stopklatek: układy całej twarzy, które rozpoznajemy po kilku znakach naraz
 const bwG=prog(bw2,.25,.6),zam=po.zam&&po.t>.12?1:0,puc=o('mouthPucker'),wgore=prog(c.pi,5,13);X.grymas=grym;X.powstrzymuje=powst;X.zadowolona=R.s.zadowolona||0;
 X.mysli=R.poz('mysli',zam*Math.max(wgore,bwG)*prog(otw,.01,.03)*bezU*(1-grym),.1,.15);
 X.ulga=R.poz('ulga',zam*zamk*(1-X.smutek)*prog(o('eyeSquintL')+o('eyeSquintR'),.1,.5)*(1-moc)*(1-prog(puc,.2,.5))*lerp(.45,1,cisza),.12,.15);
 X.blogi=R.poz('blogi',zam*us*prog(otw,.02,.06)*(1-X.smiech),.08,.12);
 X.kwasna=R.poz('kwasna',zamk*prog(puc,.25,.5)*(1-prog(puc,.75,.95))*prog(oczy,.2,.45)*(zam?0:1)*bezU*lerp(.4,1,cisza),.12,.1);
 X.uuu=R.poz('uuu',prog(puc,.6,.9)*Math.max(prog(otw,.012,.035),prog(o('mouthFunnel'),.12,.35))*(1-prog(otw,.095,.15))*bezU*lerp(1,.4,mowa),.05,.05);
 X.och=R.poz('och',prog(puc,.45,.8)*prog(otw,.095,.15)*bezU,.05,.08);
 X.jezyk=R.poz('jezyk',zamk*prog(press,.16,.32)*prog(c.gy,.2,.5)*(1-powst)*(1-X.zadowolona)*bezU*lerp(.45,1,cisza),.1,.15);
 X.niewinna=R.poz('niewinna',bok*bwG*(1-prog(otw,.03,.08))*bezU*(1-prog(oczy,.3,.6)),.12,.12);
 X.nieufna=R.poz('nieufna',bok*prog(-c.pi,4,10)*(1-prog(otw,.02,.06))*(1-bwG*.6)*bezU,.12,.12);
 X.rozmarzona=R.poz('rozmarzona',bok*Math.max(wgore,prog(Math.abs(c.rol),.1,.18)*.8)*(1-prog(c.gy,.3,.6))*bezU*(1-X.niewinna)*(1-X.nieufna),.15,.2);

 const d=(n,v)=>{c[n]+=v},dd=(n,v)=>{c[n+'L']+=v;c[n+'R']+=v},st=A>0?1:-1;
 // ciepło w oczach przy uśmiechu: dolna powieka lekko w górę, brwi miękną
 dd('dl',.36*moc);dd('by',.16*moc);dd('bi',-.3*X.zyczliwy-.2*X.cien);
 // nieśmiałość: rumieniec, miękkie brwi, broda bliżej kołnierza
 dd('bi',-.3*X.wstyd-.15*X.ucieka);dd('by',.1*X.wstyd);d('hy',.18*X.wstyd);c.ru=.32*moc+.12*X.cien+.65*X.wstyd+.35*X.ucieka+.25*X.smiech+.15*X.blogo+.15*c.dz;
 // chochlik: wewnętrzne końce brwi w dół, zewnętrzne w górę, źrenice węższe
 dd('bi',(.95-(c.biL+c.biR)/2)*.8*X.chochlik);dd('by',.08*X.chochlik);dd('dl',.1*X.chochlik);c.ru*=1-.7*X.chochlik;c.zy*=1-X.chochlik;
 // krzywy uśmieszek: brew po stronie uniesionego kącika
 c[st>0?'byL':'byR']+=.25*X.krzywy;d('ux',-st*.18*X.krzywy);{const k=st>0?'mcL':'mcR';c[k]=Math.max(c[k],.8*X.krzywy)}
 // cisza i smutek
 dd('bi',-.45*X.smutek);dd('by',.14*X.smutek);d('gy',.1*X.smutek);dd('bi',-.18*X.wdol-.18*X.szuka-.15*X.zasluchana-.12*X.brwi-.12*X.przechyl-.2*X.zaduma);dd('by',.1*X.szuka+.1*X.gora);
 dd('bi',.4*X.zlosc+.25*X.skupienie+.15*X.mruzy);dd('by',-.15*X.zlosc-.06*X.skupienie);dd('dl',.25*X.zlosc+.15*X.skupienie+.3*X.mruzy);c.mp=Math.max(c.mp,(.3*X.zlosc+.2*X.skupienie+.2*X.mruzy)*cisza*(1-prog(otw,.01,.03)));dd('mc',-.2*X.zlosc*cisza);
 // powątpiewanie: różnica między brwiami trochę wyraźniejsza niż u Ciebie
 c.byL+=dby*.35*X.brew;c.byR-=dby*.35*X.brew;c[dby>0?'biR':'biL']+=.25*X.brew;
 dd('by',.25*X.zdziwienie);for(const s of'LR')if(c['o'+s]>.5)c['o'+s]+=.22*X.zdziwienie;
 // wzorce ze stopklatek
 dd('by',.35*X.mysli+.15*X.grymas+.12*X.powstrzymuje+.15*X.ulga+.2*X.blogi+.2*X.uuu+.3*X.jezyk+.2*X.niewinna+.25*X.rozmarzona);
 dd('bi',-.35*X.mysli-.45*X.grymas-.45*X.powstrzymuje-.3*X.ulga-.25*X.blogi-.45*X.jezyk-.3*X.niewinna-.3*X.rozmarzona+.25*X.uuu*prog(oczy,.1,.4)+.35*X.och*prog(oczy,.1,.35)+.12*X.kwasna);
 for(const s of'LR')if(c['o'+s]>.45)c['o'+s]+=.14*X.niewinna+.05*X.rozmarzona;
 c.pu=Math.max(X.powstrzymuje,.5*X.ulga);dd('mc',.28*X.powstrzymuje+.16*X.ulga+.25*X.rozmarzona);c.mp*=1-.8*c.pu;c.ug*=1-c.pu;dd('dl',.4*X.powstrzymuje+.3*X.zadowolona+.25*X.kwasna);c.ru+=.5*X.powstrzymuje+.2*X.ulga+.2*X.zadowolona;
 {const w=X.grymas;c.zb=Math.max(c.zb,w);c.sz=lerp(c.sz,.75,w*.9);c.mo=lerp(c.mo,.13,w*.85);c.zy*=1-w;for(const s of'LR')c['mc'+s]=lerp(c['mc'+s],-.28,w*.85)}
 {const w=X.kwasna;c.nos=.3*w;c.dz=lerp(c.dz,.3,w);d('ux',-.2*w);c.mcL-=.25*w;c.mcR+=.08*w;c.mp=Math.max(c.mp,.3*w)}
 {const w=X.uuu;c.sz=lerp(c.sz,-1,w);c.mo=Math.max(c.mo,.32*w);c.dz=lerp(c.dz,.55,w)}
 {const w=X.och;c.mo*=1+.35*w;c.sz=lerp(c.sz,-.95,w*.8);c.dz=Math.max(c.dz,.3*w)}
 {const w=Math.max(X.jezyk,X.milczy*.6);c.mp=Math.max(c.mp,w);c.sz=lerp(c.sz,.45,w*.8)}
 c.dz=Math.max(c.dz,.3*X.niewinna);c.byR+=.28*X.nieufna*(c.lookL>0?1:-.3);c.byL+=.28*X.nieufna*(c.lookL>0?-.3:1);c[c.lookL>0?'biL':'biR']+=.4*X.nieufna;dd('mc',-.12*X.nieufna);c.mp=Math.max(c.mp,.3*X.nieufna);
 // przechylona głowa: cień uśmiechu po niższej stronie
 c[c.rol>0?'mcR':'mcL']+=.1*X.przechyl*(1-X.smutek)*bezU;
 c.zr=1+.2*(X.niewinna+X.rozmarzona)+.28*moc*(1-X.chochlik)+.15*(X.wstyd+X.zasluchana+X.smutek+X.dziobek)-.35*X.zdziwienie-.12*(X.chochlik+X.zlosc+X.skupienie);
 c.gr=.75*prog(-c.pi,11,19)*(1-X.chochlik);d('hy',.45*c.gr);
 if(jedno){const q=jedno<0?'L':'R',r=jedno<0?'R':'L',l=X.oczko;c['by'+r]=Math.max(c['by'+r],.3*l);if(cisza>.5){c['mc'+q]=Math.max(c['mc'+q],.75*l);c['mc'+r]=Math.max(c['mc'+r],.35*l);c.zy=Math.max(c.zy,.6*l)}}
 // śmiech: im mocniejszy, tym bardziej oczy się zamykają, aż zostają dwa łuki
 const sl=prog(X.smiech,.3,.75);for(const s of'LR'){c['o'+s]*=1-sl;c['mc'+s]=lerp(c['mc'+s],Math.max(c['mc'+s],1),sl)}
 c.lz=prog(moc,.25,.45);c.sl=sl;
 for(const s of'LR'){c['by'+s]=cl(c['by'+s],-.5,1.25);c['bi'+s]=cl(c['bi'+s],-1,1);c['dl'+s]=cl(c['dl'+s])*(.25+.75*prog(c['o'+s],.3,.62));c['mc'+s]=cl(c['mc'+s],-.8,1.1)}c.ru=Math.min(c.ru,1.3);c.gy=cl(c.gy,-1.75,.9);

 // --- uśmiechy z zębami: rysunki z Gemini ułożone w ciągi (usmiechy.webp). A: życzliwy do śmiechu; B: chochlik z kłami; C: nieśmiały; D: krzywy.
 // Wygrywa najsilniejszy odcień, ale bieżący ma przewagę, żeby rysunek się nie wahał; jeden przechodzi w drugi przez krótkie przenikanie.
 // lt to miejsce w ciągu i zależy od tego, jak bardzo rozchylasz usta, więc działa też przy mówieniu
 const zeby=prog(otw,.006,.05),P={A:Math.max(moc*(1-.6*prog(X.chochlik,.3,.75)),X.smiech*1.1,us*.4)*(1-.7*powst),B:prog(X.chochlik,.35,.75)*1.35,C:(X.wstyd*1.1+X.ucieka*.5)*(1-prog(moc,.4,.85))*(1-prog(otw,.08,.13)),D:X.krzywy*1.15};
 // Zamknięte, rozchylone i skrzywione usta: rysunki z Gemini (miny.webp). Każdy ciąg rośnie od spokojnych ust tak daleko, jak daleko sięga Twoja mina; przy mówieniu ustępują kształtom głosek.
 const zw=1-prog(otw,.012,.04),ci=1-prog(mowa,.15,.6),ci2=lerp(1,.45,mowa),spok=(1-grym)*(1-prog(puc,.3,.6));
 X.przygryza=gryz;
 X.skrzywiona=R.poz('skrzywiona',Math.max(prog(Math.abs(A),.22,.55),prog(Math.abs(p.bok-z.bok),.25,.6))*prog(otw,.012,.045)*(1-prog(otw,.1,.16))*(1-moc)*(1-us*.6)*cisza*(1-grym),.12,.12);
 const lekko=prog(otw,.014,.045)*(1-prog(otw,.075,.12))*bezU*spok*(1-X.skrzywiona)*(1-X.krzywy);
 Object.assign(P,{E:powst*1.4*ci2,F:Math.max(X.zadowolona,X.krzywy*zw)*1.35*ci2,G:lekko*.75*ci,H:grym*1.5*ci2,S:us*1.3*zw*(1-.8*powst)*(1-prog(X.chochlik,.3,.75))*ci2,J:X.kwasna*1.3*ci,K:X.smutek*(1-prog(otw,.05,.1))*ci,M:X.uuu*1.35*ci2,N:Math.max(X.milczy*.9,X.jezyk*1.05)*(1-X.przygryza)*ci,O:Math.max(X.dziobek,X.niewinna*.7)*(1-X.uuu)*(1-X.kwasna)*ci,P:X.och*1.4*ci2,T:X.przygryza*1.2*ci,V:X.nieufna*1.05*zw*ci,W:X.skrzywiona*1.2*ci});
 const ile={E:powst,F:Math.max(X.zadowolona,prog(X.krzywy,.1,.6)),G:lekko,H:grym,S:prog(us,.06,.5)+prog(moc,.4,.85),J:X.kwasna,K:X.smutek*(1-prog(otw,.05,.1)),M:X.uuu,N:Math.max(X.milczy,X.jezyk),O:Math.max(X.dziobek,X.niewinna*.6),P:X.och*prog(otw,.04,.17),T:X.przygryza,V:X.nieufna*zw,W:X.skrzywiona},strona=k=>k=='V'?c.lookL<0:k=='F'&&X.zadowolona>X.krzywy?aP>0:A>0;
 R.od_=(R.od_??1)+dt;let naj=R.lan&&P[R.lan]>.04?R.lan:'';for(const k in P)if(P[k]>(naj?P[naj]:.04)+(k==naj?0:R.lan==naj&&naj?.16:0))naj=k;if(naj!=R.lan&&R.od_>.3){R.lan=naj;R.od_=0;if(KRZYWE.includes(naj))R.lr=strona(naj)}else if(naj&&KRZYWE.includes(naj)&&R.od_>.3&&strona(naj)!=!!R.lr&&(naj=='V'||Math.abs(A)>.25||X.zadowolona>.3)){R.lr=!R.lr;R.od_=0}
 const L=R.lan;c.lan=L;c.lr=!!R.lr;
 c.lt=L=='A'?prog(moc,.12,.5)*(zeby+prog(otw,.05,.11)*prog(moc,.45,.9)+prog(otw,.11,.21)*Math.max(prog(szcze,.08,.25),sl)):L=='B'?Math.max(zeby,prog(gorna+dolna,.1,.3))*prog(X.chochlik,.3,.65):L=='C'?prog(us,.12,.5)*zeby*(1-prog(otw,.1,.16))*lerp(1,.6,mowa):L=='D'?prog(X.krzywy,.15,.5)*zeby:ile[L]!=null?ile[L]*lerp(1,.35,mowa):0;
 if('ABCD'.includes(L))c.lt*=1-powst;if(L=='A')c.lt=Math.min(c.lt,lerp(3,1.35,wbok));
 // szeroki uśmiech z uniesionymi brwiami nie wytrzeszcza oczu
 for(const s of'LR'){c['o'+s]=Math.min(c['o'+s],lerp(1.35,.95,moc));c['by'+s]=Math.min(c['by'+s],lerp(1.25,.5,moc))}c.usm=us;c.moc=moc;c.mowa=mowa;
 // język: musi się utrzymać przez chwilę, żeby Kaja nie wystawiała go przy mówieniu; wtedy usta rysuje portret, a nie ciąg uśmiechów
 R.jt=p.jz>(R.jt>.13?.25:.5)?Math.min((R.jt||0)+dt,.4):Math.max(0,Math.min(R.jt||0,.3)-dt);X.wystawia=R.poz('wystawia',(R.jt>.13?1:0)*(1-prog(mowa,.6,.9)),.04,.05);
 {const w=X.wystawia;c.jez=w;if(w>.02){c.mo=lerp(c.mo,cl(c.mo,.35,.6),w);c.sz=lerp(c.sz,0,w);c.zb*=1-w;c.dz*=1-w;c.mp*=1-w}}
 // siła odcieni na liście
 R.X=X;R.widac=Object.keys(X).filter(k=>X[k]>.45);return c}

const TEMPO={oL:32,oR:32,mo:34,sz:28,fw:28,mp:24,zb:20,mcL:12,mcR:12,zy:9,kl:14,byL:11,byR:11,biL:11,biR:11,lookL:22,lookR:22,gy:20,wes:200,ru:4,lza:5,pot:6,dz:18,gr:6,hy:9,jez:18};
const NEUTRAL={ct:0,pi:0,rol:0,oL:.72,oR:.72,dlL:0,dlR:0,byL:0,byR:0,biL:0,biR:0,lookL:0,lookR:0,gy:0,mcL:0,mcR:0,mo:0,mp:0,ug:0,dz:0,ux:0,zb:0,nos:0,wes:0,ru:0,zr:1,lza:0,pot:0,jez:0,gr:0,hy:0,sz:0,zy:0,kl:0,fw:0,pu:0};
