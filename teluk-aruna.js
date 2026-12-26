/* Nusa Rush · original coastal driving game */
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
cockpit:'Kokpit|Cockpit|Kokpit|Habitacle|Cabina',hood:'Kap|Hood|Bonet|Capot|Capó',nose:'Bumper|Bumper|Bampar|Pare-chocs|Parachoques',
expand:'Layar penuh|Full screen|Skrin penuh|Plein écran|Pantalla completa',minimise:'Keluar layar penuh|Exit full screen|Keluar skrin penuh|Quitter le plein écran|Salir de pantalla completa',
fullTip:'Main tanpa bilah Safari|Play without Safari bars|Main tanpa bar Safari|Jouer sans les barres Safari|Jugar sin barras de Safari',
fullGuide:'Panduan layar penuh|Full screen help|Panduan skrin penuh|Aide au plein écran|Ayuda para pantalla completa',
fullNow:'Sekarang di Safari|In Safari now|Dalam Safari sekarang|Dans Safari|En Safari',
fullNowText:'Ketuk Menu Halaman di samping alamat, pilih Lainnya (•••), lalu Sembunyikan Bar Alat.|Tap the Page Menu beside the address, then More (•••) and Hide Toolbar.|Ketik Menu Halaman di sisi alamat, kemudian Lagi (•••) dan Sembunyikan Bar Alat.|Près de l’adresse, ouvrez le menu de la page, puis Plus (•••) et Masquer la barre d’outils.|Junto a la dirección, toca Menú de página, Más (•••) y Ocultar barra de herramientas.',
fullHome:'Tanpa tab dan alamat|No tabs or address bar|Tanpa tab dan alamat|Sans onglets ni barre d’adresse|Sin pestañas ni barra de direcciones',
fullHomeText:'Ketuk Bagikan, lalu Tambah ke Layar Utama. Aktifkan Buka sebagai App Web jika tersedia, ketuk Tambah, lalu buka ikon Nusa Rush.|Tap Share, then Add to Home Screen. Enable Open as Web App if shown, tap Add, then launch Nusa Rush from its icon.|Ketik Kongsi, kemudian Tambah ke Skrin Utama. Hidupkan Buka sebagai App Web jika tersedia, ketik Tambah dan buka ikon Nusa Rush.|Touchez Partager, puis Sur l’écran d’accueil. Activez Ouvrir comme app web si proposé, touchez Ajouter, puis ouvrez Nusa Rush depuis son icône.|Toca Compartir y Añadir a pantalla de inicio. Activa Abrir como app web si aparece, toca Añadir y abre Nusa Rush desde su icono.',
fullProgress:'Progres di ikon dan Safari bisa tersimpan terpisah.|The app and Safari may keep separate saves.|Simpanan app dan Safari mungkin berasingan.|Les sauvegardes de l’app et de Safari peuvent être distinctes.|La app y Safari pueden guardar el progreso por separado.',
fullBrowser:'Opsi layar penuh|Full screen options|Pilihan skrin penuh|Options de plein écran|Opciones de pantalla completa',
fullDenied:'Browser belum mengizinkan layar penuh. Gunakan menu layar penuh browser atau pasang game ke layar utama jika tersedia.|Full screen is unavailable. Use your browser’s full screen menu or install the game on the home screen if available.|Skrin penuh tidak tersedia. Gunakan menu skrin penuh pelayar atau pasang permainan ke skrin utama jika tersedia.|Le plein écran est indisponible. Utilisez le menu du navigateur ou installez le jeu sur l’écran d’accueil si possible.|Pantalla completa no disponible. Usa el menú del navegador o instala el juego en la pantalla de inicio si es posible.',
arrange:'Atur posisi tombol|Move buttons|Alih butang|Déplacer les boutons|Mover botones',
dragHere:'Geser tombol ke posisi pilihanmu|Drag the controls into place|Seret kawalan ke tempat pilihan|Faites glisser les commandes|Arrastra los controles',
occupied:'Posisi terpakai. Geser ke area kosong.|Occupied. Try a free spot.|Tempat digunakan. Pilih ruang kosong.|Emplacement occupé.|Elige un espacio libre.',
apply:'Simpan|Save|Simpan|Enregistrer|Guardar',discard:'Batal|Cancel|Batal|Annuler|Cancelar',center:'Atur ulang|Reset|Set semula|Rétablir|Restablecer',
layoutInfo:'Tata letak tegak dan mendatar disimpan terpisah.|Portrait and landscape layouts are saved separately.|Susun atur potret dan landskap disimpan berasingan.|Les dispositions portrait et paysage sont enregistrées séparément.|Los diseños vertical y horizontal se guardan por separado.',
rice:'Sawah Teras|Rice terraces|Sawah teres|Rizières|Arrozales',trackside:'Paddock|Paddock|Paddok|Paddock|Paddock',
slalom:'Slalom|Slalom|Slalom|Slalom|Eslalon',cargo:'Kargo|Cargo|Kargo|Fret|Carga',parcel:'Kondisi|Condition|Keadaan|État|Estado',
goal8:'Lewati kerucut secara zig-zag mengikuti penanda kuning. Jarak berubah setiap 10 pasang kerucut.|Weave through the cones using the gold markers. Spacing changes every 10 pairs.|Pandu berzigzag mengikut penanda emas. Jarak berubah setiap 10 pasang kon.|Slalomez en suivant les repères dorés. L’espacement change toutes les 10 paires de cônes.|Zigzaguea entre los conos siguiendo las señales doradas. La separación cambia cada 10 pares.',
goal9:'Berhenti 1 detik di tiap tujuan. Setiap 5 kiriman, ambil rute baru. Muatan yang pecah diganti otomatis.|Stop for 1 second at each destination. Take a new route every 5 deliveries. Broken cargo is replaced automatically.|Berhenti 1 saat di setiap lokasi. Ambil laluan baharu setiap 5 penghantaran. Muatan rosak diganti secara automatik.|Arrêtez-vous 1 seconde à chaque destination. Changez de circuit toutes les 5 livraisons. La cargaison brisée est remplacée automatiquement.|Para 1 segundo en cada destino. Cambia de ruta cada 5 entregas. La carga rota se repone automáticamente.',
broken:'Muatan diganti. Lanjutkan ke titik yang sama.|Cargo replaced. Continue to the same stop.|Muatan diganti. Teruskan ke lokasi yang sama.|Chargement remplacé. Continuez vers le même arrêt.|Carga repuesta. Sigue hasta la misma parada.',

link:'Main Nusa Rush 3D|Play Nusa Rush 3D|Main Nusa Rush 3D|Jouer à Nusa Rush 3D|Jugar a Nusa Rush 3D',
tag:'Petualangan kota 3D|3D city adventure|Pengembaraan bandar 3D|Aventure urbaine en 3D|Aventura urbana en 3D',
intro:'Jelajahi kota pesisir dengan mobil atau berjalan kaki. Antar paket, lewati gerbang tanpa batas waktu, dan kumpulkan koin untuk membuka mobil baru.|Explore a coastal city on foot or by car. Deliver parcels, race through gates at your own pace and collect coins to unlock new cars.|Terokai bandar pantai dengan kereta atau berjalan kaki. Hantar bungkusan, berlumba dan kutip syiling untuk membuka kereta baharu.|Explorez la côte à pied ou en voiture. Livrez des colis, franchissez les portes à votre rythme et récoltez des pièces pour débloquer de nouvelles voitures.|Explora la costa a pie o en coche. Reparte paquetes, cruza las puertas a tu ritmo y recoge monedas para desbloquear coches.',
play:'Mulai bermain|Play now|Mula bermain|Jouer|Jugar',
free:'Jelajah|Explore|Teroka|Explorer|Explorar',courier:'Kurir|Delivery|Kurier|Livraison|Reparto',race:'Sprint|Sprint|Pecut|Sprint|Carrera',hunt:'Buru koin|Coin hunt|Cari syiling|Pièces|Monedas',
goal0:'Pilih jalan sesukamu. Lompat dari papan biru dan lakukan drift untuk meraih poin.|Roam the city, jump off blue ramps and drift for points.|Terokai bandar, lompat di tanjakan biru dan drift untuk mata.|Parcourez la ville, sautez sur les rampes bleues et dérapez pour marquer.|Explora la ciudad, salta en las rampas azules y derrapa para puntuar.',
goal1:'Ambil paket di lingkaran kuning. Antar ke lingkaran biru. Makin cepat, makin besar bonusnya.|Collect a parcel at the gold ring. Deliver it to the blue ring for a speed bonus.|Ambil bungkusan di bulatan kuning. Hantar ke bulatan biru untuk bonus kelajuan.|Prenez le colis au cercle jaune et livrez-le au cercle bleu. La rapidité rapporte un bonus.|Recoge el paquete en el círculo amarillo y llévalo al azul. Hay premio por rapidez.',
goal2:'Ikuti gerbang kuning. Setiap 8 gerbang, catat waktu terbaik dan lanjut ke rute baru.|Follow the gold gates. Set a personal best every 8 gates and continue on a new route.|Ikut gerbang emas. Catat masa terbaik setiap 8 gerbang dan teruskan ke laluan baharu.|Suivez les portes dorées. Après 8 portes, tentez de battre votre record sur un nouveau parcours.|Sigue las puertas doradas. Cada 8 puertas, intenta superar tu récord en una ruta nueva.',
goal3:'Ikuti peta untuk berburu koin. Setiap 12 koin memberi bonus 225 XP. Ambil beruntun untuk melipatgandakan poin.|Use the map to hunt for coins. Earn 225 extra XP every 12 coins. Chain pickups for a multiplier.|Ikut peta dan kumpul syiling. Setiap 12 syiling memberi bonus 225 XP. Kutip berturut-turut untuk gandakan mata.|Suivez la carte. Gagnez 225 XP de plus toutes les 12 pièces et enchaînez les prises pour multiplier vos points.|Usa el mapa. Gana 225 XP extra cada 12 monedas. Encadena recogidas para multiplicar tus puntos.',
start:'Berangkat|Start|Mula|Démarrer|Empezar',resume:'Lanjutkan|Resume|Sambung|Reprendre|Continuar',restart:'Mulai ulang|Restart|Mula semula|Rejouer|Reiniciar',
pause:'Jeda|Pause|Jeda|Pause|Pausa',music:'Suara game|Game audio|Bunyi permainan|Son du jeu|Sonido del juego',change:'Ganti misi|Change mission|Tukar misi|Changer de mission|Cambiar misión',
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
endless:'Tanpa batas waktu|No time limit|Tanpa had masa|Sans limite de temps|Sin límite de tiempo',
roundName:'Putaran|Round|Pusingan|Tour|Ronda',
taken:'Paket siap diantar|Parcel collected|Bungkusan diambil|Colis récupéré|Paquete recogido',done:'Paket terkirim|Parcel delivered|Berjaya dihantar|Colis livré|Paquete entregado',
air:'Melayang|Air time|Melayang|En vol|En el aire',brake:'Berhenti dulu|Stop first|Berhenti dahulu|Arrêtez-vous|Detente primero',
near:'Dekati mobil di peta|Go to your car on the map|Dekati kereta pada peta|Rejoignez la voiture sur la carte|Acércate al coche del mapa',
record:'Rekor|Best|Rekod|Record|Récord',onboard:'Mobil baru di garasi|New car in garage|Kereta baharu di garaj|Nouvelle voiture au garage|Nuevo coche en el garaje',
saved:'Progres tersimpan di perangkat ini|Progress saved on this device|Kemajuan disimpan pada peranti ini|Progression enregistrée sur cet appareil|Progreso guardado en este dispositivo',
session:'Progres hanya untuk sesi ini|Progress for this session only|Kemajuan untuk sesi ini sahaja|Progression pour cette session|Progreso solo en esta sesión',
beach:'Pantai|Beach|Pantai|Plage|Playa',city:'Pusat Kota|Downtown|Pusat Bandar|Centre-ville|Centro',pier:'Dermaga|Harbour|Jeti|Port|Puerto',park:'Taman|Park|Taman|Parc|Parque',
help:'Kontrol|Controls|Kawalan|Commandes|Controles',loading:'Menyiapkan kota…|Preparing city…|Menyediakan bandar…|Préparation de la ville…|Preparando la ciudad…',
shuttle:'Shuttle|Shuttle|Ulang-alik|Navette|Traslado',skid:'Drift|Drift|Drift|Dérapage|Derrape',stunt:'Akrobat|Stunts|Aksi|Cascades|Acrobacia',parking:'Parkir|Parking|Parkir|Parking|Aparcar',
goal4:'Berhenti 1,5 detik di tiap halte untuk menaikkan penumpang. Setelah 6 halte, ikuti trayek baru.|Stay still for 1.5 seconds at each stop to board passengers. A new line starts every 6 stops.|Berhenti 1.5 saat di setiap hentian untuk mengambil penumpang. Laluan baharu selepas 6 hentian.|Arrêtez-vous 1,5 seconde à chaque arrêt pour prendre des passagers. Changez de ligne tous les 6 arrêts.|Para 1,5 segundos en cada parada para recoger pasajeros. Cambia de línea cada 6 paradas.',
goal5:'Tahan drift saat berbelok, lalu lepas untuk mencatat poin. Setiap 180 poin memberi bonus 280 XP. Sisa poin tetap dihitung.|Hold drift in a turn and release to score. Earn 280 extra XP every 180 points. Extra points carry over.|Tahan drift semasa membelok dan lepaskan untuk mata. Bonus 280 XP setiap 180 mata. Baki mata dibawa ke hadapan.|Dérapez dans les virages puis relâchez pour valider. Gagnez 280 XP tous les 180 points. Le surplus est conservé.|Derrapa en las curvas y suelta para puntuar. Gana 280 XP cada 180 puntos. Los puntos sobrantes se conservan.',
goal6:'Pacu dari sisi rendah papan biru di atas 36 km/jam. Setiap 3 lompatan memberi bonus. Ikuti penanda ke papan berikutnya.|Approach each blue ramp from the low end above 36 km/h. Earn a bonus every 3 jumps and follow the next marker.|Pandu dari sisi rendah tanjakan biru melebihi 36 km/j. Dapatkan bonus setiap 3 lompatan dan ikut penanda seterusnya.|Prenez les rampes bleues du côté bas à plus de 36 km/h. Gagnez un bonus tous les 3 sauts et suivez le repère suivant.|Entra por el lado bajo de las rampas azules a más de 36 km/h. Gana un bono cada 3 saltos y sigue la siguiente señal.',
goal7:'Sejajarkan mobil di kotak kuning. Berhenti 2 detik, lalu cari kotak berikutnya. Bonus setiap 3 kali parkir.|Line up in the yellow bay. Stop for 2 seconds and find the next bay. Earn a bonus every 3 parks.|Sejajarkan kereta dalam petak kuning. Berhenti 2 saat dan cari petak seterusnya. Bonus setiap 3 kali parkir.|Alignez la voiture dans la case jaune. Arrêtez-vous 2 secondes et cherchez la suivante. Bonus tous les 3 stationnements.|Alinea el coche en la plaza amarilla. Para 2 segundos y busca la siguiente. Gana un bono cada 3 aparcamientos.',
startArea:'Titik mulai|Start area|Titik mula|Départ|Salida',market:'Pasar Senja|Sunset Market|Pasar Senja|Marché du soir|Mercado del Sol',runway:'Bandara|Airport|Lapangan terbang|Aéroport|Aeropuerto',
stopAt:'Halte|Stop|Hentian|Arrêt|Parada',steady:'Tahan posisi|Hold still|Kekal di sini|Restez ici|No te muevas',align:'Luruskan mobil|Line up|Luruskan kereta|Alignez-vous|Alinéate',
swap:'Ketuk dua tombol dalam satu grup untuk bertukar posisi.|Tap two buttons in one group to swap them.|Ketik dua butang dalam satu kumpulan untuk bertukar tempat.|Touchez deux boutons du même groupe pour les intervertir.|Toca dos botones del mismo grupo para intercambiarlos.',
settings:'Pengaturan|Settings|Tetapan|Réglages|Ajustes',back:'Kembali|Back|Kembali|Retour|Volver',sound:'Suara|Audio|Bunyi|Son|Sonido',visual:'Tampilan|Display|Paparan|Affichage|Pantalla',
master:'Volume utama|Master volume|Kelantangan utama|Volume général|Volumen general',track:'Musik|Music|Muzik|Musique|Música',engine:'Mesin kendaraan|Engine|Enjin|Moteur|Motor',effects:'Efek dan notifikasi|Effects and alerts|Kesan dan notis|Effets et alertes|Efectos y avisos',
listen:'Dengarkan|Listen|Dengar|Écouter|Escuchar',stop:'Hentikan|Stop|Henti|Arrêter|Detener',
steer:'Sensitivitas kemudi|Steering sensitivity|Kepekaan stereng|Sensibilité du volant|Sensibilidad del volante',
layout:'Posisi gas|Throttle side|Kedudukan minyak|Accélérateur|Acelerador',size:'Ukuran tombol|Button size|Saiz butang|Taille des touches|Tamaño de botones',
small:'Kecil|Small|Kecil|Petit|Pequeño',medium:'Sedang|Medium|Sederhana|Moyen|Mediano',large:'Besar|Large|Besar|Grand|Grande',
opacity:'Kejelasan tombol|Button opacity|Kelegapan butang|Opacité des touches|Opacidad de botones',
keyboard:'Tombol keyboard|Keyboard bindings|Kekunci papan kekunci|Touches du clavier|Teclas del teclado',
assign:'Pilih aksi, lalu tekan tombol baru. Panah tetap aktif.|Choose an action, then press a key. Arrows stay active.|Pilih tindakan dan tekan kekunci baharu. Anak panah kekal aktif.|Choisissez une action et appuyez sur une touche. Les flèches restent actives.|Elige una acción y pulsa una tecla. Las flechas siguen activas.',
waiting:'Tekan huruf, angka, Shift, atau Spasi. Esc untuk batal.|Press a letter, number, Shift or Space. Esc cancels.|Tekan huruf, nombor, Shift atau ruang. Esc untuk batal.|Lettre, chiffre, Maj ou espace. Échap pour annuler.|Pulsa una letra, número, Mayús o espacio. Esc cancela.',
both:'Tombol tertukar|Keys swapped|Kekunci bertukar|Touches échangées|Teclas intercambiadas',
defaults:'Pulihkan pengaturan|Reset settings|Pulihkan tetapan|Réglages par défaut|Restablecer ajustes',
quality:'Resolusi|Resolution|Resolusi|Résolution|Resolución',auto:'Otomatis|Auto|Auto|Auto|Auto',eco:'Hemat|Eco|Jimat|Éco|Ahorro',fine:'Tinggi|High|Tinggi|Haute|Alta',
time:'Waktu|Time of day|Waktu|Moment|Hora',day:'Siang|Day|Siang|Jour|Día',night:'Malam|Night|Malam|Nuit|Noche',
shadows:'Bayangan|Shadows|Bayang|Ombres|Sombras',on:'Aktif|On|Hidup|Activées|Sí',off:'Mati|Off|Mati|Désactivées|No',
chase:'Dekat|Chase|Dekat|Suivi|Cerca',high:'Tinggi|High|Tinggi|Haute|Alta',village:'Kampung Marina|Marina Village|Kampung Marina|Village de la marina|Barrio de la Marina',
board:'Naik / turun|Enter / exit|Naik / turun|Monter / descendre|Subir / bajar',
error:'Grafik tidak tersedia. Coba buka kembali game.|Graphics unavailable. Try reopening the game.|Grafik tidak tersedia. Cuba buka semula.|Graphismes indisponibles. Rouvrez le jeu.|Gráficos no disponibles. Vuelve a abrir el juego.'
};
const t=k=>words[k]?.split('|')[lang]||k,put=(el,value)=>{if(el.textContent!==value)el.textContent=value};
const cars=[
 {name:'Bajaj',paint:0xff651e,need:0,max:22,grip:8.2,accel:8.1,steer:1.23,w:.79,l:1.45,r:.292,axle:1.105,tone:68},
 {name:'Angkot',paint:0x10c6bb,need:450,max:31,grip:6.8,accel:9.8,steer:.96,w:1,l:2.31,r:.365,axle:1.48,tone:46},
 {name:'Fortuner',paint:0xf3eee3,need:1350,max:46,grip:7.8,accel:12.6,steer:.94,w:1.078,l:2.48,r:.438,axle:1.55,tone:38},
 {name:'Hilux',paint:0x157cb9,need:1650,max:48,grip:6.7,accel:13.2,steer:.94,w:1.08,l:2.73,r:.455,axle:1.68,tone:35},
 {name:'GR Yaris',paint:0xffc131,need:1950,max:52,grip:8.5,accel:14,steer:1.15,w:1.03,l:2.058,r:.36,axle:1.29,tone:72},
 {name:'GT-R',paint:0x547de5,need:2350,max:81.94,grip:8.8,accel:14.6,steer:1,w:1.1,l:2.39,r:.399,axle:1.497,tone:49},
 {name:'Huracán',paint:0xade53c,need:2800,max:88.89,grip:8.6,accel:15.3,steer:1.04,w:1.135,l:2.315,r:.37,axle:1.464,tone:62},
 {name:'F40',paint:0xb41328,need:2950,max:93.06,grip:8.1,accel:15.75,steer:1.03,w:1.09,l:2.28,r:.347,axle:1.349,tone:52},
 {name:'720S Spider',paint:0xff9945,need:3100,max:97.22,grip:8.7,accel:16,steer:1.09,w:1.08,l:2.33,r:.359,axle:1.415,tone:47},
 {name:'911 GT3 RS',paint:0xfa3929,need:3200,max:102.78,grip:9.1,accel:16.2,steer:1.08,w:1.11,l:2.37,r:.371,axle:1.48,tone:58}
];
const storeKey='ta.progress.v1';
let xp=0,best=0,deliveries=0,chosen=0,saved=true,muted=true,mode=1,phase='off',priorMode=-1;
const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=999999999?n:0;
try{
 const raw=localStorage.getItem(storeKey),old=raw&&raw.length<180?JSON.parse(raw):{};
 xp=valid(old.xp);best=valid(old.best);deliveries=valid(old.deliveries);chosen=xp>=3200&&((old.car===3&&!old.garage)||(old.car===7&&old.garage===2))?9:valid(old.car);
 if(!cars[chosen]||cars[chosen].need>xp)chosen=0;
}catch{saved=false}
function save(){
 try{localStorage.setItem(storeKey,JSON.stringify({xp,best,deliveries,car:chosen,garage:3}));saved=true}catch{saved=false}
}
const actions=['up','down','left','right','turbo','drift','board','camera','pause'];
const configKey='ta.settings.v1';
const controls={master:[0,100,70],track:[0,100,40],engine:[0,100,60],effects:[0,100,72],steer:[60,140,100]};
const choices={layout:['right','left'],size:['small','medium','large'],opacity:['65%','85%','100%'],quality:['auto','eco','fine'],time:['auto','day','night'],shadows:['on','off'],camera:['chase','high','cockpit','hood','nose']};
const allowedKey=code=>typeof code==='string'&&/^(Key[A-Z]|Digit[0-9]|Space|ShiftLeft)$/.test(code);
function defaults(){
 return {master:70,track:40,engine:60,effects:72,steer:100,layout:0,size:1,opacity:2,quality:0,time:0,shadows:0,camera:0,muted:false,
  positions:[null,null],mixVersion:2,order:[0,1,2,3,4,5],codes:['KeyW','KeyS','KeyA','KeyD','ShiftLeft','Space','KeyE','KeyC','KeyP']};
}
let prefs=defaults(),preferencesSaved=true;
try{
 const value=localStorage.getItem(configKey),old=value&&value.length<1400?JSON.parse(value):null;
 if(old&&typeof old==='object'){
  for(const [id,[min,max]] of Object.entries(controls))if(Number.isInteger(old[id]))prefs[id]=clamp(old[id],min,max);
  for(const [id,list] of Object.entries(choices))if(Number.isInteger(old[id])&&list[old[id]])prefs[id]=old[id];
  if(Array.isArray(old.codes)&&old.codes.length===actions.length&&old.codes.every(allowedKey)&&new Set(old.codes).size===actions.length)prefs.codes=old.codes;
  if(Array.isArray(old.order)&&old.order.length===6&&new Set(old.order).size===6&&old.order.every((n,i)=>Number.isInteger(n)&&(i<2?n>=0&&n<2:n>=2&&n<6)))prefs.order=old.order;
  if(old.mixVersion!==2&&old.engine===57&&old.track===44){prefs.engine=60;prefs.track=40}
  if(Array.isArray(old.positions))for(const k of [0,1]){
   const list=old.positions[k];
   if(Array.isArray(list)&&list.length===22&&list.every(v=>Number.isInteger(v)&&v>=0&&v<=10000))prefs.positions[k]=list;
  }
  prefs.muted=old.muted===true;
 }
}catch{preferencesSaved=false}
muted=prefs.muted;
function savePrefs(){
 prefs.muted=muted;
 try{localStorage.setItem(configKey,JSON.stringify(prefs));preferencesSaved=true}catch{preferencesSaved=false}
}
const SP=72,N=160,R=11.5,L=SP*N,edge=L+R;
let frame=0,clock=0,previous=0,world,hero,parked,route,stage,round=1,lapStart=0,elapsed,score,streak,chain,drift,boost,turn,side,cam=prefs.camera,camHeading,orbit,shake,notice,notifyAt,carIndex,delTime,hitCD,trails,traffic,pickups,particles,delivered,runCoins,marker,night,quality=1,perf=0;
const ramps=[];
const pressed=new Set(),touches=new Map();
function held(key){
 if(pressed.has(key))return true;
 for(const action of touches.values())if(key===action)return true;
 return false;
}
// One radio track per ride. A pause preserves the playhead and the mixer.
let audio,gain,motor,overtone,radio,musicGain,fxGain,skid,previewing=false;
// A single, integrity-checked bank. Each slot contains one isolated throttle take.
let bank=null,bankPending=false,currentTake=null,wasLoaded=false,lastGear=-1,voice=-1,lockUntil=0;
const banks=[
 [.61,4.65,4.24],[.09,3.57,2.37],[.76,2.68,3.84],[.04,2.54,.43],[.45,4.1,3.65],
 [.08,4.34,3.52],[.52,2.36,.81],[.04,2.39,.32],[.04,3.56,2.43],[.04,5.33,3.97]
];
function loadBank(ctx){
 if(bank||bankPending||!window.fetch||!ctx.decodeAudioData)return;
 bankPending=true;
 fetch('./teluk-aruna-mesin.mp3?v=iIlssNv6W6WMzrBDASXF',{mode:'same-origin',credentials:'omit',redirect:'error',integrity:'sha512-iIlssNv6W6WMzrBDASXFtGuzmylSm1j7d0UF37hhZF5I1S42c5E8uuBydWMqa5rB5TTaMjL+W+nRyG9jHNCKYg=='})
 .then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
 .then(bytes=>ctx.decodeAudioData(bytes))
 .then(data=>{if(data&&data.duration>=64.95&&data.duration<=65.1)bank=data})
 .catch(()=>{}).finally(()=>{bankPending=false});
}
function fadeTake(){
 if(!currentTake||!audio)return;
 const {node,amp}=currentTake,now=audio.currentTime;
 amp.gain.cancelScheduledValues(now);
 amp.gain.setTargetAtTime(0,now,.015);
 node.stop(now+.072);
 currentTake=null;
}
function stopMotor(){
 fadeTake();lastGear=-1;wasLoaded=false;lockUntil=0;
}
function exhaustNote(load,gear,rpm,volume){
 if(!volume||parked){stopMotor();return}
 if(!bank)return;
 const now=audio.currentTime,shift=load&&wasLoaded&&gear>lastGear;
 const push=load&&!wasLoaded,lift=!load&&wasLoaded;
 lastGear=gear;wasLoaded=load;
 if(lift)fadeTake();
 if(now<lockUntil||!(push||shift||lift&&rpm>.18))return;
 fadeTake();
 const [start,seconds,overrun]=banks[carIndex];
 const high=carIndex>=5,cut=shift&&high?.19+Math.min(rpm,1)*.23:shift?.23:0;
 const offset=lift?overrun:start+seconds*cut;
 const span=lift?1.14:shift?seconds*(.91-cut):seconds;
 const node=audio.createBufferSource(),amp=audio.createGain();
 const rate=clamp(.94+rpm*.18+(shift?.045:0)+(carIndex===9&&load?.045:0),.9,1.21);
 const duration=span/rate,level=volume*(carIndex>=5?1.23:.98)*(lift?.7:1);
 node.buffer=bank;node.playbackRate.value=rate;
 amp.gain.setValueAtTime(0,now);amp.gain.linearRampToValueAtTime(level,now+.044);
 amp.gain.setValueAtTime(level,now+duration*.7);amp.gain.linearRampToValueAtTime(0,now+duration-.012);
 node.connect(amp);amp.connect(audio.destination);
 node.onended=()=>{node.disconnect();amp.disconnect();if(currentTake?.node===node)currentTake=null};
 currentTake={node,amp};lockUntil=now+.17;
 node.start(now,carIndex*6.5+offset,span);
}
// Crank firing order, intake and exhaust harmonics vary by drivetrain.
const powertrains=[
 [1,1050,5530,.37,.32,.47],[4,810,5400,.61,.26,.12],[4,790,4470,.69,.19,.21],
 [4,775,4250,.76,.28,.18],[3,860,7100,.45,.43,.22],[6,930,7470,.72,.28,.34],
 [10,1040,8540,.36,.34,.22],[8,970,7750,.68,.41,.27],[8,920,8400,.57,.24,.35],[6,980,9000,.73,.46,.29]
];
function stopSound(){
 stopMotor();
 if(radio)radio.pause();
 if(audio&&gain){
  gain.gain.setTargetAtTime(0,audio.currentTime,.02);
  skid.gain.setTargetAtTime(0,audio.currentTime,.025);
 }
}
function mix(){
 if(!audio||!musicGain)return;
 const scale=muted?0:prefs.master/100,now=audio.currentTime;
 musicGain.gain.setTargetAtTime(scale*prefs.track/100,now,.035);
 fxGain.gain.setTargetAtTime(scale*prefs.effects/100,now,.025);
}
const stationNames=['Kota Lama','Jalur Tujuh','Pesisir','Lintas Bukit','Kilat','Neon','Cakrawala','Rosso','Langit Terbuka','Garis Merah'];
const recordings=[
 "./teluk-aruna-bajaj.mp3?v=TKTimHK_tlL7InW1aFJn",
 "./teluk-aruna-angkot.mp3?v=mqUfVPrrd2HWblkoWjK0",
 "./teluk-aruna.mp3?v=kioog1xONce6cqhE2GEj",
 "./teluk-aruna-hilux.mp3?v=s5CD4K1w6CJ1dXeUjkYT",
 "./teluk-aruna-yaris.mp3?v=18AXprTQDlwXfP8E2174",
 "./teluk-aruna-gtr.mp3?v=G1ky52kvBhUckjdm3cde",
 "./teluk-aruna-huracan.mp3?v=2Fgw6WWLMoNiN1_Jola_",
 "./teluk-aruna-f40.mp3?v=3cldZU6S4T89j1NaaD7p",
 "./teluk-aruna-spider.mp3?v=VEUsdsruyPfy5c9x53em",
 "./teluk-aruna-gt3rs.mp3?v=YDYDVq2VffjiFfaGIRbC"
];
let tuned=-1,station=0,subBass,exhaust,partial,noiseClip;
function radioPlay(){
 const index=phase==='play'?station:chosen;
 if(radio&&tuned!==index){radio.pause();radio.src=recordings[index];tuned=index}

 if(!radio||!prefs.track||!prefs.master||muted||radio.ended)return;
 const song=radio;
 song.play()?.catch(()=>{
  if(song===radio&&previewing){previewing=false;musicLabel()}
 });
}
function wakeRideAudio(){
 if(phase!=='play'||muted||!audio||!prefs.master||document.hidden)return;
 if(audio.state==='interrupted'||audio.state==='suspended')audio.resume().catch(()=>{});
 if(!radio||!prefs.track||radio.error||!radio.paused)return;
 if(radio.ended)station=(station+1)%recordings.length;
 radioPlay();
}
function audioOn(){
 if(muted)return;
 try{
  if(!audio){
   audio=new (window.AudioContext||window.webkitAudioContext)();
   gain=audio.createGain();gain.gain.value=0;gain.connect(audio.destination);
   motor=audio.createOscillator();motor.type='triangle';motor.connect(gain);motor.start();
   overtone=audio.createOscillator();overtone.type='triangle';
   partial=audio.createGain();partial.gain.value=.13;
   subBass=audio.createOscillator();subBass.type='triangle';
   exhaust=audio.createGain();exhaust.gain.value=0;
   subBass.connect(exhaust);exhaust.connect(gain);subBass.start();
   overtone.connect(partial);partial.connect(gain);overtone.start();
   fxGain=audio.createGain();fxGain.connect(audio.destination);
   const tyre=audio.createOscillator();skid=audio.createGain();skid.gain.value=0;
   tyre.frequency.value=678;tyre.type='triangle';tyre.connect(skid);skid.connect(fxGain);tyre.start();
   musicGain=audio.createGain();musicGain.gain.value=0;musicGain.connect(audio.destination);
   radio=new Audio();radio.preload='none';tuned=-1;
   audio.createMediaElementSource(radio).connect(musicGain);
   radio.addEventListener('ended',advanceMusic);
   loadBank(audio);
  }
  if(audio.state!=='running')audio.resume().catch(()=>{});
  mix();
  if(phase==='play'&&radio?.ended&&tuned===station)station=(station+1)%recordings.length;
  if(phase==='play'||previewing)radioPlay();
 }catch{muted=true;silence()}
}
// One media element. Only a real end-of-track event advances the station.
function advanceMusic(event){
 if(event.currentTarget!==radio||!radio.ended)return;
 if(previewing){previewing=false;musicLabel();return}
 if(phase!=='play'||muted||!prefs.master||!prefs.track)return;
 station=(station+1)%recordings.length;
 radioPlay();
 if(clock>=notifyAt)toast('♫  '+stationNames[station],2);
}
function crashSound(level,kind){
 if(muted||!audio||!fxGain||prefs.effects===0)return;
 const time=audio.currentTime,scale=clamp(level,.12,1);
 if(!noiseClip){
  noiseClip=audio.createBuffer(1,Math.ceil(audio.sampleRate*.48),audio.sampleRate);
  const samples=noiseClip.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 }
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),env=audio.createGain();
 src.buffer=noiseClip;
 filter.type='lowpass';filter.frequency.setValueAtTime(kind==='palm'?1130:kind==='car'?4600:2600,time);
 filter.frequency.exponentialRampToValueAtTime(135,time+.28);
 env.gain.setValueAtTime(.01,time);env.gain.linearRampToValueAtTime(.55*scale,time+.006);
 env.gain.exponentialRampToValueAtTime(.0001,time+.43);
 src.connect(filter);filter.connect(env);env.connect(fxGain);src.start();src.stop(time+.46);
 const hit=audio.createOscillator(),amp=audio.createGain();hit.type='triangle';
 hit.frequency.setValueAtTime(kind==='car'?154:102,time);hit.frequency.exponentialRampToValueAtTime(34,time+.16);
 amp.gain.setValueAtTime(.32*scale,time);amp.gain.exponentialRampToValueAtTime(.0001,time+.25);
 hit.connect(amp);amp.connect(fxGain);hit.start();hit.stop(time+.26);
}
function engine(){
 if(!gain||muted||!audio)return;
 const spec=cars[carIndex],speed=abs(hero.v),rpm=speed/spec.max;
 const exotic=carIndex>=5,gears=[3,4,6,6,6,6,7,5,7,7][carIndex];
 const gear=Math.min(gears-1,Math.floor(rpm*gears)),load=held('up')||held('down')&&hero.v<=0;
 const rev=clamp(rpm*gears-gear,0,1);
 const [cyl,idle,limit,h2,h3,h4]=powertrains[carIndex];
 if(voice!==carIndex){
  voice=carIndex;
  const wave=carIndex===9?Float32Array.of(0,1,h2,h3,h4,.36,.18,.115,.053,.12,.077,.061,.059,.03,.026,.019):
   Float32Array.of(0,1,h2,h3,h4,.14,.08,.072,.06,.04,.03,.021,.018);
  motor.setPeriodicWave(audio.createPeriodicWave(new Float32Array(wave.length),wave));
 }
 const floor=gear===0?0:.48+.26*gear/gears;
 const clockRate=idle+(limit-idle)*Math.min(1,floor+(1-floor)*rev+(load?.041:0)+(boost?.055:0));
 const rate=clockRate*cyl/(cyl===1?60:120);
 const now=audio.currentTime,volume=prefs.master*prefs.engine/10000,thrust=exotic?.113:.092;
 exhaustNote(load,gear,rpm,volume);
 motor.frequency.setTargetAtTime(rate,now,.055);
 overtone.frequency.setTargetAtTime(rate*(carIndex===0?2.02:carIndex===6?1.501:carIndex===9?2.006:1.993),now,.056);
 partial.gain.setTargetAtTime(exotic?.122+rev*.14:.132,now,.056);
 subBass.frequency.setTargetAtTime(rate*(carIndex===9?1/3:carIndex===6?.2:.5),now,.052);
 exhaust.gain.setTargetAtTime(exotic?(load?.91:.58):.39,now,.064);
 gain.gain.setTargetAtTime(parked?0:volume*(.063+Math.min(rpm,1)*thrust+(load?.041:0)+(boost?.016:0)),now,.042);
 skid.gain.setTargetAtTime(!parked&&held('drift')&&speed>6?abs(turn)*.029:0,now,.056);
}
function silence(){
 stopMotor();voice=-1;
 if(radio){radio.pause();radio.removeAttribute('src');radio.load();radio=null}
 if(audio){audio.close().catch(()=>{});noiseClip=subBass=exhaust=partial=null;audio=gain=motor=overtone=musicGain=fxGain=skid=null}
 previewing=false;
}
function chime(hz,end,duration=.18,vol=.045){
 if(muted||!audio)return;
 const now=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();
 o.type='sine';o.frequency.setValueAtTime(hz,now);o.frequency.exponentialRampToValueAtTime(end,now+duration);
 g.gain.setValueAtTime(vol,now);g.gain.exponentialRampToValueAtTime(.0001,now+duration);
 o.connect(g);g.connect(fxGain);o.start(now);o.stop(now+duration);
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
 if(simple&&!prefs.shadows)disk(0x897e78,x+.9,.198,z-.7,1.6,.75,6);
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
// Fine surfaces share the same GPU buffer, after the always visible geometry.
let detailBuffer=[];
function detail(draw){
 if(simple)return;
 const coarse=buffer;buffer=detailBuffer;draw();buffer=coarse;
}
function tower(x,z,h,w,d,kind){
 const paint=[0xffefe0,0xffad88,0xffd39a,0x8fcdc6,0xf19283,0xdad0fc,0xf5e6cc][kind%7],glass=[0x51799a,0x355c80,0x438d9c,0x476382][kind%4];
 if(simple&&!prefs.shadows)flat(0x98929b,x+2.3,.181,z-1.8,w+3,d+2);
 block(paint,x,.16,z,w,h,d);block(white,x,h+.16,z,w+.45,.4,d+.45);
 detail(()=>{
  block(0xe5d1be,x-w*.16,h+.52,z,w*.43,Math.min(3,h*.18),d*.52);
  if(h>36){rod(0x394969,[x,h,z],[x,h+6,z],.22);block(0xff5254,x,h+5.7,z,.41,.57,.44)}
 });
 const floors=Math.max(1,Math.floor((h-3)/3.45)),step=(h-3.4)/floors;
 for(let row=0;row<floors;row+=(simple?2:1)){
  const y=4.1+row*step;
  const color=(row+kind)%4===1?0xffbc6a:glass;
  const hh=step*(kind%2?.61:.74);
  for(let s of [-1,1]){
   const X=x+(w/2+.025)*s,Z=z+(d/2+.025)*s;
   quad(color,[X,y,z-d*.45],[X,y,z+d*.45],[X,y+hh,z+d*.45],[X,y+hh,z-d*.45],s>0?.73:1.05);
   quad(color,[x-w*.45,y,Z],[x+w*.45,y,Z],[x+w*.45,y+hh,Z],[x-w*.45,y+hh,Z],s>0?.95:.84);
  }
  if(!simple&&kind%3===1&&row%2===0)block(white,x,y-.34,z,w+.87,.33,d+.87,true);
 }
 detail(()=>{
  for(let i=-2;i<=2;i++){
   block(paint,x+w*i*.17,3.65,z,.34,h-3.65,d+.1);
   block(paint,x,3.65,z+d*i*.17,w+.1,h-3.65,.34);
  }
  block(0x293e5a,x,.19,z,w+.05,2.96,d+.05);
  for(const s of [-1,1]){
   const X=x+(w/2+.042)*s,Z=z+(d/2+.042)*s;
   block(0x71a5b3,x,2.2,Z,w,.48,.04);block(0x71a5b3,X,2.2,z,.04,.48,d);
   block(0xffde91,x,2.86,Z,w,.067,.12);block(0xffde91,X,2.86,z,.12,.067,d);
   if(kind%2===1)for(let j=-4;j<=4;j++){
    block(white,x+j*w/9,2.97,Z+s*.7,w/18,.35,.18);
    block(white,X+s*.7,2.97,z+j*d/9,.18,.35,d/18);
   }
  }
  block([0xd74a43,0xffb233,0x248b89,0xfb6655][kind%4],x,3,z,w+1.6,.54,d+1.6,true);
  for(let s of [-1,1])for(let i=-2;i<=2;i++){
   block(white,x+w*i*.2,.18,z+(d/2+.1)*s,.29,2.95,.25);
   block(white,x+(w/2+.1)*s,.18,z+d*i*.2,.25,2.95,.29);
  }
 });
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
function roadway(v,i,axis){
 const x=v*SP;
   origin(axis?0:x,0,axis?x:0,axis*pi/2);
   const c=(i+.5)*SP,span=SP-R*2;
   for(const s of [-1,1]){
    flat(0xfadc88,.15*s,.025,c,.115,span-6);
    flat(0xfef6df,(R-.53)*s,.03,c,.16,span);
    flat(0x444957,(R-.19)*s,.022,c,.37,span);
    for(let j=-2;j<=2;j++)flat(0xfff1dc,5.68*s,.027,c+j*8,.15,3.35);
    if(!simple){
     flat(white,5.61*s,.035,c-20.75*s,10.6,.38);
     for(let j=-10;j<=10;j++)flat(0xece7da,j,.028,c+22.6*s,.55,2.35);
     for(let j=-2;j<=2;j++)flat(warm,.01,.032,c+j*9,.14,.23);
     const p=2.91*s,q=c-15.55*s;
     flat(white,p,.041,q,.19,2.7);
     tri(white,[p-.64,.041,q-s],[p+.64,.041,q-s],[p,.041,q-2.52*s]);
     for(const k of [-1,1])flat(0x414756,8.54*s+.79*k,.031,c-12*s,.085,12);
    }
   }
 origin();
}
// Each physical prop shares its coordinates with its mesh and its projected shadow.
const cells=new Map(),parks=[];
let boxes,shade;
function footprint(x,z,w,d,h,round=false){
 boxes.push({x,z,w:w/2,d:d/2,h,round});
}
function castShade(x,z,w,d,h,round){
 const u=x-w/2,v=z-d/2,X=x+w/2,Z=z+d/2,dx=h*.46,dz=-h*.58;
 shade.fillStyle='#79839b';shade.beginPath();
 if(round){
  shade.ellipse(x+dx*.5,z+dz*.5,w/2,h*.38+d/2,.67,0,tau);
 }else{
  shade.moveTo(u,Z);shade.lineTo(u,v);shade.lineTo(u+dx,v+dz);shade.lineTo(X+dx,v+dz);
  shade.lineTo(X+dx,Z+dz);shade.lineTo(X,Z);
 }
 shade.fill();
}
function streetPalm(x,z,h){
 const start=buffer.length;
 palm(x,z,h);footprint(x,z,.48,.48,h,true);
 Object.assign(boxes[boxes.length-1],{palm:true,start});
}
function palmShade(x,z,h){
 if(!shade)return;
 const a=x+sin(x+z)*.72+h*.46,b=z-h*.58;
 for(let j=0;j<9;j++){
  const t=2.4*j+x,u=cos(t)*h*.47,v=sin(t)*h*.47;
  shade.beginPath();shade.moveTo(a,b);shade.lineTo(a+u*.45-v*.13,b+v*.45+u*.13);
  shade.lineTo(a+u,b+v);shade.lineTo(a+u*.61+v*.14,b+v*.61-u*.14);shade.fill();
 }
}
function villa(x,z,w,d,kind){
 const wall=[0xffdeb4,0xf5f0db,0x91ccbe,0xf9ab8c,0xf8d390][kind%5];
 const tile=[0xb55034,0x34667a,0xd56a43,0x564879][kind%4],h=kind%3?4.6:7.85;
 footprint(x,z,w,d,h+1.5);
 origin(x,.17,z);
 block(0x9b7762,0,0,0,w+.3,.43,d+.3);block(wall,0,.43,0,w,h-.43,d);
 detail(()=>{
  for(const s of [-1,1]){
   const X=(w*.5+.11)*s;
   block(tile,X,3.325,0,.922,.15,3.48,true);
   for(let q=-3;q<=3;q++)block(q%2?white:tile,X,3.402,q*.441,.971,.081,.435);
   if(h>6){
    block(white,X,4.319,0,1.377,.2,5.564,true);
    block(railing,X+s*.646,5.261,0,.082,.079,5.533);
    for(let u=-4;u<=4;u++)block(railing,X+s*.648,4.49,u*.68,.067,.827,.043);
   }
  }
 });
 const a=w*.5+.83,b=d*.5+.83,peak=h+2.4;
 const A=[-a,h,-b],B=[a,h,-b],C=[a,h,b],D=[-a,h,b],P=[-a*.48,peak,0],Q=[a*.48,peak,0];
 block(white,0,h-.22,0,a*2,.22,b*2,true);
 quad(tile,A,B,Q,P,.84);quad(tile,C,D,P,Q,1.08);tri(tile,A,P,D,1.12);tri(tile,B,C,Q,.74);
 rod(0xffbb8a,P,Q,.19);
 for(let axis=0;axis<4;axis++){
  origin(x,.17,z,axis*pi/2);
  const face=(axis%2?w:d)*.5,run=(axis%2?d:w)*.5;
  block(0x6a4237,0,.4,face,1.79,2.84,.12);
  block(0x2f4956,0,.83,face+.09,1.15,1.91,.11);
  if(!simple){
   block(white,0,.15,face+.28,2.98,.24,.65);
   block(tile,0,3.35,face+.24,3.75,.2,1.18,true);
   for(const s of [-1,1])block(white,s*1.32,.38,face+.55,.24,2.96,.25);
  }
  for(const s of [-1,1])for(let y=1.15;y<h-2;y+=3.34){
   const X=run*s*.58;
   block(0x305375,X,y,face,3.15,1.87,.14);
   detail(()=>{
   block(0x95d9dc,X,y+1.38,face+.08,3.05,.38,.035);
   block(white,X,y-.17,face+.06,3.61,.18,.49);
   block(white,X,y,face+.11,.14,1.87,.07);
   for(const q of [-1,1])block(0x23585a,X+q*1.83,y-.04,face+.1,.44,1.99,.16);
   });
  }
 }
 origin();
}
function pave(x,z,green){
 const size=SP-2*R,b=size/2;
 block(kerb,x,.005,z,size,.16,size);
 flat(green?0x7abc72:0xc4b3a3,x,.17,z,size-10,size-10);
 detail(()=>{
 for(let i=0;i<4;i++){
  origin(x,0,z,i*pi/2);
  flat(0xede0ce,0,.173,b-.25,size,.48);
  flat(0xab998c,0,.174,b-.59,size,.062);
  for(let j=-b;j<b;j+=2){
   flat(0xb4a39c,j,.176,b-2.5,.034,4.88);
   if(j%4===0)flat(0xe8b86d,j+1,.178,b-3.95,1.92,.33);
  }
  for(let j=-1;j<=1;j+=2){
   flat(0x535764,j*16,.028,b+.34,1.31,.5);
   for(let k=-2;k<=2;k++)flat(0x8d9599,j*16+k*.24,.039,b+.34,.08,.47);
  }
 }
 origin();
 });
}
// Keep a bounded window of blocks, keyed by their permanent grid coordinates.
// Local seeds keep the same facade, obstacles and trees on every return trip.
const cache=new Map(),tileID=(i,j)=>(i+N)*(2*N+1)+j+N;
let regionReset=true,windowX,windowZ,shadowTexture,targets=[],consumed=new Set(),baseX,baseZ,holdTime=0,driftBank=0;
const district=(i,j)=>{
 if(i<=-N+2)return 'beach';
 if(j>=N-6)return 'pier';
 if(i>N-10)return 'runway';
 if(j<-N+10)return 'market';
 if(i<-62&&j>48)return 'rice';
 if(i>44&&i<88&&j>37&&j<85)return 'trackside';
 if(abs(i)<12&&abs(j)<13)return 'city';
 if(i<-23&&j>7)return 'park';
 if(i>21&&j<6)return 'village';
 return (Math.floor((i+N)/8)+Math.floor((j+N)/8))%2?'city':'village';
};
function seaSide(k,index){
 const center=(index+.5)*SP;
 origin(0,0,0,k*pi/2);
 const length=SP+(abs(center)>L-SP?760:0);
 flat(0x28b6c4,-edge-300,-.68,center,605,length);
 block(0xe1d4bd,-edge-4,-.65,center,8,.82,SP);
 block(0xffdf9c,-edge-21,-.58,center,26,.39,SP);
 block(0xb3eedc,-edge-35,-.56,center,3,.15,SP);
 for(let n=-32;n<=32;n+=8){
  block(0xe8e1d9,-edge-.16,.12,center+n,.3,.68,.38);
  block(railing,-edge-.16,.69,center+n,.2,.14,8.1);
 }
 for(let n=0;n<4;n++){
  const t=center+n*18-27,h=8+rnd()*2;
  palm(-edge-3,t,h);
  boxes.push({x:cs*(-edge-3)+sn*t,z:cs*t+sn*(edge+3),h,coast:true});
  pillar(white,-edge-17,-.2,t,.091,2.7,.091,5);
  pillar(chooser([0xe76554,0xffc032,0xffeee8,0x369789]),-edge-17,2.4,t,2.2,1,0,9);
  if(!simple)lamp(-edge-.55,t+8,1);
  flat(0x89ded9,-edge-38-rnd()*30,-.61,t,.4,6);
 }
 if(index%7===0){
  for(let i=0;i<6;i++)pillar(i%2?0xfff6dc:0xf14c44,-edge-14,i*3,center,4-i*.31,3,4-(i+1)*.31,12);
  pillar(railing,-edge-14,18,center,3,.66);pillar(0xffda63,-edge-14,18.66,center,1.96,3);pillar(0xce4743,-edge-14,21.66,center,3.1,2.8,0,10);
 }
 pillar(chooser([0x56839a,0x617aa2,0x7e98ae]),-edge-119-rnd()*29,-4,center,64+rnd()*30,22+rnd()*54,6,7);
 if(index%2===0)yacht(cs*(-edge-47)+sn*center,cs*center+sn*(edge+47),1.73);
 origin();
}
function harbour(x,z){
 for(const s of [-1,1])for(let k=-1;k<=1;k++){
  const a=x+s*10,b=z+k*12,h=1+Math.floor(rnd()*3);
  for(let n=0;n<h;n++){
   const tint=chooser([0xe06b4c,0x3f8298,0x2c4c67,0xe8b245]);
   block(tint,a,.2+n*3.11,b,15,3.1,5);
   detail(()=>{for(let j=-6;j<=6;j++)block(trim,a+j,.33+n*3.11,b,.088,2.8,5.1)});
  }
  footprint(a,b,15,5,h*3.11);
 }
 for(const s of [-1,1]){
  block(warm,x+s*18,.18,z,1,18,1.8);footprint(x+s*18,z,1,1.8,18);
  rod(warm,[x+s*18,14,z],[x+s*13,18,z],.6);
 }
 block(0xedaf49,x,18,z,40,1.07,1.61,true);
 rod(trim,[x,18,z],[x,10,z],.111);block(rubber,x,9,z,1.1,1.1,1.1);
}
function bazaar(x,z){
 for(let a=-2;a<=2;a++)for(const s of [-1,1]){
  const X=x+a*8.2,Z=z+s*11;
  block(0xb1744c,X,.18,Z,6,1.24,5);
  footprint(X,Z,6.16,5.2,3.4);
  for(const b of [-1,1])for(const q of [-1,1])block(white,X+2.95*b,1.32,Z+q*2.45,.14,2.3,.14);
  const c=chooser([0x258e8a,0xe25539,0xe8a73b,0x33759a]);
  for(let j=-3;j<=3;j++)block(j%2?c:white,X+j,3.51,Z,1,.26,6,true);
  detail(()=>{for(let j=-2;j<=2;j++)pillar(chooser([0xffad28,0xe24a44,0x8ac740]),X+j,1.42,Z-1.55*s,.44,.71,.26,6)});
 }
}
function hangar(x,z){
 for(const s of [-1,1]){
  const X=x+12*s;
  block(0x617586,X,.2,z,14,10,38);footprint(X,z,14,38,10);
  block(0xc3d4d3,X,10.2,z,14.8,.74,39,true);
  for(const q of [-1,1]){
   const bx=X+q*7;
   block(0xdb682e,bx,6.25,z,.18,.62,38);
   for(let j=-4;j<=4;j++){
    block(0x8996a1,bx,.24,z+j*4.46,.24,9.96,.19);
    block(0x274664,bx,7.36,z+j*4.46,.17,1.61,3.84);
    block(0x86b7c6,bx,8.51,z+j*4.46,.19,.28,3.84);
   }
   block(0x20374c,X,.2,z+19*q,12,7,.16);
   for(let j=-4;j<=4;j++)block(0x95b8c7,X+j*1.26,8.1,z+19*q,1,1.41,.21);
  }
 }
 pillar(0xd9cabb,x,.1,z,2.2,20,1.7);footprint(x,z,4.4,4.4,20,true);
 pillar(0x1b4962,x,19,z,3.1,4,4.6);pillar(white,x,23,z,4.9,1);
 rod(railing,[x,24,z],[x,31,z],.19);block(0xff4837,x,30,z,.51,.61,.51);
}
function terraces(x,z){
 flat(0x42876e,x,.184,z,39,39);
 for(let n=-2;n<=2;n++){
  const a=x+7.63*n;
  flat(n%2?0x8cae47:0xb7c858,a,.192,z,7.33,38);
  detail(()=>{for(let t=-3;t<=3;t++)flat(0x658c37,a+t,.207,z,.201,37.81)});
 }
 for(const u of [-4,4])for(const v of [-3,3]){
  block(0x955f3a,x+u,.17,z+v,.29,4.3,.29);
  footprint(x+u,z+v,.32,.32,4.4);
 }
 block(0xb77444,x,1.38,z,8.23,.31,6.52);
 footprint(x,z,8.3,6.57,1.73);
 for(const k of [-1,1])quad(0xd6ab65,[x-5,4.27,z+4.3*k],[x+5,4.27,z+4.3*k],[x+4.5,6.97,z],[x-4.5,6.97,z],k>0?1:.77);
}
function pits(x,z){
 block(0x314360,x,.17,z,25,6.3,37);footprint(x,z,25.1,37.1,6.51);
 block(white,x,6.48,z,27,.41,38);
 for(const s of [-1,1]){
  const X=x+s*12.52;
  for(let j=-2;j<=2;j++){
   const y=z+j*7.21;
   block(0x182636,X,.22,y,.24,4.44,6.66);
   block(j%2?0x28d4c5:0xff4e36,X,4.76,y,.33,1.31,7.12);
   detail(()=>{
    for(let q=0;q<6;q++)block(0x45637a,X,4.45-.37*q,y,.27,.078,6.3);
    for(let q=0;q<4;q++)pillar(0x1d2438,X+s*.918,.2+q*.53,y-2.58,.69,.491,.69,9);
   });
   footprint(X+s*.91,y-2.58,1.39,1.39,2.21,true);
  }
  for(let q=-5;q<=5;q++)block(q%2?white:0xe85142,x+s*23,.172,z+q*3.65,1.17,.09,3.57);
 }
 block(glass,x,6.89,z,19,3.09,32);block(white,x,10,z,20,.33,33);
}
function launchRamp(x,z){
  const p=[x-2.3,.06,z-5],q=[x+2.3,.06,z-5],m=[x+2.3,1.65,z+5],n=[x-2.3,1.65,z+5];
  quad(0x264773,p,q,m,n);tri(0xe38f2d,p,n,[x-2.3,0,z+5]);tri(0xe38f2d,q,m,[x+2.3,0,z+5]);
  quad(0x326277,m,n,[x-2.3,0,z+5],[x+2.3,0,z+5]);
  for(let i=-3;i<4;i+=2){
   let y=.92+.159*i;
   for(let s of [-1,1])quad(0x74ffe6,[x,y,z+i],[x+2*s,y-.159,z+i-1],[x+2*s,y-.05,z+i-.3],[x,y+.11,z+i+.7]);
  }
}
function uploadChunk(p){
 if(!gl)return;
 p.obj=gl.createBuffer();p.len=p.data.length/6;
 gl.bindBuffer(gl.ARRAY_BUFFER,p.obj);gl.bufferData(gl.ARRAY_BUFFER,p.data,gl.STATIC_DRAW);p.data=null;
}
function takeMesh(x,z,r){
 const data=new Float32Array(buffer.length+detailBuffer.length);
 data.set(buffer);data.set(detailBuffer,buffer.length);
 const part={x,z,r,data,coarse:buffer.length/6};
 detailBuffer=[];buffer=[];origin();uploadChunk(part);return part;
}
const otherX=()=>baseX+(baseX>0?-SP:SP);
const rampDirection=i=>mode===6&&i*SP===otherX()?-1:1;
function rampAt(i,j){
 if(mode===8&&(i*SP===baseX||i*SP===otherX()))return false;
 if(mode===7&&targets.some(p=>abs(p.x-i*SP+3)<7&&abs(p.z-(j+.5)*SP-11)<11))return false;
 if(mode===6&&(i*SP===baseX||i*SP===otherX()))return (j-baseZ/SP)%2===0;
 return (i*7+j*3+2)%9===0||(i%8===0&&(j+N)%4===1);
}
function tile(i,j){
 const id=tileID(i,j),runSeed=seed;
 seed=(Math.imul(id+4123,2654435761)^0x782a185b)>>>0;
 const x=(i+.5)*SP,z=(j+.5)*SP,zone=district(i,j);
 const fair=zone==='beach'&&i===-N&&(j+N)%9===1;
 const park=fair||(i*7+j*3+4)%11===0||zone==='park'&&(i+j)%3!==0;
 // Keep the surface and markings local to avoid depth loss over long distances.
 const x0=i===-N?-edge:i*SP,x1=i===N-1?edge:(i+1)*SP;
 const z0=j===-N?-edge:j*SP,z1=j===N-1?edge:(j+1)*SP;
 block(asphalt,(x0+x1)/2,-.62,(z0+z1)/2,x1-x0,.62,z1-z0);
 boxes=[];cells.set(id,boxes);pave(x,z,park);
 roadway(i,j,0);roadway(j,i,1);
 if(i===N-1)roadway(N,j,0);
 if(j===N-1)roadway(N,i,1);
 if(i===-N)seaSide(0,j);
 if(j===N-1)seaSide(1,i);
 if(i===N-1)seaSide(2,-j-1);
 if(j===-N)seaSide(3,-i-1);
 if(!park&&zone==='rice')terraces(x,z);
 else if(!park&&zone==='trackside')pits(x,z);
 else if(!park&&zone==='pier')harbour(x,z);
 else if(!park&&zone==='market'&&(i+j)%2===0)bazaar(x,z);
 else if(!park&&zone==='runway')hangar(x,z);
 else if(park){
   flat(0xf7dfa6,x,.19,z,5,42);flat(0xf7dfa6,x,.19,z,42,5);
   if(fair){
    wheel(x+3,z+11);
    for(const s of [-1,1])footprint(x+3+s*8,z+12,1.3,1.3,6);
   }else{
    pillar(white,x,.2,z,5,.48,5,20);pillar(0x38bdd4,x,.7,z,4.6,.07,4.6,20);
    pillar(0xc3fbff,x,.8,z,1.8,4,.28);pillar(warm,x,4.8,z,1.1,1.6,0);
    footprint(x,z,10,10,.74,true);
   }
   for(const s of [-1,1])for(const b of [-1,1]){
    streetPalm(x+s*13,z+b*13,7+rnd()*3);
    block(0x26795f,x+s*13,.19,z+b*17,9,1.15,2);footprint(x+s*13,z+b*17,9,2,1.35);
   }
  }else{
   const high=zone==='city'||zone==='beach'&&j%3===0;
   const homes=zone==='village'||zone==='park'||zone==='market';
   for(const s of [-1,1])for(const b of [-1,1]){
    const X=x+s*10.8,Z=z+b*10.8,w=14+rnd()*3.9,d=14+rnd()*3.9,kind=Math.floor(rnd()*12);
    const h=6.4+Math.floor(rnd()*(high?12:5))*3.7;
    if(homes) villa(X,Z,w-1.5,d-1.5,kind);
    else {tower(X,Z,h,w,d,kind);footprint(X,Z,w+.3,d+.3,h)}
   }
  }
  for(const s of [-1,1]){
   for(const offset of [-16,0,16])streetPalm(x+s*21.8,z+offset,6.8+rnd()*2);
   streetPalm(x-12,z+s*21.8,7.1);streetPalm(x+11,z+s*21.8,6);
   const start=buffer.length;
   lamp(x+s*22.99,z-7,-s);footprint(x+s*22.99,z-7,.37,.37,6,true);
   Object.assign(boxes[boxes.length-1],{post:-s,start});
  }
 const ramp=rampAt(i,j);
 if(ramp){
  if(rampDirection(i)<0){origin(i*SP-3,0,z+11,pi);launchRamp(0,0);origin()}
  else launchRamp(i*SP-3,z+11);
 }
 const part=takeMesh(x,z,54);
 Object.assign(part,{i,j,park,ramp,boxes});boxes=null;seed=runSeed;
 return part;
}
function refreshShadows(){
 if(!gl||!shade||prefs.shadows)return;
 shade.setTransform(1,0,0,1,0,0);shade.fillStyle='#fff';shade.fillRect(0,0,1024,1024);
 const factor=1024/(SP*6);
 shade.setTransform(factor,0,0,factor,512-windowX*SP*factor,512-windowZ*SP*factor);
 for(const part of cache.values()){
  if(abs(part.i-windowX)>3||abs(part.j-windowZ)>3)continue;
  for(const b of part.boxes){
   if(!b.coast)castShade(b.x,b.z,b.w*2,b.d*2,b.h,b.round);
   if(b.palm||b.coast)palmShade(b.x,b.z,b.h);
  }
 }
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shadowTexture);
 gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,shade.canvas);
}
function loadDistrict(force=false){
 const X=Math.round(hero.x/SP),Z=Math.round(hero.z/SP);
 if(!force&&X===windowX&&Z===windowZ)return false;
 windowX=X;windowZ=Z;
 const radius=simple?3:4;
 for(const [key,part] of cache)if(force||abs(part.i+.5-X)>radius||abs(part.j+.5-Z)>radius){
  if(gl)gl.deleteBuffer(part.obj);
  cache.delete(key);cells.delete(key);
 }
 parks.length=0;ramps.length=0;buffer=[];detailBuffer=[];origin();
 for(let i=Math.max(-N,X-radius);i<Math.min(N,X+radius);i++)
 for(let j=Math.max(-N,Z-radius);j<Math.min(N,Z+radius);j++){
  const id=tileID(i,j);
  if(!cache.has(id))cache.set(id,tile(i,j));
  const part=cache.get(id);
  if(part.park)parks.push(part);
  if(part.ramp)ramps.push([i*SP-3,part.z+11,rampDirection(i)]);
 }
 scenes=Array.from(cache.values());
 pickups=collectables();refreshShadows();
 if(mode===3)marker=nearest();
 return true;
}
function buildWorld(){
 cache.clear();cells.clear();buffer=[];detailBuffer=[];origin();
 if(gl){
  const map=document.createElement('canvas');map.width=map.height=1024;
  shade=map.getContext('2d',{alpha:false});
 }
}

let gl,soft,program,stream,scenes,eye,canvasW=1,canvasH=1,width=1,height=1;
const visible=(part)=>{
 const dx=part.x-eye.x,dz=part.z-eye.z,dep=dx*eye.s+dz*eye.c;
 return (dep>-part.r&&dep<eye.limit+part.r&&abs(dx*eye.c-dz*eye.s)<Math.max(0,dep)*eye.aspect/eye.f+part.r*1.6);
};
function setup(){
 if(world)return;
 gl=game.getContext('webgl',{alpha:true,antialias:true,depth:true,powerPreference:'low-power',premultipliedAlpha:true});
 simple=!gl;
 if(!gl)soft=game.getContext('2d');
 if(!gl&&!soft)throw Error('canvas');
 buildWorld();regionReset=true;
 if(gl){
  const shader=(type,source)=>{
   const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error('shader');
   return sh;
  };
  const vs=shader(gl.VERTEX_SHADER,`
   attribute vec3 pos,rgb;
   uniform vec3 eye;
   uniform vec4 basis,lens;
   varying lowp vec3 tint;
   #ifdef GL_FRAGMENT_PRECISION_HIGH
    varying highp vec3 scene;
   #else
    varying mediump vec3 scene;
   #endif
   varying mediump float mist;
   void main(){
    vec3 d=pos-eye;
    float f=d.x*basis.x+d.z*basis.y;
    float x=d.x*basis.y-d.z*basis.x;
    float z=f*basis.w-d.y*basis.z;
    float y=d.y*basis.w+f*basis.z;
    gl_Position=vec4(x*lens.x,y*lens.y,z*1.00036-.24,z);
    scene=pos;tint=rgb;mist=z;
   }`);
  const fs=shader(gl.FRAGMENT_SHADER,`
   #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
   #else
    precision mediump float;
   #endif
   varying lowp vec3 tint;
   #ifdef GL_FRAGMENT_PRECISION_HIGH
    varying highp vec3 scene;
   #else
    varying mediump vec3 scene;
   #endif
   varying mediump float mist;
   uniform sampler2D cover,grain;
   uniform vec4 car;
   uniform vec3 light;
   uniform vec2 tileOrigin;
   uniform vec2 view;
   void main(){
    float night=view.y;
    vec3 haze=mix(vec3(1.,.803,.674),vec3(.20,.21,.42),night);
    vec3 base=mix(tint,tint*vec3(.36,.44,.67)+vec3(.027,.022,.066),night);
    float fog=smoothstep(16.,view.x,mist);
    if(scene.y<.23&&scene.y>-.05){
     vec2 uv=(scene.xz-tileOrigin)*light.x+.5;
     float shadow=1.-texture2D(cover,uv).r;
     base*=1.-shadow*light.y*(1.-night*.8)*vec3(.94,.77,.52);
     float detail=texture2D(grain,scene.xz*.21).r;
     base+=(detail-.5)*.075*(1.-smoothstep(6.,65.,mist));
     vec2 offset=scene.xz-car.xy;
     float forward=dot(offset,car.zw);
     float lateral=abs(dot(offset,vec2(car.w,-car.z)));
     float cone=smoothstep(1.,3.,forward)*(1.-smoothstep(6.,27.,forward))*(1.-smoothstep(.55,1.65+max(0.,forward)*.38,lateral));
     vec2 city=abs(mod(scene.xz+36.,72.)-36.);
     vec2 delta=vec2(city.x-12.1,mod(scene.z+7.,72.)-36.);
     float lamps=1.-smoothstep(0.,69.,dot(delta,delta));
     float coast=1.-smoothstep(0.,54.,dot(vec2(max(abs(scene.x),abs(scene.z))-${(edge+.6).toFixed(1)},mod((abs(scene.x)>abs(scene.z)?scene.z:scene.x)+10.,18.)-9.),vec2(max(abs(scene.x),abs(scene.z))-${(edge+.6).toFixed(1)},mod((abs(scene.x)>abs(scene.z)?scene.z:scene.x)+10.,18.)-9.)));
     base+=vec3(.32,.224,.12)*max(lamps,coast)*night;
     base+=vec3(.40,.39,.28)*cone*light.z*night;
    }
    if(tint.r>.74&&tint.b<.28&&tint.g<.31)base=mix(base,tint,night*.66);
    if(scene.y>2.7&&tint.r>.77&&tint.g>.55&&tint.b<.69&&tint.g>tint.b*1.33)base=mix(base,vec3(1.,.79,.44),night*.88);
    if(max(abs(scene.x),abs(scene.z))>${L+40}.)fog*=.62;
    gl_FragColor=vec4(mix(base,haze,fog),1.);
   }`);
  program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);
  gl.bindAttribLocation(program,0,'pos');gl.bindAttribLocation(program,1,'rgb');gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('program');
  gl.deleteShader(vs);gl.deleteShader(fs);gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.clearColor(0,0,0,0);
  function texture(index,name,repeat,data){
   gl.activeTexture(gl.TEXTURE0+index);
   const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);if(index===0)shadowTexture=tex;
   const wrap=repeat?gl.REPEAT:gl.CLAMP_TO_EDGE;
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,repeat?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
   if(data instanceof Uint8Array){
    const n=Math.sqrt(data.length);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,n,n,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,data);
   }else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,data);
   if(repeat)gl.generateMipmap(gl.TEXTURE_2D);
   gl.uniform1i(gl.getUniformLocation(program,name),index);
  }
  texture(0,'cover',false,shade?shade.canvas:new Uint8Array(16).fill(255));
  const noise=new Uint8Array(128*128);
  for(let i=0;i<noise.length;i++)noise[i]=Math.floor(Math.random()*256);
  texture(1,'grain',true,noise);
  stream=gl.createBuffer();
 }
 world=true;
}
function resize(){
 const w=dialog.clientWidth,h=dialog.clientHeight;
 if(w<1||h<1)return;
 const ratio=Math.min(devicePixelRatio||1,1.65,Math.sqrt(1450000/(w*h)));
 width=w;height=h;
 const scale=gl?ratio*quality:Math.min(1,(prefs.quality===1?410:prefs.quality===2?680:560)/Math.max(w,h));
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
 const v=parked||hero;
 gl.uniform4f(gl.getUniformLocation(program,'car'),v.x,v.z,sin(v.a),cos(v.a));
 gl.uniform2f(gl.getUniformLocation(program,'tileOrigin'),windowX*SP,windowZ*SP);
 gl.uniform3f(gl.getUniformLocation(program,'light'),1/(6*SP),shade&&!prefs.shadows?1:0,parked?0:1);
 gl.uniform2f(gl.getUniformLocation(program,'view'),eye.limit,night);
 function batch(obj,n,src){
  gl.bindBuffer(gl.ARRAY_BUFFER,obj);
  if(src)gl.bufferData(gl.ARRAY_BUFFER,src,gl.DYNAMIC_DRAW);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);
  gl.drawArrays(gl.TRIANGLES,0,n);
 }
 const range=prefs.quality===2?152:quality<.74?85:114;
 for(const chunk of scenes)if(visible(chunk)){
  const near=(eye.x-chunk.x)**2+(eye.z-chunk.z)**2<range*range;
  batch(chunk.obj,near?chunk.len:chunk.coarse);
 }
 batch(stream,buffer.length/6,new Float32Array(buffer));
}
// Low-resolution depth buffer for devices without WebGL. Clip geometry at the camera.
let image,depth;
function softwareView(target=soft,eyeView=eye,preview=false){
 const eye=eyeView,W=target.canvas.width,H=target.canvas.height,F=eye.f*H/2,lightLevel=preview?0:night;
 if(!image||image.width!==W||image.height!==H){image=target.createImageData(W,H);depth=new Float32Array(W*H)}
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
   const ch=(j,x)=>Math.min(255,Math.round((src[i+j]*(1-fog)*255+fog*x)*(1-lightLevel*(j===5?.3:.5))));
   const col=0xff000000|ch(3,255)|(ch(4,196)<<8)|(ch(5,168)<<16);
   const a=screen(points[0]),b=screen(points[1]),c=screen(points[2]);raster(a,b,c,col);
   if(points.length===4)raster(a,c,screen(points[3]),col);
  }
 }
 if(!preview)for(const p of scenes)if(visible(p))batch(p.data);
 batch(buffer);target.putImageData(image,0,0);
}
function camera(x,y,z,a,p,f=1.8){
 const aspect=canvasW/canvasH;
 return {x,y,z,a,s:sin(a),c:cos(a),ps:sin(p),pc:cos(p),f:f*Math.min(1,Math.max(.62,Math.sqrt(aspect))),aspect,limit:simple?123:218};
}

function vehicle(v,paint,model,player){
 if(player){playerMesh(v,model);return}
 const {x,z,a,y}=v, dark=0x172036,windowColor=0x263755;
 origin(x,0,z,a);if(!prefs.shadows)disk(0x313749,.07,.055,-.16,1.33,2.62,12);
 const kick=(v.kick||0)*sin(39*clock);
 origin(x,y+abs(kick)*.19,z,a,1,kick*.096,kick*.124);
 const shell=(c,y0,r0,f0,w0,y1,r1,f1,w1)=>{
  const a=[-w0,y0,r0],b=[w0,y0,r0],p=[w0,y0,f0],q=[-w0,y0,f0];
  const A=[-w1,y1,r1],B=[w1,y1,r1],P=[w1,y1,f1],Q=[-w1,y1,f1];
  quad(c,a,b,B,A,.87);quad(c,p,q,Q,P);quad(c,b,p,P,B,.69);
  quad(c,q,a,A,Q,.98);quad(c,A,B,P,Q,1.09);
 };
 block(0x1c2836,0,.14,0,1.92,.38,3.99);
 shell(paint,.36,-2,2,1,.95,-1.87,1.85,.92);
 shell(windowColor,.955,-1.45,1.34,.88,1.52,-1.03,.62,.73);
 block(paint,0,1.52,-.2,1.47,.1,1.68);
 if(v.dent)scuffs(v,1,2);
 if(v.brake>0)block(0xff4324,0,.98,-1.479,.724,.088,.061);
 const near=!simple&&dist(hero,v)<38;
 for(const s of [-1,1]){
  block(v.brake>0?0xff8f32:0xfe452f,s*.61,.61,-1.97,.51,.21,.09);
  block(0xfff7bd,s*.61,.64,1.97,.5,.18,.1);
  if(near){
   rod(paint,[s*.916,.94,-.29],[s*.74,1.51,-.28],.077);
   block(trim,s*.965,.948,.729,.23,.106,.15);
  }
  for(const k of [-1,1]){
   if(!near){block(dark,s*.91,.01,k*1.39,.24,.59,.58);continue}
   const phase=v.spin||0,p=(i,r)=>[s*1.047,.33+r*sin(i*pi/6-phase),k*1.39+r*cos(i*pi/6-phase)];
   for(let i=0;i<12;i++){
    tri(rubber,p(i,.332),p(i+1,.332),p(0,0));
    tri(i%2?chrome:trim,p(i,.207),p(i+1,.207),p(0,0));
   }
   block(dark,s*.906,.014,k*1.39,.246,.531,.481);
  }
 }
 origin();
}
// Local car bodies and tyres are built once. Only their pose changes per frame.
const bodies=[],tyres=[],rubber=0x151c29,trim=0x263648,chrome=0xd3e1e9,glass=0x264966;
function bake(draw){
 const savedBuffer=buffer;buffer=[];origin();draw();
 const mesh=new Float32Array(buffer);buffer=savedBuffer;origin();return mesh;
}
function place(mesh,X=0,Y=0,Z=0,mirror=1,steering=0,spin=0,dent=null){
 const C=cos(steering),S=sin(steering),A=cos(spin),B=sin(spin);
 for(let i=0;i<mesh.length;i+=6){
  const u=mesh[i]*mirror,v=mesh[i+1],r=mesh[i+2],p=r*A+v*B;
  let x=X+u*C+p*S,y=Y+v*A-r*B,z=Z+p*C-u*S;
  if(dent&&y<1.05){
   const crush=Math.max(0,1-hypot(x-dent.x,z-dent.z)/1.06)*dent.strength;
   x-=dent.dx*crush*.185;z-=dent.dz*crush*.22;y+=crush*.099;
  }
  buffer.push(ox+(cs*x+sn*z)*ss,oy+(y+z*tilt+x*lean)*ss,oz+(cs*z-sn*x)*ss,mesh[i+3],mesh[i+4],mesh[i+5]);
 }
}
function bodywork(color,...rows){
 let last;
 for(const [h,w,rear,front,r] of rows){
  const line=[];
  for(let i=0;i<4;i++){
   const x=(i===0||i===3?1:-1)*(w-r),z=i<2?front-r:rear+r;
   for(let k=0;k<=3;k++){
    const t=i*pi/2+k*pi/6;
    line.push([x+r*cos(t),h,z+r*sin(t)]);
   }
  }
  if(last)for(let i=0;i<16;i++){
   const n=(i+1)%16,dx=line[n][0]-line[i][0],dz=line[n][2]-line[i][2];
   const f=(dz*.17+dx*.065)/(hypot(dx,dz)||1);
   quad(color,last[i],last[n],line[n],line[i],.87-f+(w<last[0][0]?.085:0));
  }
  last=line;
 }
 for(let i=1;i<15;i++)tri(color,last[0],last[i],last[i+1],1.08);
}
function lens(x,y,z,r,c,n=14,aspect=1){
 const pt=t=>[x+r*cos(t),y+r*sin(t)*aspect,z];
 for(let i=0;i<n;i++)tri(c,[x,y,z],pt(tau*i/n),pt(tau*(i+1)/n),i<n/2?1.1:.86);
}
function lettering(value,y,z,pixel,color){
 const font={A:0b010101111101101,0:0b111101101101111,1:0b010110010010111,2:0b111001111100111,3:0b111001111001111,4:0b101101111001001,7:0b111001010010010,9:0b111101111001111};
 for(let i=0;i<value.length;i++){
  const glyph=font[value[i]];
  for(let row=0;row<5;row++)for(let col=0;col<3;col++){
   if(!(glyph&(1<<(14-row*3-col))))continue;
   const X=(i*4+col-value.length*2+.5)*pixel,Y=y+(4-row)*pixel;
   quad(color,[X,Y,z],[X+pixel,Y,z],[X+pixel,Y+pixel,z],[X,Y+pixel,z]);
  }
 }
}
function plate(y,z,commercial,number){
 block(rubber,0,y-.015,z,.591,.185,.04);
 block(commercial?0xffc339:0xfff3dc,0,y,z-.026,.55,.153,.022);
 lettering(number,y+.014,z-.044,.025,0x162332);
}
function mirrors(w,h,z,paint){
 for(const s of [-1,1]){
  rod(rubber,[s*(w-.13),h-.1,z+.08],[s*(w+.13),h+.015,z],.05);
  block(rubber,s*(w+.112),h,z,.266,.141,.175,true);
  block(paint,s*(w+.112),h+.076,z,.27,.083,.188);
  block(0x7194a8,s*(w+.112),h+.018,z-.097,.223,.098,.018);
 }
}
function vents(x,y,z,w,n,step){
 for(let j=0;j<n;j++)block(rubber,x,y+j*step,z,w,.027,.031);
}
function arches(spec,c){
 for(const s of [-1,1])for(const f of [-1,1]){
  if(!spec.need&&f>0)continue;
  const R=spec.r+.084;
  function p(i,r){const a=-.17+i*(pi+.34)/10;return [s*(spec.w-.027),spec.r+r*sin(a),spec.axle*f+r*cos(a)]}
  for(let i=0;i<10;i++){
   quad(c,p(i,R+.04),p(i,R-.036),p(i+1,R-.036),p(i+1,R+.04),.86+.24*sin(i*.34));
   quad(rubber,p(i,R-.036),p(i,R-.15),p(i+1,R-.15),p(i+1,R-.036));
  }
 }
}
function bajaj(spec){
 const c=spec.paint;
 bodywork(rubber,[.16,.62,-1.34,.62,.18],[.31,.77,-1.42,.71,.26]);
 bodywork(c,[.3,.74,-1.37,.737,.22],[.86,.772,-1.38,1.06,.25],[1.03,.748,-1.29,.99,.18]);
 // Canvas canopy, wraparound windscreen and the small rear glass.
 bodywork(0x1a2937,[.98,.76,-1.314,.85,.15],[1.92,.717,-1.265,.57,.19],[2.04,.59,-1.12,.47,.18]);
 bodywork(0x344152,[1.86,.75,-1.32,.71,.19],[1.97,.72,-1.28,.63,.18],[2.063,.585,-1.13,.47,.18]);
 bodywork(0x172431,[1.837,.763,-1.33,.728,.19],[1.885,.767,-1.335,.736,.19]);
 const window=(h,x)=>[x,h,-1.329+(h-1)*.053];
 function pane(c,x,y,H){
  const a=window(y,-x),b=window(y,x),d=window(H,x-.043),e=window(H,-x+.043);
  quad(c,a,b,d,e);
 }
 pane(0x8896a2,.549,1.157,1.769);
 block(rubber,0,1.169,-1.326,1.06,.59,.028);
 block(0x315371,0,1.21,-1.346,.981,.51,.018);
 block(0x52728b,0,1.61,-1.36,.97,.093,.016);
 block(0x112134,0,1.21,-1.36,.97,.106,.014);
 for(const s of [-1,1]){
  block(0x688ba4,s*.338,1.288,-1.376,.025,.32,.009);
  rod(0x375574,[s*.31,1.42,-1.382],[s*.07,1.691,-1.382],.044);
  // Passenger openings, bench, rails and piping.
  block(0x0e1926,s*.76,.47,-.04,.045,.59,1.72);
  for(const section of [[-.999,-.078],[.064,.691]]){
   const [l,r]=section,top=r>0?.476:r;
   quad(0x254766,[s*.768,.948,l],[s*.768,.948,r],[s*.737,1.796,top],[s*.737,1.796,l]);
   quad(0x598096,[s*.752,1.558,l],[s*.752,1.558,top],[s*.742,1.765,top],[s*.742,1.765,l]);
  }
  rod(trim,[s*.772,1.007,.742],[s*.711,1.82,.494],.085);
  block(0xffc233,s*.779,.936,-.089,.048,.052,1.72);
  rod(trim,[s*.113,.303,1.13],[s*.113,.75,.98],.074);
  block(0x503b36,s*.78,.697,-.48,.045,.13,.64);
  block(0x81553e,s*.781,.75,-.77,.053,.38,.13);
  rod(chrome,[s*.771,.42,.02],[s*.729,1.86,.02],.048);
  rod(c,[s*.755,.98,.847],[s*.69,1.86,.548],.078);
  rod(0x8c9a99,[s*.721,1.839,-1.12],[s*.764,1,-1.16],.032);
  block(chrome,s*.78,.4,0,.068,.072,1.4);
  block(trim,s*.724,.227,-.01,.21,.071,1.35);
  block(rubber,s*.528,.45,-1.388,.199,.358,.068);
  block(0xffb229,s*.528,.662,-1.435,.149,.108,.038);
  block(0xd41c26,s*.528,.493,-1.435,.15,.143,.038);
  lens(s*.471,.805,1.08,.09,rubber);lens(s*.471,.805,1.095,.071,0xffb629);
 }
 quad(glass,[-.641,1,.997],[.641,1,.997],[.56,1.817,.633],[-.56,1.817,.633]);
 quad(0x6294ad,[-.56,1.64,.719],[.56,1.64,.719],[.56,1.817,.646],[-.56,1.817,.646]);
 rod(rubber,[-.33,1.04,1.005],[.27,1.43,.812],.036);
 block(c,0,.586,1.164,.294,.109,.62);block(c,0,.519,1.4,.308,.118,.132);
 block(0xffca32,0,1.98,.428,.52,.169,.198);
 for(let k=0;k<3;k++)lens(0,.61,1.086+k*.016,.224-.039*k,[rubber,chrome,0xffefba][k]);
 mirrors(.718,1.215,.788,rubber);
 block(0xffc457,0,.912,-1.367,1.192,.068,.06);
 vents(0,.48,-1.394,.64,6,.056);plate(.273,-1.431,true,'A 301');
 block(trim,0,.183,-1.465,1.412,.094,.094);
 block(chrome,0,.237,-1.512,1.385,.031,.029);
 arches(spec,0xff7b2b);
}
function minibus(spec){
 const c=spec.paint;
 bodywork(rubber,[.15,.92,-2.31,2.34,.18],[.36,.99,-2.324,2.353,.19]);
 bodywork(c,[.34,.968,-2.29,2.27,.15],[1.07,.984,-2.293,2.247,.14],[1.185,.97,-2.26,2.18,.16]);
 bodywork(0xffdf64,[.865,.989,-2.303,2.264,.15],[.997,.993,-2.311,2.254,.15]);
 bodywork(0xfff4dc,[1.11,.978,-2.296,2.238,.16],[1.28,.96,-2.267,2.149,.15]);
 bodywork(glass,[1.277,.943,-2.249,2.135,.147],[2.046,.853,-2.18,1.69,.187]);
 bodywork(0xfff5dc,[2.03,.913,-2.232,1.796,.17],[2.19,.91,-2.217,1.767,.165],[2.253,.802,-2.134,1.647,.13]);
 for(const s of [-1,1]){
  for(const z of [-2.075,-.911,.14,.82,1.98]){
   const front=z>1;
   rod(white,[s*.951,1.229,z],[s*.865,2.078,z-(front?.412:0)],front?.102:.072);
  }
  for(const z of [-1.49,-.389,.48,1.334]){
   const w=z>.9?.75:z>0?.51:.923;
   quad(0x6092a7,[s*.9,1.75,z-w/2],[s*.9,1.75,z+w/2],[s*.873,1.979,z+w/2-.046],[s*.873,1.979,z-w/2]);
  }
  rod(white,[s*.78,1.24,-2.238],[s*.73,2.05,-2.17],.103);
  rod(chrome,[s*.702,2.258,-1.814],[s*.702,2.258,1.34],.064);
  block(rubber,s*.99,.58,-.14,.039,.066,3.96);
  block(chrome,s*.991,1.069,.986,.053,.048,.24);
  block(rubber,s*.809,.43,-2.303,.224,.573,.057);
  for(let j=0;j<3;j++)block([0xff3d29,0xffeddc,0xffa418][j],s*.809,.45+j*.181,-2.345,.179,.156,.023);
  block(chrome,s*.66,.573,2.275,.494,.254,.063);
  block(0xfff5c1,s*.632,.607,2.32,.36,.177,.039);
 }
 block(0x1a2939,-1.004,.33,.19,.056,1.481,1.015);
 block(0x5b4555,-1.038,.537,-.144,.059,.4,.264);
 block(0xa7c1ca,-1.061,.279,.183,.157,.065,1.032);
 rod(chrome,[-1.049,.373,.606],[-1.049,1.794,.606],.046);
 for(let i=0;i<4;i++)block(trim,0,2.255,i*.86-1.59,1.54,.058,.065);
 block(0x678ca7,0,1.839,-2.22,1.43,.16,.054);
 block(0x16283b,0,1.302,-2.283,.086,.74,.047);
 block(0x194558,0,1.51,-2.307,.682,.207,.073);
 lettering('A 07',1.531,-2.351,.032,white);
 block(0xffc934,0,2.232,1.08,.746,.236,.24);
 block(trim,0,2.266,1.208,.62,.116,.04);
 plate(.458,-2.325,true,'A 702');mirrors(.96,1.375,1.76,trim);
 vents(0,.487,2.31,.781,5,.061);arches(spec,trim);
}
function suv(spec){
 const c=spec.paint;
 bodywork(rubber,[.24,.874,-2.398,2.348,.27],[.535,1.043,-2.493,2.479,.261]);
 bodywork(c,[.444,1,-2.462,2.429,.21],[1.071,1.058,-2.435,2.434,.251],[1.294,1.025,-2.375,2.192,.275]);
 bodywork(c,[1.281,1,-2.35,1.86,.197],[1.36,.976,-2.286,1.398,.206]);
 bodywork(0x192e45,[1.311,.984,-2.31,1.384,.18],[2.007,.845,-1.913,.711,.167]);
 bodywork(c,[1.994,.872,-1.979,.741,.175],[2.073,.816,-1.906,.641,.139]);
 for(const s of [-1,1]){
  rod(c,[s*.934,1.287,-2.179],[s*.787,2.021,-1.8],.164);
  rod(c,[s*.947,1.285,1.279],[s*.808,2.018,.651],.093);
  for(const z of [-1.226,-.244])rod(rubber,[s*.999,1.279,z],[s*.873,2.006,z+.064],.092);
  rod(chrome,[s*1.007,1.305,1.217],[s*1.007,1.305,-1.187],.05);
  rod(chrome,[s*1.007,1.305,-1.187],[s*.937,1.638,-1.963],.051);
  rod(trim,[s*.69,2.128,-1.737],[s*.69,2.128,.432],.069);
  for(const z of [-1.624,.314])block(trim,s*.69,2.031,z,.092,.085,.252);
  for(const z of [-1,.024])block(chrome,s*1.064,1.151,z,.057,.061,.286);
  for(const z of [-1.12,-.128,.996]){
   rod(0x968f87,[s*1.027,.534,z],[s*1.069,1.122,z-.062],.016);
   rod(0x968f87,[s*1.069,1.122,z-.062],[s*1.024,1.292,z-.114],.016);
  }
  for(const z of [-.754,.37]){
   quad(0x3c5367,[s*.941,1.564,z-.368],[s*.941,1.564,z+.371],[s*.856,1.976,z+.289],[s*.856,1.976,z-.37]);
  }
  block(rubber,s*1.039,.332,0,.245,.11,2.148);
  block(chrome,s*1.11,.383,0,.086,.057,2.03);
  block(0x701625,s*.711,.982,-2.434,.51,.184,.09);
  rod(0xff302b,[s*.97,1.141,-2.427],[s*.388,1.079,-2.505],.062);
  block(0xff4930,s*.82,1.01,-2.498,.201,.045,.038);
  block(0xc42d32,s*.819,.512,-2.481,.261,.069,.067);
  block(rubber,s*.735,.874,2.423,.542,.244,.088);
  block(0xfff5dc,s*.735,.95,2.477,.49,.078,.041);
  lens(s*.799,.624,2.441,.085,chrome);
 }
 block(0x355873,0,1.756,-2.087,1.45,.157,.072);
 rod(rubber,[-.412,1.416,-2.289],[.265,1.489,-2.252],.049);
 block(c,0,1.988,-2.021,1.792,.108,.46,true);
 block(0xff4021,0,1.991,-2.26,.616,.059,.026);
 block(chrome,0,1.046,-2.454,1.118,.089,.043);
 block(trim,0,.653,-2.462,.903,.315,.061);
 plate(.713,-2.509,false,'A 403');block(0x95acba,0,.286,-2.451,1.21,.146,.11);
 block(rubber,0,.518,2.465,1,.61,.088);vents(0,.575,2.517,.804,5,.098);
 for(let i=0;i<3;i++)block(chrome,0,.681+i*.15,2.544,1,.052,.039);
 mirrors(1.03,1.423,1.007,c);arches(spec,trim);
}
function coupe(spec){
 const c=spec.paint;
 bodywork(rubber,[.099,.948,-2.361,2.432,.213],[.231,1.087,-2.396,2.433,.216]);
 bodywork(c,[.221,1.033,-2.316,2.327,.263],[.62,1.071,-2.35,2.342,.279],[.804,1.018,-2.188,2.168,.304]);
 bodywork(c,[.785,.998,-2.226,2.215,.311],[.917,.864,-1.969,1.222,.255]);
 bodywork(0x18324c,[.896,.856,-1.898,1.185,.223],[1.203,.763,-1.178,.594,.218],[1.365,.671,-.619,.263,.207]);
 bodywork(c,[1.349,.692,-.663,.301,.198],[1.414,.561,-.601,.231,.18]);
 for(const s of [-1,1]){
  const X=s*1.063;
  quad(0x36526c,[s*.81,1.065,-.448],[s*.81,1.065,.716],[s*.699,1.317,.25],[s*.699,1.317,-.422]);
  rod(0xab2623,[s*1.063,.225,.94],[s*1.08,.696,.818],.019);
  // Flared haunches, quarter windows, side scoops and slotted front wings.
  rod(c,[s*.713,.867,-1.951],[s*.602,1.397,-.535],.136);
  rod(c,[s*.764,.874,1.144],[s*.601,1.382,.236],.075);
  rod(rubber,[s*.87,.912,-.55],[s*.675,1.35,-.457],.055);
  rod(c,[s*.92,.781,-1.942],[s*.886,.939,-1.324],.198);
  rod(c,[s*.901,.896,-1.416],[s*.952,.799,-.728],.142);
  block(trim,X,.157,-.048,.135,.094,1.958);
  tri(rubber,[X*1.026,.294,-.842],[X*1.026,.704,-1.068],[X*1.026,.731,-.544]);
  block(chrome,s*1.052,.72,-.37,.052,.032,.206);
  for(let i=0;i<4;i++)block(rubber,s*.846,.875,1.343+i*.068,.209,.032,.034);
  block(trim,s*.753,.311,2.317,.373,.24,.082);
  for(let j=0;j<3;j++)lens(s*.773,.699,2.259+.022*j,.213-j*.039,[c,rubber,0xfff8dc][j],16,.88);
  block(0xf4422b,s*.812,.391,-2.338,.319,.068,.038);
  block(0x0b1725,s*.762,.288,-2.314,.394,.216,.079);
  rod(trim,[s*.517,.853,-1.921],[s*.517,1.494,-1.885],.085);
  rod(trim,[s*.517,1.494,-1.885],[s*.517,1.466,-2.261],.078);
  block(rubber,s*1.119,1.271,-2.126,.048,.254,.527,true);
  block(c,s*1.12,1.494,-2.124,.061,.041,.519);
 }
 block(trim,0,1.381,-2.133,2.26,.073,.347,true);
 block(c,0,1.424,-2.311,2.26,.038,.079);
 block(trim,0,.888,-2.067,1.726,.057,.269,true);
 block(0x101e2b,0,.53,-2.345,1.919,.185,.072);
 block(0xf60e21,0,.642,-2.39,1.908,.052,.019);
 block(0xff7159,0,.671,-2.407,1.851,.016,.018);
 for(let j=-5;j<=5;j++){
  block(rubber,j*.132,.119,-2.347,.04,.151,.182);
  block(trim,j*.097,.955,-1.8,.041,.061,.355);
 }
 for(const x of [-.136,.136]){
  lens(x,.233,-2.447,.111,chrome);lens(x,.233,-2.461,.087,rubber);
 }
 block(trim,0,.241,2.391,1.057,.259,.103);
 plate(.349,-2.39,false,'A 911');mirrors(.994,1.003,.544,c);arches(spec,c);
}
function pickup(spec){
 const c=spec.paint;
 bodywork(trim,[.25,.941,-2.726,2.69,.153],[.517,1.047,-2.71,2.718,.188]);
 bodywork(c,[.481,1.031,-2.652,2.674,.157],[.828,1.061,-2.638,2.647,.169]);
 bodywork(c,[.815,1.041,-.846,2.638,.149],[1.294,1.01,-.837,2.41,.22]);
 bodywork(glass,[1.287,.98,-.768,1.695,.136],[1.971,.851,-.584,1.113,.156]);
 bodywork(c,[1.972,.887,-.676,1.189,.185],[2.083,.811,-.563,1.016,.155]);
 block(rubber,0,.841,-1.742,1.899,.032,1.697);
 block(c,0,.807,-2.605,2.059,.481,.144);
 block(trim,0,1.287,-2.605,2.08,.047,.149);
 for(let i=-5;i<=5;i++)block(0x364452,i*.14,.872,-1.681,.052,.026,1.591);
 for(const s of [-1,1]){
  block(c,s*.981,.807,-1.716,.14,.493,1.803);
  block(trim,s*.977,1.294,-1.719,.172,.055,1.832);
  block(0xc72524,s*.89,.654,-2.675,.222,.516,.099);
  block(white,s*.89,.775,-2.737,.201,.105,.025);
  rod(chrome,[s*.801,1.281,-1.497],[s*.801,1.908,-.919],.086);
  rod(trim,[s*.801,1.908,-.919],[s*.801,1.167,-.919],.081);
  for(const z of [-.678,.312,1.53])rod(c,[s*.97,1.286,z],[s*.837,1.995,z>1?.995:z+.099],.077);
  block(trim,s*1.059,.359,.096,.168,.103,2.277);
  for(const z of [-.474,.498])block(chrome,s*1.043,1.171,z,.053,.05,.236);
  block(white,s*.708,.92,2.58,.476,.213,.173);
 }
 block(trim,0,.54,2.677,1.134,.657,.166);vents(0,.646,2.762,1.012,6,.091);
 rod(chrome,[-.803,1.908,-.92],[.803,1.908,-.92],.086);
 block(chrome,0,1.034,-2.686,1.178,.086,.04);
 plate(.363,-2.743,false,'A 404');mirrors(1,1.409,1.193,c);arches(spec,trim);
}
function rally(spec){
 const c=spec.paint;
 bodywork(rubber,[.117,.93,-2.076,2.069,.185],[.296,1.014,-2.074,2.095,.231]);
 bodywork(c,[.291,.999,-2.036,2.071,.242],[.787,1.018,-1.99,1.958,.255],[1.046,.94,-1.841,1.61,.234]);
 bodywork(0x243b56,[1.048,.924,-1.832,1.126,.208],[1.643,.745,-1.258,.386,.186]);
 bodywork(rubber,[1.615,.772,-1.37,.447,.172],[1.69,.697,-1.298,.318,.129]);
 for(const s of [-1,1]){
  rod(c,[s*.872,1.026,-1.734],[s*.718,1.648,-1.126],.158);
  rod(trim,[s*.938,1.026,-.596],[s*.753,1.64,-.404],.088);
  rod(c,[s*.894,1.026,1.042],[s*.694,1.638,.294],.079);
  block(trim,s*.707,.731,-1.951,.575,.255,.143);
  rod(0xff433a,[s*.371,.803,-2.051],[s*.921,.954,-1.964],.082);
  block(trim,s*.656,1.516,-1.463,.095,.16,.278);
  block(white,s*.692,.781,1.936,.457,.151,.141);
  block(trim,s*.994,.23,.016,.139,.128,1.733);
  block(rubber,s*.966,.956,-.382,.072,.04,.252);
  rod(white,[s*1.021,.309,-.635],[s*1.021,.773,.021],.127);
  lens(s*.674,.257,-2.129,.121,chrome);lens(s*.674,.257,-2.136,.09,rubber);
 }
 block(rubber,0,1.665,-1.464,1.77,.101,.356,true);
 block(0xff3127,0,1.647,-1.649,.619,.054,.04);
 block(trim,0,.316,2.039,1.242,.476,.153);vents(0,.339,2.119,1.1,6,.07);
 block(rubber,0,.771,-1.974,1.23,.085,.143);
 plate(.49,-2.062,false,'A 505');arches(spec,trim);mirrors(.963,1.12,.644,rubber);
}
function skyline(spec){
 const c=spec.paint;
 bodywork(trim,[.138,1.071,-2.364,2.421,.179],[.344,1.082,-2.398,2.4,.189]);
 bodywork(c,[.33,1.059,-2.365,2.42,.171],[.898,1.06,-2.321,2.207,.198],[1.025,.957,-2.294,1.548,.239]);
 bodywork(0x20374f,[1.02,.914,-1.722,1.16,.192],[1.445,.744,-.69,.384,.156]);
 bodywork(c,[1.436,.783,-.753,.409,.172],[1.521,.658,-.667,.294,.177]);
 block(0x142334,0,.581,-2.344,1.973,.382,.12);
 for(const s of [-1,1]){
  rod(c,[s*.89,.983,-1.654],[s*.706,1.465,-.661],.138);
  rod(c,[s*.896,1.027,1.09],[s*.719,1.463,.354],.076);
  rod(trim,[s*.941,1.003,-.548],[s*.741,1.451,-.39],.063);
  block(trim,s*.711,1.008,-2.079,.116,.197,.196);
  block(rubber,s*1.047,.206,0,.156,.12,1.922);
  rod(trim,[s*1.076,.421,.952],[s*1.076,.835,.805],.102);
  block(chrome,s*1.044,.943,-.334,.062,.047,.239);
  for(const X of [.557,.829]){
   const r=X>.7?.145:.116;
   lens(s*X,.758,-2.414,r,0xff211d);lens(s*X,.758,-2.423,r*.649,0x581321);
   lens(s*X,.758,-2.431,r*.287,0xffcc88);
   lens(s*X,.282,-2.443,.113,chrome);lens(s*X,.282,-2.452,.088,rubber);
  }
  rod(white,[s*.803,.699,2.311],[s*.898,.936,2.052],.142);
 }
 block(c,0,1.176,-2.102,2.031,.11,.302,true);
 block(rubber,0,.398,2.371,1.211,.473,.158);
 plate(.52,-2.417,false,'A 606');mirrors(1,1.094,.68,c);arches(spec,c);
}
function wedge(spec){
 const c=spec.paint;
 bodywork(rubber,[.085,1.015,-2.278,2.358,.146],[.228,1.123,-2.368,2.352,.154]);
 bodywork(c,[.228,1.09,-2.261,2.296,.141],[.651,1.102,-2.212,2.09,.242],[.836,.961,-2.182,1.349,.221]);
 bodywork(0x193143,[.822,.905,-1.867,1.458,.162],[1.211,.679,-.771,.239,.159]);
 bodywork(c,[1.203,.729,-.786,.283,.158],[1.27,.635,-.703,.231,.124]);
 block(rubber,0,.357,-2.293,2.051,.334,.087);
 block(0x283644,0,.819,-2.073,1.937,.069,.255);
 for(let i=0;i<6;i++)block(rubber,0,.897+.057*i,-1.692+.162*i,1.237,.053,.119);
 for(let i=-4;i<=4;i++)block(rubber,i*.136,.101,-2.339,.034,.168,.15);
 for(const s of [-1,1]){
  rod(c,[s*.977,.796,-1.833],[s*.67,1.232,-.69],.137);
  rod(c,[s*.849,.85,1.296],[s*.635,1.236,.194],.059);
  const X=s*1.114;
  tri(trim,[X,.318,-1.128],[X,.722,-.594],[X,.588,-1.212]);
  rod(rubber,[X,.229,-.967],[X,.229,.943],.095);
  rod(trim,[X,.224,-.953],[X,.559,.899],.074);
  for(let n=0;n<2;n++){
   const u=s*(.572+n*.214);
   rod(0xff482d,[u,.553,-2.364],[u+s*.136,.625,-2.364],.042);
   rod(0xff482d,[u,.553,-2.364],[u+s*.136,.493,-2.364],.042);
  }
  block(white,s*.792,.581,2.137,.461,.057,.127);
  block(trim,s*.731,.273,2.282,.537,.188,.147);
  lens(s*.646,.31,-2.392,.107,chrome);lens(s*.646,.31,-2.398,.084,rubber);
 }
 plate(.407,-2.348,false,'A 707');mirrors(1.042,.913,.621,trim);arches(spec,c);
}
function f40(spec){
 const c=spec.paint;
 bodywork(rubber,[.08,1.034,-2.26,2.28,.151],[.212,1.084,-2.26,2.28,.152]);
 bodywork(c,[.208,1.051,-2.225,2.237,.146],[.536,1.08,-2.236,2.163,.17],[.773,1.043,-2.197,1.421,.157],[.824,.974,-2.163,.998,.113]);
 bodywork(glass,[.818,.872,-1.84,1.057,.12],[1.208,.699,-.76,.25,.15]);
 bodywork(c,[1.202,.724,-.847,.24,.137],[1.253,.69,-.734,.179,.13]);
 block(rubber,0,.531,-2.234,1.986,.289,.066);
 block(rubber,0,.283,2.202,1.124,.175,.088);
 block(trim,0,.22,-2.252,1.089,.192,.079);
 for(let i=-1;i<=1;i++){lens(i*.14,.329,-2.315,.079,chrome);lens(i*.14,.329,-2.322,.058,rubber)}
 for(let i=0;i<7;i++)block(trim,0,.869+i*.053,-1.757+i*.143,1.401,.039,.053);
 for(const s of [-1,1]){
  const X=s*1.084;
  block(c,s*.971,.731,-2.008,.115,.561,.406,true);
  rod(c,[s*.962,.825,-2.062],[s*.696,1.21,-.752],.15);
  rod(c,[s*.838,.823,1.052],[s*.689,1.216,.23],.081);
  rod(c,[s*.892,.804,-.558],[s*.71,1.21,-.524],.117);
  block(0x151b25,s*1.081,.451,0,.02,.055,4.102);
  tri(rubber,[X,.357,-.941],[X,.647,-.916],[X,.504,-.143]);
  block(white,s*.714,.452,2.176,.488,.144,.09);
  for(let n=0;n<2;n++){
   lens(s*(.591+n*.239),.667,-2.282,.104,rubber);
   lens(s*(.591+n*.239),.667,-2.289,.089,n?0xfd3620:0xff9227);
  }
  for(let k=0;k<3;k++)block(rubber,s*.57,.621,1.8+k*.081,.31,.058,.034);
 }
 block(c,0,1.251,-2.036,2.062,.089,.322,true);
 block(rubber,0,1.258,-2.201,1.917,.043,.037);
 plate(.592,-2.284,false,'A 40');mirrors(.997,.922,.58,c);arches(spec,c);
}
function spider(spec){
 const c=spec.paint;
 bodywork(rubber,[.07,1.011,-2.298,2.312,.21],[.209,1.081,-2.296,2.314,.221]);
 bodywork(c,[.205,1.06,-2.221,2.264,.246],[.499,1.074,-2.269,2.164,.255],[.732,1.024,-2.185,1.411,.279],[.791,.935,-2.111,1.114,.221]);
 bodywork(rubber,[.781,.812,-1.06,1.032,.17],[.83,.796,-.989,1.011,.148]);
 quad(0x337288,[-.848,.81,1.03],[.848,.81,1.03],[.724,1.189,.366],[-.724,1.189,.366]);
 rod(trim,[-.741,1.199,.364],[.741,1.199,.364],.061);
 block(rubber,0,.396,-2.245,1.708,.353,.099);
 for(let k=-4;k<=4;k++)block(trim,k*.183,.103,-2.28,.044,.184,.151);
 for(const s of [-1,1]){
  const x=s*1.081;
  rod(trim,[s*.844,.81,1.041],[s*.725,1.186,.355],.066);
  block(0x17212c,s*.381,.802,-.557,.527,.312,.199,true);
  block(0x3a4c5d,s*.381,1.098,-.568,.322,.148,.168,true);
  rod(c,[s*.446,.873,-1.821],[s*.446,1.138,-.811],.308);
  rod(rubber,[s*.43,1.164,-.738],[s*.43,1.164,-.816],.251);
  rod(c,[s*.98,.789,-1.713],[s*1.002,.663,-.474],.128);
  tri(glass,[x,.243,-.913],[x,.678,-.581],[x,.624,.668]);
  rod(c,[x,.282,-.918],[x,.598,.632],.056);
  lens(s*.683,.498,2.159,.279,trim,16,.53);
  lens(s*.685,.529,2.168,.226,0xd4f6fc,16,.184);
  rod(0xff241d,[s*.128,.698,-2.306],[s*.892,.684,-2.271],.052);
  rod(0xff241d,[s*.892,.684,-2.271],[s*.781,.601,-2.28],.052);
  lens(s*.391,.532,-2.311,.116,chrome);lens(s*.391,.532,-2.318,.094,rubber);
 }
 block(c,0,.768,-2.07,1.953,.059,.283,true);
 plate(.257,-2.333,false,'A 720');mirrors(1.04,.905,.764,trim);arches(spec,c);
}
function tyre(model){
 const spec=cars[model],r=spec.r,n=24,width=[.166,.223,.268,.274,.242,.294,.306,.284,.307,.312][model];
 const pt=(i,h,x)=>[x,sin(i*tau/n)*h*r,cos(i*tau/n)*h*r];
 const rim=[.568,.61,.658,.594,.708,.744,.796,.651,.791,.772][model];
 for(let i=0;i<n;i++){
  const band=(color,h,x,H,X,k=1)=>quad(color,pt(i,h,x),pt(i+1,h,x),pt(i+1,H,X),pt(i,H,X),k);
  band(0x192031,1,width*.36,1,-width*.4,i%2?.8:1);
  band(0x242a38,1,width*.36,.91,width*.5,.9+.26*sin(i*tau/n));
  band(0x161c27,.91,width*.5,rim,width*.5);
  band(chrome,rim,width*.503,rim-.049,width*.503,.78+.25*sin(i*tau/n));
  tri(0x162130,pt(i,rim,width*.5),pt(i+1,rim,width*.5),[width*.5,0,0]);
  tri(rubber,pt(i,1,-width*.4),pt(i+1,1,-width*.4),[-width*.4,0,0]);
  if(!simple){
   for(const dir of [-1,1])quad(0x0b1221,pt(i,1.007,width*.35*dir),pt(i+.35,1.007,0),pt(i+.46,1.007,0),pt(i+.11,1.007,width*.35*dir));
   band(0x58677a,rim-.15,width*.512,rim-.089,width*.512,.68+.23*sin(i));
  }
  if(i%2===0)quad(0x414759,pt(i,1.006,width*.32),pt(i+.21,1.006,-width*.4),pt(i+.36,1.006,-width*.4),pt(i+.15,1.006,width*.32));
 }
 const spokes=[6,6,8,6,8,10,5,5,10,10][model];
 for(let i=0;i<spokes;i++){
  const t=i*n/spokes,x=width*.53;
  quad(model===9?0xffbb56:chrome,pt(t-.8,.1,x),pt(t-.42,rim,x),pt(t+.29,rim,x),pt(t+.75,.1,x),i%2?.8:1);
  tri(trim,pt(t,.158,x+.006),pt(t+.29,rim,x+.006),pt(t+.05,rim,x+.006));
 }
 for(let i=0;i<12;i++)tri(model===9?0xe1392b:0x8f9faf,pt(i*2,.199,width*.56),pt(i*2+2,.199,width*.56),[width*.56,0,0]);
}
function playerMesh(v,model,preview=false){
 const spec=cars[model],sides=[-1,1];
 if(!bodies[model]){
  bodies[model]=bake(()=>[bajaj,minibus,suv,pickup,rally,skyline,wedge,f40,spider,coupe][model](spec));
  tyres[model]=bake(()=>tyre(model));
 }
 const moving=!preview&&!parked,roll=moving?-turn*Math.min(.039,abs(v.v)*.0022):0;
 const steer=moving?turn*.38:0,load=moving&&held('down');
 const floor=preview?0:ground(v.x,v.z);
 origin(v.x,floor,v.z,v.a);
 if(preview||!prefs.shadows){
  disk(0x424558,.25,.056,-.25,spec.w*1.19,spec.l*1.11,22);
  disk(0x2b3441,0,.059,-.021,spec.w*1.06,spec.l,22);
 }
 const kick=preview?0:(v.kick||0)*sin(clock*38);
 origin(v.x,v.y+abs(kick)*.184,v.z,v.a,1,(v.pitch||0)+kick*.074,roll+kick*.091);
 place(bodies[model],0,0,0,1,0,0,v.dent);
 if(v.dent)scuffs(v,spec.w,spec.l);
 if(load)for(const s of sides){
  block(0xff653e,[.528,.809,.786,.891,.7,.748,.753,.69,.694,.764][model]*s,[.489,.456,1.045,.934,.849,.749,.56,.708,.701,.611][model],-spec.l-.032,model<2?.144:.356,.097,.038);
 }
 if(moving&&boost)for(const s of sides){
  const x=s*[.42,.66,.72,.825,.673,.763,.646,.17,.391,.136][model];
  tri(0x52e4ff,[x-.107,.298,-spec.l-.1],[x+.107,.298,-spec.l-.1],[x,.228,-spec.l-.55-rnd()*.6]);
 }
 origin(v.x,v.y,v.z,v.a,1,v.pitch||0);
 for(const f of sides){
  const front=f>0,solo=front&&!model,track=[.725,.912,.984,.977,.932,.986,1.046,.975,.986,1][model];
  for(const s of sides)place(tyres[model],solo?0:s*track,spec.r,f*spec.axle,s,front?steer:0,v.spin||0);
 }
 origin();
}
function walker(p,step,color,main){
 const r=main?.22:.11;
 origin(p.x,0,p.z,p.a);
 if(!prefs.shadows)disk(0x494353,0,ground(p.x,p.z)+.041,0,.45,.31,8);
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
 if(!parked&&cam<2)vehicle(hero,cars[carIndex].paint,carIndex,true);
 if(parked&&cam<2)walker(hero,sin(clock*10)*Math.min(1,abs(hero.v)/2),0x25c5b1,true);
 for(const v of traffic)if(!v.hidden&&hypot(v.x-hero.x,v.z-hero.z)<(simple?45:112))vehicle(v,v.color,0,false);
 if(!simple) for(let i=0;i<40;i++){
  const a=i%2?1:-1,X=windowX+(i%5)-2,Z=windowZ+Math.floor(i/5)-4;
  if(X<-N||X>=N||Z<-N||Z>=N)continue;
  const x=X*SP+12.39,z=sin(clock*.087+(X*31+Z*47))*(SP*.294)+(Z+.5)*SP;
  if(hypot(hero.x-x,hero.z-z)<54)walker({x,z,a:a>0?0:pi,y:.17},sin(clock*6+i),[0xf55d42,0xffdd7e,0x307ea9][i%3],false);
 }
 for(const c of pickups){
  if(c.gone||hypot(hero.x-c.x,hero.z-c.z)>(simple?46:84))continue;
  origin(c.x,1.16+sin(clock*3+c.z)*.16,c.z,clock*2.25+c.x);
  ring(0xffb313,0,0,0,.76,.19,12);ring(0xfff5ad,0,0,.01,.705,.056,12);
  quad(0xffde4b,[0,.476,0],[.306,0,0],[0,-.476,0],[-.306,0,0]);
 }
 origin();
 if(marker&&mode>=4){
  const {x,z}=marker,park=mode===7,c=holdTime>0?0x62ffe0:0xffcf53;
  origin(x,0,z,marker.a||0);
  if(park){
   for(const s of [-1,1]){
    flat(c,s*2.32,.088,0,.18,9.6);flat(c,0,.088,s*4.8,4.81,.18);
    block(c,s*2.45,.08,4.8,.167,.992,.167);
   }
   for(let i=-2;i<=2;i++)flat(white,0,.09,i*1.83,.11,.84);
  }else if(mode===8){
   for(const k of [-1,1]){
    const u=2.86*k;
    block(trim,u,.04,0,.855,.132,.855);
    pillar(0xff6336,u,.17,0,.359,.44,.234,9);
    pillar(white,u,.61,0,.234,.289,.144,9);
    pillar(0xff6336,u,.899,0,.144,.4,.037,9);
    block(c,u,.1,0,.12,2.66,.12);
   }
   for(let i=-2;i<=2;i++)flat(c,i*1.04,.059,0,.776,.301);
  }else if(mode===4||mode===9){
   for(let i=0;i<24;i++){
    const pt=(j,r)=>[cos(j*pi/12)*r,.085,sin(j*pi/12)*r];
    quad(c,pt(i,4.85),pt(i+1,4.85),pt(i+1,4.51),pt(i,4.51));
   }
   if(mode===9){
    block(0xdb9247,0,.971,0,1.28,1.16,1.27,true);
    block(white,0,.969,0,.24,1.17,1.28);
    block(0x8f613a,0,1.46,-.66,.62,.4,.043);
   }else{
   block(trim,-5.5,0,0,.129,3.8,.129);block(0x176887,-5.5,2.44,0,1.623,1.439,.178);
   block(white,-5.5,2.786,-.11,1.21,.714,.098);block(glass,-5.5,3.05,-.17,1.05,.382,.046);
   for(const s of [-1,1])block(rubber,-5.5+s*.39,2.646,-.136,.207,.272,.146);
   }
  }
  const Y=4.43+sin(clock*3)*.26;
  for(let i=0;i<4;i++){
   const p=j=>[cos(j*pi/2)*1.07,Y,sin(j*pi/2)*1.07];
   tri(c,p(i),p(i+1),[0,Y-1.096,0],1-i*.085);
  }
  origin();
 }
 if(marker&&(mode===1||mode===2)){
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
 for(const p of particles)if(p.y>.01){
  const k=p.size||.102;
  if(p.leaf){
   const angle=p.x+clock*8,dx=cos(angle)*k,dz=sin(angle)*k;
   tri(p.c,[p.x-dx,p.y,p.z-dz],[p.x+dx,p.y+k*.52,p.z+dz],[p.x+dz*.4,p.y-k*.31,p.z-dx*.4]);
  }else block(p.c,p.x,p.y,p.z,k,k*.72,k*1.46);
 }
 for(const p of trails){
  origin(p.x,ground(p.x,p.z)+.052,p.z,p.a);
  for(const s of [-1,1])flat(0x38384b,s*.91,0,0,.18,1.13);
 }
 origin();
}

const modes=['free','courier','race','hunt','shuttle','skid','stunt','parking','slalom','cargo'];
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),lane=x=>Math.round(x/SP)*SP;
// The kerb changes ride height only. Props inside a block are the colliders.
function ground(x,z){
 return .19*clamp((Math.min(abs(x-lane(x)),abs(z-lane(z)))-R+.32)/.74,0,1);
}
function obstacle(x,z,foot,a=hero.a,height=0,cameraRay=false){
 const spec=cars[carIndex],w=foot?.32:spec.w,l=foot?.32:spec.l;
 const s=sin(a),c=cos(a),S=abs(s),C=abs(c),rx=foot?w:C*w+S*l,rz=foot?l:S*w+C*l;
 if(!cameraRay&&(abs(x)+rx>edge||abs(z)+rz>edge))return rail;
 if(abs(x-lane(x))<R-rx||abs(z-lane(z))<R-rz)return false;
 const cell=cells.get(tileID(Math.floor(x/SP),Math.floor(z/SP)));
 if(!cell)return false;
 for(const b of cell){
  if(b.coast)continue;
  const dx=b.x-x,dz=b.z-z;
  if((cameraRay&&height>b.h)||abs(dx)>=rx+b.w||abs(dz)>=rz+b.d)continue;
  if(b.round){
   const X=Math.max(0,abs(dx*c-dz*s)-w),Z=Math.max(0,abs(dx*s+dz*c)-l);
   if(X*X+Z*Z<b.w*b.w)return b;
  }else if(foot||abs(dx*c-dz*s)<w+C*b.w+S*b.d&&abs(dx*s+dz*c)<l+S*b.w+C*b.d)return b;
 }
 return false;
}
const rail={boundary:true},propMotion=[];
let impactFlash=0,cargoHealth=100;
function blocked(x,z,foot,a=hero.a,height=0,cameraRay=false){
 return !!obstacle(x,z,foot,a,height,cameraRay);
}
function dentAt(v,w,l,dx,dz,strength){
 const c=cos(v.a),s=sin(v.a),lx=dx*c-dz*s,lz=dx*s+dz*c;
 const end=abs(lz)>=abs(lx);
 v.dent={x:end?lx*w*.93:Math.sign(lx)*w,z:end?Math.sign(lz)*l:lz*l*.94,dx:lx,dz:lz,end,strength};
 v.kick=strength;
}
function scuffs(v,w,l){
 const d=v.dent,dx=d.end?1:0,dz=d.end?0:1;
 const x=d.end?d.x:Math.sign(d.x)*(w+.015),z=d.end?Math.sign(d.z)*(l+.012):d.z;
 for(let i=-2;i<=2;i++){
  const b=i*.059,r=(.32+.17*cos(i*4))*d.strength,Y=.49+i*.041;
  rod(i%2?0x182535:0x98a2ac,[x+dx*(b-r),Y-.06,z+dz*(b-r)],[x+dx*(b+r),Y+.036,z+dz*(b+r)],.024);
 }
}
// Update just the struck mesh, then restore its original vertices.
function shakeProp(b,dx,dz,strength){
 const key=tileID(Math.floor(b.x/SP),Math.floor(b.z/SP)),part=cache.get(key);
 if(!part||propMotion.some(p=>p.b===b)||propMotion.length>=5)return;
 const mesh=bake(()=>b.palm?palm(b.x,b.z,b.h):lamp(b.x,b.z,b.post));
 propMotion.push({key,part,b,dx,dz,strength,age:0,mesh,work:new Float32Array(mesh)});
}
function settleProps(dt){
 for(let i=propMotion.length-1;i>=0;i--){
  const p=propMotion[i],{b,mesh,part,work}=p;
  if(cache.get(p.key)!==part){propMotion.splice(i,1);continue}
  p.age+=dt;
  const end=p.age>=1.46,amp=end?0:sin(p.age*(b.palm?13:23))*Math.exp(-p.age*2.91)*p.strength*(b.palm?1.61:.61);
  for(let k=0;k<mesh.length;k+=6){
   const shift=amp*(mesh[k+1]/b.h)**2;
   work[k]=mesh[k]+p.dx*shift;work[k+2]=mesh[k+2]+p.dz*shift;
  }
  if(gl){gl.bindBuffer(gl.ARRAY_BUFFER,part.obj);gl.bufferSubData(gl.ARRAY_BUFFER,b.start*4,work)}
  else part.data.set(work,b.start);
  if(end)propMotion.splice(i,1);
 }
}
function collide(b,dx,dz,speed){
 const spec=cars[carIndex],scale=clamp(speed/27,.17,1),r=hypot(dx,dz)||1;
 dx/=r;dz/=r;
 const kind=b.palm?'palm':b.vertical!==undefined?'car':b.post?'post':'stone';
 const facing=abs(sin(hero.a)*dx+cos(hero.a)*dz),reach=spec.w+(spec.l-spec.w)*facing;
 const x=hero.x+dx*reach,z=hero.z+dz*reach;
 dentAt(hero,spec.w,spec.l,dx,dz,scale);
 shake=.1+.235*scale;impactFlash=.11+.21*scale;hitCD=.44;
 if(mode===9)cargoHealth=Math.max(0,cargoHealth-Math.round(6+scale*31));
 crashSound(scale,kind);
 if(b.palm||b.post)shakeProp(b,dx,dz,scale);
 const leaf=b.palm;
 const colors=leaf?[0xacdb50,0x458752,0x9c7246]:kind==='stone'?[0xcbad94,0xdacbbb,0x9e8d7a]:[0xffd24d,0xff7023,0xfff4cd];
 for(let i=0;i<14+scale*22&&particles.length<86;i++){
  const top=leaf&&i%2===0;
  particles.push({x:top?b.x:x,z:top?b.z:z,y:top?b.h*.88:.42+hero.y,
   u:(rnd()-.5)*9-dx*2,w:(rnd()-.5)*9-dz*2,v:top?rnd():1+rnd()*7,
   life:top?1.45:.38+rnd()*.39,c:chooser(colors),leaf:top,size:top?.388:.042+rnd()*.095});
 }
}
// Four-axis separating test for oriented vehicle footprints.
function touchesCar(o,h,spec){
 const dx=o.x-h.x,dz=o.z-h.z,c=cos(h.a),s=sin(h.a),C=cos(o.a),S=sin(o.a);
 const a=abs(c*C+s*S),b=abs(s*C-c*S);
 const u=dx*c-dz*s,v=dx*s+dz*c,U=dx*C-dz*S,V=dx*S+dz*C;
 const p=spec.w+a+2*b-abs(u),q=spec.l+b+2*a-abs(v);
 const r=1+spec.w*a+spec.l*b-abs(U),t=2+spec.l*a+spec.w*b-abs(V);
 const depth=Math.min(p,q,r,t);
 if(depth<=0)return false;
 // Minimum separation along the shallowest axis, from driver to traffic.
 const dir=(depth===p?u:depth===q?v:depth===r?U:V)<0?-1:1;
 const nx=depth===p?c:depth===q?s:depth===r?C:S;
 const nz=depth===p?-s:depth===q?c:depth===r?-S:C;
 return {dx:dir*nx,dz:dir*nz,depth:depth+.001};
}
function hop(p,prev){
 let list=[{x:p.x,z:p.z+SP,a:0},{x:p.x+SP,z:p.z,a:pi/2},{x:p.x,z:p.z-SP,a:pi},{x:p.x-SP,z:p.z,a:-pi/2}];
 list=list.filter(g=>Math.max(abs(g.x),abs(g.z))<=L&&(!prev||dist(g,prev)>1));
 return chooser(list);
}
function nextStop(){
 const points=[];
 for(let i=Math.max(-N,windowX-5);i<=Math.min(N,windowX+5);i++)for(let j=Math.max(-N,windowZ-5);j<=Math.min(N,windowZ+5);j++){
  let g={x:i*SP,z:j*SP};
  if(dist(g,hero)>=115&&dist(g,hero)<=340)points.push(g);
 }
 return chooser(points);
}
function collectables(){
 const pool=[];
 function coin(x,z){const key=x*(2*edge+1)+z;if(!consumed.has(key))pool.push({x,z,key,gone:false})}
 for(let i=Math.max(-N,windowX-4);i<=Math.min(N,windowX+4);i++)
 for(let j=Math.max(-N,windowZ-4);j<=Math.min(N,windowZ+4);j++){
  if(j<N)coin(i*SP-3,(j+.5)*SP);
  if(i<N)coin((i+.5)*SP,j*SP+3);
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
  const sign=i%2?-1:1,street=(i>>1)%7-3;
  const pos=(i*97+67)%223,vertical=i<14;
  cars.push({x:0,z:0,street,pos,hidden:true,
   y:0,a:vertical?(sign>0?0:pi):sign*pi/2,vertical,sign,speed:5+rnd()*6,
   color:chooser([0xfef5d9,0x378ebc,0xffbb24,0xe88061,0x875ea2,0x58c7a4])});
 }
 return cars;
}
const districts=[['beach',-N,-N],['city',0,0],['village',34,-17],['park',-37,26],['market',-17,-N+4],['pier',9,N-6],['runway',N-4,8],['rice',-76,68],['trackside',62,54]];
let districtIndex=0;
function startRun(){
 if(radio)radio.currentTime=0;
 station=chosen;carIndex=chosen;priorMode=mode;clock=0;elapsed=0;round=1;lapStart=0;score=0;streak=0;chain=0;drift=0;boost=false;turn=0;
 side=0;camHeading=0;orbit=0;shake=0;notice='';notifyAt=0;delTime=0;hitCD=0;delivered=0;runCoins=0;stage=0;night=0;
 impactFlash=0;cargoHealth=100;propMotion.length=0;
 holdTime=0;driftBank=0;consumed.clear();regionReset=true;targets=[];
 baseX=districts[districtIndex][1]*SP;baseZ=districts[districtIndex][2]*SP;
 trails=[];particles=[];parked=null;traffic=fillTraffic();pickups=[];
 hero={x:baseX-3,y:0,z:baseZ+16,a:0,v:0,vy:0,pitch:0,fuel:1};
 route=[{x:baseX,z:baseZ+SP,a:0}];
 for(let i=1;i<8;i++)route.push(hop(route[i-1],i===1?{x:baseX,z:baseZ}:route[i-2]));
 marker=null;
 if(mode===1)marker={x:baseX-3,z:baseZ+SP};
 if(mode===2)marker=route[0];
 if(mode===4){
  const dir=baseX>0?-1:1;
  targets=[[0,1],[0,3],[2,3],[3,3],[3,2],[2,1]].map(([x,z])=>({x:baseX+x*SP*dir-3,z:baseZ+z*SP}));
 }
 if(mode===6)targets=[0,2,4].map(n=>({x:baseX-3,z:baseZ+(n+.5)*SP+11}));
 if(mode===7){
  const dir=baseX>0?-1:1;
  targets=[{x:baseX-3,z:baseZ+56,a:0},{x:baseX+dir*SP*.5,z:baseZ+SP+3*dir,a:pi*.5},
   {x:baseX+dir*SP-3,z:baseZ+1.76*SP,a:0}];
 }
 if(mode===8)targets=Array.from({length:10},(_,i)=>({x:baseX+(i%2?3.6:-3.6),z:baseZ+44+i*35}));
 if(mode===9){
  const d=baseX>0?-1:1;
  targets=[[0,2],[3,2],[3,5],[1,5],[1,3]].map(([x,z])=>({x:baseX+x*SP*d-3,z:baseZ+z*SP}));
 }
 if(targets.length)marker=targets[0];
 save();go();
}
function rewardRound(bonus,count=1){
 round+=count;stage=0;holdTime=0;hero.fuel=1;
 addXP(bonus);save();chime(525,1320,.28);
 toast(t('roundName')+' '+round+'  ·  +'+bonus+' XP',2);
}
function nextTargets(last){
 if(mode===6||mode===8){
  // At the coast return along the next street, facing the opposite direction.
  let dir=last.a?-1:1,z=last.z,road=lane(last.x);
  const gap=mode===6?2*SP:[43,35,40,38][round%4];
  return targets.map((_,i)=>{
   if(abs(z+dir*gap)>L-SP){dir=-dir;road=road===baseX?otherX():baseX}
   z+=dir*gap;
   return {x:road+(mode===6?-3:i%2?3.6:-3.6),z,a:dir===1?0:pi};
  });
 }
 let p={x:lane(last.x),z:lane(last.z)},prev={x:lane(targets[0].x),z:lane(targets[0].z)};
 return targets.map((_,i)=>{
  const next=hop(p,prev);prev=p;p=next;
  if(mode!==7)return {x:p.x-3,z:p.z};
  return (round+i)%2?{x:p.x+3,z:p.z+(p.z>0?-20:20),a:0}:
   {x:p.x+(p.x>0?-24:24),z:p.z+3,a:pi/2};
 });
}
function awardStop(){
 const previous=marker;stage++;holdTime=0;
 addXP(mode===6?60:80);burst(previous,0x78fff0,16);chime(460,1020);hero.fuel=1;
 if(stage>=targets.length){
  rewardRound(200);targets=nextTargets(previous);marker=targets[0];
  if(mode===9)cargoHealth=100;
  return;
 }
 marker=targets[stage];toast(t(modes[mode])+'  '+((round-1)*targets.length+stage)+'  ✓');
}
function extraMissions(dt){
 if(mode===5){
  if(driftBank>=180){const sets=Math.floor(driftBank/180);driftBank%=180;rewardRound(sets*280,sets)}
  return;
 }
 if(mode===9&&cargoHealth<=0){cargoHealth=100;holdTime=0;toast(t('broken'));chime(193,76);return}
 if(!marker||parked){holdTime=0;return}
 if(mode===8){
  if(abs(hero.z-marker.z)<1.79&&abs(hero.x-marker.x)<2.28&&cos(hero.a-(marker.a||0))*hero.v>2)awardStop();
  return;
 }
 if(mode===9){
  if(dist(hero,marker)<5.6&&abs(hero.v)<.75&&hero.y<.3){
   holdTime+=dt;
   if(holdTime>=1)awardStop();
  }else holdTime=0;
  return;
 }
 if(mode===6){
  if(hero.y>1.4&&hero.vy>1&&dist(hero,marker)<9&&cos(hero.a-(marker.a||0))*hero.v>10)awardStop();
  return;
 }
 const bay=mode===7,dx=hero.x-marker.x,dz=hero.z-marker.z;
 const angle=marker.a||0,c=cos(angle),s=sin(angle),spec=cars[carIndex];
 const localX=abs(dx*c-dz*s),localZ=abs(dx*s+dz*c),rotation=abs(sin(hero.a-angle));
 const aligned=!bay||(rotation<.22&&localX+spec.w+spec.l*rotation<2.32&&localZ+spec.l+spec.w*rotation<4.8);
 const near=dist(hero,marker)<(bay?5:4.8);
 if(!near||!aligned||abs(hero.v)>.55||hero.y>.24){holdTime=0;return}
 holdTime+=dt;
 if(holdTime>=(bay?2:1.5))awardStop();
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
  hero.v=0;parked=hero;hero={...parked,...p,y:ground(p.x,p.z),vy:0,pitch:0,dent:null,kick:0};
 }
 turn=side=0;boost=false;labels();chime(290,190);
}
function rescue(){
 const p=parked||hero;
 const x=clamp(lane(p.x),-L,L),z=clamp(lane(p.z),-L,L);
 const a=marker&&dist({x,z},marker)>5?Math.atan2(marker.x-x,marker.z-z):p.a;
 hero={...p,x,z,v:0,y:0,vy:0,pitch:0,dent:null,kick:0,a:Math.round(a/(pi/2))*pi/2};
 parked=null;turn=orbit=side=0;camHeading=hero.a;hitCD=1;boost=false;labels();
}
function missions(dt){
 chain=Math.max(0,chain-dt);
 if(mode===1&&stage)delTime+=dt;
 for(const c of pickups){
  if(c.gone||dist(c,hero)>(parked?1.7:2.86))continue;
  c.gone=true;consumed.add(c.key);runCoins++;streak=chain?Math.min(5,streak+1):1;chain=5;
  chime(480+50*streak,920+120*streak);burst(c,0xffdf51,12);
  toast(t('coins')+'  +'+(streak*25)+(streak>1?'   ×'+streak:''),1.45);
  addXP(streak*25);hero.fuel=Math.min(1,hero.fuel+.25);
  if(consumed.size>=(mode===3?36:2*(N*2+1)*2*N)){
   consumed.clear();consumed.add(c.key);pickups=collectables();
  }
  if(mode===3&&runCoins%12===0)rewardRound(225);
  if(mode===3)marker=nearest();
 }
 if(mode===3&&Math.floor(clock*3)!==Math.floor((clock-dt)*3))marker=nearest();
 if(mode>=4){extraMissions(dt);return}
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
   stage++;toast(t('gate')+'  '+((round-1)*8+stage)+'   +55 XP');chime(440,880);
   addXP(55);hero.fuel=Math.min(1,hero.fuel+.33);
   if(stage===route.length){
    const record=Math.max(1,Math.round((elapsed-lapStart)*100)),last=route[7];
    best=best?Math.min(best,record):record;lapStart=elapsed;
    route=[hop(last,route[6])];
    for(let i=1;i<8;i++)route.push(hop(route[i-1],i===1?last:route[i-2]));
    rewardRound(250);
   }
   marker=route[stage];
  }
 }
}
function step(dt){
 loadDistrict();
 clock+=dt;elapsed+=dt;night=prefs.time?prefs.time-1:clamp((.14-.14*cos(clock*.029))*3.53,0,1);
 const h=hero,foot=!!parked,v=abs(h.v),spec=cars[carIndex],throttle=held('up')?1:held('down')?-1:0;
 const steer=Number(held('right'))-Number(held('left')),slide=!foot&&held('drift')&&v>6;
 turn=towards(turn,steer,dt*(foot?10:6.6));hitCD=Math.max(0,hitCD-dt);
 boost=!foot&&held('turbo')&&throttle>0&&h.fuel>0&&h.v>1;
 const top=foot?(held('turbo')?9:4.7):spec.max*(boost?(carIndex>=5?1.22:1.38):1);
 if(boost)h.fuel=Math.max(0,h.fuel-dt*.305);
 else if(!held('turbo'))h.fuel=Math.min(1,h.fuel+dt*(slide?.24:.072));
 if(!foot&&held('up')&&held('down'))h.v=towards(h.v,0,dt*24);
 else if(!throttle)h.v=towards(h.v,0,dt*(foot?26:4.3+v*.126));
 else h.v=towards(h.v,throttle>0?top:-(foot?3.6:10),dt*(throttle*h.v<0?25:boost?spec.accel*1.66:foot?19:spec.accel));
 const grip=slide?2:spec.grip;
 const yaw=turn*(foot?2.95:(slide?2.65:1.93)*spec.steer*(prefs.steer/100)*Math.min(1,v/4)/(1+v*.013))*(h.v<0&&!foot?-1:1)*dt;
 const heading=circle(h.a+yaw);
 if(foot||!yaw||!blocked(h.x,h.z,false,heading,h.y))h.a=heading;
 if(!foot)h.spin=circle((h.spin||0)+h.v*dt/spec.r);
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
   if(drift>8){const bonus=Math.floor(drift);driftBank+=bonus;toast('Drift   +'+bonus);addXP(bonus)}
   drift=0;
  }
 }else if(held('drift')&&h.y<ground(h.x,h.z)+.02&&h.vy<=0)h.vy=5.2;
 const nx=h.x+(sin(h.a)*h.v+cos(h.a)*side)*dt,nz=h.z+(cos(h.a)*h.v-sin(h.a)*side)*dt;
 const X=obstacle(nx,h.z,foot,h.a,h.y);
 if(!X)h.x=nx;
 const Z=obstacle(h.x,nz,foot,h.a,h.y);
 if(!Z)h.z=nz;
 if(X||Z){
  const impact=Math.max(X?abs(nx-h.x)/dt:0,Z?abs(nz-h.z)/dt:0)||0;
  if(!foot&&impact>1.65&&hitCD<=0){
   const obj=X||Z;
   const dx=X?Math.sign(nx-h.x):0,dz=Z?Math.sign(nz-h.z):0;
   collide(obj,dx,dz,impact);
  }
  if(impact>v*.77){
   h.v*=-.239;
   if(!foot&&throttle){
    const escape=circle(h.a+turn*throttle*dt*1.58);
    if(!blocked(h.x,h.z,false,escape,h.y))h.a=escape;
   }
  }
  else h.v*=Math.exp(-dt*1.88);
  side=0;
 }
 let rampY=0;
 for(const [x,z,dir] of ramps){
  const dz=(h.z-z)*dir;
  if(abs(h.x-x)<2.39&&dz>=-5&&dz<5){rampY=.075+(dz+5)*.159;h.rampDir=dir}
 }
 if(rampY>0&&h.y<=rampY+.18&&h.vy<=0){h.y=rampY;h.pitch=.144;h.vy=0}
 else{
  if(h.pitch>.1&&!rampY&&h.y>1.4&&!foot&&cos(h.a)*h.v*(h.rampDir||1)>10&&h.vy===0){
   h.vy=Math.min(9,v*.246,mode===6?690/Math.max(v,1):9);toast(t('air')+'   +45');addXP(45);chime(260,490);
  }
  h.y+=h.vy*dt;h.vy-=14*dt;
  h.pitch=towards(h.pitch,clamp(h.vy*.016,-.19,.125),dt*.64);
  const floor=ground(h.x,h.z);
  if(h.y<=floor){h.y=floor;h.vy=0;h.pitch=0}
 }
 settleProps(dt);impactFlash=Math.max(0,impactFlash-dt);
 h.kick=towards(h.kick||0,0,dt*1.96);
 for(const o of traffic){
  const ref=o.vertical?windowX:windowZ,road=ref+((o.street-ref+2+700)%7)-2;
  const at=o.vertical?h.z:h.x;
  o.brake=Math.max(0,(o.brake||0)-dt);
  const cruise=o.speed*clamp(1-o.brake,.025,1);
  o.pos+=cruise*o.sign*dt;
  const along=o.pos+Math.round((at-o.pos)/260)*260;
  const lanePos=road*SP+(o.vertical?-1:1)*8.31*o.sign;
  o.kick=towards(o.kick||0,0,dt*1.57);
  o.spin=circle((o.spin||0)+cruise*dt/.33);
  o.yaw=clamp(((o.yaw||0)+(o.turnRate||0)*dt)*Math.exp(-dt*1.64),-1.13,1.13);
  o.turnRate=(o.turnRate||0)*Math.exp(-dt*3.15);
  o.a=(o.vertical?(o.sign>0?0:pi):o.sign*pi/2)+o.yaw;
  o.slide=clamp(((o.slide||0)+(o.shove||0)*dt)*Math.exp(-dt*.83),-4.7,4.7);
  o.shove=(o.shove||0)*Math.exp(-dt*2.73);
  const offset=clamp(lanePos+o.slide,road*SP-R+2.22,road*SP+R-2.22);
  o.x=o.vertical?offset:along;o.z=o.vertical?along:offset;
  o.hidden=abs(road)>N||abs(along)>L+5;
  if(o.hidden||h.y>=1.4||dist(h,o)>8.5){o.contact=false;continue}
  if(foot){if(hitCD<=0&&dist(o,h)<1.8){h.v*=.3;hitCD=.85;o.brake=1.13}continue}
  const hit=touchesCar(o,h,spec);
  if(!hit)continue;
  const {dx, dz, depth}=hit,axis=o.vertical?dz:dx;
  const front=dx*sin(h.a)+dz*cos(h.a),across=dx*cos(h.a)-dz*sin(h.a);
  const normal=h.v*front+side*across,relative=normal-axis*o.sign*cruise;
  // Resolve contact every physics step, even while damage feedback is cooling down.
  const x=h.x-dx*depth,z=h.z-dz*depth;
  if(abs(axis)>.7){
   const shift=depth/axis;
   o.pos+=shift;if(o.vertical)o.z+=shift;else o.x+=shift;
  }else if(!blocked(x,z,false,h.a,h.y)){h.x=x;h.z=z}
  else{
   const shift=depth/(o.vertical?dx:dz);
   o.slide+=shift;if(o.vertical)o.x+=shift;else o.z+=shift;
  }
  const strike=!o.contact&&relative>=.6;
  if(strike){
   o.contact=true;
   const power=clamp(relative/24,.22,1),cross=dx*cos(o.a)-dz*sin(o.a);
   const sign=abs(cross)>.07?Math.sign(cross):o.sign;
   o.brake=1+power*1.11;o.shove=sign*(o.vertical?o.sign:-o.sign)*power*17;
   o.turnRate=sign*power*6.2;
   dentAt(o,1,2,-dx,-dz,power);
   if(hitCD<=0)collide(o,dx,dz,relative);
  }
  // Match the braking car's velocity along the normal, retaining tangential motion.
  const direction=axis*o.sign;
  if(direction<-.7)o.brake=Math.max(o.brake,1);
  const target=Math.max(0,direction)*(strike?o.speed*.025:cruise);
  const impulse=Math.max(0,normal-target+(strike?Math.min(4,relative*.15):0));
  h.v-=impulse*front;
  side=clamp(side-impulse*across,-10,10);
 }
 for(const p of particles){p.life-=dt;p.x+=p.u*dt;p.z+=p.w*dt;p.y+=p.v*dt;p.v-=10*dt}
 particles=particles.filter(p=>p.life>0);
 trails=trails.filter(p=>(p.life-=dt)>0);
 shake=towards(shake,0,dt);
 if(!drag)orbit=towards(orbit,0,dt*2.75);
 camHeading=circle(camHeading+circle(h.a+orbit-camHeading)*(1-Math.exp(-dt*(foot?11:7))));
 missions(dt);
}
function driverView(){
 const h=hero,s=sin(h.a),c=cos(h.a),spec=cars[carIndex],seat=cam===2;
 const shift=parked||carIndex===0||!seat?0:.365;
 const forward=parked?0:seat?.131:cam===3?spec.l*.422:spec.l-.24;
 const height=parked?1.66:seat?[1.41,1.75,1.637,1.616,1.253,1.181,1.039,1.008,1.067,1.135][carIndex]:cam===3?(carIndex<4?1.464:1.035):.582;
 const pitch=parked?.053:seat?.078:cam===3?.123:.042;
 return camera(h.x+c*shift+s*forward,h.y+height+(h.pitch||0)*forward+shake*sin(clock*61)*.135,
  h.z-s*shift+c*forward,camHeading,pitch-(h.pitch||0)*.78+(h.kick||0)*.025*sin(clock*38),seat?1.57:1.72);
}
function driverTrim(w,h){
 const spec=cars[carIndex],body='#'+spec.paint.toString(16).padStart(6,'0'),seat=cam===2;
 const y=h*(seat?.759:.771)+Math.sin(clock*41)*shake*5;
 const sweep=clamp(circle(camHeading-hero.a),-1.25,1.25);
 const poly=(color,...pts)=>{
  hud.fillStyle=color;hud.beginPath();hud.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)hud.lineTo(pts[i],pts[i+1]);
  hud.closePath();hud.fill();
 };
 hud.save();hud.translate(-sweep*w*.57,0);
 if(carIndex!==0||!seat){
  const g=hud.createLinearGradient(0,y,0,h);g.addColorStop(0,body);g.addColorStop(1,'#192939');
  const u=(seat?.41:.5)*w,D=seat?w*.64:w*.51;
  poly(g,u-D*1.14,h,u-D*.85,y+h*.054,u-D*.65,y,u+D*.65,y,u+D*.85,y+h*.054,u+D*1.14,h);
  for(const k of [-1,1]){
   poly('#ffffff45',u+k*.63*D,y+2,u+k*.70*D,y+2,u+k*D,h,u+k*.87*D,h);
   poly('#07152577',u+k*.57*D,y+2,u+k*.58*D,y+3,u+k*.78*D,h,u+k*.76*D,h);
  }
  if(!seat&&carIndex>=5)for(let i=-1;i<=1;i+=2)for(let j=0;j<4;j++)
   poly('#1a2737',u+i*D*.41,y+9+j*5,u+i*D*.13,y+9+j*5,u+i*D*.11,y+12+j*5,u+i*D*.41,y+12+j*5);
 }
 if(seat){
  const dash=h*.822;
  if(carIndex!==8)poly('#131d29',-w,0,w*2,0,w*2,h*.035,w*.8,h*.048,w*.51,h*.035,0,h*.057,-w,h*.075);
  for(const i of [0,1]){
   const s=i?-1:1;
   poly('#172632',i*w-s*.05*w,h*.93,i*w+s*w*.097,0,i*w+s*w*.158,0,i*w+s*.005*w,h*.94);
   poly('#455361',i*w-s*.004*w,h*.83,i*w+s*w*.149,0,i*w+s*w*.154,0,i*w+s*.003*w,h*.84);
  }
  const fill=hud.createLinearGradient(0,dash-12,0,h);
  fill.addColorStop(0,'#465364');fill.addColorStop(.38,'#142032');fill.addColorStop(1,'#060d19');
  poly(fill,-w,h*.65,w*.14,dash,w*.78,dash,w*2,h*.68,w*2,h,-w,h);
  for(let k=0;k<2;k++){
   const x=w*(k?.66:.204);
   poly('#091020',x,dash,x-w*.15,dash-9,x-w*.148,dash-13,x,dash-4);
   poly('#0b1722',x,dash-3,x+.079*w,dash-8,x+.08*w,dash-4,x,dash+1);
  }
  panel(0,h*.901,w,2,1,body);
  const X=w/2,Y=h*1.059,R=Math.min(w*.224,h*.31);
  pin(X,Y,R*1.04,'#0a121c');
  const a=pi*1.052,b=pi*1.948,amount=clamp(abs(hero.v)/spec.max,0,1);
  const arc=(lo,hi,r,col,k)=>{
   hud.beginPath();hud.arc(X,Y,r,lo,hi);hud.strokeStyle=col;hud.lineWidth=k;hud.stroke();
  };
  arc(a,b,R*.864,'#324858',5);arc(a,a+(b-a)*amount,R*.864,amount>.89?'#ff6046':aqua,5);
  for(let i=0;i<13;i++)arc(a+(b-a)*i/12,a+(b-a)*i/12+.018,R*.754,ice,i%3?3:7);
  hud.save();hud.translate(X,Y);hud.rotate(turn*.93);hud.translate(-X,-Y);
  arc(0,tau,R*1.107,'#080e17',R*.211);arc(pi,tau,R*1.103,'#354453',R*.092);
  arc(1.526*pi,1.56*pi,R*1.1,body,R*.194);
  for(const s of [-1,1])poly('#455465',X,Y-R*.25,X+s*R*1.108,Y-R*.49,X+s*R*1.1,Y-R*.22,X,Y);
  hud.restore();
  if(hero.dent&&hero.dent.strength>.4){
   const d=hero.dent,dx=d.dx<0?.217*w:w*.804,dy=h*.57;
   hud.strokeStyle='#d1f4ff96';hud.lineWidth=1;
   for(let i=0;i<8;i++){
    hud.beginPath();hud.moveTo(dx,dy);
    for(let j=1;j<=4;j++)hud.lineTo(dx+cos(i*2.395+j*.12)*j*h*.029,dy+sin(i*2.395-j*.075)*j*h*.031);
    hud.stroke();
   }
  }
 }
 hud.restore();
}
function follow(){
 if(cam>=2)return driverView();
 const high=cam===1;
 const dist=parked?(high?7.6:4.9):(high?11.6:width<height?8.65:7.47)+(boost?1.12:0);
 const up=parked?(high?5.7:2.38):(high?8.6:carIndex>=5?2.98:3.61);
 let d=dist;
 for(let i=1;i<=12;i++){
  const r=dist*i/12;
  const x=hero.x-r*sin(camHeading),z=hero.z-r*cos(camHeading);
  if(Math.max(abs(x),abs(z))<L&&blocked(x,z,true,0,hero.y+1+(up-1)*i/12,true)){d=Math.max(1.7,r-.9);break}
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
 const span=SP*4.5,k=(size-16)/(2*span);
 const cx=clamp(hero.x,-L+span,L-span),cz=clamp(hero.z,-L+span,L-span);
 const X=v=>size*.5+clamp(v-cx,-span,span)*k,Z=v=>size*.5-clamp(v-cz,-span,span)*k;
 hud.save();hud.translate(x,y);panel(0,0,size,size,15);
 for(const g of parks)if(abs(g.x-cx)<span&&abs(g.z-cz)<span){
  const d=SP*k*.65;panel(X(g.x)-d/2,Z(g.z)-d/2,d,d,1,'#387764');
 }
 hud.lineWidth=size/52;hud.strokeStyle='#4e7685';hud.beginPath();
 for(let i=Math.ceil((cx-span)/SP);i<=Math.floor((cx+span)/SP);i++){
  const px=X(i*SP);hud.moveTo(px,7);hud.lineTo(px,size-7);
 }
 for(let j=Math.ceil((cz-span)/SP);j<=Math.floor((cz+span)/SP);j++){
  const pz=Z(j*SP);hud.moveTo(7,pz);hud.lineTo(size-7,pz);
 }
 hud.stroke();
 if(mode===3||mode===0)for(const c of pickups)if(!c.gone&&dist(c,hero)<166)pin(X(c.x),Z(c.z),size*.014,gold);
 if(mode===0||mode===6)for(const [rx,rz] of ramps)pin(X(rx),Z(rz),2.3,'#6ddffd');
 if(marker){
  const vertical=abs(hero.x-lane(hero.x))<=abs(hero.z-lane(hero.z));
  hud.strokeStyle=color;hud.lineWidth=2;hud.beginPath();hud.moveTo(X(hero.x),Z(hero.z));
  if(mode!==3){
   if(vertical)hud.lineTo(X(lane(hero.x)),Z(marker.z));
   else hud.lineTo(X(marker.x),Z(lane(hero.z)));
  }
  hud.lineTo(X(marker.x),Z(marker.z));hud.stroke();
  pin(X(marker.x),Z(marker.z),6+sin(clock*6),ice);pin(X(marker.x),Z(marker.z),4+sin(clock*6),color);
 }
 if(parked){pin(X(parked.x),Z(parked.z),5,ice);pin(X(parked.x),Z(parked.z),3,'#ff522f')}
 arrow(X(hero.x),Z(hero.z),hero.a,6.7,aqua);hud.restore();
}
function drawHUD(){
 const w=width,h=height,compact=w<650||h<490,flat=h<470;
 const {left:margin,top,sw,mh,size,mx,my,sx,sy}=hudBounds(w,h);
 const hue=mode===1&&stage?aqua:gold;
 const area=district(Math.floor(hero.x/SP),Math.floor(hero.z/SP));
 const title=mode===0?t(area):mode===1?t(stage?'deliver':'collect'):
  mode===2?t('gate')+' '+((round-1)*8+stage+1):mode===3?t('coins')+' '+runCoins:
  mode===5?'Drift '+driftBank+'/180':t(mode===4?'stopAt':modes[mode])+' '+((round-1)*targets.length+stage+1);
 hud.clearRect(0,0,w,h);
 if(!parked&&(cam===2||cam===3))driverTrim(w,h);
 if(impactFlash>0){
  const fade=hud.createRadialGradient(w/2,h/2,h*.13,w/2,h/2,hypot(w,h)*.52);
  fade.addColorStop(0,'#ff731000');fade.addColorStop(1,'rgba(255,88,30,'+Math.min(.65,impactFlash*2)+')');
  hud.fillStyle=fade;hud.fillRect(0,0,w,h);
 }
 panel(margin,top,sw,mh);
 text(title,margin+12,top+mh*.31,compact?15:20,hue,'left',sw-23);
 const second=mode===9?(holdTime>0?t('steady'):t('parcel')+'  '+cargoHealth+'%'):
  holdTime>0?t('steady')+' '+Math.ceil(((mode===7?2:1.5)-holdTime)*10)/10+' s':
  (mode===7||mode===4)&&marker&&dist(hero,marker)<5?t(mode===7?'align':'brake'):
  mode===5&&drift>0?'+'+Math.floor(drift):
  score+' XP    '+(mode===1?'◆ '+delivered:mode===0?'● '+runCoins:t('roundName')+' '+round);
 const notify=clock<notifyAt;
 text(notify?notice:second,margin+12,top+mh*.72,compact?12:16,notify?gold:ice,'left',sw-23);
 if(h-safeTop-safeBottom>335||!flat)mapAt(margin,top+mh+7,size,hue);
 if(marker){
  const a=Math.atan2(marker.x-hero.x,marker.z-hero.z)-camHeading;
  panel(mx-51,my-19,102,38,20);
  arrow(mx-31,my,a,10,hue);text(Math.round(dist(hero,marker))+' m',mx+14,my,15,ice,'center',52);
 }
 const sz=104,center=sx,y=sy;
 panel(center-sz/2,y-23,sz,42,14);
 text((hero.v<-.5?'−':'')+Math.round(abs(hero.v)*3.6),center-17,y-6,19,ice,'center');
 text('km/h',center+23,y-5,11,ice,'center');
 panel(center-sz/2+12,y+6,sz-24,5,3,'#465464');
 const n=parked?1:hero.fuel;
 if(n>.01)panel(center-sz/2+12,y+6,(sz-24)*n,5,3,boost?gold:aqua);
}
function paint(){
 drawThings();worldView(follow());drawHUD();
 engine();
}

const modesUI=Array.from(dialog.querySelectorAll('[data-ta-mode]'));
const carsUI=Array.from(dialog.querySelectorAll('[data-ta-car]'));
const moveButtons=Array.from(dialog.querySelectorAll('[data-ta-move]'));
const arrows={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};
const keyName=code=>code.replace(/^(?:Key|Digit)/,'').replace('ShiftLeft','Shift');
const keyAction=code=>arrows[code]||actions[prefs.codes.indexOf(code==='ShiftRight'?'ShiftLeft':code)];
const keyHeld=new Set();
let panelReturn='select',binding=-1,tab=0,previewReady=false;
const tabButtons=Array.from(dialog.querySelectorAll('[data-ta-tab]'));
const keyButtons=Array.from(dialog.querySelectorAll('[data-ta-bind]'));
const bars=Array.from(dialog.querySelectorAll('[data-ta-range]'));
const selectors=Array.from(dialog.querySelectorAll('[data-ta-choice]'));
// A modal dialog cannot be a fullscreen target. Keep it above the document root.
const root=document.documentElement,fullButton=$('full');
let ownedScreen=false,requesting=false,screenHint=false;
function fullTarget(){return document.fullscreenElement||document.webkitFullscreenElement}
function restoreLayer(){
 if(fullTarget()===root&&ownedScreen&&dialog.open){
  const focused=document.activeElement;
  dialog.close();dialog.showModal();
  if(dialog.contains(focused))focused.focus({preventScroll:true});
 }
 syncFull();
}
const gameEntry=!!window.location&&new URLSearchParams(window.location.search).get('game')==='nusa-rush';
const appleTouch='standalone' in navigator||/iPhone|iPod|iPad/.test(navigator.userAgent);
const displayApp=window.matchMedia?.('(display-mode: standalone)');
const installed=()=>!!(navigator.standalone||displayApp?.matches);
const appTags=[];
let guideReturn='select',guideFocus;
function prepareApp(){
 if(appTags.length||installed()||document.querySelector('link[rel~="manifest"]'))return;
 const app=document.createElement('link');
 app.rel='manifest';app.href='./nusa-rush.webmanifest';
 appTags.push(app);
 for(const [name,value] of [['mobile-web-app-capable','yes'],['apple-mobile-web-app-capable','yes'],['apple-mobile-web-app-title','Nusa Rush'],['apple-mobile-web-app-status-bar-style','black-translucent']]){
  if(document.querySelector('meta[name="'+name+'"]'))continue;
  const tag=document.createElement('meta');
  tag.name=name;tag.content=value;appTags.push(tag);
 }
 document.head.append(...appTags);
}
function showGuide(){
 if(!dialog.open||phase==='play'||phase==='guide'||editing||installed())return;
 guideReturn=phase;guideFocus=document.activeElement;
 $('safari-guide').hidden=!appleTouch;
 $('other-guide').hidden=appleTouch;
 screen('guide');
}
function closeGuide(){
 if(phase!=='guide')return;
 screen(guideReturn);
 if(guideFocus&&dialog.contains(guideFocus))guideFocus.focus({preventScroll:true});
}
$('guide-back').addEventListener('click',closeGuide);
$('full-hint').addEventListener('click',showGuide);
function nativeScreen(){
 return document.fullscreenEnabled!==false&&root.requestFullscreen||document.webkitFullscreenEnabled!==false&&root.webkitRequestFullscreen;
}
function syncFull(){
 const active=!!fullTarget(),standalone=installed(),help=!active&&!standalone&&(screenHint||!nativeScreen());
 if(!active&&!requesting)ownedScreen=false;
 const label=t(active?'minimise':help?'fullGuide':'expand');
 fullButton.setAttribute('aria-label',label);fullButton.title=label;
 fullButton.setAttribute('aria-pressed',String(active));
 fullButton.hidden=standalone||!['select','pause','result'].includes(phase);
 $('full-hint').hidden=!help||phase!=='select';
 put($('full-hint'),t(appleTouch?'fullTip':'fullBrowser'));
 if(phase==='play')fit();
}
function releaseScreen(){
 if(!ownedScreen||fullTarget()!==root)return;
 ownedScreen=false;
 const exit=document.exitFullscreen||document.webkitExitFullscreen;
 try{exit?.call(document)?.catch(()=>{})}catch{}
}
function requestScreen(manual=false){
 if(requesting||fullTarget()||installed())return;
 const ask=nativeScreen();
 if(!ask){
  screenHint=true;syncFull();
  if(manual)showGuide();
  return;
 }
 ownedScreen=requesting=true;
 const complete=failed=>{
  requesting=false;screenHint=failed;
  if(failed)ownedScreen=false;
  if(!dialog.open)releaseScreen();
  syncFull();
  if(failed&&manual)showGuide();
 };
 try{
  const done=ask===root.requestFullscreen?ask.call(root,{navigationUI:'hide'}):ask.call(root);
  if(done?.then)done.then(()=>complete(false),()=>complete(true));
  else requesting=false;
 }catch{complete(true)}
}
fullButton.addEventListener('click',()=>{
 if(fullTarget())releaseScreen();
 else if(screenHint||!nativeScreen())showGuide();
 else requestScreen(true);
});
for(const event of ['fullscreenerror','webkitfullscreenerror'])document.addEventListener(event,e=>{
 if(dialog.open&&ownedScreen&&e.target===root){
  ownedScreen=false;requesting=false;screenHint=true;syncFull();
 }
});
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,restoreLayer);
// Locations are normalized within the safe viewport, independently per orientation.
const buttons=[...moveButtons,$('board'),$('camera'),$('audio'),$('pause'),$('exit')];
let editing=false,draft=null,dragKey=null,orientation=0,safeLeft=0,safeRight=0,anchors=[],zones=[];
const floating=$('editor'),posture=()=>dialog.clientWidth>dialog.clientHeight?1:0;
function hudBounds(w,h){
 const short=h<470,compact=w<650||h<490,top=(short?9:14)+safeTop;
 const left=safeLeft+(short?9:14),right=w-safeRight-(short?9:14);
 const sw=Math.max(88,Math.min(compact?156:226,right-left-(w<390?157:179)));
 const mh=compact?61:75,size=short?Math.max(70,Math.min(100,h-235)):compact?100:137;
 const center=(left+right)/2,wide=right-left>565;
 const mx=wide?center:Math.max(center,left+size+55),my=wide?top+26:top+mh+29;
 const bottom=right-left>=503;
 const sx=bottom?center:right-52,sy=bottom?h-safeBottom-32:top+mh+79;
 return {left,right,top,sw,mh,size,mx,my,sx,sy};
}
const overlaps=(a,b)=>a.x+a.w+2>b.x&&a.x<b.x+b.w+2&&a.y+a.h+2>b.y&&a.y<b.y+b.h+2;
function allowedSpot(box,list,index){
 return !zones.some(q=>overlaps(box,q))&&!list.some((q,i)=>q&&i!==index&&overlaps(box,q));
}
function pinButton(b,box){
 b.style.left=Math.round(box.x)+'px';b.style.top=Math.round(box.y)+'px';
}
function positionButtons(edited){
 const w=dialog.clientWidth,h=dialog.clientHeight;
 if(!w||!h)return;
 const style=getComputedStyle($('pad'));
 safeLeft=parseFloat(style.paddingLeft)||0;safeRight=parseFloat(style.paddingRight)||0;
 safeTop=parseFloat(style.paddingTop)||0;safeBottom=parseFloat(style.paddingBottom)||0;
 const {left,right,top,sw,mh,size,mx,my,sx,sy}=hudBounds(w,h);
 const g=w<440||h<400?6:9,bottom=h-safeBottom-(h<400?10:17),side=!!prefs.layout;
 const list=buttons.map(b=>({w:b.offsetWidth,h:b.offsetHeight}));
 const step=list[0].w+g,span=step*2-g,order=prefs.order;
 const x0=side?right-span:left,x1=side?left:right-span;
 for(let i=0;i<6;i++){
  const box=list[order[i]];
  box.x=(i<2?x0:x1)+step*(i%2);
  box.y=bottom-box.h-(i===2||i===3?step:0);
 }
 list[6].x=x0;list[6].y=bottom-step-list[6].h;
 for(let i=7;i<=10;i++){
  list[i].x=right-list[i].w-(10-i)*(list[i].w+5);
  list[i].y=top;
 }
 zones=[{x:left,y:top,w:sw,h:mh},{x:mx-51,y:my-19,w:102,h:38},{x:sx-52,y:sy-23,w:104,h:42}];
 if(h-safeTop-safeBottom>335||h>=470)zones.push({x:left,y:top+mh+7,w:size,h:size});
 if(editing){
  const r=floating.getBoundingClientRect();
  zones.push({x:r.left,y:r.top,w:r.width,h:r.height});
 }
 orientation=posture();
 const stored=edited===undefined?prefs.positions[orientation]:edited;
 const minX=safeLeft+4,minY=safeTop+4;
 anchors=list.map((b,i)=>{
  const rw=Math.max(0,w-minX-safeRight-4-b.w),rh=Math.max(0,h-minY-safeBottom-4-b.h);
  return {...b,minX,minY,rw,rh,x:stored?minX+stored[i*2]*rw/10000:b.x,y:stored?minY+stored[i*2+1]*rh/10000:b.y};
 });
 if(stored&&anchors.some((b,i)=>!allowedSpot(b,anchors,i))){
  for(const [i,b] of list.entries()){anchors[i].x=b.x;anchors[i].y=b.y}
 }
 buttons.forEach((b,i)=>pinButton(b,anchors[i]));
}
function scaledPositions(){
 return anchors.flatMap(b=>[Math.round(clamp((b.x-b.minX)/Math.max(b.rw,1),0,1)*10000),Math.round(clamp((b.y-b.minY)/Math.max(b.rh,1),0,1)*10000)]);
}
function editToggle(on){
 dialog.classList.toggle('ta-float',on);
 if(!on)for(const b of buttons){b.style.removeProperty('left');b.style.removeProperty('top')}
}
function startEdit(){
 binding=-1;swapIndex=-1;previewing=false;stopSound();musicLabel();
 editing=true;phase='arrange';draft=prefs.positions[posture()];
 $('sheet').hidden=true;$('pad').hidden=false;$('settings').hidden=true;
 $('pause').hidden=$('camera').hidden=false;floating.hidden=false;
 dialog.classList.add('ta-edit');editToggle(true);positionButtons(draft);
 $('place-note').textContent=t('dragHere');
 $('apply').focus({preventScroll:true});
}
function finishEdit(save){
 if(!editing)return;
 if(save){prefs.positions[orientation]=draft;savePrefs()}
 if(dragKey)buttons[dragKey.index].classList.remove('ta-drag','ta-bad');
 dragKey=null;editing=false;draft=null;floating.hidden=true;
 dialog.classList.remove('ta-edit');screen('settings');adjust();showTab(1);
 $('arrange').focus({preventScroll:true});
}
$('arrange').addEventListener('click',startEdit);
$('apply').addEventListener('click',()=>finishEdit(true));
$('discard').addEventListener('click',()=>finishEdit(false));
$('center').addEventListener('click',()=>{draft=null;positionButtons(null);$('place-note').textContent=t('dragHere')});
function reposition(i,x,y){
 const b=anchors[i],next={...b,x:clamp(x,b.minX,b.minX+b.rw),y:clamp(y,b.minY,b.minY+b.rh)};
 if(!allowedSpot(next,anchors,i))return false;
 anchors[i]=next;pinButton(buttons[i],next);draft=scaledPositions();return true;
}
buttons.forEach((b,i)=>{
 b.addEventListener('click',e=>{if(editing){e.preventDefault();e.stopImmediatePropagation()}},true);
 b.addEventListener('pointerdown',e=>{
  if(!editing||e.button!==0||dragKey)return;
  e.preventDefault();b.setPointerCapture(e.pointerId);
  dragKey={index:i,id:e.pointerId,dx:e.clientX-anchors[i].x,dy:e.clientY-anchors[i].y};
  b.classList.add('ta-drag');
 });
 b.addEventListener('pointermove',e=>{
  if(!editing||dragKey?.id!==e.pointerId||dragKey.index!==i)return;
  const box=anchors[i],x=clamp(e.clientX-dragKey.dx,box.minX,box.minX+box.rw),y=clamp(e.clientY-dragKey.dy,box.minY,box.minY+box.rh);
  const next={...box,x,y};
  pinButton(b,next);b.classList.toggle('ta-bad',!allowedSpot(next,anchors,i));
  dragKey.next=next;
 });
 const end=e=>{
  if(!editing||dragKey?.id!==e.pointerId||dragKey.index!==i)return;
  const pos=dragKey.next,ok=e.type==='pointerup'&&pos&&reposition(i,pos.x,pos.y);
  $('place-note').textContent=t(!ok&&pos?'occupied':'dragHere');
  pinButton(b,anchors[i]);b.classList.remove('ta-bad','ta-drag');dragKey=null;
 };
 for(const action of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(action,end);
 b.addEventListener('keydown',e=>{
  if(!editing||!arrows[e.code])return;
  e.preventDefault();const v=e.shiftKey?10:2,q=anchors[i];
  reposition(i,q.x+(e.code==='ArrowRight'?v:e.code==='ArrowLeft'?-v:0),q.y+(e.code==='ArrowDown'?v:e.code==='ArrowUp'?-v:0));
 });
});
function fitDialog(){
 if(phase==='play')fit();
 else if(editing){
  if(dragKey)buttons[dragKey.index].classList.remove('ta-drag','ta-bad');
  dragKey=null;
  if(orientation!==posture())draft=prefs.positions[posture()];
  positionButtons(draft);
 }
}
let swapIndex=-1;
const padSlots=Array.from(dialog.querySelectorAll('[data-ta-slot]'));
function arrangePad(){
 for(const [i,slot] of padSlots.entries()){
  const b=moveButtons[prefs.order[i]];
  const group=i<2?$('pad').firstElementChild:$('pad').lastElementChild;
  if(group.children[i<2?i+1:i-2]!==b)group.insertBefore(b,group.children[i<2?i+1:i-2]||null);
  const direction=b.dataset.taMove;
  put(slot,i<2?direction==='left'?'←':'→':t(direction));
  slot.setAttribute('aria-label',t(direction));
  slot.setAttribute('aria-pressed',String(swapIndex===i));
 }
 $('touch-order').dataset.side=String(prefs.layout);
}
padSlots.forEach((slot,i)=>slot.addEventListener('click',()=>{
 binding=-1;keyLabels();
 if(swapIndex<0||(i<2)!==(swapIndex<2))swapIndex=i;
 else{
  const order=prefs.order;
  [order[i],order[swapIndex]]=[order[swapIndex],order[i]];
  swapIndex=-1;prefs.positions=[null,null];savePrefs();
 }
 arrangePad();
}));
function thumbnails(){
 if(previewReady)return;
 const previousBuffer=buffer;
 try{
  carsUI.forEach((button,i)=>{
   const canvas=button.querySelector('canvas'),ctx=canvas.getContext('2d');
   if(!ctx)return;
   const a=i===3||i===5||i===7||i===9?1.05:-2.21,dist=[5.72,7.72,7.95,8.91,7.07,7.76,7.73,7.64,7.68,7.61][i],pitch=.236;
   buffer=[];
   playerMesh({x:0,y:0,z:0,a:0},i,true);
   const preview={x:-dist*sin(a),y:[1.02,1.1,1.02,1,.84,.865,.678,.68,.68,.725][i]+Math.tan(pitch)*dist,z:-dist*cos(a),
    c:cos(a),s:sin(a),pc:cos(pitch),ps:sin(pitch),limit:99,f:i===0?3.69:4.16};
   softwareView(ctx,preview,true);
  });
  previewReady=true;
 }finally{buffer=previousBuffer;origin()}
}
function musicLabel(){
 put($('station'),stationNames[chosen]+' · '+cars[chosen].name);
 put($('listen'),(previewing?'■  ':'▶  ')+t(previewing?'stop':'listen'));
 $('listen').setAttribute('aria-pressed',String(previewing));
}
function keyLabels(message){
 keyButtons.forEach((b,i)=>{
  put(b.lastElementChild,binding===i?'…':keyName(prefs.codes[i]));
  b.setAttribute('aria-pressed',String(binding===i));
 });
 put($('assign'),t(message||(binding<0?'assign':'waiting')));
 const hints=actions.map((a,i)=>keyName(prefs.codes[i])+' '+t(a)).join(' · ');
 for(const el of dialog.querySelectorAll('[data-aruna-text="keys"]'))put(el,hints);
}
function adjust(){
 swapIndex=-1;arrangePad();
 const pad=$('pad');
 pad.dataset.layout=String(prefs.layout);pad.dataset.size=String(prefs.size);pad.dataset.alpha=String(prefs.opacity);
 cam=prefs.camera;
 if(prefs.quality===1)quality=.68;
 else if(prefs.quality===2)quality=1;
 for(const b of selectors)b.setAttribute('aria-pressed',String(prefs[b.dataset.taChoice]===Number(b.value)));
 for(const bar of bars){
  const name=bar.dataset.taRange;
  bar.value=String(prefs[name]);put(bar.nextElementSibling,prefs[name]+'%');
 }
 keyLabels();labels();musicLabel();
 put($('settings-save'),t(preferencesSaved?'saved':'session'));
}
function showTab(index){
 tab=index;binding=-1;swapIndex=-1;arrangePad();
 tabButtons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===tab));$('tab-'+i).hidden=i!==tab});
 keyLabels();$('sheet').scrollTop=0;
}
function closeConfig(){
 binding=-1;previewing=false;stopSound();savePrefs();screen(panelReturn);
 $('settings').focus({preventScroll:true});
}
function handleBind(e){
 if(e.repeat)return;
 const code=e.code==='ShiftRight'?'ShiftLeft':e.code;
 if(code==='Escape'){binding=-1;keyLabels();return}
 if(!allowedKey(code)){keyLabels('waiting');return}
 const other=prefs.codes.indexOf(code);
 if(other>=0)prefs.codes[other]=prefs.codes[binding];
 prefs.codes[binding]=code;
 const swapped=other>=0&&other!==binding;
 binding=-1;keyLabels(swapped?'both':'assign');savePrefs();
}
$('settings').addEventListener('click',()=>{
 if(phase==='play')pause();
 panelReturn=phase;screen('settings');adjust();showTab(tab);tabButtons[tab].focus({preventScroll:true});
});
$('back').addEventListener('click',closeConfig);
tabButtons.forEach((b,i)=>b.addEventListener('click',()=>showTab(i)));
keyButtons.forEach((b,i)=>b.addEventListener('click',()=>{binding=binding===i?-1:i;keyLabels()}));
selectors.forEach(b=>b.addEventListener('click',()=>{
 const id=b.dataset.taChoice;prefs[id]=Number(b.value);
 if(id==='layout')prefs.positions=[null,null];
 if(id==='quality'){quality=1;perf=0}
 if(id==='shadows'&&simple)world=false;
 binding=-1;savePrefs();adjust();
}));
for(const bar of bars){
 bar.addEventListener('input',()=>{
  const name=bar.dataset.taRange,[min,max]=controls[name];
  prefs[name]=clamp(Math.round(bar.valueAsNumber),min,max);
  put(bar.nextElementSibling,prefs[name]+'%');mix();
 });
 bar.addEventListener('change',()=>{savePrefs();if(bar.dataset.taRange==='effects')chime(410,810)});
}
$('defaults').addEventListener('click',()=>{
 binding=-1;if(simple&&prefs.shadows)world=false;prefs=defaults();muted=prefs.muted;quality=1;perf=0;mix();savePrefs();adjust();
});
$('listen').addEventListener('click',()=>{
 previewing=!previewing;
 if(previewing){
  muted=false;
  if(!prefs.master)prefs.master=defaults().master;
  if(!prefs.track)prefs.track=defaults().track;
  if(radio)radio.currentTime=0;
  audioOn();
 }else stopSound();
 savePrefs();adjust();
});
function backgroundPause(){
 if(previewing){previewing=false;stopSound();musicLabel()}
 pause();
}
let drag=null,safeTop=0,safeBottom=0,lastInput=0;
function labels(){
 const foot=!!parked;
 put($('board'),t(foot?'drive':'walk'));put($('turbo'),t(foot?'run':'turbo'));put($('drift'),t(foot?'jump':'drift'));
 $('up').setAttribute('aria-label',t(foot?'accelerate':'up'));
 $('down').setAttribute('aria-label',t(foot?'reverse':'down'));
 $('audio').setAttribute('aria-pressed',String(!muted));
 $('camera').setAttribute('aria-pressed',String(!!cam));
 const name=t('camera')+' · '+t(choices.camera[cam]);
 $('camera').title=name;$('camera').setAttribute('aria-label',name);
}
function options(){
 modesUI.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===mode)));
 carsUI.forEach((btn,i)=>{
  const car=cars[i];
  btn.disabled=car.need>xp;btn.setAttribute('aria-pressed',String(i===chosen));
  put(btn.lastElementChild,btn.disabled?car.need+' XP':Math.round(car.max*3.6)+' km/h');
 });
 put($('target'),t('goal'+mode)+(mode?'  ·  ∞ '+t('endless'):''));
 put($('area'),t(districts[districtIndex][0])+'  ›');
 put($('tune'),'♫  '+stationNames[chosen]);
 put($('stats'),xp+' XP  ·  '+t('done')+' '+deliveries+(best?'  ·  '+t('record')+' '+(best/100).toFixed(2)+' s':''));
 put($('save'),t(saved?'saved':'session'));
}
function localize(){
 lang=Math.max(0,langs.indexOf(document.documentElement.lang.toLowerCase().split('-')[0]));
 for(const el of document.querySelectorAll('[data-aruna-text]'))put(el,t(el.dataset.arunaText));
 for(const el of dialog.querySelectorAll('[data-ta-label]')){
  const s=t(el.dataset.taLabel);el.setAttribute('aria-label',s);el.title=s;
 }
 options();adjust();syncFull();
}
function release(){
 pressed.clear();keyHeld.clear();touches.clear();drag=null;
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
 const settings=state==='settings',guide=state==='guide';
 $('guide').hidden=!guide;
 editToggle(playing);
 fullButton.hidden=playing||settings||error||guide||installed();
 $('full-hint').hidden=true;
 if(lobby||paused||state==='result')syncFull();
 $('config').hidden=!settings;$('settings').hidden=settings||playing||error||guide;
 $('break').hidden=lobby||playing||settings||guide;$('resume').hidden=!paused;$('reset').hidden=!paused;
 $('restart').hidden=error;$('summary').hidden=error;
 $('pause').hidden=!playing;$('camera').hidden=!playing;
 if(playing){dialog.focus({preventScroll:true});return}
 if(guide){$('sheet').scrollTop=0;$('guide-back').focus({preventScroll:true});return}
 if(settings)return;
 if(lobby){thumbnails();options();modesUI[mode].focus({preventScroll:true})}
 else (paused?$('resume'):error?$('select'):$('restart')).focus({preventScroll:true});
 $('sheet').scrollTop=0;
}
function showResult(state,key){
 halt();save();put($('heading'),t(key));
 put($('summary'),t(modes[mode])+(mode>=2?'   ·   '+t('roundName')+' '+round:'')+'   ·   '+score+' XP   ·   '+elapsed.toFixed(1)+' s'+(mode===2&&best?'   ·   '+t('record')+' '+(best/100).toFixed(2)+' s':''));
 put($('restart'),t(state==='pause'?'restart':'again'));
 screen(state);
}
function pause(){
 if(phase!=='play')return;
 showResult('pause','pause');
 if(audio)audio.suspend().catch(()=>{});
}
function problem(){
 halt();save();put($('heading'),t('error'));screen('error');
}
function fit(){
 positionButtons();resize();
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
  const dt=clamp(delta,0,.09),parts=Math.max(1,Math.ceil(dt*Math.max(60,abs(hero.v)*1.24)));
  if(gl&&!prefs.quality&&quality>.60){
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
  setup();if(!loadDistrict(regionReset))refreshShadows();regionReset=false;labels();screen('play');audioOn();labels();fit();lastInput=performance.now();queue();
 }catch{problem()}
}
function leave(){
 if(phase==='off')return;
 halt();if(hero)save();phase='off';
 silence();
 releaseScreen();
 for(const tag of appTags)tag.remove();
 appTags.length=0;guideFocus=null;screenHint=false;
 if(editing){finishEdit(false);phase='off'}
 editToggle(false);
 if(dialog.open)dialog.close();
 openButton.focus({preventScroll:true});
}
function changeCam(){
 cam=(cam+1)%choices.camera.length;prefs.camera=cam;camHeading=hero.a;orbit=0;
 savePrefs();labels();toast(t(choices.camera[cam]),1.22);
}
function openGame(gesture){
 if(dialog.open)return;
 localize();
 if(gameEntry||appleTouch||!nativeScreen())prepareApp();
 dialog.showModal();screen('select');
 if(gesture)requestScreen();
}
openButton.addEventListener('click',()=>openGame(true));
$('area').addEventListener('click',()=>{districtIndex=(districtIndex+1)%districts.length;options()});
$('start').addEventListener('click',()=>{
 if(gameEntry&&!screenHint&&!fullTarget()&&!installed())requestScreen();
 startRun();
});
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
 if(muted){stopSound();mix();previewing=false;musicLabel()}else{if(radio?.ended)radio.currentTime=0;audioOn();chime(410,760)}
 savePrefs();
 labels();
});
modesUI.forEach((el,i)=>el.addEventListener('click',()=>{mode=i;options()}));
carsUI.forEach((el,i)=>el.addEventListener('click',()=>{if(xp>=cars[i].need){chosen=i;options()}}));
dialog.addEventListener('close',()=>{if(!dialog.open)leave()});
dialog.addEventListener('cancel',e=>{e.preventDefault();if(phase==='guide')closeGuide();else if(editing)finishEdit(false);else if(phase==='play')pause();else if(phase==='settings')closeConfig();else leave()});
dialog.addEventListener('contextmenu',e=>{if(phase==='play')e.preventDefault()});
dialog.addEventListener('pointerdown',()=>{lastInput=performance.now();wakeRideAudio()});
for(const b of moveButtons){
 b.addEventListener('pointerdown',e=>{
  if(phase!=='play'||e.button!==0)return;
  e.preventDefault();b.setPointerCapture(e.pointerId);
  touches.set(e.pointerId,b.dataset.taMove);b.classList.add('ta-held');
 });
 const up=e=>{
  if(touches.delete(e.pointerId))lastInput=performance.now();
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
 if(phase==='settings'&&binding>=0){
  if(e.code!=='Tab'){e.preventDefault();handleBind(e)}
  return;
 }
 const key=keyAction(e.code);
 if(key==='pause'&&(phase==='play'||phase==='pause')){
  e.preventDefault();if(!e.repeat){if(phase==='pause')go();else pause()}return;
 }
 if(phase!=='play'||!key)return;
 if(!e.repeat)wakeRideAudio();
 e.preventDefault();
 if(key==='camera'||key==='board'){
  if(!e.repeat){if(key==='camera')changeCam();else board()}
 }else{keyHeld.add(e.code);pressed.add(key)}
});
window.addEventListener('keyup',e=>{
 if(!dialog.open||!keyHeld.delete(e.code))return;
 lastInput=performance.now();
 const key=keyAction(e.code);
 if(!Array.from(keyHeld).some(code=>keyAction(code)===key))pressed.delete(key);
});
window.addEventListener('blur',backgroundPause);
window.addEventListener('pagehide',backgroundPause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)backgroundPause()});
window.addEventListener('resize',fitDialog);
window.visualViewport?.addEventListener('resize',fitDialog);
game.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();world=false});
game.addEventListener('webglcontextrestored',()=>{world=false});
document.addEventListener('change',e=>{
 if(e.target.id==='dirac-pref-language')Promise.resolve(globalThis.SiteCoreI18n?.settled?.()).then(localize,localize);
});
localize();
if(gameEntry)openGame(false);
Promise.resolve(globalThis.SiteCoreI18nReady).then(()=>globalThis.SiteCoreI18n?.settled?.()).then(localize,localize);
})();
