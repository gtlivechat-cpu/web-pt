/* Teluk Aruna · original coastal driving game */
(() => {
'use strict';
const $=id=>document.getElementById('ta-'+id), dialog=$('game'), openButton=$('play');
if(!dialog||!openButton||dialog.dataset.ready)return;
dialog.dataset.ready='1';
const sin=Math.sin,cos=Math.cos,abs=Math.abs,pi=Math.PI,tau=pi*2,hypot=Math.hypot,clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const circle=a=>Math.atan2(sin(a),cos(a)),towards=(v,t,d)=>v+clamp(t-v,-d,d);
const game=$('world'),sky=$('sky'),ui=$('hud'),hud=ui.getContext('2d'),back=sky.getContext('2d');
let seed=(Math.random()*4294967296)>>>0;
const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const chooser=a=>a[Math.floor(rnd()*a.length)];
const langs=['id','en','ms','fr','es'];
let lang=0;
const words={
link:'Main Teluk Aruna 3D|Play Teluk Aruna 3D|Main Teluk Aruna 3D|Jouer à Teluk Aruna 3D|Jugar a Teluk Aruna 3D',
tag:'Petualangan kota 3D|3D city adventure|Pengembaraan bandar 3D|Aventure urbaine en 3D|Aventura urbana en 3D',
intro:'Jelajahi kota pesisir dengan mobil atau berjalan kaki. Antar paket, pacu mobil melewati gerbang waktu, dan kumpulkan koin untuk membuka mobil baru.|Explore a coastal city on foot or by car. Deliver parcels, race the clock and collect coins to unlock new cars.|Terokai bandar pantai dengan kereta atau berjalan kaki. Hantar bungkusan, berlumba dan kutip syiling untuk membuka kereta baharu.|Explorez la côte à pied ou en voiture. Livrez des colis, défiez le chrono et récoltez des pièces pour débloquer de nouvelles voitures.|Explora la costa a pie o en coche. Reparte paquetes, compite contrarreloj y recoge monedas para desbloquear coches.',
play:'Mulai bermain|Play now|Mula bermain|Jouer|Jugar',
free:'Jelajah|Explore|Teroka|Explorer|Explorar',courier:'Kurir|Delivery|Kurier|Livraison|Reparto',race:'Sprint|Sprint|Pecut|Sprint|Carrera',hunt:'Buru koin|Coin hunt|Cari syiling|Pièces|Monedas',
goal0:'Pilih jalan sesukamu. Lompat dari papan biru dan lakukan drift untuk meraih poin.|Roam the city, jump off blue ramps and drift for points.|Terokai bandar, lompat di tanjakan biru dan drift untuk mata.|Parcourez la ville, sautez sur les rampes bleues et dérapez pour marquer.|Explora la ciudad, salta en las rampas azules y derrapa para puntuar.',
goal1:'Ambil paket di lingkaran kuning. Antar ke lingkaran biru. Makin cepat, makin besar bonusnya.|Collect a parcel at the gold ring. Deliver it to the blue ring for a speed bonus.|Ambil bungkusan di bulatan kuning. Hantar ke bulatan biru untuk bonus kelajuan.|Prenez le colis au cercle jaune et livrez-le au cercle bleu. La rapidité rapporte un bonus.|Recoge el paquete en el círculo amarillo y llévalo al azul. Hay premio por rapidez.',
goal2:'Lewati delapan gerbang sebelum waktu habis. Setiap gerbang menambah waktu. Rute berubah tiap balapan.|Beat the clock through eight gates. Each gate adds time. A new route every race.|Lalui lapan gerbang sebelum masa tamat. Setiap gerbang menambah masa. Laluan berubah setiap perlumbaan.|Franchissez huit portes à temps. Chaque porte ajoute du temps. Nouveau circuit à chaque course.|Cruza ocho puertas antes de que se agote el tiempo. Cada puerta da más tiempo. La ruta cambia en cada carrera.',
goal3:'Temukan 12 koin emas dengan panduan peta. Raih pengali poin dengan mengumpulkannya beruntun.|Find 12 coins with the map. Chain pickups to multiply your points.|Cari 12 syiling di peta. Kutip berturut-turut untuk gandakan mata.|Repérez 12 pièces sur la carte. Enchaînez les prises pour multiplier vos points.|Encuentra 12 monedas en el mapa. Encadena recogidas para multiplicar puntos.',
start:'Berangkat|Start|Mula|Démarrer|Empezar',resume:'Lanjutkan|Resume|Sambung|Reprendre|Continuar',restart:'Mulai ulang|Restart|Mula semula|Rejouer|Reiniciar',
pause:'Jeda|Pause|Jeda|Pause|Pausa',music:'Efek suara|Sound effects|Kesan bunyi|Effets sonores|Efectos de sonido',change:'Ganti misi|Change mission|Tukar misi|Changer de mission|Cambiar misión',
exit:'Tutup game|Close game|Tutup permainan|Quitter le jeu|Cerrar juego',camera:'Kamera|Camera|Kamera|Caméra|Cámara',
left:'Kiri|Left|Kiri|Gauche|Izquierda',right:'Kanan|Right|Kanan|Droite|Derecha',up:'Gas|Gas|Pecut|Gaz|Gas',down:'Rem / mundur|Brake / reverse|Brek / undur|Frein / recul|Freno / atrás',
accelerate:'Maju|Move|Maju|Avancer|Avanzar',reverse:'Mundur|Back|Undur|Reculer|Atrás',
drift:'Drift|Drift|Drift|Déraper|Derrapar',turbo:'Nitro|Nitro|Nitro|Nitro|Nitro',run:'Lari|Run|Lari|Courir|Correr',jump:'Lompat|Jump|Lompat|Sauter|Saltar',
walk:'Jalan kaki|Walk|Berjalan|À pied|Caminar',drive:'Naik mobil|Drive|Naik kereta|Conduire|Conducir',
keys:'WASD atau panah untuk bergerak · Shift untuk nitro atau lari · Spasi untuk drift atau lompat · E untuk naik atau turun · C kamera · P jeda|WASD or arrows to move · Shift to boost or run · Space to drift or jump · E to enter or exit · C camera · P pause|WASD atau anak panah untuk bergerak · Shift untuk nitro atau lari · Ruang untuk drift atau lompat · E untuk naik atau turun · C kamera · P jeda|WASD ou flèches pour avancer · Maj pour accélérer ou courir · Espace pour déraper ou sauter · E pour monter ou descendre · C caméra · P pause|WASD o flechas para moverte · Mayús para turbo o correr · Espacio para derrapar o saltar · E para entrar o salir · C cámara · P pausa',
touch:'Tahan gas dan sentuh panah untuk berbelok. Tahan rem untuk mundur. Geser layar untuk menoleh.|Hold gas and tap arrows to steer. Hold brake to reverse. Drag the view to look around.|Tahan minyak dan sentuh anak panah untuk membelok. Tahan brek untuk undur. Leret untuk menoleh.|Accélérez et touchez les flèches pour tourner. Freinez pour reculer. Balayez pour regarder autour.|Mantén el gas y usa las flechas para girar. Frena para retroceder. Desliza para mirar alrededor.',
reset:'Kembali ke jalan|Return to road|Kembali ke jalan|Retour sur route|Volver a la vía',garage:'Garasi|Garage|Garaj|Garage|Garaje',
collect:'Ambil paket|Collect parcel|Ambil bungkusan|Prendre le colis|Recoge el paquete',deliver:'Antar paket|Deliver parcel|Hantar bungkusan|Livrer le colis|Entrega el paquete',
coins:'Koin|Coins|Syiling|Pièces|Monedas',gate:'Gerbang|Gate|Gerbang|Porte|Puerta',score:'Poin|Points|Mata|Points|Puntos',again:'Coba lagi|Try again|Cuba lagi|Réessayer|Reintentar',
win:'Misi selesai|Mission complete|Misi selesai|Mission réussie|Misión cumplida',over:'Waktu habis|Time up|Masa tamat|Temps écoulé|Tiempo agotado',
taken:'Paket siap diantar|Parcel collected|Bungkusan diambil|Colis récupéré|Paquete recogido',done:'Paket terkirim|Parcel delivered|Berjaya dihantar|Colis livré|Paquete entregado',
air:'Melayang|Air time|Melayang|En vol|En el aire',brake:'Berhenti dulu|Stop first|Berhenti dahulu|Arrêtez-vous|Detente primero',
near:'Dekati mobil di peta|Go to your car on the map|Dekati kereta pada peta|Rejoignez la voiture sur la carte|Acércate al coche del mapa',
record:'Rekor|Best|Rekod|Record|Récord',onboard:'Mobil baru di garasi|New car in garage|Kereta baharu di garaj|Nouvelle voiture au garage|Nuevo coche en el garaje',
saved:'Progres tersimpan di perangkat ini|Progress saved on this device|Kemajuan disimpan pada peranti ini|Progression enregistrée sur cet appareil|Progreso guardado en este dispositivo',
session:'Progres hanya untuk sesi ini|Progress for this session only|Kemajuan untuk sesi ini sahaja|Progression pour cette session|Progreso solo en esta sesión',
beach:'Pantai|Beach|Pantai|Plage|Playa',city:'Pusat Kota|Downtown|Pusat Bandar|Centre-ville|Centro',pier:'Dermaga|Harbour|Jeti|Port|Puerto',park:'Taman|Park|Taman|Parc|Parque',
help:'Kontrol|Controls|Kawalan|Commandes|Controles',loading:'Menyiapkan kota…|Preparing city…|Menyediakan bandar…|Préparation de la ville…|Preparando la ciudad…',
error:'Grafik tidak tersedia. Coba buka kembali game.|Graphics unavailable. Try reopening the game.|Grafik tidak tersedia. Cuba buka semula.|Graphismes indisponibles. Rouvrez le jeu.|Gráficos no disponibles. Vuelve a abrir el juego.'
};
const t=k=>words[k]?.split('|')[lang]||k,put=(el,value)=>{if(el.textContent!==value)el.textContent=value};
const cars=[
 {name:'Bara GT',paint:0xff4c25,need:0,max:32,grip:6.7},
 {name:'Ombak S',paint:0x14d8d2,need:450,max:39,grip:8.6},
 {name:'Surya RS',paint:0xffbd18,need:1350,max:45,grip:5.5},
 {name:'Senja X',paint:0xba8cff,need:3200,max:51,grip:7.4}
];
const storeKey='ta.progress.v1';
let xp=0,best=0,deliveries=0,chosen=0,saved=true,muted=true,mode=1,phase='off',priorMode=-1;
const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=999999999?n:0;
try{
 const raw=localStorage.getItem(storeKey),old=raw&&raw.length<180?JSON.parse(raw):{};
 xp=valid(old.xp);best=valid(old.best);deliveries=valid(old.deliveries);chosen=valid(old.car);
 if(!cars[chosen]||cars[chosen].need>xp)chosen=0;
}catch{saved=false}
function save(){
 try{localStorage.setItem(storeKey,JSON.stringify({xp,best,deliveries,car:chosen}));saved=true}catch{saved=false}
}
const SP=64,L=SP*3,edge=L+9;
let frame=0,clock=0,previous=0,world,hero,parked,route,stage,timeLeft,elapsed,score,streak,chain,drift,boost,turn,side,cam=0,camHeading,orbit,shake,notice,notifyAt,carIndex,delTime,hitCD,trails,traffic,pickups,particles,delivered,runCoins,marker,night,quality=1,perf=0;
const ramps=[[-L+3,-95],[3,97],[L-3,-98],[-61,-34],[67,-160],[-125,96]];
const pressed=new Set(),touches=new Map();
const held=key=>pressed.has(key)||Array.from(touches.values()).includes(key);
let audio,gain,motor;
function stopSound(){if(gain&&audio)gain.gain.setTargetAtTime(0,audio.currentTime,.03)}
function audioOn(){
 if(muted)return;
 try{
  if(!audio){
   audio=new (window.AudioContext||window.webkitAudioContext)();
   motor=audio.createOscillator();gain=audio.createGain();gain.gain.value=0;
   motor.type='triangle';motor.connect(gain);gain.connect(audio.destination);motor.start();
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{muted=true}
}
function chime(hz,end,duration=.18,vol=.045){
 if(muted||!audio)return;
 const now=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();
 o.type='sine';o.frequency.setValueAtTime(hz,now);o.frequency.exponentialRampToValueAtTime(end,now+duration);
 g.gain.setValueAtTime(vol,now);g.gain.exponentialRampToValueAtTime(.0001,now+duration);
 o.connect(g);g.connect(audio.destination);o.start(now);o.stop(now+duration);
}
function toast(text,sec=1.65){notice=text;notifyAt=clock+sec;put($('live'),text)}
function addXP(n){
 const last=xp;score+=n;xp=Math.min(999999999,xp+n);
 if(cars.some(c=>c.need>last&&c.need<=xp))toast(t('onboard'),3);
}

// Local mesh space. Positive Z follows the boulevard, Y is height.
let buffer=[],ox=0,oy=0,oz=0,cs=1,sn=0,ss=1,tilt=0,lean=0,simple=false;
function origin(x=0,y=0,z=0,a=0,s=1,pitch=0,roll=0){
 ox=x;oy=y;oz=z;cs=cos(a);sn=sin(a);ss=s;tilt=pitch;lean=roll;
}
function vertex(x,y,z,c,k){
 const h=y+z*tilt+x*lean;
 buffer.push(ox+(cs*x+sn*z)*ss,oy+h*ss,oz+(cs*z-sn*x)*ss,
 ((c>>16)&255)*k/255,((c>>8)&255)*k/255,(c&255)*k/255);
}
function tri(c,a,b,d,k=1){vertex(...a,c,k);vertex(...b,c,k);vertex(...d,c,k)}
function quad(c,a,b,d,e,k=1){tri(c,a,b,d,k);tri(c,a,d,e,k)}
function flat(c,x,y,z,w,d,k=1){
 const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2;
 quad(c,[a,y,l],[b,y,l],[b,y,r],[a,y,r],k);
}
function block(c,x,y,z,w,h,d,bottom=false){
 const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,u=y+h;
 const p=[a,y,l],q=[b,y,l],m=[b,y,r],n=[a,y,r],P=[a,u,l],Q=[b,u,l],M=[b,u,r],N=[a,u,r];
 quad(c,p,q,Q,P,.82);quad(c,m,n,N,M,.92);quad(c,n,p,P,N,.97);quad(c,q,m,M,Q,.68);
 quad(c,P,Q,M,N,1.06);if(bottom)quad(c,p,q,m,n,.57);
}
function rod(c,a,b,w){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=hypot(dx,dy,dz)||1,h=hypot(dx,dz);
 const u=h?[dz/h,0,-dx/h]:[1,0,0],v=[dy*u[2]/len,(dz*u[0]-dx*u[2])/len,-dy*u[0]/len];
 const pt=(p,i,j)=>p.map((x,k)=>x+w*.5*(i*u[k]+j*v[k]));
 let p=pt(a,1,-1),q=pt(b,1,-1);
 for(let i=0;i<4;i++){
  const x=i===0||i===3?1:-1,y=i<2?1:-1,r=pt(a,x,y),s=pt(b,x,y);
  quad(c,p,r,s,q,[1,.75,.66,.95][i]);p=r;q=s;
 }
}
function pillar(c,x,y,z,r,h,r2=r,n=8){
 let p=[x+r,y,z],q=[x+r2,y+h,z];
 for(let i=1;i<=n;i++){
  let a=i*tau/n,b=[x+r*cos(a),y,z+r*sin(a)],e=[x+r2*cos(a),y+h,z+r2*sin(a)];
  quad(c,p,b,e,q,.86-.18*cos(a-.4));
  if(r2)tri(c,q,e,[x,y+h,z],1.04);p=b;q=e;
 }
}
function disk(c,x,y,z,r,w,n=10){
 let p=[x+r,y,z];for(let i=1;i<=n;i++){const q=[x+r*cos(tau*i/n),y,z+w*sin(tau*i/n)];tri(c,p,q,[x,y,z]);p=q}
}
function ring(c,x,y,z,r,width,n=28){
 for(let i=0;i<n;i++){
  const dot=(t,s)=>[x+s*cos(t*tau/n),y+s*sin(t*tau/n),z];
  quad(c,dot(i,r),dot(i+1,r),dot(i+1,r-width),dot(i,r-width));
 }
}
const asphalt=0x50566c, kerb=0xc8b9b2, warm=0xffd776, white=0xfff3dc, railing=0x385061;
function palm(x,z,h=7){
 const a=x+sin(x+z)*.72;
 disk(0x897e78,x+.9,.198,z-.7,1.6,.75,6);
 rod(0xa36c47,[x,0,z],[a,h,z],.32);
 if(!simple)rod(0x865039,[x,0,z],[x+(a-x)*.26,h*.26,z],.45);
 for(let i=0;i<(simple?6:10);i++){
  const t=i*2.4+x,zs=sin(t),xs=cos(t),r=h*(i%2?.49:.41),drop=i%2?.11:-.14;
  const p=[a,h,z],q=[a+xs*r,h-r*drop,z+zs*r],m=[a+xs*r*.48,h+r*.27,z+zs*r*.48];
  const l=[m[0]+zs*r*.2,m[1]-r*.12,m[2]-xs*r*.2],b=[m[0]-zs*r*.2,m[1]-r*.12,m[2]+xs*r*.2];
  const tint=[0x0f8d71,0x1baf72,0x5db75b,0x1b7d66][i%4];
  tri(tint,p,m,l);tri(tint,m,q,l,.84);tri(tint,p,m,b,.82);tri(tint,m,q,b,.72);
 }
}
function lamp(x,z,dir){
 rod(railing,[x,.12,z],[x,6,z],.12);rod(railing,[x,6,z],[x+dir*1.6,6.52,z],.14);
 block(0xffeda5,x+dir*1.9,6.38,z,1,.21,.45,true);
 block(0x3d5666,x,.1,z,.34,.7,.34);
}
function tower(x,z,h,w,d,kind){
 const paint=[0xffefe0,0xffad88,0xffd39a,0x8fcdc6,0xf19283,0xdad0fc,0xf5e6cc][kind%7],glass=[0x51799a,0x355c80,0x438d9c,0x476382][kind%4];
 flat(0x98929b,x+2.3,.181,z-1.8,w+3,d+2);
 block(paint,x,.16,z,w,h,d);block(white,x,h+.16,z,w+.45,.4,d+.45);
 if(!simple){
  block(0xe5d1be,x-w*.16,h+.52,z,w*.43,Math.min(3,h*.18),d*.52);
  if(h>36){rod(0x394969,[x,h,z],[x,h+6,z],.22);block(0xff5254,x,h+5.7,z,.41,.57,.44)}
 }
 const floors=Math.max(1,Math.floor((h-3)/3.45)),step=(h-3.4)/floors;
 for(let row=0;row<floors;row+=(simple?2:1)){
  const y=4.1+row*step;
  const color=row%5===1&&kind%3===0?0xffbc6a:glass;
  const hh=step*(kind%2?.61:.74);
  for(let s of [-1,1]){
   const X=x+(w/2+.025)*s,Z=z+(d/2+.025)*s;
   quad(color,[X,y,z-d*.45],[X,y,z+d*.45],[X,y+hh,z+d*.45],[X,y+hh,z-d*.45],s>0?.73:1.05);
   quad(color,[x-w*.45,y,Z],[x+w*.45,y,Z],[x+w*.45,y+hh,Z],[x-w*.45,y+hh,Z],s>0?.95:.84);
  }
  if(!simple&&kind%3===1&&row%2===0)block(white,x,y-.34,z,w+.87,.33,d+.87,true);
 }
 if(!simple){
  for(let i=-2;i<=2;i++){
   block(paint,x+w*i*.17,3.65,z,.34,h-3.65,d+.1);
   block(paint,x,3.65,z+d*i*.17,w+.1,h-3.65,.34);
  }
  block(0x293e5a,x,.19,z,w+.05,2.96,d+.05);
  block([0xd74a43,0xffb233,0x248b89,0xfb6655][kind%4],x,3,z,w+1.6,.54,d+1.6,true);
  for(let s of [-1,1])for(let i=-2;i<=2;i++){
   block(white,x+w*i*.2,.18,z+(d/2+.1)*s,.29,2.95,.25);
   block(white,x+(w/2+.1)*s,.18,z+d*i*.2,.25,2.95,.29);
  }
 }
}
function wheel(x,z){
 for(let s of [-1,1])rod(white,[x+8*s,.2,z+1],[x,18,z],1.1);
 ring(0xfe6651,x,18,z,15,.74);ring(0xffefbf,x,18,z+.04,13,.42);
 for(let i=0;i<16;i++){
  const X=x+14*cos(tau*i/16),Y=18+14*sin(tau*i/16);
  rod(white,[x,18,z],[X,Y,z],.13);
  block([0x1bb7c4,0xffb630,0xf4526f][i%3],X,Y-1.45,z,2,1.7,2.35,true);
  block(white,X,Y+.25,z,2.25,.25,2.5);
 }
 block(warm,x,16.3,z,3.4,3.4,2.8);
}
function yacht(x,z,s){
 origin(x,0,z,0,s);
 block(0xf9f1ec,0,-.5,0,1.8,.82,5);rod(0x756566,[0,0,0],[0,7,0],.12);
 tri(0xfff4cf,[0,1,.1],[0,6.85,.1],[0,1,3.35]);
 tri(0xff7757,[0,1,-.12],[0,6,-.12],[0,1,-3.6]);
 origin();
}
function roadway(v){
 const x=v*SP;
 for(let axis=0;axis<2;axis++){
  origin(axis?0:x,0,axis?x:0,axis*pi/2);
  for(let i=-3;i<3;i++){
   const c=i*SP+32;
   for(let s of [-1,1]){
    flat(0xf9de95,.13*s,.025,c,.11,48);
    flat(0xffe7d6,7.65*s,.03,c,.16,48);
    for(let j=-2;j<=2;j++)flat(0xffedd9,4.04*s,.027,c+j*9,.135,3.75);
    if(!simple){
     flat(white,3.85*s,.035,c+20.8*s,7,.29);
     for(let j=-7;j<8;j++)flat(0xede4d9,j,.028,c+23*s,.48,2);
    }
   }
  }
 }
 origin();
}
function buildWorld(){
 const chunks=[];
 function pack(x,z,r){
  if(buffer.length)chunks.push({x,z,r,data:new Float32Array(buffer)});
  buffer=[];origin();
 }
 const sessionSeed=seed;seed=1127;
 flat(0x29b6c4,0,-.68,0,1600,1600);
 block(asphalt,0,-.62,0,L*2+20,.62,L*2+20);
 for(let i=-3;i<=3;i++)roadway(i);
 for(let n=0;n<4;n++){
  origin(0,0,0,pi*n/2);
  block(0xe1d4bd,-205,-.65,0,8,.82,418);
  block(0xffd991,-222,-.58,0,26,.39,451);
  block(0xb3eedc,-236,-.56,0,3,.15,456);
  for(let j=-200;j<=200;j+=8){
   block(0xe8e1d9,-201.2,.12,j,.3,.68,.38);
   block(railing,-201.2,.69,j,.2,.14,8);
  }
 }
 origin();pack(0,0,999);
 for(let n=0;n<4;n++){
  origin(0,0,0,n*pi*.5);
  for(let j=0;j<17;j++){
   const dist=285+rnd()*70;
   pillar(chooser([0x56839a,0x617aa2,0x7e98ae]),-dist,-4,j*44-352,47+rnd()*40,18+rnd()*54,6,7);
  }
  for(let j=0;j<85;j++)flat(0x89ded9,-238-rnd()*52,-.61,rnd()*460-230,.36,rnd()*7+1);
 }
 origin();
 for(let i=0;i<16;i++){yacht(-242-rnd()*34,i*26-190,1+rnd());yacht(i*25-200,245+rnd()*22,1.25)}
 pack(0,0,999);
 for(let i=-3;i<3;i++)for(let j=-3;j<3;j++){
  const x=i*SP+32,z=j*SP+32,park=(i===-3&&j===-2)||(i===1&&j===1)||(i===-1&&j===0)||(i===1&&j===-3);
  block(kerb,x,.005,z,48,.16,48);flat(park?0x7cb96e:0xb0a49e,x,.17,z,42,42);
  if(park){
   flat(0xf7dfa6,x,.19,z,4,41);flat(0xf7dfa6,x,.19,z,41,4);
   if(i===-3)wheel(x+3,z+11);
   else{
    pillar(white,x,.2,z,5,.48,5,15);pillar(0x38bdd4,x,.7,z,4.6,.07,4.6,15);
    pillar(0xc3fbff,x,.8,z,1.8,4,.28);
    pillar(warm,x,4.8,z,1.1,1.6,0);
   }
   for(let s of [-1,1])for(let b of [-1,1]){
    palm(x+s*13,z+b*13,7+rnd()*3);
    block(0x116d60,x+s*13,.19,z+b*17,9,1.22,2);
   }
  }else{
   const high=(abs(x)<110&&abs(z)<110)||(i===-3&&j===0);
   for(let s of [-1,1])for(let b of [-1,1]){
    let X=x+s*10.7,Z=z+b*10.7,w=14+rnd()*4,d=14+rnd()*4;
    let h=6.4+Math.floor(rnd()*(high?12:5))*3.7;
    if(i===-3&&j===-3)h=10;
    tower(X,Z,h,w,d,Math.floor(rnd()*12));
   }
  }
  for(let s of [-1,1]){
   for(let offset of (simple?[-10,12]:[-15,0,15]))palm(x+s*22.1,z+offset,6.8+rnd()*2);
   if(!simple){palm(x-10,z+s*21.8,7.1);palm(x+9,z+s*21.8,6);lamp(x+s*22.75,z-7,-s)}
  }
  pack(x,z,38);
 }
 for(let j=-3;j<3;j++){
  const z=j*64+32;
  for(let n=0;n<4;n++){
   palm(-204,z+n*16-25,8+rnd()*3);palm(204,z+n*16-29,7+rnd()*2);
   palm(z+n*16-29,204,8);palm(z+n*16-29,-204,7);
   const shade=chooser([0xe76554,0xffc032,0xffeee8,0x369789]);
   pillar(white,-218,-.2,z+n*12-23,.091,2.7,.091,5);
   pillar(shade,-218,2.4,z+n*12-23,2.2,1,0,9);
   if(!simple)lamp(-201,z+n*16-18,1);
  }
  pack(-204,z,440);
 }
 for(let x of [-215,215]){
  for(let i=0;i<6;i++)pillar(i%2?0xfff6dc:0xf14c44,x,i*3,155,4-i*.31,3,4-(i+1)*.31,12);
  pillar(railing,x,18,155,3,.66);pillar(0xffda63,x,18.66,155,1.96,3);pillar(0xce4743,x,21.66,155,3.1,2.8,0,10);
 }
 for(const [x,z] of ramps){
  const p=[x-2.3,.06,z-5],q=[x+2.3,.06,z-5],m=[x+2.3,1.65,z+5],n=[x-2.3,1.65,z+5];
  quad(0x264773,p,q,m,n);tri(0xe38f2d,p,n,[x-2.3,0,z+5]);tri(0xe38f2d,q,m,[x+2.3,0,z+5]);
  quad(0x326277,m,n,[x-2.3,0,z+5],[x+2.3,0,z+5]);
  for(let i=-3;i<4;i+=2){
   let y=.92+.159*i;
   for(let s of [-1,1])quad(0x74ffe6,[x,y,z+i],[x+2*s,y-.159,z+i-1],[x+2*s,y-.05,z+i-.3],[x,y+.11,z+i+.7]);
  }
 }
 pack(0,0,999);seed=sessionSeed;return chunks;
}

let gl,soft,program,stream,scenes,eye,canvasW=1,canvasH=1,width=1,height=1;
const visible=(part)=>{
 const dx=part.x-eye.x,dz=part.z-eye.z,dep=dx*eye.s+dz*eye.c;
 return part.r>400||(dep>-part.r&&dep<eye.limit+part.r&&abs(dx*eye.c-dz*eye.s)<Math.max(0,dep)*eye.aspect/eye.f+part.r*1.6);
};
function setup(){
 if(world)return;
 gl=game.getContext('webgl',{alpha:true,antialias:true,depth:true,powerPreference:'low-power',premultipliedAlpha:true});
 simple=!gl;
 if(!gl)soft=game.getContext('2d');
 if(!gl&&!soft)throw Error('canvas');
 scenes=buildWorld();
 if(gl){
  const shader=(type,source)=>{
   const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error('shader');
   return sh;
  };
  const vs=shader(gl.VERTEX_SHADER,
  'attribute vec3 pos,rgb;uniform vec3 eye;uniform vec4 basis;uniform vec4 lens;varying lowp vec3 tint;'+
  'void main(){vec3 d=pos-eye;float f=d.x*basis.x+d.z*basis.y;float x=d.x*basis.y-d.z*basis.x;'+
  'float z=f*basis.w-d.y*basis.z;float y=d.y*basis.w+f*basis.z;'+
  'gl_Position=vec4(x*lens.x,y*lens.y,z*1.00036-.24,z);'+
  'float fog=smoothstep(10.,lens.z,length(d));float farTint=pos.y>2.&&length(pos.xz)>245.?0.73:1.;'+
  'vec3 haze=mix(vec3(1.,.803,.674),vec3(.20,.21,.42),lens.w);'+
  'vec3 base=mix(rgb,rgb*vec3(.40,.47,.68)+vec3(.02,.014,.06),lens.w);'+
  'if(rgb.r>.96&&rgb.g>.61&&rgb.b<.58)base=mix(base,rgb,lens.w);'+
  'tint=mix(base,haze,fog*farTint);}');
  const fs=shader(gl.FRAGMENT_SHADER,'precision mediump float; varying lowp vec3 tint; void main(){gl_FragColor=vec4(tint,1.);}');
  program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);
  gl.bindAttribLocation(program,0,'pos');gl.bindAttribLocation(program,1,'rgb');gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('program');
  gl.deleteShader(vs);gl.deleteShader(fs);gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.clearColor(0,0,0,0);
  stream=gl.createBuffer();
  for(const part of scenes){
   part.obj=gl.createBuffer();part.len=part.data.length/6;gl.bindBuffer(gl.ARRAY_BUFFER,part.obj);
   gl.bufferData(gl.ARRAY_BUFFER,part.data,gl.STATIC_DRAW);part.data=null;
  }
 }
 world=true;
}
function resize(){
 const w=dialog.clientWidth,h=dialog.clientHeight;
 if(w<1||h<1)return;
 const ratio=Math.min(devicePixelRatio||1,1.65,Math.sqrt(1450000/(w*h)));
 width=w;height=h;
 const scale=gl?ratio*quality:Math.min(1,560/Math.max(w,h));
 canvasW=game.width=Math.round(w*scale);canvasH=game.height=Math.round(h*scale);
 ui.width=Math.round(w*ratio);ui.height=Math.round(h*ratio);hud.setTransform(ui.width/w,0,0,ui.height/h,0,0);
 sky.width=Math.round(w*scale);sky.height=Math.round(h*scale);
}
function skybox(){
 const w=canvasW,h=canvasH,y=h*(.5-eye.f*eye.ps/eye.pc*.5);
 const mix=(a,b)=>'rgb('+a.map((z,i)=>Math.round(z+(b[i]-z)*night)).join(',')+')';
 const grad=back.createLinearGradient(0,0,0,Math.max(10,y+5));
 grad.addColorStop(0,mix([60,169,211],[13,18,60]));grad.addColorStop(.52,mix([145,211,222],[64,52,114]));
 grad.addColorStop(.86,mix([255,203,155],[126,70,124]));grad.addColorStop(1,mix([255,185,142],[67,55,103]));
 back.fillStyle=grad;back.fillRect(0,0,w,h);
 const x=w/2+Math.tan(circle(-.32-eye.a))*eye.f*h/2;
 if(cos(-.32-eye.a)>.04&&x>-h*.5&&x<w+h*.5){
  const Y=y-h*.119,r=h*.068;
  const glow=back.createRadialGradient(x,Y,1,x,Y,r*4);
  glow.addColorStop(0,night>.6?'#effaffbb':'#fff1a0');glow.addColorStop(.4,night>.6?'#7199ff33':'#ffbd6580');glow.addColorStop(1,'#ffcf8000');
  back.fillStyle=glow;back.fillRect(0,0,w,h);
  back.fillStyle=night>.6?'#e8f3ff':'#fffbc7';back.beginPath();back.arc(x,Y,r,0,tau);back.fill();
 }
 if(night>.2){
  back.fillStyle='rgba(254,248,252,'+night+')';
  for(let i=0;i<120;i++){const a=circle(3.539*i-eye.a);if(abs(a)<1.45)back.fillRect(w/2+Math.tan(a)*h*eye.f*.5,y*(.48+sin(i*99)*.49),1.7,1.7)}
 }
 for(let i=0;i<16;i++){
  const a=circle(i*1.7-eye.a+.002*clock),u=w*.5+Math.tan(a)*h*eye.f*.5,v=y-h*(.18+sin(i*8.7)*.097);
  if(abs(a)>1.5||u<-h*.2||u>w+h*.2)continue;
  back.fillStyle='rgba(255,245,220,'+(.46-.39*night)+')';
  back.beginPath();back.moveTo(u-h*.2,v);back.lineTo(u-h*.07,v-.009*h);back.lineTo(u,v-.027*h);
  back.lineTo(u+h*.05,v-.014*h);back.lineTo(u+.08*h,v-.014*h);back.lineTo(u+.16*h,v);back.fill();
 }
}
function worldView(matrix){
 eye=matrix;skybox();
 if(!gl){softwareView();return}
 gl.viewport(0,0,canvasW,canvasH);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform3f(gl.getUniformLocation(program,'eye'),eye.x,eye.y,eye.z);
 gl.uniform4f(gl.getUniformLocation(program,'basis'),eye.s,eye.c,eye.ps,eye.pc);
 gl.uniform4f(gl.getUniformLocation(program,'lens'),eye.f/eye.aspect,eye.f,eye.limit,night);
 function batch(obj,n,src){
  gl.bindBuffer(gl.ARRAY_BUFFER,obj);
  if(src)gl.bufferData(gl.ARRAY_BUFFER,src,gl.DYNAMIC_DRAW);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);
  gl.drawArrays(gl.TRIANGLES,0,n);
 }
 for(const chunk of scenes)if(visible(chunk))batch(chunk.obj,chunk.len);
 batch(stream,buffer.length/6,new Float32Array(buffer));
}
// Low-resolution depth buffer for devices without WebGL. Clip geometry at the camera.
let image,depth;
function softwareView(){
 const W=canvasW,H=canvasH,F=eye.f*H/2;
 if(!image||image.width!==W||image.height!==H){image=soft.createImageData(W,H);depth=new Float32Array(W*H)}
 depth.fill(0);
 const px=new Uint32Array(image.data.buffer);px.fill(0);
 function raster(a,b,c,color){
  const ax=a[0],bx=b[0],cx=c[0],ay=a[1],by=b[1],cy=c[1];
  const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)));
  const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(H-1,Math.floor(Math.max(ay,by,cy)));
  const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
  if(abs(det)<.01||x0>x1||y0>y1)return;
  const ux=(by-cy)/det,uy=(cx-bx)/det,vx=(cy-ay)/det,vy=(ax-cx)/det;
  for(let j=y0;j<=y1;j++){
   let p=j*W+x0,u=ux*(x0-cx)+uy*(j-cy),v=vx*(x0-cx)+vy*(j-cy);
   for(let i=x0;i<=x1;i++,p++,u+=ux,v+=vx){
    if(u<-.0001||v<-.0001||u+v>1.0001)continue;
    const z=c[2]+(a[2]-c[2])*u+(b[2]-c[2])*v;
    if(z>=depth[p]){px[p]=color;depth[p]=z}
   }
  }
 }
 const screen=p=>[W*.5+F*p[0]/p[2],H*.5-F*p[1]/p[2],1/p[2]];
 function batch(src){
  for(let i=0;i<src.length;i+=18){
   let points=[],n=0,zmin=Infinity;
   for(let j=i;j<i+18;j+=6){
    const x=src[j]-eye.x,y=src[j+1]-eye.y,z=src[j+2]-eye.z,f=x*eye.s+z*eye.c;
    const v=[x*eye.c-z*eye.s,y*eye.pc+f*eye.ps,f*eye.pc-y*eye.ps];
    points.push(v);n+=v[2]>.16;zmin=Math.min(zmin,v[2]);
   }
   if(!n||zmin>eye.limit+10)continue;
   if(n!==3){
    const p=points;points=[];
    for(let j=0;j<3;j++){
     const a=p[j],b=p[(j+1)%3];
     if(a[2]>.16)points.push(a);
     if((a[2]>.16)!==(b[2]>.16)){
      const k=(.16-a[2])/(b[2]-a[2]);points.push([a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1]),.16]);
     }
    }
   }
   const fog=clamp((zmin-28)/(eye.limit-28),0,.9);
   const ch=(j,x)=>Math.min(255,Math.round((src[i+j]*(1-fog)*255+fog*x)*(1-night*(j===5?.3:.5))));
   const col=0xff000000|ch(3,255)|(ch(4,196)<<8)|(ch(5,168)<<16);
   const a=screen(points[0]),b=screen(points[1]),c=screen(points[2]);raster(a,b,c,col);
   if(points.length===4)raster(a,c,screen(points[3]),col);
  }
 }
 for(const p of scenes)if(visible(p))batch(p.data);
 batch(buffer);soft.putImageData(image,0,0);
}
function camera(x,y,z,a,p,f=1.8){
 const aspect=canvasW/canvasH;
 return {x,y,z,a,s:sin(a),c:cos(a),ps:sin(p),pc:cos(p),f:f*Math.min(1,Math.max(.62,Math.sqrt(aspect))),aspect,limit:simple?123:218};
}

function vehicle(v,paint,model,player){
 const {x,z,a,y}=v, dark=0x172036,windowColor=0x263755;
 origin(x,0,z,a);disk(0x313749,.07,.055,-.16,1.33,2.62,12);
 origin(x,y,z,a,1,v.pitch||0,player?-turn*Math.min(.05,abs(v.v)*.003):0);
 const shell=(c,y0,r0,f0,w0,y1,r1,f1,w1)=>{
  const a=[-w0,y0,r0],b=[w0,y0,r0],p=[w0,y0,f0],q=[-w0,y0,f0];
  const A=[-w1,y1,r1],B=[w1,y1,r1],P=[w1,y1,f1],Q=[-w1,y1,f1];
  quad(c,a,b,B,A,.87);quad(c,p,q,Q,P);quad(c,b,p,P,B,.69);
  quad(c,q,a,A,Q,.98);quad(c,A,B,P,Q,1.09);
 };
 if(!player){
  block(0x1c2836,0,.14,0,1.92,.38,3.99);
  shell(paint,.36,-2,2,1,.95,-1.87,1.85,.92);
  shell(windowColor,.955,-1.45,1.34,.88,1.52,-1.03,.62,.73);
  block(paint,0,1.52,-.2,1.47,.1,1.68);
  for(let s of [-1,1]){
   block(0xfe452f,s*.61,.61,-1.97,.51,.21,.09);
   block(0xfff7bd,s*.61,.64,1.97,.5,.18,.1);
   for(let k of [-1,1])block(dark,s*.91,.01,k*1.39,.24,.59,.58);
  }
  origin();return;
 }
 const lift=model===1?.14:0;
 shell(0x161c2e,.13,-2.26,2.28,.97,.32,-2.28,2.28,1.07);
 shell(paint,.32,-2.26,2.25,1.06,.82+lift,-2.15,2.12,1.09);
 shell(paint,.82+lift,-2.15,2.12,1.09,1.02+lift,-1.91,1.61,.99);
 shell(windowColor,1.03+lift,-1.53,1.3,.96,1.55+lift,-.88,.46,.78);
 shell(paint,1.556+lift,-.89,.5,.8,1.62+lift,-.82,.44,.71);
 for(let s of [-1,1]){
  const X=s*1.06;
  for(let end of [-1,1]){
   const cz=end*1.445;
   const wheelPoint=(j,x,r)=>[s*x,.395+sin(j*tau/12)*r,cz+cos(j*tau/12)*r];
   for(let j=0;j<12;j++){
    const v=wheelPoint(j,1.148,.392),w=wheelPoint(j+1,1.148,.392);
    quad(0x171c27,v,w,wheelPoint(j+1,.86,.392),wheelPoint(j,.86,.392),j>6?.64:1.2);
    tri(0x121724,v,w,[s*1.148,.395,cz]);tri(0x8b96a9,wheelPoint(j,1.15,.266),wheelPoint(j+1,1.15,.266),[s*1.15,.395,cz],j%2?.64:1);
    tri(0x202839,wheelPoint(j,1.153,.219),wheelPoint(j+.54,1.153,.219),[s*1.153,.395,cz]);
   }
   block(0xffcf63,s*1.148,.329,cz,.02,.13,.14);
   const zz=cz-.51;
   rod(paint,[X,.66,zz],[X,.845,cz-.27],.105);
   rod(paint,[X,.845,cz-.27],[X,.845,cz+.27],.105);rod(paint,[X,.845,cz+.27],[X,.66,cz+.51],.105);
  }
  block(dark,s*1.08,.25,0,.14,.17,1.94);
  block(paint,s*1.11,.385,.21,.1,.055,1.49);
  block(0x132238,s*1.081,.46,-.65,.045,.2,.38);
  rod(paint,[s*.93,1+lift,-1.5],[s*.756,1.565+lift,-.85],.102);
  rod(paint,[s*.934,1.01+lift,1.26],[s*.76,1.57+lift,.45],.084);
  rod(dark,[s*.955,1+lift,-.43],[s*.77,1.56+lift,-.37],.07);
  block(0x18253e,s*1.06,1.026+lift,.62,.33,.145,.27,true);
  block(paint,s*1.068,1.10+lift,.62,.33,.09,.27);
  block(0xfff2ca,s*.736,.717+lift,2.14,.528,.106,.125);
  block(0xfaf7ec,s*.45,1.623+lift,-.2,.049,.008,1.18);
 }
 const rear=-2.267;
 block(0x20202b,0,.525+lift,rear,2,.244,.092);
 block(0x6b1425,0,.635+lift,rear-.049,1.89,.064,.02);
 block(held('down')?0xff7759:0xff2a35,0,.664+lift,rear-.07,1.9,.044,.018);
 for(let s of [-1,1]){
  block(0xff452e,s*.735,.568+lift,rear-.072,.45,.041,.022);
  block(0xff7350,s*.933,.578+lift,rear-.071,.051,.13,.018);
  block(0x161e2e,s*.784,.197,-2.293,.425,.161,.086);
  block(0x8c9dac,s*.784,.214,-2.344,.329,.105,.032);
  block(boost?0x88fcff:0x151c2a,s*.784,.241,-2.367,.27,.053,.024);
  if(boost)tri(0x62ffff,[s*.77-.14,.31,-2.39],[s*.77+.14,.31,-2.39],[s*.77,.24,-3-rnd()*.75]);
  rod(dark,[s*.7,.95+lift,-1.87],[s*.7,1.14+lift,-2.03],.073);
 }
 block(0x151d2b,0,1.123+lift,-2.045,model===2?2.46:2.09,.079,.26,true);
 block(paint,0,1.2+lift,-2.14,2.1,.024,.069);
 for(let i=0;i<4;i++)block(dark,0,1.073+lift+i*.085,-1.49+i*.105,1.57,.039,.09);
 block(0x172130,0,.252,rear-.017,1.27,.164,.056);
 block(0xffdd9f,0,.403,rear-.046,.448,.124,.03);
 for(let j=-2;j<=2;j++)block(0x294161,j*.064,.43,rear-.066,.039,.067,.01);
 for(let j=-2;j<=2;j++)block(dark,j*.221,.129,-2.29,.04,.189,.17);
 origin();
}
function walker(p,step,color,main){
 const r=main?.22:.11;
 origin(p.x,0,p.z,p.a);
 disk(0x494353,0,.207,0,.45,.31,8);
 origin(p.x,p.y||0,p.z,p.a);
 for(let s of [-1,1]){
  const stride=s*step*r;
  rod(0x263552,[s*.13,.84,0],[s*.144,.13,stride],.18);block(white,s*.15,.04,stride+.055,.195,.134,.32);
  rod(color,[s*.26,1.33,0],[s*.31,1.02,-stride],.16);
  rod(0xc47a52,[s*.31,1.02,-stride],[s*.302,.8,.07-stride],.127);
 }
 block(0x1a3247,0,.68,0,.49,.22,.29);
 block(color,0,.87,0,.48,.575,.328);
 block(0xc7855d,0,1.4,0,.21,.125,.23);
 block(0xe39d68,0,1.52,.01,.354,.314,.33);
 block(0x1b2340,0,1.537,-.096,.36,.28,.155);
 block(main?0xff6428:0x302543,0,1.79,0,.398,.13,.38);
 if(main){
  block(0xff8f2f,0,1.785,.252,.39,.05,.26);
  block(0x192741,0,.93,-.196,.416,.452,.168);
  block(warm,0,1.19,-.294,.312,.066,.033);
 }
 origin();
}
function drawThings(){
 origin();buffer=[];
 if(parked)vehicle(parked,cars[carIndex].paint,carIndex,true);
 if(!parked)vehicle(hero,cars[carIndex].paint,carIndex,true);
 else walker(hero,sin(clock*10)*Math.min(1,abs(hero.v)/2),0x25c5b1,true);
 for(const v of traffic)if(hypot(v.x-hero.x,v.z-hero.z)<(simple?45:112))vehicle(v,v.color,0,false);
 if(!simple)for(let i=0;i<18;i++){
  const a=i%2?1:-1,x=((i%6)-3)*64+10.2,z=((clock*1.13+i*39)%41-20)*a-160+Math.floor(i/6)*128;
  if(hypot(hero.x-x,hero.z-z)<54)walker({x,z,a:a>0?0:pi,y:.17},sin(clock*6+i),[0xf55d42,0xffdd7e,0x307ea9][i%3],false);
 }
 for(const c of pickups){
  if(c.gone||hypot(hero.x-c.x,hero.z-c.z)>(simple?46:84))continue;
  origin(c.x,1.16+sin(clock*3+c.z)*.16,c.z,clock*2.25+c.x);
  ring(0xffb313,0,0,0,.76,.19,12);ring(0xfff5ad,0,0,.01,.705,.056,12);
  quad(0xffde4b,[0,.476,0],[.306,0,0],[0,-.476,0],[-.306,0,0]);
 }
 origin();
 if(marker&&mode!==3){
  const {x,z}=marker,c=mode===1&&stage?0x35ecff:0xffce34;
  origin(x,0,z);
  for(let j=0;j<24;j++){
   const pt=(u,r)=>[cos(u*pi/12)*r,.07,sin(u*pi/12)*r];
   quad(c,pt(j,4.85),pt(j+1,4.85),pt(j+1,4.35),pt(j,4.35));
  }
  if(mode===2){
   origin(x,0,z,marker.a);
   for(let s of [-1,1]){
    block(c,s*5.65,0,0,.47,5.65,.46);
    block(white,s*5.65,1,0,.54,1.25,.51);
   }
   block(c,0,5.65,0,11.8,.41,.53,true);
   for(let i=-5;i<=5;i++)block(i%2?0x242538:0xfff7da,i,5.08,0,1,.565,.43,true);
  }else{
   origin(x,0,z,clock*1.3);block(c,0,.95+sin(clock*2)*.13,0,1.3,1.25,1.3,true);
   block(white,0,1+sin(clock*2)*.13,0,.21,1.23,1.33);
   const h=3.45+sin(clock*2)*.28;
   for(let i=0;i<4;i++){
    const pt=j=>[cos(j*pi/2)*.94,h+.75,sin(j*pi/2)*.94];
    tri(c,pt(i),pt(i+1),[0,h-.15,0],.96-.13*(i%2));
   }
  }
 }
 origin();
 for(const p of particles)block(p.c,p.x,p.y,p.z,.102,.102,.102);
 for(const p of trails){
  origin(p.x,.052,p.z,p.a);
  for(const s of [-1,1])flat(0x38384b,s*.91,0,0,.18,1.13);
 }
 origin();
}

const modes=['free','courier','race','hunt'];
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),lane=x=>Math.round(x/SP)*SP;
function blocked(x,z,foot){
 const X=abs(x-lane(x)),Z=abs(z-lane(z));
 if(Math.max(abs(x),abs(z))>edge-(foot?.48:1.38))return true;
 if(Math.min(X,Z)<(foot?11.62:8.06))return false;
 if(foot){
  const i=Math.floor(x/SP),j=Math.floor(z/SP);
  if((i===-3&&j===-2)||(i===1&&j===1)||(i===-1&&j===0)||(i===1&&j===-3))return false;
 }
 return true;
}
function hop(p,prev){
 let list=[{x:p.x,z:p.z+SP,a:0},{x:p.x+SP,z:p.z,a:pi/2},{x:p.x,z:p.z-SP,a:pi},{x:p.x-SP,z:p.z,a:-pi/2}];
 list=list.filter(g=>Math.max(abs(g.x),abs(g.z))<=L&&(!prev||dist(g,prev)>1));
 return chooser(list);
}
function nextStop(){
 const points=[];
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
  let g={x:i*SP,z:j*SP};
  if(dist(g,hero)>=115&&dist(g,hero)<=340)points.push(g);
 }
 return chooser(points);
}
function collectables(){
 const pool=[];
 for(let i=-3;i<=3;i++)for(let j=-3;j<3;j++){
  pool.push({x:i*SP+3,z:j*SP+32,gone:false},{x:j*SP+32,z:i*SP-3,gone:false});
 }
 return pool;
}
function nearest(){
 let g=null,d=Infinity;
 for(const p of pickups)if(!p.gone&&dist(p,hero)<d){g=p;d=dist(p,hero)}
 return g;
}
function fillTraffic(){
 const cars=[];
 for(let i=0;i<28;i++){
  const sign=i%2?-1:1,street=((i>>1)%7-3)*SP;
  const pos=i===1?24:((i*73+51)%354)-177,vertical=i<14;
  cars.push({x:vertical?street-2.12*sign:pos,z:vertical?pos:street+sign*2.12,
   y:0,a:vertical?(sign>0?0:pi):sign*pi/2,vertical,sign,speed:5+rnd()*6,
   color:chooser([0xfef5d9,0x378ebc,0xffbb24,0xe88061,0x875ea2,0x58c7a4])});
 }
 return cars;
}
function startRun(){
 carIndex=chosen;priorMode=mode;clock=0;elapsed=0;timeLeft=16;score=0;streak=0;chain=0;drift=0;boost=false;turn=0;
 side=0;camHeading=0;orbit=0;shake=0;notice='';notifyAt=0;delTime=0;hitCD=0;delivered=0;runCoins=0;stage=0;night=0;
 trails=[];particles=[];parked=null;traffic=fillTraffic();pickups=collectables();
 hero={x:-L+3,y:0,z:-177,a:0,v:0,vy:0,pitch:0,fuel:1};
 route=[{x:-L,z:-128,a:0}];
 for(let i=1;i<8;i++)route.push(hop(route[i-1],i===1?{x:-L,z:-L}:route[i-2]));
 marker=mode===0?null:mode===3?nearest():route[0];
 if(mode===1)marker={x:-L+3,z:-128};
 save();go();
}
function burst(p,c,n){
 for(let i=0;i<n&&particles.length<56;i++)particles.push({x:p.x,y:p.y||1,z:p.z,u:(rnd()-.5)*8,v:rnd()*6,w:(rnd()-.5)*8,life:.32+rnd()*.37,c});
}
function board(){
 if(phase!=='play')return;
 if(abs(hero.v)>3||hero.y>.3){toast(t('brake'));return}
 if(parked){
  if(dist(parked,hero)>5){toast(t('near'));return}
  hero=parked;parked=null;
 }else{
  const dirs=[pi/2,-pi/2,pi,0];
  const p=dirs.map(a=>({x:hero.x+sin(hero.a+a)*2.7,z:hero.z+cos(hero.a+a)*2.7})).find(p=>!blocked(p.x,p.z,true));
  if(!p)return;
  hero.v=0;parked=hero;hero={...parked,...p,y:0,vy:0,pitch:0};
 }
 turn=side=0;boost=false;labels();chime(290,190);
}
function rescue(){
 const p=parked||hero;
 const x=clamp(lane(p.x),-L,L),z=clamp(lane(p.z),-L,L);
 const a=marker&&dist({x,z},marker)>5?Math.atan2(marker.x-x,marker.z-z):p.a;
 hero={...p,x,z,v:0,y:0,vy:0,pitch:0,a:Math.round(a/(pi/2))*pi/2};
 parked=null;turn=orbit=side=0;camHeading=hero.a;hitCD=1;boost=false;labels();
}
function missions(dt){
 chain=Math.max(0,chain-dt);
 if(mode===2){
  timeLeft-=dt;
  if(timeLeft<=0){finish(false);return}
 }
 if(mode===1&&stage)delTime+=dt;
 for(const c of pickups){
  if(c.gone||dist(c,hero)>(parked?1.7:2.86))continue;
  c.gone=true;runCoins++;streak=chain?Math.min(5,streak+1):1;chain=5;
  chime(480+50*streak,920+120*streak);burst(c,0xffdf51,12);
  toast(t('coins')+'  +'+(streak*25)+(streak>1?'   ×'+streak:''),1.45);
  addXP(streak*25);hero.fuel=Math.min(1,hero.fuel+.25);
  if(runCoins%pickups.length===0)pickups=collectables();
  if(mode===3&&runCoins>=12){addXP(225);finish(true);return}
  if(mode===3)marker=nearest();
 }
 if(mode===3&&Math.floor(clock*3)!==Math.floor((clock-dt)*3))marker=nearest();
 if(marker&&mode!==3&&dist(marker,hero)<(mode===2?6.6:5.55)){
  burst(marker,stage?0x6cfffe:0xffc941,22);
  if(mode===1){
   if(!stage){stage=1;delTime=0;toast(t('taken'));chime(300,750)}
   else{
    const val=140+Math.max(0,Math.round(145-delTime*3));
    deliveries++;delivered++;stage=0;toast(t('done')+'   +'+val,2);
    addXP(val);save();chime(515,1200);
   }
   marker=nextStop();
  }else if(mode===2){
   stage++;timeLeft+=6.5;toast(t('gate')+'  '+stage+'/8   +6.5 s');chime(440,880);
   addXP(55);hero.fuel=Math.min(1,hero.fuel+.33);
   if(stage===route.length){best=best?Math.min(best,Math.round(elapsed*100)):Math.round(elapsed*100);addXP(250);finish(true);return}
   marker=route[stage];
  }
 }
}
function step(dt){
 clock+=dt;elapsed+=dt;night=clamp((.14-.14*cos(clock*.029))*3.53,0,1);
 const h=hero,foot=!!parked,v=abs(h.v),spec=cars[carIndex],throttle=held('up')?1:held('down')?-1:0;
 const steer=Number(held('right'))-Number(held('left')),slide=!foot&&held('drift')&&v>6;
 turn=towards(turn,steer,dt*(foot?10:6.6));hitCD=Math.max(0,hitCD-dt);
 boost=!foot&&held('turbo')&&throttle>0&&h.fuel>0&&h.v>1;
 const top=foot?(held('turbo')?9:4.7):spec.max*(boost?1.38:1);
 if(boost)h.fuel=Math.max(0,h.fuel-dt*.305);
 else if(!held('turbo'))h.fuel=Math.min(1,h.fuel+dt*(slide?.24:.072));
 if(!foot&&held('up')&&held('down'))h.v=towards(h.v,0,dt*24);
 else if(!throttle)h.v=towards(h.v,0,dt*(foot?26:4.3+v*.126));
 else h.v=towards(h.v,throttle>0?top:-(foot?3.6:10),dt*(throttle*h.v<0?25:boost?23:foot?19:11.6));
 const grip=slide?2:spec.grip;
 const yaw=turn*(foot?2.95:(slide?2.65:1.93)*Math.min(1,v/4)/(1+v*.013))*(h.v<0&&!foot?-1:1)*dt;
 h.a=circle(h.a+yaw);
 if(!foot){
  side=clamp(side-h.v*yaw*(slide?.85:.38),-10,10)*Math.exp(-dt*grip);
  if(slide)h.v=towards(h.v,0,dt*8.5);
  if(slide&&abs(turn)>.48&&v>9&&h.y<.3){
   drift+=dt*v*1.25;
   if(!trails.length||dist(h,trails[trails.length-1])>.55){
    trails.push({x:h.x-sin(h.a)*1.43,z:h.z-cos(h.a)*1.43,a:h.a,life:3});
    if(trails.length>45)trails.shift();
   }
  }else if(drift>0){
   if(drift>8){const bonus=Math.floor(drift);toast('Drift   +'+bonus);addXP(bonus)}
   drift=0;
  }
 }else if(held('drift')&&h.y<.02&&h.vy<=0)h.vy=5.2;
 const nx=h.x+(sin(h.a)*h.v+cos(h.a)*side)*dt,nz=h.z+(cos(h.a)*h.v-sin(h.a)*side)*dt;
 const X=blocked(nx,h.z,foot);
 if(!X)h.x=nx;
 const Z=blocked(h.x,nz,foot);
 if(!Z)h.z=nz;
 if(X||Z){
  const impact=(X?abs(sin(h.a)):abs(cos(h.a)))*v;
  if(!foot&&impact>4&&hitCD<=0){
   shake=.18;chime(120,42);burst(h,0xffb04b,5);hitCD=.48;
  }
  if(impact>v*.77){
   h.v*=-.159;
   if(!foot&&throttle)h.a=circle(h.a+turn*throttle*dt*1.58);
  }
  else h.v*=Math.exp(-dt*1.88);
  side=0;
 }
 let rampY=0;
 for(const [x,z] of ramps)if(abs(h.x-x)<2.39&&h.z>=z-5&&h.z<z+5)rampY=.075+(h.z-z+5)*.159;
 if(rampY>0&&h.y<=rampY+.18&&h.vy<=0){h.y=rampY;h.pitch=.144;h.vy=0}
 else{
  if(h.pitch>.1&&!rampY&&h.y>1.4&&!foot&&cos(h.a)*h.v>10&&h.vy===0){
   h.vy=Math.min(9,v*.246);toast(t('air')+'   +45');addXP(45);chime(260,490);
  }
  h.y+=h.vy*dt;h.vy-=14*dt;
  h.pitch=towards(h.pitch,clamp(h.vy*.016,-.19,.125),dt*.64);
  if(h.y<=0){h.y=0;h.vy=0;h.pitch=0}
 }
 for(const o of traffic){
  const key=o.vertical?'z':'x';
  o[key]+=o.speed*o.sign*dt;
  if(o[key]>L+5)o[key]=-L-5;
  if(o[key]<-L-5)o[key]=L+5;
  if(h.y<1.4&&hitCD<=0&&dist(o,h)<(foot?1.8:2.68)){
   h.v*=foot?.3:-.26;side=0;hitCD=.85;shake=.17;chime(100,50);burst(h,0xffce71,7);
  }
 }
 for(const p of particles){p.life-=dt;p.x+=p.u*dt;p.z+=p.w*dt;p.y+=p.v*dt;p.v-=10*dt}
 particles=particles.filter(p=>p.life>0);
 trails=trails.filter(p=>(p.life-=dt)>0);
 shake=towards(shake,0,dt);
 if(!drag)orbit=towards(orbit,0,dt*2.75);
 camHeading=circle(camHeading+circle(h.a+orbit-camHeading)*(1-Math.exp(-dt*(foot?11:7))));
 missions(dt);
}
function follow(){
 const high=cam===1;
 const dist=parked?(high?7.6:4.9):(high?11.6:7.48)+(boost?1.12:0);
 const up=parked?(high?5.7:2.38):(high?8.6:3.42);
 let d=dist;
 for(let i=1;i<=12;i++){
  const r=dist*i/12;
  const x=hero.x-r*sin(camHeading),z=hero.z-r*cos(camHeading);
  if(Math.max(abs(x),abs(z))<L&&blocked(x,z,true)){d=Math.max(1.7,r-.9);break}
 }
 const delta=(up-(parked?1.03:.86))*(d/dist)+Math.max(0,(parked?2.4:4.9)-d)*1.05;
 return camera(hero.x-sin(camHeading)*d,hero.y+(parked?1.03:.86)+delta+shake*sin(clock*62)*.3,
  hero.z-cos(camHeading)*d,camHeading,Math.atan2(delta,d)-(high?.108:.128),boost?1.63:1.84);
}

const ink='rgba(6,22,41,.89)',aqua='#67ffe0',gold='#ffcf50',ice='#f5fcff';
function panel(x,y,w,h,r=14,color=ink){
 hud.fillStyle=color;hud.beginPath();
 if(hud.roundRect)hud.roundRect(x,y,w,h,r);else hud.rect(x,y,w,h);
 hud.fill();
}
function text(s,x,y,n,color=ice,align='left',max=width){
 hud.fillStyle=color;hud.font='bold '+n+'px system-ui, sans-serif';hud.textAlign=align;
 hud.textBaseline='middle';hud.fillText(s,x,y,max);
}
function pin(x,y,r,c){
 hud.beginPath();hud.arc(x,y,r,0,tau);hud.fillStyle=c;hud.fill();
}
function arrow(x,y,a,r,color){
 hud.save();hud.translate(x,y);hud.rotate(a);
 hud.beginPath();hud.moveTo(0,-r);hud.lineTo(r*.8,r*.84);hud.lineTo(0,r*.44);hud.lineTo(-r*.8,r*.84);hud.closePath();
 hud.strokeStyle='#0c2139';hud.lineWidth=3;hud.stroke();hud.fillStyle=color;hud.fill();hud.restore();
}
function mapAt(x,y,size,color){
 const k=(size-16)/(2*L),p=v=>size*.5+v*k;
 hud.save();hud.translate(x,y);panel(0,0,size,size,15);
 hud.lineWidth=size/35;hud.strokeStyle='#4e7685';hud.beginPath();
 for(let i=-3;i<=3;i++){
  const j=p(i*SP);hud.moveTo(j,7);hud.lineTo(j,size-7);hud.moveTo(7,j);hud.lineTo(size-7,j);
 }
 hud.stroke();
 if(mode===3||mode===0)for(const c of pickups)if(!c.gone)pin(p(c.x),p(-c.z),size*.011,gold);
 if(marker){
  const vertical=abs(hero.x-lane(hero.x))<=abs(hero.z-lane(hero.z));
  hud.strokeStyle=color;hud.lineWidth=2;hud.beginPath();hud.moveTo(p(hero.x),p(-hero.z));
  if(mode!==3){
   if(vertical)hud.lineTo(p(lane(hero.x)),p(-marker.z));
   else hud.lineTo(p(marker.x),p(-lane(hero.z)));
  }
  hud.lineTo(p(marker.x),p(-marker.z));hud.stroke();
  pin(p(marker.x),p(-marker.z),6+sin(clock*6),'#fffffc');pin(p(marker.x),p(-marker.z),4+sin(clock*6),color);
 }
 if(parked){pin(p(parked.x),p(-parked.z),5,ice);pin(p(parked.x),p(-parked.z),3,'#ff522f')}
 arrow(p(hero.x),p(-hero.z),hero.a,6.7,aqua);hud.restore();
}
function drawHUD(){
 const w=width,h=height,compact=w<650||h<490,flat=h<470;
 const margin=flat?9:14,top=margin+safeTop,sw=Math.min(compact?156:226,w-(w<390?162:193)-margin);
 const mh=compact?61:75,hue=mode===1&&stage?aqua:gold;
 const title=mode===0?t(hero.x<-132?'beach':hero.z>130?'pier':hero.x>95?'park':'city'):
  mode===1?t(stage?'deliver':'collect'):mode===2?t('gate')+' '+(stage+1)+'/8':t('coins')+' '+runCoins+'/12';
 hud.clearRect(0,0,w,h);panel(margin,top,sw,mh);
 text(title,margin+12,top+mh*.31,compact?15:20,hue,'left',sw-23);
 const second=mode===2?Math.max(0,timeLeft).toFixed(1)+' s    '+score+' XP':score+' XP    '+(mode===1?'◆ '+delivered:'● '+runCoins);
 text(second,margin+12,top+mh*.72,compact?13:16,mode===2&&timeLeft<5?'#ff9983':ice,'left',sw-23);
 const size=flat?Math.max(70,Math.min(100,h-235)):compact?100:137;
 if(h>300)mapAt(margin,top+mh+7,size,hue);
 if(marker){
  const mx=w/2,my=w<615?top+mh+29:top+27;
  const a=Math.atan2(marker.x-hero.x,marker.z-hero.z)-camHeading;
  panel(mx-51,my-19,102,38,20);
  arrow(mx-31,my,a,10,hue);text(Math.round(dist(hero,marker))+' m',mx+14,my,15,ice,'center',52);
 }
 if(clock<notifyAt){
  const mid=Math.min(300,w-32),y=h*(flat?.34:.30);
  panel(w/2-mid/2,y-17,mid,34,18);
  text(notice,w/2,y,compact?14:17,gold,'center',mid-18);
 }
 const center=w*.5,high=w<520,mini=w<375;
 const y=h-safeBottom-(high?(h<710?(w<360?146:40):mini?168:184):54),sz=high?104:130;
 panel(center-sz/2,y-23,sz,high?42:55,14);
 text((hero.v<-.5?'−':'')+Math.round(abs(hero.v)*3.6),center-17,y-(high?6:2),high?19:25,ice,'center');
 text('km/h',center+23,y-(high?5:1),11,ice,'center');
 panel(center-sz/2+12,y+(high?6:14),sz-24,5,3,'#465464');
 const n=parked?1:hero.fuel;
 if(n>.01)panel(center-sz/2+12,y+(high?6:14),(sz-24)*n,5,3,boost?gold:aqua);
}
function paint(){
 drawThings();worldView(follow());drawHUD();
 if(gain&&!muted){
  motor.frequency.setTargetAtTime(50+abs(hero.v)*(boost?5.2:3.8),audio.currentTime,.041);
  gain.gain.setTargetAtTime(parked?0:.012+abs(hero.v)*.00084,audio.currentTime,.055);
 }
}


const modesUI=Array.from(dialog.querySelectorAll('[data-ta-mode]'));
const carsUI=Array.from(dialog.querySelectorAll('[data-ta-car]'));
const moveButtons=Array.from(dialog.querySelectorAll('[data-ta-move]'));
const keys={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'drift',ShiftLeft:'turbo',ShiftRight:'turbo'};
let drag=null,safeTop=0,safeBottom=0,lastInput=0;
function labels(){
 const foot=!!parked;
 put($('board'),t(foot?'drive':'walk'));put($('turbo'),t(foot?'run':'turbo'));put($('drift'),t(foot?'jump':'drift'));
 $('up').setAttribute('aria-label',t(foot?'accelerate':'up'));
 $('down').setAttribute('aria-label',t(foot?'reverse':'down'));
 $('audio').setAttribute('aria-pressed',String(!muted));
 $('camera').setAttribute('aria-pressed',String(!!cam));
}
function options(){
 modesUI.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===mode)));
 carsUI.forEach((btn,i)=>{
  const car=cars[i];
  btn.disabled=car.need>xp;btn.setAttribute('aria-pressed',String(i===chosen));
  put(btn.lastElementChild,btn.disabled?car.need+' XP':Math.round(car.max*3.6)+' km/h');
 });
 put($('target'),t('goal'+mode));
 put($('stats'),xp+' XP  ·  '+t('done')+' '+deliveries+(best?'  ·  '+t('record')+' '+(best/100).toFixed(2)+' s':''));
 put($('save'),t(saved?'saved':'session'));
}
function localize(){
 lang=Math.max(0,langs.indexOf(document.documentElement.lang.toLowerCase().split('-')[0]));
 for(const el of document.querySelectorAll('[data-aruna-text]'))put(el,t(el.dataset.arunaText));
 for(const el of dialog.querySelectorAll('[data-ta-label]')){
  const s=t(el.dataset.taLabel);el.setAttribute('aria-label',s);el.title=s;
 }
 options();labels();
}
function release(){
 pressed.clear();touches.clear();drag=null;
 for(const b of moveButtons)b.classList.remove('ta-held');
}
function halt(){
 if(frame)cancelAnimationFrame(frame);
 frame=0;previous=0;release();stopSound();
}
function screen(state){
 phase=state;
 const playing=state==='play',lobby=state==='select',error=state==='error',paused=state==='pause';
 $('sheet').hidden=playing;$('pad').hidden=!playing;$('lobby').hidden=!lobby;
 $('break').hidden=lobby||playing;$('resume').hidden=!paused;$('reset').hidden=!paused;
 $('restart').hidden=error;$('summary').hidden=error;
 $('pause').hidden=!playing;$('camera').hidden=!playing;
 if(playing){dialog.focus({preventScroll:true});return}
 if(lobby){options();modesUI[mode].focus({preventScroll:true})}
 else (paused?$('resume'):error?$('select'):$('restart')).focus({preventScroll:true});
 $('sheet').scrollTop=0;
}
function showResult(state,key){
 halt();save();put($('heading'),t(key));
 put($('summary'),t(modes[mode])+'   ·   '+score+' XP   ·   '+elapsed.toFixed(1)+' s'+(mode===2&&best?'   ·   '+t('record')+' '+(best/100).toFixed(2)+' s':''));
 put($('restart'),t(state==='pause'?'restart':'again'));
 screen(state);
}
function pause(){
 if(phase!=='play')return;
 showResult('pause','pause');
 if(audio)audio.suspend().catch(()=>{});
}
function finish(win){showResult('result',win?'win':'over');chime(win?525:196,win?1320:85,.34)}
function problem(){
 halt();save();put($('heading'),t('error'));screen('error');
}
function fit(){
 const pad=getComputedStyle($('pad'));
 safeTop=parseFloat(pad.paddingTop)||0;safeBottom=parseFloat(pad.paddingBottom)||0;resize();
}
function queue(){
 if(phase==='play'&&dialog.open&&!frame)frame=requestAnimationFrame(tick);
}
function tick(now){
 frame=0;
 if(phase!=='play'||!dialog.open)return;
 if(document.hidden||(!pressed.size&&!touches.size&&now-lastInput>90000)){pause();return}
 try{
  const delta=previous?(now-previous)/1000:0;previous=now;
  if(width!==dialog.clientWidth||height!==dialog.clientHeight)fit();
  const dt=clamp(delta,0,.09),parts=Math.max(1,Math.ceil(dt*60));
  if(gl&&quality>.58){
   perf=clamp(perf+(delta>.042?1:-.4),0,28);
   if(perf>=28){quality*=.77;perf=0;resize()}
  }
  for(let i=0;i<parts&&phase==='play';i++)step(dt/parts);
  if(phase==='play'){paint();queue()}
 }catch{problem()}
}
function go(){
 halt();
 try{
  setup();audioOn();labels();screen('play');fit();lastInput=performance.now();queue();
 }catch{problem()}
}
function silence(){
 if(audio){audio.close().catch(()=>{});audio=gain=motor=null}
}
function leave(){
 if(phase==='off')return;
 halt();if(hero)save();phase='off';
 silence();
 if(dialog.open)dialog.close();
 openButton.focus({preventScroll:true});
}
function changeCam(){cam=1-cam;labels()}
openButton.addEventListener('click',()=>{
 if(dialog.open)return;
 localize();dialog.showModal();screen('select');
});
$('start').addEventListener('click',startRun);
$('restart').addEventListener('click',startRun);
$('resume').addEventListener('click',go);
$('pause').addEventListener('click',pause);
$('select').addEventListener('click',()=>screen('select'));
$('reset').addEventListener('click',()=>{rescue();go()});
$('exit').addEventListener('click',leave);
$('camera').addEventListener('click',changeCam);
$('board').addEventListener('click',board);
$('audio').addEventListener('click',()=>{
 muted=!muted;
 if(muted)silence();else{audioOn();chime(410,760)}
 labels();
});
modesUI.forEach((el,i)=>el.addEventListener('click',()=>{mode=i;options()}));
carsUI.forEach((el,i)=>el.addEventListener('click',()=>{if(xp>=cars[i].need){chosen=i;options()}}));
dialog.addEventListener('close',()=>{if(!dialog.open)leave()});
dialog.addEventListener('cancel',e=>{e.preventDefault();if(phase==='play')pause();else leave()});
dialog.addEventListener('contextmenu',e=>{if(phase==='play')e.preventDefault()});
dialog.addEventListener('pointerdown',()=>{lastInput=performance.now()});
for(const b of moveButtons){
 b.addEventListener('pointerdown',e=>{
  if(phase!=='play'||e.button!==0)return;
  e.preventDefault();b.setPointerCapture(e.pointerId);
  touches.set(e.pointerId,b.dataset.taMove);b.classList.add('ta-held');
 });
 const up=e=>{
  touches.delete(e.pointerId);
  if(!held(b.dataset.taMove))b.classList.remove('ta-held');
 };
 for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,up);
}
ui.addEventListener('pointerdown',e=>{
 if(phase!=='play'||drag||e.button!==0)return;
 ui.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,base:orbit};
});
ui.addEventListener('pointermove',e=>{
 if(drag?.id===e.pointerId)orbit=clamp(drag.base+(drag.x-e.clientX)*5/width,-pi,pi);
});
for(const name of ['pointerup','pointercancel','lostpointercapture'])ui.addEventListener(name,e=>{if(drag?.id===e.pointerId)drag=null});
window.addEventListener('keydown',e=>{
 if(!dialog.open||e.altKey||e.ctrlKey||e.metaKey)return;
 lastInput=performance.now();
 if(e.code==='KeyP'&&(phase==='play'||phase==='pause')){
  e.preventDefault();if(!e.repeat){if(phase==='pause')go();else pause()}return;
 }
 if(phase!=='play')return;
 const key=keys[e.code];
 if(key){
  e.preventDefault();pressed.add(key);
 }else if(!e.repeat){
  if(e.code==='KeyC')changeCam();
  if(e.code==='KeyE')board();
 }
});
window.addEventListener('keyup',e=>{if(dialog.open&&keys[e.code])pressed.delete(keys[e.code])});
window.addEventListener('blur',pause);
window.addEventListener('pagehide',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('resize',()=>{if(phase==='play')fit()});
game.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();world=false});
game.addEventListener('webglcontextrestored',()=>{world=false});
document.addEventListener('change',e=>{
 if(e.target.id==='dirac-pref-language')Promise.resolve(globalThis.SiteCoreI18n?.settled?.()).then(localize,localize);
});
localize();
Promise.resolve(globalThis.SiteCoreI18nReady).then(()=>globalThis.SiteCoreI18n?.settled?.()).then(localize,localize);
})();
