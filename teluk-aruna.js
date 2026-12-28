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
paintStore:'Toko senjata|Weapon shop|Kedai senjata|Armurerie|Armería',
shopKey:'Toko|Shop|Kedai|Boutique|Tienda',
paintKey:'Tembak|Fire|Tembak|Tirer|Disparar',
shoulderCam:'Bahu|Shoulder|Bahu|Épaule|Hombro',
eyesCam:'Mata|First person|Orang pertama|Première personne|Primera persona',
zoomCam:'Teropong|Scope|Skop|Lunette|Mira óptica',
strideCam:'Ikuti|Follow|Ikut|Suivi|Seguimiento',
eagleCam:'Udara|Overhead|Atas|Vue haute|Aérea',
paintReload:'Isi ulang|Reloading|Isi semula|Recharge|Recarga',
paintHit:'Kena|Hit|Kena|Touché|Acierto',
paintStart:'Pilih senjata cat. Dapatkan kredit dari koin jalanan atau saat mengenai lawan virtual. Semua pembelian memakai kredit permainan.|Choose a paint blaster. Earn credits from street coins or by tagging computer opponents. All purchases use game credits.|Pilih senjata cat. Kumpul kredit daripada syiling di jalan atau dengan mengenai lawan maya. Semua pembelian menggunakan kredit permainan.|Choisissez un lanceur de peinture. Gagnez des crédits en ramassant des pièces ou en touchant les adversaires virtuels. Seuls les crédits du jeu sont utilisés.|Elige un lanzador de pintura. Gana créditos recogiendo monedas o marcando a rivales virtuales. Todas las compras se hacen con créditos del juego.',
paintControls:'Arahkan kamera dan tahan tombol tembak. Bidikan mengikuti sasaran di depan. Senjata mengisi ulang otomatis.|Turn the camera and hold Fire. The sight follows targets in front of you. Blasters reload automatically.|Halakan kamera dan tahan butang tembak. Bidikan mengikut sasaran di hadapan. Senjata diisi semula secara automatik.|Orientez la caméra et maintenez le bouton de tir. La visée suit les cibles devant vous. La recharge est automatique.|Gira la cámara y mantén pulsado el botón de disparo. La mira sigue a los objetivos que tienes delante. La recarga es automática.',
paintWallet:'Kredit|Credits|Kredit|Crédits|Créditos',
paintCost:'Beli|Buy|Beli|Acheter|Comprar',
paintNeed:'Kurang|Need|Perlu lagi|Il manque|Faltan',
paintEquip:'Pakai|Equip|Guna|Équiper|Equipar',
paintHeld:'Dipakai|Equipped|Digunakan|Équipé|En uso',
paintKind0:'Pistol cat|Paint pistol|Pistol cat|Pistolet à peinture|Pistola de pintura',
paintKind1:'Otomatis|Automatic|Automatik|Automatique|Automática',
paintKind2:'Jarak jauh|Long range|Jarak jauh|Longue portée|Largo alcance',
paintKind3:'Tembakan lebar|Wide shot|Tembakan lebar|Tir large|Disparo amplio',
paintRate:'Laju|Rate|Kadar|Cadence|Cadencia',
paintReach:'Jarak|Range|Jarak|Portée|Alcance',
paintVolume:'Kapasitas|Capacity|Kapasiti|Capacité|Capacidad',
paintMask:'Arena cat|Paint arena|Arena cat|Arène de peinture|Arena de pintura',
paintSaved:'Senjata tersimpan di perangkat ini.|Loadout saved on this device.|Senjata disimpan pada peranti ini.|Équipement enregistré sur cet appareil.|Equipo guardado en este dispositivo.',
paintWalk:'Saat berjalan kaki, buka toko senjata atau tahan Tembak untuk bermain di arena cat.|On foot, open the weapon shop or hold Fire to join the paint arena.|Semasa berjalan kaki, buka kedai senjata atau tahan Tembak untuk bermain di arena cat.|À pied, ouvrez l’armurerie ou maintenez le bouton Tirer pour rejoindre l’arène de peinture.|A pie, abre la armería o mantén pulsado Disparar para jugar en la arena de pintura.',
paintStats:'Jangkauan · Kapasitas · Tembakan per detik|Range · Capacity · Shots per second|Jarak · Kapasiti · Tembakan sesaat|Portée · Capacité · Tirs par seconde|Alcance · Capacidad · Disparos por segundo',
returnBase:'Kembali ke pangkalan|Return to base|Kembali ke pangkalan|Retour à la base|Volver a la base',
roadBay:'Kota|City|Bandar|Ville|Ciudad',
skyBay:'Hanggar|Hangar|Hangar|Hangar|Hangar',
warBay:'Tempur AI|AI combat|Tempur AI|Combat IA|Combate IA',
rescueHeli:'Helikopter|Helicopter|Helikopter|Hélicoptère|Helicóptero',
attackHeli:'Heli tempur|Gunship|Heli tempur|Hélico de combat|Heli de combate',
trainer:'Pesawat baling-baling|Prop plane|Pesawat kipas|Avion à hélice|Avión de hélice',
airliner:'Pesawat komersial|Airliner|Pesawat komersial|Avion de ligne|Avión comercial',
jet:'Jet tempur|Fighter jet|Jet pejuang|Avion de chasse|Caza',
tank:'Tank|Tank|Kereta kebal|Char|Tanque',
baseAI:'Pulau Sagara · Pertahanan|Sagara Island · Defense|Pulau Sagara · Pertahanan|Île Sagara · Défense|Isla Sagara · Defensa',
baseTrain:'Pulau Sagara · Latihan|Sagara Island · Training|Pulau Sagara · Latihan|Île Sagara · Entraînement|Isla Sagara · Entrenamiento',
goalFly:'Lewati cincin emas. Tahan gas untuk lepas landas. Atur ketinggian dengan Naik dan Turun, atau pilih Pilot otomatis.|Fly through the gold rings. Accelerate to take off. Use Climb and Descend or engage Autopilot.|Terbang melalui gelang emas. Tekan gas untuk berlepas. Laras ketinggian atau pilih Autopilot.|Franchissez les anneaux dorés. Accélérez pour décoller. Ajustez l’altitude ou activez le pilote automatique.|Atraviesa los aros dorados. Acelera para despegar. Ajusta la altura o activa el piloto automático.',
goalTread:'Lewati gerbang emas dengan tank. Putar di tempat, gunakan Nitro di jalur lurus, atau aktifkan kemudi otomatis.|Drive the tank through gold gates. Pivot in place, boost on straights or use Autopilot.|Pandu kereta kebal melalui gerbang emas. Pusing di tempat atau guna Autopilot.|Passez les portes dorées en char. Pivotez sur place ou utilisez le pilote automatique.|Cruza las puertas doradas en tanque. Gira sobre el sitio o activa el piloto automático.',
goalFight:'Tahan Rudal untuk menyerang drone. Lingkaran emas menandai sasaran terkunci. Rudal mengejar sasaran, tetapi tidak menembus gedung. Hindari tembakan merah.|Hold Missile to engage drones. A gold ring marks a lock. Missiles follow moving targets but cannot pass through buildings. Dodge red fire.|Tahan Peluru berpandu untuk menyerang dron. Bulatan emas menandakan sasaran dikunci. Peluru berpandu mengejar sasaran tetapi tidak menembusi bangunan. Elak tembakan merah.|Maintenez Missile pour attaquer les drones. Un cercle doré indique une cible verrouillée. Les missiles suivent leur cible sans traverser les bâtiments. Évitez les tirs rouges.|Mantén pulsado Misil para atacar a los drones. El círculo dorado indica un blanco fijado. Los misiles siguen el blanco, pero no atraviesan edificios. Esquiva los disparos rojos.',
locked:'Terkunci|Locked|Dikunci|Verrouillé|Fijado',
seeking:'Melacak|Tracking|Menjejak|Poursuite|Rastreo',
scanning:'Memindai|Scanning|Mengimbas|Recherche|Buscando',
fire:'Rudal|Missile|Peluru berpandu|Missile|Misil',
pilot:'Pilot otomatis|Autopilot|Autopilot|Pilote auto|Piloto auto',
pilotOn:'Otomatis|Auto|Auto|Auto|Auto',
manualPilot:'Manual|Manual|Manual|Manuel|Manual',
thrust:'Gas|Throttle|Gas|Accélérer|Acelerar',
slow:'Rem|Brake|Brek|Freiner|Frenar',
rise:'Naik|Climb|Naik|Monter|Subir',
sink:'Turun|Descend|Turun|Baisser|Bajar',
wave:'Gelombang|Wave|Gelombang|Vague|Oleada',
drone:'drone|UAV|dron|drone|dron',
repairing:'Perbaikan…|Repairing…|Membaiki…|Réparation…|Reparando…',
repaired:'Siap kembali|Back in action|Sedia semula|De retour|Listo de nuevo',
turnBack:'Batas pulau · Putar balik|Island limit · Turn back|Sempadan · Patah balik|Limite · Demi-tour|Límite · Da la vuelta',
cooling:'Pendinginan|Cooling|Menyejuk|Refroidissement|Enfriando',
parkBrake:'Tahan|Hold|Tahan|Arrêt|Parar',
pilotBlocked:'Terhalang · Kendalikan manual|Blocked · Take control|Terhalang · Kawal manual|Obstacle · Reprenez la main|Obstáculo · Toma el mando',
flightSeat:'Kokpit|Cockpit|Kokpit|Cockpit|Cabina',
foredeck:'Hidung|Nose|Hidung|Nez|Morro',
sensor:'Sensor|Sensor|Penderia|Capteur|Sensor',
turretSeat:'Penembak|Gunner|Penembak|Tireur|Artillero',
barrel:'Laras|Barrel|Laras|Canon|Cañón',
scope:'Bidikan|Sight|Bidikan|Viseur|Mira',
overhead:'Atas|Above|Atas|Plongée|Superior',
tactical:'Taktis|Tactical|Taktikal|Tactique|Táctica',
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
intro:'Jelajahi kota, terbang di atas Pulau Sagara, atau hadapi gelombang drone AI dengan heli tempur, jet, dan tank.|Explore the city, fly above Sagara Island or face waves of AI drones in a gunship, jet or tank.|Terokai bandar, terbang di Pulau Sagara atau lawan dron AI dengan heli tempur, jet atau kereta kebal.|Explorez la ville, survolez l’île Sagara ou affrontez des drones IA en hélicoptère de combat, en avion de chasse ou en char.|Explora la ciudad, vuela sobre la isla Sagara o combate drones de IA en helicóptero, caza o tanque.',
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
// Paint arena. Purchases stay in the same local save as the vehicle garage.
const markers=[
 {name:'Pijar',price:0,range:52,delay:.33,loads:12,cone:.34,paint:0x49eccc,trim:0xed6941,tone:475},
 {name:'Kilat',price:60,range:43,delay:.125,loads:24,cone:.35,paint:0xffc551,trim:0xedac33,tone:320},
 {name:'Cakra',price:140,range:78,delay:.63,loads:8,cone:.29,paint:0x68b7ff,trim:0x55b8d9,tone:670},
 {name:'Gema',price:210,range:36,delay:.56,loads:10,cone:.47,paint:0xff8bb6,trim:0xea614f,tone:255}
];
let wallet=85,locker=1,weapon=0,shopPreview=false;
const street={elapsed:0,actors:[],near:[],focus:null,shots:[],spent:0,wait:0,reload:0,pulse:0,hit:0,step:0,aim:0,score:0};
const markerColors=markers.map(g=>'#'+g.paint.toString(16).padStart(6,'0'));
const walkModes=['strideCam','eagleCam','eyesCam','shoulderCam','zoomCam'];
const shopTiles=Array.from(dialog.querySelectorAll('[data-ta-marker]'));
const shortKeys=['KeyF','KeyB','KeyJ','KeyK','KeyV','KeyG','KeyR','KeyL','KeyM','KeyN','KeyT','KeyY'];
function streetKeys(){
 const free=shortKeys.filter(k=>!prefs.codes.includes(k));
 return [free[0],free[1]];
}
function tagBindings(){
 const [f,b]=streetKeys();
 const bind=(btn,token,code)=>{
  btn.setAttribute('aria-keyshortcuts',keyName(code));
  btn.title=t(token)+' · '+keyName(code);
  btn.setAttribute('aria-label',t(token));
 };
 bind($('paint'),'paintKey',f);bind($('supply'),'paintStore',b);
 put($('paint-hotkeys'),keyName(f)+'  '+t('paintKey')+'     ·     '+keyName(b)+'  '+t('paintStore'));
}
function showLoadout(){
 put($('balance'),String(wallet));
 put($('paint-status'),t(saved?'paintSaved':'session'));
 tagBindings();
 shopTiles.forEach((tile,i)=>{
  const m=markers[i],selected=weapon===i,owned=!!(locker&(1<<i)),short=wallet<m.price&&!owned;
  const action=selected?t('paintHeld'):owned?t('paintEquip'):short?t('paintNeed')+' '+(m.price-wallet):t('paintCost')+' · '+m.price;
  tile.setAttribute('aria-pressed',String(selected));
  tile.disabled=short||selected;
  put(tile.querySelector('.ta-marker-name'),m.name);
  put(tile.querySelector('.ta-purchase'),action);
  put(tile.querySelector('.ta-mark-stats'),m.range+' m · '+m.loads+' ◈ · '+(1/m.delay).toLocaleString(langs[lang],{maximumFractionDigits:1})+'/s');
  tile.setAttribute('aria-label',[m.name,t('paintKind'+i),t('paintReach')+' '+m.range+' m',t('paintVolume')+' '+m.loads,t('paintRate')+' '+(1/m.delay).toLocaleString(langs[lang],{maximumFractionDigits:1})+'/s',action].join(', '));
 });
}
function closeSupply(){
 if(phase==='supply')go();
}
function openSupply(){
 if(phase!=='play'||bay||!parked)return;
 halt();save();
 if(audio)audio.suspend().catch(()=>{});
 screen('supply');
}
function selectPaint(i){
 if(phase!=='supply'||bay||!parked||!Number.isInteger(i)||!markers[i]||i===weapon)return;
 const m=markers[i],flag=1<<i;
 if(!(locker&flag)){
  if(wallet<m.price)return;
  wallet-=m.price;locker|=flag;
 }
 weapon=i;blaster(i);street.spent=street.reload=street.wait=street.pulse=0;
 street.focus=null;
 save();showLoadout();
 put($('paint-status'),m.name+' · '+t('paintHeld')+' · '+t(saved?'paintSaved':'session'));
 $('to-street').focus({preventScroll:true});
}
function tagReset(){
 street.shots.length=0;
 street.spent=street.reload=street.wait=street.pulse=street.hit=street.step=street.aim=0;
 street.focus=null;
}
function newArena(){
 tagReset();street.elapsed=0;street.score=0;
 street.actors=[];street.near=[];
}
function stow(){
 const key=streetKeys()[0];
 keyHeld.delete(key);pressed.delete('paint');
 touches.forEach((action,id)=>{if(action==='paint')touches.delete(id)});
 $('paint').classList.remove('ta-held');
 tagReset();
}
function baseOptions(){
 const foot=!bay&&!!parked;
 $('paint').hidden=$('supply').hidden=!foot||editing;
 if(foot){
  tagBindings();
  if(phase==='play')placeKit();
 }
}
function placeKit(){
 const foot=!bay&&parked&&phase==='play'&&!editing;
 if(!foot||anchors.length<11)return;
 const fire=$('paint'),shop=$('supply');
 const pad=dialog.clientWidth,H=dialog.clientHeight;
 const right=pad-safeRight-(H<470?9:14),left=safeLeft+(H<470?9:14);
 const base=H-safeBottom-(H<400?10:17);
 const used=anchors.slice(),mid=(right+left)*.5;
 const position=(el,side)=>{
  const w=el.offsetWidth,h=el.offsetHeight,front=side?right-w:left;
  const low=base-2*(anchors[0].h+(H<400||pad<440?6:9))-h;
  const rows=[low,low-h-7,base-h,base-2*h-7,safeTop+71,H*.46,H*.55,H*.28,H*.31];
  const spots=[front,side?right-w*1.8:left+w*.8,mid-w*.5,side?left:right-w,mid+(side?7:-w-7)];
  const inside=(x,y)=>x>=safeLeft+3&&y>safeTop+3&&x+w<pad-safeRight-3&&y+h<=base+2;
  const fits=(x,y)=>inside(x,y)&&allowedSpot({x,y,w,h},used,-1);
  const row=rows.find(y=>fits(front,y));
  const fallback=()=>spots.flatMap(x=>rows.map(y=>({x,y,w,h}))).find(b=>fits(b.x,b.y));
  const box=Number.isFinite(row)?{x:front,y:row,w,h}:fallback();
  if(!box)return false;
  pinButton(el,box);used.push(box);return true;
 };
 const side=!!prefs.layout;
 const leftOK=position(shop,side),rightOK=position(fire,!side);
 if(!leftOK||!rightOK){
  // Try the remaining margins if a custom layout has moved the driving controls.
  const pair=[shop,fire],y=clamp(H*.51,safeTop+48,H-safeBottom-48);
  pair.forEach((el,i)=>{
   const w=el.offsetWidth,h=el.offsetHeight;
   const x=(side?!i:i)?right-w:left;
   const options=[y,y-48,y+48,H*.26,H*.72,base-h,safeTop+9].flatMap(row=>[x,mid-w-4,mid+4].map(col=>({x:col,y:row,w,h})));
   const box=options.find(b=>b.x>=safeLeft+2&&b.x+w<=right+2&&b.y>=safeTop+4&&b.y+h<=base+3&&!anchors.some(a=>overlaps(b,a))&&(i===0||!overlaps(b,used.at(-1))));
   const defaultSpot={x,y,w,h};
   used.push(box||defaultSpot);
   pinButton(el,box||defaultSpot);
  });
 }
}
const storeKey='ta.progress.v1';
let xp=0,best=0,deliveries=0,chosen=0,saved=true,muted=true,mode=1,phase='off',priorMode=-1;
const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=999999999?n:0;
try{
 const raw=localStorage.getItem(storeKey),old=raw&&raw.length<180?JSON.parse(raw):{};
 xp=valid(old.xp);best=valid(old.best);deliveries=valid(old.deliveries);chosen=xp>=3200&&((old.car===3&&!old.garage)||(old.car===7&&old.garage===2))?9:valid(old.car);
 if(!cars[chosen]||cars[chosen].need>xp)chosen=0;
 if(Number.isInteger(old.wallet)&&old.wallet>=0&&old.wallet<=999999)wallet=old.wallet;
 if(Number.isInteger(old.locker)&&old.locker>=1&&old.locker<16&&(old.locker&1))locker=old.locker;
 if(Number.isInteger(old.weapon)&&markers[old.weapon]&&(locker&(1<<old.weapon)))weapon=old.weapon;
}catch{saved=false}
function save(){
 try{localStorage.setItem(storeKey,JSON.stringify({xp,best,deliveries,car:chosen,garage:3,wallet,locker,weapon}));saved=true}catch{saved=false}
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
 node.connect(amp);amp.connect(mixBus);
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
 stopMotor();ambience?.rest();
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
 if(!radio||!prefs.track||!prefs.master||muted)return;
 const index=phase==='play'?station:bay?squad[craft].radio:chosen;
 if(tuned!==index){radio.pause();radio.src=recordings[index];tuned=index}
 if(radio.ended)return;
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
   mixBus=outputBus();
   gain=audio.createGain();gain.gain.value=0;gain.connect(mixBus);
   motor=audio.createOscillator();motor.type='triangle';motor.connect(gain);motor.start();
   overtone=audio.createOscillator();overtone.type='triangle';
   partial=audio.createGain();partial.gain.value=.13;
   subBass=audio.createOscillator();subBass.type='triangle';
   exhaust=audio.createGain();exhaust.gain.value=0;
   subBass.connect(exhaust);exhaust.connect(gain);subBass.start();
   overtone.connect(partial);partial.connect(gain);overtone.start();
   fxGain=audio.createGain();fxGain.gain.value=0;fxGain.connect(mixBus);
   ambience=soundField();
   const tyre=audio.createOscillator();skid=audio.createGain();skid.gain.value=0;
   tyre.frequency.value=678;tyre.type='triangle';tyre.connect(skid);skid.connect(fxGain);tyre.start();
   musicGain=audio.createGain();musicGain.gain.value=0;musicGain.connect(mixBus);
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
function noiseBuffer(){
 if(!noiseClip){
  noiseClip=audio.createBuffer(1,Math.ceil(audio.sampleRate*.48),audio.sampleRate);
  const samples=noiseClip.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 }
 return noiseClip;
}
// One stereo effects bed per audio context. It follows the existing simulation clock.
let mixBus,ambience;
function outputBus(){
 const bus=audio.createGain(),softLimit=audio.createWaveShaper();
 bus.gain.value=.5;
 softLimit.curve=Float32Array.of(-.961,-.959,-.956,-.952,-.946,-.937,-.922,-.898,-.865,-.815,-.733,-.625,-.5,-.375,-.25,-.125,0,.125,.25,.375,.5,.625,.733,.815,.865,.898,.922,.937,.946,.952,.956,.959,.961);
 bus.connect(softLimit);softLimit.connect(audio.destination);
 return bus;
}
function soundField(){
 const buffer=noiseBuffer(),samples=buffer.getChannelData(0);
 // Use the same spectrum at slightly different rates for a balanced stereo image.
 const breeze=audio.createPeriodicWave(samples.subarray(0,768),samples.subarray(768,1536));
 const airBus=audio.createGain(),blade=audio.createOscillator(),depth=audio.createGain();
 depth.gain.value=0;blade.frequency.value=13;
 blade.connect(depth);depth.connect(airBus.gain);airBus.connect(fxGain);blade.start();
 function channel(trafficVoice,bearing){
  const route=trafficVoice?fxGain:airBus;
  const wave=audio.createOscillator(),filter=audio.createBiquadFilter(),amp=audio.createGain();
  const pan=audio.createStereoPanner?.();
  if(trafficVoice){
   wave.setPeriodicWave(audio.createPeriodicWave(new Float32Array(9),Float32Array.of(0,1,.33,.25,.56,.24,.26,.12,.11)));
   filter.type='lowpass';
  }else{
   wave.setPeriodicWave(breeze);
   filter.type='bandpass';
  }
  wave.frequency.value=trafficVoice?71:3;
  filter.Q.value=trafficVoice?.4:.78;filter.frequency.value=420;
  amp.gain.value=0;
  wave.connect(filter);filter.connect(amp);
  if(pan){pan.pan.value=bearing;amp.connect(pan);pan.connect(route)}else amp.connect(route);
  wave.start();
  return (volume,pitch,cutoff,direction)=>{
   const time=audio.currentTime;
   amp.gain.setTargetAtTime(volume,time,volume>0?.031:.017);
   if(volume<=0)return;
   wave.frequency.setTargetAtTime(pitch,time,.068);
   filter.frequency.setTargetAtTime(cutoff,time,.064);
   if(pan&&direction!==undefined)pan.pan.setTargetAtTime(direction,time,.051);
  };
 }
 const left=channel(false,-.66),right=channel(false,.66),near=channel(true,0);
 let lastStep=-1,vehicle=null,at=0,ax=0,az=0;
 function tread(h,speed){
  const beat=Math.floor((street.step+pi*.42)/pi),strike=lastStep>=0&&beat!==lastStep;
  lastStep=beat;
  if(!strike||speed<.36||h.y>ground(h.x,h.z)+.09||abs(h.vy)>.52)return;
  const now=audio.currentTime,side=beat%2?1:-1;
  const shoe=audio.createBufferSource(),heel=audio.createBiquadFilter(),level=audio.createGain();
  const pan=audio.createStereoPanner?.();
  shoe.buffer=buffer;shoe.playbackRate.value=.68+speed*.025+side*.054;
  heel.type='lowpass';heel.Q.value=1.48;
  heel.frequency.setValueAtTime(side>0?1560:1360,now);
  heel.frequency.exponentialRampToValueAtTime(270,now+.032);
  heel.frequency.exponentialRampToValueAtTime(98,now+.13);
  level.gain.setValueAtTime(0,now);
  level.gain.linearRampToValueAtTime(.23+.019*speed,now+.004);
  level.gain.exponentialRampToValueAtTime(.13,now+.025);
  level.gain.exponentialRampToValueAtTime(.0001,now+.139);
  shoe.connect(heel);heel.connect(level);
  if(pan){pan.pan.value=side*.19;level.connect(pan);pan.connect(fxGain)}else level.connect(fxGain);
  shoe.onended=()=>{shoe.disconnect();heel.disconnect();level.disconnect();pan?.disconnect()};
  shoe.start(now,side>0?.19:.02);shoe.stop(now+.15);
 }
 function passBy(h,inside){
  // Keep one spatial voice for the nearest audible vehicle, including its stop at a light.
  let d2=32*32;
  const car=traffic.reduce((found,item)=>{
   if(item.hidden)return found;
   const x=item.x-h.x,z=item.z-h.z,r=x*x+z*z;
   if(r>=d2)return found;
   d2=r;return item;
  },null);
  if(!car){near(0);vehicle=null;return}
  const dx=car.x-h.x,dz=car.z-h.z,d=Math.sqrt(d2+1),dt=clock-at;
  const rate=vehicle===car&&dt>.001?Math.min(14,hypot(car.x-ax,car.z-az)/dt):car.speed;
  vehicle=car;ax=car.x;az=car.z;at=clock;
  const vx=rate*sin(car.a)-h.v*sin(h.a),vz=rate*cos(car.a)-h.v*cos(h.a);
  const ratio=343/(343+clamp((dx*vx+dz*vz)/d,-86,86));
  const side=dx*(eye?.c??cos(h.a))-dz*(eye?.s??sin(h.a));
  const fade=(1-d/33)**2/(1+d*.064),motorHz=51+(car.style||0)*4.3+rate*5.8;
  near((inside?.039:.091)*fade,ratio*motorHz,inside?310:560+rate*49,clamp(side/d,-.94,.94));
 }
 function rest(){depth.gain.setTargetAtTime(0,audio.currentTime,.018);left(0);right(0);near(0);lastStep=-1;vehicle=null}
 function road(speed,ratio){
  if(!prefs.effects||!prefs.master){rest();return}
  depth.gain.setTargetAtTime(0,audio.currentTime,.03);
  const h=hero,inside=!parked&&cam===2,pace=clamp(ratio,0,1.18);
  if(parked)tread(h,speed);else lastStep=-1;
  passBy(h,inside);
  const shore=clamp((Math.max(abs(h.x),abs(h.z))-L+107)/107,0,1);
  const wash=shore*(.089+.054*sin(clock*1.14)+.017*sin(clock*2.53));
  const tyre=parked?0:pace*(.137+abs(turn)*.038+(boost?.067:0));
  const wind=tyre+wash,shell=inside?.52:1,ripple=.91+.086*sin(clock*2.92);
  const tone=(inside?.54:1)*(435+pace*1100+120*sin(clock*1.78));
  left(shell*wind*ripple,2.61+pace*4.3,tone);
  right(shell*wind*(1.82-ripple),2.96+pace*4.89,tone*1.137);
 }
 function flight(v){
  if(air.repair||!prefs.effects||!prefs.master){rest();return}
  near(0);vehicle=null;lastStep=-1;
  const shell=cam===2,pace=clamp(v,0,1.22);
  // Rotor and tread pulses run on audio time, even when graphics slow down.
  const pulseHz=craft<2?26*(craft?4:3)/tau:craft===2?29*3/tau:craft===5?abs(hero.v)*4/tau:0;
  blade.frequency.setTargetAtTime(pulseHz,audio.currentTime,.05);
  depth.gain.setTargetAtTime(craft<2?.56:craft===2?.23:craft===5?.41*pace:0,audio.currentTime,.031);
  const pressure=craft<2?.138+.112*pace:craft===2?.097+.123*pace:
   craft===5?.058+.165*pace:(.107+.216*pace)*(craft===4?1.11:.91);
  const thrust=pressure*(shell?.51:1),pitch=(craft===5?1.72:3.94)+pace*(craft<2?2.93:4.36);
  const filter=(craft===0?363:craft===1?478:craft===2?688:craft===5?272:craft===3?825:1240)*(shell?.52:1)*(1+pace*.85);
  const gust=sin(clock*3.65)*.087;
  left(thrust*(1+gust),pitch,filter);
  right(thrust*(1-gust),pitch*1.118,filter*1.118);
 }
 return {rest,road,flight};
}
function crashSound(level,kind){
 if(muted||!audio||!fxGain||prefs.effects===0)return;
 const time=audio.currentTime,scale=clamp(level,.12,1);
 const clip=noiseBuffer();
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),env=audio.createGain();
 src.buffer=clip;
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
 const exotic=carIndex>=5,gears=driverGears[carIndex];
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
 ambience.road(speed,rpm);
 const now=audio.currentTime,volume=prefs.master*prefs.engine/10000*(cam===2?.79:1),thrust=exotic?.113:.092;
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
 if(audio){audio.close().catch(()=>{});mixBus=ambience=noiseClip=subBass=exhaust=partial=null;audio=gain=motor=overtone=musicGain=fxGain=skid=null}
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
// Only glass ribbons use a signed shade in WebGL. The sign is stripped at the vertex.
function paneShade(k){return simple?k:-k}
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
   quad(color,[X,y,z-d*.45],[X,y,z+d*.45],[X,y+hh,z+d*.45],[X,y+hh,z-d*.45],paneShade(s>0?.73:1.05));
   quad(color,[x-w*.45,y,Z],[x+w*.45,y,Z],[x+w*.45,y+hh,Z],[x-w*.45,y+hh,Z],paneShade(s>0?.95:.84));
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
// Mounted fixtures stay in the block mesh. Only the face of a nearby signal is dynamic.
const corners=[0,1,2,3];
const signFace=(c,x,y,z,w,h,k=1)=>quad(c,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],k);
const streetColors=[0x0d7886,0xf26737,0x354579,0xe6a024,0x188464,0xce4855];
function avenueJunction(x,z,axis,signs){
 const a=axis*pi/2,s=sin(a),c=cos(a);
 const X=x+c*22.31+s*20.81,Z=z+c*20.81-s*22.31;
 if(abs(X)>L-SP*.15||abs(Z)>L-SP*.15)return;
 origin(X,0,Z,a);
 const bar=5.45,metal=0x283b4c;
 block(metal,0,.18,0,.179,6.16,.179);
 block(metal,bar/2,6.21,0,bar+.17,.16,.166);
 block(0x101d2b,bar,4.592,0,.566,1.67,.446,true);
 footprint(X,Z,.38,.38,6.38,true);
 detail(()=>{
  block(0xb6a897,0,.184,0,.43,.94,.43);
  rod(metal,[0,5.21,0],[1.96,6.296,0],.131);
  block(0xe7bb49,0,1.23,0,.196,.34,.197);
  block(0xe7bb49,0,1.98,0,.196,.34,.197);
  block(0x214776,1.416,4.932,0,1.37,.884,.115,true);
  signFace(0xf8eeca,1.416,5.031,-.07,.117,.459);
  tri(white,[1.116,5.349,-.076],[1.716,5.349,-.076],[1.416,5.729,-.076]);
  [0,1,2].forEach(i=>{
   const y=5.89-i*.477;
   signFace([0x52262a,0x66512b,0x174742][i],bar,y-.174,-.245,.354,.35);
   block(0x0d1724,bar,y+.207,-.317,.474,.062,.272,true);
  });
 });
 signs.push({x:X+c*bar,z:Z-s*bar,a,vertical:axis%2===0});
}
function junctionView(){
 const v=avenueLamp(true),h=avenueLamp(false),far=simple?74:129;
 scenes.forEach(tile=>{
  if(abs(tile.x-hero.x)>far+39||abs(tile.z-hero.z)>far+39)return;
  tile.signs?.forEach(signal=>{
   if(dist(signal,hero)>far)return;
   const lamp=signal.vertical?v:h,y=5.89-lamp*.477;
   const tint=lamp===0?0xff3828:lamp===1?0xffc438:0x38ffaf;
   origin(signal.x,0,signal.z,signal.a);
   signFace(tint,0,y-.145,-.251,.357,.296);
   if(!simple){
    signFace(tint,0,y-.182,-.252,.272,.365);
    signFace(lamp===0?0xff7a62:lamp===1?0xffec7d:0xa0ffe3,0,y-.079,-.255,.152,.158);
   }
  });
 });origin();
}
function storefront(x,z,w,d,h,kind,s,b){
 const theme=streetColors[kind%streetColors.length];
 const tint=[0x98dad8,0x79afac,0xe7b389,0x93bddd][kind%4];
 const pane=(a,r,face,side)=>{
  origin(x,0,z,a);
  const Z=face+.164;
  signFace(0x273950,0,.274,Z,r*1.91,2.646);
  signFace(tint,0,.462,Z+.017,r*1.86,1.61);
  signFace(0x1b374c,0,.352,Z+.039,1.84,2.357);
  signFace(theme,0,2.596,Z+.01,2*r,.342);
  signFace(0xffe998,0,2.8,Z+.092,1.94*r,.09);
  if(simple)return;
  detail(()=>{
   signFace(0x101e32,0,.436,Z+.072,r*1.84,.34);
   const bronze=0xe3984f;
   pairSides.forEach(t=>{
    signFace(0xc0e6e4,t*.44,.604,Z+.08,.72,1.732);
    signFace(0x294658,t*.43,.614,Z+.085,.61,1.596);
    signFace(bronze,t*.18,1.023,Z+.093,.035,.667);
    const u=t*r*.51;
    signFace(0x264055,u,.77,Z+.075,r*.672,.138);
    signFace(0x2a4153,u,1.072,Z+.068,r*.45,.103);
    signFace(0x3e6978,u,1.232,Z+.068,r*.59,.212);
    signFace(0xffdc97,u,1.812,Z+.069,r*.641,.101);
    quad(0xcce8dd,[u-t*1.8,1.25,Z+.09],[u-t*1.8,1.82,Z+.09],[u+t*.85,.949,Z+.09],[u+t*.61,.94,Z+.09]);
    signFace(0x142433,u,.319,Z+.104,.12,2.552);
    signFace(white,t*.85*r,.313,Z+.118,.131,2.578);
    block(theme,t*(r-.435),.294,Z+.284,.538,.647,.49);
    block(0x217257,t*(r-.435),.943,Z+.28,.591,.497,.586);
   });
   const crown=(kind+side)%3!==2;
   if(crown){
    block(theme,0,3.34,Z+.043,r*.731,1.379,.283,true);
    const t=Z+.2;
    signFace(0x132947,0,3.477,t,r*.687,1.087);
    const mark=(dx,clr)=>quad(clr,[dx-.5,3.713,t+.02],[dx+.095,3.713,t+.02],[dx+.5,4.298,t+.02],[dx-.095,4.298,t+.02]);
    if(kind%3===0){
     mark(-1.116,0xffc44b);mark(-.196,0xf9efd4);mark(.724,0x62e2df);
     signFace(0xcde5f3,1.73,3.744,t+.019,.083,.55);
     signFace(0xcde5f3,1.946,3.744,t+.019,.083,.55);
    }else if(kind%3===1){
     signFace(white,-.467,3.727,t+.023,.792,.377);
     signFace(0xffb84d,.048,3.834,t+.019,.273,.193);
     signFace(0xffc75e,-.423,3.624,t+.02,1.279,.057);
     [-.664,-.408,-.155].forEach(u=>signFace(white,u,4.223,t+.02,.068,.189));
     signFace(0x7fcfb8,1.175,3.824,t+.023,1.177,.161);
    }else{
     pairSides.forEach(k=>{
      quad(k>0?0x6ff0d1:white,[.1*k,3.726,t+.026],[1.225*k,3.726,t+.026],[1.736*k,4.312,t+.026],[.712*k,4.312,t+.026]);
     });
     signFace(0xffad68,0,4.147,t+.037,.303,.293);
    }
   }
   if(h>16){
    const height=h-5.5;
    signFace(0x385871,r*.93,4.53,Z+.28,.411,height);
    signFace(tint,r*.93,4.56,Z+.285,.112,height-.03);
    signFace(white,-r*.933,4.71,Z+.28,.17,height-.23);
   }
  });
 };
 pane(s*pi/2,d/2,w/2,0);
 pane(b>0?0:pi,w/2,d/2,1);
 origin();
 if(h>27&&s===1&&b===-1){
  const towerTop=h+.52;
  block(0x284359,x,towerTop,z,w*.71,3.6,d*.72,true);
  block(theme,x,towerTop+2.89,z,w*.73,.377,d*.75);
  block(0xdbf4fb,x,towerTop+3.56,z,w*.77,.24,d*.79);
  const neck=h*.28;
  pillar(0x427188,x,towerTop+3.8,z,3,neck,2.29,8);
  pillar(0xffc05a,x,towerTop+3.8+neck,z,2.56,1.877,2.744,8);
  pillar(0x365169,x,towerTop+5.66+neck,z,2.55,3.94,.14,8);
  block(0xff4431,x,towerTop+9.56+neck,z,.462,.57,.462);
 }
}

// Keep shelters and rest stops inside the kerb, away from the pedestrian paths.
function restStop(x,z,axis,key,zone){
 const a=axis*pi/2,c=cos(a),s=sin(a);
 const stand=zone==='market'||zone==='beach'||zone==='village';
 const town=zone==='city'||zone==='pier'||zone==='runway'||zone==='trackside';
 const near=axis%2;
 const side=near?5.4:(key%2?-4.8:5.3);
 const X=x+c*side+s*21.64,Z=z+c*21.64-s*side;
 const size=stand?2.22:town?3.38:2.44;
 const W=near?1:size,D=near?size:1;
 if(boxes.some(b=>abs(X-b.x)<W+b.w+.1&&abs(Z-b.z)<D+b.d+.1))return;
 origin(X,0,Z,a);
 const accent=streetColors[(key+axis)%streetColors.length];
 const wood=0xab6b43;
 if(stand){
  block(wood,0,.655,0,3.45,.86,1.294);
  pairSides.forEach(t=>{
   block(0x193946,t*1.58,.196,0,.141,2.671,.184);
   block(0x213648,t*1.13,.233,0,.644,.629,.3);
  });
  block(white,0,1.496,0,3.61,.116,1.37);
  block(accent,0,2.846,0,3.988,.26,1.956,true);
  detail(()=>{
   [-2,-1,0,1,2].forEach(k=>{
    const u=k*.731;
    const shade=k%2?white:accent;
    quad(shade,[u-.366,3.064,.194],[u+.366,3.064,.194],[u+.366,2.742,1.229],[u-.366,2.742,1.229]);
    signFace(shade,u,2.547,1.226,.731,.201);
    block([0xffcb32,0xff5233,0x32a969][(key+2+k)%3],u,1.587,.13,.47,.227,.43);
    block(0x328154,u,1.812,.119,.128,.173,.111);
   });
   signFace(accent,0,.757,.67,3.267,.608);
   signFace(0xffd26d,0,1.043,.673,2.794,.084);
   block(0xffbf5b,0,2.719,.124,1.18,.162,.124);
  });
 }else if(town){
  block(0x456371,0,.198,-.713,6.212,2.828,.151);
  signFace(0x6aadb4,0,.497,-.611,5.84,2.393);
  block(0x204555,0,3.026,0,6.632,.33,2.293,true);
  signFace(accent,0,3.031,1.182,6.571,.267);
  block(0x142839,-1.928,.462,.116,1.443,2.253,.233);
  signFace(0xfce3a5,-1.928,.638,.246,1.247,1.907);
  block(wood,.986,.712,0,3.162,.169,1.089);
  pairSides.forEach(k=>block(0x273644,k*2.957,.168,0,.181,2.974,.988));
  detail(()=>{
   pairSides.forEach(k=>block(railing,.988+k*1.25,.191,0,.216,.54,.644));
   signFace(accent,-2.232,.75,.258,.062,1.584);
   signFace(0x11475e,-1.926,2.321,.269,1.041,.095);
   [0,1,2,3,4].forEach(n=>{
    const y=.886+.283*n;
    signFace(0x233c5d,-2.225,y,.276,.128,.128);
    signFace(0x576b7c,-1.776,y+.037,.543,.061);
   });
   block(0xffda84,.36,2.98,.727,3.967,.062,.178,true);
   flat(0xedbf4a,.286,.194,1.388,5.8,.41);
   signFace(white,0,3.152,1.187,4.73,.089);
   signFace(0x213647,1.381,.347,-.596,.112,2.602);
  });
 }else{
  block(0xab6a40,0,.754,0,4.122,.168,.889,true);
  block(0xab6a40,0,1.128,-.41,4.122,.48,.131);
  pairSides.forEach(k=>{
   block(railing,k*1.817,.169,-.176,.127,1.412,.554);
   block(0x377455,k*1.878,.195,.563,.587,.717,.582);
   detail(()=>pillar(0x68a640,k*1.871,.876,.556,.469,1.78,.117,6));
  });
 }
 footprint(X,Z,W*2,D*2,stand?3.1:town?3.37:1.67);
 origin();
}
function curbScooter(x,z,axis,key){
 const a=axis*pi/2,c=cos(a),s=sin(a),X=x-c*9.28+s*21.63,Z=z-c*21.63-s*9.28;
 const w=axis%2?.51:1.16,d=axis%2?1.16:.51;
 if(boxes.some(b=>abs(X-b.x)<w+b.w+.14&&abs(Z-b.z)<d+b.d+.14))return;
 origin(X,.19,Z,a-.19);
 const enamel=streetColors[(key+axis*2)%6];
 const alloy=0x9faabb;
 flat(0x766e69,.02,.003,.014,1.883,.574);
 pairSides.forEach(k=>{
  const center=k*.674;
  const rim=(i,r)=>[center+cos(i*pi*.25)*r,.268+sin(i*pi*.25)*r,.018];
  headingMarks.slice(0,8).forEach(i=>tri(rubber,rim(i,.274),rim(i+1,.274),[center,.268,0]));
  detail(()=>{
   ring(alloy,center,.268,.031,.16,.039,8);
   block(trim,center,.175,0,.153,.164,.137);
   rod(alloy,[center,.269,.066],[.272*k,.467,0],.046);
  });
 });
 block(trim,.024,.327,0,1.103,.122,.346);
 block(enamel,-.424,.455,0,.974,.376,.403);
 block(0x162439,-.429,.828,0,.913,.166,.388);
 rod(enamel,[.404,.387,0],[.661,1.057,0],.263);
 rod(railing,[.671,.264,0],[.569,1.256,0],.089);
 block(0xffdd92,.705,.958,0,.153,.122,.196);
 detail(()=>{
  block(0x232b3d,.562,1.218,0,.097,.068,.694);
  rod(alloy,[.565,1.223,.244],[.645,1.437,.315],.026);
  block(0x365365,.65,1.435,.315,.071,.083,.151);
  block(0xff4526,-.923,.662,0,.051,.118,.164);
  if(key%3===0){
   block(0x162d3a,-.85,1.006,0,.365,.455,.483);
   block(0xffc84d,-.85,1.26,0,.369,.085,.49);
  }
 });
 footprint(X,Z,w*2,d*2,1.663);
 origin();
}
function avenueEnvironment(x,z,id,zone){
 const signs=[];
 if(mode)return signs;
 corners.forEach(axis=>avenueJunction(x,z,axis,signs));
 const axis=Math.abs(Math.imul(id+19,2654435761)>>12)%4;
 restStop(x,z,axis,id,zone);
 if(zone==='city'||zone==='market'||zone==='beach'||zone==='pier')restStop(x,z,(axis+2)%4,id+1,zone);
 if(zone!=='rice'&&zone!=='runway'){
  curbScooter(x,z,(axis+1)%4,id);
  if(zone==='city'||zone==='market'||zone==='village')curbScooter(x,z,(axis+3)%4,id+1);
 }
 origin();
 return signs;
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
    else {tower(X,Z,h,w,d,kind);storefront(X,Z,w,d,h,kind,s,b);footprint(X,Z,w+.3,d+.3,h)}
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
 const signs=avenueEnvironment(x,z,id,zone);
 const part=takeMesh(x,z,54);
 Object.assign(part,{i,j,park,ramp,boxes,signs});boxes=null;seed=runSeed;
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
 scenes=Array.from(cache.values());crowdForTiles();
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
   uniform vec2 incline;
   varying lowp vec3 tint;
   #ifdef GL_FRAGMENT_PRECISION_HIGH
    varying highp vec3 scene;
   #else
    varying mediump vec3 scene;
   #endif
   varying mediump float mist;
   varying mediump vec3 ray;
   varying lowp float pane;
   void main(){
    vec3 d=pos-eye;
    float f=d.x*basis.x+d.z*basis.y;
    float x=d.x*basis.y-d.z*basis.x;
    float z=f*basis.w-d.y*basis.z;
    float y=d.y*basis.w+f*basis.z;
    vec2 axes=vec2(x*incline.x+y*incline.y,y*incline.x-x*incline.y);
    float depthScale=lens.z>625. ? 1.+.24/(lens.z+40.) : 1.00036;
    gl_Position=vec4(axes.x*lens.x,axes.y*lens.y,z*depthScale-.24,z);
    scene=pos;tint=abs(rgb);mist=z;ray=d/lens.z;pane=step(rgb.r,-.01);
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
   varying mediump vec3 ray;
   varying lowp float pane;
   uniform sampler2D cover,grain;
   uniform vec4 car;
   uniform vec3 light;
   uniform vec2 tileOrigin;
   uniform vec2 view;
   uniform vec4 tide;
   void main(){
    float night=view.y;
    float dusk=night*(1.-night)*4.;
    vec3 haze=mix(vec3(.963,.823,.686)+vec3(-.122,0.,.141)*tide.w,vec3(.262-.04*tide.w,.255,.408),night);
    haze.g-=.04*dusk;
    vec3 base=mix(tint,tint*vec3(.36,.44,.67)+vec3(.027,.022,.066),night);
    float fog=smoothstep(32.,view.x,mist)*(1.-.31*tide.w);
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
     if(tide.z>1000.){
      float pool=max(lamps,coast);
      base+=vec3(.30,.196,.098)*(pool+pool*pool*.29)*night;
     }else if(abs(scene.z)<533.){
      float along=mod(scene.z+534.5,23.)-11.5;
      float across=abs(scene.x)-22.65;
      vec2 beam=vec2(across,along*.84);
      float flare=1.-smoothstep(0.,22.,dot(beam,beam));
      float bulb=(1.-smoothstep(.51,.82,abs(across)))*(1.-smoothstep(1.,1.4,abs(along)));
      vec2 taxi=vec2(abs(abs(scene.x)-74.)-13.,along);
      float marker=1.-smoothstep(.19,4.6,dot(taxi,taxi));
      base+=(vec3(1.,.77,.398)*(bulb*.82+flare*flare*.39)+vec3(.092,.44,1.)*marker)*night;
     }
     base+=vec3(.40,.39,.28)*cone*light.z*night;
    }
    if(pane>.5){
     // Columns align in world space, so lamps stay in place when the camera rotates.
     #ifdef GL_FRAGMENT_PRECISION_HIGH
      float wall=(scene.x+scene.z)*.412;
      float cell=floor(wall);
      float unit=floor(scene.y*.22+.37);
      float seed=fract((mod(cell,17.)*7.+mod(unit,13.)*3.+mod(cell+unit,7.)*2.)*.077);
      float frame=(1.-smoothstep(.012,.053,abs(fract(wall)-.5)))*(1.-smoothstep(35.,98.,mist));
     #else
      float seed=.26+.57*step(.61,tint.r);
      float frame=0.;
     #endif
     float glint=smoothstep(.02,.7,ray.y/max(.002,length(ray)));
     vec3 office=mix(vec3(.11,.28,.42),vec3(.46,.75,.82),glint);
     vec3 daytime=mix(tint,office,.29+.25*seed)+vec3(.17,.09,.025)*max(0.,tint.r-.32);
     vec3 shutter=mix(vec3(.043,.093,.177),vec3(.102,.278,.375),glint);
     vec3 lamp=mix(vec3(.96,.61,.265),vec3(1.,.89,.66),seed);
     lamp=mix(lamp,vec3(.55,.8,1.),step(.92,seed));
     vec3 evening=mix(shutter,lamp,step(.63-.19*tint.r,seed)*(.62+seed*.27));
     base=mix(daytime,evening,night)*(1.-.68*frame);
    }else if(scene.y<-.59&&tint.g>1.3*tint.r&&tint.b>.45){
     float shore=max(abs(scene.x),abs(scene.z))-tide.z;
     float roll=0.,chop=0.,foam=0.;
     #ifdef GL_FRAGMENT_PRECISION_HIGH
      vec2 field=scene.xz;
      roll=texture2D(grain,field*vec2(.00094,.0021)+tide.xy*.011).r-.5;
      chop=texture2D(grain,field*vec2(.0044,.0143)+vec2(roll*.023,tide.x*.014-tide.y*.008)).r-.5;
      float crest=abs(shore-3.7-tide.x*1.45-2.5*roll);
      foam=(1.-smoothstep(.12,1.67,crest))*.73+(1.-smoothstep(.35,2.,shore))*.47;
     #endif
     float reach=1.-smoothstep(5.,110.,shore+roll*12.);
     vec3 water=mix(vec3(.025,.32,.5),vec3(.164,.756,.754),reach);
     water=mix(water,water*vec3(.19,.24,.37)+vec3(.006,.03,.083),night);
     float skim=1.-clamp(abs(ray.y)/max(length(ray),.001),0.,1.);
     float sun=max(0.,dot(vec2(-.3146,.9492),ray.xz/max(length(ray.xz),.001)));
     float gleam=smoothstep(.932,1.,sun+.036*roll-.017*chop)*smoothstep(.45,.97,skim);
     vec3 ripple=mix(vec3(1.,.868,.62),vec3(.56,.73,1.),night);
     base=mix(water,haze,.29*skim*skim);
     base+=(.17*roll+.12*chop)*(1.-.67*night);
     base+=ripple*gleam*(.18+smoothstep(.04,.38,chop+roll*.7)*.62);
     base=mix(base,mix(vec3(.84,1.,.95),vec3(.215,.42,.55),night),clamp(foam+max(0.,chop-.24)*reach,0.,1.));
    }else{
     if(tint.r>.74&&tint.b<.28&&tint.g<.31)base=mix(base,tint,night*.66);
     if(scene.y>2.7&&tint.r>.77&&tint.g>.55&&tint.b<.69&&tint.g>tint.b*1.33)base=mix(base,vec3(1.,.79,.44),night*.88);
    }
    if(max(abs(scene.x),abs(scene.z))>${L+40}.)fog*=.62;
    float opacity=1.;
    if(tide.z<1000.){
     // Fade the edge of the island map into the sky canvas. Colors are premultiplied.
     opacity=(1.-smoothstep(.83,1.,mist/view.x))*(1.-smoothstep(1280.,1695.,max(abs(scene.x),abs(scene.z))));
    }
    gl_FragColor=vec4(mix(base,haze,fog)*opacity,opacity);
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
// Two reusable silhouettes. Wind is evaluated by the existing scene clock.
let cirrus,cumulus;
function vapor(shelf){
 const sheet=document.createElement('canvas');
 sheet.width=448;sheet.height=104;
 const c=sheet.getContext('2d');
 if(!c)return null;
 const frost=c.createLinearGradient(0,7,0,94);
 frost.addColorStop(0,'#fffcf5');frost.addColorStop(.32,'#fff6e5');
 frost.addColorStop(.74,'#f4e6d9');frost.addColorStop(1,'#e1c9c176');
 c.fillStyle=frost;c.beginPath();c.moveTo(3,86);
 c.bezierCurveTo(17,83,36,86,52,78);
 c.bezierCurveTo(71,70,82,76,96,68);
 if(shelf){
  c.bezierCurveTo(145,63,219,7,303,13);
  c.bezierCurveTo(225,21,200,51,157,62);
  c.bezierCurveTo(225,46,280,24,335,32);
  c.bezierCurveTo(269,33,253,57,217,62);
  c.bezierCurveTo(260,56,290,63,345,50);
  c.bezierCurveTo(300,75,235,70,275,77);
 }else{
  c.bezierCurveTo(106,55,130,52,147,58);
  c.bezierCurveTo(155,36,170,31,189,34);
  c.bezierCurveTo(211,0,262,2,273,45);
  c.bezierCurveTo(296,35,312,51,317,60);
  c.bezierCurveTo(345,53,355,67,372,76);
 }
 c.bezierCurveTo(388,76,407,83,445,86);
 c.bezierCurveTo(302,89,139,101,3,86);c.fill();
 if(!shelf){
  c.fillStyle='#829abd5c';c.beginPath();c.moveTo(78,82);
  c.quadraticCurveTo(122,65,167,72);c.bezierCurveTo(196,42,213,69,234,65);
  c.bezierCurveTo(258,52,287,71,309,68);
  c.quadraticCurveTo(343,69,372,83);c.quadraticCurveTo(197,98,78,82);c.fill();
  c.fillStyle='#fffdf4b8';c.beginPath();c.moveTo(122,61);c.quadraticCurveTo(134,50,147,57);
  c.quadraticCurveTo(159,26,189,34);c.bezierCurveTo(211,0,262,2,273,45);
  c.bezierCurveTo(254,16,218,15,196,42);c.quadraticCurveTo(167,39,151,64);c.fill();
 }
 return sheet;
}
function skybox(){
 const w=canvasW,h=canvasH,f=eye.f*h*.5,pad=eye.bank?Math.max(w,h)*.58:0;
 const y=h*.5-f*eye.ps/Math.max(.05,eye.pc),high=bay?clamp((eye.y-95)/1120,0,1):0;
 const dusk=night*(1-night)*4;
 const mix=(a,b,alpha=1)=>'rgba('+a.map((z,i)=>Math.round(z+(b[i]-z)*night)).join(',')+','+alpha+')';
 const grad=back.createLinearGradient(0,y-h*.75,0,y+h*.41);
 grad.addColorStop(0,mix([14,93-48*high,173-50*high],[5,12,39]));
 grad.addColorStop(.34,mix([53+18*dusk,158-38*high,211-12*high],[26,39,83]));
 grad.addColorStop(.5,mix([149+70*dusk,211-32*dusk,227-40*dusk],[68-19*high,71,132]));
 grad.addColorStop(.615,mix([252-35*high,219-48*dusk,178+36*high-65*dusk],[106-45*high,75,126]));
 grad.addColorStop(.647,mix([245-31*high,210-12*dusk,175+36*high],[67-10*high,65,104]));
 grad.addColorStop(.698,mix([161-40*high,197-19*high,207-9*high],[50,64,99]));
 grad.addColorStop(1,mix([50,136,161],[17,34,65]));
 back.fillStyle=grad;back.fillRect(-pad,-pad,w+2*pad,h+2*pad);
 if(night>.2){
  back.fillStyle='rgba(245,250,255,'+(night-.2)+')';
  for(let i=0;i<120;i++){
   const a=circle(3.539*i-eye.a),t=.09+.91*abs(sin(i*99)),z=cos(a)*eye.pc-t*eye.ps;
   if(z<.12)continue;
   const p=w*.5+sin(a)*f/z,q=h*.5-(t*eye.pc+cos(a)*eye.ps)*f/z,r=.9+.54*cos(i*11);
   back.fillRect(p,q,r,r);
  }
 }
 const a=circle(-.32-eye.a),t=.178-.094*dusk,z=cos(a)*eye.pc-t*eye.ps;
 if(z>.18){
  const x=w*.5+f*sin(a)/z,Y=h*.5-f*(t*eye.pc+cos(a)*eye.ps)/z,r=f*(.051-.014*night)/Math.max(.6,z);
  const glow=back.createRadialGradient(x,Y,0,x,Y,r*7);
  glow.addColorStop(0,mix([255,248,172],[201,234,255],1-night*.17));
  glow.addColorStop(.15,mix([255,243,183],[177,226,255],.926-night*.16));
  glow.addColorStop(.28,mix([255,204,132],[144,191,255],.65-night*.4));
  glow.addColorStop(.56,mix([255,172,114],[106,138,255],.28-night*.2));
  glow.addColorStop(1,mix([255,219,154],[106,138,255],0));
  back.fillStyle=glow;back.fillRect(x-7*r,Y-7*r,14*r,14*r);
  const disc=back.createLinearGradient(x,Y-r,x,Y+r);
  disc.addColorStop(0,mix([255,255,250],[248,254,255]));
  disc.addColorStop(1,mix([255,242-54*dusk,184-79*dusk],[167,207,240]));
  back.fillStyle=disc;back.beginPath();back.arc(x,Y,r,0,tau);back.fill();
  if(night>.56){
   back.fillStyle='rgba(91,142,182,'+((night-.56)*.33)+')';
   back.beginPath();back.arc(x-.32*r,Y-.23*r,.31*r,0,tau);back.fill();
   back.beginPath();back.arc(x+.42*r,Y-.46*r,.16*r,0,tau);back.fill();
   back.beginPath();back.arc(x+.23*r,Y+.39*r,.24*r,0,tau);back.fill();
  }
 }
 if(cirrus===undefined)cirrus=vapor(true);
 if(cumulus===undefined)cumulus=vapor(false);
 if(!cirrus||!cumulus)return;
 back.save();
 for(let i=0;i<16;i++){
  const thin=i%3===0;
  const a=circle(i*1.7-eye.a+(thin?.0011:.0023)*clock);
  const t=(thin?.36:.145)+sin(i*8.7)*(thin?.123:.081)-high*(thin?.14:.19);
  const z=cos(a)*eye.pc-t*eye.ps;
  if(z<.15)continue;
  const u=w*.5+sin(a)*f/z,v=h*.5-f*(t*eye.pc+cos(a)*eye.ps)/z;
  const span=f*(.47+.16*cos(i*3.8))/Math.max(.57,z),rise=span*(thin?.113:.173+.029*sin(i));
  if(u<-pad-span*.5||u>w+pad+span*.5||v<-pad-rise||v>h+pad+rise)continue;
  back.globalAlpha=(thin?.5:.82)*(1-.84*night)*(.89+.11*cos(i*19));
  back.drawImage(thin?cirrus:cumulus,u-span*.5,v-.86*rise,span,rise);
 }
 back.restore();
}
function worldView(matrix){
 eye=matrix;
 if(eye.bank){
  back.save();back.translate(canvasW*.5,canvasH*.5);back.rotate(eye.bank);
  back.translate(-canvasW*.5,-canvasH*.5);skybox();back.restore();
 }else skybox();
 if(!gl){softwareView();return}
 gl.viewport(0,0,canvasW,canvasH);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform3f(gl.getUniformLocation(program,'eye'),eye.x,eye.y,eye.z);
 gl.uniform4f(gl.getUniformLocation(program,'basis'),eye.s,eye.c,eye.ps,eye.pc);
 gl.uniform2f(gl.getUniformLocation(program,'incline'),cos(eye.bank||0),sin(eye.bank||0));
 gl.uniform4f(gl.getUniformLocation(program,'lens'),eye.f/eye.aspect,eye.f,eye.limit,night);
 const v=parked||hero;
 gl.uniform4f(gl.getUniformLocation(program,'car'),v.x,v.z,sin(v.a),cos(v.a));
 gl.uniform2f(gl.getUniformLocation(program,'tileOrigin'),windowX*SP,windowZ*SP);
 gl.uniform3f(gl.getUniformLocation(program,'light'),1/(6*SP),!bay&&shade&&!prefs.shadows?1:0,parked||bay?0:1);
 gl.uniform2f(gl.getUniformLocation(program,'view'),eye.limit,night);
 gl.uniform4f(gl.getUniformLocation(program,'tide'),sin(clock*.87),cos(clock*.87),bay?750:edge+36.5,bay?clamp((eye.y-95)/1120,0,1):0);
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
 const horizon=bay&&!preview,high=horizon?clamp((eye.y-95)/1120,0,1):0;
 const fogR=(245-31*high)*(1-lightLevel)+(67-10*high)*lightLevel;
 const fogG=210-145*lightLevel,fogB=(175+36*high)*(1-lightLevel)+104*lightLevel;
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
 const rollC=cos(eye.bank||0),rollS=sin(eye.bank||0);
 const screen=p=>[W*.5+F*(p[0]*rollC+p[1]*rollS)/p[2],H*.5-F*(p[1]*rollC-p[0]*rollS)/p[2],1/p[2]];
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
   const fog=clamp((zmin-28)/(eye.limit-28),0,.9)*(1-.31*high);
   const lit=lightLevel&&src[i+3]>.73&&src[i+4]>.52&&src[i+5]<.57&&(src[i+1]>2.7||horizon);
   const shade=lit?lightLevel*.15:lightLevel;
   const ch=(j,x)=>Math.min(255,Math.round(src[i+j]*(1-fog)*255*(1-shade*(j===5?.3:.5))+fog*x));
   const opacity=horizon?Math.round(255*clamp((eye.limit-zmin)/(eye.limit*.19),0,1)):255;
   const col=(opacity<<24)|ch(3,preview?255:fogR)|(ch(4,preview?196:fogG)<<8)|(ch(5,preview?168:fogB)<<16);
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

// Low-poly silhouettes share the same two-by-four metre collision envelope.
function trafficCab(v,shell,paint,near){
 const style=v.style,shuttle=style===1,cab=style===2,cross=style===3,van=style===4,pickup=style===5,fast=style===6;
 const roof=fleetRoof[style],tall=shuttle||van;
 const top=roof-(cab?.31:cross?.16:.1);
 const width=tall?.906:cross?.84:fast?.67:.734;
 const front=tall?1.33:cross?.89:pickup?.8:fast?.41:.62;
 const back=pickup?-.13:tall?-1.83:cross?-1.48:fast?-.93:-1.03;
 const glazing=tall?0x23425c:style===3?0x344d5d:0x233550;
 const steel=0xb2c7cb;
 const panel=(c,s,u,x,a,y,b,k=1)=>quad(c,[u*s,y,x],[u*s,y,a],[u*s,b,a],[u*s,b,x],k*(s>0?.81:1));
 const face=(c,z,x,w,y,h,k=1)=>quad(c,[x-w,y,z],[x+w,y,z],[x+w,y+h,z],[x-w,y+h,z],k);
 shell(glazing,.954,pickup?-.26:tall?-1.869:-1.45,tall?1.79:1.34,tall?.95:.88,top,back,front,width);
 block(shuttle?white:paint,0,top,(front+back)*.5,width*2,.1,front-back);
 if(cab){
  block(0x112f40,0,top+.086,-.15,.72,.11,.32);
  block(0xffea73,0,top+.19,-.15,.61,.12,.28);
 }else if(van){
  block(paint,0,.93,-.68,1.906,1.418,2.48);
  face(steel,-1.932,0,.032,1,1.29);
  face(0x173854,-1.935,0,.69,1.31,.48);
 }else if(pickup){
  block(0x202c3a,0,.96,-1.08,1.73,.064,1.52);
  block(paint,0,.94,-1.871,1.832,.212,.09);
 }else if(cross){
  block(0x253544,0,1.71,-1.554,1.616,.085,.333);
 }else if(fast){
  block(0x293548,0,1.157,-1.737,1.949,.067,.32,true);
 }
 if(shuttle||cross)face(tall?white:paint,tall?-1.9:-1.52,0,tall?.92:.76,.95,.17);
 if(near){
  face(0x142330,-2.016,0,.34,.43,.18);
  face(0xc0c3b6,-2.019,0,.26,.483,.053);
  face(0x132030,2.008,0,.307,.444,.343);
  face(steel,2.01,0,.248,.62,.071);
  face(steel,2.009,0,.094,.565,.043);
  if(shuttle){
   face(0x153b42,-1.859,0,.62,top-.29,.224);
   face(0x91f2c5,-1.864,0,.477,top-.21,.075);
   block(0xffdd85,0,top-.102,1.441,.78,.094,.092);
  }
 }
 pairSides.forEach(s=>{
  if(shuttle||cab)panel(shuttle?0xf8e89a:0x172e3b,s,1.004,-1.79,1.77,.686,.854);
  if(pickup)block(paint,s*.848,.963,-1.08,.129,.2,1.67);
  if(cross)block(trim,s*.68,top+.097,-.28,.078,.067,2.015);
  if(fast)block(paint,s*.622,.92,-1.737,.076,.261,.144);
  if(!near)return;
  if(van){
   panel(0xfaf0cc,s,.966,-1.807,.412,1.21,2.13);
   panel(0x1e718a,s,.967,-1.777,.377,1.246,1.656);
   panel(0xf4b348,s,.968,-1.44,-.96,1.419,1.896);
  }else if(shuttle){
   [-1.65,-.83,-.037,.75].forEach(i=>rod(paint,[s*.963,.964,i],[s*.914,top,i],.084));
   panel(white,s,.964,-1.83,1.32,.91,1.09);
  }else if(!pickup)rod(paint,[s*.902,.94,-.29],[s*(width+.014),top,-.28],.077);
  if(cab)[-.95,-.625,-.3,.025,.35,.675].forEach(z=>panel(white,s,1.007,z,z+.158,.694,.843));
  block(trim,s*.966,.998,front+.157,.23,.106,.15);
  panel(steel,s,.976,.024,.227,.828,.891);
  if(!pickup)panel(steel,s,.976,-.751,-.548,.828,.891);
 });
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
 const near=!simple&&dist(hero,v)<38,slowing=v.brake>0||v.stopping;
 if(v.style!==undefined)trafficCab(v,shell,paint,near);
 else{
  shell(windowColor,.955,-1.45,1.34,.88,1.52,-1.03,.62,.73);
  block(paint,0,1.52,-.2,1.47,.1,1.68);
 }
 if(v.dent)scuffs(v,1,2);
 if(slowing)block(0xff4324,0,.98,v.style===4||v.style===1?-1.956:-1.479,.724,.088,.061);
 for(const s of [-1,1]){
  block(slowing?0xff5b34:0xd62f21,s*.61,.61,-1.97,.51,.21,.09);
  block(0xfff7bd,s*.61,.64,1.97,.5,.18,.1);
  if(near&&v.style===undefined){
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
// Small paint blasters share a mesh in the shop, the runner's hands and the first-person view.
const paintModels=[];
function blaster(n){
 if(paintModels[n])return paintModels[n];
 const gun=markers[n],long=n>0,wide=n===3,scope=n===2;
 const steel=0x485568,navy=0x152132,light=0xe5e8d6,color=gun.trim;
 const muzzle=[.32,.49,.73,.45][n];
 return paintModels[n]=bake(()=>{
  block(navy,0,-.06,.073,.111,.129,.34,true);
  block(steel,0,.048,.066,.112,.068,.362,true);
  block(color,0,.052,.07,.119,.05,.345,true);
  block(navy,0,.105,.065,.075,.015,.323,true);
  block(0xbac5c8,0,.12,-.067,.025,.033,.033);
  block(navy,0,.116,.189,.018,.025,.021);
  block(gun.paint,0,.141,.189,.014,.008,.018);
  rod(navy,[0,0,-.025],[0,-.201,-.081],.089);
  block(steel,0,-.221,-.08,.11,.034,.112,true);
  block(0x0b1529,0,-.134,.014,.045,.021,.125,true);
  block(steel,0,-.129,.072,.04,.07,.026);
  if(long){
   block(0x273449,0,.005,-.215,.08,.075,.24,true);
   block(steel,0,-.088,-.324,.119,.197,.075,true);
   block(color,0,.07,-.233,.104,.047,.177,true);
   block(navy,0,-.157,.138,.112,.184,.096,true);
   block(gun.paint,0,-.154,.138,.114,.032,.097,true);
  }
  if(scope){
   block(navy,0,.122,.051,.062,.042,.189,true);
   block(0x293548,0,.158,.056,.105,.094,.268,true);
   block(navy,0,.15,-.102,.13,.119,.065,true);
   block(gun.paint,0,.166,-.136,.099,.082,.008,true);
   block(0x8ab7bc,0,.148,.181,.12,.11,.081,true);
   pillar(steel,0,.252,.071,.037,.035,.037,10);
  }else{
   const size=wide?.105:.073;
   pillar(navy,0,.108,.01,.035,.049);
   pillar(color,0,.143,.01,.037,.051,size,10);
   pillar(gun.paint,0,.194,.01,size,.036,size,10);
   pillar(steel,0,.23,.01,size,.02,size,10);
  }
  const tube=x=>{
   const at=long?.24:.23;
   block(steel,x,-.008,(muzzle+at)*.5,.078,.076,muzzle-at+.01,true);
   block(navy,x,-.019,muzzle-.024,.107,.098,.098,true);
   block(0xff8624,x,-.008,muzzle+.025,.11,.08,.04,true);
   block(gun.paint,x,.014,muzzle+.046,.054,.034,.01);
  };
  if(wide){tube(.052);tube(-.052)}
  else tube(0);
  if(long){
   block(navy,0,-.041,.304,wide?.196:.13,.163,.149,true);
   block(color,0,-.004,.311,wide?.207:.14,.107,.143,true);
  }
  pairSides.forEach(d=>{
   block(color,d*.057,-.042,.012,.015,.068,.167);
   block(gun.paint,d*.068,-.022,.006,.014,.021,.082);
   [0,1,2,3].forEach(i=>block(0x273242,d*.063,.054,.113+.03*i,.011,.044,.014));
  });
 });
}
function showPaintModels(){
 if(shopPreview)return;
 const old=buffer;
 try{
  shopTiles.forEach((tile,i)=>{
   const ctx=tile.querySelector('canvas').getContext('2d');
   if(!ctx)return;
   const yaw=-1.938,p=.212,d=[1.94,2.11,2.32,2.11][i],z=[.082,.052,.185,.052][i];
   buffer=[];place(blaster(i));
   softwareView(ctx,{x:-d*sin(yaw),y:Math.tan(p)*d+.025,z:z-d*cos(yaw),s:sin(yaw),c:cos(yaw),pc:cos(p),ps:sin(p),limit:99,f:6.65},true);
  });
  shopPreview=true;
 }finally{buffer=old;origin()}
}
const outfitBlue=[0x15889e,0x344e92,0x9c507d,0x55c8a7,0x866acf,0xd65942,0xffbb38,0x3177b1,0xe8843d];
const faces=[0xcb845e,0xe6a170,0x9d5f40,0xf6b588,0x974f31];
function arenaRunner(p,step,color,main){
 const n=main?0:p.index,y=p.y||0,low=simple&&!main||!main&&p.distance>28;
 const bob=abs(step)*.039,hit=!main&&p.tag>0,skin=faces[n%faces.length];
 const b=hit?.21:0,stride=(main?.287:.179)*step,k=main?1:.89+.022*(n%7);
 origin(p.x,0,p.z,p.a);
 if(!prefs.shadows)disk(0x343849,0,ground(p.x,p.z)+.038,0,.39,.26,8);
 origin(p.x,y,p.z,p.a,k);
 const suit=hit?markers[p.ink].paint:color,pants=main?0x24304a:n%2?0x31445a:0x232635,hair=n%4?0x221d27:0x4b362c;
 pairSides.forEach(d=>{
  const strideZ=d*stride,lift=Math.max(0,-d*cos(main?street.step:p.walk))*.155*Math.min(abs(stride)*8,1);
  const z=strideZ+.006,toeY=.067+lift,heel=[d*.121,toeY+.038,z];
  const knee=[d*.125,.45+bob+lift*.31,z*.56+.084+(hit?.051:0)];
  const top=[d*.115,.858+bob-b*.73,-b*.33];
  if(low)rod(pants,top,heel,.165);
  else{rod(pants,top,knee,.178);rod(0x25374e,knee,heel,.147)}
  block(main?0xf0ebde:0x243449,d*.12,toeY-.059,z+.062,.167,.115,.297);
  if(!low){
   block(main?0xff8439:0xc5d3d8,d*.12,toeY-.064,z+.062,.173,.035,.304);
   block(0x101d32,d*.128,.41+bob+lift*.31,knee[2]+.06,.135,.105,.043);
  }
  const arm=[d*.237,1.337+bob-b,0];
  const elbow=main?[d*.262,1.163+bob,.147]:[d*(.27+b),1.061+bob,-strideZ];
  const palm=main?[d>0?.151:.106,1.26+bob,(d>0?.35:.508)]:[d*(.29+b),.878+bob+b*3,.081-strideZ+b*.35];
  rod(suit,arm,elbow,.148);
  rod(skin,elbow,palm,.119);
  if(!low)block(main?0x172431:skin,palm[0],palm[1]-.06,palm[2],.129,.129,.16);
 });
 origin(p.x,y+k*(bob-b),p.z,p.a,k,0,hit?.17*p.turn:0);
 block(pants,0,.724,0,.414,.217,.287);
 block(suit,0,.864,0,.437,.532,.292);
 block(0x202f3b,0,.872,0,.459,.064,.309);
 block(skin,0,1.363,.002,.174,.137,.182);
 block(skin,0,1.452,.016,.296,.332,.303);
 block(hair,0,1.502,-.099,.318,.277,.099);
 block(main?0xff7224:hair,0,1.738,.002,.334,.107,.328);
 if(!low){
  block(main?0x203754:0x26324a,0,1.574,.177,.309,.078,.042);
  block(main?0x52e4db:0xaab8c3,-.071,1.601,.201,.108,.03,.009);
  block(0x253244,.063,1.488,.166,.102,.014,.016);
  block(0x202c43,0,1.081,.155,.389,.233,.046);
  block(hit?0xffffff:0xffdb85,0,1.226,.185,.278,.043,.017);
  block(0x0f273e,0,.951,-.167,.388,.398,.114);
  block(0x355269,0,1.054,-.223,.332,.249,.062);
  block(main?0xffac5f:0x8affdc,0,1.213,-.254,.281,.044,.032);
  pairSides.forEach(s=>block(0x182e3a,s*.155,.973,.179,.045,.404,.068));
  if(main||n%2===1)block(main?0xff9540:suit,0,1.727,.207,.318,.043,.179);
 }else block(warm,0,1.175,.152,.231,.081,.043);
 if(main){
  const kick=street.pulse;
  place(blaster(weapon),.147,1.314+kick*.34,.399-kick*.45,1,0,kick*.73);
 }
 origin();
}
// Keep walkers local to the street tiles already in memory. Lanes retain their identity as the player moves.
function crowdForTiles(){
 const saved=new Map(street.actors.map(actor=>[actor.key,actor]));
 const crowd=[];
 scenes.forEach(tile=>{
  const x=tile.i*SP,z=tile.j*SP,key=tileID(tile.i,tile.j);
  if(mode?abs(x-hero.x)>SP*2.32||abs(z-hero.z)>SP*2.32:
   abs(tile.i+.5-windowX)>2||abs(tile.j+.5-windowZ)>2)return;
  const resident=(slot,along,left,right,fixed,phase,pace)=>{
   const id=key*8+slot,prior=saved.get(id);
   if(prior){crowd.push(prior);return}
   const n=Math.abs((Math.imul(id+17,1103515245)^Math.imul(key+143,12345))>>5);
   const a=phase+clock*pace;
   crowd.push({key:id,along,left,right,fixed,phase:a,pace,index:n,turn:1,walk:a*6,tag:0,ink:0,x:0,y:0,z:0,a:0,distance:Infinity});
  };
  const n=(key*37.13)%51;
  resident(0,false,z+15,z+57,x+12.27,n,1.73);
  resident(1,true,x+15,x+57,z+12.29,n*2.47,1.5);
  resident(2,false,z+15,z+57,x+59.71,n*1.32+41,1.35);
  resident(3,true,x+15,x+57,z+59.72,n*1.70,1.22);
  if(!mode){
   resident(6,false,z+17,z+55,x+13.097,n*1.337+17,1.41);
   if(key%3===0)resident(7,true,x+15,x+57,z+13.13,n*2.54+6,1.76);
   else resident(7,false,z+15,z+57,x+58.939,n*.93+1.19,1.94);
  }
  const cross=key%2?2.09:1.65;
  const enter=mode?11.1:12.27,leave=mode?11.27:12.27;
  resident(4,true,x-enter,x+leave,z+58.6,8.85+(key%5),cross);
  resident(5,false,z-enter,z+leave,x+58.6,21.1+(key%8),1.74);
 });
 street.actors=crowd;moveCrowd(0);
}
function moveCrowd(dt){
 const near=[];
 street.actors.forEach(p=>{
  const span=p.right-p.left;
  const advance=dt*p.pace*(p.tag>.8?.16:p.tag>0?2.45:1);
  if(!mode&&(p.key%8===4||p.key%8===5))crossWithLight(p,span);
  else p.phase=(p.phase+advance)%(span*2);
  p.turn=p.phase<span?1:-1;
  p.walk+=advance*3.3;p.tag=Math.max(0,p.tag-dt);
  const pos=p.left+(p.turn>0?p.phase:span*2-p.phase);
  p.x=p.along?pos:p.fixed;p.z=p.along?p.fixed:pos;
  p.distance=dist(p,hero);
  if(p.distance>(parked?83:simple?38:67))return;
  p.a=p.along?p.turn*pi/2:p.turn>0?0:pi;
  p.y=ground(p.x,p.z);
  if(blocked(p.x,p.z,true)||parked&&dist(parked,p)<1.6)return;
  if(traffic.some(c=>!c.hidden&&abs(p.x-c.x)<(c.vertical?1.4:2.2)&&abs(p.z-c.z)<(c.vertical?2.2:1.4)))return;
  near.push(p);
 });
 street.near=near;
}
// Return the first obstruction along a finite paint trace. World props use the same footprints as collisions.
function streetCover(start,end){
 let limit=1;
 const dx=end.x-start.x,dy=end.y-start.y,dz=end.z-start.z;
 const slab=(x,y,z,vx,vz,w,h,l)=>{
  let front=0,back=limit;
  const clip=(q,v,min,max)=>{
   if(abs(v)<.00001)return q>=min&&q<=max;
   const a=(min-q)/v,b=(max-q)/v;
   front=Math.max(front,Math.min(a,b));back=Math.min(back,Math.max(a,b));
   return front<=back;
  };
  if(clip(x,vx,-w,w)&&clip(z,vz,-l,l)&&clip(y,dy,0,h))limit=front;
 };
 const midX=start.x+dx*.5,midZ=start.z+dz*.5;
 scenes.forEach(tile=>{
  if(abs(tile.x-midX)>39+abs(dx)*.5||abs(tile.z-midZ)>39+abs(dz)*.5)return;
  tile.boxes.forEach(b=>{
   if(b.coast||abs(b.x-midX)>b.w+abs(dx)*.5||abs(b.z-midZ)>b.d+abs(dz)*.5)return;
   slab(start.x-b.x,start.y,start.z-b.z,dx,dz,b.w,b.h,b.d);
  });
 });
 const car=(v,personal)=>{
  if(!v||v.hidden||abs(v.x-midX)>abs(dx)*.5+4||abs(v.z-midZ)>abs(dz)*.5+4)return;
  const x=start.x-v.x,z=start.z-v.z,c=cos(v.a),s=sin(v.a),model=cars[carIndex];
  const top=personal?[1.79,2.26,1.91,1.92,1.53,1.46,1.31,1.24,1.36,1.44][carIndex]:fleetRoof[v.style]||1.63;
  slab(x*c-z*s,start.y-(v.y||0),x*s+z*c,dx*c-dz*s,dx*s+dz*c,personal?model.w:1,top,personal?model.l:2);
 };
 if(parked)car(parked,true);
 traffic.forEach(v=>car(v,false));
 return clamp(limit,0,1);
}
function sightline(){
 const h=hero,theta=camHeading;
 return {x:h.x+sin(theta)*.21+cos(theta)*.123,y:h.y+1.35,z:h.z+cos(theta)*.21-sin(theta)*.123};
}
function paintTarget(axis=camHeading,spread=false){
 const h=hero,m=markers[weapon],origin=sightline();
 const cone=spread?.033:(cam===4?.58:1)*m.cone;
 let subject=null,best=Infinity;
 street.near.forEach(p=>{
  const d=dist(origin,p);
  if(p.tag>0||d>m.range||d<.58)return;
  const theta=abs(circle(Math.atan2(p.x-origin.x,p.z-origin.z)-axis));
  const rank=theta+d*.0016-(!spread&&street.focus===p?.035:0);
  if(rank>=best||theta>cone+Math.min(.13,.24/d))return;
  if(streetCover(origin,{x:p.x,y:p.y+1.18,z:p.z})<1)return;
  subject=p;best=rank;
 });
 return subject;
}
function paintFire(){
 if(!parked||bay||phase!=='play'||street.wait>0||street.reload>0)return;
 const m=markers[weapon],start=sightline(),target=paintTarget();
 const aim=target?Math.atan2(target.x-start.x,target.z-start.z):camHeading;
 let hits=0;
 const trace=(delta=0)=>{
  const subject=delta===0?target:paintTarget(aim+delta,true);
  const end=subject?{x:subject.x,y:subject.y+1.18,z:subject.z}:
   {x:start.x+sin(aim+delta)*m.range,z:start.z+cos(aim+delta)*m.range,y:1.28};
  const f=streetCover(start,end);
  const hit={x:start.x+(end.x-start.x)*f,y:start.y+(end.y-start.y)*f,z:start.z+(end.z-start.z)*f};
  if(street.shots.length<12)street.shots.push({start,end:hit,life:.17,hue:weapon});
  if(f<1){burst(hit,m.paint,6);return}
  if(subject){
   subject.tag=1.31;subject.ink=weapon;
   hits++;burst(hit,m.paint,15);
  }
 };
 trace();
 if(weapon===3){trace(-.104);trace(.104)}
 if(hits){
  const reward=Math.min(hits*10,999999-wallet);
  street.hit=.19;street.score+=hits;wallet+=reward;
  chime(800,1380,.108,.037);
  toast(t('paintHit')+'  ·  +'+reward+' '+t('paintWallet'),.91);
 }
 chime(m.tone*1.9,m.tone*.225,.127,.055);chime(m.tone*.45,m.tone*.16,.108,.062);
 street.wait=m.delay;street.pulse=.12;
 if(++street.spent>=m.loads)street.reload=1.28;
 street.focus=null;
}
function paintTick(dt){
 street.shots=street.shots.filter(q=>(q.life-=dt)>0);
 street.wait=Math.max(0,street.wait-dt);
 street.pulse=Math.max(0,street.pulse-dt);
 street.hit=Math.max(0,street.hit-dt);
 if(street.reload>0){
  street.reload=Math.max(0,street.reload-dt);
  if(!street.reload){street.spent=0;chime(610,910,.063,.025)}
 }
 street.step+=dt*Math.min(13,abs(hero.v)*2.19);
 street.aim=towards(street.aim,held('paint')?1:0,dt*6);
 if(held('paint'))paintFire();
}
function streetFigures(){
 if(parked&&cam!==2&&cam!==4)arenaRunner(hero,sin(street.step)*Math.min(1,abs(hero.v)/2),0x25c5b1,true);
 street.near.forEach(p=>{
  if(p.distance<.59||p.distance>(parked?80:simple?34:58))return;
  arenaRunner(p,p.waiting?0:sin(p.walk),outfitBlue[p.index%outfitBlue.length],false);
 });
 street.shots.forEach(q=>{
  const a=q.start,b=q.end,u=1-q.life/.17;
  const at=f=>[a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,a.z+(b.z-a.z)*f];
  const end=Math.min(1,.23+u*1.38),head=at(end);
  rod(markers[q.hue].paint,at(Math.max(0,end-.28+u*.16)),head,.034);
  block(0xffffda,...head,.047,.052,.074);
 });
 origin();
}
function streetView(){
 const h=hero,s=sin(camHeading),c=cos(camHeading);
 const walk=clamp(abs(h.v)/8,0,1),tilt=street.pulse*.21;
 const bob=sin(street.step*2)*walk*(cam===4?.009:.026),side=cos(street.step)*walk*.017;
 const eyeMode=cam===2||cam===4;
 const high=cam===1,shoulder=cam===3;
 const lean=eyeMode?side:high?0:shoulder?clamp(.56*canvasW/canvasH,.435,.73):.38;
 const range=eyeMode?0:high?7.66:shoulder?1.74:4.97;
 const climb=high?6.88:shoulder?.68:1.325;
 const height=h.y+(eyeMode?1.663+bob:1.226),kick=shake*sin(clock*42)*.113;
 const spot=(d,f)=>({x:h.x-s*d+c*lean*f,z:h.z-c*d-s*lean*f});
 if(eyeMode){
  const forward=cam===4?.22:.064;
  const point=spot(-forward,1);
  const lock=cam===4&&street.focus;
  if(lock){
   const x=lock.x-point.x,z=lock.z-point.z;
   const elevation=Math.atan2(height-lock.y-1.21,hypot(x,z));
   return camera(point.x,height+kick,point.z,Math.atan2(x,z),elevation-tilt,3.15);
  }
  return camera(point.x,height+kick,point.z,camHeading,.042-tilt,cam===4?3.15:1.67+street.aim*.19);
 }
 let t=1;
 const obstruction=headingMarks.slice(1).find(k=>{
  const p=spot(range*k/12,k/12);
  return blocked(p.x,p.z,true,0,height+climb*k/12,true);
 });
 if(obstruction)t=clamp((obstruction-1.25)/12,.061,1);
 const p=spot(range*t,t);
 const lift=climb*t+Math.max(0,1.2-range*t)*.7;
 const pitch=high?.525:shoulder?.141:.159;
 return camera(p.x,height+lift+bob*.3+kick,p.z,camHeading,pitch+(1-t)*.14-tilt*.33,high?1.88:shoulder?1.96:1.84);
}
function handsInView(view){
 if(cam!==2)return;
 const walk=clamp(abs(hero.v)/8,0,1),reach=street.aim;
 const bob=sin(street.step*2)*.027*walk-street.reload*.104;
 const sway=cos(street.step)*.029*walk;
 const x=.177+Math.min(.022,width/height*.01)+sway-reach*.12,y=-.233+reach*.068+bob;
 const z=.506-street.pulse*.44;
 origin(view.x,view.y,view.z,view.a,1,street.pulse*.58,street.reload*.16);
 rod(0x11857d,[.338,-.41,.146],[x+.041,y-.141,z-.111],.146);
 rod(0x1d3947,[x+.041,y-.141,z-.111],[x,y-.098,z-.027],.141);
 block(0x18273a,x-.013,y-.131,z-.042,.134,.1,.144);
 rod(0x25bc9a,[-.31,-.49,.19],[x-.157,y-.163,z+.04],.125);
 rod(0x17273b,[x-.157,y-.163,z+.04],[x-.051,y-.035,z+.143],.112);
 place(blaster(weapon),x,y,z,1,-.103+reach*.066,street.pulse*.297);
 if(street.pulse>.037){
  const color=markers[weapon].paint,tip=z+[.38,.55,.8,.52][weapon];
  block(color,x-.087,y-.02,tip,.122,.164,.169);
  block(0xffefbd,x-.089,y+.031,tip-.02,.079,.078,.1);
 }
 origin();
}
function paintDisplay(w,h,sx,sy){
 const s=street,m=markers[weapon],c=markerColors[weapon],cx=w*.5,cy=h*.5;
 const scope=cam===4;
 hud.save();
 if(scope){
  const r=Math.min(w,h)*.399;
  const tint=hud.createRadialGradient(cx,cy,r*.72,cx,cy,r*1.14);
  tint.addColorStop(0,'#10252208');tint.addColorStop(.6,'#253b455e');tint.addColorStop(.735,'#061119f0');tint.addColorStop(1,'#040d16ef');
  hud.fillStyle=tint;hud.fillRect(0,0,w,h);
  ringMark(cx,cy,r*.91,0,tau,'#132030',5);
  ringMark(cx,cy,r*.88,0,tau,'#8ef9d27d',1);
  pairSides.forEach(k=>{
   strokeMark(cx+k*r*.9,cy,cx+k*27,cy,'#07161abb',2);
   strokeMark(cx,cy+k*r*.9,cx,cy+k*27,'#07161abb',2);
   headingMarks.slice(3,10).forEach(i=>{
    const f=i*r*.077*k,side=i%3?4:8;
    strokeMark(cx+f,cy-side,cx+f,cy+side,'#b1ffe6df',1);
    strokeMark(cx-side,cy+f,cx+side,cy+f,'#b1ffe6df',1);
   });
  });
 }
 const target=s.focus&&screenPoint(s.focus,1.21);
 if(target&&target.x>9&&target.x<w-9&&target.y>13&&target.y<h-10){
  const {x,y,z}=target,d=Math.round(s.focus.distance);
  const r=clamp(h*eye.f*.37/z,13,54);
  const color=s.reload?'#efd899':c;
  fourCorners.forEach(([a,b])=>{
   strokeMark(x+r*a,y+r*b,x+r*.54*a,y+r*b,'#0f1821c5',3.7);
   strokeMark(x+r*a,y+r*b,x+r*a,y+r*.54*b,'#0f1821c5',3.7);
   strokeMark(x+r*a,y+r*b,x+r*.54*a,y+r*b,color,2.1);
   strokeMark(x+r*a,y+r*b,x+r*a,y+r*.54*b,color,2.1);
  });
  const under=y+r+13;
  if(under<h-18){
   panel(x-24,under-9,48,18,6,'#0a1d2bf5');
   text(d+' m',x,under,11,'#e0fff5','center',42);
  }
 }
 const r=6+s.pulse*47+Math.min(abs(hero.v),8)*.29;
 const cross=s.hit>0?gold:ice;
 ringMark(cx,cy,r,0,tau,'#08172ba3',3.5);
 ringMark(cx,cy,r,0,tau,cross,1.35);
 pin(cx,cy,2,s.hit?gold:c);
 pairSides.forEach(k=>{
  strokeMark(cx+k*(r+1),cy,cx+k*(r+8),cy,cross,1.4);
  strokeMark(cx,cy+k*(r+1),cx,cy+k*(r+8),cross,1.4);
 });
 if(s.hit>0)fourCorners.forEach(([dx,dy])=>strokeMark(cx+dx*10,cy+dy*10,cx+dx*17,cy+dy*17,gold,3));
 const ammo=m.loads-s.spent;
 panel(sx-52,sy-23,104,42,12);
 text(s.reload?t('paintReload'):m.name+'  '+ammo+'/'+m.loads,sx,sy-11,12,ice,'center',94);
 text('◈ '+wallet+'   ·   '+s.score+' '+t('paintHit'),sx,sy+2,10,'#ffdc92','center',94);
 panel(sx-43,sy+10,86,4,2,'#384957');
 const ratio=s.reload?1-s.reload/1.28:ammo/m.loads;
 if(ratio>.01)panel(sx-43,sy+10,86*ratio,4,2,s.reload?gold:c);
 hud.restore();
}
function drawThings(){
 origin();buffer=[];
 if(parked)vehicle(parked,cars[carIndex].paint,carIndex,true);
 if(!parked&&cam<2)vehicle(hero,cars[carIndex].paint,carIndex,true);
 streetFigures();
 if(!mode)junctionView();
 for(const v of traffic)if(!v.hidden&&hypot(v.x-hero.x,v.z-hero.z)<(simple?45:112))vehicle(v,v.color,0,false);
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
// Each direction has a green interval, an amber interval and a pause before crossing traffic starts.
const lightPeriod=38,greenSpan=15.2,stopAt=17.55;
const lightTime=vertical=>clock+7+(vertical?lightPeriod/2:0);
const avenueLamp=vertical=>{
 const tick=lightTime(vertical)%lightPeriod;
 return tick<greenSpan?2:tick<stopAt?1:0;
};
const fleetRoof=[1.62,2.23,1.82,1.89,2.36,1.78,1.48];
const fleetColors=[0xf3e6cc,0x367388,0xdf4644,0x3f5474,0x179376,0xb5c7dd,0x956994,0xf9a251,0x56abc3];
// The trapezoid under this velocity profile covers two blocks. Approaches stay in their own lanes.
function convoyTarget(v){
 const t=lightTime(v.vertical),u=clamp(t%lightPeriod-v.delay,0,16),ease=2.75,tail=16-ease;
 const distance=u<ease?u*u/(2*ease):u<tail?u-ease*.5:tail-(16-u)**2/(2*ease);
 v.stopping=u<.075||u>tail;
 return v.depart+v.sign*2*SP*(Math.floor(t/lightPeriod)+distance/tail);
}
function avenueTraffic(rows){
 return rows.flatMap((v,i)=>[0,1,2].map(n=>{
  const style=(i*5+n*3+abs(v.street))%7;
  const offset=(abs(v.street)*3+n+(v.sign<0?3:1))%4;
  const color=style===2?0xffbe24:style===1?[0x17b099,0x2781c5,0xf06a30][n]:fleetColors[(7*i+13*n)%9];
  const car={...v,style,color,delay:((8*i+7*n)%13)*.119,depart:offset*SP-v.sign*(17.48+style*.13)};
  car.pos=convoyTarget(car);
  return car;
 }));
}
function avenueVelocity(v,dt){
 const target=convoyTarget(v);
 const pace=clamp((target-v.pos)*v.sign/Math.max(.0001,dt),0,11.95);
 return pace*clamp(1-v.brake,.025,1);
}
function crossWithLight(p,span){
 const now=lightTime(!p.along),repeat=Math.floor(now/lightPeriod);
 const delay=.38+(p.index%9)*.22;
 const progress=clamp((now%lightPeriod-delay)/14.65,0,1);
 p.waiting=progress===1||progress===0;
 p.phase=span*(progress+(repeat+p.index)%2);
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
 return mode?cars:avenueTraffic(cars);
}
const districts=[['beach',-N,-N],['city',0,0],['village',34,-17],['park',-37,26],['market',-17,-N+4],['pier',9,N-6],['runway',N-4,8],['rice',-76,68],['trackside',62,54]];
let districtIndex=0;
// Ground contact is the origin. Each moving assembly has its own local pivot.
const craftMeshes=[];
function buildCraft(type){
 const snow=0xf3f6ee,steel=0x8fa6ba,ink=0x132239,carbon=0x243649,cyan=0x27ddd4,
  gold=0xffc333,red=0xf53637,navy=0x15458d,blue=0x168ab1,orange=0xff6629,
  sides=[-1,1],parts={};
 // Loft the airframe from elliptical stations [z,y,half-width,half-height,upper,lower].
 function loft(x,rows,n=10){
  let prev;
  for(const [z,y,w,h,c,lower=c] of rows){
   const points=Array.from({length:n},(_,i)=>[x+w*cos(i*tau/n),y+h*sin(i*tau/n),z]);
   if(prev)for(let i=0;i<n;i++){
    const j=(i+1)%n,t=(i+.5)*tau/n;
    quad(i<n/2?c:lower,prev[i],prev[j],points[j],points[i],.857+.229*sin(t)-.106*cos(t));
   }
   prev=points;
  }
 }
 function panel(c,a,b,d,e,h){
  const down=p=>[p[0],p[1]-h,p[2]],A=down(a),B=down(b),D=down(d),E=down(e);
  quad(c,a,b,d,e);quad(c,A,B,D,E,.61);
  quad(c,a,b,B,A,.75);quad(c,e,d,D,E,.86);
  quad(c,b,d,D,B,.71);quad(c,e,a,A,E,.73);
 }
 // Sloping fin with an inset red and white pennant on each face.
 function fin(c,x,y,z,f,X,Y,Z,F,tip){
  const at=(u,v,s,r=.04)=>[x+(X-x)*v+s*r,y+(Y-y)*v,z+(Z-z)*v+u*((f-z)*(1-v)+(F-Z)*v)];
  for(const s of sides){
   const band=(t,l,b,r,h)=>quad(t,at(l,b,s,.048),at(r,b,s,.048),at(r,h,s,.048),at(l,h,s,.048));
   quad(c,at(0,0,s),at(1,0,s),at(1,1,s),at(0,1,s),s>0?.88:1);
   band(tip,0,.86,1,1);band(snow,.29,.56,.76,.63);band(red,.29,.63,.76,.7);
   tri(tip,at(.1,.06,s,.049),at(.95,.26,s,.049),at(.81,.45,s,.049));
  }
  for(const u of [0,1])quad(c,at(u,0,1),at(u,1,1),at(u,1,-1),at(u,0,-1),.75);
  quad(tip,at(0,1,1),at(1,1,1),at(1,1,-1),at(0,1,-1));
 }
 function tipLight(x,y,z,r){block(x<0?0xff301b:0x29ff94,x,y,z,r,r*.63,r*1.7,true)}
 function wheelAt(x,z,r,w,base,topX=x){
  if(base)rod(steel,[x,r,z],[topX,base,z-.08],w*.4);
  const s=x<0?-1:1,at=(i,h,b)=>[x+b*s*w,r+sin(i*tau/10)*h*r,z+cos(i*tau/10)*h*r];
  for(let i=0;i<10;i++){
   quad(ink,at(i,1,-.5),at(i+1,1,-.5),at(i+1,1,.5),at(i,1,.5));
   quad(carbon,at(i,1,.5),at(i+1,1,.5),at(i+1,.58,.5),at(i,.58,.5),.78);
   tri(steel,at(i,.58,.5),at(i+1,.58,.5),at(i,0,.5),i%2?.84:1);
   tri(ink,at(i,1,-.5),at(i+1,1,-.5),at(i,0,-.5));
  }
 }
 function rotor(count,length,w,axis,color){
  for(let i=0;i<count;i++){
   const a=i*tau/count;
   const p=(t,f,h=0)=>{
    const u=length*f*cos(a)-t*w*sin(a),v=length*f*sin(a)+t*w*cos(a);
    return axis===1?[u,h,v]:axis===0?[h,v,u]:[u,v,h];
   };
   const blade=(c,l,r,a,b)=>quad(c,p(-a,l),p(-b,r),p(b,r,w*.11),p(a,l,w*.11));
   blade(steel,.013,.19,.22,.19);blade(carbon,.18,.92,.46,.57);blade(color,.92,1,.57,.41);
  }
 }
 function helicopter(combat){
  const c=combat?0x54777a:orange,lower=combat?0x324d55:snow,accent=combat?gold:navy;
  const tip=combat?-6.32:-5.45,top=combat?3.39:3.09;
  loft(0,[[tip,1.96,0,0],[tip+.15,1.96,.105,.16,c],[tip+1.05,1.86,.16,.2,c,lower],
   [tip+1.45,1.82,.19,.23,accent],[ -1.23,1.45,.44,.43,c,lower]],8);
  fin(c,0,1.43,tip-.06,tip+1.04,0,top-.1,tip-.15,tip+.22,accent);
  block(red,0,top-.1,tip,.095,.08,.1);
  const nose=combat?3.62:3.03;
  loft(0,[[-2.08,1.55,.29,.27],[-1.25,1.55,.88,.8,c,lower],[-.64,1.55,1.04,.99,c,lower],
   [.22,1.53,1.08,1,c,lower],[.97,1.49,1.05,.95,c,lower],[1.97,1.45,.91,.85,0x275576,lower],
   [nose-.47,1.29,.6,.57,0x376780,lower],[nose,1.19,.02,.04,c,lower]],12);
  for(const s of sides){
   const T=tip+1.17;
   panel(c,[0,1.92,T-.4],[s*1.38,1.95,T-.35],[s*1.38,1.95,T-.01],[0,1.92,T+.3],.068);
   tipLight(s*1.34,1.94,T-.19,.088);
   // Wrap-around canopy panes and sliding rear doors.
   quad(0x153550,[s*.972,1.49,-.94],[s*1.094,1.49,.87],[s*.889,2.16,.87],[s*.791,2.16,-.94]);
   quad(0x4789a8,[s*.85,1.99,-.9],[s*.966,1.99,.82],[s*.905,2.13,.82],[s*.812,2.13,-.9]);
   rod(c,[s*1.09,1.42,.11],[s*.878,2.22,.11],.075);
   rod(c,[s*1.073,1.45,.98],[s*.767,2.21,.98],.093);
   rod(ink,[s*.92,1.48,1.94],[s*.687,2.086,1.97],.072);
   rod(steel,[s*.67,2.13,1.91],[s*.406,1.72,nose-.51],.051);
   rod(accent,[s*.96,1.308,-.99],[s*1.084,1.308,.92],.116);
   block(steel,s*1.079,1.37,-.48,.048,.04,.186);
   // Turbine housing, dark exhaust and intake.
   loft(s*.51,[[-1.66,2.14,.235,.222],[-1.2,2.21,.26,.26,steel],[-.69,2.32,.361,.34,c],
    [.45,2.34,.35,.33,c],[.63,2.34,.277,.247,accent],[.638,2.34,0,0,ink]],8);
   lens(s*.51,2.14,-1.67,.223,ink,9);
   lens(s*.51,2.14,-1.68,.144,carbon,9);
   rod(accent,[s*.51,2.666,-.565],[s*.51,2.679,.398],.063);
   if(combat){
    panel(c,[s*.86,1.51,-.36],[s*2.66,1.38,-.62],[s*2.66,1.38,.014],[s*.86,1.51,.76],.138);
    tipLight(s*2.64,1.39,-.24,.096);
    rod(gold,[s*2.323,1.422,-.548],[s*2.323,1.422,.124],.068);
    for(const x of [1.45,2.18]){
     rod(carbon,[s*x,1.31,-.15],[s*x,.99,-.15],.14);
     loft(s*x,[[-1.06,.99,.02,.02],[-.96,.99,.205,.21,ink],[.73,.99,.205,.21,carbon],
      [.84,.99,.204,.21,gold],[.95,.99,.185,.18,steel],[.96,.99,0,0,ink]],8);
    }
    wheelAt(s*1.09,.49,.275,.22,1.05,.68);
   }else{
    for(const z of [-.93,1.2])rod(steel,[s*.58,.88,z],[s*1.08,.06,z+.05],.096);
    rod(carbon,[s*1.08,.06,-1.74],[s*1.08,.06,1.65],.12);
    rod(steel,[s*1.08,.065,1.65],[s*1.08,.319,2.07],.115);
    block(snow,s*.962,1.29,-1.1,.043,.395,.12);
    block(snow,s*.971,1.417,-1.1,.049,.12,.411);
   }
  }
  rod(c,[0,2.44,1],[0,2.314,1.96],.075);
  rod(c,[0,2.314,1.96],[0,1.86,nose-.47],.075);
  rod(c,[0,1.86,nose-.47],[0,1.16,nose],.075);
  pillar(carbon,0,2.48,0,.24,top-2.52,.11);
  pillar(steel,0,top-.08,0,.275,.131,.177);
  rod(carbon,[0,1.961,tip+.38],[.35,1.961,tip+.38],.087);
  if(combat){
   wheelAt(0,-1.84,.182,.148,1.56);
   block(ink,0,.739,2.51,.47,.34,.46,true);
   block(carbon,0,.792,3.05,.132,.129,1.185,true);
   lens(.17,.907,2.754,.079,gold,8);
  }else{
   pillar(carbon,0,.547,2.22,.218,.426,.17);
   lens(0,.759,2.442,.128,0xfff7c2,9);
  }
 }
 function airplane(big){
  const c=big?snow:red,accent=big?blue:gold;
  if(big){
   loft(0,[[-13,3.04,.03,.03],[-12.12,3.02,.49,.48,navy],[-10.45,2.95,.765,.77,blue,navy],
    [-7.32,2.62,1.31,1.34,c,blue],[8.64,2.62,1.31,1.34,c,steel],[10.23,2.59,1.21,1.23,c,steel],
    [11.58,2.45,.928,.88,c,steel],[12.62,2.346,.515,.432,c,steel],[13,2.33,.01,.03,c,steel]],16);
   fin(navy,0,3.1,-12.62,-7.96,0,7.03,-12.89,-11.6,cyan);
   rod(blue,[0,3.942,-7.36],[0,3.942,8.69],.114);
   for(const s of sides){
    panel(snow,[0,3.09,-12.28],[s*4.94,3.43,-12.7],[s*4.94,3.43,-11.85],[0,3.09,-9.84],.138);
    panel(snow,[s*.74,2.1,-2.13],[s*12.75,2.99,-5.48],[s*12.75,2.99,-4.17],[s*.74,2.1,3.22],.242);
    panel(steel,[s*1.15,2.154,-2.28],[s*12.68,3.02,-5.59],[s*12.68,3.02,-5.31],[s*1.15,2.154,-1.43],.108);
    panel(0xcedde2,[s*1.15,2.166,2.69],[s*12.75,3.024,-4.51],[s*12.75,3.024,-4.13],[s*1.15,2.166,3.143],.105);
    fin(blue,s*12.74,2.78,-5.52,-4.15,s*12.94,4.43,-5.96,-5.41,cyan);
    quad(navy,[s*11,2.909,-5.06],[s*12.721,3.033,-5.558],[s*12.721,3.033,-4.124],[s*11,2.909,-3.074]);
    quad(cyan,[s*10.528,2.88,-4.928],[s*10.879,2.909,-5.029],[s*10.879,2.909,-3.019],[s*10.528,2.88,-2.782]);
    tipLight(s*12.77,2.96,-4.24,.147);
    // Paired turbofan nacelles with a striped spinner, cowling and fan.
    const x=4.32*s;
    rod(steel,[x,2.31,.026],[x,1.39,1.59],.33);
    loft(x,[[-.65,1.414,.245,.245],[-.12,1.414,.514,.514,carbon],[.739,1.414,.826,.826,steel],
     [2.61,1.414,.876,.876,navy],[2.94,1.414,.874,.874,cyan],[3.08,1.414,.822,.822,steel],[3.086,1.414,0,0,ink]],12);
    lens(x,1.414,-.67,.266,ink,10);
    for(let j=0;j<9;j++){
     const a=j*tau/9;
     tri(0x66788d,[x,1.414,3.109],[x+.755*cos(a),1.414+.755*sin(a),3.109],[x+.71*cos(a+.336),1.414+.71*sin(a+.336),3.109]);
    }
    lens(x,1.414,3.139,.141,snow,9);
    for(let i=0;i<20;i++){
     const z=i*.79-6.98;
     quad(ink,[s*1.326,2.704,z],[s*1.326,2.704,z+.324],[s*1.301,3.042,z+.324],[s*1.301,3.042,z]);
    }
    rod(blue,[s*1.312,2.469,-7.33],[s*1.312,2.469,8.65],.12);
    quad(navy,[s*1.314,2.39,-7.34],[s*1.314,2.39,8.65],[s*1.239,2.085,8.65],[s*1.239,2.085,-7.34]);
    for(const z of [-6.27,7.14])quad(0xd6e7ec,[s*1.14,1.87,z],[s*1.14,1.87,z+.643],[s*1.221,3.24,z+.643],[s*1.221,3.24,z]);
    quad(ink,[s*.033,2.81,12.31],[s*.775,2.81,11.93],[s*.72,3.37,11.26],[s*.033,3.37,11.66]);
    quad(0x2e516c,[s*.84,2.81,11.88],[s*1.138,2.81,10.73],[s*1.013,3.37,10.29],[s*.751,3.37,11.24]);
   }
  }else{
   loft(0,[[-4.58,1.59,.071,.083],[-4.15,1.54,.221,.258,c,snow],[-1.62,1.34,.493,.46,c,snow],
    [-.56,1.45,.722,.67,c,snow],[1.473,1.47,.733,.645,c,snow],[2.981,1.62,.585,.524,c,snow],[3.429,1.626,.326,.349,navy],[3.93,1.63,.069,.077,snow]],10);
   loft(0,[[-1.23,1.64,.416,.166],[-.24,2.011,.678,.715,0x285578],[.92,2.029,.707,.675,0x276a94],[1.918,1.749,.536,.316,0x264457]],10);
   fin(c,0,1.55,-4.53,-2.55,0,3.33,-4.55,-3.76,accent);
   for(const s of sides){
    panel(red,[0,1.52,-4.34],[s*2.01,1.57,-4.44],[s*2.01,1.57,-3.91],[0,1.52,-3.09],.104);
    panel(snow,[0,2.734,-.67],[s*5.56,2.773,-.738],[s*5.56,2.773,.494],[0,2.734,1.018],.136);
    panel(red,[s*4.37,2.798,-.755],[s*5.57,2.799,-.761],[s*5.57,2.799,.512],[s*4.37,2.798,.656],.184);
    flat(navy,s*4.05,2.804,-.021,.219,1.372);flat(gold,s*4.267,2.806,-.021,.109,1.359);
    tipLight(s*5.551,2.749,.27,.091);
    rod(steel,[s*.49,1.043,-.28],[s*3.39,2.68,.061],.082);
    rod(snow,[s*.707,1.728,.272],[s*.628,2.67,.276],.068);
    rod(snow,[s*.63,1.791,1.535],[s*.535,2.65,.921],.068);
    rod(gold,[s*.733,1.465,-.556],[s*.748,1.465,1.406],.068);
    rod(gold,[s*.126,1.524,-4.44],[s*.733,1.465,-.556],.067);
    wheelAt(s*.98,.081,.255,.198,1.087,.469);
   }
   wheelAt(0,2.454,.206,.169,1.202);
  }
 }
 function fighter(){
  const c=0x7696a8,deep=0x354d68;
  loft(0,[[-5.84,1.39,.138,.24],[-4.53,1.5,.865,.65,deep],[-2.25,1.51,1.021,.841,c,deep],
   [.81,1.657,.823,.741,c,deep],[2.91,1.695,.647,.563,c,steel],[4.26,1.69,.449,.437,c,deep],
   [5.78,1.72,.107,.135,deep],[6.298,1.744,.012,.012,steel]],12);
  loft(0,[[-1.8,2.21,.117,.079],[-.187,2.242,.493,.433,c],[.842,2.273,.58,.68,0x154961],
   [1.821,2.252,.501,.625,0x2d647c],[2.965,2.118,.371,.265,0x508899],[3.398,2.03,.082,.097,ink]],10);
  for(const s of sides){
   // Twin fins lean away from the centerline, behind swept wings and inlet shoulders.
   panel(c,[s*.55,1.92,-3.51],[s*5.04,1.615,-3.224],[s*5.04,1.615,-2.28],[s*.598,1.968,2.94],.173);
   panel(deep,[s*4.26,1.697,-3.316],[s*5.08,1.65,-3.256],[s*5.08,1.65,-2.24],[s*4.26,1.713,-1.246],.128);
   panel(orange,[s*4.24,1.722,-3.30],[s*4.47,1.716,-3.29],[s*4.47,1.716,-1.425],[s*4.24,1.744,-1.226],.042);
   panel(0x4a6881,[s*.84,1.647,-5.95],[s*2.97,1.66,-5.85],[s*2.97,1.66,-5.18],[s*.93,1.683,-3.212],.092);
   panel(orange,[s*2.56,1.69,-5.90],[s*2.88,1.69,-5.86],[s*2.88,1.69,-5.065],[s*2.56,1.69,-4.777],.035);
   fin(deep,s*.84,1.717,-5.39,-2.021,s*1.661,3.876,-5.84,-4.895,orange);
   rod(deep,[s*1.34,1.913,-3.49],[s*4.26,1.704,-3.32],.105);
   tri(deep,[s*1.459,1.906,-2.869],[s*3.983,1.736,-2.964],[s*1.71,1.919,-.153]);
   tri(orange,[s*1.857,1.918,-2.81],[s*2.989,1.865,-2.838],[s*1.975,1.955,-1.403]);
   tipLight(s*5.021,1.639,-2.398,.115);
   loft(s*.593,[[-6.12,1.491,.483,.448],[-5.65,1.491,.558,.487,carbon],[-5.537,1.491,.558,.494,steel],
    [-4.84,1.491,.644,.616,deep],[-1.16,1.392,.69,.574,c,deep],[.836,1.33,.584,.502,deep],[.849,1.33,0,0,ink]],10);
   lens(s*.593,1.491,-6.132,.441,ink,10);
   lens(s*.593,1.491,-6.138,.335,orange,10);
   lens(s*.593,1.491,-6.145,.18,gold,10);
   rod(steel,[s*.48,2.483,1.987],[s*.143,2.857,1.987],.048);
   block(deep,s*2.72,1.28,-1.428,.173,.413,.881,true);
   loft(s*2.72,[[-2.606,1.245,.102,.102],[-.171,1.245,.107,.107,steel],[.226,1.245,0,0,orange]],6);
  }
 }
 const armor=0x69846d,olive=0x475f51,light=0x9db18a,sand=0xc3b581;
 function tank(){
  block(olive,0,.428,-.144,2.682,.816,5.88,true);
  panel(armor,[-1.693,1.405,-3.228],[1.693,1.405,-3.228],[1.693,1.405,2.25],[-1.693,1.405,2.25],.365);
  panel(light,[-1.679,1.399,2.218],[1.679,1.399,2.218],[1.679,.991,3.33],[-1.679,.991,3.33],.217);
  // Closed track belts, idlers and segmented side skirts.
  for(const s of sides){
   const path=[[-3.34,.907],[-3.34,.428],[-2.68,.012],[2.592,.012],[3.279,.59],[3.279,.983],[2.904,1.155],[-3.09,1.155]];
   const point=(i,x)=>[x*s,path[i%8][1],path[i%8][0]];
   for(let i=0;i<8;i++){
    quad(0x222e36,point(i,1.089),point(i,1.784),point(i+1,1.784),point(i+1,1.089),i%2?.79:1);
    tri(ink,point(i,1.781),point(i+1,1.781),[s*1.781,.57,0]);
   }
   for(let i=-3;i<=3;i++){
    const x=s*1.796;
    const at=(k,r)=>[x,.473+sin(k*tau/10)*r,i*.81+cos(k*tau/10)*r];
    for(let k=0;k<10;k++){
     quad(armor,at(k,.343),at(k+1,.343),at(k+1,.156),at(k,.156),.83+.23*sin(k*tau/10));
     tri(carbon,at(k,.156),at(k+1,.156),at(k,0));
    }
    block(i%3===1?olive:i===-1?sand:armor,s*1.72,.824,i*.844,.211,.513,.81,true);
   }
   for(const t of [-1,1])for(let i=0;i<4;i++)block(steel,s*1.44,.479+i*.118,t>0?3.284:-3.35,.681,.046,.04);
   block(ink,s*1.112,1.247,-3.219,.772,.213,.22,true);
   block(red,s*1.165,1.288,-3.341,.414,.097,.042);
   block(ink,s*1.241,1.19,2.894,.427,.242,.214,true);
   block(snow,s*1.241,1.239,3.013,.286,.138,.051);
   for(let j=0;j<5;j++)block(carbon,s*.675,1.404,-2.9+j*.146,.942,.046,.078);
  }
  pillar(olive,0,1.395,0,1.15,.117,1.15,12);
 }
 function turret(){
  const rim=[[-1.089,-1.69],[1.089,-1.69],[1.467,-.61],[1.167,.797],[.589,1.538],[-.589,1.538],[-1.167,.797],[-1.467,-.61]];
  const at=(i,r,y)=>[rim[i%8][0]*r,y,rim[i%8][1]*r];
  for(let i=0;i<8;i++){
   quad(olive,at(i,.79,1.486),at(i,1,1.749),at(i+1,1,1.749),at(i+1,.79,1.486));
   quad([olive,armor,light,armor,olive,light,olive,armor][i],at(i,1,1.749),at(i,.81,2.336),at(i+1,.81,2.336),at(i+1,1,1.749));
   tri(armor,at(i,.81,2.336),at(i+1,.81,2.336),[0,2.336,0]);
  }
  pillar(olive,-.39,2.313,-.39,.491,.159,.479,10);
  pillar(light,-.39,2.457,-.39,.369,.068,.368,10);
  block(carbon,.513,2.275,-.19,.446,.318,.36);
  block(cyan,.513,2.387,-.002,.304,.11,.028);
  rod(carbon,[.789,2.212,-.85],[.827,2.946,-.901],.038);
  for(const s of sides){
   block(olive,s*.829,1.84,-1.554,.673,.499,.48,true);
   block(gold,s*.821,1.976,-1.804,.394,.097,.028);
  }
  block(ink,0,1.759,-1.692,.617,.486,.059);
  lettering('07',1.821,-1.724,.067,snow);
  loft(0,[[1.098,1.92,.315,.317],[1.683,1.92,.265,.275,olive],[1.801,1.92,.162,.162,carbon],
   [2.597,1.92,.161,.161,light],[2.621,1.92,.198,.198,olive],[3.095,1.92,.197,.197,olive],
   [3.155,1.92,.126,.126,carbon],[4.912,1.92,.126,.126,armor],[5.115,1.92,.129,.129,gold],
   [5.185,1.92,.179,.179,carbon],[5.633,1.92,.179,.179,carbon],[5.646,1.92,0,0,ink]],8);
 }
 function drone(){
  loft(0,[[-.932,.53,.124,.156],[-.585,.54,.41,.29,red],[.426,.548,.413,.341,carbon],[.88,.51,.169,.155,red],[.89,.51,0,0,gold]],6);
  block(red,0,.425,-.623,.479,.157,.247,true);
  block(0xffec62,0,.484,.805,.403,.082,.11);
  for(const s of sides)for(const k of sides){
   rod(carbon,[.192*s,.425,.299*k],[s*.946,.609,.799*k],.148);
   block(red,s*.946,.559,.799*k,.233,.149,.225,true);
  }
 }
 parts.body=bake(()=>{
  if(type<2)helicopter(type===1);
  else if(type<4)airplane(type===3);
  else if(type===4)fighter();
  else if(type===5)tank();
  else drone();
 });
 if(type<=1){
  parts.main=bake(()=>rotor(type===0?3:4,type===0?4.884:5.573,.292,1,gold));
  parts.tail=bake(()=>rotor(3,.604,.085,0,red));
 }else if(type===2)parts.prop=bake(()=>rotor(3,1.304,.214,2,gold));
 else if(type===3)parts.gear=bake(()=>{
  wheelAt(0,9,.35,.39,1.95);
  for(const s of sides)for(const z of [-2.69,-1.77])wheelAt(s*1.83,z,.416,.45,2.047);
 });
 else if(type===4){
  parts.gear=bake(()=>{for(const s of sides)wheelAt(s*1.09,-1.523,.287,.227,1.422,.691);wheelAt(0,2.953,.21,.158,1.233)});
  parts.jet=bake(()=>{for(const s of sides)loft(s*.593,[[-.55,0,.009,.009],[-.128,0,.221,.221,0x59d7fc],[-.005,0,.314,.314,0xfff6bd]],8)});
 }else if(type===5){
  parts.turret=bake(turret);
  parts.hubs=bake(()=>{
   for(const s of sides){
    const x=1.801*s;
    quad(steel,[x,-.047,-.113],[x,-.047,.113],[x,.047,.113],[x,.047,-.113]);
    quad(sand,[x,.172,-.053],[x,.281,-.053],[x,.281,.053],[x,.172,.053]);
   }
  });
 }
 else if(type===6)parts.prop=bake(()=>rotor(2,.479,.139,1,red));
 if(type===1||type>=4)parts.spark=bake(()=>{
  const r=type===5?.468:.28;
  loft(0,[[-r*.4,0,.09,.09],[r*.62,0,r,r,type===6?0xff4826:0xfff9be],[r*3.1,0,0,0,gold]],6);
 });
 return parts;
}
function drawCraft(v,type,enemy=false,preview=false){
 const parts=craftMeshes[type]||(craftMeshes[type]=buildCraft(type));
 const a=v.a||0,c=cos(a),s=sin(a),pitch=v.pitch||0,roll=v.roll||0,
  pc=cos(pitch),ps=sin(pitch),rc=cos(roll),rs=sin(roll),
  spin=v.rotor||0,hit=preview?0:clamp((v.hit||0)*4,0,.78);
 const yaw=v.turret||0;
 // Rotations about the component axis are followed by a rigid airframe transform.
 function mount(mesh,x=0,y=0,z=0,axis=0,b=0){
  const C=cos(b),S=sin(b);
  for(let i=0;i<mesh.length;i+=6){
   const m=mesh[i],n=mesh[i+1],q=mesh[i+2];
   const u=x+(axis===1?m*C+q*S:axis===3?m*C-n*S:m);
   const h=y+(axis===2?n*C-q*S:axis===3?m*S+n*C:n);
   const w=z+(axis===1?q*C-m*S:axis===2?n*S+q*C:q);
   const X=u*rc-h*rs,Y=u*rs+h*rc,Z=w*pc-Y*ps;
   const red=mesh[i+3],green=mesh[i+4],blue=mesh[i+5],accent=enemy&&type!==6&&green>red&&blue>red;
   buffer.push(v.x+X*c+Z*s,(v.y||0)+Y*pc+w*ps,v.z+Z*c-X*s,
    (accent?.984:red)*(1-hit)+hit,(accent?.243:green)*(1-hit)+hit*.6,(accent?.147:blue)*(1-hit)+hit*.23);
  }
 }
 mount(parts.body);
 if(type<2){
  mount(parts.main,0,type===0?3.09:3.39,0,1,spin);
  mount(parts.tail,.36,1.961,(type===0?-5.45:-6.32)+.38,2,spin*2.8);
 }else if(type===2)mount(parts.prop,0,1.63,3.614,3,spin);
 else if(type===3||type===4){
  if(preview||(v.y||0)<4)mount(parts.gear);
  if(type===4&&v.v>75)mount(parts.jet,0,1.491,-6.144);
 }else if(type===5){
  mount(parts.turret,-sin(yaw)*(v.flash>0?.135:0),0,-cos(yaw)*(v.flash>0?.135:0),1,yaw);
  for(let i=-3;i<=3;i++)mount(parts.hubs,0,.473,i*.81,2,-3*spin);
 }
 else if(type===6){
  for(const i of [-1,1])for(const k of [-1,1])mount(parts.prop,.946*i,.754,.799*k,1,spin*i*k);
 }
 if(v.flash>0&&parts.spark){
  const reach=type===5?5.55:type===1?3.66:type===4?6.3:.92;
  mount(parts.spark,reach*sin(yaw),type===5?1.92:type===1?.87:type===4?1.76:.51,reach*cos(yaw),1,yaw);
 }
 origin();
}

// Flight and armor range. Static scenery is baked once for both renderers.
function buildIsland(){
 const savedBuffer=buffer,savedPose=[ox,oy,oz,Math.atan2(sn,cs),ss,tilt,lean];
 const obstacles=[],paper=0xfff3db,red=0xec5343,orange=0xf7a331,ice=0xe4eef0,glass=0x25577b,
  steel=0x465b6c,road=0x566270,paint=0xffd250,base=0x9faea9;
 const shadows=!prefs.shadows;
 const solid=(x,z,w,d,h)=>obstacles.push({x,z,w:w*.5,d:d*.5,h});
 function shadeAt(x,z,w,d,h,c=0x70877a){
  if(!shadows)return;
  const r=Math.min(29,h*.52),a=x-w/2,b=x+w/2,u=z-d/2,v=z+d/2,y=.059;
  quad(c,[a,y,u],[a+r,y,u-.6*r],[b+r,y,u-.6*r],[b,y,u]);
  quad(c,[b,y,u],[b+r,y,u-.6*r],[b+r,y,v-.6*r],[b,y,v]);
 }
 function plinth(c,x,z,w,d,h,shadow=0x70877a){
  solid(x,z,w,d,h);shadeAt(x,z,w,d,h,shadow);block(c,x,0,z,w,h,d);
 }
 function tree(x,z,h){
  const t=x+sin(z)*.55;
  solid(x,z,1.3,1.3,h);
  if(shadows&&!simple)disk(0x578652,x+h*.37,.034,z-h*.22,h*.44,h*.21,5);
  rod(0x925639,[x,.01,z],[t,h,z],.55);
  for(let k=0;k<6;k++){
   const a=k*pi/3+x,r=h*.49,u=cos(a),v=sin(a),b=[t+u*r,h-r*.33,z+v*r];
   const p=[t+u*r*.5-v,h+r*.17,z+v*r*.5+u],q=[t+u*r*.5+v,h+r*.17,z+v*r*.5-u];
   tri(k%2?0x229260:0x41ae65,[t,h,z],p,q);tri(k%2?0x287151:0x0c805c,p,q,b);
  }
 }
 function container(x,z,c,stack){
  const h=stack?6.6:3.3;
  plinth(c,x,z,14,4,h,0x667883);
  if(simple)return;
  for(const s of [-1,1]){
   const p=z+s*2.025;
   for(const i of [-6.7,-2.4,2.4,6.7])quad(steel,[x+i,.14,p],[x+i+.24,.14,p],[x+i+.24,h,p],[x+i,h,p]);
   if(stack)quad(steel,[x-7,3.15,p],[x+7,3.15,p],[x+7,3.38,p],[x-7,3.38,p]);
  }
  flat(ice,x+4,h+.045,z,2.5,.76);
 }
 function pad(x,z){
  disk(0x364e60,x,.042,z,17,17,20);
  disk(paint,x,.056,z,14.4,14.4,20);
  disk(0x466275,x,.069,z,13.7,13.7,20);
  for(const s of [-1,1])flat(paper,x+s*4,.084,z,2.3,13);
  flat(paper,x,.084,z,6.1,2.4);
 }
 function hangar(x,z,k){
  block(0xadc0c8,x,0,z,53,16,76);shadeAt(x,z,53,76,16,0x73838d);
  for(const s of [-1,1]){
   const u=z+39*s;
   quad(k%2?0x587d97:0x346281,[x-27,16,u],[x+27,16,u],[x+27,22,z],[x-27,22,z],s>0?.76:1.12);
   const m=x+s*26.5;
   tri(paper,[m,16,z-38],[m,16,z+38],[m,22,z]);
  }
  const door=x+26.55;
  function face(c,y,h,p,w){
   quad(c,[door,y,p-w],[door,y+h,p-w],[door,y+h,p+w],[door,y,p+w]);
  }
  // Three sliding bays, with a high strip of blue glazing.
  for(const i of [-1,0,1]){
   const p=z+i*21;
   face(steel,.18,9.8,p,10);
   face(glass,10,2,p,10);
   face(red,12.2,1.15,p,10);
   if(!simple)for(let y=1;y<10;y+=2)quad(0x879ba8,[door+.12,y,p-10],[door+.12,y+.18,p-10],[door+.12,y+.18,p+10],[door+.12,y,p+10]);
  }
  for(const s of [-1,1])block(orange,x+26.5,0,z+s*35,1.4,14,2);
  solid(x,z,54,78,22);
 }
 function watchtower(x,z){
  shadeAt(x,z,17,17,36,0x6d7980);solid(x,z,18,18,45);
  pillar(steel,x,0,z,8,5,6,8);
  pillar(paper,x,5,z,5,21,4,8);
  pillar(red,x,21,z,5,2,5,8);
  pillar(steel,x,26,z,5,2.5,9,8);
  pillar(0x205b79,x,28.5,z,7,5,8.5,8);
  pillar(paper,x,33.5,z,9,1.4,8,8);
  block(red,x,34.9,z,1.3,9,1.3);block(0xffb249,x,43.9,z,1.8,1.1,1.8);
  if(!simple)for(let k=0;k<8;k++){
   const a=k*pi/4,u=cos(a),v=sin(a);
   rod(ice,[x+7*u,28.5,z+7*v],[x+8.5*u,33.5,z+8.5*v],.41);
  }
 }
 function wind(x,z){
  solid(x,z,1,1,9);rod(steel,[x,0,z],[x,9,z],.38);
  for(let i=0;i<5;i++){
   const f=1-i*.1,g=f-.1,p=x+i*1.6,q=p+1.6,y=8.5-i*.32,d=y-.32;
   const a=[p,y+f,z],b=[q,d+g,z],c=[q,d-g,z],e=[p,y-f,z];
   quad(i%2?paper:red,a,b,c,e);quad(i%2?paper:red,[p,y,z-f],[q,d,z-g],[q,d,z+g],[p,y,z+f],.81);
  }
 }
 function skyline(x,z,n){
  const w=26+n%3*5,d=27+n%2*7,h=15+(n*19%47);
  plinth([0xffcf9e,0x9dbdcd,0xe4ddd3,0x80b2bf][n%4],x,z,w,d,h);
  for(const s of [-1,1]){
   const X=x+s*(w*.5+.1),Z=z+s*(d*.5+.1);
   for(let y=4;y<h-2;y+=simple?10:5){
    const tint=(n+y)%7===0?0xffbd60:glass;
    quad(tint,[x-w*.44,y,Z],[x+w*.44,y,Z],[x+w*.44,y+2.6,Z],[x-w*.44,y+2.6,Z],paneShade(1));
    quad(tint,[X,y,z-d*.44],[X,y,z+d*.44],[X,y+2.6,z+d*.44],[X,y+2.6,z-d*.44],paneShade(.84));
   }
  }
  if(!simple){block(steel,x+3,h,z,w*.38,1.2,d*.65);obstacles[obstacles.length-1].h+=1.2}
 }
 // Clip lower surfaces once at build time. Even with a shallow mobile depth
 // buffer, no ocean, beach or turf triangle can show through the runway.
 let groundTiles=[];
 function surface(c,x,z,w,d){
  const l=x-w/2,r=x+w/2,t=z-d/2,b=z+d/2,next=[];
  for(const cell of groundTiles){
   const [k,a,u,e,v]=cell;
   if(e<=l||a>=r||v<=t||u>=b){next.push(cell);continue}
   if(a<l)next.push([k,a,u,l,v]);
   if(e>r)next.push([k,r,u,e,v]);
   if(u<t)next.push([k,Math.max(l,a),u,Math.min(r,e),t]);
   if(v>b)next.push([k,Math.max(l,a),b,Math.min(r,e),v]);
  }
  next.push([c,l,t,r,b]);groundTiles=next;
 }
 function panels(c,x,y,z,w,d,size){
  const rows=Math.ceil(d/size),cols=Math.ceil(w/size);
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)
   flat(c,x+w*((j+.5)/cols-.5),y,z+d*((i+.5)/rows-.5),w/cols,d/rows);
 }
 function apron(){
  for(const s of [-1,1]){
   surface(road,s*267,0,21,1320);
   surface(road,s*366,s*441,594,20);
   surface(road,s*665,0,25,1353);
   surface(road,0,s*665,1305,25);
   surface(base,s*150,0,186,842);
   surface(road,s*74,0,26,820);
   for(const v of [-386,0,386])surface(road,s*46,v,58,26);
  }
  surface(base,-646,0,204,408);
  surface(0x848f90,0,0,49,1076);
  surface(0x3f4b60,0,0,42,1060);
  for(const [c,l,t,r,b] of groundTiles)
   panels(c,(l+r)/2,0,(t+b)/2,r-l,b-t,c===0x3f4b60?30:96);
  for(const s of [-1,1]){
   const x=s*267;
   for(let q=-638;q<660;q+=simple?80:44){
    flat(paper,x,.029,q,.58,14);
    flat(paint,s*665,.029,q,.58,14);flat(paint,q,.029,s*665,14,.58);
   }
   // Aprons linked to the main strip by curved yellow taxi lines.
   panels(paint,s*74,.04,0,.52,776,40);
   for(const j of [-1,0,1]){
    const v=j*386;
    flat(paint,s*38,.045,v,43,.55);
    for(const t of [-1,1]){
     const a=[s*59,.048,v],b=[s*74,.048,v+t*15];
     quad(paint,a,b,[b[0]-.52*s,.048,b[2]+.23*t],[a[0],.048,a[2]+.6*t]);
    }
   }
  }
  // Bold piano keys, aim marks and mirrored runway designators 36 / 18.
  for(let z=-451;z<460;z+=27)flat(paper,0,.054,z,1.2,14);
  for(const s of [-1,1]){
   panels(paper,s*20,.06,0,.53,1058,30);
   panels(0xecc165,s*21.8,.06,0,.27,1058,30);
   for(let z=-523;z<=524;z+=simple?46:23)flat(0xffd057,s*22.65,.086,z,1.22,2.6);
   flat(paper,0,.064,s*528,40,1.28);
   for(let m=0;m<6;m++)for(const t of [-1,1])flat(paper,t*(2.2+m*3),.069,s*510,1.72,22);
   for(const t of [-1,1]){
    flat(paper,t*10.6,.069,s*412,5.4,27);
    for(let i=0;i<3;i++)flat(paper,t*(9+i*2.5),.069,s*364,1.46,16);
   }
   const slots=[[0,-8,6,1.5],[3,-4,1.5,8],[3,4,1.5,8],[0,8,6,1.5],[-3,4,1.5,8],[-3,-4,1.5,8],[0,0,6,1.5]];
   const codes=s<0?['01236','013456']:['12','0123456'];
   for(let i=0;i<2;i++)for(const k of codes[i]){
    const [u,v,w,d]=slots[k];
    flat(paper,-s*(u+10*i-5),.07,s*(480+v),w,d);
   }
  }
  if(!simple){
   for(let i=-7;i<=7;i++){
    const z=i*58;
    for(const d of [-1,1])flat(0x364254,4*d,.04,z,.46,27);
   }
   for(let n=0;n<36;n++){
    const x=28+((n*73)%14),z=(n*173)%1040-520;
    for(const s of [-1,1])flat(0x8fa94d,s*x,.04,z,3,8);
   }
  }
 }
 buffer=[];origin();
 try{
  for(const s of [-1,1]){
   panels(0x1684a2,0,-1.4,s*1260,3400,880,256);
   panels(0x1684a2,s*1260,-1.4,0,880,1640,256);
   panels(0x3ccac0,0,-1.4,s*785,1640,70,128);
   panels(0x3ccac0,s*785,-1.4,0,70,1500,128);
   const edge=s*750;
   quad(0xe7c793,[-750,0,edge],[750,0,edge],[750,-1.4,edge],[-750,-1.4,edge],.86);
   quad(0xe7c793,[edge,0,-750],[edge,0,750],[edge,-1.4,750],[edge,-1.4,-750],.76);
   for(let i=0;i<5;i++){
    const x=s*(992+(i%2)*100),z=i*370-725,r=110+(i%3)*31;
    pillar(0x67a178,x,-1,z,r,61+i*9,19,7);
    pillar(0x769b67,z,-1,x,r*.75,89-i*9,8,7);
   }
   for(let j=0;j<(simple?12:30);j++){
    const u=(j*203)%1510-750,q=s*(763+(j*59)%123);
    flat(0x9bddda,u,-.92,q,33,1.12);flat(0x9bddda,q,-.92,u,1.28,19);
   }
  }
  surface(0xe7c793,0,0,1500,1500);
  surface(0x83ac64,0,0,1430,1430);
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
   if(i===0||(i+j)%2===0)continue;
   surface([0x96b461,0x76a464,0x8fb968][(i*j+15)%3],196*i,196*j,190,186);
  }
  apron();pad(-106,-290);pad(-106,-211);
  watchtower(95,-202);wind(56,-265);wind(-55,305);
  for(const [i,z] of [-350,-233,-106,49,215,355].entries())hangar(-178,z,i);
  // Terminal and elevated glazed concourse.
  block(glass,174,0,-42,48,12,212);shadeAt(174,-42,50,213,13,0x737f89);solid(174,-42,50,213,14);
  for(const y of [2,7.5,11.8])block(ice,174,y,-42,50,.8,213);
  for(let i=0;i<6;i++){
   const z=i*34-125;
   plinth(0xb9c7cc,134,z,30,7,6,0x6f8390);
   block(steel,134,3,z,30.15,1.5,7.25);
   block(orange,121,0,z,4,6.1,7);
   if(!simple)block(0x6b8da1,170,12.6,z,12,1.23,22);
  }
  for(const x of [154,199])for(const z of [-343,-304,130,171]){
   solid(x,z,25,25,12);shadeAt(x,z,25,25,11,0x6d8089);
   pillar(ice,x,0,z,12,11,12,10);pillar(red,x,6.5,z,12.2,1.4,12.2,10);
   pillar(steel,x,11,z,12,.88,6,10);
  }
  for(let i=0;i<8;i++){
   const s=i%2?-1:1,z=(i>>1)*218-320,x=s*(340+(i%3)*61);
   // Earthworks with painted blast shutters.
   plinth(0x697865,x,z,43,28,9);
   block(0x394549,x,1,z,24,6,28.3);
   block(0xbdab6c,x,7.9,z,43.5,1.3,28.5);
   for(const t of [-1,1]){
    container(x+t*16,z+33,0x367d89,t<0);
    container(x+t*23,z-33,0xc66041,false);
   }
  }
  for(const s of [-1,1]){
   for(let i=0;i<7;i++){
    const x=55+i*79;
    container(s*(x+17),s*581,i%2?orange:0x597699,i%3===0);
    if(i>1)container(s*(x-22),-s*547,i%2?0x40918a:red,true);
   }
   for(let j=0;j<(simple?6:12);j++){
    const q=j*(simple?205:106)-587;
    tree(703*s,q,9+j%4);if(abs(q)>65)tree(q,700*s,7+(j*3)%5);
   }
   for(let i=0;i<(simple?4:9);i++)tree(s*56,i*82-349,8+(i*173)%4);
   for(let i=0;i<(simple?6:12);i++){
    const x=s*(345+i%6*50),z=s*(492+Math.floor(i/6)*121);
    skyline(x,z,i+(s>0?1:0));
   }
  }
  // Western container quay and twin gantry cranes.
  block(steel,-782,-1.35,0,72,1.42,80);
  if(!simple)for(let i=0;i<6;i++)for(let j=0;j<3;j++){
   container(-573-j*23,i*42-123,[red,0x217b91,orange][(i+j)%3],(i+j)%2===1);
  }
  for(const z of [-102,104]){
   for(const s of [-1,1])for(const t of [-1,1]){
    const x=-717+s*18;
    plinth(orange,x,z+16*t,5,5,28,0x6e7a81);
    rod(red,[x,27,z+16*t],[-719,47,z],2.5);
   }
   block(red,-742,27,z,121,4,5,true);
   rod(orange,[-719,47,z],[-802,31,z],1.2);
   rod(orange,[-719,47,z],[-682,31,z],1.2);
   block(glass,-738,22,z,8,5,6,true);
  }
  // Lighthouse overlooking the southeast approach.
  solid(699,-693,18,18,38);
  for(let i=0;i<5;i++)pillar(i%2?red:paper,699,i*6,-693,9-i,6,8-i,9);
  pillar(steel,699,30,-693,6,1,6,9);
  pillar(0xffcb5c,699,31,-693,4,4,4,8);
  pillar(red,699,35,-693,5.3,3,0,8);
  return {data:new Float32Array(buffer),boxes:obstacles};
 }finally{buffer=savedBuffer;origin(...savedPose)}
}

// Hangar and combat use the city's single frame scheduler, mixer and input bindings.
const squad=[
 {id:'rescueHeli',name:'Surya H1',speed:54,acc:13,turn:1.28,span:4.9,eye:1.92,radio:1},
 {id:'attackHeli',name:'Rajawali HX',speed:74,acc:17,turn:1.45,span:5.6,eye:2.1,radio:6},
 {id:'trainer',name:'Elang P2',speed:68,acc:10,turn:1.08,span:5.6,eye:1.85,radio:4},
 {id:'airliner',name:'Nusantara 80',speed:106,acc:12,turn:.67,span:13,eye:3.28,radio:3},
 {id:'jet',name:'Garuda X',speed:153,acc:24,turn:1.5,span:5.1,eye:2.17,radio:9},
 {id:'tank',name:'Badak T5',speed:24,acc:9,turn:1.47,span:3,eye:2.28,radio:5}
];
const bays=Array.from(dialog.querySelectorAll('[data-ta-bay]'));
const fleet=Array.from(dialog.querySelectorAll('[data-ta-craft]'));
const armed=i=>i===1||i===4||i===5;
let bay=0,craft=0,air=null,island=null,hangarReady=false;
function fleetPreview(){
 if(hangarReady)return;
 const old=buffer;
 try{
  fleet.forEach((b,i)=>{
   const ctx=b.querySelector('canvas').getContext('2d');
   if(!ctx)return;
   const a=-2.24,p=.30,d=[15.1,17.1,15.8,41,17.8,14.5][i];
   buffer=[];
   drawCraft({x:0,y:0,z:0,a:0,rotor:.57,turret:.2,pitch:0,roll:0},i,false,true);
   softwareView(ctx,{x:-d*sin(a),y:[1.52,1.57,1.48,2.82,1.8,1.39][i]+Math.tan(p)*d,z:-d*cos(a),
    c:cos(a),s:sin(a),pc:cos(p),ps:sin(p),limit:220,f:4.25},true);
  });
  hangarReady=true;
 }finally{origin();buffer=old}
}
function flightLabel(k){
 if(!bay)return t(k);
 const tank=craft===5;
 return t(({board:bay===2?'fire':'pilot',turbo:tank?'turbo':'rise',drift:tank?'parkBrake':'sink',up:'thrust',down:'slow'})[k]||k);
}
function hangarMenu(){
 put($('reset'),t(bay?'returnBase':'reset'));
 bays.forEach((b,i)=>b.setAttribute('aria-pressed',String(bay===i)));
 const open=bay!==0;
 for(const e of [$('road-modes'),$('road-cars'),$('road-info'),$('road-area'),$('road-tips')])e.hidden=open;
 $('fleet').hidden=$('flight-info').hidden=$('flight-tip').hidden=!open;
 dialog.classList.toggle('ta-sortie',open);
 dialog.classList.toggle('ta-battle',bay===2);
 if(open){
  fleet.forEach((b,i)=>{
   b.hidden=bay===2&&!armed(i);b.setAttribute('aria-pressed',String(i===craft));
   put(b.querySelector('small'),t(squad[i].id));
  });
  put($('flight-info'),t(bay===2?'baseAI':'baseTrain')+'   ·   '+xp+' XP');
  put($('target'),t(bay===2?'goalFight':craft===5?'goalTread':'goalFly'));
  const tips=[0,1,2,3,4,5,6,7].map(i=>keyName(prefs.codes[i])+' '+flightLabel(actions[i]));
  put($('flight-tip'),tips.join('  ·  '));
  if(phase==='select')fleetPreview();
 }
}
bays.forEach((el,i)=>el.addEventListener('click',()=>{
 if(phase!=='select')return;
 bay=i;air=null;if(bay===2&&!armed(craft))craft=1;
 options();labels();keyLabels();
}));
fleet.forEach((el,i)=>el.addEventListener('click',()=>{
 if(phase!=='select'||!bay||bay===2&&!armed(i))return;
 craft=i;options();labels();keyLabels();
}));
function ensureIsland(){
 if(!island||island.ctx!==gl||island.gpu!==program||island.shadows!==prefs.shadows){
  if(gl&&island?.gpu===program&&island.obj)gl.deleteBuffer(island.obj);
  const built=buildIsland();
  island={...built,x:0,z:0,r:1700,coarse:built.data.length/6,ctx:gl,gpu:program,shadows:prefs.shadows};
  uploadChunk(island);
 }
 scenes=[island];windowX=windowZ=0;
}
function vehicleSpawn(){
 const fighting=bay===2,tank=craft===5,jet=craft===4;
 hero={x:0,y:fighting&&!tank?(jet?73:29):.12,z:-330,v:fighting&&jet?55:0,vy:0,a:0,roll:0,pitch:0,
  rotor:0,turret:0,flash:0,hit:0,throttle:fighting&&jet?55:0,alt:fighting&&!tank?(jet?73:29):.12};
 camHeading=orbit=turn=0;drag=null;
}
function startSortie(){
 station=squad[craft].radio;parked=null;marker=null;vehicleSpawn();
 air={auto:false,hp:100,heat:0,delay:0,shield:3,targets:[],ammo:[],bits:[],repair:0,transition:0,lock:null,tracking:0,port:1,hit:0,ko:0,edge:false};
 if(bay===2)spawnSquad();else nextBeacon();
 save();go();
}
function recoverFlight(){
 vehicleSpawn();air.hp=100;air.heat=air.delay=air.repair=air.hit=0;air.shield=4;air.auto=false;
 air.ammo.length=0;air.bits.length=0;air.edge=false;air.lock=null;air.tracking=0;air.port=1;
 if(bay===2)spawnSquad();
 labels();toast(t('repaired'));
}
function nextBeacon(){
 const groundRun=craft===5;
 const route=groundRun?[[0,-210],[15,-40],[-13,126],[0,350],[17,470],[0,255],[-17,44],[0,-145],[15,-360],[-14,-450]]:
  [[0,-45,48],[0,245,78],[164,465,105],[446,260,130],[456,-160,94],[184,-490,120],[-221,-473,112],[-468,-179,96],[-398,256,110],[-120,432,91]];
 const p=route[stage];
 marker={x:p[0]*(round%2?1:-1),y:groundRun?1.8:p[2],z:p[1]};
}
function spawnSquad(){
 const n=Math.min(7,round+2),tank=craft===5;
 air.transition=0;air.targets=[];
 for(let i=0;i<n;i++){
  const sign=i%2?1:-1;
  const x=clamp(hero.x+(i?sign*(25+19*i):0),-650,650),z=clamp(hero.z+95+i*33,-650,650);
  const y=Math.max(tank?7+i*3:hero.y+3+(i%3)*8,droneFloor(x,z));
  const hp=2+Math.min(3,Math.floor((round-1)/3))+(i%3===2?1:0);
  air.targets.push({x,y,z,a:pi,hit:0,flash:0,hp,max:hp,
   cooldown:2+i*.74,side:sign,kind:i%3,shift:i*2,rotor:i,vx:0,vy:0,vz:0});
 }
}
const length3=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z);
// Approach roofs on a slope so that a drone banking past a tower climbs before the wall.
function droneFloor(x,z){
 if(!island)return 0;
 let floor=0;
 for(const b of island.boxes){
  const top=b.h+3.5,dx=abs(x-b.x)-b.w-3;
  if(top<=floor||top-dx*.72<=floor)continue;
  const dz=abs(z-b.z)-b.d-3;
  if(top-dz*.72>floor)floor=top-.72*Math.max(0,dx,dz);
 }
 return floor;
}
function roofHeight(x,z,r){
 let roof=0;
 for(const b of island.boxes)if(abs(x-b.x)<b.w+r&&abs(z-b.z)<b.d+r)roof=Math.max(roof,b.h+.45);
 return roof;
}
function airBlock(x,y,z,r){
 return y<=85&&y<roofHeight(x,z,r);
}
// A fast round may pass both faces of a container between two frames.
function shotBlocked(x,y,z,dx,dy,dz){
 const low=Math.min(y,y+dy);
 if(low>85)return false;
 const mx=x+dx*.5,mz=z+dz*.5,rx=abs(dx)*.5,rz=abs(dz)*.5;
 for(const b of island.boxes){
  const top=b.h+.45;
  if(low>=top||abs(mx-b.x)>b.w+rx||abs(mz-b.z)>b.d+rz)continue;
  let enter=0,exit=1;
  if(dx){
   const t=(b.x-x)/dx,r=b.w/abs(dx);
   enter=Math.max(enter,t-r);exit=Math.min(exit,t+r);
  }
  if(dz){
   const t=(b.z-z)/dz,r=b.d/abs(dz);
   enter=Math.max(enter,t-r);exit=Math.min(exit,t+r);
  }
  if(enter<=exit&&y+dy*(dy<0?exit:enter)<top)return true;
 }
 return false;
}
function scatter(p,amount,red=false){
 for(let i=0;i<amount&&air.bits.length<75;i++){
  const life=.29+rnd()*.61;
  air.bits.push({x:p.x,y:p.y+.64,z:p.z,u:rnd()*14-7,v:rnd()*11,w:rnd()*14-7,life,color:red?0xff5843:i%3?0xffca57:0xeafaff});
 }
}
function hurtFlight(power){
 if(air.shield>0||air.repair>0)return;
 air.hp=Math.max(0,air.hp-power);air.shield=.58;hero.hit=.29;shake=.36;
 scatter(hero,10,true);crashSound(.76,'car');
 if(!air.hp){air.repair=2.2;air.auto=false;air.ammo.length=0;scatter(hero,38);toast(t('repairing'),2.25)}
}
// HUD and seeker share a visible target. A launched rocket remembers it when the pilot turns.
function launchTone(port){
 if(muted||!audio||!fxGain||!prefs.effects)return;
 crashSound(craft===5?.56:.33,'metal');
 if(!noiseClip)return;
 const n=audio.currentTime,jet=audio.createBufferSource(),tone=audio.createBiquadFilter(),env=audio.createGain();
 jet.buffer=noiseClip;jet.playbackRate.value=.64;
 tone.type='bandpass';tone.Q.value=.73;
 tone.frequency.setValueAtTime(430,n);tone.frequency.exponentialRampToValueAtTime(3250,n+.081);
 tone.frequency.exponentialRampToValueAtTime(350,n+.64);
 env.gain.setValueAtTime(.02,n);env.gain.linearRampToValueAtTime(.48,n+.056);
 env.gain.exponentialRampToValueAtTime(.0001,n+.7);
 jet.connect(tone);tone.connect(env);
 if(audio.createStereoPanner){
  const pan=audio.createStereoPanner();
  pan.pan.setValueAtTime(port*.58,n);pan.pan.linearRampToValueAtTime(0,n+.46);
  env.connect(pan);pan.connect(fxGain);
 }else env.connect(fxGain);
 jet.start(n);jet.stop(n+.71);
}
function launchRocket(target){
 const h=hero,a=air,tank=craft===5,jet=craft===4;
 if(a.repair>0||a.delay>0||a.transition||a.ammo.length>=45)return;
 const port=tank?0:(a.port=-a.port),yaw=h.a+(tank?h.turret:0);
 const reach=tank?5.6:jet?2.15:1.93,off=port*(jet?3.07:2.37);
 const x=h.x+sin(yaw)*reach+cos(yaw)*off,z=h.z+cos(yaw)*reach-sin(yaw)*off;
 const y=h.y+(tank?1.92:jet?1.26:1.04)+h.pitch*reach+h.roll*off;
 if(y<.14||shotBlocked(h.x,h.y+squad[craft].eye,h.z,x-h.x,y-h.y-squad[craft].eye,z-h.z)){
  a.delay=.25;return;
 }
 const speed=(tank?52:jet?67:47)+Math.max(0,h.v),angle=yaw+port*.077;
 const loft=clamp(h.pitch+(tank?.21:.116),.02,.42),flat=speed*cos(loft);
 a.ammo.push({x,y,z,u:sin(angle)*flat,v:speed*sin(loft),w:cos(angle)*flat,enemy:false,
  missile:true,target,age:0,life:4.2,trail:[{x,y,z}],trace:0});
 h.flash=.13;
 a.delay=tank?.91:jet?.46:.59;
 a.heat=Math.min(1,a.heat+(tank?.46:jet?.32:.36));
 if(a.heat>=.99){a.delay=1.65;toast(t('cooling'),1.6)}
 shake=tank?.19:.095;
 launchTone(port);
}
function shot(target,fromDrone){
 if(!fromDrone){launchRocket(target);return}
 const body=fromDrone,yaw=body.a,speed=68+Math.min(26,round*2);
 const x=body.x+sin(yaw)*1.4,z=body.z+cos(yaw)*1.4,y=body.y+.5;
 const lead=length3(body,target)/speed;
 const dx=target.x-x+hero.v*sin(hero.a)*.48*lead,dz=target.z-z+hero.v*cos(hero.a)*.48*lead;
 const dy=target.y+squad[craft].eye*.74-y+target.vy*lead;
 const inv=speed/Math.max(.001,hypot(dx,dy,dz));
 if(air.ammo.length<45&&!shotBlocked(body.x,y,body.z,x-body.x,0,z-body.z))
  air.ammo.push({x,y,z,u:dx*inv,v:dy*inv,w:dz*inv,enemy:true,life:4});
 body.flash=.11;
}
function guideRocket(b,dt){
 b.age+=dt;b.trace+=dt;
 if(b.trace>=.033){
  b.trace%=.033;
  if(b.trail.length===14)b.trail.shift();
  b.trail.push({x:b.x,y:b.y,z:b.z});
 }
 const speed=hypot(b.u,b.v,b.w),next=Math.min(craft===4?288:204,speed+dt*(craft===4?192:159));
 let bearing=Math.atan2(b.u,b.w),pitch=Math.atan2(b.v,hypot(b.u,b.w));
 if(!b.target?.hp)b.target=air.lock?.hp?air.lock:null;
 const e=b.target;
 if(e){
  const range=length3(b,e),lead=Math.min(.48,range/Math.max(next,66))*.81;
  const dx=e.x+e.vx*lead-b.x,dz=e.z+e.vz*lead-b.z;
  const loft=Math.min(5,range*.043)*clamp(1-b.age/.56,0,1);
  const dy=e.y+.55+loft+e.vy*lead-b.y;
  const turnRate=dt*(5.8+clamp((35-range)*.64,0,16));
  bearing+=clamp(circle(Math.atan2(dx,dz)-bearing),-turnRate,turnRate);
  pitch=towards(pitch,Math.atan2(dy,hypot(dx,dz)),turnRate);
 }else pitch=towards(pitch,0,dt*.41);
 const flat=next*cos(pitch);
 b.u=flat*sin(bearing);b.v=next*sin(pitch);b.w=flat*cos(bearing);
}
// Closest point on this step's shot segment, so a fast bolt cannot skip a drone.
function passes(b,p,dt,r,h){
 const dx=p.x-b.x,dy=p.y+h-b.y,dz=p.z-b.z;
 const q=clamp((dx*b.u+dy*b.v+dz*b.w)/(b.u*b.u+b.v*b.v+b.w*b.w||1),-dt,0);
 return (dx-b.u*q)**2+(dy-b.v*q)**2+(dz-b.w*q)**2<r*r;
}
function dogfight(dt){
 const h=hero,tank=craft===5,a=air;
 a.heat=Math.max(0,a.heat-dt*.33);a.delay-=dt;a.hit=Math.max(0,a.hit-dt);
 // Beyond the patrol perimeter, keep a stationary pilot in range even in a corner.
 const range=200+clamp((Math.max(abs(h.x),abs(h.z))-785)*.64,0,68);
 let target=null,rank=Infinity;
 for(const e of a.targets){
  const dx=h.x-e.x,dz=h.z-e.z,d=Math.max(.1,hypot(dx,dz)),q=clock*1.05+e.shift;
  const toward=clamp((d-[53,89,37][e.kind])*.73,-17,29+Math.min(15,round*1.9));
  const strafe=e.side*(e.kind===1?15:6)*sin(q*.73);
  e.vx=(dx*toward+dz*strafe)/d;e.vz=(dz*toward-dx*strafe)/d;
  e.x=clamp(e.x+e.vx*dt,-705,705);e.z=clamp(e.z+e.vz*dt,-705,705);
  const clearance=droneFloor(e.x,e.z),before=e.y;
  e.y=Math.max(clearance,before+clamp(Math.max(clearance+4,h.y+(tank?8:3)+4*e.kind+sin(q)*3)-before,-15,15)*dt);
  e.vy=dt>0?(e.y-before)/dt:0;
  e.rotor=(e.rotor+dt*43)%tau;e.a=Math.atan2(dx,dz);e.hit=Math.max(0,e.hit-dt);e.flash=Math.max(0,e.flash-dt);
  e.cooldown-=dt;
  if(e.cooldown<=0&&d<range&&a.repair<=0){
   shot(h,e);e.cooldown=Math.max(1.35,3.7-round*.11)+rnd()*1.1;
  }
  const angle=abs(circle(Math.atan2(-dx,-dz)-h.a)),range3=length3(h,e);
  const metric=range3+angle*(tank?48:85)-(a.lock===e?29:0),eyeY=h.y+squad[craft].eye;
  if(range3<425&&metric<rank&&!shotBlocked(h.x,eyeY,h.z,-dx,e.y+.55-eyeY,-dz)){
   target=e;rank=metric;
  }
 }
 a.tracking=target?Math.min(1,(target===a.lock?a.tracking:0)+dt*4.3):0;
 a.lock=target;
 const ideal=target&&tank?circle(Math.atan2(target.x-h.x,target.z-h.z)-h.a):0;
 h.turret=circle(h.turret+clamp(circle(ideal-h.turret),-dt*3.4,dt*3.4));
 if(held('board')&&a.delay<=0&&(!tank||!target||abs(circle(ideal-h.turret))<.14))shot(target,null);
 for(let i=a.ammo.length-1;i>=0;i--){
  const b=a.ammo[i];
  if(b.missile)guideRocket(b,dt);
  b.x+=b.u*dt;b.y+=b.v*dt;b.z+=b.w*dt;b.life-=dt;
  let gone=b.life<0||b.y<0||shotBlocked(b.x,b.y,b.z,-b.u*dt,-b.v*dt,-b.w*dt);
  if(!gone&&b.enemy){
   if(passes(b,h,dt,tank?2.6:3.2,squad[craft].eye*.74)){
    a.ammo.splice(i,1);hurtFlight(tank?8:13);if(a.repair>0)return;continue;
   }
  }else if(!gone){
   for(const e of a.targets)if(e.hp>0&&passes(b,e,dt,2.12,.55)){
    gone=true;e.hp=Math.max(0,e.hp-(tank?5:2));e.hit=.14;a.hit=.15;scatter(e,13);
    if(!e.hp){
     scatter(e,23);crashSound(.49,'metal');addXP(60);a.ko++;
     if(a.lock===e){a.lock=null;a.tracking=0}
     toast('+'+60+' XP  ·  '+a.ko+' '+t('drone'),1);
    }else chime(1100,670,.08);
    break;
   }
  }
  if(gone)a.ammo.splice(i,1);
 }
 for(let i=a.targets.length-1;i>=0;i--)if(a.targets[i].hp<=0)a.targets.splice(i,1);
 if(!a.targets.length){
  if(!a.transition){
   a.transition=2.5;a.ammo.length=0;a.hp=Math.min(100,a.hp+35);
   addXP(220);save();chime(570,1450,.4);toast(t('wave')+' '+round+' ✓  +220 XP',2.35);
  }else if((a.transition-=dt)<=0){round++;a.shield=2;a.heat=0;spawnSquad();toast(t('wave')+' '+round)}
 }
}
function updateSortie(dt){
 clock+=dt;elapsed+=dt;night=prefs.time?prefs.time-1:clamp((.14-.14*cos(clock*.029))*3.53,0,1);
 const h=hero,a=air,s=squad[craft],tank=craft===5,heli=craft<2;
 a.shield=Math.max(0,a.shield-dt);shake=Math.max(0,shake-dt*1.5);
 h.flash=Math.max(0,h.flash-dt);h.hit=Math.max(0,h.hit-dt);
 for(let i=a.bits.length-1;i>=0;i--){
  const p=a.bits[i];p.x+=dt*p.u;p.z+=dt*p.w;p.y+=dt*p.v;p.v-=dt*14;
  if((p.life-=dt)<0)a.bits.splice(i,1);
 }
 if(a.repair>0){if((a.repair-=dt)<=0)recoverFlight();return}
 const thrust=held('up'),slow=held('down'),lift=held('turbo'),sink=held('drift');
 const rudder=Number(held('right'))-Number(held('left'));
 if(a.auto&&(rudder||thrust||slow||lift||sink)){a.auto=false;labels()}
 const assist=!!(a.auto&&marker),heading=assist?circle(Math.atan2(marker.x-h.x,marker.z-h.z)-h.a):0;
 const yaw=assist?clamp(heading*2.4,-1,1):rudder;
 turn=towards(turn,yaw,dt*(tank?5:3.5));
 h.a=circle(h.a+turn*s.turn*dt*(assist?1:prefs.steer/100)*(tank||heli?1:.46+.54*clamp(h.v/32,0,1)));
 if(tank){
  h.throttle=assist?(abs(heading)>.9?2:19):sink?0:thrust?(lift?s.speed*1.4:s.speed):slow?-9:0;
  h.v=towards(h.v,h.throttle,dt*s.acc*(sink?4:slow?2:1));
 }else{
  const takeoff=[0,0,18,36,33][craft];
  if(assist){
   h.throttle=heli?34:craft===3?61:49;
   if(abs(heading)>.64)h.throttle=heli?9:takeoff+6;
   h.alt=marker.y;h.manualClimb=false;
  }else{
   if(thrust)h.throttle=s.speed;
   if(slow)h.throttle=0;
   if(lift||sink){
    // Lead by one braking distance. Releasing the control captures the level actually reached.
    h.alt=Math.max(.12,h.y+(lift?(heli?14:24):heli?-13:-20));
    if(lift&&!heli)h.throttle=Math.max(h.throttle,takeoff+10);
   }else if(h.manualClimb)h.alt=Math.max(.12,h.y+h.vy*abs(h.vy)/50);
   else if(thrust&&h.y<1&&h.alt<1)h.alt=48;
   h.manualClimb=lift||sink;
  }
  h.v=towards(h.v,h.throttle,dt*s.acc*(slow?1.65:1));
  const liftOK=heli||h.v>=takeoff;
  const climb=liftOK?clamp((h.alt-h.y)*1.35,heli?-16:-26,heli?18:31):h.y>.12?-11:0;
  h.vy=towards(h.vy,climb,dt*25);
  h.y+=h.vy*dt;
  if(h.y<=.12){h.y=.12;h.vy=0}
  const clearance=clamp((h.y-.12)/(.85*s.span),0,1);
  h.pitch=clamp(towards(h.pitch,heli?-.115*h.v/s.speed:clamp(h.vy*.012,-.22,.27),dt*.73),-.22*clearance,.27*clearance);
  h.roll=clamp(towards(h.roll,-turn*(heli?.22:.48)*clamp(h.v/22,0,1),dt*1.3),-.48*clearance,.48*clearance);
 }
 h.rotor=(h.rotor+dt*(heli?26:craft===2?29:tank?h.v:7))%tau;
 const x=h.x+sin(h.a)*h.v*dt,z=h.z+cos(h.a)*h.v*dt;
 const border=tank?735:890;
 if(Math.max(abs(x),abs(z))>border){
  h.a=circle(h.a+pi);h.v*=.46;h.x=clamp(x,1-border,border-1);h.z=clamp(z,1-border,border-1);
  camHeading=h.a;toast(t('turnBack'));
 }else if(!tank&&h.y<1.5&&Math.max(abs(x),abs(z))>746){
  h.alt=50;h.vy=12;h.y=2;h.throttle=Math.max(h.throttle,50);toast(t('turnBack'));
 }else if(airBlock(x,h.y,z,tank?2:s.span)){
  if(tank){
   if(abs(h.v)>4)hurtFlight(8);
   h.v=h.throttle=0;
   if(assist&&!a.repair){a.auto=false;labels();toast(t('pilotBlocked'))}
  }
  else{
   const roof=roofHeight(h.x,h.z,s.span);
   hurtFlight(36);
   if(h.y>=roof){h.v*=.43;h.a=circle(h.a+pi)}
   h.alt=89;h.vy=18;h.y=Math.max(roof+.5,h.y+.8);
  }
 }else{h.x=x;h.z=z}
 if(!drag)orbit=towards(orbit,0,dt*2.7);
 camHeading=circle(camHeading+circle(h.a+orbit-camHeading)*Math.min(1,dt*8));
 if(a.repair>0)return;
 if(bay===2)dogfight(dt);
 else if(length3(h,marker)<(tank?8:craft===3?32:23)){
  stage++;addXP(80);chime(440,1150);scatter(marker,14);
  if(stage===10){stage=0;round++;addXP(200);save();toast(t('roundName')+' '+round+'  +200 XP')}
  else toast(t('gate')+' '+((round-1)*10+stage)+' ✓  +80 XP');
  nextBeacon();
 }
}
function flightSound(){
 if(!audio||!gain||muted)return;
 const id=20+craft,h=hero,n=audio.currentTime,v=abs(h.v)/squad[craft].speed;
 if(voice!==id){
  voice=id;
  const a=craft===5?[0,1,.85,.38,.55,.34,.14,.22,.1]:craft<2?[0,1,.32,.64,.23,.42,.31,.11]:[0,1,.38,.19,.15,.09,.06];
  motor.setPeriodicWave(audio.createPeriodicWave(new Float32Array(a.length),Float32Array.from(a)));
 }
 ambience.flight(v);
 const f=[42,51,74,108,149,32][craft]*(1+v*.92);
 const pulse=craft<2?.75+.24*cos(clock*52):craft===5?.86+.14*cos(clock*34):1;
 motor.frequency.setTargetAtTime(f,n,.08);subBass.frequency.setTargetAtTime(f*.503,n,.07);
 overtone.frequency.setTargetAtTime(f*(craft===4?4.42:craft===3?3.61:2.04),n,.09);
 partial.gain.setTargetAtTime(craft===4?.15:.21,n,.06);
 exhaust.gain.setTargetAtTime(craft===5?.87:.52,n,.06);
 gain.gain.setTargetAtTime(air.repair?0:prefs.master*prefs.engine*.0001*(.116+.088*v)*pulse*(cam===2?.74:1),n,.018);
 skid.gain.setTargetAtTime(0,n,.02);
}

function cameraName(index){
 const mode=craft===5?['chase','tactical','turretSeat','barrel','scope']:['chase','overhead','flightSeat','foredeck','sensor'];
 return t((bay?mode:parked?walkModes:choices.camera)[index]);
}
const noseOffset=[.7,1,.42,5,1.18,.18],noseLength=[2.96,3.33,3.13,6.12,5.64,5.36];
function sortieView(){
 const h=hero,s=squad[craft],tank=craft===5,close=cam>=2;
 const scale=clamp(Math.sqrt(height/width)*1.18,1,1.82),high=cam===1;
 const speed=clamp(abs(h.v)/s.speed,0,1),heightCue=clamp((h.y-80)/930,0,1);
 const rate=craft<2?.032*sin(h.rotor*2):craft===5?.034*sin(h.rotor*3)*speed:.018*speed*sin(clock*26);
 const elevation=(high?(tank?.83:.75):tank?.39:.28)+(high?.47:.19)*heightCue;
 const reach=[13.7,15.74,14.36,35.4,18.5,13.75][craft]*scale*(high?1.87:1)*(1+.08*speed);
 let distance=reach*cos(elevation),rise=reach*sin(elevation),yaw=camHeading;
 let angle=elevation-(tank?.053:craft<2?.11:.126)-h.pitch*.09;
 let focus=high?1.72:1.93-speed*.18;
 if(close){
  const seat=cam===2,forward=seat?[1.39,1.86,.61,9.27,2.28,.5][craft]:cam===3?noseOffset[craft]:noseOffset[craft]+noseLength[craft];
  distance=-forward;
  rise=forward*sin(h.pitch)+(seat?.04:cam===3?(tank?.65:.14):-.31)+rate*.28;
  angle=(tank?(cam===3?.096:.04):seat?.084:cam===3?.104:.043)-h.pitch*(craft<2?.33:.89);
  focus=seat?(tank?1.95:1.64):cam===3?1.77:tank?2.77:2.07;
  yaw=h.a+(tank?h.turret:0)+orbit;
 }else{
  for(let j=1;j<=12;j++){
   const f=j/12;
   if(airBlock(h.x-sin(yaw)*distance*f,h.y+s.eye+rise*f,h.z-cos(yaw)*distance*f,.2)){
    rise+=5;angle=Math.atan2(rise,distance)-.11;break;
   }
  }
 }
 const axis=close?h.a+(tank?h.turret:0):yaw;
 const view=camera(h.x-sin(axis)*distance,Math.max(.84,h.y+s.eye+rise)+shake*sin(52*clock)*.24,
  h.z-cos(axis)*distance,yaw,angle,focus);
 view.limit=(simple?438:625)+Math.max(0,h.y-96)*1.72;
 view.bank=tank?0:h.roll*[.2,.07,.94,.83,.21][cam]*cos(circle(yaw-h.a));
 return view;
}
// The nose camera sits aft of its own painted fairing. It follows the hull, not the look direction.
function forwardHull(h){
 const tank=craft===5,span=noseLength[craft],shift=noseOffset[craft],yaw=h.a+(tank?h.turret:0);
 const body=[0xe0e5eb,0x3d5561,0xffbc41,0xf2f5f5,0x526a86,0x536b50][craft];
 const color=[0xeb412c,0x162c39,0x922d26,0x044967,0xff7222,0x18291f][craft];
 const width=[.94,.86,.61,1.84,1.06,1.52][craft],level=squad[craft].eye-.31;
 origin(h.x,h.y,h.z,yaw,1,sin(h.pitch),sin(h.roll));
 if(tank){
  const kick=.18*clamp((h.flash||0)/.13,0,1),breech=1.96-kick;
  const sleeve=(from,to,r,r2,c)=>{
   const station=(i,z,d)=>[d*cos(i*pi/6),2.01+d*sin(i*pi/6),z-kick];
   headingMarks.slice(0,12).forEach(i=>{
    quad(c,station(i,from,r),station(i+1,from,r),station(i+1,to,r2),station(i,to,r2),.77+.29*sin(i*pi/6-.28));
    if(r>.152)quad(0x212b26,station(i,from,r),station(i,from,r*.82),station(i+1,from,r*.82),station(i+1,from,r));
   });
  };
  block(body,0,1.34,1.39,3.21,.32,2.77);
  block(0x354534,0,1.67,1.12,1.49,.17,1.92);
  block(0x243128,0,1.84,1.28,.95,.1,1.53);
  block(0x354833,0,1.94,1.37,.92,.09,1.32);
  sleeve(.73,2.19,.31,.28,0x405743);
  sleeve(1.85,2.13,.32,.31,0x29322b);
  sleeve(2.13,3.14,.23,.19,0x52694c);
  sleeve(3.1,5.26,.155,.132,0x6f815b);
  sleeve(3.13,3.26,.214,.2,0x25312b);
  sleeve(4.56,4.69,.156,.156,0xddba63);
  sleeve(4.93,5.51,.205,.2,0x343f3a);
  sleeve(5.39,5.51,.216,.214,0x192924);
  pairSides.forEach(k=>{
   block(0x222b21,k*1.19,1.65,1.87,.59,.25,1.1);
   block(0x69735a,k*1.19,1.9,1.87,.55,.054,1);
   block(0x202f32,k*1.19,1.72,1.31,.52,.114,.046);
   block(0x596852,k*.556,1.83,breech-.49,.31,.195,1.09);
   block(0x263426,k*.556,2.025,breech-.49,.22,.014,.72);
   [.24,.38,.52,.66,.8].forEach(i=>block(0x71806d,k*.556,2.039,breech-i,.19,.026,.058));
   [1.58,2.18].forEach(z=>block(0x3d5036,k*1.19,1.954,z,.56,.02,.08));
   [1.03,1.38,1.73,1.99].forEach(z=>pillar(0xa1ab8e,k*.4,2.028,z,.034,.021,.034,6));
  });
 }else{
  const station=(p,w,d)=>[[-1,.88],[-.61,.19],[0,0],[.61,.19],[1,.88]].map(([x,y])=>[x*w*width,level-(y*w+d)*width,shift+span*p]);
  const base=station(-.24,1.24,.05),belt=station(.42,.86,0),tip=station(.97,.18,.23);
  const join=(a,b)=>[0,1,2,3].forEach(j=>quad(body,a[j],a[j+1],b[j+1],b[j],[.56,.94,1.03,.79][j]));
  join(base,belt);join(belt,tip);
  const stripe=(a,b,k)=>quad(color,[a[2][0]-.052,a[2][1]+.013,a[2][2]],[a[2][0]+.052,a[2][1]+.013,a[2][2]],
    [b[2][0]+k,b[2][1]+.013,b[2][2]],[b[2][0]-k,b[2][1]+.013,b[2][2]]);
  stripe(base,belt,.052);stripe(belt,tip,.018);
  [-1,1].forEach(k=>{
   const j=k===1?3:1;
   rod(0x172937,base[j],belt[j],.032);
   rod(color,belt[j],tip[j],.027);
   const z=shift+span*.33;
   if(craft<2)rod(0x151e25,[k*.34,level-.05,z],[k*.41,level+.28,z+.29],.034);
   else if(craft===4)rod(0xf1fbff,[k*.42,level-.067,z],[k*.08,level-.207,shift+span*.89],.015);
   else block(0x182637,k*.32*width,level-.038*width,z,.18*width,.033,span*.075);
  });
  if(craft===2){
   const z=shift+span*.97,blade=Math.sin(h.rotor)*1.16,top=Math.cos(h.rotor)*1.16;
   rod(0x243243,[-blade,level-.21-top,z],[blade,level-.21+top,z],.063);
   block(color,0,level-.21,z,.25,.22,.25);
  }
 }
 origin();
}
// The silhouette follows the wings, rotor or gun instead of a circular footprint.
function craftShadow(h){
 const c=h.y<38?0x343e4b:0x44505a;
 origin(h.x+.24*(1+h.y),.14,h.z-.17*(1+h.y),h.a);
 if(craft===5){
  flat(c,0,0,0,3.7,6.9);
  origin(h.x+.45,.14,h.z-.3,h.a+h.turret);flat(c,0,0,2.8,.25,5.7);
 }else if(craft<2){
  const tip=craft?-6.25:-5.35;
  disk(c,0,0,.43,1.17,2.6,14);
  flat(c,0,0,tip*.53,.42,-tip);
  flat(c,0,0,tip,2.48,.56);
  if(craft)flat(c,0,0,.35,5.6,1.02);
  const blades=craft?4:3;
  for(let j=0;j<blades;j++){
   origin(h.x+.24*(h.y+3.3),.14,h.z-.17*(h.y+3.3),h.a+h.rotor+j*tau/blades);
   flat(c,0,0,squad[craft].span*.5,.19,squad[craft].span);
  }
 }else{
  const span=squad[craft].span*cos(h.roll),big=craft===3,fast=craft===4;
  const r=big?13:fast?6.4:4.22;
  disk(c,0,0,0,big?1.49:fast?1.32:.78,r,20);
  for(const sign of [-1,1]){
   const u=span*sign;
   quad(c,[0,0,r*.26],[u,0,big?-4.1:fast?-1.56:.56],[u,0,big?-5.5:fast?-3.01:-.75],[0,0,big?-2.1:fast?-3.9:-.75]);
   quad(c,[0,0,-r*.71],[u*.41,0,-r*.9],[u*.41,0,-r],[0,0,-r*.95]);
   if(big)flat(c,u*.33,0,1.25,1.7,3.48);
  }
 }
 origin();
}
function drawRocket(b){
 const d=Math.max(1,hypot(b.u,b.v,b.w)),x=b.u/d,y=b.v/d,z=b.w/d,a=Math.atan2(x,z);
 const c=cos(a),s=sin(a),k=hypot(x,z);
 const p=(v,u=0,h=0)=>[b.x+v*x+u*c-s*y*h,b.y+v*y+h*k,b.z+v*z-u*s-c*y*h];
 rod(0xe5e8d2,p(-1.1),p(.86),.31);
 rod(0x323c50,p(-1.36),p(-1.03),.35);
 rod(0xff8023,p(.34),p(.53),.331);
 const nose=p(1.56),t=p(.84,0,.19),l=p(.84,-.19),r=p(.84,.19),m=p(.84,0,-.19);
 tri(0xffcd78,t,l,nose);tri(0xff9540,t,r,nose);tri(0xc03d13,m,r,nose);tri(0xff5b1a,m,l,nose);
 const root=p(-.43),tail=p(-1.29);
 tri(0xcfd9db,root,tail,p(-1.36,.66));tri(0xcfd9db,root,tail,p(-1.36,-.66));
 tri(0x8ba4c3,root,tail,p(-1.36,0,.66));tri(0x8ba4c3,root,tail,p(-1.36,0,-.66));
 const fire=p(-3.24-.41*sin(b.age*104));
 tri(0xff6416,p(-1.29,.19),p(-1.29,-.19),fire);
 tri(0xffb332,p(-1.29,0,.19),p(-1.29,0,-.19),fire);
 rod(0xfff7c5,p(-1.38),p(-2.3),.181);
}
function exhaustRibbon(b){
 if(!b.missile)return;
 const light=screenPoint(b);
 if(!light||light.z<1)return;
 const halo=clamp(height*eye.f*.74/light.z,3,32);
 hud.save();hud.lineCap='round';
 let last=light;
 b.trail.slice().reverse().forEach((spot,i)=>{
  const p=screenPoint(spot);
  if(p&&last&&p.z>1){
   const opacity=(1-i/b.trail.length)*.6;
   hud.strokeStyle=i<1?'#ffc566':'#eef4ed';hud.globalAlpha=opacity;
   hud.lineWidth=clamp(height*eye.f*(.11+i*.024)/p.z,.85,11);
   hud.beginPath();hud.moveTo(last.x,last.y);hud.lineTo(p.x,p.y);hud.stroke();
  }
  last=p;
 });
 hud.globalAlpha=1;
 const bloom=hud.createRadialGradient(light.x,light.y,0,light.x,light.y,halo);
 bloom.addColorStop(0,'#fffedf');bloom.addColorStop(.16,'#ffda8bef');bloom.addColorStop(.5,'#ff7a1f6b');bloom.addColorStop(1,'#ed490900');
 hud.fillStyle=bloom;hud.fillRect(light.x-halo,light.y-halo,halo*2,halo*2);
 hud.restore();
}
function fleetDrawing(){
 buffer=[];origin();
 const h=hero,a=air;
 if(!prefs.shadows&&h.y<112)craftShadow(h);
 if(cam<2&&a.repair<1.32)drawCraft(h,craft);
 if(cam===3&&a.repair<1.32)forwardHull(h);
 if(marker){
  const angle=Math.atan2(marker.x-h.x,marker.z-h.z);
  origin(marker.x,marker.y,marker.z,angle);
  const r=craft===5?6:craft===3?28:19;
  ring(0xffc349,0,0,0,r,r*.084,34);
  ring(0xfff9da,0,0,.03,r*1.024,r*.019,34);
  for(let i=0;i<4;i++){
   const k=i*pi/2+clock*.52;
   block(0x5dfff1,cos(k)*r*.91,sin(k)*r*.91,0,r*.096,r*.065,1);
  }
 }
 for(const e of a.targets){
  drawCraft(e,6,true);
  if(!prefs.shadows&&e.y<50){origin(e.x,0,e.z);disk(0x394450,0,.138,0,1.6,1.1,8)}
 }
 origin();
 for(const b of a.ammo){
  if(b.missile){drawRocket(b);continue}
  rod(0xff412a,[b.x,b.y,b.z],[b.x-b.u*.064,b.y-b.v*.064,b.z-b.w*.064],.43);
  block(0xffed8f,b.x,b.y,b.z,.51,.51,.51);
 }
 for(const p of a.bits){
  const r=Math.min(.61,p.life*1.7);block(p.color,p.x,p.y,p.z,r,r,r);
 }
 origin();
}
function screenPoint(p,dy=0){
 const dx=p.x-eye.x,dz=p.z-eye.z,y=p.y+dy-eye.y,forward=dx*eye.s+dz*eye.c;
 const z=forward*eye.pc-y*eye.ps;
 if(z<=.25)return null;
 const f=height*.5*eye.f/z;
 const X=dx*eye.c-dz*eye.s,Y=y*eye.pc+forward*eye.ps,C=cos(eye.bank||0),S=sin(eye.bank||0);
 return {x:width*.5+(X*C+Y*S)*f,y:height*.5-(Y*C-X*S)*f,z};
}
// Reuse dial markings between frames. Dimensions below are local to the instrument panel.
const divisionMarks=Array.from({length:31},(_,i)=>i);
const headingMarks=divisionMarks.slice(0,13);
const pairSides=[-1,1],fourCorners=[[-1,-1],[1,-1],[-1,1],[1,1]];
const compassNumber=a=>String(Math.round((a*180/pi%360+360)%360)%360).padStart(3,'0');
function shadeBar(x,y,X,Y,start,mid,end){
 const g=hud.createLinearGradient(x,y,X,Y);
 g.addColorStop(0,start);g.addColorStop(.48,mid);g.addColorStop(1,end);
 return g;
}
function strokeMark(x,y,X,Y,c,width=1){
 hud.beginPath();hud.moveTo(x,y);hud.lineTo(X,Y);hud.strokeStyle=c;hud.lineWidth=width;hud.stroke();
}
function ringMark(x,y,r,start,end,c,thickness=1){
 hud.beginPath();hud.arc(x,y,r,start,end);hud.strokeStyle=c;hud.lineWidth=thickness;hud.stroke();
}
function fastener(x,y,r=2.45){
 pin(x+.24*r,y+.32*r,r*1.16,'#030b16');pin(x,y,r,'#6e7e85');
 pin(x,y,r*.72,'#3e4c57');strokeMark(x-.49*r,y+.48*r,x+.47*r,y-.46*r,'#16212a',r*.39);
}
function readout(value,x,y,n,color,space=150){
 hud.font='600 '+n+'px ui-monospace, monospace';hud.textAlign='center';hud.textBaseline='middle';
 hud.fillStyle=color;hud.fillText(String(value),x,y,space);
}
function needleMeter(x,y,r,caption,mark,value,fraction,accent){
 hud.save();hud.translate(x,y);hud.scale(r/50,r/50);
 pin(0,2,51,'#000918');pin(0,0,50,shadeBar(-32,-44,28,42,'#abb7bf','#243039','#5e717e'));
 pin(0,0,47,'#03080e');pin(0,0,44,shadeBar(0,-40,0,40,'#263340','#0b1721','#1b212d'));
 const a=.76*pi,end=2.24*pi;
 ringMark(0,0,38,a,end,'#94b2c1',1);
 ringMark(0,0,37,end-.65,end,'#fe865c',3.8);
 divisionMarks.forEach(i=>{
  const p=a+(end-a)*i/30;
  const d=i%5?33:29;
  strokeMark(cos(p)*d,sin(p)*d,cos(p)*38,sin(p)*38,i>25?'#ffd29e':'#e3f1ef',i%5?1.25:2.2);
 });
 readout(mark,0,-16,9,'#c1d6df',38);
 const theta=a+(end-a)*clamp(fraction,0,1);
 strokeMark(-cos(theta)*9,1-sin(theta)*9,cos(theta)*34,1+sin(theta)*34,'#000611',4.6);
 strokeMark(-cos(theta)*9,-sin(theta)*9,cos(theta)*34,sin(theta)*34,accent,2.9);
 pin(0,0,6.2,'#738494');pin(0,0,4.5,'#101b25');
 panel(-23,11,46,16,3,'#020a0f');readout(value,0,19,13,'#cbffca',42);
 readout(caption,0,34,8,'#f6f2de',46);
 ringMark(0,0,43,3.55,5.44,'#d9f5ff42',1.2);
 hud.restore();
}
function instrumentFrame(x,y,w,h,c){
 const bezel=shadeBar(x-w/2,y-h/2,x+w/2,y+h/2,'#738494','#222e39','#0a121b');
 panel(x-w/2-6,y-h/2-3,w+12,h+12,8,'#03070bf2');
 panel(x-w/2-5,y-h/2-5,w+10,h+10,7,bezel);
 panel(x-w/2-3,y-h/2-3,w+6,h+6,6,'#0f151b');
 panel(x-w/2,y-h/2,w,h,4,c);
 fourCorners.forEach(([u,v])=>fastener(x+u*(w*.5+1.8),y+v*(h*.5+1.8),1.95));
}
function attitudeDial(x,y,size,v,round){
 hud.save();hud.translate(x,y);hud.scale(size/120,size/120);
 if(!round)instrumentFrame(0,0,120,112,'#04111b');
 else{
  pin(0,2,64,'#04090e');pin(0,0,62,shadeBar(0,-52,0,52,'#a4b2c0','#344451','#1e2630'));
  pin(0,0,59,'#0b141c');
 }
 hud.save();hud.beginPath();
 if(round)hud.arc(0,0,54,0,tau);else hud.rect(-55,-51,110,102);
 hud.clip();
 hud.save();hud.rotate(v.roll);hud.translate(0,v.pitch*80);
 hud.fillStyle=shadeBar(0,-66,0,0,'#1448a2','#1378bb','#2fb9d5');hud.fillRect(-125,-125,250,125);
 hud.fillStyle=shadeBar(0,0,0,69,'#9a6338','#643819','#452a20');hud.fillRect(-125,0,250,125);
 strokeMark(-110,0,110,0,'#f3eed7',1.7);
 [-4,-3,-2,-1,1,2,3,4].forEach(n=>{
  const w=n%2?8:16;strokeMark(-w,8*n,w,8*n,'#f7ffff',1.1);
  if(!(n%2))readout(abs(n)*5,-24,8*n,7,'#ffffff');
 });
 hud.restore();
 ringMark(0,0,39,3.79,5.64,'#e3f6fc');
 [-4,-3,-2,-1,0,1,2,3,4].forEach(i=>{
  const a=-pi*.5+i*pi/14;
  strokeMark(cos(a)*39,sin(a)*39,cos(a)*(i%2?42:45),sin(a)*(i%2?42:45),'#fff',1.75);
 });
 pairSides.forEach(s=>{
  strokeMark(s*7,1,s*30,1,'#081017',5.2);strokeMark(s*7,0,s*30,0,'#ffe55a',2.4);
  strokeMark(s*7,1,s*7,6,'#ffe55a',2.1);
 });
 pin(0,0,2,'#fff380');
 hud.restore();
 if(!round){
  panel(-56,13,41,15,2,'#081620ed');panel(13,13,43,15,2,'#081620ed');
  readout(Math.round(abs(v.v)*3.6),-36,21,11,'#a3ffe3',38);
  readout(Math.round(v.y),35,21,11,'#c7ffe3',39);
  panel(-18,35,36,14,1,'#030c17');readout(compassNumber(v.a)+'°',0,42,10,'#ffec96');
 }else ringMark(0,0,56,0,tau,'#0b151f',3);
 hud.restore();
}
function routeScope(x,y,size,v,a,armor=false){
 hud.save();hud.translate(x,y);hud.scale(size/120,size/120);
 instrumentFrame(0,0,120,112,armor?'#101e19':'#001520');
 const heading=armor?v.a+v.turret:v.a;
 const lime=armor?'#d6ec97':'#91ffc8';
 hud.save();hud.beginPath();hud.rect(-57,-53,114,106);hud.clip();
 hud.translate(0,17);
 [19,39,59,79].forEach(r=>ringMark(0,0,r,pi,2*pi,'#387d7a',1));
 [-.98,-.54,0,.54,.98].forEach(a=>strokeMark(0,0,88*sin(a),-88*cos(a),'#22565e',.77));
 const contact=(m,col,arm)=>{
  const angle=Math.atan2(m.x-v.x,m.z-v.z)-heading;
  const radius=Math.min(58,dist(v,m)/(armor?3.85:7.2)),x=sin(angle)*radius,y=-cos(angle)*radius;
  if(arm)strokeMark(0,0,x,y,'#ec92dc',1.4);
  hud.strokeStyle=col;hud.lineWidth=1.5;hud.strokeRect(x-2.3,y-2.3,4.6,4.6);
  if(arm)ringMark(x,y,6.4,0,tau,col,1.1);
 };
 if(marker)contact(marker,gold,true);
 a.targets.forEach(e=>contact(e,e===a.lock?gold:'#fa7767',e===a.lock));
 strokeMark(0,-6,0,6,lime,2);strokeMark(-6,-1,6,-1,lime,1.9);
 strokeMark(-3,5,3,5,lime,1);
 hud.restore();
 readout(compassNumber(heading)+'°',0,-44,11,lime);
 readout(armor?'HP '+a.hp:'km/h '+Math.round(abs(v.v)*3.6),-27,44,9,lime,51);
 if(marker||a.lock)readout(Math.round(length3(v,marker||a.lock))+' m',30,44,9,'#e8cd7f',47);
 hud.restore();
}
function powerGlass(x,y,size,v,a){
 hud.save();hud.translate(x,y);hud.scale(size/120,size/120);
 instrumentFrame(0,0,120,112,'#081119');
 const n=clamp(abs(v.v)/squad[craft].speed,0,1);
 [-1,1].forEach((side,i)=>{
  const x=side*28,r=18;
  const val=i?clamp(v.throttle/squad[craft].speed,0,1):n;
  ringMark(x,-20,r,.68*pi,2.32*pi,'#52616c',4);
  ringMark(x,-20,r,.68*pi,(.68+1.64*val)*pi,'#72efb3',3.2);
  readout(Math.round(i?val*100:abs(v.v)*3.6),x,-21,12,'#e2f8ee');
  readout(i?'%':'km/h',x,-8,8,'#9fb8ce');
  [0,1,2].forEach(j=>{
   const p=18+j*11;
   panel(x-20,p,40,4,1,'#2e4751');
   const level=[val,clamp(abs(v.vy)/31,0,1),bay===2?(i?1-a.heat:a.hp/100):clamp(v.y/500,0,1)][j];
   if(level>0)panel(x-20,p,40*level,4,1,j===1?'#6fc3e2':'#85f7bf');
  });
 });
 readout((v.vy>=0?'+':'')+v.vy.toFixed(1)+' m/s',0,7,11,'#ffdb81');
 hud.restore();
}
function cockpitGlass(w,h,v,kind){
 const trim=['#33586d','#273640','#325771','#4b5967','#2a3747','#3b4b3a'][kind];
 const jet=kind===4,armored=kind===5,shuttle=kind===3;
 const unit=Math.min(w/910,h/580,2),apex=shuttle?.146:jet?.018:armored?.19:.073;
 const sweep=clamp(circle(orbit),-1.4,1.4),lean=clamp(-sweep*.21+v.roll*.029,-.3,.3);
 hud.save();
 const tint=hud.createLinearGradient(0,0,0,h*.76);
 tint.addColorStop(0,armored?'#2754416b':'#12708650');tint.addColorStop(.42,'#1b5a6905');tint.addColorStop(.79,'#0c475018');tint.addColorStop(1,'#0e36405c');
 hud.fillStyle=tint;hud.fillRect(0,0,w,h*.9);
 const glare=hud.createLinearGradient(.35*w,0,.92*w,h*.43);
 glare.addColorStop(0,'#eefeff00');glare.addColorStop(.44,'#e9fbff00');glare.addColorStop(.49,'#eaffff1e');glare.addColorStop(.76,'#daedff06');glare.addColorStop(1,'#faffff1c');
 hud.fillStyle=glare;hud.fillRect(0,0,w,h*.85);
 if(jet){
  const radius=Math.min(h*.75,w*.49);
  hud.save();hud.translate(w*(.50+lean),h*.647);hud.scale(w*.49/radius,h*.62/radius);
  ringMark(0,0,radius,pi*.937,pi*2.063,'#0a111b',23*unit);
  ringMark(0,0,radius-7*unit,pi*.937,pi*2.063,'#4e6978',4*unit);
  ringMark(0,0,radius-12*unit,pi*.976,pi*2.024,'#dae6e88a',1.5*unit);
  headingMarks.forEach(i=>fastener(cos(pi*(1+i/12))*radius,sin(pi*(1+i/12))*radius,2.9*unit));
  hud.restore();
 }else{
  const lintel=shadeBar(0,0,0,h*(apex+.05),'#070f18',trim,'#050b13');
  hud.fillStyle=lintel;hud.beginPath();hud.moveTo(0,0);hud.lineTo(0,h*(apex+.074));
  hud.lineTo(w*(.25+lean),h*apex);hud.lineTo(w*(.75+lean),h*apex);hud.lineTo(w,h*(apex+.074));hud.lineTo(w,0);
  hud.closePath();hud.fill();
  strokeMark(w*(.22+lean),h*apex,w*(.78+lean),h*apex,'#101822',unit*10);
  strokeMark(w*(.232+lean),h*apex-3*unit,w*(.768+lean),h*apex-3*unit,'#99afba',1.3*unit);
 }
 pairSides.forEach(side=>{
  const x=w*(.5+lean+side*(armored?.36:jet?.40:shuttle?.275:.338)),y=h*apex-h*.085;
  const u=w*(.5+side*(armored?.429:jet?.49:.484))+lean*w*.35,Y=h*.796;
  const r=clamp(unit*(armored?54:jet?14:shuttle?28:19),jet?6:10,82);
  if(!jet){
   strokeMark(x,y,u,Y,'#04090c',r*2.28);
   strokeMark(x,y,u,Y,trim,r*1.86);
   strokeMark(x+side*r*.43,y,u+side*r*.43,Y,'#111c26',r*.69);
   strokeMark(x-side*r*.78,y,u-side*r*.78,Y,'#94a9ac',r*.105);
   strokeMark(x-side*r*.52,y,u-side*r*.52,Y,'#152131',r*.19);
   [.16,.31,.69,.94].forEach(t=>fastener(x+(u-x)*t,y+(Y-y)*t,Math.max(1.8,3*unit)));
  }
  if(kind<2||shuttle){
   const arm=w*.5+w*side*.34+w*lean*.44;
   const baseY=h*.749;
   strokeMark(arm,baseY,arm-side*w*.067,baseY-h*.078,'#0a1119',4.7*unit);
   strokeMark(arm-side*w*.078,baseY-h*.077,arm-side*w*.253,baseY-h*.103,'#0b131c',4*unit);
   strokeMark(arm-side*w*.078,baseY-h*.079,arm-side*w*.241,baseY-h*.105,'#c5edf17a',unit);
  }
 });
 if(kind===0||shuttle){
  const x=w*(.642+lean),u=w*(.681+lean*.41);
  strokeMark(x,h*apex-1,u,h*.77,'#05111b',17*unit);
  strokeMark(x,h*apex,u,h*.75,trim,12*unit);
  strokeMark(x-4*unit,h*apex,u-4*unit,h*.75,'#b1c3c7',1.6*unit);
 }
 if(shuttle||kind===0){
  const y=shuttle?h*.098:h*.036,k=Math.min(w/600,h/504),cx=w*.5;
  hud.save();hud.translate(cx,y);hud.scale(k,k);
  panel(-159,-23,318,45,6,'#0c1924');panel(-155,-20,310,36,3,'#344a58');
  [-130,-102,-74,74,102,130].forEach((x,i)=>{
   panel(x-10,-16,21,27,3,'#111923');panel(x-8,-13,16,13,2,'#536372');
   panel(x-5,4,10,3,1,i%3?'#83e7c3':'#ffb45a');
  });hud.restore();
 }
 if(armored){
  const g=hud.createRadialGradient(w*.5,h*.455,Math.min(w,h)*.22,w*.5,h*.455,Math.max(w,h)*.55);
  g.addColorStop(0,'#142e0f00');g.addColorStop(.69,'#1f332532');g.addColorStop(1,'#040907ea');
  hud.fillStyle=g;hud.fillRect(0,0,w,h);
 }
 hud.restore();
}
function flightSight(w,h,v,armor,optics){
 const x=w*.5,y=h*.5,short=h<490;
 const scale=Math.min(w/595,h/545,1.5)*(optics?1.13:1);
 hud.save();hud.translate(x,y);hud.scale(scale,scale);
 const color=armor?'#dbffc2':'#b9ffdf',line=armor?'#deffafbf':'#a5fbd3d9';
 const wide=optics?188:130,low=short?82:101;
 if(optics||armor){
  fourCorners.forEach(([u,d])=>{
   strokeMark(u*(wide-21),d*low,wide*u,low*d,line,2.5);
   strokeMark(wide*u,(low-21)*d,wide*u,low*d,line,2.5);
  });
 }
 if(!armor&&!optics&&craft===4){
  hud.beginPath();hud.moveTo(-95,142);hud.lineTo(-126,-64);hud.lineTo(-91,-121);hud.lineTo(91,-121);
  hud.lineTo(126,-64);hud.lineTo(95,142);hud.closePath();
  hud.fillStyle=shadeBar(-90,-120,70,134,'#1b647a44','#2cccb411','#15504644');hud.fill();
  hud.lineWidth=1.8;hud.strokeStyle='#cffbfb8e';hud.stroke();
 }
 const tape=-Math.max(low-6,(h*(w/h<1.08?.197:.254))/scale-1);
 const focus=air.lock&&screenPoint(air.lock,.5);
 hud.save();
 if(focus){
  const gap=Math.max(abs(focus.x-x)-85*scale,abs(focus.y-y-tape*scale)-13*scale)-clamp(9+220/focus.z,10,25);
  hud.globalAlpha=clamp((gap+6)/21,.04,1);
 }
 const deg=(eye.a*180/pi+360)%360;
 panel(-85,tape-12,170,25,5,'#081f2e84');
 headingMarks.forEach(i=>{
  const tick=Math.floor(deg/5)+i-5,offset=(tick*5-deg)*2.84;
  if(abs(offset)>80||abs(offset)<20)return;
  strokeMark(offset,tape-6,offset,tape-(tick%2?2:0),line,1.4);
  if(!(tick%2))readout(String((tick*5+360)%360).padStart(3,'0'),offset,tape+7,9,color,23);
 });
 panel(-22,tape-10,44,21,3,'#102429e3');readout(compassNumber(eye.a)+'°',0,tape,14,color);
 hud.restore();
 if(armor){
  [-1,1].forEach(s=>{
   strokeMark(22*s,0,wide*.83*s,0,line,1.55);
   [1,2,3,4,5].forEach(i=>strokeMark((22+i*14)*s,-2,(22+i*14)*s,i%2?5:9,line,1.25));
  });
  [0,1,2,3].forEach(i=>strokeMark(-9+i*1.4,22+i*12,9-i*1.4,22+i*12,line,1.8));
  panel(-wide*.67-32,low-23,64,20,4,'#122625ab');readout('HP '+air.hp,-wide*.67,low-13,13,'#e6ffb4');
 }else{
  hud.save();hud.rotate(eye.bank||0);
  [-2,-1,0,1,2].forEach(i=>{
   const top=i*20+v.pitch*72;
   if(abs(top)>62)return;
   pairSides.forEach(dir=>{
    const k=i?42:60;strokeMark(19*dir,top,k*dir,top,line,i?1.15:1.9);
    strokeMark(k*dir,top,k*dir,top+(i<0?3.5:-3.5),line,1.05);
   });
  });hud.restore();
  if(!short||optics){
   panel(-wide+2,-12,50,25,3,'#0c2b2bb8');panel(wide-54,-12,52,25,3,'#0c2b2bb8');
   readout(Math.round(abs(v.v)*3.6),-wide+27,-2,14,color,47);
   readout('km/h',-wide+27,8,7,color);
   readout(Math.round(v.y),wide-28,-2,14,color,49);
   readout('m',wide-28,8,7,color);
  }
  if(!optics)readout((v.vy>0?'+':'')+v.vy.toFixed(1)+' m/s',wide*.59,low*.66,12,color);
 }
 if(optics){panel(-69,low-16,138,22,4,'#0a201ebe');readout(squad[craft].name,0,low-5,12,color,128)}
 hud.restore();
}
function pilotConsole(w,h,v,a){
 const heli=craft<2,tank=craft===5,trainer=craft===2,liner=craft===3,jet=craft===4;
 const k=Math.min(w/660,h/559,1.85),narrow=w/h<1.08;
 const horizon=h*(narrow?.623:liner?.674:heli?.702:tank?.735:.716);
 const head=clamp(circle(orbit),-1,1),slide=head*w*.28;
 const dark=tank?'#101812':'#101b26',mid=tank?'#354539':liner?'#485764':heli?'#273945':trainer?'#3b4349':'#2b3442';
 const rim=tank?'#859273':trainer?'#c1bc9f':'#899aa2';
 const accent=tank?'#d6f789':jet?'#fba84c':'#7cdfce',total=w/k+50;
 const padding=narrow?0:11,torque=clamp(abs(v.v)/squad[craft].speed,0,1);
 const km=Math.round(abs(v.v)*3.6),alt=Math.round(v.y),rise=(v.vy>0?'+':'')+v.vy.toFixed(1);
 const y=horizon+sin(clock*42)*shake*3;
 hud.save();hud.translate(w/2-slide,y);hud.scale(k,k);
 const drop=(h-y)/k,edge=heli?206:jet?174:tank?228:liner?296:250;
 // Sloping coaming with a rubber lip and an inset illuminated panel.
 const face=(dy,color)=>{
  hud.beginPath();hud.moveTo(-total,drop+26);hud.lineTo(-total,dy-22);
  hud.lineTo(-edge-143,dy+42);hud.lineTo(-edge-38,dy+28);hud.lineTo(-edge+9,dy);
  hud.lineTo(edge-9,dy);hud.lineTo(edge+38,dy+28);hud.lineTo(edge+143,dy+42);
  hud.lineTo(total,dy-22);hud.lineTo(total,drop+26);hud.closePath();hud.fillStyle=color;hud.fill();
 };
 face(-6,'#111c25');face(-3,rim);face(0,shadeBar(0,0,0,39,'#52606a','#1f2b35','#090f16'));
 face(16,'#05090c');face(22,shadeBar(0,23,0,195,mid,dark,'#060d15'));
 strokeMark(-edge,2,edge,2,'#eefcff55',1);
 strokeMark(-edge+7,19,edge-7,19,'#c7daed36',1.3);
 const switches=(x,y,count)=>{
  hud.save();hud.translate(x,y);
  panel(-9,-7,count*21+1,43,3,'#0c1217');
  headingMarks.slice(0,count).forEach(i=>{
   const n=21*i;
   panel(n-6,-4,14,7,1,i%4===1?'#ffbb69':i%3?'#508c86':'#b0e5c5');
   panel(n-6,7,14,24,2,'#050b12');
   panel(n-5,i%2?9:16,12,12,2,shadeBar(0,8,0,28,'#849099','#56626c','#1c2833'));
   strokeMark(n-3,i%2?11:18,n+5,i%2?11:18,'#e3ebed',1.6);
  });hud.restore();
 };
 const dialKnob=(x,y,n)=>{
  pin(x,y+3,11,'#050a0e');pin(x,y,10,shadeBar(x-10,y-7,x+9,y+7,'#808f9a','#4b5359','#161f29'));
  pin(x,y,7,'#1f2a35');strokeMark(x,y,x+sin(n)*7,y-cos(n)*7,'#e3e9e2',1.7);
 };
 const strip=(x,y,c,len)=>{
  panel(x-len/2-1,y-6,len+2,11,3,'#061015');panel(x-len/2,y-4,len,8,1,c);
 };
 const handle=(x,r)=>{
  hud.save();hud.translate(x,167+(narrow?32:0));hud.rotate(turn*.32);
  strokeMark(0,80,0,0,'#020609',r*.31);
  strokeMark(0,76,0,0,'#37404a',r*.21);
  hud.strokeStyle='#03080c';hud.lineCap='round';hud.lineWidth=19;
  hud.beginPath();hud.moveTo(-r,-27);hud.lineTo(-r+1,1);hud.lineTo(-r*.42,15);hud.lineTo(r*.42,15);hud.lineTo(r-1,1);hud.lineTo(r,-27);hud.stroke();
  hud.lineWidth=10;hud.strokeStyle='#35434c';hud.stroke();
  pairSides.forEach(s=>{
   panel(s*r-11,-43,22,25,5,'#111920');pin(s*r,-33,5,s>0?'#ce4a3c':'#8b999e');
  });hud.restore();
 };
 panel(-70,3,140,12,2,'#0c1319');readout(squad[craft].name,0,9,10,'#c5d2d6',123);
 [-1,1].forEach(s=>{
  fastener(s*(edge-21),9,3.2);fastener(s*(edge-41),9,3.2);
  panel(s*304-21,52,42,94,6,'#141d24');
  headingMarks.slice(0,10).forEach(i=>strokeMark(s*304-16,60+i*8,s*304+16,60+i*8,i%2?'#33424a':'#080d14',3.3));
 });
 if(liner){
  [-221,-74,74,221].forEach(x=>panel(x-68,25,136,134,5,'#273744'));
  attitudeDial(-221,92,117,v,false);routeScope(-74,92,117,v,a);
  powerGlass(74,92,117,v,a);attitudeDial(221,92,117,v,false);
  pairSides.forEach(s=>handle(s*198,69));
 }else if(trainer){
  attitudeDial(0,81,99,v,true);
  needleMeter(-111,81,45,'km/h','V',km,torque,'#ffbf6e');
  needleMeter(111,81,45,'m','ALT',alt,(v.y%1000)/1000,'#ffd874');
  needleMeter(-199,88,35,'m/s','VSI',rise,.5+v.vy/68,'#58dfc5');
  needleMeter(199,88,35,'°','HDG',compassNumber(v.a),((v.a+tau)%tau)/tau,'#fff4d9');
  switches(-229,151,5);switches(143,151,5);handle(0,100);
 }else if(tank){
  routeScope(0,90,118,v,a,true);
  needleMeter(-138,93,50,'km/h','V',km,torque,accent);
  needleMeter(138,93,50,'%','HP',a.hp,a.hp/100,'#f2c17d');
  pairSides.forEach(s=>{
   panel(s*225-22,56,44,86,4,'#0d1813');dialKnob(s*225,114,s*.5+v.turret);
   strip(s*225,71,a.heat>.75?'#ed7852':'#9ebd8a',23);fastener(s*225,87);
  });
 }else{
  const spaced=jet?146:135;
  if(craft===0){
   attitudeDial(0,88,113,v,true);
   needleMeter(-132,91,48,'m','ALT',alt,(v.y%1000)/1000,'#ffd275');
   needleMeter(132,91,48,'km/h','V',km,torque,accent);
  }else{
   routeScope(spaced,93,jet?123:113,v,a);powerGlass(-spaced,93,jet?123:113,v,a);
   attitudeDial(0,83,jet?111:123,v,false);
  }
  pairSides.forEach(s=>{
   switches(s*245-14,75,2);dialKnob(s*245,132,s*.45+torque);
   if(jet){
    strokeMark(s*96,-6,s*111,-42,'#101a24',8);
    strokeMark(s*96,-6,s*111,-42,'#718089',2);
   }
  });
  if(heli){
   switches(-159,157,5);switches(75,157,5);
   const x=turn*22;
   strokeMark(x+33,245,x,159,'#101720',24);
   panel(x-18,137,36,49,11,'#0b1117');panel(x-14,140,31,30,7,'#34414c');
   pin(x-5,151,6,'#dc5034');pin(x+9,153,4,'#96a7b8');
  }
 }
 if(narrow||drop>209){
  const y=liner?213:194;
  panel(-100,y,200,196,14,'#040b11');
  panel(-96,y+3,192,190,11,shadeBar(-91,y,93,y,'#313f49',dark,'#313f49'));
  switches(-67,y+20,4);
  switches(14,y+20,3);
  dialKnob(-70,y+89,torque);dialKnob(70,y+89,-torque);
  panel(-40,y+63,80,107,8,'#0c151f');
  pairSides.forEach(s=>{
   const x=s*17,Y=y+132-torque*41;
   panel(x-5,y+79,10,74,3,'#030609');
   strokeMark(x,y+138,x,Y,'#8d9ba4',5);
   panel(x-15,Y-11,30,22,5,'#050b10');panel(x-12,Y-9,24,13,3,'#394552');
  });
 }
 hud.restore();
}
function flightHUD(){
 const w=width,h=height,a=air,v=hero,battle=bay===2,tank=craft===5;
 const {left,right,top,sw,mh,mx,my,sx:baseSX,sy:baseSY,size}=hudBounds(w,h);
 const corner={x:right-104,y:top+(h<470?48:54),w:104,h:42};
 const meter=cam===2&&right-left>=503&&allowedSpot(corner,anchors,-1);
 const sx=meter?corner.x+52:baseSX,sy=meter?corner.y+23:baseSY;
 hud.clearRect(0,0,w,h);hud.save();
 const cx=w*.5,cy=h*.5;
 if(battle)a.ammo.forEach(exhaustRibbon);
 if(v.hit>0||a.repair>0){
  const grad=hud.createRadialGradient(cx,cy,h*.21,cx,cy,hypot(cx,cy));
  grad.addColorStop(0,'#ff4c2b00');grad.addColorStop(1,a.repair?'#c82a26af':'#ff432980');
  hud.fillStyle=grad;hud.fillRect(0,0,w,h);
 }
 if(cam===2){
  cockpitGlass(w,h,v,craft);
  if(battle||craft===4||tank)flightSight(w,h,v,tank,false);
  pilotConsole(w,h,v,a);
 }else if(cam===4)flightSight(w,h,v,tank,true);
 let nearest=marker||a.lock,nd=Infinity;
 for(const e of a.targets){
  const d=length3(e,v);
  if(!a.lock&&d<nd){nearest=e;nd=d}
  const p=screenPoint(e,.5);
  if(!p||p.x<0||p.x>w||p.y<0||p.y>h||(cam===2&&p.y>h*(w/h<1.08?.62:.69))||d>435)continue;
  const lock=a.lock===e,sz=clamp(9+220/p.z,10,25),col=lock?gold:'#ff756a';
  hud.strokeStyle=col;hud.lineWidth=lock?2.35:1.55;
  for(const dx of [-1,1])for(const dy of [-1,1]){
   hud.beginPath();hud.moveTo(p.x+dx*sz*.42,p.y+dy*sz);hud.lineTo(p.x+dx*sz,p.y+dy*sz);
   hud.lineTo(p.x+dx*sz,p.y+dy*sz*.42);hud.stroke();
  }
  panel(p.x-sz,p.y-sz-8,sz*2,4,2,'#061426cc');panel(p.x-sz,p.y-sz-8,sz*2*e.hp/e.max,4,2,col);
  if(lock){
   hud.strokeStyle=gold;hud.lineWidth=1.85;
   hud.beginPath();hud.arc(p.x,p.y,sz+3,-pi/2,tau*a.tracking-pi/2);hud.stroke();
   if(cam===2||cam===4)continue;
   panel(p.x-24,p.y+sz+6,48,16,5,'#071b32e3');
   text(Math.round(d)+' m',p.x,p.y+sz+14,10,ice,'center',44);
  }
 }
 if(battle){
  const flash=a.hit>0;
  hud.lineWidth=flash?2.8:1.35;hud.strokeStyle=flash?gold:'#eaffffde';
  hud.beginPath();hud.arc(cx,cy,9,0,tau);hud.stroke();
  for(const i of [-1,1]){
   hud.beginPath();hud.moveTo(cx+i*6,cy);hud.lineTo(cx+i*15,cy);hud.stroke();
   hud.beginPath();hud.moveTo(cx,cy+i*6);hud.lineTo(cx,cy+i*15);hud.stroke();
  }
  if(flash){hud.strokeStyle=gold;hud.strokeRect(cx-13,cy-13,26,26)}
  pin(cx,cy,1.65,a.lock?gold:ice);
 }
 const compact=w<650||h<490;
 panel(left,top,sw,mh);
 const title=battle?t('wave')+' '+round+'   ·   '+a.targets.length+' '+t('drone'):t('gate')+' '+(stage+1)+'/10   ·   '+t('roundName')+' '+round;
 text(title,left+10,top+mh*.24,compact?13:17,battle?gold:aqua,'left',sw-20);
 text(clock<notifyAt?notice:score+' XP  ·  '+(battle?'HP '+a.hp:a.auto?t('pilotOn'):squad[craft].name),
  left+10,top+mh*.55,compact?12:15,clock<notifyAt?gold:ice,'left',sw-20);
 panel(left+10,top+mh-13,sw-20,5,3,'#3d5565');
 const fill=battle?a.hp/100:(stage+.15)/10;
 if(fill>0)panel(left+10,top+mh-13,Math.max(3,(sw-20)*fill),5,3,battle&&a.hp<31?'#ff6955':aqua);
 if(h-safeTop-safeBottom>335){
  const y=top+mh+7,x=left+size*.5,z=y+size*.5,r=size*.44;
  panel(left,y,size,size,16,'#071b32dc');
  hud.lineWidth=1;hud.strokeStyle='#78e7da70';
  for(const k of [.5,1]){hud.beginPath();hud.arc(x,z,r*k,0,tau);hud.stroke()}
  hud.beginPath();hud.moveTo(x-r,z);hud.lineTo(x+r,z);hud.moveTo(x,z-r);hud.lineTo(x,z+r);hud.stroke();
  const spot=(b,c)=>{
   const d=dist(v,b),angle=Math.atan2(b.x-v.x,b.z-v.z)-camHeading;
   const l=Math.min(r,d*r/(battle?220:440));
   pin(x+sin(angle)*l,z-cos(angle)*l,b===nearest?4:3,c);
  };
  for(const e of a.targets)spot(e,e===a.lock?gold:'#ff7069');
  if(marker)spot(marker,gold);arrow(x,z,v.a-camHeading,6,aqua);
 }
 if(nearest){
  const rel=Math.atan2(nearest.x-v.x,nearest.z-v.z)-camHeading;
  panel(mx-51,my-19,102,battle?48:38,battle?12:18);
  arrow(mx-32,my-(battle?3:0),rel,10,gold);
  text(Math.round(length3(v,nearest))+' m',mx+13,my-(battle?4:0),14,ice,'center',58);
  if(battle)text(t(!a.lock?'scanning':a.tracking<1?'seeking':'locked'),mx,my+15,11,a.lock?gold:aqua,'center',89);
 }
 panel(sx-52,sy-23,104,42,12);
 text(Math.round(abs(v.v)*3.6)+' km/h',sx,sy-11,14,ice,'center',89);
 text(tank?'HP '+a.hp:'ALT '+Math.round(v.y)+' m',sx,sy+3,11,aqua,'center',89);
 panel(sx-40,sy+11,80,4,2,'#496678');
 const charge=battle?1-a.heat:clamp(abs(v.v)/squad[craft].speed,0,1);
 if(charge>.01)panel(sx-40,sy+11,80*charge,4,2,battle&&a.heat>.7?'#ff6955':gold);
 hud.restore();
}
function drawSortie(){
 fleetDrawing();worldView(sortieView());flightHUD();flightSound();
}

function startRun(){
 if(radio)radio.currentTime=0;
 station=chosen;carIndex=chosen;priorMode=mode;clock=0;elapsed=0;round=1;lapStart=0;score=0;streak=0;chain=0;drift=0;boost=false;turn=0;
 side=0;camHeading=0;orbit=0;shake=0;notice='';notifyAt=0;delTime=0;hitCD=0;delivered=0;runCoins=0;stage=0;night=0;
 impactFlash=0;cargoHealth=100;propMotion.length=0;
 holdTime=0;driftBank=0;consumed.clear();regionReset=true;targets=[];
 if(bay){startSortie();return}air=null;newArena();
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
 if(bay){
  if(bay===1&&!air.repair){air.auto=!air.auto;labels();toast(t(air.auto?'pilotOn':'manualPilot'))}
  return;
 }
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
 if(parked){blaster(weapon);moveCrowd(0);toast(t('paintMask')+' · '+markers[weapon].name,1.4)}
 else stow();
 turn=side=0;boost=false;labels();chime(290,190);
}
function rescue(){
 if(bay){recoverFlight();return}
 const p=parked||hero;
 const x=clamp(lane(p.x),-L,L),z=clamp(lane(p.z),-L,L);
 const a=marker&&dist({x,z},marker)>5?Math.atan2(marker.x-x,marker.z-z):p.a;
 hero={...p,x,z,v:0,y:0,vy:0,pitch:0,dent:null,kick:0,a:Math.round(a/(pi/2))*pi/2};
 if(parked)stow();
 parked=null;turn=orbit=side=0;camHeading=hero.a;hitCD=1;boost=false;labels();
}
function missions(dt){
 chain=Math.max(0,chain-dt);
 if(mode===1&&stage)delTime+=dt;
 for(const c of pickups){
  if(c.gone||dist(c,hero)>(parked?1.7:2.86))continue;
  c.gone=true;consumed.add(c.key);runCoins++;wallet=Math.min(999999,wallet+10);streak=chain?Math.min(5,streak+1):1;chain=5;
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
 if(bay){updateSortie(dt);return}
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
  const cruise=mode?o.speed*clamp(1-o.brake,.025,1):avenueVelocity(o,dt);
  o.pos+=cruise*o.sign*dt;
  const span=mode?260:4*SP;
  const along=o.pos+Math.round((at-o.pos)/span)*span;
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
 street.elapsed+=dt;
 if(street.elapsed>=.025){moveCrowd(street.elapsed);street.elapsed=0}
 if(foot)paintTick(dt);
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
// The garage shares its gearing and power bands with the dashboard.
const cabinColors=['#ffc246','#4af4c2','#e4f1fd','#88d2ff','#ffc557','#63ceff','#d7ff52','#ff654c','#ffac4b','#ff6658'];
const driverGears=[3,4,6,6,6,6,7,5,7,7];
const ventLines=[-2,-1,0,1,2],scaleLabels=[0,1,2,3,4,5,6];
function dashTelemetry(){
 const m=carIndex,c=cars[m],speed=abs(hero.v),ratio=speed/c.max;
 const gears=driverGears[m],gear=Math.min(gears-1,Math.floor(ratio*gears)),rev=clamp(ratio*gears-gear,0,1);
 const min=gear===0?0:.48+.26*gear/gears;
 const [,idle,limit]=powertrains[m],active=held('up')||held('down')&&hero.v<=0;
 const level=Math.min(1,min+(1-min)*rev+(active?.041:0)+(boost?.055:0));
 const rpm=idle+(limit-idle)*level;
 const color='#'+c.paint.toString(16).padStart(6,'0');
 return {id:m,name:c.name,color,lit:cabinColors[m],night,gear:speed<.15?'N':hero.v<-.14?'R':String(gear+1),rev:rpm/limit,
  rpm:Math.round(rpm),speed:Math.round(speed*3.6),peak:Math.ceil(c.max*3.6/60)*60,limit:Math.ceil(limit/1000),charge:clamp(hero.fuel,0,1)};
}
function coach(color,...xy){
 hud.fillStyle=color;hud.beginPath();hud.moveTo(xy[0],xy[1]);
 xy.forEach((x,i)=>{if(i>0&&i%2===0)hud.lineTo(x,xy[i+1])});
 hud.closePath();hud.fill();
}
function inlay(x,y,w,h,r,base,accent){
 panel(x-2,y-2,w+4,h+4,r+2,'#000813');
 panel(x,y,w,h,r,shadeBar(x,y,x+w*.2,y+h,'#b1c3cb','#293748','#717f85'));
 panel(x+2,y+2,w-4,h-4,Math.max(1,r-2),base);
 if(accent)panel(x+w*.18,y+1,w*.64,1,.5,accent);
}
function dashGauge(x,y,r,kind,data,retro=false){
 const fuel=kind===2,rev=kind===1,night=data.night;
 const v=fuel?data.charge:rev?data.rpm/1000:data.speed;
 const max=fuel?1:rev?data.limit:data.peak;
 const start=.758*pi,length=1.482*pi,angle=start+length*clamp(v/max,0,1);
 const flare=rev&&data.rev>.9?'#ff4732':data.lit;
 hud.save();hud.translate(x,y);hud.scale(r/50,r/50);
 pin(.7,1.2,51,'#03070d');
 pin(0,0,49,shadeBar(-26,-46,22,47,retro?'#ffffee':'#7c8f9b','#242c30',retro?'#a8c7c8':'#515e6c'));
 pin(0,0,45.2,'#070e14');
 pin(0,0,42.9,shadeBar(-6,-45,0,43,retro?'#27343a':'#172333','#050913','#13212d'));
 ringMark(0,0,40,start,start+length,'#51616f',.84);
 if(rev)ringMark(0,0,39,start+length*.856,start+length,'#fe5940',4.2);
 if(fuel)ringMark(0,0,39,start,start+length*.16,'#ff573d',3);
 ringMark(0,0,42,start,angle,flare,1.65+night*.6);
 const marks=rev?max*3:30,interval=rev?3:5;
 divisionMarks.slice(0,marks+1).forEach(i=>{
  const fraction=i/marks;
  const a=start+length*fraction,c=cos(a),s=sin(a),major=i%interval===0,rad=major?32:36;
  strokeMark(c*rad,s*rad,c*40,s*40,rev&&fraction>.85?'#ff967d':'#d8edec',major?1.85:.85);
  if(major&&!fuel){
   const near=i===0||i===marks;
   readout(Math.round(max*fraction),c*(near?30:26.2),s*26.1,near?7:8.2,'#e2f6f6',near?14:18);
  }
 });
 if(fuel){readout('0',-19,15,11,ice,12);readout('1',19,15,11,ice,12)}
 const label=fuel?'N₂O':rev?'×1000':'km/h';
 readout(label,0,-9,8,retro?'#ffe69a':'#b8cad4',30);
 hud.save();hud.rotate(angle);
 strokeMark(-8,1,35,1,'#000000cb',4.3);
 coach('#fa5434',-9,-2.65,37,-.41,37,.4,-9,2.65);
 strokeMark(5,-.45,32,-.37,'#ffd8a2',.98);hud.restore();
 pin(0,0,5.6,'#838b8c');pin(0,0,4.4,'#0c1721');pin(0,0,2,'#36454c');
 if(!fuel&&!(rev&&data.id===9)){
  panel(-13,15,26,12,2,retro?'#c9d9c7':'#05090e');
  readout(rev?data.rpm:data.speed,0,21,10,retro?'#132823':flare,24);
  readout(rev?'RPM':data.name,0,34,6.9,'#d7ecf5',36);
 }
 ringMark(0,0,46,3.82,5.42,'#eefbf78e',1.07);
 ringMark(0,0,43,3.57,5.13,'#cee4fd2b',1.5);
 hud.restore();
}
function dashBoost(d,x,y,w){
 panel(x-w*.5,y,w,6,3,'#03070d');
 if(d.charge>.008)panel(x-w*.5+1,y+1,(w-2)*d.charge,4,2,boost?gold:aqua);
 headingMarks.slice(1,12).forEach(i=>strokeMark(x-w*.5+w*i/12,y,x-w*.5+w*i/12,y+6,'#0c2534',1.2));
}
function dashPanel(d){
 const digital=[5,6,8].includes(d.id),classic=d.id===1||d.id===7;
 const wide=d.id>=4;
 const bezel=shadeBar(-30,-61,0,52,'#586876','#172330','#080d18');
 hud.beginPath();hud.moveTo(-138,45);hud.lineTo(-131,-20);
 hud.quadraticCurveTo(-127,-59,-55,-59);hud.quadraticCurveTo(0,-65,55,-59);
 hud.quadraticCurveTo(127,-59,131,-20);hud.lineTo(138,45);hud.closePath();
 hud.fillStyle=bezel;hud.fill();
 panel(-127,-52,254,99,34,'#060b13');
 panel(-124,-49,248,94,30,shadeBar(0,-46,0,49,'#1d2c37','#040a13','#12212e'));
 const lit=d.rev>.92?'#ff7858':d.lit;
 if(digital){
  const outline=d.id===6?'#303f2d':'#183647';
  coach(outline,-116,-5,-91,-36,92,-36,116,-5,103,34,-103,34);
  coach('#06101b',-113,-5,-89,-34,89,-34,113,-5,101,32,-101,32);
  divisionMarks.forEach(i=>{
   const f=Math.abs(15-i)/15,x=(i-15)*5.9,y=-41+17*f*f;
   const on=i/30<=d.rev;
   const paint=on?(i>25?'#ff5e42':i>20?gold:d.lit):i>25?'#712e2e':'#345064';
   coach(paint,x-1.6,y,x+2.8,y,x+.65,y+6.3,x-3.75,y+6.3);
  });
  readout(d.name,0,-21,9.8,'#e3f2f3',94);
  readout(d.speed,-8,5,34,ice,64);
  readout('km/h',33,11,9.5,'#b7c9d8',25);
  panel(-82,-13,32,35,6,'#213345');readout(d.gear,-66,5,27,lit,27);
  readout(d.rpm,74,0,14,lit,46);readout('RPM',74,14,8.5,ice,36);
  dashBoost(d,0,25,91);
 }else if(d.id===9){
  dashGauge(-84,3,32,0,d);dashGauge(84,3,32,2,d);
  dashGauge(0,-1,51,1,d);
  panel(-29,5,58,29,9,'#05101bf5');readout(d.speed,-6,16,18,ice,34);
  readout(d.gear,18,16,15,gold,13);readout('km/h',-5,27,8,ice,25);
  dashBoost(d,0,34,45);
 }else{
  dashGauge(-73,-1,47,1,d,classic);dashGauge(73,-1,47,0,d,classic);
  panel(-25,-38,50,78,7,'#07131c');
  readout(d.name,0,-30,8.6,ice,46);readout(d.speed,0,-10,22,ice,45);
  readout('km/h',0,4,8.5,'#d2eff6',34);
  panel(-10,10,20,18,4,classic?'#382416':'#133249');
  readout(d.gear,0,19,15,lit,18);dashBoost(d,0,31,42);
 }
 if(wide){
  scaleLabels.forEach(i=>pin((i-3)*8,-52,1.82,d.rev>=.59+i*.06?(i>=4?'#ff6641':i>=2?'#ffbf48':'#72f5bb'):'#263543'));
 }

}
function dashVents(x,y,d){
 hud.save();hud.translate(x,y);
 if(d.id===7||d.id===6||d.id===4){
  pin(0,1,26,'#040810');pin(0,0,25,shadeBar(-25,0,24,0,'#abc1cf','#203343','#798b8e'));pin(0,0,22,'#080f1b');
  scaleLabels.forEach(i=>{const a=i*tau/7;strokeMark(cos(a)*5,sin(a)*5,cos(a)*21,sin(a)*21,'#444f56',2.55)});
  pin(0,0,6,'#778186');pin(0,0,4,'#131b27');
 }else{
  inlay(-34,-18,68,36,7,'#060b11',d.lit);
  ventLines.forEach(i=>strokeMark(-30,i*5.5,30,i*5.5,'#384752',2.3));
  panel(-9,-2,18,5,2,'#829099');
 }
 hud.restore();
}
// The mirror projects nearby lane markers and traffic from the rear of the vehicle.
function rearRoad(x,y,w,h,side=0){
 const X=hero.x,Z=hero.z,a=hero.a+side*.28,s=sin(a),c=cos(a);
 const tail=(x,z)=>({d:-(x-X)*s-(z-Z)*c,b:(x-X)*c-(z-Z)*s});
 hud.save();hud.translate(x,y);
 const r=h*.27;
 panel(-w*.55,-h*.66,w*1.1,h*1.37,r+5,'#08101b');
 panel(-w*.533,-h*.6,w*1.066,h*1.22,r+3,shadeBar(0,-h,0,h,'#708898','#14202e','#030910'));
 panel(-w*.5,-h*.5,w,h,r,shadeBar(0,-h*.5,0,h*.05,night>.55?'#203f61':'#63c6e7',night>.55?'#314961':'#c4dbdc',night>.55?'#905965':'#ffe4b9'));
 hud.clip();
 const yo=-.08*h,zoom=w*.69,top=yo+.64;
 const bound=(at,dir)=>abs(dir)<.00001?Infinity:(edge+Math.sign(dir)*at)/abs(dir);
 const beach=Math.min(bound(X,s),bound(Z,c));
 const line=clamp(top+zoom*1.52/Math.max(1,beach),top,h*.49);
 const ranks=pairSides.map(()=>[]);
 scenes.forEach(part=>{
  const p=tail(part.x,part.z);
  if(p.d<0||p.d>174||abs(p.b)>p.d*1.23+36)return;
  const side=p.b>0?1:0,stagger=(part.i+part.j)%3;
  const ob=part.boxes.find(b=>!b.coast&&b.h>3);
  ranks[side].push([p,part.park?4:(ob?.h??6),stagger,part.park]);
 });
 ranks.forEach((row,i)=>{
  const k=i?1:-1;
  row.sort((a,b)=>b[0].d-a[0].d).forEach(([q,high,n,park])=>{
   const d=Math.max(20,q.d),l=(q.b-19*k)/d*zoom,bottom=yo+zoom*1.64/d;
   hud.fillStyle=night>.5?'#152b39':park?'#368774':n===0?'#8f8580':n>0?'#cb9a72':'#677a86';
   const limit=bottom-zoom*Math.min(25,high)/d;
   hud.fillRect(l,limit,k*31*zoom/d,bottom-limit+1);
   if(!park)hud.fillStyle=night>.5?'#fec775':'#3446518c';
   if(!park)hud.fillRect(l+1,limit+2,k*24*zoom/d,1.74);
  });
 });
 if(beach<95){
  hud.fillStyle=night>.5?'#133c51':'#278ca1';hud.fillRect(-w,top,2*w,line-top);
  ventLines.forEach(i=>{
   const glow=top+(i+2.5)/5*(line-top);
   strokeMark(w*.17*i-w*.21,glow,w*.17*i,glow,'#c1f9fa97',.55);
  });
  strokeMark(-w,line-1,w,line-1,'#ddd3bf',2);
 }
 const shift=Math.tan(clamp(circle(a-Math.round(a/(pi*.5))*pi*.5),-.75,.75))*zoom;
 coach(night>.53?'#142130':'#545c6a',-w,line,w,line,w,h,-w,h);
 pairSides.forEach(k=>{
  strokeMark(shift+k*.033*w,line,k*.81*w,h*.5,'#c5d4d0',.7);
  strokeMark(shift+k*.023*w,line,k*.51*w,h*.5,'#ffcf65',.8);
 });
 const vehicles=traffic.filter(v=>!v.hidden);
 vehicles.map(v=>({...tail(v.x,v.z),v})).filter(p=>p.d>1.1&&p.d<109&&abs(p.b)<p.d+3).sort((a,b)=>b.d-a.d).forEach(({v,d,b})=>{
  const size=zoom/d,X=b*size,Y=yo+1.61*size;
  const tint='#'+(v.color??cars[carIndex].paint).toString(16).padStart(6,'0');
  hud.fillStyle='#0a1823';hud.fillRect(X-size,Y-size,2*size,size*1.05);
  hud.fillStyle=tint;hud.fillRect(X-size,Y-size*.94,2*size,size*.72);
  hud.fillRect(X-size*.79,Y-size*1.45,1.58*size,size*.73);
  hud.fillStyle='#0f2337';hud.fillRect(X-size*.72,Y-size*1.38,1.44*size,size*.44);
  pairSides.forEach(k=>pin(X+k*.73*size,Y-size*.67,clamp(size*.129,.41,2.1),cos(v.a-a)>0?'#fff8ce':'#ed452f'));
 });
 coach('#d4f5ff2b',-w*.47,-h*.5,-w*.19,-h*.5,-w*.34,h*.5,-w*.59,h*.5);
 hud.restore();
}
function drivingGlove(x,y,side,d,grip){
 hud.save();hud.translate(x,y);hud.scale(side,1);hud.rotate(grip?.017:-.16);
 const spec=shadeBar(-20,0,22,0,'#0b1621','#354956','#0a1422');
 coach('#09212a',-16,18,20,10,56,167,-1,167);
 coach('#0e7569',-12,21,21,16,52,167,10,167);
 coach('#16ad92',-12,20,-5,20,17,152,8,167);
 coach('#263744',-19,17,-16,-29,10,-35,26,-19,24,18,16,34,-12,36);
 panel(-21,-28,43,56,13,spec);
 panel(-19,15,41,14,5,'#081825');panel(-17,17,26,3,1,d.lit);
 [0,1,2,3].forEach(i=>{
  const Y=-31+i*9,X=-20+abs(i-1.4)*2.2;
  panel(X,Y,29+(i===1?5:0),10,5,'#060c16');
  panel(X+1,Y+.7,27+(i===1?5:0),8.5,5,shadeBar(0,Y,0,Y+8,'#4d5f65','#293744','#111d26'));
  strokeMark(X+4,Y+3,X+12,Y+3,'#677c84',1);
 });
 coach('#101c29',-17,15,-34,-1,-32,-12,-26,-14,-6,-5,-5,6);
 strokeMark(-30,-9,-17,-3,'#516671',3);
 panel(8,-17,11,17,5,'#26343f');panel(10,-14,6,9,3,'#3c525c');
 hud.restore();
}
function cabinWheel(d){
 const sport=d.id>=4,red=d.id===7,r=sport?181:186;
 const metallic=shadeBar(-155,28,156,71,'#27323d','#afbcc0','#34465b');
 hud.save();hud.translate(0,92);
 pairSides.forEach(k=>{
  if(sport){
   panel(k*112-8,-75,16,81,5,metallic);
   readout(k<0?'−':'+',k*112,-65,13,'#f2f8fe',11);
  }else{
   strokeMark(93*k,-22,166*k,-72,'#132331',12);
   strokeMark(132*k,-51,168*k,-73,'#070e16',20);
   strokeMark(146*k,-68,165*k,-79,'#728590',1.6);
  }
 });
 hud.rotate(turn*(sport?.57:.89));
 const leather=shadeBar(-r*.4,-r,r*.16,26,'#48505a','#19212e','#090c13');
 ringMark(0,1,r,0,tau,'#010813',31);
 ringMark(0,0,r,0,tau,leather,26);
 ringMark(0,0,r+6,3.57,5.83,'#96a1ac52',1.5);
 hud.setLineDash([3,5]);ringMark(0,0,r-8,pi,tau,d.id===1?'#778d95':d.lit,.85);hud.setLineDash([]);
 ringMark(0,0,r,pi*1.479,pi*1.521,sport?d.lit:'#7b8795',26);
 pairSides.forEach(k=>{
  coach('#070c16',k*30,-23,k*(r-12),-43,k*r,-29,k*(r-1),-5,k*23,23);
  coach(red?'#3d4248':metallic,k*30,-18,k*(r-5),-37,k*(r-8),-20,k*30,12);
  if(red){
   [62,87,111].forEach(t=>pin(t*k,-t*.161,6,'#080b10'));
  }else{
   panel(k*89-20,-26,40,20,7,'#080f19');
   panel(k*89-13,-24,26,15,5,'#263243');
   strokeMark(k*89-9,-16,k*89+9,-16,d.lit,1.6);
   pin(k*116,-19,4.5,'#415263');pin(k*116,-19,2,'#0c1721');
  }
  drivingGlove(k*(r-1),-12,k,d,false);
 });
 coach('#0f1925',-48,8,-15,140,15,140,48,8);
 coach(metallic,-41,10,-7,110,7,110,41,10);
 pin(0,0,46,'#0a101b');
 pin(0,0,42,shadeBar(0,-44,0,47,'#425162','#1b2532','#0e121b'));
 ringMark(0,0,26,0,tau,'#626d76',1.8);
 pin(0,0,22,'#101622');
 coach(d.lit,-14,9,-14,-9,-8,-9,8,3,8,-9,14,-9,14,9,8,9,-8,-3,-8,9);
 hud.restore();
}
function bajajBars(d){
 const yaw=turn*.145;
 hud.save();hud.translate(0,13);hud.rotate(yaw);
 pairSides.forEach(k=>{
  const x=k*121;
  const chrome=shadeBar(0,-9,0,18,'#acbec8','#485463','#18202b');
  strokeMark(33*k,16,x,-1,'#090f18',17);
  strokeMark(33*k,14,x,-4,chrome,13);
  strokeMark(35*k,9,x,-9,'#dae5e9',1.7);
  strokeMark(x,-5,k*172,-13,'#07121d',18);
  strokeMark(x,-21,k*171,-31,'#b3c7d8',3);
  panel(k*98-15,-22,30,35,7,'#132233');pin(k*100,-12,6,k>0?'#fc5b45':'#ffd264');
  pin(k*98,4,3,'#6edaad');
  drivingGlove(k*143,-8,k,d,true);
 });
 hud.restore();
 hud.save();hud.translate(0,2);
 inlay(-83,-57,166,119,22,'#17212d',d.lit);
 inlay(-77,-52,154,109,18,'#071420');
 dashGauge(-19,-5,46,0,d,true);
 dashGauge(48,-13,24,2,d,true);
 panel(29,13,38,24,5,'#000c18');
 readout(d.speed,48,25,18,ice,35);readout(d.gear,60,42,11,d.lit,16);
 readout(d.rpm+' RPM',0,43,10,'#fcf1c1',74);dashBoost(d,0,51,72);
 panel(-46,62,92,6,2,'#ff8337');panel(-37,64,74,2,1,'#fff4be');
 fourCorners.forEach(([m,n])=>fastener(m*73,n*44,3.1));
 hud.restore();
}
function bonnet(w,h,y,d,inside){
 const m=d.id,base=d.color,k=inside?.66:.515;
 const wide=w*k,mid=w*(inside?.44:.5);
 const sports=m>3,short=m<2,hump=m===2||m===3||m===5;
 const top=y+h*(short?.034:sports?.004:0);
 const far=wide*(short?.82:m===9?.626:sports?.685:.721);
 const depth=h-top;
 const edge=shadeBar(mid-wide,top,mid+wide,h,'#0b1a28',base,'#152637');
 coach(edge,mid-wide*1.23,h,mid-wide*.88,top+depth*.17,mid-far,top,mid+far,top,mid+wide*.88,top+depth*.17,mid+wide*1.23,h);
 const glass=shadeBar(0,top,0,h,'#fff9d078','#d6f4ff16','#0a101766');
 coach(glass,mid-far,top,mid+far,top,mid+wide*.91,h,mid-wide*.91,h);
 strokeMark(mid-far,top,mid+far,top,'#fff1cb',1.2);
 pairSides.forEach(s=>{
  const outside=mid+s*wide*.89,inner=mid+s*far*.91,shoulder=mid+s*wide*.69;
  const crease=shadeBar(inner,top,shoulder,h,'#feefe0c9','#e3edf251','#b4bebf00');
  coach(crease,inner,top,mid+s*far*.94,top,mid+s*wide*1.05,h,mid+s*wide*.895,h);
  coach('#1220397d',mid+s*far*.87,top+.5,mid+s*far*.887,top+.5,mid+s*wide*.89,h,mid+s*wide*.852,h);
  strokeMark(inner,top+2,mid+s*wide*.915,h,'#c4e5fb55',2);
  const edgeY=top-depth*(sports?.076:.023);
  coach(base,outside,top+depth*.21,mid+s*wide*.812,edgeY+2,mid+s*wide*.72,edgeY,inner,top+1);
  strokeMark(mid+s*wide*.812,edgeY+2,mid+s*wide*.72,edgeY,'#ffe293ae',1.2);
  if(!inside&&sports&&m!==9){
   const vent=mid+s*wide*(m===7?.426:.32),size=wide*(m===6?.167:.128);
   const ventTop=top+depth*(m===4?.28:.17);
   coach('#253343b5',vent-size,ventTop,vent+size,ventTop,vent+size*1.22,ventTop+depth*.36,vent-size*1.22,ventTop+depth*.36);
   ventLines.forEach(i=>{
    const yy=ventTop+depth*(i+2.19)*.074,delta=size*(1+i*.021);
    strokeMark(vent-delta,yy,vent+delta,yy,'#0a1421',depth*.05);
    strokeMark(vent-delta,yy-1,vent+delta,yy-1,'#687a8a',1);
   });
  }
 });
 if(hump&&!inside){
  const lift=top+depth*.24;
  coach(base,mid-wide*.24,lift,mid+wide*.24,lift,mid+wide*.375,h,mid-wide*.375,h);
  coach('#121e29',mid-wide*.191,lift,mid+wide*.191,lift,mid+wide*.233,lift+depth*.11,mid-wide*.233,lift+depth*.11);
  strokeMark(mid-wide*.24,lift,mid+wide*.24,lift,'#e8ecefb3',1.8);
 }
 if(!inside){
  const logoY=top+depth*.106;
  pin(mid,logoY,7,'#121f2b');ringMark(mid,logoY,6,0,tau,'#dce7ec',1.5);
  strokeMark(mid-2,logoY-2,mid+2,logoY+2,ice,2);
  if(night>.16){
   hud.save();hud.globalAlpha=night*.57;hud.fillStyle='#021128';hud.fillRect(-w*.2,top,w*1.4,depth);hud.restore();
  }
 }
}
function frontGlass(w,h,bottom,d){
 const rick=d.id===0,open=d.id===8,sport=d.id>=4;
 const roof=h*(rick?.052:sport?.059:.044);
 const pillar=w*(rick?.036:sport?.069:.048);
 const slant=w*(rick?.082:sport?.171:.129);
 const metal=shadeBar(0,0,0,bottom,'#192430','#172536','#0a101a');
 const trim=rick?d.color:shadeBar(0,0,w,h,'#6a737b','#2d3845','#6b717a');
 const veil=shadeBar(0,roof,0,h*.46,night>.4?'#0b1a3579':'#08677c77','#1760930b','#89cfe800');
 hud.fillStyle=veil;hud.fillRect(-w*.35,0,w*1.7,h*.46);
 if(!open){
  coach(metal,-w,-h*.09,2*w,-h*.09,2*w,roof*2,w,roof*1.65,w*.74,roof,w*.51,roof*.91,w*.26,roof,-w,roof*1.58);
  strokeMark(w*.19,roof*.62,w*.81,roof*.61,'#6c72795e',1.35);
  panel(w*.46,roof*.17,w*.08,roof*.27,3,'#050c14');
  panel(w*.469,roof*.19,w*.062,roof*.137,1,'#b4b7aa8b');
 }
 pairSides.forEach(k=>{
  const far=k<0?0:w,base=far+k*pillar*.66;
  const cap=far-k*slant,tip=cap+k*pillar;
  const s=bottom;
  coach('#0b1420',tip,0,cap,0,base-k*pillar,s,base+k*pillar*.27,s);
  coach(trim,tip,0,cap+k*pillar*.164,0,base-k*pillar*.74,s,base,s);
  strokeMark(cap+k*pillar*.15,0,base-k*pillar*.74,s,'#ffffff47',1.6);
  strokeMark(cap+k*pillar*.89,0,base,s,'#071521',3.5);
  if(rick){
   strokeMark(cap+k*pillar*.72,11,base-k*pillar*.23,s,'#081011',3.2);
   [0.22,.45,.69,.94].forEach(f=>fastener(cap+(base-cap)*f+k*pillar*(.36-.62*f),s*f,2.14));
  }
  coach('#f3faff0d',cap-k*pillar*.82,roof,cap-k*pillar,roof,base-k*pillar*2.55,s,base-k*pillar*1.4,s);
 });
 if(!rick){
  const x=w*(sport?.38:.31);
  [x,x+w*.4].forEach((u,i)=>{
   const len=w*(i?.203:.246);
   strokeMark(u,bottom+5,u-len*.82,bottom-h*.014,'#07131e',5);
   strokeMark(u-len,bottom-h*.024,u-len*.1,bottom-h*.009,'#101c26',3.7);
   strokeMark(u-len,bottom-h*.027,u-len*.1,bottom-h*.012,'#8695a2',.85);
  });
 }
 if(w>715&&h>360&&!open&&(!marker||w>850)){
  const ww=clamp(w*.129,100,173),x=Math.max(w*.345,247+ww*.55),y=Math.max(roof*1.79,h*.115);
  strokeMark(x,0,x,y,'#0d1b2b',6);
  rearRoad(x,y,ww,ww*.287);
 }
}
function cockpitRoad(w,h,d){
 const rick=d.id===0,tall=w<h*.87;
 const scale=Math.min(w/(rick?415:452),h/(rick?438:505),1.8);
 const center=w*.5,axis=h-(rick?114:116)*scale-(tall?h*.095:0);
 const deck=axis-(rick?20:39)*scale;
 if(!rick)bonnet(w,h,deck-h*.052,d,true);
 frontGlass(w,h,deck,d);
 const shadow=shadeBar(0,deck-8,0,deck+92*scale,'#667580','#192938','#08121d');
 coach(shadow,-w,deck-35*scale,w*.039,deck-8*scale,w*.19,deck,w*.81,deck,w*.97,deck-8*scale,2*w,deck-25*scale,2*w,h,-w,h);
 const stripe=deck+27*scale;
 hud.save();hud.setLineDash([5,4]);strokeMark(-w,stripe,w*2,stripe,'#8c9da8a6',1);hud.restore();
 hud.fillStyle=shadeBar(0,stripe+4,0,h,'#15202d','#090f19','#070912');hud.fillRect(-w,stripe+4,3*w,h-stripe+6);
 strokeMark(-w,stripe+5,w*2,stripe+5,d.color,3*scale);
 strokeMark(-w,stripe+7,w*2,stripe+7,'#e0e7ed5c',1.5);
 pairSides.forEach(k=>{
  const wide=w>1.1*h;
  const mirrorX=center+k*(w*.5-Math.min(w*.103,78)),mirrorY=deck-h*(rick?.103:wide?.088:.066);
  const mw=Math.min(w*.142,h*(rick?.162:.146),123);
  if(rick||tall||wide){
   strokeMark(mirrorX-k*mw*.37,mirrorY+mw*.09,mirrorX-k*mw*.66,deck+8,'#15212b',5);
   strokeMark(mirrorX-k*mw*.37,mirrorY+mw*.09,mirrorX-k*mw*.66,deck+8,'#80909b',1.3);
   rearRoad(mirrorX,mirrorY,mw,mw*(rick?.625:.47),k);
  }
 });
 hud.save();hud.translate(center,axis);hud.scale(scale,scale);
 if(rick)bajajBars(d);
 else{
  pairSides.forEach(k=>{
   dashVents(k*202,-2,d);
   if(w/scale>(k<0?892:770))dashVents(k*(w/scale*.5-56),-6,d);
  });
  if(w/scale>707){
   const info={x:center-346*scale,y:axis-35*scale,w:102*scale,h:83*scale};
   const tight=anchors.some(b=>overlaps(b,info));
   if(tight)info.h=41*scale;
   if(!tight||!anchors.some(b=>overlaps(b,info))){
    inlay(-344,-33,98,tight?38:68,7,'#021323',d.lit);
    const name=t(district(Math.floor(hero.x/SP),Math.floor(hero.z/SP)));
    readout(name,-295,tight?-23:-17,10,ice,86);
    strokeMark(-334,tight?-15:-7,-255,tight?-15:-7,'#57989c',1);
    readout(compassNumber(hero.a)+'°',-295,tight?-5:6,tight?12:14,d.lit,76);
    if(!tight){
     readout(d.name,-295,23,9.5,'#99b2c1',82);
     ventLines.forEach(n=>pin(-295+n*15,45,3,Math.abs(n)===2?'#adc3cf':'#42647a'));
    }
   }
  }
  dashPanel(d);cabinWheel(d);
 }
 hud.restore();
 if(hero.dent&&hero.dent.strength>.4){
  const crack=hero.dent,dx=crack.dx<0?.217*w:w*.804,dy=h*.57;
  hud.strokeStyle='#d1f4ff96';hud.lineWidth=1;
  headingMarks.slice(0,8).forEach(i=>{
   hud.beginPath();hud.moveTo(dx,dy);
   headingMarks.slice(1,5).forEach(j=>hud.lineTo(dx+cos(i*2.395+j*.12)*j*h*.029,dy+sin(i*2.395-j*.075)*j*h*.031));
   hud.stroke();
  });
 }
}
function driverTrim(w,h){
 const d=dashTelemetry(),seat=cam===2;
 const delta=circle(camHeading-hero.a),sweep=clamp(delta,-1.25,1.25);
 const shift=Math.sin(clock*41)*shake*5;
 if(abs(delta)>=1.68)return;
 hud.save();
 hud.globalAlpha=clamp((1.68-abs(delta))*2.6,0,1);
 hud.translate(-sweep*w*.57,shift);
 hud.lineJoin='round';
 if(seat)cockpitRoad(w,h,d);
 else if(cam===3)bonnet(w,h,h*(carIndex<2?.748:carIndex>4?.704:.719),d,false);
 else{
  const yy=h*.972,body=shadeBar(0,yy-4,0,h+1,'#d5e4e255',d.color,'#132837');
  coach(body,-w,h+8,-w,yy,w*.17,yy-h*.007,w*.33,yy,w*.67,yy,w*.83,yy-h*.007,w*2,yy,w*2,h+8);
  pairSides.forEach(k=>{
   const x=w*(k<0?.148:.852);
   strokeMark(x-w*.09,yy,x+w*.09,yy,'#c0ecff74',1.5);
  });
 }
 hud.restore();
}
function follow(){
 if(parked)return streetView();
 if(cam>=2)return driverView();
 const high=cam===1;
 const chassis=cars[carIndex],rush=clamp(abs(hero.v)/chassis.max,0,1.17);
 const gap=chassis.l-2.15;
 const dist=(high?11.75:width<height?8.7:7.48)+gap*.61+rush*.54+(boost?.68:0);
 const up=high?9.41:(carIndex>=5?2.71:carIndex===1?3.85:3.35)+rush*.29;
 let d=dist;
 for(let i=1;i<=12;i++){
  const r=dist*i/12;
  const x=hero.x-r*sin(camHeading),z=hero.z-r*cos(camHeading);
  if(Math.max(abs(x),abs(z))<L&&blocked(x,z,true,0,hero.y+1+(up-1)*i/12,true)){d=Math.max(1.7,r-.9);break}
 }
 const delta=(up-.86)*(d/dist)+Math.max(0,4.9-d)*1.05;
 const lens=(high?1.89:1.86)-rush*.119-(boost?.089:0);
 const view=camera(hero.x-sin(camHeading)*d,hero.y+.86+delta+shake*sin(clock*62)*.3,
  hero.z-cos(camHeading)*d,camHeading,Math.atan2(delta,d)-(high?.117:.126),lens);
 view.bank=turn*rush*(high?-.016:-.034);
 return view;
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
 if(!parked&&cam>=2)driverTrim(w,h);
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
 if(parked){paintDisplay(w,h,sx,sy);return}
 if(cam===2&&abs(circle(camHeading-hero.a))<.24)return;
 const sz=104,center=sx,y=sy;
 panel(center-sz/2,y-23,sz,42,14);
 text((hero.v<-.5?'−':'')+Math.round(abs(hero.v)*3.6),center-17,y-6,19,ice,'center');
 text('km/h',center+23,y-5,11,ice,'center');
 panel(center-sz/2+12,y+6,sz-24,5,3,'#465464');
 const n=parked?1:hero.fuel;
 if(n>.01)panel(center-sz/2+12,y+6,(sz-24)*n,5,3,boost?gold:aqua);
}
function paint(){
 if(bay){drawSortie();return}
 if(parked)street.focus=paintTarget();
 drawThings();const view=follow();if(parked)handsInView(view);worldView(view);drawHUD();
 engine();
}

const modesUI=Array.from(dialog.querySelectorAll('[data-ta-mode]'));
const carsUI=Array.from(dialog.querySelectorAll('[data-ta-car]'));
const moveButtons=Array.from(dialog.querySelectorAll('[data-ta-move]'));
const arrows={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};
const keyName=code=>code.replace(/^(?:Key|Digit)/,'').replace('ShiftLeft','Shift');
const keyAction=code=>arrows[code]||actions[prefs.codes.indexOf(code==='ShiftRight'?'ShiftLeft':code)]||(!bay&&parked?['paint','supply'][streetKeys().indexOf(code)]:undefined);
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
 buttons.forEach((b,i)=>pinButton(b,anchors[i]));placeKit();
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
 editing=true;baseOptions();phase='arrange';draft=prefs.positions[posture()];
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
  put(slot,i<2?direction==='left'?'←':'→':flightLabel(direction));
  slot.setAttribute('aria-label',flightLabel(direction));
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
 put($('station'),bay?stationNames[squad[craft].radio]+' · '+squad[craft].name:stationNames[chosen]+' · '+cars[chosen].name);
 put($('listen'),(previewing?'■  ':'▶  ')+t(previewing?'stop':'listen'));
 $('listen').setAttribute('aria-pressed',String(previewing));
}
function keyLabels(message){
 keyButtons.forEach((b,i)=>{
  put(b.firstElementChild,flightLabel(actions[i]));
  put(b.lastElementChild,binding===i?'…':keyName(prefs.codes[i]));
  b.setAttribute('aria-pressed',String(binding===i));
 });
 put($('assign'),t(message||(binding<0?'assign':'waiting')));
 if(!bay)tagBindings();
 const hints=actions.map((a,i)=>keyName(prefs.codes[i])+' '+t(a)).join(' · ')+(bay?'':' · '+$('paint-hotkeys').textContent);
 for(const el of dialog.querySelectorAll('[data-aruna-text="keys"]'))put(el,hints);
 if(bay)hangarMenu();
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
 baseOptions();
 if(bay){
  const auto=bay===1&&!!air?.auto;
  put($('board'),auto?t('manualPilot'):flightLabel('board'));
  if(bay===1)$('board').setAttribute('aria-pressed',String(auto));
  else $('board').removeAttribute('aria-pressed');
  put($('turbo'),flightLabel('turbo'));put($('drift'),flightLabel('drift'));
  for(const id of ['up','down'])$(id).setAttribute('aria-label',flightLabel(id));
 }else{
 $('board').removeAttribute('aria-pressed');
 const foot=!!parked;
 put($('board'),t(foot?'drive':'walk'));put($('turbo'),t(foot?'run':'turbo'));put($('drift'),t(foot?'jump':'drift'));
 $('up').setAttribute('aria-label',t(foot?'accelerate':'up'));
 $('down').setAttribute('aria-label',t(foot?'reverse':'down'));
 }
 $('audio').setAttribute('aria-pressed',String(!muted));
 $('camera').setAttribute('aria-pressed',String(!!cam));
 selectors.forEach(b=>{if(b.dataset.taChoice==='camera')put(b,cameraName(Number(b.value)))});
 const name=t('camera')+' · '+cameraName(cam);
 $('camera').title=name;$('camera').setAttribute('aria-label',name);
}
function options(){
 hangarMenu();
 modesUI.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===mode)));
 carsUI.forEach((btn,i)=>{
  const car=cars[i];
  btn.disabled=car.need>xp;btn.setAttribute('aria-pressed',String(i===chosen));
  put(btn.lastElementChild,btn.disabled?car.need+' XP':Math.round(car.max*3.6)+' km/h');
 });
 if(!bay)put($('target'),t('goal'+mode)+(mode?'  ·  ∞ '+t('endless'):' '+t('paintWalk')));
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
 if(phase==='supply')showLoadout();
}
function release(){
 pressed.clear();keyHeld.clear();touches.clear();drag=null;
 $('paint').classList.remove('ta-held');
 for(const b of moveButtons)b.classList.remove('ta-held');
 $('board').classList.remove('ta-held');
}
function halt(){
 if(frame)cancelAnimationFrame(frame);
 frame=0;previous=0;release();stopSound();
}
function screen(state){
 phase=state;
 const playing=state==='play',lobby=state==='select',error=state==='error',paused=state==='pause';
 $('sheet').hidden=playing;$('pad').hidden=!playing;$('lobby').hidden=!lobby;
 const settings=state==='settings',guide=state==='guide',market=state==='supply';
 $('arsenal').hidden=!market;
 $('guide').hidden=!guide;
 editToggle(playing);
 fullButton.hidden=playing||settings||error||guide||market||installed();
 $('full-hint').hidden=true;
 if(lobby||paused||state==='result')syncFull();
 $('config').hidden=!settings;$('settings').hidden=settings||playing||error||guide||market;
 $('break').hidden=lobby||playing||settings||guide||market;$('resume').hidden=!paused;$('reset').hidden=!paused;
 $('restart').hidden=error;$('summary').hidden=error;
 $('pause').hidden=!playing;$('camera').hidden=!playing;
 if(playing){dialog.focus({preventScroll:true});return}
 if(market){showLoadout();showPaintModels();$('sheet').scrollTop=0;$('to-street').focus({preventScroll:true});return}
 if(guide){$('sheet').scrollTop=0;$('guide-back').focus({preventScroll:true});return}
 if(settings)return;
 if(lobby){thumbnails();options();(bay?bays[bay]:modesUI[mode]).focus({preventScroll:true})}
 else (paused?$('resume'):error?$('select'):$('restart')).focus({preventScroll:true});
 $('sheet').scrollTop=0;
}
function showResult(state,key){
 halt();save();put($('heading'),t(key));
 if(bay)put($('summary'),squad[craft].name+' · '+t(bay===2?'wave':'roundName')+' '+round+' · '+score+' XP · '+elapsed.toFixed(1)+' s');
 else put($('summary'),t(modes[mode])+(mode>=2?'   ·   '+t('roundName')+' '+round:'')+'   ·   '+score+' XP   ·   '+elapsed.toFixed(1)+' s'+(mode===2&&best?'   ·   '+t('record')+' '+(best/100).toFixed(2)+' s':''));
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
 if(document.hidden||(!pressed.size&&!touches.size&&!(bay===1&&air?.auto)&&now-lastInput>90000)){pause();return}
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
  setup();if(bay)ensureIsland();else if(!loadDistrict(regionReset))refreshShadows();regionReset=false;labels();screen('play');audioOn();labels();fit();lastInput=performance.now();queue();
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
 savePrefs();labels();toast(cameraName(cam),1.22);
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
$('supply').addEventListener('click',openSupply);
$('to-street').addEventListener('click',closeSupply);
shopTiles.forEach((button,i)=>button.addEventListener('click',()=>selectPaint(i)));
$('paint').addEventListener('pointerdown',e=>{
 if(phase!=='play'||bay||!parked||e.button!==0)return;
 e.preventDefault();$('paint').setPointerCapture(e.pointerId);
 touches.set(e.pointerId,'paint');$('paint').classList.add('ta-held');
 lastInput=performance.now();wakeRideAudio();paintFire();
});
['pointerup','pointercancel','lostpointercapture'].forEach(eventName=>$('paint').addEventListener(eventName,e=>{
 if(touches.get(e.pointerId)!=='paint')return;
 touches.delete(e.pointerId);lastInput=performance.now();
 if(!Array.from(touches.values()).includes('paint'))$('paint').classList.remove('ta-held');
}));
$('paint').addEventListener('click',e=>{if(!e.detail)paintFire()});
$('board').addEventListener('click',board);
function trigger(){
 if(air.repair<=0&&air.delay<=0){
  const target=air.lock;
  if(craft!==5||!target||abs(circle(Math.atan2(target.x-hero.x,target.z-hero.z)-hero.a-hero.turret))<.14)shot(target,null);
 }
}
$('board').addEventListener('pointerdown',e=>{
 if(phase!=='play'||bay!==2||e.button!==0)return;
 e.preventDefault();$('board').setPointerCapture(e.pointerId);
 touches.set(e.pointerId,'board');$('board').classList.add('ta-held');trigger();
});
for(const name of ['pointerup','pointercancel','lostpointercapture'])$('board').addEventListener(name,e=>{
 if(touches.get(e.pointerId)!=='board')return;
 touches.delete(e.pointerId);lastInput=performance.now();
 if(!held('board'))$('board').classList.remove('ta-held');
});
$('audio').addEventListener('click',()=>{
 muted=!muted;
 if(muted){stopSound();mix();previewing=false;musicLabel()}else{if(radio?.ended)radio.currentTime=0;audioOn();chime(410,760)}
 savePrefs();
 labels();
});
modesUI.forEach((el,i)=>el.addEventListener('click',()=>{mode=i;options()}));
carsUI.forEach((el,i)=>el.addEventListener('click',()=>{if(xp>=cars[i].need){chosen=i;options()}}));
dialog.addEventListener('close',()=>{if(!dialog.open)leave()});
dialog.addEventListener('cancel',e=>{e.preventDefault();if(phase==='guide')closeGuide();else if(phase==='supply')closeSupply();else if(editing)finishEdit(false);else if(phase==='play')pause();else if(phase==='settings')closeConfig();else leave()});
dialog.addEventListener('contextmenu',e=>{if(phase==='play')e.preventDefault()});
dialog.addEventListener('pointerdown',()=>{lastInput=performance.now();wakeRideAudio()});
for(const b of moveButtons){
 b.addEventListener('pointerdown',e=>{
  if(phase!=='play'||e.button!==0)return;
  e.preventDefault();b.setPointerCapture(e.pointerId);
  touches.set(e.pointerId,b.dataset.taMove);b.classList.add('ta-held');if(bay===1&&air?.auto)board();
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
 if(phase==='supply'&&(key==='supply'||key==='pause')){
  e.preventDefault();if(!e.repeat)closeSupply();return;
 }
 if(key==='pause'&&(phase==='play'||phase==='pause')){
  e.preventDefault();if(!e.repeat){if(phase==='pause')go();else pause()}return;
 }
 if(phase!=='play'||!key)return;
 if(!e.repeat)wakeRideAudio();
 e.preventDefault();
 if(key==='supply'){if(!e.repeat)openSupply();return}
 if(key==='paint'&&!e.repeat)paintFire();
 if(key==='board'&&bay===2&&!e.repeat)trigger();
 if(key==='camera'||key==='board'&&bay!==2){
  if(!e.repeat){if(key==='camera')changeCam();else board()}
 }else{keyHeld.add(e.code);pressed.add(key);if(bay===1&&air?.auto)board()}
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
