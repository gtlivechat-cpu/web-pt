(()=>{
'use strict';
// Manik catalogue. Record positions are stable and do not reuse any earlier product ID.
function manikCore(read){
 'use strict';
 const langs=['id','en','ms','fr','es'],N=100000;
 const excluded=[1,229,247,548,627,637,749,877,966,1048,1167,1269,1823,1854,2037,2104,2708,2730,2750,3201,3235,3273,3472,3480,3667,3805,3811,3861,4003,4155,4315,4433,4500,4565,4681,4959,5074,5238,5385,5386,5427,5507,5677,5705,6074,6134,6166,6200,6342,6676,6683,6688,6964,7000,7097,7171,7759,8089,8261,8418,8518,8727,9159,9402,9575,9650,9850,10335,10388,10396,10475,10502,10566,10682,10757,11176,11268,11611,11632,11904,12024,12101,12269,12368,12757,12918,12963,13096,13276,13474,13660,13781,13801,13994,14304,14408,14458,14598,16597],held=new Set(excluded),total=N-held.size;
 const listed=n=>n>=0&&n<N&&!held.has(n);
 // Rank in the active list and the stable record offset are distinct.
 function before(n){
  let lo=0,hi=excluded.length;
  while(lo<hi){const m=(lo+hi)>>1;if(excluded[m]<n)lo=m+1;else hi=m}
  return n-lo;
 }
 function offset(rank){
  let lo=0,hi=excluded.length;
  while(lo<hi){const m=(lo+hi)>>1;if(excluded[m]-m<=rank)lo=m+1;else hi=m}
  return rank+lo;
 }
 const groups=new Map(),decoded=[], slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-');
 const bytes=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),x=>x.charCodeAt(0));
 let d,terms,pattern,topics,labels;
 const accept=(v)=>{if(!v)throw Error('Invalid Manik data');return v};
 async function ready(){
  if(d)return d;
  const v=await read('katalog-manik-teks.json');
  const locales=a=>Array.isArray(a)&&a.length===5&&a.every(t=>typeof t==='string'&&t.length<2100);
  accept(v.series.length===100&&new Set(v.series).size===100&&v.series.every(s=>/^[a-z]{1,20}lab$/.test(s))&&v.cat.length===69&&v.units.length===141&&v.pics.length===14&&v.words.length<600&&v.context.length===13);
  accept([...v.cat,...v.units,...v.words,...v.context,...v.pics,...Object.values(v.copy)].every(locales)&&v.words.every(a=>/^[a-zA-Z -]{1,65}$/.test(a[1])));
  accept(v.index.length===69&&v.count.length===69&&v.count.reduce((a,b)=>a+b,0)===total&&v.index.every((s,i)=>s.length===4*v.count[i])&&/^https:\/\/[a-z0-9.-]+\/$/.test(v.asset));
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
  decoded[k]=a;return a;
 }
 async function group(k){
  accept(Number.isInteger(k)&&k>=0&&k<100);
  if(!d)await ready();
  if(!groups.has(k))groups.set(k,unpack(k));
  return groups.get(k);
 }
 async function row(n){
  accept(Number.isInteger(n)&&n>=0&&n<N);
  const k=Math.floor(n/1000);return (decoded[k]||await group(k))[n%1000];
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
  const keywords=[...new Set([name,code(n),term,sku,brand,cat,pack,photo.series,raw,['bahan laboratorium','laboratory supplies','bahan makmal','matériel de laboratoire','material de laboratorio'][i],'Sidoarjo','Jawa Timur','Indonesia'].filter(Boolean))].join(', ');
  return {name,term,sku,raw,cat,brand,pack,summary,pic,keywords,photo,description,notice:d.copy.notice[i],id:code(n)};
 }
 return {total,listed,before,offset,langs,ready,group,row,subject,target,title,product,image,code,bytes,get topics(){return topics}};
}

function manikView(core){
 const {langs}=core;
 const copy={
 lab:['Katalog laboratorium','Laboratory catalogue','Katalog makmal','Catalogue de laboratoire','Catálogo de laboratorio'],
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
 error:['Data produk belum dapat dimuat.','Product data could not be loaded.','Data produk tidak dapat dimuatkan.','Impossible de charger les produits.','No se pudieron cargar los productos.'],
 invalid:['Halaman tidak ditemukan','Page not found','Halaman tidak ditemui','Page introuvable','Página no encontrada'],
 photo:['Minta foto asli','Request an actual photo','Minta gambar sebenar','Demander une photo réelle','Solicitar una foto real'],
 mail:['Email','Email','E-mel','E-mail','Correo electrónico'],
 };
 const h=(name,attrs,...kids)=>[name,attrs,...kids.filter(x=>x!==null&&x!==undefined&&x!==false)];
 const tr=(key,i)=>copy[key][i],page='laboratorium.html';
 const formats=langs.map(l=>new Intl.NumberFormat(l)),format=(n,i)=>formats[i].format(n);
 function path(q,i){
  const s=new URLSearchParams(q);if(typeof q.produk==='number')s.set('produk',core.code(q.produk-1));if(i)s.set('lang',langs[i]);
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
  if(i<0||p.getAll('lang').length>1||keys.length>1||!valid('produk',/^MN(?:0\d{5}|100000)$/)||!valid('halaman',/^[1-9]\d{0,3}$/)||
    !valid('seri',/^[a-z]{1,20}lab$/)||!valid('kategori',/^[a-z0-9-]{1,65}$/))return null;
  const q={},k=keys[0],v=p.get(k),pg=+(p.get('halaman')||1);
  if(k)q[k]=v;
  const cat=k==='kategori'?core.topics.indexOf(v):-1,g=k==='seri'?d.series.indexOf(v):-1,n=k==='produk'?Number(v.slice(2))-1:-1;
  if(!k||k==='produk'&&!core.listed(n)||p.has('topik')||p.has('sku')||k==='seri'&&g<0||k==='kategori'&&cat<0||p.has('halaman')&&cat<0&&g<0)return null;
  const size=40,count=cat>=0?d.count[cat]:g>=0?core.before(1000*(g+1))-core.before(1000*g):0,max=Math.ceil(count/size);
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
  const crumbs=[a(lab(i),t('lab'))];
  let heading,summary,keywords,image='',content,item;
  if(n!==-1){
   const r=await core.row(n),p=core.product(n,r,i);
   const category=path({kategori:core.topics[r[2]]},i),part=Math.floor((core.before(n)-core.before(n-n%1000))/size)+1;
   const series=path({seri:p.photo.series,...(part>1?{halaman:part}:{})},i);
   heading=p.name+' · '+p.sku;
   keywords=p.keywords;summary=p.summary+' — '+p.description[1].replace(/\s+/g,' ').split('. ')[0].replace(/\.$/,'')+'.';image=p.photo.src;
   crumbs.push(a(category,p.cat));
   const msg=encodeURIComponent(t('photo')+' · '+p.sku+' · '+p.id+' · '+p.name);
   const host=url.hostname.toLowerCase().replace(/\.$/,'').split('.');
   if(host.length>2&&/^(www|cs|shop|pt|cv|parfum|order|panel|auth|dev|dev1|secure|security|api|project|domain|topup)$/.test(host[0]))host.shift();
   const dns=host.join('.'),email=/^[a-z0-9.-]+\.[a-z]{2,63}$/.test(dns)?'mailto:pt@'+dns+'?subject='+msg:'./kontak.html?lang='+langs[i];
   const record={key:p.id,kind:'lab',image,brand:p.brand,sku:p.sku,reference:p.sku};
   const local={name:p.name,category:p.cat,summary:p.summary,keywords:p.keywords,alt:p.name+' · '+p.sku,
    description:p.description.flatMap(s=>s.split('\n\n')),unit:p.pack,facts:[['SKU',p.id],[t('series'),p.photo.series]]};
   const notice=[p.notice,' ',a(email,t('mail')),' · ',a(d.wa+'?text='+msg,'WhatsApp',{target:'_blank',rel:'noopener noreferrer',referrerpolicy:'no-referrer'})];
   item={record,local,notice,category,series,canonical:absolute(i),back:path({},i)+'#katalog'};
  }else if(g>=0||cat>=0){
   const name=g>=0?d.series[g]:d.cat[cat][i],from=(pg-1)*size,to=Math.min(from+size,count);
   const positions=cat>=0?core.bytes(d.index[cat].slice(4*from,4*to)):null;
   const ids=Array.from({length:to-from},(_,j)=>positions?positions[j*3]+positions[j*3+1]*256+positions[j*3+2]*65536:core.offset(core.before(g*1000)+from+j));
   const address=p=>path({...g>=0?{seri:d.series[g]}:{kategori:core.topics[cat]},...(p>1?{halaman:p}:{})},i);
   heading=name+' · '+t('page')+' '+pg;
   const grid=await tiles(ids,i);
   const names=await Promise.all(ids.slice(0,3).map(async id=>core.title(await core.row(id),i)));
   summary=[heading,t('lab'),...names].join(' · ');keywords=[...new Set([heading,name,t('lab'),...names,'Sidoarjo','Jawa Timur','Indonesia'])].join(', ');
   content=h('section',{},h('h1',{},name),h('p',{},t('product')+' '+format(from+1,i)+'–'+format(to,i)+' / '+format(count,i)),grid,
    h('nav',{class:'mn-pages'},pg>1?a(address(pg-1),'‹ '+t('previous')):null,h('span',{},t('page')+' '+pg+' / '+max),pg<max?a(address(pg+1),t('next')+' ›'):null));
  }
  const root=item?null:h('div',{class:'mn-wrap'},h('nav',{class:'mn-crumbs'},...crumbs),content);
  const title=heading+' | PT DINCORP INOVASI ASIA',canonical=absolute(i);
  const meta=(name,value)=>h('meta',{[name.startsWith('og:')?'property':'name']:name,content:value});
  const head=[h('title',{},title),meta('description',summary),meta('keywords',keywords),meta('robots','index,follow,max-image-preview:large,max-snippet:-1'),
   h('link',{rel:'canonical',href:canonical}),...[...langs,'x-default'].map((lang,j)=>h('link',{rel:'alternate',hreflang:lang,href:absolute(j%5)})),
   meta('og:title',title),meta('og:description',summary),meta('og:url',canonical),meta('og:type',n>=0?'product':'website'),meta('og:locale',['id_ID','en_US','ms_MY','fr_FR','es_ES'][i]),
   meta('twitter:title',title),meta('twitter:description',summary),meta('twitter:card',image?'summary_large_image':'summary'),...(image?[meta('og:image',image),meta('og:image:alt',heading),meta('twitter:image',image)]:[])];
  return {head,root,item,lang:langs[i]};
 }
 return {tr,render,tiles,path,route,h};
}

function manikFold(s){
 return s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/μ/g,'u').replace(/α/g,'alpha').replace(/β/g,'beta').replace(/γ/g,'gamma').replace(/κ/g,'kappa').replace(/[™®℠]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
}
function manikKey(s){
 if(!/[^a-z0-9]/i.test(s))return s.toLowerCase();
 if(!/[^\x00-\x7f·]/.test(s))return s.toLowerCase().replace(/[^a-z0-9]+/g,'');
 const text=s.normalize('NFKD').toLowerCase();
 return (/[μαβγκ]/.test(text)?manikFold(text):text).replace(/[^a-z0-9]+/g,'');
}
function manikHashPart(s,start,end,h){
 for(let i=start;i<end;i++)h=Math.imul(h^s.charCodeAt(i),16777619);
 return h;
}
function manikHash(s,start=0,seed=2166136261){
 const h=manikHashPart(s,start,s.length,seed);
 return (h^(h>>>16))&8388607;
}

// Only the additional series uses this index. A bucket hit always needs a full string comparison.
function manikSearch(core,read){
 const {langs,ready,row,subject,target,title}=core;
 let dictionary,table,opening,directory,classes,labels,packages;
 const packKey=s=>s.toLowerCase().replace(/[µμ]/g,'u').replace(/\s+/g,'').replace(/,/g,'.').replace(/×/g,'x');
 const valid=()=>true, yieldUI=()=>new Promise(ok=>setTimeout(ok,0));
 async function warm(){
  return opening??=Promise.all([ready(),read('katalog-manik-cari.bin')]).then(([d,a])=>{
   if(a.length%3||a.length<196611||a.length>1900000)throw Error('Invalid lookup length');
   dictionary=d;table=a;
   labels=d.cat.map(t=>new Set(t.map(manikKey)));classes=new Map();d.cat.forEach((t,i)=>t.forEach(v=>classes.set(manikKey(v),i)));
   packages=new Map();d.units.forEach((t,i)=>t.forEach(v=>{if(v)packages.set(packKey(v),i)}));
   if(slot(0)!==65537||slot(65536)!==a.length/3)throw Error('Invalid lookup directory');
  });
 }
 function slot(i){const n=i*3;return table[n]+(table[n+1]<<8)+(table[n+2]<<16)}
 function candidates(key,h=manikHash(key)){
  if(!key)return [];
  const b=h>>>7,start=slot(b),end=slot(b+1),ids=[];
  if(start<65537||end<start||end*3>table.length)throw Error('Invalid lookup range');
  for(let j=start;j<end;j++)if((table[j*3+2]>>>1)===(h&127))ids.push(slot(j)&131071);
  return ids;
 }
 async function byCode(key){
  for(const n of candidates(key))if(manikKey((await row(n))[0])===key)return n;
  return -1;
 }
 async function direct(key,prefix,locale=1,raw,near=false,hash){
  const out=[];
  for(const n of candidates(key,hash)){
   const r=await row(n);
   if(prefix&&!labels[r[2]].has(prefix))continue;
   if(near){
    if(manikKey(prefix?target(subject(r),locale):r[1])===key)out.push(n);
    continue;
   }
   if(raw&&(!prefix?raw===r[1]:locale!==1&&raw===title(r,locale))){
    if(!out.length)out.literal=true;
    out.push(n);continue;
   }
   if(manikKey(r[0])===key||manikKey(r[1])===key){out.push(n);continue}
   const base=subject(r);
   if(manikKey(target(base,locale))===key||langs.some((_,i)=>i!==locale&&manikKey(target(base,i))===key))out.push(n);
  }
  return out;
 }
 function ref(raw){
  if(!/^(?:mn\d{6}|[a-z]+lab\d{1,4}(?:[.]webp)?)$/i.test(raw)&&!raw.includes("/"))return -1;
  const value=raw.trim().toLowerCase();
  let m=/^mn(\d{6})$/.exec(value);
  if(m&&+m[1]>0&&+m[1]<=100000)return +m[1]-1;
  m=/(?:^|\/)([a-z]+lab)([1-9]\d{0,3})(?:\.webp)?$/.exec(value);
  if(m&&+m[2]<=1000){const k=dictionary.series.indexOf(m[1]);if(k>=0)return k*1000+Number(m[2])-1}
  return -1;
 }
 function present(key,h=manikHash(key)){
  const b=h>>>7,start=slot(b),end=slot(b+1);
  for(let j=start*3+2,stop=end*3,bits=h&127;j<stop;j+=3)if((table[j]>>>1)===bits)return true;
  return false;
 }
 // Remove a contiguous run of extra letters. Always recheck the complete label and preserve all digits.
 async function inserted(key,prefix,maximum=10,body="",edit=null,active=valid,locale=1){
  const normal=Math.max(1,Math.floor(key.length*.4)),numeric=!edit&&/\d/.test(key);
  const extended=normal<maximum&&(prefix||body&&manikFold(body));
  const single=prefix&&!numeric&&key.length<=11;
  const limit=Math.min(maximum,Math.max(normal,extended?key.length-(single?1:prefix?2:4):0),key.length-(prefix?1:3));
  const found=[];let boundary=edit?1:limit,weak=false,start=-1,span=0,firstDigit=-1;
  for(let width=1;width<=boundary;width++){
   const first=edit?Math.max(0,edit.start-2):0;
   const end=edit?Math.min(key.length,edit.start+edit.span+2):key.length-width;
   // For an exact short label, retain its spelling and check omissions and adjacent transpositions only.
   const literal=edit?.literal;
   const stride=literal?(key.length<6?27:1):edit&&prefix&&key.length<=6&&!/\d/.test(key)?63:53;
   const stop=edit?stride*end+(end===key.length?Math.min(26,stride-1):stride):end+1;
   let lead=first?manikHashPart(key,0,first-1,2166136261):2166136261,prev=lead,digit=firstDigit;
   for(let at=edit?stride*first:0;at<stop;at++){
    if(edit){
     // A missing letter, a substituted letter or a transposition inside the disputed part of the label.
     const pos=(at/stride)|0,step=at-pos*stride,op=literal&&step===stride-1?52:step,old=key.charCodeAt(pos);
     if(!step&&pos){prev=lead;lead=Math.imul(prev^key.charCodeAt(pos-1),16777619)}
     if(op>=26&&op<52&&old<97||op===52&&(!pos||key.charCodeAt(pos-1)===old||old<97&&key.charCodeAt(pos-1)<97))continue;
     const code=op===52?key.charCodeAt(pos-1):op>52?48+op-53:97+op%26;
     if((op<26?key.charCodeAt(pos-1):old)===code)continue;
     const head=op===52?Math.imul(prev^old,16777619):lead;
     const next=pos+Number(op>=26),hash=manikHash(key,next,Math.imul(head^code,16777619));
     if(present(key,hash)){
      if(!active())return [];
      const probe=(op===52?key.slice(0,pos-1)+key[pos]:key.slice(0,pos))+String.fromCharCode(code)+key.slice(next);
      found.push(...await direct(probe,prefix,locale,undefined,true,hash));
     }
     continue;
    }
    if(at)lead=Math.imul(lead^key.charCodeAt(at-1),16777619);
    if(numeric&&key.charCodeAt(at+width-1)<=57)digit=at+width-1;
    if(!at)firstDigit=digit;
    if(!at&&width===key.length-1||at&&key[at-1]===key[at+width-1]||digit>=at)continue;
    const hash=manikHash(key,at+width,lead);
    if(present(key,hash)){
     if(width>normal&&!prefix&&(!at||at+width===key.length||!extended.includes(key.slice(at-1,at+width+1))))continue;
     const test=key.slice(0,at)+key.slice(at+width);
     const rows=await direct(test,prefix,1,undefined,false,hash);
     if(rows.length&&start<0){start=at;span=width}
     found.push(...rows);
    }
   }
   if(width===normal&&!found.length)weak=true;
   if(found.length)boundary=Math.min(boundary,width+2);
  }
  const out=[...new Set(found)];
  if(!edit&&out.length){out.start=start;out.span=span;if(weak)out.weak=true}
  return out;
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
  const brief=cat>=0&&query.length<=5&&tokens.length===1&&tokens[0]===query;
  const add=ids=>{
   if(brief&&ids.length<=1400)ids=intersect([ids,db.posting(':c'+cat)]);
   if(ids.length<=1400)for(const n of ids)candidates.add(n)
  };
  if(num)add(db.posting(':d'+num));
  for(const t of tokens.slice(0,12))add(db.posting(t));
  if(!candidates.size&&tokens.length<=5){
   const unknown=brief?[query]:tokens.filter(t=>t.length>=(cat>=0?2:3)&&!db.ranges.has(t)&&!db.links.has(t));
   for(const t of unknown.slice(0,2)){
    const numeric=digits(t),limit=Math.min(5,Math.max(1,Math.floor(t.length/3))),distance=titleDistance(t,limit);
    let best=limit,match=[];
    for(const key of db.ranges.keys()){
     if(key[0]===':'||Math.abs(key.length-t.length)>best)continue;
     const diff=distance(key);if(diff>best||(numeric?digits(key)!==numeric:/\d/.test(key)))continue;
     if(brief&&(!diff||!present(key)))continue;
     if(diff<best){match=[];best=diff}
     if(match.length<(brief?48:12))match.push(key);
    }
    for(const k of match){if(!active())return [];add(brief?await direct(k,manikKey(dictionary.cat[cat][i]),i):db.posting(k));}
    if(!brief&&match.length===1){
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
  if(raw.length<=480&&/\s(?:@|\+)\s*\d{1,5}\s*(?:pcs?|pi[eè]ces?|buah|unit[ée]?s?|unidades?|biji|piezas?)\s*[!#?*,]*$/i.test(raw))
   raw=raw.replace(/^[★•✓!#@\s]+/,'').replace(/\s(?:@|\+)\s*\d{1,5}\s*[^0-9]*$/,'').trim();
  if(!raw||raw.length>8192||!active())return [];
  if(raw.length<=440&&/^(?:saya|aku|lagi|mau|ingin|butuh|nyari|pengen|cari(?:in|kan)?|beli|tolong|nak|mohon|perlukan|i|looking|show|please|je|busco|quiero|necesito|comprar)\b/i.test(raw)){
   const request=raw.replace(/^(?:(?:saya|aku|lagi|mau|ingin|butuh|nyari|pengen|cari(?:in)?|beli|tolong|carikan|nak|mohon|perlukan|i need|i want|i(?: am|['’]m) looking for|looking for|show me|please|je (?:re)?cherche|je veux|busco|quiero|necesito|comprar)\s+)+/i,'');
   if(request!==raw&&(request.includes(' · ')||/\s+(?:dong|ya|please|svp|por favor)[!?.]*$/i.test(request)))raw=request.replace(/\s+(?:dong|ya|please|svp|por favor)[!?.]*$/i,'');
  }
  if(!table){
   if(/^mn\d{6}$/i.test(raw)){const n=Number(raw.slice(2));if(n>0&&n<=100000)return [n-1]}
   await warm();
  }
  if(raw.length<=440&&/^[^\p{L}\d]/u.test(raw)){
   const wrap=/^(?:[✓★•]\s*)?(?:[(](.+)[)]|«(.+)»|“(.+)”|【(.+)】|\[(.+)\]|¿(.+)\?|"(.*)"|··\s+(.+)…)$/u.exec(raw);
   if(wrap)raw=(wrap[1]||wrap[2]||wrap[3]||wrap[4]||wrap[5]||wrap[6]||wrap[7]||wrap[8]||raw).trim();
  }
  const id=ref(raw);if(id!==-1)return [id];
  const marker=/(?:kode katalog|catalogue reference|kod katalog|référence catalogue|referencia de catálogo)\s+([a-z0-9._/-]{2,24})[.](?:\s|$)/iu.exec(raw);
  if(marker){const n=await byCode(manikKey(marker[1]));if(n>=0)return [n]}
  const fields=raw.includes('·')?raw.split(/\s+·\s+/g):[raw],parts=fields.length>10?fields.slice(0,10):fields;
  if(parts.length>(i===1?1:2))for(const p of parts.slice(1).reverse())if(/^[a-zA-Z0-9._/-]{1,24}$/.test(p)){
   const n=await byCode(manikKey(p));
   if(n>=0){const r=await row(n);if(p===r[0]&&raw.startsWith(title(r,i)+' · '+p))return [n]}
  }
  const prefix=fields.length>1?manikKey(fields[0]):'';
  const cat=prefix?(classes.get(prefix)??-1):-1;
  const body=cat>=0?fields.length===2?fields[1]:fields.slice(1).join(' '):raw;
  const key=manikKey(body);
  if(cat>=0?key.length+prefix.length>500:!key||key.length>500)return [];
  const scope=cat>=0?prefix:'';
  const exact=await direct(key,scope,i,raw);
  if(!active())return [];
  if(exact.length){
   if(exact.literal&&(!scope||key.length>6))return exact;
   const r=await row(exact[0]);
   // Keep literal titles first when a short name also differs by a single letter.
   const literal=exact.literal??(raw===title(r,i)),shortLabel=cat>=0&&/^[a-z]{2,6}$/.test(key);
   if(scope&&key.length<=6&&/[a-z]{2}/.test(key)){
    const near=await inserted(key,scope,1,'',{start:0,span:key.length,literal:literal&&(/[0-9]/.test(key)||/^[A-Z]+$/.test(body))},active,i);
    if(!active())return [];
    if(literal&&!shortLabel)return [...new Set([...exact,...near])];
    exact.push(...near);
   }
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
  let alternate;
  if(key.length>=(cat>=0?2:4)&&key.length<=120){
   const extra=await inserted(key,cat>=0?prefix:'',10,body);
   if(!active())return [];
   if(extra.length){
    if(key.length<=64&&(extra.span>1||scope&&key.length<=7)){
     const near=await inserted(key,scope,1,'',key.length<=12||extra.weak?{start:0,span:key.length}:extra,active,i);
     if(!active())return [];
     if(near.length)return [...new Set(extra.span>1?[...near,...extra]:[...extra,...near])];
    }
    if(!extra.weak||scope)return extra;
    alternate=extra;
   }
  }
  if(!active())return [];
  const near=!alternate&&key.length<=64&&(scope||key.length>=6)?await inserted(key,scope,1,'',{start:0,span:key.length},active,i):[];
  if(!active())return [];
  if(near.length)return near;
  const db=await pool();if(!active())return [];
  const matches=partial(body,db,cat);
  const best=matches.length||key.length<(cat>=0?2:3)||key.length>160?matches:await closest(key,body,i,db,cat,active);
  if(!active())return [];
  return alternate?[...new Set([...best,...alternate])]:best;
 }
 return {warm,find:async(...args)=>{
  const hits=await find(...args);
  return hits.length===1?(core.listed(hits[0])?hits:[]):hits.filter(core.listed);
 },byCode:async key=>{const n=await byCode(key);return core.listed(n)?n:-1},pool};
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
  if(!active()||!Number.isInteger(n)||!core.listed(n))return '';
  const r=await core.row(n);
  return active()?{id:core.code(n),label:core.title(r,language())+' · '+r[0]}:'';
 };
 async function exact(digest,active){
  if(!active()||!(digest instanceof Uint8Array)||digest.length!==32)return '';
  const data=await read('katalog-manik-foto.bin');
  const n=position(data,digest);return n>=0&&!core.listed(n)?null:scan(n,active);
 }
 async function label(lines,active){
  const accepted=new Set();
  for(const line of lines.slice(0,24)){
   if(!active()||!(line.score>=.88)||typeof line.q!=='string'||line.q.length>140||/@|https?:|www\./i.test(line.q))continue;
   const keys=[line.q,...line.q.split(/\s+/)].map(manikKey).filter(x=>/^(?=.*[a-z])(?=.*\d)[a-z0-9]{6,21}$/.test(x));
   // A complete, high-confidence line can also be a numeric or alphabetic
   // catalogue code. Never split phone numbers into possible product IDs.
   const raw=line.q.trim();
   if(line.score>=.94&&(/^[0-9]{7,12}$/.test(raw)&&line.score>=.98||/^[a-z0-9]{5,6}$/i.test(raw)||/^\d{2,4}(?:-\d{2,6}){1,3}$/.test(raw)||/^[a-z]{2,8}(?:-[a-z]{1,8}){1,2}$/i.test(raw))){
    const k=manikKey(raw);
    if(k.length>=5&&k.length<=16&&!keys.includes(k)){
     await api.warm();
     const n=await api.byCode(k);
     if(n>=0&&active()&&String((await core.row(n))[0]).toLowerCase()===raw.toLowerCase())accepted.add(n);
    }
   }
   if(!keys.length)continue;
   await api.warm();
   for(const key of new Set(keys)){const n=await api.byCode(key);if(n>=0)accepted.add(n)}
   if(accepted.size>1)return '';
  }
  return accepted.size===1?scan(accepted.values().next().value,active):'';
 }
 // Luminance projections of the title, package, label and printed reference.
 // Only catalogue data are fetched. Pixel buffers never leave the device.
 function describe(p){
  const acc=new Int32Array(144);
  function block(base,w,h,x0,x1,y0,y1,r,bias,bits,offset){
   let seed=6973;
   for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
    const i=base+y*w+x;
    const sum=p[base+y*w+Math.max(0,x-r)]+p[base+y*w+Math.min(w-1,x+r)]+p[base+Math.max(0,y-r)*w+x]+p[base+Math.min(h-1,y+r)*w+x];
    const v=Math.max(0,((sum+2)>>2)-p[i]-bias);
    for(let k=0;k<2;k++){
     seed=(Math.imul(seed,1664525)+1013904223)>>>0;
     acc[offset+(seed>>>16)%bits]+=seed&8192?v:-v;
    }
   }
  }
  block(0,236,90,2,234,3,70,4,11,64,0);
  block(0,236,90,2,234,70,86,3,9,16,64);
  block(21240,108,72,6,97,5,69,4,12,16,80);
  block(29016,112,14,48,106,2,12,2,7,48,96);
  return acc;
 }
 function costTable(acc,small){
  const lut=new Uint16Array(18*256),ref=new Uint8Array(18);
  let strength=0;
  for(const [start,end,gain] of [[0,64,10],[64,80,8],[80,96,8],[96,144,small?5:11]]){
   let sum=0;
   for(let b=start;b<end;b++)sum+=Math.abs(acc[b]);
   if(start===0&&sum<7000||start===96&&sum<550)return;
   const avg=Math.max(1,Math.floor(sum/(end-start)));
   for(let b=start;b<end;b++){
    const v=Math.abs(acc[b]),cost=Math.min(12,Math.floor((Math.floor(48*v/5)+Math.floor(avg/3))/avg))*gain;
    const byte=b>>3,mask=1<<(b&7);
    if(acc[b]>0)ref[byte]|=mask;
    strength+=cost;
    for(let j=0;j<mask;j++)lut[byte*256+mask+j]=lut[byte*256+j]+cost;
   }
  }
  return {ref,lut,strength};
 }
 function nearest(data,table,small){
  const {ref,lut}=table;
  const hits=[];
  let limit=Math.floor(table.strength*(small?.143:.092));
  for(let i=0,n=0;i<1800000;i+=18,n++){
   let d=0;
   for(let j=0;j<18&&d<=limit;j++)d+=lut[(j<<8)+(ref[j]^data[i+j])];
   if(d>limit||!core.listed(n))continue;
   hits.push({n,d});hits.sort((a,b)=>a.d-b.d);
   if(hits.length>10)hits.pop();
   limit=Math.min(limit,hits[0].d+(small?440:300));
  }
  return hits.filter(e=>e.d<=limit);
 }
 // For nearly identical variants, inspect only locations that differ in the
 // two catalogue originals. Each sorted record holds two IDs and five samples.
 function compare(p,data,a,b){
  const left=Math.min(a,b),right=Math.max(a,b);
  const next=i=>data[i]+(data[i+1]<<8)+(data[i+2]<<16);
  let lo=0,hi=data.length/26-1;
  for(let n=0;n<17&&lo<=hi;n++){
   const mid=(lo+hi)>>>1,i=mid*26,delta=next(i)-left||next(i+3)-right;
   if(delta<0)lo=mid+1;
   else if(delta>0)hi=mid-1;
   else{
    let score=0,sum=0;
    for(let j=i+6;j<i+26;j+=4){
     const k=data[j]+(data[j+1]<<8),x=data[j+2],y=data[j+3];
     score+=Math.abs(p[k]-y)-Math.abs(p[k]-x);sum+=Math.abs(x-y);
    }
    if(sum<48||Math.abs(score)<sum*.28)return 0;
    return score>0?left+1:right+1;
   }
  }
  return 0;
 }
 async function poster(p,active,width){
  if(!active()||!(p instanceof Uint8Array)||p.length!==30584)return '';
  // A small screenshot retains more title strokes than footer strokes.
  const small=width>=400&&width<620;
  const t=costTable(describe(p),small);
  if(!t)return '';
  const data=await read('katalog-manik-visual.bin');
  if(!active()||data.length!==1800000)return '';
  const hits=nearest(data,t,small);
  if(!hits.length)return '';
  let winner=hits[0],doubt=false,wins=0;
  const windowCost=small?220:180;
  if(hits.length>1&&hits[1].d-hits[0].d<windowCost){
   const extra=await read('katalog-manik-detail.bin');
   if(!active()||extra.length%26)return '';
   for(const e of hits.slice(1)){
    if(e.d-hits[0].d>=windowCost)break;
    const id=compare(p,extra,winner.n,e.n);
    const margin=small?(winner.d>t.strength*.084?175:110):85;
    if(!id&&Math.abs(winner.d-e.d)<margin)doubt=true;
    if(id===winner.n+1)wins++;
    if(id===e.n+1){winner=e;wins=1}
   }
  }
  if(doubt&&(!small||wins<2))return '';
  const value=await scan(winner.n,active);
  return value&&{...value,score:1-winner.d/t.strength};
 }
 return {exact,label,poster};
}

function manikClient(pins){
 'use strict';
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
 const language=()=>Math.max(0,langs.indexOf(globalThis.SiteCoreI18n?.language?.()||document.documentElement.lang));
 const dom=x=>{
  if(!Array.isArray(x))return document.createTextNode(String(x));
  const [tag,attrs,...kids]=x,node=document.createElement(tag);
  if(tag==='img')node.addEventListener('error',()=>node.hidden=true,{once:true});
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value));
  for(const child of kids)node.append(dom(child));
  return node;
 };
 // All normalized lab labels with a second verified spelling after an adjacent swap in the first ten characters.
 // A candidate still passes through the regular lookup, label and withdrawal checks.
 const pairs=new Set(["a2mantibody","abatantibody","abcd3antibody","abcd4polyclonalantibody","abce1antibody","abi1antibody","abi1polyclonalantibodyrabbit","abi2antibody","abp1antibody","ac9antibody","acat1antibody","acat2antibody","acat2polyclonalantibody","acbd3antibody","acbd4polyclonalantibody","acdantibody","acdpolyclonalantibody","aclantibody","aco1polyclonalantibody","acp1antibody","acp2antibody","acp5antibody","acp5polyclonalantibody","acsl1polyclonalantibody","acsl4polyclonalantibody","acta1antibody","acta2antibody","acta2polyclonalantibody","adam23antibody","adam2antibody","adam32antibody","add1antibody","adkantibody","adoantibody","adopolyclonalantibody","af9rabbitpolyclonalantibody","aff1polyclonalantibody","afpantibody","afppolyclonalantibody","agaantibody","agfg1antibody","aggf1antibody","agkantibody","agr2antibody","agr2polyclonalantibody","agrpantibody","ags3polyclonalantibodyrabbit","ahi1antibody","ahrantibody","aip2antibody","aisc1antibody","akr1c2antibody","als2antibody","am2antibody","amtantibody","ankrd45antibody","ankrd54antibody","annexinivantibody","annexinviantibody","anr24rabbitpolyclonalantibody","anr42rabbitpolyclonalantibody","antibodiabat","antibodiabce1","antibodiabi1","antibodiabi2","antibodiabp1","antibodiac9","antibodiacd","antibodiacl","antibodiacp1","antibodiacp2","antibodiadam2","antibodiadd1","antibodiadk","antibodiado","antibodiafp","antibodiaga","antibodiagk","antibodiagrp","antibodiahi1","antibodials2","antibodiam2","antibodiapaf1","antibodiarf1","antibodiarg2","antibodiarx","antibodiatf1","antibodiatf2","antibodiatf3","antibodiatf5","antibodiatf6","antibodiatf7","antibodiatl1","antibodiatp1","antibodiaup1","antibodibaat","antibodibace1","antibodibai1","antibodibai2","antibodibap1","antibodibcl2","antibodibclb","antibodibdp","antibodibrms1","antibodica9","antibodicad","antibodical","antibodicap1","antibodicap2","antibodicbl2","antibodicblb","antibodicd8","antibodicdr2","antibodichm","antibodichn1","antibodichp1","antibodicln8","antibodicmaf","antibodicnr1","antibodicnr2","antibodicrp","antibodictrp1","antibodidaam2","antibodidad1","antibodidak","antibodidao","antibodidbp","antibodidc8","antibodidcr2","antibodidio1","antibodidio2","antibodidm1","antibodidmc1","antibodidp1","antibodidpp2","antibodidr1","antibodidsc1","antibodiefs","antibodiehbp1","antibodielf1","antibodient1","antibodiepcr","antibodiepn2","antibodietf1","antibodifap","antibodifes","antibodifmn2","antibodifn1","antibodifra2","antibodigaa","antibodigak","antibodigarp","antibodigli1","antibodigli2","antibodigli3","antibodigli4","antibodiglmn","antibodiglp2","antibodignal","antibodigot1","antibodigps1","antibodihai1","antibodihcm","antibodihcn1","antibodihcp1","antibodihebp1","antibodihipk3","antibodihkdc1","antibodihlx1","antibodihpip","antibodiido1","antibodiido2","antibodiihpk3","antibodiins","antibodiint1","antibodiirf1","antibodiisl1","antibodikhdc1","antibodilas2","antibodilcn8","antibodilef1","antibodilgi1","antibodilgi2","antibodilgi3","antibodilgi4","antibodilgmn","antibodilgp2","antibodilhx1","antibodilnk","antibodilpa2","antibodilpap","antibodilpin3","antibodilpp2","antibodima2","antibodimcaf","antibodimd1","antibodimdc1","antibodimfn2","antibodimog","antibodimpl","antibodimpp2","antibodimps1","antibodimri1","antibodimtco2","antibodimtf1","antibodincr1","antibodincr2","antibodinet1","antibodinf1","antibodingal","antibodinis","antibodinit1","antibodinlk","antibodinrf2","antibodinsd1","antibodiogt1","antibodiomg","antibodiorc1","antibodiorc2","antibodiorm1","antibodipaaf1","antibodipd1","antibodipdp2","antibodipecr","antibodipen2","antibodipgs1","antibodiphip","antibodipla2","antibodiplap","antibodiplin3","antibodiplp2","antibodipml","antibodipmp2","antibodipms1","antibodipsa","antibodipsp1","antibodiraf1","antibodirag2","antibodirax","antibodirbms1","antibodircp","antibodird1","antibodirfa2","antibodirif1","antibodirmi1","antibodirnf2","antibodiroc1","antibodiroc2","antibodirom1","antibodirtf1","antibodisdc1","antibodisil1","antibodisnd1","antibodispa","antibodispp1","antibodistc1","antibodistc2","antibodisth","antiboditaf1","antiboditaf2","antiboditaf3","antiboditaf5","antiboditaf6","antiboditaf7","antibodital1","antiboditap1","antiboditcrp1","antiboditef1","antiboditmco2","antiboditmf1","antiboditrf1","antiboditsc1","antiboditsc2","antiboditsh","antibodiuap1","aoc1polyclonalantibody","apaf1antibody","apc1antibody","apc2antibody","apc5antibody","apc5polyclonalantibody","api2antibody","aplp1antibody","aplp1polyclonalantibody","appl1antibody","appl1polyclonalantibody","apr3antibody","arafptin2antibody","arf1antibody","arf1polyclonalantibody","arfaptin2antibody","arg1polyclonalantibody","arg2antibody","arg2polyclonalantibody","arhantibody","arhgap12antibody","arhgap21antibody","arhgap24antibody","arhgap42antibody","ark1c2antibody","arp3antibody","arxantibody","ascl1polyclonalantibody","ascl4polyclonalantibody","asic1antibody","atf1antibody","atf1polyclonalantibody","atf2antibody","atf3antibody","atf5antibody","atf6antibody","atf7antibody","atl1antibody","atmantibody","atp12aantibody","atp1a2antibody","atp1antibody","aup1antibody","baatantibody","bace1antibody","bai1antibody","bai1polyclonalantibodyrabbit","bai2antibody","bap1antibody","basebleugenieadheringmatblue","basebluegenieadheringmatblue","bcamantibody","bcl2antibody","bclbantibody","bcmaantibody","bdpantibody","blagar","brms1antibody","brms1polyclonalantibody","bv605antihumancd11bantibodyicrf44","bv605antihumancd4antibodyrpat4","bv605antihumancd8aantibodyrpat8","bv605antimousecd11bantibodym170","bv605antimousecd19antibodyebio1d3","bv605antimousecd3eantibody1452c11","bv605antimousecd4antibodyrm45","bv605antimousecd62lantibodymel14","bv605antimousecd8aantibody536.7","bv605antimouseifngantibodyxmg1.2","bv605antimousenk1.1antibodypk136","bv605antimousetnfaantibodymp6xt22","bv650antihumancd11bantibodyicrf44","bv650antihumancd4antibodyrpat4","bv650antihumancd8aantibodyrpat8","bv650antimousecd11bantibodym170","bv650antimousecd19antibodyebio1d3","bv650antimousecd3eantibody1452c11","bv650antimousecd4antibodyrm45","bv650antimousecd62lantibodymel14","bv650antimousecd8aantibody536.7","bv650antimouseifngantibodyxmg1.2","bv650antimousenk1.1antibodypk136","bv650antimousetnfaantibodymp6xt22","c10rf129antibody","c10rf159antibody","c10rf168antibody","c10rf186antibody","c10rf189antibody","c10rf192antibody","c10rf195antibody","c10rf198antibody","c10rf38antibody","c10rf83antibody","c12orf23antibody","c12orf24antibody","c12orf32antibody","c12orf42antibody","c14orf39antibody","c14orf93antibody","c17orf28antibody","c17orf57antibody","c17orf58antibody","c17orf75antibody","c17orf82antibody","c17orf85antibody","c19orf45antibody","c19orf54antibody","c1orf103antibody","c1orf113antibody","c1orf114antibody","c1orf130antibody","c1orf131antibody","c1orf141antibody","c1orf146antibody","c1orf164antibody","c1rantibody","c20orf24antibody","c20orf27antibody","c20orf42antibody","c20orf72antibody","c22orf13antibody","c22orf23antibody","c22orf31antibody","c22orf32antibody","c2aantibody","c2orf16antibody","c2orf24antibody","c2orf27antibody","c2orf42antibody","c2orf56antibody","c2orf61antibody","c2orf65antibody","c2orf72antibody","c3aantibody","c3orf34antibody","c3orf43antibody","c4aantibody","c5orf24antibody","c5orf42antibody","c5orf45antibody","c5orf54antibody","c6orf115antibody","c6orf123antibody","c6orf129antibody","c6orf132antibody","c6orf136antibody","c6orf145antibody","c6orf151antibody","c6orf154antibody","c6orf163antibody","c6orf168antibody","c6orf186antibody","c6orf192antibody","c6orf25antibody","c6orf52antibody","c7orf26antibody","c7orf27antibody","c7orf34antibody","c7orf43antibody","c7orf46antibody","c7orf62antibody","c7orf64antibody","c7orf72antibody","c8orf47antibody","c8orf48antibody","c8orf74antibody","c8orf84antibody","c9orf117antibody","c9orf127antibody","c9orf135antibody","c9orf153antibody","c9orf16antibody","c9orf171antibody","c9orf172antibody","c9orf57antibody","c9orf61antibody","c9orf68antibody","c9orf75antibody","c9orf86antibody","c9orf89antibody","c9orf98antibody","ca2antibody","ca3antibody","ca4antibody","ca9antibody","cablebleusuntexcontrollercable","cablebluesuntexcontrollercable","cadantibody","cadpolyclonalantibody","caivpolyclonalantibodyrabbit","calantibody","cap1antibody","cap2antibody","cap2polyclonalantibody","caps1antibody","caps2antibody","carfantibody","carsantibody","casp1antibody","casp2antibody","casrantibody","cavipolyclonalantibodyrabbit","cbl2antibody","cblbantibody","cbr1antibody","cbr1polyclonalantibody","ccd17rabbitpolyclonalantibody","ccd71rabbitpolyclonalantibody","ccdc125antibody","ccdc135antibody","ccdc152antibody","ccdc153antibody","ccdc16antibody","ccdc34antibody","ccdc36antibody","ccdc38antibody","ccdc39antibody","ccdc43antibody","ccdc46antibody","ccdc56antibody","ccdc61antibody","ccdc63antibody","ccdc64antibody","ccdc65antibody","ccdc67antibody","ccdc69antibody","ccdc76antibody","ccdc83antibody","ccdc89antibody","ccdc93antibody","ccdc96antibody","ccdc98antibody","ccl5antibody","cd101polyclonalantibodyrabbit","cd103antibody","cd105antibody","cd108polyclonalantibodyrabbit","cd110polyclonalantibodyrabbit","cd116polyclonalantibodyrabbit","cd130antibody","cd13antibody","cd13polyclonalantibody","cd13polyclonalantibodyrabbit","cd146antibody","cd146monoclonalantibody","cd14antibody","cd150antibody","cd15antibody","cd161polyclonalantibodyrabbit","cd164antibody","cd164monoclonalantibody","cd16antibody","cd16monoclonalantibody","cd180polyclonalantibodyrabbit","cd18antibody","cd18polyclonalantibody","cd223polyclonalantibodyrabbit","cd229polyclonalantibodyrabbit","cd232polyclonalantibodyrabbit","cd238polyclonalantibody","cd239polyclonalantibodyrabbit","cd23antibody","cd247antibody","cd248polyclonalantibody","cd248polyclonalantibodyrabbit","cd249polyclonalantibodyrabbit","cd25antibody","cd267polyclonalantibodyrabbit","cd269polyclonalantibody","cd274antibody","cd276polyclonalantibodyrabbit","cd27antibody","cd27polyclonalantibody","cd284polyclonalantibody","cd284polyclonalantibodyrabbit","cd28antibody","cd292polyclonalantibodyrabbit","cd294polyclonalantibodyrabbit","cd296polyclonalantibody","cd31antibody","cd31polyclonalantibody","cd31polyclonalantibodyrabbit","cd328polyclonalantibody","cd329polyclonalantibodyrabbit","cd32antibody","cd34antibody","cd34monoclonalantibody","cd34polyclonalantibody","cd35antibody","cd35polyclonalantibodyrabbit","cd36antibody","cd36polyclonalantibody","cd36polyclonalantibodyrabbit","cd37antibody","cd37polyclonalantibodyrabbit","cd38antibody","cd38polyclonalantibodyrabbit","cd39antibody","cd39polyclonalantibodyrabbit","cd41antibody","cd43antibody","cd43monoclonalantibody","cd43polyclonalantibody","cd45antibody","cd45monoclonalantibody","cd45polyclonalantibody","cd46antibody","cd47antibody","cd47antibodyfitc","cd47monoclonalantibody","cd47polyclonalantibodyrabbit","cd48antibody","cd48polyclonalantibody","cd49antibody","cd51antibody","cd52antibody","cd53antibody","cd53polyclonalantibodyrabbit","cd54antibody","cd54monoclonalantibody","cd54polyclonalantibody","cd56antibody","cd57antibody","cd57polyclonalantibodyrabbit","cd59antibody","cd59polyclonalantibodyrabbit","cd61antibody","cd61monoclonalantibody","cd63antibody","cd63polyclonalantibody","cd63polyclonalantibodyrabbit","cd64antibody","cd65antibody","cd68antibody","cd68antibodybiotin","cd68antibodyfitc","cd68monoclonalantibody","cd68polyclonalantibody","cd69antibody","cd69polyclonalantibody","cd69polyclonalantibodyrabbit","cd72antibody","cd72polyclonalantibody","cd73antibody","cd73polyclonalantibodyrabbit","cd74antibody","cd74antibodyfitc","cd74monoclonalantibody","cd74polyclonalantibodyrabbit","cd75antibody","cd75polyclonalantibodyrabbit","cd81antibody","cd81polyclonalantibody","cd82antibody","cd83antibody","cd83polyclonalantibodyrabbit","cd84antibody","cd84polyclonalantibody","cd86antibody","cd86antibodybiotin","cd86antibodyfitc","cd86monoclonalantibody","cd86polyclonalantibody","cd8antibody","cd93antibody","cd93polyclonalantibodyrabbit","cd94antibody","cd95antibody","cd95polyclonalantibodyrabbit","cd96antibody","cd96polyclonalantibody","cd96polyclonalantibodyrabbit","cdaantibody","cdh1antibody","cdh3antibody","cdh3polyclonalantibody","cdh4antibody","cdh6antibody","cdh8antibody","cdr2antibody","ces1antibody","chambercoleparmermixingchamberandburnerforsinglechannelflamephotometer","chambercoleparmermixingchamberassemblyforflamephotometers","chambercosmospeedchromatographydevicesemimicro2542seriesalatkromatografi","chambercosmospeedchromatographydevicesemimicro2542seriesinstrumentkromatografi","chambergracebiolabsflexwellremovableincubationchambers","chamberhannainstrumentscalibrationchamberforrhprobes","chambermetalikalaboratoriesmillgrindingchamber","chamberphcscientificresearchanddevelopmentsuppliesfilteraccessoryductchamberw600xd510xh380mmkotaksaluran","chambertemperatureasonewatercoolingpeltiertemperaturechamber","chambertransparentgracebiolabscoverwellimagingchambers","chambertransparentgracebiolabscoverwellincubationchambers","chambrecoleparmermixingchamberandburnerforsinglechannelflamephotometer","chambrecoleparmermixingchamberassemblyforflamephotometers","chambrecosmospeedchromatographydevicesemimicro2542seriesalatkromatografi","chambrecosmospeedchromatographydevicesemimicro2542seriesinstrumentkromatografi","chambregracebiolabsflexwellremovableincubationchambers","chambrehannainstrumentscalibrationchamberforrhprobes","chambremetalikalaboratoriesmillgrindingchamber","chambrephcscientificresearchanddevelopmentsuppliesfilteraccessoryductchamberw600xd510xh380mmkotaksaluran","chambretemperatureasonewatercoolingpeltiertemperaturechamber","chambretransparentgracebiolabscoverwellimagingchambers","chambretransparentgracebiolabscoverwellincubationchambers","chd1antibody","chd3antibody","chd3polyclonalantibody","chd4antibody","chd6antibody","chd8antibody","chmantibody","chn1antibody","chp1antibody","cir1antibody","ckittyr703antibody","ckittyr730antibody","clc5antibody","cln8antibody","cmafantibody","cnr1antibody","cnr1polyclonalantibody","cnr2antibody","collagenivantibody","collagenviantibody","cpa1antibody","cpa2antibody","cpa2polyclonalantibody","cr1antibody","crafantibody","crb1antibody","crb1polyclonalantibody","cri1antibody","crpantibody","crsp3antibody","csadantibody","csdaantibody","cse1antibody","csrp3antibody","cstapolyclonalantibody","cstbpolyclonalantibody","cstl1antibody","ctrp1antibody","ctsapolyclonalantibody","ctsbpolyclonalantibody","ctsl1antibody","cycspolyclonalantibody","cylinderasonepolycylinder","cylinderasonepulsationdamperreplacementcylindersilinderpengganti","cylinderburkleimmersioncylinder","cylinderperkinelmerthgacontactcylinders","cylinderpipettesibatascientifictechnologycylinderwithpistonformacropipette","cylindersansyocommonseparationcylinder50mlscale","cylindersansyocommonseparationcylinder50mlwithscale","cylindersansyomiyaharaclawcylindertypeb","cylindersciencewarecloningcylinderspolystyrene","cylindersibatascientifictechnologyextractioncylinderforspcsemimicrosoxhletfatextractor","cylindertransparenttokyoglasskikaitgkacryliccylinder","cylindervwrtrainingcylinderfortemperatureanddensity","cylindreasonepolycylinder","cylindreasonepulsationdamperreplacementcylindersilinderpengganti","cylindreburkleimmersioncylinder","cylindreperkinelmerthgacontactcylinders","cylindrepipettesibatascientifictechnologycylinderwithpistonformacropipette","cylindresansyocommonseparationcylinder50mlscale","cylindresansyocommonseparationcylinder50mlwithscale","cylindresansyomiyaharaclawcylindertypeb","cylindresciencewarecloningcylinderspolystyrene","cylindresibatascientifictechnologyextractioncylinderforspcsemimicrosoxhletfatextractor","cylindretransparenttokyoglasskikaitgkacryliccylinder","cylindrevwrtrainingcylinderfortemperatureanddensity","cyscpolyclonalantibody","daam2antibody","dad1antibody","dakantibody","daoantibody","daopolyclonalantibody","dbpantibody","dc8antibody","dcdpolyclonalantibody","dcl1antibody","dcl1polyclonalantibodyrabbit","dcr2antibody","dda1antibody","ddcpolyclonalantibody","ddr1antibody","ddr2antibody","ddx24antibody","ddx42antibody","deaf1antibody","defa1antibody","defb112polyclonalantibody","defb121polyclonalantibody","denrantibody","denrpolyclonalantibody","desantibody","dio1antibody","dio1polyclonalantibody","dio2antibody","dio2polyclonalantibody","dlc1antibody","dlc1polyclonalantibodyrabbit","dm1antibody","dmc1antibody","dmc1polyclonalantibody","dmp1antibody","dmp1polyclonalantibody","dnajc12antibody","dnajc21antibody","dnerantibody","dnerpolyclonalantibody","dnm1lantibody","dnml1antibody","dp1antibody","dpm1antibody","dpm1polyclonalantibody","dpp2antibody","dr1antibody","drd1antibody","drd2antibody","dsc1antibody","dseantibody","dylight549goatantimouseiggpolyclonal","dylight549goatantirabbitiggpolyclonal","dylight594goatantimouseiggpolyclonal","dylight594goatantirabbitiggpolyclonal","ecm1antibody","ecm1polyclonalantibody","efsantibody","ehbp1antibody","elf1antibody","elnantibody","emc1antibody","emc1polyclonalantibody","enlantibody","ent1antibody","epcrantibody","epn2antibody","etf1antibody","fa18arabbitpolyclonalantibody","fa81arabbitpolyclonalantibody","fa9rabbitpolyclonalantibody","factorixantibody","factorxiantibody","faf1polyclonalantibody","fahd1antibody","falcon","fam102bantibody","fam120bantibody","fam131cantibody","fam135bantibody","fam13c1antibody","fam153bantibody","fam210bantibody","fam36aantibody","fam63aantibody","fam89bantibody","fam98bantibody","fapantibody","fappolyclonalantibody","fbxl12antibody","fbxl21antibody","fesantibody","fgf12antibody","fgf12polyclonalantibody","fgf21antibody","fgf21polyclonalantibody","fgl2antibody","fhad1antibody","filmbleuasonexrayfilm","filmblueasonexrayfilm","filteradvantecdisposablemembranefilterunitdismic13jp","filteradvantecultrafilter","filteraluminiumburklealuminumsieveinsertforbarrelfunnel96020251","filterasoneaircleaningsmokeevacuatormainfilter","filterasoneexhaustfanoptiondedustingfilter","filterasoneexhaustfanoptionreplacementfilter","filterasoneflexiblearmairpurifierreplacementfilter","filterasonelinearpolarizationfilter","filterasoneprimarymainfilterforba500s","filterasonestrainernetfordrainageoutlet","filterasonestrainernetfortriangularcorner","filterbelengineeringoxideglassdidymiumfilterfilterkacadidimium","filterbohlenderfluororesinbottomfilter","filterbohlendergl14aerationfilter","filterbolaflowfilterunit","filtercoleparmercompressedairfilter","filtercoleparmerfilterelementmembranebottom","filtercoleparmerreplacementfilterforregulator0704275","filtercoleparmerspexvaplockexhaustfilter","filterfiltrationmerckmilliporesupportscreenforvacuumfiltration","filtergexsubmersiblemotortypefilter","filterhannainstrumentspca50umfilter","filterhettichsafetyfilter","filterhikarifilterftpfttype","filterhozanhozantoolindustriallensfilter","filterhozanprefilter","filterkenissuctionfilter","filterkokenalpharingfilter","filterkokenreplacementfilterforrespiratoryprotectiveequipmentwithelectricfan","filterkokentreplacementpretreatmentfilter","filtermerckmilliporemillexgpfilterunitsterile","filtermerckmilliporemillipak0.22umfilter","filtermerckmilliporemillipakexpress20filter","filtermerckmilliporeopticapxlfilterforafs4inch","filtermerckmilliporespackfiltersgridded","filtermetaleltrametaldustfilter","filtermetalmerckmilliporestainlesssteelsupportscreen","filtermetalminexmetal188goldstrainerwithhookring","filtermetalsugico188boiledfoodstrainer16mesh","filtermicroscopeasoneuvcutfilterforbinocularstereomicroscopewitharm","filtermikroporprefiltercoarsefiltermskpnseries","filternonbrandstrainerfrptank","filterpipettebrandfilterfortransferpette","filterpipettegilsonfilternewmacroman","filterpipettegilsonnewmacromanfilters10pieces","filterpipettegilsonsafetyfilter","filterrikenoptechlightshieldingfilter","filtersibatascientifictechnologyautoclaveairventfilterforsac1typefilterudaraautoklaf","filtersibatascientifictechnologyfilterforpm2.5impactor","filtersibatascientifictechnologyquartzfiberfilterqr100203mmx254mm","filterskcinstrumentmixedcelluloseesterfilterwithsupportpad","filtersmcthermochillerfilterdustpenyaringudara","filtertemperaturemikroporhightemperaturefiltersmashtseries","filterthermoscientificdispenserfilter","filtertransparentsibatascientifictechnologybackupfilterwithcaseforlv40bseries","filtertubeasonetubetopfilter","filtertubesartoriusvivaspin500centrifugalconcentrator","filtervileneheatresistantairfilterfordryingoven","filterwhatmanfiltrationunitinlinehepafiltersambunganselang","filterwhatmanglassmicrofiberfilterswithorganicbindergradegf10","filterwhatmanhepavent","filterwhatmanpolyventandsteriventintregalfilters","filterwhatmanventingfilter","filterwheatonstainlesssteelsupportscreenlayarpenyaring","filtreadvantecdisposablemembranefilterunitdismic13jp","filtreadvantecultrafilter","filtrealuminiumburklealuminumsieveinsertforbarrelfunnel96020251","filtreasoneaircleaningsmokeevacuatormainfilter","filtreasoneexhaustfanoptiondedustingfilter","filtreasoneexhaustfanoptionreplacementfilter","filtreasoneflexiblearmairpurifierreplacementfilter","filtreasonelinearpolarizationfilter","filtreasoneprimarymainfilterforba500s","filtreasonestrainernetfordrainageoutlet","filtreasonestrainernetfortriangularcorner","filtrebelengineeringoxideglassdidymiumfilterfilterkacadidimium","filtrebohlenderfluororesinbottomfilter","filtrebohlendergl14aerationfilter","filtrebolaflowfilterunit","filtrecoleparmercompressedairfilter","filtrecoleparmerfilterelementmembranebottom","filtrecoleparmerreplacementfilterforregulator0704275","filtrecoleparmerspexvaplockexhaustfilter","filtrefiltrationmerckmilliporesupportscreenforvacuumfiltration","filtregexsubmersiblemotortypefilter","filtrehannainstrumentspca50umfilter","filtrehettichsafetyfilter","filtrehikarifilterftpfttype","filtrehozanhozantoolindustriallensfilter","filtrehozanprefilter","filtrekenissuctionfilter","filtrekokenalpharingfilter","filtrekokenreplacementfilterforrespiratoryprotectiveequipmentwithelectricfan","filtrekokentreplacementpretreatmentfilter","filtremerckmilliporemillexgpfilterunitsterile","filtremerckmilliporemillipak0.22umfilter","filtremerckmilliporemillipakexpress20filter","filtremerckmilliporeopticapxlfilterforafs4inch","filtremerckmilliporespackfiltersgridded","filtremetaleltrametaldustfilter","filtremetalmerckmilliporestainlesssteelsupportscreen","filtremetalminexmetal188goldstrainerwithhookring","filtremetalsugico188boiledfoodstrainer16mesh","filtremicroscopeasoneuvcutfilterforbinocularstereomicroscopewitharm","filtremikroporprefiltercoarsefiltermskpnseries","filtrenonbrandstrainerfrptank","filtrepipettebrandfilterfortransferpette","filtrepipettegilsonfilternewmacroman","filtrepipettegilsonnewmacromanfilters10pieces","filtrepipettegilsonsafetyfilter","filtrerikenoptechlightshieldingfilter","filtresibatascientifictechnologyautoclaveairventfilterforsac1typefilterudaraautoklaf","filtresibatascientifictechnologyfilterforpm2.5impactor","filtresibatascientifictechnologyquartzfiberfilterqr100203mmx254mm","filtreskcinstrumentmixedcelluloseesterfilterwithsupportpad","filtresmcthermochillerfilterdustpenyaringudara","filtretemperaturemikroporhightemperaturefiltersmashtseries","filtrethermoscientificdispenserfilter","filtretransparentsibatascientifictechnologybackupfilterwithcaseforlv40bseries","filtretubeasonetubetopfilter","filtretubesartoriusvivaspin500centrifugalconcentrator","filtrevileneheatresistantairfilterfordryingoven","filtrewhatmanfiltrationunitinlinehepafiltersambunganselang","filtrewhatmanglassmicrofiberfilterswithorganicbindergradegf10","filtrewhatmanhepavent","filtrewhatmanpolyventandsteriventintregalfilters","filtrewhatmanventingfilter","filtrewheatonstainlesssteelsupportscreenlayarpenyaring","fkbp25antibody","fkbp52antibody","flacon","flcnpolyclonalantibody","flg2antibody","flncpolyclonalantibody","fmn1polyclonalantibody","fmn2antibody","fmn2polyclonalantibody","fn1antibody","fn1polyclonalantibody","fra2antibody","frkpolyclonalantibody","fstantibody","ftsantibody","gaaantibody","gab2antibody","gab2polyclonalantibody","gab3antibody","gabbr1antibody","gabbr2antibody","gabrb1antibody","gabrb2antibody","gakantibody","gamtantibody","gamtpolyclonalantibody","garpantibody","gas3polyclonalantibodyrabbit","gatmantibody","gatmpolyclonalantibody","gba2antibody","gba2polyclonalantibody","gba3antibody","gipantibody","girk1antibody","girk1antibodybiotin","girk1antibodyfitc","girk3antibody","gli1antibody","gli2antibody","gli3antibody","gli4antibody","glmnantibody","glmnpolyclonalantibody","glp2antibody","gmpr1antibody","gmrp1antibody","gnalantibody","gnsantibody","got1antibody","gpiantibody","gpr101antibody","gpr108antibody","gpr108polyclonalantibody","gpr10antibody","gpr110antibody","gpr115antibody","gpr116antibody","gpr124polyclonalantibody","gpr126antibody","gpr12antibody","gpr142polyclonalantibody","gpr151antibody","gpr157antibody","gpr161antibody","gpr162antibody","gpr175antibody","gpr17antibody","gpr180antibody","gpr180polyclonalantibody","gpr1polyclonalantibody","gpr21antibody","gpr25antibody","gpr26antibody","gpr34antibody","gpr43antibody","gpr52antibody","gpr58antibody","gpr62antibody","gpr71antibody","gpr75antibody","gpr78antibody","gpr85antibody","gpr87antibody","gps1antibody","grik1antibody","grik1antibodybiotin","grik1antibodyfitc","grik3antibody","grp10antibody","grp1polyclonalantibody","grp75antibody","grp78antibody","gsnantibody","gspt1antibody","gstp1antibody","hai1antibody","hap1antibody","harsantibody","hcmantibody","hcn1antibody","hcp1antibody","hebp1antibody","helcellcompletemedium","hipk3antibody","hkdc1antibody","hlecellcompletemedium","hlx1antibody","hlx1polyclonalantibody","hpa1antibody","hpipantibody","hprantibody","hrasantibody","hrpantibody","htr1apolyclonalantibody","htra1polyclonalantibody","humanil12antibodypairset","humanil21antibodypairset","humanil23antibodypairset","humanil32antibodypairset","ido1antibody","ido1polyclonalantibody","ido2antibody","ido2polyclonalantibody","ift25antibody","ift52antibody","ihpk3antibody","il12antibody","il13antibody","il21antibody","il23aantibody","il23antibody","il31antibody","il32aantibody","il32antibody","insantibody","int1antibody","irf1antibody","isl1antibody","ism2polyclonalantibody","karsantibody","karspolyclonalantibody","khdc1antibody","kiaa0082antibody","kiaa0802antibody","kif1cpolyclonalantibody","kifc1polyclonalantibody","klhl12antibody","klhl13antibody","klhl21antibody","klhl24antibody","klhl31antibody","klhl42antibody","krasantibody","kraspolyclonalantibody","krt13polyclonalantibody","krt18antibody","krt31polyclonalantibody","krt81antibody","kyse140cellcompletemedium","kyse150cellcompletemedium","kyse410cellcompletemedium","kyse510cellcompletemedium","lap2antibody","lap3antibody","las2antibody","latantibody","lbagar","lcn8antibody","ldahpolyclonalantibody","ldhapolyclonalantibody","lef1antibody","lgi1antibody","lgi2antibody","lgi3antibody","lgi4antibody","lgmnantibody","lgmnpolyclonalantibody","lgp2antibody","lhx1antibody","lhx1polyclonalantibody","lig4antibody","lnkantibody","lpa2antibody","lpa3antibody","lpapantibody","lpin3antibody","lpp2antibody","lpsantibody","lrrc26antibody","lrrc62antibody","lspantibody","ltaantibody","ma2antibody","magantibody","marsantibody","mat1polyclonalantibody","mcafantibody","mcl1antibody","mcp1polyclonalantibody","md1antibody","mdamb435dmemcellcompletemedium","mdamb435l15cellcompletemedium","mdamb453dmemcellcompletemedium","mdamb453l15cellcompletemedium","mdc1antibody","mdc1polyclonalantibody","med12polyclonalantibody","med21polyclonalantibody","mejamapelkakipanelputih","mejamaplekakipanelputih","mfn1polyclonalantibody","mfn2antibody","mfn2polyclonalantibody","mgaantibody","mgpantibody","mgppolyclonalantibody","micrometerdirectionhorizontal","micrometredirectionhorizontal","mkl2antibody","mks1antibody","mks1polyclonalantibody","mlc1antibody","mlk2antibody","mmp12antibody","mmp21antibody","modeldailjarumtunggalberbingkaibiru","modeldialjarumtunggalberbingkaibiru","mogantibody","mogpolyclonalantibody","mor2671antibody","mor2761antibody","mpc1polyclonalantibody","mpgantibody","mpgpolyclonalantibody","mplantibody","mpp2antibody","mps1antibody","mr1cellcompletemedium","mrasantibody","mri1antibody","mrpl45polyclonalantibody","mrpl54polyclonalantibody","msamonoclonalantibody","msk1antibody","msk1polyclonalantibody","mt4cellcompletemedium","mta1polyclonalantibody","mtco2antibody","mtf1antibody","mtfr1antibody","mtrf1antibody","multimetertable","multimetretable","myo1dantibody","myod1antibody","narsantibody","ncr1antibody","ncr1polyclonalantibody","ncr2antibody","nefmantibody","nefmpolyclonalantibody","nemfantibody","nemfpolyclonalantibody","nesantibody","nesmonoclonalantibody","net1antibody","nf1antibody","nf1polyclonalantibody","nfx1antibody","ngalantibody","nisantibody","nit1antibody","nlkantibody","npr1antibody","npr1polyclonalantibody","nrasantibody","nrf2antibody","nrp1antibody","nrp1polyclonalantibody","nsd1antibody","nseantibody","nsemonoclonalantibody","nudt12antibody","nudt21antibody","nulp1antibody","nupl1antibody","nxf1antibody","ogt1antibody","omgantibody","omgpolyclonalantibody","orc1antibody","orc2antibody","orm1antibody","osbpantibody","ospbantibody","ox1rantibody","oxr1antibody","p35antibody","p53antibody","paaf1antibody","parcantibody","parp1antibody","pd1antibody","pdk1antibody","pdk2antibody","pdp2antibody","pecrantibody","pen2antibody","pgs1antibody","phipantibody","phmeter","phmetre","photometerblueraybiotechezcubet00fpbrseriesfluorescentphotometer","photometerhannainstrumentsmultiparameterphotometerforboilersandcoolingtowers","photometerhannainstrumentsmultiparameterphotometerforeducation","photometerhannainstrumentsmultiparameterphotometerforenviromentaltesting","photometertablehannainstrumentscodandmultiparameterlaboratoryphotometer","photometreblueraybiotechezcubet00fpbrseriesfluorescentphotometer","photometrehannainstrumentsmultiparameterphotometerforboilersandcoolingtowers","photometrehannainstrumentsmultiparameterphotometerforeducation","photometrehannainstrumentsmultiparameterphotometerforenviromentaltesting","photometretablehannainstrumentscodandmultiparameterlaboratoryphotometer","pi3kcaantibody","pik3caantibody","pkd1antibody","pkd2antibody","pkn1antibody","pknantibody","pla2antibody","plapantibody","plin3antibody","plod2antibody","plp2antibody","pmlantibody","pmp2antibody","pms1antibody","pnk1antibody","pnkantibody","pold2antibody","pp2aantibody","ppa2antibody","ppm1eantibody","ppme1antibody","pracantibody","prap1antibody","prelpantibody","preplantibody","prkcdantibody","prkdcantibody","prxantibody","psaantibody","psg1antibody","psp1antibody","pxrantibody","rab12antibody","rab13antibody","rab14polyclonalantibody","rab21antibody","rab31antibody","rab41polyclonalantibody","raf1antibody","raf1polyclonalantibody","rag1polyclonalantibody","rag2antibody","rag2polyclonalantibody","rarsantibody","rasd2antibody","raxantibody","rbms1antibody","rbms1polyclonalantibody","rcpantibody","rd1antibody","rfa2antibody","rfkpolyclonalantibody","rif1antibody","rim1antibody","rm1cellcompletemedium","rmi1antibody","rnf123antibody","rnf125antibody","rnf126antibody","rnf12antibody","rnf14antibody","rnf158antibody","rnf168antibody","rnf185antibody","rnf186antibody","rnf213antibody","rnf215antibody","rnf216antibody","rnf21antibody","rnf23antibody","rnf2antibody","rnf32antibody","rnf34antibody","rnf41antibody","rnf43antibody","rnf47antibody","rnf74antibody","roc1antibody","roc2antibody","rom1antibody","rotorbleuohausrotorhematocritfc5513","rotorblueohausrotorhematocritfc5513","rpl23polyclonalantibody","rpl32polyclonalantibody","rrasantibody","rsad2antibody","rtf1antibody","samd3antibody","samd3polyclonalantibody","samd7antibody","samd9antibody","satb2antibody","scd1antibody","sdc1antibody","serbp1antibody","sgk1antibody","sil1antibody","sim2polyclonalantibody","sip1antibody","skg1antibody","slc34a1antibody","slc43a1antibody","smad3antibody","smad3polyclonalantibody","smad7antibody","smad9antibody","smamonoclonalantibody","snd1antibody","sox12antibody","sox21antibody","spaantibody","spi1antibody","spp1antibody","srebp1antibody","stab2antibody","stc1antibody","stc2antibody","sthantibody","sycnantibody","syncantibody","taf1antibody","taf1polyclonalantibody","taf2antibody","taf3antibody","taf5antibody","taf6antibody","taf7antibody","tal1antibody","tap1antibody","tapantibody","tas2r13antibody","tas2r14antibody","tas2r31antibody","tas2r41antibody","tcp1antibody","tcrp1antibody","tdsmeterportable","tdsmetreportable","tef1antibody","tef3antibody","tfe3antibody","tfr2antibody","tktantibody","tm4cellcompletemedium","tmco2antibody","tmem18antibody","tmem81antibody","tmf1antibody","tpaantibody","tpc1antibody","tprantibody","tprbkantibody","tprkbantibody","trap1antibody","trap1polyclonalantibody","trf1antibody","trf2antibody","trim13antibody","trim23antibody","trim23polyclonalantibody","trim27antibody","trim27polyclonalantibody","trim31antibody","trim32antibody","trim32polyclonalantibody","trim45antibody","trim54antibody","trim72antibody","trim72polyclonalantibody","trpa1antibody","trpa1polyclonalantibody","trpantibody","tsc1antibody","tsc2antibody","tshantibody","ttc23antibody","ttc32antibody","ttkantibody","uap1antibody","ubr2antibody","urb2antibody","usp12antibody","usp12polyclonalantibody","usp21antibody","usp21polyclonalantibody","usp35antibody","usp53antibody","vat1antibody","vialsampel","vialsampeloaktonsamplevial","vialsample","vialsampleoaktonsamplevial","vta1antibody","wdr16antibody","wdr19antibody","wdr26antibody","wdr61antibody","wdr62antibody","wdr91antibody","zdhhc12antibody","zdhhc21antibody","znf121antibody","znf133antibody","znf134polyclonalantibody","znf136antibody","znf143polyclonalantibody","znf146antibody","znf18antibody","znf211antibody","znf213antibody","znf231antibody","znf239antibody","znf24antibody","znf259antibody","znf262antibody","znf295antibody","znf313antibody","znf316antibody","znf329antibody","znf379antibody","znf397antibody","znf408antibody","znf415antibody","znf416antibody","znf426antibody","znf42antibody","znf451antibody","znf462antibody","znf480antibody","znf622antibody","znf639antibody","znf693antibody","znf704antibody","znf740antibody","znf768antibody","znf786antibody","znf81antibody"]);
 function pair(key,d,x){return d.exact.size!==315559||x&&x.exact.size!==216878||pairs.has(key)}
 // Only exact labels from the existing catalogue. Keep all rows sharing the same label.
 const savedLabels=new Map([["3m scoth dual-use tape dispenser\u0002label…",["767"]],["3m scoth dual-use tape dispenser\u0001label…",["767"]],["amber reagent bottle · amber reagent bottle",["53404","53631"]],["aram long silicone plugs\u0002tutup dan…",["871"]],["aram long silicone plugs\u0001tutup dan…",["871"]],["aram nut pvc (tuerca de pvc)\u0002sambungan…",["973"]],["aram nut pvc (écrou en pvc)\u0001sambungan…",["973"]],["aram silicon tube\u0002selang dan aksesori.…",["1620"]],["aram silicon tube\u0001selang dan aksesori.…",["1620"]],["as one bag clamp\u0002klem dan penyangga.…",["734"]],["as one bag clamp\u0001klem dan penyangga.…",["734"]],["as one baki aluminium\u0002baki dan pembagi…",["705"]],["as one baki aluminium\u0001baki dan pembagi…",["705"]],["as one baki aluminium tipe tinggi\u0002baki…",["1448"]],["as one baki aluminium tipe tinggi\u0001baki…",["1448"]],["as one baki jinjing\u0002baki dan pembagi…",["1046"]],["as one baki jinjing\u0001baki dan pembagi…",["1046"]],["as one baki lab konduktif\u0002baki dan…",["719"]],["as one baki lab konduktif\u0001baki dan…",["719"]],["as one baki lapis ptfe\u0002baki dan pembagi…",["1009"]],["as one baki lapis ptfe\u0001baki dan…",["1009"]],["as one baki panjang tipe pendek\u0002baki dan…",["1000"]],["as one baki panjang tipe pendek\u0001baki…",["1000"]],["as one baki panjang tipe tinggi\u0002baki dan…",["1113"]],["as one baki panjang tipe tinggi\u0001baki…",["1113"]],["as one baki pfa\u0002baki dan pembagi wadah.…",["1426"]],["as one baki pfa\u0001baki dan pembagi…",["1426"]],["as one baki pp tipe pendek\u0002baki dan…",["872"]],["as one baki pp tipe pendek\u0001baki dan…",["872"]],["as one baki sekali pakai\u0002baki dan…",["673"]],["as one baki sekali pakai\u0001baki dan…",["673"]],["as one baki silikon\u0002baki dan pembagi…",["697"]],["as one baki silikon\u0001baki dan pembagi…",["697"]],["as one baki standar\u0002baki dan pembagi…",["947"]],["as one baki standar\u0001baki dan pembagi…",["947"]],["as one baki tipe pendek\u0002baki dan pembagi…",["1128"]],["as one baki tipe pendek\u0001baki dan…",["1128"]],["as one bolting cloth mesh\u0002ayakan manual…",["690"]],["as one bolting cloth mesh\u0001ayakan…",["690"]],["as one brush drying stand\u0002rak pengering.…",["652"]],["as one brush drying stand\u0001rak…",["652"]],["as one butyl w plug\u0002tutup dan sumbat.…",["999"]],["as one butyl w plug\u0001tutup dan sumbat.…",["999"]],["as one clamp chain\u0002klem dan penyangga.…",["1170"]],["as one clamp chain\u0001klem dan penyangga.…",["1170"]],["as one clip grip\u0002klem dan penyangga.…",["656"]],["as one clip grip\u0001klem dan penyangga.…",["656"]],["as one desktop rack\u0002rak dan troli umum.…",["888"]],["as one desktop rack\u0001rak dan troli…",["888"]],["as one diaphragm valve φ6\u0002sambungan dan…",["1039"]],["as one diaphragm valve φ6\u0001sambungan…",["1039"]],["as one double holder\u0002klem dan penyangga.…",["1235"]],["as one double holder\u0001klem dan…",["1235"]],["as one fluororesin sieve lid\u0002ayakan…",["698"]],["as one fluororesin sieve lid\u0001ayakan…",["698"]],["as one fluororesin sieve saucer\u0002ayakan…",["651"]],["as one fluororesin sieve saucer\u0001ayakan…",["651"]],["as one global muff\u0002klem dan penyangga.…",["890"]],["as one global muff\u0001klem dan penyangga.…",["890"]],["as one half union sf-1/2-8\u0002sambungan dan…",["741"]],["as one half union sf-1/2-8\u0001sambungan…",["741"]],["as one handy sieve ring type\u0002ayakan…",["725"]],["as one handy sieve ring type\u0001ayakan…",["725"]],["as one hood for wagon\u0002rak dan troli…",["1112"]],["as one hood for wagon\u0001rak dan troli…",["1112"]],["as one label heat resistant\u0002label dan…",["1061"]],["as one label heat resistant\u0001label dan…",["1061"]],["as one m6 half union sf-m6-1.6\u0002sambungan…",["1036"]],["as one measuring spoon\u0002sendok dan…",["1050"]],["as one measuring spoon\u0001sendok dan…",["1050"]],["as one micro spatula hyman style\u0002sendok…",["691"]],["as one nozzle cap\u0002tutup dan sumbat.…",["771"]],["as one nozzle cap\u0001tutup dan sumbat.…",["771"]],["as one one touch cock\u0002sambungan dan…",["951"]],["as one one touch cock\u0001sambungan dan…",["951"]],["as one pfa drain cock r1/2\u0002sambungan dan…",["832"]],["as one pfa drain cock r1/2\u0001sambungan…",["832"]],["as one pole shelf\u0002rak dan troli umum.…",["1108"]],["as one pole shelf\u0001rak dan troli umum.…",["1108"]],["as one polyurethane tube\u0002selang dan…",["748"]],["as one polyurethane tube\u0001selang dan…",["748"]],["as one pp tubing\u0002selang dan aksesori.…",["846"]],["as one pp tubing\u0001selang dan aksesori.…",["846"]],["as one ptfe jar 38 series\u0002wadah plastik…",["945"]],["as one ptfe jar 38 series\u0001wadah…",["945"]],["as one ptfe stopper\u0002tutup dan sumbat.…",["1483"]],["as one ptfe stopper\u0001tutup dan sumbat.…",["1483"]],["as one quartz tube\u0002selang dan aksesori.…",["906"]],["as one quartz tube\u0001selang dan…",["906"]],["as one rack\u0002rak dan troli umum.…",["1047"]],["as one rack\u0001rak dan troli umum.…",["1047"]],["as one s bracket\u0002rak dan troli umum.…",["901"]],["as one s bracket\u0001rak dan troli umum.…",["901"]],["as one sample store tray\u0002baki dan…",["1248"]],["as one sample store tray\u0001baki dan…",["1248"]],["as one scoop universal\u0002sendok dan…",["1008"]],["as one scoop universal\u0001sendok dan…",["1008"]],["as one separatory funnel stand\u0002klem dan…",["1282"]],["as one separatory funnel stand\u0001klem…",["1282"]],["as one shelf board\u0002rak dan troli umum.…",["856"]],["as one shelf board\u0001rak dan troli umum.…",["856"]],["as one silicone spatula\u0002sendok dan…",["966"]],["as one silicone spatula\u0001sendok dan…",["966"]],["as one spoon spatula ptfe\u0002sendok dan…",["1141"]],["as one spoon spatula ptfe\u0001sendok dan…",["1141"]],["as one standard quartz tube\u0002selang dan…",["1585"]],["as one standard quartz tube\u0001selang dan…",["1585"]],["as one storage container rack\u0002rak dan…",["894"]],["as one storage container rack\u0001rak dan…",["894"]],["as one tape color durable\u0002label dan alat…",["881"]],["as one tape color durable\u0001label dan…",["881"]],["as one tape grafting plant\u0002label dan…",["764"]],["as one tape grafting plant\u0001label dan…",["764"]],["as one tefen pp threaded elbow\u0002sambungan…",["1628"]],["as one tpe tube\u0002selang dan aksesori.…",["991"]],["as one tpe tube\u0001selang dan aksesori.…",["991"]],["as one tray for container\u0002baki dan…",["1229"]],["as one tray for container\u0001baki dan…",["1229"]],["as one tray for safety cabinet fx\u0002baki…",["777"]],["as one tray for safety cabinet fx\u0001baki…",["777"]],["as one tray kotak\u0002baki dan pembagi…",["941"]],["as one tray kotak\u0001baki dan pembagi…",["941"]],["as one tray kotak flat edge\u0002baki dan…",["1380"]],["as one tray kotak flat edge\u0001baki dan…",["1380"]],["as one tray kotak lapis florine\u0002baki dan…",["921"]],["as one tray kotak lapis florine\u0001baki…",["921"]],["as one tutup untuk tray kotak\u0002baki dan…",["780"]],["as one tutup untuk tray kotak\u0001baki dan…",["780"]],["as one union elbow sl-1/8-3\u0002sambungan…",["750"]],["as one union elbow sl-1/8-3\u0001sambungan…",["750"]],["as one urethane tube u-soft\u0002selang dan…",["1013"]],["as one urethane tube u-soft\u0001selang dan…",["1013"]],["as one uts cart\u0002rak dan troli umum.…",["1018"]],["as one uts cart\u0001rak dan troli umum.…",["1018"]],["as one vial septum\u0002tutup dan sumbat.…",["816"]],["as one vial septum\u0001tutup dan sumbat.…",["816"]],["as one wadah dekomposisi ptfe\u0002wadah…",["1081"]],["as one wadah dekomposisi ptfe\u0001wadah…",["1081"]],["as one water draining wagon\u0002rak dan…",["708"]],["as one water draining wagon\u0001rak dan…",["708"]],["as one wire rack\u0002rak dan troli umum.…",["1521"]],["as one wire rack\u0001rak dan troli umum.…",["1521"]],["as one wood flat handcart\u0002rak dan troli…",["1100"]],["as one wood flat handcart\u0001rak dan…",["1100"]],["as one wooden frame sieve\u0002ayakan manual…",["657"]],["as one wooden frame sieve\u0001ayakan…",["657"]],["asvel sorting wagon slim 3 tiers\u0002rak dan…",["916"]],["asvel sorting wagon slim 3 tiers\u0001rak…",["916"]],["bekas makmal · as one bottle narrow mouth pe (botol lab) · bekas makmal · as one bottle narrow mouth pe (botol lab) · lb1851 · sahkan dalam sebut harga",["l9366"]],["bekas makmal · as one bottle narrow mouth pe (botol lab) · lb1851 · sahkan dalam sebut harga",["l9366"]],["bekas makmal · as one bottle plastic m1-354 series (botol lab) · bekas makmal · as one bottle plastic m1-354 series (botol lab) · lb1619 · sahkan dalam sebut harga · nilai dalam…",["l9422"]],["bekas makmal · as one bottle plastic m1-354 series (botol lab) · lb1619 · sahkan dalam sebut harga · nilai dalam…",["l9422"]],["bekas makmal · brand bottle narrow mouth ldpe (botol lab) · bekas makmal · brand bottle narrow mouth ldpe (botol lab) · lb1572 · sahkan dalam sebut harga",["l9255"]],["bekas makmal · brand bottle narrow mouth ldpe (botol lab) · lb1572 · sahkan dalam sebut harga",["l9255"]],["bekas makmal · brand bottle wide mouth ldpe (botol lab) · bekas makmal · brand bottle wide mouth ldpe (botol lab) · lb1751 · sahkan dalam sebut harga",["l9290"]],["bekas makmal · brand bottle wide mouth ldpe (botol lab) · lb1751 · sahkan dalam sebut harga",["l9290"]],["bekas makmal · duran bottle square clear with cap and pp pouring ring (botol lab) · bekas makmal · duran bottle square clear with cap and pp pouring ring (botol lab) · lb1713 · sahkan dalam sebut harga",["l8897"]],["bekas makmal · duran bottle square clear with cap and pp pouring ring (botol lab) · lb1713 · sahkan dalam sebut harga",["l8897"]],["bekas makmal · duran cap for premium bottle (penutup / tutup botol) · bekas makmal · duran cap for premium bottle (penutup / tutup botol) · lb1657 · sahkan dalam sebut harga",["l9380"]],["bekas makmal · duran cap for premium bottle (penutup / tutup botol) · lb1657 · sahkan dalam sebut harga",["l9380"]],["bekas makmal · duran cap for screw-top bottle (penutup / tutup ulir) · bekas makmal · duran cap for screw-top bottle (penutup / tutup ulir) · lb1872 · sahkan dalam sebut harga",["l9396"]],["bekas makmal · duran cap for screw-top bottle (penutup / tutup ulir) · lb1872 · sahkan dalam sebut harga",["l9396"]],["bekas makmal · lab safety supply bottle wide mouth round plastic (botol lab) · bekas makmal · lab safety supply bottle wide mouth round plastic (botol lab) · lb1880 · sahkan dalam sebut harga",["l9368"]],["bekas makmal · lab safety supply bottle wide mouth round plastic (botol lab) · lb1880 · sahkan dalam sebut harga",["l9368"]],["bekas makmal · magenta cap b-type (penutup / tutup botol) · bekas makmal · magenta cap b-type (penutup / tutup botol) · lb1631 · sahkan dalam sebut harga",["l9443"]],["bekas makmal · magenta cap b-type (penutup / tutup botol) · lb1631 · sahkan dalam sebut harga",["l9443"]],["bekas makmal · sibata cap screw for lab bottle (penutup / tutup ulir) · bekas makmal · sibata cap screw for lab bottle (penutup / tutup ulir) · lb1404 · sahkan dalam sebut harga",["l9173"]],["bekas makmal · sibata cap screw for lab bottle (penutup / tutup ulir) · lb1404 · sahkan dalam sebut harga",["l9173"]],["bekas makmal · wheaton cap for lab bottle (penutup / tutup botol) · bekas makmal · wheaton cap for lab bottle (penutup / tutup botol) · lb1884 · sahkan dalam sebut harga",["l9398"]],["bekas makmal · wheaton cap for lab bottle (penutup / tutup botol) · lb1884 · sahkan dalam sebut harga",["l9398"]],["benchtop ph meter · benchtop ph meter",["53578"]],["bola cap for screw-top bottle\u0002tutup dan…",["885"]],["bola cap for screw-top bottle\u0001tutup…",["885"]],["bola joint screw\u0002sambungan dan konektor.…",["1508"]],["bola joint screw\u0001sambungan dan…",["1508"]],["boll inner plug for nx-5\u0002tutup dan…",["879"]],["boll inner plug for nx-5\u0001tutup dan…",["879"]],["borosil plastic stopper\u0002tutup dan…",["731"]],["borosil plastic stopper\u0001tutup dan…",["731"]],["botol reagen ambar · botol reagen ambar",["53404","53631"]],["botol reagen amber · botol reagen amber",["53404","53631"]],["boîte de petri transparente · boîte de petri transparente",["53413","53686"]],["brady nfr label target organ\u0002label dan…",["1366"]],["brady nfr label target organ\u0001label dan…",["1366"]],["brand scoop\u0002sendok dan spatula.…",["813"]],["brand scoop\u0001sendok dan spatula.…",["813"]],["brand tidy tray with compartments\u0002baki…",["857"]],["brand tidy tray with compartments\u0001baki…",["857"]],["brand tray stackable\u0002baki dan pembagi…",["717"]],["brand tray stackable\u0001baki dan pembagi…",["717"]],["burkle laboratory tray\u0002baki dan pembagi…",["984"]],["burkle laboratory tray\u0001baki dan…",["984"]],["burkle pp funnel stand\u0002klem dan…",["782"]],["burkle pp funnel stand\u0001klem dan…",["782"]],["burkle scoop disposable\u0002sendok dan…",["1550"]],["burkle scoop disposable\u0001sendok dan…",["1550"]],["burkle scoop sample\u0002sendok dan spatula.…",["850"]],["burkle scoop sample\u0001sendok dan…",["850"]],["burkle spoon disposable\u0002sendok dan…",["723"]],["burkle spoon disposable\u0001sendok dan…",["723"]],["caplugs side lift-tab tapered plug\u0002tutup…",["1124"]],["cawan petri bening · cawan petri bening",["53413","53686"]],["cb plus pe handy can nozzle\u0002jerigen dan…",["911"]],["cb plus pe handy can nozzle\u0001jerigen…",["911"]],["cierre de laboratorio · duran cap screw gl pp with lip seal original (penutup / tutup ulir) · cierre de laboratorio · duran cap screw gl pp with lip seal original (penutup / tutup ulir) · lb1562 · confirmar en el…",["l9091"]],["cierre de laboratorio · iwaki screw cap glassware with teflon liner (penutup / tutup ulir) · cierre de laboratorio · iwaki screw cap glassware with teflon liner (penutup / tutup ulir) · lb1566 · confirmar en el…",["l9351"]],["clear petri dish · clear petri dish",["53413","53686"]],["cole parmer carboy hdpe\u0002jerigen dan…",["974"]],["cole parmer carboy hdpe\u0001jerigen dan…",["974"]],["cole parmer carboy polypropylene\u0002jerigen…",["1209"]],["cole parmer hosecock clamp regular\u0002klem…",["873"]],["cole parmer jar cylindrical hdpe\u0002wadah…",["933"]],["cole parmer jar cylindrical hdpe\u0001wadah…",["933"]],["cole parmer nester extension clamp\u0002klem…",["1549"]],["cole parmer sample vial ptfe\u0002wadah…",["1552"]],["cole parmer sample vial ptfe\u0001wadah…",["1552"]],["cole parmer scoop ptfe\u0002sendok dan…",["797"]],["cole parmer scoop ptfe\u0001sendok dan…",["797"]],["cole parmer shelf clip\u0002rak dan troli…",["804"]],["cole parmer shelf clip\u0001rak dan troli…",["804"]],["cole parmer suspension clamp\u0002klem dan…",["1010"]],["cole parmer suspension clamp\u0001klem dan…",["1010"]],["cole parmer utility tank\u0002jerigen dan…",["1145"]],["cole parmer utility tank\u0001jerigen dan…",["1145"]],["corning ice pan rectangular\u0002baki dan…",["1072"]],["corning ice pan rectangular\u0001baki dan…",["1072"]],["cryo-babies labels\u0002label dan alat tulis.…",["1294"]],["cryo-babies labels\u0001label dan alat…",["1294"]],["diaphragm vacuum pump · diaphragm vacuum pump",["53485"]],["doshisha feel tension rack md series\u0002rak…",["1037"]],["duran keck clip for conical joint\u0002klem…",["751"]],["duran keck clip for conical joint\u0001klem…",["751"]],["duran keck clip for conical joints\u0002klem…",["1017"]],["duran stopper glass hollow\u0002tutup dan…",["1384"]],["duran stopper glass hollow\u0001tutup dan…",["1384"]],["dynalon lab spoon & scoop\u0002sendok dan…",["772"]],["dynalon lab spoon & scoop\u0001sendok dan…",["772"]],["dynalon plastic jar\u0002wadah plastik…",["659"]],["dynalon plastic jar\u0001wadah plastik…",["659"]],["dynalon tray\u0002baki dan pembagi wadah.…",["1045"]],["dynalon tray\u0001baki dan pembagi wadah.…",["1045"]],["ebm water can poly tank (bidón)\u0002jerigen…",["1586"]],["erecta caster nylon without stopper\u0002rak…",["718"]],["erecta erecta shelf\u0002rak dan troli umum.…",["1277"]],["erecta erecta shelf\u0001rak dan troli…",["1277"]],["erecta erecta shelf without dolly\u0002rak…",["982"]],["erecta erecta shelf without dolly\u0001rak…",["982"]],["erecta shelf for solid\u0002rak dan troli…",["762"]],["erecta shelf for solid\u0001rak dan troli…",["762"]],["erecta side up shelf\u0002rak dan troli umum.…",["819"]],["erecta side up shelf\u0001rak dan troli…",["819"]],["erecta super erecta shelf with dolly\u0002rak…",["1417"]],["erecta universal cart\u0002rak dan troli…",["1411"]],["erecta universal cart\u0001rak dan troli…",["1411"]],["esco 4l plastic tank with nozzle\u0002jerigen…",["925"]],["esco jerry can 10l poly (bidón)\u0002jerigen…",["1188"]],["fairipack jerry can hdpe (bidón)\u0002jerigen…",["1054"]],["fermeture de laboratoire · duran cap screw gl pp with lip seal original (penutup / tutup ulir) · fermeture de laboratoire · duran cap screw gl pp with lip seal original (penutup / tutup ulir) · lb1562 · à confirmer…",["l9091"]],["fermeture de laboratoire · iwaki screw cap glassware with teflon liner (penutup / tutup ulir) · fermeture de laboratoire · iwaki screw cap glassware with teflon liner (penutup / tutup ulir) · lb1566 · à confirmer…",["l9351"]],["flacon à réactifs ambré · flacon à réactifs ambré",["53404","53631"]],["flon industry pfa pliant tubing\u0002selang…",["996"]],["flon industry pfa pliant tubing\u0001selang…",["996"]],["flon industry ptfe valve\u0002sambungan dan…",["1355"]],["flon industry ptfe valve\u0001sambungan dan…",["1355"]],["flon industry spatula\u0002sendok dan…",["722"]],["flon industry spatula\u0001sendok dan…",["722"]],["flon industry spiral hose\u0002selang dan…",["814"]],["flon industry spiral hose\u0001selang dan…",["814"]],["fluoroware teflon tray type\u0002baki dan…",["1092"]],["fluoroware teflon tray type\u0001baki dan…",["1092"]],["frasco ámbar para reactivos · frasco ámbar para reactivos",["53404","53631"]],["genie ratcheting clamp\u0002klem dan…",["774"]],["genie ratcheting clamp\u0001klem dan…",["774"]],["glass funnel · narika funnel glass with stopcock (corong kaca) · glass funnel · research laboratory supplies · p113143171, p113143199 · narika funnel glass with stopcock (corong kaca)",["l6460"]],["glass funnel · research laboratory supplies · p113143171, p113143199 · narika funnel glass with stopcock (corong kaca)",["l6460"]],["grace bio-labs flexwell slide tray\u0002baki…",["1287"]],["ika laboratories drip pan\u0002baki dan…",["1134"]],["ika laboratories drip pan\u0001baki dan…",["1134"]],["instock lab carts\u0002rak dan troli umum.…",["1056"]],["instock lab carts\u0001rak dan troli umum.…",["1056"]],["isis blue border label tbb series\u0002label…",["720"]],["isis mini fitting\u0002sambungan dan…",["1647"]],["isis mini fitting\u0001sambungan dan…",["1647"]],["isolab weighing scoop\u0002sendok dan…",["1469"]],["isolab weighing scoop\u0001sendok dan…",["1469"]],["jej astage quiet flat cart\u0002rak dan troli…",["1131"]],["jej astage quiet flat cart\u0001rak dan…",["1131"]],["kartell pe screw cap container\u0002wadah…",["1623"]],["kartell pe screw cap container\u0001wadah…",["1623"]],["kartell pegs for draining rack\u0002rak…",["693"]],["kartell pegs for draining rack\u0001rak…",["693"]],["keck clip kcm\u0002klem dan penyangga.…",["818"]],["keck clip kcm\u0001klem dan penyangga.…",["818"]],["keck taper joint clip\u0002klem dan…",["1540"]],["keck taper joint clip\u0001klem dan…",["1540"]],["kenis cork plug (10 units)\u0002tutup dan…",["796"]],["kenis cork plug (10 units)\u0001tutup dan…",["796"]],["kenis scoop yakushi fluoropolymer\u0002sendok…",["735"]],["kenis spatula antistatic\u0002sendok dan…",["1130"]],["kenis spatula antistatic\u0001sendok dan…",["1130"]],["kenneth flat spatula\u0002sendok dan spatula.…",["882"]],["kenneth flat spatula\u0001sendok dan…",["882"]],["kokugo poly pe narrow bottle\u0002wadah…",["886"]],["kokugo poly pe narrow bottle\u0001wadah…",["886"]],["kokugo pureron tube\u0002selang dan aksesori.…",["739"]],["kokugo pureron tube\u0001selang dan…",["739"]],["kuraray hook and loop tape\u0002label dan…",["826"]],["kuraray hook and loop tape\u0001label dan…",["826"]],["lab285.webp",["935"]],["lab501.webp",["1651"]],["lab502.webp",["1652"]],["lab503.webp",["1653"]],["lab504.webp",["1654"]],["lab505.webp",["1655"]],["lab506.webp",["1656"]],["lab507.webp",["1657"]],["lab508.webp",["1658"]],["lab509.webp",["1659"]],["lab510.webp",["1660"]],["lab511.webp",["1661"]],["lab512.webp",["1662"]],["lab513.webp",["1663"]],["lab514.webp",["1664"]],["lab515.webp",["1665"]],["lab516.webp",["1666"]],["lab517.webp",["1667"]],["lab518.webp",["1668"]],["lab519.webp",["1669"]],["lab520.webp",["1670"]],["lab521.webp",["1671"]],["lab522.webp",["1672"]],["lab523.webp",["1673"]],["lab524.webp",["1674"]],["lab525.webp",["1675"]],["lab526.webp",["1676"]],["lab527.webp",["1677"]],["lab528.webp",["1678"]],["lab529.webp",["1679"]],["lab530.webp",["1680"]],["lab531.webp",["1681"]],["lab532.webp",["1682"]],["lab533.webp",["1683"]],["lab534.webp",["1684"]],["lab535.webp",["1685"]],["lab536.webp",["1686"]],["lab537.webp",["1687"]],["lab538.webp",["1688"]],["lab539.webp",["1689"]],["lab540.webp",["1690"]],["lab541.webp",["1691"]],["lab542.webp",["1692"]],["lab543.webp",["1693"]],["lab544.webp",["1694"]],["lab545.webp",["1695"]],["lab546.webp",["1696"]],["lab547.webp",["1697"]],["lab548.webp",["1698"]],["lab549.webp",["1699"]],["lab550.webp",["1700"]],["lab551.webp",["1701"]],["lab552.webp",["1702"]],["lab553.webp",["1703"]],["lab554.webp",["1704"]],["lab555.webp",["1705"]],["lab556.webp",["1706"]],["lab557.webp",["1707"]],["lab558.webp",["1708"]],["lab559.webp",["1709"]],["lab560.webp",["1710"]],["lab561.webp",["1711"]],["lab562.webp",["1712"]],["lab563.webp",["1713"]],["lab564.webp",["1714"]],["lab565.webp",["1715"]],["lab566.webp",["1716"]],["lab567.webp",["1717"]],["lab568.webp",["1718"]],["lab569.webp",["1719"]],["lab570.webp",["1720"]],["lab571.webp",["1721"]],["lab572.webp",["1722"]],["lab573.webp",["1723"]],["lab574.webp",["1724"]],["lab575.webp",["1725"]],["lab576.webp",["1726"]],["lab577.webp",["1727"]],["lab578.webp",["1728"]],["lab579.webp",["1729"]],["lab580.webp",["1730"]],["lab581.webp",["1731"]],["lab582.webp",["1732"]],["lab583.webp",["1733"]],["lab584.webp",["1734"]],["lab585.webp",["1735"]],["lab586.webp",["1736"]],["lab607.webp",["1757"]],["lab608.webp",["1758"]],["lab609.webp",["1759"]],["lab610.webp",["1760"]],["lab611.webp",["1761"]],["lab612.webp",["1762"]],["lab613.webp",["1763"]],["lab614.webp",["1764"]],["lab615.webp",["1765"]],["lab616.webp",["1766"]],["lab617.webp",["1767"]],["lab618.webp",["1768"]],["lab619.webp",["1769"]],["lab620.webp",["1770"]],["lab621.webp",["1771"]],["lab622.webp",["1772"]],["lab623.webp",["1773"]],["lab624.webp",["1774"]],["lab625.webp",["1775"]],["lab626.webp",["1776"]],["lab645.webp",["1795"]],["lab646.webp",["1796"]],["lab647.webp",["1797"]],["lab648.webp",["1798"]],["lab649.webp",["1799"]],["leona connector pvdf l type\u0002sambungan…",["706"]],["leona connector pvdf l type\u0001sambungan…",["706"]],["llg labware cap (tapón de botella)\u0002tutup…",["968"]],["maruemu vial holder\u0002klem dan penyangga.…",["769"]],["maruemu vial holder\u0001klem dan…",["769"]],["maspion jerry can (bidón)\u0002jerigen dan…",["736"]],["maspion jerry can (jerrican)\u0001jerigen…",["736"]],["maspion jerry can plastic\u0002jerigen dan…",["840"]],["maspion jerry can plastic\u0001jerigen dan…",["840"]],["master flex clamp tubing\u0002klem dan…",["931"]],["master flex clamp tubing\u0001klem dan…",["931"]],["master flex reducer fitting\u0002sambungan…",["859"]],["master flex reducer fitting\u0001sambungan…",["859"]],["master flex tee fitting\u0002sambungan dan…",["1231"]],["master flex tee fitting\u0001sambungan dan…",["1231"]],["milwaukee instrument stopper caps\u0002tutup…",["711"]],["msa clamp\u0002klem dan penyangga. referensi…",["1509"]],["msa clamp\u0001klem dan penyangga.…",["1509"]],["nakakin file support wagon\u0002rak dan troli…",["930"]],["nakakin file support wagon\u0001rak dan…",["930"]],["nakao aluminum cage cart\u0002rak dan troli…",["1218"]],["nakao aluminum cage cart\u0001rak dan troli…",["1218"]],["narika delight stand\u0002klem dan penyangga.…",["1505"]],["narika delight stand\u0001klem dan…",["1505"]],["narika plastic spoon\u0002sendok dan spatula.…",["714"]],["narika plastic spoon\u0001sendok dan…",["714"]],["nikko conformal can\u0002jerigen dan aksesori…",["803"]],["nikko conformal can\u0001jerigen dan…",["803"]],["nikko water tank 50l\u0002jerigen dan…",["678"]],["nikko water tank 50l\u0001jerigen dan…",["678"]],["nk carry caster silent bogie super\u0002rak…",["874"]],["nk carry caster silent bogie super\u0001rak…",["874"]],["nk carry caster wide carry\u0002rak dan troli…",["770"]],["nk carry caster wide carry\u0001rak dan…",["770"]],["non brand bottle plastic hdpe\u0002wadah…",["675"]],["non brand bottle plastic hdpe\u0001wadah…",["675"]],["non brand colorful mini wagon\u0002rak dan…",["1214"]],["non brand colorful mini wagon\u0001rak dan…",["1214"]],["non brand container hdpe\u0002wadah plastik…",["829"]],["non brand container hdpe\u0001wadah plastik…",["829"]],["non brand jar round pvc (bocal)\u0001wadah…",["695"]],["non brand jar round pvc (tarro)\u0002wadah…",["695"]],["non brand jerrican carboy\u0002jerigen dan…",["1129"]],["non brand jerrican carboy\u0001jerigen dan…",["1129"]],["non brand laboratory spatula\u0002sendok dan…",["1256"]],["non brand laboratory spatula\u0001sendok…",["1256"]],["non brand spatula double ended\u0002sendok…",["1263"]],["non brand spatula double ended\u0001sendok…",["1263"]],["ohaus cap bucket sealable\u0002tutup dan…",["1330"]],["ohaus cap bucket sealable\u0001tutup dan…",["1330"]],["ohaus single tube holder\u0002klem dan…",["1085"]],["ohaus single tube holder\u0001klem dan…",["1085"]],["omm spatula with double spoon\u0002sendok dan…",["755"]],["omm spatula with double spoon\u0001sendok…",["755"]],["omm spatula with spoon\u0002sendok dan…",["913"]],["omm spatula with spoon\u0001sendok dan…",["913"]],["partners brand self laminating tag\u0002label…",["1028"]],["pce instruments silicone hose\u0002selang dan…",["1638"]],["pce instruments silicone hose\u0001selang…",["1638"]],["penutup makmal · duran cap screw gl pp with lip seal original (penutup / tutup ulir) · lb1562 · sahkan dalam sebut harga",["l9091"]],["penutup makmal · duran cap screw gl pp with lip seal original (penutup / tutup ulir) · penutup makmal · duran cap screw gl pp with lip seal original (penutup / tutup ulir) · lb1562 · sahkan dalam sebut harga",["l9091"]],["penutup makmal · iwaki screw cap glassware with teflon liner (penutup / tutup ulir) · lb1566 · sahkan dalam sebut harga",["l9351"]],["penutup makmal · iwaki screw cap glassware with teflon liner (penutup / tutup ulir) · penutup makmal · iwaki screw cap glassware with teflon liner (penutup / tutup ulir) · lb1566 · sahkan dalam sebut harga",["l9351"]],["piring petri jernih · piring petri jernih",["53413","53686"]],["placa de petri transparente · placa de petri transparente",["53413","53686"]],["presi blue clip\u0002klem dan penyangga.…",["747"]],["presi blue clip\u0001klem dan penyangga.…",["747"]],["presi clips in various colors\u0002klem dan…",["946"]],["presi clips in various colors\u0001klem dan…",["946"]],["proface galvalume shelf\u0002rak dan troli…",["1230"]],["proface galvalume shelf\u0001rak dan troli…",["1230"]],["proface galvalume shelf with hanger\u0002rak…",["775"]],["recipiente de laboratorio · as one bottle narrow mouth pe (botol lab) · lb1851 · confirmar en el presupuesto",["l9366"]],["recipiente de laboratorio · as one bottle narrow mouth pe (botol lab) · recipiente de laboratorio · as one bottle narrow mouth pe (botol lab) · lb1851 · confirmar en el presupuesto",["l9366"]],["recipiente de laboratorio · as one bottle plastic m1-354 series (botol lab) · recipiente de laboratorio · as one bottle plastic m1-354 series (botol lab) · lb1619 · confirmar en el presupuesto ·…",["l9422"]],["recipiente de laboratorio · brand bottle narrow mouth ldpe (botol lab) · lb1572 · confirmar en el presupuesto",["l9255"]],["recipiente de laboratorio · brand bottle narrow mouth ldpe (botol lab) · recipiente de laboratorio · brand bottle narrow mouth ldpe (botol lab) · lb1572 · confirmar en el presupuesto",["l9255"]],["recipiente de laboratorio · brand bottle wide mouth ldpe (botol lab) · lb1751 · confirmar en el presupuesto",["l9290"]],["recipiente de laboratorio · brand bottle wide mouth ldpe (botol lab) · recipiente de laboratorio · brand bottle wide mouth ldpe (botol lab) · lb1751 · confirmar en el presupuesto",["l9290"]],["recipiente de laboratorio · duran bottle square clear with cap and pp pouring ring (botol lab) · recipiente de laboratorio · duran bottle square clear with cap and pp pouring ring (botol lab) · lb1713 · confirmar en…",["l8897"]],["recipiente de laboratorio · duran cap for premium bottle (penutup / tutup botol) · lb1657 · confirmar en el presupuesto",["l9380"]],["recipiente de laboratorio · duran cap for premium bottle (penutup / tutup botol) · recipiente de laboratorio · duran cap for premium bottle (penutup / tutup botol) · lb1657 · confirmar en el presupuesto",["l9380"]],["recipiente de laboratorio · duran cap for screw-top bottle (penutup / tutup ulir) · recipiente de laboratorio · duran cap for screw-top bottle (penutup / tutup ulir) · lb1872 · confirmar en el presupuesto",["l9396"]],["recipiente de laboratorio · lab safety supply bottle wide mouth round plastic (botol lab) · recipiente de laboratorio · lab safety supply bottle wide mouth round plastic (botol lab) · lb1880 · confirmar en el…",["l9368"]],["recipiente de laboratorio · magenta cap b-type (penutup / tutup botol) · lb1631 · confirmar en el presupuesto",["l9443"]],["recipiente de laboratorio · magenta cap b-type (penutup / tutup botol) · recipiente de laboratorio · magenta cap b-type (penutup / tutup botol) · lb1631 · confirmar en el presupuesto",["l9443"]],["recipiente de laboratorio · sibata cap screw for lab bottle (penutup / tutup ulir) · recipiente de laboratorio · sibata cap screw for lab bottle (penutup / tutup ulir) · lb1404 · confirmar en el…",["l9173"]],["recipiente de laboratorio · wheaton cap for lab bottle (penutup / tutup botol) · lb1884 · confirmar en el presupuesto",["l9398"]],["recipiente de laboratorio · wheaton cap for lab bottle (penutup / tutup botol) · recipiente de laboratorio · wheaton cap for lab bottle (penutup / tutup botol) · lb1884 · confirmar en el presupuesto",["l9398"]],["romer qc tray\u0002baki dan pembagi wadah.…",["1404"]],["romer qc tray\u0001baki dan pembagi wadah.…",["1404"]],["rs pro hdpe carboy container, 3l\u0002wadah…",["727"]],["rs pro hdpe carboy container, 3l\u0001wadah…",["727"]],["récipient de laboratoire · as one bottle narrow mouth pe (botol lab) · lb1851 · à confirmer dans le devis",["l9366"]],["récipient de laboratoire · as one bottle narrow mouth pe (botol lab) · récipient de laboratoire · as one bottle narrow mouth pe (botol lab) · lb1851 · à confirmer dans le devis",["l9366"]],["récipient de laboratoire · as one bottle plastic m1-354 series (botol lab) · lb1619 · à confirmer dans le devis ·…",["l9422"]],["récipient de laboratoire · as one bottle plastic m1-354 series (botol lab) · récipient de laboratoire · as one bottle plastic m1-354 series (botol lab) · lb1619 · à confirmer dans le devis ·…",["l9422"]],["récipient de laboratoire · brand bottle narrow mouth ldpe (botol lab) · lb1572 · à confirmer dans le devis",["l9255"]],["récipient de laboratoire · brand bottle narrow mouth ldpe (botol lab) · récipient de laboratoire · brand bottle narrow mouth ldpe (botol lab) · lb1572 · à confirmer dans le devis",["l9255"]],["récipient de laboratoire · brand bottle wide mouth ldpe (botol lab) · lb1751 · à confirmer dans le devis",["l9290"]],["récipient de laboratoire · brand bottle wide mouth ldpe (botol lab) · récipient de laboratoire · brand bottle wide mouth ldpe (botol lab) · lb1751 · à confirmer dans le devis",["l9290"]],["récipient de laboratoire · duran bottle square clear with cap and pp pouring ring (botol lab) · récipient de laboratoire · duran bottle square clear with cap and pp pouring ring (botol lab) · lb1713 · à confirmer…",["l8897"]],["récipient de laboratoire · duran cap for premium bottle (penutup / tutup botol) · lb1657 · à confirmer dans le devis",["l9380"]],["récipient de laboratoire · duran cap for premium bottle (penutup / tutup botol) · récipient de laboratoire · duran cap for premium bottle (penutup / tutup botol) · lb1657 · à confirmer dans le devis",["l9380"]],["récipient de laboratoire · duran cap for screw-top bottle (penutup / tutup ulir) · lb1872 · à confirmer dans le devis",["l9396"]],["récipient de laboratoire · duran cap for screw-top bottle (penutup / tutup ulir) · récipient de laboratoire · duran cap for screw-top bottle (penutup / tutup ulir) · lb1872 · à confirmer dans le devis",["l9396"]],["récipient de laboratoire · lab safety supply bottle wide mouth round plastic (botol lab) · lb1880 · à confirmer dans le…",["l9368"]],["récipient de laboratoire · lab safety supply bottle wide mouth round plastic (botol lab) · récipient de laboratoire · lab safety supply bottle wide mouth round plastic (botol lab) · lb1880 · à confirmer dans le…",["l9368"]],["récipient de laboratoire · magenta cap b-type (penutup / tutup botol) · lb1631 · à confirmer dans le devis",["l9443"]],["récipient de laboratoire · magenta cap b-type (penutup / tutup botol) · récipient de laboratoire · magenta cap b-type (penutup / tutup botol) · lb1631 · à confirmer dans le devis",["l9443"]],["récipient de laboratoire · sibata cap screw for lab bottle (penutup / tutup ulir) · lb1404 · à confirmer dans le devis",["l9173"]],["récipient de laboratoire · sibata cap screw for lab bottle (penutup / tutup ulir) · récipient de laboratoire · sibata cap screw for lab bottle (penutup / tutup ulir) · lb1404 · à confirmer dans le devis",["l9173"]],["récipient de laboratoire · wheaton cap for lab bottle (penutup / tutup botol) · lb1884 · à confirmer dans le devis",["l9398"]],["récipient de laboratoire · wheaton cap for lab bottle (penutup / tutup botol) · récipient de laboratoire · wheaton cap for lab bottle (penutup / tutup botol) · lb1884 · à confirmer dans le devis",["l9398"]],["sanko assembly shelf\u0002rak dan troli umum.…",["835"]],["sanko assembly shelf\u0001rak dan troli…",["835"]],["sanko sb universal tray\u0002baki dan pembagi…",["833"]],["sanko sb universal tray\u0001baki dan…",["833"]],["sanko tray size\u0002baki dan pembagi wadah.…",["1068"]],["sanko tray size\u0001baki dan pembagi…",["1068"]],["sanplatec funnel stand\u0002klem dan…",["738"]],["sanplatec funnel stand\u0001klem dan…",["738"]],["sanplatec large tray\u0002baki dan pembagi…",["893"]],["sanplatec large tray\u0001baki dan pembagi…",["893"]],["sanplatec pfa flat bottom jar\u0002wadah…",["995"]],["sanplatec pfa flat bottom jar\u0001wadah…",["995"]],["sanplatec silicone cleaner spoon\u0002sendok…",["847"]],["sansyo all ptfe four-way valve\u0002sambungan…",["1125"]],["sansyo aluminum clamp\u0002klem dan…",["955"]],["sansyo aluminum clamp\u0001klem dan…",["955"]],["sansyo cable clamp\u0002klem dan penyangga.…",["1183"]],["sansyo cable clamp\u0001klem dan penyangga.…",["1183"]],["sansyo clamp saucer round\u0002klem dan…",["1389"]],["sansyo clamp saucer round\u0001klem dan…",["1389"]],["sansyo double open clamp sh type\u0002klem…",["1099"]],["sansyo double open clamp sh type\u0001klem…",["1099"]],["sansyo enamel tray\u0002baki dan pembagi…",["867"]],["sansyo enamel tray\u0001baki dan pembagi…",["867"]],["sansyo gelbell stopper small\u0002tutup dan…",["685"]],["sansyo gelbell stopper small\u0001tutup dan…",["685"]],["sansyo keck clip\u0002klem dan penyangga.…",["883"]],["sansyo keck clip\u0001klem dan penyangga.…",["883"]],["sansyo l-shaped clamp\u0002klem dan…",["1109"]],["sansyo l-shaped clamp\u0001klem dan…",["1109"]],["sansyo light clamp\u0002klem dan penyangga.…",["855"]],["sansyo light clamp\u0001klem dan penyangga.…",["855"]],["sansyo m cap no. 40 white spp2.0\u0002tutup…",["1011"]],["sansyo m cap no. 40 white spp2.0\u0001tutup…",["1011"]],["sansyo pe three-way stopcock\u0002sambungan…",["1119"]],["sansyo pe three-way stopcock\u0001sambungan…",["1119"]],["sansyo pe wide-mouth shade bottle\u0002wadah…",["950"]],["sansyo pp narrow bottle\u0002wadah plastik…",["662"]],["sansyo pp narrow bottle\u0001wadah plastik…",["662"]],["sansyo pp vial pv-5 white\u0002wadah plastik…",["929"]],["sansyo pp vial pv-5 white\u0001wadah…",["929"]],["sansyo scoop universal ptfe\u0002sendok dan…",["1040"]],["sansyo scoop universal ptfe\u0001sendok dan…",["1040"]],["sansyo simple rack\u0002rak dan troli umum.…",["844"]],["sansyo simple rack\u0001rak dan troli umum.…",["844"]],["sansyo wooden funnel stand\u0002klem dan…",["1049"]],["sansyo wooden funnel stand\u0001klem dan…",["1049"]],["sartorius claristep single tray\u0002baki dan…",["990"]],["sartorius claristep single tray\u0001baki…",["990"]],["scat safety cap for gl 45 bottle\u0002tutup…",["1437"]],["scat safety cap for gl 45 bottle\u0001tutup…",["1437"]],["scienceware clamp compressor\u0002klem dan…",["753"]],["scienceware clamp compressor\u0001klem dan…",["753"]],["scienceware polypropylene trays\u0002baki dan…",["959"]],["scienceware polypropylene trays\u0001baki…",["959"]],["scienceware scoop polypropylene\u0002sendok…",["732"]],["scienceware scoop polypropylene\u0001sendok…",["732"]],["sekisui partition plate\u0002baki dan pembagi…",["726"]],["sekisui partition plate\u0001baki dan…",["726"]],["shin-etsu polymer silicon plug\u0002tutup dan…",["1027"]],["shin-etsu polymer silicon plug\u0001tutup…",["1027"]],["siware aspirator bottle pe\u0002wadah plastik…",["1137"]],["siware aspirator bottle pe\u0001wadah…",["1137"]],["siware drying rack\u0002rak pengering.…",["704"]],["siware drying rack\u0001rak pengering.…",["704"]],["sp scienceware scoop poly bel-art\u0002sendok…",["707"]],["sp scienceware spatula spoon\u0002sendok dan…",["1091"]],["sp scienceware spatula spoon\u0001sendok…",["1091"]],["suiko clean tank\u0002jerigen dan aksesori…",["1280"]],["suiko clean tank\u0001jerigen dan aksesori…",["1280"]],["suiko suiko tank with frame\u0002jerigen dan…",["1140"]],["suiko suiko tank with frame\u0001jerigen…",["1140"]],["sunnice slide rack 4 type\u0002rak dan troli…",["961"]],["sunnice slide rack 4 type\u0001rak dan…",["961"]],["synthware cap design stopper\u0002tutup dan…",["1533"]],["synthware cap design stopper\u0001tutup dan…",["1533"]],["thornton plastics plastic vial\u0002wadah…",["960"]],["thornton plastics plastic vial\u0001wadah…",["960"]],["tokiwa seikou water tank (bidón)\u0002jerigen…",["1563"]],["tokyo glass kikai (tgk) cart wheel\u0002rak…",["910"]],["tokyo glass kikai (tgk) cart wheel\u0001rak…",["910"]],["tokyo glass kikai (tgk) square tray\u0002baki…",["742"]],["tokyo glass kikai (tgk) working cart\u0002rak…",["1507"]],["tosuron tosuron sealed tank\u0002jerigen dan…",["902"]],["tosuron tosuron sealed tank\u0001jerigen…",["902"]],["totaku sd hose line ace\u0002selang dan…",["812"]],["totaku sd hose line ace\u0001selang dan…",["812"]],["trusco bottle pe\u0002wadah plastik kosong.…",["849"]],["trusco bottle pe\u0001wadah plastik kosong.…",["849"]],["trust tpe spatula\u0002sendok dan spatula.…",["1064"]],["trust tpe spatula\u0001sendok dan spatula.…",["1064"]],["ultrasonic cleaner · ultrasonic cleaner",["53481"]],["usbeck glass tubing cutter\u0002selang dan…",["977"]],["usbeck glass tubing cutter\u0001selang dan…",["977"]],["usbeck spatula double\u0002sendok dan…",["983"]],["usbeck spatula double\u0001sendok dan…",["983"]],["usbeck spoon spatula micro\u0002sendok dan…",["884"]],["usbeck spoon spatula micro\u0001sendok dan…",["884"]],["usbeck weighing scoop boat\u0002sendok dan…",["1062"]],["usbeck weighing scoop boat\u0001sendok dan…",["1062"]],["ut-lab polytank cart (ut-lab)\u0002jerigen…",["815"]],["ut-lab polytank cart (ut-lab)\u0001jerigen…",["815"]],["valuline bottle\u0002jerigen dan aksesori…",["1466"]],["valuline bottle\u0001jerigen dan aksesori…",["1466"]],["vitlab drying rack pvc\u0002rak pengering.…",["1168"]],["vitlab drying rack pvc\u0001rak pengering.…",["1168"]],["vwr spatula biodegradable\u0002sendok dan…",["776"]],["vwr spatula biodegradable\u0001sendok dan…",["776"]],["wheaton caps and closures blue\u0002tutup dan…",["1022"]],["wheaton caps and closures blue\u0001tutup…",["1022"]],["wheaton caps and closures natural\u0002tutup…",["1477"]],["wheaton caps and closures red\u0002tutup dan…",["760"]],["wheaton caps and closures red\u0001tutup…",["760"]],["wheaton mini vial solid cap\u0002tutup dan…",["928"]],["wheaton mini vial solid cap\u0001tutup dan…",["928"]],["wheaton phenolic screw cap\u0002tutup dan…",["1126"]],["wheaton phenolic screw cap\u0001tutup dan…",["1126"]],["yamaoka p scoop\u0002sendok dan spatula.…",["1338"]],["yamaoka p scoop\u0001sendok dan spatula.…",["1338"]],["yodogawa hu-tech pctfe spoon\u0002sendok dan…",["836"]],["yodogawa hu-tech pctfe spoon\u0001sendok…",["836"]]]);
 const lastRecovery=new WeakMap();
 function recover(q,answer,valid,d,x,keyText,list){
  if(!d||valid&&!valid())return answer;
  const text=q.trim();
  // Reuse only a completed lookup of this exact row and spelling in the same two verified indexes.
  const row=answer?.entries?.length===1&&!answer.caption&&text.length<=220?answer.entries[0]:null;
  const previous=row&&lastRecovery.get(row);
  if(previous&&previous.text===text&&previous.d===d&&previous.x===x){
   if(!previous.extra)return answer;
   const allowed=previous.extra.filter(v=>!DiracLabWithdrawn(v.id));
   if(allowed.length)return list([row,...allowed],previous.nearby?{nearby:true}:{});
   return answer;
  }
  const multi=answer?.entries?.length>12,antigen=text.length<=90&&/\bantibod(?:y|ies)\b/i.test(text),number=text.length<=90&&/\d[.,][a-z]{1,10}\d/i.test(text);
  const pos=text.indexOf(' · ');
  const alias=text.endsWith('.webp')||/\.webp$| (?:figure au catalogue|figura en el catálogo) /i.test(text)||pos>0&&(text.length===2*pos+3||pos!==text.lastIndexOf(' · '));
  if(!(alias||multi||antigen||number)){
   if(row)lastRecovery.set(row,{text,d,x});
   return answer;
  }
  const extra=new Set(),direct=answer?.entries||[];
  const add=row=>{if(row&&!DiracLabWithdrawn(row.id)&&!direct.includes(row))extra.add(row)};
  const ids=alias&&savedLabels.get(text.toLowerCase()
   .replace(' figure au catalogue du matériel et des fournitures de laboratoire dans le groupe ','\x01')
   .replace(' figura en el catálogo de equipos y suministros de laboratorio dentro del grupo ','\x02'));
  if(ids)for(const id of ids)add(d.ids.get(id));
  if(!ids&&text.length<=90){
   const lookup=key=>{
    for(const db of [d,x]){
     const r=db?.exact.get(key);
     if(Array.isArray(r))r.forEach(add);else add(r);
    }
   };
   if(number)lookup(keyText(text.replace(/(\d[.,])[a-z]{1,10}(?=\d)/ig,'$1')));
   if(!answer?.caption&&(multi||antigen)){
    const first=/^[a-z0-9-]{3,12}(?=\s)/i.exec(text)?.[0];
    if(first){
     const key=keyText(text);
     if(!d.codes.has(key)&&!x?.codes.has(key)){
      const len=keyText(first).length;
      for(let j=0;j<len;j++)if(key.charCodeAt(j)>=97)lookup(key.slice(0,j)+key.slice(j+1));
     }
    }
   }
  }
  if(row&&extra.size<=24)lastRecovery.set(row,{text,d,x,extra:extra.size?[...extra]:null,nearby:!ids});
  if(!extra.size||!ids&&extra.size>24)return answer;
  return list([...direct,...extra],direct.length&&!ids?{nearby:true}:{});
 }

 const api=manikSearch(core,read),batchSet=new Set(["Antibodi","Antibodi monoklonal","Antibodi poliklonal","Antibodi sitometri alir","Kimia dan biokimia","Kit ELISA","Kit ELISA · manusia","Kit ELISA · mencit","Kit ELISA · tikus","Kit ELISA tanpa pelapis","Kit ELISPOT","Kontrol isotipe","Larutan penyangga","Protein rekombinan","Reagen kultur jaringan tanaman","Antibodi rekombinan","Media kultur dehidrasi","Media kultur sel","Kit CLIA","Kit pengujian laboratorium","Pasangan antibodi","Kit laboratorium","Larutan laboratorium","Kit uji fluoresensi","Kit uji kolorimetri","Media siap pakai","Kit pewarnaan","Kultur jaringan tanaman","Biologi sel","Pewarna laboratorium","Reagen laboratorium","Antibodi berlabel EF450","Antibodi berlabel EF506","Antibodi berlabel APC","Antibodi berlabel SB702","Antibodi berlabel AF488","Antibodi berlabel AF660","Antibodi berlabel PE","Antibodi berlabel AF647","Antibodi berlabel EF660","Antibodi berlabel AF561","Antibodi berlabel SB436","Antibodi berlabel NB 510","Antibodi berlabel NR 710","Antibodi berlabel PE-CYN7","Antibodi berlabel AF532","Antibodi berlabel BV650","Antibodi berlabel BUV805","Antibodi berlabel APC-EF780","Antibodi berlabel FITC","Antibodi berlabel NR 700","Antibodi berlabel BUV661","Antibodi berlabel BV480","Antibodi berlabel AF700","Antibodi berlabel EF615","Antibodi berlabel SB780","Antibodi berlabel BV605","Antibodi berlabel EF570","Antibodi berlabel SB600","Kit ELISA manusia","Antibodi berlabel PE-EF610","Antibodi berlabel BUV395","Antibodi berlabel BUV737","Antibodi berlabel PE-CYN5","Antibodi berlabel NR 755","Antibodi berlabel NB 585","Kit ELISA mencit","Antibodi berlabel SB645","Antibodi berlabel NR 685","Antibodi berlabel BV711","Antibodi berlabel NR 725","Antibodi berlabel NB 690","Antibodi berlabel BUV496","Antibodi berlabel NB 555","Antibodi berlabel BUV563","Antibodi berlabel BV786","Antibodi berlabel NB 530","Antibodi berlabel BUV615","Kit ELISA babi","Antibodi berlabel BV421","Kit ELISA tikus","Antibodi berlabel NR 660","Kit ELISA ayam","Kit ELISA sapi"]),start=Math.floor(Math.random()*core.total);
 const scanner=manikScanner(core,api,read,language);
 Object.defineProperty(globalThis,'DiracManikPhoto',{value:Object.freeze(scanner),configurable:false,writable:false});
 const placeholder=n=>{
  const id=core.code(n);
  return {mn:true,n,id,names:[id,id,id,id,id]};
 };
 const batch=key=>batchSet.has(key)&&!categories.has(key);
 const categories=new Map();
 let words,positions,topicsReady=false;
 function position(n){return core.offset((start+n)%core.total)}
 // Only materialize the requested page of the extra catalogue.
 function mix(old,items){
  if(items)return old.concat(items);
  const base=old.length,length=base+core.total;
  return {length,slice(a=0,b=length){
   const part=old.slice(a,b);
   const first=Math.max(base,a),last=Math.min(b,length);
   for(let j=first;j<last;j++)part.push(placeholder(position(j-base)));
   return part;
  }};
 }
 const commonItem=/\b(?:pipet\w*|mikropipet\w*|micropipette\w*|tip\w*|timbangan|neraca|balance|gelas|beaker\w*|flask\w*|labu|termometer|thermometer|microscope\w*|mikroskop|sentrifus|centrifuge\w*|pengaduk|stirrer\w*|tabung|tube\w*|rak|botol|bottle\w*|erlenmeyer|cawan|petri|buret\w*|ph meter|hot plate|freezer|inkubator|incubator|autoklaf|autoclave|sarung tangan|gloves?)\b/i;
 function prioritize(records,limit){
  const ranked=records.map(r=>{
   const info=Number(!!r.sku)+Number(!!r.unit)+Number(!!r.brand)+Number(!!r.price)+Number(r.visual?.length>=45);
   const rank=(r.assetVerified===true?20:0)+(r.gallery?.length?4:0)+(commonItem.test(r.name+' '+r.source_name)?5:0)+info+Math.random()*7;
   return {r,rank};
  });
  ranked.sort((a,b)=>b.rank-a.rank);
  return ranked.slice(0,limit).map(v=>v.r);
 }
 const picks=new WeakMap();let lastSelection;
 async function related(key,grid,read,render){
  if(!grid)return false;
  const token={};picks.set(grid,token);
  const found=new Map();
  const collect=async i=>{
   const group=await read('lab',i);
   if(picks.get(grid)!==token)return;
   for(const r of group.records){
    if(r.kind==='lab'&&/^l[1-9]\d{0,4}$/.test(r.key)&&r.key!==String(key)&&!DiracLabWithdrawn(r.key)&&r.image&&r.status!=='Menunggu gambar'&&r.status!=='Gambar perlu koreksi label')found.set(r.key,r);
   }
  };
  await Promise.allSettled([collect(6),collect(9)]);
  if(picks.get(grid)!==token)return true;
  if(found.size<1000)await Promise.allSettled([collect(7),collect(8)]);
  if(picks.get(grid)!==token)return true;
  if(found.size<1000)return false;
  const reuse=lastSelection?.key===key&&lastSelection.ids.every(id=>found.has(id));
  const rows=reuse?lastSelection.ids.map(id=>found.get(id)):prioritize(Array.from(found.values()),1000);
  if(!reuse)lastSelection={key,ids:rows.map(r=>r.key)};
  const draw=(a,b)=>rows.slice(a,b).map((r,i)=>{
   const link=render(r);
   link.setAttribute('aria-setsize','1000');
   link.setAttribute('aria-posinset',String(a+i+1));
   return link;
  });
  diracShelf(grid,1000,draw(0,12),draw);
  grid.dataset.relatedCount='1000';
  return true;
 }
 async function rows(input,valid,hydrate){
  const other=input.filter(x=>!x.mn);
  const found=other.length?await hydrate(other,valid):[];
  if(!valid())return [];
  let j=0;
  return input.map(x=>x.mn?x:found[j++]);
 }
 const recent=new Map();
 async function find(raw,lang,valid){
  const key=lang+'\n'+raw;
  if(!valid())return [];
  if(recent.has(key))return recent.get(key).sliceWithRank();
  const i=Math.max(0,langs.indexOf(lang)),ids=await api.find(raw.trim(),i,valid);
  if(!valid()||!ids.length)return [];
  const out=ids.map(placeholder);
  const r=await core.row(ids[0]);
  out.exact=raw===r[1]||raw.includes(r[0])||raw===core.title(r,i)||raw.toLowerCase()===core.code(ids[0]).toLowerCase()||raw.toLowerCase()===core.image(ids[0]).file;
  if(valid()&&raw.length<=220&&out.length<=32){
   if(recent.size>=256)recent.delete(recent.keys().next().value);
   const exact=out.exact;
   recent.set(key,{sliceWithRank(){const a=ids.map(placeholder);a.exact=exact;return a}});
  }
  return out;
 }
 function join(old,extra){
  if(!old?.length)return extra;
  if(!extra?.length)return old;
  return extra.exact?extra.concat(old):old.concat(extra);
 }
 function card(rec,i=language()){
  const a=document.createElement('article');
  a.className='ptd-static-product';a.dataset.catalogKey=rec.id;
  a.setAttribute('data-market-card','');a.setAttribute('data-dirac-no-translate','');
  const href=view.path({produk:rec.n+1},i);
  const n=rec.n;
  const show=r=>{
   const pic=core.image(n),copy=globalThis.DiracCatalogImport.labels();
   const name=core.title(r,i),pack=words.units[r[3]][i];
   const element=(tag,c,...children)=>h(tag,c?{class:'ptd-static-product-'+c}:{},...children);
   const link=dom(h('a',{class:'ptd-static-product-link',href,'data-dirac-no-translate':'','aria-label':copy[2]+' · '+name},
    element('div','media',h('img',{alt:name,width:1280,height:720,loading:'lazy',decoding:'async',referrerpolicy:'no-referrer'})),
    element('div','body',element('p','kicker',words.cat[r[2]][i]),element('h3','',name),
      element('p','brand',[r[4],r[0]].filter(Boolean).join(' · ')),element('p','notes',[pack,rec.id].filter(Boolean).join(' · ')),
      element('p','price',copy[3]),element('div','meta',element('span','status',copy[0]),h('span',{class:'ptd-static-detail-cta'},copy[2])))));
   const img=link.querySelector('img');
   img.addEventListener('error',()=>img.replaceWith(dom(h('span',{class:'mn-missing'},tr('unavailable',i)))),{once:true});
   a.replaceChildren(link);
   img.src=pic.src;
  };
  a.setAttribute('aria-busy','true');
  if(!words)a.append(dom(h('a',{class:'ptd-static-product-link',href},rec.id)));
  Promise.all([core.ready(),core.row(n)]).then(([d,r])=>{words=d;show(r)}).catch(()=>{
   a.replaceChildren(dom(h('a',{class:'ptd-static-product-link',href},rec.id+' · '+tr('error',i))));
  }).finally(()=>a.removeAttribute('aria-busy'));
  return a;
 }
 async function options(select,labels,refresh){
  const d=words=await core.ready();
  for(const [j,row] of d.cat.entries()){
   const value=row[0];
   categories.set(value,j);
   if(labels.has(value))continue;
   labels.set(value,row);
   const option=document.createElement('option');option.value=value;option.setAttribute('data-dirac-no-translate','');
   option.textContent=row[language()];select.append(option);
  }
  refresh();
  const list=document.querySelector('#lab-workbook-topics ul');
  if(!list||topicsReady)return;
  topicsReady=true;
  const items=d.cat.map((_,j)=>{
   const link=document.createElement('a');link.setAttribute('data-dirac-no-translate','');
   const li=document.createElement('li');li.append(link);list.append(li);return link;
  });
  let lastLanguage;
  const translate=()=>{
   const i=language();
   if(i===lastLanguage)return;
   lastLanguage=i;
   const number=new Intl.NumberFormat(langs[i]);
   items.forEach((link,j)=>{
    link.href=view.path({kategori:core.topics[j]},i);
    link.textContent=d.cat[j][i]+' · '+number.format(d.count[j]);
   });
  };
  translate();document.addEventListener('dirac:product-preview-language',translate);
 }
 function categoryIds(d,key){
  const j=d.cat.findIndex(v=>v[0]===key);
  if(j<0)return null;
  if(!positions)positions=new Map();
  if(!positions.has(j)){
   const b=core.bytes(d.index[j]),ids=new Set();
   for(let x=0;x<b.length;x+=3)ids.add(b[x]|b[x+1]<<8|b[x+2]<<16);
   positions.set(j,ids);
  }
  return positions.get(j);
 }
 async function filter(old,raw,kind,category,sort,lang,valid,topic){
  if(topic||kind&&kind!=='Bahan'||!valid())return old;
  const d=words=await core.ready();
  const selected=category?categoryIds(d,category):null;
  if(category&&!selected||!valid())return old;
  const q=raw.trim(),i=Math.max(0,langs.indexOf(lang));
  if(!q&&!category&&sort==='catalog')return mix(old);
  let next=q?await find(q,lang,valid):selected?Array.from(selected,placeholder):Array.from({length:core.total},(_,j)=>placeholder(position(j)));
  if(!valid())return old;
  if(q&&selected){const exact=next.exact;next=next.filter(x=>selected.has(x.n));next.exact=exact}
  if(!next.length)return old;
  if(sort==='name'){
   const parts=await Promise.all(Array.from(new Set(next.map(x=>Math.floor(x.n/1000))),async k=>[k,await core.group(k)]));
   if(!valid())return old;
   const groups=new Map(parts);
   for(const x of next)x.text=core.title(groups.get(Math.floor(x.n/1000))[x.n%1000],i);
   const c=new Intl.Collator(lang,{numeric:true,sensitivity:'base'});
   return old.concat(next).sort((a,b)=>c.compare(a.mn?a.text:a.product.locales?.[lang]?.title||a.product.title,b.mn?b.text:b.product.locales?.[lang]?.title||b.product.title));
  }
  return sort==='catalog'?(q?join(old,next):mix(old,next)):old.concat(next);
 }
 const routed=url=>/^MN/.test(url.searchParams.get('produk')||'')||['seri','kategori'].some(k=>url.searchParams.has(k));
 // Populate the existing #lab-detail. Identical label and field rules to the imported lab catalogue.
const nativeDetailWords={
  home:['Beranda','Home','Utama','Accueil','Inicio'], lab:['Laboratorium','Laboratory','Makmal','Laboratoire','Laboratorio'], perfume:['Parfum','Perfume','Minyak wangi','Parfums','Perfumes'],
  backLab:['Katalog laboratorium','Laboratory catalogue','Katalog makmal','Catalogue du laboratoire','Catálogo de laboratorio'],
  backPerfume:['Katalog parfum','Perfume catalogue','Katalog minyak wangi','Catalogue de parfums','Catálogo de perfumes'],
  quote:['Minta penawaran','Request a Quote','Minta sebut harga','Demander un devis','Solicitar presupuesto'],
  auth:['Masuk / Daftar untuk membeli','Sign in / Register to purchase','Log masuk / Daftar untuk membeli','Se connecter / S’inscrire pour acheter','Iniciar sesión / Registrarse para comprar'],
  price:['Harga katalog','Catalogue price','Harga katalog','Prix catalogue','Precio de catálogo'],
  status:['Ketersediaan','Availability','Ketersediaan','Disponibilité','Disponibilidad'],
  confirm:['Dikonfirmasi saat penawaran','Availability confirmed when quoting','Ketersediaan disahkan semasa sebut harga','Disponibilité à confirmer lors du devis','La disponibilidad se confirma al cotizar'],
  unknown:['Konfirmasi dalam penawaran','Confirm in quotation','Sahkan dalam sebut harga','À confirmer dans le devis','Confirmar en el presupuesto'],
  type:['Jenis','Type','Jenis','Type','Tipo'],cat:['Kategori','Category','Kategori','Catégorie','Categoría'],sku:['Kode produk','Product code','Kod produk','Code produit','Código de producto'],catalog:['No. katalog','Catalogue no.','No. katalog','Nº de catalogue','N.º de catálogo'],brand:['Merek','Brand','Jenama','Marque','Marca'],unit:['Kemasan / satuan','Pack / unit','Bungkusan / unit','Conditionnement / unité','Envase / unidad'],ref:['Referensi pemasok','Supplier reference','Rujukan pembekal','Référence fournisseur','Referencia del proveedor'],bottle:['Volume botol sumber','Source bottle volume','Isi padu botol sumber','Volume du flacon source','Volumen del frasco de origen'],
  specs:['Spesifikasi produk','Product specifications','Spesifikasi produk','Caractéristiques du produit','Especificaciones del producto'],
  photo:['Ilustrasi katalog membantu identifikasi awal. Mintalah foto aktual jika Anda perlu memeriksa bentuk, kemasan, atau label produk.','The catalogue illustration helps identify the item. Request an actual photo to check the product shape, packaging or label.','Ilustrasi katalog membantu mengenal pasti item. Minta foto sebenar untuk memeriksa bentuk, bungkusan atau label produk.','L’illustration du catalogue aide à identifier l’article. Demandez une photo réelle pour vérifier sa forme, son emballage ou son étiquette.','La ilustración del catálogo ayuda a identificar el artículo. Pida una foto real para verificar la forma, el envase o la etiqueta.'],
  pending:['Foto produk sedang disiapkan.','The product photo is being prepared.','Foto produk sedang disediakan.','La photo du produit est en préparation.','La foto del producto está en preparación.'],
  correction:['Label ilustrasi perlu dikonfirmasi.','The illustration label needs confirmation.','Label ilustrasi memerlukan pengesahan.','L’étiquette de l’illustration reste à confirmer.','La etiqueta de la ilustración requiere confirmación.'],
  askPhoto:['Mohon foto asli produk','Please send an actual photo of','Mohon foto sebenar produk','Merci de m’envoyer une photo réelle de','Quisiera una foto real de'],
  ask:['Saya ingin meminta penawaran untuk','I would like a quotation for','Saya ingin meminta sebut harga untuk','Je souhaite demander un devis pour','Deseo solicitar un presupuesto para'],
  bank:['Periksa rekening resmi','Check the official accounts','Semak akaun rasmi','Vérifier les coordonnées bancaires officielles','Verificar las cuentas oficiales'],
  related:['Produk lainnya','Other products','Produk lain','Autres produits','Otros productos'],
  all:['Lihat semua produk','View all products','Lihat semua produk','Voir tous les produits','Ver todos los productos']
};
function nativeDetailModel(record,cp,lang,fields){
  const i=Math.max(0,['id','en','ms','fr','es'].indexOf(lang));
  const word=k=>nativeDetailWords[k][i];
  const key=record.key,lab=record.kind==='lab',safe=value=>String(value??'').replaceAll('Ã—','×').replaceAll('Î¦','Φ').replaceAll('(Selang Silikon)',['(Selang Silikon)','(Silicone tubing)','(Tiub silikon)','(Tube en silicone)','(Tubo de silicona)'][i]).replace(/\b[a-z0-9][a-z0-9_.-]*\.webp\b/gi,key.toUpperCase()),code=safe(record.reference||record.sku||key.toUpperCase());
  const brand=(record.assetVerified===true&&record.brand)||fields?.brand||'',brandUnknown=['Merek belum terverifikasi','Brand not verified','Jenama belum disahkan','Marque non vérifiée','Marca no verificada'][i],catalog=safe(record.sku||fields?.catalog||''),unit=cp.unit||(record.assetVerified===true&&record.unit)||fields?.unit||'';
  const title=safe(cp.name.trim()),category=cp.category;
  const facts=[[word('type'),cp.topic||category],[word('cat'),category],[word('sku'),code],[word('catalog'),catalog||word('unknown')],[word('brand'),brand||brandUnknown],[word('unit'),unit||word('unknown')],[word('status'),word('confirm')],[word('price'),word('quote')]];
  for (const row of cp.facts) if (row[1] && !facts.some(f=>f[1]===row[1])) facts.push([row[0],row[1]]);
  if (record.reference && !facts.some(f=>f[1]===safe(record.reference))) facts.push([word('ref'),safe(record.reference)]);
  if (record.bottle_volume && !facts.some(f=>f[0]===word('bottle'))) facts.push([word('bottle'),record.bottle_volume]);
  const quoteText=word('ask')+' '+title+' ('+code+').';
  const imageNote=(!record.image||record.status==='Menunggu gambar')?word('pending'):record.status==='Gambar perlu koreksi label'?word('correction'):record.assetVerified===true?'':word('photo');
  return {title,code,category,brand:brand||brandUnknown,confirmedBrand:brand,quote:word('quote'),auth:word('auth'),status:word('confirm'),short:safe(cp.summary),terms:safe(cp.keywords),description:cp.description.map(safe),facts:facts.map(row=>[row[0],safe(row[1])]),imageNote,quoteText,photoText:word('askPhoto')+' '+title+' ('+code+').',specHeading:word('specs'),bank:word('bank'),home:word('home'),kind:word(lab?'lab':'perfume'),back:word(lab?'backLab':'backPerfume'),related:word('related'),all:word('all'),alt:cp.alt||title};
}
 function showProduct(detail,item,want,first){
  const r=item.record,key=r.key,file='laboratorium.html',index=langs.indexOf(want);
  const m=nativeDetailModel(r,item.local,want,{brand:r.brand,catalog:r.sku,unit:item.local.unit});
  const listAddress=(term='')=>{const u=new URL(file,location.href),lang=detail.lang;if(lang!=='id')u.searchParams.set('lang',lang);if(term)u.searchParams.set('cari',term);u.hash='#katalog';return u.href;};
  const node=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
  const replaceContents=(target,...children)=>{target.textContent='';target.append(...children);};
  const fixed=(n,value)=>{if(n){n.setAttribute('data-dirac-no-translate','');n.textContent=value||'';}return n;};
    const select=s=>detail.querySelector(s), all=s=>detail.querySelectorAll(s);
    const put=(s,t)=>fixed(select(s),t);
    detail.setAttribute('data-native-item',key);detail.setAttribute('data-compact-route',key);
    detail.setAttribute('itemscope','');detail.setAttribute('itemtype','https://schema.org/ItemPage');detail.setAttribute('lang',want);
    const identity=item.canonical+'#product';
    if(detail.getAttribute('itemid')!==identity)detail.setAttribute('itemid',identity);
    for (const button of all('[data-detail-back],[data-detail-all],[data-lab-detail-back],[data-lab-detail-all]'))button.href=listAddress();
    put('.ptd-market-back','← '+m.back);put('.ptd-market-secondary','← '+m.back);put('[data-detail-all],[data-lab-detail-all]',m.all+' →');
    const crumbs=all('.ptd-market-breadcrumb a');if(crumbs[0]){fixed(crumbs[0].querySelector('[itemprop="name"]')||crumbs[0],m.home);crumbs[0].href='./index.html'+(want==='id'?'':'?lang='+want);}if(crumbs[1]){fixed(crumbs[1].querySelector('[itemprop="name"]')||crumbs[1],m.kind);crumbs[1].href=listAddress();}
    const title=put('#lab-detail-title,[data-detail-title]',m.title);if(title)title.setAttribute('itemprop','name');
    put('#lab-detail-breadcrumb-name,[data-detail-breadcrumb-name]',m.title);
    put('#lab-detail-category,[data-detail-category]',m.category)?.setAttribute('itemprop','keywords');
    put('#lab-detail-sku,[data-detail-status]',m.code)?.setAttribute('itemprop','identifier');
    const brand=put('#lab-detail-brand,[data-detail-brandline]',m.brand);if(brand){if(m.confirmedBrand)brand.setAttribute('itemprop','keywords');else brand.removeAttribute('itemprop');}
    put('#lab-detail-subcategory,[data-detail-notes]',m.category);put('#lab-detail-price,[data-detail-price]',m.quote);
    put('#lab-detail-meta,[data-detail-meta]',m.status);put('#lab-detail-shortdesc,[data-detail-shortdesc]',m.short);
    put('.ptd-market-panel h2',m.specHeading);put('.ptd-market-related-head h2',m.related);
    const txt=select('#lab-detail-summary');
    txt.setAttribute('data-dirac-no-translate','');txt.setAttribute('itemprop','description');
    replaceContents(txt,...m.description.map(p=>node('p',p)));
    const tbody=select('#lab-detail-specs');
    tbody.setAttribute('data-dirac-no-translate','');
    replaceContents(tbody,...m.facts.map(([k,v],pos)=>{
      const tr=node('tr'),th=node('th',k),td=node('td',v);th.scope='row';
      if(k==='SKU')td.setAttribute('itemprop','identifier');
      if(pos===1||v===item.local.facts[1][1]){
       const a=node('a',v);a.href=pos===1?item.category:item.series;replaceContents(td,a);
      }
      tr.append(th,td);return tr;
    }));
    const quote=put('#lab-detail-wa,[data-detail-wa]',m.quote);if(quote){const u=new URL('https://wa.me/6287892523968');u.searchParams.set('text',m.quoteText);quote.href=u.href;quote.rel='noopener noreferrer';quote.target='_blank';}
    const portal=put('.ptd-market-actions .primary',m.auth);
    if(portal){portal.setAttribute('data-customer-portal','');const guarded=document.querySelector('.site-header a[data-customer-portal]');if(guarded){const d=guarded.getAttribute('href');if(d)portal.setAttribute('href',d);else portal.removeAttribute('href');if(guarded.getAttribute('aria-disabled')==='true')portal.setAttribute('aria-disabled','true');else portal.removeAttribute('aria-disabled');}}
    if(portal?.title&&portal.getAttribute('aria-disabled')==='true'){
      const hint=['Buka situs melalui domain perusahaan untuk mengakses akun pelanggan.','Open the company website to access your customer account.','Buka laman syarikat untuk mengakses akaun pelanggan.','Ouvrez le site de l’entreprise pour accéder à votre compte client.','Abra el sitio de la empresa para acceder a su cuenta de cliente.'];
      if(hint.includes(portal.title)&&portal.title!==hint[index])portal.title=hint[index];
    }
    const bank=put('.dirac-payment-inline a',m.bank);if(bank)bank.href='./kebijakan-transaksi.html'+(want==='id'?'':'?lang='+want)+'#dirac-payment-notice';
    for(const relatedLink of all('.dirac-discovery a[href]')){const u=new URL(relatedLink.getAttribute('href'),location.href);if(u.origin===location.origin){if(want==='id')u.searchParams.delete('lang');else u.searchParams.set('lang',want);relatedLink.href=u.href;}}
    const logo=select('.ptd-market-brand img');if(logo)logo.src=new URL(window.DiracArchivePath('favicon.png'),location.href).href;
    const note=select('#lab-workbook-photo-note');
    note.replaceChildren(...item.notice.map(dom));note.hidden=false;
    const img=select('#lab-detail-image');
    img.alt=m.alt;
    if(first){
      img.fetchPriority='high';img.loading='eager';img.referrerPolicy='no-referrer';
      img.setAttribute('itemprop','image');
      const missing=()=>{
        img.removeAttribute('itemprop');
        img.addEventListener('error',()=>{img.hidden=true},{once:true});
        img.src=DiracCatalogImport.preview(select('#lab-detail-title').textContent);
      };
      if(img.currentSrc===r.image&&img.complete&&!img.naturalWidth)missing();
      else{
        img.addEventListener('error',missing,{once:true});
        if(img.getAttribute('src')!==r.image)img.src=r.image;
      }
      const form=select('[data-detail-search-form]');
      form.action=file;form.method='get';
      form.addEventListener('submit',event=>{event.preventDefault();location.assign(listAddress(form.querySelector('input[type=search]')?.value.trim()));});
      document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!document.querySelector('dialog[open]'))location.assign(listAddress());});
      const footer=document.querySelector('footer.site-footer');if(footer&&!detail.contains(footer))detail.append(footer);
      if(detail.parentElement!==document.body)document.body.append(detail);
      document.documentElement.setAttribute('data-native-detail-active','');
      document.body.classList.add('ptd-market-open','lab-detail-open');
      detail.hidden=false;detail.scrollTop=0;
    }
    const grid=select('#lab-related-grid'),section=select('.ptd-market-related');
    grid.diracIO?.disconnect();
    DiracCatalogImport.quickRelated('lab',key,grid).catch(()=>false).then(ok=>{
      if(want===detail.lang)section.hidden=!ok;
    });
 }
 function detail(){
  const initial=new URL(location.href);
  if(!routed(initial))return false;
  const panel=document.getElementById('lab-detail');document.head.setAttribute('data-workbook-product','');
  if(!panel)return false;
  const product=initial.searchParams.has('produk');
  if(!product){panel.className='mn-page';panel.hidden=false;panel.setAttribute('data-dirac-no-translate','');}
  for(const s of document.querySelectorAll('#main>.lab-intro,#main>.lab-promo-section,#katalog,#indeks-produk-lab,#produk-tambahan-penawaran'))s.hidden=true;
  let token=0,showing,mounted=false;
  async function refresh(first){
   const u=new URL(location.href);
   if(!routed(u))return;
   const i=first&&u.searchParams.has('lang')?langs.indexOf(u.searchParams.get('lang')):language();
   if(i>=0)u.searchParams.set('lang',langs[i]);
   if(showing===u.href)return;
   showing=u.href;
   const v=++token;
   let error='invalid';
   try{
    const result=await view.render(u);
    if(v!==token)return;
    if(result){
     const head=result.head.map(dom);
     document.head.querySelectorAll('title,meta[name="description"],meta[name="robots"],meta[name="keywords"],meta[property^="og:"],meta[name^="twitter:"],link[rel="canonical"],link[hreflang]').forEach(el=>el.remove());
     document.head.append(...head);
     panel.setAttribute('aria-label',tr('lab',i));
     if(result.item){
      showProduct(panel,result.item,result.lang,!mounted);
      mounted=true;
     }else panel.replaceChildren(dom(result.root));
     return;
    }
   }catch{error='error'}
   if(v!==token)return;
   showing=undefined;
   if(mounted||panel.hasAttribute('data-rendered'))return;
   panel.className='mn-page';panel.hidden=false;
   const l=Math.max(0,i);
   document.head.querySelector('meta[name="robots"]')?.setAttribute('content','noindex,follow');
   panel.replaceChildren(dom(h('div',{class:'mn-wrap'},h('h1',{},tr(error,l)),h('a',{href:view.path({},l)+'#katalog'},tr('lab',l)))));
  }
  document.addEventListener('dirac:product-preview-language',()=>refresh(false));
  refresh(true);return true;
 }
 const search=document.getElementById('lab-search');
 search?.addEventListener('focus',()=>{if(!navigator.connection?.saveData)api.warm().catch(()=>{})},{once:true});
 Object.defineProperty(globalThis,'DiracManik',{value:Object.freeze({total:core.total,prioritize,related,batch,mix,rows,find,join,card,options,filter,detail,recover,pair}),configurable:false,writable:false});
}

manikClient({"katalog-manik-1.json":[1277717,"Eq99s7A91pQSpzT+S6Xov5wN4yPCg0cC7Y9E4SnAV7Z5kwHkJSMj1ObH4SNCF9rTzybznT1u5EmAqxjWuswiPw=="],"katalog-manik-2.json":[1289993,"mzNPZORrHx98wjMwS6X4ZYe+Zbt7U0Go/DngwixMHt5oyUOVnpWVj1jSwgj/MmykUFkWodC8iJXZLzX47+pTOw=="],"katalog-manik-cari.bin":[1439286,"+2kfWK5SzVH6eujg14FwlgvmcDhg2fz9Vvj3x6DFwwpYYByn21syCBRyP6SfMt3IjueEOah/e4axSOwDiXRCWw=="],"katalog-manik-foto.bin":[1500000,"LkLeUjj5Qn28izOzDUG7P4FcSLNm7lmBJGmPUY7WSibxVJ6+Y6t+VB3ZRink4qFXUpOMmi4vJVPO07TGE6Av9A=="],"katalog-manik-istilah.bin":[1201198,"uX7Tei7LBPS1Czo0Vhpq19DgYFwvAp78FJXlG30HspQdEIEuU/VAMzGnA43v0lMkTOMKk5QyDk7ph2JKRFWQtA=="],"katalog-manik-teks.json":[550236,"bdvxkLvZ+RS/lKzvm2JaBa+C2HngVry5U7pZHiyuNdxGa0/lcDi+jYoExmZPlOl6usCGuiN/qN+u+XR4F9RCfw=="],"katalog-manik-visual.bin":[1800000,"g+ScrWtoUrzqqAUOLW81GagpQ97TDVF/aGNEQ1YbCwS0+n91Hfn9423DP3D6oKxaaw0I8CDiUusvxvXKWfE4hQ=="],"katalog-manik-detail.bin":[1898000,"yZz2LyRRbib+mO1vuQhxCGy/er5KPBThKKHiI7TWvvYM9mLMvNcSnXFxoDUwr0wc8kjolXLArcgqIC4lj7AMPg=="]});
})();
