const DiracGuide=(()=>{
 'use strict';
 const clean=(s,n=180)=>String(s??'').replace(/\s+/g,' ').trim().slice(0,n);
 const fold=s=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f™®]/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
 const names=["3M|3R Solution|A-Gas Japan|A-Gas Japan (formerly FUSO)|ABL|ACE GLASS|ADVANTEC|ADVANTECH|AMS|AMTAST|ANDO KEIKI SEISAKUSHO|ANMO|ARAM|ARTEC|AS ONE|ASAHI KASEI|ASLAB|ASPURE|ASPURE (AS ONE)|ASTRO PRODUCTS|AXYGEN SCIENTIFIC|AZLON|AZUMA|Acura|Advanced Instruments|Aiwa Medical Industry Co., Ltd.|Allsheng|Alwsci-Labfil|Anritsu|Anton Paar|Artec [School teaching materials and educational toys]|Asecos|Astral|Axygen|Azbil (Yamatake)|B-ONE|BECTON DICKINSON|BEL ENGINEERING|BEL-ART|BIO-BIK|BIORAD|BIOSAN|BM Equipment|BMBio|BOCHEM|BOLL|BOQU|BOROSIL|BP Jerigen|BRADY|BT LAB|BURRELL SCIENTIFIC|Batavialab|Benchmark Scientific|Berkshire|Bio Craft|BioBase|BioHelix|Biologix|Bohemia (Simax)|Bohlender|Brand Scientific|Branson|BriskHeat|Buchi|Burkle|Bürkle|CC Mark (Nikkato)|CHEMGLASS|CITOTEST|COLE-PARMER|CONSUSS|CORNING|Carton Optical Industries|Celltreat|Cole Parmer|Coors|Cosmo Speed|DELTA PURO|DESCO|DKK TOA|DLAB|DURAN|DWK Life Sciences|DYNALON|Debika|Dino-Lite|Dispolab|Diversified Biotech|Drawell|Drummond Scientific Company|Duraline|EDWARDS|ELGA|ELTRA|EMS|ERECTA|ESCO|EVER GREEN|EXCELTA|Edumedia|Eiken Chemical|Elabscience|EnvIronmental Technology|Eppendorf|Eppendorf Research|Eschenbach|Euromex|Eutech|Excel Scientific|Extech|FAITHFUL|FALCON|FAVORIT|FLON CHEMICAL|FUJIKIN|FUKUSHIMA GALILEI|Faithful|FastGene|Finetech|Flon Industry|Fluoroware|Four e's Scientific|GA International|GASTEC|GEA|GENIE|GEX|GILSON|GL Sciences|GLOBE SCIENTIFIC|GOLDWIN|Galfindo|Glas-Col|Glass Expansion|Glassco|Global Top Chemicals|Global Water|Grace Bio-Labs|Grant Instrument|Gratech|Greiner Bio-One|HACH|HALDENWANGER|HARIO|HERMA|HERMLE|HI-LAND MP|HIRSCHMANN|HOZAN|HOZAN (HOZAN TOOL INDUSTRIAL)|HUMBOLDT|Hamilton|Hanna Instruments|Heathrow Scientific|Heidolph|Hellma|Hettich|HiMedia|Hikari|Hirasawa|HomeMaster|Horiba|Hygiena|I.L.C.|I.L.K. (IKEDA LENS INDUSTRIAL)|ICHINEN TASCO|IDEAL-TEK|IRIS OHYAMA|ISIS|ISOLAB|IWAKI|IWAKI (AGC Technoglass)|Ika Laboratories|Interscience|Invitrogen|Ito Manufacturing (Crusher)|Ito Manufacturing (Syringe)|JEIO TECH|JEJ ASTAGE|JENCO|JOAN LAB|JUSTRITE|Jenway|Julabo|KAUTEX|KENIS|KIMBLE|KIMBLE KIMAX|KIRIYAMA Glass|KNF|KOIZUMI SEIMA|KOKUYO|KOMYO RIKAGAKU KOGYO|KRISBOW|KUSATSU|Kartell|Kennedy|Keyestudio|Kimia Market|Koeki|Koken|Kokugo|Komyo Rikagaku Kogyo / Kitagawa Tube|Kotohira|Kowa Optronics|Kurita Water Industries|Kyoritsu Chemical Check Lab|LAB SAFETY SUPPLY|LABCONCO|LABEXACT|LAICA|LLG Labware|LOVIBOND|LW SCIENTIFIC|LaMotte|Labinco|Labnet|Labolytic|Labtare|Labtech|Labware Charuzu|Leona|Ludwig Schneider|Lutron|MATRIX|MDLab|MENDA|MERCK|MILWAUKEE|MMK SCIENTIFIC|MN(MACHERRY-NAGEL)|MONOVATE (formerly Nitto Metal Industry)|MSA|MTC BIO|Maruem [Physical and Chemical Containers]|Maruemu|Maskot|Master Flex|Masterflex|Memmert|Merck (Merck Millipore)|Merck Millipore|Mettler Toledo|Microlit|Micronic Europe|Mikropor|Milwaukee Instrument|Miraial|Mitsubishi Chemical|Mitutoyo|Miulab|Miyamoto Riken Industry|Mizuho Chemical|Mizuho Kasei|Mshot|Musashi Engineering|Myzox|N-BIOTEK|NAKAMURA SCIENTIFIC INSTRUMENTS INDUSTRY|NALGENE|NARIKA|NAVIS|NICHIRYO|NIKKATO|NIKKO|NIKKO (Nikko Hansen)|NITTO|NORMAX|NUNC|Nakabayashi|Nakamura Mfg.|Namio|NiGK Corporation|Nihon Freezer|Ningbo Ha|Nippon Paper Crecia|Niroku Seisakusho|Nissin Rika|Nitta|Nitto Kagaku|Nitto Kinzoku Kogyo|Norell|OAKTON|OHAUS|OLYMPUS|OMM|ORGANO|OSAKA CHEMICAL|OneLab|OneMed|Ozu|PCE Instruments|PENTAIR/EVERPURE|PIKE Technologies|PRESI|PRIO|PUDAK SCIENTIFIC|PYREX|Paul Marienfeld|Peak Instrument|Penguin Bleu|Perkin Elmer|PerkinElmer|Phenomenex|Philips|Proface|Protek|Qorpak|Quickfit|R&D Systems|RIDGID|RISU|ROMER|RS PRO|Rainin|Reagecon|Robust|Rocker|S.G.E|SANKO|SANSEI MEDICAL|SANSYO|SARSTEDT|SARTORIUS|SCAT|SCHOTT DURAN|SEKISUI|SEKIYA|SETonic|SH SCIENTIFIC|SHIGEMI|SHOEI WORK'S|SI Analytics|SIBATA|SIBATA SCIENTIFIC TECHNOLOGY|SIMAX|SINKO|SIWARE|SKC Instrument|SMC|SP SCIENCEWARE|SPL|SPL Life Sciences|SUGICO|SUNTEX|Saitoh Kougaku|Sakae|Sakurai|Sampling Systems|Sankyo Kuchou|Sanplatec|Sanwa Enterprise|Sato Keiryoki Mfg|Sato VAC|Savillex|Schuett-Biotec|Scienceware|Scilab|Sefram|Sensorex|Shimadzu Diagnostics|Sigma-Aldrich|Simport|Socorex|Soujella|Store Express|Stuart|Sun Nice|SunKeep (formerly SunYu Printing)|Supertek|Synthware|T.P.Giken|TAIKA|TANTORE|TAPE LOGIC|TARSONS|TERAOKA|TGK (Tokyo Glass Instruments)|TOEI LIGHT|TOKYO SCREEN|TOMY SEIKO|TOYO|TOYO LINT FREE|TPP|TRANS INSTRUMENTS|TRIO.BAS|TRUSCO|TexWipe|Thermo Fisher Scientific|Thermo Scientific|Thinky|Toa Keiki|Toho|Tokuyama|Tokyo Glass Kikai (TGK)|Trend Sign|TriForest|Tygon|ULVAC|UNITED|USTM|Usbeck|VELP SCIENTIFIC|VIDTEC|VIOLAMO|VIRTUAL|VITLAB|VWR|Vacuubrand|Velp|Visionmed|Vixen|WATSON|WHEATON|Waterplus|Watson Marlow|Whatman|Whirl-Pak|Wilmad|YAMATO SCIENTIFIC|YSI|Yamato|Yamato Valve|Yashima Optical|Yasumoto Kasei|Yato|Yazawa Kagaku|Yodogawa Hu-Tech|Youken Science|ZIA|arrow|bitstrong|ebro|global science|japan micro|monotaro|nerbeplus|witeg|SP Bel-Art|JG Finneran|Camlab|GLS Porcelain|Spex|Wilmad-LabGlass|Proshare|CELLUCAP|Tokyo Glass Kikai|AmScope|ACCUFORM|Corning|Nalgene|Wheaton|DWK|Fisherbrand|Fisher Scientific|Kimble|Iwaki|Humboldt|Kimax|Labconco|EISCO|BRANDTECH|IKA|Gilson|Sartorius|Motic|Borosil|Nikon|Olympus|Leica|Zeiss|Hach|Bio-Rad|Cole-Parmer|Bel-Art|Merck|KIMBLE CHASE|Hirschmann|SCILOGEX|Daigger|Nuaire|Bante|Thermo Scientific Nalgene|Spex SamplePrep|Shimadzu|MACHEREY-NAGEL|VELP|Labomed|Witeg|Ohaus|Cytiva|BÜCHI|KERN|Eisco Labs|BrandTech|Fritsch|HAMILTON|Pall|Dwyer|KIMTECH|Kimberly-Clark|HIOKI|APERA|Binder GmbH|Mettler-Toledo|Eisco|Labcon|Pyrex|Azlon|Retsch|TGK","06130 - Zéro Six Cent-Trente|1000 Flowers|100BON|10th Avenue Karl Antony|12 Parfumeurs Français|19-69|24 Gold|24 ScentStory|24 Scentstory|27 87 perfumes|345 Soap Co.|4160 Tuesdays|A & E - Ariana & Evans|A Beautiful Life|A Lab on Fire|A. A. Vantine & Co.|ADN Paris|AL FARES|Aamodini|Aaron Terence Hughes|Abaco|Abaton|Abdul Samad Al Qurashi / عبدالصمد القرشي|Abel|Abercrombie & Fitch|Abercrombie and Fitch|Abjad|Ablxs|Acca Kappa|Acidica Perfumes|Acorelle|Acqua Dell Elba|Acqua Di Parma|Acqua dell'Elba|Acqua di Parma|Acqua di Sardegna|Adi ale Van|Adidas|Adolfo Dominguez|Aedes de Venustas|Aerin|Afnan|Afnan Perfumes|Agatha Ruiz de la Prada|Agent Provocateur|Agua de Baleares|Ahmed Al Maghribi|Aigner|Aimée de Mars|Ajmal|Akbari Perfume|Akro|Al Aneeq|Al Fakhr|Al Fares / الفارس|Al Halal|Al Haramain|Al Haramain / الحرمين|Al Majed Oud|Al Rehab|Al Wataniah|Al-Jazeera / الجزيرة|Al-Nuaim|Alaia|Alain Daniel|Alain Delon|Alan Bray|Albert Nipon|Alexander McQueen|Alexandre J|Alexandre.J|Alexandria Fragrances|Alfred Sung|Alghabra|Alhambra|Alia Touch / عالية تاتش|All Good Scents|Alvarez Gómez|Alviero Martini|Alyssa Ashley|Amaffi|Amberfig|Ameenroma Aromatics / Ameen Oud|American Eagle|Amouage|Amouroud|Amway|Andrea Maack|Anfar|Anfas|Angel Heart / エンジェルハート|Angel Schlesser|Angela Flanders|Animale|Anna Sui|Annayake / アナヤケ|Anne Klein|Annette Neuffer|Annick Goutal|Antica Spezieria Erboristeria San Simone|Antonio Banderas|Antonio Visconti|April Aromatics|Arabian Oud|Arabian Oud / العربية للعود|Arabiyat|Arabiyat Prestige|Aramis|Ard Al Zaafaran / ارض الزعفران التجارية|Areej Le Doré|Argos|Ariana Grande|Armaf|Armand Basi|Arquiste|ArteOlfatto - Luxury Perfumes|Astrophil & Stella|Atelier Austin Press|Atelier Cologne|Atelier Des Ors|Atelier Materi|Atelier Rebul|Atelier des Ors|Ateliers Des Ors|Atkinsons|Atoor Al Alam|Atralia|Attar Collection|Aubusson|Aulentissima|Auphorie|Aurora Scents|Ausmane|Avon|Avroy Shlain|Axe / Lynx|Axis|Ayala Moriel|Azzaro|Aēsop|BCBG|BDK|BDK Parfums|BLNDRGRPHY|Bachs|Bahoma|Bait Al Bakhoor|Baldessarini|Balenciaga|Bali Surfer|Balmain|Banana Republic|Banderas|Barrister And Mann|Basile|Bath & Body Works|Battistoni|Beacon Mercantile|Beaufort|Beaufort London|Bebe|Bella Bellissima|Bellagio|Bene Olet|Benetton|Bentley|Berdoues|Bershka|Beso Beach|Betty Barclay|Beverly Hills|Beverly Hills Polo Club|Beyoncé|Bharara|Bharara Beauty|Bi Es|Bi.es|Billie Eilish|Biotherm|Birkholz|Blackbird|Blend Oud|Blumarine|Boadicea the Victorious|Bogue|Bohoboco|Bois 1920|Bond #9|Bond No|Bond No. 9|Bond-no9|Bonjour|Borntostandout|Borouj|Bortnikoff|Botanicae|Bottega Veneta|Boucheron|Brecourt|Britney Spears|Bruno Acampora|Bruno Banani|Buly|Burberry|Bvlgari|By Terry|Byblos|Byredo|Byron Parfums|C.O. Bigelow|Cacharel|Calvin Klein|Canali|Cannon|Carner Barcelona|Carolina Herrera|Caron|Carthusia|Cartier|Carven|Casamorati|Caswell-Massey|Caudalie|Celine|Cerruti|Chabaud|Chanel|Chloe|Chloé|Christian Dior|Clean|Clinique|Clive Christian|Coach|Comme des Garcons|Comme des Garçons|Commodity|Comptoir Sud Pacifique|Creed|Cuba|Câline|DKNY|Dana|David Beckham|Davidoff|Dior|Diptyque|Dolce & Gabbana|Dunhill|Dynamique|Electimuss|Elie Saab|Elizabeth Arden|Eloi Coco|Emir|Emper|Escada|Essential Parfums|Estée Lauder|Etat Libre|Etienne Aigner|Ex Nihilo|Ferrari|Flavia|Fomowa Paris|Fragrance World|Francis Kurkdjian|Franck Boclet|Franck Olivier|Fred Hayman|French Avenue|Giorgio Armani|Giorgio Beverly Hills|Givenchy|Gleam|Goldfield & Banks|Goutal|Gritti|Gucci|Guerlain|Guess|HMNS|Hanae Mori|Hermes|Hermès|Histoires de Parfums|Hugo Boss|Indult|Initio|Isabey|Issey Miyake|Jaguar|Jean Paul Gaultier|Jeanne Arthes|Jimmy Choo|Jo Malone|Jo Malone London|Johan B|Jousset|Jul Et Mad|Juliette Has a Gun|Jusbox|Kahf|Kajal|Kenzo|Khadlaj|L'amoressences|L'artisan Parfumeur|LE CHAMEAU|La Perle|La Rive|Lacoste|Lalique|Lancome|Lanvin|Lattafa|Lattafa Maison Alhambra|Le Labo|Lelido|Les Fleurs du Golfe|Les Indémodables|Les Princes Du Golfe|Lescento|Librery|Liis|Linn Young|Liquides Imaginaires|Liz Claiborne|Lorenzo Pazzaglia|Loumari|MPF|Maison Alhambra|Maison Francis Kurkdjian|Maison Margiela|Mancera|Marc Jacobs|Marc-Antoine Barrois|Maurer & Wirtz|Max Deville|Memo Paris|Mercedes Benz|Michael Jordan|Mind Games|Mizensir|Mont Blanc|Montale|Montblanc|Moschino|Muelhens|Mugler|Mykonos|Narciso Rodriguez|Narcotica|Nasomatto|Nautica|Nectar Olfactif|Nishane|Oligarque Paris|Ormonde Jayne|Paco Rabanne|Pantheon Roma|Parfums de Marly|Paris Corner|Pendora|Penhaligon|Pernoire|Perroy|Perry Ellis|Phat Farm|Pink Sugar|Police|Prada|Profumo Di Firenze|Profumum Roma|RDZ parfums|Ralph Lauren|Ramon Monegal|Rasasi|Reebok|Reservation|RiiFFS|Roberto Capucci|Roberto Cavalli|Rochas|Roja|Room 1015|RudRoss|Rue Broca|SAFF & Co.|Salvatore Ferragamo|Sapil|Sarah Baker|Sasva|Scarlett|Shirley May|Sora Dora|Splash|Style Parfum|Swiss Arabian|Sãlum|Tauer|Teo Cabanel|The House of Oud|Theodoros Kalotinis|Thierry Mugler|Thomas Kosmala|Tiffany|Tiziana Terenzi|Tocca|Tom Ford|Tommy Hilfiger|Une Nuit Nomade|VERSACE|Valentino|Verbena|Versace|Vertus|Viktor & Rolf|Xerjoff|Yves Saint Laurent|Zimaya|bdk Parfums|bugatti Fashion|d’Annam|Chkoudra|Burgundy|UDV|Tubbees|Osma|Milestone|Georges Mezotti|Mural de Ruitz|Rich & Ruitz|Mirada|Tad Angel|Unique’e Luxury|Hotice|Fordive|Mimo Chkoudra|Rhenza|Camara|Chopard|Penhaligons|Grandeur|The Woods Collection|AQUOLINA|Lattafa Pride|Louis Vuitton|Paris Riviera|Tory Burch|Jil Sander|Kayali|Estee Lauder|Van Cleef & Arpels|Reyane Tradition|Kilian|By Kilian|Dolce and Gabbana|Chkoudra Private Collection|Kenneth Cole|Emporio Armani|John Varvatos|Reef Perfumes|La Fede|Juicy Couture|Karl Lagerfeld|Jenny Glow|Paris Hilton|Pepe Jeans|Cristiano Ronaldo|Ferragamo|Rabanne|Katy Perry|Frederic Malle|Francesca Bianchi|Just Jack|ScentStory|Sarah Jessica Parker|Cote d'Azur|Rayhaan|Korloff Paris|Gisada|Geparlys|Joop|Jacques Saint Pres|Maison Crivelli|Dumont|Mercedes-Benz|DiptYque|Maison Martin Margiela|MCM|Viktor and Rolf|Maison Asrar|Missoni|Victoria's Secret|Nina Ricci|Miu Miu|Maison Matine|House of Sillage|Initio Parfums Privés|Juliette Has A Gun|Zara|Penhaligon's|Loewe|Vera Wang|Ted Lapidus|Nabeel|Oud Elite|Jacomo|Molinard|Sisley|Elizabeth Taylor|Yardley|S.T. Dupont|Maison Berger|Kate Spade|Trussardi|Zadig & Voltaire|Bond No 9|Serge Lutens|Orto Parisi|Zoologist|Mexx|Joop!|Rihanna|Gres|Sospiro|Tous|William Morris|Shiseido|Scentplus|Saff & Co|Saff & Co.|Carl & Claire|Oullu|Onix|Gatsby|Miniso|The Body Shop|Tiffany & Co|Victoria Secret"];
 const lists=names.map(s=>new Map(s.split('|').map(name=>[fold(name),name])));
 function identify(lab,title,brand,visual=''){
   if(brand&&clean(brand))return clean(brand,75);
   const lookup=lists[lab?0:1];
   for(const label of [title,visual]){
     let text=fold(clean(label,320));
     if(!lab)text=text.replace(/^(?:(?:body spray|body mist|untuk pria|untuk wanita|dekant|decant|parfum|perfume|parfume|semprotan perjalanan|set hadiah|miniatur|tester|vial|sample|pria|wanita|unisex|uniseks|pre owned|preloved unbox|travel spray|gift set|minyak wangi|miniature|perfume sample) )+/,'');
     if(!lab){
       text=text.replace(/^timur tengah (?:unbox )?pl [0-9]+ /,'').replace(/^natural by the woods collection /,'the woods collection ');
       if(/^ch (?:212|good girl|bad boy|very good girl)\b/.test(text))return 'Carolina Herrera';
       if(/^cd (?:eau sauvage|homme|sauvage|miss dior|jadore|fahrenheit)\b/.test(text))return 'Dior';
       if(/^maison francis (?:baccarat rouge|oud satin|gentle fluidity|aqua universalis)/.test(text))return 'Maison Francis Kurkdjian';
     }else if(/^brand (?:blau|micro uv|transferpette|volumetric|dispen|accu)/.test(text))return 'BRAND';
     const tokens=text.split(' ',9);
     for(let i=tokens.length;i>0;i--){
       const k=tokens.slice(0,i).join(' '),v=lookup.get(k);
       if(v)return v;
     }
     if(!lab){
       const suffix=text.match(/\bby (.+)$/);
       if(suffix&&lookup.has(suffix[1]))return lookup.get(suffix[1]);
       if(/^(ysl|ck|mfk|jpg|d g|ga) /.test(text)){
         const a=text.match(/^(ysl|ck|mfk|jpg|d g|ga) /)[1];
         if(a!=='ga'||/^ga (?:code|acqua|si|stronger|armani)\b/.test(text))return ({ysl:'Yves Saint Laurent',ck:'Calvin Klein',mfk:'Maison Francis Kurkdjian',jpg:'Jean Paul Gaultier','d g':'Dolce & Gabbana',ga:'Giorgio Armani'})[a];
       }
     }
   }
   return '';
 }
 const possible=sku=>/^NB(?:P[12]|100|110|120|200|300|400|500|600)-\d{3,}/i.test(sku||'')?'Novus Biologicals':'';
 function profile(s,cat){
  const t=fold(s),c=fold(cat),w=' '+t+' ';
  if(/^set |^set of |^ensemble |^conjunto /.test(t))return ['set','satu set perlengkapan','Nama set menyebut benda utama dan, bila tercatat, perlengkapan pendampingnya. Tanda pemisah pada judul membantu membaca nama setiap benda. Dua set dapat menampilkan wadah yang sama tetapi memiliki pembuka, penutup, rak, atau alat bantu yang berbeda.','Susun daftar isi sesuai urutan pada judul. Catat jumlah setiap komponen pada baris terpisah dan minta penjelasan jika ada satu bagian yang dijual sendiri. Benda di latar gambar bisa saja hanya memperlihatkan skala.','kelengkapan per set','jumlah tiap komponen'];
  if(/antibod|anticorps|anticuerpo|immunoglobulin|isotype control|kontrol isotipe/.test(c+' '+t))return ['bio','antibodi atau bahan pembanding imunologi','Antibodi merupakan protein yang dapat mengenali bagian tertentu dari suatu target. Dalam katalog, nama target sering menempati bagian paling panjang dari judul. Kata primer, sekunder, monoklonal, poliklonal, atau rekombinan menerangkan sifat yang berbeda. Sebutan tersebut tidak dapat saling menggantikan.','Baca bagian dalam tanda kurung sebagai bagian dari identitas. Kode klon, singkatan penanda, dan nama target bisa berdekatan. Tulisan sesudah tanda kurung siku dapat membedakan varian dengan label yang berlainan. Keterangan ini jauh lebih berguna untuk membedakan dua kemasan kecil daripada warna tutupnya.','nama target dan kode klon','varian penanda'];
  if(/\bkit |elisa|elispot|assay kit|\bkit$/.test(c+' '+t))return ['bio','perangkat bahan uji','Sebuah kit mengelompokkan beberapa komponen dalam satu nomor katalog. Judul umumnya menampilkan nama yang menjadi pembeda seri. Dalam foto, satu kotak luar dapat mewakili sejumlah kemasan dengan label, isi, dan jumlah berbeda.','Angka yang diikuti kata tes menunjukkan satuan yang dipakai pemasok untuk menyebut kapasitas paket. Angka itu tidak menyatakan jumlah botol atau jumlah kotak. Daftar isi resmi menjadi dasar saat membandingkan dua ukuran paket atau membedakan paket lengkap dari komponen pengganti.','identitas kit','isi setiap kotak'];
  if(/protein|peptid|peptida/.test(c+' '+t))return ['bio','protein atau peptida untuk keperluan penelitian','Nama protein atau peptida menjadi penanda utama bahan yang ditawarkan. Peptida tersusun dari rangkaian asam amino yang relatif pendek. Produk dengan nama dasar serupa bisa memiliki bagian, bentuk, atau penanda yang berbeda. Foto wadah hanya memberikan sedikit petunjuk tentang perbedaan tersebut.','Dalam daftar penawaran, pertahankan awalan dan akhiran nama yang tercetak. Istilah rekombinan menjelaskan asal produksi bahan. Pernyataan tentang kemurnian, bentuk pasokan, atau kesesuaian tertentu memerlukan dokumen yang mengacu ke nomor katalog yang tepat.','nama lengkap bahan','bentuk pasokan dan ukuran kemasan'];
  if(/media kultur|medium|broth|agar |culture media|hiveg|biologi sel/.test(c+' '+t))return ['bio','bahan laboratorium dalam kelompok media dan produk terkait','Kelompok ini memuat bahan penelitian dengan nama dagang atau nama formulasi tertentu. Istilah yang mengikuti nama dasar membedakan versi produk, antara lain bentuk pasokan dan seri kemasan. Tampilan botol yang mirip tidak cukup untuk memastikan bahwa dua formulasi sama.','Istilah seperti base, modified, dan dehydrated mempunyai arti khusus pada label. Pertahankan ejaan aslinya ketika membandingkan daftar barang. Periksa apakah pemasok menawarkan satu kemasan berlabel lengkap, sekumpulan kemasan, atau satu komponen dari suatu rangkaian.','nama formulasi','bentuk dan isi bersih'];
  const look=(re)=>re.test(t);
  if(look(/cover glass|cover slip|coverslip|kaca objek|kaca penutup|microscope slide|preparat|histolog|kaset jaringan/))return ['optik','perlengkapan penandaan dan pengamatan preparat','Kaca objek menyediakan bidang datar untuk membawa preparat ke meja mikroskop. Kaca penutup berada di atas preparat, sementara kaset histologi berbentuk wadah berlabel untuk menjaga identitas sampel. Istilah pada nama produk menentukan bagian yang Anda pilih.','Perhatikan sisi panjang, tebal bahan, tepi benda, dan bidang yang disediakan untuk identitas. Kaset biasanya terlihat sebagai kotak pipih berlubang. Kaca objek tampak sebagai lembar bening memanjang, sedangkan kaca penutup jauh lebih tipis dan bisa berbentuk persegi atau bulat.','dimensi luar','jenis permukaan atau bidang penanda'];
  if(look(/electrode|elektroda|elektrode|ph pen|konduktiv|conductivit|refraktom|refractom|photomet|fotomet|colorimet|kolorimet|spektro|spectro|data logger|pewaktu|timer|stopwatch/))return ['ukur','alat ukur atau komponen pembacaan','Peralatan ukur mengubah sifat yang diamati menjadi nilai yang dapat dibaca dan dicatat. Bila nama menyebut elektrode atau bagian pengganti, barang tersebut berperan sebagai penghubung antara objek ukur dan unit pembacanya.','Bedakan komponen yang bersentuhan dengan objek, badan instrumen, dan layar atau skala bacanya. Pada elektrode, bentuk ujung, panjang bagian aktif, kabel, dan jenis konektor membantu memastikan kecocokan dengan alat yang sudah tersedia.','besaran dan satuan yang ditampilkan','kecocokan sensor dengan unit pembaca'];
  if(look(/troli|trolley|\bcart\b|kursi|chair|bangku|stool|shelf|shelves|wall storage|hood|clean bench|laminar/))return ['meja','perabot atau pelengkap area kerja','Perabot laboratorium membantu mengatur posisi orang, alat, dan bahan pada saat yang sama. Troli memindahkan perlengkapan antartempat. Rak atau ambalan menambah bidang penempatan, sedangkan penutup ruang kerja membatasi area yang digunakan.','Lihat bentuk rangka, sambungan antartingkat, letak kaki, dan bagian yang menonjol. Untuk model beroda, perhatikan posisi pegangan dan ruang putarnya. Bila barang merupakan bagian tambahan, ukur titik pemasangan pada perabot lama.','ukuran terpasang','jenis penopang dan ruang gerak'];
  if(look(/aspirator|vacuum|vakum|suction|penyedot|pengisap|evaporator|trap ball|rotavap|distill|destil|condensing|reflux/))return ['mesin','unit atau komponen pemindahan aliran','Perlengkapan kelompok ini membantu mengarahkan aliran cairan atau gas pada suatu rangkaian. Aspirator berkaitan dengan pengisapan, sementara penampung dan perangkap berfungsi sebagai bagian terpisah di jalur aliran. Nama komponen menunjukkan batas barang yang ditawarkan.','Perhatikan jumlah jalur masuk dan keluar, bentuk ujung sambungan, serta posisi dudukan. Untuk unit yang memiliki rumah mesin, cocokkan dimensi keseluruhan dengan bidang meja. Pada bagian kaca, cek bentuk leher dan ukuran sambungan dari gambar teknik.','fungsi komponen pada rangkaian','tipe serta ukuran sambungan'];
  if(look(/furnace|tanur|pemanas|autoclave|autoklaf|chiller|freezer|refriger|fridge|lemari es|pengocok|pengering|dryer|desiccator|desikator/))return ['mesin','perlengkapan pengaturan kondisi kerja','Nama unit menjelaskan keadaan yang ingin dipertahankan. Tanur dan pengering berkaitan dengan pemanasan, chiller dan lemari pendingin dengan pelepasan panas, sedangkan pengocok menyediakan gerakan yang teratur. Aksesori mengikuti rancangan unit asalnya.','Lihat ruang kerja, bidang penempatan, dan posisi panel. Bila foto memperlihatkan pintu atau tutup, perhitungkan ruang bukanya. Bagian seperti rak, wadah, atau platform dapat dijual tersendiri walau tampak berada di dalam unit pada foto.','kapasitas ruang yang dapat digunakan','bentuk tempat pemasangan'];
  if(look(/tape|pita |label|marker|penanda|stiker|sticker|film dressing|plester|adhesive|seal film|parafilm/))return ['bahan','perlengkapan penanda atau pelapis permukaan','Label dan penanda membantu menjaga hubungan antara benda dan catatannya. Film, perekat, dan pelapis lebih menekankan bidang yang dapat ditutup. Nama varian menunjukkan apakah yang dipasok berupa penanda, bahan pelapis, atau aksesori untuk memasangnya.','Produk dapat hadir sebagai lembar lepas, gulungan dengan inti, atau alat tulis. Pada bahan lembaran, perhatikan lebar bersih dan pola potongan. Untuk gulungan, ukuran inti menentukan apakah produk dapat dipasang pada dispenser yang sama.','luas permukaan yang perlu ditutup','bentuk pasokan dan jumlah per kemasan'];
  if(look(/kantong|pouch|\bbags?\b|sachet|sampling dipper|sekop|ladle|sendok|sampel padat|sampling tool/))return ['wadah','perlengkapan pemindahan atau penampungan','Pada barang untuk pemindahan, bentuk mulut dan kedalaman bagian penampung menentukan ruang yang diperlukan untuk mengambil atau menuang isi. Kantong fleksibel juga memudahkan pemisahan barang yang memiliki identitas berbeda.','Pada kantong, cari tepi yang disatukan, sisi bukaan, dan ruang bagi penutup atau label. Pada penyendok, lihat bentuk kepala, panjang gagang, dan sudut antara keduanya. Periksa apakah satuan pada penawaran menghitung buah, lembar, atau satu pak.','bentuk bagian penampung','ukuran bukaan dan isi paket'];

  if(look(/kamera|camera|imaging/) && /mikroskop|microscop|mount|okuler|eyepiece/.test(t+' '+c))return ['optik','kamera atau aksesori pencitraan mikroskop','Kamera mikroskop berfungsi mengubah citra optik menjadi berkas atau tampilan digital. Ciri yang perlu dilihat meliputi sisi penerima cahaya, sambungan mekanis, dan sisi keluaran data. Bentuknya dapat berupa unit ringkas di atas kepala mikroskop atau modul silinder yang menempati posisi okuler.','Sambungan yang tampak seukuran belum tentu mempunyai dudukan yang sama. Mintalah gambar sisi pemasangan dan jenis port pada kamera. Cocokkan dengan model kepala mikroskop, adaptor, perangkat lunak, dan sistem operasi yang ada. Jumlah megapiksel saja tidak menjelaskan bidang pandang.','dudukan kamera','port dan adaptor'];
  if(look(/objective|objektif|eyepiece|okuler|lens|lensa|ocular|okular|condens|adapter|adaptor|filter optik/))return ['optik','komponen optik atau penghubung instrumen','Komponen seperti lensa, okuler, dan adaptor memiliki peran yang berlainan di sepanjang jalur optik. Pada bagian berbentuk silinder, dua ujungnya dapat memiliki ukuran, ulir, dan fungsi berbeda. Foto dari arah samping sering menyembunyikan bagian yang menentukan kecocokan.','Cari tulisan pada lingkar luar dan periksa sisi yang terhubung ke instrumen. Perbesaran, diameter masuk, jarak bebas, serta seri dudukan menjelaskan aspek yang berbeda. Apabila barangnya hanya adaptor, bagian optik yang dipakai sebagai contoh perlu dikonfirmasi terpisah.','jenis dudukan','ukuran antarmuka'];
  if(look(/mikroskop|microscop/))return ['optik','mikroskop atau bagian sistem pengamatan','Pada mikroskop, jalur optik membantu pengamat melihat detail benda berukuran kecil. Bentuk sebuah unit lengkap umumnya mudah dikenali dari kepala pengamatan, penyangga, bidang penempatan objek, pengatur fokus, dan alas. Komponen yang dijual terpisah dapat hanya memperlihatkan satu bagian tersebut.','Sebutan monokuler, binokuler, dan trinokuler berkaitan dengan susunan kepala pengamatan. Foto yang memperlihatkan port tambahan belum membuktikan bahwa kamera termasuk. Perhatikan juga ruang di bawah objektif, sumber pencahayaan, serta bentuk meja yang ditampilkan untuk varian pilihan.','tipe kepala pengamatan','kelengkapan optik'];
  if(look(/pipette tips?|tips? (?:mikro|micro|pip)|ujung pipet|puntas? de pipeta|pointes? de pipette/))return ['cair','tip atau ujung pipet','Tip adalah ujung lepasan yang menghubungkan pipet dengan cairan. Mulut atasnya menerima kerucut pipet, sementara bagian bawah menyempit hingga membentuk lubang keluar. Panjang ujung dan diameter pangkalnya penting ketika membandingkan tip yang tampak sama dari kejauhan.','Periksa apakah kemasan berupa kantong curah, rak berisi tip, isi ulang rak, atau rak kosong. Pilihan dengan dan tanpa filter dapat sulit dibedakan dari foto depan. Warna plastik hanya membantu mengenali seri apabila ada keterangan pendukung dari pembuat.','bentuk pangkal dan panjang tip','jumlah tip per rak atau kantong'];
  if(look(/pipet|buret|dispenser|dropper|penetes|picagari|spuit|syringe/))return ['cair','perlengkapan untuk memindahkan atau menakar cairan','Pipet dan dispenser memudahkan pemindahan cairan dalam jumlah tertentu. Pada mikropipet, badan pegangan, tombol, penunjuk volume, dan kerucut pemasangan tip menjadi pembeda visual. Pipet berbentuk tabung, pipet tetes, serta alat suntik mempunyai susunan bagian dan cara pembacaan yang berbeda.','Perhatikan istilah volume tetap atau rentang volume, jumlah kanal, dan jenis ujung yang diperlukan. Jika judul menyebut pengisap, dudukan, atau suku cadang, cocokkan bagian tersebut dengan alat induknya. Sebuah foto perangkat lengkap bisa dimaksudkan untuk menunjukkan letak aksesori.','rentang volume','tipe ujung dan jumlah kanal'];
  if(look(/silinder ukur|measuring cylinder|graduated cylinder|gelas ukur|labu ukur|volumetric|ukur volume/))return ['cair','wadah ukur volumetrik','Wadah ukur membantu membandingkan atau menetapkan volume cairan. Silinder ukur memiliki badan memanjang dengan garis skala, sedangkan labu ukur umumnya memiliki bagian badan yang membesar dan leher sempit dengan tanda batas. Bentuk dasar, bibir tuang, dan penutup membantu membedakan model.','Nilai nominal, interval skala, dan toleransi merupakan tiga informasi berbeda. Sebuah angka kapasitas di judul hanya menyatakan ukuran yang ditawarkan. Jika pembelian mensyaratkan kelas ketelitian tertentu, minta tulisan kelas pada badan serta keterangan dokumen ukur yang menyertai unit.','kapasitas nominal','interval skala dan kelas ketelitian'];
  if(look(/tutup|closure|stopper|cap\b|sumbat|septa|septum|lid\b/)&&!look(/bottle|vial|tube|tabung|botol|jar |flask|topi|disposable cap/))return ['wadah','penutup atau komponen penyekat','Penutup membantu menjaga bagian dalam wadah tetap terlindung. Penutup ulir mencengkeram bagian leher, sedangkan sumbat mengikuti sisi dalam bukaan. Beberapa seri menggunakan lapisan perapat terpisah yang sulit terlihat dari sisi atas.','Bandingkan profil bagian dalam, diameter nominal, tipe ulir, serta keberadaan lapisan perapat. Pastikan apakah yang dihitung satu buah penutup lengkap atau hanya sisipan. Dua tutup dengan ukuran luar sama dapat menggunakan leher wadah yang berbeda.','tipe penutup','ukuran bukaan dan perapat'];
  if(look(/rack|rak |stand\b|dudukan|holder|support|penyangga|statif|bracket|baki|tray|meja|table\b|cabinet|lemari|kursi|chair/))return ['mekanik','perlengkapan penataan dan penyangga','Perlengkapan penyangga membantu menempatkan barang pada posisi yang mudah dikenali dan dijangkau. Bentuk alas menentukan ruang yang dibutuhkan. Lubang, alur, bidang datar, atau lengan penahan di bagian atas menentukan benda yang dapat diletakkan di sana.','Pada rak berlubang, jumlah posisi belum menjelaskan diameter lubang dan jarak antarpusatnya. Pada dudukan tunggal, lihat arah penguncian dan tinggi yang dapat dipakai. Untuk perabot, cek ruang saat pintu atau laci terbuka serta bagian yang menonjol di belakang.','dimensi bidang tumpu','ukuran dan posisi penahan'];
  if(look(/flask|labu |erlenmeyer|beaker|beker|gelas kimia|gelas piala/))return ['wadah','wadah kerja berbentuk gelas atau labu','Gelas beker umumnya memiliki mulut lebar, dinding hampir tegak, serta bibir tuang. Labu memiliki leher lebih kecil daripada badan. Pada varian kerucut, bahu yang miring menjadi ciri yang mudah dibedakan dari labu bulat. Geometri itu memengaruhi cara wadah ditempatkan dan bagian yang dapat dijangkau dari bukaan.','Lihat bentuk dasar dan leher serta ada tidaknya sambungan khusus. Tanda perkiraan isi pada dinding perlu dibedakan dari keterangan toleransi pada wadah ukur. Mintalah jenis material dan batas pemakaian dari dokumen model bersangkutan bila hal tersebut menentukan pilihan.','bentuk leher dan alas','kapasitas wadah'];
  if(look(/vial|tube|tabung|cryovial|kuvet|cuvette/))return ['wadah','wadah kecil atau tabung laboratorium','Tabung dan vial membantu memisahkan isi menjadi unit yang dapat diberi identitas masing-masing. Bagian dasar dapat berbentuk datar, bulat, atau meruncing. Mulut atas dapat memakai penutup tekan, penutup ulir, atau komponen lain sesuai seri. Kuvet memiliki sisi yang dirancang sebagai jalur pembacaan optik.','Selain kapasitas, tanyakan diameter luar pada titik terlebar, tinggi saat tertutup, serta bentuk dasar. Ketiganya menentukan hubungan antara wadah dan tempat penyimpanannya. Jika penutup tampak pada gambar, cek apakah jumlahnya sama dengan jumlah wadah yang dibeli.','diameter luar dan bentuk dasar','jumlah wadah serta penutup'];
  if(look(/bottle|botol|wadah|container|cawan|dish|jar\b|jerigen|jerry can|box|kotak|baskom|bucket|ember|tangki|pot\b/))return ['wadah','wadah atau perlengkapan penyimpanan','Wadah membagi isi menjadi satuan yang mudah ditata, diberi tanda, dan dipindahkan. Profil yang perlu dicermati meliputi mulut, bibir, bahu, dinding, dan alas. Bukaan yang lebar memberi akses berbeda dari leher sempit. Bentuk persegi dan bulat juga memerlukan susunan ruang yang berbeda.','Kapasitas nominal tidak selalu menggambarkan ruang yang ditempati sebuah wadah. Untuk rak yang sudah terpasang, ukuran luar, tinggi bersama tutup, dan ruang bagi gagang sering lebih menentukan. Konfirmasi apakah bagian yang dapat dilepas sudah termasuk harga.','bentuk bukaan dan wadah','kapasitas serta dimensi luar'];
  if(look(/balance|timbangan|neraca|scale |weight |anak timbang/))return ['ukur','perlengkapan penimbangan','Pada sistem penimbangan, beban ditempatkan pada bidang penerima dan hasil dibaca melalui indikator. Piringan, ruang timbang, pelindung, dan anak timbang memiliki fungsi berbeda. Periksa bagian mana yang disebut sebagai barang utama pada judul.','Kapasitas maksimum, keterbacaan, dan ketidakpastian pengukuran memiliki arti berbeda. Ukuran piringan turut menentukan apakah wadah yang tersedia dapat ditempatkan dengan baik. Dokumen kalibrasi perlu menyebut identitas unit jika menjadi bagian persyaratan pembelian.','kapasitas dan keterbacaan','ukuran bidang timbang'];
  if(look(/centrifug|sentrif|rotor/))return ['mesin','perlengkapan pemisahan dengan putaran','Sistem sentrifus menggunakan bagian berputar yang ditopang oleh unit penggerak. Unit meja biasanya memiliki bodi tertutup, penutup atas, dan panel kendali. Rotor, adaptor, serta tempat tabung dapat muncul sebagai entri tersendiri di seri yang sama.','Pastikan apakah rujukan penawaran menunjuk unit utama atau salah satu aksesori. Kapasitas tempat, bentuk rongga, dan sistem penguncian merupakan pembeda ketika membaca daftar komponen. Minta konfirmasi seri yang didukung untuk setiap adaptor.','model unit dan rotor','kelengkapan dudukan'];
  if(look(/probe|thermo|termom|thermom|meter\b|sensor|monitor|tester|gauge|indicator|mikrometer|pengukur|penggaris|caliper|detector|osiloskop/))return ['ukur','instrumen atau bagian sistem pengukuran','Sistem ukur menghubungkan bagian yang menerima besaran fisik dengan bagian pembaca. Keduanya dapat menyatu dalam satu badan atau terhubung melalui probe dan kabel. Besaran yang diukur, satuan yang ditampilkan, dan jenis masukan membantu mengenali fungsi tiap anggota seri.','Cari perbedaan antara rentang yang dinyatakan, resolusi tampilan, dan toleransi yang dijamin untuk model tersebut. Foto layar dapat menampilkan satu contoh angka. Untuk probe terpisah, periksa panjang, bentuk ujung, jenis konektor, serta perangkat pembaca yang sesuai.','parameter pengukuran','rentang dan sambungan'];
  if(look(/corong|funnel|filter|saring|membran|filtra|sieve|ayakan/))return ['cair','perlengkapan pengarah aliran atau pemisahan','Corong membantu mengarahkan perpindahan isi melalui bukaan. Pada perangkat penyaring, bagian yang menahan media dan media penyaring itu sendiri dapat memiliki nomor katalog terpisah. Ayakan biasanya dibedakan dari ukuran bingkai dan keterangan bukaan jaring.','Diameter keseluruhan menjelaskan kecocokan dengan dudukan. Ukuran pori atau bukaan memiliki arti berbeda. Untuk lembar potong, catat bentuk dan jumlah lembar. Untuk rumah filter, minta keterangan mengenai penutup, penyekat, serta komponen yang disertakan.','ukuran bidang dan bukaan','jenis media atau dudukan'];
  if(look(/klem|clamp|pinset|forceps|scissor|gunting|penjepit|spatula|sendok|scoop|tongs|tweezer|rod |batang |pegangan|handle|penahan|plat |pelat |tarikan|penopang|alas /))return ['mekanik','alat bantu tangan atau komponen penahan','Bentuk bagian yang bersentuhan langsung dengan benda kerja menunjukkan peran utama sebuah alat bantu. Ujung runcing, rahang lebar, bidang rata, dan bagian yang cekung memiliki jangkauan berbeda. Panjang pegangan dan posisi sambungan ikut menentukan ruang geraknya.','Bandingkan panjang keseluruhan dengan dimensi bagian yang benar-benar bekerja. Bila ada engsel atau sekrup, periksa arah bukaan dan ukuran bidang yang dicengkeram. Jika berupa pelat, perhatikan posisi lubang serta apakah pengikat ikut disertakan.','bentuk ujung atau bidang kontak','panjang dan bukaan'];
  if(look(/kabel|cable|wire|selang|hose|tubing|connector|konektor|sambungan|fitting|coupling|valve|katup|pump|pompa/))return ['mekanik','bagian penghubung atau pengatur aliran','Pada produk penghubung, sisi masuk dan keluar menjadi kunci identifikasi. Satu bagian bisa berfungsi sebagai jalur, penyambung, atau pengatur. Bentuk lurus, bersudut, dan bercabang juga menghasilkan kebutuhan ruang pemasangan yang berbeda.','Catat spesifikasi kedua ujung secara terpisah. Diameter dalam, diameter luar, dan ukuran nominal dapat berbeda. Untuk komponen listrik, minta foto penampang konektor dan kode seri. Untuk selang, pastikan satuan penjualan berupa panjang potongan atau satu gulung.','sambungan pada kedua ujung','panjang efektif'];
  if(look(/stir|mixer|pengaduk|shaker|bath |hot plate|vortex|pemanas|oven|incubator|inkubator|cooler|pendingin|heater|homogen/))return ['mesin','perangkat atau aksesori pengolahan di meja kerja','Pada kelompok ini, badan utama menyediakan fungsi penggerak atau pengaturan kondisi kerja. Permukaan atas, ruang dalam, dudukan, pengatur, dan pelindung dapat ditawarkan dalam beberapa konfigurasi. Nama aksesori pada judul perlu dibaca bersama model induknya.','Periksa dimensi area yang benar-benar dapat digunakan, sumber daya yang dibutuhkan, dan bagian yang dapat dilepas. Bila barang berupa blok, pelat, atau batang pengaduk, ukuran bagian tersebut lebih berguna untuk menilai kecocokan daripada dimensi mesin pada gambar.','ruang kerja efektif','konfigurasi daya dan aksesori'];
  if(look(/glove|sarung tangan|gown|jas lab|mask|pelindung|head cover|cap |goggles|safety glasses|apron|hair net|shoe cover/))return ['bahan','perlengkapan pelindung','Produk pelindung dibentuk mengikuti bagian yang hendak ditutup. Ukuran, bagian tepi, sistem pengikat, dan bahan yang bersentuhan dengan pemakai membantu membedakan model. Pada pelindung instrumen, periksa cakupan permukaan serta posisi pemasangan.','Lihat keterangan pemakaian yang diterbitkan untuk model ini. Warna atau ketebalan pada foto tidak membuktikan tingkat perlindungan. Bila ada persyaratan standar tertentu, cocokkan nomor model pada dokumen, ukuran, dan tanda pada kemasan sebelum memutuskan.','ukuran dan bahan','cakupan serta penandaan'];
  if(/uji kepekaan|kimia|reagen|buffer|solution|larutan|bahan |biokimia|asam |salt |powder|enzyme|enzim|dye |stain |serum/.test(t+' '+c))return ['bio','bahan laboratorium','Identitas bahan terletak pada nama lengkap, bentuk pasokan, dan penandaan pada kemasannya. Istilah yang menyatakan mutu, kandungan, atau jenis formulasi dapat membedakan dua produk dengan nama dasar serupa. Keterangan yang tercetak pada label menjadi dasar untuk menilai varian.','Bahan dalam satuan massa dan bahan dalam satuan volume tidak dapat dibandingkan hanya dari besar angka di judul. Catat satuan, ukuran, serta kode pembuat sesuai urutannya. Minta dokumen produk yang menyebut kode tersebut untuk menilai kesesuaian administratif.','identitas dan mutu bahan','isi bersih per kemasan'];
  return ['umum','perlengkapan laboratorium','Untuk memahami fungsi barang ini, perhatikan kata benda utama dalam judul dan kelompok tempat barang dicantumkan. Sebuah aksesori melengkapi fungsi alat induk, komponen pengganti menempati posisi bagian lama, sedangkan unit mandiri mempunyai identitas sendiri pada penawaran.','Pada foto, telusuri bentuk luar dari dasar ke bagian atas. Perhatikan bagian yang terpisah, bidang pemasangan, sambungan, dan tanda seri. Untuk produk yang hanya menampilkan satu sudut pandang, minta tampak samping serta tampak belakang agar ruang yang diperlukan dapat diperkirakan.','fungsi yang dibutuhkan','bentuk serta dimensi'];
 }
 function describe(p){
  const lab=p.lab!==false,name=clean(p.title)||'Produk katalog',cat=clean(p.category,85),sku=clean(p.sku,62),id=clean(p.id,48),unit=clean(p.unit,60);
  const brand=identify(lab,p.original||name,p.brand,p.visual),hint=brand?'':possible(sku);
  const text=clean(p.original||name),signal=fold(text+' '+cat);
  const code=sku&&sku.toLowerCase()!==id.toLowerCase()?sku:id,ref=code||name.slice(0,48);
  const out=[],put=(h,v)=>out.push([h,v]);
  const labelled=(s)=>s&&s!==name&&s!==cat;
  const sizes=[...new Set((text+' '+unit).match(/\d+(?:[,.]\d+)?(?:\s*[-–×x]\s*\d+(?:[,.]\d+)?)?\s*(?:[µμumk]?l|cm|mm|[µμumk]?g|pcs|tes|tests|buah|pasang|unit|pack|inch|inches|mp|rpm|watt|volt|°C)\b/gi)||[])].slice(0,6);
  const measures=sizes.join(', ').slice(0,95),visual=clean(p.visual,175);
  const form=clean(p.notes,155);
  let subject,aspect,check;
  if(lab){
   const [group,role,why,shape,feature,second]=profile(text,cat);
   subject=role;aspect=feature;check=second;
   put('Mengenal '+name,why+' '+(cat?'Di katalog ini, '+ref+' berada dalam kelompok '+cat+'. ':'')+'Dua hal yang paling berguna untuk mengenali pilihan ini ialah '+feature+' dan '+second+'.');
   put('Bentuk dan bagian yang perlu dilihat',shape+(labelled(visual)?' Keterangan visual pada entri ini menyebut “'+visual+'”.':''));
   if(group==='bio'){
    const names=text.split(' · '),label=names.length>1?names.slice(1).join(' · '):text;
    const marker=label.match(/\[([^\]]{1,44})\]/)?.[1];
    put('Cara membaca label', 'Bagian nama yang perlu dipertahankan pada permintaan ini ialah “'+label+'”. '+(marker?'Pada nama ini, tanda kurung siku memuat “'+marker+'”. Salin juga bagian itu untuk membedakannya dari varian lain. ':'')+'Perubahan satu huruf, tanda tambah, atau angka di akhir sebutan dapat menunjuk produk lain dalam keluarga yang sama. Cek kembali nama pada label kemasan terkecil jika kemasan luar hanya memuat nama keluarga produk.');
    put('Identitas kemasan dan identitas lot','Nomor katalog '+ref+' membantu menemukan jenis barang yang sama pada pemesanan berikutnya. Nomor lot menghubungkan satu kemasan dengan kelompok produksi tertentu. Keduanya dapat tercantum berdampingan. Untuk keperluan inventaris, beri ruang yang terpisah untuk merek, nomor katalog, lot, dan tanggal yang tercetak, sehingga pergantian lot tidak menghapus riwayat item sebelumnya.');
    put('Dokumen bahan','Mintalah lembar informasi yang memuat nama, kode, dan bentuk pasokan sesuai varian. Apabila pemasok menyediakan sertifikat analisis per lot, periksa hubungan nomor lot pada dokumen dengan kemasan yang diterima. Dokumen keselamatan, bila berlaku, menjawab pertanyaan tentang identitas dan sifat bahan. Simpan edisi yang sesuai dengan produk yang benar-benar diserahkan.');
    put('Membandingkan isi bersih',/\d\s*(?:mg|µg|μg|ug|g)\b/i.test(unit)?'Massa pada label menerangkan jumlah bahan dalam satuan berat. Kemasan yang tampak lebih besar dapat memuat massa lebih kecil. Untuk dua penawaran yang sama identitasnya, samakan satuan massa dan jumlah wadah terlebih dahulu. Pastikan apakah angka yang ditawarkan berlaku untuk setiap wadah atau seluruh paket sebelum menghitung biaya per kemasan.':'Ukuran wadah luar, volume isi, dan jumlah unit dalam satu paket dapat dinyatakan pada bagian label yang berbeda. Periksa arti angka yang mengikuti nama sebelum membandingkan harga. Produk dengan sebutan serupa dapat ditawarkan sebagai satu vial, satu kotak, atau paket dengan beberapa komponen. Gunakan satuan transaksi yang sama di daftar kebutuhan dan dokumen penerimaan.');
   }else if(group==='set'){
    const parts=text.replace(/^set\s+/i,'').split(/\s+[·/]\s+/);
    put('Daftar bagian dari judul',parts.map((q,i)=>'Bagian '+(i+1)+' — '+q).join('. ')+'. Gunakan nama ini untuk menandai setiap bagian yang terlihat pada foto. Jika judul hanya menyebut satu nama kelompok, minta daftar komponen lengkap sebelum menganggap seluruh benda pada gambar masuk dalam paket.');
    put('Menyesuaikan jumlah set','Untuk menghitung kebutuhan beberapa meja, tentukan dulu berapa buah dari setiap komponen yang diperlukan di satu meja. Bandingkan dengan daftar isi tertulis per set. Bila satu bagian digunakan bersama dan bagian lain harus tersedia di setiap meja, jumlah set lengkap dan jumlah komponen lepasan yang diperlukan bisa berbeda.');
    put('Perbedaan warna dan peran','Keterangan warna pada nama dapat membantu menemukan benda yang dimaksud dalam gambar yang ramai. Warna juga bisa menjadi penanda inventaris di tempat kerja. Jika warna menentukan pembagian barang, cantumkan sebagai persyaratan tertulis. Warna monitor, pantulan cahaya, dan kemasan transparan bisa membuat gradasi yang sama terlihat berbeda.');
    put('Paket lengkap dan bagian lepasan','Untuk penggantian satu bagian, sebutkan nama set asal, komponen yang masih tersedia, dan bagian yang ingin dilengkapi. Pastikan ukuran sambungan bila benda-benda tersebut saling bertaut. Jika pemasok menawarkan kombinasi pengganti, minta perbandingan per bagian agar perubahan satu benda tidak tersamar dalam harga paket.');
   }else{
    const use={
     optik:'Dalam sistem pengamatan, kecocokan perlu diperiksa dari sisi benda yang diamati sampai sisi pembaca. Sebuah kamera yang cocok secara mekanis belum tentu menampilkan bidang pandang yang diinginkan. Sebaliknya, lensa dengan tulisan perbesaran sama dapat mempunyai ulir yang berlainan. Foto sisi sambungan dan daftar model yang didukung membantu menyaring pilihan.',
     ukur:'Pisahkan spesifikasi bidang ukur, indikator, dan komponen penghubung. Bila indikator lama hendak dipertahankan, tuliskan nomor modelnya. Jika yang dibeli unit lengkap, periksa apakah kabel, probe, dudukan, sumber daya, dan dokumen pemeriksaan disebut satu per satu. Cantumkan hanya komponen yang relevan dalam perbandingan.',
     mesin:'Sediakan dua ukuran ruang saat membandingkan alternatif. Ukuran pertama adalah tempat unit berdiri, ukuran kedua meliputi bagian yang bergerak atau dapat dibuka dan ruang bebas yang ditentukan pembuat. Keduanya bisa berbeda cukup jauh. Catat juga sisi tempat kabel, panel, atau konektor berada agar posisi di meja sesuai dengan denah ruangan.',
     cair:'Pada perangkat yang berkaitan dengan cairan, ada perbedaan antara volume yang dapat ditampung, volume yang ditunjukkan skala, dan volume yang dinyatakan untuk satu tindakan pemindahan. Cermati istilah yang dipakai pada lembar produk. Untuk aksesori, ukuran yang tertulis bisa saja menunjuk kapasitas alat pasangan, sehingga arti angkanya perlu diperiksa.',
     wadah:'Bayangkan penempatan wadah dalam rak yang sudah ada. Diameter badan menentukan lebar ruang tiap posisi, sedangkan tinggi bersama penutup menentukan jarak antartingkat. Bagian yang tampak kecil, misalnya bibir atau gagang, dapat menjadi titik terlebar. Bila ruang terbatas, minta gambar ukuran dengan batas luar yang jelas.',
     mekanik:'Bayangkan barang dalam posisi terpasang. Ukuran utama pada gambar biasanya belum memasukkan ruang bagi tangan, pengunci, atau bagian yang bergerak. Tandai sisi tempat barang bertemu meja, rel, dinding, atau perangkat lain. Bila tersedia gambar teknik, cari jarak antartitik pemasangan serta bagian yang menonjol saat pengunci dibuka.',
     bahan:'Perhatikan cara bahan dan ukuran disebut pada kemasan. Istilah pada sisi luar kardus dapat merujuk ke seluruh seri. Label di bagian dalam biasanya lebih berguna untuk memastikan varian, jumlah, serta ukuran yang dikirim. Jika barang dibeli dalam beberapa ukuran untuk satu tim, pisahkan jumlah tiap ukuran sejak permintaan awal.'
    };
    put('Hubungan dengan perlengkapan lain',use[group]||'Mulailah dengan mencatat bagian yang perlu bekerja bersama perlengkapan yang sudah dimiliki. Bila barang ini menggantikan komponen lama, bandingkan sisi tempat keduanya bertemu, ruang yang tersedia, dan identitas perangkat pasangannya. Untuk penggunaan mandiri, mintalah daftar bagian yang dibutuhkan agar unit dapat menjalankan fungsi yang Anda harapkan.');
    put('Detail permukaan dan material',/glass|kaca/.test(signal)?'Kata kaca di uraian dapat merujuk ke badan utama, jendela, atau satu bagian tertentu. Bedakan kaca bening dan kaca berwarna dari jenis bahan pembentuknya. Ketebalan dinding serta jenis kaca memerlukan spesifikasi tersendiri. Amati tepi, garis sambungan, dan bagian yang ditandai skala dari gambar dekat.':'Pada komponen berlapis atau terdiri atas beberapa bahan, permukaan luar bisa memiliki sifat yang berbeda dari bagian yang menyentuh isi atau benda kerja. Minta nama material per bagian bila hal itu penting. Tampilan mengilap belum cukup untuk menyimpulkan jenis logam. Bagian bening juga dapat berupa kaca atau salah satu jenis polimer.');
    put('Menilai kecocokan ukuran','Untuk '+ref+', mulailah dari '+feature+'. Catat sisi yang diukur dan satuannya. Jika angka pada gambar menunjukkan ukuran luar, jangan langsung memakainya sebagai ukuran ruang yang tersedia di dalam. Bandingkan pula '+second+'. Bila ada dua gambar dengan arah pandang berbeda, sejajarkan bagian yang sama sebelum menilai perbedaannya.');
    put('Unit, aksesori, dan bagian cadangan','Satu model sering diperlihatkan bersama bagian lain agar skala dan cara pemasangannya mudah dipahami. Mintalah tiga daftar singkat dari penawaran, yaitu bagian utama, komponen yang sudah termasuk, dan pilihan yang perlu dipesan tersendiri. Jika tujuannya mengganti barang lama, periksa apakah bagian yang masih dimiliki dapat dipertahankan.');
   }
   put('Angka dan satuan pada varian ini',(measures?'Ukuran yang terbaca pada nama atau satuan produk ini meliputi '+measures+'. ':'Judul ringkas produk ini belum merinci semua ukuran. ')+(unit?'Satuan yang tercatat ialah “'+unit+'”. ':'Tanyakan satuan jual yang digunakan pada penawaran. ')+'Bedakan angka yang merupakan bagian dari nomor model dengan angka yang memiliki satuan. Pertahankan tanda desimal, tanda kali, dan rentang sebagaimana tertulis agar dua ukuran berbeda tidak terbaca sebagai satu nilai.');
   put('Contoh membandingkan penawaran','Misalkan ada dua baris penawaran untuk '+ref+'. Baris pertama menyebut satu kemasan dan baris kedua menyebut beberapa buah. Minta jumlah satuan yang benar-benar diterima dari masing-masing penawaran. Setelah '+second+' dipastikan setara, barulah harga total dapat dibagi dengan jumlah satuan yang sama. Cara ini juga memperlihatkan bila salah satu penawaran belum mencakup bagian yang diperlukan.');
   put('Jika tersedia seri pengganti','Minta nama dan kode alternatif ditulis pada baris baru. Pertahankan '+ref+' sebagai acuan awal. Tanyakan secara spesifik perubahan pada '+feature+', '+second+', serta satuan penjualan. Jika perbedaannya hanya pada desain label, minta keterangan perubahan kemasan. Bila ada perbedaan fungsi, tinjau kembali bersama penanggung jawab pengadaan sebelum menyatakan setuju.');
   put('Catatan untuk inventaris','Simpan nama produk, kategori, satuan, dan identitas pemasok bersama nomor referensi. Foto label saat diterima akan berguna pada pembelian berikutnya karena tampilan katalog dapat diperbarui. Jika terdapat nomor seri, simpan per unit. Jika terdapat nomor lot, simpan bersama jumlah barang dari lot itu. Untuk paket, catat bagian yang dapat dipesan ulang secara terpisah.');
  }else{
   const dec=/decant|dekant|dekantasi|travel spray|semprotan perjalanan/.test(signal),mini=/miniatur|miniature|mini\b/.test(signal),test=/tester|penguji/.test(signal),vial=/vial|sample|sampel/.test(signal),set=/gift set|set hadiah|\bset\b/.test(signal),body=/deodora|body mist|body spray/.test(signal);
   const formats=dec?['parfum dekant','Cairan ditawarkan dalam wadah yang lebih kecil dari flakon asal. Foto flakon besar membantu mengenali sumber variannya. Wadah yang diterima dapat berupa atomizer perjalanan dengan label terpisah. Minta keterangan tentang asal isi, ukuran yang ditakar, serta bentuk atomizer sebelum memesan.']:test?['kemasan tester','Istilah tester menunjuk format yang lazim dipakai untuk memperkenalkan sebuah wewangian. Dus, tutup, atau tulisan di botol dapat berbeda dari edisi ritel. Foto yang paling berguna memperlihatkan botol dan seluruh komponen penjualan yang tersedia untuk unit itu.']:vial?['vial atau sampel wewangian','Kemasan sampel menawarkan kesempatan untuk mengenali karakter wewangian dalam ukuran kecil. Bentuknya dapat berupa tabung ramping dengan pompa mungil atau penutup yang dibuka. Pastikan apakah sampel dikemas oleh pembuat atau diisikan kembali ke wadah lain.']:mini?['miniatur wewangian','Miniatur sering mempertahankan sebagian ciri desain botol ukuran besar dalam bentuk yang lebih kecil. Sistem pengeluaran cairannya dapat berbeda. Periksa apakah unit ini memakai semprotan atau bukaan langsung dan apakah kardus luar termasuk dalam penawaran.']:set?['set wewangian','Satu set dapat berisi beberapa aroma, satu aroma dalam beberapa ukuran, atau satu flakon beserta produk pendamping. Komponen di dalamnya perlu disebut secara terpisah. Periksa ukuran setiap botol dan apakah seluruh barang yang terlihat pada susunan foto benar-benar termasuk.']:body?['produk pewangi tubuh','Produk pewangi tubuh hadir dalam berbagai wadah dan bentuk aplikasi. Identitas lini dapat mengikuti nama sebuah parfum populer. Baca jenis produk pada label depan untuk membedakan mist, deodoran, atau bentuk lain yang memakai nama aroma serupa.']:['wewangian','Nama lini, nama varian, jenis produk, serta ukuran membentuk identitas satu pilihan dalam katalog. Desain botol sering dipertahankan dalam satu keluarga wewangian. Perbedaan pada tulisan kecil, warna kaca, atau kotak luar dapat menunjukkan adanya edisi lain.'];
   subject=formats[0];aspect='ukuran dan jenis kemasan';check='nama varian';
   const grade=(text+' '+clean(p.concentration,40)).match(/\b(?:extrait de parfum|eau de parfum|eau de toilette|eau de cologne|extrait|parfum intense|EDP|EDT|EDC|EDP intense)\b/i)?.[0];
   const notes=fold(form+' '+text);
   put('Mengenal '+name,'Produk ini tercantum sebagai '+subject+(brand?' dari '+brand:'')+'. '+formats[1]+' Wewangian dipilih untuk memberi kesan aroma yang dapat dikenali selama dipakai. Dua orang bisa menyukai bagian yang berbeda dari satu rangkaian aroma yang sama.');
   put('Membaca nama lengkapnya','Pada nama “'+name+'”, pertahankan urutan kata dan angka ketika membandingkan pilihan. Tambahan seperti Intense, Absolu, Elixir, atau sebuah angka tahun, jika ada, bisa menunjukkan edisi tersendiri. Bila Anda mencari kembali aroma yang pernah dimiliki, foto tulisan pada bagian bawah botol lama membantu membedakan edisi yang memakai desain hampir sama.');
   put('Format yang akan diterima',(measures?'Ukuran yang tertulis pada entri ini mencakup '+measures+'. ':'Ukuran isi perlu dikonfirmasi dari label pada varian ini. ')+(unit?'Keterangan isi atau satuan di katalog berbunyi “'+unit+'”. ':'')+(dec||vial?'Mintalah foto wadah kecil yang dikirim beserta penjelasan mengenai tutup dan labelnya. Ukuran pada flakon yang dipakai untuk memperkenalkan aromanya dapat berbeda dari isi pesanan.':set?'Tanyakan apakah volume yang ditampilkan adalah jumlah keseluruhan atau ukuran satu bagian. Bila satu kotak berisi ukuran berbeda, minta rincian setiap item agar jelas apa yang akan diterima.':'Volume isi menunjukkan banyaknya cairan. Ruang kosong, dinding kaca tebal, bentuk dasar, dan leher flakon dapat membuat dua botol dengan volume sama tampak berbeda jauh.')+' Angka pada nama seri tetap perlu dibedakan dari angka dengan satuan ml.');
   put('Konsentrasi dan karakter', (grade?'Sebutan yang terbaca pada produk ini ialah '+grade+'. ':'Belum ada sebutan konsentrasi yang cukup jelas untuk varian ini. ')+'EDP lazim dipakai untuk eau de parfum, EDT untuk eau de toilette, dan EDC untuk eau de cologne. Dalam satu lini, perbedaan konsentrasi juga bisa disertai perubahan susunan aroma. Bila Anda menyukai kesan tertentu dari edisi lama, cocokkan nama konsentrasi pada label, lalu bandingkan aromanya sendiri.');
   put('Petunjuk aroma yang tersedia',(form&&!/belum|dikonfirmasi|konfirmasi|tersedia|hubungi|tidak ada/i.test(form)?'Keterangan katalog menyebut “'+form+'”. ':'Nama dan tampilan botol memberi identitas visual. Profil aroma terperinci untuk varian ini perlu dikonfirmasi. ')+'Gunakan nama bahan aroma sebagai gambaran kesan yang dapat tercium. Daftar kesan aroma tidak menjelaskan seluruh komposisi formula. Warna cairan dan gambar bunga atau buah pada dus juga tidak cukup untuk memastikan apa saja yang ada di dalamnya.');
   put('Kesan saat pertama dicoba',/citrus|bergamot|lemon|jeruk|orange|lime/.test(notes)?'Saat menilai kesan sitrus, bedakan rasa segar seperti kulit buah yang baru dikupas dari kesan manis menyerupai sari buah. Perhatikan apakah unsur segar tetap terasa saat bagian lain mulai muncul. Nama buah pada judul bisa menjadi petunjuk awal, sementara pengalaman mencium akan memperjelas bagian yang paling menonjol bagi Anda.':/vanill|vanil|caramel|cokelat|chocolate|coffee|kopi|gourmand/.test(notes)?'Saat menilai kesan manis, perhatikan apakah yang Anda cium terasa lembut seperti krim, hangat seperti gula panggang, atau cenderung kering. Dua parfum yang sama-sama mengingatkan pada vanila bisa mempunyai bobot berbeda. Catat apakah bagian manis tersebut tetap seimbang dengan unsur lain setelah kesan awal berlalu.':/rose|mawar|jasmine|melati|floral|bunga/.test(notes)?'Saat membandingkan kesan bunga, coba bedakan karakter kelopak yang ringan, aroma hijau seperti tangkai, dan kesan lembut menyerupai bedak. Satu nama bunga dapat muncul dengan kesan berbeda pada dua produk. Beri waktu hingga bagian pembuka mereda sebelum menentukan karakter yang paling Anda sukai.':'Ketika mencoba sebuah wewangian, kesan pertama biasanya datang dari bagian aroma yang mudah menguap. Perhatikan apakah kesan itu terasa terang, ringan, hangat, kering, atau padat. Cukup catat dua atau tiga kata yang mudah diingat. Anda dapat menggunakan kata yang sama untuk membandingkan pilihan ini dengan wewangian yang sudah dikenal.');
   put('Perubahan setelah pembukaan','Setelah kesan pertama mereda, cermati bagian yang paling mudah dikenali. Pada sebagian wewangian, satu karakter tetap terasa sejak awal. Pada yang lain, kesan segar berangsur memberi ruang bagi sisi yang lebih lembut atau hangat. Coba catat bagian yang masih Anda sukai saat aromanya sudah lebih tenang. Bagian inilah yang sering menemani pemakaian lebih lama.');
   put('Jarak aroma dan ketahanan','Ada dua hal yang sering tercampur saat membaca ulasan. Jarak aroma menggambarkan seberapa jauh orang di sekitar dapat menangkap wanginya. Ketahanan menggambarkan berapa lama aroma masih dapat dikenali. Sebuah parfum dapat tetap terasa dalam jarak dekat meskipun jejaknya di ruangan sudah samar. Kondisi sekitar dan cara pemakaian membuat pengalaman tiap orang berbeda.');
   put('Memilih untuk suasana sehari-hari','Untuk ruang kerja bersama, pertimbangkan bagaimana aromanya terasa saat Anda duduk berdekatan dengan orang lain. Untuk kegiatan di luar ruangan, bandingkan kesan yang tertinggal setelah berpindah dari tempat sejuk ke tempat hangat. Keterangan untuk pria, wanita, atau uniseks pada sebuah lini dapat membantu penelusuran katalog, sementara pilihan akhirnya mengikuti selera pemakai.');
   put('Bentuk flakon dan kelengkapan',(labelled(visual)?'Catatan visual produk menyebut “'+visual+'”. ':'')+'Perhatikan muka botol, leher, bagian penutup, dan bagian dasar. Pada foto depan, pantulan dan warna latar dapat menyamarkan tulisan konsentrasi. Foto dari sisi bawah atau samping sering memperlihatkan ukuran isi dengan lebih jelas. Jika Anda mengoleksi kemasan, tanyakan pula kondisi sudut dus, lapisan luar, dan aksesori yang menyertainya.');
   put('Mencoba sebelum memilih ukuran','Bila tersedia pilihan sampel dari edisi yang sama, gunakan nama lengkap dan konsentrasi sebagai acuan. Bandingkan dua pilihan pada kertas uji terpisah yang diberi nama. Periksa lagi kesannya pada kesempatan berikutnya agar penilaian tidak hanya bertumpu pada pembukaan. Jika ada beberapa edisi dalam satu lini, beri tanda khusus pada edisi yang sudah Anda coba.');
   put('Perbandingan harga yang setara','Untuk membandingkan dua ukuran, gunakan harga penawaran akhir dan volume bersih masing-masing. Harga per mililiter membantu ketika aroma, edisi, dan kondisi kemasannya sama. Pada set hadiah, pisahkan terlebih dahulu bagian parfum dari produk pendamping. Untuk dekant atau miniatur, jenis wadah ikut memengaruhi harga sehingga ukuran terkecil belum tentu paling ekonomis.');
   put('Jika disiapkan sebagai hadiah','Selain aroma, tanyakan bagaimana produk akan diterima. Pastikan ada kejelasan mengenai kemasan luar, tutup, isi paket, dan kondisi label. Jika penerima pernah menyebut nama parfum tertentu, cocokkan juga kata sesudah nama lini. Salah memilih satu edisi bisa menghasilkan pengalaman aroma yang berbeda walaupun tampilan botolnya sangat mirip.');
  }
  put('Merek dan rujukan katalog',(brand?'Nama merek yang terbaca untuk pilihan ini adalah '+brand+'. Cocokkan ejaan pada penawaran dengan tulisan di label. ':hint?'Pola kode '+sku+' mengarah ke '+hint+'. Ini petunjuk untuk pemeriksaan, dan merek pada unit masih perlu dikonfirmasi. ':'Merek belum dapat dipastikan dari catatan yang tersedia. Mintalah foto label yang memperlihatkan nama pembuat dan nomor produk secara bersamaan. ')+(code?'Gunakan '+code+' sebagai rujukan ketika menghubungi tim. ':'')+'Merek, nama penjual, dan kode internal dapat muncul di tempat yang berbeda. Tulisan pada materi promosi belum tentu menunjukkan siapa pembuat barang.');
  put('Pertanyaan yang bisa langsung dikirim','“Saya tertarik dengan '+name+(ref!==name?' ('+ref+')':'')+'. Bisakah tim mengirim foto label untuk varian yang ditawarkan, mengonfirmasi '+aspect+' serta '+check+', dan merinci isi satu paket? Mohon sertakan harga satuan, jumlah yang tersedia, perkiraan waktu pengiriman, dan informasi bila ada pilihan pengganti.” Tambahkan jumlah kebutuhan dan kota tujuan agar rincian pengiriman dapat disesuaikan.');
  put('Saat barang tiba','Cocokkan baris pada invoice dengan label sebelum membuang pengemas luar. Periksa nama varian, jumlah, dan keadaan kemasan. Jika ada perbedaan, simpan foto label, kemasan pengiriman, dan bagian yang perlu ditinjau. Sampaikan nomor pesanan lewat kontak resmi agar tim dapat membandingkannya dengan rincian yang disetujui.');
  const related=[...new Set([name,brand,cat,code,unit,measures,subject,lab?aspect:'karakter aroma',lab?check:'pilihan ukuran',lab?'alat dan bahan laboratorium':'katalog parfum', 'PT DINCORP INOVASI ASIA'].filter(Boolean))].join(' · ');
  const more=[
   ['Referensi foto untuk '+ref,'Satu foto keseluruhan menjelaskan bentuk umum, sedangkan foto label menjelaskan identitas. Bila ada perbedaan antara keduanya, minta foto ketiga yang memperlihatkan label dan barang dalam satu bidang. Dengan cara ini, Anda dapat menghubungkan tulisan yang terbaca dengan varian yang sedang ditawarkan dan membedakannya dari foto contoh satu seri.'],
   ['Informasi yang paling menentukan','Jika harus memilih satu hal untuk dikonfirmasi lebih dulu, gunakan '+aspect+' sebagai pembeda awal. Setelah cocok, bandingkan '+check+' dengan kebutuhan Anda. Simpan jawaban pemasok pada baris yang memuat '+ref+' supaya informasi dari dua pilihan tidak tertukar ketika penawaran diteruskan kepada rekan atau bagian pembelian.'],
   ['Pemesanan kembali','Untuk pesanan ulang, lampirkan catatan terakhir tentang '+ref+' dan tunjukkan bagian yang ingin dipertahankan. Sebutkan bila perubahan warna, bahan, bentuk, atau kemasan memerlukan persetujuan lebih dahulu. Mintalah daftar perbedaan apabila pemasok menginformasikan perubahan seri sejak transaksi sebelumnya.'],
   ['Rincian pengiriman','Untuk beberapa tujuan pengiriman, beri keterangan jumlah dan satuan per lokasi. Mintalah rincian apakah paket dapat dibagi sesuai tujuan atau harus dikirim dalam satu kemasan utuh. Informasi ini memudahkan penerima mencocokkan jumlah barang dengan pesanan semula.']
  ];
  let total=out.reduce((n,[h,v])=>n+h.length+v.length,0);
  for(const [h,v] of more){if(total>=6200)break;put(h,v);total+=h.length+v.length}
  put('Istilah pencarian terkait',related);
  return out;
 }
 function localGuide(p,lang){
  const i=['en','ms','fr','es'].indexOf(lang);
  if(i<0)return describe(p);
  const lab=p.lab!==false,ref=clean(p.sku,62)||clean(p.id,48),name=clean(p.title);
  const brand=identify(lab,p.original||name,p.brand,p.visual);
  const raw=clean(p.original||name),rows=[];
  const add=(h,t)=>rows.push([h[i],t[i]]);
  const model=Array.from(new Set([name,brand,ref].filter(Boolean))).join(' · ');
  add(['Identifying your selection','Kenali pilihan anda','Identifier la référence','Identificar la referencia'],[
   model+'. Use the complete name and reference when requesting a quote. A different suffix, letter or number can indicate another version.',
   model+'. Gunakan nama penuh dan kod rujukan semasa meminta sebut harga. Akhiran, huruf atau nombor yang berbeza boleh menunjukkan versi lain.',
   model+'. Indiquez le nom complet et la référence dans la demande de devis. Une lettre, un chiffre ou un suffixe différent peut désigner une autre version.',
   model+'. Incluye el nombre completo y la referencia en tu solicitud de presupuesto. Una letra, cifra o terminación distinta puede indicar otra versión.'
  ]);
  if(lab){
   const g=profile(raw,clean(p.category,85))[0];
   if(g==='bio'){
    add(['Reading the label','Membaca label','Lire l’étiquette','Leer la etiqueta'],[
     'Copy the complete designation, including brackets and plus signs. If the outer box lists only a product family, request a photograph of the label on the individual container.',
     'Salin nama lengkap termasuk kurungan dan tanda tambah. Jika kotak luar hanya menyatakan kumpulan produk, minta gambar label pada bekas individu.',
     'Recopiez la désignation complète, y compris les crochets et les signes plus. Si la boîte ne précise que la gamme, demandez une photo de l’étiquette du contenant individuel.',
     'Copia la denominación completa, incluidos los corchetes y los signos más. Si la caja solo indica la familia del producto, pide una foto de la etiqueta del envase individual.'
    ]);
    add(['Catalogue number and lot','Nombor katalog dan lot','Référence et lot','Referencia y lote'],[
     'The catalogue number identifies the item for reordering. The lot number identifies a production batch. Keep both, along with the brand and printed date, so that a later batch does not overwrite the earlier record.',
     'Nombor katalog mengenal pasti item untuk pesanan semula. Nombor lot mengenal pasti kelompok pengeluaran. Rekodkan kedua-duanya bersama jenama dan tarikh yang dicetak agar rekod lot terdahulu dapat dikekalkan.',
     'La référence permet de commander le même article. Le numéro de lot identifie une série de fabrication. Conservez les deux avec la marque et la date imprimée pour garder la trace des lots successifs.',
     'La referencia permite volver a pedir el artículo. El número de lote identifica una partida de producción. Registra ambos, junto con la marca y la fecha impresa, para conservar el historial de cada lote.'
    ]);
    add(['Product documentation','Dokumen produk','Documents du produit','Documentación del producto'],[
     'Request the information sheet for the quoted version. Where supplied, check the lot on the certificate of analysis against the package and retain the applicable safety data sheet.',
     'Minta helaian maklumat bagi versi yang ditawarkan. Jika disediakan, padankan lot pada sijil analisis dengan bungkusan dan simpan helaian data keselamatan yang berkaitan.',
     'Demandez la fiche de la version proposée. Le cas échéant, vérifiez que le lot du certificat d’analyse correspond à celui de l’emballage et conservez la fiche de données de sécurité applicable.',
     'Solicita la ficha de la versión ofertada. Cuando proceda, compara el lote del certificado de análisis con el del envase y conserva la ficha de datos de seguridad correspondiente.'
    ]);
   }else if(g==='set'){
    add(['Set contents','Kandungan set','Contenu du lot','Contenido del conjunto'],[
     'Ask for a written list of components. Match each part to the photograph and check the quantity supplied per set. Accessories pictured for scale may be separate.',
     'Minta senarai komponen bertulis. Padankan setiap bahagian dengan foto dan semak jumlah dalam setiap set. Aksesori dalam foto mungkin dijual berasingan.',
     'Demandez la liste écrite des composants. Repérez chaque pièce sur la photo et vérifiez la quantité fournie par lot. Les accessoires illustrés peuvent être vendus séparément.',
     'Pide una lista escrita de componentes. Identifica cada pieza en la foto y comprueba cuántas incluye cada conjunto. Los accesorios de la imagen pueden venderse por separado.'
    ]);
    add(['Quantities and replacements','Kuantiti dan penggantian','Quantités et pièces de rechange','Cantidades y repuestos'],[
     'Count the parts needed at each workstation and identify any shared components. For a replacement, state the original set, the part required, connection dimensions and any colour used to distinguish parts.',
     'Kira bilangan bahagian bagi setiap stesen kerja dan kenal pasti komponen yang dikongsi. Untuk penggantian, nyatakan set asal, bahagian yang diperlukan, ukuran sambungan serta warna jika penting.',
     'Comptez les pièces par poste et repérez celles qui sont partagées. Pour un remplacement, précisez le lot initial, la pièce, les dimensions du raccord et la couleur si elle sert de repère.',
     'Cuenta las piezas por puesto e identifica las que se comparten. Para un repuesto, indica el conjunto original, la pieza, las medidas de conexión y el color si permite distinguirla.'
    ]);
   }else{
    const checks={
     optik:['mount, thread and compatible optical models','pelekap, ulir dan model optik yang serasi','monture, filetage et modèles optiques compatibles','montura, rosca y modelos ópticos compatibles'],
     ukur:['measuring range, display and supplied probes','julat ukuran, paparan dan prob yang dibekalkan','plage de mesure, afficheur et sondes fournies','rango de medición, pantalla y sondas incluidas'],
     mesin:['footprint, opening clearance and connector positions','ruang tapak, ruang bukaan dan kedudukan penyambung','encombrement, dégagement à l’ouverture et position des connecteurs','espacio de instalación, apertura y posición de los conectores'],
     cair:['rated volume, scale and accessory dimensions','isipadu terkadar, skala dan ukuran aksesori','volume nominal, graduations et dimensions des accessoires','volumen nominal, graduación y medidas de los accesorios'],
     wadah:['outside diameter, height with lid and rack spacing','diameter luar, tinggi termasuk penutup dan jarak rak','diamètre extérieur, hauteur avec couvercle et espacement du support','diámetro exterior, altura con tapa y espacio en el soporte'],
     mekanik:['mounting points, fasteners and space for moving parts','titik pemasangan, pengikat serta ruang bahagian bergerak','points de fixation, attaches et débattement des pièces mobiles','puntos de montaje, fijaciones y espacio para piezas móviles']
    }[g]||['material, dimensions and pack contents','bahan, dimensi dan kandungan pek','matière, dimensions et contenu de l’emballage','material, dimensiones y contenido del paquete'];
    add(['Compatibility','Keserasian','Compatibilité','Compatibilidad'],[
     'Compare the supplier’s specifications with your requirements for '+checks[0]+'. If you are replacing one part, include the model of the existing equipment and a photo of the connection.',
     'Bandingkan spesifikasi pembekal dengan keperluan anda dari segi '+checks[1]+'. Untuk menggantikan satu bahagian, sertakan model peralatan sedia ada dan foto sambungan.',
     'Vérifiez les points suivants sur la fiche du fournisseur : '+checks[2]+'. Pour remplacer une pièce, indiquez le modèle de l’équipement existant et joignez une photo du raccord.',
     'Comprueba estos datos en la ficha del proveedor: '+checks[3]+'. Si vas a sustituir una pieza, indica el modelo del equipo existente y adjunta una foto de la conexión.'
    ]);
    add(['Material and finish','Bahan dan kemasan','Matière et finition','Material y acabado'],[
     'Confirm which part the material description refers to. Ask for a dimensioned drawing if the outside measurements or clearance matter. A photograph alone cannot establish the finish or exact dimensions.',
     'Sahkan bahagian yang dirujuk dalam keterangan bahan. Minta lukisan berdimensi jika ukuran luar atau ruang kelegaan penting. Foto sahaja tidak dapat memastikan kemasan atau ukuran tepat.',
     'Vérifiez à quelle pièce se rapporte la matière indiquée. Demandez un plan coté si les dimensions extérieures ou le jeu disponible sont déterminants. La photo seule ne permet pas de vérifier la finition ou les cotes.',
     'Comprueba a qué pieza se refiere el material indicado. Pide un plano acotado si importan las dimensiones exteriores o el espacio libre. Una foto por sí sola no confirma el acabado ni las medidas exactas.'
    ]);
   }
   add(['Comparing pack sizes','Membandingkan saiz pek','Comparer les conditionnements','Comparar presentaciones'],[
    'Check whether each figure describes the net amount per container, the number of containers or the total per box. Compare quotations using the same units. Include accessories and delivery when calculating the cost per usable unit.',
    'Semak sama ada angka menunjukkan kandungan bersih setiap bekas, bilangan bekas atau jumlah sekotak. Gunakan unit yang sama bagi setiap sebut harga. Masukkan kos aksesori dan penghantaran dalam kos seunit.',
    'Vérifiez si le chiffre indique le contenu net par récipient, le nombre de récipients ou le total de la boîte. Comparez les devis dans la même unité et tenez compte des accessoires et du transport.',
    'Comprueba si la cifra indica el contenido neto por envase, el número de envases o el total por caja. Compara las ofertas con las mismas unidades e incluye accesorios y transporte en el coste unitario.'
   ]);
   add(['Alternative models','Model alternatif','Modèles de remplacement','Modelos alternativos'],[
    'Have each alternative listed on a separate line with its own reference. Ask the supplier to identify changes in dimensions, material, quantity and included parts before confirming a substitution.',
    'Minta setiap pilihan disenaraikan secara berasingan dengan kodnya sendiri. Semak perubahan dimensi, bahan, kuantiti dan bahagian yang disertakan sebelum bersetuju dengan penggantian.',
    'Demandez une ligne et une référence distinctes pour chaque option. Faites préciser les changements de dimensions, de matière, de quantité et de pièces fournies avant de valider un remplacement.',
    'Pide que cada alternativa aparezca en una línea independiente con su referencia. Antes de aceptar un cambio, confirma las diferencias de dimensiones, material, cantidad y piezas incluidas.'
   ]);
  }else{
   const t=fold(raw),format=/decant|dekant|travel spray/.test(t)?['decant','dekant','décant','decant']:/tester|penguji/.test(t)?['tester','penguji','testeur','probador']:/vial|sample|sampel|miniatur/.test(t)?['sample or miniature','sampel atau miniatur','échantillon ou miniature','muestra o miniatura']:['fragrance','wangian','parfum','perfume'];
   const size=(raw+' '+clean(p.unit,50)).match(/\d+(?:[.,]\d+)?\s*ml\b/i)?.[0]||'';
   const grade=(raw+' '+clean(p.concentration,48)).match(/\b(?:extrait de parfum|eau de parfum|eau de toilette|eau de cologne|EDP|EDT|EDC|extrait)\b/i)?.[0]||'';
   const label=[format[i],size,grade].filter(Boolean).join(' · ');
   add(['Bottle and presentation','Botol dan pembungkusan','Flacon et présentation','Frasco y presentación'],[
    label+'. Check the edition, volume and type of container. A photograph of the original bottle may illustrate the scent offered in a smaller spray. Confirm the actual bottle, cap, box and seal.',
    label+'. Semak edisi, isi padu dan jenis bekas. Foto botol asal mungkin digunakan bagi wangian yang dijual dalam semburan kecil. Sahkan botol sebenar, penutup, kotak dan pengedap.',
    label+'. Vérifiez l’édition, le volume et le conditionnement. La photo du flacon d’origine peut illustrer une fragrance vendue en petit vaporisateur. Confirmez le flacon livré, le bouchon, la boîte et le scellé.',
    label+'. Verifica la edición, el volumen y el tipo de envase. La foto del frasco original puede ilustrar una fragancia vendida en un atomizador pequeño. Confirma el frasco que recibirás, la tapa, la caja y el precinto.'
   ]);
   add(['Concentration and character','Kepekatan dan karakter','Concentration et caractère','Concentración y carácter'],[
    'Keep the concentration and edition in the name when comparing offers. A different concentration can change the balance of the notes. The designation alone cannot predict how long a fragrance will last on you.',
    'Kekalkan nama edisi dan kepekatan semasa membandingkan tawaran. Kepekatan yang berbeza boleh mengubah keseimbangan nota wangian. Tempoh wangian pada kulit anda tidak dapat ditentukan melalui nama sahaja.',
    'Conservez la concentration et l’édition dans le nom pour comparer les offres. La concentration peut changer l’équilibre des notes. La seule appellation ne permet pas de prévoir la tenue sur votre peau.',
    'Conserva la concentración y la edición en el nombre al comparar ofertas. La concentración puede cambiar el equilibrio de las notas. La denominación por sí sola no predice cuánto durará en tu piel.'
   ]);
   add(['From first impression to dry-down','Daripada semburan awal hingga nota akhir','De l’ouverture au fond','De la salida al fondo'],[
    'If a sample of this edition is available, compare the first impression with the notes that remain later. Record which accords you enjoy and any that feel too strong in your usual surroundings.',
    'Jika sampel edisi ini tersedia, bandingkan kesan awal dengan nota yang kekal kemudian. Catat gabungan yang anda sukai dan aroma yang terasa terlalu kuat dalam persekitaran harian.',
    'Si un échantillon de cette édition est disponible, comparez la première impression aux notes qui persistent. Notez les accords que vous appréciez et ceux qui semblent trop puissants dans votre environnement habituel.',
    'Si hay una muestra de esta edición, compara la primera impresión con las notas que permanecen más tarde. Anota los acordes que disfrutas y los que resultan demasiado intensos en tu entorno habitual.'
   ]);
   add(['Projection and wear time','Sebaran dan ketahanan','Sillage et tenue','Proyección y duración'],[
    'Projection describes how far the scent travels. Wear time describes how long it remains noticeable. For shared spaces, consider the impression at close range and how it changes throughout the day.',
    'Sebaran ialah jarak wangian dapat dihidu. Ketahanan ialah tempoh wangian masih dapat dikesan. Untuk ruang bersama, pertimbangkan kesan pada jarak dekat dan perubahannya sepanjang hari.',
    'Le sillage décrit la diffusion du parfum. La tenue indique combien de temps il reste perceptible. Dans un espace partagé, appréciez son effet à courte distance et son évolution au fil de la journée.',
    'La proyección describe hasta dónde llega el aroma. La duración indica cuánto tiempo se percibe. En espacios compartidos, valora su intensidad de cerca y cómo cambia durante el día.'
   ]);
   add(['Comparing prices','Membandingkan harga','Comparer les prix','Comparar precios'],[
    'Divide the quoted price by the confirmed volume to compare the cost per millilitre of the same edition. For a gift, confirm packaging condition, accessories and delivery date separately.',
    'Bahagikan harga tawaran dengan isi padu yang disahkan untuk membandingkan harga setiap mililiter bagi edisi yang sama. Untuk hadiah, sahkan keadaan bungkusan, aksesori dan tarikh penghantaran.',
    'Divisez le prix proposé par le volume confirmé pour comparer le prix au millilitre de la même édition. Pour un cadeau, vérifiez aussi l’état du coffret, les accessoires et la date de livraison.',
    'Divide el precio ofertado por el volumen confirmado para comparar el precio por mililitro de la misma edición. Si es un regalo, pregunta también por el estado de la caja, los accesorios y la fecha de entrega.'
   ]);
  }
  add(['Request a quotation','Minta sebut harga','Demander un devis','Solicitar presupuesto'],[
   'I am interested in '+model+'. Could you send a photo of the label, confirm the contents and availability, and quote the total including applicable taxes and delivery?',
   'Saya berminat dengan '+model+'. Boleh berikan gambar label, sahkan kandungan serta ketersediaan dan nyatakan jumlah harga termasuk cukai yang berkenaan dan penghantaran?',
   'Je souhaite obtenir un devis pour '+model+'. Pourriez-vous joindre une photo de l’étiquette, confirmer le contenu et la disponibilité, et préciser le prix total avec les taxes applicables et la livraison ?',
   'Me interesa '+model+'. ¿Podrían enviarme una foto de la etiqueta, confirmar el contenido y la disponibilidad e indicar el precio total con los impuestos aplicables y el envío?'
  ]);
  add(['On delivery','Semasa penerimaan','À la réception','Al recibir el pedido'],[
   'Match the label, reference and quantity to the invoice before discarding the packaging. Photograph any discrepancy and keep the order details for follow-up or reordering.',
   'Padankan label, rujukan dan kuantiti dengan invois sebelum membuang bungkusan. Ambil gambar jika ada perbezaan dan simpan maklumat pesanan untuk susulan atau pesanan semula.',
   'Avant de jeter l’emballage, comparez l’étiquette, la référence et la quantité à la facture. Photographiez tout écart et gardez les détails de commande pour le suivi ou le réassort.',
   'Antes de desechar el embalaje, compara la etiqueta, la referencia y la cantidad con la factura. Fotografía cualquier diferencia y conserva los datos para consultas o futuros pedidos.'
  ]);
  return rows;
 }
 const sources=new WeakMap();
 function refresh(lang){
  for(const section of document.querySelectorAll('[data-product-guide]')){
   const source=sources.get(section);
   if(source&&section.lang!==lang)mount(source.node,source.p,lang);
  }
 }
 function mount(node,p,lang=document.documentElement.lang){
  if(!node)return;
  const section=document.createElement('section');
  if(!['en','ms','fr','es'].includes(lang))lang='id';
  sources.set(section,{node,p});
  section.lang=lang;section.setAttribute('data-dirac-no-translate','');section.setAttribute('data-product-guide','');
  const local=lang==='id'?p:{...p,title:globalThis.SiteCoreI18n?.text?.(p.title)||p.title};
  for(const [h,v] of localGuide(local,lang)){
   const a=document.createElement('h3'),b=document.createElement('p');
   a.textContent=h;b.textContent=v;section.append(a,b);
  }
  if(node.tagName==='P'){
   const old=node.nextElementSibling;
   if(old?.hasAttribute('data-product-guide'))old.replaceWith(section);else node.after(section);
  }else{
   const old=node.querySelector('[data-product-guide]');
   if(old)old.replaceWith(section);else node.append(section);
  }
 }
 return Object.freeze({identify,possible,describe,mount,refresh,facets:null});
})();

(() => {
  'use strict';

  const catalog = document.querySelector('[data-catalog]');
  if (!catalog) return;

  const languages = ['id', 'en', 'ms', 'fr', 'es'];
  const seriesNames = ['hutanlab', 'ombaklab', 'mentarilab', 'langitlab', 'kayulab', 'kapaslab',
    'embunlab', 'daunalab', 'cahayalab', 'bumilab', 'batulab', 'awanlab', 'ularlab', 'jendelalab',
    'arunalab', 'bayulab', 'rantalab', 'pijarlab'];
  const start = Number(catalog.dataset.start);
  const count = Number(catalog.dataset.count);
  const ogLanguages = {id: 'id_ID', en: 'en_US', ms: 'ms_MY', fr: 'fr_FR', es: 'es_ES'};
  const copy = {
    id: {photo: 'Foto belum tersedia', expand: 'Deskripsi produk', loading: 'Memuat informasi produk…', unavailable: 'Informasi produk belum tersedia. Muat ulang halaman untuk mencoba lagi.', invalid: 'Kode produk tidak ditemukan dalam seri ini.'},
    en: {photo: 'Photo unavailable', expand: 'Product description', loading: 'Loading product information…', unavailable: 'Product information is unavailable. Reload the page to try again.', invalid: 'This product code was not found in the series.'},
    ms: {photo: 'Foto belum tersedia', expand: 'Penerangan produk', loading: 'Memuatkan maklumat produk…', unavailable: 'Maklumat produk belum tersedia. Muat semula halaman untuk mencuba lagi.', invalid: 'Kod produk ini tidak ditemui dalam siri ini.'},
    fr: {photo: 'Photo indisponible', expand: 'Description du produit', loading: 'Chargement des informations produit…', unavailable: 'Les informations produit sont indisponibles. Rechargez la page pour réessayer.', invalid: 'Ce code produit est introuvable dans cette série.'},
    es: {photo: 'Foto no disponible', expand: 'Descripción del producto', loading: 'Cargando información del producto…', unavailable: 'La información del producto no está disponible. Recarga la página para volver a intentarlo.', invalid: 'Este código de producto no figura en la serie.'},
  };
  const series = seriesNames.includes(catalog.dataset.series) ? catalog.dataset.series : '';
  const page = new URL(location.href);
  page.search = '';
  page.hash = '';
  const root = document.documentElement;
  const list = catalog.querySelector('[data-catalog-list]');
  const listPosition = document.createComment('catalog-list');
  list?.before(listPosition);
  const detail = catalog.querySelector('[data-catalog-detail]');
  const detailBack = catalog.querySelector('[data-detail-back]');
  const detailTitle = catalog.querySelector('[data-detail-title]');
  const detailImage = catalog.querySelector('[data-detail-image]');
  const detailDescription = catalog.querySelector('[data-detail-description]');
  const detailFacts = catalog.querySelector('[data-detail-facts]');
  const detailStatus = catalog.querySelector('[data-detail-status]');
  const detailPrice = catalog.querySelector('[data-detail-price]');
  const detailContact = catalog.querySelector('[data-detail-contact]');
  const searchBox = document.querySelector('[data-catalog-search]');
  const search = searchBox?.matches('input') ? searchBox : searchBox?.querySelector('input');
  const empty = catalog.querySelector('[data-catalog-empty], [data-catalog-no-results]');
  const localeControl = document.querySelector('select[data-catalog-language]');
  const languageLinks = document.querySelectorAll('a[data-catalog-language]');
  const cards = new Map();

  for (const card of catalog.querySelectorAll('[data-product-card]')) {
    const key = card.dataset.productCard;
    if (!isProductKey(key) || cards.has(key)) continue;
    const name = card.querySelector('[data-card-name]');
    const summary = card.querySelector('[data-card-summary]');
    cards.set(key, {
      card,
      name,
      summary,
      category: card.querySelector('[data-card-category]'),
      price: card.querySelector('[data-card-price]'),
      contact: card.querySelector('[data-card-contact]'),
      image: card.querySelector('img[data-catalog-image]'),
      link: card.querySelector('a[data-product]'),
      expander: card.querySelector('details[data-card-expander]'),
      description: card.querySelector('[data-card-description]'),
      descriptionLanguage: 'id',
    });
  }

  const meta = (key, kind = 'name') => document.head.querySelector(`meta[${kind}="${key}"]`);
  const initial = {
    title: document.title,
    summary: meta('description')?.content ?? '',
    keywords: meta('keywords')?.content ?? '',
    robots: meta('robots')?.content ?? 'index,follow',
    ogImage: meta('og:image', 'property')?.content ?? '',
    ogAlt: meta('og:image:alt', 'property')?.content ?? '',
    twitterImage: meta('twitter:image')?.content ?? '',
    twitterAlt: meta('twitter:image:alt')?.content ?? '',
    twitterCard: meta('twitter:card')?.content ?? 'summary',
  };
  let language = 'id';
  let cardsLanguage = 'id';
  let rowPromise;
  let renderVersion = 0;
  let firstRender = true;

  function isProductKey(value) {
    if (!series || typeof value !== 'string' || !value.startsWith(series)) return false;
    return /^(?:[1-9][0-9]{0,2}|1000)$/.test(value.slice(series.length));
  }

  function productNumber(key) {
    return Number(key.slice(series.length));
  }

  function routeURL(key, lang) {
    const target = new URL(page.href);
    if (key) target.searchParams.set('produk', key);
    if (lang !== 'id') target.searchParams.set('lang', lang);
    return target;
  }

  function productRequest() {
    const params = new URLSearchParams(location.search);
    const products = params.getAll('produk');
    const choices = params.getAll('lang');
    let saved;
    if (!choices.length) {
      try { saved = localStorage.getItem('dirac.site.language.v1'); } catch {}
    }
    const lang = choices.length
      ? (choices.length === 1 && languages.includes(choices[0]) ? choices[0] : 'id')
      : (languages.includes(saved) ? saved : 'id');
    const key = products.length === 1 && cards.has(products[0]) ? products[0] : '';
    return {key, lang, invalid: Boolean(series && products.length && !key)};
  }

  function text(node, value) {
    if (node) node.textContent = value;
  }

  function setMeta(key, value, kind = 'name') {
    let node = meta(key, kind);
    if (!value) {
      node?.remove();
      return;
    }
    if (!node) {
      node = document.createElement('meta');
      node.setAttribute(kind, key);
      document.head.append(node);
    }
    node.content = value;
  }

  function applyMetadata(key, entry, image, invalid = false) {
    const listingTitle = catalog.getAttribute(`data-title-${language}`) || initial.title;
    const listingSummary = catalog.getAttribute(`data-summary-${language}`) || initial.summary;
    const listingKeywords = catalog.getAttribute(`data-keywords-${language}`) || initial.keywords;
    const target = routeURL(key, language);
    const title = entry?.title || listingTitle;
    const fieldTerms=(entry?.facts||[]).filter(f=>['brand','sku','mpn','category','size'].includes(f[2])).map(f=>f[1]);
    const terms=entry?[...new Set([entry.name,key,...fieldTerms,...(entry.keywords||'').split(/,\s+/),'Sidoarjo','Jawa Timur','Indonesia'].filter(Boolean))].join(', '):listingKeywords;
    const summary = entry?.summary || listingSummary;
    document.title = title;
    setMeta('description', summary);
    setMeta('keywords', terms);
    setMeta('robots', invalid ? 'noindex,follow' : initial.robots);
    setMeta('og:title', title, 'property');
    setMeta('og:description', summary, 'property');
    setMeta('og:url', target.href, 'property');
    setMeta('og:locale', ogLanguages[language], 'property');
    const otherLocales=Object.values(ogLanguages).filter(v=>v!==ogLanguages[language]);
    document.head.querySelectorAll('meta[property="og:locale:alternate"]').forEach((tag,i)=>{
      if(otherLocales[i]&&tag.content!==otherLocales[i])tag.content=otherLocales[i];
    });
    setMeta('og:type', entry ? 'product' : 'website', 'property');
    setMeta('og:image', entry && image === '' ? '' : image || initial.ogImage, 'property');
    setMeta('og:image:alt', entry && image === '' ? '' : entry?.alt || initial.ogAlt, 'property');
    setMeta('twitter:title', title);
    setMeta('twitter:description', summary);
    setMeta('twitter:image', entry && image === '' ? '' : image || initial.twitterImage);
    setMeta('twitter:image:alt', entry && image === '' ? '' : entry?.alt || initial.twitterAlt);
    setMeta('twitter:card', entry && image === '' ? 'summary' : image ? 'summary_large_image' : initial.twitterCard);

    let canonical = document.head.querySelector('link[rel=canonical]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.append(canonical);
    }
    canonical.href = target.href;
    const main = document.querySelector('main');
    if (main && (!main.hasAttribute('itemscope') || main.hasAttribute('data-catalog-page'))) {
      const props = main.querySelectorAll(':scope > [data-catalog-field]');
      props.forEach(field => field.remove());const product=detail?.querySelector('article[itemscope]');if(product){if(entry&&!invalid){product.setAttribute('itemprop','mainEntity');product.setAttribute('itemtype','https://schema.org/Product');product.setAttribute('itemid',target.href+'#product')}else{product.removeAttribute('itemprop');product.removeAttribute('itemid');product.setAttribute('itemtype','https://schema.org/ItemPage')}}
      if (invalid || key && !entry) {
        main.removeAttribute('itemscope');
        main.removeAttribute('itemtype');
        main.removeAttribute('data-catalog-page');
      } else {
        main.setAttribute('itemscope', '');
        main.setAttribute('data-catalog-page', '');
        main.setAttribute('itemtype', entry ? 'https://schema.org/ItemPage' : 'https://schema.org/CollectionPage');
        const fields = {name: entry?.name || title, description: summary, inLanguage: language, url: target.href, keywords: terms};
        if (entry) fields.isPartOf = routeURL('', language).href;
        Object.entries(fields).forEach(([name, value]) => {
          const url = name === 'url' || name === 'isPartOf';
          const field = document.createElement(url ? 'link' : 'meta');
          field.setAttribute('data-catalog-field', '');
          field.setAttribute('itemprop', name);
          field.setAttribute(url ? 'href' : 'content', value);
          main.append(field);
        });
      }
    }


    for (const lang of [...languages, 'x-default']) {
      let link = document.head.querySelector(`link[rel=alternate][hreflang="${lang}"]`);
      if (!link) {
        link = document.createElement('link');
        link.rel = 'alternate';
        link.hreflang = lang;
        document.head.append(link);
      }
      link.href = routeURL(key, lang === 'x-default' ? 'id' : lang).href;
    }
  }

  function applyTheme(dark, toggle) {
    root.setAttribute('data-dirac-theme', dark ? 'dark' : 'light');
    toggle.setAttribute('aria-pressed', String(dark));
  }

  const toggle = document.querySelector('[data-catalog-theme]');
  if (toggle) {
    const themeKey = 'dirac.site.theme.v1';
    let theme = null;
    try { theme = localStorage.getItem(themeKey); } catch {}
    applyTheme(theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches, toggle);
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      const dark = root.getAttribute('data-dirac-theme') !== 'dark';
      applyTheme(dark, toggle);
      try { localStorage.setItem(themeKey, dark ? 'dark' : 'light'); } catch {}
    });
  }

  function applyLanguage(nextLanguage, key) {
    const changed = firstRender || language !== nextLanguage;
    firstRender = false;
    language = nextLanguage;
    if (changed) {
      root.lang = language;
      try { localStorage.setItem('dirac.site.language.v1', language); } catch {}
      for (const node of document.querySelectorAll('[data-l10n-id], [data-l10n-key]')) {
        const wanted = node.getAttribute(`data-l10n-${language}`) ?? copy[language][node.dataset.l10nKey];
        if (typeof wanted === 'string') text(node, wanted);
      }
      for (const node of document.querySelectorAll('[data-l10n-aria-label-id], [data-l10n-placeholder-id], [data-l10n-alt-id], [data-l10n-title-id]')) {
        for (const attribute of ['aria-label', 'placeholder', 'alt', 'title']) {
          const wanted = node.getAttribute(`data-l10n-${attribute}-${language}`);
          if (wanted !== null) node.setAttribute(attribute, wanted);
        }
      }
      for (const link of document.querySelectorAll('a[data-keep-language], a[href*="laboratorium.html"], a[href*="parfum-"], a[href*="kontak.html"]')) {
        const href = link.getAttribute('href');
        if (!href || href.startsWith('#')) continue;
        const target = new URL(href, page);
        if (target.origin !== page.origin) continue;
        if (language === 'id') target.searchParams.delete('lang');
        else target.searchParams.set('lang', language);
        link.href = target.href;
      }
      for (const [product, card] of cards) {
        if (card.link) card.link.href = routeURL(product, language).href;
        if (card.description) card.description.hidden = card.descriptionLanguage !== language;
      }
    }
    if (localeControl) localeControl.value = language;
    for (const link of languageLinks) {
      const next = link.dataset.catalogLanguage;
      if (!languages.includes(next)) continue;
      link.href = routeURL(key, next).href;
      if (next === language) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    if (detailBack) detailBack.href = routeURL('', language).href;
  }

  function localImageError(img) {
    if (!(img instanceof HTMLImageElement)) return;
    const filename = img.getAttribute('data-catalog-image');
    if (!filename || !filename.endsWith('.webp') || !isProductKey(filename.slice(0, -5))) return;
    if (img.hasAttribute('data-catalog-local')) {
      img.setAttribute('data-missing', '');
      return;
    }
    img.setAttribute('data-catalog-local', '');
    img.src = new URL(`./${filename}`, page).href;
  }

  document.addEventListener('error', event => localImageError(event.target), true);
  for (const img of catalog.querySelectorAll('img[data-catalog-image]')) {
    if (img.getAttribute('src') && img.complete && !img.naturalWidth) localImageError(img);
  }

  async function readExact(stream, size) {
    if (!stream) throw new Error('Missing catalogue body');
    const result = new Uint8Array(size);
    const reader = stream.getReader();
    let offset = 0;
    try {
      while (offset < size) {
        const {done, value} = await reader.read();
        if (done || !value?.length || value.length > size - offset) throw new Error('Incorrect catalogue length');
        result.set(value, offset);
        offset += value.length;
      }
      if (!(await reader.read()).done) throw new Error('Unexpected trailing catalogue bytes');
      return result;
    } catch (error) {
      try { await reader.cancel(); } catch {}
      throw error;
    } finally {
      reader.releaseLock();
    }
  }

  async function unpackRows() {
    const file = `./katalog-${series}${start === 1 ? '' : '-2'}-data.json`;
    const source = new URL(file, page);
    const compressedSize = Number(catalog.dataset.size);
    const expandedSize = Number(catalog.dataset.expandedSize);
    const digest = (catalog.dataset.sha512 || '').replace(/^sha512-/, '');
    if (!series || ![1, 501].includes(start) || count !== 500 ||
        !catalog.dataset.src || new URL(catalog.dataset.src, page).href !== source.href ||
        !Number.isSafeInteger(compressedSize) || compressedSize <= 0 || compressedSize >= 1900000 ||
        !Number.isSafeInteger(expandedSize) || expandedSize <= 0 || expandedSize > 16000000 ||
        !/^[A-Za-z0-9+/]{86}==$/.test(digest)) {
      throw new Error('Invalid catalogue data seal');
    }

    const response = await fetch(source, {mode: 'same-origin', credentials: 'omit', redirect: 'error'});
    if (response.status !== 200 || response.redirected || (response.url && response.url !== source.href)) {
      throw new Error('Catalogue data request failed');
    }
    const sealed = await readExact(response.body, compressedSize);
    const sum = new Uint8Array(await crypto.subtle.digest('SHA-512', sealed));
    if (btoa(String.fromCharCode(...sum)) !== digest) throw new Error('Catalogue hash does not match');

    const decoder = new TextDecoder('utf-8', {fatal: true});
    const envelope = JSON.parse(decoder.decode(sealed));
    if (envelope.encoding !== 'deflate-base64-v1' || envelope.size !== expandedSize || typeof envelope.data !== 'string') {
      throw new Error('Invalid catalogue data envelope');
    }
    const compressed = typeof Uint8Array.fromBase64 === 'function' ? Uint8Array.fromBase64(envelope.data) : Uint8Array.from(atob(envelope.data), character => character.charCodeAt(0));
    const expanded = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate'));
    const payload = JSON.parse(decoder.decode(await readExact(expanded, expandedSize)));
    if (payload.series !== series || !Array.isArray(payload.records) || payload.records.length !== count ||
        payload.records.some((record, index) => record?.id !== start + index)) {
      throw new Error('Invalid catalogue record sequence');
    }
    return payload.records;
  }

  function rows() {
    rowPromise ??= unpackRows().catch(error => {
      rowPromise = null;
      throw error;
    });
    return rowPromise;
  }

  const reviewedProductCategories = {
    langitlab672: ['Disposable Cap', 'P108061217', 'hair'],
    kapaslab190: ['PROSHARE Color Disposable Cap', 'P108212042', 'hair'],
    bumilab67: ['CELLUCAP Disposable Lab Coat', 'P116026431', 'coat'],
    embunlab940: ['CELLUCAP Lab Coat Polypropylene', 'P116040237', 'coat'],
    mentarilab738: ['Mobcap White', 'P110813923', 'hair'],
    awanlab309: ['Nurse Cap - Disposable', 'EISCO:BI0364', 'hair'],
    jendelalab719: ['Nurse Cap', 'P107051666', 'hair'],
  };
  const reviewedPriceLabels = {"langitlab672":{"id":["4.159.870","363.870"],"en":["4,159,870","363,870"],"ms":["4,159,870","363,870"],"fr":["4 159 870","363 870"],"es":["4.159.870","363.870"]},"kapaslab190":{"id":["1.819.870","531.700"],"en":["1,819,870","531,700"],"ms":["1,819,870","531,700"],"fr":["1 819 870","531 700"],"es":["1.819.870","531.700"]}};
  const reviewedLabels = {"hair":{"id":"Penutup kepala sekali pakai","en":"Disposable hair covering","ms":"Penutup kepala pakai buang","fr":"Coiffe à usage unique","es":"Gorro desechable"},"coat":{"id":"Jas laboratorium","en":"Laboratory coats","ms":"Kot makmal","fr":"Blouses de laboratoire","es":"Batas de laboratorio"}};
  const reviewedDescriptions = {"hair":{"id":"Produk ini adalah penutup kepala sekali pakai, bukan botol atau wadah. Periksa jenis bahan, ukuran, jumlah per kemasan, dan petunjuk penggunaan dari pemasok sebelum memesan.","en":"This item is a disposable hair covering, not a bottle or container. Confirm material, size, pack quantity and instructions with the supplier before ordering.","ms":"Produk ini ialah penutup kepala pakai buang, bukan botol atau bekas. Sahkan bahan, saiz, kuantiti pek dan arahan penggunaan dengan pembekal sebelum membuat pesanan.","fr":"Ce produit est une coiffe à usage unique, et non un flacon ou récipient. Vérifiez la matière, la taille, la quantité par paquet et les consignes auprès du fournisseur.","es":"Este artículo es un gorro desechable, no una botella ni un recipiente. Confirma el material, la talla, las unidades por paquete y las instrucciones con el proveedor."},"coat":{"id":"Produk ini adalah jas laboratorium, bukan botol atau wadah. Periksa bahan, ukuran, jenis penutupan, jumlah per kemasan, dan persyaratan penggunaan dari pemasok sebelum memesan.","en":"This item is a laboratory coat, not a bottle or container. Confirm material, size, fastening, pack quantity and usage requirements with the supplier before ordering.","ms":"Produk ini ialah kot makmal, bukan botol atau bekas. Sahkan bahan, saiz, penutup pakaian, kuantiti pek dan syarat penggunaan dengan pembekal.","fr":"Ce produit est une blouse de laboratoire, et non un flacon ou récipient. Vérifiez la matière, la taille, la fermeture, la quantité par paquet et les consignes.","es":"Este artículo es una bata de laboratorio, no una botella ni un recipiente. Confirma material, talla, cierre, cantidad por paquete y requisitos de uso con el proveedor."}};

  const equipmentNames = new Map([["Magnetic Stirrer Standar Digital",["Magnetic Stirrer Standar Digital","Standard digital magnetic stirrer","Pengacau magnet digital standard","Agitateur magnétique numérique standard","Agitador magnético digital estándar"]],["Adapter Standar",["Adapter Standar","Standard adapter","Penyesuai standard","Adaptateur standard","Adaptador estándar"]],["Finntip Filter Tip Standar",["Finntip Filter Tip Standar","Standard Finntip filter tip","Hujung pipet berpenapis Finntip standard","Pointe filtrante Finntip standard","Punta con filtro Finntip estándar"]],["Duckboard untuk Stirring Water Bath",["Duckboard untuk Stirring Water Bath","Platform for a stirred water bath","Pelantar untuk tab mandi air makmal berpengacau","Plateforme pour bain-marie à agitation","Plataforma para baño de agua con agitación"]],["Pinset Lapis Karet (Non-slip, scratch-resistant forceps)",["Pinset Lapis Karet (Non-slip, scratch-resistant forceps)","Rubber-coated forceps (non-slip, scratch-resistant)","Penyepit bersalut getah (antigelincir, tahan calar)","Pince caoutchoutée antidérapante et résistante aux rayures","Pinzas recubiertas de goma antideslizantes y resistentes a los arañazos"]],["Rod Glass Stirring (stirring rod Kaca)",["Rod Glass Stirring (stirring rod Kaca)","Glass stirring rod","Batang pengacau kaca","Baguette d’agitation en verre","Varilla de agitación de vidrio"]],["Stirring Rod Cone Besar",["Stirring Rod Cone Besar","Large conical stirring rod","Batang pengacau kon besar","Grande tige d’agitation conique","Varilla de agitación cónica grande"]],["Stirring Rod Cone Besar Stainless Steel",["Stirring Rod Cone Besar Stainless Steel","Large stainless steel conical stirring rod","Batang pengacau kon besar daripada keluli tahan karat","Grande tige d’agitation conique en acier inoxydable","Varilla de agitación cónica grande de acero inoxidable"]],["Bola PP untuk Water Bath",["Bola PP untuk Water Bath","PP balls for water baths","Bebola PP untuk tab mandi air makmal","Billes en PP pour bain-marie","Bolas de PP para baño de agua"]],["Duckboard untuk Water Bath Besar",["Duckboard untuk Water Bath Besar","Platform for a large water bath","Pelantar untuk tab mandi air makmal yang besar","Plateforme pour grand bain-marie","Plataforma para baño de agua grande"]],["Drainboard untuk Water Bath",["Drainboard untuk Water Bath","Drainboard for water baths","Papan peniris untuk tab mandi air makmal","Égouttoir pour bain-marie","Escurridor para baño de agua"]],["Hot Plate Standar Digital",["Hot Plate Standar Digital","Standard digital hot plate","Plat pemanas digital standard","Plaque chauffante numérique standard","Placa calefactora digital estándar"]],["Set Motor untuk Magnetic Stirrer Mikro",["Set Motor untuk Magnetic Stirrer Mikro","Motor set for a micro magnetic stirrer","Set motor untuk pengacau magnet mikro","Kit moteur pour micro-agitateur magnétique","Conjunto de motor para microagitador magnético"]],["Pengontrol Magnetic Stirrer",["Pengontrol Magnetic Stirrer","Magnetic stirrer controller","Pengawal pengacau magnet","Contrôleur d’agitateur magnétique","Controlador de agitador magnético"]],["Support Rod untuk Water Bath, Accepting Metal Fittings",["Support Rod untuk Water Bath, Accepting Metal Fittings","Water bath support rod for metal fittings","Batang sokongan tab mandi air makmal untuk kelengkapan logam","Tige de support pour bain-marie compatible avec les raccords métalliques","Varilla de soporte para baño de agua compatible con accesorios metálicos"]],["Bath Tool Water Bath Suhu Konstan",["Bath Tool Water Bath Suhu Konstan","Tool for a constant-temperature water bath","Alat untuk tab mandi air makmal bersuhu malar","Outil pour bain-marie à température constante","Herramienta para baño de agua a temperatura constante"]],["Aksesori untuk Magnetic Stirrer Rexim",["Aksesori untuk Magnetic Stirrer Rexim","Accessories for the Rexim magnetic stirrer","Aksesori untuk pengacau magnet Rexim","Accessoires pour agitateur magnétique Rexim","Accesorios para agitador magnético Rexim"]],["Aksesori untuk Water Bath Suhu Konstan Economy",["Aksesori untuk Water Bath Suhu Konstan Economy","Accessories for the Economy constant-temperature water bath","Aksesori untuk tab mandi air makmal bersuhu malar Economy","Accessoires pour bain-marie Economy à température constante","Accesorios para baño de agua Economy a temperatura constante"]],["Magnetic Stirrer Digital Besar",["Magnetic Stirrer Digital Besar","Large digital magnetic stirrer","Pengacau magnet digital besar","Grand agitateur magnétique numérique","Agitador magnético digital grande"]],["Magnetic Stirrer Slim dengan Satu Pengontrol",["Magnetic Stirrer Slim dengan Satu Pengontrol","Slim magnetic stirrer with one controller","Pengacau magnet nipis dengan satu pengawal","Agitateur magnétique plat avec un contrôleur","Agitador magnético delgado con un controlador"]],["Digital Melting Point Apparatus Standar",["Digital Melting Point Apparatus Standar","Standard digital melting point apparatus","Alat takat lebur digital standard","Appareil numérique standard de mesure du point de fusion","Aparato digital estándar para medir el punto de fusión"]],["Magnetic Stirring Bar Besar",["Magnetic Stirring Bar Besar","Large magnetic stir bar","Bar pengacau magnet besar","Grand barreau aimanté","Barra de agitación magnética grande"]],["Magnetic Stirring Bar Octagon Berwarna",["Magnetic Stirring Bar Octagon Berwarna","Coloured octagonal magnetic stir bar","Bar pengacau magnet segi lapan berwarna","Barreau aimanté octogonal coloré","Barra de agitación magnética octogonal de color"]],["Sleeve untuk test tubes",["Sleeve untuk test tubes","Test tube sleeve","Sarung tabung uji","Manchon pour tube à essai","Funda para tubo de ensayo"]],["Duckboard untuk Water Bath",["Duckboard untuk Water Bath","Water bath platform","Pelantar tab mandi air makmal","Plateforme pour bain-marie","Plataforma para baño de agua"]]]);
  function entryAt(records, key) {
    const record = records[productNumber(key) - start];
    const entry = record?.locales?.[language];
    if (!entry || record.filename !== `${key}.webp`) return null;
    const review = reviewedProductCategories[key];
    if (review && entry.name === review[0] && entry.facts?.[2]?.[2] === 'mpn' && entry.facts[2][1] === review[1]) {
      const category = reviewedLabels[review[2]][language];
      entry.category = category;
      const categoryFact = entry.facts?.[1]?.[2] === 'category' ? entry.facts[1] : null;
      if (categoryFact) categoryFact[1] = category;
      entry.keywords = `${entry.name}, ${key.toUpperCase()}, ${category}`;
      entry.description = [
        `${entry.name} (${key.toUpperCase()}). ${reviewedDescriptions[review[2]][language]}`,
        `${entry.facts?.[2]?.[0] || 'Referensi pemasok'}: ${review[1]}.`,
        entry.priceLabel || ''
      ];
      const exactPrice = reviewedPriceLabels[key]?.[language];
      const lastFact = entry.facts?.[entry.facts.length - 1];
      if (exactPrice && typeof entry.priceLabel === 'string' && entry.priceLabel.includes(exactPrice[0]) &&
          lastFact && typeof lastFact[1] === 'string' && lastFact[1].includes(exactPrice[0])) {
        entry.priceLabel = entry.priceLabel.replace(exactPrice[0], exactPrice[1]);
        lastFact[1] = lastFact[1].replace(exactPrice[0], exactPrice[1]);
        entry.description[entry.description.length - 1] = entry.priceLabel;
      }
    }
    const translated = language !== 'id' && equipmentNames.get(record.locales.en?.name);
    if (translated) {
      const name = translated[languages.indexOf(language)];
      const apply = text => typeof text === 'string' ? text.replaceAll(entry.name, () => name).replaceAll(translated[0], () => name) : text;
      return {record, entry:{...entry, name, title:apply(entry.title), summary:apply(entry.summary),
        keywords:apply(entry.keywords), alt:apply(entry.alt), description:entry.description?.map(apply),
        facts:entry.facts?.map(row=>row.map(apply))}};
    }
    return {record, entry};
  }

  function replaceParagraphs(container, paragraphs) {
    if (!container || !Array.isArray(paragraphs)) return;
    const output = document.createDocumentFragment();
    for (const paragraph of paragraphs) {
      const node = document.createElement('p');
      text(node, paragraph);
      output.append(node);
    }
    container.replaceChildren(output);
  }

  function localizeCard(card, entry) {
    if (entry) {
      text(card.name, entry.name);
      text(card.summary, entry.summary);
      const category = entry.facts?.find(fact => fact[2] === 'category');
      text(card.category, category?.[1] || entry.category);
      if (card.image) card.image.alt = entry.alt;
      text(card.price, entry.priceLabel || '');
      text(card.contact, entry.quoteLabel);
    }
    if (card.description && card.descriptionLanguage !== language && entry) {
      replaceParagraphs(card.description, entry.description);
      card.descriptionLanguage = language;
    }
    if (card.description) card.description.hidden = card.descriptionLanguage !== language;
  }

  function normalize(value) {
    return globalThis.DiracCatalogMatcher?.seriesSearchText?.(value) ?? String(value ?? '').replace(/(?<=\p{L})[\u200B-\u200D\uFEFF@#$*?!_~^=|]+(?=\p{L})/gu,'').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase(language).replace(/[^\p{L}\p{N}]+/gu, ' ').replace(/(\d)(ml|ul|mm|cm|mg|kg|g|l)\b/gu,'$1 $2').replace(/\s+/g, ' ').trim();
  }

  const typoDistanceWithin = (left,right,limit) => {
    if (!Number.isInteger(limit) || limit<0 || limit>10 || Math.abs(left.length-right.length)>limit || Math.max(left.length,right.length)>256) return Infinity;
    if (left===right) return 0;
    const width=right.length+1;
    const unreachable=limit+1;
    let previousPrevious=new Uint16Array(width).fill(unreachable);
    let previous=new Uint16Array(width).fill(unreachable);
    let current=new Uint16Array(width).fill(unreachable);
    for (let j=0;j<=Math.min(right.length,limit);j++) previous[j]=j;
    for (let i=1;i<=left.length;i++) {
      current.fill(unreachable);
      if (i<=limit) current[0]=i;
      const first=Math.max(1,i-limit), last=Math.min(right.length,i+limit);
      for (let j=first;j<=last;j++) {
        const substitution=previous[j-1]+(left.charCodeAt(i-1)===right.charCodeAt(j-1)?0:1);
        current[j]=Math.min(unreachable,substitution,previous[j]+1,current[j-1]+1);
        if (i>1 && j>1 && left.charCodeAt(i-1)===right.charCodeAt(j-2) && left.charCodeAt(i-2)===right.charCodeAt(j-1)) {
          current[j]=Math.min(current[j],previousPrevious[j-2]+1);
        }
      }
      const spare=previousPrevious;
      previousPrevious=previous;
      previous=current;
      current=spare;
    }
    return previous[right.length]<=limit ? previous[right.length] : Infinity;
  };
  const fuzzySearchMatch = (candidateTokens,queryTokens,cache,titleCompact,queryCompact) => {
    if (!queryTokens.length || queryTokens.length>32 || queryCompact.length>256) return Infinity;
    const exactTokens=new Set(candidateTokens);
    const numericQuery=/\d/.test(queryCompact);
    const tokenScore=queryTokens.reduce((total,queryToken) => {
      if (total>10) return Infinity;
      if(exactTokens.has(queryToken))return total;
      if(numericQuery&&/\d/.test(queryToken))return Infinity;
      const nearest=candidateTokens.reduce((best,candidateToken) => {
        if (best===0 || queryToken===candidateToken) return 0;
        if (numericQuery&&/\d/.test(candidateToken)) return best;
        const maxLength=Math.max(queryToken.length,candidateToken.length);
        if (Math.min(queryToken.length,candidateToken.length)<2 || (queryToken.length===2 && candidateToken.length===2) || maxLength>64) return best;
        const limit=Math.min(10,Math.max(1,Math.floor(maxLength/2)));
        if (Math.abs(queryToken.length-candidateToken.length)>limit) return best;
        const key=queryToken+'|'+candidateToken;
        const distance=cache.has(key)?cache.get(key):typoDistanceWithin(queryToken,candidateToken,limit);
        if (cache.size<50000) cache.set(key,distance);
        return Math.min(best,distance);
      },Infinity);
      return total+nearest;
    },0);
    if (tokenScore===0 || numericQuery || !queryCompact || !titleCompact || Math.min(queryCompact.length,titleCompact.length)<4 || Math.max(queryCompact.length,titleCompact.length)>256) return tokenScore;
    const limit=Math.min(10,Math.floor(Math.max(queryCompact.length,titleCompact.length)/2));
    if (Math.abs(queryCompact.length-titleCompact.length)>limit) return tokenScore;
    const key='full|'+queryCompact+'|'+titleCompact;
    const distance=cache.has(key)?cache.get(key):typoDistanceWithin(queryCompact,titleCompact,limit);
    if (cache.size<50000) cache.set(key,distance);
    return Math.min(tokenScore,distance);
  };

  let searchOrderChanged = false;
  let searchGeneration = 0, fullSearchIndex,searchTimer=0;

  async function filterCards() {
    clearTimeout(searchTimer);searchTimer=0;
    const generation=++searchGeneration;
    const query = normalize(search?.value.trim() || '');
    if(query && !fullSearchIndex){
      try {
        const data=await rows();
        if(generation!==searchGeneration)return;
        fullSearchIndex=new Map(data.map(record=>{
          const entry=DiracCatalogMatcher.seriesRecord(record,series);return [entry.key,entry];
        }));
      } catch (_) { if(generation!==searchGeneration)return; }
    }
    const terms = query.split(/\s+/).sort((a,b)=>b.length-a.length);
    const variants=globalThis.DiracCatalogMatcher?.seriesVariants(globalThis.DiracCatalogMatcher.seriesInput(search?.value));
    const nameScore=query&&globalThis.DiracCatalogMatcher?.seriesTitleScorer(query,search.value);
    const cardGrid = catalog.querySelector('[data-product-card]')?.closest('.catalog-grid');
    const matches = [];
    const candidates = [];
    for (const [key, card] of cards) {
      const name = normalize(card.name?.textContent ?? '');
      const entry=fullSearchIndex?.get(key);
      if (query && entry && variants && !DiracCatalogMatcher.seriesAllowsVariant(variants,entry.variants)&&!DiracCatalogMatcher.seriesAllowsDescribedVariant(variants,entry.variants,entry.detailText)) {
        card.card.hidden=true;
        continue;
      }
      const visible=normalize(`${key} ${name} ${card.category?.textContent ?? ''} ${card.summary?.textContent ?? ''}`);
      const shownText=' '+visible+' ',bodyText=' '+(entry?.text||'')+' ';
      const exact=terms.every(term=>!term||shownText.includes(' '+term+' ')||bodyText.includes(' '+term+' '));
      const score=nameScore?nameScore(entry?.names||[name.replace(/ /g,'')]):Infinity;
      card.card.hidden=!(exact||score===0);
      if(score===0)matches.unshift(card);else if(exact)matches.push(card);
      candidates.push({card,name,entry,visible,score,exact:exact||score===0});
    }
    if (query) {
      const anyExact=matches.length>0;
      const normalizedQuery = query.replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
      const queryTokens = normalizedQuery.split(' ').filter(Boolean);
      const compactQuery = normalizedQuery.replace(/\s/g, '');
      const cache = new Map();
      const ranked = [];
      const allowBodyFuzzy=!anyExact&&queryTokens.length<=32&&compactQuery.length<=256;
      const numericQuery=allowBodyFuzzy&&/\d/.test(compactQuery);
      for (const {card,name,entry,visible,score:titleScore,exact} of candidates) {
        if(exact)continue;
        let score=titleScore;
        if(allowBodyFuzzy && score>10){
          const tokens=entry?(entry.tokens??=Array.from(new Set(entry.text.split(' ')))):[];
          const words=Array.from(new Set(visible.split(' ').concat(tokens)));
          if(!numericQuery||queryTokens.every(term=>!/\d/.test(term)||words.includes(term)))score=fuzzySearchMatch(words,queryTokens,cache,name.replace(/ /g,''),compactQuery);
        }
        card.card.hidden = score > 10;
        if (!card.card.hidden) ranked.push({card, score});
      }
      ranked.sort((left, right) => left.score - right.score);
      if(cardGrid && (matches.length || ranked.length || searchOrderChanged))for(const card of matches)cardGrid.append(card.card);
      for (const {card} of ranked) {
        matches.push(card);
        if (cardGrid) cardGrid.append(card.card);
      }
      searchOrderChanged ||= Boolean(matches.length || ranked.length);
    } else if (searchOrderChanged) {
      for (const {card} of cards.values()) if (cardGrid) cardGrid.append(card);
      searchOrderChanged = false;
    }
    if (empty) empty.hidden = matches.length !== 0;
  }

  function showStatus(key = '') {
    if (!detailStatus) return;
    text(detailStatus, key ? copy[language][key] : '');
    detailStatus.hidden = !key;
  }

  function updateFacts(facts) {
    if (!detailFacts || !Array.isArray(facts)) return;
    const output = document.createDocumentFragment();
    for (const [label, value, property] of facts) {
      const group = document.createElement('div');
      const name = document.createElement('dt');
      const data = document.createElement('dd');
      text(name, label);
      text(data, value);
      if (['sku', 'mpn', 'category', 'brand', 'size', 'additionalProperty'].includes(property)) {
        data.setAttribute('itemprop', property);
      }
      group.append(name, data);
      output.append(group);
    }
    detailFacts.replaceChildren(output);
  }

  function restoreList() {
    if (!list) return;
    if (!list.parentNode) listPosition.after(list);
    list.hidden = false;
  }

  const host = location.hostname.toLowerCase().replace(/\.$/, '');
  const parts = host.split('.');
  if (parts.length > 2 && /^(?:www|cs|shop|pt|cv|parfum|order|panel|auth|dev|dev1|secure|security|api|project|domain|topup)$/.test(parts[0])) parts.shift();
  const email = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(parts.join('.')) ? 'pt@' + parts.join('.') : '';
  const noteLines = {
    id: 'Jika foto produk masih memuat companydirac@gmail.com, alamat itu merupakan email lama. Email layanan saat ini: ',
    en: 'If a product photo shows companydirac@gmail.com, that address is outdated. Current service email: ',
    ms: 'Jika foto produk masih memaparkan companydirac@gmail.com, alamat itu ialah e-mel lama. E-mel perkhidmatan semasa: ',
    fr: 'Si une photo affiche companydirac@gmail.com, cette adresse est obsolète. E-mail de contact actuel : ',
    es: 'Si una foto muestra companydirac@gmail.com, esa dirección es antigua. Correo de atención actual: '
  };

  // Display-only email notice; does not modify image sources or contact routing.
  function updatePhotoEmailNotice(image, lang, available) {
    if (!image) return;
    const photo = image.closest("figure");
    if (!photo) return;
    let notice = photo.querySelector("[data-photo-email-note]");
    if (!notice) {
      notice = document.createElement("p");
      notice.className = "photo-email-note";
      notice.setAttribute("data-photo-email-note", "");
      photo.append(notice);
    }
    notice.hidden = !available || !email;
    notice.textContent = (noteLines[lang] || noteLines.id) + email;
  }

  function showDetail(key, record, entry) {
    if (!detail) return;
    const image = new URL(record.image);
    const base = catalog.dataset.imageBase;
    if (image.protocol !== 'https:' || image.username || image.password || image.search || image.hash ||
        !image.pathname.endsWith(`/${record.filename}`) ||
        (base && image.href !== new URL(record.filename, base).href)) {
      throw new Error('Invalid catalogue image location');
    }
    text(detailTitle, entry.name);
    replaceParagraphs(detailDescription, entry.description);
    const specValue=field=>entry.facts?.find(row=>row[2]===field)?.[1];
    DiracGuide.mount(detailDescription,{lab:series!=='jam'&&series!=='parfum',title:entry.name,category:specValue('category'),brand:specValue('brand'),id:key,sku:specValue('sku'),unit:specValue('size')});
    updateFacts(entry.facts);
    text(detailPrice, entry.priceLabel || '');
    if (detailPrice) detailPrice.hidden = !entry.priceLabel;
    if (detailContact) {
      text(detailContact, entry.quoteLabel);
      const contact = new URL('./kontak.html', page);
      contact.searchParams.set('produk', key);
      if (language !== 'id') contact.searchParams.set('lang', language);
      detailContact.href = contact.href;
    }
    if (detailImage) {
      detailImage.alt = entry.alt;
      if (record.photoAvailable === false) {
        detailImage.removeAttribute('data-catalog-image');
        detailImage.removeAttribute('data-catalog-local');
        detailImage.removeAttribute('src');
        detailImage.removeAttribute('itemprop');
        detailImage.setAttribute('data-missing', '');
      } else if (detailImage.getAttribute('data-catalog-image') !== record.filename || !detailImage.getAttribute('src')) {
        detailImage.removeAttribute('data-catalog-local');
        detailImage.removeAttribute('data-missing');
        detailImage.setAttribute('itemprop', 'image');
        detailImage.setAttribute('data-catalog-image', record.filename);
        detailImage.src = image.href;
      }
    }
    updatePhotoEmailNotice(detailImage, language, record.photoAvailable !== false);
    detail.hidden = false;
    if (list) {
      list.hidden = true;
      list.remove();
    }
    showStatus();
    applyMetadata(key, entry, record.photoAvailable === false ? '' : image.href, record.identified === false);
  }

  async function render(focusDetail = false) {
    const {key, lang, invalid} = productRequest();
    const version = ++renderVersion;
    if (detail) detail.hidden = true;
    restoreList();
    applyLanguage(lang, key);
    showStatus(invalid ? 'invalid' : key ? 'loading' : '');
    applyMetadata(key, null, null, invalid);

    if (!series || (!key && !rowPromise && lang === 'id')) {
      if (search) filterCards();
      return;
    }

    try {
      const records = await rows();
      if (version !== renderVersion) return;
      if (cardsLanguage !== lang) {
        for (const [product, card] of cards) localizeCard(card, entryAt(records, product)?.entry);
        cardsLanguage = lang;
        if (search) filterCards();
      }
      if (!key) return;
      const selected = entryAt(records, key);
      if (!selected) throw new Error('Catalogue record was not found');
      showDetail(key, selected.record, selected.entry);
      if (focusDetail) {
        detailTitle?.focus();
        window.scrollTo(0, 0);
      }
    } catch {
      if (version !== renderVersion) return;
      if (detail) detail.hidden = true;
      restoreList();
      showStatus('unavailable');
      applyMetadata('', null, null, Boolean(key));
    }
  }

  function openRoute(target, focusDetail = false, replace = false) {
    if (target.href !== location.href) {
      if (replace) history.replaceState(null, '', target.href);
      else history.pushState(null, '', target.href);
    }
    return render(focusDetail);
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target.closest?.('a[data-product], a[data-detail-back], a[data-catalog-language]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    if (link.hasAttribute('data-detail-back') && link === detailBack) {
      event.preventDefault();
      openRoute(routeURL('', language));
      return;
    }
    if (link.hasAttribute('data-catalog-language') && languages.includes(link.dataset.catalogLanguage)) {
      event.preventDefault();
      const url = routeURL(productRequest().key, link.dataset.catalogLanguage);
      if (link.dataset.catalogLanguage === 'id') url.searchParams.set('lang', 'id');
      openRoute(url, false, true);
      return;
    }
    const key = link.dataset.product;
    if (cards.get(key)?.link !== link) return;
    event.preventDefault();
    openRoute(routeURL(key, language), true);
  });

  localeControl?.addEventListener('change', () => {
    if (languages.includes(localeControl.value)) {
      const url = routeURL(productRequest().key, localeControl.value);
      if (localeControl.value === 'id') url.searchParams.set('lang', 'id');
      openRoute(url, false, true);
    }
  });

  const catalogMotionPreference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const catalogMotionDuration = 2600;
  catalog.addEventListener('click', event => {
    if (event.defaultPrevented || !event.cancelable || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const target = event.target && event.target.nodeType === 1 ? event.target : event.target?.parentElement;
    const summary = target?.closest?.('summary');
    const expander = summary?.parentElement;
    if (!summary || !expander || expander.tagName !== 'DETAILS' || !catalog.contains(expander) ||
        summary.closest('.main-nav,.nav-group')) return;
    const interactive = target?.closest?.('a,button,input,select,textarea');
    if (interactive && summary.contains(interactive)) return;
    if (catalogMotionPreference?.matches || typeof expander.animate !== 'function') return;
    if (expander.hasAttribute('data-dirac-catalog-animating')) {
      event.preventDefault();
      return;
    }
    const key = expander.closest('[data-product-card]')?.dataset.productCard;
    const item = key ? cards.get(key) : null;
    if (expander.matches('details[data-card-expander]') && (!item || item.expander !== expander)) return;
    event.preventDefault();
    const opening = !expander.open;
    const startHeight = expander.getBoundingClientRect().height;
    const summaryStyle = getComputedStyle(summary);
    const detailsStyle = getComputedStyle(expander);
    const closedHeight = summary.getBoundingClientRect().height +
      (Number.parseFloat(summaryStyle.marginTop) || 0) +
      (Number.parseFloat(summaryStyle.marginBottom) || 0) +
      (Number.parseFloat(detailsStyle.paddingTop) || 0) +
      (Number.parseFloat(detailsStyle.paddingBottom) || 0) +
      (Number.parseFloat(detailsStyle.borderTopWidth) || 0) +
      (Number.parseFloat(detailsStyle.borderBottomWidth) || 0);
    expander.setAttribute('data-dirac-catalog-animating', opening ? 'opening' : 'closing');
    expander.style.boxSizing = 'border-box';
    expander.style.overflow = 'hidden';
    expander.style.overflowAnchor = 'none';
    expander.style.height = `${startHeight}px`;
    const settle = (animation, finalOpen) => {
      if (finalOpen !== null) expander.open = finalOpen;
      expander.style.removeProperty('height');
      expander.style.removeProperty('overflow');
      expander.style.removeProperty('box-sizing');
      expander.style.removeProperty('overflow-anchor');
      expander.removeAttribute('data-dirac-catalog-animating');
      animation?.cancel();
    };
    const play = (endHeight, finalOpen) => {
      let animation;
      try {
        animation = expander.animate(
          [{height: `${startHeight}px`}, {height: `${endHeight}px`}],
          {duration: catalogMotionDuration, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both'}
        );
      } catch {
        settle(null, finalOpen);
        return;
      }
      animation.finished.then(() => settle(animation, finalOpen), () => settle(animation, finalOpen));
    };
    if (!opening) {
      play(closedHeight, false);
      return;
    }
    expander.open = true;
    const currentLanguage = language;
    const open = async () => {
      try {
        if (item && item.descriptionLanguage !== currentLanguage) {
          const records = await rows();
          if (currentLanguage === language && expander.isConnected && expander.open) {
            localizeCard(item, entryAt(records, key)?.entry);
          }
        }
      } catch {
        if (currentLanguage === language) showStatus('unavailable');
      }
      if (!expander.isConnected || !expander.open) {
        settle(null, null);
        return;
      }
      expander.style.height = 'auto';
      const endHeight = expander.getBoundingClientRect().height;
      expander.style.height = `${startHeight}px`;
      void expander.offsetHeight;
      play(endHeight, true);
    };
    open();
  }, true);

  catalog.addEventListener('toggle', async event => {
    const expander = event.target;
    if (!expander.matches?.('details[data-card-expander]') || !expander.open || expander.hasAttribute('data-dirac-catalog-animating')) return;
    const card = expander.closest('[data-product-card]');
    const key = card?.dataset.productCard;
    const item = cards.get(key);
    if (!item || item.expander !== expander || item.descriptionLanguage === language) return;
    const currentLanguage = language;
    try {
      const records = await rows();
      if (currentLanguage === language && expander.open) {
        localizeCard(item, entryAt(records, key)?.entry);
      }
    } catch {
      if (currentLanguage === language) showStatus('unavailable');
    }
  }, true);

  window.addEventListener('popstate', () => render());

  if (search) {
    searchBox.hidden = false;
    search.addEventListener('input',()=>{searchGeneration++;clearTimeout(searchTimer);if(!search.value.trim())filterCards();else searchTimer=setTimeout(filterCards,180);});
  }

  render();
})();
