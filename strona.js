const $=i=>document.getElementById(i),vi=$('vi'),go=$('go'),ze=$('ze'),spokoj=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pisz=t=>{if($('st').textContent!=t)$('st').textContent=t};
let PT,LM=null,strum=null,zero=new Zero(),czyt=new Czytnik(),ostT=0,cel=null,ostV=-1,brak=0,ost=0,bok0=null,mysz=null,emo=0;

const dol=matchMedia('(pointer:coarse)').matches?.6:.8; // na telefonie wolno zejść z ostrością niżej
let PR0=null,ostrosc=1,wolne=0,czytanie=0; // na słabszym komputerze rysunek sam schodzi z rozdzielczością, żeby ruch był płynny
function uloz(){const c=$('pc'),r=c.getBoundingClientRect(),D=Math.min(Math.max(devicePixelRatio||1,1.3),2),ok=cl(r.width/r.height,.62,1)*1714;if(PR0)PR0.okno=ok;c.height=Math.max(260,Math.round(Math.min(1714,Math.min(r.height,r.width*1714/ok)*D)*ostrosc));c.width=Math.round(c.height*ok/1714)}
function tempo(dt){wolne=wolne*.985+(dt-czytanie>.034?.015:0);if(wolne>.7&&ostrosc>dol){ostrosc=Math.max(dol,ostrosc-.1);wolne=0;uloz()}}
// bez kamery żyje sama: patrzy za kursorem, a co kilkanaście sekund coś w niej drgnie i skrzydła duszy odpowiadają
function sama(T){const c={...NEUTRAL,ct:Math.sin(T*.47)*7+Math.sin(T*.19)*4,pi:Math.sin(T*.33)*3,rol:Math.sin(T*.27)*.035,lookL:Math.sin(T*.21)*.35,mcL:.12,mcR:.12},f=T%17,e=Math.max(0,Math.min(1,(f-9)/.7,(14-f)/1.6));
 if(mysz){c.ct=mysz[0]*15;c.pi=-mysz[1]*10;c.lookL=mysz[0]*.8;c.gy=mysz[1]*.7}
 c.mcL+=.6*e;c.mcR+=.6*e;c.u=.85*e;c.byL=c.byR=.25*e;c.ru=.6*e;c.rol+=.04*e;c.oL=c.oR=.72-.12*e;emo=e*.75;return c}
// które usta: u uśmiech z zębami, a potem śmiech (0..2), a otwarte, o okrągłe, s smutek, z zaciśnięte zęby
function usta(c){const X=czyt.X||{},mw=czyt.mowa||0,moc=c.moc||0,okr=cl(Math.max(prog(-c.sz,.12,.45),(X.och||0),(X.uuu||0)*.9,prog(c.dz,.35,.8)*.7)),
 // otwarcie liczone wprost ze szczeliny między wargami; w mowie względem ostatniej sekundy, żeby także drobne, szybkie ruchy były widoczne
 g=c.otw||0,dt=czyt.dt||.033,D=czyt.dno_=(czyt.dno_??0)+(g-(czyt.dno_??0))*(1-Math.exp(-dt*(g<(czyt.dno_??0)?24:1.1))),S=czyt.szczyt_=Math.max(g,.1,(czyt.szczyt_??.1)-dt*.07),
 mo=cl(lerp(1.15*Math.pow(g/.24,.8),Math.pow(Math.max(0,g-.8*D)/Math.max(.055,S-.8*D),1.1)*cl(.45+S*2.6),mw*.85)),zl=cl((X.zlosc||0)*1.2+(X.grymas||0))*prog(c.zb,.2,.6)*(1-mw);
 return{...c,u:prog(moc,.28,.72)*(1-.8*mw*prog(mo,.05,.25))+prog(moc,.45,.8)*Math.max(prog(c.mo,.25,.8),(X.smiech||0)*.6),a:mo*(1-okr)*(1-zl),o:Math.max(mo,prog(c.dz,.4,.9)*.45)*okr,s:(X.smutek||0)*(1-mo),z:zl,wes:prog(moc,.45,.75)*prog(1-Math.max(c.oL,c.oR)/.72,.72,.95)}}
// ile teraz czuje: najsilniejszy z rozpoznanych nastrojów
const emocja=c=>{const X=czyt.X||{};return cl(Math.max(c.moc||0,X.smiech||0,X.zdziwienie||0,(X.zlosc||0)*.9,(X.smutek||0)*.7,(X.wstyd||0)*.7,(X.chochlik||0)))};
function klatka(ms){requestAnimationFrame(klatka);const dt=Math.min(.05,(ms-ost)/1000);ost=ms;if(!PT||dt<=0)return;tempo(dt);czytanie=0;if(strum){const t0=performance.now();czytaj(ms,dt);czytanie=(performance.now()-t0)/1000}
 let c;if(strum&&cel){c=cel;emo=cel===NEUTRAL?0:emocja(cel)}else c=spokoj?NEUTRAL:sama(ms/1000);
 PT.krok(c,spokoj&&!strum?1e-4:dt,emo,!(strum&&cel&&cel!==NEUTRAL),strum?czyt.X?.zlosc||0:0);PT.rysuj()}
addEventListener('pointermove',e=>{if(e.pointerType!='mouse')return;const r=$('pc').getBoundingClientRect(),x=(e.clientX-r.left-r.width*.53)/innerWidth*2,y=(e.clientY-r.top-r.height*.26)/innerHeight*2;mysz=[cl(x,-1,1),cl(y,-1,1)]});
document.addEventListener('pointerleave',()=>mysz=null);

// --- kamera ---
function czytaj(ms,dt){if(vi.readyState<2)return;if(vi.currentTime!==ostV){ostV=vi.currentTime;let w;try{w=LM.detectForVideo(vi,ms)}catch(e){console.error(e);wylacz('Face tracking stopped working. Reload the page and try again.');return}
  const m=w.facialTransformationMatrixes?.[0]?.data,b=w.faceBlendshapes?.[0]?.categories;
  if(m&&b){brak=0;const l=w.faceLandmarks[0],p=pomiar(m,Object.fromEntries(b.map(q=>[q.categoryName,q.score])),punkty(l,vi.videoWidth,vi.videoHeight),null),krok=cl((ms-ostT)/1000,.005,.2);ostT=ms;
   if(zero.dodaj(p,krok)){cel=usta(cele(p,zero.z,czyt,krok));bok0??=m[12];bok0+=(m[12]-bok0)*krok*.03;cel.bok=(bok0-m[12])/9;pisz('She follows your movements. Smile and the butterfly wings will answer. If she looks off to one side, face the screen and press “Recenter”.')}else{cel=NEUTRAL;pisz('Look straight at the screen for a moment with a relaxed face.')}}
  else brak+=.001}
 if(brak>0){brak+=dt;if(brak>.7){cel=NEUTRAL;pisz('I can’t see your face. Face the camera in better light.')}}}
function wylacz(t){strum?.getTracks().forEach(q=>q.stop());strum=null;vi.srcObject=null;cel=null;document.body.classList.remove('kam');go.textContent='Turn on camera';go.setAttribute('aria-pressed',false);ze.hidden=true;pisz(t||'The camera is off. She moves on her own again.')}
go.onclick=async()=>{if(strum){wylacz();return}go.disabled=true;pisz('Allow camera access if your browser asks.');
 try{const s=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},facingMode:'user'}});vi.srcObject=s;await vi.play();strum=s;document.body.classList.add('kam');s.getVideoTracks()[0].onended=()=>wylacz('The camera was disconnected.');zero.od();bok0=null;czyt=new Czytnik();brak=0;ostV=-1;go.textContent='Turn off camera';go.setAttribute('aria-pressed',true);ze.hidden=false}
 catch(e){pisz(e.name=='NotFoundError'?'No camera was found on this device.':e.name=='NotReadableError'?'Another app is using the camera. Close it and try again.':'The camera is blocked. Allow it in your browser settings and try again. If you opened this link inside another app, open it in Chrome or Safari instead.')}
 go.disabled=false};
ze.onclick=()=>{zero.od();bok0=null;czyt=new Czytnik()};

// --- rozpoznawanie twarzy: biblioteka i model leżą obok strony ---
async function pobierz(n,krok){const r=await fetch(n);if(!r.ok)throw Error(n+' '+r.status);const c=r.body.getReader(),l=[];let s=0;for(;;){const{done,value}=await c.read();if(done)break;l.push(value);s+=value.length;krok(value.length)}const b=new Uint8Array(s);let o=0;for(const q of l){b.set(q,o);o+=q.length}return b}
async function rozpoznawanie(){let s=0;const krok=n=>{s+=n;pisz(`Loading face tracking: ${Math.min(99,Math.round(s/14585496*100))}%`)};
 const[{FaceLandmarker},wasm,tekst]=await Promise.all([import('./vision_bundle.js'),pobierz('vision_wasm_internal.wasm',krok),pobierz('model.txt',krok)]);
 const model=Uint8Array.from(atob(new TextDecoder().decode(tekst)),c=>c.charCodeAt(0)); // model jest zapisany jako tekst (base64)
 const url=URL.createObjectURL(new Blob([wasm],{type:'application/wasm'})),zrob=delegate=>FaceLandmarker.createFromOptions({wasmLoaderPath:new URL('vision_wasm_internal.js',document.baseURI).href,wasmBinaryPath:url},{baseOptions:{modelAssetBuffer:model.slice(),delegate},runningMode:'VIDEO',numFaces:1,outputFaceBlendshapes:true,outputFacialTransformationMatrixes:true});
 try{LM=await zrob('GPU')}catch(e){console.warn('bez karty graficznej',e);LM=await zrob('CPU')}}

try{const p=new Portret($('pc'));await p.wczytaj();PR0=p;uloz();addEventListener('resize',uloz);window.PR={p,emocja,usta,get czyt(){return czyt},set czyt(x){czyt=x},get LM(){return LM},get cel(){return cel}};PT=p;requestAnimationFrame(klatka);$('pc').classList.add('jest');
 try{await rozpoznawanie();go.disabled=false;pisz('Ready. Turn on the camera and she will follow your movements.')}catch(e){console.error(e);pisz('Face tracking could not load. For now she moves on her own.')}}
catch(e){console.error(e);pisz('The character could not load. Reload the page or open it in Chrome or Safari.')}
