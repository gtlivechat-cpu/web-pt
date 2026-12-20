(()=>{
'use strict';
// Manik catalogue. Record positions are stable and do not reuse any earlier product ID.
function manikCore(read){
 'use strict';
 const langs=['id','en','ms','fr','es'],N=100000;
 const groups=new Map(), slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-');
 const bytes=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),x=>x.charCodeAt(0));
 let d,terms,pattern,topics,labels;
 const accept=(v)=>{if(!v)throw Error('Invalid Manik data');return v};
 async function ready(){
  if(d)return d;
  const v=await read('katalog-manik-teks.json');
  const locales=a=>Array.isArray(a)&&a.length===5&&a.every(t=>typeof t==='string'&&t.length<2100);
  accept(v.series.length===100&&new Set(v.series).size===100&&v.series.every(s=>/^[a-z]{1,20}lab$/.test(s))&&v.cat.length===69&&v.units.length===141&&v.pics.length===14&&v.words.length<600&&v.context.length===13);
  accept([...v.cat,...v.units,...v.words,...v.context,...v.pics,...Object.values(v.copy)].every(locales)&&v.words.every(a=>/^[a-zA-Z -]{1,65}$/.test(a[1])));
  accept(v.index.length===69&&v.count.length===69&&v.count.reduce((a,b)=>a+b,0)===N&&v.index.every((s,i)=>s.length===4*v.count[i])&&/^https:\/\/[a-z0-9.-]+\/$/.test(v.asset));
  accept(/^https:\/\/wa\.me\/62\d{9,13}$/.test(v.wa));
  accept(Array.isArray(v.labels)&&v.labels.length===6&&v.labels.every(locales));
  labels=new Map(v.labels.map(a=>[a[1],a]));
  terms=new Map(v.words.map(a=>[a[1].toLowerCase(),a]));
  pattern=new RegExp('\\b(?:'+[...terms.keys()].sort((a,b)=>b.length-a.length).join('|')+')\\b','gi');
  topics=v.cat.map(a=>slug(a[0]));accept(new Set(topics).size===69);
  return d=v;
 }
 async function unpack(k){
  const payload=await read('katalog-manik-'+(1+(k>=50?1:0))+'.json');
  accept(payload.encoding==='deflate-base64-v1'&&payload.groups?.length===50);
  const [size,b64]=payload.groups[k%50];
  accept(Number.isSafeInteger(size)&&size>=10000&&size<=100000&&typeof b64==='string'&&b64.length<40000);
  const stream=new Blob([bytes(b64)]).stream().pipeThrough(new DecompressionStream('deflate'));
  const r=stream.getReader(),out=new Uint8Array(size);let at=0,done=false;
  try{
   for(let i=0;i<=size;i++){
    const chunk=await r.read();if(chunk.done){done=at===size;break}
    accept(chunk.value.length&&at+chunk.value.length<=size);
    out.set(chunk.value,at);at+=chunk.value.length;
   }
  }finally{if(!done)await r.cancel().catch(()=>{});r.releaseLock()}
  accept(done);
  const a=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(out));
  accept(Array.isArray(a)&&a.length===1000&&a.every(x=>Array.isArray(x)&&x.length===6&&
   typeof x[0]==='string'&&/^[a-zA-Z0-9._/-]{1,24}$/.test(x[0])&&typeof x[1]==='string'&&x[1].length&&x[1].length<=96&&!/[<>\x00-\x1f]/.test(x[1])&&
   [x[2],x[3],x[5]].every(Number.isSafeInteger)&&d.cat[x[2]]&&d.units[x[3]]&&d.pics[x[5]]&&['','BT LAB','Elabscience','HiMedia','Invitrogen'].includes(x[4])));
  return a;
 }
 async function group(k){
  accept(Number.isInteger(k)&&k>=0&&k<100);
  if(!d)await ready();
  if(!groups.has(k))groups.set(k,unpack(k));
  return groups.get(k);
 }
 async function row(n){
  accept(Number.isInteger(n)&&n>=0&&n<N);
  return (await group(Math.floor(n/1000)))[n%1000];
 }
 function subject(r){
  const name=r[1],c=r[2];
  let s=name;
  if([2,4,6,12,15,16,18,19].includes(c)||c>=20&&c!==27&&c!==47)
   s=s.replace(/\b(?:(?:primary|secondary|polyclonal|monoclonal) )?antibod(?:y|ies)?\b(?: pair(?: set)?)?/ig,' ').replace(/\b(?:polyclonal|monoclonal)$/i,'');
  if(c===4||c===7)s=s.replace(/^recombinant\s+/i,'');
  if(c===10||c===14||c===17)s=s.replace(/^uncoated /i,'').replace(/\b(?:(?:ELISA|CLIA)\s+){1,2}kit$/i,'');
  if(c===47)s=s.replace(/\bisotype control(?: antibody)?/i,'');
  return s.replace(/^[ ,·-]+|[ ,·-]+$/g,'').replace(/\s+,/g,',').replace(/\s{2,}/g,' ')||name;
 }
 function target(base,i){
  return i===1?base:labels.get(base)?.[i]??base.replace(pattern,m=>/^(?:OF|AS|IN|OR)$/.test(m)?m:terms.get(m.toLowerCase())[i]);
 }
 const title=(r,i,base=subject(r))=>i===1?r[1]:d.cat[r[2]][i]+' · '+target(base,i);
 function code(n){return 'MN'+String(n+1).padStart(6,'0')}
 function image(n){
  const series=d.series[Math.floor(n/1000)],file=series+(n%1000+1)+'.webp';
  return {series,file,src:new URL(series+'/'+file,d.asset).href};
 }
 function context(raw){
  return /phospho/i.test(raw)?3:/\breceptor\b/i.test(raw)?1:/\b(?:interleukin|IL-?\d+)/i.test(raw)?0:/growth factor/i.test(raw)?2:/kinase/i.test(raw)?4:/\bCD\d+/i.test(raw)?5:/immunoglobulin|\bIg[GMAED]\d?/i.test(raw)?6:/hormone/i.test(raw)?7:/binding protein/i.test(raw)?8:/collagen/i.test(raw)?9:/hydrochloride|\bsalt\b/i.test(raw)?10:/\b(?:dye|stain)\b/i.test(raw)?11:-1;
 }
 function parts(c,raw){
  switch(c){
   case 0:return ['medium','composition'];
   case 1:return ['chem',/\b(?:anhydrous|\w*hydrate)\b/i.test(raw)?'water':/Hi-(AR|LR|Cert)|grade|Ultrapure|Microbiology Tested/i.test(raw)?'grade':/chloride|sulphate|sulfate|phosphate|nitrate|acetate|bromide|iodide|salt/i.test(raw)?'salts':'component'];
   case 2:return ['l1','d4'];
   case 3:return ['l7',/buffer|saline/i.test(raw)?'reagent':'composition'];
   case 4:return ['l1',/monoclonal/i.test(raw)?'d3':'antibody'];
   case 5:return ['molecular','measure'];
   case 6:return ['l1','d5'];
   case 7:return ['l2','d7'];
   case 8:case 14:return ['kit','readout'];
   case 9:return ['peptide','measure'];
   case 10:return ['l0','readout'];
   case 11:return ['plant','composition'];
   case 12:return ['l1','d3'];
   case 13:return ['suscept','measure'];
   case 15:return ['l1','antibody'];
   case 16:return ['l1','pair'];
   case 17:return ['l0','d2'];
   case 18:return ['l1','primary'];
   case 19:return ['l1','secondary'];
   case 27:return ['research','d7'];
   case 47:return ['l3','d8'];
   default:return ['l1','tagged'];
  }
 }
 function product(n,r,i){
  const [sku,raw,c,u,brand,p]=r,cat=d.cat[c][i],pack=d.units[u][i],pic=d.pics[p][i],photo=image(n);
  const base=subject(r),term=target(base,i),name=title(r,i,base);
  const fields={cat,pack,pic,brand,target:term,code:sku,title:i===1?name+' · '+cat:name,series:photo.series,tag:d.cat[c][0].slice('Antibodi berlabel '.length)};
  const sub=v=>v.replace(/\$(title|cat|pack|brand|target|code|series|pic|tag)\b/g,(_,k)=>fields[k]);
  const text=k=>sub(d.copy[k][i]);
  const measure=!pack?'unspecified':/^\d+$/.test(pack)?'decimal':/tes$/.test(d.units[u][0])?'p0':/g$/.test(pack)?'p1':/L$/.test(pack)?'p2':'count';
  const description=[text('intro'),...parts(c,raw).map(text)];
  const extra=context(raw);if(extra!==-1)description.push(sub(d.context[extra][i]));
  description.push(text(measure));
  if(pack.includes('/'))description.push(text('p4'));
  if(pack.includes('×'))description.push(text('multi'));
  description.push(text('visual'));
  if(description.join('\n\n').length<1020)description.splice(-1,0,text('signal'));
  const summary=[name,sku,brand,pack,i===1?cat:''].filter(Boolean).join(' · ');
  const keywords=[...new Set([name,term,sku,brand,cat,pack,photo.series,raw,['bahan laboratorium','laboratory supplies','bahan makmal','matériel de laboratoire','material de laboratorio'][i],'Sidoarjo','Jawa Timur','Indonesia'].filter(Boolean))].join(', ');
  return {name,term,sku,raw,cat,brand,pack,summary,pic,keywords,photo,description,notice:d.copy.notice[i],id:code(n)};
 }
 return {langs,ready,group,row,subject,target,title,product,image,code,bytes,get topics(){return topics}};
}

function manikView(core){
 const {langs}=core;
 const copy={
 lab:['Katalog laboratorium','Laboratory catalogue','Katalog makmal','Catalogue de laboratoire','Catálogo de laboratorio'],
 home:['Koleksi Manik','Manik collection','Koleksi Manik','Collection Manik','Colección Manik'],
 browse:['Jelajahi 100.000 produk','Browse 100,000 products','Terokai 100,000 produk','Parcourir les 100 000 produits','Explorar los 100 000 productos'],
 language:['Bahasa','Language','Bahasa','Langue','Idioma'],
 search:['Cari produk, kode, atau ukuran','Search by product, code or size','Cari produk, kod atau saiz','Rechercher un produit, une référence ou un format','Buscar por producto, código o tamaño'],
 submit:['Cari','Search','Cari','Rechercher','Buscar'],
 topics:['Kategori','Categories','Kategori','Catégories','Categorías'],
 series:['Seri','Series','Siri','Séries','Series'],
 product:['Produk','Products','Produk','Produits','Productos'],
 page:['Halaman','Page','Halaman','Page','Página'],
 previous:['Sebelumnya','Previous','Sebelumnya','Précédent','Anterior'],
 next:['Berikutnya','Next','Seterusnya','Suivant','Siguiente'],
 about:['Deskripsi produk','Product description','Penerangan produk','Description du produit','Descripción del producto'],
 pack:['Kemasan','Pack size','Saiz bungkusan','Conditionnement','Presentación'],
 size:['Belum tercantum','Not specified','Belum dinyatakan','Non précisé','Sin especificar'],
 sku:['Kode katalog','Catalogue code','Kod katalog','Référence','Código de catálogo'],
 unavailable:['Gambar belum tersedia','Image unavailable','Imej belum tersedia','Image indisponible','Imagen no disponible'],
 error:['Koleksi Manik belum dapat dimuat.','The Manik collection could not be loaded.','Koleksi Manik tidak dapat dimuatkan.','Impossible de charger la collection Manik.','No se pudo cargar la colección Manik.'],
 invalid:['Halaman tidak ditemukan','Page not found','Halaman tidak ditemui','Page introuvable','Página no encontrada'],
 photo:['Minta foto asli','Request an actual photo','Minta gambar sebenar','Demander une photo réelle','Solicitar una foto real'],
 mail:['Email','Email','E-mel','E-mail','Correo electrónico'],
 matching:['Hasil Manik','Manik results','Hasil Manik','Résultats Manik','Resultados Manik'],
 other:['Koleksi lainnya','Other collections','Koleksi lain','Autres collections','Otras colecciones'],
 };
 const h=(name,attrs,...kids)=>[name,attrs,...kids.filter(x=>x!==null&&x!==undefined&&x!==false)];
 const tr=(key,i)=>copy[key][i],page='katalog-manik.html';
 const format=(n,i)=>n.toLocaleString(langs[i]);
 function path(q,i){
  const s=new URLSearchParams(q);if(i)s.set('lang',langs[i]);
  return './'+page+(s.size?'?'+s:'');
 }
 const lab=i=>'./laboratorium.html?lang='+langs[i]+'#katalog';
 const a=(href,label,attrs)=>h('a',{href,...attrs},label);
 const photo=(p,i,lazy=true)=>h('div',{class:'mn-visual'},h('span',{},tr('unavailable',i)),h('img',{src:p.photo.src,alt:p.name+' · '+p.sku,width:1600,height:900,loading:lazy?'lazy':'eager',decoding:'async',referrerpolicy:'no-referrer',...(lazy?{}:{itemprop:'image'})}));
 function tile(n,r,i){
  const p={name:core.title(r,i),sku:r[0],photo:core.image(n)};
  return h('a',{class:'mn-card','data-manik':core.code(n),href:path({produk:n+1},i)},
   photo(p,i),h('span',{class:'mn-cardbody'},h('small',{},p.sku),h('strong',{},p.name),
    h('span',{},[r[4],r[3]!==undefined?coreUnit(r,i):'',p.photo.series].filter(Boolean).join(' · '))));
 }
 let data;
 const coreUnit=(r,i)=>data.units[r[3]][i];
 async function tiles(ns,i){
  data=await core.ready();return h('div',{class:'mn-cards'},...await Promise.all(ns.map(async n=>tile(n,await core.row(n),i))));
 }
 function route(url,d){
  const p=url.searchParams,keys=['produk','seri','kategori'].filter(k=>p.has(k)),lang=p.get('lang')??'id',i=langs.indexOf(lang);
  const valid=(k,rx)=>!p.has(k)||p.getAll(k).length===1&&rx.test(p.get(k));
  if(i<0||p.getAll('lang').length>1||keys.length>1||!valid('produk',/^[1-9]\d{0,5}$/)||!valid('halaman',/^[1-9]\d{0,3}$/)||
    !valid('seri',/^[a-z]{1,20}lab$/)||!valid('kategori',/^[a-z0-9-]{1,65}$/))return null;
  const q={},k=keys[0],v=p.get(k),pg=+(p.get('halaman')||1);
  if(k)q[k]=v;
  const cat=k==='kategori'?core.topics.indexOf(v):-1,g=k==='seri'?d.series.indexOf(v):-1,n=k==='produk'?+v-1:-1;
  if(n>=100000||k==='seri'&&g<0||k==='kategori'&&cat<0||p.has('halaman')&&cat<0&&g<0)return null;
  const size=40,count=cat>=0?d.count[cat]:g>=0?1000:0,max=Math.ceil(count/size);
  if(pg>1&&pg>max)return null;
  if(pg>1)q.halaman=pg;
  return {i,q,n,pg,cat,g,size,count,max};
 }
 const brand='PT DINCORP INOVASI ASIA';
 async function render(url){
  const d=data=await core.ready(),args=route(url,d);
  if(!args)return null;
  const {i,q,n,pg,cat,g,size,count,max}=args,t=k=>tr(k,i),base=new URL('./',url);
  const absolute=j=>new URL(path(q,j),base).href;
  const link=(j,label)=>a(path(q,j),label,{lang:langs[j],hreflang:langs[j],...(j===i?{'aria-current':'page'}:{})});
  const header=h('header',{class:'mn-header'},a('./index.html?lang='+langs[i],brand,{class:'mn-brand'}),
    h('nav',{'aria-label':t('language')},...['ID','EN','MS','FR','ES'].map((x,j)=>link(j,x))));
  const form=h('form',{action:'./laboratorium.html#katalog',role:'search',class:'mn-search'},
   h('input',{type:'search',name:'cari',maxlength:'8192',placeholder:t('search'),'aria-label':t('search'),required:''}),
   h('input',{type:'hidden',name:'lang',value:langs[i]}),h('button',{type:'submit'},t('submit')));
  const crumbs=[a(lab(i),t('lab')),a(path({},i),t('home'))];
  let heading=t('home'),summary=[t('lab'),t('browse'),brand].join(' · '),keywords=[t('lab'),t('home'),'Sidoarjo','Indonesia'].join(', '),image='',content;
  if(n!==-1){
   const r=await core.row(n),p=core.product(n,r,i);
   const category=path({kategori:core.topics[r[2]]},i),part=Math.floor(n%1000/size)+1;
   const series=path({seri:p.photo.series,...(part>1?{halaman:part}:{})},i);
   heading=p.name+' · '+p.sku;
   keywords=p.keywords;summary=p.summary+' — '+p.description[1].replace(/\s+/g,' ').split('. ')[0].replace(/\.$/,'')+'.';image=p.photo.src;
   crumbs.push(a(category,p.cat));
   const msg=encodeURIComponent(t('photo')+' · '+p.sku+' · '+p.id+' · '+p.name);
   const host=url.hostname.toLowerCase().replace(/\.$/,'').split('.');
   if(host.length>2&&/^(www|cs|shop|pt|cv|parfum|order|panel|auth|dev|dev1|secure|security|api|project|domain|topup)$/.test(host[0]))host.shift();
   const dns=host.join('.'),email=/^[a-z0-9.-]+\.[a-z]{2,63}$/.test(dns)?'mailto:pt@'+dns+'?subject='+msg:'./kontak.html?lang='+langs[i];
   const fact=(k,v,prop)=>h('div',{},h('dt',{},k),h('dd',prop?{itemprop:prop}:{},v));
   const details=h('div',{class:'mn-info'},h('span',{class:'mn-label',itemprop:'category'},p.cat),
    h('h1',{itemprop:'name'},p.name),
    h('dl',{},fact(t('sku'),p.sku,'mpn'),fact('SKU',p.id,'sku'),p.brand?fact(['Merek','Brand','Jenama','Marque','Marca'][i],p.brand,'brand'):null,
      fact(t('pack'),p.pack||t('size')),fact(t('series'),a(series,p.photo.series))),
    h('aside',{class:'mn-note',role:'note'},p.notice,h('div',{class:'mn-actions'},a(email,t('mail')),a(d.wa+'?text='+msg,'WhatsApp',{rel:'noopener noreferrer',referrerpolicy:'no-referrer'}))));
   content=h('article',{itemscope:'',itemtype:'https://schema.org/Product'},
    h('link',{itemprop:'url',href:absolute(i)}),h('div',{class:'mn-detail'},photo(p,i,false),details),
    h('section',{class:'mn-copy'},h('h2',{},t('about')),h('div',{itemprop:'description'},...p.description.flatMap(s=>s.split('\n\n').map(v=>h('p',{},v)))),
     h('nav',{class:'mn-pages'},n>0?a(path({produk:n},i),'‹ '+t('previous')):null,a(series,p.photo.series),n<99999?a(path({produk:n+2},i),t('next')+' ›'):null)));
  }else if(g>=0||cat>=0){
   const name=g>=0?d.series[g]:d.cat[cat][i],from=(pg-1)*size,to=Math.min(from+size,count);
   const positions=cat>=0?core.bytes(d.index[cat].slice(4*from,4*to)):null;
   const ids=Array.from({length:to-from},(_,j)=>positions?positions[j*3]+positions[j*3+1]*256+positions[j*3+2]*65536:g*1000+from+j);
   const address=p=>path({...g>=0?{seri:d.series[g]}:{kategori:core.topics[cat]},...(p>1?{halaman:p}:{})},i);
   heading=name+' · '+t('page')+' '+pg;
   const grid=await tiles(ids,i);
   const names=await Promise.all(ids.slice(0,3).map(async id=>core.title(await core.row(id),i)));
   summary=[heading,t('lab'),...names].join(' · ');keywords=[name,t('lab'),...names,'Sidoarjo','Indonesia'].join(', ');
   content=h('section',{},h('h1',{},name),h('p',{},t('product')+' '+format(from+1,i)+'–'+format(to,i)+' / '+format(count,i)),grid,
    h('nav',{class:'mn-pages'},pg>1?a(address(pg-1),'‹ '+t('previous')):null,h('span',{},t('page')+' '+pg+' / '+max),pg<max?a(address(pg+1),t('next')+' ›'):null));
  }else{
   crumbs.pop();
   content=h('section',{},h('h1',{},t('browse')),h('h2',{},t('topics')),
    h('div',{class:'mn-directory'},...d.cat.map((c,j)=>a(path({kategori:core.topics[j]},i),c[i]+' · '+format(d.count[j],i)))),
    h('h2',{},t('series')),h('div',{class:'mn-directory'},...d.series.map(s=>a(path({seri:s},i),s))));
  }
  const root=h('div',{class:'mn-wrap'},header,h('nav',{class:'mn-crumbs'},...crumbs),form,content);
  const title=heading+' | DINCORP',canonical=absolute(i);
  const meta=(name,value)=>h('meta',{[name.startsWith('og:')?'property':'name']:name,content:value});
  const head=[h('title',{},title),meta('description',summary),meta('keywords',keywords),meta('robots','index,follow,max-image-preview:large,max-snippet:-1'),
   h('link',{rel:'canonical',href:canonical}),...[...langs,'x-default'].map((lang,j)=>h('link',{rel:'alternate',hreflang:lang,href:absolute(j%5)})),
   meta('og:title',title),meta('og:description',summary),meta('og:url',canonical),meta('og:type',n>=0?'product':'website'),meta('og:locale',['id_ID','en_US','ms_MY','fr_FR','es_ES'][i]),
   meta('twitter:card',image?'summary_large_image':'summary'),...(image?[meta('og:image',image),meta('og:image:alt',heading),meta('twitter:image',image)]:[])];
  return {head,root,lang:langs[i]};
 }
 return {tr,render,tiles,path,route,h};
}

function manikFold(s){
 return s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/μ/g,'u').replace(/α/g,'alpha').replace(/β/g,'beta').replace(/γ/g,'gamma').replace(/κ/g,'kappa').replace(/[™®℠]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
}
function manikKey(s){
 return (/^[a-zA-Z0-9 ._/-]*$/.test(s)?s.toLowerCase():manikFold(s)).replace(/[^a-z0-9]/g,'');
}
function manikHash(s){
 let h=2166136261;
 for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);
 return (h^(h>>>16))&8388607;
}

// Only the additional series uses this index. A bucket hit always needs a full string comparison.
function manikSearch(core,read){
 const {langs,ready,row,subject,target,title}=core;
 let dictionary,table,opening,directory,classes,packages;
 const packKey=s=>s.toLowerCase().replace(/[µμ]/g,'u').replace(/\s+/g,'').replace(/,/g,'.').replace(/×/g,'x');
 const valid=()=>true, yieldUI=()=>new Promise(ok=>setTimeout(ok,0));
 async function warm(){
  return opening??=Promise.all([ready(),read('katalog-manik-cari.bin')]).then(([d,a])=>{
   if(a.length%3||a.length<196611||a.length>1900000)throw Error('Invalid lookup length');
   dictionary=d;table=a;
   classes=new Map();d.cat.forEach((t,i)=>t.forEach(v=>classes.set(manikKey(v),i)));
   packages=new Map();d.units.forEach((t,i)=>t.forEach(v=>{if(v)packages.set(packKey(v),i)}));
   if(slot(0)!==65537||slot(65536)!==a.length/3)throw Error('Invalid lookup directory');
  });
 }
 function slot(i){const n=i*3;return table[n]+(table[n+1]<<8)+(table[n+2]<<16)}
 function candidates(key){
  if(!key)return [];
  const h=manikHash(key),b=h>>>7,start=slot(b),end=slot(b+1),ids=[];
  if(start<65537||end<start||end*3>table.length)throw Error('Invalid lookup range');
  for(let j=start;j<end;j++){const v=slot(j);if((v>>>17)===(h&127))ids.push(v&131071)}
  return ids;
 }
 async function byCode(key){
  for(const n of candidates(key))if(manikKey((await row(n))[0])===key)return n;
  return -1;
 }
 async function direct(key,prefix){
  const out=[];
  for(const n of candidates(key)){
   const r=await row(n);
   if(prefix&&!dictionary.cat[r[2]].some(x=>manikKey(x)===prefix))continue;
   if(manikKey(r[0])===key||manikKey(r[1])===key){out.push(n);continue}
   const base=subject(r);
   if(langs.some((_,i)=>manikKey(target(base,i))===key))out.push(n);
  }
  return out;
 }
 function ref(raw){
  const value=raw.trim().toLowerCase();
  let m=/^mn(\d{6})$/.exec(value);
  if(m&&+m[1]>0&&+m[1]<=100000)return +m[1]-1;
  m=/(?:^|\/)([a-z]+lab)([1-9]\d{0,3})(?:\.webp)?$/.exec(value);
  if(m&&+m[2]<=1000){const k=dictionary.series.indexOf(m[1]);if(k>=0)return k*1000+Number(m[2])-1}
  return -1;
 }
 function present(key){
  const h=manikHash(key),b=h>>>7,start=slot(b),end=slot(b+1);
  for(let j=start;j<end;j++)if((slot(j)>>>17)===(h&127))return true;
  return false;
 }
 // Remove a contiguous run of extra letters. Always recheck the complete label and preserve all digits.
 async function inserted(key,prefix,maximum=10){
  const limit=Math.min(maximum,Math.max(1,Math.floor(key.length*.4)),key.length-(prefix?1:3));
  const found=[];let boundary=limit;
  for(let width=1;width<=boundary;width++){
   for(let at=0;at<=key.length-width;at++){
    if(/\d/.test(key.slice(at,at+width)))continue;
    const test=key.slice(0,at)+key.slice(at+width);
    if(present(test))found.push(...await direct(test,prefix));
   }
   if(found.length)boundary=Math.min(boundary,width+2);
  }
  return [...new Set(found)];
 }
 async function measured(body,prefix){
  const marks=body.split(/\s+/);
  if(marks.length<2)return [];
  for(let count=1;count<Math.min(marks.length,8);count++){
   const unit=packages.get(packKey(marks.slice(-count).join(' ')));
   if(unit===undefined)continue;
   const ids=await direct(manikKey(marks.slice(0,-count).join(' ')),prefix);
   const matches=[];
   for(const n of ids)if((await row(n))[3]===unit)matches.push(n);
   if(matches.length)return matches;
  }
  return [];
 }
 const digits=k=>k.replace(/\D/g,'');

 function numbers(q){
  return q.toLowerCase().replace(/[µμ]/gu,'u').replace(/(\d),(\d)/g,'$1.$2')
   .replace(/\b(\d+(?:\.\d+)?)\s*(?:microli(?:tre|ter|tro)s?|mikroliter|ul|millili(?:tre|ter)s?|mililit(?:er|ro)s?|ml|lit(?:res?|ers?|ros?)|l|microgra(?:m(?:me)?s?|mos?)|mikrogram|ug|milligram(?:me)?s?|miligra(?:m|mos?)|mg|kg|grams?|grammes?|gramos?|g|tes|tests?|pruebas?|ujian|reaksi|reactions?|réactions?|reacciones|tindak balas|cakram|cakera|discs?|disques?|discos?|strip[s]?|jalur|bandelettes?|tiras?|units?|unités?|unidades?)\b/giu,(m,n)=>{
    const u=manikKey(m.substring(n.length)),x=Number(n);
    let f=/^(?:ul|microli|mikroli)/.test(u)?'ul':/^(?:ml|milli[l]|milili)/.test(u)?'ml':/^l/.test(u)?'l':/^(?:ug|microgr|mikrogr)/.test(u)?'ug':/^(?:mg|milligr|miligr)/.test(u)?'mg':/^kg/.test(u)?'kg':/^g/.test(u)?'g':/^(?:te|prue|uji)/.test(u)?'test':/^(?:re|tindak)/.test(u)?'reaction':/^(?:ca|di)/.test(u)?'disc':/^(?:st|ja|ba|ti)/.test(u)?'strip':'unit';
    const unit={ul:1,ml:1000,l:1e6,ug:1,mg:1000,g:1e6,kg:1e9};
    return unit[f]?' size'+Math.round(x*unit[f])+(f.endsWith('l')?'ul':'ug')+' ':' size'+n+f+' ';
   });
 }
 const norm=s=>manikFold(numbers(s));
 const emptyWords=new Set(('the for in with a an i need of please can you get want give me im looking buy find show search product products laboratory lab supply supplies catalogue catalog catalogo code item brand packaging size and reagent reagents price harga produk nama kode katalog merk merek kemasan beli minta saya mau ada cari carikan tolong butuh untuk dengan ini dari dan yang di jual bahan alat barang laboratorium makmal saiz carian kod peralatan ingin nak mencari boleh apa bagi sebuah satu botol laboratoire pour la le les avec des du de une un sur je voudrais cherche recherche produit produits catalogue materiel reactif prix du reference taille boite et en el lo los las por busco estoy buscando con una del al para producto productos laboratorio quiero precio necesito codigo y').split(' '));
 const aliases=[['antibody','antibodies','antibodi','anticuerpo','anticuerpos','anticorps','antibody','antibady'],['tikus','rat','rata'],['mouse','mencit','souris','raton'],['kelinci','rabbit','arnab','lapin','conejo'],['vial','flacon','botol','bottle','botella'],['kit','coffret','testkit'],['peptide','peptida','peptido'],['polyklonal','poliklonal','polyclonal','polyclonaux','policlonal','poliklon'],['monoklonal','monoclonal','monoklon'],['merah','rojo','rouge','red'],['tutup','penutup','bertutup','bouchon','tapon','cap','lid'],['putih','blanco','blanca','blanc','white'],['biru','blue','bleu','azul'],['gula','sugar','glucose','glukosa','glucosa'],['protein','proteina','proteine','proteins']];
 const equivalents=new Map();
 function synonyms(xs){
  const tokens=[...new Set(xs.map(manikFold).filter(x=>x&&!x.includes(' ')))];
  if(tokens.length>1)for(const t of tokens)equivalents.set(t,tokens[0]);
 }
 const word=x=>equivalents.get(x)||x;
 const terms=s=>norm(s).split(' ').map(word);
 async function build(){
  await warm();
  const d=dictionary;
  for(const a of d.words)synonyms(a);
  for(const a of aliases)synonyms(a);
  const src=await read('katalog-manik-istilah.bin');
  const r=new Blob([src]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
  const buf=new Uint8Array(2112041);let used=0,complete=false;
  try{
   for(let j=0;j<=buf.length;j++){
    const {value,done}=await r.read();if(done){complete=used===buf.length;break}
    if(!value.length||value.length>buf.length-used)throw Error('Invalid terms length');
    buf.set(value,used);used+=value.length;
   }
  }finally{if(!complete)await r.cancel().catch(()=>{});r.releaseLock()}
  if(!complete||buf[686022]!==10||buf[686023]!==10)throw Error('Invalid terms');
  const keys=new TextDecoder('utf-8',{fatal:true}).decode(buf.subarray(0,686022)).split('\n');
  if(keys.length!==67744)throw Error('Incomplete vocabulary');
  const data=new Uint32Array(1053807),ranges=new Map();
  let at=686024,p=0,deadline=performance.now()+10;
  for(let j=0;j<keys.length;j++){
   const k=keys[j],sep=k.lastIndexOf(' '),word=k.slice(0,sep),size=parseInt(k.slice(sep+1),36);
   if(!word||size<1||!Number.isSafeInteger(size)||p+size>data.length)throw Error('Invalid postings');
   ranges.set(word,p);let id=0;
   for(let l=0;l<size;l++){
    let part=0;
    for(let bit=0;bit<=14;bit+=7){
     if(at>=buf.length)throw Error('Incomplete postings');
     const b=buf[at++];part+=(b&127)<<bit;
     if(b<128)break;if(bit===14)throw Error('Invalid delta');
    }
    id+=part;if(id>=100000||(!part&&l>0))throw Error('Invalid record');
    data[p++]=id+(l===size-1?0x80000000:0);
   }
   if(!(j&2047)&&performance.now()>deadline){await yieldUI();deadline=performance.now()+10}
  }
  if(p!==data.length||at!==buf.length)throw Error('Invalid terms index');
  const links=new Map();
  function point(t,key){
   if(!t)return;let a=links.get(t);if(!a)links.set(t,a=[]);if(!a.includes(key))a.push(key);
  }
  const join=(a,b)=>a.forEach((g,j)=>g.flatMap(terms).forEach(t=>point(t,b+j)));
  join(d.cat,':c');join(d.pics,':p');
  d.units.forEach((unit,j)=>{
   const q=unit[1],sizes=q.match(/\d+(?:\.\d+)?/g)||[],u=q.match(/[a-zµ]+$/i)?.[0];
   const set=new Set(unit.flatMap(terms).concat(sizes));
   if(u){set.add(manikFold(u));if(q.includes('/'))for(const n of sizes)set.add(norm(n+' '+u))}
   for(const t of set)point(t,':u'+j);
  });
  const memo=new Map();
  function posting(t){
   if(memo.has(t))return memo.get(t);
   const list=[];
   for(const k of [t,...(links.get(t)||[])]){
    const offset=ranges.get(k);if(offset===undefined)continue;
    for(let pos=offset;pos<data.length;pos++){
     const v=data[pos];list.push(v&0x7fffffff);if(v>>>31)break;
    }
   }
   const result=links.has(t)?[...new Set(list)].sort((a,b)=>a-b):list;
   if(memo.size>=32)memo.delete(memo.keys().next().value);memo.set(t,result);return result;
  }
  return {posting,ranges,links};
 }
 function pool(){return directory??=build()}
  function titleDistance(query, limit) {
    const size=query.length, blocks=Math.ceil(size/32), top=1<<((size-1)&31);
    if(!size)return word=>word.length;
    if(blocks===1) {
      const mask=new Int32Array(128), other=new Map();
      for(let i=0;i<size;i++) {
        const c=query.charCodeAt(i), bit=1<<i;
        if(c<128)mask[c]|=bit;else other.set(c,(other.get(c)||0)|bit);
      }
      return word=>{
        let positive=-1,negative=0,diagonal=0,previous=0,score=size;
        for(let j=0;j<word.length;j++) {
          const c=word.charCodeAt(j), match=c<128?mask[c]:other.get(c)||0;
          const x=match|negative, swap=((~diagonal&match)<<1)&previous;
          diagonal=(((x&positive)+positive)^positive)|x|swap;
          const hp=negative|~(diagonal|positive), hn=diagonal&positive;
          score+=Number((hp&top)!==0)-Number((hn&top)!==0);
          if(score>limit+word.length-j-1)return Infinity;
          const shifted=(hp<<1)|1;
          positive=(hn<<1)|~(diagonal|shifted);negative=diagonal&shifted;previous=match;
        }
        return score;
      };
    }
    const masks=new Map(),empty=new Int32Array(blocks);
    for(let i=0;i<size;i++) {
      const c=query.charCodeAt(i);
      let mask=masks.get(c);
      if(!mask)masks.set(c,mask=new Int32Array(blocks));
      mask[i>>>5]|=1<<(i&31);
    }
    const pos=new Int32Array(blocks),neg=new Int32Array(blocks),diag=new Int32Array(blocks);
    return word=>{
      pos.fill(-1);neg.fill(0);diag.fill(0);
      let previous=empty,score=size;
      for(let j=0;j<word.length;j++){
        const match=masks.get(word.charCodeAt(j))||empty;
        let carry=0,positiveCarry=1,negativeCarry=0,swapCarry=0;
        for(let block=0;block<blocks;block++){
          const p=pos[block],n=neg[block],m=match[block],x=m|n;
          const swaps=~diag[block]&m;
          const sum=((x&p)>>>0)+(p>>>0)+carry;
          carry=Number(sum>0xffffffff);
          const d=((sum|0)^p)|x|(((swaps<<1)|swapCarry)&previous[block]);
          swapCarry=swaps>>>31;diag[block]=d;
          const hp=n|~(d|p),hn=d&p;
          if(block===blocks-1)score+=Number((hp&top)!==0)-Number((hn&top)!==0);
          const shifted=(hp<<1)|positiveCarry;
          pos[block]=((hn<<1)|negativeCarry)|~(d|shifted);neg[block]=d&shifted;
          positiveCarry=hp>>>31;negativeCarry=hn>>>31;
        }
        if(score>limit+word.length-j-1)return Infinity;
        previous=match;
      }
      return score;
    };
  }

 function intersect(arrays){
  if(!arrays.length)return [];
  const sorted=arrays.sort((a,b)=>a.length-b.length);
  let list=sorted[0];
  for(let i=1;i<sorted.length&&list.length;i++){
   const rows=sorted[i],out=[];
   let j=0;
   for(const n of list){
    for(;j<rows.length&&rows[j]<n;j++){}
    if(rows[j]===n)out.push(n);
   }
   list=out;
  }
  return list;
 }
 function partial(body,db,cat){
  const tokens=[...new Set(terms(body).filter(t=>t&&!emptyWords.has(t)))];
  if(!tokens.length||tokens.length>38)return [];
  const arrays=tokens.map(t=>db.posting(t));
  if(cat>=0)arrays.push(db.posting(':c'+cat));
  return intersect(arrays);
 }
 async function closest(query,body,i,db,cat,active){
  const num=digits(query),radius=Math.min(10,Math.max(1,Math.floor(query.length*.36)));
  const candidates=new Set();
  const tokens=terms(body).filter(t=>t&&!emptyWords.has(t));
  const add=ids=>{if(ids.length<=1400)for(const n of ids)candidates.add(n)};
  if(num)add(db.posting(':d'+num));
  for(const t of tokens.slice(0,12))add(db.posting(t));
  if(!candidates.size&&tokens.length<=5){
   const unknown=tokens.filter(t=>t.length>=3&&!db.ranges.has(t)&&!db.links.has(t));
   for(const t of unknown.slice(0,2)){
    const limit=Math.min(5,Math.max(1,Math.floor(t.length/3))),distance=titleDistance(t,limit);
    let best=limit,match=[];
    for(const key of db.ranges.keys()){
     if(key[0]===':'||Math.abs(key.length-t.length)>best||digits(key)!==digits(t))continue;
     const diff=distance(key);if(diff>best)continue;
     if(diff<best){match=[];best=diff}
     if(match.length<12)match.push(key);
    }
    for(const k of match)add(db.posting(k));
    if(match.length===1){
     const sets=tokens.map(v=>db.posting(v===t?match[0]:v));if(cat>=0)sets.push(db.posting(':c'+cat));
     const results=intersect(sets);if(results.length)return results;
    }
   }
  }
  if(!active()||!candidates.size)return [];
  const measure=titleDistance(query,radius),hits=[];
  let best=radius,at=0;
  for(const n of candidates){
   if(!(at++&127)){if(!active())return [];if(at>1)await yieldUI()}
   const r=await row(n);if(cat>=0&&r[2]!==cat)continue;
   const b=subject(r);
   let diff=Infinity;
   for(const label of [r[0],r[1],b,target(b,i)]){
    const k=manikKey(label);
    if(Math.abs(query.length-k.length)>best||digits(k)!==num||k.length<3)continue;
    diff=Math.min(diff,measure(k));
   }
   if(diff>best)continue;
   if(diff<best){hits.length=0;best=diff}
   hits.push(n);
  }
  return hits;
 }
 async function find(raw,i,active=valid){
  raw=String(raw||'').trim();
  if(!raw||raw.length>8192||!active())return [];
  if(!table)await warm();
  const id=ref(raw);if(id!==-1)return [id];
  const marker=/(?:kode katalog|catalogue reference|kod katalog|référence catalogue|referencia de catálogo)\s+([a-z0-9._/-]{2,24})[.](?:\s|$)/iu.exec(raw);
  if(marker){const n=await byCode(manikKey(marker[1]));if(n>=0)return [n]}
  const fields=raw.split(/\s+·\s+/g),parts=fields.slice(0,10);
  if(parts.length>1)for(const p of parts.slice(1).reverse())if(/^[a-zA-Z0-9._/-]{1,24}$/.test(p)){
   const n=await byCode(manikKey(p));
   if(n>=0){const r=await row(n);if(p===r[0]&&raw.startsWith(title(r,i)+' · '+p))return [n]}
  }
  const rawKey=manikKey(raw);
  if(!rawKey||rawKey.length>500)return [];
  const prefix=fields.length>1?manikKey(fields[0]):'';
  const cat=prefix?(classes.get(prefix)??-1):-1;
  const body=cat>=0?fields.slice(1).join(' '):raw;
  const key=cat>=0?manikKey(body):rawKey;
  const exact=await direct(key,cat>=0?prefix:'');
  if(!active())return [];
  if(exact.length){
   const r=await row(exact[0]);
   // Keep literal titles first when a short name also differs by a single letter.
   const literal=raw===title(r,i),shortLabel=cat>=0&&/^[a-z]{4,6}$/.test(key);
   if(raw===r[1]||(literal&&!shortLabel)||(cat<0&&key===manikKey(r[0]))||key.length>100||(!prefix&&key===manikKey(subject(r))))return exact;
   const alternatives=await inserted(key,cat>=0?prefix:'',literal?1:10);
   return [...new Set([...exact,...alternatives])];
  }
  if(/\d/.test(body)&&/\s/.test(body)){
   const measuredIds=await measured(body,cat>=0?prefix:'');
   if(measuredIds.length)return measuredIds;
  }
  const tokens=raw.match(/[a-zA-Z0-9][a-zA-Z0-9_./-]{3,23}/g)||[];
  for(const token of tokens.slice(0,20))if(/\d/.test(token)){
   const n=await byCode(manikKey(token));
   if(n>=0)return [n];
  }
  if(key.length<2)return [];
  if(key.length>=(cat>=0?2:4)&&key.length<=120){
   const extra=await inserted(key,cat>=0?prefix:'');
   if(extra.length||!active())return extra;
  }
  if(!active())return [];
  const db=await pool();if(!active())return [];
  const matches=partial(body,db,cat);
  if(matches.length||key.length<3||key.length>160||!active())return matches;
  return closest(key,body,i,db,cat,active);
 }
 return {warm,find,byCode,pool};
}

function manikScanner(core,api,read,language){
 function position(data,digest){
  if(data.length!==1500000||digest.length<12)throw Error('Invalid photograph index');
  let low=0,high=99999;
  for(let round=0;round<17&&low<=high;round++){
   const mid=(low+high)>>>1,offset=15*mid;
   let delta=0;
   for(let j=0;j<12&&!delta;j++)delta=digest[j]-data[offset+j];
   if(delta<0)high=mid-1;
   else if(delta>0)low=mid+1;
   else return data[offset+12]+256*data[offset+13]+65536*data[offset+14];
  }
  return -1;
 }
 const scan=async(n,active)=>{
  if(!active()||!Number.isInteger(n)||n<0||n>=100000)return '';
  const r=await core.row(n);
  return active()?{id:core.code(n),label:core.title(r,language())+' · '+r[0]}:'';
 };
 async function exact(digest,active){
  if(!active()||!(digest instanceof Uint8Array)||digest.length!==32)return '';
  const data=await read('katalog-manik-foto.bin');
  return scan(position(data,digest),active);
 }
 async function label(lines,active){
  const accepted=new Set();
  for(const line of lines.slice(0,20)){
   if(!active()||!(line.score>=.88)||typeof line.q!=='string'||line.q.length>140||/@|https?:|www\./i.test(line.q))continue;
   const keys=[line.q,...line.q.split(/\s+/)].map(manikKey).filter(x=>/^(?=.*[a-z])(?=.*\d)[a-z0-9]{6,21}$/.test(x));
   if(!keys.length)continue;
   await api.warm();
   for(const key of new Set(keys)){const n=await api.byCode(key);if(n>=0)accepted.add(n)}
   if(accepted.size>1)return '';
  }
  return accepted.size===1?scan(accepted.values().next().value,active):'';
 }
 return {exact,label};
}

function manikClient(pins){
 'use strict';
 const inside=document.getElementById('manik-root'),search=document.getElementById('lab-search');
 if(!inside&&!search)return;
 const directory=new URL('./',location.href),cache=new Map();
 async function verified(name){
  if(!Object.hasOwn(pins,name)||!/^katalog-manik-[a-z0-9]+\.(?:json|bin)$/.test(name)||!crypto.subtle)throw Error('Unknown resource');
  const [size,digest]=pins[name],integrity='sha512-'+digest;
  if(!Number.isSafeInteger(size)||size<2||size>=1900000||!/^[a-zA-Z0-9+/]{86}==$/.test(digest))throw Error('Invalid integrity metadata');
  const url=new URL(name,directory);if(url.origin!==location.origin)throw Error('Invalid catalogue origin');
  url.searchParams.set('v',digest);
  const rsp=await fetch(url,{mode:'same-origin',credentials:'same-origin',redirect:'error',cache:'force-cache',integrity});
  if(rsp.status!==200||!rsp.body||rsp.redirected)throw Error('Resource unavailable');
  const r=rsp.body.getReader(),a=new Uint8Array(size);let at=0,complete=false;
  try{
   for(let i=0;i<=size;i++){
    const {value,done}=await r.read();if(done){complete=at===size;break}
    if(!value.length||at+value.length>size)throw Error('Resource exceeds declared length');
    a.set(value,at);at+=value.length;
   }
  }finally{if(!complete)await r.cancel().catch(()=>{});r.releaseLock()}
  if(!complete||btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-512',a))))!==digest)throw Error('Invalid catalogue resource');
  return name.endsWith('.bin')?a:JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(a));
 }
 function read(name){
  if(!cache.has(name))cache.set(name,verified(name));
  return cache.get(name);
 }
 const core=manikCore(read),view=manikView(core),{langs}=core,{tr,h}=view;
 const language=()=>Math.max(0,langs.indexOf(document.documentElement.lang));
 const dom=x=>{
  if(!Array.isArray(x))return document.createTextNode(String(x));
  const [tag,attrs,...kids]=x,node=document.createElement(tag);
  if(tag==='img')node.addEventListener('error',()=>node.hidden=true,{once:true});
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value));
  for(const child of kids)node.append(dom(child));
  return node;
 };
 if(inside){
  if(inside.hasAttribute('data-rendered')){
   for(const img of inside.querySelectorAll('img')){
    if(img.complete&&!img.naturalWidth)img.hidden=true;
    else img.addEventListener('error',()=>img.hidden=true,{once:true});
   }
   return;
  }
  const lang=Math.max(0,langs.indexOf(new URLSearchParams(location.search).get('lang')));
  function failure(key){
   document.documentElement.lang=langs[lang];
   const meta=document.createElement('meta');meta.name='robots';meta.content='noindex,follow';document.head.append(meta);
   inside.replaceChildren(dom(h('div',{class:'mn-wrap'},h('h1',{},tr(key,lang)),h('a',{href:'./laboratorium.html?lang='+langs[lang]+'#katalog'},tr('lab',lang)))));
  }
  view.render(new URL(location.href)).then(v=>{
   if(!v){failure('invalid');return}
   document.documentElement.lang=v.lang;
   document.head.querySelectorAll('title,meta[name="description"],meta[name="robots"],link[rel="canonical"]').forEach(t=>t.remove());
   document.head.append(...v.head.map(dom));
   inside.replaceChildren(dom(v.root));
  }).catch(()=>failure('error'));
  return;
 }
 const api=manikSearch(core,read),holder=document.getElementById('manik-results'),hub=document.getElementById('manik-hub');
 if(!holder||!hub)return;
 // An exact file match is only an identifier. Nothing from the photo is sent to the server.
 const scanner=manikScanner(core,api,read,language);
 Object.defineProperty(globalThis,'DiracManikPhoto',{value:Object.freeze(scanner),configurable:false,writable:false});
 let version=0,delay,previous='';
 const kind=document.getElementById('lab-kind'),category=document.getElementById('lab-category'),sort=document.getElementById('lab-sort');
 async function show(ids,offset,i,active,query){
  if(!active())return;
  const n=ids.length,count=8,to=Math.min(offset+count,n);
  const list=await view.tiles(ids.slice(offset,to),i);
  if(!active())return;
  const controls=dom(h('nav',{class:'mn-pages'},
   offset?h('button',{type:'button','data-offset':offset-count},'‹ '+tr('previous',i)):null,
   h('span',{},tr('matching',i)+' · '+(offset+1)+'–'+to+' / '+n.toLocaleString(langs[i])),
   to<n?h('button',{type:'button','data-offset':to},tr('next',i)+' ›'):null));
  controls.addEventListener('click',event=>{
   const button=event.target.closest('button[data-offset]');
   if(!button||!active())return;
   const next=Number(button.dataset.offset);
   if(!Number.isInteger(next)||next<0||next>=n||next%count)return;
   show(ids,next,i,active,query).catch(()=>failed(active,i));
  });
  holder.replaceChildren(controls,dom(list),dom(h('p',{class:'mn-other'},tr('other',i))));
  holder.hidden=false;holder.dataset.query=query;
 }
 function failed(active,i){
  if(!active())return;
  holder.textContent=tr('error',i);holder.hidden=false;
 }
 function refresh(event){
  const i=language(),query=search.value.trim(),order=sort?.value;
  const spelling=JSON.stringify([query,i,kind?.value,category?.value,order]);
  if(previous===spelling)return;
  previous=spelling;
  const link=view.path({},i);
  if(hub.getAttribute('href')!==link||!hub.dataset.locale){
   hub.href=link;hub.textContent=tr('home',i)+' · '+tr('browse',i);hub.dataset.locale=langs[i];
  }
  clearTimeout(delay);const token=++version;
  const active=()=>version===token&&i===language()&&search.value.trim()===query;
  holder.hidden=true;holder.replaceChildren();delete holder.dataset.query;
  if(!query||kind?.value&&kind.value!=='Bahan'||category?.value||new URLSearchParams(location.search).has('topik'))return;
  delay=setTimeout(async()=>{
   if(!active())return;
   try{
    let ids=await api.find(query,i,active);
    if(!ids.length||!active())return;
    if(order==='name'&&ids.length>1){
     const labels=await Promise.all(ids.map(async n=>[n,core.title(await core.row(n),i)]));
     const c=new Intl.Collator(langs[i],{numeric:true});
     ids=labels.sort((a,b)=>c.compare(a[1],b[1])).map(x=>x[0]);
    }
    if(active())await show(ids,0,i,active,query);
   }catch{failed(active,i)}
  },event?.inputType==='insertText'?85:0);
 }
 search.addEventListener('input',refresh);
 // The original catalogue also restores a query from history without an input event.
 const status=document.getElementById('lab-results');
 if(status)new MutationObserver(()=>refresh()).observe(status,{attributes:true,attributeFilter:['class'],childList:true});
 search.addEventListener('focus',()=>{if(!navigator.connection?.saveData)api.warm().catch(()=>{})},{once:true});
 for(const x of [kind,category,sort])x?.addEventListener('change',refresh);
 document.getElementById('lab-reset')?.addEventListener('click',()=>queueMicrotask(()=>refresh()));
 new MutationObserver(()=>refresh()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 window.addEventListener('pageshow',()=>refresh());
 window.addEventListener('popstate',()=>queueMicrotask(()=>refresh()));
 refresh();
}

manikClient({"katalog-manik-1.json":[1278793,"m2l6SJmbrwFKETwhYkWMFUQkl0MYVW7ITRlQWqQNo0XaHxRrWW9QdCJpD3VIfCIsYxc7dJxORvgY4l+wSmgANw=="],"katalog-manik-2.json":[1289993,"mzNPZORrHx98wjMwS6X4ZYe+Zbt7U0Go/DngwixMHt5oyUOVnpWVj1jSwgj/MmykUFkWodC8iJXZLzX47+pTOw=="],"katalog-manik-cari.bin":[1439286,"+2kfWK5SzVH6eujg14FwlgvmcDhg2fz9Vvj3x6DFwwpYYByn21syCBRyP6SfMt3IjueEOah/e4axSOwDiXRCWw=="],"katalog-manik-foto.bin":[1500000,"LkLeUjj5Qn28izOzDUG7P4FcSLNm7lmBJGmPUY7WSibxVJ6+Y6t+VB3ZRink4qFXUpOMmi4vJVPO07TGE6Av9A=="],"katalog-manik-istilah.bin":[1201198,"uX7Tei7LBPS1Czo0Vhpq19DgYFwvAp78FJXlG30HspQdEIEuU/VAMzGnA43v0lMkTOMKk5QyDk7ph2JKRFWQtA=="],"katalog-manik-teks.json":[550632,"D947wBY4ld9vHCrV0QC+Q5ZnSokc6bMo9Fd6smuwpxuV6vT680VZ6a1a/bABfeK6GnC6PS49v6/jp4jegH6Nzg=="]});
})();
