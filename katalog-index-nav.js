if (document.querySelector('body[data-catalog]')) {
/* The corporate menu on SEO catalog pages.
 * One delegated click handler, no recurring tasks or iterative navigation.
 * Product/search/auth/security business logic remains with its existing owner. */
(() => {
  'use strict';
  const header = document.querySelector('.site-header');
  const menu = header?.querySelector('.menu-button');
  const panel = document.getElementById('main-nav');
  const backdrop = document.querySelector('.nav-backdrop');
  const subnavMotions = new WeakMap();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!header || !menu || !panel || !backdrop) return;
  document.documentElement.classList.remove('no-js');
  document.documentElement.classList.add('js');
  const setOpen = (open) => {
    menu.setAttribute('aria-expanded', String(open));
    const menuLabel = open
      ? panel.querySelector('.nav-close')?.getAttribute('aria-label')
      : menu.getAttribute('data-l10n-aria-label-' + document.documentElement.lang);
    if (menuLabel) menu.setAttribute('aria-label', menuLabel);
    menu.classList.toggle('dig-menu-opening', open);
    menu.classList.toggle('dig-menu-closing', !open);
    panel.classList.toggle('is-open', open);
    backdrop.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    document.documentElement.classList.toggle('dig-nav-lock', open);
  };
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest('.site-header .menu-button')) {
      setOpen(menu.getAttribute('aria-expanded') !== 'true');
      return;
    }
    if (target.closest('.nav-close, .nav-backdrop')) {
      setOpen(false);
      return;
    }
    const toggle = target.closest('.site-header .nav-toggle');
    if (toggle) {
      const group = toggle.closest('.nav-group');
      const flyout = group?.querySelector('.nav-flyout');
      if (!group || !flyout) return;
      const previous = subnavMotions.get(group);
      const opening = previous ? !previous.opening : !group.classList.contains('is-open');
      const start = group.getBoundingClientRect().height;
      if (previous) {
        subnavMotions.delete(group);
        previous.motion.cancel();
      }
      const setSubnav = state => {
        group.classList.toggle('is-open', state);
        flyout.classList.toggle('dig-v21-subnav-open', state);
      };
      toggle.setAttribute('aria-expanded', String(opening));
      if (reducedMotion.matches || typeof group.animate !== 'function') {
        setSubnav(opening);
        group.removeAttribute('data-dirac-subnav-animating');
        return;
      }
      setSubnav(opening);
      const end = group.getBoundingClientRect().height;
      if (!opening) setSubnav(true);
      group.setAttribute('data-dirac-subnav-animating', '');
      const motion = group.animate([
        {height: start + 'px'}, {height: end + 'px'}
      ], {duration: 2000, easing: 'cubic-bezier(.22,.72,.2,1)', fill: 'both'});
      const record = {motion, opening};
      subnavMotions.set(group, record);
      motion.finished.then(() => {
        if (subnavMotions.get(group) !== record) return;
        subnavMotions.delete(group);
        setSubnav(opening);
        group.removeAttribute('data-dirac-subnav-animating');
        motion.cancel();
      }, () => {});
      return;
    }
    if (target.closest('.site-header .main-nav a')) {
      setOpen(false);
      return;
    }
    if (target.closest('[data-contact-open]')) {
      window.location.assign('./kontak.html');
    }
    const theme = target.closest('#dirac-pref-theme');
    if (theme) theme.setAttribute('aria-checked', String(document.documentElement.getAttribute('data-dirac-theme') === 'dark'));
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      menu.focus();
    }
  });
})();

/* Product-card disclosure motion: event-driven, finite, no timers or frame loops. */
(() => {
  'use strict';
  const catalog = document.querySelector('[data-catalog]');
  if (!catalog) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const active = new WeakMap();
  const numeric = value => Number.parseFloat(value) || 0;
  document.addEventListener('click', event => {
    if (event.defaultPrevented || !event.cancelable || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const target = event.target instanceof Element ? event.target : null;
    const summary = target?.closest('summary');
    const details = summary?.parentElement;
    if (!details?.matches('details[data-card-expander]') || !catalog.contains(details) ||
        reduced.matches || typeof details.animate !== 'function') return;
    if (target.closest('a,button,input,select,textarea')) return;
    event.preventDefault();
    const previous = active.get(details);
    const opening = previous ? !previous.opening : !details.open;
    const start = details.getBoundingClientRect().height;
    const content = details.querySelector('[data-card-description]');
    const startOpacity = content ? getComputedStyle(content).opacity : '1';
    if (previous) {
      active.delete(details);
      previous.height.cancel();
      previous.fade?.cancel();
    }
    details.open = true;
    const full = details.getBoundingClientRect().height;
    const box = getComputedStyle(details);
    const label = getComputedStyle(summary);
    const closed = summary.getBoundingClientRect().height + numeric(label.marginTop) +
      numeric(label.marginBottom) + numeric(box.paddingTop) + numeric(box.paddingBottom) +
      numeric(box.borderTopWidth) + numeric(box.borderBottomWidth);
    details.setAttribute('data-dirac-catalog-animating', opening ? 'opening' : 'closing');
    const height = details.animate([
      {height: start + 'px'}, {height: (opening ? full : closed) + 'px'}
    ], {duration: 2600, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both'});
    const fade = content ? content.animate([
      {opacity: previous ? startOpacity : (opening ? '0' : '1')},
      {opacity: opening ? '1' : '0'}
    ], {duration: 2600, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both'}) : null;
    const record = {height, fade, opening};
    active.set(details, record);
    height.finished.then(() => {
      if (active.get(details) !== record) return;
      active.delete(details);
      details.open = opening;
      details.removeAttribute('data-dirac-catalog-animating');
      height.cancel();
      fade?.cancel();
    }, () => {});
  });
})();

/* Missing catalog floating controls: event-driven like corporate pages; no loops or timers. */
(() => {
  'use strict';
  const host = document.querySelector('body[data-catalog]');
  if (!host) return;
  const contact = host.querySelector('[data-quick-contact]');
  const toggle = contact?.querySelector('[data-contact-toggle]');
  const panel = contact?.querySelector('[data-quick-contact-panel]');
  const close = contact?.querySelector('[data-contact-close]');
  if (contact && toggle && panel && close) {
    const setContactOpen = open => {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', () => setContactOpen(panel.hidden));
    close.addEventListener('click', () => { setContactOpen(false); toggle.focus(); });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !panel.hidden) { setContactOpen(false); toggle.focus(); }
    });
    document.addEventListener('click', event => {
      if (!panel.hidden && event.target instanceof Node && !contact.contains(event.target)) setContactOpen(false);
    });
  }
  const button = host.querySelector('.dirac-page-scroll');
  if (!button) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const language = document.getElementById('dirac-pref-language');
  let direction = 'down';
  const updateDirection = () => {
    const doc = document.scrollingElement || document.documentElement;
    const extent = Math.max(0, doc.scrollHeight - doc.clientHeight);
    const position = Math.max(0, window.scrollY, doc.scrollTop);
    button.hidden = extent <= 8;
    if (position <= 40) direction = 'down';
    else if (position >= extent - 40) direction = 'up';
    button.setAttribute('data-dirac-direction', direction);
    const lang = language?.value || document.documentElement.getAttribute('data-dirac-ui-lang') || 'id';
    const label = lang === 'en' ? (direction === 'up' ? 'Scroll to top' : 'Scroll to bottom')
      : lang === 'ms' ? (direction === 'up' ? 'Skrol ke atas halaman' : 'Skrol ke bawah halaman')
      : lang === 'fr' ? (direction === 'up' ? 'Remonter en haut de la page' : 'Descendre en bas de la page')
      : lang === 'es' ? (direction === 'up' ? 'Subir al inicio de la página' : 'Bajar al final de la página')
      : (direction === 'up' ? 'Gulir ke atas halaman' : 'Gulir ke bawah halaman');
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
  };
  button.addEventListener('click', () => {
    const doc = document.scrollingElement || document.documentElement;
    const destination = direction === 'up' ? 0 : Math.max(0, doc.scrollHeight - doc.clientHeight);
    const current = Math.max(0, window.scrollY, doc.scrollTop);
    const distance = Math.abs(destination - current);
    window.scrollTo({top: destination, behavior: reduced.matches || distance > Math.max(1200, innerHeight * 2) ? 'auto' : 'smooth'});
    updateDirection();
  });
  window.addEventListener('scroll', updateDirection, {passive:true});
  window.addEventListener('resize', updateDirection, {passive:true});
  window.addEventListener('load', updateDirection, {once:true});
  language?.addEventListener('change', updateDirection);
  updateDirection();
})();

}
(() => {
  'use strict';
  if(!document.querySelector('body[data-catalog]')&&!/(?:^|\/)(?:laboratorium|produk|sitemap|parfum-(?:designer|lokal|niche|timur-tengah))(?:\.html)?\/?$/i.test(location.pathname))return;
  const searchLanguages=['id','en','ms','fr','es'];
  const compact=value=>value.replace(/ /g,'');
  const searchableText=value=>String(value??'').replace(/[™℠®]/gu,'').normalize('NFKD').replace(/[\u0300-\u036f]/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').replace(/(\d)(ml|ul|mm|cm|mg|kg|g|l)\b/gu,'$1 $2').trim();
  // Bit-parallel optimal-string-alignment distance. All comparisons are bounded
  // by the caller's edit radius; adjacent letter swaps count as one operation.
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

  // Typographical matching never edits numbers. Short names cannot safely use ten edits.
  const typoRadius=query=>query.length<3?0:Math.min(10,Math.max(1,Math.floor(query.length/3)));
  const digitKey=value=>value.replace(/[^0-9]/g,'');
  function nearestLabels(query, lengths, edges, edge, oneEdit, maximum=10, eligible=()=>true) {
    const radius=Math.min(maximum,typoRadius(query));
    if(!radius)return [];
    const n=query.length,k=Math.floor((n-2)/2),digits=digitKey(query),candidates=new Set();
    const near=[n-1,n,n+1].flatMap(size=>k>0?[edges.get(edge(size,k,'a',query.slice(0,k))),edges.get(edge(size,k,'z',query.slice(-k)))]:[lengths.get(size)]);
    near.forEach(list=>list?.forEach(label=>candidates.add(label)));
    const first=Array.from(candidates).filter(label=>digitKey(label)===digits&&eligible(label)&&oneEdit(query,label));
    if(first.length)return first.map(label=>[label,1]);
    if(radius===1)return [];
    // A length bound and the digit signature exclude incompatible names before edit distance.
    const evaluate=titleDistance(query,radius);let best=radius,found=[];
    const digitLengths=lengths.get('byDigits');
    Array.from({length:2*radius+1},(_,i)=>n-radius+i).forEach(size=>(digitLengths?digitLengths.get(size+':'+digits):lengths.get(size))?.forEach(label=>{
      if(digitKey(label)!==digits||Math.abs(label.length-n)>best||!eligible(label))return;
      const score=evaluate(label);
      if(score>best||!score)return;
      if(score<best){best=score;found=[];}
      found.push([label,score]);
    }));
    return found;
  }

  function seriesRecord(record, series) {
    const key=series+record.id,names=new Set([compact(searchableText(key))]),body=new Set([key]);
    for(const code of searchLanguages){
      const item=record.locales?.[code];if(!item)continue;
      for(const title of [item.name,item.title])if(title)names.add(compact(searchableText(title)));
      for(const value of [item.name,item.title,item.summary,item.category,item.keywords,item.alt,...(item.facts||[]).flat(),...(item.description||[])])if(value)body.add(value);
    }
    return {key,names:Array.from(names),text:searchableText(Array.from(body).join(' '))};
  }

  function seriesTitleScorer(raw) {
    const query=compact(searchableText(raw));
    const digits=query.replace(/[^0-9]/g,'');
    if(!query||query.length>4096)return ()=>Infinity;
    const limit=typoRadius(query),evaluate=titleDistance(query,limit);
    return names=>{
      let best=Infinity;
      for(const name of names){
        if(Math.abs(name.length-query.length)>limit||name.replace(/[^0-9]/g,'')!==digits)continue;
        if(query===name)return 0;
        if(limit)best=Math.min(best,evaluate(name));
      }
      return best<=limit?best:Infinity;
    };
  }

  Object.defineProperty(globalThis,'DiracCatalogMatcher',{value:Object.freeze({titleDistance,seriesRecord,seriesTitleScorer,nearestLabels,typoRadius})});
})();

if (/(?:^|\/)(?:laboratorium|produk|sitemap|parfum-(?:designer|lokal|niche|timur-tengah))(?:\.html)?\/?$/i.test(location.pathname)) {
const perfumeBoutiques = {"niche":[7541,7542,7543,7544,7545,7546,7547,7548,7549,7550,7551,7552,7553,7554,7555,7556,7558,7898,7899,7901,7902,8231,8232,8233,8234,8236,8237,8238,8239,8240,8241,8242,8243,8244,8245,8246,8247,8248,8249,8250,8251,8252,8308,8328,8331,8867,8869,8871,8872,8875,8876,8877,8879,8880,8882,8883,8884,8885,8886,8888,8889,8891,8892,9005,9009,9010,9011,9012,9013,9014,9015,9016,9017,9018,9019,9023,9027,9029,9030,9031,9095,9096,9097,9098,9100,9103,9104,9105,9107,9108,9109,9110,9111,9114,9116,9117,9118,9119,9120,9121],"lokal":[7434,7435,7436,7437,7438,7439,7454,7455,7456,7457,7458,7459,7460,7461,7471,7526,7538,7559,7560,7561,7965,7966,7967,7969,7970,7971,7972,7973,7974,8075,8076,8077,8078,8095,8114,8118,8119,8133,8134,8135,8136,8137,8138,8139,8140,8181,8182,8230,8258,8293,8309,8339,8344,8955,8971,8972,8973,8974,8975,8976,8977,8991,9044,9123],"timur-tengah":[7429,7431,7433,7975,7977,7979,7981,7986,7988,7989,8180,8213,8748,8761,8763,8764,8765,8766,8767,8959,9162,9169]};
function nativeCatalogFile(key) {
  if (!/^[lp][1-9]\d{0,3}$/.test(key)) return '';
  const number = Number(key.slice(1));
  if (key[0] === 'l') return number <= 8831 ? 'laboratorium.html' : '';
  if (number > 9228) return '';
  for (const [slug, numbers] of Object.entries(perfumeBoutiques)) if (numbers.includes(number)) return 'parfum-' + slug + '.html';
  return 'parfum-designer.html';
}
function nativeCatalogPath(key, lang) {
  const file = nativeCatalogFile(key);
  if (!file) return '';
  return './' + file + '?produk=' + key + (['en','ms','fr','es'].includes(lang) ? '&lang=' + lang : '');
}
'use strict';
(() => {
const nouns = {
 "tutup": [
  "closure",
  "Lid",
  "Tudung",
  "Couvercle",
  "Tapa"
 ],
 "rak": [
  "support",
  "Rack",
  "Rak",
  "Portoir",
  "Gradilla"
 ],
 "dudukan": [
  "support",
  "Holder",
  "Pemegang",
  "Support",
  "Soporte"
 ],
 "wadah": [
  "contain",
  "Container",
  "Bekas",
  "Récipient",
  "Recipiente"
 ],
 "kotak": [
  "contain",
  "Box",
  "Kotak",
  "Boîte",
  "Caja"
 ],
 "tabung": [
  "contain",
  "Tube",
  "Tiub",
  "Tube",
  "Tubo"
 ],
 "adaptor": [
  "flow",
  "Adapter",
  "Penyesuai",
  "Adaptateur",
  "Adaptador"
 ],
 "labu": [
  "contain",
  "Flask",
  "Kelalang",
  "Ballon de laboratoire",
  "Matraz"
 ],
 "pelat": [
  "mechanic",
  "Plate",
  "Plat",
  "Plaque",
  "Placa"
 ],
 "baki": [
  "contain",
  "Tray",
  "Dulang",
  "Plateau",
  "Bandeja"
 ],
 "botol": [
  "contain",
  "Bottle",
  "Botol",
  "Flacon",
  "Frasco"
 ],
 "pipet": [
  "flow",
  "Pipette",
  "Pipet",
  "Pipette",
  "Pipeta"
 ],
 "pompa": [
  "flow",
  "Pump",
  "Pam",
  "Pompe",
  "Bomba"
 ],
 "filter": [
  "filter",
  "Filter",
  "Penuras",
  "Filtre",
  "Filtro"
 ],
 "selang": [
  "flow",
  "Hose",
  "Hos",
  "Tuyau souple",
  "Manguera"
 ],
 "batang": [
  "mechanic",
  "Rod",
  "Batang",
  "Tige",
  "Varilla"
 ],
 "pengaduk": [
  "mix",
  "Stirrer",
  "Pengacau",
  "Agitateur",
  "Agitador"
 ],
 "kabel": [
  "electric",
  "Cable",
  "Kabel",
  "Câble",
  "Cable"
 ],
 "troli": [
  "support",
  "Trolley",
  "Troli",
  "Chariot",
  "Carro"
 ],
 "kantong": [
  "contain",
  "Bag",
  "Beg",
  "Sachet",
  "Bolsa"
 ],
 "sambungan": [
  "flow",
  "Fitting",
  "Penyambung",
  "Raccord",
  "Racor"
 ],
 "dispenser": [
  "flow",
  "Dispenser",
  "Pendispens",
  "Distributeur",
  "Dispensador"
 ],
 "kartrid": [
  "general",
  "Cartridge",
  "Kartrij",
  "Cartouche",
  "Cartucho"
 ],
 "cawan": [
  "contain",
  "Dish",
  "Piring makmal",
  "Coupelle",
  "Cápsula"
 ],
 "unit": [
  "general",
  "Unit",
  "Unit",
  "Unité",
  "Unidad"
 ],
 "vial": [
  "contain",
  "Vial",
  "Vial",
  "Fiole",
  "Vial"
 ],
 "sumbat": [
  "closure",
  "Stopper",
  "Penyumbat",
  "Bouchon",
  "Tapón"
 ],
 "pita": [
  "surface",
  "Tape",
  "Pita",
  "Ruban",
  "Cinta"
 ],
 "cincin": [
  "mechanic",
  "Ring",
  "Gelang",
  "Anneau",
  "Anillo"
 ],
 "probe": [
  "meter",
  "Probe",
  "Prob",
  "Sonde",
  "Sonda"
 ],
 "rotor": [
  "mechanic",
  "Rotor",
  "Rotor",
  "Rotor",
  "Rotor"
 ],
 "penutup": [
  "closure",
  "Cover",
  "Penutup",
  "Capot",
  "Cubierta"
 ],
 "pengukur": [
  "meter",
  "Gauge",
  "Alat ukur",
  "Instrument de mesure",
  "Instrumento de medida"
 ],
 "klem": [
  "support",
  "Clamp",
  "Pengapit",
  "Pince de fixation",
  "Abrazadera"
 ],
 "katup": [
  "flow",
  "Valve",
  "Injap",
  "Vanne",
  "Válvula"
 ],
 "pipa": [
  "flow",
  "Pipe",
  "Paip",
  "Conduite",
  "Conducto"
 ],
 "ujung": [
  "general",
  "Tip",
  "Hujung",
  "Embout",
  "Punta"
 ],
 "sensor": [
  "meter",
  "Sensor",
  "Penderia",
  "Capteur",
  "Sensor"
 ],
 "alas": [
  "support",
  "Base",
  "Tapak",
  "Base",
  "Base"
 ],
 "penyangga": [
  "support",
  "Support",
  "Penyokong",
  "Support",
  "Soporte"
 ],
 "meja": [
  "support",
  "Table",
  "Meja",
  "Table",
  "Mesa"
 ],
 "bola": [
  "mechanic",
  "Ball",
  "Bebola",
  "Bille",
  "Bola"
 ],
 "pelindung": [
  "general",
  "Guard",
  "Pelindung",
  "Protection",
  "Protector"
 ],
 "kaca": [
  "general",
  "Glass component",
  "Komponen kaca",
  "Élément en verre",
  "Componente de vidrio"
 ],
 "kepala": [
  "general",
  "Head",
  "Kepala",
  "Tête",
  "Cabezal"
 ],
 "konektor": [
  "general",
  "Connector",
  "Penyambung",
  "Connecteur",
  "Conector"
 ],
 "kabinet": [
  "contain",
  "Cabinet",
  "Kabinet",
  "Armoire",
  "Armario"
 ],
 "bak": [
  "contain",
  "Basin",
  "Takung",
  "Bac",
  "Cubeta"
 ],
 "kondensor": [
  "thermal",
  "Condenser",
  "Pemeluwap",
  "Réfrigérant",
  "Condensador"
 ],
 "sisipan": [
  "general",
  "Insert",
  "Sisipan",
  "Insert",
  "Inserto"
 ],
 "blok": [
  "mechanic",
  "Block",
  "Blok",
  "Bloc",
  "Bloque"
 ],
 "segel": [
  "closure",
  "Seal",
  "Pengedap",
  "Joint",
  "Sello"
 ],
 "tangki": [
  "contain",
  "Tank",
  "Tangki",
  "Réservoir",
  "Depósito"
 ],
 "lemari": [
  "contain",
  "Cabinet",
  "Almari",
  "Armoire",
  "Armario"
 ],
 "modul": [
  "general",
  "Module",
  "Modul",
  "Module",
  "Módulo"
 ],
 "penjepit": [
  "tool",
  "Clamp",
  "Penyepit",
  "Pince",
  "Pinza"
 ],
 "ember": [
  "contain",
  "Bucket",
  "Baldi",
  "Seau",
  "Cubo"
 ],
 "corong": [
  "flow",
  "Funnel",
  "Corong",
  "Entonnoir",
  "Embudo"
 ],
 "manifold": [
  "flow",
  "Manifold",
  "Manifold",
  "Collecteur",
  "Colector"
 ],
 "lampu": [
  "electric",
  "Lamp",
  "Lampu",
  "Lampe",
  "Lámpara"
 ],
 "lembar": [
  "surface",
  "Sheet",
  "Kepingan",
  "Feuille",
  "Lámina"
 ],
 "lembaran": [
  "surface",
  "Sheet",
  "Kepingan",
  "Feuille",
  "Lámina"
 ],
 "pinset": [
  "tool",
  "Tweezers",
  "Penyepit halus",
  "Brucelles",
  "Pinzas de precisión"
 ],
 "gasket": [
  "closure",
  "Gasket",
  "Gasket",
  "Joint",
  "Junta"
 ],
 "paking": [
  "closure",
  "Gasket",
  "Gasket",
  "Joint",
  "Junta"
 ],
 "panel": [
  "general",
  "Panel",
  "Panel",
  "Panneau",
  "Panel"
 ],
 "papan": [
  "support",
  "Board",
  "Papan",
  "Panneau",
  "Tablero"
 ],
 "mikroskop": [
  "optic",
  "Microscope",
  "Mikroskop",
  "Microscope",
  "Microscopio"
 ],
 "klip": [
  "support",
  "Clip",
  "Klip",
  "Clip",
  "Clip"
 ],
 "gulungan": [
  "general",
  "Roll",
  "Gulungan",
  "Rouleau",
  "Rollo"
 ],
 "nosel": [
  "flow",
  "Nozzle",
  "Muncung",
  "Buse",
  "Boquilla"
 ],
 "sarung": [
  "wear",
  "Covering",
  "Sarung",
  "Enveloppe de protection",
  "Funda de protección"
 ],
 "kunci": [
  "tool",
  "Key or wrench",
  "Kunci",
  "Clé",
  "Llave"
 ],
 "pengendali": [
  "general",
  "Controller",
  "Pengawal",
  "Contrôleur",
  "Controlador"
 ],
 "pengontrol": [
  "general",
  "Controller",
  "Pengawal",
  "Contrôleur",
  "Controlador"
 ],
 "pengatur": [
  "general",
  "Controller",
  "Pengawal",
  "Contrôleur",
  "Controlador"
 ],
 "gelas": [
  "contain",
  "Laboratory glassware",
  "Peralatan kaca makmal",
  "Verrerie de laboratoire",
  "Material de vidrio"
 ],
 "sikat": [
  "tool",
  "Brush",
  "Berus",
  "Brosse",
  "Cepillo"
 ],
 "mesin": [
  "general",
  "Machine",
  "Mesin",
  "Machine",
  "Máquina"
 ],
 "silinder": [
  "general",
  "Cylinder",
  "Silinder",
  "Cylindre",
  "Cilindro"
 ],
 "kaset": [
  "contain",
  "Cassette",
  "Kaset",
  "Cassette",
  "Casete"
 ],
 "selubung": [
  "general",
  "Sleeve",
  "Sarung",
  "Gaine",
  "Funda"
 ],
 "selongsong": [
  "general",
  "Sleeve",
  "Sarung",
  "Gaine",
  "Funda"
 ],
 "ruang": [
  "contain",
  "Chamber",
  "Kebuk",
  "Chambre",
  "Cámara"
 ],
 "alu": [
  "tool",
  "Pestle",
  "Alu",
  "Pilon",
  "Pistilo"
 ],
 "pengocok": [
  "mix",
  "Shaker",
  "Penggoncang",
  "Agitateur",
  "Agitador"
 ],
 "keranjang": [
  "contain",
  "Basket",
  "Bakul",
  "Panier",
  "Cesta"
 ],
 "stoples": [
  "contain",
  "Jar",
  "Balang",
  "Bocal",
  "Tarro"
 ],
 "sendok": [
  "tool",
  "Spoon",
  "Sudu",
  "Cuillère",
  "Cuchara"
 ],
 "tas": [
  "contain",
  "Bag",
  "Beg",
  "Sac",
  "Bolsa"
 ],
 "cakram": [
  "mechanic",
  "Disc",
  "Cakera",
  "Disque",
  "Disco"
 ],
 "tudung": [
  "closure",
  "Hood",
  "Tudung",
  "Capot",
  "Cubierta"
 ],
 "braket": [
  "support",
  "Bracket",
  "Pendakap",
  "Équerre de fixation",
  "Soporte de fijación"
 ],
 "keran": [
  "flow",
  "Tap",
  "Pili",
  "Robinet",
  "Llave de paso"
 ],
 "meter": [
  "meter",
  "Meter",
  "Meter",
  "Appareil de mesure",
  "Medidor"
 ],
 "lup": [
  "optic",
  "Magnifier",
  "Kanta pembesar",
  "Loupe",
  "Lupa"
 ],
 "sekop": [
  "tool",
  "Scoop",
  "Pencedok",
  "Pelle de prélèvement",
  "Pala de muestreo"
 ],
 "rumah": [
  "general",
  "Housing",
  "Perumah",
  "Boîtier",
  "Carcasa"
 ],
 "penggiling": [
  "mix",
  "Grinder",
  "Pengisar",
  "Broyeur",
  "Molino"
 ],
 "pendingin": [
  "thermal",
  "Cooling device",
  "Alat penyejuk",
  "Dispositif de refroidissement",
  "Dispositivo de refrigeración"
 ],
 "elektrode": [
  "meter",
  "Electrode",
  "Elektrod",
  "Électrode",
  "Electrodo"
 ],
 "elektroda": [
  "meter",
  "Electrode",
  "Elektrod",
  "Électrode",
  "Electrodo"
 ],
 "rangka": [
  "support",
  "Frame",
  "Rangka",
  "Bâti",
  "Bastidor"
 ],
 "pemanas": [
  "thermal",
  "Heater",
  "Pemanas",
  "Élément chauffant",
  "Calentador"
 ],
 "penguji": [
  "meter",
  "Tester",
  "Penguji",
  "Appareil d’essai",
  "Equipo de ensayo"
 ],
 "catu": [
  "electric",
  "Power supply",
  "Bekalan kuasa",
  "Alimentation électrique",
  "Fuente de alimentación"
 ],
 "pemotong": [
  "tool",
  "Cutter",
  "Pemotong",
  "Outil de coupe",
  "Herramienta de corte"
 ],
 "pengambil": [
  "tool",
  "Sampler",
  "Pensampel",
  "Outil de prélèvement",
  "Muestreador"
 ],
 "buret": [
  "flow",
  "Burette",
  "Buret",
  "Burette",
  "Bureta"
 ],
 "kapiler": [
  "flow",
  "Capillary",
  "Kapilari",
  "Capillaire",
  "Capilar"
 ],
 "platform": [
  "support",
  "Platform",
  "Pelantar",
  "Plateforme",
  "Plataforma"
 ],
 "film": [
  "surface",
  "Film",
  "Filem",
  "Film",
  "Película"
 ],
 "poros": [
  "mechanic",
  "Shaft",
  "Aci",
  "Arbre",
  "Eje"
 ],
 "mangkuk": [
  "contain",
  "Bowl",
  "Mangkuk",
  "Bol",
  "Cuenco"
 ],
 "bilah": [
  "mechanic",
  "Blade",
  "Bilah",
  "Lame",
  "Hoja"
 ],
 "inkubator": [
  "thermal",
  "Incubator",
  "Inkubator",
  "Incubateur",
  "Incubadora"
 ],
 "sel": [
  "general",
  "Cell",
  "Sel",
  "Cellule",
  "Celda"
 ],
 "saringan": [
  "filter",
  "Filter",
  "Penapis",
  "Filtre",
  "Filtro"
 ],
 "penyaring": [
  "filter",
  "Filter",
  "Penapis",
  "Filtre",
  "Filtro"
 ],
 "roda": [
  "mechanic",
  "Wheel",
  "Roda",
  "Roue",
  "Rueda"
 ],
 "pengering": [
  "thermal",
  "Dryer",
  "Pengering",
  "Dispositif de séchage",
  "Secador"
 ],
 "ayakan": [
  "filter",
  "Sieve",
  "Ayak",
  "Tamis",
  "Tamiz"
 ],
 "membran": [
  "general",
  "Membrane",
  "Membran",
  "Membrane",
  "Membrana"
 ],
 "gayung": [
  "contain",
  "Dipper",
  "Pencedok",
  "Louche",
  "Cucharón"
 ],
 "kolom": [
  "general",
  "Column",
  "Turus",
  "Colonne",
  "Columna"
 ],
 "badan": [
  "general",
  "Body",
  "Badan",
  "Corps",
  "Cuerpo"
 ],
 "jas": [
  "wear",
  "Coat",
  "Kot",
  "Blouse",
  "Bata"
 ],
 "rakitan": [
  "general",
  "Assembly",
  "Pemasangan",
  "Ensemble",
  "Conjunto"
 ],
 "kain": [
  "surface",
  "Fabric",
  "Kain",
  "Tissu",
  "Tejido"
 ],
 "jaring": [
  "surface",
  "Mesh",
  "Jejaring",
  "Filet",
  "Malla"
 ],
 "sakelar": [
  "electric",
  "Switch",
  "Suis",
  "Interrupteur",
  "Interruptor"
 ],
 "kuvet": [
  "optic",
  "Cuvette",
  "Kuvet",
  "Cuve optique",
  "Cubeta óptica"
 ],
 "kaki": [
  "support",
  "Foot or leg",
  "Kaki",
  "Pied",
  "Pie"
 ],
 "statif": [
  "support",
  "Laboratory stand",
  "Kaki retort",
  "Statif",
  "Soporte de laboratorio"
 ],
 "mikropipet": [
  "flow",
  "Micropipette",
  "Mikropipet",
  "Micropipette",
  "Micropipeta"
 ],
 "jeriken": [
  "contain",
  "Jerrycan",
  "Jerikan",
  "Bidon",
  "Bidón"
 ],
 "penganalisis": [
  "meter",
  "Analyzer",
  "Penganalisis",
  "Analyseur",
  "Analizador"
 ],
 "ambalan": [
  "support",
  "Shelf",
  "Para",
  "Étagère",
  "Estante"
 ],
 "sepatu": [
  "wear",
  "Footwear",
  "Kasut",
  "Chaussures",
  "Calzado"
 ],
 "monitor": [
  "meter",
  "Monitor",
  "Pemantau",
  "Moniteur",
  "Monitor"
 ],
 "bantalan": [
  "mechanic",
  "Pad or bearing",
  "Pelapik atau galas",
  "Élément d’appui",
  "Elemento de apoyo"
 ],
 "pengikis": [
  "tool",
  "Scraper",
  "Pengikis",
  "Grattoir",
  "Rascador"
 ],
 "kertas": [
  "surface",
  "Paper",
  "Kertas",
  "Papier",
  "Papel"
 ],
 "kaleng": [
  "contain",
  "Can",
  "Tin",
  "Boîte",
  "Lata"
 ],
 "pegangan": [
  "mechanic",
  "Handle",
  "Pemegang",
  "Poignée",
  "Mango"
 ],
 "gagang": [
  "mechanic",
  "Handle",
  "Pemegang",
  "Poignée",
  "Mango"
 ],
 "pengisi": [
  "flow",
  "Filler",
  "Pengisi",
  "Dispositif de remplissage",
  "Dispositivo de llenado"
 ],
 "celemek": [
  "wear",
  "Apron",
  "Apron",
  "Tablier",
  "Delantal"
 ],
 "lengan": [
  "mechanic",
  "Arm",
  "Lengan",
  "Bras",
  "Brazo"
 ],
 "perangkap": [
  "general",
  "Trap",
  "Perangkap",
  "Piège",
  "Trampa"
 ],
 "rel": [
  "support",
  "Rail",
  "Rel",
  "Rail",
  "Carril"
 ],
 "tali": [
  "general",
  "Cord",
  "Tali",
  "Cordon",
  "Cordón"
 ],
 "reservoir": [
  "contain",
  "Reservoir",
  "Takungan",
  "Réservoir",
  "Depósito"
 ],
 "elemen": [
  "general",
  "Element",
  "Elemen",
  "Élément",
  "Elemento"
 ],
 "sekrup": [
  "mechanic",
  "Screw",
  "Skru",
  "Vis",
  "Tornillo"
 ],
 "baju": [
  "wear",
  "Garment",
  "Pakaian",
  "Vêtement",
  "Prenda"
 ],
 "pembuka": [
  "tool",
  "Opener",
  "Pembuka",
  "Outil d’ouverture",
  "Herramienta de apertura"
 ],
 "bejana": [
  "contain",
  "Vessel",
  "Bejana",
  "Récipient",
  "Recipiente"
 ],
 "oven": [
  "thermal",
  "Oven",
  "Ketuhar",
  "Étuve",
  "Estufa de laboratorio"
 ],
 "pencuci": [
  "general",
  "Washer",
  "Pencuci",
  "Dispositif de lavage",
  "Dispositivo de lavado"
 ],
 "dongkrak": [
  "support",
  "Jack",
  "Bicu",
  "Cric",
  "Gato elevador"
 ],
 "rol": [
  "mechanic",
  "Roller",
  "Penggelek",
  "Rouleau",
  "Rodillo"
 ],
 "bingkai": [
  "support",
  "Frame",
  "Bingkai",
  "Cadre",
  "Marco"
 ],
 "paket": [
  "general",
  "Set",
  "Set",
  "Ensemble",
  "Juego"
 ],
 "koper": [
  "contain",
  "Case",
  "Beg peralatan",
  "Mallette",
  "Maletín"
 ],
 "magnet": [
  "mechanic",
  "Magnet",
  "Magnet",
  "Aimant",
  "Imán"
 ],
 "penahan": [
  "support",
  "Retainer",
  "Penahan",
  "Dispositif de retenue",
  "Retenedor"
 ],
 "strip": [
  "surface",
  "Strip",
  "Jalur",
  "Bande",
  "Tira"
 ],
 "soket": [
  "general",
  "Socket",
  "Soket",
  "Douille",
  "Receptáculo"
 ],
 "spatula": [
  "tool",
  "Spatula",
  "Spatula",
  "Spatule",
  "Espátula"
 ],
 "spuit": [
  "flow",
  "Syringe",
  "Picagari",
  "Seringue",
  "Jeringa"
 ],
 "pena": [
  "general",
  "Pen",
  "Pen",
  "Stylo",
  "Bolígrafo"
 ],
 "penangas": [
  "thermal",
  "Bath",
  "Mandian",
  "Bain",
  "Baño"
 ],
 "impeler": [
  "mix",
  "Impeller",
  "Pendesak",
  "Turbine",
  "Impulsor"
 ],
 "penggerak": [
  "mechanic",
  "Drive",
  "Pemacu",
  "Entraînement",
  "Accionamiento"
 ],
 "motor": [
  "mechanic",
  "Drive",
  "Pemacu",
  "Entraînement",
  "Accionamiento"
 ],
 "mixer": [
  "mix",
  "Mixer",
  "Pengadun",
  "Mélangeur",
  "Mezclador"
 ],
 "kontainer": [
  "contain",
  "Container",
  "Bekas",
  "Conteneur",
  "Contenedor"
 ],
 "penerima": [
  "general",
  "Receiver",
  "Penerima",
  "Récepteur",
  "Receptor"
 ],
 "sabuk": [
  "mechanic",
  "Belt",
  "Tali sawat",
  "Courroie",
  "Correa"
 ],
 "penetes": [
  "flow",
  "Dropper",
  "Penitis",
  "Compte-gouttes",
  "Cuentagotas"
 ],
 "fotometer": [
  "meter",
  "Photometer",
  "Fotometer",
  "Photomètre",
  "Fotómetro"
 ],
 "sterilisator": [
  "general",
  "Sterilizer",
  "Pensteril",
  "Stérilisateur",
  "Esterilizador"
 ],
 "lensa": [
  "optic",
  "Lens",
  "Kanta",
  "Lentille",
  "Lente"
 ],
 "regulator": [
  "general",
  "Regulator",
  "Pengawal selia",
  "Régulateur",
  "Regulador"
 ],
 "pemberat": [
  "mechanic",
  "Weight",
  "Pemberat",
  "Poids",
  "Pesa"
 ],
 "aspirator": [
  "flow",
  "Aspirator",
  "Aspirator",
  "Aspirateur",
  "Aspirador"
 ],
 "tisu": [
  "surface",
  "Wipe",
  "Tisu",
  "Lingette",
  "Toallita"
 ],
 "kerucut": [
  "general",
  "Cone",
  "Kon",
  "Cône",
  "Cono"
 ],
 "tempat": [
  "contain",
  "Holder or receptacle",
  "Bekas atau tempat letak",
  "Support ou récipient",
  "Soporte o recipiente"
 ],
 "kopling": [
  "mechanic",
  "Coupling",
  "Gandingan",
  "Accouplement",
  "Acoplamiento"
 ],
 "perangkat": [
  "general",
  "Device",
  "Peranti",
  "Dispositif",
  "Dispositivo"
 ],
 "stasiun": [
  "general",
  "Station",
  "Stesen",
  "Station",
  "Estación"
 ],
 "baterai": [
  "electric",
  "Battery",
  "Bateri",
  "Batterie",
  "Batería"
 ],
 "krus": [
  "contain",
  "Crucible",
  "Krusibel",
  "Creuset",
  "Crisol"
 ],
 "tiang": [
  "support",
  "Post",
  "Tiang",
  "Montant",
  "Columna de soporte"
 ],
 "ekstraktor": [
  "general",
  "Extractor",
  "Pengekstrak",
  "Extracteur",
  "Extractor"
 ],
 "ampul": [
  "contain",
  "Ampoule",
  "Ampul",
  "Ampoule",
  "Ampolla"
 ]
};
const specifics = {
 "kotak penyimpanan": [
  "contain",
  "Storage box",
  "Kotak penyimpanan",
  "Boîte de rangement",
  "Caja de almacenamiento"
 ],
 "kantong sampel": [
  "contain",
  "Sample bag",
  "Beg sampel",
  "Sachet de prélèvement",
  "Bolsa para muestras"
 ],
 "ujung pipet": [
  "flow",
  "Pipette tip",
  "Tip pipet",
  "Embout de pipette",
  "Punta de pipeta"
 ],
 "pengaduk magnetik": [
  "mix",
  "Magnetic stirrer",
  "Pengacau magnet",
  "Agitateur magnétique",
  "Agitador magnético"
 ],
 "labu kaca": [
  "contain",
  "Glass flask",
  "Kelalang kaca",
  "Ballon en verre",
  "Matraz de vidrio"
 ],
 "kartrid filter": [
  "filter",
  "Filter cartridge",
  "Kartrij penuras",
  "Cartouche filtrante",
  "Cartucho filtrante"
 ],
 "tutup wadah": [
  "closure",
  "Container lid",
  "Penutup bekas",
  "Couvercle de récipient",
  "Tapa de recipiente"
 ],
 "tutup botol": [
  "closure",
  "Bottle cap",
  "Penutup botol",
  "Bouchon de flacon",
  "Tapón de frasco"
 ],
 "pipet tetes": [
  "flow",
  "Dropping pipette",
  "Pipet penitis",
  "Pipette compte-gouttes",
  "Pipeta cuentagotas"
 ],
 "blok pemanas": [
  "thermal",
  "Heating block",
  "Blok pemanas",
  "Bloc chauffant",
  "Bloque calefactor"
 ],
 "tabung kaca": [
  "contain",
  "Glass tube",
  "Tiub kaca",
  "Tube en verre",
  "Tubo de vidrio"
 ],
 "kondensor kaca": [
  "thermal",
  "Glass condenser",
  "Pemeluwap kaca",
  "Réfrigérant en verre",
  "Condensador de vidrio"
 ],
 "dudukan tabung": [
  "support",
  "Tube holder",
  "Pemegang tiub",
  "Support de tube",
  "Soporte para tubos"
 ],
 "wadah sampel": [
  "contain",
  "Sample container",
  "Bekas sampel",
  "Récipient à échantillon",
  "Recipiente para muestras"
 ],
 "rak ujung pipet": [
  "support",
  "Pipette tip rack",
  "Rak tip pipet",
  "Portoir pour embouts de pipette",
  "Gradilla para puntas de pipeta"
 ],
 "sensor suhu": [
  "meter",
  "Temperature sensor",
  "Penderia suhu",
  "Capteur de température",
  "Sensor de temperatura"
 ],
 "vial kaca": [
  "contain",
  "Glass vial",
  "Vial kaca",
  "Flacon en verre",
  "Vial de vidrio"
 ],
 "botol kaca": [
  "contain",
  "Glass bottle",
  "Botol kaca",
  "Bouteille en verre",
  "Botella de vidrio"
 ],
 "cincin segel": [
  "closure",
  "Sealing ring",
  "Gelang pengedap",
  "Joint annulaire",
  "Anillo de sellado"
 ],
 "kotak pendingin": [
  "thermal",
  "Cool box",
  "Kotak penyejuk",
  "Glacière",
  "Nevera portátil"
 ],
 "bak cuci": [
  "contain",
  "Sink",
  "Sinki",
  "Évier",
  "Fregadero"
 ],
 "sendok sampel": [
  "tool",
  "Sampling spoon",
  "Sudu pengambilan sampel",
  "Cuillère de prélèvement",
  "Cuchara de muestreo"
 ],
 "sekop sampel": [
  "tool",
  "Sampling scoop",
  "Pencedok sampel",
  "Pelle de prélèvement",
  "Pala de muestreo"
 ],
 "konektor selang": [
  "flow",
  "Hose connector",
  "Penyambung hos",
  "Raccord pour tuyau souple",
  "Conector de manguera"
 ],
 "sambungan selang": [
  "flow",
  "Hose fitting",
  "Penyambung hos",
  "Raccord pour tuyau souple",
  "Racor para manguera"
 ],
 "adaptor daya": [
  "electric",
  "Power adapter",
  "Penyesuai kuasa",
  "Adaptateur d’alimentation",
  "Adaptador de alimentación"
 ],
 "tutup kotak": [
  "closure",
  "Box lid",
  "Penutup kotak",
  "Couvercle de boîte",
  "Tapa de caja"
 ],
 "rotor sentrifus": [
  "mechanic",
  "Centrifuge rotor",
  "Rotor empar",
  "Rotor de centrifugeuse",
  "Rotor de centrífuga"
 ],
 "poros pengaduk": [
  "mix",
  "Stirrer shaft",
  "Aci pengacau",
  "Arbre d’agitateur",
  "Eje de agitación"
 ],
 "rak kawat": [
  "support",
  "Wire rack",
  "Rak dawai",
  "Support en fil métallique",
  "Rejilla de alambre"
 ],
 "rak mikrotabung": [
  "support",
  "Microtube rack",
  "Rak mikrotiub",
  "Portoir pour microtubes",
  "Gradilla para microtubos"
 ],
 "kabel daya": [
  "electric",
  "Power cable",
  "Kabel kuasa",
  "Câble d’alimentation",
  "Cable de alimentación"
 ],
 "baki pewarnaan": [
  "contain",
  "Staining tray",
  "Dulang pewarnaan",
  "Bac de coloration",
  "Cubeta de tinción"
 ],
 "unit filtrasi": [
  "filter",
  "Filtration unit",
  "Unit penurasan",
  "Unité de filtration",
  "Unidad de filtración"
 ],
 "kotak ujung pipet": [
  "contain",
  "Pipette tip box",
  "Kotak tip pipet",
  "Boîte à embouts de pipette",
  "Caja para puntas de pipeta"
 ],
 "kotak angkut": [
  "contain",
  "Transport box",
  "Kotak pengangkutan",
  "Boîte de transport",
  "Caja de transporte"
 ],
 "lampu uv": [
  "optic",
  "UV lamp",
  "Lampu UV",
  "Lampe UV",
  "Lámpara UV"
 ],
 "rumah filter": [
  "filter",
  "Filter housing",
  "Perumah penuras",
  "Corps de filtre",
  "Carcasa de filtro"
 ],
 "troli rak": [
  "support",
  "Shelving trolley",
  "Troli berpara",
  "Chariot à étagères",
  "Carro con estantes"
 ],
 "rak pipet": [
  "support",
  "Pipette rack",
  "Rak pipet",
  "Portoir pour pipettes",
  "Soporte para pipetas"
 ],
 "selang pompa": [
  "flow",
  "Pump tubing",
  "Tiub pam",
  "Tuyau de pompe",
  "Tubo de bomba"
 ],
 "sambungan kaca": [
  "flow",
  "Glass joint",
  "Sambungan kaca",
  "Raccord en verre",
  "Unión de vidrio"
 ],
 "cakram filter": [
  "filter",
  "Filter disc",
  "Cakera penuras",
  "Disque filtrant",
  "Disco filtrante"
 ],
 "troli platform": [
  "support",
  "Platform trolley",
  "Troli platform",
  "Chariot à plateau",
  "Carro de plataforma"
 ],
 "labu schlenk": [
  "contain",
  "Schlenk flask",
  "Kelalang Schlenk",
  "Ballon de Schlenk",
  "Matraz de Schlenk"
 ],
 "pengisi pipet": [
  "flow",
  "Pipette filler",
  "Pengisi pipet",
  "Propipette",
  "Auxiliar de pipeteo"
 ],
 "pinset presisi": [
  "tool",
  "Precision tweezers",
  "Penyepit jitu",
  "Pince de précision",
  "Pinzas de precisión"
 ],
 "wadah vakum": [
  "contain",
  "Vacuum vessel",
  "Bekas vakum",
  "Enceinte à vide",
  "Recipiente de vacío"
 ],
 "sikat pembersih": [
  "tool",
  "Cleaning brush",
  "Berus pembersih",
  "Brosse de nettoyage",
  "Cepillo de limpieza"
 ],
 "dudukan filter": [
  "filter",
  "Filter holder",
  "Pemegang penuras",
  "Porte-filtre",
  "Portafiltros"
 ],
 "modul sensor": [
  "meter",
  "Sensor module",
  "Modul penderia",
  "Module de capteur",
  "Módulo sensor"
 ],
 "gayung sampel": [
  "tool",
  "Sampling dipper",
  "Pencedok sampel",
  "Louche de prélèvement",
  "Cazo de muestreo"
 ],
 "elemen pemanas": [
  "thermal",
  "Heating element",
  "Elemen pemanas",
  "Élément chauffant",
  "Elemento calefactor"
 ],
 "dudukan pipet": [
  "support",
  "Pipette holder",
  "Pemegang pipet",
  "Support de pipette",
  "Soporte para pipetas"
 ],
 "tas angkut": [
  "contain",
  "Carrying bag",
  "Beg pembawa",
  "Sac de transport",
  "Bolsa de transporte"
 ],
 "kantong limbah": [
  "contain",
  "Waste bag",
  "Beg sisa",
  "Sac à déchets",
  "Bolsa para residuos"
 ],
 "jas laboratorium": [
  "wear",
  "Laboratory coat",
  "Kot makmal",
  "Blouse de laboratoire",
  "Bata de laboratorio"
 ],
 "wadah penyimpanan": [
  "contain",
  "Storage container",
  "Bekas penyimpanan",
  "Récipient de stockage",
  "Recipiente de almacenamiento"
 ],
 "ember laboratorium": [
  "contain",
  "Laboratory bucket",
  "Baldi makmal",
  "Seau de laboratoire",
  "Cubo de laboratorio"
 ],
 "tabung mikro": [
  "contain",
  "Microtube",
  "Mikrotiub",
  "Microtube",
  "Microtubo"
 ],
 "probe ph": [
  "meter",
  "pH probe",
  "Prob pH",
  "Sonde de pH",
  "Sonda de pH"
 ],
 "adaptor kaca": [
  "flow",
  "Glass adapter",
  "Penyesuai kaca",
  "Adaptateur en verre",
  "Adaptador de vidrio"
 ],
 "ampul kaca": [
  "contain",
  "Glass ampoule",
  "Ampul kaca",
  "Ampoule en verre",
  "Ampolla de vidrio"
 ],
 "pengocok vorteks": [
  "mix",
  "Vortex mixer",
  "Pengadun vorteks",
  "Agitateur vortex",
  "Agitador vórtex"
 ],
 "kapiler kaca": [
  "flow",
  "Glass capillary",
  "Kapilari kaca",
  "Capillaire en verre",
  "Capilar de vidrio"
 ],
 "wadah dewar": [
  "thermal",
  "Dewar vessel",
  "Bekas Dewar",
  "Vase de Dewar",
  "Vaso Dewar"
 ],
 "rak pengering": [
  "support",
  "Drying rack",
  "Rak pengering",
  "Égouttoir de séchage",
  "Gradilla de secado"
 ],
 "dudukan mikroskop": [
  "support",
  "Microscope stand",
  "Penyangga mikroskop",
  "Support de microscope",
  "Soporte para microscopio"
 ],
 "tutup krus": [
  "closure",
  "Crucible lid",
  "Penutup mangkuk pijar",
  "Couvercle de creuset",
  "Tapa de crisol"
 ],
 "membran filter": [
  "filter",
  "Filter membrane",
  "Membran penuras",
  "Membrane filtrante",
  "Membrana filtrante"
 ],
 "dudukan corong": [
  "support",
  "Funnel holder",
  "Pemegang corong",
  "Support pour entonnoir",
  "Soporte para embudo"
 ],
 "sel konduktivitas": [
  "meter",
  "Conductivity cell",
  "Sel kekonduksian",
  "Cellule de conductivité",
  "Celda de conductividad"
 ],
 "labu kultur": [
  "contain",
  "Culture flask",
  "Kelalang kultur",
  "Flacon de culture",
  "Matraz de cultivo"
 ],
 "tutup silikon": [
  "closure",
  "Silicone cap",
  "Penutup silikon",
  "Bouchon en silicone",
  "Tapón de silicona"
 ],
 "sambungan pipa": [
  "flow",
  "Pipe joint",
  "Sambungan paip",
  "Raccord de tuyauterie",
  "Unión de tubería"
 ],
 "botol semprot": [
  "contain",
  "Spray bottle",
  "Botol semburan",
  "Flacon pulvérisateur",
  "Frasco pulverizador"
 ],
 "segel vakum": [
  "closure",
  "Vacuum seal",
  "Pengedap vakum",
  "Joint d’étanchéité pour vide",
  "Junta de vacío"
 ],
 "pipet volumetrik": [
  "flow",
  "Volumetric pipette",
  "Pipet volumetrik",
  "Pipette jaugée",
  "Pipeta aforada"
 ],
 "stoples kaca": [
  "contain",
  "Glass jar",
  "Balang kaca",
  "Bocal en verre",
  "Tarro de vidrio"
 ],
 "selang spiral": [
  "flow",
  "Spiral hose",
  "Hos berlingkar",
  "Tuyau spiralé",
  "Manguera en espiral"
 ],
 "corong kaca": [
  "flow",
  "Glass funnel",
  "Corong kaca",
  "Entonnoir en verre",
  "Embudo de vidrio"
 ],
 "kolom distilasi": [
  "flow",
  "Distillation column",
  "Turus penyulingan",
  "Colonne de distillation",
  "Columna de destilación"
 ],
 "penggerak pompa": [
  "mechanic",
  "Pump drive",
  "Pemacu pam",
  "Entraînement de pompe",
  "Accionamiento de bomba"
 ],
 "pengocok orbital": [
  "mix",
  "Orbital shaker",
  "Penggoncang orbit",
  "Agitateur orbital",
  "Agitador orbital"
 ],
 "filter optik": [
  "optic",
  "Optical filter",
  "Penuras optik",
  "Filtre optique",
  "Filtro óptico"
 ],
 "pencuci pipet": [
  "tool",
  "Pipette washer",
  "Pencuci pipet",
  "Lave-pipettes",
  "Lavapipetas"
 ],
 "pemancar tekanan": [
  "meter",
  "Pressure transmitter",
  "Pemancar tekanan",
  "Transmetteur de pression",
  "Transmisor de presión"
 ],
 "silinder ukur": [
  "meter",
  "Graduated cylinder",
  "Silinder penyukat",
  "Éprouvette graduée",
  "Probeta graduada"
 ],
 "wadah timbang": [
  "contain",
  "Weighing container",
  "Bekas penimbangan",
  "Récipient de pesée",
  "Recipiente para pesaje"
 ],
 "kolom kromatografi": [
  "flow",
  "Chromatography column",
  "Turus kromatografi",
  "Colonne de chromatographie",
  "Columna cromatográfica"
 ],
 "pengering vakum": [
  "thermal",
  "Vacuum dryer",
  "Pengering vakum",
  "Sécheur sous vide",
  "Secador al vacío"
 ],
 "pengukur aliran": [
  "meter",
  "Flow meter",
  "Meter aliran",
  "Débitmètre",
  "Caudalímetro"
 ],
 "kepala pompa": [
  "flow",
  "Pump head",
  "Kepala pam",
  "Tête de pompe",
  "Cabezal de bomba"
 ],
 "pengikis sel": [
  "tool",
  "Cell scraper",
  "Pengikis sel",
  "Grattoir à cellules",
  "Raspador celular"
 ],
 "buret kaca": [
  "flow",
  "Glass burette",
  "Buret kaca",
  "Burette en verre",
  "Bureta de vidrio"
 ],
 "tutup desikator": [
  "closure",
  "Desiccator lid",
  "Penutup desikator",
  "Couvercle de dessiccateur",
  "Tapa de desecador"
 ],
 "elektroda ph": [
  "meter",
  "pH electrode",
  "Elektrod pH",
  "Électrode de pH",
  "Electrodo de pH"
 ],
 "pengatur waktu": [
  "meter",
  "Timer",
  "Pemasa",
  "Minuterie",
  "Temporizador"
 ],
 "kuvet kuarsa": [
  "optic",
  "Quartz cuvette",
  "Kuvet kuarza",
  "Cuve en quartz",
  "Cubeta de cuarzo"
 ],
 "kotak limbah": [
  "contain",
  "Waste box",
  "Kotak sisa",
  "Boîte à déchets",
  "Caja para residuos"
 ],
 "wadah reaksi": [
  "contain",
  "Reaction vessel",
  "Bekas tindak balas",
  "Récipient de réaction",
  "Recipiente de reacción"
 ],
 "rak tabung sentrifus": [
  "support",
  "Centrifuge tube rack",
  "Rak tiub empar",
  "Portoir pour tubes à centrifuger",
  "Gradilla para tubos de centrífuga"
 ],
 "catu daya elektroforesis": [
  "electric",
  "Electrophoresis power supply",
  "Bekalan kuasa elektroforesis",
  "Générateur pour électrophorèse",
  "Fuente de alimentación para electroforesis"
 ],
 "unit filtrasi vakum": [
  "filter",
  "Vacuum filtration unit",
  "Unit penurasan vakum",
  "Unité de filtration sous vide",
  "Unidad de filtración al vacío"
 ],
 "pompa vakum manual": [
  "flow",
  "Hand-operated vacuum pump",
  "Pam vakum tangan",
  "Pompe à vide manuelle",
  "Bomba de vacío manual"
 ],
 "selang pompa peristaltik": [
  "flow",
  "Peristaltic pump tubing",
  "Tiub pam peristaltik",
  "Tuyau de pompe péristaltique",
  "Tubo para bomba peristáltica"
 ],
 "kertas saring kualitatif": [
  "filter",
  "Qualitative filter paper",
  "Kertas turas kualitatif",
  "Papier filtre qualitatif",
  "Papel de filtro cualitativo"
 ],
 "sarung tangan kriogenik": [
  "wear",
  "Cryogenic gloves",
  "Sarung tangan kriogenik",
  "Gants cryogéniques",
  "Guantes criogénicos"
 ],
 "sarung tangan tahan sayat": [
  "wear",
  "Cut-resistant gloves",
  "Sarung tangan tahan potong",
  "Gants résistants aux coupures",
  "Guantes resistentes a los cortes"
 ],
 "sarung tangan tahan dingin": [
  "wear",
  "Cold-resistant gloves",
  "Sarung tangan tahan sejuk",
  "Gants de protection contre le froid",
  "Guantes de protección contra el frío"
 ],
 "lensa objektif": [
  "optic",
  "Objective lens",
  "Kanta objektif",
  "Objectif optique",
  "Lente objetivo"
 ],
 "meja aliran laminar": [
  "general",
  "Laminar flow bench",
  "Meja aliran lamina",
  "Poste à flux laminaire",
  "Cabina de flujo laminar"
 ],
 "ruang uji iklim": [
  "general",
  "Climatic test chamber",
  "Kebuk ujian iklim",
  "Enceinte d’essais climatiques",
  "Cámara de ensayos climáticos"
 ],
 "penguji titik leleh": [
  "meter",
  "Melting point tester",
  "Alat uji takat lebur",
  "Appareil de mesure du point de fusion",
  "Aparato de punto de fusión"
 ],
 "kolom distilasi vigreux": [
  "flow",
  "Vigreux distillation column",
  "Turus penyulingan Vigreux",
  "Colonne à distiller de Vigreux",
  "Columna de destilación Vigreux"
 ],
 "filter serat kaca": [
  "filter",
  "Glass fibre filter",
  "Penuras gentian kaca",
  "Filtre en fibres de verre",
  "Filtro de fibra de vidrio"
 ],
 "batang pengaduk magnetik": [
  "mix",
  "Magnetic stir bar",
  "Bar pengacau magnet",
  "Barreau agitateur magnétique",
  "Barra de agitación magnética"
 ],
 "bola pengisap pipet": [
  "flow",
  "Pipette bulb",
  "Bebuli penyedut pipet",
  "Poire à pipeter",
  "Pera para pipeta"
 ],
 "tabung sampel nmr": [
  "contain",
  "NMR sample tube",
  "Tiub sampel NMR",
  "Tube à échantillon pour RMN",
  "Tubo de muestras para RMN"
 ],
 "klem buret ganda": [
  "support",
  "Double burette clamp",
  "Pengapit buret berganda",
  "Pince double pour burettes",
  "Pinza doble para buretas"
 ],
 "kartrid pemurni air": [
  "filter",
  "Water purification cartridge",
  "Kartrij penulen air",
  "Cartouche de purification d’eau",
  "Cartucho de purificación de agua"
 ],
 "kertas saring silinder": [
  "filter",
  "Cylindrical filter paper",
  "Kertas turas silinder",
  "Papier filtre cylindrique",
  "Papel de filtro cilíndrico"
 ],
 "sarung tangan": [
  "wear",
  "Gloves",
  "Sarung tangan",
  "Gants",
  "Guantes"
 ],
 "gelas ukur": [
  "meter",
  "Graduated cylinder",
  "Silinder penyukat",
  "Éprouvette graduée",
  "Probeta graduada"
 ],
 "labu ukur": [
  "meter",
  "Volumetric flask",
  "Kelalang volumetrik",
  "Fiole jaugée",
  "Matraz aforado"
 ],
 "labu erlenmeyer": [
  "contain",
  "Erlenmeyer flask",
  "Kelalang Erlenmeyer",
  "Fiole Erlenmeyer",
  "Matraz Erlenmeyer"
 ],
 "cawan petri": [
  "contain",
  "Petri dish",
  "Piring Petri",
  "Boîte de Petri",
  "Placa de Petri"
 ],
 "batang pengaduk": [
  "mix",
  "Stirring rod",
  "Batang pengacau",
  "Baguette d’agitation",
  "Varilla agitadora"
 ],
 "rak mikropipet": [
  "support",
  "Micropipette rack",
  "Rak mikropipet",
  "Portoir pour micropipettes",
  "Gradilla para micropipetas"
 ],
 "tabung sentrifus": [
  "contain",
  "Centrifuge tube",
  "Tiub empar",
  "Tube à centrifuger",
  "Tubo de centrífuga"
 ],
 "kondensor kaca spiral": [
  "thermal",
  "Spiral glass condenser",
  "Pemeluwap kaca berpilin",
  "Réfrigérant en verre à serpentin",
  "Condensador de vidrio con serpentín"
 ],
 "gelas beker": [
  "contain",
  "Beaker",
  "Bikar",
  "Bécher",
  "Vaso de precipitados"
 ],
 "kaca objek": [
  "optic",
  "Microscope slide",
  "Slaid mikroskop",
  "Lame porte-objet",
  "Portaobjetos"
 ],
 "kaca penutup preparat": [
  "optic",
  "Microscope coverslip",
  "Kaca penutup slaid",
  "Lamelle couvre-objet",
  "Cubreobjetos"
 ],
 "kaca pembesar": [
  "optic",
  "Magnifying glass",
  "Kanta pembesar",
  "Loupe",
  "Lupa"
 ],
 "alat ukur": [
  "meter",
  "Measuring instrument",
  "Alat ukur",
  "Instrument de mesure",
  "Instrumento de medida"
 ],
 "alat uji": [
  "meter",
  "Testing instrument",
  "Alat uji",
  "Appareil d’essai",
  "Equipo de ensayo"
 ],
 "rak tabung": [
  "support",
  "Tube rack",
  "Rak tiub",
  "Portoir pour tubes",
  "Gradilla para tubos"
 ],
 "kotak sarung tangan": [
  "contain",
  "Glove box",
  "Kotak sarung tangan",
  "Boîte à gants",
  "Caja de guantes"
 ],
 "tabung sampel": [
  "contain",
  "Sample tube",
  "Tiub sampel",
  "Tube à échantillon",
  "Tubo de muestras"
 ],
 "pengambil sampel": [
  "tool",
  "Sampler",
  "Pensampel",
  "Préleveur",
  "Muestreador"
 ],
 "kaki tiga": [
  "support",
  "Tripod",
  "Kaki tiga",
  "Trépied",
  "Trípode"
 ],
 "cawan timbang": [
  "contain",
  "Weighing dish",
  "Piring timbang",
  "Coupelle de pesée",
  "Cápsula de pesada"
 ],
 "sumbat karet": [
  "closure",
  "Rubber stopper",
  "Penyumbat getah",
  "Bouchon en caoutchouc",
  "Tapón de goma"
 ],
 "pompa vakum": [
  "flow",
  "Vacuum pump",
  "Pam vakum",
  "Pompe à vide",
  "Bomba de vacío"
 ],
 "pelat sumur": [
  "contain",
  "Well plate",
  "Plat telaga",
  "Plaque à puits",
  "Placa de pocillos"
 ],
 "pipet ukur": [
  "flow",
  "Graduated pipette",
  "Pipet bersenggat",
  "Pipette graduée",
  "Pipeta graduada"
 ],
 "kertas saring": [
  "filter",
  "Filter paper",
  "Kertas turas",
  "Papier filtre",
  "Papel de filtro"
 ],
 "tutup ulir": [
  "closure",
  "Screw cap",
  "Penutup skru",
  "Bouchon à vis",
  "Tapón de rosca"
 ],
 "catu daya": [
  "electric",
  "Power supply",
  "Bekalan kuasa",
  "Alimentation électrique",
  "Fuente de alimentación"
 ],
 "rak penyimpanan": [
  "support",
  "Storage rack",
  "Rak penyimpanan",
  "Rayonnage",
  "Estantería"
 ],
 "tabung reaksi": [
  "contain",
  "Test tube",
  "Tabung uji",
  "Tube à essai",
  "Tubo de ensayo"
 ],
 "corong pisah": [
  "flow",
  "Separating funnel",
  "Corong pemisah",
  "Ampoule à décanter",
  "Embudo de decantación"
 ],
 "jas lab": [
  "wear",
  "Laboratory coat",
  "Kot makmal",
  "Blouse de laboratoire",
  "Bata de laboratorio"
 ],
 "kacamata": [
  "wear",
  "Eyewear",
  "Cermin mata",
  "Lunettes",
  "Gafas"
 ],
 "termometer": [
  "meter",
  "Thermometer",
  "Termometer",
  "Thermomètre",
  "Termómetro"
 ],
 "termokopel": [
  "meter",
  "Thermocouple",
  "Termogandingan",
  "Thermocouple",
  "Termopar"
 ],
 "homogenizer": [
  "mix",
  "Homogenizer",
  "Penghomogen",
  "Homogénéisateur",
  "Homogeneizador"
 ],
 "spatula": [
  "tool",
  "Spatula",
  "Spatula",
  "Spatule",
  "Espátula"
 ],
 "mikroplat": [
  "contain",
  "Microplate",
  "Mikroplat",
  "Microplaque",
  "Microplaca"
 ],
 "fotometer": [
  "meter",
  "Photometer",
  "Fotometer",
  "Photomètre",
  "Fotómetro"
 ]
};
const families = {
 "contain": [
  "Wadah",
  "Container",
  "Bekas",
  "Récipient",
  "Recipiente"
 ],
 "support": [
  "Penyangga",
  "Support",
  "Penyokong",
  "Support",
  "Soporte"
 ],
 "closure": [
  "Penutup",
  "Closure",
  "Penutup",
  "Fermeture",
  "Cierre"
 ],
 "flow": [
  "Komponen aliran",
  "Fluid-path component",
  "Komponen aliran",
  "Composant de circuit fluidique",
  "Componente de circuito de fluidos"
 ],
 "filter": [
  "Komponen penyaringan",
  "Filtration component",
  "Komponen penurasan",
  "Composant de filtration",
  "Componente de filtración"
 ],
 "meter": [
  "Peralatan pengukuran",
  "Measurement equipment",
  "Peralatan pengukuran",
  "Matériel de mesure",
  "Equipo de medición"
 ],
 "thermal": [
  "Peralatan terkait suhu",
  "Temperature-related equipment",
  "Peralatan berkaitan suhu",
  "Matériel thermique",
  "Equipo térmico"
 ],
 "mix": [
  "Peralatan pencampuran",
  "Mixing equipment",
  "Peralatan pencampuran",
  "Matériel de mélange",
  "Equipo de mezcla"
 ],
 "optic": [
  "Peralatan optik",
  "Optical equipment",
  "Peralatan optik",
  "Matériel optique",
  "Equipo óptico"
 ],
 "wear": [
  "Perlengkapan pakai",
  "Wearable item",
  "Kelengkapan untuk dipakai",
  "Article à porter",
  "Artículo para uso personal"
 ],
 "electric": [
  "Komponen listrik",
  "Electrical component",
  "Komponen elektrik",
  "Composant électrique",
  "Componente eléctrico"
 ],
 "tool": [
  "Perkakas",
  "Hand tool",
  "Perkakas tangan",
  "Outil à main",
  "Herramienta manual"
 ],
 "surface": [
  "Bahan atau komponen lembaran",
  "Sheet or surface component",
  "Bahan atau komponen kepingan",
  "Matériau en feuille ou élément de surface",
  "Material en lámina o componente de superficie"
 ],
 "mechanic": [
  "Komponen mekanis",
  "Mechanical component",
  "Komponen mekanikal",
  "Composant mécanique",
  "Componente mecánico"
 ],
 "general": [
  "Perlengkapan laboratorium",
  "Laboratory item",
  "Kelengkapan makmal",
  "Article de laboratoire",
  "Artículo de laboratorio"
 ]
};
const profiles = {
 "contain": [
  "Bentuk bagian dalam menentukan cara benda ini menampung isi. Bibir, leher dan alas membantu membedakan wadah yang tampak serupa dari luar. Ukuran bukaan juga dapat berbeda pada dua wadah dengan kapasitas nominal yang sama. Kapasitas total, kapasitas kerja dan volume yang ditunjukkan garis ukur menjelaskan tiga hal berbeda; masing-masing memerlukan nilai tersendiri.",
  "The vessel's interior determines the space available for its contents. Its rim, neck and base help distinguish containers that look alike in a front view. Two vessels with the same nominal capacity can have different openings. Total capacity, working volume and the value at a graduation mark describe different quantities, so each calls for its own specification.",
  "Bentuk bahagian dalam menentukan ruang untuk kandungan. Bibir, leher dan tapak membezakan bekas yang kelihatan serupa dari hadapan. Dua bekas dengan kapasiti nominal yang sama boleh mempunyai bukaan berlainan. Kapasiti penuh, isi padu kerja dan nilai pada tanda senggatan membawa maksud berbeza serta memerlukan angka tersendiri.",
  "La forme intérieure détermine la place disponible pour le contenu. Le bord, le col et le fond permettent de distinguer des récipients semblables vus de face. À capacité nominale égale, deux ouvertures peuvent avoir des dimensions différentes. La capacité totale, le volume utile et la valeur d’une graduation désignent trois grandeurs distinctes qui demandent chacune une indication propre.",
  "La forma interior determina el espacio disponible para el contenido. El borde, el cuello y la base permiten distinguir recipientes parecidos de frente. Dos modelos con la misma capacidad nominal pueden tener aberturas diferentes. La capacidad total, el volumen útil y el valor de una marca de graduación describen tres magnitudes distintas, cada una con su propia especificación."
 ],
 "support": [
  "Bagian penopang menghubungkan benda yang ditopang dengan alas atau titik pemasangan. Lebar permukaan kontak, jarak antardudukan dan ruang bebas di sekeliling memengaruhi kecocokan fisik. Lebar luar yang sama dapat menyembunyikan pola dudukan yang berbeda. Foto memperlihatkan susunan tersebut dari satu arah, sedangkan gambar berdimensi menetapkan jarak antartitik dan tinggi efektif.",
  "The support forms the physical interface between an item and its base or mounting point. Contact width, spacing between positions and clearance around them affect fit. Two supports of equal external width can have different mounting patterns. A photograph shows the layout from one angle; a dimensioned drawing gives the spacing and effective height.",
  "Bahagian penyokong menjadi perantara antara objek dengan tapak atau titik pemasangannya. Lebar sentuhan, jarak antara kedudukan dan ruang di sekeliling menentukan kesesuaian fizikal. Dua penyokong yang sama lebar boleh mempunyai corak pemasangan berbeza. Foto menunjukkan susunannya dari satu sudut, manakala lukisan berdimensi memberikan jarak dan ketinggian sebenar.",
  "Le support relie l’objet à sa base ou à son point de fixation. La largeur de contact, l’espacement et le dégagement disponible influent sur l’ajustement. Deux supports de même largeur extérieure peuvent présenter des implantations différentes. La photographie montre la disposition sous un angle, tandis que le dessin coté indique l’entraxe et la hauteur utile.",
  "El soporte une el objeto con su base o punto de fijación. El ancho de contacto, la distancia entre posiciones y el espacio libre alrededor afectan al ajuste. Dos soportes igual de anchos pueden tener patrones de montaje distintos. La fotografía muestra la disposición desde un ángulo, mientras que el plano acotado indica la separación y la altura útil."
 ],
 "closure": [
  "Bidang kontak pada penutup mengikuti bentuk pasangannya. Diameter luar saja belum menentukan apakah dua penutup dapat saling menggantikan karena letak bibir, kedalaman dudukan dan jenis sambungan juga berperan. Penampilan rapat dalam ilustrasi menunjukkan posisi relatif bagian-bagian tersebut. Nilai kekedapan atau ketahanan tekanan memerlukan spesifikasi terpisah untuk pasangan yang tepat.",
  "A closure meets a corresponding seat or opening. External diameter alone does not establish interchangeability because the lip, seating depth and connection type also matter. A close fit in an illustration shows the relative position of the parts. A claim about leakage or pressure resistance requires a separate specification for the particular closure and its counterpart.",
  "Penutup bersentuhan dengan dudukan atau bukaan pasangannya. Diameter luar sahaja belum menentukan keserasian kerana bibir, kedalaman dudukan dan jenis sambungan turut mempengaruhinya. Kedudukan yang rapat dalam ilustrasi menunjukkan hubungan fizikal antara bahagian. Nilai kekedapan atau ketahanan tekanan memerlukan spesifikasi bagi pasangan yang tepat.",
  "Une fermeture prend appui sur une portée ou une ouverture correspondante. Le diamètre extérieur seul ne démontre pas l’interchangeabilité, car la lèvre, la profondeur d’appui et le type de raccord comptent aussi. L’illustration montre la position relative des pièces. Une valeur d’étanchéité ou de tenue en pression exige une spécification propre à la fermeture et à sa contrepartie.",
  "El cierre se apoya en un asiento o una abertura correspondiente. El diámetro exterior por sí solo no demuestra que dos piezas sean intercambiables, pues también cuentan el reborde, la profundidad del asiento y el tipo de conexión. La ilustración muestra la posición relativa de las piezas. La estanqueidad y la resistencia a la presión requieren especificaciones para la combinación concreta."
 ],
 "flow": [
  "Pada komponen aliran, jalur di bagian dalam dan ujung sambungan menjelaskan hal yang berbeda. Diameter luar membantu mengidentifikasi bentuk, tetapi diameter dalam menentukan luas lintasan yang tersedia. Sambungan yang tampak serupa juga dapat memiliki ulir atau dudukan yang berlainan. Laju alir, volume takaran atau batas tekanan hanya berlaku bila pabrikan mencantumkan nilainya untuk konfigurasi itu.",
  "For fluid-path components, the internal passage and the end connection describe different features. Outer diameter helps identify the shape, while inner diameter defines the available passage area. Similar-looking ends can use different threads or seats. A flow rate, a delivered volume or a pressure limit applies only when the manufacturer specifies it for that particular configuration.",
  "Bagi komponen aliran, laluan di dalam dan hujung sambungan menerangkan dua ciri berlainan. Diameter luar membantu mengenal bentuk, manakala diameter dalam menentukan luas laluan. Sambungan yang serupa boleh menggunakan ulir atau dudukan berlainan. Kadar alir, isi padu penghantaran atau had tekanan bergantung pada nilai yang pengilang nyatakan bagi konfigurasi tersebut.",
  "Dans un composant fluidique, le passage intérieur et le raccord terminal décrivent deux caractéristiques distinctes. Le diamètre extérieur aide à reconnaître la forme, tandis que le diamètre intérieur détermine la section de passage. Des raccords visuellement proches peuvent avoir des filetages différents. Le débit, le volume délivré ou la limite de pression dépendent de la configuration spécifiée par le fabricant.",
  "En un componente de circulación de fluidos, el paso interior y la conexión terminal describen características distintas. El diámetro exterior ayuda a reconocer la forma, mientras que el interior determina la sección de paso. Dos extremos de aspecto similar pueden tener roscas diferentes. Un caudal, un volumen dispensado o un límite de presión solo se aplican a la configuración que especifica el fabricante."
 ],
 "filter": [
  "Dalam kelompok penyaringan, media, rumah dan penyangga memiliki peran berlainan meskipun semuanya dapat mengikuti bentuk cakram atau tabung. Ukuran fisik komponen menentukan dudukannya. Ukuran pori atau bukaan efektif merupakan karakteristik lain yang perlu nilai dan satuan tersendiri. Warna atau pola yang tampak pada gambar tidak mengidentifikasi kelas penyaringan.",
  "In filtration, the medium, its housing and its support have different roles even when all three share a disc or cylindrical outline. The physical size of a component determines how it sits in its holder. Pore size or effective aperture is a separate property with its own unit and value. Colour and visible surface pattern do not identify a filtration grade.",
  "Dalam penurasan, medium, perumah dan penyokong mempunyai fungsi berlainan walaupun semuanya mungkin berbentuk cakera atau silinder. Saiz luaran menentukan kedudukan komponen dalam pemegang. Saiz liang atau bukaan berkesan memerlukan nilai dan unit tersendiri. Warna dan corak permukaan pada gambar tidak menentukan gred penurasan.",
  "En filtration, le milieu filtrant, son boîtier et son support remplissent des fonctions distinctes même s’ils ont tous une forme cylindrique ou circulaire. La dimension extérieure détermine l’ajustement au support. La taille des pores ou l’ouverture effective demande sa propre valeur et son unité. La couleur et le motif de surface ne permettent pas d’attribuer un grade de filtration.",
  "En filtración, el medio filtrante, su carcasa y su soporte cumplen funciones distintas aunque compartan un contorno circular o cilíndrico. Las dimensiones externas determinan el ajuste al alojamiento. El tamaño de poro o la abertura efectiva constituyen una propiedad aparte, con su valor y unidad. El color y el dibujo de la superficie no identifican un grado de filtración."
 ],
 "meter": [
  "Dalam pengukuran, besaran yang diamati, satuannya, rentang dan resolusi mempunyai arti masing-masing. Tampilan digital atau adanya skala hanya membantu mengenali cara membaca hasil. Jumlah digit, jarak tanda dan bentuk sensor belum menetapkan ketelitian, status kalibrasi atau ketidakpastian pengukuran. Data itu mengikuti model beserta konfigurasi yang tercantum dalam lembar teknisnya.",
  "In measurement, the quantity, its unit, the range and the resolution each have a distinct meaning. A digital display or a graduated scale helps identify how a result is read. The number of digits, spacing between marks or shape of a sensor does not establish accuracy, calibration status or measurement uncertainty. Those data belong to a particular model and configuration.",
  "Dalam pengukuran, kuantiti, unit, julat dan resolusi membawa makna masing-masing. Paparan digital atau skala bersenggat mengenal pasti cara membaca hasil. Bilangan digit, jarak antara tanda atau bentuk penderia tidak menentukan kejituan, status penentukuran atau ketidakpastian pengukuran. Data tersebut merujuk model dan konfigurasi tertentu dalam helaian teknikalnya.",
  "En métrologie, la grandeur, son unité, l’étendue et la résolution ont chacune un sens distinct. Un afficheur ou une échelle graduée indique le mode de lecture. Le nombre de chiffres, l’espacement des traits ou la forme du capteur ne caractérisent pas l’exactitude, l’état d’étalonnage ou l’incertitude. Ces données correspondent à un modèle précis dans une configuration donnée.",
  "En medición, la magnitud, la unidad, el intervalo y la resolución tienen significados distintos. Una pantalla o una escala graduada indica el modo de lectura. El número de dígitos, la separación entre marcas o la forma del sensor no determinan la exactitud, el estado de calibración ni la incertidumbre. Estos datos corresponden al modelo y la configuración que identifica su ficha técnica."
 ],
 "thermal": [
  "Peralatan terkait suhu dapat memindahkan panas, menampung benda selama perubahan suhu atau menjadi bagian dari rakitan termal. Bentuk permukaan kontak membedakan berbagai konfigurasi. Suhu permukaan, suhu isi dan angka setelan menyatakan besaran yang berlainan. Luas area kerja dan batas suhu juga memerlukan angka dari model yang tepat; keduanya tidak dapat dihitung dari jumlah tombol atau warna bahan.",
  "Temperature-related equipment may transfer heat, hold an object during a temperature change or form part of a thermal assembly. The contact surface helps distinguish configurations. Surface temperature, content temperature and a controller setting represent different quantities. The working area and temperature limits need model-specific values; neither follows from the number of controls or the colour of a surface.",
  "Peralatan berkaitan suhu boleh memindahkan haba, memegang objek sewaktu perubahan suhu atau menjadi sebahagian daripada pemasangan terma. Permukaan sentuhan membezakan konfigurasi. Suhu permukaan, suhu kandungan dan nilai tetapan membawa maksud berlainan. Luas kerja dan had suhu memerlukan nilai bagi model tepat; bilangan tombol atau warna permukaan tidak menentukan kedua-duanya.",
  "Le matériel thermique peut transférer de la chaleur, maintenir un objet pendant une variation de température ou appartenir à un ensemble plus vaste. La surface de contact distingue les configurations. La température de surface, celle du contenu et la consigne désignent des grandeurs différentes. La zone utile et les limites thermiques demandent des valeurs propres au modèle, indépendamment de l’aspect des commandes.",
  "El material térmico puede transferir calor, sostener un objeto durante un cambio de temperatura o formar parte de un conjunto. La superficie de contacto distingue configuraciones. La temperatura de la superficie, la del contenido y la consigna designan magnitudes diferentes. El área útil y los límites térmicos requieren valores propios del modelo y no se pueden deducir del número de mandos ni del color."
 ],
 "mix": [
  "Bagian yang bergerak, bagian yang memegang wadah dan penggerak menunjukkan bagian berbeda dari sebuah sistem pencampuran. Bentuk kepala atau dudukan membantu membedakan varian yang menggunakan prinsip gerak serupa. Kecepatan, lintasan atau kapasitas yang sesuai bergantung pada rakitan lengkap. Gambar satu bagian tidak menentukan nilai tersebut ataupun memastikan bahwa penggerak termasuk dalam kemasan.",
  "The moving element, the vessel holder and the drive play different roles in a mixing system. The head or mounting shape helps distinguish variants that share a motion principle. Speed, travel and capacity depend on the complete assembly. An image of one component establishes none of these values, and does not establish whether the drive comes with that component.",
  "Elemen bergerak, pemegang bekas dan pemacu mempunyai peranan berbeza dalam sistem pencampuran. Bentuk kepala atau dudukan membezakan varian yang menggunakan prinsip gerakan serupa. Kelajuan, jarak gerakan dan kapasiti bergantung pada pemasangan lengkap. Gambar satu komponen tidak menetapkan nilai itu atau mengesahkan bahawa pembungkusan turut mengandungi pemacu.",
  "L’élément mobile, le porte-récipient et l’entraînement jouent des rôles différents dans un système de mélange. La forme de la tête ou de la fixation distingue des variantes qui partagent un principe de mouvement. Vitesse, course et capacité dépendent de l’ensemble complet. L’image d’une seule pièce ne donne pas ces valeurs et ne confirme pas la présence de l’entraînement dans le conditionnement.",
  "El elemento móvil, el soporte del recipiente y el accionamiento cumplen funciones distintas en un sistema de mezcla. La forma del cabezal o del montaje distingue variantes con el mismo principio de movimiento. La velocidad, el recorrido y la capacidad dependen del conjunto completo. La imagen de una pieza no establece esos valores ni confirma que el accionamiento forme parte de la presentación."
 ],
 "optic": [
  "Dalam sebuah sistem optik, jalur cahaya menghubungkan objek, permukaan optik dan posisi pengamatan. Bentuk bingkai serta cara komponen duduk pada pasangannya membantu mengenali model. Ukuran bidang pandang, jarak kerja dan pembesaran merupakan data yang berbeda. Sebuah tampilan bening atau tepi lensa yang melengkung tidak menetapkan nilai untuk ketiganya.",
  "In an optical system, the light path links the object, the optical surfaces and the viewing position. The frame and the way the component meets its holder help identify the model. Field of view, working distance and magnification are distinct properties. A transparent surface or a curved lens edge does not supply a value for any of them.",
  "Dalam sistem optik, laluan cahaya menghubungkan objek, permukaan optik dan kedudukan pemerhatian. Bingkai serta padanan komponen dengan pemegang membantu mengenal pasti model. Medan pandangan, jarak kerja dan pembesaran ialah sifat yang berbeza. Permukaan lutsinar atau pinggir kanta yang melengkung tidak memberikan nilai bagi sifat tersebut.",
  "Dans un système optique, le trajet lumineux relie l’objet, les surfaces optiques et la position d’observation. La monture et la manière dont la pièce s’y insère aident à identifier le modèle. Le champ de vision, la distance de travail et le grossissement décrivent des propriétés distinctes. Une surface transparente ou un bord de lentille courbe ne suffit pas à les quantifier.",
  "En un sistema óptico, el trayecto de la luz une el objeto, las superficies ópticas y la posición de observación. La montura y el ajuste con el soporte ayudan a identificar el modelo. El campo de visión, la distancia de trabajo y el aumento describen propiedades distintas. Una superficie transparente o el borde curvo de una lente no permiten cuantificarlas."
 ],
 "wear": [
  "Untuk barang yang dipakai atau menjadi lapisan luar, bentuk bukaan, tepi dan bagian yang menutupi permukaan membedakan satu varian dari varian lain. Ukuran nominal dan ukuran bagian yang benar-benar tertutup merupakan dua hal yang berbeda. Tekstur atau warna pada ilustrasi hanya membantu identifikasi visual. Kelas perlindungan, bila ada, memerlukan keterangan khusus untuk model tersebut.",
  "For a wearable item or an outer covering, the opening, edge and area covered help distinguish one variant from another. Nominal size and actual coverage are different dimensions. Texture and colour in the illustration are visual identifiers only. A protection class, if applicable, requires an explicit model-specific statement.",
  "Bagi barang yang dipakai atau lapisan luar, bentuk bukaan, tepi dan kawasan litupan membezakan varian. Saiz nominal dan ukuran kawasan yang dilitupi ialah dua perkara berlainan. Tekstur serta warna dalam ilustrasi hanya membantu pengecaman visual. Kelas perlindungan, jika berkenaan, memerlukan kenyataan khusus bagi model tersebut.",
  "Pour un article à porter ou une enveloppe externe, l’ouverture, le bord et la zone couverte distinguent les variantes. La taille nominale et la surface réellement couverte sont deux informations différentes. La texture et la couleur de l’illustration servent au repérage visuel. Une classe de protection éventuelle exige une indication explicite propre au modèle.",
  "En un artículo que se lleva puesto o en una funda externa, la abertura, el borde y la zona cubierta distinguen variantes. La talla nominal y la cobertura real describen dimensiones diferentes. La textura y el color de la ilustración solo sirven como referencias visuales. Una clase de protección, si corresponde, exige una indicación explícita del modelo."
 ],
 "electric": [
  "Komponen listrik memiliki identitas mekanis dan identitas kelistrikan. Bentuk konektor, posisi kontak dan penempatan komponen membantu mengenali bentuk fisik. Tegangan, arus dan jenis sinyal membutuhkan keterangan terpisah. Dua komponen yang memiliki bentuk muka serupa dapat memakai spesifikasi berbeda, sehingga foto tidak memberikan dasar untuk menyatakan keduanya dapat dipertukarkan.",
  "An electrical component has both a mechanical identity and an electrical specification. Connector shape, contact position and arrangement help identify the physical form. Voltage, current and signal type need separate information. Two components with similar faces can have different ratings, so a photograph cannot establish interchangeability.",
  "Komponen elektrik mempunyai identiti mekanikal serta spesifikasi elektrik. Bentuk penyambung, kedudukan sesentuh dan susunan bahagian membantu pengecaman fizikal. Voltan, arus dan jenis isyarat memerlukan maklumat berasingan. Dua komponen yang serupa rupa boleh mempunyai kadaran berlainan, maka foto tidak dapat mengesahkan kesalingbolehtukaran.",
  "Un composant électrique possède une identité mécanique et une spécification électrique. La forme du connecteur, la position des contacts et la disposition des pièces aident à reconnaître son aspect matériel. Tension, courant et type de signal demandent des indications distinctes. Des éléments de même apparence peuvent avoir des caractéristiques différentes.",
  "Un componente eléctrico tiene una identidad mecánica y una especificación eléctrica. La forma del conector, la posición de los contactos y la disposición ayudan a reconocer su configuración física. La tensión, la corriente y el tipo de señal requieren datos separados. Dos componentes de aspecto similar pueden tener valores distintos, por lo que una imagen no prueba la intercambiabilidad."
 ],
 "tool": [
  "Bentuk ujung kerja menentukan bagian objek yang dapat disentuh atau dijangkau sebuah perkakas. Panjang total, lebar ujung dan panjang efektif menjelaskan dimensi yang berbeda. Pegangan pada ilustrasi membantu mengenali orientasi perkakas, tetapi sudut pandang dapat membuat panjangnya tampak lebih pendek. Perbandingan antarmodel perlu menggunakan dimensi yang mengacu pada titik ukur yang sama.",
  "The shape of a tool's working end determines which part of an object it can reach or contact. Overall length, tip width and effective reach are different dimensions. A handle in an illustration helps show orientation, but perspective can shorten its apparent length. Comparisons between models require dimensions measured between the same reference points.",
  "Bentuk hujung kerja menentukan bahagian objek yang dapat dicapai atau disentuh oleh perkakas. Panjang keseluruhan, lebar hujung dan jangkauan berkesan ialah ukuran berlainan. Pemegang dalam ilustrasi menunjukkan orientasi tetapi perspektif boleh menyingkatkan panjang yang kelihatan. Perbandingan antara model memerlukan ukuran daripada titik rujukan yang sama.",
  "La forme de l’extrémité active d’un outil détermine les parties de l’objet qu’il peut atteindre ou toucher. La longueur totale, la largeur de pointe et la portée utile sont des dimensions différentes. La poignée aide à situer l’orientation, mais la perspective raccourcit parfois la longueur apparente. Une comparaison réclame des dimensions mesurées entre les mêmes repères.",
  "La forma del extremo de trabajo determina qué parte de un objeto puede alcanzar o tocar una herramienta. La longitud total, el ancho de la punta y el alcance útil son dimensiones distintas. El mango orienta al lector en la imagen, aunque la perspectiva puede acortar su longitud aparente. La comparación entre modelos requiere dimensiones con los mismos puntos de referencia."
 ],
 "surface": [
  "Pada komponen berbentuk lembaran, dimensi bidang dan ketebalan menjelaskan ukuran yang berlainan. Tekstur muka, bentuk tepi dan pola pada permukaan membantu membedakan varian, terutama bila bentuk luarnya sama. Potongan yang tampak di foto juga belum menunjukkan panjang satu gulung atau jumlah lembar dalam satu kemasan. Nilai tersebut mengikuti satuan kemasan untuk referensi yang tepat.",
  "For sheet and surface components, in-plane dimensions and thickness describe different measurements. Face texture, edge form and surface pattern help distinguish variants with similar outlines. A piece in an illustration does not establish the length of a roll or the number of sheets per pack. These values belong to the package specification for the individual reference.",
  "Bagi komponen kepingan, ukuran permukaan dan ketebalan menerangkan dimensi berlainan. Tekstur muka, bentuk tepi dan corak permukaan membezakan varian yang serupa garis luarnya. Sekeping bahan dalam ilustrasi tidak menetapkan panjang segulung atau bilangan kepingan sebungkus. Nilai tersebut bergantung pada spesifikasi pembungkusan bagi rujukan berkenaan.",
  "Pour les articles en feuille, les dimensions dans le plan et l’épaisseur décrivent des mesures différentes. Texture de face, forme du bord et motif de surface distinguent des variantes au contour similaire. Un fragment figuré ne donne pas la longueur du rouleau ni le nombre de feuilles par emballage. Ces valeurs relèvent du conditionnement de la référence précise.",
  "En componentes en lámina, las dimensiones en el plano y el espesor son medidas distintas. La textura, la forma del borde y el patrón superficial distinguen variantes con contornos parecidos. Un fragmento en la ilustración no establece la longitud de un rollo ni las hojas por envase. Esos valores corresponden a la presentación de la referencia concreta."
 ],
 "mechanic": [
  "Pada komponen mekanis, bentuk badan dan bagian yang bersentuhan dengan pasangannya perlu dibaca secara terpisah. Komponen yang tampak sama besar dapat berbeda pada diameter lubang, panjang efektif atau posisi bidang kontak. Ciri ini membantu membedakan suatu bagian dari rakitan tempatnya digunakan. Dimensi nominal dan toleransi memerlukan keterangan model, bukan perkiraan dari perspektif gambar.",
  "For a mechanical component, body shape and the mating surfaces describe different features. Parts of similar overall size can differ in bore diameter, effective length or contact position. Those features help distinguish one component from the assembly in which it belongs. Nominal dimensions and tolerances require model data rather than an estimate from image perspective.",
  "Bagi komponen mekanikal, bentuk badan dan permukaan yang bertemu pasangannya menerangkan ciri berlainan. Bahagian yang sama besar boleh berbeza pada diameter lubang, panjang berkesan atau kedudukan sentuhan. Ciri ini membantu membezakan sesuatu komponen daripada pemasangan lengkap. Dimensi nominal dan toleransi memerlukan data model, bukan anggaran daripada perspektif gambar.",
  "Pour un composant mécanique, la forme du corps et les surfaces en contact avec la pièce associée se décrivent séparément. Des éléments de taille voisine peuvent différer par l’alésage, la longueur utile ou la position de l’appui. Ces critères distinguent une pièce de l’ensemble auquel elle appartient. Cotes nominales et tolérances nécessitent des données propres au modèle.",
  "En un componente mecánico, la forma del cuerpo y las superficies de unión describen características diferentes. Piezas de tamaño parecido pueden variar en el diámetro interior, la longitud útil o el punto de apoyo. Estos rasgos distinguen una pieza del conjunto al que pertenece. Las dimensiones nominales y las tolerancias requieren datos del modelo y no una estimación visual."
 ],
 "general": [
  "Perlengkapan ini memiliki identitas tersendiri dalam daftar laboratorium. Nama lengkapnya membedakan jenis barang, bagian pengganti dan varian yang secara visual berdekatan. Saat satu gambar memperlihatkan beberapa bagian, susunan itu menjelaskan hubungannya dalam tampilan, tetapi belum menetapkan daftar isi kemasan. Nomor model dan rincian komponennya menentukan apa yang termasuk dalam satu unit.",
  "This item has its own identity in the laboratory inventory. The full designation helps distinguish an instrument, a replacement component and a visually related variant. When several parts appear together, their arrangement explains the view without defining package contents. The model reference and its component list determine what belongs to one supplied unit.",
  "Kelengkapan ini mempunyai identiti tersendiri dalam senarai makmal. Nama penuhnya membantu membezakan alat, komponen ganti dan varian yang hampir serupa. Apabila sebuah gambar memaparkan beberapa bahagian, susunan itu menerangkan rupa bentuk tetapi tidak menentukan isi pembungkusan. Nombor model dan senarai komponennya menentukan perkara yang termasuk dalam satu unit.",
  "Cet article possède sa propre identité dans l’inventaire du laboratoire. La désignation complète distingue un instrument, une pièce de rechange et une variante voisine. Lorsque plusieurs éléments apparaissent ensemble, leur disposition explique la vue mais ne définit pas le contenu du conditionnement. La référence du modèle et sa nomenclature précisent la composition d’une unité.",
  "Este artículo tiene su propia identidad en el inventario de laboratorio. La denominación completa distingue un instrumento, un repuesto y una variante de aspecto próximo. Si aparecen varias piezas juntas, su disposición describe la vista sin definir el contenido del envase. La referencia del modelo y la lista de componentes determinan qué incluye una unidad."
 ]
};
const categories = {
 "Perlengkapan Laboratorium Penelitian": [
  "Perlengkapan Laboratorium Penelitian",
  "Research laboratory supplies",
  "Kelengkapan makmal penyelidikan",
  "Fournitures de laboratoire de recherche",
  "Material de laboratorio de investigación"
 ],
 "Alat Gelas, Resin, Wadah Logam": [
  "Alat Gelas, Resin, Wadah Logam",
  "Glassware, resinware and metal containers",
  "Peralatan kaca, resin dan bekas logam",
  "Verrerie, matériel en résine et récipients métalliques",
  "Material de vidrio, resina y recipientes metálicos"
 ],
 "Penyimpanan, Peralatan, Fasilitas Laboratorium": [
  "Penyimpanan, Peralatan, Fasilitas Laboratorium",
  "Storage, equipment and laboratory facilities",
  "Penyimpanan, peralatan dan kemudahan makmal",
  "Rangement, équipement et installations de laboratoire",
  "Almacenamiento, equipos e instalaciones de laboratorio"
 ],
 "Pengaduk, Penghancur, Pencampur": [
  "Pengaduk, Penghancur, Pencampur",
  "Stirring, grinding and mixing",
  "Pengacauan, pengisaran dan pencampuran",
  "Agitation, broyage et mélange",
  "Agitación, trituración y mezcla"
 ],
 "Alat Ukur, Dispenser Pipet, Suntikan": [
  "Alat Ukur, Dispenser Pipet, Suntikan",
  "Measuring equipment, pipette dispensers and syringes",
  "Alat ukur, pendispens pipet dan picagari",
  "Instruments de mesure, distributeurs de pipettes et seringues",
  "Instrumentos de medida, dispensadores de pipetas y jeringas"
 ],
 "Fraksinasi, Separasi, Ekstraksi, Filtrasi": [
  "Fraksinasi, Separasi, Ekstraksi, Filtrasi",
  "Fractionation, separation, extraction and filtration",
  "Pemeringkatan, pemisahan, pengekstrakan dan penurasan",
  "Fractionnement, séparation, extraction et filtration",
  "Fraccionamiento, separación, extracción y filtración"
 ],
 "Pemanas, Pendingin, Kotak Pendingin": [
  "Pemanas, Pendingin, Kotak Pendingin",
  "Heating, cooling and insulated boxes",
  "Pemanasan, penyejukan dan kotak berpenebat",
  "Chauffage, refroidissement et glacières",
  "Calefacción, refrigeración y cajas isotérmicas"
 ],
 "Bioteknologi": [
  "Bioteknologi",
  "Biotechnology",
  "Bioteknologi",
  "Biotechnologie",
  "Biotecnología"
 ],
 "Meja, Lemari Area Bersih": [
  "Meja, Lemari Area Bersih",
  "Tables and cabinets for clean areas",
  "Meja dan kabinet untuk kawasan bersih",
  "Tables et armoires pour zones propres",
  "Mesas y armarios para zonas limpias"
 ],
 "Peralatan Analisa Lingkungan": [
  "Peralatan Analisa Lingkungan",
  "Environmental analysis equipment",
  "Peralatan analisis alam sekitar",
  "Matériel d’analyse environnementale",
  "Equipos de análisis ambiental"
 ],
 "Uji Air, Tanah": [
  "Uji Air, Tanah",
  "Water and soil testing",
  "Pengujian air dan tanah",
  "Analyse de l’eau et des sols",
  "Análisis de aguas y suelos"
 ],
 "Pembersihan, Sterilisasi, Pembersih, Sanitasi, Pembuangan": [
  "Pembersihan, Sterilisasi, Pembersih, Sanitasi, Pembuangan",
  "Cleaning, sterilization, sanitation and waste disposal",
  "Pembersihan, pensterilan, sanitasi dan pelupusan sisa",
  "Nettoyage, stérilisation, assainissement et élimination des déchets",
  "Limpieza, esterilización, saneamiento y eliminación de residuos"
 ],
 "Pemurnian Air, Produk Terkait": [
  "Pemurnian Air, Produk Terkait",
  "Water purification and related products",
  "Penulenan air dan produk berkaitan",
  "Purification de l’eau et produits associés",
  "Purificación de agua y productos relacionados"
 ],
 "Alat dan Perlengkapan Laboratorium": [
  "Alat dan Perlengkapan Laboratorium",
  "Laboratory instruments and supplies",
  "Peralatan dan kelengkapan makmal",
  "Instruments et fournitures de laboratoire",
  "Instrumentos y suministros de laboratorio"
 ]
};
const traits = [
 [
  "bening transparan",
  "bening",
  "transparent",
  "lutsinar",
  "transparent",
  "transparente"
 ],
 [
  "translusen",
  "translusen",
  "translucent",
  "lut cahaya",
  "translucide",
  "translúcido"
 ],
 [
  "hitam",
  "hitam",
  "black",
  "hitam",
  "noir",
  "negro"
 ],
 [
  "putih",
  "putih",
  "white",
  "putih",
  "blanc",
  "blanco"
 ],
 [
  "biru",
  "biru",
  "blue",
  "biru",
  "bleu",
  "azul"
 ],
 [
  "merah",
  "merah",
  "red",
  "merah",
  "rouge",
  "rojo"
 ],
 [
  "hijau",
  "hijau",
  "green",
  "hijau",
  "vert",
  "verde"
 ],
 [
  "ungu",
  "ungu",
  "purple",
  "ungu",
  "violet",
  "violeta"
 ],
 [
  "krem",
  "krem",
  "cream",
  "krim",
  "crème",
  "crema"
 ],
 [
  "oranye jingga",
  "jingga",
  "orange",
  "jingga",
  "orange",
  "naranja"
 ],
 [
  "kuning",
  "kuning",
  "yellow",
  "kuning",
  "jaune",
  "amarillo"
 ],
 [
  "cokelat coklat",
  "cokelat",
  "brown",
  "coklat",
  "brun",
  "marrón"
 ],
 [
  "abu-abu kelabu abu",
  "abu-abu",
  "grey",
  "kelabu",
  "gris",
  "gris"
 ],
 [
  "gelap",
  "gelap",
  "dark",
  "gelap",
  "foncé",
  "oscuro"
 ],
 [
  "mengilap mengkilap berkilau",
  "permukaan mengilap",
  "glossy surface",
  "permukaan berkilat",
  "surface brillante",
  "superficie brillante"
 ],
 [
  "spiral",
  "spiral",
  "spiral",
  "lingkaran berpilin",
  "spirale",
  "espiral"
 ],
 [
  "persegi panjang",
  "persegi panjang",
  "rectangle",
  "segi empat tepat",
  "rectangle",
  "rectángulo"
 ],
 [
  "persegi",
  "persegi",
  "quadrilateral outline",
  "bentuk segi empat",
  "contour quadrangulaire",
  "contorno cuadrangular"
 ],
 [
  "bundar bulat",
  "bentuk bulat",
  "round profile",
  "bentuk bulat",
  "profil rond",
  "perfil redondo"
 ],
 [
  "silinder silindris",
  "bentuk silinder",
  "cylinder",
  "bentuk silinder",
  "cylindre",
  "cilindro"
 ],
 [
  "oval lonjong",
  "bentuk oval",
  "oval profile",
  "bentuk bujur",
  "profil ovale",
  "perfil ovalado"
 ],
 [
  "kerucut konis",
  "bentuk kerucut",
  "conical profile",
  "bentuk kon",
  "profil conique",
  "perfil cónico"
 ],
 [
  "beralur alur",
  "alur",
  "grooves",
  "alur",
  "rainures",
  "ranuras"
 ],
 [
  "berulir ulir",
  "ulir",
  "thread",
  "ulir",
  "filetage",
  "rosca"
 ],
 [
  "berengsel engsel",
  "engsel",
  "hinge",
  "engsel",
  "charnière",
  "bisagra"
 ],
 [
  "berlubang lubang",
  "lubang",
  "openings",
  "bukaan",
  "ouvertures",
  "aberturas"
 ],
 [
  "pegangan gagang",
  "gagang",
  "handle",
  "pemegang",
  "poignée",
  "mango"
 ],
 [
  "kenop",
  "kenop",
  "knob",
  "tombol putar",
  "molette",
  "mando giratorio"
 ],
 [
  "layar",
  "layar",
  "display",
  "paparan",
  "écran",
  "pantalla"
 ],
 [
  "kabel",
  "kabel",
  "cable",
  "kabel",
  "câble",
  "cable"
 ],
 [
  "tombol",
  "tombol",
  "button",
  "butang",
  "bouton",
  "botón"
 ],
 [
  "nosel",
  "nosel",
  "nozzle",
  "muncung",
  "buse",
  "boquilla"
 ],
 [
  "konektor",
  "konektor",
  "connector",
  "penyambung",
  "connecteur",
  "conector"
 ],
 [
  "port",
  "port",
  "port",
  "port",
  "orifice de raccordement",
  "puerto"
 ],
 [
  "cincin",
  "cincin",
  "ring",
  "gelang",
  "anneau",
  "anillo"
 ],
 [
  "keran",
  "keran",
  "tap",
  "pili",
  "robinet",
  "llave de paso"
 ],
 [
  "klem",
  "klem",
  "clamp",
  "pengapit",
  "pince de fixation",
  "abrazadera"
 ],
 [
  "tutup",
  "tutup",
  "lid",
  "tudung",
  "couvercle",
  "tapa"
 ],
 [
  "sumbat",
  "sumbat",
  "stopper",
  "penyumbat",
  "bouchon",
  "tapón"
 ],
 [
  "sekrup",
  "sekrup",
  "screw",
  "skru",
  "vis",
  "tornillo"
 ],
 [
  "skala",
  "skala",
  "scale markings",
  "tanda skala",
  "graduations",
  "graduaciones"
 ],
 [
  "rak",
  "rak",
  "rack",
  "rak",
  "portoir",
  "gradilla"
 ],
 [
  "baki",
  "baki",
  "tray",
  "dulang",
  "plateau",
  "bandeja"
 ],
 [
  "kisi",
  "kisi",
  "grid",
  "kekisi",
  "grille",
  "rejilla"
 ],
 [
  "pelat",
  "pelat",
  "plate",
  "plat",
  "plaque",
  "placa"
 ],
 [
  "pintu",
  "pintu",
  "door",
  "pintu",
  "porte",
  "puerta"
 ],
 [
  "ruang",
  "ruang",
  "chamber",
  "ruang",
  "compartiment",
  "compartimento"
 ],
 [
  "cabang",
  "cabang",
  "branch",
  "cabang",
  "ramification",
  "derivación"
 ],
 [
  "kaki",
  "kaki",
  "supporting feet",
  "kaki",
  "pieds",
  "patas"
 ],
 [
  "bibir",
  "bibir",
  "rim",
  "bibir",
  "rebord",
  "borde"
 ],
 [
  "cerat",
  "cerat",
  "spout",
  "muncung tuang",
  "bec verseur",
  "pico vertedor"
 ],
 [
  "leher",
  "leher",
  "neck",
  "leher",
  "col",
  "cuello"
 ],
 [
  "batang",
  "batang",
  "shaft or stem",
  "batang",
  "tige",
  "vástago"
 ],
 [
  "jari",
  "jari",
  "finger section",
  "bahagian jari",
  "partie pour les doigts",
  "sección de los dedos"
 ],
 [
  "manset",
  "manset",
  "cuff",
  "manset",
  "manchette",
  "puño"
 ],
 [
  "alas",
  "alas",
  "base",
  "tapak",
  "base",
  "base"
 ],
 [
  "bingkai rangka",
  "rangka",
  "frame",
  "rangka",
  "cadre",
  "marco"
 ],
 [
  "logam",
  "tampilan logam",
  "metallic appearance",
  "rupa logam",
  "aspect métallique",
  "aspecto metálico"
 ],
 [
  "kaca",
  "tampilan kaca",
  "glass-like appearance",
  "rupa kaca",
  "aspect du verre",
  "aspecto de vidrio"
 ],
 [
  "plastik",
  "tampilan plastik",
  "plastic-like appearance",
  "rupa plastik",
  "aspect plastique",
  "aspecto plástico"
 ],
 [
  "kain",
  "tampilan tekstil",
  "textile appearance",
  "rupa tekstil",
  "aspect textile",
  "aspecto textil"
 ],
 [
  "keramik porselen",
  "tampilan keramik",
  "ceramic appearance",
  "rupa seramik",
  "aspect céramique",
  "aspecto cerámico"
 ]
];
const modifiers = [
 [
  "kaca",
  "glass",
  "kaca",
  "verre",
  "vidrio"
 ],
 [
  "laboratorium lab",
  "laboratory",
  "makmal",
  "laboratoire",
  "laboratorio"
 ],
 [
  "tabung",
  "tube",
  "tiub",
  "tube",
  "tubo"
 ],
 [
  "pipet",
  "pipette",
  "pipet",
  "pipette",
  "pipeta"
 ],
 [
  "sampel",
  "sample",
  "sampel",
  "échantillon",
  "muestra"
 ],
 [
  "mikropipet",
  "micropipette",
  "mikropipet",
  "micropipette",
  "micropipeta"
 ],
 [
  "botol",
  "bottle",
  "botol",
  "flacon",
  "frasco"
 ],
 [
  "meja",
  "table",
  "meja",
  "table",
  "mesa"
 ],
 [
  "logam",
  "metal",
  "logam",
  "métal",
  "metal"
 ],
 [
  "vakum",
  "vacuum",
  "vakum",
  "vide",
  "vacío"
 ],
 [
  "ujung",
  "tip",
  "hujung",
  "embout",
  "punta"
 ],
 [
  "pelindung",
  "guard",
  "pelindung",
  "protection",
  "protección"
 ],
 [
  "air",
  "water",
  "air",
  "eau",
  "agua"
 ],
 [
  "tutup bertutup",
  "lid",
  "penutup",
  "couvercle",
  "tapa"
 ],
 [
  "filter filtrasi",
  "filtration",
  "penurasan",
  "filtration",
  "filtración"
 ],
 [
  "ruang",
  "chamber",
  "kebuk",
  "chambre",
  "cámara"
 ],
 [
  "bening",
  "transparent",
  "lutsinar",
  "transparent",
  "transparente"
 ],
 [
  "persegi",
  "quadrangular",
  "segi empat",
  "quadrangulaire",
  "cuadrangular"
 ],
 [
  "kantong",
  "bag",
  "beg",
  "sachet",
  "bolsa"
 ],
 [
  "vial",
  "vial",
  "vial",
  "fiole",
  "vial"
 ],
 [
  "pendingin",
  "cooling",
  "penyejukan",
  "refroidissement",
  "refrigeración"
 ],
 [
  "kabel",
  "cable",
  "kabel",
  "câble",
  "cable"
 ],
 [
  "segel",
  "seal",
  "pengedap",
  "joint",
  "sello"
 ],
 [
  "pemanas",
  "heating",
  "pemanasan",
  "chauffage",
  "calefacción"
 ],
 [
  "mikroskop",
  "microscope",
  "mikroskop",
  "microscope",
  "microscopio"
 ],
 [
  "baja",
  "steel",
  "keluli",
  "acier",
  "acero"
 ],
 [
  "pipa",
  "pipe",
  "paip",
  "tube",
  "tubo"
 ],
 [
  "penyimpanan",
  "storage",
  "penyimpanan",
  "stockage",
  "almacenamiento"
 ],
 [
  "katup",
  "valve",
  "injap",
  "vanne",
  "válvula"
 ],
 [
  "bola",
  "ball",
  "bebola",
  "bille",
  "bola"
 ],
 [
  "kepala",
  "head",
  "kepala",
  "tête",
  "cabezal"
 ],
 [
  "bundar bulat",
  "round",
  "bulat",
  "rond",
  "redondo"
 ],
 [
  "silinder",
  "cylindrical",
  "silinder",
  "cylindrique",
  "cilíndrico"
 ],
 [
  "rotor",
  "rotor",
  "rotor",
  "rotor",
  "rotor"
 ],
 [
  "plastik",
  "plastic",
  "plastik",
  "plastique",
  "plástico"
 ],
 [
  "klem",
  "clamp",
  "pengapit",
  "pince",
  "abrazadera"
 ],
 [
  "mikro",
  "micro",
  "mikro",
  "micro",
  "micro"
 ],
 [
  "ulir",
  "thread",
  "ulir",
  "filetage",
  "rosca"
 ],
 [
  "karet",
  "rubber",
  "getah",
  "caoutchouc",
  "goma"
 ],
 [
  "sentrifus",
  "centrifuge",
  "empar",
  "centrifugeuse",
  "centrífuga"
 ],
 [
  "suhu",
  "temperature",
  "suhu",
  "température",
  "temperatura"
 ],
 [
  "daya",
  "power",
  "kuasa",
  "alimentation",
  "alimentación"
 ],
 [
  "pengganti",
  "replacement part",
  "alat ganti",
  "pièce de rechange",
  "repuesto"
 ],
 [
  "preparat",
  "microscope slide",
  "slaid mikroskop",
  "lame de microscope",
  "portaobjetos"
 ],
 [
  "genggam",
  "handheld",
  "genggam",
  "à main",
  "de mano"
 ],
 [
  "digital",
  "digital",
  "digital",
  "numérique",
  "digital"
 ],
 [
  "silikon",
  "silicone",
  "silikon",
  "silicone",
  "silicona"
 ],
 [
  "magnetik",
  "magnetic",
  "magnet",
  "magnétique",
  "magnético"
 ],
 [
  "keramik",
  "ceramic",
  "seramik",
  "céramique",
  "cerámica"
 ],
 [
  "kerucut konis",
  "conical",
  "kon",
  "conique",
  "cónico"
 ],
 [
  "spiral",
  "spiral",
  "berpilin",
  "spirale",
  "espiral"
 ],
 [
  "manual",
  "manual",
  "manual",
  "manuel",
  "manual"
 ],
 [
  "elektrik listrik",
  "electric",
  "elektrik",
  "électrique",
  "eléctrico"
 ],
 [
  "elektronik",
  "electronic",
  "elektronik",
  "électronique",
  "electrónico"
 ],
 [
  "otomatis",
  "automatic",
  "automatik",
  "automatique",
  "automático"
 ],
 [
  "porselen",
  "porcelain",
  "porselin",
  "porcelaine",
  "porcelana"
 ],
 [
  "pipih datar",
  "flat",
  "rata",
  "plat",
  "plano"
 ],
 [
  "benang",
  "thread",
  "benang",
  "fil",
  "hilo"
 ],
 [
  "aluminium aluminum",
  "aluminium",
  "aluminium",
  "aluminium",
  "aluminio"
 ],
 [
  "polipropilena",
  "polypropylene",
  "polipropilena",
  "polypropylène",
  "polipropileno"
 ],
 [
  "kriogenik",
  "cryogenic",
  "kriogenik",
  "cryogénie",
  "criogenia"
 ],
 [
  "binokular",
  "binocular",
  "binokular",
  "binoculaire",
  "binocular"
 ],
 [
  "steril",
  "sterile",
  "steril",
  "stérile",
  "estéril"
 ],
 [
  "kecil mini",
  "small",
  "kecil",
  "petit format",
  "formato pequeño"
 ],
 [
  "panjang",
  "long",
  "panjang",
  "long",
  "largo"
 ],
 [
  "pendek",
  "short",
  "pendek",
  "court",
  "corto"
 ],
 [
  "besar",
  "large",
  "besar",
  "grand format",
  "formato grande"
 ],
 [
  "perak",
  "silver-coloured",
  "warna perak",
  "argenté",
  "plateado"
 ],
 [
  "biru",
  "blue",
  "biru",
  "bleu",
  "azul"
 ],
 [
  "hijau",
  "green",
  "hijau",
  "vert",
  "verde"
 ],
 [
  "merah",
  "red",
  "merah",
  "rouge",
  "rojo"
 ],
 [
  "hitam",
  "black",
  "hitam",
  "noir",
  "negro"
 ],
 [
  "putih",
  "white",
  "putih",
  "blanc",
  "blanco"
 ],
 [
  "pH",
  "pH",
  "pH",
  "pH",
  "pH"
 ],
 [
  "PTFE",
  "PTFE",
  "PTFE",
  "PTFE",
  "PTFE"
 ],
 [
  "PVC",
  "PVC",
  "PVC",
  "PVC",
  "PVC"
 ],
 [
  "NMR",
  "NMR",
  "NMR",
  "RMN",
  "RMN"
 ],
 [
  "PFA",
  "PFA",
  "PFA",
  "PFA",
  "PFA"
 ],
 [
  "PP",
  "PP",
  "PP",
  "PP",
  "PP"
 ]
];
const formats = {
 "Decant": [
  "Parfum dekant",
  "Decant",
  "Wangian dekant",
  "Décant de parfum",
  "Decant de perfume"
 ],
 "Botol Reguler": [
  "Botol reguler",
  "Regular bottle",
  "Botol biasa",
  "Flacon standard",
  "Frasco estándar"
 ],
 "Tester": [
  "Tester",
  "Tester",
  "Penguji wangian",
  "Testeur",
  "Probador"
 ],
 "Vial / Sample": [
  "Vial sampel",
  "Sample vial",
  "Vial sampel",
  "Échantillon en fiole",
  "Vial de muestra"
 ],
 "Miniatur": [
  "Miniatur",
  "Miniature",
  "Miniatur",
  "Miniature",
  "Miniatura"
 ],
 "Gift Set": [
  "Set hadiah",
  "Gift set",
  "Set hadiah",
  "Coffret cadeau",
  "Estuche de regalo"
 ],
 "Deodoran": [
  "Deodoran",
  "Deodorant",
  "Deodoran",
  "Déodorant",
  "Desodorante"
 ],
 "Body Mist": [
  "Semprotan tubuh",
  "Body mist",
  "Semburan badan",
  "Brume corporelle",
  "Bruma corporal"
 ],
 "Hair Mist": [
  "Semprotan rambut",
  "Hair mist",
  "Semburan rambut",
  "Brume capillaire",
  "Bruma capilar"
 ],
 "Segel Rusak": [
  "Segel rusak",
  "Damaged seal",
  "Pengedap rosak",
  "Scellé endommagé",
  "Precinto dañado"
 ],
 "Kotak Rusak": [
  "Kotak rusak",
  "Damaged carton",
  "Kotak rosak",
  "Boîte endommagée",
  "Caja dañada"
 ],
 "Designer": [
  "Parfum desainer",
  "Designer fragrance",
  "Wangian pereka",
  "Parfum de créateur",
  "Perfume de diseñador"
 ],
 "Niche": [
  "Parfum niche",
  "Niche fragrance",
  "Wangian khusus",
  "Parfum de niche",
  "Perfume de nicho"
 ],
 "Lokal": [
  "Parfum lokal",
  "Local fragrance",
  "Wangian tempatan",
  "Parfum de la catégorie locale",
  "Perfume de categoría local"
 ],
 "Timur Tengah": [
  "Parfum Timur Tengah",
  "Middle Eastern fragrance",
  "Wangian Timur Tengah",
  "Parfum du Moyen-Orient",
  "Perfume de Oriente Medio"
 ],
 "Luxury Fragrance": [
  "Parfum mewah",
  "Luxury fragrance",
  "Wangian mewah",
  "Parfum de luxe",
  "Perfume de lujo"
 ],
 "Miniso": [
  "Parfum Miniso",
  "Miniso fragrance",
  "Wangian Miniso",
  "Parfum Miniso",
  "Perfume Miniso"
 ],
 "Parfum": [
  "Parfum",
  "Fragrance",
  "Wangian",
  "Parfum",
  "Perfume"
 ],
 "Aksesoris": [
  "Aksesori parfum",
  "Fragrance accessory",
  "Aksesori wangian",
  "Accessoire de parfumerie",
  "Accesorio de perfumería"
 ],
 "Bundle": [
  "Paket gabungan",
  "Bundle",
  "Pakej gabungan",
  "Lot",
  "Lote"
 ]
};
const fragranceProfiles = {
 "decant": [
  "Dekant merupakan sebagian isi parfum yang dipindahkan dari wadah asal ke wadah lain. Nama parfum mengidentifikasi wewangiannya, sedangkan volume dekant mengidentifikasi porsinya. Bentuk wadah kecil dapat berbeda dari desain flakon reguler. Wadah itu sendiri tidak memberi informasi tentang ukuran botol asal, jenis tutup aslinya atau jumlah unit yang pernah dihasilkan dari botol tersebut.",
  "A decant is a portion of fragrance transferred from its original container into a separate vessel. The fragrance name identifies the scent, while the decant volume identifies the portion. The smaller container can differ from the retail flacon. It does not identify the source bottle's size, the original closure or the number of portions taken from that bottle.",
  "Dekant ialah sebahagian wangian yang dipindahkan daripada bekas asal ke bekas lain. Nama wangian mengenal pasti harumannya, manakala isi padu dekant mengenal pasti bahagiannya. Botol kecil boleh berbeza daripada flakon runcit. Bekas tersebut tidak menerangkan saiz botol asal, jenis penutup asal atau jumlah bahagian yang diambil daripada botol itu.",
  "Un décant correspond à une portion de parfum transvasée du contenant initial dans un autre récipient. Le nom identifie la fragrance et le volume identifie la portion. Le petit contenant peut différer du flacon de vente. Sa forme ne renseigne ni sur la taille du flacon d’origine, ni sur sa fermeture, ni sur le nombre de portions prélevées.",
  "Un decant es una porción de perfume trasladada desde el envase original a otro recipiente. El nombre identifica la fragancia y el volumen identifica la porción. El recipiente pequeño puede diferir del frasco comercial. Su forma no indica el tamaño del frasco de origen, su cierre ni el número de porciones extraídas."
 ],
 "regular": [
  "Botol reguler mengacu pada penyajian parfum dalam flakon untuk varian yang tercantum. Satu nama parfum dapat mencakup beberapa ukuran flakon. Bentuk luar atau perbandingan tinggi botol dengan tutupnya membantu mengenali keluarga kemasan, tetapi tidak menetapkan isi bersih. Keterangan botol reguler juga tidak menetapkan bentuk dus, sistem isi ulang atau jumlah semprotan per botol.",
  "A regular bottle identifies the presentation of the listed variant in a retail flacon. A fragrance name can appear on several bottle sizes. The outline and the height of the cap relative to the body may identify a packaging family, but do not establish net contents. The regular-bottle designation alone says nothing about the carton, refill mechanism or sprays per bottle.",
  "Botol biasa merujuk persembahan varian wangian dalam flakon runcit. Satu nama wangian boleh hadir dalam beberapa saiz botol. Garis luar dan tinggi penutup berbanding badan membantu mengecam keluarga pembungkusan tetapi tidak menetapkan kandungan bersih. Keterangan botol biasa juga tidak menetapkan bentuk kotak, mekanisme isi semula atau bilangan semburan.",
  "Le flacon standard désigne la présentation commerciale de la variante indiquée. Un nom de parfum peut figurer sur plusieurs contenances. La silhouette et la hauteur du bouchon par rapport au corps aident à reconnaître une gamme d’emballages, sans établir le contenu net. La mention du flacon standard ne précise ni l’étui, ni le mécanisme de recharge, ni le nombre de pulvérisations.",
  "El frasco estándar identifica la presentación comercial de la variante. Un mismo nombre puede aparecer en varios tamaños de frasco. La silueta y la altura del tapón respecto al cuerpo ayudan a reconocer una familia de envases, pero no establecen el contenido neto. Esta designación tampoco precisa el estuche, el mecanismo de recarga ni el número de pulverizaciones."
 ],
 "tester": [
  "Sebutan tester menjelaskan peruntukan unit sebagai contoh pengenalan produk. Penamaan ini terpisah dari nama varian, konsentrasi dan volume. Bentuk botol dapat menyerupai flakon reguler, sementara rincian tutup, dus atau penanda pada kemasan bergantung pada edisinya. Kata tester saja tidak menunjukkan tingkat isi, kondisi segel atau perubahan pada formulanya.",
  "The tester designation identifies a unit intended to demonstrate a product. It is separate from the variant name, concentration and volume. Its bottle may resemble the regular flacon, while the cap, carton or marking depends on the edition. The term tester by itself does not establish the fill level, seal condition or a change of formula.",
  "Istilah penguji menerangkan tujuan unit untuk memperkenalkan produk. Istilah ini berasingan daripada nama varian, kepekatan dan isi padu. Botolnya boleh menyerupai flakon biasa, tetapi penutup, kotak dan penandaan bergantung pada edisi. Istilah penguji sahaja tidak menentukan tahap isian, keadaan pengedap atau perubahan formula.",
  "La mention testeur identifie une unité destinée à la présentation du produit. Elle se distingue du nom de la variante, de la concentration et du volume. Le flacon peut ressembler à la présentation standard, tandis que le bouchon, l’étui et le marquage dépendent de l’édition. Cette mention ne précise à elle seule ni le niveau de remplissage, ni l’état du scellé, ni une modification de formule.",
  "La denominación probador identifica una unidad destinada a presentar el producto. Es independiente del nombre de la variante, la concentración y el volumen. El frasco puede parecerse al estándar, mientras que el tapón, el estuche y las marcas dependen de la edición. El término probador no establece por sí solo el nivel de llenado, el estado del precinto ni cambios de fórmula."
 ],
 "sample": [
  "Vial sampel merupakan penyajian contoh dalam wadah kecil. Nama parfum mengacu pada wewangian di dalamnya, sedangkan istilah vial menjelaskan wadah contoh. Bentuk penerapan dapat berbeda antarvial dan tidak selalu mengikuti mekanisme flakon reguler. Keterangan vial juga tidak menetapkan bahwa sampel ini merupakan miniatur dengan desain botol yang sama atau bahwa ada dus tertentu.",
  "A sample vial presents a small fragrance sample. The perfume name identifies the scent, while vial describes the sample container. Application mechanisms can vary and need not follow the regular flacon. The vial designation does not establish that this sample is a miniature replica of the full-size bottle or that it includes a particular carton.",
  "Vial sampel membentangkan contoh wangian dalam bekas kecil. Nama wangian merujuk harumannya, manakala vial merujuk bekas sampel. Kaedah pemakaian boleh berlainan dan tidak semestinya mengikut mekanisme flakon biasa. Istilah vial tidak bermakna botol itu salinan miniatur botol biasa atau dilengkapi kotak tertentu.",
  "L’échantillon en fiole présente une petite quantité de fragrance. Le nom de parfum identifie la fragrance et le mot fiole décrit le récipient. Le mode d’application peut varier et ne suit pas nécessairement celui du flacon standard. La mention de fiole n’implique ni une réplique miniature du grand flacon, ni la présence d’un étui déterminé.",
  "Un vial presenta una pequeña muestra de fragancia. El nombre identifica el perfume, mientras que vial describe el recipiente de muestra. El modo de aplicación puede variar y no tiene por qué reproducir el del frasco estándar. La mención de vial no establece que sea una réplica en miniatura del frasco grande ni que incluya un estuche concreto."
 ],
 "mini": [
  "Miniatur menjelaskan ukuran penyajian yang lebih kecil dalam lini parfum. Istilah ini membantu membedakannya dari dekant yang berasal dari pemindahan isi botol. Bentuk miniatur bisa mengikuti tema flakon reguler, tetapi mekanisme penutup, skala hiasan dan cara pengeluaran isi dapat berbeda. Nama miniatur sendiri tidak memberikan volume dalam mililiter.",
  "A miniature is a smaller presentation within a fragrance line. The term distinguishes it from a decant transferred out of another bottle. A miniature can echo the regular flacon's design while differing in closure, scale of decoration or dispensing mechanism. The word miniature alone does not specify a millilitre volume.",
  "Miniatur menerangkan persembahan bersaiz kecil dalam satu barisan wangian. Istilah ini membezakannya daripada dekant yang dipindahkan daripada botol lain. Bentuk miniatur mungkin menyerupai flakon biasa, namun penutup, skala hiasan dan mekanisme pengeluaran isi boleh berbeza. Nama miniatur sahaja tidak memberikan angka mililiter.",
  "Une miniature est une présentation réduite d’une ligne de parfum. Ce terme la distingue d’un décant transvasé depuis un autre flacon. Elle peut reprendre le dessin du grand flacon avec une fermeture, une échelle décorative ou un système de distribution différents. Le mot miniature ne définit pas à lui seul le volume en millilitres.",
  "Una miniatura es una presentación pequeña dentro de una línea de perfumes. Se distingue de un decant trasvasado desde otro frasco. Puede reproducir el diseño del frasco estándar con cambios de cierre, escala decorativa o dosificación. La palabra miniatura por sí sola no identifica un volumen en mililitros."
 ],
 "set": [
  "Dalam satu set, nama parfum dapat menamai keseluruhan paket, sementara tiap komponen mempunyai jenis dan volume sendiri. Penulisan dengan tanda tambah mengelompokkan beberapa isi, dan angka perkalian menyatakan jumlah unit dengan ukuran yang sama. Jumlah unit, volume tiap unit dan total isi menjawab pertanyaan berbeda. Satu angka pada judul tidak cukup untuk menetapkan ukuran seluruh komponen.",
  "In a set, the fragrance name may identify the whole presentation while each component has its own type and volume. A plus sign groups components and a multiplication sign indicates multiple units of a stated size. Unit count, volume per unit and total content describe different things. A single number in the title cannot determine the size of every component.",
  "Dalam satu set, nama wangian boleh menamakan seluruh pakej sedangkan setiap komponen mempunyai jenis dan isi padu sendiri. Tanda tambah menghimpunkan komponen dan tanda darab menandakan beberapa unit pada saiz tertentu. Bilangan unit, isi padu setiap unit dan jumlah kandungan membawa maksud berlainan. Satu angka dalam tajuk tidak menentukan saiz semua komponen.",
  "Dans un coffret, le nom du parfum peut désigner l’ensemble alors que chaque composant possède sa nature et sa contenance. Un signe plus sépare les composants et une multiplication indique plusieurs unités d’un volume donné. Le nombre de pièces, le volume unitaire et le contenu total répondent à des questions distinctes. Un chiffre isolé dans le titre ne définit pas toutes les contenances.",
  "En un estuche, el nombre del perfume puede identificar el conjunto mientras que cada componente tiene su tipo y volumen. El signo más agrupa componentes y la multiplicación indica varias unidades del tamaño escrito. El número de unidades, el volumen unitario y el contenido total describen cosas distintas. Una cifra aislada en el título no determina el tamaño de todos los componentes."
 ],
 "other": [
  "Sebutan pada entri mengidentifikasi satu varian dalam kelompok wewangian dan produk terkait. Nama lini yang sama dapat muncul pada beberapa bentuk kemasan, ukuran atau produk pendamping. Keterangan kategori menyebutkan cara sumber mengelompokkan barang. Kategori itu sendiri tidak menetapkan model botol, isi suatu set, jenis aplikator atau kondisi fisik kemasan.",
  "The designation identifies one variant among fragrances and related products. A line name can appear on different presentations, sizes or accompanying articles. The category records how the source groups the item. That category alone does not establish the bottle design, contents of a set, applicator type or physical condition of the packaging.",
  "Nama ini mengenal pasti satu varian dalam kumpulan wangian dan produk berkaitan. Nama barisan yang sama boleh muncul pada bentuk pembungkusan, saiz atau produk pelengkap berlainan. Kategori menyatakan cara sumber mengelaskan item. Kategori itu sahaja tidak menetapkan reka bentuk botol, isi set, jenis aplikator atau keadaan pembungkusan.",
  "La désignation identifie une variante parmi les parfums et articles associés. Une même ligne peut apparaître sous plusieurs présentations, tailles ou produits complémentaires. La catégorie reprend le classement de l’article dans la source. Elle ne définit pas à elle seule le dessin du flacon, le contenu d’un coffret, le type d’applicateur ou l’état de l’emballage.",
  "La denominación identifica una variante entre perfumes y productos relacionados. Una línea puede incluir distintas presentaciones, tamaños o artículos complementarios. La categoría recoge la clasificación del artículo en la fuente. Por sí sola no establece el diseño del frasco, el contenido del estuche, el tipo de aplicador ni el estado del envase."
 ],
 "condition": [
  "Keterangan kondisi melekat pada kemasan yang disebut dalam nama varian. Kondisi segel dan kondisi kotak menjelaskan bagian berbeda. Keterangan tersebut tidak mengidentifikasi adanya kehilangan isi, perubahan cairan atau kerusakan flakon. Nama parfum, volume dan konsentrasi tetap merupakan bidang identitas yang perlu dibaca secara terpisah.",
  "The condition note applies to the packaging element named for this variant. A seal and a carton are separate elements. The note does not establish loss of contents, a change in the liquid or damage to the flacon. The fragrance name, volume and concentration remain distinct elements of the variant's identity.",
  "Catatan keadaan merujuk bahagian pembungkusan yang dinamakan bagi varian ini. Pengedap dan kotak ialah unsur berlainan. Catatan tersebut tidak menetapkan kehilangan kandungan, perubahan cecair atau kerosakan flakon. Nama wangian, isi padu dan kepekatan merupakan unsur identiti berasingan.",
  "La mention d’état s’applique à l’élément d’emballage nommé pour cette variante. Le scellé et l’étui sont distincts. La mention n’établit ni perte de contenu, ni modification du liquide, ni détérioration du flacon. Le nom de parfum, le volume et la concentration restent des éléments d’identité séparés.",
  "La nota de estado se refiere al elemento de envase citado en la variante. El precinto y la caja son elementos distintos. La nota no establece pérdida de contenido, cambios en el líquido ni daños en el frasco. El nombre, el volumen y la concentración siguen siendo elementos independientes de la identidad."
 ],
 "mist": [
  "Istilah semprotan merujuk pada bentuk penyajian produk. Nama varian membedakan produk rambut dari produk tubuh walaupun dua barang dalam satu lini dapat menggunakan tema kemasan serupa. Bentuk kepala semprot menjelaskan wadah dan mekanisme keluarnya isi. Bentuk tersebut sendiri tidak mengidentifikasi formula, ukuran tetesan atau konsentrasi bahan pewangi.",
  "The mist designation identifies the product presentation. The variant name distinguishes a hair product from a body product even when both share a packaging theme within one line. The spray head concerns the container and delivery mechanism. Its form does not identify the formula, droplet size or concentration of fragrance material.",
  "Istilah semburan mengenal pasti bentuk persembahan produk. Nama varian membezakan produk rambut daripada produk badan walaupun kedua-duanya mempunyai tema pembungkusan sama. Kepala semburan menerangkan bekas dan mekanisme penghantaran. Bentuknya tidak menentukan formula, saiz titisan atau kepekatan bahan wangian.",
  "La mention de brume identifie une présentation. Le nom de variante distingue un produit capillaire d’un produit corporel, même s’ils partagent un thème d’emballage. La tête de pulvérisation relève du contenant et du système de distribution. Sa forme n’indique ni la formule, ni la taille des gouttelettes, ni la concentration en substances parfumantes.",
  "La mención de bruma identifica una presentación. El nombre de variante distingue un producto capilar de uno corporal aunque compartan diseño de envase. El cabezal pulverizador corresponde al recipiente y al mecanismo de distribución. Su forma no identifica la fórmula, el tamaño de las gotas ni la concentración de materias aromáticas."
 ],
 "accessory": [
  "Aksesori perjalanan berhubungan dengan wadah atau cara membawa barang. Angka ukuran pada nama dapat menjelaskan kapasitas wadah. Kapasitas dan jumlah cairan yang termasuk merupakan dua informasi berbeda. Nama aksesori saja tidak menetapkan adanya isi parfum, bahan pewangi tertentu atau flakon utama dalam penyajian tersebut.",
  "A travel accessory concerns a container or a way of carrying an item. A size in the designation can describe the capacity of a container. Capacity and the quantity of liquid included are different facts. The name of an accessory alone does not establish that fragrance liquid, a particular formula or a full-size flacon is included.",
  "Aksesori perjalanan merujuk bekas atau cara membawa sesuatu barang. Saiz dalam nama boleh menerangkan kapasiti bekas. Kapasiti dan jumlah cecair yang disertakan ialah maklumat berlainan. Nama aksesori sahaja tidak menentukan sama ada persembahan termasuk wangian, formula tertentu atau flakon bersaiz biasa.",
  "Un accessoire de voyage concerne un contenant ou un mode de transport. Une taille dans la désignation peut exprimer la capacité d’un récipient. La capacité et la quantité de liquide incluse sont distinctes. Le nom d’accessoire seul ne confirme ni la présence de parfum liquide, ni une formule particulière, ni un grand flacon.",
  "Un accesorio de viaje se refiere a un recipiente o a una forma de transportar un artículo. El tamaño indicado puede describir la capacidad del envase. La capacidad y la cantidad de líquido incluida son datos distintos. El nombre de un accesorio no establece que incluya perfume, una fórmula determinada ni un frasco de tamaño estándar."
 ],
 "deodorant": [
  "Deodoran dalam lini wewangian mempunyai nama produk sendiri, walaupun dapat memakai nama lini yang sama dengan parfum. Penamaan stik, bila tercantum, menjelaskan bentuk penyajian. Massa bersih dalam gram dan volume cairan dalam mililiter merupakan besaran berbeda. Desain wadah, jenis penutup dan mekanisme dasar tidak memberikan ukuran untuk komposisi atau kinerja produk.",
  "A deodorant in a fragrance line is a separate product even when it shares the perfume's line name. Where the designation specifies a stick, that word describes its presentation. Net mass in grams and liquid volume in millilitres are different quantities. The container, closure or base mechanism does not quantify composition or performance.",
  "Deodoran dalam barisan wangian merupakan produk tersendiri walaupun menggunakan nama barisan yang sama. Istilah stik, apabila dinyatakan, menerangkan bentuk persembahan. Jisim bersih dalam gram dan isi padu cecair dalam mililiter ialah kuantiti berlainan. Bekas, penutup dan mekanisme tapak tidak mengukur komposisi atau prestasi produk.",
  "Un déodorant d’une ligne parfumée constitue un produit à part entière même s’il reprend le nom de la ligne. Le mot stick, lorsqu’il figure dans la désignation, précise la présentation. Masse nette en grammes et volume liquide en millilitres sont des grandeurs distinctes. Le contenant, la fermeture et le mécanisme de base ne quantifient ni la composition ni la performance.",
  "Un desodorante de una línea perfumada es un producto propio aunque comparta el nombre de la línea. La mención de barra, cuando aparece, describe su presentación. La masa neta en gramos y el volumen de líquido en mililitros son magnitudes distintas. El envase, el cierre y el mecanismo de la base no cuantifican la composición ni las prestaciones."
 ]
};
const copy = {
 "labIntro": [
  "{name} termasuk dalam kelompok {cat}. Daftar produk memberikan nama rujukan “{source}” dan nomor {ref}. Nama rujukan menghubungkan istilah katalog dengan model atau kelompok varian yang tercantum pada sumber.",
  "{name} belongs to the category {cat}. The product list gives the reference designation “{source}” and the reference {ref}. This wording links the catalogue label to the model or variant group in the source.",
  "{name} tergolong dalam kategori {cat}. Senarai produk memberikan nama rujukan “{source}” dan nombor {ref}. Nama rujukan ini memadankan label katalog dengan model atau kumpulan varian dalam sumber.",
  "{name} figure dans la catégorie « {cat} ». La liste de produits donne la désignation de référence « {source} » et le numéro {ref}. Cette désignation relie l’intitulé du catalogue au modèle ou au groupe de variantes de la source.",
  "{name} figura en la categoría «{cat}». La lista de productos indica la denominación de referencia «{source}» y el número {ref}. Ese nombre vincula el título del catálogo con el modelo o el grupo de variantes de la fuente."
 ],
 "features": [
  "Ciri yang disebut pada keterangan gambar mencakup {features}.",
  "The illustration description identifies the following visual features: {features}.",
  "Keterangan ilustrasi menyenaraikan ciri visual berikut: {features}.",
  "La description de l’illustration relève les caractéristiques visuelles suivantes : {features}.",
  "La descripción de la ilustración identifica estos rasgos visibles: {features}."
 ],
 "visualBasis": [
  "Ilustrasi katalog membantu membedakan bentuk keseluruhan, batas antarkomponen dan orientasinya. Sudut pandang dan pencahayaan dapat mengubah kesan panjang atau warna. Gambar sumber merupakan rekonstruksi visual; ukuran gambar dalam piksel menjelaskan berkas ilustrasinya, sedangkan dimensi fisik produk memerlukan angka dan satuan ukuran pada spesifikasi model.",
  "The catalogue illustration helps identify the outline, boundaries between parts and their orientation. Perspective and lighting can change apparent length or colour. The source image is a visual reconstruction. Its pixel dimensions describe the illustration file; physical dimensions require measurements with units in the model specification.",
  "Ilustrasi katalog membantu mengenal garis luar, sempadan antara bahagian dan orientasi. Perspektif dan pencahayaan boleh mengubah panjang atau warna yang kelihatan. Gambar sumber merupakan binaan visual. Dimensi piksel menerangkan fail ilustrasi, manakala dimensi fizikal produk memerlukan ukuran berserta unit pada spesifikasi model.",
  "L’illustration du catalogue renseigne sur la silhouette, les limites entre les pièces et leur orientation. Perspective et éclairage peuvent modifier la longueur ou la couleur apparente. L’image source est une reconstitution visuelle. Ses dimensions en pixels décrivent le fichier graphique ; les dimensions physiques nécessitent des mesures accompagnées de leurs unités dans la spécification du modèle.",
  "La ilustración del catálogo ayuda a identificar el contorno, los límites entre piezas y su orientación. La perspectiva y la iluminación pueden modificar la longitud o el color aparentes. La fuente presenta una reconstrucción visual. Sus dimensiones en píxeles describen el archivo gráfico; las dimensiones físicas requieren medidas con unidades en la especificación del modelo."
 ],
 "labVariants": [
  "Penamaan pemasok mempertahankan penanda seri, singkatan bahan atau kode varian bila sumber mencantumkannya. Saat membandingkan dengan nama yang mirip, periksa bagian setelah nama keluarga produk. Sufiks yang berbeda dapat mengidentifikasi bagian atau ukuran lain. Entri {code} merujuk pada nama dan nomor rujukan di atas sebagai satu kesatuan.",
  "The supplier designation preserves series markers, material abbreviations or variant codes when the source includes them. When comparing similar names, consider the terms that follow the family name. A different suffix can identify a different component or size. Entry {code} refers to the combination of designation and reference number given above.",
  "Penamaan pembekal mengekalkan tanda siri, singkatan bahan atau kod varian apabila sumber menyatakannya. Apabila membandingkan nama yang hampir serupa, perhatikan perkataan selepas nama keluarga produk. Akhiran berlainan boleh menandakan komponen atau saiz berbeza. Entri {code} merujuk gabungan nama dan nombor rujukan di atas.",
  "La désignation du fournisseur conserve les repères de série, abréviations de matériau ou codes de variante présents dans la source. Pour rapprocher deux noms voisins, il faut aussi considérer les termes suivant le nom de famille du produit. Un autre suffixe peut distinguer une pièce ou une taille. L’entrée {code} correspond à l’association de la désignation et de la référence ci-dessus.",
  "La denominación del proveedor conserva las marcas de serie, abreviaturas de materiales y códigos de variante presentes en la fuente. Al comparar nombres parecidos, también importan los términos posteriores al nombre de la familia. Un sufijo distinto puede distinguir otra pieza u otro tamaño. La entrada {code} corresponde a la combinación de denominación y referencia indicada arriba."
 ],
 "perfIntro": [
  "{name}. Entri {code} menggunakan kategori “{cat}”. Identitas varian mencakup nama wewangian dan keterangan penyajiannya. Nama yang mirip pada botol, dekant, vial atau set hadiah dapat merujuk pada varian dengan ukuran atau konsentrasi berbeda.",
  "{name}. Entry {code} uses the category “{cat}”. The variant identity combines its fragrance name with the presentation information. Similar names on a bottle, decant, sample vial or gift set can refer to presentations with different volumes or concentrations.",
  "{name}. Entri {code} menggunakan kategori “{cat}”. Identiti varian menggabungkan nama wangian dengan maklumat persembahannya. Nama serupa pada botol, dekant, vial atau set hadiah boleh merujuk kepada varian dengan isi padu atau kepekatan berlainan.",
  "{name}. L’entrée {code} relève de la catégorie « {cat} ». Le nom de la fragrance et les indications de présentation forment l’identité de la variante. Des noms proches sur un flacon, un décant, une fiole ou un coffret peuvent correspondre à des volumes ou des concentrations différents.",
  "{name}. La entrada {code} utiliza la categoría «{cat}». El nombre de la fragancia y su presentación identifican la variante. Nombres parecidos en frascos, decants, viales o estuches pueden corresponder a volúmenes o concentraciones distintos."
 ],
 "volume": [
  "Sumber mencantumkan isi {v}. Angka ini menjelaskan volume yang tertulis untuk penyajian tersebut. Ukuran luar wadah mencakup dinding, ruang di atas cairan dan elemen kemasan, sehingga tidak dapat menggantikan angka isi bersih.",
  "The source lists the contents as {v}. This is the volume information for the stated presentation. The outside of a container includes its walls, headspace and packaging elements, so its dimensions cannot be substituted for a net-content figure.",
  "Sumber mencatatkan isi {v}. Angka ini menerangkan isi padu bagi persembahan berkenaan. Ukuran luar bekas turut merangkumi dinding, ruang di atas cecair dan unsur pembungkusan, maka ukuran tersebut tidak boleh menggantikan nilai kandungan bersih.",
  "La source indique un contenu de {v}. Cette indication de volume concerne la présentation décrite. Les dimensions extérieures englobent les parois, l’espace libre au-dessus du liquide et les éléments d’emballage ; elles ne remplacent donc pas l’indication du contenu net.",
  "La fuente indica un contenido de {v}. Este dato de volumen corresponde a la presentación descrita. Las dimensiones externas incluyen las paredes, el espacio libre sobre el líquido y los elementos del envase, por lo que no sustituyen al contenido neto."
 ],
 "noVolume": [
  "Sumber tidak memberikan nilai isi bersih yang berdiri sendiri pada kolom volume. Ukuran contoh atau botol yang tampak dalam ilustrasi tidak menetapkan berapa mililiter cairan yang dimuat. Karena itu tidak ada angka tambahan yang dapat dilekatkan pada varian ini berdasarkan kemiripan bentuk dengan kemasan lain.",
  "The source gives no separate net-content value in its volume field. The apparent size of a sample or bottle in an illustration cannot establish the number of millilitres it contains. Resemblance to another presentation therefore provides no basis for assigning an additional volume to this variant.",
  "Sumber tidak memberikan nilai kandungan bersih berasingan pada ruangan isi padu. Saiz sampel atau botol dalam ilustrasi tidak menentukan bilangan mililiter cecair. Oleh itu persamaan dengan bentuk pembungkusan lain tidak memberikan asas untuk menambah nilai isi padu bagi varian ini.",
  "La source ne donne pas de valeur distincte de contenu net dans le champ du volume. La taille apparente d’une fiole ou d’un flacon dans l’illustration ne permet pas d’établir sa contenance. La ressemblance avec un autre conditionnement ne justifie donc aucune valeur de volume supplémentaire pour cette variante.",
  "La fuente no proporciona un contenido neto independiente en el campo de volumen. El tamaño aparente de una muestra o un frasco en la ilustración no determina cuántos mililitros contiene. Por tanto, la semejanza con otro envase no justifica añadir una cifra de volumen a esta variante."
 ],
 "conc": [
  "Penamaan konsentrasi pada data adalah {c}. Istilah tersebut membedakan penamaan formulanya dari ukuran isi dan jenis wadah. Nama konsentrasi tidak memberikan persentase bahan pewangi secara pasti, daftar komposisi, piramida aroma atau lama wangi pada kulit. Deskripsi ini hanya menggunakan penamaan yang menyertai varian tersebut.",
  "The source gives the concentration designation {c}. This identifies the naming of the formulation separately from the amount and container type. A concentration name does not specify an exact percentage of aromatic material, a composition, a note pyramid or duration on the skin. The designation here belongs to the individual variant.",
  "Data memberikan penamaan kepekatan {c}. Istilah ini membezakan penamaan formulasi daripada kuantiti dan jenis bekas. Nama kepekatan tidak memberikan peratus bahan aroma yang tepat, senarai ramuan, susunan nota wangian atau tempoh bau pada kulit. Penamaan di sini merujuk kepada varian berkenaan.",
  "La source donne la désignation de concentration {c}. Cette mention distingue l’appellation de la formule de la quantité et du type de contenant. Une désignation de concentration ne donne pas de pourcentage aromatique exact, de composition, de pyramide olfactive ni de durée sur la peau. Elle se rapporte ici à la variante indiquée.",
  "La fuente da la denominación de concentración {c}. Esta mención distingue el nombre de la formulación de la cantidad y del tipo de recipiente. Una denominación de concentración no establece el porcentaje aromático exacto, la composición, la pirámide olfativa ni la duración en la piel. Aquí corresponde a la variante indicada."
 ],
 "noConc": [
  "Kolom konsentrasi tidak memberikan penamaan formula khusus untuk entri ini. Nama lini dan bentuk kemasan merupakan informasi yang terpisah dari penamaan formula. Menyamakan dengan konsentrasi dari barang lain yang memakai nama lini serupa dapat menghasilkan identifikasi varian yang keliru.",
  "The concentration field gives no separate formulation designation for this entry. A line name and packaging format are distinct from the formulation name. Assigning a concentration from a similar name elsewhere in the line could therefore identify the wrong variant.",
  "Ruangan kepekatan tidak memberikan nama formulasi khusus bagi entri ini. Nama barisan dan bentuk pembungkusan berbeza daripada penamaan formulasi. Menggunakan kepekatan item lain yang mempunyai nama serupa dalam barisan yang sama boleh menyebabkan varian tersalah dikenal pasti.",
  "Le champ de concentration n’attribue pas de désignation distincte de formule à cette entrée. Le nom de ligne et le type d’emballage sont deux informations indépendantes de l’appellation de la formule. Reprendre la concentration d’un autre article au nom proche pourrait donc conduire à identifier la mauvaise variante.",
  "El campo de concentración no da una denominación independiente de fórmula para esta entrada. El nombre de línea y el envase son datos distintos de la denominación de la fórmula. Asignar la concentración de otro artículo de nombre parecido podría llevar a identificar una variante equivocada."
 ],
 "seg": [
  "Sumber mengelompokkan varian pada segmen {s}. Segmen menjelaskan pengelompokan katalog; nama tersebut tidak merinci komposisi atau daftar bahan.",
  "The source classifies the variant in the {s} segment. This describes a catalogue grouping and does not identify an ingredient list or composition.",
  "Sumber mengelaskan varian dalam segmen {s}. Segmen menerangkan pengelasan katalog dan tidak mengenal pasti senarai ramuan atau komposisinya.",
  "La source classe la variante dans le segment « {s} ». Ce repère correspond au classement du catalogue et ne constitue ni une composition ni une liste d’ingrédients.",
  "La fuente clasifica la variante en el segmento «{s}». Esta indicación describe una agrupación del catálogo y no identifica una lista de ingredientes ni una composición."
 ],
 "noSeg": [
  "Kolom segmen tidak menetapkan kelompok pengguna tersendiri untuk entri ini. Nama varian tetap menjadi penanda untuk membedakannya dari penyajian lain dalam lini yang sama.",
  "The segment field does not assign a separate audience group to this entry. The variant name remains the reference for distinguishing it from other presentations in the same line.",
  "Ruangan segmen tidak menetapkan kumpulan pengguna tersendiri bagi entri ini. Nama varian kekal sebagai rujukan untuk membezakannya daripada persembahan lain dalam barisan sama.",
  "Le champ de segment ne définit pas de groupe de public distinct pour cette entrée. Le nom de la variante reste le repère pour la distinguer des autres présentations de la même ligne.",
  "El campo de segmento no asigna un grupo de público independiente a esta entrada. El nombre de la variante sigue siendo la referencia para distinguirla de otras presentaciones de la misma línea."
 ]
};
const labels = {
 "code": [
  "Kode katalog",
  "Catalogue code",
  "Kod katalog",
  "Code de catalogue",
  "Código de catálogo"
 ],
 "topic": [
  "Kategori",
  "Category",
  "Kategori",
  "Catégorie",
  "Categoría"
 ],
 "ref": [
  "Referensi",
  "Reference",
  "Rujukan",
  "Référence",
  "Referencia"
 ],
 "model": [
  "Penamaan sumber",
  "Source designation",
  "Nama dalam sumber",
  "Désignation source",
  "Denominación de origen"
 ],
 "visual": [
  "Ciri ilustrasi",
  "Illustration features",
  "Ciri ilustrasi",
  "Caractéristiques illustrées",
  "Rasgos de la ilustración"
 ],
 "volume": [
  "Isi",
  "Contents",
  "Kandungan",
  "Contenu",
  "Contenido"
 ],
 "concentration": [
  "Konsentrasi",
  "Concentration",
  "Kepekatan",
  "Concentration",
  "Concentración"
 ],
 "segment": [
  "Segmen",
  "Segment",
  "Segmen",
  "Segment",
  "Segmento"
 ],
 "catalog": [
  "Katalog",
  "Catalogue",
  "Katalog",
  "Catalogue",
  "Catálogo"
 ],
 "fragrance": [
  "Wewangian",
  "Fragrances",
  "Wangian",
  "Parfumerie",
  "Perfumería"
 ],
 "lab": [
  "Laboratorium",
  "Laboratory",
  "Makmal",
  "Laboratoire",
  "Laboratorio"
 ],
 "pria": [
  "pria",
  "men",
  "lelaki",
  "homme",
  "hombre"
 ],
 "wanita": [
  "wanita",
  "women",
  "wanita",
  "femme",
  "mujer"
 ],
 "unisex": [
  "uniseks",
  "unisex",
  "uniseks",
  "mixte",
  "unisex"
 ]
};
const pictureObjects = [
 [
  "kondensor",
  "kondensor",
  "condenser",
  "pemeluwap",
  "réfrigérant",
  "condensador"
 ],
 [
  "rak",
  "rak",
  "rack",
  "rak",
  "portoir",
  "gradilla"
 ],
 [
  "lubang",
  "lubang",
  "opening",
  "bukaan",
  "ouverture",
  "abertura"
 ],
 [
  "nosel",
  "nosel",
  "nozzle",
  "muncung",
  "buse",
  "boquilla"
 ],
 [
  "konektor",
  "konektor",
  "connector",
  "penyambung",
  "connecteur",
  "conector"
 ],
 [
  "kaki",
  "kaki",
  "foot",
  "kaki",
  "pied",
  "pata"
 ],
 [
  "baris",
  "baris",
  "row",
  "baris",
  "rangée",
  "fila"
 ],
 [
  "pintu",
  "pintu",
  "door",
  "pintu",
  "porte",
  "puerta"
 ],
 [
  "port",
  "port",
  "port",
  "port",
  "orifice",
  "puerto"
 ],
 [
  "tombol",
  "tombol",
  "button",
  "butang",
  "bouton",
  "botón"
 ],
 [
  "cabang",
  "cabang",
  "branch",
  "cabang",
  "embranchement",
  "derivación"
 ],
 [
  "kenop",
  "kenop",
  "knob",
  "tombol putar",
  "molette",
  "mando"
 ],
 [
  "roda",
  "roda",
  "wheel",
  "roda",
  "roue",
  "rueda"
 ],
 [
  "slot",
  "slot",
  "slot",
  "slot",
  "fente",
  "ranura"
 ],
 [
  "sumur",
  "sumur",
  "well",
  "telaga",
  "puits",
  "pocillo"
 ],
 [
  "spiral",
  "spiral",
  "spiral",
  "gegelung",
  "spirale",
  "espiral"
 ],
 [
  "pegangan gagang",
  "pegangan",
  "handle",
  "pemegang",
  "poignée",
  "mango"
 ],
 [
  "tutup",
  "tutup",
  "lid",
  "penutup",
  "couvercle",
  "tapa"
 ],
 [
  "tabung",
  "tabung",
  "tube",
  "tiub",
  "tube",
  "tubo"
 ],
 [
  "layar",
  "layar",
  "screen",
  "skrin",
  "écran",
  "pantalla"
 ],
 [
  "panel",
  "panel",
  "panel",
  "panel",
  "panneau",
  "panel"
 ],
 [
  "pelat",
  "pelat",
  "plate",
  "plat",
  "plaque",
  "placa"
 ],
 [
  "alas",
  "alas",
  "base",
  "tapak",
  "base",
  "base"
 ],
 [
  "badan bodi",
  "badan",
  "body",
  "badan",
  "corps",
  "cuerpo"
 ],
 [
  "tuas",
  "tuas",
  "lever",
  "tuil",
  "levier",
  "palanca"
 ],
 [
  "sudut",
  "sudut",
  "corner",
  "penjuru",
  "angle",
  "esquina"
 ],
 [
  "batang",
  "batang",
  "rod",
  "batang",
  "tige",
  "varilla"
 ],
 [
  "ujung",
  "ujung",
  "tip",
  "hujung",
  "extrémité",
  "extremo"
 ],
 [
  "takik lekukan",
  "lekukan",
  "recess",
  "lekukan",
  "encoche",
  "muesca"
 ],
 [
  "pipa",
  "pipa",
  "pipe",
  "paip",
  "conduite",
  "conducto"
 ],
 [
  "leher",
  "leher",
  "neck",
  "leher",
  "col",
  "cuello"
 ],
 [
  "kabel",
  "kabel",
  "cable",
  "kabel",
  "câble",
  "cable"
 ],
 [
  "bingkai",
  "bingkai",
  "frame",
  "bingkai",
  "cadre",
  "marco"
 ],
 [
  "sekrup",
  "sekrup",
  "screw",
  "skru",
  "vis",
  "tornillo"
 ],
 [
  "tangkai",
  "tangkai",
  "stem",
  "tangkai",
  "tige",
  "vástago"
 ],
 [
  "jari",
  "jari",
  "finger",
  "jari",
  "doigt",
  "dedo"
 ],
 [
  "bibir",
  "bibir",
  "rim",
  "bibir",
  "bord",
  "borde"
 ],
 [
  "kisi",
  "kisi",
  "grid",
  "kekisi",
  "grille",
  "rejilla"
 ],
 [
  "sarung tangan",
  "sarung tangan",
  "glove",
  "sarung tangan",
  "gant",
  "guante"
 ],
 [
  "klem",
  "klem",
  "clamp",
  "pengapit",
  "pince",
  "abrazadera"
 ],
 [
  "manset",
  "manset",
  "cuff",
  "manset",
  "manchette",
  "puño"
 ],
 [
  "cincin",
  "cincin",
  "ring",
  "gelang",
  "anneau",
  "anillo"
 ],
 [
  "piringan cakram",
  "cakram",
  "disc",
  "cakera",
  "disque",
  "disco"
 ],
 [
  "vial",
  "vial",
  "vial",
  "vial",
  "fiole",
  "vial"
 ],
 [
  "sumbat",
  "sumbat",
  "stopper",
  "penyumbat",
  "bouchon",
  "tapón"
 ],
 [
  "baki",
  "baki",
  "tray",
  "dulang",
  "plateau",
  "bandeja"
 ],
 [
  "ceruk",
  "ceruk",
  "recess",
  "lekuk",
  "renfoncement",
  "hueco"
 ],
 [
  "baut",
  "baut",
  "bolt",
  "bolt",
  "boulon",
  "perno"
 ],
 [
  "rol",
  "rol",
  "roller",
  "penggelek",
  "rouleau",
  "rodillo"
 ],
 [
  "engsel",
  "engsel",
  "hinge",
  "engsel",
  "charnière",
  "bisagra"
 ],
 [
  "bukaan",
  "bukaan",
  "opening",
  "bukaan",
  "ouverture",
  "abertura"
 ],
 [
  "sirip",
  "sirip",
  "fin",
  "sirip",
  "ailette",
  "aleta"
 ],
 [
  "ruas",
  "ruas",
  "section",
  "ruas",
  "section",
  "sección"
 ],
 [
  "ruang",
  "ruang",
  "chamber",
  "ruang",
  "chambre",
  "cámara"
 ],
 [
  "nampan",
  "nampan",
  "tray",
  "dulang",
  "plateau",
  "bandeja"
 ],
 [
  "jarum",
  "jarum",
  "needle",
  "jarum",
  "aiguille",
  "aguja"
 ],
 [
  "lengan",
  "lengan",
  "arm",
  "lengan",
  "bras",
  "brazo"
 ],
 [
  "pijakan",
  "pijakan",
  "footrest",
  "tempat pijak",
  "repose-pieds",
  "reposapiés"
 ],
 [
  "tingkat",
  "tingkat",
  "tier",
  "tingkat",
  "niveau",
  "nivel"
 ],
 [
  "saluran",
  "saluran",
  "channel",
  "saluran",
  "canal",
  "canal"
 ],
 [
  "garis",
  "garis",
  "line",
  "garis",
  "ligne",
  "línea"
 ],
 [
  "bilah",
  "bilah",
  "blade",
  "bilah",
  "lame",
  "hoja"
 ],
 [
  "sambungan",
  "sambungan",
  "fitting",
  "penyambung",
  "raccord",
  "racor"
 ],
 [
  "tab",
  "tab",
  "tab",
  "tab",
  "languette",
  "pestaña"
 ]
];
const appearanceWords = [
 [
  "ulir berulir",
  "berulir",
  "threaded",
  "berulir",
  "filetage",
  "rosca"
 ],
 [
  "bergaris",
  "bergaris",
  "striped",
  "berjalur",
  "rayures",
  "rayas"
 ],
 [
  "beralur",
  "beralur",
  "grooved",
  "beralur",
  "rainures",
  "ranuras"
 ],
 [
  "berputar",
  "berputar",
  "rotating",
  "berputar",
  "rotation",
  "giro"
 ],
 [
  "vertikal tegak",
  "tegak",
  "upright",
  "tegak",
  "orientation verticale",
  "orientación vertical"
 ],
 [
  "miring",
  "miring",
  "inclined",
  "condong",
  "inclinaison",
  "inclinación"
 ],
 [
  "horizontal mendatar",
  "mendatar",
  "horizontal",
  "mendatar",
  "orientation horizontale",
  "orientación horizontal"
 ],
 [
  "tirus meruncing",
  "tirus",
  "tapered",
  "menirus",
  "forme effilée",
  "forma ahusada"
 ],
 [
  "panjang",
  "panjang",
  "long",
  "panjang",
  "grande longueur",
  "gran longitud"
 ],
 [
  "pendek",
  "pendek",
  "short",
  "pendek",
  "faible longueur",
  "poca longitud"
 ],
 [
  "kecil",
  "kecil",
  "small",
  "kecil",
  "petite taille",
  "tamaño pequeño"
 ],
 [
  "lebar",
  "lebar",
  "wide",
  "lebar",
  "grande largeur",
  "gran anchura"
 ],
 [
  "ramping",
  "ramping",
  "slender",
  "langsing",
  "profil élancé",
  "perfil esbelto"
 ],
 [
  "tebal",
  "tebal",
  "thick",
  "tebal",
  "forte épaisseur",
  "gran espesor"
 ],
 [
  "tipis",
  "tipis",
  "thin",
  "nipis",
  "faible épaisseur",
  "poco espesor"
 ],
 [
  "berengsel",
  "berengsel",
  "hinged",
  "berengsel",
  "charnière",
  "bisagra"
 ],
 [
  "persegi panjang",
  "persegi panjang",
  "rectangular",
  "segi empat tepat",
  "rectangle",
  "rectángulo"
 ],
 [
  "berbentuk U",
  "bentuk U",
  "U-shaped",
  "bentuk U",
  "forme en U",
  "forma de U"
 ],
 [
  "berbentuk T",
  "bentuk T",
  "T-shaped",
  "bentuk T",
  "forme en T",
  "forma de T"
 ],
 [
  "berbentuk L",
  "bentuk L",
  "L-shaped",
  "bentuk L",
  "forme en L",
  "forma de L"
 ],
 [
  "berbentuk Y",
  "bentuk Y",
  "Y-shaped",
  "bentuk Y",
  "forme en Y",
  "forma de Y"
 ],
 [
  "berbentuk V",
  "bentuk V",
  "V-shaped",
  "bentuk V",
  "forme en V",
  "forma de V"
 ],
 [
  "sejajar",
  "sejajar",
  "parallel",
  "selari",
  "parallèle",
  "paralelo"
 ],
 [
  "berjajar",
  "berjajar",
  "aligned",
  "berjajar",
  "alignement",
  "alineación"
 ],
 [
  "berujung kerucut",
  "ujung kerucut",
  "conical tip",
  "hujung kon",
  "extrémité conique",
  "extremo cónico"
 ],
 [
  "berpori",
  "berpori",
  "porous",
  "berliang",
  "porosité visible",
  "porosidad visible"
 ],
 [
  "fleksibel lentur",
  "lentur",
  "flexible",
  "lentur",
  "souple",
  "flexible"
 ]
];
const principles = [
 [
  "^kondensor",
  "Pada kondensor, permukaan pertukaran panas memisahkan lintasan yang mengalami pendinginan dari lingkungan atau lintasan pendinginnya.",
  "A condenser provides a heat-transfer surface between the path being cooled and its surroundings or a separate cooling path.",
  "Pemeluwap mempunyai permukaan pemindahan haba antara laluan yang disejukkan dengan persekitaran atau laluan penyejuk.",
  "Un réfrigérant dispose d’une surface d’échange thermique entre le trajet refroidi et le milieu ou circuit de refroidissement.",
  "Un condensador dispone de una superficie de intercambio térmico entre el trayecto enfriado y el entorno o circuito de refrigeración."
 ],
 [
  "^rak (tabung|mikro|pipet|vial)",
  "Pada rak ini, jarak antarposisi dan bentuk penopang menentukan bagaimana beberapa unit tersusun tanpa saling menumpuk.",
  "In this rack, spacing between positions and support shape determine how several items sit side by side.",
  "Pada rak ini, jarak antara kedudukan dan bentuk penyokong menentukan susunan beberapa unit bersebelahan.",
  "Sur ce portoir, l’espacement et la forme des appuis déterminent la disposition des articles côte à côte.",
  "En esta gradilla, la separación y la forma de los apoyos determinan cómo se disponen varias piezas una junto a otra."
 ],
 [
  "^tabung sentrifus",
  "Tabung sentrifus mempunyai bagian badan untuk menampung sampel serta profil dasar yang membedakan varian dan dudukannya.",
  "A centrifuge tube has a sample-holding body and a base profile that helps distinguish variants and their holders.",
  "Tiub empar mempunyai badan untuk memuatkan sampel dan bentuk dasar yang membezakan varian serta pemegangnya.",
  "Un tube à centrifuger comprend un corps de réception de l’échantillon et un fond dont le profil distingue les variantes et leurs supports.",
  "Un tubo de centrífuga tiene un cuerpo para la muestra y un perfil de fondo que distingue las variantes y sus soportes."
 ],
 [
  "^labu (ukur|volumetrik)",
  "Pada labu volumetrik, nama alat merujuk pada volume rujukan. Penanda pada leher berbeda fungsinya dari satuan ukuran luar labu.",
  "For a volumetric flask, the designation refers to a reference volume. A mark on the neck serves a different purpose from an external dimension.",
  "Pada kelalang volumetrik, nama alat merujuk isi padu rujukan. Tanda pada leher berlainan fungsinya daripada ukuran luar kelalang.",
  "Dans une fiole jaugée, le nom renvoie à un volume de référence. Le trait du col remplit un rôle distinct des dimensions extérieures.",
  "En un matraz aforado, el nombre alude al volumen de referencia. La marca del cuello cumple una función distinta de las dimensiones exteriores."
 ],
 [
  "^labu erlenmeyer",
  "Profil kerucut dan leher yang lebih sempit membedakan bentuk Erlenmeyer dari gelas beker berdinding lurus.",
  "The conical body and narrower neck distinguish the Erlenmeyer shape from a straight-sided beaker.",
  "Badan berbentuk kon dan leher lebih sempit membezakan bentuk Erlenmeyer daripada bikar berdinding lurus.",
  "Le corps conique et le col plus étroit distinguent l’Erlenmeyer d’un bécher à parois droites.",
  "El cuerpo cónico y el cuello más estrecho distinguen el matraz Erlenmeyer de un vaso de paredes rectas."
 ],
 [
  "^(pipet|mikropipet)\\b",
  "Pada pipet, bagian pengambil atau pengantar cairan berbeda dari badan yang digenggam. Nama lengkap membantu membedakan pipet utuh dari aksesori khusus pipet.",
  "For a pipette, the liquid-contact part and the body held by the user serve different roles. The full name helps distinguish an entire pipette from its accessories.",
  "Pada pipet, bahagian yang bersentuhan dengan cecair berlainan peranan daripada badan yang dipegang. Nama penuh membezakan pipet lengkap daripada aksesori.",
  "Sur une pipette, la partie en contact avec le liquide et le corps tenu en main ont des rôles distincts. Le nom complet différencie la pipette entière de ses accessoires.",
  "En una pipeta, la parte en contacto con el líquido y el cuerpo que se sujeta cumplen funciones distintas. El nombre completo la distingue de sus accesorios."
 ],
 [
  "^selang\\b",
  "Kelenturan jalur dan ukuran ujung merupakan ciri yang berbeda. Foto selang yang digulung menunjukkan cara penataan, bukan panjang total dalam kemasan.",
  "Flexibility and end size are distinct properties. A coil in the image shows an arrangement, rather than the total length in the package.",
  "Kelenturan laluan dan saiz hujung ialah ciri berlainan. Gegelung dalam gambar menunjukkan susunan dan bukan panjang keseluruhan dalam bungkusan.",
  "La souplesse et la dimension d’extrémité sont deux propriétés distinctes. Un tuyau enroulé dans l’image n’indique pas la longueur du conditionnement.",
  "La flexibilidad y el tamaño del extremo son propiedades distintas. Una manguera enrollada en la imagen no indica la longitud total del envase."
 ],
 [
  "^botol\\b",
  "Badan botol menampung isi, sedangkan leher menyediakan bukaan serta bidang pertemuan dengan penutup. Ukuran leher tidak sama dengan kapasitas badan.",
  "The bottle body contains the contents, while the neck forms the opening and the interface with the closure. Neck size is separate from body capacity.",
  "Badan botol menampung kandungan, manakala leher membentuk bukaan dan tempat sentuhan penutup. Saiz leher berbeza daripada kapasiti badan.",
  "Le corps reçoit le contenu tandis que le col forme l’ouverture et la portée de la fermeture. La dimension du col est indépendante de la capacité du corps.",
  "El cuerpo recibe el contenido, mientras que el cuello forma la abertura y la unión con el cierre. El diámetro del cuello es distinto de la capacidad del cuerpo."
 ],
 [
  "^troli\\b",
  "Troli menyediakan struktur bergerak untuk menempatkan barang. Luas permukaan, jarak antartingkat dan susunan roda merupakan tiga ciri pembeda.",
  "A trolley provides a mobile structure for items. Surface area, shelf spacing and wheel arrangement distinguish configurations.",
  "Troli menyediakan struktur bergerak untuk menempatkan barang. Luas permukaan, jarak antara tingkat dan susunan roda membezakan konfigurasi.",
  "Un chariot fournit une structure mobile pour les articles. La surface utile, l’écartement des niveaux et la disposition des roues différencient les configurations.",
  "Un carro proporciona una estructura móvil para los artículos. La superficie útil, la distancia entre niveles y la disposición de las ruedas distinguen las configuraciones."
 ],
 [
  "^klem\\b",
  "Klem memiliki bagian yang memegang serta bagian yang bertumpu pada penyangganya. Bentuk rahang membantu membedakan benda yang dapat dipegang.",
  "A clamp has a gripping part and a supporting attachment. Jaw shape helps distinguish the forms it can hold.",
  "Pengapit mempunyai bahagian pencengkam dan sambungan pada penyokong. Bentuk rahang membezakan bentuk yang dapat dipegang.",
  "Une pince de fixation possède une partie de préhension et une liaison au support. La forme des mors distingue les profils à maintenir.",
  "Una abrazadera tiene una parte de sujeción y otra de fijación al soporte. La forma de las mordazas distingue los perfiles que puede sujetar."
 ],
 [
  "^corong\\b",
  "Bukaan masuk yang lebar dan bagian keluar yang lebih sempit merupakan dua bagian corong. Fungsi tambahan mengikuti jenis corong pada namanya.",
  "The broad inlet and narrower outlet are distinct parts of a funnel. Additional functions depend on the particular funnel type in the designation.",
  "Bukaan masuk yang luas dan saluran keluar yang sempit ialah bahagian berlainan pada corong. Fungsi tambahan bergantung pada jenis corong yang dinyatakan.",
  "L’entrée large et la sortie plus étroite constituent deux parties distinctes d’un entonnoir. Les fonctions supplémentaires dépendent du type indiqué.",
  "La entrada ancha y la salida más estrecha son dos partes distintas de un embudo. Las funciones adicionales dependen del tipo indicado."
 ],
 [
  "^cawan petri",
  "Cawan Petri memberi bidang dasar yang luas dibandingkan tingginya. Diameter luar cawan, luas bidang dasar dan tinggi dinding merupakan ukuran terpisah.",
  "A Petri dish has a broad base relative to its height. Outer diameter, base area and wall height are separate dimensions.",
  "Piring Petri mempunyai dasar luas berbanding tingginya. Diameter luar, luas dasar dan tinggi dinding ialah ukuran tersendiri.",
  "Une boîte de Petri possède une base large par rapport à sa hauteur. Diamètre extérieur, aire du fond et hauteur de paroi sont des dimensions distinctes.",
  "Una placa de Petri presenta una base ancha respecto a su altura. El diámetro exterior, el área de la base y la altura de pared son dimensiones distintas."
 ],
 [
  "^(mikroskop|lup)\\b",
  "Bidang yang dapat diamati bergantung pada sistem optik lengkap. Nama alat, dudukan dan aksesori optiknya perlu dibedakan ketika membandingkan dua konfigurasi.",
  "The field that can be observed depends on the complete optical system. Instrument, mount and optical accessory names distinguish configurations.",
  "Medan yang dapat diperhatikan bergantung pada sistem optik lengkap. Nama alat, pelekap dan aksesori optik membezakan konfigurasi.",
  "Le champ observable dépend du système optique complet. Le nom de l’instrument, de la monture et de l’accessoire optique distingue les configurations.",
  "El campo observable depende del sistema óptico completo. Los nombres del instrumento, la montura y el accesorio óptico distinguen las configuraciones."
 ],
 [
  "^sarung tangan\\b",
  "Pada sarung tangan, bagian jari, telapak dan manset memiliki letak serta bentuk berbeda. Panjang manset merupakan ukuran terpisah dari ukuran telapak.",
  "In a glove the fingers, palm and cuff occupy different positions. Cuff length is a separate measurement from palm size.",
  "Pada sarung tangan, jari, tapak dan manset berada di kedudukan berlainan. Panjang manset ialah ukuran tersendiri daripada saiz tapak tangan.",
  "Les doigts, la paume et la manchette d’un gant occupent des positions distinctes. La longueur de manchette se distingue de la taille de paume.",
  "En un guante, los dedos, la palma y el puño ocupan posiciones diferentes. La longitud del puño es una medida distinta del tamaño de la palma."
 ],
 [
  "^p[aou]mpa\\b",
  "Nama pompa merujuk pada bagian yang menghasilkan perpindahan aliran. Kepala, selang dan aksesori yang berkaitan dapat memiliki referensi tersendiri.",
  "A pump designation refers to the part responsible for moving a fluid. Its head, tubing and related accessories can have their own references.",
  "Nama pam merujuk bahagian yang menggerakkan bendalir. Kepala, hos dan aksesori yang berkaitan boleh mempunyai rujukan tersendiri.",
  "Le nom de la pompe renvoie à la partie qui assure le déplacement du fluide. La tête, les tuyaux et les accessoires peuvent avoir leurs propres références.",
  "El nombre de la bomba se refiere a la parte que desplaza el fluido. El cabezal, las mangueras y los accesorios pueden tener sus propias referencias."
 ],
 [
  "^(cincin|gasket|paking|segel)\\b",
  "Untuk komponen berbentuk cincin atau segel, diameter dalam, diameter luar dan tebal penampang mempunyai arti berbeda dalam identifikasi ukuran.",
  "For a ring or seal, inside diameter, outside diameter and cross-section thickness describe different aspects of its size.",
  "Bagi gelang atau pengedap, diameter dalam, diameter luar dan ketebalan keratan rentas menerangkan ukuran yang berbeza.",
  "Pour un anneau ou un joint, le diamètre intérieur, le diamètre extérieur et l’épaisseur de section décrivent des dimensions différentes.",
  "En un anillo o junta, el diámetro interior, el exterior y el espesor de sección describen dimensiones distintas."
 ],
 [
  "^(kertas saring|saringan|ayakan)\\b",
  "Bentuk bingkai atau tepi media tidak menetapkan ukuran setiap bukaan. Penamaan bahan dan pengelompokan ukuran bukaan membantu membedakan varian.",
  "The shape of a frame or medium edge does not establish its aperture size. Material designation and aperture class help distinguish variants.",
  "Bentuk bingkai atau tepi medium tidak menentukan saiz bukaan. Nama bahan dan kelas bukaan membantu membezakan varian.",
  "La forme du cadre ou du bord du milieu ne détermine pas l’ouverture. Le matériau et la classe d’ouverture distinguent les variantes.",
  "La forma del marco o del borde no determina el tamaño de abertura. El material y la clase de abertura distinguen las variantes."
 ],
 [
  "^(kabel|konektor)\\b",
  "Bentuk kedua ujung dan susunan titik kontak merupakan ciri berbeda. Kesamaan warna pelapis hanya menjadi petunjuk visual.",
  "End shapes and contact arrangements are separate identifiers. A matching jacket colour provides only a visual clue.",
  "Bentuk hujung dan susunan sesentuh ialah ciri pengecaman berlainan. Warna pelapik yang sama hanya memberikan petunjuk visual.",
  "La forme des extrémités et la disposition des contacts sont deux repères distincts. Une même couleur de gaine reste un indice visuel.",
  "La forma de los extremos y la disposición de los contactos son identificadores distintos. Un color de revestimiento similar solo es una pista visual."
 ]
];
const localTerms = [
 [
  "\\bperawatan tubuh\\b",
  "perawatan tubuh",
  "body care",
  "penjagaan badan",
  "soin corporel",
  "cuidado corporal"
 ],
 [
  "\\bpembersih\\b",
  "pembersih",
  "cleanser",
  "pencuci",
  "nettoyant",
  "limpiador"
 ],
 [
  "\\blosion\\b",
  "losion",
  "lotion",
  "losen",
  "lotion",
  "loción"
 ],
 [
  "\\bkrim\\b",
  "krim",
  "cream",
  "krim",
  "crème",
  "crema"
 ],
 [
  "\\b(?:botol reguler|regular bottle)\\b",
  "botol reguler",
  "regular bottle",
  "botol biasa",
  "flacon standard",
  "frasco estándar"
 ],
 [
  "\\b(?:broken seal|segel rusak)\\b",
  "segel rusak",
  "damaged seal",
  "pengedap rosak",
  "scellé endommagé",
  "precinto dañado"
 ],
 [
  "\\b(?:broken box|kotak rusak)\\b",
  "kotak rusak",
  "damaged carton",
  "kotak rosak",
  "étui endommagé",
  "caja dañada"
 ],
 [
  "\\b(?:for (?:women|ladies)|untuk wanita)\\b",
  "untuk wanita",
  "for women",
  "untuk wanita",
  "pour femme",
  "para mujer"
 ],
 [
  "\\b(?:for men|untuk pria)\\b",
  "untuk pria",
  "for men",
  "untuk lelaki",
  "pour homme",
  "para hombre"
 ],
 [
  "\\b(?:for unisex|untuk unisex)\\b",
  "uniseks",
  "unisex",
  "uniseks",
  "mixte",
  "unisex"
 ],
 [
  "\\b(?:vial / sample|vial sampel)\\b",
  "vial sampel",
  "sample vial",
  "vial sampel",
  "fiole échantillon",
  "vial de muestra"
 ],
 [
  "\\b(?:gift set|set hadiah)\\b",
  "set hadiah",
  "gift set",
  "set hadiah",
  "coffret cadeau",
  "estuche de regalo"
 ],
 [
  "\\b(?:miniatur|miniature)\\b",
  "miniatur",
  "miniature",
  "miniatur",
  "miniature",
  "miniatura"
 ],
 [
  "\\b(?:decant|dekant)\\b",
  "dekant",
  "decant",
  "dekant",
  "décant",
  "decant"
 ],
 [
  "\\btester\\b",
  "tester",
  "tester",
  "penguji wangian",
  "testeur",
  "probador"
 ],
 [
  "\\b(?:varian|variant)\\b",
  "varian",
  "variant",
  "varian",
  "variante",
  "variante"
 ],
 [
  "\\b(?:segel|sealed)\\b",
  "segel",
  "sealed",
  "berpengedap",
  "scellé",
  "precintado"
 ],
 [
  "\\b(?:produk|product)\\b",
  "produk",
  "product",
  "produk",
  "produit",
  "producto"
 ],
 [
  "\\bpria\\b",
  "pria",
  "men",
  "lelaki",
  "homme",
  "hombre"
 ],
 [
  "\\bwanita\\b",
  "wanita",
  "women",
  "wanita",
  "femme",
  "mujer"
 ],
 [
  "\\b(?:unisex|uniseks)\\b",
  "uniseks",
  "unisex",
  "uniseks",
  "mixte",
  "unisex"
 ],
 [
  "\\b(?:parfum pria|men's fragrance)\\b",
  "parfum pria",
  "men's fragrance",
  "wangian lelaki",
  "parfum masculin",
  "perfume masculino"
 ],
 [
  "\\bbody mist\\b",
  "semprotan tubuh",
  "body mist",
  "semburan badan",
  "brume corporelle",
  "bruma corporal"
 ],
 [
  "\\bhair mist\\b",
  "semprotan rambut",
  "hair mist",
  "semburan rambut",
  "brume capillaire",
  "bruma capilar"
 ],
 [
  "\\btravel size\\b",
  "ukuran perjalanan",
  "travel size",
  "saiz perjalanan",
  "format voyage",
  "tamaño de viaje"
 ],
 [
  "\\btravel spray\\b",
  "semprotan perjalanan",
  "travel spray",
  "semburan perjalanan",
  "vaporisateur de voyage",
  "pulverizador de viaje"
 ],
 [
  "\\bdeodorant stick\\b",
  "deodoran stik",
  "deodorant stick",
  "deodoran stik",
  "déodorant en stick",
  "desodorante en barra"
 ],
 [
  "\\bshower gel\\b",
  "gel mandi",
  "shower gel",
  "gel mandian",
  "gel douche",
  "gel de ducha"
 ],
 [
  "\\bbody shower\\b",
  "produk mandi",
  "bath product",
  "produk mandian",
  "produit pour le bain",
  "producto de baño"
 ],
 [
  "\\bcewek\\b",
  "wanita",
  "women",
  "wanita",
  "femme",
  "mujer"
 ],
 [
  "\\b(?:botol decant parfum atomizer / tempat botol parfum|botol dekant parfum atomizer / tempat botol parfum)\\b",
  "botol atomizer untuk dekant parfum",
  "fragrance decant atomizer bottle",
  "botol pengabus untuk dekant wangian",
  "flacon vaporisateur pour décant",
  "frasco atomizador para decant de perfume"
 ],
 [
  "\\b(?:dekant|decant|décant) parfum (?!(?:eau|de))",
  "dekant parfum ",
  "fragrance decant ",
  "dekant wangian ",
  "décant de parfum ",
  "decant de perfume "
 ]
];
const visualLocales = ['id','en','ms','fr','es'];
const visualFeatures = [
  ["vessel", /(?:vial|tabung) kaca bening/i, ["vial kaca bening","a clear glass vial","vial kaca jernih","un flacon échantillon en verre transparent","un vial de vidrio transparente"]],
  ["vessel", /(?:botol|badan) kaca (?:berbentuk )?persegi panjang/i, ["botol kaca berpenampang persegi panjang","a rectangular glass bottle","botol kaca berbentuk segi empat tepat","un flacon rectangulaire en verre","un frasco rectangular de vidrio"]],
  ["vessel", /botol kaca (?:berbentuk )?oval/i, ["botol kaca oval","an oval glass bottle","botol kaca bujur","un flacon ovale en verre","un frasco ovalado de vidrio"]],
  ["vessel", /(?:botol|badan) kaca buram/i, ["badan botol kaca buram","a frosted glass bottle body","badan botol kaca kabur","un corps de flacon en verre dépoli","un cuerpo de vidrio esmerilado"]],
  ["vessel", /(?:botol|badan) kaca bening/i, ["badan botol kaca bening","a clear glass bottle body","badan botol kaca jernih","un corps de flacon en verre transparent","un cuerpo de vidrio transparente"]],
  ["vessel", /botol kaca ramping/i, ["botol kaca ramping","a slim glass bottle","botol kaca yang langsing","un flacon fin en verre","un frasco estrecho de vidrio"]],
  ["vessel", /wadah silinder (?:berwarna )?putih gading/i, ["wadah silinder putih gading","an ivory cylindrical container","bekas silinder berwarna gading","un contenant cylindrique couleur ivoire","un envase cilíndrico de color marfil"]],
  ["vessel", /wadah silinder hitam/i, ["wadah silinder hitam","a black cylindrical container","bekas silinder hitam","un contenant cylindrique noir","un envase cilíndrico negro"]],
  ["spray", /kepala semprot (?:berwarna )?hitam/i, ["kepala semprot hitam","a black spray head","kepala semburan hitam","un pulvérisateur noir","un pulverizador negro"]],
  ["spray", /kepala semprot (?:berwarna )?putih/i, ["kepala semprot putih","a white spray head","kepala semburan putih","un pulvérisateur blanc","un pulverizador blanco"]],
  ["spray", /kepala semprot (?:berwarna )?perak/i, ["kepala semprot berwarna perak","a silver-coloured spray head","kepala semburan berwarna perak","un pulvérisateur argenté","un pulverizador plateado"]],
  ["cap", /(?:ber)?tutup (?:berwarna )?hitam (?:doff|matte)/i, ["tutup hitam dof","a matte black cap","penutup hitam kusam","un bouchon noir mat","un tapón negro mate"]],
  ["cap", /(?:ber)?tutup (?:berwarna )?hitam mengilap/i, ["tutup hitam mengilap","a glossy black cap","penutup hitam berkilat","un bouchon noir brillant","un tapón negro brillante"]],
  ["cap", /(?:ber)?tutup silinder (?:berwarna )?hitam/i, ["tutup silinder hitam","a black cylindrical cap","penutup silinder hitam","un bouchon cylindrique noir","un tapón cilíndrico negro"]],
  ["cap", /(?:ber)?tutup (?:berwarna )?hitam/i, ["tutup hitam","a black cap","penutup hitam","un bouchon noir","un tapón negro"]],
  ["cap", /(?:ber)?tutup silinder (?:berwarna )?perak/i, ["tutup silinder berwarna perak","a silver-coloured cylindrical cap","penutup silinder berwarna perak","un bouchon cylindrique argenté","un tapón cilíndrico plateado"]],
  ["cap", /(?:ber)?tutup (?:berwarna )?perak/i, ["tutup berwarna perak","a silver-coloured cap","penutup berwarna perak","un bouchon argenté","un tapón plateado"]],
  ["cap", /(?:ber)?tutup logam mengilap/i, ["tutup logam mengilap","a polished metal cap","penutup logam berkilat","un bouchon en métal brillant","un tapón de metal brillante"]],
  ["label", /label (?:kertas )?(?:berwarna )?putih/i, ["label putih","a white label","label putih","une étiquette blanche","una etiqueta blanca"]]
];
const visualIntro = ["Ilustrasi kemasan menampilkan {}.","The packaging illustration shows {}.","Ilustrasi pembungkusan menunjukkan {}.","L’illustration de l’emballage montre {}.","La ilustración del envase muestra {}."];
const visualConjunction = [" dan "," and "," dan "," et "," y "];
const visualSupplier = ["Bentuk vial mengacu pada kemasan decant {}.","The vial follows the design of the {} decant container.","Bentuk vial mengikut pembungkusan decant {}.","La forme du flacon reprend le conditionnement des échantillons transvasés de {}.","La forma del vial sigue el envase que {} utiliza para sus muestras trasvasadas."];
const visualCorrection = ["Konsentrasi varian ini adalah Extrait de Parfum. Ilustrasi masih memakai label EDP.","This variant has the Extrait de Parfum concentration. The illustration still carries an EDP label.","Varian ini mempunyai kepekatan Extrait de Parfum. Ilustrasi masih memaparkan label EDP.","Cette variante porte la concentration Extrait de Parfum. L’illustration porte encore la mention EDP.","Esta variante tiene la concentración Extrait de Parfum. La ilustración todavía muestra la indicación EDP."];
function perfumeVisual(visual, lang, status = '', visualType = '') {
  if (!visual) return '';
  const locale = visualLocales.indexOf(lang);
  if (locale < 0) return '';
  const features = new Map();
  for (const [part, pattern, labels] of visualFeatures) {
    if (!features.has(part) && pattern.test(visual)) features.set(part, labels[locale]);
  }
  const words = Array.from(features.values());
  const lines = [];
  if (words.length) {
    const phrase = words.length === 1 ? words[0] : words.slice(0, -1).join(', ') + visualConjunction[locale] + words[words.length - 1];
    lines.push(visualIntro[locale].replace('{}', phrase));
  }
  const source = /vial decant (Gudang Parfum Impor|Klik ETC)$/i.exec(visualType);
  if (source) lines.push(visualSupplier[locale].replace('{}', source[1]));
  if (status === 'Gambar perlu koreksi label') lines.push(visualCorrection[locale]);
  return lines.join(' ');
}

const allLocales = ['id','en','ms','fr','es'];
const localeIndex = lang => Math.max(0, allLocales.indexOf(lang));
const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim();
const escRe = text => text.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g, '\\$&');
const interpolate = (template, fields) => template.replace(/\{(\w+)\}/g, (_, key) => fields[key] ?? '');
const blocks = Object.entries(specifics).sort((a,b) => b[0].length - a[0].length);
const lookupTerms = localTerms.map(([pattern, ...variants]) => [new RegExp(pattern, 'gi'), variants]);
const classPatterns = entries => entries.map(([terms, ...text]) => {
  const tokens = terms === 'persegi panjang' ? [terms] : terms.toLowerCase().split(' ');
  const pattern = new RegExp('(?:^|[^a-z0-9])(?:' + tokens.map(escRe).join('|') + ')(?=$|[^a-z0-9])', 'i');
  return {pattern, text};
});
const traitPatterns = classPatterns(traits);
const modifierPatterns = classPatterns(modifiers);
const formatProfile = {
  'Decant':'decant','Botol Reguler':'regular','Tester':'tester','Vial / Sample':'sample',
  'Miniatur':'mini','Gift Set':'set','Bundle':'set','Segel Rusak':'condition','Kotak Rusak':'condition',
  'Body Mist':'mist','Hair Mist':'mist','Aksesoris':'accessory','Deodoran':'deodorant'
};
const norm = input => clean(input).toLowerCase();
const quantities = Object.freeze({satu:1,sebuah:1,dua:2,tiga:3,empat:4,lima:5,enam:6,tujuh:7,delapan:8,sembilan:9,sepuluh:10,sebelas:11,'dua belas':12,'lima belas':15,empatbelas:14,sepasang:2});
const positions = {
 atas:['atas','top','atas','haut','arriba'],bawah:['bawah','bottom','bawah','bas','abajo'],kiri:['kiri','left','kiri','gauche','izquierda'],kanan:['kanan','right','kanan','droite','derecha'],depan:['depan','front','depan','avant','delante'],belakang:['belakang','back','belakang','arrière','detrás'],tengah:['tengah','centre','tengah','centre','centro'],dalam:['dalam','inside','dalam','intérieur','interior'],luar:['luar','outside','luar','extérieur','exterior'],samping:['samping','side','sisi','côté','lateral']
};
const visualLabels = [
 ['Ciri yang tampak','Visible features','Ciri yang kelihatan','Caractéristiques visibles','Rasgos visibles'],
 ['letak','position','kedudukan','position','posición'],
 ['Rincian bagian pada ilustrasi','Parts shown in the illustration','Butiran bahagian dalam ilustrasi','Détails des pièces illustrées','Detalles de las piezas ilustradas']
];
const phraseKeys = new Set(['persegi panjang','sarung tangan','berujung kerucut']);
const splitAliases = s => phraseKeys.has(s) || s.startsWith('berbentuk ') ? [s.toLowerCase()] : s.toLowerCase().split(' ');
const lookupMap = rows => new Map(rows.flatMap(([terms,...values]) => splitAliases(terms).map(alias=>[alias,values])));
const partNames = lookupMap(pictureObjects);
const propertyNames = lookupMap([...traits.slice(0,21),...traits.slice(-5),...appearanceWords]);
const partRx = [...partNames.keys()].sort((a,b)=>b.length-a.length).map(escRe).join('|');
const propertyRx = [...propertyNames.keys()].sort((a,b)=>b.length-a.length).map(escRe).join('|');
const numberRx = Object.keys(quantities).sort((a,b)=>b.length-a.length).map(escRe).join('|');
const picturedRx = new RegExp('\\b(?:('+numberRx+'|[1-9]\\d?)\\s+)?('+partRx+')\\b','gi');
const attachedProperty = new RegExp('^\\s+(?:(?:berwarna|berbentuk)\\s+)?('+propertyRx+')\\b','i');
const attachedPosition = /^(?:\s+(?:yang|terletak|berada|terpasang|tampak)){0,2}\s+(?:di|pada)\s+(?:(?:bagian|sisi|ujung)\s+)?(atas|bawah|kiri|kanan|depan|belakang|tengah|dalam|luar|samping)\b/i;
let lastIllustrationCaption,lastIllustrationAnalysis;
function labIllustration(caption, i) {
  if(caption!==lastIllustrationCaption||!lastIllustrationAnalysis){
    const source = norm(caption).replace(/\b(?:tanpa|tidak ada|tidak memiliki)\s+(?:(?:bagian|adanya)\s+)?[\w-]+/gi,' ');
    const set=new Set(),matches=new Set(),details=[];
    for(const hit of source.matchAll(picturedRx)){
      const [token,quantity,noun]=hit;
      const num=quantities[quantity]||Number(quantity)||0;
      let tail=source.slice(hit.index+token.length);const props=[];
      for(let n=0;n<4;n++){
        const p=attachedProperty.exec(tail);if(!p)break;
        props.push(p[1]);matches.add(p[1]);tail=tail.slice(p[0].length);
      }
      const pos=attachedPosition.exec(tail)?.[1];
      if(props.length||pos||num){set.add(noun);details.push({noun,props,pos,num});}
    }
    const excluded=[...set,...matches];
    const tags=traitPatterns.filter(t=>t.pattern.test(source)&&!excluded.some(x=>t.pattern.test(x)));
    lastIllustrationCaption=caption;lastIllustrationAnalysis={details,tags};
  }
  const details=lastIllustrationAnalysis.details.map(({noun,props,pos,num})=>{
    const notes=props.map(p=>propertyNames.get(p)[i]);
    if(pos)notes.push(visualLabels[1][i]+' '+positions[pos][i]);
    if(num)notes.unshift('×'+num);
    return partNames.get(noun)[i]+' ('+[...new Set(notes)].join(', ')+')';
  });
  const uniq=[...new Set(details)].slice(0,8);
  const rest=[...new Set(lastIllustrationAnalysis.tags.map(t=>t.text[i]))].slice(0,8);
  return {all:[...uniq,...rest],text:[uniq.length && visualLabels[2][i]+': '+uniq.join('; ')+'.',rest.length && visualLabels[0][i]+': '+rest.join(', ')+'.'].filter(Boolean).join(' ')};
}

const equipmentPurposes = [
  [/^kondensor\b/i,
    'Kondensor memindahkan panas dari uap ke permukaan yang lebih dingin sehingga uap mengembun menjadi cairan. Pada desain gelas berspiral, lilitan menyediakan bidang pertukaran panas dalam ruang yang ringkas.',
    'A condenser carries heat away from vapour so that the vapour changes back into liquid on a cooler surface. In a coiled glass design, the coil provides a heat exchange surface in a compact space.',
    'Pemeluwap memindahkan haba daripada wap ke permukaan yang lebih sejuk sehingga wap bertukar menjadi cecair. Dalam reka bentuk kaca berlingkar, lingkaran menyediakan permukaan pertukaran haba dalam ruang yang padat.',
    'Un réfrigérant évacue la chaleur de la vapeur, qui se condense au contact d’une surface plus froide. Dans un modèle en verre à serpentin, les spires offrent une surface d’échange dans un espace réduit.',
    'Un condensador transfiere el calor del vapor a una superficie más fría, donde el vapor se convierte en líquido. En un diseño de vidrio con serpentín, las espiras aportan superficie de intercambio en un espacio reducido.'],
  [/^(?:rak|dudukan|penyangga) (?:mikro)?pipet\b/i,
    'Dudukan menyediakan tempat bagi pipet di antara pemakaian. Penopang untuk pipet genggam menahan bagian badan atau gagang, sedangkan rak untuk pipet panjang menyediakan titik tumpu yang sesuai dengan bentuk batang. Jarak antarposisi menentukan ruang yang tersedia bagi tiap pipet.',
    'A pipette holder gives the instrument a resting place between uses. A stand for handheld pipettes supports the body or handle, while a rack for long pipettes provides supports suited to the shaft. The spacing between positions determines how much room each pipette has.',
    'Pemegang menyediakan tempat untuk pipet antara penggunaan. Pemegang pipet tangan menyokong badan atau pemegang alat, manakala rak untuk pipet panjang mempunyai titik sokongan yang sesuai dengan batangnya. Jarak antara kedudukan menentukan ruang bagi setiap pipet.',
    'Un portoir accueille les pipettes entre deux utilisations. Un support pour pipettes manuelles soutient le corps ou la poignée, tandis qu’un râtelier pour pipettes longues offre des appuis adaptés à leur tige. L’écartement des emplacements détermine la place disponible pour chacune.',
    'Un soporte proporciona un lugar donde dejar la pipeta entre usos. El soporte para pipetas de mano sostiene el cuerpo o la empuñadura, mientras que una gradilla para pipetas largas ofrece puntos de apoyo para el vástago. La separación entre posiciones determina el espacio disponible para cada una.'],
  [/^(?:rak|dudukan|penyangga) (?:mikro)?(?:tabung|vial)\b/i,
    'Rak menjaga wadah tetap pada posisi masing-masing. Diameter lubang memengaruhi kecocokan dengan badan wadah, sedangkan jarak pusat antarlubang menentukan ruang untuk tutup dan jari saat wadah diambil.',
    'The rack keeps the containers in individual positions. The diameter of each opening determines which container bodies fit. Centre-to-centre spacing determines the clearance for caps and for grasping an individual container.',
    'Rak mengekalkan bekas pada kedudukan masing-masing. Diameter bukaan menentukan saiz badan bekas yang sesuai. Jarak antara pusat bukaan menentukan ruang untuk penutup dan jari ketika mengambil bekas.',
    'Le portoir maintient chaque récipient à sa place. Le diamètre des ouvertures détermine quels corps de récipient peuvent y entrer. L’entraxe détermine l’espace disponible pour les bouchons et pour saisir un récipient.',
    'La gradilla mantiene cada recipiente en su posición. El diámetro de los orificios determina qué cuerpos encajan. La distancia entre los centros determina cuánto espacio queda para los tapones y para sujetar un recipiente.'],
  [/^(tutup|penutup|segel|sumbat)\b/i,
    'Bagian penutup berpasangan dengan bukaan atau bidang tepi komponen lain. Dua penutup yang tampak sama lebar dapat memiliki profil tepi, ulir, atau cara duduk yang berbeda. Kecocokan bergantung pada bentuk kedua permukaan yang bertemu.',
    'The closure mates with an opening or rim on another component. Two covers of similar apparent width can differ in edge profile, thread or the way they seat. Fit depends on the shape of the two surfaces that meet.',
    'Penutup berpasangan dengan bukaan atau bibir pada komponen lain. Dua penutup yang kelihatan sama lebar boleh berbeza dari segi profil tepi, ulir atau cara penutup terletak pada bukaan. Keserasian bergantung pada bentuk kedua-dua permukaan yang bertemu.',
    'La fermeture se place sur une ouverture ou sur le bord d’une autre pièce. Deux couvercles de largeur apparemment voisine peuvent différer par le profil du bord, le filetage ou la portée. Leur compatibilité dépend des deux surfaces en contact.',
    'El cierre encaja en la abertura o el borde de otra pieza. Dos tapas de anchura aparentemente similar pueden tener distinto perfil, rosca o asiento. El ajuste depende de la forma de las dos superficies de contacto.'],
  [/^katup\b/i,
    'Katup mengatur aliran pada suatu jalur. Bagian sambungan menghubungkan badan katup dengan jalur itu, sedangkan bagian internal menentukan cara aliran terbuka, tertutup, atau terbagi. Ukuran sambungan dan fungsi katup merupakan dua spesifikasi yang berbeda.',
    'A valve controls flow through a line. End connections join the valve body to the line, while the internal element determines how the path opens, closes or divides. Connection size and valve function describe different aspects of the component.',
    'Injap mengawal aliran melalui suatu saluran. Sambungan hujung menghubungkan badan injap dengan saluran, manakala bahagian dalaman menentukan cara laluan terbuka, tertutup atau bercabang. Saiz sambungan dan fungsi injap ialah dua ciri yang berbeza.',
    'Une vanne commande l’écoulement dans une conduite. Les raccords relient son corps à la conduite, tandis que l’organe interne détermine comment le passage s’ouvre, se ferme ou se divise. La dimension du raccord et la fonction de la vanne sont deux caractéristiques distinctes.',
    'Una válvula controla el flujo en una conducción. Las conexiones unen el cuerpo de la válvula a la línea y el elemento interno determina cómo se abre, se cierra o se divide el paso. El tamaño de conexión y la función de la válvula describen características distintas.'],
  [/^kabel\b/i,
    'Kabel menghubungkan dua bagian perangkat melalui penghantar atau jalur sinyal. Bentuk kepala sambungan membantu mengenali pasangannya, tetapi susunan kontak dan fungsi tiap jalur juga menentukan apakah sambungan itu sesuai.',
    'A cable connects parts of an instrument through conductors or a signal path. Connector shape helps identify its mating part. Contact layout and the function assigned to each path also determine whether the connection is suitable.',
    'Kabel menyambungkan bahagian peralatan melalui pengalir atau laluan isyarat. Bentuk penyambung membantu mengenal pasti pasangannya. Susunan sesentuh dan fungsi setiap laluan turut menentukan keserasian sambungan.',
    'Un câble relie des parties d’un appareil par des conducteurs ou une voie de signal. La forme du connecteur aide à identifier la pièce correspondante. L’agencement des contacts et la fonction de chaque voie déterminent aussi la compatibilité.',
    'Un cable conecta partes de un equipo mediante conductores o una vía de señal. La forma del conector ayuda a reconocer su pareja. La disposición de los contactos y la función de cada vía también determinan la compatibilidad.'],
  [/^(selang|pipa)\b/i,
    'Saluran membawa fluida dari satu titik ke titik lain. Diameter dalam menentukan ukuran jalur aliran, sedangkan diameter luar berhubungan dengan ruang pemasangan dan jenis sambungan. Dua saluran dengan diameter luar yang sama dapat memiliki ketebalan dinding berbeda.',
    'The line carries fluid from one point to another. Its inside diameter describes the flow passage; its outside diameter affects mounting space and connection fit. Two lines with the same outside diameter can have different wall thicknesses.',
    'Saluran membawa bendalir dari satu titik ke titik lain. Diameter dalam menunjukkan saiz laluan aliran. Diameter luar berkaitan dengan ruang pemasangan dan keserasian sambungan. Dua saluran dengan diameter luar yang sama boleh mempunyai ketebalan dinding yang berbeza.',
    'La conduite transporte un fluide d’un point à un autre. Le diamètre intérieur caractérise le passage du fluide. Le diamètre extérieur intervient dans l’encombrement et le raccordement. Deux conduites de même diamètre extérieur peuvent avoir des épaisseurs de paroi différentes.',
    'La conducción lleva fluido de un punto a otro. El diámetro interior describe el paso del fluido. El diámetro exterior afecta al espacio de montaje y al ajuste de la conexión. Dos conducciones con el mismo diámetro exterior pueden tener distinto espesor de pared.'],
  [/^(adaptor|sambungan|manifold)\b/i,
    'Komponen penghubung mempertemukan dua atau lebih bagian suatu rakitan. Pada sambungan berulir, diameter saja belum menggambarkan pasangan yang sesuai karena bentuk dan jarak ulir juga berperan. Pada sambungan tanpa ulir, permukaan kontak dan arah pemasangan menentukan kedudukannya.',
    'A connecting part joins two or more elements of an assembly. For a threaded connection, diameter alone does not define the mating part because thread form and pitch also matter. On an unthreaded joint the contact surfaces and orientation determine how the parts seat.',
    'Komponen penyambung menyatukan dua atau lebih bahagian pemasangan. Bagi sambungan berulir, diameter sahaja belum menentukan pasangannya kerana bentuk dan jarak ulir juga penting. Bagi sambungan tanpa ulir, permukaan sentuhan dan arah pemasangan menentukan kedudukannya.',
    'Une pièce de raccordement réunit deux éléments ou plus d’un assemblage. Pour un raccord fileté, le diamètre ne suffit pas à définir la pièce compatible car le profil et le pas du filet comptent aussi. Sans filetage, les surfaces de contact et l’orientation déterminent la position.',
    'Una pieza de conexión une dos o más elementos de un conjunto. En una unión roscada, el diámetro por sí solo no identifica la pieza compatible porque también importan el perfil y el paso de la rosca. En una unión sin rosca, las superficies de contacto y la orientación determinan el asiento.'],
  [/^corong\b/i,
    'Bukaan lebar pada corong menerima bahan dan mengarahkannya ke bukaan yang lebih sempit. Lebar mulut, bentuk kerucut dan panjang batang berpengaruh pada kecocokan dengan wadah penerima. Corong pemisah dan corong penyaring memiliki susunan yang berbeda dari corong pemindah biasa.',
    'A funnel receives material at its wide opening and guides it toward a narrower outlet. Mouth width, cone shape and stem length affect how it fits the receiving vessel. Separating and filter funnels have different arrangements from a plain transfer funnel.',
    'Bukaan lebar corong menerima bahan dan mengarahkannya ke saluran keluar yang lebih sempit. Lebar mulut, bentuk kon dan panjang batang mempengaruhi kesesuaian dengan bekas penerima. Corong pemisah dan corong turas mempunyai susunan yang berbeza daripada corong pemindahan biasa.',
    'L’entonnoir reçoit la matière par sa large ouverture et la dirige vers une sortie plus étroite. La largeur de la bouche, la forme du cône et la longueur de la tige influent sur son adaptation au récipient. Les modèles de séparation et de filtration diffèrent d’un entonnoir de transfert simple.',
    'El embudo recibe el material por su abertura ancha y lo dirige hacia una salida más estrecha. El ancho de la boca, la forma del cono y la longitud del vástago influyen en el ajuste al recipiente. Los embudos de separación y de filtración tienen una configuración distinta a la de un embudo de trasvase.'],
  [/^(gelas ukur|silinder ukur|labu ukur)\b/i,
    'Tanda volume berkaitan dengan bentuk wadah. Silinder ukur mempunyai deret garis untuk membaca lebih dari satu volume, sedangkan labu ukur biasanya mempunyai satu garis acuan pada leher yang sempit. Toleransi ukur merupakan spesifikasi tersendiri.',
    'Volume marks relate to the vessel geometry. A graduated cylinder has a series of marks for reading multiple volumes, while a volumetric flask generally has one reference mark on a narrow neck. Measurement tolerance is a separate specification.',
    'Tanda isipadu berkaitan dengan bentuk bekas. Silinder penyukat mempunyai beberapa tanda untuk membaca pelbagai isipadu, manakala kelalang volumetrik lazimnya mempunyai satu tanda rujukan pada leher yang sempit. Toleransi ukuran ialah spesifikasi yang berasingan.',
    'Les repères de volume correspondent à la géométrie du récipient. Une éprouvette graduée porte une série de traits pour lire plusieurs volumes, tandis qu’une fiole jaugée porte généralement un seul trait sur un col étroit. La tolérance de mesure constitue une spécification distincte.',
    'Las marcas de volumen se relacionan con la geometría del recipiente. Una probeta tiene varias graduaciones para leer distintos volúmenes, mientras que un matraz aforado suele tener una sola marca en un cuello estrecho. La tolerancia de medida constituye una especificación independiente.'],
  [/^kuvet\b/i,
    'Kuvet menempatkan sampel pada jalur cahaya suatu instrumen optik. Panjang lintasan cahaya berbeda dari lebar luar wadah. Bahan dinding dan rentang panjang gelombang yang sesuai menentukan pemakaiannya pada instrumen tertentu.',
    'A cuvette holds a sample in the light path of an optical instrument. Optical path length is distinct from the external width of the container. Wall material and the applicable wavelength range determine suitability for a particular instrument.',
    'Kuvet menempatkan sampel pada laluan cahaya alat optik. Panjang laluan cahaya berbeza daripada lebar luar bekas. Bahan dinding dan julat panjang gelombang yang sesuai menentukan keserasian dengan alat tertentu.',
    'Une cuvette place l’échantillon sur le trajet lumineux d’un instrument optique. Le trajet optique est distinct de la largeur extérieure du récipient. Le matériau des parois et la gamme de longueurs d’onde déterminent son adéquation à l’appareil.',
    'Una cubeta coloca la muestra en el trayecto de luz de un instrumento óptico. La longitud del paso óptico es distinta del ancho exterior del recipiente. El material de las paredes y el intervalo de longitudes de onda determinan su idoneidad para el instrumento.'],
  [/^(batang pengaduk|pengaduk magnetik)\b/i,
    'Pengaduk memindahkan gerakan ke cairan melalui bagian yang bersentuhan dengan cairan tersebut. Batang langsung dan batang magnetik menerima gerakan dengan cara berbeda. Bentuk dasar wadah dan ukuran batang menentukan ruang yang tersedia untuk gerak pengaduk.',
    'A stirrer transfers motion to liquid through the part in contact with it. A hand-driven rod and a magnetic stir bar receive motion in different ways. Vessel-base geometry and bar size determine the space available for the stirring element to move.',
    'Pengacau memindahkan gerakan kepada cecair melalui bahagian yang menyentuh cecair. Batang tangan dan batang magnet menerima gerakan dengan cara yang berbeza. Bentuk dasar bekas dan saiz batang menentukan ruang pergerakan pengacau.',
    'Un agitateur transmet un mouvement au liquide par la pièce qui le touche. Une tige entraînée à la main et un barreau magnétique reçoivent ce mouvement différemment. La forme du fond du récipient et les dimensions du barreau déterminent l’espace disponible.',
    'Un agitador transmite movimiento al líquido a través de la pieza que lo toca. Una varilla manual y una barra magnética reciben el movimiento de distinta manera. La geometría del fondo del recipiente y el tamaño de la barra determinan el espacio disponible para la agitación.']
];
function labPurpose(name, lang) {
  const i = ['id','en','ms','fr','es'].indexOf(lang);
  if (i < 0) return '';
  const row = equipmentPurposes.find(entry => entry[0].test(name));
  return row ? row[i+1] : '';
}

const purposeTests = principles.map(([p,...v])=>[new RegExp(p,'i'),v]);
const categoryOrFamily = (raw, family, i) => categories[clean(raw)]?.[i] || families[family][i];
const concentrationTerms = {EDP:'eau de parfum', EDT:'eau de toilette', EDC:'eau de cologne', Extrait:'extrait de parfum'};
const referenceModel = source => clean(source).replace(/\s*\((?:Penjepit|Penyimpan|Rak |Pengatur|Sekop|Celemek|Jerigen|Sarung|Sensor |Pelindung|Cawan|Meja|Pipet)[^)]*\)\s*$/i,'').trim() || clean(source);
function perfumeTerm(value, i) {
  return lookupTerms.reduce((str, [pattern, variants]) => str.replace(pattern, () => variants[i]), clean(value));
}
function phrase(fragments) {
  return fragments.filter(Boolean).join(' · ');
}
function collect(phraseText, patterns, index, maximum) {
  const hits = patterns.filter(item => item.pattern.test(phraseText)).map(item => item.text[index]);
  return [...new Set(hits)].slice(0,maximum);
}
function getLab(name, sourceName, visual, reference, category, key, lang, nameOnly=false) {
  const i = localeIndex(lang);
  const original = clean(name);
  const normalized = norm(original);
  const exact = blocks.find(([head]) => normalized === head || normalized.startsWith(head+' '));
  const head = exact?.[0] || normalized.split(/[\s,;(/]+/)[0];
  const classification = exact?.[1] || nouns[head];
  const family = classification?.[0] || 'general';
  const noun = i ? classification?.[i] || families[family][i] : original;
  const cat = categoryOrFamily(category,family,i);
  const ref = clean(reference);
  const code = clean(key).toUpperCase();
  const model = referenceModel(sourceName) || original;
  const sub = normalized.slice(head.length);
  const visualText = clean(visual);
  const subterms = i ? collect(sub,modifierPatterns,i - 1,5) : [];
  const qualified = i && subterms.length ? noun+' ('+subterms.join(', ')+')' : noun;
  const displayName = i ? phrase([qualified, model]) : original;
  if(nameOnly)return {name:displayName,title:phrase([displayName,code])};
  const view = labIllustration(visualText,i);
  const exactPurpose = labPurpose(original, lang);
  const principle = purposeTests.find(([re])=>re.test(original))?.[1]?.[i] || '';
  const functionText = exactPurpose || principle;
  const contextual = functionText && (functionText.length > 235 || /^kondensor/i.test(original)) ? '' : profiles[family][i];
  const introduction = interpolate(copy.labIntro[i],{name:qualified,cat,source:model,ref});
  const description = [
    introduction,
    [functionText,contextual].filter(Boolean).join(' '),
    [view.text,copy.visualBasis[i]].filter(Boolean).join(' '),
    interpolate(copy.labVariants[i],{code})
  ];
  const summary = phrase([qualified, cat, ref, i ? model : view.all.slice(0,4).join(', ')]);
  const title = phrase([displayName,code]);
  const facts = [
    [labels.code[i],code,'sku'],[labels.topic[i],cat,'category'],[labels.ref[i],ref,'mpn'],
    [labels.model[i],model,'']
  ];
  return {name:displayName, title, summary, keywords:[displayName,model,ref,cat,code].filter(Boolean).join(', '),
    alt:phrase([qualified,view.all.slice(0,4).join(', ')]), description, facts, category:cat, topic:cat};
}
function getPerfume(name, format, volume, concentration, segment, key, lang, visual='', status='', visualType='', nameOnly=false) {
  const i = localeIndex(lang);
  const category = (/^botol decant parfum atomizer/i.test(name) ? formats.Aksesoris : formats[format] || formats.Parfum)[i];
  const accessory = /^botol decant parfum atomizer/i.test(name) || format === 'Aksesoris';
  const group = accessory ? 'accessory' : formatProfile[format] || 'other';
  const titleSource = clean(name).replace(/\btester for (?:her women|him men)\b/ig,(_,offset,str)=>/her women/i.test(str.slice(offset,offset+21))?'Tester for Women':'Tester for Men').replace(/\b(for her|pour femme) women\b/ig,'$1').replace(/\b(for him|pour homme) men\b/ig,'$1').replace(/(?:parfum wanita )?perfume cewek tahan lama dan wangi|(?:original )?tahan lama(?: dan wangi)?/ig,'').replace(/(ED[PTC]|extrait|parfum)\s+original(?=\s*(?:$|-|\d))/ig,'$1').trim();
  const named = /^botol decant parfum atomizer/i.test(name) ? ['Botol atomizer perjalanan untuk dekant parfum','Travel atomizer bottle for fragrance decants','Botol pengabus perjalanan untuk dekant wangian','Flacon vaporisateur de voyage pour décant','Frasco atomizador de viaje para decant'][i]+' '+clean(volume) : perfumeTerm(titleSource,i);
  const code = clean(key).toUpperCase();
  if(nameOnly)return {name:named,title:phrase([named,code])};
  const v = perfumeTerm(volume,i);
  const c = clean(concentration);
  const s = labels[norm(segment)]?.[i] || '';
  const descC = concentrationTerms[c] ? c+' ('+concentrationTerms[c]+')' : c;
  const description = [
    interpolate(copy.perfIntro[i],{name:named,cat:category,code}),
    fragranceProfiles[group][i],
    v ? interpolate(copy.volume[i],{v}) : copy.noVolume[i],
    c ? interpolate(copy.conc[i],{c:descC}) : copy.noConc[i],
    s ? interpolate(copy.seg[i],{s}) : copy.noSeg[i]
  ];
  const appearance = perfumeVisual(clean(visual), allLocales[i], clean(status), clean(visualType));
  if (appearance) description.push(appearance);
  const facts = [
    [labels.code[i],code,'sku'],[labels.topic[i],category,'category'],
    [labels.volume[i],v,''],[labels.concentration[i],descC,''],[labels.segment[i],s,'']
  ].filter(item => item[1]);
  const details = [category,v,c,s].filter(Boolean);
  return { name:named, title:phrase([named,code]), summary:phrase([named,...details]), keywords:[named,...details,code].join(', '),
    alt:phrase([named,category,v]), description, facts, category, topic:category };
}
const searchLexNorm=value=>clean(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const searchLex=new Map();
const addSearchLex=(source,values)=>{
 const key=searchLexNorm(source);if(!key)return;
 const terms=searchLex.get(key)||new Set();
 for(const value of values)if(value)terms.add(value);
 searchLex.set(key,terms);
};
for(const [source,values] of [...Object.entries(nouns),...Object.entries(specifics)])addSearchLex(source,values.slice(1));
for(const [source,...values] of [...traits,...modifiers,...pictureObjects,...appearanceWords]){
 addSearchLex(source,values);
 for(const alias of splitAliases(source))if(alias.length>2)addSearchLex(alias,values);
}
for(const [source,values] of Object.entries(positions))addSearchLex(source,values);
const maxSearchLexWords=Math.max(1,...Array.from(searchLex.keys(),key=>key.split(' ').length));
const labSearchWords=value=>{
 const words=searchLexNorm(value).split(' '), result=new Set();
 for(let i=0;i<words.length;i++)for(let length=1;length<=maxSearchLexWords&&i+length<=words.length;length++){
  const aliases=searchLex.get(words.slice(i,i+length).join(' '));
  if(aliases)for(const alias of aliases)result.add(alias);
 }
 return Array.from(result);
};
globalThis.DiracProductLocales = Object.freeze({lab:getLab, perfume:getPerfume,labSearchWords,labSearchGroups:()=>Array.from(searchLex,([key,values])=>[key,...values])});

})();

(() => {
  'use strict';
  const groups = Object.freeze({"lab":["katalog-pijarlab-data.json","katalog-rantalab-2-data.json","katalog-arunalab-2-data.json","katalog-bayulab-2-data.json","katalog-bayulab-data.json","katalog-arunalab-data.json"],"perfume":["katalog-rantalab-data.json","katalog-pijarlab-2-data.json","katalog-ombaklab-2-data.json","katalog-ombaklab-data.json","katalog-bumilab-data.json","katalog-embunlab-data.json","katalog-ularlab-2-data.json"]});
  const langs = ['id','en','ms','fr','es'];
  const choose = () => {
    const language = globalThis.SiteCoreI18n?.language?.() || document.documentElement.getAttribute('data-dirac-ui-lang') || new URLSearchParams(location.search).get('lang') || document.documentElement.lang;
    return langs.includes(language) ? language : 'id';
  };
  const path = (key, language = choose()) => {
    if (!/^[lp][1-9]\d{0,4}$/.test(key)) throw new TypeError('Invalid catalogue key');
    return nativeCatalogPath(key,language);
  };
  const filePattern = /^[a-z0-9][a-z0-9._-]{0,100}\.webp$/i;
  const labFile = /^((?:seri00[1-7]lab|arunikalab|porcshe|mejalab))([1-9]\d{0,2}|1000)\.webp$/;
  const importedImage = value => {
    if (!value) return '';
    if (filePattern.test(value)) return new URL(value,document.baseURI).href;
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port || url.search || url.hash || !/^\/[a-z0-9]+\/[a-z0-9._-]+\.webp$/i.test(url.pathname)) return '';
    return ['gtkeamanan-sketch.github.io','gtlivechat-cpu.github.io'].includes(url.host) ? url.href : '';
  };
  const perfumeShowcase=(product,legacyPhoto)=>{
    const imported=Boolean(product.catalogKey||product.kind==='perfume');
    const name=String((imported?product.name:product.title)||'');
    const format=String(product.format||product.category||'');
    if(/\b(?:decants?|try[\s-]*me|vials?|samples?|testers?|miniatur(?:e)?s?|travel[\s-]*(?:size|spray|set)|atomizers?|aksesoris|accessor(?:y|ies)|bundle)\b/iu.test(name+' '+format))return false;
    if(!imported)return product.imageGenerated===true&&typeof legacyPhoto==='function'&&Boolean(legacyPhoto(product));
    const source=product.imageSource??product.image;
    const status=product.statusSource??product.status;
    if(!['Gambar tersedia','Cocok secara visual','Padanan gambar','Aset tercatat di repositori'].includes(status)||typeof source!=='string'||!source||filePattern.test(source))return false;
    try{return Boolean(importedImage(source));}catch{return false;}
  };
  const catalogueLabels = {
    id:['Konfirmasi ketersediaan','Parfum','Lihat detail','Harga melalui penawaran','Jelajahi katalog lengkap'],
    en:['Confirm availability','Perfume','View details','Request a quote','Browse the full catalogue'],
    ms:['Sahkan ketersediaan','Minyak wangi','Lihat butiran','Minta sebut harga','Terokai katalog lengkap'],
    fr:['Disponibilité à confirmer','Parfum','Voir les détails','Demander un devis','Parcourir le catalogue complet'],
    es:['Confirmar disponibilidad','Perfume','Ver detalles','Solicitar presupuesto','Ver el catálogo completo']
  };
  const labels = () => catalogueLabels[choose()];
  const updatedHub = () => {
    const lang = choose();
    for (const link of document.querySelectorAll('a[data-import-hub]')) {
      link.textContent = labels()[4];
      link.href='./sitemap.html?daftar=produk'+(lang==='id'?'':'&lang='+lang);
    }
  };
  const makeProduct = (row,kind) => {
    const lab=kind==='lab';
    const {key,name} = row;
    if (!(lab ? /^l[1-9]\d{0,4}$/ : /^p[1-9]\d{0,4}$/).test(key)) throw new TypeError('Invalid catalogue record');
    let product;
    if (lab) {
      const {source_name:source,visual,reference,category,sku,image_local:file} = row;
      const family=labFile.exec(file);
      if (!family) throw new TypeError('Invalid laboratory image name');
      product={id:key,catalogKey:key,catalogSearch:[name,source,reference,sku,key,file,file.slice(0,-5)],title:name,
        catalogVisual:visual,category:'Alat',subcategory:category || 'Laboratorium',sourceProductId:reference,catalogNumber:sku||reference,
        internalSku:sku||reference, imageStatus:'ready',imageFile:file,imageFolder:family[1],
        imageUrl:'https://gtkeamanan-sketch.github.io/'+family[1]+'/'+file,price:null,
        localize:(lang,nameOnly=false)=>globalThis.DiracProductLocales.lab(name,source,visual,reference,category,key,lang,nameOnly)};
    } else {
      const {format,volume,concentration,segment,reference:ref,image,status,aliases,visual,visual_type:visualType} = row;
      const basename=image.split('/').pop();
      product={id:key,code:key,docId:key,catalogKey:key,catalogSearch:[name,key,ref,format,volume,concentration,basename,basename.replace(/\.webp$/i,''),...aliases],
        name,catalogVisual:visual,category:format||'Parfum',size:volume,concentration,target:segment,ref,
        imageSource:image,imageUrl:importedImage(image),img:basename,imageGenerated:Boolean(image),
        status:'confirm',price:null,brand:'',statusSource:status,
        localize:(lang,nameOnly=false)=>globalThis.DiracProductLocales.perfume(name,format,volume,concentration,segment,key,lang,visual,status,visualType,nameOnly)};
    }
    const known=typeof nativeSourceFields!=='undefined'?nativeSourceFields[key]:null;
    if(known?.[0]){product.confirmedBrand=known[0];product.brand=known[0];}
    let lastLanguage,display;
    product.catalogLocale=() => {
      const lang=choose();
      if (lang!==lastLanguage) {
        const detail=product.localize(lang);
        display={title:detail.name,summary:detail.summary,category:detail.category,alt:detail.alt};
        lastLanguage=lang;
      }
      return display;
    };
    if (!lab) Object.defineProperties(product,{
      title:{get:()=>product.catalogLocale().title},
      notes:{get:()=>product.catalogLocale().summary},
      statusLabel:{get:()=>labels()[0]}
    });
    return product;
  };
  const readGroup = async (kind,index) => {
    if (!Object.prototype.hasOwnProperty.call(groups,kind) || !Number.isInteger(index) || index < 0 || index >= groups[kind].length) throw new TypeError('Invalid catalogue group');
    const envelope = await globalThis.DiracJSON.read(groups[kind][index]);
    const group = envelope.catalogImport;
    if (!group || !Array.isArray(group.records) || group.records.length < 1 || group.records.length > 1500) throw new TypeError('Invalid catalogue data');
    return group;
  };
  const product = async key => {
    if (typeof key !== 'string' || !/^[lp][1-9]\d{0,4}$/.test(key)) return null;
    const kind = key[0] === 'l' ? 'lab' : 'perfume';
    const number = Number(key.slice(1))-1;
    const index = Math.floor(number/1500);
    if (index >= groups[kind].length) return null;
    const group = await readGroup(kind,index);
    const row = group.records[number%1500];
    return row?.key === key && row.kind === kind ? row : null;
  };
  const preload = kind => Object.hasOwn(groups,kind) ? Promise.all(groups[kind].map((_,index)=>readGroup(kind,index))).catch(()=>null) : Promise.resolve(null);
  const merge = async (legacy,kind) => {
    if (!Object.prototype.hasOwnProperty.call(groups,kind)) throw new TypeError('Invalid catalogue');
    const parts = await Promise.all(groups[kind].map((_,index)=>readGroup(kind,index)));
    const identities=parts[0].aliases;
    const request=new URLSearchParams(location.search);
    const codes=request.getAll('produk');
    const oldHash=location.hash.match(kind==='lab'?/^#lab-produk-(\d{1,5})$/:/^#(?:produk|detail|rincian-produk)-([A-Za-z0-9]+)$/i);
    const code=codes.length===1?codes[0]:!codes.length && oldHash?oldHash[1]:'';
    if (code && Object.prototype.hasOwnProperty.call(identities,code)) {
      const lang=request.get('lang')||choose();
      location.replace(path(identities[code],lang));
      return null;
    }
    const existing=legacy.filter(p=>!Object.prototype.hasOwnProperty.call(identities,kind==='lab'?p.id:p.code));
    return existing.concat(...parts.map(group=>group.records.map(row=>makeProduct(row,kind))));
  };
  const previewText = {
    id: ["FOTO PRODUK BELUM TERSEDIA", "Produk", "Minta foto terkini dan konfirmasi spesifikasi sebelum memesan."],
    en: ["PRODUCT PHOTO UNAVAILABLE", "Product", "Ask for a recent photo and confirm the specifications before ordering."],
    ms: ["FOTO PRODUK BELUM TERSEDIA", "Produk", "Minta foto terkini dan sahkan spesifikasi sebelum membuat pesanan."],
    fr: ["PHOTO DU PRODUIT INDISPONIBLE", "Produit", "Demandez une photo récente et confirmez les caractéristiques avant de commander."],
    es: ["FOTO DEL PRODUCTO NO DISPONIBLE", "Producto", "Pida una foto reciente y confirme las especificaciones antes de hacer el pedido."]
  };
  const productPreviewSource = title => {
    const copy = previewText[document.documentElement.lang] || previewText.id;
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns,"svg");
    svg.setAttribute("xmlns",ns); svg.setAttribute("viewBox","0 0 1200 675");
    const rect = document.createElementNS(ns,"rect");
    rect.setAttribute("width","1200"); rect.setAttribute("height","675"); rect.setAttribute("fill","#f7f4ec");
    svg.append(rect);
    const line = (value,y,size,color) => {
      const textNode = document.createElementNS(ns,"text");
      textNode.setAttribute("x","80"); textNode.setAttribute("y",String(y));
      textNode.setAttribute("font-family","Arial,sans-serif"); textNode.setAttribute("font-size",String(size));
      textNode.setAttribute("fill",color); textNode.textContent = value; svg.append(textNode);
    };
    line(copy[0],155,23,"#79613a");
    const label = String((title && globalThis.SiteCoreI18n?.text(title)) || title || copy[1]).replace(/[\u0000-\u001f\u007f]/g," ").slice(0,150);
    line(label.slice(0,48),275,31,"#12334d");
    line(label.slice(48,96),323,31,"#12334d");
    line(label.slice(96),371,31,"#12334d");
    line(copy[2],520,23,"#52675e");
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  };
  const importedPhoto=(image,product,preview,onUnavailable)=>{
    const local=product.imageFile || product.img;
    const first=importedImage(product.imageSource || product.imageUrl);
    const alternative=filePattern.test(local)&&!/^https:\/\/gtkeamanan-sketch\.github\.io\/(kelyvo|lyzaro|nuvako|qevuno|ruvexa|vemiku)prfm\/\1(?:000[1-9]|00[1-9]\d|0[1-9]\d{2}|1000)prfm\.webp$/.test(first)?new URL(local,document.baseURI).href:'';
    image.alt=product.catalogLocale().alt || product.catalogLocale().title;
    const unavailable=()=>{if(onUnavailable)onUnavailable();else image.src=preview();};
    if (!first) { unavailable(); return; }
    image.addEventListener('error',()=>{
      if (alternative && alternative!==first) {
        image.addEventListener('error',unavailable,{once:true});
        image.src=alternative;
      } else unavailable();
    },{once:true});
    image.src=first;
  };
  const element=(tag,style,text)=>{
    const node=document.createElement(tag);
    if(style)node.className=style;
    if(text)node.textContent=text;
    return node;
  };
  const card=(product,preview,related=false,showcase=false)=>{
    const locale=product.catalogLocale(),copy=labels();
    const link=element('a',related?'ptd-market-related-card':'ptd-static-product-link');
    link.href=path(product.catalogKey);
    link.setAttribute('data-dirac-no-translate','');
    link.setAttribute('aria-label',copy[2]+' · '+locale.title);
    const media=element('div',related?'ptd-market-related-media':'ptd-static-product-media');
    const photo=element('img');
    photo.width=related && !product.catalogKey.startsWith('l')?800:1280; photo.height=related && !product.catalogKey.startsWith('l')?600:720; photo.loading='lazy'; photo.decoding='async';
    importedPhoto(photo,product,()=>preview(locale.title),showcase?()=>{const entry=photo.closest('article');if(entry)entry.hidden=true;else photo.hidden=true;}:undefined);
    media.append(photo);
    const body=element('div',related?'ptd-market-related-copy':'ptd-static-product-body');
    body.append(element('p',related?'ptd-market-related-category':'ptd-static-product-kicker',locale.category),
      element(related?'strong':'h3','',locale.title));
    if(!related){if(product.confirmedBrand)body.append(element('p','ptd-static-product-brand',product.confirmedBrand));body.append(element('p','ptd-static-product-notes',publicText(locale.summary,product.catalogKey.toUpperCase())));}
    body.append(element(related?'span':'p',related?'ptd-market-related-price':'ptd-static-product-price',copy[3]));
    if(!related){
      const meta=element('div','ptd-static-product-meta');
      meta.append(element('span','ptd-static-product-status',copy[0]),element('span','ptd-static-detail-cta',copy[2]));
      body.append(meta);
    }
    link.append(media,body);
    if(related)return link;
    const article=element('article','ptd-static-product');
    article.setAttribute('data-dirac-no-translate','');
    article.setAttribute('data-market-card','');
    article.dataset.catalogKey=product.catalogKey;
    article.append(link);
    return article;
  };
  const relatedPerfumeText = product => {
    const language = choose(), index = langs.indexOf(language);
    const terms = {
      Parfum:['Parfum','Perfume','Minyak wangi','Parfum','Perfume'],
      Designer:['Designer','Designer','Pereka','Créateur','De diseñador'],
      Niche:['Niche','Niche','Niche','Niche','De nicho'],
      Lokal:['Lokal','Local','Tempatan','Local','Local'],
      'Timur Tengah':['Timur Tengah','Middle Eastern','Timur Tengah','Moyen-Orient','Oriente Medio']
    };
    const title = globalThis.DiracProductLocales.perfume(product.title,'','','','',String(product.code),language).name;
    return {title,category:terms[product.category]?.[index]||product.category,view:labels()[2],quote:labels()[3]};
  };
  const publicCode=(value,fallback)=>/\.webp\b/i.test(String(value??''))?String(fallback):String(value??'');
  const publicText=(value,fallback)=>String(value??'').replace(/\b[a-z0-9][a-z0-9_.-]*\.webp\b/gi,String(fallback));
  const loadingCopy={id:['Memuat katalog…','produk awal tersedia · katalog lengkap sedang dimuat','Sebelumnya','Berikutnya'],en:['Loading catalogue…','initial products available · loading full catalogue','Previous','Next'],ms:['Memuatkan katalog…','produk awal tersedia · memuatkan katalog penuh','Sebelumnya','Seterusnya'],fr:['Chargement du catalogue…','premiers produits disponibles · chargement du catalogue complet','Précédent','Suivant'],es:['Cargando catálogo…','productos iniciales disponibles · cargando el catálogo completo','Anterior','Siguiente']};
  // Start the same verified first group earlier; never load details or issue a recurring task.
  const initialGroups=new Map();
  const initialGroupIndex=kind=>kind==='perfume'?[3,4,5][Math.floor(Math.random()*3)]:Math.floor(Math.random()*Math.max(1,groups[kind].length));
  const primeInitial=kind=>{
    if(!Object.hasOwn(groups,kind))return null;
    const pathname=location.pathname,params=new URLSearchParams(location.search);
    if(!(kind==='lab'?/(?:^|\/)laboratorium(?:\.html)?\/?$/:/(?:^|\/)parfum-(?:designer|lokal|niche|timur-tengah)(?:\.html)?\/?$/).test(pathname)||params.has('produk')||params.has('sku')||params.has('topik')||/^#(?:lab-produk|produk|detail|rincian-produk)-/i.test(location.hash))return null;
    if(!initialGroups.has(kind)){
      const pending=readGroup(kind,initialGroupIndex(kind));
      initialGroups.set(kind,pending);pending.catch(()=>{if(initialGroups.get(kind)===pending)initialGroups.delete(kind);});
    }
    return initialGroups.get(kind);
  };
  const initialCatalogue=async(kind,grid,status,search,controls,previous,next,pageLabel)=>{
    if(!grid||!status)return null;
    const params=new URLSearchParams(location.search);
    if(params.has('produk')||params.has('topik')||location.hash.match(/^#(?:lab-produk|produk|detail|rincian-produk)-/i))return null;
    const copy=loadingCopy[choose()];status.classList.add('catalogue-search-busy');status.textContent=copy[0];
    let group;try{group=await (primeInitial(kind)||readGroup(kind,initialGroupIndex(kind)));}catch{return null;}
    const pool=sample(group.records.filter(row=>row.kind===kind&&(kind!=='perfume'||perfumeShowcase(row))),kind==='perfume'?52:1000).map(row=>makeProduct(row,kind));
    if(!pool.length)return null;
    let offset=0,temporary;
    if(!previous||!next){temporary=element('nav','lab-pager');previous=element('button','button ghost',copy[2]);next=element('button','button ghost',copy[3]);previous.type=next.type='button';temporary.append(previous,next);grid.after(temporary);}
    const locked=(controls||[]).filter(Boolean).map(control=>[control,control.disabled]);locked.forEach(([control])=>control.disabled=true);
    const fold=value=>String(value??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
    const visible=pool;
    const waitingCopy={id:'Katalog awal ditampilkan · pencarian menunggu katalog lengkap',en:'Initial preview shown · search is waiting for the full catalogue',ms:'Pratonton awal dipaparkan · carian menunggu katalog penuh',fr:'Aperçu initial affiché · recherche en attente du catalogue complet',es:'Vista previa inicial · la búsqueda espera el catálogo completo'};
    const draw=()=>{
      const words=loadingCopy[choose()];
      offset=Math.max(0,Math.min(offset,Math.max(0,Math.ceil(visible.length/52)-1)*52));
      if(visible.length){grid.setAttribute('aria-busy','false');grid.inert=false;grid.replaceChildren(...visible.slice(offset,offset+52).map(p=>card(p,productPreviewSource,false,kind==='perfume')));}
      else{grid.setAttribute('aria-busy','true');grid.inert=true;grid.replaceChildren(...Array.from({length:6},()=>{const el=element('div','catalogue-loading-card');el.setAttribute('aria-hidden','true');return el;}));}
      status.textContent=visible.length?String(visible.length)+' '+words[1]:words[0];
      previous.disabled=offset===0;next.disabled=offset+52>=visible.length;
      if(pageLabel)pageLabel.textContent=String(Math.floor(offset/52)+1)+' / '+Math.max(1,Math.ceil(visible.length/52));
    };
    const paint=()=>{draw();if(String(search?.value||'').trim())status.textContent=waitingCopy[choose()];};
    const back=()=>{offset=Math.max(0,offset-52);paint();},forward=()=>{if(offset+52<visible.length){offset+=52;paint();}},input=()=>{offset=0;status.textContent=String(search?.value||'').trim()?waitingCopy[choose()]:String(visible.length)+' '+loadingCopy[choose()][1];};
    previous.addEventListener('click',back);next.addEventListener('click',forward);search?.addEventListener('input',input);paint();
    await new Promise(resolve=>setTimeout(resolve,0));
    return {get keys(){return pool.slice(0,Math.min(pool.length,offset+52)).map(p=>p.catalogKey);},page:()=>Math.floor(offset/52)+1,cleanup:()=>{previous.removeEventListener('click',back);next.removeEventListener('click',forward);search?.removeEventListener('input',input);temporary?.remove();locked.forEach(([control,was])=>control.disabled=was);}};
  };
  const prioritize=(rows,productOf,stage)=>{
    if(!stage)return rows;
    const position=new Map(stage.keys.map((key,index)=>[key,index])),first=[],rest=[];
    for(const row of rows)(position.has(productOf(row).catalogKey)?first:rest).push(row);
    first.sort((a,b)=>position.get(productOf(a).catalogKey)-position.get(productOf(b).catalogKey));return first.concat(rest);
  };
  const initialLoading=(grid,status)=>{
    if(!grid||!status)return;
    status.classList.add('catalogue-search-busy');status.textContent=loadingCopy[choose()][0];
    grid.setAttribute('aria-busy','true');grid.inert=true;
    if(!grid.children.length||(grid.matches('[data-market-grid]')&&!grid.querySelector('article:not([hidden])')))grid.replaceChildren(...Array.from({length:6},()=>{const el=element('div','catalogue-loading-card');el.setAttribute('aria-hidden','true');return el;}));
  };
  const finishLoading=(grid,status)=>{if(grid){grid.setAttribute('aria-busy','false');grid.inert=false;}status?.classList.remove('catalogue-search-busy');};
  const sample=(items,count)=>{
    const picks=new Map(),n=Math.min(count,items.length);
    return Array.from({length:n},(_,i)=>{const j=i+Math.floor(Math.random()*(items.length-i)),p=picks.get(j)??j;picks.set(j,picks.get(i)??i);return items[p];});
  };
  const quickRelated=async(kind,key,grid)=>{
    if(!grid||grid.children.length>=50)return false;
    const home=/^[lp][1-9]\d{0,4}$/.test(String(key))?Math.floor((Number(String(key).slice(1))-1)/1500):-1;
    const indices=groups[kind].map((_,i)=>i),other=sample(indices.filter(i=>i!==home),1)[0];
    const selected=indices.includes(home)?[home,other]:sample(indices,2);
    const parts=await Promise.allSettled(selected.filter(Number.isInteger).map(i=>readGroup(kind,i)));
    const available=parts.flatMap(p=>p.status==='fulfilled'?p.value.records:[]).filter(r=>r.kind===kind&&r.key!==key&&(kind==='lab'||(r.format!=='Aksesoris'&&r.format!=='Bundle'&&!/^botol decant parfum atomizer/i.test(r.name))));
    if(available.length<50)return false;
    if(grid.children.length<50)grid.replaceChildren(...sample(available,50).map(row=>card(makeProduct(row,kind),productPreviewSource,true)));
    return true;
  };
  const fallbackRelated = async (kind,key,grid) => {
    if (!grid || grid.children.length>=50) return;
    if(await quickRelated(kind,key,grid))return;
    const available = await merge([],kind);
    if (!available || grid.children.length>=50) return;
    const picks = available.filter(item=>item.catalogKey!==key).map(item=>({item,rank:Math.random()}))
      .sort((a,b)=>a.rank-b.rank).slice(0,50);
    grid.replaceChildren(...picks.map(({item})=>card(item,productPreviewSource,true)));
  };
  Object.defineProperty(globalThis,'DiracCatalogImport',{value:Object.freeze({merge,preload,path,labels,card,product,preview:productPreviewSource,fallbackRelated,relatedPerfumeText,primeInitial,initialCatalogue,initialLoading,finishLoading,prioritize,quickRelated,sample,publicCode,publicText,perfumeShowcase}),writable:false,configurable:false});
  document.addEventListener('DOMContentLoaded',updatedHub,{once:true});
  document.addEventListener('DOMContentLoaded',()=>{
    if(!/(?:^|\/)(?:laboratorium|parfum-(?:designer|lokal|niche|timur-tengah))(?:\.html)?\/?$/i.test(location.pathname))return;
    const current=new URL(location.href);if([...current.searchParams.keys()].some(k=>k!=='lang'&&k!=='cari'))return;
    const requested=current.searchParams.getAll('lang');if(requested.length>1||requested.length&&!langs.includes(requested[0]))return;
    if(/^#(?:lab-produk|produk|detail|rincian-produk)-/i.test(current.hash))return;
    current.search='';current.hash='';
    const lang=requested[0]||'id',address=code=>{const u=new URL(current);if(code!=='id'&&code!=='x-default')u.searchParams.set('lang',code);return u.href;};
    const setLink=(selector,attrs,href)=>{let link=document.head.querySelector(selector);if(!link){link=document.createElement('link');for(const [k,v] of Object.entries(attrs))link.setAttribute(k,v);document.head.append(link);}link.href=href;};
    setLink('link[rel="canonical"]',{rel:'canonical'},address(lang));
    for(const code of [...langs,'x-default'])setLink('link[rel="alternate"][hreflang="'+code+'"]',{rel:'alternate',hreflang:code},address(code));
    document.querySelector('meta[property="og:url"]')?.setAttribute('content',address(lang));
  },{once:true});
  document.addEventListener('change',event=>{
    if (event.target.id==='dirac-pref-language') Promise.resolve().then(()=>globalThis.SiteCoreI18n?.settled?.()).then(updatedHub);
  });
})();

(() => {
  'use strict';

  const normalize = value => {
    const raw=String(value??'');
    if(!/[^\x00-\x7f]/.test(raw))return raw.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
    const folded=raw.replace(/[™℠®]/gu,'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    return folded.replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  };
  const compact = text => text.replace(/ /g, '');
  const searchLanguages = ['id','en','ms','fr','es'];

  // A release-pinned derivative of the existing, already-verified public catalogue.
  // The original data/locale guards finish before this optional one-attempt shortcut.
  const searchIndexAssets = {"lab":{"version":2,"rows":41416,"rawBytes":22386828,"compressedBytes":9943445,"stringCount":348361,"stringBytes":6825148,"maxStringBytes":520,"sequenceCount":151727,"sequenceEntries":1906205,"maxSequenceLength":71,"stats":{"labels":{"keys":267682,"entries":268244,"runs":0},"words":{"keys":147422,"entries":595233,"runs":7632},"body":{"keys":154630,"entries":30821012,"runs":252451},"focus":{"keys":117769,"entries":2978290,"runs":39030}},"sha512":"PnKdgYH6nCE+2gi2DWFbs8dgaqemz/g1RaufpVyyGqwyzQugIbC7QxzA+/OCesPoCGGiVdN0OrmShIKeH0VBeg==","rawSha512":"X5wt8+AQG2rSVIMmX3Al6lwhOycE5fUyPQjczbtIjOfbWWzuSD4yVNW1A6mplnk1bIt6wx4nCPKxUTRt+0KhDQ=="},"perfume":{"version":2,"rows":14986,"rawBytes":9081954,"compressedBytes":2924512,"stringCount":122410,"stringBytes":3166190,"maxStringBytes":117,"sequenceCount":91110,"sequenceEntries":1582044,"maxSequenceLength":41,"stats":{"labels":{"keys":94030,"entries":126272,"runs":1066},"words":{"keys":38243,"entries":297423,"runs":10048},"body":{"keys":42592,"entries":8247565,"runs":128086},"focus":{"keys":39234,"entries":689089,"runs":15494}},"sha512":"E3PZvGqntLY93iutU/EFBh1z/IlMKV7cYEyeGxaB3aTTm6HYv8DnZsCbbrp64nDU2iqpP8LXIjhodnGCRkHMKA==","rawSha512":"M/S1wk3jf5Iw2qa2W3BgwZdqRDO9BEWWnFul/Ai/XxLIZ8ZqW5YPZNUZBOcm7GO4jHxLXxbSjLshFvRkfc63Iw=="},"labExtra":{"version":2,"rows":9480,"rawBytes":8044099,"compressedBytes":3027207,"stringCount":98247,"stringBytes":1927032,"maxStringBytes":83,"sequenceCount":93169,"sequenceEntries":1491510,"maxSequenceLength":47,"stats":{"labels":{"keys":67482,"entries":68125,"runs":36},"words":{"keys":27631,"entries":234541,"runs":1894},"body":{"keys":30861,"entries":1166637,"runs":34231},"focus":{"keys":18666,"entries":721226,"runs":12698}},"sha512":"SFiT/l74zigdaU5sQKrG1gDX1klr6eqQ6eq0+apQJTqk/cgRwlX+yNz1MjHbT30TQBWiGOqyue9lHKt66q8CyQ==","rawSha512":"apX1kxRTKIIwY4YxOwZtI6S3O/sLOt8vtALC6qvilddY3P4X2f+syNc1DK1F8GaJIhaR0bFNniz8wZ9ZjWFvvw=="}};
  const searchIndexSourceSeals = {"laboratorium.html":{"json":{"bytes":39940,"sha512":"5Ti9GYXq+5AsPjN7qHFvgkUiUBvAgWF0HMOZQvgy66nXfN4lU06T4BlZcnYINuOBn46y42BQ4oukYvh3Kw9q9g=="},"catalog":{"bytes":150460,"sha512":"HGNKwiIjwKGnLo3jR8TIHQXB6t4edJ7KJabH+WckwIjFAMWIbidB/qTNFJLIY7gb352WSwbIBsn4U1EriN9nig=="},"locale":{"bytes":76074,"sha512":"KtsbGJLI20QFNmhlvMROWDqvziv9QDdrByvnfbwlnD+eC4jkHRtL31bNk4IKtIxS1CtXzCZyQt4sx42UE4U18g=="}},"parfum-lokal.html":{"json":{"bytes":4314,"sha512":"+9MUuJAXWg2rWEP5amknhWex0jiNFGGCn+unXLU6J+ko/+FGFGVcUPPulwavNX+7iEJ5gJ6txAtXZS7iqHjmAw=="},"catalog":{"bytes":59815,"sha512":"ktn9b0UaiTyVMmYCvelCFCCl/zVR9SrfzoyN24WhggMDhU7CGcYaEogqBtByaceh4xDvX7IC/QbmaoPm2f+g9Q=="},"locale":{"bytes":84438,"sha512":"Q6t3PLEiSiPRZd+zEdmF+MJ9XlbNZ1UPqe+tD+6PlaD6gAYH3blrbko6fBVz1SmTImlh9wckRM1qpyriljxuOQ=="}},"parfum-designer.html":{"json":{"bytes":4930,"sha512":"J73xBchGboeeXZVECCe/6a+7ojsX/J+9z7nyvn9qmbKIvLLcV3mMv7fADChR3LDcdoA6DDhlAwOcxp9OdRod/w=="},"catalog":{"bytes":59818,"sha512":"z5SGa+cjJHboRZUX6VEo0ETkLlHUoxYagpAG0+kpTl1/17ZkTrIPctvHSro3xcqMIvgrwNzgRTJujfD+e7A3wQ=="},"locale":{"bytes":84640,"sha512":"zYnkyqgaV7hlZdPpykYcH3qzxXBIInrhyJTk9C3X8I5nXdB2ygZo+TLmnLRDIWgG3nDGmAXCY517Vczi/QrjxQ=="}},"parfum-niche.html":{"json":{"bytes":4918,"sha512":"0QR5Gl0pHoAmNzzHhya55pnSmHxU34gZFJ4N/kuDfwtU/n4KVSu37x4hMMu7elUwN8P4NOEfluBgdY6n+/a+/A=="},"catalog":{"bytes":59815,"sha512":"YGAsgTxPTerWVXPTcy6XiwgtWfXFZLPQ9tRtUdD87fS2xR/q6cP2SleFwEB5p4LShEKm6WPDdtTiYr3bYr7xrg=="},"locale":{"bytes":84426,"sha512":"lQK/fAO1lZ1C67vA9xrB9whx2y5bu2VYaA+8OUyrlLTN1cnL3bCbcVlDawKJby/EuuYcHZs7TtnbouPMzMWLwA=="}},"parfum-timur-tengah.html":{"json":{"bytes":4946,"sha512":"XaISAF/seBOuAu/2GI0R5UVOPBlnvGXBGGYgm9TvJHTumiuh8vp/jnGDPK5/ZSuabtt4RP/dhyXeWeoqm/MtUQ=="},"catalog":{"bytes":59822,"sha512":"hZfkl4QNseYZM0Defk/Rzw+jYIvJkU/WpXLwdj2eYYKJ4phlNCDUBcnJDxUJ3csRuUsPuxuq0fNV3AiGhpEJeQ=="},"locale":{"bytes":85885,"sha512":"0U7gmbe1XyEUVnsjZlQi1P45Cd0ghEzQckVSNO5cD3R29NkaywsbwAVBhNquJtOOSdclJvfZ7PJsZ/s6YGQP/A=="}}};

  async function searchIndexDigest(bytes) {
    const digest=new Uint8Array(await globalThis.crypto.subtle.digest('SHA-512',bytes));
    return btoa(String.fromCharCode(...digest));
  }
  async function searchIndexBytes(stream,size,signal) {
    if(!stream || !Number.isSafeInteger(size) || size<1)throw new TypeError('Invalid search index size');
    const reader=stream.getReader(),bytes=new Uint8Array(size);
    let used=0,complete=false;
    try {
      for(let chunk=0;chunk<=size;chunk++) {
        if(signal.aborted)throw new TypeError('Search index request expired');
        const {done,value}=await reader.read();
        if(done) {
          if(used!==size)throw new TypeError('Incomplete search index');
          complete=true;
          return bytes;
        }
        if(!(value instanceof Uint8Array) || !value.byteLength || value.byteLength>size-used)throw new TypeError('Invalid search index body');
        bytes.set(value,used);used+=value.byteLength;
      }
      throw new TypeError('Invalid search index chunks');
    } finally {
      if(!complete)await reader.cancel().catch(()=>{});
      reader.releaseLock();
    }
  }
  const searchIndexParts=Object.freeze({"lab":[["katalog-laboratorium-generated-35.json","BERUBAH_01",1898999,"tuOE6AL4sivnsSBhrk5x6xeJyER4AWv5iJNF4tNgzCJ319w7oVsCrVuHrWvnynV73kI2NFZLFLWrECnM9HQppw==",1348263,"tAVD0rTSF8p4YrtWi9VDO6/hTWqlydK+6Kd6Bm4wD+XRQ+bBVDSHDt7ZGNdLZaJz8mVPzIyzQLcEOkHbaGrs0A=="],["katalog-laboratorium-generated-32.json","BERUBAH_01",1898999,"wpkQuQFKB3Q8RsvfJhPYPnhm0QxDtPg6W+INAi14GUdniZnCuCa2q/eafvNGPa5wYl1R+nY69audwFQ3b9ETQw==",1326384,"3FiaY931PFlJ+pE5cAojkf+G1//U52hMsac6Q7DC6yO/24hvvJ0gutCy2dgk8L/EcuNUCRkFxez2SbC9veqM7w=="],["katalog-laboratorium-generated-23.json","BERUBAH_01",1898999,"7NlXtxL3IN4/0gKe3EG077bVpUrlgN+e6ovTfC/PZqIf1r5krcl4HLSPPnsMpgrCJrRNAutn62P8v0HsjBmmSw==",1313364,"0u3NmUaqcxFVtnZLzBswASyrwJA74OmGaQPoY60ulpFvuQEl7M9mHHQwlPPNgi03qYKeOOOQUMI7atozR3COxA=="],["katalog-laboratorium-generated-41.json","BERUBAH_01",1898999,"mxl/5760AEUETnnlg26PiClTMBjffaP55qq2gBqWqOfYcbU1dQiwHG580laebAsXUbBB+M+uCCu2omaoiJr2Jw==",1313127,"k8thmVd7rLFEGkcs2dPwwgN06rlqDINy9c9lv+O7seX0v8C0AMTtHYWAiQTy5WD56z7O8AVZxa2QqoWtEv7uxQ=="],["katalog-laboratorium-generated-43.json","BERUBAH_01",1898999,"diN+IGZ+3JrSZB7qQGoxQ0A0+SeWJokiALgb1g/+XghGtJrivn1qAuFKz4c+m5bHQIZWStXUdmnT4QLZyobOYA==",1311441,"uJmtsOkwZpj+FcA6J1FvJv1K4jNFAQFmBfalWQ4oFVjiTz521Dw3dyAcv6ajW9I6xyRJ4ftaSu4iLTMYPsmTGA=="],["katalog-laboratorium-generated-31.json","BERUBAH_01",1898999,"RVhGrCva7VVWBQTvRJ4hTtwlPUTxIt846TnPW2hEjiKxSss/YIst+xLA39DyOL85jxP51MouqgQjsToWaVhiqA==",1306248,"36AuhIFOCkpKQfDcVin8mMRlTAzBKLT9hzOO8bEuoMUjuna/A4qoZECrU3TVTZZbfpUqzA3WfMQwQB8wDqlapw=="],["katalog-laboratorium-generated-38.json","BERUBAH_01",1898999,"A+mjuqP1A7SN8eB7fs92HxmNpHhvKtGhUvs1byxLZ0pZBK4nVf4mhpIcosTwgLWaoFmTwfasmwnYLu1fYPF5kA==",1303734,"CT07vUziscSRAZoQnLupzMX/ISVc7ChDTaIA702XOJ9s/iC/n2SwlnJQh7ricwEVwC4WRrdISlOmXRH7lYr1tQ=="],["katalog-laboratorium-generated-22.json","BERUBAH_01",1130199,"S8bcmo+kGcxwsnIROanRjN4X0TcnjpgWT6k7gWzKbRaT9KnfDpVRTnSLqZZ/bkWPVpCTYooSHj7eJ1HvrFHoLA==",720884,"8pruPuLrZGzqX68Z/PdRhFTQvD7vHOliid0lrQWePVSN5C5KQggVQ3V2FDEil18JUqYzNf0H38O1jcZkhXjGHg=="]],"perfume":[["katalog-laboratorium-generated-28.json","BERUBAH_01",1898999,"9ciqoxtu2KqQajw6fLjQLYtmXCe5mV6h1VnGNU5qRQLO3s2v6UgBQhDnQn0GzcYoTLO3g3dNtHyUS/z1rB8tNw==",1296804,"2U77x66maPymUQoA4HFvLbQ2AQIrw9JxApktNhb1uPUD1Iw2ZyID5ZUepnw6Erxv9hGEcr0to2mpReNqhLxzxw=="],["katalog-laboratorium-generated-37.json","BERUBAH_01",1898999,"yW3HzJe6YsElTRQST7wm6P/RS3+RO9rfZCdlMMsu5/uqDXtMPs+sDPilbD1kH1h6t2bE32jndnyZDq87sYBpvA==",1296240,"up7e0pN4M9a66hSA8xfgpv+GZuvsc6W7BJYRO/egTZrjXHBvwKra+h0W6gfWZk+EuYckYfec+wXCleAkqSEL0A=="],["katalog-laboratorium-generated-24.json","BERUBAH_05",617423,"RkQ/xcY6jmccBcxilSotgk9mvn6NzMd1udv369ALStiNVdyk60RjUF3ThWGkrwksHENh3nVVhwpIWn9x/Vyi1Q==",331468,"TF8WDoAsq2jYJG+8hCwgUgDjHe9iMastYiMkBticJNDO42hiuOsR1KCgWtg/KHOU4c+yKSe5ec0h3hJTA81pww=="]],"labExtra":[["katalog-search-lab-01.json","BERUBAH_08",1800053,"WGi6V5Aa2G52Qk85PRvO+Ru4+vDbwUTRHYQXcc4uwM5bF878Lb01JwHigCYwH+31iqNo/YCBGWy187Iuoilg5g==",1350000,"3GQ13NqRsNr2LRXrrNs9Y/Q4zHmfgBoYyHA+11vTxyw6CdIQFbelNdjCifi4jv3oumXDVkd1oNhlJOUZcycNww=="],["katalog-search-lab-02.json","BERUBAH_08",1800053,"CsAfk1Z7b9kdzPV8QfSZYuyRd7XHDl3n3fj0CBCJAZW9DdyzKN7kBqpNe+FUNn5kktyBUTuuSVmp6dsJaBc1ww==",1350000,"P0PrKQWhur/tvq2heUR0vrdCYd3Z+VGZJDRb1cJ75Rnl72DxHxXrhPtEsXmIhaFM1rNwmOrGG80wrk8/95LmZw=="],["katalog-search-lab-03.json","BERUBAH_08",436329,"fvhjsj8kmyS1IdsIfRBsAHXnBiK8nXyaxyBaRDokpWgRDBxxJ8sC/tZc37hWQj1ZVVy4h/SPBvg0dFvZF+tcIg==",327207,"7qpPRFxgNkJfyLR/KYotPS3RgU7BWK6GCNatj4P3jMWLzG5J3Mgve59SvskgRTp0WhXYHJQpapZEeWXRYGPmuQ=="]]});
  async function fetchSearchIndexParts(key,asset,signal){
    const parts=searchIndexParts[key], result=new Uint8Array(asset.compressedBytes);
    const batch=/^(?:BERUBAH|TIDAK_BERUBAH)_\d{2}$/.test(location.pathname.split('/').slice(-2,-1)[0]||'');
    const chunks=await Promise.all(parts.map(async([name,folder,wireSize,wireHash,size,hash])=>{
      let encoded=globalThis.DiracJSON?.takeSearchIndexCarrier?.(name,wireSize,wireHash);
      if(typeof encoded!=='string'){
        const base=new URL(name,location.href), grouped=new URL((batch?'../':'')+folder+'/'+name,location.href);
        const root=new URL((batch?'../':'')+name,location.href);
        const request=async url=>{if(url.origin!==location.origin)throw new TypeError('Invalid search index origin');return fetch(url.href,{mode:'same-origin',credentials:'same-origin',redirect:'error',cache:'no-cache',integrity:'sha512-'+wireHash,signal});};
        const primary=batch?root:base;let response,usedFallback=false;
        try{response=await request(primary);}catch(error){if(signal.aborted||grouped.href===primary.href)throw error;usedFallback=true;response=await request(grouped);}
        if(!usedFallback&&response.status===404&&grouped.href!==primary.href)response=await request(grouped);
        if(response.status!==200||response.redirected||!response.body)throw new TypeError('Search index unavailable');
        const wire=await searchIndexBytes(response.body,wireSize,signal);
        if(await searchIndexDigest(wire)!==wireHash)throw new TypeError('Search index carrier integrity mismatch');
        const envelope=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(wire));
        encoded=envelope.searchIndexPart;
        if(envelope.encoding!=='deflate-base64-v1')throw new TypeError('Invalid search index carrier');
      }
      if(typeof encoded!=='string'||encoded.length!==4*Math.ceil(size/3))throw new TypeError('Invalid search index carrier');
      const bytes=typeof Uint8Array.fromBase64==='function'?Uint8Array.fromBase64(encoded):Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
      if(bytes.length!==size)throw new TypeError('Search index part size mismatch');
      if(await searchIndexDigest(bytes)!==hash)throw new TypeError('Search index part integrity mismatch');
      return bytes;
    }));
    let offset=0;for(const bytes of chunks){if(bytes.length>result.length-offset)throw new TypeError('Search index part size mismatch');result.set(bytes,offset);offset+=bytes.length;}
    if(offset!==result.length)throw new TypeError('Incomplete search index parts');return result;
  }
  async function loadSearchIndex(rows,productOf,language) {
    let timer,controller;
    try {
      if(!globalThis.crypto?.subtle || typeof DecompressionStream!=='function' || typeof AbortController!=='function')return null;
      const path=location.pathname;
      if(!/(?:^|\/)(?:laboratorium|parfum-(?:designer|lokal|niche|timur-tengah))(?:\.html)?\/?$/.test(path))return null;
      const page=path.split('/').filter(Boolean).pop().replace(/\.html$/,'')+'.html';
      const assetKey=page==='laboratorium.html'?(rows.length===searchIndexAssets.labExtra.rows?'labExtra':'lab'):'perfume';
      const seals=searchIndexSourceSeals[page],asset=searchIndexAssets[assetKey];
      if(!seals || rows.length!==asset.rows || !searchLanguages.includes(language))return null;
      const scripts=Array.from(document.querySelectorAll('script'));
      const matches=[
        scripts.filter(node=>node.id==='dirac-external-json-runtime'),
        scripts.filter(node=>page==='laboratorium.html'?node.id==='laboratorium-catalog-script':node.getAttribute('data-inline-source')==='catalog-marketplace-v4.js'),
        scripts.filter(node=>(node.textContent||'').slice(0,200).includes('DIRAC preferences and editorial localization.'))
      ];
      if(matches.some(nodes=>nodes.length!==1))return null;
      const encoder=new TextEncoder(),parts=['json','catalog','locale'];
      const sourceChecks=await Promise.all(matches.map(async(nodes,i)=>{
        const bytes=encoder.encode((nodes[0].textContent||'').replace(/\r\n?/g,'\n')),seal=seals[parts[i]];
        return bytes.length===seal.bytes && await searchIndexDigest(bytes)===seal.sha512;
      }));
      if(sourceChecks.some(valid=>!valid))return null;
      // Optional dictionary failures keep their original fallback and cannot activate this shortcut.
      if(globalThis.SiteCoreI18n?.searchText?.('ATAS','fr')!=='TÊTE' || page!=='laboratorium.html' && globalThis.SiteCoreI18n?.searchText?.('Uniseks','fr')!=='Mixte')return null;
      const carriers=document.querySelectorAll('template#dirac-catalog-search-index');
      if(carriers.length!==1)return null;
      const encoded=carriers[0].content?.textContent;
      if(typeof encoded!=='string')return null;
      controller=new AbortController();
      timer=setTimeout(()=>controller.abort(),30000);
      let compressed;
      if(encoded.length===0){compressed=await fetchSearchIndexParts(assetKey,asset,controller.signal);}
      else{
        if(encoded.length!==4*Math.ceil(asset.compressedBytes/3))return null;
        compressed=typeof Uint8Array.fromBase64==='function'?Uint8Array.fromBase64(encoded):Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
        if(compressed.length!==asset.compressedBytes)return null;
      }
      if(await searchIndexDigest(compressed)!==asset.sha512)throw new TypeError('Search index integrity mismatch');
      const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate'),{signal:controller.signal});
      const bytes=await searchIndexBytes(stream,asset.rawBytes,controller.signal);
      if(await searchIndexDigest(bytes)!==asset.rawSha512)throw new TypeError('Search index content mismatch');
      const keys=rows.map(row=>{const product=productOf(row);return product.catalogKey?'catalog:'+product.catalogKey:'legacy:'+String(product.id);});
      return await decodeSearchIndex(bytes,keys,language,asset);
    } catch {
      return null;
    } finally {
      if(timer!==undefined)clearTimeout(timer);
      controller?.abort();
    }
  }

  async function decodeSearchIndex(bytes,rowKeys,language='id',limits){
   let offset=0,nextYield=Date.now()+12;
   const yieldIndex=async()=>{if(Date.now()>=nextYield){await new Promise(resolve=>setTimeout(resolve,0));nextYield=Date.now()+12;}};
   const fail=()=>{throw new TypeError('Invalid search index');};
   const uint=()=>{let value=0,factor=1;for(let i=0;i<5;i++){if(offset>=bytes.length)fail();const b=bytes[offset++];value+=(b&127)*factor;if(!(b&128)){if(value>0xffffffff||(i>0&&b===0))fail();return value;}factor*=128;}fail();};
   const version=uint(),count=uint(),length=uint(),languageIndex=['id','en','ms','fr','es'].indexOf(language);
   if(version!==2||!count||count>100000||!length||length>1000000||languageIndex<0||limits&&(limits.version!==version||limits.rows!==count||limits.stringCount!==length||limits.rawBytes!==bytes.length))fail();
   const decoder=new TextDecoder('utf-8',{fatal:true}),strings=[];let previous=new Uint8Array(),stringBytes=0;
   for(let i=0;i<length;i++){
    const prefix=uint(),suffix=uint(),size=prefix+suffix;
    if(prefix>previous.length||suffix>bytes.length-offset||size>(limits?.maxStringBytes||32768)||(stringBytes+=size)>(limits?.stringBytes||134217728))fail();
    const next=new Uint8Array(size);next.set(previous.subarray(0,prefix));next.set(bytes.subarray(offset,offset+suffix),prefix);offset+=suffix;
    const word=decoder.decode(next);if(i&&word<=strings[i-1])fail();strings.push(word);previous=next;if((i&255)===255)await yieldIndex();
   }
   if(limits&&stringBytes!==limits.stringBytes)fail();
   const stringId=()=>{const id=uint();if(id>=strings.length)fail();return id;};
   const keys=Array.from({length:count},()=>strings[stringId()]);
   if(new Set(keys).size!==count)fail();
   const currentKeys=rowKeys||keys;
   if(currentKeys.length!==count||new Set(currentKeys).size!==count)fail();
   const current=new Map(currentKeys.map((key,i)=>[key,i])),remap=new Uint32Array(count);let sameOrder=true;
   for(let i=0;i<count;i++){const at=current.get(keys[i]);if(at===undefined)fail();remap[i]=at;if(at!==i)sameOrder=false;}
   const sequenceCount=uint();if(sequenceCount>count*10||limits&&sequenceCount!==limits.sequenceCount)fail();
   const sequences=[];let sequenceEntries=0;
   for(let i=0;i<sequenceCount;i++){const size=uint();if(size>(limits?.maxSequenceLength||4096)||(sequenceEntries+=size)>(limits?.sequenceEntries||10000000))fail();const sequence=new Uint32Array(size);for(let j=0;j<size;j++)sequence[j]=stringId();sequences.push(sequence);if((i&255)===255)await yieldIndex();}
   if(limits&&sequenceEntries!==limits.sequenceEntries)fail();
   const rowNames=new Array(count),labelOrders=new Array(count),wordOrders=new Array(count);
   for(let i=0;i<count;i++)for(let language=0;language<5;language++){
    const name=stringId(),labels=uint(),words=uint();if(labels>=sequenceCount||words>=sequenceCount)fail();
    if(language===languageIndex){const at=remap[i];rowNames[at]=strings[name];labelOrders[at]=sequences[labels];wordOrders[at]=sequences[words];}
    if(language===4&&(i&255)===255)await yieldIndex();
   }
   const result={keys:currentKeys,names:rowNames},Type=count<=65536?Uint16Array:Uint32Array;
   for(const key of ['labels','words','body','focus']){
    const size=uint(),map=new Map();if(size>strings.length||limits&&size!==limits.stats[key].keys)fail();let entries=0;
    for(let i=0;i<size;i++){
     const word=strings[stringId()],length=uint();if(!length||length>count||map.has(word))fail();entries+=length;
     const hits=new Type(length);let previous=-1;
     for(let at=0;at<length;){const delta=uint();if(delta===0){const run=uint();if(run<3||run>length-at||previous+run>=count)fail();for(let j=0;j<run;j++)hits[at++]=remap[++previous];}else{previous+=delta;if(previous>=count)fail();hits[at++]=remap[previous];}}
     if(!sameOrder&&length>1)hits.sort();map.set(word,length===1?hits[0]:hits);if((i&63)===63)await yieldIndex();
    }
    if(limits&&entries!==limits.stats[key].entries)fail();result[key]=map;
   }
   if(offset!==bytes.length)fail();
   for(const [key,orders]of [['labels',labelOrders],['words',wordOrders]]){
    const original=result[key],ordered=new Map();let orderedRows=0;
    for(const order of orders){for(const id of order){const word=strings[id];if(!original.has(word))fail();if(!ordered.has(word))ordered.set(word,original.get(word));}if((++orderedRows&255)===0)await yieldIndex();}
    if(ordered.size!==original.size)fail();result[key]=ordered;
   }
   return result;
  }

  const searchUnits = /(?<!\d)(?<!\d[.,])(\d+(?:[.,]\d+)?)\s*(ml|milliliters?|millilitres?|mililitros?|mililiter|µl|μl|ul|mm|cm|mg|kg|g|liters?|litres?|liter|litro|l)(?![\p{L}\p{N}_])/giu;
  const unitText = value => {
    const raw=String(value ?? '');
    const compatible=/[^\x00-\x7f]/.test(raw)?raw.replace(/[™℠®]/gu,'').normalize('NFKC'):raw;
    return compatible.replace(searchUnits,(_,number,unit)=>number.replace(',','.')+' '+({milliliter:'ml',milliliters:'ml',millilitre:'ml',millilitres:'ml',mililitro:'ml',mililitros:'ml',mililiter:'ml','µl':'ul','μl':'ul',liter:'l',liters:'l',litre:'l',litres:'l',litro:'l'}[unit.toLowerCase()] || unit.toLowerCase()));
  };
  const searchableText = value => normalize(unitText(value));
  // Quantities are indexed as a single additional term, so 5 ml cannot match 75 ml.
  const quantityTerms = value => Array.from(unitText(value).matchAll(/(?<!\d)(?<!\d[.,])(\d+(?:[.]\d+)?)\s+(ml|ul|mm|cm|mg|kg|g|l)(?![\p{L}\p{N}_])/giu),m=>m[1]+'@'+m[2].toLowerCase());
  const queryTerms = raw => {
    const terms = searchableText(raw).split(' ').filter(Boolean);
    return [...new Set(terms.concat(quantityTerms(raw)))];
  };
  const concentrationAliases = value => {
    const s=normalize(value);
    if (/\b(?:edp|eau de parfum)\b/.test(s)) return 'EDP eau de parfum';
    if (/\b(?:edt|eau de toilette)\b/.test(s)) return 'EDT eau de toilette';
    if (/\b(?:edc|eau de cologne)\b/.test(s)) return 'EDC eau de cologne';
    if (/\b(?:extrait|extracto|extrait de parfum)\b/.test(s)) return 'Extrait de parfum perfume extract extracto de perfume';
    return '';
  };
  // Search-only lexical equivalents of actual Indonesian names/captions, not invented specifications.
  const visualAliases = [
    ['tutup|penutup','lid cover cap closure tudung penutup couvercle bouchon tapa cubierta'],
    ['sumur','well wells telaga puits pocillo pozo'],
    ['silikon','silicone silikon silicona'],
    ['bersayat|sayatan|celah|belahan','slit pre slit sliced incision cut notch celah sayatan hirisan fente fendu fendue entaille incision incisión ranura corte hendido hendida ranurado ranurada cortado cortada'],
    ['merah muda|merah jambu|pink','pink rose rosado rosa merah jambu'],
    ['bening|jernih|transparan','clear transparent translucent jernih lutsinar transparent translucide transparente translúcido'],
    ['kecil','small little tiny petite petit pequeño pequeña kecil'],
    ['besar','large big grand grande grande besar'],
    ['tengah','middle center centre central tengah milieu centro medio'],
    ['di tengah|pada tengah','in the middle at the center di tengah au milieu au centre en el centro en medio'],
    ['dengan','with a with avec un avec une con un con una dengan'],
    ['bulat|bundar','round circular rond ronde redondo redonda bulat'],
    ['persegi panjang','rectangular rectangle rectangulaire rectángulo rectangular segi empat tepat'],
    ['persegi','square carré carrée cuadrado cuadrada segi empat'],
    ['gelap','dark sombre oscuro oscura gelap'],
    ['terang','bright light clair claire claro clara terang'],
    ['hitam','black noir noire negro negra hitam'],
    ['putih','white blanc blanche blanco blanca putih'],
    ['biru','blue bleu bleue azul biru'],
    ['hijau','green vert verte verde hijau'],
    ['kuning','yellow jaune amarillo amarilla kuning'],
    ['merah','red rouge rojo roja merah'],
    ['abu abu|kelabu','gray grey gris kelabu'],
    ['berlubang|lubang','hole perforated opening lubang trou perforé orificio perforado'],
    ['bergaris|garis','line striped ribbed garis ligne rayé línea rayado'],
    ['berulir|ulir','threaded screw thread ulir fileté roscado rosca'],
    ['datar|pipih','flat plane plat plano plana rata'],
    ['panjang','long length panjang longueur largo larga'],
    ['pendek','short pendek court courte corto corta'],
    ['ujung','tip end hujung pointe extrémité punta extremo'],
    ['bagian|sisi','part side bahagian côté partie parte lado'],
    ['pegangan|gagang','handle grip pemegang poignée mango asa'],
    ['kaca','glass kaca verre vidrio'],
    ['plastik','plastic plastique plástico plastik'],
    ['logam','metal métallique metal logam'],
    ['karet|getah','rubber getah caoutchouc caucho goma'],
    ['baja tahan karat|stainless steel','stainless steel keluli tahan karat acier inoxydable acero inoxidable'],
    ['melengkung|lengkung','curved bent melengkung courbé courbe curvado curva'],
    ['halus','smooth fine halus lisse fin fino suave'],
    ['kasar','rough coarse kasar rugueux rugosa áspero áspera'],
    ['mengkilap|berkilau|kilap','shiny glossy berkilat brillant brillante brillante'],
    ['dof|matte','matte matt kusam mat mate'],
    ['berpasangan|sepasang','pair paired pasangan paire par'],
    ['berlapis|lapisan','layer layered lapisan couche stratifié capa'],
    ['berwarna|warna','colored colour color berwarna couleur color'],
    ['vertikal|tegak','vertical upright menegak vertical vertical'],
    ['horizontal|mendatar','horizontal mendatar horizontal horizontal'],
    ['rangka|bingkai','frame framework rack stand support rangka bingkai cadre châssis armature bastidor marco estructura'],
    ['beroda|roda','wheel wheels wheeled caster casters castor castors beroda roda roulettes roues roulant ruedas rodante'],
    ['ruang uji|kamar uji|bilik uji','test testing chamber chamber for testing ruang bilik ujian chambre essai test enceinte ensayo cámara pruebas prueba'],
    ['terbuka','open opened terbuka ouvert ouverte abierto abierta'],
    ['putar|berputar','swivel swiveling swivelling rotating rotation pivoting putar berpusing pivotant pivotante giratorio giratoria'],
    ['bawah|di bawahnya','bottom underneath below beneath lower bawah di bawah dessous inférieur inférieure inferior debajo abajo'],
    ['persegi','square rectangular persegi segi empat carré carrée cuadrado cuadrada'],
    ['rangka logam','metal frame metallic framework rangka logam cadre métallique châssis métallique marco metálico estructura metálica'],
    ['sayat|bersayat','slit sliced cut incision hirisan fente entaille incisión corte']
  ].map(([source,aliases])=>[new RegExp('(?:^| )(?:'+source+')(?: |$)','u'),aliases]);
  const labAliases = value => {
    const raw=normalize(value);
    return visualAliases.filter(([pattern])=>pattern.test(raw)).map(([,aliases])=>aliases).concat(globalThis.DiracProductLocales?.labSearchWords?.(value)||[]);
  };

  // Banded optimal-string-alignment distance. A neighbouring transposition counts as one edit.
  function distance(left, right, limit) {
    if (left === right) return 0;
    if (Math.abs(left.length - right.length) > limit) return Infinity;
    let start = 0, endA = left.length, endB = right.length;
    while (start < endA && start < endB && left[start] === right[start]) start++;
    while (endA > start && endB > start && left[endA - 1] === right[endB - 1]) { endA--; endB--; }
    const rows = endA - start, cols = endB - start;
    if (!rows || !cols) return Math.max(rows, cols) <= limit ? Math.max(rows, cols) : Infinity;
    const beyond = limit + 1;
    let older = new Uint16Array(cols + 2).fill(beyond);
    let prior = new Uint16Array(cols + 2).fill(beyond);
    let current = new Uint16Array(cols + 2).fill(beyond);
    for (let j = 0; j <= Math.min(cols, limit); j++) prior[j] = j;
    for (let i = 1; i <= rows; i++) {
      const first = Math.max(1, i - limit), last = Math.min(cols, i + limit);
      current[first - 1] = first === 1 ? i : beyond;
      let lowest = current[first - 1];
      for (let j = first; j <= last; j++) {
        let value = Math.min(prior[j] + 1, current[j - 1] + 1,
          prior[j - 1] + Number(left[start + i - 1] !== right[start + j - 1]));
        if (i > 1 && j > 1 && left[start + i - 1] === right[start + j - 2] &&
            left[start + i - 2] === right[start + j - 1]) value = Math.min(value, older[j - 2] + 1);
        current[j] = value;
        lowest = Math.min(lowest, value);
      }
      if (lowest > limit) return Infinity;
      current[last + 1] = beyond;
      const spare = older; older = prior; prior = current; current = spare;
    }
    return prior[cols] <= limit ? prior[cols] : Infinity;
  }

  const titleDistance=globalThis.DiracCatalogMatcher.titleDistance;

  function add(map, key, row) {
    const group = map.get(key);
    if (group) group.push(row);
    else map.set(key, [row]);
  }

  function update(scores, rows, score) {
    for (const row of rows) if (score < (scores.get(row) ?? Infinity)) scores.set(row, score);
  }

  // Search-only source caption recovery. Entries are tied to both immutable catalogue ID and image filename.
  const recoveredPhotoCopy=Object.freeze({"kasurlab1.webp":["44205","Cawan Petri Bening","Satu cawan dangkal berbentuk bulat dengan bibir transparan berlapis."],"kasurlab2.webp":["44820","Pinset Baja Tahan Karat","Satu pinset logam dengan ujung tumpul dan bidang pegangan beralur."],"kasurlab3.webp":["45119","Botol Semprot 500 mL","Satu botol berdinding translusen dengan nosel panjang yang melengkung."],"kasurlab4.webp":["44602","Rak Tabung Oranye","Satu rak berwarna oranye dengan deretan lubang bundar."],"kasurlab5.webp":["45099","Wadah Timbang","Satu wadah dangkal bersudut membulat dengan sisi yang melebar."],"kasurlab6.webp":["44731","Sekop Sampel Polistirena","Satu sekop putih dengan gagang lurus dan sisi penampung yang tinggi."],"kasurlab7.webp":["45126","Gelas Beker 250 mL","Satu wadah silinder dengan bibir tuang dan dasar yang rata."],"kasurlab8.webp":["44396","Kotak Kriogenik Polipropilena","Satu kotak dengan kisi penyimpanan dan tutup bening yang terbuka."],"kasurlab9.webp":["44219","Tabung Mikrosentrifus 1,5 mL","Satu tabung bening berujung runcing dengan tutup berengsel."],"kasurlab10.webp":["43924","Dudukan Pipet Linear","Satu dudukan kosong dengan deretan slot pada penyangga atas."],"kasurlab11.webp":["44218","Kaca Penutup Mikroskop","Satu keping kaca bening berbentuk persegi dengan tepi tipis."],"kasurlab12.webp":["44081","Pipet Serologis 5 mL","Satu pipet bening dengan pita biru dan ujung yang meruncing."],"kasurlab13.webp":["45124","Spatula Polistirena","Satu spatula putih dengan gagang ramping dan bilah pipih."],"kasurlab14.webp":["44147","Corong Laboratorium","Satu corong berbentuk kerucut dengan batang sempit."],"kasurlab15.webp":["44142","Bak Larutan Pipet","Satu bak persegi panjang dengan dasar miring ke tengah."],"kasurlab16.webp":["44439","Bangku Laboratorium","Satu bangku tanpa sandaran dengan dudukan hitam dan kaki beroda."],"kasurlab17.webp":["43929","Neraca Analitik","Satu neraca meja dengan ruang timbang kaca dan panel layar di depan."],"kasurlab18.webp":["44463","Mikroskop Trinokular","Satu mikroskop dengan dua okuler dan satu port kamera vertikal."],"kasurlab19.webp":["44806","Pena Penghitung Digital","Satu pena tebal dengan layar kecil dan ujung meruncing."],"kasurlab20.webp":["44195","Dispenser Film Penyegel","Satu dispenser meja dengan gulungan film dan celah keluaran di depan."],"kasurlab21.webp":["44899","Pita Transparan","Satu gulung pita bening dengan inti berbentuk cincin."],"kasurlab22.webp":["44743","Kacamata Pelindung","Satu kacamata berlensa bening dengan tali elastis."],"kasurlab23.webp":["44575","Stoples Pewarnaan Koplin","Satu stoples kaca dengan alur internal dan tutup kaca di sampingnya."],"kasurlab24.webp":["44802","Drum Balut Baja","Satu wadah silinder dari logam dengan tutup dan lubang di sisi."],"kasurlab25.webp":["44769","Kantong Pendingin","Satu kantong pipih tanpa tulisan dengan batas segel di sekelilingnya."],"kasurlab26.webp":["44094","Filter Membran Cakram","Satu filter bundar dengan konektor pendek yang berada di tengah."],"kasurlab27.webp":["43927","Sentrifus Meja","Satu sentrifus meja dengan tutup bulat dan panel kendali di depan."],"kasurlab28.webp":["44551","Pengaduk Vorteks","Satu pengaduk meja dengan cup karet di atas dan kenop di bagian depan."],"kasurlab29.webp":["44829","Tripod Instrumen","Satu penyangga berkaki tiga dengan dudukan kosong di atas."],"kasurlab30.webp":["44823","Sterilisator Butir Kaca","Satu unit meja dengan lubang bundar di atas dan panel kecil di depan."],"kasurlab31.webp":["44846","Sarung Tangan Nitril","Satu sarung tangan biru keunguan dengan manset bertepi gulung."],"kasurlab32.webp":["45084","Gelas Ukur 100 mL","Satu tabung ukur tinggi dengan skala dan alas yang lebar."],"kasurlab33.webp":["44651","Botol McCartney","Satu botol kaca bening dengan tutup logam berulir."],"kasurlab34.webp":["43925","Evaporator Putar Digital","Satu perangkat dengan kondensor kaca dan labu yang terpasang."],"kasurlab35.webp":["43933","Spektrofotometer Meja","Satu unit meja dengan ruang sampel tertutup dan panel di depan."],"kasurlab36.webp":["44456","Freezer Kriogenik Bukaan Atas","Satu freezer mendatar dengan tutup atas dan pegangan di bagian depan."],"kasurlab37.webp":["43923","Mikropipet Saluran Tunggal","Satu mikropipet dengan tombol tekan dan penyangga jari."],"kasurlab38.webp":["43936","Matras Penyegel Silikon","Satu lembar silikon dengan deretan sumbat bulat pada permukaannya."],"kasurlab39.webp":["44093","Labu Kultur Bersisi Rata","Satu labu bening bersisi rata dengan leher miring dan tutup ulir."],"kasurlab40.webp":["44754","Penutup Rambut Elastis","Satu penutup rambut dengan tepi elastis berkerut."],"kasurlab41.webp":["44831","Pelindung Sepatu","Satu pelindung sepatu berbahan tipis dengan bukaan elastis."],"kasurlab42.webp":["44807","Lensa dengan Batang Fleksibel","Satu lensa bundar yang terhubung ke batang lentur beralur."],"kasurlab43.webp":["44757","Lampu Spiritus Baja","Satu lampu logam dengan badan bulat dan tutup sumbu."],"kasurlab44.webp":["44580","Kaset Jaringan Merah Muda","Satu kaset persegi panjang berlubang dengan tutup berengsel."],"kasurlab45.webp":["44646","Homogenizer Manual 5 mL","Satu tabung bening dengan batang penumbuk yang masuk ke tabung."],"kasurlab46.webp":["43932","Meter Laboratorium Portabel","Satu meter genggam dengan layar gelap dan tombol pada bagian depan."],"kasurlab47.webp":["44549","Pengaduk Magnetik Datar","Satu unit rendah dengan bidang aduk bulat dan panel kendali di depan."],"kasurlab48.webp":["44546","Pengisi Pipet Elektrik","Satu pengisi pipet bergagang pistol dengan layar kecil di sisi atas."],"kasurlab49.webp":["44462","Adaptor Fluoresensi Mikroskop","Satu adaptor berbentuk tabung pendek dengan lensa cekung yang tampak."],"kasurlab50.webp":["43928","Inkubator Blok Kering","Satu unit meja dengan blok logam yang memiliki deretan lubang bulat."],"kasurlab51.webp":["44201","Rol Film Penyegel","Satu rol silinder dengan tangkai dan pegangan pendek."],"kasurlab52.webp":["44536","Saringan Sel Ungu","Satu saringan ungu berbentuk bundar dengan jaring halus dan tab di tepi."],"kasurlab53.webp":["44406","Laci Geser Baja","Satu laci logam terbuka dengan pegangan tarik di sisi depan."],"kasurlab54.webp":["44748","Pakaian Ruang Bersih","Satu pakaian terlipat dengan kerah dan penutup di bagian depan."],"kasurlab55.webp":["45018","Pipet Tetes Transfer","Satu pipet bening dengan bola tekan dan ujung yang menyempit."],"kasurlab56.webp":["45130","Pompa Vakum 15 LPM","Satu pompa dengan pegangan, kisi udara, dan selang yang terhubung."],"kasurlab57.webp":["44840","Pembawa Cawan Petri","Satu rak logam dengan pegangan lengkung dan susunan penyangga di dalamnya."],"kasurlab58.webp":["44422","Rumah Filter Bentuk Lonceng","Satu rumah filter bening dengan bahu meruncing dan konektor atas."],"kasurlab59.webp":["44470","Troli Penanganan Vial","Satu troli dengan pegangan dorong dan roda kecil pada kakinya."],"kasurlab60.webp":["44041","Labu Erlenmeyer 1 L","Satu labu bening berbentuk kerucut dengan leher sempit bertutup."],"kasurlab61.webp":["44037","Botol Media Persegi 1 L","Satu botol bening berbadan persegi dengan tutup ulir polos."],"kasurlab62.webp":["45088","Kantong Sampel Bening","Satu kantong bening pipih dengan segel melintang di bagian atas."],"kasurlab63.webp":["44459","Pemindai Kode Batang","Satu pemindai genggam dengan jendela optik dan kabel pendek."],"kasurlab64.webp":["44460","Pembuka Tutup Multisaluran","Satu alat genggam dengan deretan soket pembuka di bagian bawah."],"kasurlab65.webp":["44833","Pelubang Gabus","Satu batang logam berongga dengan pegangan melintang."],"kasurlab66.webp":["44718","Kipas Hisap Aksial","Satu kipas bundar dalam bingkai persegi dengan lubang pemasangan di sudut."],"kasurlab67.webp":["44759","Keranjang Tabung Baja","Satu keranjang logam terbuka dengan dinding berjaring."],"kasurlab68.webp":["45073","Tabung Sentrifus 15 mL","Satu tabung bening meruncing dengan tutup ulir oranye."],"kasurlab69.webp":["44733","Lembar Pelindung Biru","Satu lembar biru polos dengan salah satu tepi sedikit melengkung."],"kasurlab70.webp":["44725","Kapas Penyerap","Satu gulung kapas putih dengan serat halus yang terlihat."],"kasurlab71.webp":["44830","Pembakar Gas Laboratorium","Satu pembakar tegak dengan alas bulat dan sambungan di sisi bawah."],"kasurlab72.webp":["45131","Wadah Tekan Penyalur","Satu wadah logam dengan tutup dan konektor pendek di atas."],"kasurlab73.webp":["44455","Tangki Nitrogen Cair","Satu tangki silinder dengan bahu membulat dan penutup pada leher tangki."],"kasurlab74.webp":["44523","Wadah Kirim Kaca Objek","Satu wadah karton terbuka dengan deretan slot untuk kaca objek."],"kasurlab75.webp":["44824","Gagang Skalpel No. 3","Satu gagang logam pipih dengan alur pemasangan pada ujungnya."],"kasurlab76.webp":["44013","Botol Reagen Amber","Satu botol cokelat translusen dengan leher sempit bertutup ulir."],"kasurlab77.webp":["44520","Penyebar Sampel Bentuk L","Satu batang ramping dengan ujung yang membentuk sudut siku."],"kasurlab78.webp":["44214","Pengikis Sel","Satu pengikis dengan gagang panjang dan bilah kecil melintang."],"kasurlab79.webp":["44173","Strip Tabung PCR","Satu strip bening dengan delapan tabung kecil yang saling terhubung."],"kasurlab80.webp":["44085","Pelat Kultur Enam Sumur","Satu pelat bening dengan enam sumur bundar dalam dua baris."],"kasurlab81.webp":["44128","Membran Berkisi","Satu lembar membran bulat dengan kisi halus pada permukaannya."],"kasurlab82.webp":["44394","Wadah Pembekuan Silinder","Satu wadah silinder pendek dengan tutup bertekstur."],"kasurlab83.webp":["44746","Blok Logam Enam Lubang","Satu blok logam dengan enam lubang silinder di permukaan atas."],"kasurlab84.webp":["44627","Kaca Objek Satu Cekungan","Satu kaca objek persegi panjang dengan cekungan bundar di tengah."],"kasurlab85.webp":["44832","Tutup Tabung Baja","Satu tutup logam silinder pendek dengan tepi pegangan."],"kasurlab86.webp":["44753","Masker Lipat","Satu masker berlipat dengan dua tali elastis."],"kasurlab87.webp":["44458","Lemari Pendingin Dua Kompartemen","Satu lemari tegak dengan dua pintu dan pegangan terpisah."],"kasurlab88.webp":["44434","Kursi Laboratorium Sandaran Biru","Satu kursi dengan sandaran biru, cincin pijakan, dan roda."],"kasurlab89.webp":["44552","Pengaduk Putar Laboratorium","Satu pengaduk dengan piringan miring pada penyangga meja."],"kasurlab90.webp":["44771","Pemurni Udara","Satu alat tegak dengan kisi udara dan panel atas yang rata."],"kasurlab91.webp":["44767","Kotak Pipet Baja","Satu kotak logam memanjang dengan garis sambungan tutup."],"kasurlab92.webp":["45133","Botol Perangkap Vakum","Satu botol bening dengan tutup dan dua konektor pendek."],"kasurlab93.webp":["44737","Dudukan Cetak Laboratorium","Satu dudukan tegak dengan bagian penjepit dan alas lebar."],"kasurlab94.webp":["44775","Filter HEPA Pemurni Udara","Satu filter persegi panjang dengan media lipat berwarna terang."],"kasurlab95.webp":["44776","Filter Karbon Aktif","Satu filter dengan panel berwarna gelap dan bingkai yang kaku."],"kasurlab96.webp":["44804","Pena Penanda","Satu pena dengan badan silinder dan tutup berjepit."],"kasurlab97.webp":["44826","Pengendali Jarak Jauh Inframerah","Satu pengendali genggam dengan deretan tombol di permukaannya."],"kasurlab98.webp":["44825","Pengisi Daya Baterai","Satu unit pengisi daya dengan ruang baterai dan kontak logam."],"kasurlab99.webp":["44713","Cawan Baja Pengambil Udara","Satu cawan logam dengan tepi bundar dan ruang bagian dalam yang kosong."],"kasurlab100.webp":["43935","Pelat Sumur Dalam","Satu pelat persegi panjang dengan deretan sumur yang rapat."],"kasurlab101.webp":["43938","Transiluminator Laboratorium","Satu unit meja dengan bidang datar di bawah penutup transparan."],"kasurlab102.webp":["44133","Ujung Pipet Volume Besar","Satu ujung pipet bening dengan mulut lebar dan batang yang meruncing."],"kasurlab103.webp":["44738","Dispenser Cakram","Satu dispenser dengan bodi tegak dan pegangan tekan di atas."],"kasurlab104.webp":["44184","Lembar Penyegel Aluminium","Satu lembar logam tipis persegi panjang dengan sudut sedikit terangkat."],"kasurlab105.webp":["44773","Tabung Lampu Pemurni Udara","Satu tabung lampu panjang dengan terminal di kedua ujung."],"kasurlab106.webp":["45011","Rak Lipat Dua Tingkat","Satu rak dengan dua ambalan kawat dan rangka berbentuk A."],"kasurlab107.webp":["44727","Gulungan Foil Aluminium","Satu gulung aluminium mengilap dengan inti bundar yang terlihat."],"kasurlab108.webp":["44906","Kotak Kosong Ujung Pipet","Satu kotak terbuka dengan deretan lubang penyangga kosong."],"kasurlab109.webp":["44573","Kaca Objek Ujung Biru","Satu kaca objek bening dengan bagian biru buram di satu ujung."],"kasurlab110.webp":["45118","Batang Pengambil Magnet","Satu batang silinder putih dengan ujung membulat."],"kasurlab111.webp":["45113","Batang Pengaduk Bentuk Dumbel","Satu batang pengaduk putih dengan dua ujung membulat dan pinggang ramping."],"kasurlab112.webp":["45005","Selang Karet Silikon","Satu selang translusen yang digulung dengan kedua ujung terbuka."],"kasurlab113.webp":["44991","Cawan Petri Persegi","Satu cawan bening bersisi lurus dengan tutup yang terpasang."],"kasurlab114.webp":["45034","Alat Usap Berujung Busa","Satu batang kecil dengan ujung busa putih berbentuk lonjong."],"kasurlab115.webp":["44842","Penyebar Segitiga Baja","Satu alat penyebar dengan ujung segitiga logam dan gagang hitam."],"kasurlab116.webp":["44579","Rak Pewarnaan Kaca Objek","Satu rak logam terbuka dengan deretan slot kaca objek."],"kasurlab117.webp":["45010","Rak Lipat Tiga Tingkat","Satu rak lipat dengan tiga ambalan terbuka."],"kasurlab118.webp":["44774","Prapenyaring Udara","Satu penyaring persegi panjang dengan jaring halus pada bingkainya."],"kasurlab119.webp":["45012","Cawan Pengambil Sampel Otomatis","Satu cawan kecil bening dengan bibir dan badan meruncing."],"kasurlab120.webp":["44558","Kaca Objek Tepi Halus","Satu kaca objek bening dengan tepi rata berwarna samar."],"kasurlab121.webp":["45046","Batang Pengaduk Oval","Satu batang pengaduk putih berbentuk oval dengan permukaan yang halus."],"kasurlab122.webp":["45116","Batang Pengaduk Kepala Bintang","Satu batang pengaduk putih dengan bagian kepala berbentuk bintang."],"kasurlab123.webp":["44851","Penyangga Cawan Petri Miring","Satu penyangga bundar dengan bidang miring dan alas rata."],"kasurlab124.webp":["44595","Kotak Beku Karton","Satu kotak karton persegi dengan tutup yang terpasang."],"kasurlab125.webp":["44992","Cawan Petri Bersekat","Satu cawan bening berbentuk bulat dengan sekat di bagian tengah."],"kasurlab126.webp":["45082","Tabung Ulir Berdasar Rata","Satu tabung bening berdasar rata dengan tutup ulir putih."],"kasurlab127.webp":["44610","Braket Dispenser Dinding","Satu braket logam dengan pelat siku dan bukaan bundar."],"kasurlab128.webp":["44612","Kepala Pompa Dispenser","Satu kepala pompa putih dengan leher ulir dan pipa bening."],"kasurlab129.webp":["44450","Kursi Cangkang Polipropilena","Satu kursi hitam berbentuk cangkang dengan empat kaki tetap."],"kasurlab130.webp":["44983","Wadah Sampel dengan Sendok","Satu wadah bening dengan tutup ulir dan sendok kecil yang terpasang."],"kasurlab131.webp":["44912","Pembawa Tabung Uji","Satu wadah pembawa dengan pegangan dan deretan lubang tabung."],"kasurlab132.webp":["44710","Jarum Ose Lingkaran","Satu batang kawat tipis dengan lingkaran kecil di ujung."],"kasurlab133.webp":["45129","Penyangga Filter Aliran Segaris","Satu rumah filter logam bundar dengan konektor di kedua ujung."],"kasurlab134.webp":["45134","Penyangga Filter Suntik Baja","Satu penyangga filter berbentuk cakram dengan sambungan pendek di tengah."],"kasurlab135.webp":["44197","Dispenser Film Penyegel Foil","Satu dispenser dengan gulungan foil dan ujung lembar beralur."],"kasurlab136.webp":["44392","Kotak Karton Engsel Rivet","Satu kotak karton persegi dengan engsel bertitik logam."],"kasurlab137.webp":["44196","Gulungan Film Penyegel Perekat","Satu gulung film bening dengan lembar tipis pada ujungnya."],"kasurlab138.webp":["44913","Cincin Karet Penyegel","Satu cincin karet gelap dengan ketebalan merata."],"kasurlab139.webp":["44633","Kaca Objek Dua Belas Cekungan","Satu kaca objek dengan cekungan bundar yang tersusun dalam dua baris."],"kasurlab140.webp":["44577","Stoples Pewarnaan Schifferdecker","Satu bak kaca rendah dengan alur dan tutup yang terpasang."],"kasurlab141.webp":["44652","Tabung Durham","Satu tabung kaca pendek dengan mulut terbuka dan dasar membulat."],"kasurlab142.webp":["44752","Dudukan Cawan Tiga Kompartemen","Satu dudukan baja dengan tiga ruang terbuka dan pemisah logam."],"kasurlab143.webp":["44721","Rak Tabung Baja Berlubang","Satu rak logam dengan deretan lubang bundar di bagian atas."],"kasurlab144.webp":["44603","Ujung Pipet Biru","Satu ujung pipet berwarna biru dengan badan panjang yang meruncing."],"kasurlab145.webp":["44622","Dispenser Busa","Satu botol kosong dengan kepala pompa lebar."],"kasurlab146.webp":["44720","Baterai Isi Ulang","Satu baterai berbentuk balok dengan kontak logam yang terlihat."],"kasurlab147.webp":["44801","Dudukan Alat Pengambil Sampel","Satu dudukan rendah dengan bagian penyangga yang terbuka."],"kasurlab148.webp":["44583","Tabung Ulir Berdasar Bulat","Satu tabung bening dengan dasar membulat dan tutup ulir."],"kasurlab149.webp":["44628","Kaca Objek Tiga Cekungan","Satu kaca objek dengan tiga cekungan bundar dalam satu baris."],"kasurlab150.webp":["44835","Silinder Uji Berongga","Satu silinder pendek dengan rongga bundar yang terlihat dari atas."],"kasurlab151.webp":["44716","Gagang Penjepit Kawat","Satu gagang ramping dengan penjepit logam pada ujungnya."],"kasurlab152.webp":["44803","Modul Ballast Elektronik","Satu modul kotak logam dengan terminal pada salah satu ujung."],"kasurlab153.webp":["45085","Pinset Plastik Sekali Pakai","Satu pinset plastik dengan dua lengan dan bidang pegangan bertekstur."],"kasurlab154.webp":["44151","Baki Plastik Persegi Rendah","Satu baki persegi dengan dasar rata dan bibir yang sedikit terangkat."],"kasurlab155.webp":["44153","Sumbat Busa Vial","Satu sumbat busa silinder pendek dengan permukaan berpori halus."],"kasurlab156.webp":["43939","Botol Reagen Mulut Lebar","Satu botol pendek bening dengan tutup ulir yang lebar."],"kasurlab157.webp":["44481","Tutup Ulir Cincin Penyegel","Satu tutup ulir bening dengan cincin penyegel di bagian dalam."],"kasurlab158.webp":["44457","Lemari Beku Satu Pintu","Satu lemari beku tegak dengan satu pintu dan pegangan mendatar."],"kasurlab159.webp":["44168","Botol Kultur 177 mL","Satu botol translusen berbadan persegi dengan mulut yang lebar."],"kasurlab160.webp":["44055","Kaca Objek dengan Ruang Kultur","Satu kaca objek dengan satu ruang bening yang terlihat di atasnya."],"kasurlab161.webp":["44241","Vial Kriogenik Kecil","Satu vial bening berukuran kecil dengan tutup ulir berwarna cokelat."],"kasurlab162.webp":["44182","Film Penyegel dengan Tab","Satu lembar film bening dengan tab warna pada bagian ujung."],"kasurlab163.webp":["44198","Strip Film Penyegel Bening","Satu strip film bening yang panjang, sempit, dan tipis."],"kasurlab164.webp":["44423","Bangku Dudukan Sadel","Satu bangku dengan dudukan hitam berbentuk sadel dan kaki tetap."],"kasurlab165.webp":["44440","Kursi Vinil Oranye","Satu kursi dengan dudukan oranye, pijakan melingkar, dan roda."],"kasurlab166.webp":["44445","Bangku Biru dengan Sandaran","Satu bangku dengan dudukan bulat biru, sandaran pendek, dan kaki beroda."],"kasurlab167.webp":["43931","Meter pH dan Konduktivitas Meja","Satu unit meja dengan panel layar miring berwarna gelap."],"kasurlab168.webp":["43968","Botol Reagen HDPE Natural","Satu botol translusen berwarna putih susu dengan tutup ulir polos."],"kasurlab169.webp":["44554","Catu Daya Mini Laboratorium","Satu unit meja dengan layar gelap dan soket merah dan hitam."],"kasurlab170.webp":["44461","Mesin Penutup Tabung Otomatis","Satu unit meja berbodi kotak dengan ruang baki di bagian depan."],"kasurlab171.webp":["44548","Aspirator Vakum dengan Botol","Satu unit meja dengan botol bening yang terpasang pada sisinya."],"kasurlab172.webp":["45083","Corong Filtrasi dengan Reservoir","Satu corong bening dengan ruang atas yang lebar dan saluran bawah pendek."],"kasurlab173.webp":["44922","Alat Usap Berujung Kapas","Satu batang ramping dengan ujung kapas putih yang meruncing."],"kasurlab174.webp":["44174","Pelat PCR Tanpa Rok","Satu pelat bening dengan sederet sumur menonjol di bawahnya."],"kasurlab175.webp":["44540","Kaca Objek Delapan Ruang","Satu kaca objek dengan delapan ruang bening yang tersusun rapi."],"kasurlab176.webp":["44110","Manifold Filtrasi Biru","Satu manifold biru dengan bidang atas datar dan konektor samping."],"kasurlab177.webp":["44111","Kolom Filter Mikropori","Satu kolom bening dengan bibir lebar dan ujung keluaran sempit."],"kasurlab178.webp":["44127","Dispenser Membran Otomatis","Satu alat meja dengan bukaan sempit dan tombol di bagian depan."],"kasurlab179.webp":["44148","Sisipan Gantung Laboratorium","Satu sisipan bening dengan badan silinder dan kait kecil di tepinya."],"kasurlab180.webp":["44202","Gulungan Film Parafin","Satu gulungan film krem dengan bagian lembar yang terurai pendek."],"kasurlab181.webp":["44204","Jarum Ose Plastik Biru","Satu jarum ose biru dengan gagang ramping dan mata bulat di ujung."],"kasurlab182.webp":["44669","Ember Tanam Dutch Bucket","Satu ember tanam berbadan kotak dengan saluran keluar di bagian bawah."],"kasurlab183.webp":["44685","Pot Jaring Hidroponik","Satu pot plastik berbentuk cawan dengan celah panjang pada dindingnya."],"kasurlab184.webp":["44672","Tutup Ujung Saluran NFT","Satu tutup plastik pendek dengan bidang tertutup dan bibir pemasangan."],"kasurlab185.webp":["44683","Saluran Tanam NFT","Satu saluran tanam memanjang dengan dinding rendah dan permukaan halus."],"kasurlab186.webp":["44682","Lampu Tanam LED Batang","Satu lampu tanam berbentuk batang dengan deret titik LED di permukaannya."],"kasurlab187.webp":["44693","Kantong Tanam Tunggal","Satu kantong tanam terbuka dengan dinding gelap dan jahitan tepi."],"kasurlab188.webp":["44701","Mat Penahan Gulma","Satu gulungan lembar anyam gelap dengan pola garis hijau tipis."],"kasurlab189.webp":["44668","Lempeng Sabut Kelapa","Satu lempeng sabut kelapa pipih dengan bidang panjang dan tepi berserat."],"kasurlab190.webp":["44670","Bak Tanam Tiga Lubang","Satu bak tanam dengan tiga bukaan bundar berjajar pada tutup."],"kasurlab191.webp":["44677","Kantong Tanam Berkantong","Satu kantong tanam terbuka dengan beberapa kantong tanam di sisi luar."],"kasurlab192.webp":["44150","Vial Kultur Silinder","Satu vial panjang bening dengan mulut terbuka dan badan lurus."],"kasurlab193.webp":["43926","Unit Termal Tutup Berengsel","Satu unit termal meja dengan tutup berengsel dan panel gelap."],"kasurlab194.webp":["44556","Pengaduk Termal Meja","Satu alat meja dengan blok logam di atas dan panel kendali di depan."],"kasurlab195.webp":["44555","Tangki Gel Elektroforesis","Satu tangki bening berbentuk persegi dengan penutup dan terminal."],"kasurlab196.webp":["44448","Kursi Jaring Sandaran Lengkung","Satu kursi beroda dengan sandaran jaring, dudukan gelap, dan sandaran tangan."],"kasurlab197.webp":["44424","Kursi Kain Hitam Beroda","Satu kursi kain hitam dengan sandaran padat dan kaki beroda."],"kasurlab198.webp":["44426","Bangku Sadel Pijakan Krom","Satu bangku berdudukan sadel dengan pijakan krom dan roda."],"kasurlab199.webp":["44432","Kursi Poliuretan Kelabu","Satu kursi kelabu dengan pijakan bulat dan kaki beroda."],"kasurlab200.webp":["44443","Bangku Vinil Biru","Satu bangku biru tanpa sandaran dengan dudukan bulat dan roda."],"kasurlab201.webp":["43984","Botol HDPE Cokelat","Satu botol cokelat berbadan pendek dengan tutup ulir lebar."],"kasurlab202.webp":["44688","Pompa Air Celup","Satu pompa berbodi ringkas dengan saluran keluar di bagian atas."],"kasurlab203.webp":["44564","Kaca Objek Ujung Putih","Satu kaca objek bening pipih dengan bidang buram putih di satu ujung."],"kasurlab204.webp":["44587","Tabung Tutup Aluminium","Satu tabung bening berdasar rata dengan tutup aluminium polos."],"kasurlab205.webp":["44589","Tabung Sentrifus Tutup Merah","Satu tabung sentrifus bening dengan tutup ulir merah menyala."],"kasurlab206.webp":["44601","Rak Tabung Biru","Satu rak plastik biru dengan deretan lubang kosong di bagian atas."],"kasurlab207.webp":["44620","Wadah Dispenser Tisu","Satu wadah tisu berbentuk silinder dengan tutup dispenser di bagian atas."],"kasurlab208.webp":["44666","Blok Sabut Kelapa","Satu blok sabut kelapa padat dengan tekstur serat berwarna cokelat."],"kasurlab209.webp":["44576","Stoples Pewarnaan Hellendahl","Satu stoples kaca tegak dengan alur di dalam dan tutup kaca."],"kasurlab210.webp":["44606","Kaset Jaringan Merah","Satu kaset plastik merah berpenutup dengan permukaan berlubang halus."],"kasurlab211.webp":["44121","Tabung Polistirena 5 mL","Satu tabung bening dengan mulut terbuka dan dasar membulat."],"kasurlab212.webp":["44190","Film Penyegel Bercelah Silang","Satu lembar film persegi panjang dengan pola celah silang yang berulang."],"kasurlab213.webp":["44185","Lembar Penyegel Poliester","Satu lembar film bening yang tipis dengan tepi berbentuk persegi panjang."],"kasurlab214.webp":["44925","Cawan Petri Tutup Bergaris","Satu cawan bening berbentuk bulat dengan garis tipis pada tutupnya."],"kasurlab215.webp":["44524","Kotak Kaca Objek Berlapis Gabus","Satu kotak tertutup dengan kait kecil pada sisi depan."],"kasurlab216.webp":["44665","Bak Aeroponik Berlubang","Satu bak dengan dua belas lubang tanam yang tersusun dalam tiga baris."],"kasurlab217.webp":["44109","Tabung Koleksi Sampel Berulir","Satu tabung bening dengan dinding lurus dan tutup ulir terpasang."],"kasurlab218.webp":["44149","Sisipan Tegak Laboratorium","Satu sisipan bening berbadan pendek dengan kaki penopang kecil."],"kasurlab219.webp":["44191","Lembar Penyegel Penyerap","Satu lembar putih tipis dengan permukaan matte dan sudut terangkat."],"kasurlab220.webp":["44505","Rak Tip Pipet Kuning","Satu rak terbuka dengan deretan tip pipet berwarna kuning."],"kasurlab221.webp":["44489","Tabung Sentrifus 50 mL","Satu tabung bening berbadan lebar dengan dasar kerucut dan tutup ulir."],"kasurlab222.webp":["44534","Pipet Serologi Pita Merah","Satu pipet serologi bening dengan pita merah dekat pangkal."],"kasurlab223.webp":["44537","Saringan Sel Oranye","Satu saringan oranye dengan bingkai bulat dan jaring halus."],"kasurlab224.webp":["44519","Jarum Ose Plastik Kuning","Satu ose kuning dengan tangkai ramping dan ujung lurus meruncing."],"kasurlab225.webp":["44480","Unit Pencuci Membran Meja","Satu unit meja dengan baki dangkal dan penutup transparan."],"kasurlab226.webp":["44454","Kursi Jaring Dudukan Taupe","Satu kursi beroda dengan dudukan cokelat keabu-abuan dan sandaran jaring."],"kasurlab227.webp":["44466","Manifold Filtrasi Hitam Putih","Satu manifold dengan alas hitam dan bingkai putih di atasnya."],"kasurlab228.webp":["44482","Tabung Mikro Tutup Datar","Satu tabung mikro bening dengan tutup datar dan dasar meruncing."],"kasurlab229.webp":["43930","Meter pH Meja Tombol Fisik","Satu unit meja dengan layar kecil dan deretan tombol fisik."],"kasurlab230.webp":["44711","Kawat Nikrom Lurus","Satu kawat logam lurus dengan permukaan halus berwarna perak."],"kasurlab231.webp":["44755","Celemek Sekali Pakai Lipat","Satu celemek pipih terlipat dengan bagian tali terlihat di salah satu sisi."],"kasurlab232.webp":["44739","Mal Sampel Persegi","Satu lembar mal tipis dengan bukaan persegi di bagian tengah."],"kasurlab233.webp":["44772","Kipas Pemurni Udara","Satu modul kipas dengan rumah melingkar dan kisi pada sisi masuk."],"kasurlab234.webp":["44849","Dudukan Cawan Petri Rata","Satu dudukan rendah dengan bidang bundar yang sejajar alas."],"kasurlab235.webp":["44914","Penjepit Penutup Kantong","Satu penjepit memanjang dengan dua sisi rapat dan pengunci ujung."],"kasurlab236.webp":["45127","Gelas Beker 1 L","Satu gelas beker besar berbadan silinder dengan bibir tuang kecil."],"kasurlab237.webp":["44763","Dispenser Kertas Indikator pH","Satu wadah pipih dengan ujung kertas indikator terlihat pada celah."],"kasurlab238.webp":["44764","Kertas Lakmus Merah","Satu lembar kertas merah berbentuk pita sempit dengan tepi lurus."],"kasurlab239.webp":["44217","Labu Kultur Badan Lebar","Satu labu bening berbadan lebar dengan leher pendek bersudut."],"kasurlab240.webp":["44553","Pengaduk Putar Rangka Memanjang","Satu pengaduk meja dengan rangka putar memanjang di atas alas."],"kasurlab241.webp":["44698","Modul Pot Tumpuk","Satu modul tanam dengan beberapa ruang pot yang menyatu pada badan."],"kasurlab242.webp":["44681","Butiran Lempung Hidroponik","Satu kantong bening berisi bulatan lempung kering berwarna cokelat."],"kasurlab243.webp":["44675","Sumbat Media Tanam","Satu sumbat tanam kecil berpori dengan lekukan pada bagian atas."],"kasurlab244.webp":["44695","Gulungan Saluran Tanam","Satu gulungan lembar lentur dengan bagian ujung terbuka di permukaan."],"kasurlab245.webp":["44712","Kipas Pengambil Sampel Udara","Satu modul kipas kecil dengan bilah melengkung dalam bingkai bundar."],"kasurlab246.webp":["44839","Sensor Suhu Berprobe","Satu sensor dengan ujung logam ramping dan kabel pendek yang menyatu."],"kasurlab247.webp":["44838","Elemen Pemanas Kartrid","Satu elemen pemanas silinder dengan selubung terang dan kabel menyatu."],"kasurlab248.webp":["44662","Unit Pembuangan Jarum Elektrik","Satu unit listrik berbadan ringkas dengan lubang masuk pada sisi atas."],"kasurlab249.webp":["44766","Pena Penanda Dua Ujung","Satu pena penanda dengan ujung pipih lebar dan ujung kecil runcing."],"kasurlab250.webp":["45036","Batang Kayu Polos","Satu batang kayu ramping dengan permukaan halus dan ujung rata."],"kasurlab251.webp":["44735","Lembar Pelindung Hijau","Satu lembar pelindung berwarna hijau dengan satu sudut sedikit terlipat."],"kasurlab252.webp":["44844","Sarung Tangan Lateks Krem","Satu sarung tangan lateks warna krem dengan manset dan lima jari terlihat."],"kasurlab253.webp":["45051","Tabung Sentrifus Beralas Tegak","Satu tabung bening berujung kerucut dengan cincin penopang pada alas."],"kasurlab254.webp":["45004","Usap Kapas dalam Tabung","Satu tabung pelindung bening dengan batang kapas tipis terlihat di dalam."],"kasurlab255.webp":["44578","Stoples Kaca Tutup Gerus","Satu stoples kaca berdinding tebal dengan tutup kaca masuk ke leher."],"kasurlab256.webp":["44828","Kepala Pengambil Sampel Aluminium","Satu kepala aluminium berbentuk cakram dengan permukaan berpori halus."],"kasurlab257.webp":["44395","Kotak Kriogenik Polikarbonat","Satu kotak hijau dengan tutup bening yang terpasang rapat."],"kasurlab258.webp":["44557","Penangas Kering Layar LCD","Satu unit meja dengan layar gelap dan blok logam di bagian atas."],"kasurlab259.webp":["44615","Botol Semprot Picu","Satu botol bening dengan kepala semprot berbentuk picu."],"kasurlab260.webp":["44680","Rangka Tanam NFT Mendatar","Satu rangka dengan tiga saluran dan lima lubang pada tiap saluran."],"kasurlab261.webp":["44180","Pelat PCR Putih Tepi Sebagian","Satu pelat putih dengan dinding pendek dan susunan 96 sumur."],"kasurlab262.webp":["44112","Pelat Filtrasi Bingkai Terbuka","Satu pelat putih persegi panjang dengan deretan sumur bundar."],"kasurlab263.webp":["44697","Rangka Tanam NFT Bertingkat","Satu rangka bertingkat dengan tiga saluran dan enam lubang pada tiap saluran."],"kasurlab264.webp":["44791","Dudukan Pipet Putar","Satu dudukan dengan tiang tengah dan gantungan di bagian atas."],"kasurlab265.webp":["44607","Kaset Jaringan Abu Abu","Satu kaset abu abu berbentuk persegi panjang dengan permukaan bercelah."],"kasurlab266.webp":["44867","Label Bulat Biru","Satu lembar alas putih dengan deretan label bulat biru polos."],"kasurlab267.webp":["44873","Lembar Label Bulat Warna Warni","Satu lembar alas putih dengan label bulat beberapa warna."],"kasurlab268.webp":["44890","Label Kriogenik Merah","Satu lembar alas putih dengan deretan label merah persegi panjang."],"kasurlab269.webp":["44818","Pena Penanda Ilmiah Hijau","Satu pena hijau dengan tutup dan klip pendek pada sisi."],"kasurlab270.webp":["44805","Lensa Pembesar Bundar","Satu lensa pembesar bening berbentuk bundar dengan bingkai tipis."],"kasurlab271.webp":["44171","Botol PP Bulat 227 mL","Satu botol PP berbadan bulat dengan mulut lebar."],"kasurlab272.webp":["44667","Cacahan Sabut Kelapa","Satu tumpukan cacahan sabut kelapa bertekstur kasar."],"kasurlab273.webp":["44568","Kaca Objek Ujung Hijau","Satu kaca objek bening dengan ujung hijau buram."],"kasurlab274.webp":["44571","Kaca Objek Ujung Merah Muda","Satu kaca objek bening dengan ujung merah muda buram."],"kasurlab275.webp":["44227","Tabung Mikrosentrifus Merah","Satu tabung merah meruncing dengan tutup engsel sederhana."],"kasurlab276.webp":["44160","Sumbat Kapas untuk Vial","Satu sumbat putih berbentuk silinder dengan permukaan serat kapas."],"kasurlab277.webp":["44976","Kantong Pembuangan Kuning","Satu kantong kuning kosong dengan bukaan lebar."],"kasurlab278.webp":["45015","Cawan Petri Tutup Berventilasi","Satu cawan bening dengan celah kecil di tepi tutup."],"kasurlab279.webp":["44747","Dudukan Cawan Petri Dua Kompartemen","Satu dudukan baja dengan dua kompartemen terbuka."],"kasurlab280.webp":["44566","Kaca Objek Ujung Kuning","Satu kaca objek bening dengan ujung kuning buram."],"kasurlab281.webp":["44167","Baki Laboratorium Aluminium","Satu baki aluminium bertepi rendah dengan permukaan berwarna perak."],"kasurlab282.webp":["44810","Pena Kriogenik Merah Dua Ujung","Satu pena merah dengan dua tutup pada ujungnya."],"kasurlab283.webp":["43941","Botol Mulut lebar 15 mL 04-0015U","Satu botol bening berkapasitas 15 mL dengan tutup ulir."],"kasurlab284.webp":["44000","Botol Mulut sempit 4 mL 04-N0004U","Satu botol bening berkapasitas 4 mL dengan tutup ulir."],"kasurlab285.webp":["44038","Botol Kotak PET 125 mL 06-0125","Satu botol PET jernih dengan sisi datar dan tutup ulir."],"kasurlab286.webp":["44042","Labu Erlenmeyer 125 mL 07-0125","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 125 mL."],"kasurlab287.webp":["44062","Cawan Kultur 35 mm 07-3035","Satu cawan bundar bening dengan tutup rata dan tepi rendah."],"kasurlab288.webp":["44123","Tabung Uji 8 mL 12-1300","Satu tabung bening dengan mulut terbuka dan alas bulat."],"kasurlab289.webp":["44170","Botol Vial Persegi 177 mL 51-17730","Satu botol bening berbadan persegi dengan mulut terbuka."],"kasurlab290.webp":["44590","Tabung Sentrifus Tutup Merah CG274-100X1NO","Satu tabung bening dengan tutup ulir berwarna merah."],"kasurlab291.webp":["45079","Tabung Sentrifus Tutup Oranye PW1309H-100X1NO","Satu tabung bening dengan tutup ulir berwarna oranye dan ukuran 50 mL."],"kasurlab292.webp":["44144","Bak Larutan 25 mL 25-1025","Satu bak panjang putih dengan dasar cekung dan bibir terbuka."],"kasurlab293.webp":["44155","Sumbat Spons Vial 51-0515","Satu sumbat spons pendek untuk vial mulut sempit."],"kasurlab294.webp":["44175","Tabung PCR Tunggal 0.2 mL 60-0082","Satu tabung bening dengan ujung meruncing dan tutup lipat."],"kasurlab295.webp":["44206","Cawan Petri Bening 66-1515","Satu cawan datar bundar dengan tutup bening mengikut lekuk bibir."],"kasurlab296.webp":["44209","Labu Erlenmeyer 1 L 66-2110","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 1 L."],"kasurlab297.webp":["44249","Vial Kriogenik Standar 2.0 mL 88-3200","Satu vial bening bertutup putih dengan kapasitas nominal 2.0 mL."],"kasurlab298.webp":["44270","Vial SBS Ulir Dalam 0.3 mL 88-4033","Satu vial bening bertutup biru dengan kapasitas nominal 0.3 mL."],"kasurlab299.webp":["44274","Vial SBS Ulir Luar 0.4 mL 88-5041","Satu vial bening bertutup biru langit dengan kapasitas nominal 0.4 mL."],"kasurlab300.webp":["44310","Penanda Warna Tutup Vial 88-6000","Satu sisipan tutup kecil berwarna putih tanpa tabung atau kemasan."],"kasurlab301.webp":["44315","Penanda Warna Tutup Vial 88-6005","Satu sisipan tutup kecil berwarna ungu tanpa tabung atau kemasan."],"kasurlab302.webp":["44397","Kotak Kriogenik PP 90-9081","Satu kotak bertutup dengan sisi dan permukaan rata."],"kasurlab303.webp":["44215","Pengikis Sel Manual 70-1250","Satu pengikis plastik ramping dengan bilah datar di salah satu ujung."],"kasurlab304.webp":["44220","Tabung Mikrosentrifus 2.0 mL 80-0020","Satu tabung bening dengan ujung meruncing dan tutup lipat."],"kasurlab305.webp":["44229","Tutup Ulir Tabung Mikro 81-0000","Satu tutup ulir berwarna bening dengan bibir bundar."],"kasurlab306.webp":["44242","Vial Kriogenik Dapat Berdiri 0.5 mL 81-7056","Satu vial bening bertutup bening dengan kapasitas nominal 0.5 mL."],"kasurlab307.webp":["44765","Kertas Lakmus Biru","Satu strip kertas biru polos dengan potongan lurus."],"kasurlab308.webp":["44892","Lembar Label Putih Polos","Satu lembar alas dengan susunan label putih persegi panjang."],"kasurlab309.webp":["44878","Label Bulat Merah Muda","Satu lembar alas putih dengan label bulat merah muda polos."],"kasurlab310.webp":["44122","Tutup Tabung Polietilena Biru","Satu tutup biru pendek dengan tepi bundar dan bagian dalam berongga."],"kasurlab311.webp":["44125","Tutup Tabung Polietilena Merah","Satu tutup merah berbentuk silinder pendek dengan bukaan bundar."],"kasurlab312.webp":["44228","Tabung Mikrosentrifus Kuning","Satu tabung kuning meruncing dengan tutup engsel sederhana."],"kasurlab313.webp":["44165","Sumbat Serat untuk Vial Lebar","Satu sumbat lebar berbentuk silinder dengan serat padat yang tampak."],"kasurlab314.webp":["44157","Vial Laboratorium Borosilikat","Satu vial kaca bening berbadan silinder dengan mulut terbuka."],"kasurlab315.webp":["45065","Cawan Petri Dasar Bergaris","Satu cawan bening dengan garis halus pada bagian dasar."],"kasurlab316.webp":["45056","Alat Usap Bertangkai Aluminium","Satu alat usap dengan batang logam tipis dan ujung putih kecil."],"kasurlab317.webp":["44200","Strip Penyegel Foil Aluminium","Satu strip aluminium tipis memanjang dengan tepi persegi."],"kasurlab318.webp":["44598","Kotak Beku Bertutup","Satu kotak freezer dengan tutup dan sekat yang tampak di bagian dalam."],"kasurlab319.webp":["44143","Bak Larutan PVC Bening","Satu bak bening memanjang dengan bukaan lebar dan bibir datar."],"kasurlab320.webp":["44811","Spidol Laboratorium Hitam LA697A-1NO","Satu spidol hitam dengan tutup yang terpasang."],"kasurlab321.webp":["44812","Spidol Laboratorium Biru LA697B-1NO","Satu spidol biru dengan tutup yang terpasang."],"kasurlab322.webp":["44814","Spidol Laboratorium Biru LA700-1NO","Satu spidol biru dengan tutup yang terpasang."],"kasurlab323.webp":["44815","Spidol Laboratorium Merah LA701-1NO","Satu spidol merah dengan tutup yang terpasang."],"kasurlab324.webp":["44866","Label Bulat Biru LA937B-10X1000NO","Satu lembar label dengan deretan lingkaran biru."],"kasurlab325.webp":["44870","Label Bulat Hijau LA937G-10X1000NO","Satu lembar label dengan deretan lingkaran hijau."],"kasurlab326.webp":["44885","Label Persegi Biru LA938B-10X1000NO","Satu lembar label berbentuk persegi panjang warna biru."],"kasurlab327.webp":["44887","Label Persegi Hijau LA938G-10X1000NO","Satu lembar label berbentuk persegi panjang warna hijau."],"kasurlab328.webp":["45066","Kaset Jaringan Oranye PW1291-1X1000NO","Satu kaset plastik oranye dengan deretan celah kecil."],"kasurlab329.webp":["45068","Kaset Jaringan Kuning PW1293-1X1000NO","Satu kaset plastik kuning dengan deretan celah kecil."],"kasurlab330.webp":["45069","Kaset Jaringan Biru Muda PW1294-1X1000NO","Satu kaset plastik biru muda dengan deretan celah kecil."],"kasurlab331.webp":["45071","Kaset Jaringan Krem PW1296-1X1000NO","Satu kaset plastik krem dengan deretan celah kecil."],"kasurlab332.webp":["45074","Tabung Sentrifus Tutup Oranye PW1306-20X25NO","Satu tabung bening dengan tutup ulir berwarna oranye dan ukuran 15 mL."],"kasurlab333.webp":["45077","Tabung Sentrifus Tutup Oranye PW1308-20X25NO","Satu tabung bening dengan tutup ulir berwarna oranye dan ukuran 50 mL."],"kasurlab334.webp":["44001","Botol Mulut Sempit 8 mL 04-N0008U","Satu botol bening berkapasitas 8 mL dengan tutup ulir."],"kasurlab335.webp":["44079","Pipet Serologis 1.00 mL 07-5001","Satu pipet bening bertanda pita kuning dan berujung runcing."],"kasurlab336.webp":["44207","Cawan Petri Bening 66-1560","Satu cawan datar bundar dengan tutup bening mengikut lekuk bibir."],"kasurlab337.webp":["44243","Vial Kriogenik Berdiri 1.5 mL 81-7154","Satu vial bening dengan bagian dasar yang dapat berdiri."],"kasurlab338.webp":["44271","Vial SBS Ulir Dalam 0.5 mL 88-4053","Satu vial bening bertutup biru dengan kapasitas nominal 0.5 mL."],"kasurlab339.webp":["44431","Bangku Ruang Bersih Beroda","Satu bangku rendah tanpa sandaran dengan dudukan dan kaki beroda."],"kasurlab340.webp":["44100","Filter Cakram Dua Sambungan Ulir","Satu filter cakram dengan sambungan berulir pada kedua sisi."],"kasurlab341.webp":["45030","Alat Usap Nilon Berlekuk","Satu alat usap berujung serat putih dengan lekuk kecil pada batang."],"kasurlab342.webp":["45101","Botol Polikarbonat Bening","Satu botol bening berdinding tebal dengan tutup ulir."],"kasurlab343.webp":["44758","Rak Baja Pembawa Cawan","Satu rak baja terbuka dengan bidang penyangga yang berjajar."],"kasurlab344.webp":["44703","Spatula Lab Gagang Panjang","Satu spatula bergagang panjang dengan ujung pipih."],"kasurlab345.webp":["45094","Bak Reagen Penampang V","Satu bak memanjang dengan saluran bagian dalam berbentuk huruf V."],"kasurlab346.webp":["45067","Kaset Jaringan Putih PW1292-1X1000NO","Satu kaset plastik putih dengan deretan celah kecil."],"kasurlab347.webp":["44063","Cawan Kultur 35 mm 07-3035S","Satu cawan bundar bening dengan tutup rata dan tepi rendah."],"kasurlab348.webp":["44221","Tabung Mikrosentrifus 2.0 mL 80-0020C","Satu tabung bening dengan ujung meruncing dan tutup lipat."],"kasurlab349.webp":["44230","Tutup Ulir Tabung Mikro 81-0001","Satu tutup ulir berwarna merah muda dengan bibir bundar."],"kasurlab350.webp":["44250","Vial Kriogenik Standar 2.0 mL 88-3201","Satu vial bening bertutup merah dengan kapasitas nominal 2.0 mL."],"kasurlab351.webp":["44275","Vial SBS Ulir Luar 0.4 mL 88-5042","Satu vial bening bertutup hijau limau dengan kapasitas nominal 0.4 mL."],"kasurlab352.webp":["44216","Pengangkat Sel Manual 70-2180","Satu alat plastik ramping dengan ujung pipih dan lebar."],"kasurlab353.webp":["43945","Botol Mulut Lebar 60 mL 04-0060U","Satu botol bening berkapasitas 60 mL dengan tutup ulir."],"kasurlab354.webp":["44043","Labu Erlenmeyer 2 L 07-0220","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 2 L."],"kasurlab355.webp":["44064","Cawan Kultur 35 mm 07-3035SNT","Satu cawan bundar bening dengan tutup rata dan tepi rendah."],"kasurlab356.webp":["44080","Pipet Serologis 2.00 mL 07-5002","Satu pipet bening bertanda pita hijau dan berujung runcing."],"kasurlab357.webp":["44145","Bak Larutan 100 mL 25-1100","Satu bak panjang putih dengan dasar cekung dan bibir terbuka."],"kasurlab358.webp":["44176","Tabung PCR Tunggal 0.2 mL 60-0182","Satu tabung merah muda dengan ujung meruncing dan tutup lipat."],"kasurlab359.webp":["44210","Labu Erlenmeyer 125 mL 66-2125","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 125 mL."],"kasurlab360.webp":["44350","Vial Kriogenik Multikode 0.5 mL 88-9050","Satu vial bening bertutup putih dengan kapasitas nominal 0.5 mL."],"kasurlab361.webp":["43943","Botol Mulut Lebar 30 mL 04-0030U","Satu botol bening berkapasitas 30 mL dengan tutup ulir."],"kasurlab362.webp":["44002","Botol Mulut Sempit 15 mL 04-N0015U","Satu botol bening berkapasitas 15 mL dengan tutup ulir."],"kasurlab363.webp":["44040","Botol Kotak PET 500 mL 06-0500","Satu botol PET jernih dengan sisi datar dan tutup ulir."],"kasurlab364.webp":["44126","Tabung Uji 5 mL 12-2275","Satu tabung bening dengan mulut terbuka dan alas bulat."],"kasurlab365.webp":["44158","Sumbat Serat Vial 51-0535","Satu sumbat serat pendek untuk vial mulut sempit."],"kasurlab366.webp":["44039","Botol Kotak PET 250 mL 06-0250","Satu botol PET jernih dengan sisi datar dan tutup ulir."],"kasurlab367.webp":["44082","Pipet Serologis 10.00 mL 07-5010","Satu pipet bening bertanda pita oranye dan berujung runcing."],"kasurlab368.webp":["44311","Penanda Warna Tutup Vial 88-6001","Satu sisipan tutup kecil berwarna merah tanpa tabung atau kemasan."],"kasurlab369.webp":["44400","Gelas Beker 50 mL 93-0050","Satu gelas beker polipropilena dengan tiga cerat pada tepi atas."],"kasurlab370.webp":["44312","Penanda Warna Tutup Vial 88-6002","Satu sisipan tutup kecil berwarna hijau tanpa tabung atau kemasan."],"kasurlab371.webp":["44398","Kotak Kriogenik PP 90-9100","Satu kotak bertutup dengan sisi dan permukaan rata."],"kasurlab372.webp":["44402","Gelas Beker 250 mL 93-0250","Satu gelas beker polipropilena dengan tiga cerat pada tepi atas."],"kasurlab373.webp":["44146","Bak Larutan 50 mL 25-1202","Satu bak panjang translusen dengan dasar cekung dan bibir terbuka."],"kasurlab374.webp":["44003","Botol Mulut Sempit 30 mL 04-N0030U","Satu botol bening berkapasitas 30 mL dengan tutup ulir."],"kasurlab375.webp":["44177","Tabung PCR Tunggal 0.2 mL 60-0282","Satu tabung hijau dengan ujung meruncing dan tutup lipat."],"kasurlab376.webp":["44351","Vial Kriogenik Multikode 0.5 mL 88-9051","Satu vial bening bertutup merah dengan kapasitas nominal 0.5 mL."],"kasurlab377.webp":["44231","Tutup Ulir Tabung Mikro 81-0002","Satu tutup ulir berwarna hijau dengan bibir bundar."],"kasurlab378.webp":["44211","Labu Erlenmeyer 250 mL 66-2250","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 250 mL."],"kasurlab379.webp":["44065","Cawan Kultur 60 mm 07-3060","Satu cawan bundar bening dengan tutup rata dan tepi rendah."],"kasurlab380.webp":["44159","Sumbat Serat Vial 51-0535G","Satu sumbat serat pendek untuk vial mulut sempit."],"kasurlab381.webp":["44399","Kotak Kriogenik PP 90-9200","Satu kotak bertutup dengan sisi dan permukaan rata."],"kasurlab382.webp":["44244","Vial Kriogenik Berdiri 1.5 mL 81-7155","Satu vial cokelat dengan bagian dasar yang dapat berdiri."],"kasurlab383.webp":["43947","Botol Mulut Lebar 1000 mL 04-0100U","Satu botol bening berkapasitas 1000 mL dengan tutup ulir."],"kasurlab384.webp":["44276","Vial SBS Ulir Luar 0.4 mL 88-5043","Satu vial bening bertutup biru kobalt dengan kapasitas nominal 0.4 mL."],"kasurlab385.webp":["44251","Vial Kriogenik Standar 2.0 mL 88-3202","Satu vial bening bertutup hijau dengan kapasitas nominal 2.0 mL."],"kasurlab386.webp":["44045","Labu Erlenmeyer 3 L 07-0330","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 3 L."],"kasurlab387.webp":["44208","Cawan Petri Bening 66-1701","Satu cawan datar bundar dengan tutup bening mengikut lekuk bibir."],"kasurlab388.webp":["44172","Botol Vial Bulat 227 mL 51-22730","Satu botol bening berbadan bulat dengan mulut terbuka."],"kasurlab389.webp":["44222","Tabung Mikrosentrifus 5.0 mL 80-0050C","Satu tabung bening dengan ujung meruncing dan tutup lipat."],"kasurlab390.webp":["44083","Pipet Serologis 25.00 mL 07-5025","Satu pipet bening bertanda pita merah dan berujung runcing."],"kasurlab391.webp":["44212","Labu Erlenmeyer 500 mL 66-2500","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 500 mL."],"kasurlab392.webp":["45050","Tabung Kerucut Bercincin","Satu tabung bening meruncing dengan cincin pada bagian badan."],"kasurlab393.webp":["44872","Label Bulat Beragam Warna LA937M-10X6000NO","Satu lembar label dengan deretan lingkaran beragam warna."],"kasurlab394.webp":["45070","Kaset Jaringan Biru Aqua PW1295-1X1000NO","Satu kaset plastik biru aqua dengan deretan celah kecil."],"kasurlab395.webp":["44245","Vial Kriogenik Berdiri 2.0 mL 81-7204","Satu vial bening dengan bagian dasar yang dapat berdiri."],"kasurlab396.webp":["44232","Tutup Ulir Tabung Mikro 81-0003","Satu tutup ulir berwarna biru dengan bibir bundar."],"kasurlab397.webp":["44223","Tabung Mikrosentrifus 5.0 mL 80-0050R","Satu tabung bening dengan ujung meruncing dan tutup lipat."],"kasurlab398.webp":["44252","Vial Kriogenik Standar 2.0 mL 88-3203","Satu vial bening bertutup biru dengan kapasitas nominal 2.0 mL."],"kasurlab399.webp":["44178","Tabung PCR Tunggal 0.2 mL 60-0382","Satu tabung biru dengan ujung meruncing dan tutup lipat."],"kasurlab400.webp":["44161","Sumbat Busa Vial 51-0805","Satu sumbat busa pendek untuk vial mulut lebar."],"kasurlab401.webp":["44044","Labu Erlenmeyer 250 mL 07-0250","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 250 mL."],"kasurlab402.webp":["44272","Vial SBS Ulir Dalam 0.75 mL 88-4083","Satu vial bening bertutup biru dengan kapasitas nominal 0.75 mL."],"kasurlab403.webp":["44401","Gelas Beker 100 mL 93-0100","Satu gelas beker polipropilena dengan tiga cerat pada tepi atas."],"kasurlab404.webp":["44569","Kaca Objek Berujung Hijau BG007-5X50NO","Satu kaca objek bening dengan satu ujung berwarna hijau."],"kasurlab405.webp":["44678","Kantong Tanam Berkantong HGGB002-1NO","Satu kantong kain dengan beberapa kantong kecil di sisinya."],"kasurlab406.webp":["44877","Label Bulat Merah Muda LA937P-10X1000NO","Satu lembar label dengan deretan lingkaran merah muda."],"kasurlab407.webp":["44882","Label Bulat Putih LA937W-10X1000NO","Satu lembar label dengan deretan lingkaran putih."],"kasurlab408.webp":["44889","Label Persegi Merah LA938R-10X1000NO","Satu lembar label berbentuk persegi panjang warna merah."],"kasurlab409.webp":["45047","Batang Aduk Magnet Oval PW1203-5NO","Satu batang aduk putih polos dengan bentuk oval."],"kasurlab410.webp":["45102","Botol Sampel Kosong PW1420-1X50NO","Satu botol bening dengan tutup ulir yang terpasang."],"kasurlab411.webp":["45111","Batang Aduk Magnet Silinder PW157-5NO","Satu batang aduk putih polos dengan bentuk silinder."],"kasurlab412.webp":["45115","Batang Aduk Magnet Oval PW168-5NO","Satu batang aduk putih polos dengan bentuk oval."],"kasurlab413.webp":["44561","Kaca Objek Ujung Buram BG003-10X50NO","Satu kaca objek bening dengan tekstur buram pada salah satu ujung."],"kasurlab414.webp":["44574","Kaca Objek Berujung Biru BG010-5X50NO","Satu kaca objek bening dengan satu ujung berwarna biru."],"kasurlab415.webp":["44736","Kertas Pelindung Hijau LA1065-100NO","Satu lembar kertas hijau dengan tepian yang rapi."],"kasurlab416.webp":["44875","Label Bulat Oranye LA937O-10X1000NO","Satu lembar label dengan deretan lingkaran oranye."],"kasurlab417.webp":["44883","Label Bulat Kuning LA937Y-10X1000NO","Satu lembar label dengan deretan lingkaran kuning."],"kasurlab418.webp":["45114","Batang Aduk Magnet Dumbel PW167-1NO","Satu batang aduk putih polos dengan bentuk dumbel."],"kasurlab419.webp":["44572","Kaca Objek Berujung Merah Muda BG009-5X50NO","Satu kaca objek bening dengan satu ujung berwarna merah muda."],"kasurlab420.webp":["44600","Rak Tabung Oranye CG297-1X5NO","Satu rak plastik oranye dengan lubang yang tersusun rapi."],"kasurlab421.webp":["44673","Penutup Ujung Saluran HGEC001-20NO","Satu penutup cetak dengan tepi yang mengikuti bentuk saluran."],"kasurlab422.webp":["44676","Sumbat Semai Berpori HGFP002-100NO","Satu blok kecil cokelat dengan pori yang terlihat."],"kasurlab423.webp":["44686","Pot Tanam Jaring HGNP001-100NO","Satu pot plastik kecil dengan celah pada sisi dan alas."],"kasurlab424.webp":["44567","Kaca Objek Berujung Kuning BG006-5X50NO","Satu kaca objek bening dengan satu ujung berwarna kuning."],"kasurlab425.webp":["44671","Bak Tanam Lima Lubang HGDWC005-1NO","Satu bak dengan lima lubang pada bagian atas tutup."],"kasurlab426.webp":["44862","Sarung Tangan Pemeriksaan LA918-10X20NO","Satu sarung tangan polos dengan lima jari yang terlihat."],"kasurlab427.webp":["44864","Sarung Tangan Pemeriksaan LA919-10X20NO","Satu sarung tangan polos dengan lima jari yang terlihat."],"kasurlab428.webp":["43934","Tutup Polistirena Pelat Sumur","Satu tutup bening berbentuk persegi panjang dengan tepi rendah."],"kasurlab429.webp":["43937","Pelat Sumur Dalam 24 Sumur","Satu pelat dengan 24 sumur persegi dalam susunan empat kali enam."],"kasurlab430.webp":["44591","Tabung Sentrifus Bergaris CG276-1X100NO","Satu tabung bening bertutup dengan penanda takaran tanpa angka."],"kasurlab431.webp":["44593","Tabung Sentrifus Bergaris CG279-1X100NO","Satu tabung bening bertutup dengan penanda takaran tanpa angka."],"kasurlab432.webp":["44613","Botol Dispenser Kosong CO011-1X20NO","Satu botol dispenser polos dengan kepala pompa kecil."],"kasurlab433.webp":["44656","Homogenizer Kaca 1 mL GW180-1NO","Satu alat kaca dengan tabung dan batang berujung halus."],"kasurlab434.webp":["44684","Saluran Tanam Memanjang HGNF002-3M","Satu saluran putih memanjang dengan profil berongga."],"kasurlab435.webp":["44689","Pompa Air Celup HGPM025-1NO","Satu pompa kecil dengan badan kotak dan saluran keluar."],"kasurlab436.webp":["44690","Pompa Air Celup HGPM035-1NO","Satu pompa kecil dengan badan kotak dan saluran keluar."],"kasurlab437.webp":["44691","Pompa Air Celup HGPM045-1NO","Satu pompa kecil dengan badan kotak dan saluran keluar."],"kasurlab438.webp":["44692","Pompa Air Celup HGPM055-1NO","Satu pompa kecil dengan badan kotak dan saluran keluar."],"kasurlab439.webp":["44694","Kantong Tanam Tunggal HGSB002-1NO","Satu kantong tanam kain dengan bukaan lebar di atas."],"kasurlab440.webp":["44734","Kertas Pelindung Biru LA1063-100NO","Satu lembar kertas biru dengan tepian yang rapi."],"kasurlab441.webp":["44761","Ujung Pipet Warna Alami LA288-1X500NO","Satu ujung pipet plastik bening dengan badan yang meruncing."],"kasurlab442.webp":["44793","Kipas Cadangan Pemurni Udara LA636A-1NO","Satu modul kipas dengan bilah yang terlihat di tengah."],"kasurlab443.webp":["44796","Filter Pemurni Udara Karbon LA636E-1NO","Satu filter persegi panjang dengan permukaan gelap berpori."],"kasurlab444.webp":["44797","Filter Pemurni Udara HEPA LA636F-1NO","Satu filter persegi panjang dengan permukaan putih berlipat."],"kasurlab445.webp":["44855","Sarung Tangan Nitril Ungu LA893-10X100NO","Satu sarung tangan biru keunguan dengan lima jari yang terlihat."],"kasurlab446.webp":["44880","Label Bulat Merah LA937R-10X1000NO","Satu lembar label dengan deretan lingkaran merah."],"kasurlab447.webp":["44891","Label Persegi Putih LA938W-10X1000NO","Satu lembar label berbentuk persegi panjang warna putih."],"kasurlab448.webp":["44893","Label Persegi Kuning LA938Y-10X1000NO","Satu lembar label berbentuk persegi panjang warna kuning."],"kasurlab449.webp":["45063","Botol Sampel Kosong 100 mL PW1286-100X1NO","Satu botol bening 100 mL dengan tutup ulir yang terpasang."],"kasurlab450.webp":["44848","Ujung Pipet Warna Alami LA888-1X100NO","Satu ujung pipet plastik bening dengan badan yang meruncing."],"kasurlab451.webp":["45059","Botol Sampel Kosong 50 mL PW1277-1X100NO","Satu botol bening 50 mL dengan tutup ulir yang terpasang."],"kasurlab452.webp":["45117","Batang Aduk Magnet Bintang PW173-1NO","Satu batang aduk putih polos dengan bentuk bintang."],"kasurlab453.webp":["44407","Kotak Kriogenik PC 98-0113","Satu kotak berwarna biru dengan sisi dan permukaan rata."],"kasurlab454.webp":["44403","Gelas Beker 400 mL 93-0400","Satu gelas beker polipropilena dengan tiga cerat pada tepi atas."],"kasurlab455.webp":["44277","Vial SBS Ulir Luar 0.4 mL 88-5045","Satu vial bening bertutup ungu lavender dengan kapasitas nominal 0.4 mL."],"kasurlab456.webp":["44352","Vial Kriogenik Multikode 0.5 mL 88-9052","Satu vial bening bertutup hijau dengan kapasitas nominal 0.5 mL."],"kasurlab457.webp":["44046","Labu Erlenmeyer 500 mL 07-0500","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 500 mL."],"kasurlab458.webp":["43949","Botol Mulut Lebar 125 mL 04-0125U","Satu botol bening berkapasitas 125 mL dengan tutup ulir."],"kasurlab459.webp":["44273","Vial SBS Ulir Dalam 1.0 mL 88-4103","Satu vial bening bertutup biru dengan kapasitas nominal 1.0 mL."],"kasurlab460.webp":["44313","Penanda Warna Tutup Vial 88-6003","Satu sisipan tutup kecil berwarna biru tanpa tabung atau kemasan."],"kasurlab461.webp":["44004","Botol Mulut Sempit 60 mL 04-N0060U","Satu botol bening berkapasitas 60 mL dengan tutup ulir."],"kasurlab462.webp":["44066","Cawan Kultur 60 mm 07-3060S","Satu cawan bundar bening dengan tutup rata dan tepi rendah."],"kasurlab463.webp":["44246","Vial Kriogenik Berdiri 2.0 mL 81-7205","Satu vial cokelat dengan bagian dasar yang dapat berdiri."],"kasurlab464.webp":["44224","Tabung Mikrosentrifus 0.5 mL 80-0500","Satu tabung bening dengan ujung meruncing dan tutup lipat."],"kasurlab465.webp":["44278","Vial SBS Ulir Luar 0.75 mL 88-5081","Satu vial bening bertutup biru langit dengan kapasitas nominal 0.75 mL."],"kasurlab466.webp":["44163","Sumbat Spons Vial 51-0815","Satu sumbat spons pendek untuk vial mulut lebar."],"kasurlab467.webp":["43952","Botol Mulut Lebar 500 mL 04-0500U","Satu botol bening berkapasitas 500 mL dengan tutup ulir."],"kasurlab468.webp":["44179","Tabung PCR Tunggal 0.2 mL 60-0482","Satu tabung kuning dengan ujung meruncing dan tutup lipat."],"kasurlab469.webp":["44756","Ujung Pipet Warna Alami LA271-1X500NO","Satu ujung pipet plastik bening dengan badan yang meruncing."],"kasurlab470.webp":["45019","Botol Sampel Kosong 100 mL PW1149-1X100NO","Satu botol bening 100 mL dengan tutup ulir yang terpasang."],"kasurlab471.webp":["45028","Botol Sampel Kosong 250 mL PW1171-1X100NO","Satu botol bening 250 mL dengan tutup ulir yang terpasang."],"kasurlab472.webp":["45125","Stoples Pewarnaan Coplin PW354-1X100NO","Satu stoples bening dengan tutup dan alur bagian dalam."],"kasurlab473.webp":["44068","Cawan Kultur 90 mm 07-3100","Satu cawan bundar bening dengan tutup rata dan tepi rendah."],"kasurlab474.webp":["44253","Vial Kriogenik Standar 2.0 mL 88-3204","Satu vial bening bertutup kuning dengan kapasitas nominal 2.0 mL."],"kasurlab475.webp":["44006","Botol Mulut Sempit 125 mL 04-N0125U","Satu botol bening berkapasitas 125 mL dengan tutup ulir."],"kasurlab476.webp":["44048","Labu Erlenmeyer 1 L 07-1110","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 1 L."],"kasurlab477.webp":["44084","Pipet Serologis 50.00 mL 07-5050","Satu pipet bening bertanda pita ungu dan berujung runcing."],"kasurlab478.webp":["44233","Tutup Ulir Tabung Mikro 81-0004","Satu tutup ulir berwarna kuning dengan bibir bundar."],"kasurlab479.webp":["44410","Kotak Kriogenik PC 98-0313","Satu kotak berwarna biru dengan sisi dan permukaan rata."],"kasurlab480.webp":["44225","Tabung Mikrosentrifus 1.5 mL 80-1500","Satu tabung bening dengan ujung meruncing dan tutup lipat."],"kasurlab481.webp":["43951","Botol Mulut Lebar 250 mL 04-0250U","Satu botol bening berkapasitas 250 mL dengan tutup ulir."],"kasurlab482.webp":["44007","Botol Mulut Sempit 250 mL 04-N0250U","Satu botol bening berkapasitas 250 mL dengan tutup ulir."],"kasurlab483.webp":["44005","Botol Mulut Sempit 1000 mL 04-N0100U","Satu botol bening berkapasitas 1000 mL dengan tutup ulir."],"kasurlab484.webp":["44226","Tabung Mikrosentrifus 1.5 mL 80-1500-S","Satu tabung bening dengan ujung meruncing dan tutup lipat."],"kasurlab485.webp":["44254","Vial Kriogenik Standar 2.0 mL 88-3205","Satu vial bening bertutup ungu dengan kapasitas nominal 2.0 mL."],"kasurlab486.webp":["44166","Sumbat Serat Vial 51-0835","Satu sumbat serat pendek untuk vial mulut lebar."],"kasurlab487.webp":["44069","Cawan Kultur 100 mm 07-3100S","Satu cawan bundar bening dengan tutup rata dan tepi rendah."],"kasurlab488.webp":["43953","Botol Mulut Lebar 8 mL 04-1008U","Satu botol amber berkapasitas 8 mL dengan tutup ulir."],"kasurlab489.webp":["44353","Vial Kriogenik Multikode 0.5 mL 88-9053","Satu vial bening bertutup biru dengan kapasitas nominal 0.5 mL."],"kasurlab490.webp":["44049","Labu Erlenmeyer 125 mL 07-1125","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 125 mL."],"kasurlab491.webp":["44314","Penanda Warna Tutup Vial 88-6004","Satu sisipan tutup kecil berwarna kuning tanpa tabung atau kemasan."],"kasurlab492.webp":["44639","Homogenizer Gerigi 10 mL GW119A-1NO","Satu alat kaca dengan batang yang memiliki ujung bergerigi."],"kasurlab493.webp":["44648","Homogenizer Kaca 20 mL GW127-1NO","Satu alat kaca dengan tabung dan batang berujung halus."],"kasurlab494.webp":["44650","Homogenizer Kaca 50 mL GW129-1NO","Satu alat kaca dengan tabung dan batang berujung halus."],"kasurlab495.webp":["44653","Homogenizer Gerigi 1 mL GW171-1NO","Satu alat kaca dengan batang yang memiliki ujung bergerigi."],"kasurlab496.webp":["44654","Homogenizer Gerigi 5 mL GW174-1NO","Satu alat kaca dengan batang yang memiliki ujung bergerigi."],"kasurlab497.webp":["44657","Homogenizer Kaca 3 mL GW182-1NO","Satu alat kaca dengan tabung dan batang berujung halus."],"kasurlab498.webp":["44565","Kaca Objek Berujung Putih BG005-5X50NO","Satu kaca objek bening dengan satu ujung berwarna putih."],"kasurlab499.webp":["44813","Spidol Laboratorium Hitam LA699-1NO","Satu spidol hitam dengan tutup yang terpasang."],"kasurlab500.webp":["44816","Spidol Laboratorium Hitam LA702-1NO","Satu spidol hitam dengan tutup yang terpasang."],"kasurlab501.webp":["44817","Spidol Laboratorium Biru LA703-1NO","Satu spidol biru dengan tutup yang terpasang."],"kasurlab502.webp":["44819","Spidol Laboratorium Merah LA705-1NO","Satu spidol merah dengan tutup yang terpasang."],"kasurlab503.webp":["44847","Sarung Tangan Nitril Ungu LA886-10X50NO","Satu sarung tangan biru keunguan dengan lima jari yang terlihat."],"kasurlab504.webp":["44280","Vial SBS Ulir Luar 0.75 mL 88-5083","Satu vial bening bertutup biru kobalt dengan kapasitas nominal 0.75 mL."],"kasurlab505.webp":["44409","Kotak Kriogenik PC 98-0213","Satu kotak berwarna biru dengan sisi dan permukaan rata."],"kasurlab506.webp":["44355","Vial Kriogenik Multikode 0.5 mL 88-9055","Satu vial bening bertutup ungu dengan kapasitas nominal 0.5 mL."],"kasurlab507.webp":["44234","Tutup Ulir Tabung Mikro 81-0006","Satu tutup ulir berwarna cokelat dengan bibir bundar."],"kasurlab508.webp":["44404","Gelas Beker 800 mL 93-0800","Satu gelas beker polipropilena dengan tiga cerat pada tepi atas."],"kasurlab509.webp":["44405","Gelas Beker 1000 mL 93-1000","Satu gelas beker polipropilena dengan tiga cerat pada tepi atas."],"kasurlab510.webp":["44316","Vial Kriogenik Kode Samping 0.5 mL 88-6050","Satu vial bening bertutup putih dengan kapasitas nominal 0.5 mL."],"kasurlab511.webp":["44354","Vial Kriogenik Multikode 0.5 mL 88-9054","Satu vial bening bertutup kuning dengan kapasitas nominal 0.5 mL."],"kasurlab512.webp":["44279","Vial SBS Ulir Luar 0.75 mL 88-5082","Satu vial bening bertutup hijau limau dengan kapasitas nominal 0.75 mL."],"kasurlab513.webp":["44645","Homogenizer Kaca 2 mL GW124-1NO","Satu alat kaca dengan tabung dan batang berujung halus."],"kasurlab514.webp":["44647","Homogenizer Kaca 10 mL GW126-1NO","Satu alat kaca dengan tabung dan batang berujung halus."],"kasurlab515.webp":["44658","Homogenizer Kaca 5 mL GW183-1NO","Satu alat kaca dengan tabung dan batang berujung halus."],"kasurlab516.webp":["44858","Sarung Tangan Lateks LA912-10X20NO","Satu sarung tangan krem muda dengan lima jari yang terlihat."],"kasurlab517.webp":["44923","Alat Usap Kapas PW004-1X500NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"kasurlab518.webp":["44570","Kaca Objek Oranye BG008-5X50NO","Satu kaca objek bening dengan satu ujung berwarna oranye."],"kasurlab519.webp":["44865","Sarung Tangan Pemeriksaan LA920-10X20NO","Satu sarung tangan polos dengan lima jari yang terlihat."],"kasurlab520.webp":["44169","Sumbat Busa Botol 51-17725","Satu sumbat busa berbentuk silinder dengan permukaan berpori halus."],"kasurlab521.webp":["44047","Labu Erlenmeyer 5 L 07-0550","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 5 L."],"kasurlab522.webp":["44235","Tabung Mikro Berdiri 0.5 mL 81-0055","Satu tabung mikro cokelat dengan alas yang dapat berdiri."],"kasurlab523.webp":["44067","Cawan Kultur 60 mm 07-3060SNT","Satu cawan bundar bening dengan tutup rata dan tepi rendah."],"kasurlab524.webp":["44247","Vial Kriogenik Berdiri 1.5 mL 81-8154","Satu vial bening dengan bagian dasar yang dapat berdiri."],"kasurlab525.webp":["44317","Vial Kriogenik Kode Samping 0.5 mL 88-6051","Satu vial bening bertutup merah dengan kapasitas nominal 0.5 mL."],"kasurlab526.webp":["44248","Vial Kriogenik Berdiri 2.0 mL 81-8204","Satu vial bening dengan bagian dasar yang dapat berdiri."],"kasurlab527.webp":["44255","Vial Kriogenik Standar 2.0 mL 88-3207","Satu vial bening bertutup bening dengan kapasitas nominal 2.0 mL."],"kasurlab528.webp":["44408","Kotak Kriogenik PC 98-0200","Satu kotak berwarna biru dengan sisi dan permukaan rata."],"kasurlab529.webp":["44581","Tabung Ulir Berdasar Bulat CG248-1X100NO","Satu tabung bening dengan dasar membulat dan tutup ulir."],"kasurlab530.webp":["44585","Tabung Ulir Berdasar Bulat CG254-1X100NO","Satu tabung bening dengan dasar membulat dan tutup ulir."],"kasurlab531.webp":["44604","Ujung Pipet Warna Alami CG306-1X1000NO","Satu ujung pipet plastik bening dengan badan yang meruncing."],"kasurlab532.webp":["44611","Braket Dispenser Baja CO006-1X2NO","Satu braket logam dengan bukaan dan pelat pemasangan."],"kasurlab533.webp":["44617","Braket Dispenser Baja CO157-1NO","Satu braket logam dengan bukaan dan pelat pemasangan."],"kasurlab534.webp":["44853","Sarung Tangan Lateks LA891-10X100NO","Satu sarung tangan krem muda dengan lima jari yang terlihat."],"kasurlab535.webp":["44981","Alat Usap Viskosa PW042-1X500NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"kasurlab536.webp":["45003","Alat Usap Kapas PW069-1X100NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"kasurlab537.webp":["45024","Alat Usap Putih PW1160-1X100NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"kasurlab538.webp":["44608","Botol Dispenser Kosong CO004-1X10NO","Satu botol dispenser polos dengan kepala pompa kecil."],"kasurlab539.webp":["44616","Botol Semprot Picu CO028-1X5NO","Satu botol bening dengan kepala semprot yang terpasang."],"kasurlab540.webp":["44619","Braket Dispenser Baja CO234-1X2NO","Satu braket logam dengan bukaan dan pelat pemasangan."],"kasurlab541.webp":["44924","Alat Usap Kapas PW005-1X500NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"kasurlab542.webp":["45031","Alat Usap Nilon PW1172-1X500NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"kasurlab543.webp":["45035","Alat Usap Busa PW1174-1X50NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"kasurlab544.webp":["45041","Alat Usap Poliester PW1180-1X500NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"kasurlab545.webp":["45045","Alat Usap Poliester PW1182-1X50NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"kasurlab546.webp":["45086","Pinset Sekali Pakai PW1337B-1X100NO","Satu pinset plastik dengan dua lengan dan ujung ramping."],"kasurlab547.webp":["45103","Alat Usap Rayon PW1429-500X1NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"kasurlab548.webp":["44728","Gulung Foil Aluminium LA1049-10NO","Satu gulung foil logam dengan permukaan halus mengilap."],"kasurlab549.webp":["44794","Tabung Lampu Pemurni LA636B-1NO","Satu tabung memanjang dengan konektor pada kedua ujungnya."],"kasurlab550.webp":["44809","Adaptor Daya Laboratorium LA663E-1NO","Satu adaptor dengan kabel yang melekat di sisinya."],"kasurlab551.webp":["44980","Alat Usap Viskosa PW041-1X100NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"kasurlab552.webp":["45014","Alat Usap Kapas PW1129-1X100NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"kasurlab553.webp":["45026","Alat Usap Putih PW1160G-1X100NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"kasurlab554.webp":["45037","Batang Aplikator Kayu PW1176-1X500NO","Satu batang kayu ramping dengan kedua ujung membulat."],"kasurlab555.webp":["45043","Alat Usap Poliester PW1181-1X500NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"kasurlab556.webp":["45053","Pipet Tetes Tekan PW1212-1X500NO","Satu pipet tetes bening dengan bola tekan yang menyatu."],"kasurlab557.webp":["45087","Pinset Sekali Pakai PW1337G-1X100NO","Satu pinset plastik dengan dua lengan dan ujung ramping."],"kasurlab558.webp":["45092","Pipet Tetes Tekan PW136-1X50NO","Satu pipet tetes bening dengan bola tekan yang menyatu."],"kasurlab559.webp":["45100","Wadah Timbang Dangkal PW1415-1X50NO","Satu wadah timbang dangkal dengan tepian yang melebar."],"kasurlab560.webp":["45104","Alat Usap Rayon PW1430-100X1NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"kasurlab561.webp":["44427","Bangku Pelana ESD Krom BLG-COE005","Bangku poliuretan berbentuk pelana dengan cincin kaki berlapis krom."],"kasurlab562.webp":["44428","Kursi Vinil Ruang Bersih Hitam BLG-COE006","Kursi vinil hitam dengan rangka krom, cincin kaki, dan roda."],"kasurlab563.webp":["44435","Kursi Poliuretan Newport Meja BLG-IND006","Kursi industri hitam setinggi meja dengan kaki beroda."],"kasurlab564.webp":["44430","Kursi Vinil Punggung Sedang BLG-COE009","Kursi vinil dengan sandaran sedang, pijakan kaki krom, serta roda."],"kasurlab565.webp":["44070","Cawan Kultur 100 mm 07-3100SNT","Satu cawan bundar bening dengan tutup rata dan tepi rendah."],"kasurlab566.webp":["44449","Kursi Jala Oxford Modern BLG-OFF004","Kursi kantor bersandaran jala dengan sandaran tangan dan roda."],"kasurlab567.webp":["44256","Vial Kriogenik Standar 2.0 mL 88-3210","Satu vial bening bertutup putih dengan kapasitas nominal 2.0 mL."],"kasurlab568.webp":["44442","Kursi Poliuretan Laboratorium Tinggi BLG-LAB007","Kursi laboratorium hitam dengan tiang tinggi dan pijakan krom."],"kasurlab569.webp":["44318","Vial Kriogenik Kode Samping 0.5 mL 88-6052","Satu vial bening bertutup hijau dengan kapasitas nominal 0.5 mL."],"kasurlab570.webp":["44452","Kursi Jala Windova Standar BLG-OFF007","Kursi jala dengan sandaran tangan standar dan kaki beroda."],"kasurlab571.webp":["44356","Vial Kriogenik Multikode 0.5 mL 88-9057","Satu vial bening bertutup bening dengan kapasitas nominal 0.5 mL."],"kasurlab572.webp":["44008","Botol Mulut Sempit 500 mL 04-N0500U","Satu botol bening berkapasitas 500 mL dengan tutup ulir."],"kasurlab573.webp":["44050","Labu Erlenmeyer 2 L 07-1220","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 2 L."],"kasurlab574.webp":["44411","Kotak Kriogenik PC 98-1213","Satu kotak berwarna biru dengan sisi dan permukaan rata."],"kasurlab575.webp":["44051","Labu Erlenmeyer 250 mL 07-1250","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 250 mL."],"kasurlab576.webp":["45135","Botol Polikarbonat 500 mL TCP031-1X12NO","Botol polikarbonat kosong berkapasitas 500 mL dengan penutup ulir."],"kasurlab577.webp":["45142","Botol Polikarbonat 250 mL TCP280-120NO","Botol polikarbonat kosong dengan badan ringkas dan penutup ulir."],"kasurlab578.webp":["45143","Botol Polikarbonat 125 mL TCP281-120NO","Botol polikarbonat kecil berukuran 125 mL dengan penutup ulir."],"kasurlab579.webp":["43955","Botol Mulut Lebar 15 mL 04-1015U","Satu botol amber berkapasitas 15 mL dengan tutup ulir."],"kasurlab580.webp":["44257","Vial Kriogenik Standar 2.0 mL 88-3211","Satu vial bening bertutup merah dengan kapasitas nominal 2.0 mL."],"kasurlab581.webp":["44237","Tabung Mikro Berdiri 1.5 mL 81-0154","Satu tabung mikro bening dengan alas yang dapat berdiri."],"kasurlab582.webp":["43959","Botol Mulut Lebar 60 mL 04-1060U","Satu botol amber berkapasitas 60 mL dengan tutup ulir."],"kasurlab583.webp":["43957","Botol Mulut Lebar 30 mL 04-1030U","Satu botol amber berkapasitas 30 mL dengan tutup ulir."],"kasurlab584.webp":["44320","Vial Kriogenik Kode Samping 0.5 mL 88-6055","Satu vial bening bertutup ungu dengan kapasitas nominal 0.5 mL."],"kasurlab585.webp":["44319","Vial Kriogenik Kode Samping 0.5 mL 88-6053","Satu vial bening bertutup biru dengan kapasitas nominal 0.5 mL."],"kasurlab586.webp":["44358","Vial Kriogenik Multikode 1.0 mL 88-9101","Satu vial bening bertutup merah dengan kapasitas nominal 1.0 mL."],"kasurlab587.webp":["44258","Vial Kriogenik Standar 2.0 mL 88-3212","Satu vial bening bertutup hijau dengan kapasitas nominal 2.0 mL."],"kasurlab588.webp":["44282","Vial SBS Ulir Luar 1.0 mL 88-5101-F","Satu vial bening bertutup biru langit dengan kapasitas nominal 1.0 mL."],"kasurlab589.webp":["44238","Tabung Mikro Berdiri 1.5 mL 81-0155","Satu tabung mikro cokelat dengan alas yang dapat berdiri."],"kasurlab590.webp":["44010","Botol Mulut Sempit 4 mL 04-N1004U","Satu botol amber berkapasitas 4 mL dengan tutup ulir."],"kasurlab591.webp":["44582","Tabung Ulir Berdasar Rata CG249-1X100NO","Satu tabung bening dengan dasar rata dan tutup ulir."],"kasurlab592.webp":["44357","Vial Kriogenik Multikode 1.0 mL 88-9100","Satu vial bening bertutup putih dengan kapasitas nominal 1.0 mL."],"kasurlab593.webp":["44321","Vial Kriogenik Kode Samping 0.5 mL 88-6057","Satu vial bening bertutup bening dengan kapasitas nominal 0.5 mL."],"kasurlab594.webp":["44075","Cawan Kultur 150 mm 07-3150SNT","Satu cawan bundar bening dengan tutup rata dan tepi rendah."],"kasurlab595.webp":["44260","Vial Kriogenik Standar 2.0 mL 88-3214","Satu vial bening bertutup kuning dengan kapasitas nominal 2.0 mL."],"kasurlab596.webp":["44073","Cawan Kultur 150 mm 07-3150","Satu cawan bundar bening dengan tutup rata dan tepi rendah."],"kasurlab597.webp":["44014","Botol Mulut Sempit 60 mL 04-N1060U","Satu botol amber berkapasitas 60 mL dengan tutup ulir."],"kasurlab598.webp":["44259","Vial Kriogenik Standar 2.0 mL 88-3213","Satu vial bening bertutup biru dengan kapasitas nominal 2.0 mL."],"kasurlab599.webp":["44322","Vial Kriogenik Kode Samping 1.0 mL 88-6100","Satu vial bening bertutup putih dengan kapasitas nominal 1.0 mL."],"kasurlab600.webp":["44011","Botol Mulut Sempit 8 mL 04-N1008U","Satu botol amber berkapasitas 8 mL dengan tutup ulir."],"kasurlab601.webp":["44360","Vial Kriogenik Multikode 1.0 mL 88-9103","Satu vial bening bertutup biru dengan kapasitas nominal 1.0 mL."],"kasurlab602.webp":["44359","Vial Kriogenik Multikode 1.0 mL 88-9102","Satu vial bening bertutup hijau dengan kapasitas nominal 1.0 mL."],"kasurlab603.webp":["43963","Botol Mulut Lebar 125 mL 04-1125U","Satu botol amber berkapasitas 125 mL dengan tutup ulir."],"kasurlab604.webp":["44239","Tabung Mikro Berdiri 2.0 mL 81-0204","Satu tabung mikro bening dengan alas yang dapat berdiri."],"kasurlab605.webp":["44261","Vial Kriogenik Standar 2.0 mL 88-3215","Satu vial bening bertutup ungu dengan kapasitas nominal 2.0 mL."],"kasurlab606.webp":["44236","Tabung Mikro Berdiri 0.5 mL 81-0056","Satu tabung mikro bening dengan alas yang dapat berdiri."],"kasurlab607.webp":["44052","Labu Erlenmeyer 3 L 07-1330","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 3 L."],"kasurlab608.webp":["44213","Labu Erlenmeyer 500 mL 66-3500","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 500 mL."],"kasurlab609.webp":["44281","Vial SBS Ulir Luar 0.75 mL 88-5085","Satu vial bening bertutup ungu lavender dengan kapasitas nominal 0.75 mL."],"kasurlab610.webp":["44441","Kursi Poliuretan Dudukan Miring BLG-LAB006","Kursi poliuretan dengan dudukan miring ringan serta cincin krom."],"kasurlab611.webp":["44444","Bangku Pelana Poliuretan Biru BLG-LAB009","Bangku pelana biru dengan kaki beroda dan pijakan krom."],"kasurlab612.webp":["44446","Kursi Vinil Meja Sandaran Sedang BLG-MED007","Kursi hitam dengan sandaran sedang dan kaki krom beroda."],"kasurlab613.webp":["44935","Tutup Tabung Putih 15 mm PW019-100NO","Satu tutup bulat dari plastik berwarna putih."],"kasurlab614.webp":["44937","Tutup Tabung Biru 15 mm PW020-100NO","Satu tutup bulat dari plastik berwarna biru."],"kasurlab615.webp":["44939","Tutup Tabung Merah 15 mm PW021-100NO","Satu tutup bulat dari plastik berwarna merah."],"kasurlab616.webp":["44941","Tutup Tabung Kuning 18 mm PW022-100NO","Satu tutup bulat dari plastik berwarna kuning."],"kasurlab617.webp":["44947","Tutup Tabung Merah 18 mm PW025-100NO","Satu tutup bulat dari plastik berwarna merah."],"kasurlab618.webp":["44949","Tutup Tabung Kuning 25 mm PW026-100NO","Satu tutup bulat dari plastik berwarna kuning."],"kasurlab619.webp":["44953","Tutup Tabung Biru 25 mm PW028-100NO","Satu tutup bulat dari plastik berwarna biru."],"kasurlab620.webp":["44955","Tutup Tabung Merah 25 mm PW029-100NO","Satu tutup bulat dari plastik berwarna merah."],"kasurlab621.webp":["44957","Tutup Tabung Kuning 38 mm PW030-100NO","Satu tutup bulat dari plastik berwarna kuning."],"kasurlab622.webp":["44959","Tutup Tabung Putih 38 mm PW031-100NO","Satu tutup bulat dari plastik berwarna putih."],"kasurlab623.webp":["44961","Tutup Tabung Biru 38 mm PW032-100NO","Satu tutup bulat dari plastik berwarna biru."],"kasurlab624.webp":["44963","Tutup Tabung Merah 38 mm PW033-100NO","Satu tutup bulat dari plastik berwarna merah."],"kasurlab625.webp":["44965","Tutup Tabung Kuning 12 mm PW034-100NO","Satu tutup bulat dari plastik berwarna kuning."],"kasurlab626.webp":["44967","Tutup Tabung Putih 12 mm PW035-100NO","Satu tutup bulat dari plastik berwarna putih."],"kasurlab627.webp":["44969","Tutup Tabung Biru 12 mm PW036-100NO","Satu tutup bulat dari plastik berwarna biru."],"kasurlab628.webp":["44323","Vial Kriogenik Kode Samping 1.0 mL 88-6101","Satu vial bening bertutup merah dengan kapasitas nominal 1.0 mL."],"kasurlab629.webp":["44262","Vial Kriogenik Standar 2.0 mL 88-3217","Satu vial bening bertutup bening dengan kapasitas nominal 2.0 mL."],"kasurlab630.webp":["43961","Botol Mulut Lebar 1000 mL 04-1100U","Satu botol amber berkapasitas 1000 mL dengan tutup ulir."],"kasurlab631.webp":["44012","Botol Mulut Sempit 15 mL 04-N1015U","Satu botol amber berkapasitas 15 mL dengan tutup ulir."],"kasurlab632.webp":["44361","Vial Kriogenik Multikode 1.0 mL 88-9104","Satu vial bening bertutup kuning dengan kapasitas nominal 1.0 mL."],"kasurlab633.webp":["44285","Vial SBS Ulir Luar 1.0 mL 88-5102-R","Satu vial bening bertutup hijau limau dengan kapasitas nominal 1.0 mL."],"kasurlab634.webp":["44284","Vial SBS Ulir Luar 1.0 mL 88-5102-F","Satu vial bening bertutup hijau limau dengan kapasitas nominal 1.0 mL."],"kasurlab635.webp":["44054","Labu Erlenmeyer 5 L 07-1550","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 5 L."],"kasurlab636.webp":["44053","Labu Erlenmeyer 500 mL 07-1500","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 500 mL."],"kasurlab637.webp":["44240","Tabung Mikro Berdiri 2.0 mL 81-0205","Satu tabung mikro cokelat dengan alas yang dapat berdiri."],"kasurlab638.webp":["44283","Vial SBS Ulir Luar 1.0 mL 88-5101-R","Satu vial bening bertutup biru langit dengan kapasitas nominal 1.0 mL."],"kasurlab639.webp":["44074","Cawan Kultur 150 mm 07-3150S","Satu cawan bundar bening dengan tutup rata dan tepi rendah."],"kasurlab640.webp":["44696","Saluran Tanam Gulung HGTR002-50M","Satu gulung pelapis dengan tepi tipis yang tampak."],"kasurlab641.webp":["44808","Paket Baterai Isi Ulang LA663D-1NO","Satu unit baterai berbungkus dengan konektor pendek."],"kasurlab642.webp":["44908","Celemek Pelindung LA994-1X10NO","Satu celemek plastik tipis dengan tali yang tampak."],"kasurlab643.webp":["44909","Celemek Pelindung LA995-1X10NO","Satu celemek plastik tipis dengan tali yang tampak."],"kasurlab644.webp":["44975","Kantong Polos Kuning PW038Y-1000NO","Satu kantong plastik kuning yang terlipat rapi."],"kasurlab645.webp":["44999","Kantong Polos Kuning PW056Y-250NO","Satu kantong plastik kuning yang terlipat rapi."],"kasurlab646.webp":["45001","Kantong Polos Bening PW057-1000NO","Satu kantong plastik bening yang terlipat rapi."],"kasurlab647.webp":["45096","Kantong Sampel Bening PW1380-25X10NO","Satu kantong bening berbentuk persegi panjang yang terbentang rata."],"kasurlab648.webp":["44933","Tutup Tabung Kuning 15 mm PW018-100NO","Satu tutup bulat dari plastik berwarna kuning."],"kasurlab649.webp":["44971","Tutup Tabung Merah 12 mm PW037-100NO","Satu tutup bulat dari plastik berwarna merah."],"kasurlab650.webp":["45138","Botol PET 125 mL TCP269-96NO","Botol PET bening berukuran 125 mL dengan penutup bersih."],"kasurlab651.webp":["45139","Botol PET 250 mL TCP270-96NO","Botol PET bening dengan bentuk proporsional untuk 250 mL."],"kasurlab652.webp":["45140","Botol PET 500 mL TCP271-48NO","Botol PET bening dengan penutup yang terpasang pada badan 500 mL."],"kasurlab653.webp":["45147","Botol PETG 30 mL TCP318-30ML-96NO","Botol PETG bening berukuran 30 mL dengan badan kecil."],"kasurlab654.webp":["45093","Kantong Sampel Bening PW1369-20X25NO","Satu kantong bening berbentuk persegi panjang yang terbentang rata."],"kasurlab655.webp":["45097","Kantong Sampel Bening PW1406-25X10NO","Satu kantong bening berbentuk persegi panjang yang terbentang rata."],"kasurlab656.webp":["44631","Kaca Objek 8 Cekungan GW095-1PK","Satu kaca objek bening dengan deretan cekungan bundar yang dangkal."],"kasurlab657.webp":["44632","Kaca Objek 10 Cekungan GW096-1PK","Satu kaca objek bening dengan deretan cekungan bundar yang dangkal."],"kasurlab658.webp":["44708","Film Penyegel Gulung LA018-1NO","Satu gulung penyegel polos dengan lingkar dalam yang terlihat."],"kasurlab659.webp":["44740","Wadah Drum Baja LA1084-1NO","Satu wadah baja berbentuk silinder dengan tutup di bagian atas."],"kasurlab660.webp":["44778","Mikropipet Saluran Tunggal LA600-1NO","Satu mikropipet dengan tombol tekan dan ujung ramping."],"kasurlab661.webp":["44995","Kantong Polos Bening PW055-250NO","Satu kantong plastik bening yang terlipat rapi."],"kasurlab662.webp":["44997","Kantong Polos Bening PW056-250NO","Satu kantong plastik bening yang terlipat rapi."],"kasurlab663.webp":["45146","Botol PETG 250 mL TCP318-250ML-48NO","Botol PETG bening berkapasitas 250 mL dengan penutup polos."],"kasurlab664.webp":["45149","Botol PETG 60 mL TCP318-60ML-96NO","Botol PETG kosong berukuran 60 mL dengan tutup ulir."],"kasurlab665.webp":["44626","Kaca Penutup Haemocytometer GW088-1X10NO","Satu kaca penutup bening berbentuk persegi panjang."],"kasurlab666.webp":["44630","Kaca Objek 6 Cekungan GW094-1PK","Satu kaca objek bening dengan deretan cekungan bundar yang dangkal."],"kasurlab667.webp":["44777","Mikropipet Saluran Tunggal LA599-1NO","Satu mikropipet dengan tombol tekan dan ujung ramping."],"kasurlab668.webp":["44978","Kantong Polos Bening PW040-1000NO","Satu kantong plastik bening yang terlipat rapi."],"kasurlab669.webp":["44984","Wadah Sampel Kosong PW045S-50X10NO","Satu wadah sampel bening dengan tutup ulir yang terpasang."],"kasurlab670.webp":["44985","Wadah Sampel Kosong PW045T-10X10NO","Satu wadah sampel bening dengan tutup ulir yang terpasang."],"kasurlab671.webp":["44987","Wadah Sampel Kosong PW047-1X100NO","Satu wadah sampel bening dengan tutup ulir yang terpasang."],"kasurlab672.webp":["44989","Kantong Polos Bening PW048-1000NO","Satu kantong plastik bening yang terlipat rapi."],"kasurlab673.webp":["45089","Kantong Sampel Bening PW1348-1X100NO","Satu kantong bening berbentuk persegi panjang yang terbentang rata."],"kasurlab674.webp":["45091","Kantong Sampel Bening PW1357-1X100NO","Satu kantong bening berbentuk persegi panjang yang terbentang rata."],"kasurlab675.webp":["45110","Kantong Sampel Bening PW154-1X100NO","Satu kantong bening berbentuk persegi panjang yang terbentang rata."],"kasurlab676.webp":["45013","Stoples Bulat Phyta PW1125-25NO","Stoples bening berbadan bulat dengan penutup polos."],"kasurlab677.webp":["45145","Botol PETG 125 mL TCP318-125ML-48NO","Botol PETG bening berkapasitas 125 mL dengan penutup polos."],"kasurlab678.webp":["44562","Kaca Objek Tepi Potong BG004-10X50NO","Satu kaca objek bening berbentuk persegi panjang dengan tepi lurus."],"kasurlab679.webp":["44596","Kotak Beku Karton CG288-1X10NO","Satu kotak karton persegi dengan tutup yang terpasang."],"kasurlab680.webp":["44621","Wadah Dispenser Lap CO253-50NO","Satu wadah lap dengan tutup dispenser di bagian atas."],"kasurlab681.webp":["44779","Mikropipet Saluran Tunggal LA604-1NO","Satu mikropipet dengan tombol tekan dan ujung ramping."],"kasurlab682.webp":["44780","Mikropipet Saluran Tunggal LA606-1NO","Satu mikropipet dengan tombol tekan dan ujung ramping."],"kasurlab683.webp":["44934","Tutup Tabung Kuning 15 mm PW018-500NO","Satu tutup bulat dari plastik berwarna kuning."],"kasurlab684.webp":["44938","Tutup Tabung Biru 15 mm PW020-500NO","Satu tutup bulat dari plastik berwarna biru."],"kasurlab685.webp":["44940","Tutup Tabung Merah 15 mm PW021-500NO","Satu tutup bulat dari plastik berwarna merah."],"kasurlab686.webp":["44945","Tutup Tabung Biru 18 mm PW024-100NO","Satu tutup bulat dari plastik berwarna biru."],"kasurlab687.webp":["44951","Tutup Tabung Putih 25 mm PW027-100NO","Satu tutup bulat dari plastik berwarna putih."],"kasurlab688.webp":["45144","Botol PETG 1 L TCP318-1000ML-12NO","Botol PETG bening dengan badan berkapasitas satu liter."],"kasurlab689.webp":["44290","Vial SBS Ulir Luar 1.4 mL 88-5141","Satu vial bening bertutup biru langit dengan kapasitas nominal 1.4 mL."],"kasurlab690.webp":["43977","Botol Mulut Lebar 1000 mL 04-2100U","Satu botol translusen berkapasitas 1000 mL dengan tutup ulir."],"kasurlab691.webp":["43973","Botol Mulut Lebar 30 mL 04-2030U","Satu botol translusen berkapasitas 30 mL dengan tutup ulir."],"kasurlab692.webp":["44365","Vial Kriogenik Multikode 1.5 mL 88-9151","Satu vial bening bertutup merah dengan kapasitas nominal 1.5 mL."],"kasurlab693.webp":["44266","Vial Kriogenik Standar 5.0 mL 88-3503","Satu vial bening bertutup biru dengan kapasitas nominal 5.0 mL."],"kasurlab694.webp":["44061","Labu Erlenmeyer 500 mL 07-2500","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 500 mL."],"kasurlab695.webp":["44015","Botol Mulut Sempit 1000 mL 04-N1100U","Satu botol amber berkapasitas 1000 mL dengan tutup ulir."],"kasurlab696.webp":["43965","Botol Mulut Lebar 250 mL 04-1250U","Satu botol amber berkapasitas 250 mL dengan tutup ulir."],"kasurlab697.webp":["44292","Vial SBS Ulir Luar 1.4 mL 88-5143","Satu vial bening bertutup biru kobalt dengan kapasitas nominal 1.4 mL."],"kasurlab698.webp":["44324","Vial Kriogenik Kode Samping 1.0 mL 88-6102","Satu vial bening bertutup hijau dengan kapasitas nominal 1.0 mL."],"kasurlab699.webp":["44287","Vial SBS Ulir Luar 1.0 mL 88-5103-R","Satu vial bening bertutup biru kobalt dengan kapasitas nominal 1.0 mL."],"kasurlab700.webp":["44263","Vial Kriogenik Standar 5.0 mL 88-3500","Satu vial bening bertutup putih dengan kapasitas nominal 5.0 mL."],"kasurlab701.webp":["44363","Vial Kriogenik Multikode 1.0 mL 88-9107","Satu vial bening bertutup bening dengan kapasitas nominal 1.0 mL."],"kasurlab702.webp":["44056","Labu Erlenmeyer 1 L 07-2110","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 1 L."],"kasurlab703.webp":["44020","Botol Mulut Sempit 8 mL 04-N2008U","Satu botol translusen berkapasitas 8 mL dengan tutup ulir."],"kasurlab704.webp":["44286","Vial SBS Ulir Luar 1.0 mL 88-5103-F","Satu vial bening bertutup biru kobalt dengan kapasitas nominal 1.0 mL."],"kasurlab705.webp":["43967","Botol Mulut Lebar 500 mL 04-1500U","Satu botol amber berkapasitas 500 mL dengan tutup ulir."],"kasurlab706.webp":["44057","Labu Erlenmeyer 125 mL 07-2125","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 125 mL."],"kasurlab707.webp":["44366","Vial Kriogenik Multikode 1.5 mL 88-9152","Satu vial bening bertutup hijau dengan kapasitas nominal 1.5 mL."],"kasurlab708.webp":["44017","Botol Mulut Sempit 250 mL 04-N1250U","Satu botol amber berkapasitas 250 mL dengan tutup ulir."],"kasurlab709.webp":["44288","Vial SBS Ulir Luar 1.0 mL 88-5105-F","Satu vial bening bertutup ungu lavender dengan kapasitas nominal 1.0 mL."],"kasurlab710.webp":["43975","Botol Mulut Lebar 60 mL 04-2060U","Satu botol translusen berkapasitas 60 mL dengan tutup ulir."],"kasurlab711.webp":["44362","Vial Kriogenik Multikode 1.0 mL 88-9105","Satu vial bening bertutup ungu dengan kapasitas nominal 1.0 mL."],"kasurlab712.webp":["44291","Vial SBS Ulir Luar 1.4 mL 88-5142","Satu vial bening bertutup hijau limau dengan kapasitas nominal 1.4 mL."],"kasurlab713.webp":["44325","Vial Kriogenik Kode Samping 1.0 mL 88-6103","Satu vial bening bertutup biru dengan kapasitas nominal 1.0 mL."],"kasurlab714.webp":["43969","Botol Mulut Lebar 8 mL 04-2008U","Satu botol translusen berkapasitas 8 mL dengan tutup ulir."],"kasurlab715.webp":["44327","Vial Kriogenik Kode Samping 1.0 mL 88-6107","Satu vial bening bertutup bening dengan kapasitas nominal 1.0 mL."],"kasurlab716.webp":["44019","Botol Mulut Sempit 4 mL 04-N2004U","Satu botol translusen berkapasitas 4 mL dengan tutup ulir."],"kasurlab717.webp":["44367","Vial Kriogenik Multikode 1.5 mL 88-9153","Satu vial bening bertutup biru dengan kapasitas nominal 1.5 mL."],"kasurlab718.webp":["44364","Vial Kriogenik Multikode 1.5 mL 88-9150","Satu vial bening bertutup putih dengan kapasitas nominal 1.5 mL."],"kasurlab719.webp":["44016","Botol Mulut Sempit 125 mL 04-N1125U","Satu botol amber berkapasitas 125 mL dengan tutup ulir."],"kasurlab720.webp":["44059","Labu Erlenmeyer 250 mL 07-2250","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 250 mL."],"kasurlab721.webp":["44264","Vial Kriogenik Standar 5.0 mL 88-3501","Satu vial bening bertutup merah dengan kapasitas nominal 5.0 mL."],"kasurlab722.webp":["44267","Vial Kriogenik Standar 5.0 mL 88-3504","Satu vial bening bertutup kuning dengan kapasitas nominal 5.0 mL."],"kasurlab723.webp":["44289","Vial SBS Ulir Luar 1.0 mL 88-5105-R","Satu vial bening bertutup ungu lavender dengan kapasitas nominal 1.0 mL."],"kasurlab724.webp":["44328","Vial Kriogenik Kode Samping 1.5 mL 88-6150","Satu vial bening bertutup putih dengan kapasitas nominal 1.5 mL."],"kasurlab725.webp":["44326","Vial Kriogenik Kode Samping 1.0 mL 88-6104","Satu vial bening bertutup kuning dengan kapasitas nominal 1.0 mL."],"kasurlab726.webp":["44018","Botol Mulut Sempit 500 mL 04-N1500U","Satu botol amber berkapasitas 500 mL dengan tutup ulir."],"kasurlab727.webp":["43971","Botol Mulut Lebar 15 mL 04-2015U","Satu botol translusen berkapasitas 15 mL dengan tutup ulir."],"kasurlab728.webp":["44265","Vial Kriogenik Standar 5.0 mL 88-3502","Satu vial bening bertutup hijau dengan kapasitas nominal 5.0 mL."],"kasurlab729.webp":["44329","Vial Kriogenik Kode Samping 1.5 mL 88-6151","Satu vial bening bertutup merah dengan kapasitas nominal 1.5 mL."],"kasurlab730.webp":["44719","Pengisi Daya Baterai LA066-1NO","Satu pengisi daya berbodi kotak dengan dudukan baterai terbuka."],"kasurlab731.webp":["44936","Tutup Tabung Putih 15 mm PW019-500NO","Satu tutup bulat dari plastik berwarna putih."],"kasurlab732.webp":["44943","Tutup Tabung Putih 18 mm PW023-100NO","Satu tutup bulat dari plastik berwarna putih."],"kasurlab733.webp":["45148","Botol PETG 500 mL TCP318-500ML-24NO","Botol PETG bening berukuran 500 mL dengan satu tutup."],"kasurlab734.webp":["45150","Botol Polipropilena Bening TCP328-50NO","Botol polipropilena kosong dengan badan bening dan penutup polos."],"kasurlab735.webp":["44800","Paket Baterai Isi Ulang LA637C-1NO","Satu unit baterai berbungkus dengan konektor pendek."],"kasurlab736.webp":["44841","Rak Pembawa Cawan LA860A-1NO","Satu rak pembawa cawan logam dengan susunan penyangga terbuka."],"kasurlab737.webp":["44857","Rak Pembawa Cawan LA896-1NO","Satu rak pembawa cawan logam dengan susunan penyangga terbuka."],"kasurlab738.webp":["44911","Rak Pembawa Cawan LE001D-1NO","Satu rak pembawa cawan logam dengan susunan penyangga terbuka."],"kasurlab739.webp":["44931","Wadah Sampel Kosong PW016T-1X100NO","Satu wadah sampel bening dengan tutup ulir yang terpasang."],"kasurlab740.webp":["45023","Tabung Ulir dengan Cincin Segel PW1152-1X1000NO","Satu tabung bening dengan tutup dan sambungan ulir."],"kasurlab741.webp":["44918","Baki Kisi PhytaGrid PPW006-6No","Baki persegi panjang dengan bidang dasar berkisi."],"kasurlab742.webp":["45017","Stoples Persegi Phyta PW1138-25NO","Stoples bening berbadan persegi dengan penutup polos."],"kasurlab743.webp":["45137","Baki Pelat Laboratorium TCP066-50x1NO","Baki datar berbentuk persegi panjang dengan tepi yang terangkat."],"kasurlab744.webp":["44438","Kursi Poliuretan Newport Hitam BLG-IND010","Kursi hitam setinggi bangku sedang dengan pijakan krom dan roda."],"kasurlab745.webp":["44436","Kursi Poliuretan Newport Tinggi BLG-IND007","Kursi industri dengan tiang tinggi, pijakan krom, dan kaki beroda."],"kasurlab746.webp":["44429","Kursi Vinil Ruang Bersih Sedang BLG-COE008","Kursi vinil dengan dudukan sedang, pijakan krom, dan roda."],"kasurlab747.webp":["44425","Kursi Vinil ESD Tinggi Hitam BLG-COE003","Kursi vinil hitam dengan kaki beroda dan pijakan kaki berbentuk cincin."],"kasurlab748.webp":["44433","Kursi Poliuretan Erie Tinggi BLG-IND004","Kursi poliuretan hitam dengan pijakan kaki krom dan roda."],"kasurlab749.webp":["44437","Kursi Poliuretan Newport Biru BLG-IND009","Kursi biru dengan pijakan kaki krom dan kaki beroda."],"kasurlab750.webp":["44784","Mikropipet Saluran Tunggal LA612-1NO","Satu mikropipet dengan tombol tekan dan ujung ramping."],"kasurlab751.webp":["44929","Wadah Sampel Kosong PW016S-10X10NO","Satu wadah sampel bening dengan tutup ulir yang terpasang."],"kasurlab752.webp":["45039","Wadah Sampel Kosong PW1179-1X100NO","Satu wadah sampel bening dengan tutup ulir yang terpasang."],"kasurlab753.webp":["44942","Tutup Tabung Kuning 18 mm PW022-500NO","Satu tutup bulat dari plastik berwarna kuning."],"kasurlab754.webp":["44944","Tutup Tabung Putih 18 mm PW023-500NO","Satu tutup bulat dari plastik berwarna putih."],"kasurlab755.webp":["44946","Tutup Tabung Biru 18 mm PW024-500NO","Satu tutup bulat dari plastik berwarna biru."],"kasurlab756.webp":["44964","Tutup Tabung Merah 38 mm PW033-500NO","Satu tutup bulat dari plastik berwarna merah."],"kasurlab757.webp":["44966","Tutup Tabung Kuning 12 mm PW034-500NO","Satu tutup bulat dari plastik berwarna kuning."],"kasurlab758.webp":["44968","Tutup Tabung Putih 12 mm PW035-500NO","Satu tutup bulat dari plastik berwarna putih."],"kasurlab759.webp":["44970","Tutup Tabung Biru 12 mm PW036-500NO","Satu tutup bulat dari plastik berwarna biru."],"kasurlab760.webp":["44745","Wadah Sampel Stoocol LA1095-1X6NO","Wadah sampel kosong dengan penutup polos yang terpasang."],"kasurlab761.webp":["44071","Labu Erlenmeyer 1 L 07-3110","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 1 L."],"kasurlab762.webp":["44021","Botol Mulut Sempit 15 mL 04-N2015U","Satu botol translusen berkapasitas 15 mL dengan tutup ulir."],"kasurlab763.webp":["43979","Botol Mulut Lebar 125 mL 04-2125U","Satu botol translusen berkapasitas 125 mL dengan tutup ulir."],"kasurlab764.webp":["44022","Botol Mulut Sempit 30 mL 04-N2030U","Satu botol translusen berkapasitas 30 mL dengan tutup ulir."],"kasurlab765.webp":["44330","Vial Kriogenik Kode Samping 1.5 mL 88-6152","Satu vial bening bertutup hijau dengan kapasitas nominal 1.5 mL."],"kasurlab766.webp":["44072","Labu Erlenmeyer 125 mL 07-3125","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 125 mL."],"kasurlab767.webp":["44699","Modul Pot Tanam Vertikal HGVS001-10NO","Satu modul pot susun dengan beberapa lekuk yang menyatu."],"kasurlab768.webp":["44730","Mal Sampel Persegi LA1051-1X100NO","Satu lembar tipis dengan bukaan persegi di bagian tengah."],"kasurlab769.webp":["44783","Mikropipet Saluran Tunggal LA611-1NO","Satu mikropipet dengan tombol tekan dan ujung ramping."],"kasurlab770.webp":["44787","Mikropipet Saluran Tunggal LA615-1NO","Satu mikropipet dengan tombol tekan dan ujung ramping."],"kasurlab771.webp":["44834","Rak Pembawa Cawan LA774-1NO","Satu rak pembawa cawan logam dengan susunan penyangga terbuka."],"kasurlab772.webp":["44948","Tutup Tabung Merah 18 mm PW025-500NO","Satu tutup bulat dari plastik berwarna merah."],"kasurlab773.webp":["44972","Tutup Tabung Merah 12 mm PW037-500NO","Satu tutup bulat dari plastik berwarna merah."],"kasurlab774.webp":["44742","Wadah Serbaguna Salivol LA1092-1X5NO","Wadah kosong yang tertutup dengan penutup polos."],"kasurlab775.webp":["44744","Wadah Pengangkut Sampel Tracol LA1094-1X6NO","Wadah pengangkut kosong dengan badan bening dan penutup rapat."],"kasurlab776.webp":["43983","Botol Mulut Lebar 500 mL 04-2500U","Satu botol translusen berkapasitas 500 mL dengan tutup ulir."],"kasurlab777.webp":["44269","Vial Kriogenik Standar 5.0 mL 88-3507","Satu vial bening bertutup bening dengan kapasitas nominal 5.0 mL."],"kasurlab778.webp":["44331","Vial Kriogenik Kode Samping 1.5 mL 88-6153","Satu vial bening bertutup biru dengan kapasitas nominal 1.5 mL."],"kasurlab779.webp":["44368","Vial Kriogenik Multikode 1.5 mL 88-9154","Satu vial bening bertutup kuning dengan kapasitas nominal 1.5 mL."],"kasurlab780.webp":["44369","Vial Kriogenik Multikode 1.5 mL 88-9155","Satu vial bening bertutup ungu dengan kapasitas nominal 1.5 mL."],"kasurlab781.webp":["44333","Vial Kriogenik Kode Samping 2.0 mL 88-6200","Satu vial bening bertutup putih dengan kapasitas nominal 2.0 mL."],"kasurlab782.webp":["44371","Vial Kriogenik Multikode 2.0 mL 88-9200","Satu vial bening bertutup putih dengan kapasitas nominal 2.0 mL."],"kasurlab783.webp":["44024","Botol Mulut Sempit 1000 mL 04-N2100U","Satu botol translusen berkapasitas 1000 mL dengan tutup ulir."],"kasurlab784.webp":["44077","Labu Erlenmeyer 250 mL 07-3250","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 250 mL."],"kasurlab785.webp":["44297","Vial SBS Ulir Luar 2.0 mL 88-5202-R","Satu vial bening bertutup hijau limau dengan kapasitas nominal 2.0 mL."],"kasurlab786.webp":["44076","Labu Erlenmeyer 2 L 07-3220","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 2 L."],"kasurlab787.webp":["43985","Botol Mulut Lebar 8 mL 04-3008U","Satu botol cokelat berkapasitas 8 mL dengan tutup ulir."],"kasurlab788.webp":["44025","Botol Mulut Sempit 125 mL 04-N2125U","Satu botol translusen berkapasitas 125 mL dengan tutup ulir."],"kasurlab789.webp":["44296","Vial SBS Ulir Luar 2.0 mL 88-5202-F","Satu vial bening bertutup hijau limau dengan kapasitas nominal 2.0 mL."],"kasurlab790.webp":["44592","Tabung Sentrifus CG277-1X100NO","Satu tabung bening bertutup dengan badan yang meruncing."],"kasurlab791.webp":["44792","Unit Pemurni Udara LA636-1NO","Satu unit berbentuk kotak dengan kisi udara di bagian depan."],"kasurlab792.webp":["44927","Cawan Petri Bening PW008-1X100NO","Satu cawan bening berbentuk bulat dengan tutup yang terpasang."],"kasurlab793.webp":["45027","Tabung Uji Bening PW1162-1X100NO","Satu tabung uji bening dengan badan panjang berbentuk silinder."],"kasurlab794.webp":["45058","Tabung Sentrifus 50 mL PW1264-5X10NO","Satu tabung bening bertutup dengan badan yang meruncing."],"kasurlab795.webp":["44950","Tutup Tabung Kuning 25 mm PW026-500NO","Satu tutup bulat dari plastik berwarna kuning."],"kasurlab796.webp":["44952","Tutup Tabung Putih 25 mm PW027-500NO","Satu tutup bulat dari plastik berwarna putih."],"kasurlab797.webp":["44915","Lembar Kertas Blot MBF001-25NO","Satu lembar kertas putih polos berbentuk persegi panjang."],"kasurlab798.webp":["45128","Sumbat Silikon SF193-10NO","Sumbat silikon bentuk tirus dengan permukaan halus."],"kasurlab799.webp":["45132","Pinset Sekali Pakai SF237-1X100NO","Pinset tunggal dengan dua lengan yang bertemu pada ujung."],"kasurlab800.webp":["44334","Vial Kriogenik Kode Samping 2.0 mL 88-6201","Satu vial bening bertutup merah dengan kapasitas nominal 2.0 mL."],"kasurlab801.webp":["44078","Labu Erlenmeyer 500 mL 07-3500","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 500 mL."],"kasurlab802.webp":["43989","Botol Mulut Lebar 30 mL 04-3030U","Satu botol cokelat berkapasitas 30 mL dengan tutup ulir."],"kasurlab803.webp":["44372","Vial Kriogenik Multikode 2.0 mL 88-9201","Satu vial bening bertutup merah dengan kapasitas nominal 2.0 mL."],"kasurlab804.webp":["43987","Botol Mulut Lebar 15 mL 04-3015U","Satu botol cokelat berkapasitas 15 mL dengan tutup ulir."],"kasurlab805.webp":["44026","Botol Mulut Sempit 250 mL 04-N2250U","Satu botol translusen berkapasitas 250 mL dengan tutup ulir."],"kasurlab806.webp":["44298","Vial SBS Ulir Luar 2.0 mL 88-5203-F","Satu vial bening bertutup biru kobalt dengan kapasitas nominal 2.0 mL."],"kasurlab807.webp":["44294","Vial SBS Ulir Luar 2.0 mL 88-5201-F","Satu vial bening bertutup biru langit dengan kapasitas nominal 2.0 mL."],"kasurlab808.webp":["44332","Vial Kriogenik Kode Samping 1.5 mL 88-6154","Satu vial bening bertutup kuning dengan kapasitas nominal 1.5 mL."],"kasurlab809.webp":["44335","Vial Kriogenik Kode Samping 2.0 mL 88-6202","Satu vial bening bertutup hijau dengan kapasitas nominal 2.0 mL."],"kasurlab810.webp":["44954","Tutup Tabung Biru 25 mm PW028-500NO","Satu tutup bulat dari plastik berwarna biru."],"kasurlab811.webp":["44956","Tutup Tabung Merah 25 mm PW029-500NO","Satu tutup bulat dari plastik berwarna merah."],"kasurlab812.webp":["44958","Tutup Tabung Kuning 38 mm PW030-500NO","Satu tutup bulat dari plastik berwarna kuning."],"kasurlab813.webp":["44706","Film Penyegel Gulung LA017-1NO","Satu gulung penyegel polos dengan lingkar dalam yang terlihat."],"kasurlab814.webp":["44741","Rak Pembawa Cawan LA1085-1NO","Satu rak pembawa cawan logam dengan susunan penyangga terbuka."],"kasurlab815.webp":["44726","Kapas Penyerap LA1018-5NO","Gulungan kapas putih penyerap dengan lapisan serat lembut."],"kasurlab816.webp":["44487","Labu Kultur 25 cm² Tutup Filter BG250074","Labu pipih bening 25 cm² dengan tutup filter tertutup."],"kasurlab817.webp":["44268","Vial Kriogenik Standar 5.0 mL 88-3505","Satu vial bening bertutup ungu dengan kapasitas nominal 5.0 mL."],"kasurlab818.webp":["44293","Vial SBS Ulir Luar 1.4 mL 88-5145","Satu vial bening bertutup ungu lavender dengan kapasitas nominal 1.4 mL."],"kasurlab819.webp":["43981","Botol Mulut Lebar 250 mL 04-2250U","Satu botol translusen berkapasitas 250 mL dengan tutup ulir."],"kasurlab820.webp":["44373","Vial Kriogenik Multikode 2.0 mL 88-9202","Satu vial bening bertutup hijau dengan kapasitas nominal 2.0 mL."],"kasurlab821.webp":["44483","Ujung Pipet Putih 10 µL BG250038","Ujung pipet putih dengan badan tirus dan ujung halus."],"kasurlab822.webp":["44370","Vial Kriogenik Multikode 1.5 mL 88-9157","Satu vial bening bertutup bening dengan kapasitas nominal 1.5 mL."],"kasurlab823.webp":["44484","Ujung Pipet Kuning 200 µL BG250039","Ujung pipet kuning berukuran 200 µL dengan bentuk tirus."],"kasurlab824.webp":["44485","Ujung Pipet Biru 1.000 µL BG250040","Ujung pipet biru berukuran 1.000 µL dengan badan panjang."],"kasurlab825.webp":["44714","Gagang Penjepit Kawat LA039-1X24NO","Satu gagang ramping dengan ujung penjepit logam."],"kasurlab826.webp":["44724","Kapas Tidak Menyerap LA1017-1NO","Gulungan kapas putih yang utuh dengan permukaan lembut."],"kasurlab827.webp":["44295","Vial SBS Ulir Luar 2.0 mL 88-5201-R","Satu vial bening bertutup biru langit dengan kapasitas nominal 2.0 mL."],"kasurlab828.webp":["44491","Tabung Sentrifus 15 mL Tutup Datar BIO2500006","Satu tabung bening 15 mL dengan tutup berpermukaan datar."],"kasurlab829.webp":["44300","Vial SBS Ulir Luar 2.0 mL 88-5205-F","Satu vial bening bertutup ungu lavender dengan kapasitas nominal 2.0 mL."],"kasurlab830.webp":["44492","Tabung Sentrifus 50 mL Tutup Datar BIO2500008","Satu tabung bening 50 mL dengan tutup berpermukaan datar."],"kasurlab831.webp":["44337","Vial Kriogenik Kode Samping 2.0 mL 88-6205","Satu vial bening bertutup ungu dengan kapasitas nominal 2.0 mL."],"kasurlab832.webp":["44488","Tabung Sentrifus 15 mL Sumbat BIO2500002","Satu tabung bening 15 mL dengan tutup tipe sumbat."],"kasurlab833.webp":["43995","Botol Mulut Lebar 125 mL 04-3125U","Satu botol cokelat berkapasitas 125 mL dengan tutup ulir."],"kasurlab834.webp":["44588","Tabung Sentrifus CG271-1X100NO","Satu tabung bening bertutup dengan badan yang meruncing."],"kasurlab835.webp":["44717","Gagang Penjepit Kawat LA040-1X8NO","Satu gagang ramping dengan ujung penjepit logam."],"kasurlab836.webp":["44770","Kompres Dingin Kemasan LA521-10X450G","Satu kantong kompres pipih dengan tepian tertutup rapat."],"kasurlab837.webp":["44900","Pita Segel Gulung LA946-1X1NO","Satu gulung pita bening dengan bagian tengah berlubang."],"kasurlab838.webp":["44907","Kotak Ujung Pipet Kosong LA977-1X5NO","Satu kotak plastik yang tertutup dengan tutup yang terlihat jelas."],"kasurlab839.webp":["45105","Tabung Mikrosentrifus PW146-1X500NO","Satu tabung kecil bening dengan tutup dan ujung bawah yang meruncing."],"kasurlab840.webp":["45106","Tabung Mikrosentrifus PW147-1X500NO","Satu tabung kecil bening dengan tutup dan ujung bawah yang meruncing."],"kasurlab841.webp":["44962","Tutup Tabung Biru 38 mm PW032-500NO","Satu tutup bulat dari plastik berwarna biru."],"kasurlab842.webp":["44821","Pinset Baja Ujung Tumpul LA707-2NO","Pinset baja dengan ujung tumpul dan badan ramping."],"kasurlab843.webp":["45021","Botol Sampel Kosong 500 mL PW1150-1X100NO","Satu botol bening 500 mL dengan tutup ulir yang terpasang."],"kasurlab844.webp":["44641","Homogenizer Gerigi 20 mL GW120A-1NO","Satu alat kaca dengan batang yang memiliki ujung bergerigi."],"kasurlab845.webp":["44660","Homogenizer Kaca 100 mL GW188-1NO","Satu alat kaca dengan tabung dan batang berujung halus."],"kasurlab846.webp":["45141","Botol PET 1 L TCP272-12NO","Botol PET bening berkapasitas satu liter dengan penutup ulir."],"kasurlab847.webp":["44060","Labu Erlenmeyer 3 L 07-2330","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 3 L."],"kasurlab848.webp":["44058","Labu Erlenmeyer 2 L 07-2220","Satu labu bening berbadan kerucut dengan tutup ulir dan volume 2 L."],"kasurlab849.webp":["44447","Kursi Vinil Sterling Beroda BLG-MED009","Kursi vinil dengan dudukan miring, cincin kaki krom, dan roda."],"kasurlab850.webp":["44451","Kursi Jala Windova Lengan 3D BLG-OFF006","Kursi jala dengan dudukan gelap, sandaran tangan setel, dan roda."],"kasurlab851.webp":["44453","Kursi Jala Windrowe Sandaran Kepala BLG-OFF008","Kursi jala dengan sandaran kepala terpisah dan kaki beroda."],"kasurlab852.webp":["44030","Botol Mulut Sempit 15 mL 04-N3015U","Satu botol amber berkapasitas 15 mL dengan tutup ulir."],"kasurlab853.webp":["44376","Vial Kriogenik Multikode 2.0 mL 88-9205","Satu vial bening bertutup ungu dengan kapasitas nominal 2.0 mL."],"kasurlab854.webp":["44023","Botol Mulut Sempit 60 mL 04-N2060U","Satu botol translusen berkapasitas 60 mL dengan tutup ulir."],"kasurlab855.webp":["44486","Kotak Kriogenik PP Bertutup BG250050","Kotak polipropilena dengan penutup utuh yang tertutup."],"kasurlab856.webp":["44029","Botol Mulut Sempit 8 mL 04-N3008U","Satu botol amber berkapasitas 8 mL dengan tutup ulir."],"kasurlab857.webp":["44031","Botol Mulut Sempit 30 mL 04-N3030U","Satu botol amber berkapasitas 30 mL dengan tutup ulir."],"kasurlab858.webp":["44027","Botol Mulut Sempit 500 mL 04-N2500U","Satu botol translusen berkapasitas 500 mL dengan tutup ulir."],"kasurlab859.webp":["44496","Tabung Mikro Ulir 0,5 mL PP BIO2500016","Tabung mikro PP pendek dengan tutup ulir dan alas tegak."],"kasurlab860.webp":["43993","Botol Mulut Lebar 1000 mL 04-3100U","Satu botol cokelat berkapasitas 1000 mL dengan tutup ulir."],"kasurlab861.webp":["44750","Baju Pelindung Ruang Bersih LA1103-1NO","Satu baju pelindung polos yang terlipat rapi."],"kasurlab862.webp":["44762","Pita Segel Gulung LA311-1NO","Satu gulung pita bening dengan bagian tengah berlubang."],"kasurlab863.webp":["44799","Pengendali Jarak Jauh LA637B-1NO","Satu pengendali dengan deretan tombol kecil."],"kasurlab864.webp":["45120","Tabung Mikrosentrifus PW276-1X500NO","Satu tabung kecil bening dengan tutup dan ujung bawah yang meruncing."],"kasurlab865.webp":["44960","Tutup Tabung Putih 38 mm PW031-500NO","Satu tutup bulat dari plastik berwarna putih."],"kasurlab866.webp":["44702","Tutup Tabung Baja Penjepit LA003-1X50NO","Tutup tabung tunggal dengan badan baja dan sisi penjepit."],"kasurlab867.webp":["44497","Tabung Mikro Ulir 2 mL PP BIO2500017","Tabung mikro PP dengan tutup ulir dan alas yang dapat berdiri."],"kasurlab868.webp":["44028","Botol Mulut Sempit 4 mL 04-N3004U","Satu botol amber berkapasitas 4 mL dengan tutup ulir."],"kasurlab869.webp":["44375","Vial Kriogenik Multikode 2.0 mL 88-9204","Satu vial bening bertutup kuning dengan kapasitas nominal 2.0 mL."],"kasurlab870.webp":["44299","Vial SBS Ulir Luar 2.0 mL 88-5203-R","Satu vial bening bertutup biru kobalt dengan kapasitas nominal 2.0 mL."],"kasurlab871.webp":["44339","Vial Kriogenik Kode Samping 2.0 mL 88-6210","Satu vial bening bertutup putih dengan kapasitas nominal 2.0 mL."],"kasurlab872.webp":["43991","Botol Mulut Lebar 60 mL 04-3060U","Satu botol cokelat berkapasitas 60 mL dengan tutup ulir."],"kasurlab873.webp":["44374","Vial Kriogenik Multikode 2.0 mL 88-9203","Satu vial bening bertutup biru dengan kapasitas nominal 2.0 mL."],"kasurlab874.webp":["44377","Vial Kriogenik Multikode 2.0 mL 88-9207","Satu vial bening bertutup bening dengan kapasitas nominal 2.0 mL."],"kasurlab875.webp":["44338","Vial Kriogenik Kode Samping 2.0 mL 88-6207","Satu vial bening bertutup bening dengan kapasitas nominal 2.0 mL."],"kasurlab876.webp":["44336","Vial Kriogenik Kode Samping 2.0 mL 88-6203","Satu vial bening bertutup biru dengan kapasitas nominal 2.0 mL."],"kasurlab877.webp":["44340","Vial Kriogenik Kode Samping 2.0 mL 88-6211","Satu vial bening bertutup merah dengan kapasitas nominal 2.0 mL."],"kasurlab878.webp":["44303","Vial SBS Ulir Luar 5.0 mL 88-5501-R","Satu vial bening bertutup biru langit dengan kapasitas nominal 5.0 mL."],"kasurlab879.webp":["44301","Vial SBS Ulir Luar 2.0 mL 88-5205-R","Satu vial bening bertutup ungu lavender dengan kapasitas nominal 2.0 mL."],"kasurlab880.webp":["44302","Vial SBS Ulir Luar 5.0 mL 88-5501-F","Satu vial bening bertutup biru langit dengan kapasitas nominal 5.0 mL."],"kasurlab881.webp":["43997","Botol Mulut Lebar 250 mL 04-3250U","Satu botol cokelat berkapasitas 250 mL dengan tutup ulir."],"kasurlab882.webp":["44749","Baju Pelindung Ruang Bersih LA1102-1NO","Satu baju pelindung polos yang terlipat rapi."],"kasurlab883.webp":["43999","Botol Mulut Lebar 500 mL 04-3500U","Satu botol cokelat berkapasitas 500 mL dengan tutup ulir."],"kasurlab884.webp":["44378","Vial Kriogenik Multikode 2.0 mL 88-9210","Satu vial bening bertutup putih dengan kapasitas nominal 2.0 mL."],"kasurlab885.webp":["44032","Botol Mulut Sempit 60 mL 04-N3060U","Satu botol amber berkapasitas 60 mL dengan tutup ulir."],"kasurlab886.webp":["44380","Vial Kriogenik Multikode 2.0 mL 88-9212","Satu vial bening bertutup hijau dengan kapasitas nominal 2.0 mL."],"kasurlab887.webp":["44307","Vial SBS Ulir Luar 5.0 mL 88-5503-R","Satu vial bening bertutup biru kobalt dengan kapasitas nominal 5.0 mL."],"kasurlab888.webp":["44036","Botol Mulut Sempit 500 mL 04-N3500U","Satu botol amber berkapasitas 500 mL dengan tutup ulir."],"kasurlab889.webp":["44033","Botol Mulut Sempit 1000 mL 04-N3100U","Satu botol amber berkapasitas 1000 mL dengan tutup ulir."],"kasurlab890.webp":["44305","Vial SBS Ulir Luar 5.0 mL 88-5502-R","Satu vial bening bertutup hijau limau dengan kapasitas nominal 5.0 mL."],"kasurlab891.webp":["44343","Vial Kriogenik Kode Samping 2.0 mL 88-6214","Satu vial bening bertutup kuning dengan kapasitas nominal 2.0 mL."],"kasurlab892.webp":["44308","Vial SBS Ulir Luar 5.0 mL 88-5505-F","Satu vial bening bertutup ungu lavender dengan kapasitas nominal 5.0 mL."],"kasurlab893.webp":["44034","Botol Mulut Sempit 125 mL 04-N3125U","Satu botol amber berkapasitas 125 mL dengan tutup ulir."],"kasurlab894.webp":["44381","Vial Kriogenik Multikode 2.0 mL 88-9213","Satu vial bening bertutup biru dengan kapasitas nominal 2.0 mL."],"kasurlab895.webp":["44854","Sarung Tangan Lateks LA892-10X100NO","Satu sarung tangan krem muda dengan lima jari yang terlihat."],"kasurlab896.webp":["44860","Sarung Tangan Lateks LA914-10X20NO","Satu sarung tangan krem muda dengan lima jari yang terlihat."],"kasurlab897.webp":["44768","Kotak Pipet Baja LA518-1NO","Satu kotak panjang berbahan baja dengan tutup yang terpasang."],"kasurlab898.webp":["44795","Saringan Awal Pemurni Udara LA636D-1NO","Satu bingkai filter dengan jaring rapat di bagian tengah."],"kasurlab899.webp":["44845","Sarung Tangan Lateks LA885-10X50NO","Satu sarung tangan krem muda dengan lima jari yang terlihat."],"kasurlab900.webp":["44859","Sarung Tangan Pemeriksaan LA913-10X20NO","Satu sarung tangan krem muda dengan lima jari yang terlihat."],"kasurlab901.webp":["44910","Celemek Pelindung LA996-1X10NO","Satu celemek plastik tipis dengan tali yang tampak."],"kasurlab902.webp":["45098","Kantong Sampel Bening PW1407-25X10NO","Satu kantong bening berbentuk persegi panjang yang terbentang rata."],"kasurlab903.webp":["44629","Kaca Objek 2 Cekungan GW092-1PK","Satu kaca objek bening dengan deretan cekungan bundar yang dangkal."],"kasurlab904.webp":["44973","Kantong Polos Bening PW038-1000NO","Satu kantong plastik bening yang terlipat rapi."],"kasurlab905.webp":["44919","Baki Berlubang PhytaPerfo PPW007-6NO","Baki persegi panjang dengan bidang dasar berlubang."],"kasurlab906.webp":["45006","Selang Silikon Lentur PW100-5MT","Satu selang silikon bening dalam gulungan dengan ujung terbuka."],"kasurlab907.webp":["44993","Cawan Petri Bening PW054-1X500NO","Satu cawan bening berbentuk bulat dengan tutup yang terpasang."],"kasurlab908.webp":["45016","Cawan Petri Bening PW1132V-60X10NO","Satu cawan bening berbentuk bulat dengan tutup yang terpasang."],"kasurlab909.webp":["45032","Cawan Petri Bening PW1173-10X10NO","Satu cawan bening berbentuk bulat dengan tutup yang terpasang."],"kasurlab910.webp":["45057","Vial Bening Bertutup PW1218-1X1000NO","Satu vial kecil bening dengan tutup yang terpasang."],"kasurlab911.webp":["45062","Vial Bening Bertutup PW1281-1X500NO","Satu vial kecil bening dengan tutup yang terpasang."],"kasurlab912.webp":["45108","Tabung Uji Bening PW149-1X500NO","Satu tabung uji bening dengan badan panjang berbentuk silinder."],"kasurlab913.webp":["45109","Tabung Uji Bening PW150-1X100NO","Satu tabung uji bening dengan badan panjang berbentuk silinder."],"kasurlab914.webp":["44379","Vial Kriogenik Multikode 2.0 mL 88-9211","Satu vial bening bertutup merah dengan kapasitas nominal 2.0 mL."],"kasurlab915.webp":["44342","Vial Kriogenik Kode Samping 2.0 mL 88-6213","Satu vial bening bertutup biru dengan kapasitas nominal 2.0 mL."],"kasurlab916.webp":["44309","Vial SBS Ulir Luar 5.0 mL 88-5505-R","Satu vial bening bertutup ungu lavender dengan kapasitas nominal 5.0 mL."],"kasurlab917.webp":["44306","Vial SBS Ulir Luar 5.0 mL 88-5503-F","Satu vial bening bertutup biru kobalt dengan kapasitas nominal 5.0 mL."],"kasurlab918.webp":["44346","Vial Kriogenik Kode Samping 5.0 mL 88-6501","Satu vial bening bertutup merah dengan kapasitas nominal 5.0 mL."],"kasurlab919.webp":["44035","Botol Mulut Sempit 250 mL 04-N3250U","Satu botol amber berkapasitas 250 mL dengan tutup ulir."],"kasurlab920.webp":["44344","Vial Kriogenik Kode Samping 2.0 mL 88-6217","Satu vial bening bertutup bening dengan kapasitas nominal 2.0 mL."],"kasurlab921.webp":["44383","Vial Kriogenik Multikode 2.0 mL 88-9215","Satu vial bening bertutup ungu dengan kapasitas nominal 2.0 mL."],"kasurlab922.webp":["44382","Vial Kriogenik Multikode 2.0 mL 88-9214","Satu vial bening bertutup kuning dengan kapasitas nominal 2.0 mL."],"kasurlab923.webp":["44341","Vial Kriogenik Kode Samping 2.0 mL 88-6212","Satu vial bening bertutup hijau dengan kapasitas nominal 2.0 mL."],"kasurlab924.webp":["44304","Vial SBS Ulir Luar 5.0 mL 88-5502-F","Satu vial bening bertutup hijau limau dengan kapasitas nominal 5.0 mL."],"kasurlab925.webp":["44501","Vial CryoKING PP 1,5 mL BIO2500025","Vial PP kosong berukuran 1,5 mL dengan tutup polos."],"kasurlab926.webp":["44852","Rak Cawan Miring LA890S-1NO","Satu rak dengan bidang persegi panjang berlubang dan rangka kaki logam."],"kasurlab927.webp":["44850","Rak Cawan Datar LA889S-1NO","Satu rak dengan bidang datar berlubang dan rangka kaki logam."],"kasurlab928.webp":["44751","Dudukan Cawan Satu Ruang LA1105-1NO","Satu dudukan kawat logam dengan satu ruang susun vertikal."],"kasurlab929.webp":["44901","Dudukan Cawan Dua Ruang LA952-1NO","Satu dudukan kawat logam dengan dua ruang susun vertikal."],"kasurlab930.webp":["44902","Dudukan Cawan Tiga Ruang LA953-1NO","Satu dudukan kawat logam dengan tiga ruang susun vertikal."],"kasurlab931.webp":["44599","Kotak Pembeku dengan Rak CG296-1X5NO","Satu kotak dengan tutup bening serta rak kisi terlihat di dalamnya."],"kasurlab932.webp":["45055","Kotak Kriogenik dengan Rak PW1215-1X5NO","Satu kotak bening dengan rak kisi kosong yang terlihat dari bagian atas."],"kasurlab933.webp":["44903","Dudukan Cawan Satu Ruang LA954-1NO","Satu dudukan kawat logam dengan satu ruang susun vertikal."],"kasurlab934.webp":["44704","Spatula Laboratorium LA006-50NO","Satu spatula ramping dengan ujung pipih yang jelas terlihat."],"kasurlab935.webp":["44920","Cawan Petri Bening PW001-1X100NO","Satu cawan bening berbentuk bulat dengan tutup yang terpasang."],"kasurlab936.webp":["45052","Tabung Uji Bening PW1211-1X100NO","Satu tabung uji bening dengan badan panjang berbentuk silinder."],"kasurlab937.webp":["45107","Tabung Uji Bening PW148-1X500NO","Satu tabung uji bening dengan badan panjang berbentuk silinder."],"kasurlab938.webp":["45121","Tabung Uji Bening PW290-1X100NO","Satu tabung uji bening dengan badan panjang berbentuk silinder."],"kasurlab939.webp":["44822","Pinset Baja Ujung Runcing LA709-2NO","Pinset baja dengan ujung runcing dan badan ramping."],"kasurlab940.webp":["44705","Spatula Baja Dua Ujung LA007-100NO","Satu spatula baja dengan ujung pipih dan satu ujung berbentuk sendok kecil."],"kasurlab941.webp":["44837","Spatula Polistirena 120 mm LA809-100NO","Satu spatula plastik polos dengan pegangan ramping dan bagian kerja pipih."],"kasurlab942.webp":["44732","Spatula Polistirena 120 mm LA1061-100NO","Satu spatula plastik polos dengan pegangan ramping dan bagian kerja pipih."],"kasurlab943.webp":["44836","Spatula Polistirena 200 mm LA808-100NO","Satu spatula plastik polos dengan pegangan ramping dan bagian kerja pipih."],"kasurlab944.webp":["44345","Vial Kriogenik Kode Samping 5.0 mL 88-6500","Satu vial bening bertutup putih dengan kapasitas nominal 5.0 mL."],"kasurlab945.webp":["44502","Vial CryoKING PP 5 mL BIO2500028","Vial PP kosong berukuran lima mililiter dengan tutup polos."],"kasurlab946.webp":["44508","Kotak Kriogenik PP Kompak BIO2500048","Kotak polipropilena kompak dengan badan buram dan penutup."],"kasurlab947.webp":["44499","Vial CryoKING PP 0,5 mL BIO2500023","Vial PP kosong berukuran 0,5 mL dengan tutup polos."],"kasurlab948.webp":["44507","Kotak Kriogenik PC Kompak BIO2500047","Kotak polikarbonat berukuran kompak dengan penutup."],"kasurlab949.webp":["44509","Kotak Kriogenik PC Lebar BIO2500049","Kotak polikarbonat dengan badan lebar dan penutup terpasang."],"kasurlab950.webp":["44511","Kotak Kriogenik Karton 3 Inci Putih BIO2500055","Kotak karton putih dengan badan setinggi tiga inci dan penutup."],"kasurlab951.webp":["44514","Kotak Karton untuk Tabung 50 mL BIO2500062","Kotak karton tertutup dengan badan lebih dalam untuk tabung 50 mL."],"kasurlab952.webp":["44506","Rak Ujung Pipet Biru 1.000 µL BIO2500043","Kotak rak tertutup untuk ujung pipet biru 1.000 µL."],"kasurlab953.webp":["44510","Kotak Kriogenik Karton 2 Inci Putih BIO2500053","Kotak karton putih dengan badan setinggi dua inci dan penutup."],"kasurlab954.webp":["44871","Label Bulat Hijau LA937G-1X1000NO","Satu lembar label dengan deretan lingkaran hijau."],"kasurlab955.webp":["44874","Label Bulat Beragam Warna LA937MM-10X6000NO","Satu lembar label dengan deretan lingkaran beragam warna."],"kasurlab956.webp":["45008","Dudukan Tabung Laboratorium PW102-2NO","Satu dudukan tabung dengan deretan bukaan pada permukaannya."],"kasurlab957.webp":["45080","Tabung Sentrifus Tutup Oranye PW1309H-20X25NO","Satu tabung bening dengan tutup ulir berwarna oranye dan ukuran 50 mL."],"kasurlab958.webp":["44868","Label Bulat Biru LA937BB-10X1000NO","Satu lembar label dengan deretan lingkaran biru."],"kasurlab959.webp":["44888","Label Persegi Hijau LA938G-1X1000NO","Satu lembar label berbentuk persegi panjang warna hijau."],"kasurlab960.webp":["45075","Tabung Sentrifus Tutup Oranye PW1306-4X25NO","Satu tabung bening dengan tutup ulir berwarna oranye dan ukuran 15 mL."],"kasurlab961.webp":["45078","Tabung Sentrifus Tutup Oranye PW1308-4X25NO","Satu tabung bening dengan tutup ulir berwarna oranye dan ukuran 50 mL."],"kasurlab962.webp":["44516","Cawan Petri Plastik 150 mm BIO2500064","Cawan plastik bening berdiameter 150 mm dengan tutup dangkal."],"kasurlab963.webp":["44517","Ose Plastik Biru 1 µL BIO2500065","Batang plastik biru dengan ujung lingkaran kecil berkapasitas 1 µL."],"kasurlab964.webp":["44518","Ose Plastik Oranye 10 µL BIO2500066","Batang plastik oranye dengan ujung lingkaran kecil berkapasitas 10 µL."],"kasurlab965.webp":["44515","Cawan Petri Plastik 90 mm BIO2500063","Cawan plastik bening berdiameter 90 mm dengan tutup dangkal."],"kasurlab966.webp":["44513","Kotak Karton untuk Tabung 15 mL BIO2500061","Kotak karton tertutup dengan badan yang sesuai untuk tabung 15 mL."],"kasurlab967.webp":["44512","Kotak Kriogenik Karton Berwarna BIO2500057","Kotak karton berwarna dengan penutup tertutup rapat."],"kasurlab968.webp":["44129","Membran Cakram 47 mm 18-CN4745WI","Satu membran bundar putih dengan kisi tipis."],"kasurlab969.webp":["44387","Vial Kriogenik Multikode 5.0 mL 88-9502","Satu vial bening bertutup hijau dengan kapasitas nominal 5.0 mL."],"kasurlab970.webp":["43940","Botol Steril 8 mL 04-0008US","Satu botol bening berkapasitas 8 mL dengan tutup ulir."],"kasurlab971.webp":["44386","Vial Kriogenik Multikode 5.0 mL 88-9501","Satu vial bening bertutup merah dengan kapasitas nominal 5.0 mL."],"kasurlab972.webp":["44349","Vial Kriogenik Kode Samping 5.0 mL 88-6507","Satu vial bening bertutup bening dengan kapasitas nominal 5.0 mL."],"kasurlab973.webp":["44389","Vial Kriogenik Multikode 5.0 mL 88-9504","Satu vial bening bertutup kuning dengan kapasitas nominal 5.0 mL."],"kasurlab974.webp":["44385","Vial Kriogenik Multikode 5.0 mL 88-9500","Satu vial bening bertutup putih dengan kapasitas nominal 5.0 mL."],"kasurlab975.webp":["44095","Filter Cakram 30 mm 08-CA3045R","Satu filter bundar berbadan datar dengan konektor kecil di tengah."],"kasurlab976.webp":["44348","Vial Kriogenik Kode Samping 5.0 mL 88-6503","Satu vial bening bertutup biru dengan kapasitas nominal 5.0 mL."],"kasurlab977.webp":["43970","Botol Steril 15 mL 04-2015S","Satu botol translusen berkapasitas 15 mL dengan tutup ulir."],"kasurlab978.webp":["44384","Vial Kriogenik Multikode 2.0 mL 88-9217","Satu vial bening bertutup bening dengan kapasitas nominal 2.0 mL."],"kasurlab979.webp":["44086","Pelat Kultur 6 Sumur 07-6006S","Satu pelat persegi panjang dengan 6 sumur tersusun rapat."],"kasurlab980.webp":["43954","Botol Steril 8 mL 04-1008US","Satu botol amber berkapasitas 8 mL dengan tutup ulir."],"kasurlab981.webp":["44388","Vial Kriogenik Multikode 5.0 mL 88-9503","Satu vial bening bertutup biru dengan kapasitas nominal 5.0 mL."],"kasurlab982.webp":["44391","Vial Kriogenik Multikode 5.0 mL 88-9507","Satu vial bening bertutup bening dengan kapasitas nominal 5.0 mL."],"kasurlab983.webp":["44347","Vial Kriogenik Kode Samping 5.0 mL 88-6502","Satu vial bening bertutup hijau dengan kapasitas nominal 5.0 mL."],"kasurlab984.webp":["43986","Botol Steril 15 mL 04-3015S","Satu botol cokelat berkapasitas 15 mL dengan tutup ulir."],"kasurlab985.webp":["44113","Pelat Filter 24 Sumur 11-MCE24722","Satu pelat persegi panjang dengan 24 sumur tersusun rapat."],"kasurlab986.webp":["44390","Vial Kriogenik Multikode 5.0 mL 88-9505","Satu vial bening bertutup ungu dengan kapasitas nominal 5.0 mL."],"kasurlab987.webp":["44498","Vial Kriogenik Tegak 0,5 mL BIO2500022","Vial kriogenik 0,5 mL dengan badan pendek dan alas tegak."],"kasurlab988.webp":["44500","Vial CryoKING PP 1 mL BIO2500024","Vial PP kosong berukuran satu mililiter dengan tutup polos."],"kasurlab989.webp":["44503","Kotak Kriogenik PC 1 Inci BIO2500029","Kotak polikarbonat pipih dengan penutup tertutup rapat."],"kasurlab990.webp":["44504","Rak Ujung Pipet Putih 10 µL BIO2500041","Kotak rak bening tertutup untuk ujung pipet putih 10 µL."],"kasurlab991.webp":["44559","Kaca Objek Bening BG001-5X50NO","Satu kaca objek bening berbentuk persegi panjang dengan permukaan rata."],"kasurlab992.webp":["44490","Tabung Sentrifus 50 mL Sumbat BIO2500004","Satu tabung bening 50 mL dengan tutup tipe sumbat."],"kasurlab993.webp":["44493","Tabung Mikrosentrifus Bening 0,5 mL BIO2500013","Tabung kecil bening berukuran 0,5 mL dengan dasar tirus."],"kasurlab994.webp":["44494","Tabung Mikrosentrifus Bening 1,5 mL BIO2500014","Tabung bening berukuran 1,5 mL dengan badan tirus di bagian bawah."],"kasurlab995.webp":["44495","Tabung Mikrosentrifus Bening 2 mL BIO2500015","Tabung bening berukuran 2 mL dengan penutup terpasang."],"kasurlab996.webp":["44723","Spatula Baja Dua Ujung LA1003-10NO","Satu spatula baja dengan ujung pipih dan ujung lain berlekuk seperti sendok."],"kasurlab997.webp":["44926","Cawan Petri Tutup Bergaris PW006-1X500NO","Satu cawan Petri bening dengan garis kisi pada permukaan tutup."],"kasurlab998.webp":["44594","Tabung Kriogenik 4 mL CG284-1X1000NO","Satu tabung polipropilena bening dengan tutup ulir biru."],"kasurlab999.webp":["44760","Keranjang Kawat Berbentuk Kubus LA277S-1NO","Satu keranjang kawat baja berbentuk kubus dengan bagian atas terbuka."],"kasurlab1000.webp":["44722","Rak Tabung Baja 10 Lubang LA1002S-1NO","Satu rak baja dengan dua baris masing-masing berisi lima lubang."],"motorlab801.webp":["46951","Soket Flensa Biru Tiga Kontak","Badan biru dengan tiga lubang logam keemasan Flensa bundar hitam memiliki lubang pemasangan"],"motorlab804.webp":["46954","Pelat Abu-Abu Dua Tutup Bundar","Pelat persegi panjang dengan tepi serong Dua tutup bundar hitam berjajar di tengah"],"motorlab806.webp":["46956","Kotak Merah dengan Dua Bukaan Bulat","Kotak merah mendatar dengan sudut membulat Dua lubang kecil terlihat pada sisi depan"],"motorlab810.webp":["46960","Kenop Bola Jingga Berbatang Ulir","Bola jingga mengilap dengan leher sempit Batang logam berulir menonjol dari leher"],"motorlab815.webp":["46965","Kabel Adaptor Putih Konektor Bulat","Kabel putih melengkung dengan dua ujung logam Satu konektor memperlihatkan pin keemasan"],"motorlab818.webp":["46968","Dudukan Kabel Krem Dua Alur","Balok krem pendek dengan sudut membulat Dua alur sejajar terbuka pada bagian atas"],"motorlab819.webp":["46969","Dudukan Kabel Bundar Hitam Bercelah","Badan bundar dan pipih berwarna hitam dof Satu celah membentang dari atas ke tepi"],"motorlab824.webp":["46974","Jepit Uji Bertuas Transparan","Tuas bening memperlihatkan pegas logam Permukaan kontak logam berada di ujung depan"],"kabellab101.webp":["47251","Sampel Logam Perak Berpori","Pelat tebal dengan pori halus di permukaan Lubang bundar membentuk pola berulang"],"kabellab102.webp":["47252","Batang Tembaga Bersisi Serong","Batang padat dengan gurat halus Dua sisi panjang atas dibuat serong"],"kabellab106.webp":["47256","Profil Karet Hitam Bentuk U","Dua dinding tegak dari karet hitam Bagian atas terbuka sepanjang profil"],"kabellab107.webp":["47257","Profil Karet Hitam Bentuk P","Rongga membulat tampak dari depan Bibir datar memanjang di sisi bawah"],"kabellab109.webp":["47259","Bingkai Karet Abu-Abu Berongga","Bingkai tebal dengan sudut membulat Lubang persegi panjang di bagian tengah"],"kabellab111.webp":["47261","Lembaran Buram Sudut Serong","Bidang buram berwarna putih keabu-abuan Satu sudut atas dipotong menyerong"],"kabellab112.webp":["47262","Sampel Akrilik Sabit Merah Muda","Bentuk sabit dengan tepi mengilap Warna merah muda tembus pandang"],"kabellab113.webp":["47263","Prisma Akrilik Ungu Segi Enam","Permukaan datar dengan enam sisi tegak Badan ungu bening membiaskan cahaya"],"kabellab115.webp":["47265","Sampel Batu Oval Abu-Abu","Bidang oval dipenuhi bintik halus Tepi halus dengan sudut membulat"],"kabellab117.webp":["47267","Balok Kayu Gelap Segi Enam","Bagian atas rata dengan pola serat kayu Sisi tegak membentuk penampang segi enam"],"kabellab301.webp":["47451","Balok Aluminium Tiga Slot Sejajar","Pelat logam tebal dengan serat halus Tiga slot persegi panjang berjajar"],"kabellab304.webp":["47454","Sampel Felt Marun Berlubang","Lembaran persegi dengan sudut membulat Satu lubang bundar di tengah serat marun"],"kabellab307.webp":["47457","Sampel Nilon Putih dengan Bibir Tegak","Pelat putih memanjang dengan alas datar Satu ujung memiliki bibir tegak melintang"],"kabellab309.webp":["47459","Prisma Transparan Jingga Segi Lima","Sisi rata membentuk garis tepi bersegi Badan jingga bening menampakkan pantulan"],"kabellab310.webp":["47460","Pelat Elastomer Hitam Bergaris Serong","Dua sudut bawah terpotong menyerong Satu garis timbul melintas secara diagonal"],"kabellab312.webp":["47462","Bata Terakota Tiga Saluran","Tiga lubang bundar tampak di depan Permukaan jingga berpori halus"],"kabellab318.webp":["47468","Cawan Silikon Biru Berlekuk","Bibir bergelombang mengitari cawan Bagian dalam kosong dengan dasar rata"],"kabellab329.webp":["47479","Baki Porselen Putih Tiga Sumur","Tiga cekungan persegi berjajar Tepi rendah mengelilingi baki"],"kabellab332.webp":["47482","Rangka Plastik Krem Bukaan Persegi","Bukaan persegi di tengah rangka Lubang kecil terlihat pada sisi depan"],"kabellab342.webp":["47492","Sampel Resin Setengah Lingkaran Berlinen","Anyaman rapat terlihat melalui permukaan Sisi bawah lurus dan sisi atas melengkung"],"kabellab501.webp":["47651","Tiang Optik Merah Alas Tiga Kaki","Silinder merah memiliki bidang atas perak Kenop hitam menonjol dari sisi tiang"],"kabellab503.webp":["47653","Penyangga Tabung Biru Cekungan U","Cekungan setengah lingkaran berada di atas Alas biru rendah dengan tepi membulat"],"kabellab509.webp":["47659","Kerah Belah Baja Dua Sekrup","Cincin baja dengan satu celah lurus Dua sekrup tampak pada sisi depan"],"kabellab511.webp":["47661","Dudukan Kayu Tiga Tingkat Beralur","Tiga tingkat membentuk pola tangga Satu alur melintang di setiap tingkat"],"kabellab513.webp":["47663","Penahan Pintu Jingga Berlubang","Badan jingga menipis di ujung depan Lubang bundar menembus ujung tebal"],"kabellab515.webp":["47665","Bantalan Karet Hitam Berongga","Rongga lebar tampak dari sisi depan Bagian atas memiliki cekungan bundar"],"kabellab519.webp":["47669","Dudukan Kayu Gelap Cekungan Oval","Balok berserat kayu berwarna gelap Satu cekungan oval memanjang di atas"],"kabellab521.webp":["47671","Lumpang Tembaga Berdinding Segi","Cekungan bundar dengan permukaan halus Bagian luar terdiri atas bidang bersudut"],"kabellab523.webp":["47673","Braket Siku Baja Dua Lubang Alas","Pelat belakang berdiri dengan sudut tumpul Dua lubang bundar terlihat pada alas"],"kabellab525.webp":["47675","Bantalan Silikon Hijau Tiga Alur","Tiga alur lurus berjajar di permukaan Alas hitam tipis mengikuti badan hijau"],"kabellab527.webp":["47677","Pelat Sisipan Keramik Putih","Pelat putih glazur dengan sudut membulat Lubang bundar berada di tengah pelat"],"kabellab530.webp":["47680","Roda Tangan Merah Tiga Jari","Tiga jari terhubung ke bagian tengah Tepi merah beralur mengelilingi roda"],"raklab12.webp":["48162","Dudukan Tiang dengan Kait Jingga","Kait jingga menempel pada selongsong putih Batang perak berdiri di alas biru tiga kaki"],"raklab15.webp":["48165","Balok Siku Hitam Beralur Satu","Sisi tegak berdiri di atas alas mendatar Satu alur lurus masuk ke bidang alas"],"raklab26.webp":["48176","Penyangga Cincin Optik Dua Sisi","Cincin logam berongga diapit dua penopang Kenop hitam menonjol dari sisi alas"],"raklab29.webp":["48179","Sampel Akrilik Segitiga Dua Lubang","Pelat segitiga jingga tembus cahaya Dua lubang bundar berada pada sisi tegak"],"raklab40.webp":["48190","Dudukan Lensa Segitiga dengan Tiga Ceruk","Tiga ceruk hitam berjajar pada bidang krem Bagian bawah memiliki tepi putar beralur"],"raklab46.webp":["48196","Model Bandul Cincin dengan Kaki Merah","Silinder kuningan menggantung di tengah cincin Dua penyangga merah berdiri di alas oval biru"],"raklab58.webp":["48208","Penopang Filter Gelap di Alas Hijau","Kaca gelap berada di dalam cincin biru Dua lengan hijau menopang bagian samping cincin"],"raklab64.webp":["48214","Cermin Optik Miring dengan Alas Merah","Cermin persegi miring pada braket kelabu Alas merah ditopang kaki kecil hitam"],"raklab118.webp":["48268","Papan Atur Kemiringan Ungu Berlubang","Pelat ungu berengsel memiliki deret lubang Dua penyangga bening berada di bawah pelat"],"raklab124.webp":["48274","Klem Cincin Krem dengan Lapisan Marun","Cincin krem memiliki lapisan dalam marun Kenop perak berada di sisi cincin"],"raklab136.webp":["48286","Meja Atur Optik dengan Kenop Perak","Pelat hitam bertumpu pada penopang bercelah Kenop perak besar berada di sebelah kanan"],"raklab142.webp":["48292","Penyangga V dengan Cakram Tembus Cahaya","Cakram pucat berdiri pada ceruk hitam Kenop biru muda menempel di sisi penyangga"],"raklab147.webp":["48297","Meja Preparat Biru dengan Bukaan Persegi","Pelat biru tua memiliki bukaan persegi Dua klip perak sejajar di permukaan"],"raklab152.webp":["48302","Dudukan Geser Dua Rahang dengan Kenop Ungu","Dua rahang gelap berdiri di atas alas perak Kenop ungu bertekstur terpasang di ujung"],"raklab172.webp":["48322","Busur Ukur Kuning dengan Dua Kaki Bundar","Garis graduasi mengikuti tepi busur kuning Dua kaki kelabu menopang palang bawah"],"raklab177.webp":["48327","Meja Ukur Kelabu dengan Empat Kenop","Empat kenop perak berjajar di tepi meja Badan cokelat berdiri di atas kaki bundar"],"raklab196.webp":["48346","Penjajar Dua Blok V dengan Poros Ulir","Poros ulir menghubungkan dua blok biru kehijauan Kenop perak terpasang di ujung poros"],"raklab200.webp":["48350","Meja Miring Perak dengan Kenop Jingga","Engsel hitam menghubungkan dua pelat perak Kenop jingga menonjol dari alas oval krem"],"raklab207.webp":["48357","Cakram Sampel Biru Tiga Lapis","Lapisan tengah krem terlihat dari samping Dua muka biru tua bertekstur serat"],"raklab208.webp":["48358","Braket Aluminium Lengkung Dua Slot","Siku logam memiliki lengkung di dalam Satu slot lonjong pada tiap sisi"],"raklab210.webp":["48360","Cakram Abu-Abu Dua Cincin Kuningan","Dua garis bundar berpusat di satu titik Tepi tebal berwarna abu-abu gelap"],"raklab212.webp":["48362","Cincin Logam Oval Bukaan Persegi","Satu bukaan persegi panjang di tengah Bibir logam membulat dan mengilap"],"raklab238.webp":["48388","Penyangga Pelat Gelap Beralas Kayu Merah","Pelat gelap berdiri di atas balok merah Tiga pasak perak berjajar di depan pelat"],"raklab244.webp":["48394","Dudukan Kaca Buram dalam Cincin Hijau","Cakram buram diapit cincin hijau pucat Kenop perak menempel di sisi yang bercelah"],"raklab250.webp":["48400","Cincin Ukur Biru di Atas Alas Terakota","Garis pendek tersebar di tepi cincin biru Kenop kuningan menempel di sisi penopang"],"raklab301.webp":["48451","Mur Putar Kuning Cekungan Samping","Lubang bulat dengan ulir di tengah Permukaan samping memiliki cekungan lebar"],"raklab302.webp":["48452","Kaki Penyetel Biru Dasar Bergerigi","Tapak biru melebar ke arah bawah Batang ulir hitam tegak di atasnya"],"raklab303.webp":["48453","Cakram Buram Biru dengan Cekungan","Bagian atas memiliki cekungan dangkal Sisi cakram terdiri atas bidang datar"],"raklab306.webp":["48456","Pegangan Ungu dengan Kaki Berongga","Deret garis timbul melintasi permukaan Bukaan persegi panjang terlihat di kaki"],"raklab307.webp":["48457","Dudukan Siku Marun Tiga Celah","Tiga celah sejajar pada panel tegak Alas datar memanjang ke depan"],"raklab312.webp":["48462","Kenop Ulir Ungu Permukaan Cekung","Kepala persegi dengan cekungan halus Batang ulir perak berada di bawah"],"raklab313.webp":["48463","Penjepit Preparat Hitam dengan Celah Mendatar","Celah mendatar tampak di atas dua sekrup Kenop kuningan menonjol di sisi kanan"],"raklab315.webp":["48465","Meja Putar Kuningan dengan Alas Bundar Gelap","Cakram kuningan berada di atas poros tengah Dua penopang kelabu mengapit rangka putar"],"raklab316.webp":["48466","Blok Dudukan Dua Lubang dengan Kenop Merah","Dua lubang bundar tersusun pada blok hijau Kenop merah berada pada celah tegak"],"raklab319.webp":["48469","Dudukan Kayu Lensa Cembung Bening","Lensa bening bertumpu pada bantalan hitam Dudukan kayu bercabang di kedua sisi"],"raklab321.webp":["48471","Penjepit Biru dengan Bukaan Mendatar Lonjong","Bukaan panjang tampak di tengah rangka biru Kenop jingga berada di ujung balok"],"raklab325.webp":["48475","Layar Optik Buram pada Rel Ganda Merah","Layar buram persegi terpasang tegak Dua batang perak menghubungkan penopang merah"],"raklab402.webp":["48552","Dudukan Krem Bersudut Tiga Sumur","Tiga cekungan bundar berjajar di depan Tepi belakang meruncing dengan sudut lunak"],"raklab403.webp":["48553","Rel Hitam Dua Lubang Bertingkat","Rel lurus menonjol di sepanjang alas Lubang bundar ada di kedua ujung"],"raklab405.webp":["48555","Baki Slot Empat Warna Taupe","Empat cekungan panjang tersusun vertikal Tepi persegi memiliki bidang serong"],"raklab408.webp":["48558","Tapak Krem Bertakik Dua Sisi","Balok krem bertumpu pada permukaan rata Lubang kecil di atas dan takik di bawah"],"raklab410.webp":["48560","Dudukan Marun Dua Lengkung Tak Simetris","Takik kiri lebih lebar dari kanan Bagian bawah datar dengan sudut membulat"],"raklab411.webp":["48561","Pelindung Sudut Tan Lubang Tengah","Badan segitiga dengan sudut membulat Lubang atas dan sisipan kecil di samping"],"raklab413.webp":["48563","Rangka U Krem dengan Poros Penekan","Poros perak menggantung di tengah rangka Kenop bundar berada di atas batang ulir"],"raklab415.webp":["48565","Pemegang Cakram Buram dengan Rangka Biru","Cakram pucat terpasang pada gelang gelap Dua lengan biru menahan gelang dari samping"],"raklab416.webp":["48566","Model Tarik Pegas Biru dalam Tabung Miring","Pegas biru terlihat di dalam tabung bening Cincin hitam berada pada ujung tabung yang rendah"],"raklab426.webp":["48576","Rel Mendatar Krem dengan Blok Geser Biru","Blok biru berada di atas palang krem Dua tiang menahan palang di atas alas kelabu"],"raklab501.webp":["48651","Dudukan Jembatan Biru Dua Alur","Dua alur memanjang pada bidang atas Bagian tengah terbuka di antara kaki"],"raklab504.webp":["48654","Baki Hijau Alas Dua Bidang","Pembatas lurus melintang di tengah Tepi rendah menahan kedua bagian baki"],"raklab505.webp":["48655","Braket Biru Jendela Persegi Panjang","Satu bukaan besar pada bidang tegak Dua lubang kecil terdapat pada alas"],"raklab506.webp":["48656","Kerah Kuningan Berlekuk Bertingkat","Lubang bundar tampak jelas dari atas Tepi luar berlekuk di atas dasar halus"],"raklab520.webp":["48670","Meja Miring Hitam dengan Lubang Bundar","Lubang bundar berada di tengah pelat hitam Kenop jingga berada pada rangka melengkung"],"raklab601.webp":["48751","Braket Hijau Dua Slot Panjang","Sisi tegak dan alas membentuk siku Satu slot panjang terlihat di tiap sisi"],"raklab602.webp":["48752","Cakram Merah Bening Bertab Kotak","Cekungan bundar menempati bagian tengah Satu tab persegi menonjol di samping"],"raklab604.webp":["48754","Kenop Ungu Segi Enam Berulir","Sisi kepala memiliki garis tegak rapat Batang ulir menyatu dengan bagian bawah"],"raklab606.webp":["48756","Peredam Karet Hitam Bibir Lebar","Badan silinder dengan cekungan tengah Bibir dasar melebar dari dinding"],"raklab607.webp":["48757","Tapak Peredam Bentuk Akordeon","Lipatan abu-abu mengisi bagian tengah Dua pelat krem mengapit lipatan"],"raklab608.webp":["48758","Sumbat Tirus Gading Dua Lubang","Dua lubang bundar tampak dari atas Dua tonjolan melingkar dekat alas"],"raklab610.webp":["48760","Pelat Oval Baja Ceruk Bundar","Serat logam halus memenuhi muka Satu ceruk bundar dekat sisi bawah"],"raklab612.webp":["48762","Filter Merah dengan Penyangga Belakang","Bingkai gelap mengitari kaca merah Kaki pendek menahan filter tetap miring"],"raklab613.webp":["48763","Rel Optik Gelap dengan Piring Kayu Bundar","Piring kayu berlubang bertumpu pada tiang perak Dua kaki marun menyangga rel gelap"],"raklab619.webp":["48769","Filter Kebiruan pada Dudukan Kelabu Miring","Cakram kebiruan berada dalam bingkai gelap Kenop kuningan tampak di sisi penyangga"],"raklab621.webp":["48771","Pelat Optik Biru dengan Dua Celah Mendatar","Dua celah tipis menembus pelat biru muda Batang jingga menghubungkan pelat dan alas"],"raklab629.webp":["48779","Penyangga Pelat Segitiga Beralas Jingga","Pelat segitiga gelap berdiri pada poros mendatar Kenop hitam terpasang di atas alas bundar"],"raklab702.webp":["48852","Penyangga U Biru Alas Abu-Abu","Dua lengan biru membentuk cekungan Kaki menyatu dengan alas persegi panjang"],"raklab704.webp":["48854","Tutup Krem Sekrup Empat Sudut","Bidang atas halus dengan tepi terangkat Empat sekrup berada dekat sudut"],"raklab705.webp":["48855","Pelat Penguat Bertangga Dua Slot","Dua ujung berada pada tinggi berbeda Satu slot lonjong di setiap ujung"],"raklab707.webp":["48857","Dudukan Naik Turun dengan Cakram Marun","Cakram marun bertumpu pada poros perak Kenop perak menonjol dari alas hijau muda"],"raklab708.webp":["48858","Meja Optik Dua Tingkat dengan Lengan Hitam","Pelat atas merah memiliki bukaan persegi Lengan hitam menghubungkan dua tingkat pelat"],"raklab709.webp":["48859","Indikator Kemiringan Segitiga Beralas Kuningan","Jarum tampak pada bidang segitiga gelap Kenop jingga berada di atas sisi rangka"],"raklab711.webp":["48861","Model Tekuk Pelat dengan Penyangga Ungu","Pelat kuningan melengkung di antara dua penopang Satu pasak gelap berada di tengah alas perak"],"raklab716.webp":["48866","Baki Optik Dua Tingkat dengan Cincin Bening","Ceruk rendah berada di samping lingkar tinggi Cincin bening terpasang pada bagian yang lebih tinggi"],"raklab718.webp":["48868","Kereta Optik Rel Marun dengan Kerah Kuningan","Kerah kuningan mengapit rel marun di tengah Alas kelabu bertekstur memiliki kenop bundar depan"],"raklab722.webp":["48872","Dudukan Filter Bundar dengan Palang Silang Biru","Dua palang biru melintang di depan filter Cincin keemasan berdiri pada alas kelabu"],"raklab733.webp":["48883","Waterpas Jembatan Kecil Merah dengan Alas Putih","Tabung gelembung berada di antara tiang merah Kaki perak berulir tampak di bawah alas"],"raklab735.webp":["48885","Dial Putih dengan Cincin Biru Berporos","Jarum gelap berada di muka bundar pucat Dua poros menahan cincin pada dudukan kelabu"],"raklab737.webp":["48887","Model Lentur Bilah Tembaga Beralas Hijau Tua","Bilah tembaga melengkung di antara dua tiang Satu penunjuk putih menonjol di sisi kanan"],"raklab745.webp":["48895","Rel Elevasi Krem dengan Kereta Geser Hitam","Kereta hitam mengapit rel tegak pucat Batang gelap memanjang di samping tiang"],"raklab808.webp":["48958","Laci Optik Hijau Pucat dengan Nampan Geser","Nampan datar keluar dari rumah hijau pucat Kenop bundar berada di tengah muka perak"],"raklab809.webp":["48959","Komparator Dial dengan Rangka Lengkung Kelabu","Dial putih terpasang pada tiang kanan Lengan kelabu melengkung menopang bilah mendatar"],"raklab810.webp":["48960","Model Tarik Pegas Merah Beralas Kuning Tua","Pegas merah terlihat di tabung mendatar Dua braket perak terpasang pada alas kuning"],"raklab812.webp":["48962","Dudukan Putar Krem Empat Bukaan","Empat lubang bundar mengelilingi kenop biru Dudukan krem disangga kaki gelap bercabang"],"raklab816.webp":["48966","Pemegang Filter Persegi di Atas Alas Merah","Kaca hijau muda diapit dua penjepit gelap Alas bundar merah disangga kaki berulir"],"raklab827.webp":["48977","Jig Busur Tembaga dengan Kenop Biru Tua","Busur tembaga menggantung di bawah palang Lengan kecil bergerak di atas kaki krem"],"raklab830.webp":["48980","Meja Bulat Hitam dengan Tiang Berkenop Hijau","Pelat hitam memiliki garis ukur kecil Kenop hijau menempel pada tiang perak"],"raklab839.webp":["48989","Dudukan Hijau dengan Prisma Segi Banyak Buram","Benda buram bersisi terlihat di tengah rangka Dua kenop menonjol dari kedua sisi rangka"],"raklab842.webp":["48992","Model Tekan Pegas Biru dengan Kepala Merah","Pegas biru terletak di dalam rangka krem Batang berulir memegang kepala tekan merah"],"raklab863.webp":["49013","Neraca Lengan Ungu dengan Dua Baki","Dua baki logam berada pada tinggi berbeda Lengan ungu berputar pada poros tengah"],"raklab873.webp":["49023","Penyangga Pelat Kaca pada Alas Hijau Panjang","Pelat bening terbentang di antara dua braket Dua penjepit gelap menahan tepi kaca"],"raklab901.webp":["49051","Cakram Perunggu Lubang Tak Sepusat","Lubang bertingkat berada di dekat tepi Satu bagian pinggir dipotong rata"],"raklab902.webp":["49052","Batang Akrilik Jingga Tiga Lubang","Garis tegak rapat pada sisi panjang Tiga lubang bundar menembus ujung"],"raklab903.webp":["49053","Cakram Baja Alas Segitiga Biru","Permukaan baja bundar memantulkan cahaya Alas biru memiliki sudut membulat"],"raklab904.webp":["49054","Penyangga Akrilik Hijau Muda Dua Kaki","Lengkung bening membentuk tempat dudukan Dua kaki lebar menjaga alas tetap rata"],"raklab907.webp":["49057","Bongkah Logam Belah Ketupat Berpunggung","Bidang atas bertemu pada punggung diagonal Permukaan keperakan tampak bertekstur"],"raklab908.webp":["49058","Pelindung Hitam Bibir Membulat","Lembaran hitam datar dengan sudut lunak Sisi depan melengkung ke bawah"],"raklab911.webp":["49061","Balok Terakota Tepi Panjang Serong","Butiran halus terlihat pada sisi jingga Tepi atas panjang dipotong menyerong"],"raklab912.webp":["49062","Cincin Penjarak Hitam Segi Enam","Siluet pelat membentuk enam sisi Lubang bulat bergeser dari tengah"],"raklab914.webp":["49064","Tutup Tan Segi Enam Dua Tab","Panel pipih berbentuk segi enam panjang Dua tab gelap muncul dari tepi atas"],"raklab952.webp":["49102","Dudukan Pelana Perak dengan Tepi Marun","Pelana terbuka memiliki dua tepi melengkung Kenop biru menempel pada tiang hitam"],"raklab959.webp":["49109","Klem Spesimen dengan Kenop Kubah Perak","Kenop berkubah berada di atas batang ulir Dua bantalan hitam melapisi rahang datar"],"raklab965.webp":["49115","Waterpas Jembatan Tembaga Berkaki Toska","Tabung gelembung menempati sudut tengah Dua kaki bundar menopang rangka tembaga"],"raklab968.webp":["49118","Cermin Bernuansa Perunggu Beralas Biru Muda","Pantulan terang terlihat pada muka cermin Dua tiang gelap menopang bingkai di sisi"],"lampulab1.webp":["45009","Rak Tabung 24 Lubang PW104-2NO","Satu rak dengan susunan lubang empat baris kali enam."],"lampulab2.webp":["45072","Tabung Polipropilena Bertutup PW130-1X500NO","Satu tabung polipropilena panjang dengan skala timbul dan tutup ulir."],"lampulab3.webp":["44884","Label Bulat Kuning LA937Y-1X1000NO","Satu lembar label dengan deretan lingkaran kuning."],"lampulab4.webp":["44894","Label Persegi Merah LA939R-10X1000NO","Satu lembar label berbentuk persegi panjang warna merah."],"lampulab5.webp":["44896","Label Persegi Putih LA939W-10X1000NO","Satu lembar label berbentuk persegi panjang warna putih."],"lampulab6.webp":["44897","Label Persegi Kuning LA939Y-10X1000NO","Satu lembar label berbentuk persegi panjang warna kuning."],"lampulab7.webp":["45020","Botol Sampel Kosong 100 mL PW1149-1X50NO","Satu botol bening 100 mL dengan tutup ulir yang terpasang."],"lampulab8.webp":["45048","Batang Aduk Magnet Oval PW1204-1NO","Satu batang aduk putih polos dengan bentuk oval."],"lampulab9.webp":["44781","Pipet Volume Tetap LA607-1NO","Satu mikropipet dengan tombol tekan dan ujung sempit tanpa aksesori."],"lampulab10.webp":["44782","Pipet Volume Tetap LA608-1NO","Satu mikropipet dengan tombol tekan dan ujung sempit tanpa aksesori."],"lampulab11.webp":["44785","Pipet Volume Variabel LA613-1NO","Satu mikropipet berbadan ramping dengan tombol tekan di bagian atas."],"lampulab12.webp":["44786","Pipet Volume Variabel LA614-1NO","Satu mikropipet berbadan ramping dengan tombol tekan di bagian atas."],"lampulab13.webp":["44789","Pipet Volume Variabel LA617-1NO","Satu mikropipet berbadan ramping dengan tombol tekan di bagian atas."],"lampulab14.webp":["44790","Pipet Volume Variabel LA619-1NO","Satu mikropipet berbadan ramping dengan tombol tekan di bagian atas."],"lampulab15.webp":["44843","Pipet Volume Variabel LA878-1NO","Satu mikropipet berbadan ramping dengan tombol tekan di bagian atas."],"lampulab16.webp":["44904","Mikropipet Laboratorium LA955-1NO","Satu mikropipet berbadan ramping dengan tombol tekan di bagian atas."],"lampulab17.webp":["44856","Sarung Tangan Nitril Ungu LA893-10X50NO","Satu sarung tangan biru keunguan dengan lima jari yang terlihat."],"lampulab18.webp":["44863","Sarung Tangan Pemeriksaan LA918-5X20NO","Satu sarung tangan polos dengan lima jari yang terlihat."],"lampulab19.webp":["45022","Botol Sampel Kosong 500 mL PW1150-1X25NO","Satu botol bening 500 mL dengan tutup ulir yang terpasang."],"lampulab20.webp":["45029","Botol Sampel Kosong 250 mL PW1171-1X50NO","Satu botol bening 250 mL dengan tutup ulir yang terpasang."],"lampulab21.webp":["45060","Botol Sampel Kosong 50 mL PW1277-1X50NO","Satu botol bening 50 mL dengan tutup ulir yang terpasang."],"lampulab22.webp":["45064","Botol Sampel Kosong 100 mL PW1286-50X1no","Satu botol bening 100 mL dengan tutup ulir yang terpasang."],"lampulab23.webp":["45112","Batang Aduk Magnet Silinder PW158-5NO","Satu batang aduk putih polos dengan bentuk silinder."],"lampulab24.webp":["44634","Kaca Objek Apus GW098-1PK","Kaca objek polos berbentuk persegi panjang dengan permukaan bersih."],"lampulab25.webp":["44879","Label Bulat Merah Muda LA937PP-10X1000NO","Satu lembar label dengan deretan lingkaran merah muda."],"lampulab26.webp":["44623","Kaca Objek Bening GW050-10X50NO","Satu kaca objek bening berbentuk persegi panjang dengan permukaan rata."],"lampulab27.webp":["44876","Label Bulat Oranye LA937O-1X1000NO","Satu lembar label dengan deretan lingkaran oranye."],"lampulab28.webp":["44886","Label Persegi Biru LA938B-1X1000NO","Satu lembar label berbentuk persegi panjang warna biru."],"lampulab29.webp":["44532","Pipet Serologi Hijau 2 mL BIO2500089","Pipet bening 2 mL dengan penanda hijau dekat pangkal."],"lampulab30.webp":["44522","Kaca Objek Ujung Buram BIO2500071","Kaca objek bening berukuran satu kali tiga inci dengan ujung buram."],"lampulab31.webp":["44529","Cawan Kultur 90 x 20 mm BIO2500080","Cawan bening dengan diameter 90 mm dan tinggi 20 mm."],"lampulab32.webp":["44527","Cawan Kultur 35 x 10 mm BIO2500078","Cawan bening dengan diameter 35 mm dan tinggi 10 mm."],"lampulab33.webp":["44526","Labu Kultur 75 cm² Tutup Sumbat BIO2500077","Labu pipih bening berukuran 75 cm² dengan tutup sumbat."],"lampulab34.webp":["44531","Pipet Serologi Kuning 1 mL BIO2500088","Pipet bening 1 mL dengan penanda kuning dekat pangkal."],"lampulab35.webp":["44521","Kaca Objek Polos Tepi Halus BIO2500070","Kaca objek bening berukuran satu kali tiga inci dengan tepi halus."],"lampulab36.webp":["44528","Cawan Kultur 60 x 15 mm BIO2500079","Cawan bening dengan diameter 60 mm dan tinggi 15 mm."],"lampulab37.webp":["44530","Cawan Kultur 150 x 25 mm BIO2500081","Cawan bening dengan diameter 150 mm dan tinggi 25 mm."],"lampulab38.webp":["44414","Ujung Pipet 250 µL AA23-0250S","Satu ujung pipet bening dengan pangkal lebar dan ujung runcing."],"lampulab39.webp":["43958","Botol Steril 30 mL 04-1030US","Satu botol amber berkapasitas 30 mL dengan tutup ulir."],"lampulab40.webp":["43974","Botol Steril 60 mL 04-2060S","Satu botol translusen berkapasitas 60 mL dengan tutup ulir."],"lampulab41.webp":["43990","Botol Steril 60 mL 04-3060S","Satu botol cokelat berkapasitas 60 mL dengan tutup ulir."],"lampulab42.webp":["43944","Botol Steril 30 mL 04-0030US","Satu botol bening berkapasitas 30 mL dengan tutup ulir."],"lampulab43.webp":["44473","Ujung Pipet 20 µL R23-0021","Satu ujung pipet bening dengan pangkal lebar dan ujung runcing."],"lampulab44.webp":["44525","Labu Kultur 25 cm² Tutup Sumbat BIO2500076","Labu pipih bening berukuran 25 cm² dengan tutup sumbat."],"lampulab45.webp":["44533","Pipet Serologi Biru 5 mL BIO2500090","Pipet bening 5 mL dengan penanda biru dekat pangkal."],"lampulab46.webp":["44535","Pipet Serologi Ungu 50 mL BIO2500093","Pipet bening 50 mL dengan penanda ungu dekat pangkal."],"lampulab47.webp":["44541","Pipet Transfer 3 mL Panjang BIO2500109","Pipet transfer bening 3 mL dengan batang sekitar 160 mm."],"lampulab48.webp":["44538","Scraper Laboratorium Pegangan 18 cm BIO2500096","Scraper plastik dengan pegangan 18 cm dan bilah kecil di ujung."],"lampulab49.webp":["44544","Mikropipet TopPette 100–1.000 µL BIO2500115","Mikropipet satu saluran dengan pegangan dan tombol tekan."],"lampulab50.webp":["44097","Filter Cakram 25 mm 08-PES2522R","Satu filter bundar berbadan datar dengan konektor kecil di tengah."],"lampulab51.webp":["44088","Pelat Kultur 12 Sumur 07-6012","Satu pelat persegi panjang dengan 12 sumur tersusun rapat."],"lampulab52.webp":["44105","Tabung Sentrifus 50 mL 10-0501","Satu tabung bening berujung kerucut dengan tutup ulir."],"lampulab53.webp":["43960","Botol Steril 60 mL 04-1060US","Satu botol amber berkapasitas 60 mL dengan tutup ulir."],"lampulab54.webp":["43976","Botol Steril 1000 mL 04-2100S","Satu botol translusen berkapasitas 1000 mL dengan tutup ulir."],"lampulab55.webp":["44115","Pelat Filter 24 Sumur 11-MCEL24722S","Satu pelat persegi panjang dengan 24 sumur tersusun rapat."],"lampulab56.webp":["44539","Scraper Laboratorium Pegangan 25 cm BIO2500098","Scraper plastik dengan pegangan 25 cm dan bilah kecil di ujung."],"lampulab57.webp":["44543","Pipet Transfer 3 mL BIO2500111","Pipet transfer bening 3 mL dengan balon tekan terpadu."],"lampulab58.webp":["43992","Botol Steril 1000 mL 04-3100S","Satu botol cokelat berkapasitas 1000 mL dengan tutup ulir."],"lampulab59.webp":["44545","Mikropipet MicroPette Plus 10 µL BIO2500116","Mikropipet kecil satu saluran dengan pegangan ergonomis."],"lampulab60.webp":["44131","Membran Cakram 47 mm 18-MCE4745BI","Satu membran bundar putih dengan kisi tipis."],"lampulab61.webp":["44614","Botol Dispenser Kosong CO011-1X5NO","Satu botol dispenser polos dengan kepala pompa kecil."],"lampulab62.webp":["44659","Homogenizer Kaca 10 mL GW184-1NO","Satu alat kaca dengan tabung dan batang berujung halus."],"lampulab63.webp":["44661","Homogenizer Kaca 3 mL GW190-1NO","Satu alat kaca dengan tabung dan batang berujung halus."],"lampulab64.webp":["44663","Homogenizer Kaca 100 mL GW230-1NO","Satu alat kaca dengan tabung dan batang berujung halus."],"lampulab65.webp":["44664","Homogenizer Kaca 1 mL GW243-1NO","Satu alat kaca dengan tabung dan batang berujung halus."],"lampulab66.webp":["44674","Penutup Ujung Saluran HGEC002-200NO","Satu penutup cetak dengan tepi yang mengikuti bentuk saluran."],"lampulab67.webp":["44679","Kantong Tanam Berkantong HGGB002-5NO","Satu kantong kain dengan beberapa kantong kecil di sisinya."],"lampulab68.webp":["44687","Pot Tanam Jaring HGNP001-10NO","Satu pot plastik kecil dengan celah pada sisi dan alas."],"lampulab69.webp":["44152","Vial Silinder Terbuka 51-0502","Satu vial silinder bening dengan mulut terbuka."],"lampulab70.webp":["44156","Vial Silinder Terbuka 51-0520","Satu vial silinder bening dengan mulut terbuka."],"lampulab71.webp":["44134","Ujung Pipet 10 mL 20-1100TS","Satu ujung pipet translusen dengan pangkal lebar dan ujung runcing."],"lampulab72.webp":["44136","Ujung Pipet 5 mL 20-5000TS","Satu ujung pipet translusen dengan pangkal lebar dan ujung runcing."],"lampulab73.webp":["44187","Lembar Penyegel Laboratorium 61-0040","Satu lembar penyegel datar tipis dengan tepi persegi panjang."],"lampulab74.webp":["44203","Gulungan Film Penyegel 62-0010","Satu gulungan film polos dengan inti melingkar yang terlihat."],"lampulab75.webp":["44415","Ujung Pipet 20 µL AB23-0020S","Satu ujung pipet bening dengan pangkal lebar dan ujung runcing."],"lampulab76.webp":["44542","Pipet Transfer 1 mL BIO2500110","Pipet transfer bening 1 mL dengan balon tekan terpadu."],"lampulab77.webp":["44474","Ujung Pipet 200 µL R23-0200","Satu ujung pipet bening dengan pangkal lebar dan ujung runcing."],"lampulab78.webp":["44584","Tabung Ulir Berdasar Rata CG253-1X100NO","Satu tabung bening dengan dasar rata dan tutup ulir."],"lampulab79.webp":["44586","Tabung Ulir Berdasar Bulat CG256-1X100NO","Satu tabung bening dengan dasar membulat dan tutup ulir."],"lampulab80.webp":["44605","Ujung Pipet Warna Alami CG307-1X500NO","Satu ujung pipet plastik bening dengan badan yang meruncing."],"lampulab81.webp":["44618","Braket Dispenser Baja CO157-1X2NO","Satu braket logam dengan bukaan dan pelat pemasangan."],"lampulab82.webp":["44798","Pengisi Daya Baterai LA637A-1NO","Satu pengisi daya berbodi kotak dengan dudukan baterai terbuka."],"lampulab83.webp":["44928","Alat Usap Kapas PW009-1X100NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"lampulab84.webp":["45025","Alat Usap Putih PW1160-1X50NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"lampulab85.webp":["44181","Lembar Penyegel Laboratorium 61-0010","Satu lembar penyegel datar tipis dengan tepi persegi panjang."],"lampulab86.webp":["43946","Botol Steril 60 mL 04-0060US","Satu botol bening berkapasitas 60 mL dengan tutup ulir."],"lampulab87.webp":["44472","Ujung Pipet 20 µL R23-0020","Satu ujung pipet bening dengan pangkal lebar dan ujung runcing."],"lampulab88.webp":["44089","Pelat Kultur 12 Sumur 07-6012S","Satu pelat persegi panjang dengan 12 sumur tersusun rapat."],"lampulab89.webp":["44106","Tabung Sentrifus 50 mL 10-0502","Satu tabung bening berujung kerucut dengan tutup ulir."],"lampulab90.webp":["43956","Botol Steril 15 mL 04-1015US","Satu botol amber berkapasitas 15 mL dengan tutup ulir."],"lampulab91.webp":["44098","Filter Cakram 30 mm 08-PES3022R","Satu filter bundar berbadan datar dengan konektor kecil di tengah."],"lampulab92.webp":["43972","Botol Steril 30 mL 04-2030S","Satu botol translusen berkapasitas 30 mL dengan tutup ulir."],"lampulab93.webp":["43942","Botol Steril 15 mL 04-0015US","Satu botol bening berkapasitas 15 mL dengan tutup ulir."],"lampulab94.webp":["44132","Membran Cakram 47 mm 18-MCE4745WI","Satu membran bundar putih dengan kisi tipis."],"lampulab95.webp":["44413","Ujung Pipet 30 µL AA23-0030S","Satu ujung pipet bening dengan pangkal lebar dan ujung runcing."],"lampulab96.webp":["44117","Pelat Filter 24 Sumur 11-NYL24722","Satu pelat persegi panjang dengan 24 sumur tersusun rapat."],"lampulab97.webp":["44563","Kaca Objek Tepi Potong BG004-5X50NO","Satu kaca objek bening berbentuk persegi panjang dengan tepi lurus."],"lampulab98.webp":["44597","Kotak Beku Karton CG289-1X10NO","Satu kotak karton persegi dengan tutup yang terpasang."],"lampulab99.webp":["44609","Botol Dispenser Kosong CO004-1X20NO","Satu botol dispenser polos dengan kepala pompa kecil."],"lampulab100.webp":["44979","Kantong Polos Bening PW040-250NO","Satu kantong plastik bening yang terlipat rapi."],"lampulab101.webp":["44982","Alat Usap Viskosa PW043-1X500NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"lampulab102.webp":["44990","Kantong Polos Bening PW048-250NO","Satu kantong plastik bening yang terlipat rapi."],"lampulab103.webp":["45042","Alat Usap Poliester PW1180-1X50NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"lampulab104.webp":["45044","Alat Usap Poliester PW1181-1X50NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"lampulab105.webp":["45054","Pipet Tetes Tekan PW1212-1X50NO","Satu pipet tetes bening dengan bola tekan yang menyatu."],"lampulab106.webp":["45061","Alat Usap Putih PW1279-1X100NO","Satu batang tipis dengan ujung usap putih yang terlihat."],"lampulab107.webp":["44550","Pengaduk Magnetik Mini EcoStir BIO2500132","Pengaduk magnetik mini dengan permukaan datar di bagian atas."],"lampulab108.webp":["44186","Film Segel Poliester ThinSeal 61-0031","Lembar film poliester bening berbentuk persegi panjang."],"lampulab109.webp":["44547","Pengisi Pipet Elektrik Levo Me BIO2500127","Pengisi pipet elektrik genggam dengan badan dan indikator LED."],"lampulab110.webp":["44090","Pelat Kultur 12 Sumur 07-6012SNT","Satu pelat persegi panjang dengan 12 sumur tersusun rapat."],"lampulab111.webp":["44193","Film Segel Serbaguna 61-0110","Lembar tipis polos dengan permukaan bening dan tepi lurus."],"lampulab112.webp":["44154","Vial Silinder Terbuka 51-0510","Satu vial silinder bening dengan mulut terbuka."],"lampulab113.webp":["44099","Filter Cakram 33 mm 08-PES3322M","Satu filter bundar berbadan datar dengan konektor kecil di tengah."],"lampulab114.webp":["43988","Botol Steril 30 mL 04-3030S","Satu botol cokelat berkapasitas 30 mL dengan tutup ulir."],"lampulab115.webp":["44107","Tabung Sentrifus 15 mL 10-0815","Satu tabung bening berujung kerucut dengan tutup ulir."],"lampulab116.webp":["44194","Gulungan Film Segel SealMate 61-0121","Gulungan film bening dengan inti tabung dan tepi rapi."],"lampulab117.webp":["44124","Tabung Reaksi Polos 12-1300T","Tabung bening memanjang dengan dasar bulat dan mulut terbuka."],"lampulab118.webp":["44087","Pelat Kultur 6 Sumur 07-6006SNT","Satu pelat persegi panjang dengan 6 sumur tersusun rapat."],"lampulab119.webp":["44118","Pelat Filter 24 Sumur 11-NYL24722S","Satu pelat persegi panjang dengan 24 sumur tersusun rapat."],"lampulab120.webp":["44467","Membran Cakram 47 mm LM-CN047022L","Satu membran bundar putih dengan permukaan polos."],"lampulab121.webp":["44009","Botol PP Bening Mulut Sempit 04-N1000U","Botol polipropilena bening dengan bukaan dan leher sempit."],"lampulab122.webp":["44114","Pelat Filter 24 Sumur 11-MCE24745","Satu pelat persegi panjang dengan 24 sumur tersusun rapat."],"lampulab123.webp":["44138","Ujung Pipet 10 mL 21-1100TS","Satu ujung pipet translusen dengan pangkal lebar dan ujung runcing."],"lampulab124.webp":["44183","Film Segel dengan Tab Berwarna 61-0012","Lembar film bening dengan tab berwarna pada tepi pendek."],"lampulab125.webp":["44104","Tabung Sentrifus 15 mL 10-0152","Satu tabung bening berujung kerucut dengan tutup ulir."],"lampulab126.webp":["44465","Mikroskop Trinokular LED DK-31023N","Mikroskop trinokular dengan lengan tegak dan alas lebar."],"lampulab127.webp":["44096","Filter Cakram 13 mm 08-PES1322R","Satu filter bundar berbadan datar dengan konektor kecil di tengah."],"lampulab128.webp":["44164","Vial Silinder Terbuka 51-0820","Satu vial silinder bening dengan mulut terbuka."],"lampulab129.webp":["44635","Homogenizer Kepala Putih GW116-1NO","Satu alat dengan bejana kaca dan kepala penumbuk putih bergerigi."],"lampulab130.webp":["44637","Homogenizer Kepala Putih GW118-1NO","Satu alat dengan bejana kaca dan kepala penumbuk putih bergerigi."],"lampulab131.webp":["44642","Homogenizer Kepala Putih GW121-1NO","Satu alat dengan bejana kaca dan kepala penumbuk putih bergerigi."],"lampulab132.webp":["44643","Homogenizer Kepala Putih GW122-1NO","Satu alat dengan bejana kaca dan kepala penumbuk putih bergerigi."],"lampulab133.webp":["44636","Homogenizer Kepala Putih GW117-1NO","Satu alat dengan bejana kaca dan kepala penumbuk putih bergerigi."],"lampulab134.webp":["44638","Homogenizer Kepala Putih GW119-1NO","Satu alat dengan bejana kaca dan kepala penumbuk putih bergerigi."],"lampulab135.webp":["44640","Homogenizer Kepala Putih GW120-1NO","Satu alat dengan bejana kaca dan kepala penumbuk putih bergerigi."],"lampulab136.webp":["44644","Homogenizer Kepala Putih GW123-1NO","Satu alat dengan bejana kaca dan kepala penumbuk putih bergerigi."],"lampulab137.webp":["44649","Homogenizer Kepala Putih GW128-1NO","Satu alat dengan bejana kaca bening dan kepala penumbuk putih."],"lampulab138.webp":["44655","Homogenizer Kepala Putih GW175-1NO","Satu alat dengan bejana kaca bening dan kepala penumbuk putih."],"lampulab139.webp":["44137","Ujung Pipet 10 mL 21-1100ES","Satu ujung pipet translusen dengan pangkal lebar dan ujung runcing."],"lampulab140.webp":["44471","Ujung Pipet LTS R21-0020","Ujung pipet plastik yang ramping dengan badan tirus."],"lampulab141.webp":["44416","Ujung Pipet 50 µL AB23-0050S","Satu ujung pipet bening dengan pangkal lebar dan ujung runcing."],"lampulab142.webp":["43948","Botol Steril 1000 mL 04-0100US","Satu botol bening berkapasitas 1000 mL dengan tutup ulir."],"lampulab143.webp":["44192","Lembar Segel Foil Tahan Kimia 61-0081","Lembar foil tipis dengan permukaan metalik polos."],"lampulab144.webp":["44475","Ujung Pipet 200 µL R23-0201","Satu ujung pipet bening dengan pangkal lebar dan ujung runcing."],"lampulab145.webp":["43962","Botol Steril 1000 mL 04-1100US","Satu botol amber berkapasitas 1000 mL dengan tutup ulir."],"lampulab146.webp":["43978","Botol Steril 125 mL 04-2125S","Satu botol translusen berkapasitas 125 mL dengan tutup ulir."],"lampulab147.webp":["44162","Vial Silinder Terbuka 51-0810","Satu vial silinder bening dengan mulut terbuka."],"lampulab148.webp":["44130","Membran Cakram 47 mm 18-MCE4722WI","Satu membran bundar putih dengan kisi tipis."],"lampulab149.webp":["43994","Botol Steril 125 mL 04-3125S","Satu botol cokelat berkapasitas 125 mL dengan tutup ulir."],"lampulab150.webp":["44135","Ujung Pipet 5 mL 20-5000ES","Satu ujung pipet translusen dengan pangkal lebar dan ujung runcing."],"lampulab151.webp":["44199","Strip Film Segel EZcap 61-0302","Satu strip film segel bening dengan ukuran memanjang."],"lampulab152.webp":["44729","Gulung Foil Aluminium LA1049-20NO","Satu gulung foil logam dengan permukaan halus mengilap."],"lampulab153.webp":["44827","Paket Baterai Isi Ulang LA724E-1NO","Satu unit baterai berbungkus dengan konektor pendek."],"lampulab154.webp":["44881","Label Bulat Merah LA937R-1X1000NO","Satu lembar label dengan deretan lingkaran merah."],"lampulab155.webp":["44986","Wadah Sampel Kosong PW045T-5X100NO","Satu wadah sampel bening dengan tutup ulir yang terpasang."],"lampulab156.webp":["45000","Kantong Polos Kuning PW056Y-500NO","Satu kantong plastik kuning yang terlipat rapi."],"lampulab157.webp":["45007","Selang Silikon Lentur PW101-5MT","Satu selang silikon bening dalam gulungan dengan ujung terbuka."],"lampulab158.webp":["45038","Batang Aplikator Kayu PW1177-10X10NO","Satu batang kayu ramping dengan kedua ujung membulat."],"lampulab159.webp":["45090","Kantong Sampel Bening PW1349-1X100NO","Satu kantong bening berbentuk persegi panjang yang terbentang rata."],"lampulab160.webp":["44916","Pipet Tetes Tekan Jempol MBLA003-1X500NO","Pipet tetes transparan dengan balon tekan menyatu pada badan."],"lampulab161.webp":["44709","Film Penyegel Gulung LA018-5NO","Satu gulung penyegel polos dengan lingkar dalam yang terlihat."],"lampulab162.webp":["44930","Wadah Sampel Kosong PW016S-50X10NO","Satu wadah sampel bening dengan tutup ulir yang terpasang."],"lampulab163.webp":["44932","Wadah Sampel Kosong PW016T-1X500NO","Satu wadah sampel bening dengan tutup ulir yang terpasang."],"lampulab164.webp":["44977","Kantong Polos Kuning PW038Y-500NO","Satu kantong plastik kuning yang terlipat rapi."],"lampulab165.webp":["44988","Wadah Sampel Kosong PW047-5X100NO","Satu wadah sampel bening dengan tutup ulir yang terpasang."],"lampulab166.webp":["44996","Kantong Polos Bening PW055-500NO","Satu kantong plastik bening yang terlipat rapi."],"lampulab167.webp":["45040","Wadah Sampel Kosong PW1179-5X100NO","Satu wadah sampel bening dengan tutup ulir yang terpasang."],"lampulab168.webp":["44476","Ujung Pipet 300 µL R23-0300","Satu ujung pipet bening dengan pangkal lebar dan ujung runcing."],"lampulab169.webp":["44417","Ujung Pipet 250 µL AB23-0250S","Satu ujung pipet bening dengan pangkal lebar dan ujung runcing."],"lampulab170.webp":["44116","Kolom Filter Mikro 2 mL 11-NYL0222","Satu kolom bening berbentuk tabung dengan ujung bawah sempit."],"lampulab171.webp":["43996","Botol Steril 250 mL 04-3250S","Satu botol cokelat berkapasitas 250 mL dengan tutup ulir."],"lampulab172.webp":["43964","Botol Steril 125 mL 04-1125US","Satu botol amber berkapasitas 125 mL dengan tutup ulir."],"lampulab173.webp":["44108","Tabung Sentrifus 50 mL 10-0850","Satu tabung bening berujung kerucut dengan tutup ulir."],"lampulab174.webp":["43980","Botol Steril 250 mL 04-2250S","Satu botol translusen berkapasitas 250 mL dengan tutup ulir."],"lampulab175.webp":["44101","Filter Cakram 33 mm 08-PES3345M","Satu filter bundar berbadan datar dengan konektor kecil di tengah."],"lampulab176.webp":["44091","Pelat Kultur 24 Sumur 07-6024","Satu pelat persegi panjang dengan 24 sumur tersusun rapat."],"lampulab177.webp":["44120","Pelat Filter 24 Sumur 11-PESL24722","Satu pelat persegi panjang dengan 24 sumur tersusun rapat."],"lampulab178.webp":["44139","Ujung Pipet 5 mL 21-5000ES","Satu ujung pipet translusen dengan pangkal lebar dan ujung runcing."],"lampulab179.webp":["44188","Lembar Penyegel Laboratorium 61-0041","Satu lembar penyegel datar tipis dengan tepi persegi panjang."],"lampulab180.webp":["44393","Kotak Karton Kriogenik Berengsel 90-3200W","Kotak karton dengan penutup tertutup dan engsel paku keling."],"lampulab181.webp":["44412","Ujung Pipet Otomasi AA21-0030S","Ujung pipet plastik berbentuk tirus dengan ujung halus."],"lampulab182.webp":["44464","Mikroskop Trinokular Lampu Cincin DK-31023CK","Mikroskop trinokular dengan lampu berbentuk cincin."],"lampulab183.webp":["44092","Pelat Kultur 24 Sumur 07-6024S","Satu pelat persegi panjang dengan 24 sumur tersusun rapat."],"lampulab184.webp":["43982","Botol Steril 500 mL 04-2500S","Satu botol translusen berkapasitas 500 mL dengan tutup ulir."],"lampulab185.webp":["43966","Botol Steril 250 mL 04-1250US","Satu botol amber berkapasitas 250 mL dengan tutup ulir."],"lampulab186.webp":["44560","Kaca Objek Bening BG002-10X50NO","Satu kaca objek bening berbentuk persegi panjang dengan permukaan rata."],"lampulab187.webp":["44624","Kaca Objek Bening GW051-10X50NO","Satu kaca objek bening berbentuk persegi panjang dengan permukaan rata."],"lampulab188.webp":["44700","Modul Pot Tanam Vertikal HGVS002-100NO","Satu modul pot susun dengan beberapa lekuk yang menyatu."],"lampulab189.webp":["44788","Mikropipet Saluran Tunggal LA616-1NO","Satu mikropipet dengan tombol tekan dan ujung ramping."],"lampulab190.webp":["44905","Mikropipet Saluran Tunggal LA956-1NO","Satu mikropipet dengan tombol tekan dan ujung ramping."],"lampulab191.webp":["44921","Cawan Petri Bening PW001-1X600NO","Satu cawan bening berbentuk bulat dengan tutup yang terpasang."],"lampulab192.webp":["44974","Kantong Polos Bening PW038-250NO","Satu kantong plastik bening yang terlipat rapi."],"lampulab193.webp":["44994","Cawan Petri Bening PW054A-10X10NO","Satu cawan bening berbentuk bulat dengan tutup yang terpasang."],"lampulab194.webp":["44998","Kantong Polos Bening PW056-500NO","Satu kantong plastik bening yang terlipat rapi."],"lampulab195.webp":["45002","Kantong Polos Bening PW057-250NO","Satu kantong plastik bening yang terlipat rapi."],"lampulab196.webp":["45033","Cawan Petri Bening PW1173-50X10NO","Satu cawan bening berbentuk bulat dengan tutup yang terpasang."],"lampulab197.webp":["45123","Tabung Uji Bening PW292-1X100NO","Satu tabung uji bening dengan badan panjang berbentuk silinder."],"lampulab198.webp":["44707","Film Penyegel Gulung LA017-5NO","Satu gulung penyegel polos dengan lingkar dalam yang terlihat."],"lampulab199.webp":["44715","Gagang Penjepit Kawat LA039-1X8NO","Satu gagang ramping dengan ujung penjepit logam."],"lampulab200.webp":["45095","Tabung Ulir dengan Cincin Segel PW1377-1X1000NO","Satu tabung bening dengan tutup dan sambungan ulir."],"lampulab201.webp":["45122","Tabung Uji Bening PW291-1X100NO","Satu tabung uji bening dengan badan panjang berbentuk silinder."],"lampulab202.webp":["43998","Botol Steril 500 mL 04-3500S","Satu botol cokelat berkapasitas 500 mL dengan tutup ulir."],"lampulab203.webp":["44418","Ujung Pipet 50 µL AH23-0050CS","Satu ujung pipet bening dengan pangkal lebar dan ujung runcing."],"lampulab204.webp":["44468","Membran Cakram 47 mm LM-CN047045L","Satu membran bundar putih dengan permukaan polos."],"lampulab205.webp":["43950","Botol Steril 125 mL 04-0125US","Satu botol bening berkapasitas 125 mL dengan tutup ulir."],"lampulab206.webp":["44420","Ujung Pipet 300 µL AH23-0300CS","Satu ujung pipet bening dengan pangkal lebar dan ujung runcing."],"lampulab207.webp":["44189","Lembar Penyegel Laboratorium 61-0060","Satu lembar penyegel datar tipis dengan tepi persegi panjang."],"lampulab208.webp":["44141","Ujung Pipet 10 mL 22-1100ES","Satu ujung pipet translusen dengan pangkal lebar dan ujung runcing."],"lampulab209.webp":["44477","Ujung Pipet 300 µL R23-0301","Satu ujung pipet bening dengan pangkal lebar dan ujung runcing."],"lampulab210.webp":["44102","Filter Cakram 33 mm 08-PES3345S","Satu filter bundar berbadan datar dengan konektor kecil di tengah."],"lampulab211.webp":["44119","Kolom Filter Mikro 15 mL 11-PESL1522","Satu kolom bening berbentuk tabung dengan ujung bawah sempit."],"lampulab212.webp":["44419","Ujung Pipet 50 µL AH23-0050S","Satu ujung pipet bening dengan pangkal lebar dan ujung runcing."],"lampulab213.webp":["44140","Ujung Pipet 5 mL 21-5000TS","Satu ujung pipet translusen dengan pangkal lebar dan ujung runcing."],"lampulab214.webp":["44421","Ujung Pipet 300 µL AH23-0300S","Satu ujung pipet bening dengan pangkal lebar dan ujung runcing."],"lampulab215.webp":["44478","Ujung Pipet 1000 µL R23-1000","Satu ujung pipet bening dengan pangkal lebar dan ujung runcing."],"lampulab216.webp":["44469","Membran Cakram 25 mm LM-FPTFE025045B","Satu membran bundar putih dengan permukaan polos."],"lampulab217.webp":["44479","Ujung Pipet 1200 µL R23-1200","Satu ujung pipet bening dengan pangkal lebar dan ujung runcing."],"lampulab218.webp":["44103","Filter Cakram 30 mm 08-PTFEB3022R","Satu filter bundar berbadan datar dengan konektor kecil di tengah."],"lampulab219.webp":["44861","Sarung Tangan Nitril Ungu LA916-2X20NO","Satu sarung tangan biru keunguan dengan lima jari yang terlihat."],"lampulab220.webp":["44869","Label Bulat Biru LA937BB-1X1000NO","Satu lembar label dengan deretan lingkaran biru."],"lampulab221.webp":["44895","Label Persegi Merah LA939R-1X1000NO","Satu lembar label berbentuk persegi panjang warna merah."],"lampulab222.webp":["44898","Label Persegi Kuning LA939Y-1X1000NO","Satu lembar label berbentuk persegi panjang warna kuning."],"lampulab223.webp":["45049","Batang Aduk Magnet Oval PW1205-1NO","Satu batang aduk putih polos dengan bentuk oval."],"lampulab224.webp":["45076","Tabung Sentrifus Tutup Oranye PW1307-20X25NO","Satu tabung bening dengan tutup ulir berwarna oranye dan ukuran 15 mL."],"lampulab225.webp":["45081","Tabung Sentrifus Tutup Oranye PW1309H-4X25NO","Satu tabung bening dengan tutup ulir berwarna oranye dan ukuran 50 mL."],"lampulab226.webp":["44625","Kaca Objek Microslide M1 GW054-10X50NO","Kaca objek datar dengan permukaan bening dan tepi halus."],"lampulab227.webp":["44917","Tabung Ulir dengan Cincin Seal MBLA006-1X1000NO","Tabung kosong dengan tutup ulir dan cincin penyekat."],"lampulab228.webp":["45136","Botol Larutan Kosong TCP037-1x12NO","Botol penyimpanan bening dengan penutup polos yang rapat."],"pipetlab3.webp":["50925","Pelat Bening Garis Hijau Tengah","Badan pelat berbentuk persegi panjang Satu garis hijau tegak di bagian tengah"],"pipetlab5.webp":["50927","Pasak Kuningan Tirus Ujung Tumpul","Batang mengerucut secara perlahan Pangkal memiliki bibir silinder tebal"],"pipetlab6.webp":["50928","Bantalan Felt Marun Lubang Segitiga","Bentuk luar bundar dengan serat kasar Satu bukaan segitiga di bagian tengah"],"pipetlab8.webp":["50930","Baji Akrilik Merah Muda Tiga Anak Tangga","Tiga tingkat menaik berurutan Sisi tembus cahaya berwarna merah muda"],"pipetlab9.webp":["50931","Rusuk Penguat Hitam Dua Bukaan","Bingkai miring di atas alas memanjang Dua bukaan besar memperlihatkan latar"],"pipetlab10.webp":["50932","Balok Keramik Setengah Silinder Dua Slot","Muka krem melengkung pada bagian atas Dua slot kecil berjajar dekat dasar"],"pipetlab30.webp":["50952","Pengukur Tebal Dial dengan Rangka C Merah","Dial pucat bertumpu pada rangka merah Batang peraba mengarah ke pelat di alas biru"],"pipetlab56.webp":["50978","Pelat Kaca Keabuan pada Penyangga Kuningan","Kaca persegi terpasang miring di atas alas Dua tiang menahan pelat dari sisi kiri dan kanan"],"pipetlab66.webp":["50988","Model Tekuk Bilah dengan Penopang Kuning","Bilah tipis melengkung di bawah poros gelap Dua penopang kuning berdiri pada alas gelap"],"pipetlab116.webp":["51038","Pengatur Sudut Busur Perak dengan Tiang Merah","Busur perak mengelilingi penunjuk putih Dua kaki bundar menyokong alas marun"],"pipetlab141.webp":["51063","Meja Penjepit Biru dengan Dua Tiang Putih","Pelat biru terbentang di antara dua tiang Dua pengunci perak terpasang pada pelat"],"pipetlab153.webp":["51075","Papan Ukur Sudut Segitiga dengan Penunjuk Hijau","Busur titik tampak pada papan segitiga krem Lengan hijau berporos di dekat alas"],"pipetlab165.webp":["51087","Dudukan Pelat Ungu dengan Braket Tembaga","Pelat ungu berada dalam braket terbuka Kenop hitam terlihat di sisi pelat"],"pipetlab195.webp":["51117","Diafragma Iris Kuningan Berbingkai Hitam","Bilah kuningan mengelilingi bukaan kecil Kenop gelap menonjol di sisi cincin"],"pipetlab201.webp":["51123","Penopang Cekung Segitiga dengan Kenop Kuning","Bidang hijau pucat mengikuti bentuk segitiga Kenop kuning berada di ujung kaki gelap"],"pipetlab207.webp":["51129","Rel Penjajar Gelap dengan Dudukan Biru","Dua tiang biru menyangga palang pucat Dua pasak perak terlihat di atas palang"],"pipetlab213.webp":["51135","Klem Optik Gelap dengan Bukaan Bundar","Bukaan bundar berada di bagian atas dudukan Kenop perak mendatar menonjol ke kanan"],"pipetlab219.webp":["51141","Pelat Tembaga dengan Tiga Celah Berbeda","Tiga celah tegak memiliki lebar berbeda Dua penjepit biru menahan tepi pelat"],"pipetlab255.webp":["51177","Dudukan Peraba Vertikal Beralas Balok Marun","Klem hitam mengapit tiang perak tegak Alas marun memiliki kaki sudut terbuka"],"pipetlab303.webp":["51225","Silinder Bening dengan Batang Ukur Tengah","Batang perak turun dari bagian atas silinder Cincin tembaga mengitari tepi atas tabung"],"pipetlab333.webp":["51255","Dudukan Hemisilinder Bening di Atas Lengan Biru","Kaca setengah bulat diapit penjepit gelap Lengan biru terpasang pada poros kuningan"],"pipetlab345.webp":["51267","Pelat Apertur Mendatar Berbingkai Jingga","Celah mendatar tampak pada bidang jingga Dua kenop kuningan menahan pelat penutup"],"pipetlab351.webp":["51273","Meja Miring Pelat Transparan Biru Muda","Pelat biru pucat ditopang pada sudut miring Batang berulir kuningan berada di bawah tepi atas"],"pipetlab363.webp":["51285","Filter Bundar Biru di Bingkai Segitiga Perak","Filter biru tua terlihat di tengah bingkai Tiga pengunci perak berada dekat sudut"],"pipetlab369.webp":["51291","Penyangga Cakram Putih dengan Kenop Zaitun","Cakram putih terlihat dari depan Kenop zaitun menempel di samping rangka"],"pipetlab387.webp":["51309","Meja Optik Dua Tingkat Berlubang dengan Poros Emas","Dua pelat perak berlubang berbeda tinggi Cincin emas menghubungkan kaki dan badan hijau"],"pipetlab393.webp":["51315","Cincin Ukur Gelap Berlubang Meleset dari Pusat","Lubang bundar berada di sisi muka cincin Kenop jingga menempel pada dudukan krem"],"pipetlab399.webp":["51321","Penyangga Bola Tembaga dalam Rangka Perak","Bola tembaga berada pada pelana marun Batang tengah menggantung dari palang atas"],"pipetlab417.webp":["51339","Alat Banding Dua Pelat dalam Rangka Hitam","Dua pelat krem terpasang sejajar Kenop hijau menempel di atas poros tengah"],"pipetlab423.webp":["51345","Rel Penjajar Biru Muda dengan Meja Hitam","Pelat hitam berada di ujung rel biru muda Kenop perak tampak pada dinding depan"],"pipetlab441.webp":["51363","Jig Sudut Dua Pelat dengan Dasar Marun","Dua pelat tegak berhadapan membentuk sudut Kenop hitam berada di muka alas marun"],"pipetlab452.webp":["51374","Model Pegas Bening dalam Rangka Biru Muda","Tabung bening memperlihatkan pegas mendatar Cincin kuningan menempel di ujung kanan"],"pipetlab457.webp":["51379","Acuan Tinggi Empat Tingkat Beralas Hijau","Empat ceruk perak tersusun bertingkat Kenop biru kecil terlihat dari sisi kanan"],"pipetlab462.webp":["51384","Model Tabung Belah pada Rangka Toska","Bagian tabung terbuka memperlihatkan ruang dalam Dua kaki toska menahan silinder di atas alas kelabu"],"pipetlab472.webp":["51394","Cawan Keramik pada Panggung Beralas Ungu","Cawan putih berada di dalam cincin perak Kenop krem keluar dari sisi rumah ungu tua"],"pipetlab477.webp":["51399","Tabung Optik Hitam pada Dudukan Ungu","Lensa bening berada di muka tabung hitam Cincin luar bertekstur di bagian tengah"],"organiserlab888.webp":["52810","Jig Celah Biru dengan Poros Penyetel Mendatar","Poros perak dipegang dua penopang biru Kenop bundar terpasang pada ujung kanan"],"organiserlab889.webp":["52811","Meja Miring Toska dengan Batang Penyangga","Pelat toska miring di atas dua kaki Batang bersiku menopang ujung pelat"],"organiserlab894.webp":["52816","Panel Kaca Melengkung dengan Alas Krem","Kaca bening memiliki tepi atas cekung Dua klip kuningan menahan kaca pada alas"],"organiserlab895.webp":["52817","Cermin Persegi Miring dengan Penyangga Ungu","Cermin tipis condong dalam rangka ungu Kenop perak terlihat di kedua sisi"],"organiserlab896.webp":["52818","Filter Kuning Persegi dalam Braket Ungu","Pelat kuning bening berdiri di dalam braket Dua kaki logam menempel pada alas kayu"],"organiserlab901.webp":["52823","Indikator Dial Putih dengan Penyangga V Zaitun","Dial bundar terpasang pada tiang perak Bentuk V hijau berada di bawah ujung peraba"],"organiserlab909.webp":["52831","Acuan Baji Putih pada Meja Putar Kelabu","Baji putih terletak pada cakram kelabu Kenop kuningan keluar dari sisi cakram"],"organiserlab911.webp":["52833","Meja Sampel Miring Krem dengan Kenop Kuning","Pelat krem terpasang pada dua penopang perak Alas lavender terlihat di bawah pelat"],"organiserlab913.webp":["52835","Pelat Difraksi Kebiruan pada Rel Marun","Pendar warna samar terlihat pada pelat miring Dua braket perak berdiri di atas rel marun"],"organiserlab915.webp":["52837","Pengukur Tebal Jarum Berangka C Biru","Dial putih berada di atas gagang biru Dua bidang bundar berhadapan di bawah dial"],"organiserlab917.webp":["52839","Penjepit Dua Rahang untuk Balok Hijau","Rahang gelap menahan balok hijau persegi Dua tiang putih berdiri pada alas kayu"],"organiserlab923.webp":["52845","Lintasan Miring dengan Baji Merah dan Kaki Bertangga","Baji merah terletak pada lintasan kelabu Satu ujung lintasan ditopang undakan perak"],"organiserlab928.webp":["52850","Cakram Bidik Hitam dengan Garis Silang","Dua garis halus berpotongan pada cakram Kaki biru pucat menempel pada alas lavender"],"organiserlab929.webp":["52851","Cincin Ukur Mendatar dengan Tiga Kaki Biru","Cincin logam ditopang tiga pengapit biru Alas krem berbentuk persegi"],"organiserlab934.webp":["52856","Model Lentur Dua Pelat di Bawah Lengan Hijau","Dua pelat gelap menggantung dari baut perak Lengan hijau melengkung di atas alas terbuka"],"organiserlab936.webp":["52858","Model Regang Berumah Zaitun dengan Pegas Biru","Pegas biru terlihat di balik bagian bening Dua kenop perak berada di atas palang putih"],"organiserlab937.webp":["52859","Dudukan Cincin Tembaga pada Alas Biru Bundar","Cincin tembaga berdiri pada tiang putih Dua pengunci kecil berada di dasar cincin"],"organiserlab938.webp":["52860","Rel Gerak Merah dengan Dua Stopper Kuning","Dua pelat kuning berada pada jarak terpisah Dua kaki perak mengangkat rel dari meja"]});
  const photoLexicon=[["kuningan","brass","loyang","laiton","laton"],["batang","bar","rod","shaft","stem","tige","barre","varilla","barra","vástago"],["profil","profile","profiled","profilé","perfil"],["penampang","cross section","cross-section","section transversale","section","sección transversal","keratan rentas","rentas"],["berbentuk","shaped","shape","bentuk","forme","form","forma","en forme","shaped like"],["huruf","letter","lettre","letra"],["memanjang","longitudinal","lengthwise","elongated","longitudinally","sepanjang","longitudinale","allongé","alargado","a lo largo"],["halus","fine","smooth","subtle","delicate","fino","fina","lisse","fin","licin"],["garis","line","lines","stripe","stripes","streak","striations","ligne","lignes","strie","lignes fines","línea","líneas","raya","garisan"],["alur","groove","grooves","channel","channels","rainure","rainures","ranura","ranuras"],["atas","top","upper","above","haut","dessus","supérieur","supérieure","arriba","superior","bahagian atas"],["bawah","bottom","lower","underside","bas","inférieur","inférieure","inferior","debajo"],["sisi","side","sides","lateral","edge","côté","côtés","lado","lados","tepi"],["permukaan","surface","surfaces","superficie"],["aluminium","aluminum","aluminio"],["pendingin","cooler","heat sink","heatsink","dissipateur thermique","disipador de calor","penyejuk haba","penyejuk"],["sirip","fin","fins","ailette","ailettes","aleta","aletas","bersirip"],["sejajar","parallel","parallèle","parallèles","paralelo","paralelas","paralelos","selari"],["lurus","straight","rectiligne","droit","droite","recto","recta"],["stoples","jar","jars","bocal","bocaux","tarro","tarros","frasco","balang"],["botol","bottle","bottles","bouteille","flacon","flacons","botella"],["kaca","glass","verre","vidrio","cristal"],["bening","clear","transparent","translucent","jernih","lutsinar","transparente","translucide","traslúcido"],["buram","frosted","opaque","dépoli","esmerilado","kabur"],["amber","ambar","ambré","ámbar"],["persegi","square","squared","bersegi","carré","carrée","cuadrado","cuadrada","segi empat"],["persegi panjang","rectangular","rectangle","rectangulaire","segi empat tepat","rectángulo"],["bulat","round","circular","bundar","rond","ronde","ronds","rondes","redondo","redonda","redondos","redondas"],["silinder","cylinder","cylindrical","cylindre","cylindrique","cilindro","cilíndrico"],["kerucut","cone","conical","kon","conique","cónico","cónica"],["oval","ovale","ovalado","ovalada","bujur"],["tutup","lid","cap","cover","closure","penutup","tudung","couvercle","bouchon","tapa","tapón"],["putih","white","blanc","blanche","blanco","blanca"],["hitam","black","noir","noire","negro","negra"],["merah","red","rouge","rojo","roja"],["biru","blue","bleu","bleue","azul"],["hijau","green","vert","verte","verde"],["kuning","yellow","jaune","amarillo","amarilla"],["perak","silver","silver colored","silver coloured","argenté","argentée","plateado","plateada"],["emas","gold","golden","doré","dorée","dorado","dorada"],["abu abu","gray","grey","gris","kelabu"],["merah muda","pink","rose","rosa","rosado","merah jambu"],["logam","metal","metallic","métallique","metálico","metálica"],["baja tahan karat","stainless steel","acier inoxydable","acero inoxidable","keluli tahan karat"],["plastik","plastic","plastique","plástico"],["karet","rubber","caoutchouc","goma","getah"],["silikon","silicone","silicona"],["kayu","wood","wooden","bois","madera"],["tebal","thick","thickness","épais","épaisseur","grueso","gruesa","espesor"],["tipis","thin","mince","delgado","delgada","nipis"],["pendek","short","court","courte","corto","corta"],["panjang","long","length","longue","largo","larga"],["kecil","small","little","petit","petite","pequeño","pequeña"],["besar","large","big","grand","grande"],["datar","flat","planar","plat","plano","plana","pipih","rata"],["melengkung","curved","bent","courbé","courbée","curvo","curva"],["lubang","hole","holes","opening","aperture","trou","trous","orifice","agujero","orificio","perforación"],["berlubang","perforated","perforé","perforée","perforado","perforada"],["ulir","thread","threaded","screw thread","filetage","fileté","rosca","roscado"],["sayat","slit","slot","notch","cut","fente","entaille","ranura","corte","hirisan"],["pegangan","handle","grip","gagang","pemegang","poignée","mango","asa"],["ujung","tip","end","extremity","hujung","pointe","extrémité","punta","extremo"],["rak","rack","holder","stand","support","porte","soporte","pemegang","penyangga"],["penjepit","clamp","clip","forceps","pince","pinza","pengapit"],["selang","hose","tubing","tuyau","manguera","hos"],["pipa","pipe","tube","tuyau","tubo","paip"],["tabung","tube","tubes","tubo","tubos"],["pelat","plate","plates","plaque","plaques","placa","placas"],["sumur","well","wells","puits","pocillo","pocillos","telaga"],["roda","wheel","wheels","caster","roulette","roue","rueda"],["sekrup","screw","screws","vis","tornillo","skru"],["baut","bolt","bolts","boulon","perno"],["mur","nut","nuts","écrou","tuerca"],["kabel","cable","wire","fil","câble","alambre","wayar"],["gulungan","coil","roll","spool","bobine","rouleau","bobina","rollo"],["cincin","ring","rings","anneau","anillo","gelang"],["penyegel","seal","sealing","joint","scellant","sello","sellado","pengedap"],["berlapis","layer","layers","layered","couche","capa","lapisan"],["berkilau","shiny","glossy","polished","brillant","brillante","mengilap","berkilat"],["dof","matte","matt","mat","mate","kusam"],["tekstur","texture","textured","textura","bertekstur"],["beralur","grooved","ribbed","rainuré","ranurado"],["vertikal","vertical","upright","tegak","menegak"],["horizontal","mendatar"],["kiri","left","gauche","izquierda"],["kanan","right","droite","derecha"],["tengah","middle","center","centre","central","milieu","centro"],["tepi","rim","border","edge","rebord","bord","borde","orilla"],["sambungan","connection","connector","joint","raccord","conexión","conector","penyambung"],["berwarna","colored","coloured","color","colour","couleur","coloré","colorido","warna"],["parfum","perfume","fragrance","fragancia","wangian"],["semprot","spray","atomizer","pulvérisateur","pulverizador","sembur","pengabus"],["aroma","scent","fragrance notes","senteur","arôme","nota","notas","bau"],["bunga","floral","flower","fleur","flor"],["buah","fruity","fruit","fruité","afrutado","buah buahan"],["manis","sweet","sucré","dulce"],["segar","fresh","frais","fraîche","fresco","fresca"],["kayu","woody","boisé","amaderado"],["vanila","vanilla","vanille","vainilla"],["musk","musc","almizcle"],["wanita","women","woman","female","femme","mujer","perempuan"],["pria","men","man","male","homme","hombre","lelaki"],["uniseks","unisex","mixte"],["miniatur","miniature","miniatura","mini"],["sampel","sample","échantillon","muestra"],["kemasan","packaging","package","emballage","envase","pembungkusan"],["kotak","box","boxes","boîte","caja","bekas"],["label","étiquette","etiqueta"],["cawan","dish","plate","coupelle","plato"],["pipet","pipette","pipeta"],["kuvet","cuvette","cubeta"],["penyaring","filter","filtre","filtro","penuras"],["corong","funnel","entonnoir","embudo"],["labu","flask","fiole","matraz","kelalang"],["mikroskop","microscope","microscopio"],["sentrifus","centrifuge","centrifugeuse","centrífuga"],["braket","bracket","équerre","soporte","pendakap"],["sudut","angle","angled","angular","angulaire","ángulo"],["penguat","gusset","reinforcement","rib","ribs","renfort","refuerzo"],["sirip","rib","ribs","nervure","nervures","nervadura"],["menghubungkan","connect","connects","connecting","relie","relier","conecta","unen"],["beberapa","several","multiple","plusieurs","varios"],["kaki","foot","feet","base","pied","pieds","pie","patas"],["tiga","three","trois","tres"],["dua","two","deux","dos"],["tingkat","tier","tiers","level","levels","étage","étages","niveau","niveles","escalonado","escalonada","bertangga","bertingkat"],["miring","angled","slanted","inclined","incliné","inclinado","condong"],["baji","wedge","coin","cuña"],["deret","row","rows","rangée","rangées","fila","filas","baris"],["berbibir","lipped","flanged","folded edges"],["klem","clamp","pince","abrazadera"],["mati","fixed","fixe","fijo","fija"],["daun","leaf","leaves","feuille","feuilles","hoja","hojas"],["lipat","fold","folds","folded","pleat","pleated","plis","plissé","plié","pliegues","plegada","plisada","berlipat"],["masker","mask","masque","mascarilla","topeng"],["elastis","elastic","elastics","élastique","élastiques","elástico","elásticas","elastik"],["buret","burette","bureta"],["keran","tap","stopcock","robinet","grifo","llave","valve","kran"],["ramping","slender","narrow","étroit","estrecho","langsing"],["tirus","tapered","tapering","effilé","effilée","cónica","cónico","meruncing"],["tali","strap","straps","tether","lanyard","cord","sangle","cordon","correa","cinta"],["pengikat","fastening","fastener","attache","sujeción"],["jingga","orange","oranye","naranja","oren","orange red"],["ungu","purple","violet","violette","morado","morada","púrpura"],["gesper","buckle","boucle","hebilla"],["lingkar","loop","boucle","lazo","gelung","lingkaran"],["wadah","container","récipient","conteneur","recipiente","contenedor","bekas"],["krem","cream","cream colored","crème","crema","beige"],["sisipan","insert","insertion","inserto","pièce insérée"],["arang","charcoal","charbon","carbón","grafit","graphite"],["menonjol","protruding","protrudes","projecting","saillant","sobresaliente"],["tolok","gauge","gage","jauge","medidor","pengukur"],["kedalaman","depth","profondeur","profundidad","dalam"],["mekanik","mechanical","mécanique","mecánico"],["lebar","wide","broad","large","ancho","ancha"],["bilah","blade","lame","hoja"],["pengunci","locking","lock","verrouillage","bloqueo","penguncian"],["perkakas","tool","tools","outil","herramienta","alat"],["berusuk","ribbed","nervuré","estriado","beralur"],["sumbat","plug","stopper","bouchon","tapón","penyumbat"],["kepala","head","tête","cabeza"],["polimer","polymer","polymère","polímero"],["rel","rail","guide rail","glissière","carril"],["koral","coral","corail"],["kisi","grille","grid","lattice","grill","rejilla","celosía","retícula"],["gelombang","wave","wavy","undulating","ondulé","ondulada","bergelombang","meliuk"],["menaik","rising","ascending","ascendant","ascendente","menanjak"],["bingkai","frame","framed","cadre","marco","rangka"],["segitiga","triangular","triangle","triangulaire","triángulo","segi tiga"],["persik","peach","pêche","melocotón","durazno"],["segi lima","pentagonal","pentagon","five sided","pentagone","pentágono"],["angkat","lift","lift off","removable","amovible","extraíble","angkat lepas"],["dasar","base","bottom","fond","fondo","alas","tapak"],["lap","wipe","wiper","cleaner","cleaning","nettoyant","limpiador"],["lensa","lens","lentille","lente"],["mawar","rose","pink","rosa","merah jambu"],["kenop","knob","button","bouton","perilla","tombol"],["bidang","field","area","pad","surface","zone","superficie"],["baki","tray","bac","plateau","bandeja","dulang"],["pewarnaan","staining","coloration","tinción"],["rendah","low","low lying","bas","basse","bajo","baja"],["dinding","wall","walls","paroi","parois","pared","paredes"],["muda","light","pale","clair","claire","claro","clara","pucat"],["berbibir","rimmed","bordé","rebordeado"],["bulat","round","rond","redondo","redondos"]];
  const photoStop=new Set('a an the of for with in on at by to as is are this that these those has have one and or from its it includes include shows shown visible details featuring feature features containing de du des le la les un une et en avec sur dans au aux par pour est sont ce cette ces qui que d l el los las una unos unas y con del por para se su sus es son sobre que una di pada dengan yang dan atau dari untuk oleh satu sebuah ada ialah adalah antara kelihatan terlihat tampak berbentuk bentuk mempunyai memiliki terdapat menampilkan menunjukkan termasuk bahagian bagian ciri perincian bentuk warna berwarna'.split(' '));
  // A phrase can be used in more than one sense. Keep every narrow equivalence rather than merging concepts transitively.
  const photoTerms=(()=>{
    const phrases=new Map();let max=1;
    const put=(value,key)=>{const term=normalize(value);if(!term)return;const words=term.split(' ');if(words.length>5)return;max=Math.max(max,words.length);let found=phrases.get(term);if(!found)phrases.set(term,found=new Set());found.add(key);};
    photoLexicon.forEach((group,i)=>group.forEach(value=>put(value,'~'+i)));
    const existing=globalThis.DiracProductLocales?.labSearchGroups?.()||[];
    existing.forEach((group,i)=>{if(group[0].length>2 && group.length>=3 && group[0].split(' ').length<=4)group.forEach(value=>put(value,'!'+i));});
    return {phrases,max};
  })();
  const photoWords=value=>{
    const words=searchableText(value).split(' ').filter(Boolean),out=new Set();
    for(let i=0;i<words.length;i++){
      const w=words[i];if(!photoStop.has(w))out.add(w);
      for(let n=1;n<=photoTerms.max&&i+n<=words.length;n++){
        const key=words.slice(i,i+n).join(' '),hits=photoTerms.phrases.get(key);
        if(hits)for(const concept of hits)out.add(concept);
      }
    }
    return out;
  };
  const sourcePhotoFields=p=>{
    const extra=p.imageFile&&Object.prototype.hasOwnProperty.call(recoveredPhotoCopy,p.imageFile)?recoveredPhotoCopy[p.imageFile]:null;
    const verified=extra&&extra[0]===String(p.id)?extra.slice(1):[];
    const rawName=p.catalogSearch?.[0]||p.name||p.title;
    const titles=[...new Set([p.sourceName,p.catalogSearch?.[0],p.catalogKey?.startsWith('l')?p.catalogSearch?.[1]:null,rawName,verified[0],p.name].filter(v=>typeof v==='string'&&v))];
    const captions=[...new Set([verified[1],p.catalogVisual,p.workbookCaption,p.locales?.id?.caption,p.locales?.id?.summary,p.desc].filter(v=>typeof v==='string'&&v).map(v=>v.slice(0,1000)))];
    return {titles,captions};
  };
  function photoLookup(rows,productOf){
    let task,state;
    const ready=()=>{
      if(task)return task;
      task=(async()=>{
        const postings=new Map(),titles=new Map();let deadline=Date.now()+12;
        const put=(map,terms,i)=>{for(const term of terms){let list=map.get(term);if(!list)map.set(term,list=[]);list.push(i);}};
        for(let i=0;i<rows.length;i++){
          const p=productOf(rows[i]),source=sourcePhotoFields(p);
          // Keep the original text, all available stored title/summary languages, and visual captions. No long boilerplate index.
          const localeTitles=[],localeCaptions=[];
          if(p.locales)for(const lang of searchLanguages){const v=p.locales[lang];if(v?.title)localeTitles.push(v.title);if(v?.summary)localeCaptions.push(v.summary);}
          const title=photoWords([...new Set([...source.titles,...localeTitles])].join(' ')),body=photoWords([...new Set([...source.captions,...localeCaptions])].join(' '));
          put(titles,title,i);put(postings,new Set([...title,...body]),i);
          if((i&127)===127&&Date.now()>=deadline){await new Promise(resolve=>setTimeout(resolve,0));deadline=Date.now()+12;}
        }
        const lengths=new Map();for(const word of postings.keys()){if(!/^[a-z]{4,35}$/.test(word))continue;const size=word.length;let list=lengths.get(size);if(!list)lengths.set(size,list=[]);list.push(word);}
        const IndexArray=rows.length<=65536?Uint16Array:Uint32Array;for(const map of [postings,titles])for(const [word,list] of map)if(list.length>=16)map.set(word,IndexArray.from(list));
        state={postings,titles,lengths};return true;
      })().catch(()=>{state=undefined;task=undefined;return false;});return task;
    };
    const match=raw=>{
      if(!state)return new Map();
      const tokens=searchableText(raw).split(' ').filter(w=>w&&!photoStop.has(w));
      if(tokens.length<2)return new Map();
      // For pasted catalogue descriptions the opening contains the identifying text, not generic ordering boilerplate.
      const opening=tokens.slice(0,48),groups=[];
      const used=new Set();let corrected=0;
      for(let i=0;i<opening.length;i++){
        let aliases=[],width=1;
        for(let n=Math.min(photoTerms.max,opening.length-i);n>=1;n--){const c=photoTerms.phrases.get(opening.slice(i,i+n).join(' '));if(c){aliases=[...c];width=n;break;}}
        const literal=opening.slice(i,i+width).join(' ');if(width===1)aliases.push(literal);
        i+=width-1;
        const concepts=aliases.filter(word=>word.startsWith('~')||word.startsWith('!'));const signature=(concepts.length?concepts:aliases).slice().sort().join('|');if(!aliases.length||used.has(signature))continue;used.add(signature);
        const hit=new Set();for(const word of aliases)for(const id of state.postings.get(word)||[])hit.add(id);
        if(!hit.size&&width===1&&corrected<10&&/^[a-z]{4,35}$/.test(literal)){
          corrected++;const n=literal.length,half=Math.max(1,Math.floor((n-2)/2));let best=Infinity,choices=[];
          for(const size of [n-1,n,n+1])for(const label of state.lengths.get(size)||[]){
            if(label.slice(0,half)!==literal.slice(0,half)&&label.slice(-half)!==literal.slice(-half))continue;
            const cost=distance(literal,label,1);if(cost>1||cost>best)continue;if(cost<best){best=cost;choices=[];}choices.push(label);
          }
          if(choices.length&&choices.length<=8)for(const label of choices){aliases.push(label,...(photoTerms.phrases.get(label)||[]));for(const term of [label,...(photoTerms.phrases.get(label)||[])])for(const id of state.postings.get(term)||[])hit.add(id);}
        }
        if(!hit.size)continue;
        // Very common boilerplate words contribute little, but numbers are never autocorrected.
        const weight=Math.max(.1,Math.log((rows.length+1)/(hit.size+1)));
        groups.push({hit,aliases,weight,literal});
      }
      if(groups.length<2)return new Map();
      const total=groups.reduce((sum,g)=>sum+g.weight,0),scores=new Map();
      for(const g of groups){
        const titleSet=new Set();for(const word of g.aliases)for(const id of state.titles.get(word)||[])titleSet.add(id);
        for(const id of g.hit){let v=scores.get(id);if(!v)scores.set(id,v=[0,0,0,0]);v[0]+=g.weight;v[1]++;if(titleSet.has(id)){v[2]+=g.weight;v[3]++;}}
      }
      const numeric=quantityTerms(raw),ranked=[];
      for(const [id,v] of scores){
        if(v[1]<Math.min(3,groups.length)||v[0]<total*.62||v[3]<1)continue;
        const p=productOf(rows[id]);if(numeric.length){const q=quantityTerms([...sourcePhotoFields(p).titles,...sourcePhotoFields(p).captions,p.size,p.volume].filter(Boolean).join(' '));if(numeric.some(n=>!q.includes(n)))continue;}
        // Only return sufficiently supported candidates, and rank identifying title terms above generic visual terms.
        ranked.push([id,v[0]+v[2]*.35,v[0]/total]);
      }
      ranked.sort((a,b)=>b[1]-a[1]||b[2]-a[2]||a[0]-b[0]);
      if(!ranked.length)return new Map();
      const best=ranked[0][1],threshold=best*.93;
      return new Map(ranked.filter(v=>v[1]>=threshold).slice(0,100).map(v=>[rows[v[0]],-30+(best-v[1])]));
    };
    return {ready,match};
  }

  function titleLookup(rows, productOf, legacyNames, legacyCopy) {
    let task, state;
    const fold=value=>compact(searchableText(value));
    const addLabel=(map,key,value)=>{const values=map.get(key);if(values)values.push(value);else map.set(key,[value]);};
    const edge=(length,k,side,value)=>length+':'+k+':'+side+':'+value;
    const oneEdit=(a,b)=>{
      if(a===b||Math.abs(a.length-b.length)>1)return false;
      let i=0;while(i<a.length&&a[i]===b[i])i++;
      const letter=c=>/^\p{L}$/u.test(c||'');
      if(a.length===b.length){
        return (letter(a[i])&&letter(b[i])&&a.slice(i+1)===b.slice(i+1))||
          (letter(a[i])&&letter(a[i+1])&&a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
      }
      return a.length>b.length?letter(a[i])&&a.slice(i+1)===b.slice(i):letter(b[i])&&a.slice(i)===b.slice(i+1);
    };
    const ready=()=>{
      if(task)return task;
      task=(async()=>{
        const i18n=globalThis.SiteCoreI18n;
        await i18n?.settled?.();
        if(i18n?.searchReady)await i18n.searchReady();
        const labels=new Map(),edges=new Map(),lengths=new Map(),memo=new Map(),ordered=new Map(),formsMemo=new Map();
        const digitLengths=new Map();lengths.set('byDigits',digitLengths);
        let maxLength=0;
        const signatureText=text=>text.split(/\s+/).filter(word=>word&&!/^(?:a|an|the|with|of|de|du|des|le|la|les|un|une|el|los|las|con|del|dan|dengan|yang)$/.test(word)).sort().join(' ');
        const signature=value=>signatureText(searchableText(value));
        const forms=value=>{let cached=formsMemo.get(value);if(cached)return cached;const text=searchableText(value);cached=[compact(text),compact(normalize(value)),quantityTerms(value).sort().join('|'),signatureText(text)];if(formsMemo.size<30000)formsMemo.set(value,cached);return cached;};
        const translate=(value,lang)=>{
          if(!value||lang==='id')return value;
          const key=lang+'\0'+value;
          if(memo.has(key))return memo.get(key);
          const result=i18n?.searchText?.(value,lang)||value;
          if(memo.size<50000)memo.set(key,result);
          return result;
        };
        let stop=Date.now()+12;
        for(let i=0;i<rows.length;i++){
          const row=rows[i],p=productOf(row);
          const localized=p.catalogKey&&p.localize?searchLanguages.map(lang=>p.localize(lang,true)):null;
          const primary=localized&&p.catalogKey.startsWith('p')?localized[searchLanguages.indexOf(i18n?.language?.()||document.documentElement.getAttribute('data-dirac-ui-lang')||new URLSearchParams(location.search).get('lang')||document.documentElement.lang)]?.name||localized[0].name:p.title;
          const names=localized?[primary,p.catalogSearch?.[0],...localized.flatMap(v=>[v.name,v.title])]:legacyNames(p,translate);
          names.push(...sourcePhotoFields(p).titles,p.name,p.alternateName,...(p.catalogSearch||[]),...searchLanguages.flatMap(lang=>[p.locales?.[lang]?.title,p.locales?.[lang]?.name]));
          if(p.unbrandedIllustration && p.sourceName==='Stoples Kaca Bersegi Tutup Putih' && /clear glass/i.test(p.locales?.en?.summary||''))names.push('Square Glass Jar with White Lid','Clear Square Glass Jar with White Lid');
          if(p.unbrandedIllustration && p.id===45657 && p.imageFile==='buslab507.webp')names.push('Aluminium Fin Heat Sink','Aluminum Fin Heat Sink','Dissipateur thermique à ailettes en aluminium','Disipador de calor de aletas de aluminio','Penyejuk haba bersirip aluminium');
          const variants=new Map();
          for(const value of new Set(names)){
            if(!value)continue;
            const [key,literal,quantities,sig]=forms(value);
            if(!key)continue;
            if(sig.includes(' '))addLabel(ordered,sig,{row,quantities});
            for(const label of new Set([key,literal])){
              if(!label)continue;
              const prior=variants.get(label)||new Set();prior.add(quantities);variants.set(label,prior);
            }
          }
          for(const [label,quantities] of variants){
            let group=labels.get(label);
            if(!group){
              group=[];labels.set(label,group);const n=label.length;maxLength=Math.max(maxLength,n);
              addLabel(lengths,n,label);addLabel(digitLengths,n+':'+label.replace(/[^0-9]/g,''),label);
              for(const k of new Set([n-1,n,n+1].map(size=>Math.floor((size-2)/2))))if(k>0){
                addLabel(edges,edge(n,k,'a',label.slice(0,k)),label);
                addLabel(edges,edge(n,k,'z',label.slice(-k)),label);
              }
            }
            group.push({row,quantities});
          }
          if((i&63)===63&&Date.now()>=stop){await new Promise(resolve=>setTimeout(resolve,0));stop=Date.now()+12;}
        }
        formsMemo.clear();state={labels,edges,lengths,ordered,signature,maxLength,translate};return true;
      })().catch(()=>{task=undefined;state=undefined;return false;});
      return task;
    };
    const copies=new Map();
    const cleanCopy=value=>String(value??'').replace(/(?<=\p{L})[\u200B-\u200D\uFEFF@#$*?!_~^=|]+(?=\p{L})/gu,'');
    const copyKeys=value=>{const text=cleanCopy(value);return Array.from(new Set([fold(text),compact(normalize(text))])).filter(Boolean);};
    const copyFor=(row,lang)=>{
      let cache=copies.get(row);
      if(!cache){if(copies.size>=256)copies.delete(copies.keys().next().value);cache=new Map();copies.set(row,cache);}
      if(cache.has(lang))return cache.get(lang);
      const p=productOf(row),out=new Set(),c=p.catalogKey&&p.localize?p.localize(lang):null;
      const parts=c?[c.summary,Array.isArray(c.description)?c.description.join(' '):c.description]:legacyCopy?legacyCopy(p,lang,state.translate):[p.locales?.[lang]?.summary,p.locales?.[lang]?.description||p.longDescription||p.longDesc||p.desc];
      const [summary,description]=parts;
      const localized=p.locales?.[lang],localizedDescription=Array.isArray(localized?.description)?localized.description.join(' '):localized?.description;
      const photo=sourcePhotoFields(p);
      for(const value of photo.captions.slice(0,4))for(const key of copyKeys(value))out.add(key);
      for(const value of [summary,description,[summary,description].filter(Boolean).join(' '),localized?.summary,localizedDescription,localized?.caption,...String(description||'').split(/\n\s*\n/),...String(localizedDescription||'').split(/\n\s*\n/)]){
        const shown=p.catalogKey?DiracCatalogImport.publicText(value,p.catalogKey.toUpperCase()):value;
        for(const key of copyKeys(shown))out.add(key);
      }
      if(lang==='en'&&p.unbrandedIllustration&&p.id===45657&&p.imageFile==='buslab507.webp')for(const value of ['A silver-colored metal heat sink with rows of straight parallel fins.','A silver-coloured metal cooler with straight parallel fins.'])for(const key of copyKeys(value))out.add(key);
      const result=[...out];cache.set(lang,result);return result;
    };
    // Prefer the complete title and verify the descriptive portion independently. No eagerly expanded description index.
    const combinedMatch=(raw,exactOnly=false,allowMulti=false)=>{
      const language=globalThis.SiteCoreI18n?.language?.()||'id',langs=[language,...searchLanguages.filter(l=>l!==language)];
      const cleaned=cleanCopy(raw),variants=Array.from(new Set([searchableText(raw),normalize(raw),...(cleaned===raw?[]:[searchableText(cleaned),normalize(cleaned)])]));
      const prefixes=[],seen=new Set();
      for(const variant of variants){
        const tokens=variant.split(' ').filter(Boolean),query=compact(variant);let prefix='';
        for(let i=0;i<tokens.length-1&&prefix.length<=state.maxLength+1;i++){
          prefix+=tokens[i];const tail=query.slice(prefix.length),key=prefix+'\0'+tail;
          if(prefix.length>state.maxLength+1||!tail.length||seen.has(key))continue;
          seen.add(key);prefixes.push({prefix,tail});
        }
      }
      prefixes.sort((a,b)=>b.prefix.length-a.prefix.length);
      const exact=prefixes.filter(p=>state.labels.has(p.prefix));
      const digits=s=>s.replace(/[^0-9]/g,'');
      const scoreCopy=(tail,body,fuzzy)=>{
        if(body===tail)return 0;
        if(tail.length>=8&&body.startsWith(tail))return 1;
        if(tail.length>=48&&body.includes(tail))return 2;
        if(!fuzzy||tail.length<8)return Infinity;
        const radius=Math.min(10,Math.max(1,Math.floor(tail.length/3)));
        if(Math.abs(body.length-tail.length)<=radius&&digits(body)===digits(tail)){
          const cost=distance(tail,body,radius);if(cost<=radius)return 2+cost;
        }
        if(body.length>tail.length&&tail.length>=16){const chunk=body.slice(0,tail.length);if(digits(chunk)===digits(tail)){const cost=distance(tail,chunk,radius);if(cost<=radius)return 3+cost;}}
        return Infinity;
      };
      const evaluate=(pairs,fuzzy)=>{
        const best=new Map();let bestRank=Infinity,matchedLength=0;
        for(const pair of pairs){
          const {label,tail,edits}=pair;
          // A complete body match under the longest title is sufficient; avoid testing common short prefixes.
          if(bestRank===-100&&edits===0&&label.length<matchedLength)break;
          const entries=state.labels.get(label)||[];
          for(const entry of entries){
            const row=entry.row;let score=Infinity;
            for(const lang of langs){
              for(const body of copyFor(row,lang)){score=Math.min(score,scoreCopy(tail,body,fuzzy));if(score===0)break;}
              if(score===0)break;
            }
            if(Number.isFinite(score)){const rank=-100+edits*15+score;if(rank<(best.get(row)??Infinity))best.set(row,rank);if(rank<bestRank){bestRank=rank;matchedLength=label.length;}}
          }
        }
        return new Map([...best].filter(([,score])=>score===bestRank));
      };
      const pairs=exact.map(({prefix,tail})=>({label:prefix,tail,edits:0}));
      let result=evaluate(pairs,false);if(result.size||exactOnly)return result;
      // A misspelled title with an exact pasted description must outrank a different product's similar description.
      const fuzzyPairs=[];
      for(const {prefix,tail} of prefixes){
        const n=prefix.length;if(n<2)continue;
        const k=Math.floor((n-2)/2),candidates=new Set();
        for(const size of [n-1,n,n+1]){
          const lists=k>0?[state.edges.get(edge(size,k,'a',prefix.slice(0,k))),state.edges.get(edge(size,k,'z',prefix.slice(-k)))]:[state.lengths.get(size)];
          for(const list of lists)if(list)for(const label of list)candidates.add(label);
        }
        for(const label of candidates)if(oneEdit(prefix,label))fuzzyPairs.push({label,tail,edits:1});
      }
      result=evaluate(fuzzyPairs,false);if(result.size)return result;
      result=evaluate(pairs,true);if(result.size)return result;
      result=evaluate(fuzzyPairs,true);if(result.size)return result;
      if(!allowMulti)return result;
      // Only accept a multi-edit title when its independent descriptive tail also matches.
      // Prefer longest plausible title prefixes; keep the amount of synchronous work bounded.
      const multi=prefixes.filter(({prefix,tail})=>prefix.length>=9&&tail.length>=16&&prefix.length<=state.maxLength+10).slice(0,12).flatMap(({prefix,tail})=>globalThis.DiracCatalogMatcher.nearestLabels(prefix,state.lengths,state.edges,edge,oneEdit).filter(([,edits])=>edits>1).map(([label,edits])=>({label,tail,edits})));
      result=evaluate(multi,false);if(result.size)return result;
      return evaluate(multi,true);
    };
    const match=(raw,exactOnly=false)=>{
      raw=String(raw??'').slice(0,8192);
      const hits=new Map();if(!state)return hits;
      const cleaned=String(raw??'').replace(/(?<=\p{L})[\u200B-\u200D\uFEFF@#$*?!_~^=|]+(?=\p{L})/gu,'');
      const queries=new Set([fold(raw),compact(normalize(raw)),fold(cleaned),compact(normalize(cleaned))]),quantities=quantityTerms(cleaned).sort().join('|');
      const accept=(label,score)=>{
        for(const entry of state.labels.get(label)||[]){
          if(quantities&& !entry.quantities.has(quantities))continue;
          if(score<(hits.get(entry.row)??Infinity))hits.set(entry.row,score);
        }
      };
      for(const query of queries)if(query)accept(query,-6);
      if(hits.size){
        // Exact valid titles retain priority. A single-letter collision is shown below them,
        // never silently replacing a different valid catalogue item.
        const eligible=label=>!quantities||(state.labels.get(label)||[]).some(entry=>entry.quantities.has(quantities));
        queries.forEach(query=>{if(query&&state.labels.has(query))globalThis.DiracCatalogMatcher.nearestLabels(query,state.lengths,state.edges,edge,oneEdit,1,eligible).forEach(([label,score])=>accept(label,score));});
        return hits;
      }
      if(String(raw??'').length>=16){const combined=combinedMatch(raw,exactOnly);if(combined.size)return combined;}
      for(const entry of state.ordered.get(state.signature(cleaned))||[])if(!quantities||entry.quantities===quantities)hits.set(entry.row,-5);
      if(hits.size||exactOnly)return hits;
      for(const query of queries){
        if(!query||query.length>state.maxLength+10)continue;
        const eligible=label=>!quantities||(state.labels.get(label)||[]).some(entry=>entry.quantities.has(quantities));
        const near=globalThis.DiracCatalogMatcher.nearestLabels(query,state.lengths,state.edges,edge,oneEdit,10,eligible);
        near.forEach(([label,score])=>{if(eligible(label))accept(label,score);});
      }
      if(hits.size){const best=Array.from(hits.values()).reduce((min,score)=>Math.min(min,score),Infinity);return new Map([...hits].filter(([,score])=>score===best));}
      return cleaned.split(/\s+/).length>=4?combinedMatch(raw,false,true):hits;
    };
    return {ready,match,isReady:()=>Boolean(state)};
  }

  const brandKey=value=>normalize(value).replace(/ /g,'');
  const brandIs=(product,value)=>{
    const key=brandKey(value);if(!key)return false;
    const declared=[product.confirmedBrand,product.brand].filter(Boolean);
    if(declared.length)return declared.some(brand=>brandKey(brand)===key);
    return (key==='biologix'||key==='himedia')&&normalize(product.catalogSearch?.[0]||product.title).startsWith(key+' ');
  };
  function index(rows, productOf, getLanguage, legacyFields, legacyNames, legacyCopy) {
    const names=legacyNames?titleLookup(rows,productOf,legacyNames,legacyCopy):null;
    const photos=legacyNames?photoLookup(rows,productOf):null;
    const captionMatches=async(raw,filter)=>{
      if(!photos||!await photos.ready())return new Map();
      const candidates=photos.match(raw);if(!candidates.size)return candidates;
      const scoped=Array.from(candidates.keys()).filter(filter||(()=>true));if(!scoped.length)return new Map();
      const local=titleLookup(scoped,productOf,legacyNames,legacyCopy);
      if(await local.ready()){const exact=local.match(raw);if(exact.size)return exact;}
      return new Map(scoped.map(row=>[row,candidates.get(row)]));
    };
    const brandMatches=raw=>{
      const key=brandKey(raw);if(!key)return null;
      const found=rows.filter(row=>brandIs(productOf(row),key));
      return found.length?new Map(found.map(row=>[row,0])):null;
    };
    const withNames=engine=>{
      const fastMatches=async(raw,filter,valid=()=>true)=>{
        const brand=brandMatches(raw);
        if(brand)return new Map([...brand].filter(([row])=>filter(row)));
        if(!await engine.ready()||!valid())return null;
        const scope=hits=>new Map([...hits].filter(([row])=>filter(row)));
        const literal=scope(engine.literal(raw));
        if(literal.size){
          if([...literal.values()].some(score=>score<=-5))return scope(engine.exact(raw));
          if(legacyNames&&literal.size<=128&&String(raw).trim().split(/\s+/).length>=4){
            const local=titleLookup([...literal.keys()],productOf,legacyNames,legacyCopy);
            if(await local.ready()&&valid()){const found=local.match(raw,true);if(found.size)return found;}
          }
          return literal;
        }
        if(!valid())return null;
        const exact=scope(engine.exact(raw));if(exact.size)return exact;
        const similar=scope(engine.similar(raw));
        if(similar.size&&legacyNames&&similar.size<=128&&String(raw).trim().split(/\s+/).length>=2){
          const local=titleLookup([...similar.keys()],productOf,legacyNames,legacyCopy);
          if(await local.ready()&&valid()){const found=local.match(raw);if(found.size)return found;}
        }
        return similar.size?similar:null;
      };
      return Object.assign(engine,{brandMatches,fastMatches},names?{namesReady:names.ready,nameMatches:names.match,namesBuilt:names.isReady,photoReady:photos.ready,photoMatches:photos.match,captionMatches}:{});
    };
    const added=[], original=[];
    for(const row of rows)(productOf(row).descriptionMode==='verified_product_v1'?added:original).push(row);
    if(rows.length===(/\/laboratorium(?:\.html)?\/?$/.test(location.pathname)?searchIndexAssets.lab.rows:searchIndexAssets.perfume.rows)||!added.length || !original.length)return withNames(indexGroup(rows,productOf,getLanguage,legacyFields));
    const groups=[indexGroup(original,productOf,getLanguage,legacyFields),indexGroup(added,productOf,getLanguage,legacyFields)];
    const combined=(method,query)=>{
      const hits=new Map();
      const missing=[];
      for(const group of groups){
        const result=group[method](query);
        if(!result?.size)missing.push(group);
        else for(const [row,score] of result)if(score<(hits.get(row)??Infinity))hits.set(row,score);
      }
      if(method==='exact' && hits.size && !Array.from(hits.values()).some(score=>score<=-5)){
        for(const group of missing)for(const [row,score] of group.fuzzyTitles(query))hits.set(row,score);
      }
      return hits;
    };
    const lists=(method,query)=>{const hits=groups.flatMap(group=>group[method](query)||[]);return hits.length?hits:null;};
    return withNames({
      ready:()=>groups[0].ready().then(first=>groups[1].ready().then(second=>Boolean(first&&second))),
      direct:query=>lists('direct',query),preview:query=>lists('preview',query),quickExact:query=>lists('quickExact',query),
      byAssetNumber:query=>{const result=combined('byAssetNumber',query);return result.size?result:null;},
      literal:query=>combined('literal',query),exact:query=>combined('exact',query),similar:query=>combined('similar',query)
    });
  }

  function indexGroup(rows, productOf, getLanguage, legacyFields) {
    const ids = new Map(), byNumber = new Map(), quickNames = new Map(), rowNumbers=new Map(rows.map((row,i)=>[row,i]));
    for (const row of rows) {
      const product = productOf(row);
      const aliases = product.catalogSearch || [];
      const name = compact(normalize(product.catalogKey ? aliases[0] : product.title));
      if (name) {
        const names=new Set([name,compact(searchableText(product.catalogKey ? aliases[0] : product.title))]);
        if(product.sourceName)names.add(compact(searchableText(product.sourceName)));
        if(product.unbrandedIllustration&&product.sourceName==='Stoples Kaca Bersegi Tutup Putih'&&/clear glass/i.test(product.locales?.en?.summary||'')){names.add(compact(searchableText('Square Glass Jar with White Lid')));names.add(compact(searchableText('Clear Square Glass Jar with White Lid')));}
        if(product.locales)for(const code of searchLanguages) {
          const title=product.locales[code]?.title || product.locales[code]?.name;
          if(title){names.add(compact(searchableText(title)));names.add(compact(normalize(title)));}
        }
        for(const label of names)if(label)add(quickNames,label,row);
        if (product.catalogVisual) {
          const captions=new Set([name+compact(normalize(product.catalogVisual)),compact(searchableText(product.catalogKey ? aliases[0] : product.title))+compact(searchableText(product.catalogVisual))]);
          for(const label of captions)add(quickNames,label,row);
        }
      }
      const identifiers = new Set();
      for (const value of [product.catalogKey, String(product.id ?? ''), product.code, product.catalogNumber,
        product.internalSku, product.sourceProductId, product.imageFile, ...aliases]) {
        if (typeof value !== 'string' || !value) continue;
        const id = compact(normalize(value.replace(/\.webp$/i, '')));
        if (/^[a-z0-9]+$/.test(id) && /\d/.test(id) && !/\s/.test(value)) identifiers.add(id);
        const file = (product.catalogKey || product.descriptionMode==='verified_product_v1') && /^(.*?)(\d+)\.webp$/i.exec(value);
        if (file) {
          let families = byNumber.get(file[2]);
          if (!families) byNumber.set(file[2], families = new Map());
          add(families, compact(normalize(file[1])), row);
        }
      }
      for (const id of identifiers) add(ids, id, row);
    }

    function documentFields(product, lang) {
      if(product.descriptionMode==='verified_product_v1') {
        const locales=searchLanguages.map(code=>product.locales[code]);
        const names=[product.locales[lang].title,product.title,product.sourceName,product.catalogNumber,product.internalSku,product.imageFile,...locales.map(entry=>entry.title)];
        const focus=[product.brand, ...locales.flatMap(entry=>[entry.title,entry.category,entry.subcategory,entry.keywords,entry.summary])];
        // Illustration descriptions are assembled only for a product detail view.
        const text = product.unbrandedIllustration ? focus : [...focus,...locales.map(entry=>entry.description)];
        return {names,text,focus};
      }
      if (!product.catalogKey) {
        const result=legacyFields ? legacyFields(product, lang, translate) : {names:[product.title], text:[]};
        const lab=product.category==='Alat'||product.category==='Bahan';
        const focus=[product.title,product.brand,product.size,product.concentration,product.category,product.workbookCaption,product.desc].filter(Boolean);
        const aliases=lab?aliasesFor(focus.join(' ')):[];
        return {names:result.names,text:result.text.concat(focus,concentrationAliases(product.concentration),aliases),focus:[...result.names,...focus,...(result.focus||[]),...aliases]};
      }
      const current = product.localize ? product.localize(lang) : product.catalogLocale?.() || {};
      const fields = locale => [locale.name || locale.title, locale.summary, locale.alt, locale.keywords, locale.category,
        ...(locale.description || []), ...(locale.facts || []).map(pair => pair.slice(0,2).join(' '))];
      const others = product.localize ? searchLanguages.filter(code=>code!==lang).map(code=>product.localize(code)) : [];
      const originalNames=product.catalogSearch || [];
      const visual=product.catalogKey.startsWith('l')?aliasesFor([originalNames[0],product.catalogVisual].filter(Boolean).join(' ')):[];
      return {names:[current.name || current.title, ...originalNames, product.catalogKey,...others.map(locale=>locale.name || locale.title)],
        text:[product.catalogVisual, product.catalogKey?'':product.brand, product.size, product.ref, product.target, product.concentration, product.category,concentrationAliases(product.concentration), ...fields(current), ...others.flatMap(fields),...visual],
        focus:[...originalNames,current.name,current.summary,current.alt,...others.flatMap(locale=>[locale.name,locale.summary,locale.alt]),product.catalogVisual,...visual]};
    }

    const RowIndex = rows.length <= 65536 ? Uint16Array : Uint32Array;
    // Search-only, bounded memoization. No persistence, network requests or authorization changes.
    const textMemo=new Map(), aliasMemo=new Map(), translationMemo=new Map();
    function termList(value) {
      const raw=String(value??'');if(!raw)return [];
      const saved=textMemo.get(raw);if(saved)return saved;
      const units=unitText(raw);
      const terms=[...new Set(normalize(units).split(' ').filter(Boolean).concat(Array.from(units.matchAll(/(?<!\d)(?<!\d[.,])(\d+(?:[.]\d+)?)\s+(ml|ul|mm|cm|mg|kg|g|l)(?![\p{L}\p{N}_])/giu),m=>m[1]+'@'+m[2].toLowerCase())))];
      if(raw.length<=1600){if(textMemo.size>=16000)textMemo.clear();textMemo.set(raw,terms);}
      return terms;
    }
    function addText(terms,values) {
      const distinct=new Set();
      for(const value of values.flat(Infinity))if(value!==null&&value!==undefined&&value!==''){
        for(const part of String(value).split(/\n+/))if(part)distinct.add(part);
      }
      for(const part of distinct)for(const term of termList(part))terms.add(term);
    }
    const translate=(value,code)=>{
      if(!value||code==='id')return value;
      const key=code+'\0'+value;
      if(translationMemo.has(key))return translationMemo.get(key);
      const translated=globalThis.SiteCoreI18n?.searchText?.(value,code)||value;
      if(String(value).length<=1600){if(translationMemo.size>=16000)translationMemo.clear();translationMemo.set(key,translated);}
      return translated;
    };
    const aliasesFor=value=>{
      if(aliasMemo.has(value))return aliasMemo.get(value);
      const aliases=labAliases(value);if(value.length<=600&&aliasMemo.size<6000)aliasMemo.set(value,aliases);
      return aliases;
    };
    function addIndex(table,word,index,Type=RowIndex) {
      const previous=table.get(word);
      if (previous === undefined) { table.set(word,index); return; }
      if (typeof previous === 'number') { table.set(word,[previous,index]); return; }
      if (Array.isArray(previous)) {
        if (previous.length < 24) { previous.push(index); return; }
        const buffer=new Type(48);
        buffer.set(previous);
        buffer[previous.length]=index;
        table.set(word,{buffer,used:previous.length+1});
        return;
      }
      if (previous.used===previous.buffer.length) {
        const buffer=new Type(previous.used*2);
        buffer.set(previous.buffer);
        previous.buffer=buffer;
      }
      previous.buffer[previous.used++]=index;
    }
    function scoreIndices(scores,hits,score) {
      if (typeof hits === 'number') { const row=rows[hits]; if (score < (scores.get(row) ?? Infinity)) scores.set(row,score); return; }
      for (const index of hits) { const row=rows[index]; if (score < (scores.get(row) ?? Infinity)) scores.set(row,score); }
    }
    let state;
    const yieldTurn = () => new Promise(resolve => setTimeout(resolve,0));
    function ready() {
      const language = getLanguage();
      if (state) return state.promise;
      const data = {language, labels:new Map(), words:new Map(), body:new Map(), focus:new Map(), names:[], grams:new Map(), labelNames:[]};
      state = data;
      data.promise = (async () => {
        await globalThis.SiteCoreI18n?.settled?.();
        const localeReady=await globalThis.SiteCoreI18n?.searchReady?.().catch(()=>{});
        const snapshot=Array.isArray(localeReady)&&localeReady[0]===true&&globalThis.SiteCoreI18n?.ready?.()===true?await loadSearchIndex(rows,productOf,language):null;
        if (state !== data) return false;
        if(snapshot) {
          data.labels=snapshot.labels;data.words=snapshot.words;data.body=snapshot.body;
          data.focus=snapshot.focus;data.names=snapshot.names;
        }
        let stop = Date.now() + 12;
        if(!snapshot) {
        for (let i = 0; i < rows.length; i++) {
          if (state !== data) return false;
          const fields = documentFields(productOf(rows[i]), language);
          const names = new Set(), terms = new Set();
          for (const value of new Set(fields.names.concat(String(productOf(rows[i]).id ?? '')))) {
            const text = searchableText(value);
            if (!text) continue;
            names.add(compact(text));
            const literal=normalize(value);
            names.add(compact(literal));
            for(const word of literal.split(' '))terms.add(word);
            for (const word of termList(value)) terms.add(word);
          }
          data.names[i] = compact(searchableText(fields.names[0]));
          for (const name of names) addIndex(data.labels, name, i);
          for (const term of terms) addIndex(data.words, term, i);
          addText(terms,fields.text);
          for (const term of terms) addIndex(data.body, term, i);
          const focusTerms=new Set();addText(focusTerms,fields.focus);
          for(const term of focusTerms)addIndex(data.focus,term,i);
          if (i % 32 === 31 && Date.now() >= stop) {
            await yieldTurn();
            stop = Date.now() + 12;
          }
        }
        }
        data.labelNames=Array.from(data.labels.keys());
        data.maxLabelLength=data.labelNames.reduce((max,label)=>Math.max(max,label.length),0);
        data.letterCounts=new Uint16Array(data.labelNames.length*8);
        data.namedByLength=new Map();
        for(let i=0;i<data.labelNames.length;i++){
          const label=data.labelNames[i];add(data.namedByLength,label.length,i);
          for(let c=0;c<label.length;c++)data.letterCounts[8*i+(label.charCodeAt(c)&7)]++;
          if((i&1023)===1023 && Date.now()>=stop){await yieldTurn();stop=Date.now()+12;}
        }
        {
        const LabelIndex=data.labelNames.length<=65536 ? Uint16Array : Uint32Array;
        for (let index=0;index<data.labelNames.length;index++) {
          const label=data.labelNames[index];
          const grams=new Set();
          for (let j=0;j+2<label.length;j++) grams.add(label.slice(j,j+3));
          for (const gram of grams) addIndex(data.grams,gram,index,LabelIndex);
          if (index % 128 === 127 && Date.now() >= stop) {
            await yieldTurn();
            if (state !== data) return false;
            stop=Date.now()+12;
          }
        }
        for (const table of [data.body,data.labels,data.words,data.grams,data.focus]) {
          let count=0;
          for (const [word,hits] of table) {
            if (hits.used) table.set(word,hits.buffer.slice(0,hits.used));
            if (++count % 512 === 0 && Date.now() >= stop) {
              await yieldTurn();
              if (state !== data) return false;
              stop=Date.now()+12;
            }
          }
        }
        }
        data.vocabulary=Array.from(data.body.keys()).sort();
        data.wordLengths=new Map();data.labelLengths=new Map();
        for(const word of data.body.keys())if(!word.includes('@')&&!/\d/.test(word))add(data.wordLengths,word.length,word);
        for(const label of data.labelNames)add(data.labelLengths,label.length,label);
        textMemo.clear();translationMemo.clear();aliasMemo.clear();
        data.complete=true;
        return true;
      })().catch(error => { if (state === data) state = null; throw error; });
      return data.promise;
    }

    function direct(raw) {
      const key=compact(normalize(String(raw).trim().replace(/\.webp$/i, '')));
      const hits=ids.get(key);
      if (!hits || hits.length < 2) return hits;
      const principal=row => {
        const p=productOf(row);
        return compact(normalize(p.catalogKey || p.code || p.id)) === key;
      };
      return hits.slice().sort((a,b) => Number(principal(b))-Number(principal(a)));
    }
    function byAssetNumber(raw) {
      const value = String(raw).trim().toLowerCase();
      const suffix = /\.webp[^\p{L}\p{N}]*$/u;
      const asset = suffix.test(value) ? compact(normalize(value.replace(suffix, ''))) + '.webp' : value;
      const file = /^([a-z\d]*?[a-z])([1-9]\d*)(\.webp)?$/.exec(asset);
      if (!file || !(file[3] || file[1].includes('lab') || file[1].includes('prfm'))) return null;
      const families = byNumber.get(file[2]);
      if (!families) return null;
      const matches = new Map();
      for (const [family, hits] of families) {
        const d = distance(file[1], family, 10);
        if (d <= 10) update(matches, hits, d);
      }
      return matches.size ? matches : null;
    }
    function includesRow(sorted, index) {
      let low = 0, high = sorted.length;
      while (low < high) {
        const mid = (low + high) >>> 1;
        if (sorted[mid] < index) low = mid + 1;
        else high = mid;
      }
      return sorted[low] === index;
    }
    function exactPass(raw) {
      const matches = new Map(), text = searchableText(raw);
      if (!state?.complete || !text) return matches;
      const query = compact(text), terms = [...new Set(text.split(' ').concat(quantityTerms(raw)))];
      const sourceMatch = quickNames.get(query);
      if (sourceMatch) update(matches,sourceMatch,-5);
      const exactNames = state.labels.get(query);
      if (exactNames !== undefined) scoreIndices(matches, exactNames, -6);
      const literalNames = state.labels.get(compact(normalize(raw)));
      if (literalNames !== undefined) scoreIndices(matches,literalNames,-6);
      const postings = terms.map(term => state.body.get(term));
      if (postings.every(list => list !== undefined)) {
        const count = list => typeof list === 'number' ? 1 : list.length;
        postings.sort((a,b) => count(a)-count(b));
        const first=postings[0];
        for (const i of typeof first === 'number' ? [first] : first) {
          if (!postings.every(list => list === first || (typeof list === 'number' ? list === i : includesRow(list,i)))) continue;
          const name=state.names[i];
          const score=name === query ? -6 : name.startsWith(query) ? -4 : name.includes(query) ? -3 : name.length>=5 && query.startsWith(name) ? -2 : 0;
          if (score < (matches.get(rows[i]) ?? Infinity)) matches.set(rows[i],score);
        }
      }
      // A partially typed last word may occur only in the description.
      const lastWord=text.slice(text.lastIndexOf(' ')+1);
      if (!matches.size && lastWord.length>=2) {
        const previous=terms.filter(term => term!==lastWord).map(term=>state.body.get(term));
        if (previous.every(list => list!==undefined)) {
          let low=0,high=state.vocabulary.length;
          while (low<high) {
            const mid=(low+high)>>>1;
            if (state.vocabulary[mid]<lastWord) low=mid+1;
            else high=mid;
          }
          for (let i=low;i<state.vocabulary.length && state.vocabulary[i].startsWith(lastWord);i++) {
            const list=state.body.get(state.vocabulary[i]);
            for (const index of typeof list==='number' ? [list] : list) {
              if (previous.every(group => typeof group==='number' ? group===index : includesRow(group,index))) matches.set(rows[index],1);
            }
          }
        }
      }
      const scoreLabel = label => {
        const at=label.indexOf(query);
        if (at >= 0) scoreIndices(matches,state.labels.get(label),label===query ? -6 : at===0 ? -4 : -3);
      };
      if (query.length < 3) {
        for (const label of state.labelNames) scoreLabel(label);
      } else if(query.length<=state.maxLabelLength) {
        let rare, minimum=Infinity;
        for (let i=0;i+2<query.length;i++) {
          const hits=state.grams.get(query.slice(i,i+3));
          if (hits === undefined) { rare=undefined; break; }
          const length=typeof hits==='number' ? 1 : hits.length;
          if (length<minimum) { rare=hits; minimum=length; }
        }
        if (typeof rare === 'number') scoreLabel(state.labelNames[rare]);
        else if (rare) for (const index of rare) scoreLabel(state.labelNames[index]);
      }
      for(const term of terms.filter(term=>term.includes('@'))){
        const hits=state.body.get(term);
        for(const row of matches.keys()){
          const i=rowNumbers.get(row);
          if(hits===undefined||(typeof hits==='number'?hits!==i:!includesRow(hits,i))){
            // Joined model and volume digits are unambiguous only for the same complete name.
            // Preserve decimal separators here: 7.5 ml must never become 75 ml.
            const precise=value=>unitText(String(value??'').replace(/\s+/gu,'')).split(/(?<=\d)[.,](?=\d)/u).map(part=>compact(normalize(part))).join('.');
            const sameName=matches.get(row)<=-5 && documentFields(productOf(row),state.language).names.some(name=>precise(name)===precise(raw));
            if(!sameName)matches.delete(row);
          }
        }
      }
      return matches;
    }
    // Each letter edit can destroy at most four distinct trigrams (one adjacent swap).
    // Length and character-count differences bound edits before scoring the remaining labels.
    const fuzzyTitleMemo=new Map();
    function fuzzyTitles(raw) {
      const canonical=compact(searchableText(raw)),literal=compact(normalize(raw)),quantities=quantityTerms(raw);
      const found=fuzzyTitleForm(canonical,quantities);
      if(literal===canonical)return found;
      const merged=new Map(found);
      for(const [row,score] of fuzzyTitleForm(literal,quantities))if(score<(merged.get(row)??Infinity))merged.set(row,score);
      return merged;
    }
    function fuzzyTitleForm(query,quantities) {
      const cacheKey=query+'|'+quantities.join('|');
      if(fuzzyTitleMemo.has(cacheKey))return fuzzyTitleMemo.get(cacheKey);
      const result=new Map();
      if(!query || query.length>state.maxLabelLength+10 || !state?.complete)return result;
      const radius=globalThis.DiracCatalogMatcher.typoRadius(query), evaluate=titleDistance(query,radius), queryCounts=new Uint16Array(8),digits=query.replace(/[^0-9]/g,'');
      if(!radius)return result;
      for(let i=0;i<query.length;i++)queryCounts[query.charCodeAt(i)&7]++;
      const eligible=quantities.map(term=>state.body.get(term));
      if(eligible.some(hits=>hits===undefined))return result;
      const visit=i=>{
        const label=state.labelNames[i], lengthDiff=Math.abs(label.length-query.length);
        if(lengthDiff>radius||label.replace(/[^0-9]/g,'')!==digits)return;
        let difference=0;
        for(let k=0;k<8;k++)difference+=Math.abs(queryCounts[k]-state.letterCounts[i*8+k]);
        if(difference+lengthDiff>2*radius)return;
        const score=evaluate(label);
        if(score>radius)return;
        const hits=state.labels.get(label);
        const accept=row=>{
          if(eligible.every(list=>typeof list==='number'?list===row:includesRow(list,row))){
            const product=rows[row],cost=score+2;
            if(cost<(result.get(product)??Infinity))result.set(product,cost);
          }
        };
        if(typeof hits==='number')accept(hits);else for(const row of hits)accept(row);
      };
      const grams=new Set();
      for(let i=0;i+2<query.length;i++)grams.add(query.slice(i,i+3));
      const threshold=grams.size-4*radius;
      if(threshold>0){
        const votes=new Uint16Array(state.labelNames.length),touched=[];
        for(const gram of grams){
          const hits=state.grams.get(gram);
          const vote=i=>{if(votes[i]++===0)touched.push(i);};
          if(typeof hits==='number')vote(hits);else if(hits)for(const i of hits)vote(i);
        }
        for(const i of touched)if(votes[i]>=threshold)visit(i);
      }else{
        for(let n=Math.max(1,query.length-radius);n<=query.length+radius;n++){
          const indices=state.namedByLength.get(n);
          if(indices)for(const i of indices)visit(i);
        }
      }
      if(result.size<=512){
        if(fuzzyTitleMemo.size>=256)fuzzyTitleMemo.delete(fuzzyTitleMemo.keys().next().value);
        fuzzyTitleMemo.set(cacheKey,result);
      }
      return result;
    }

    const neighbourMemo=new Map();
    function neighbouringNames(raw) {
      const quantities=quantityTerms(raw), variants=new Set([compact(searchableText(raw)),compact(normalize(raw))]);
      const key=[...variants,...quantities].join('\0');
      if(neighbourMemo.has(key))return neighbourMemo.get(key);
      const found=new Map();
      const oneLetterEdit=(left,right)=>{
        if(left===right||Math.abs(left.length-right.length)>1)return false;
        let i=0;while(i<left.length&&left[i]===right[i])i++;
        const letter=value=>/^\p{L}$/u.test(value||'');
        if(left.length===right.length){
          if(letter(left[i])&&letter(right[i])&&left.slice(i+1)===right.slice(i+1))return true;
          return letter(left[i])&&letter(left[i+1])&&left[i]===right[i+1]&&left[i+1]===right[i]&&left.slice(i+2)===right.slice(i+2);
        }
        return left.length>right.length?letter(left[i])&&left.slice(i+1)===right.slice(i):letter(right[i])&&left.slice(i)===right.slice(i+1);
      };
      for(const query of variants){
        const candidates=new Set();
        if(query.length<9){
          for(let size=Math.max(1,query.length-1);size<=query.length+1;size++)for(const label of state.labelLengths.get(size)||[])candidates.add(label);
        }else{
          const grams=[];
          for(let i=0;i+2<query.length;i++){
            const hits=state.grams.get(query.slice(i,i+3));
            grams.push({i,hits,size:typeof hits==='number'?1:hits?.length||0});
          }
          grams.sort((a,b)=>a.size-b.size||a.i-b.i);
          let selected=[];
          for(const gram of grams)if(selected.every(other=>Math.abs(other.i-gram.i)>=3)){
            selected.push(gram);if(selected.length===3)break;
          }
          if(selected.length<3)selected=[0,3,query.length-3].map(i=>({hits:state.grams.get(query.slice(i,i+3))}));
          // One letter edit, including a transposition, cannot damage all three disjoint grams.
          for(const {hits} of selected){
            if(typeof hits==='number')candidates.add(state.labelNames[hits]);
            else if(hits)for(const i of hits)candidates.add(state.labelNames[i]);
          }
        }
        for(const label of candidates)if(oneLetterEdit(query,label))scoreIndices(found,state.labels.get(label),1);
      }
      for(const row of found.keys()){
        const i=rowNumbers.get(row);
        if(quantities.some(term=>{const hits=state.body.get(term);return hits===undefined||(typeof hits==='number'?hits!==i:!includesRow(hits,i));}))found.delete(row);
      }
      if(found.size<=128){if(neighbourMemo.size>=256)neighbourMemo.delete(neighbourMemo.keys().next().value);neighbourMemo.set(key,found);}
      return found;
    }
    function exact(raw){
      const matches=exactPass(raw);
      const cleaned=String(raw).replace(/(?<=\p{L})[\u200B-\u200D\uFEFF@#$*?!_]+(?=\p{L})/gu,'');
      if(cleaned!==String(raw))for(const [row,score] of exactPass(cleaned))if(score<(matches.get(row)??Infinity))matches.set(row,score);
      // Incidental body matches must not hide a product with a one-word spelling error.
      if(matches.size && !Array.from(matches.values()).some(score=>score<=-5)) {
        for(const [row,score] of repaired(queryTerms(cleaned)))if(score+2<(matches.get(row)??Infinity))matches.set(row,score+2);
        for(const [row,score] of fuzzyTitles(cleaned))if(score<(matches.get(row)??Infinity))matches.set(row,score);
      }else if(matches.size){
        for(const [row,score] of neighbouringNames(cleaned))if(score<(matches.get(row)??Infinity))matches.set(row,score);
      }
      return matches;
    }
    const connective=new Set('a an the of with and in on at by to for from is are as or its this that it has have into de du des le la les un une en au aux avec et dans sur par pour est sont se ce cette el los las del al con y o una unos unas para por que es son este esta su di ke dari dan atau yang dengan pada untuk dalam secara ini itu adalah ialah sebagai serta a la'.split(' '));
    function contextual(raw) {
      const result=new Map();if(!state?.complete)return result;
      const original=queryTerms(raw), quantities=original.filter(term=>term.includes('@'));
      const terms=original.filter(term=>term.length>=3&&!connective.has(term)&&!term.includes('@')&&!/^\d+$/.test(term)).slice(0,64);
      if(terms.length<4)return result;
      const focusScores=new Map(), bodyScores=new Map(), anchorScores=new Map(), focusCounts=new Map();
      let possible=0;
      const postingSize=hits=>typeof hits==='number'?1:hits?.length||0;
      const visit=(hits,fn)=>{if(typeof hits==='number')fn(hits);else if(hits)for(const i of hits)fn(i);};
      for(const [order,term] of terms.entries()){
        const focus=state.focus.get(term),body=state.body.get(term);
        const weight=Math.log(1+rows.length/Math.max(1,postingSize(body)));
        // Missing translation words do not eliminate a candidate, but still count against its coverage.
        possible+=Math.min(weight,4);
        const w=Math.min(weight,4);
        visit(body,i=>bodyScores.set(i,(bodyScores.get(i)||0)+w));
        visit(focus,i=>{
          focusScores.set(i,(focusScores.get(i)||0)+w);
          focusCounts.set(i,(focusCounts.get(i)||0)+1);
          if(order<8)anchorScores.set(i,(anchorScores.get(i)||0)+w);
        });
      }
      const ranked=[];
      for(const [i,focus] of focusScores){
        if((focusCounts.get(i)||0)<3 || (anchorScores.get(i)||0)<2 || (bodyScores.get(i)||0)<possible*0.48)continue;
        if(quantities.some(term=>{const hit=state.body.get(term);return hit===undefined||(typeof hit==='number'?hit!==i:!includesRow(hit,i));}))continue;
        const score=(bodyScores.get(i)||0)+focus*1.5+(anchorScores.get(i)||0)*0.75;
        ranked.push([i,score]);
      }
      ranked.sort((a,b)=>b[1]-a[1]||a[0]-b[0]);
      const best=ranked[0]?.[1]||0;
      for(const [i,score] of ranked.slice(0,100))if(score>=best*0.68)result.set(rows[i],20+(best-score));
      return result;
    }
    const editMemo=new Map();
    function oneEditWords(term) {
      if(editMemo.has(term))return editMemo.get(term);
      const result=new Set();
      const keep=word=>{if(word!==term&&state.body.has(word))result.add(word);};
      if(/^[a-z0-9]{2,48}$/.test(term)&&/[a-z]/.test(term)){
        const letters='abcdefghijklmnopqrstuvwxyz';
        for(let i=0;i<=term.length;i++){
          const left=term.slice(0,i),right=term.slice(i),letter=right[0]>='a'&&right[0]<='z';
          if(letter){
            keep(left+right.slice(1));
            if(right[1]>='a'&&right[1]<='z')keep(left+right[1]+right[0]+right.slice(2));
          }
          for(const replacement of letters){keep(left+replacement+right);if(letter)keep(left+replacement+right.slice(1));}
        }
      }
      const words=Array.from(result);if(editMemo.size<4096)editMemo.set(term,words);return words;
    }
    function repaired(terms) {
      const matches=new Map();
      const quantities=terms.filter(term=>term.includes('@'));
      const plain=terms.filter(term=>!term.includes('@'));
      const groups=plain.map(term=>({term,hits:state.body.get(term)}));
      if(!groups.length)return matches;
      const alternatives=group=>group.alternatives||(group.alternatives=oneEditWords(group.term).map(word=>state.body.get(word)));
      const size=hits=>typeof hits==='number'?1:hits?.length||0;
      const contains=(hits,i)=>typeof hits==='number'?hits===i:!!hits&&includesRow(hits,i);
      const visit=(hits,fn)=>{if(typeof hits==='number')fn(hits);else if(hits)for(const i of hits)fn(i);};
      const quantityHits=quantities.map(term=>state.body.get(term));if(quantityHits.some(hits=>hits===undefined))return matches;
      // Each valid repair must satisfy every term, not just occur in their union.
      const anchors=groups.filter(group=>group.hits!==undefined).sort((a,b)=>size(a.hits)-size(b.hits));
      if(groups.length-anchors.length>10||groups.some(group=>group.hits===undefined&&!alternatives(group).length))return matches;
      const candidates=new Set();
      let orderedGroups=groups;
      if(anchors.length>=11){orderedGroups=groups.slice().sort((a,b)=>size(a.hits)-size(b.hits));for(const anchor of anchors.slice(0,11))visit(anchor.hits,i=>candidates.add(i));}
      else {
        orderedGroups=groups.map(group=>({group,weight:size(group.hits)+alternatives(group).reduce((sum,hits)=>sum+size(hits),0)})).sort((a,b)=>a.weight-b.weight);
        if(!orderedGroups[0].weight)return matches;
        const seed=orderedGroups[0].group;
        visit(seed.hits,i=>candidates.add(i));alternatives(seed).forEach(hits=>visit(hits,i=>candidates.add(i)));
        orderedGroups=orderedGroups.map(item=>item.group);
      }
      // Keep exact quantity constraints and the original ten-edit score unchanged.
      for(const i of candidates){
        if(quantityHits.some(hits=>!contains(hits,i)))continue;
        let errors=0,valid=true;
        for(const group of orderedGroups){
          if(contains(group.hits,i))continue;
          if(++errors>10 || !alternatives(group).some(hits=>contains(hits,i))){valid=false;break;}
        }
        if(valid&&errors)matches.set(rows[i],errors);
      }
      if(anchors.length>=11||!matches.size||orderedGroups[0]===groups[0])return matches;
      // All accepted rows also belong to the first original group. Restore its original tie order.
      const ordered=new Map(),accept=i=>{const row=rows[i];if(matches.has(row)&&!ordered.has(row))ordered.set(row,matches.get(row));};
      visit(groups[0].hits,accept);alternatives(groups[0]).forEach(hits=>visit(hits,accept));
      return ordered;
    }
    function similar(raw) {
      const text = searchableText(raw), query = compact(text), matches = new Map();
      if (!state?.complete || !query) return matches;
      const terms=queryTerms(raw);
      const corrected=repaired(terms);
      if(query.length<=state.maxLabelLength+10)for(const [row,score] of fuzzyTitles(raw))matches.set(row,score);
      if(corrected.size){for(const [row,score] of corrected)update(matches,[row],score);return matches;}
      if(terms.filter(term=>!state.body.has(term)).length>10)return matches.size?matches:contextual(raw);
      let shared;
      for (const part of terms.slice().sort((a,b)=>Number(state.body.has(a))-Number(state.body.has(b)))) {
        const exactHits=state.body.get(part);
        if(shared&&exactHits!==undefined){for(const row of shared.keys()){const i=rowNumbers.get(row);if(typeof exactHits==='number'?exactHits!==i:!includesRow(exactHits,i))shared.delete(row);}if(!shared.size)break;continue;}
        const scores = new Map();
        if(exactHits!==undefined) scoreIndices(scores,exactHits,0);
        const limit = /[0-9]/.test(part) || part.length < 3 ? 0 : globalThis.DiracCatalogMatcher.typoRadius(part);
        if(limit&&exactHits===undefined){
          const evaluate=titleDistance(part,limit);
          for(let length=Math.max(1,part.length-limit);length<=part.length+limit;length++)for(const word of state.wordLengths.get(length)||[]){
            const d=evaluate(word);
            if(d<=limit)scoreIndices(scores,state.body.get(word),d);
          }
        }
        if (!shared) shared = scores;
        else for (const [row,previous] of shared) {
          const sum = previous + (scores.get(row) ?? Infinity);
          if (sum <= 10) shared.set(row,sum);
          else shared.delete(row);
        }
        if (!shared.size) break;
      }
      if (shared) for (const [row,score] of shared) update(matches,[row],score);
      const quantities=terms.filter(term=>term.includes('@'));
      if(quantities.length) {
        const eligible=new Map();
        const hits=state.body.get(quantities[0]);
        if(hits!==undefined) scoreIndices(eligible,hits,0);
        for(const row of matches.keys()) if(!eligible.has(row)) matches.delete(row);
        if(quantities.length>1) for(const term of quantities.slice(1)){
          const group=new Map(), postings=state.body.get(term);
          if(postings!==undefined) scoreIndices(group,postings,0);
          for(const row of matches.keys()) if(!group.has(row)) matches.delete(row);
        }
      }
      return matches.size ? matches : contextual(raw);
    }
    function preview(raw) {
      const source=String(raw??'');
      const direct=quickNames.get(compact(normalize(source)));
      if(direct)return direct;
      // A bounded early result for name + description queries. Full index search still follows.
      const cleaned=source.replace(/(?<=\p{L})[\u200B-\u200D\uFEFF@#$*?!_]+(?=\p{L})/gu,'');
      const variants=cleaned===source?[source]:[source,cleaned];
      const candidates=new Set();
      for(const variant of variants){
        const words=searchableText(variant).split(' ').slice(0,48);
        let prefix='';
        for(const word of words){
          prefix+=word;
          if(prefix.length>256)break;
          const hits=quickNames.get(prefix);
          if(hits)for(const row of hits){candidates.add(row);if(candidates.size>32)return null;}
        }
      }
      if(!candidates.size)return null;
      const queries=variants.map(queryTerms),verified=[];
      for(const row of candidates){
        const fields=documentFields(productOf(row),getLanguage()),terms=new Set();
        addText(terms,fields.names);addText(terms,fields.text);
        if(queries.some(query=>query.length&&query.every(term=>terms.has(term))))verified.push(row);
      }
      return verified.length?verified:null;
    }
    const quickExact=raw=>quickNames.get(compact(normalize(raw)))||quickNames.get(compact(searchableText(raw)))||null;
    return {ready, direct, byAssetNumber, literal:raw=>new Map([...exactPass(raw)].filter(([,score])=>score<=0)), exact, similar, preview, fuzzyTitles,quickExact};
  }

  const searchField = '#lab-search,[data-market-search]';
  const changed = new WeakSet();
  const queryText = value => String(value || '').replace(/\s+/gu,' ').trim().slice(0,8192);
  function remember(field, commit = false) {
    if (!field || !field.matches(searchField)) return;
    changed.add(field);
    if (!commit) return;
    const url = new URL(location.href);
    if (url.searchParams.has('produk')) return;
    const query = queryText(field.value);
    if (query === (url.searchParams.get('cari') || '')) return;
    if (query) url.searchParams.set('cari',query);
    else url.searchParams.delete('cari');
    history.replaceState(history.state,'',url);
  }
  function restore(field) {
    if (!field || changed.has(field) || field.value) return;
    const values = new URLSearchParams(location.search).getAll('cari');
    if (values.length === 1) field.value = queryText(values[0]);
  }
  document.addEventListener('input',event => {
    if (event.target?.matches?.(searchField)) remember(event.target);
  },true);
  document.addEventListener('click',event => {
    const link=event.target?.closest?.('a.ptd-static-product-link[href]');
    const grid=link?.closest('#lab-grid,[data-market-grid]');
    if (!grid) return;
    const target=new URL(link.href,document.baseURI);
    if (target.origin!==location.origin || !target.searchParams.has('produk')) return;
    const field=grid.id==='lab-grid' ? document.getElementById('lab-search') : grid.closest('[data-market-catalog]')?.querySelector('[data-market-search]');
    remember(field,true);
  },true);
  document.addEventListener('paste',event => {
    const field = event.target;
    if (!field?.matches?.(searchField + ',[data-detail-search]') || !event.clipboardData) return;
    const pasted = event.clipboardData.getData('text/plain');
    if (!/[\n\r\t]/u.test(pasted)) return;
    event.preventDefault();
    const start = field.selectionStart ?? field.value.length, end = field.selectionEnd ?? start;
    const available = Math.max(0,8192-(field.value.length-end+start));
    field.setRangeText(pasted.replace(/\s+/gu,' ').slice(0,available),start,end,'end');
    field.dispatchEvent(new Event('input',{bubbles:true}));
  },true);
  async function verified(read) {
    try { return await read(); }
    catch (_) {
      await new Promise(resolve => setTimeout(resolve,220));
      return read();
    }
  }
  function unavailable(target, retry) {
    if (!target) return;
    const messages = {
      id:['Katalog belum dapat dimuat lengkap.','Coba lagi'],en:['The full catalog could not be loaded.','Try again'],
      ms:['Katalog penuh belum dapat dimuatkan.','Cuba lagi'],fr:['Le catalogue complet n’a pas pu être chargé.','Réessayer'],
      es:['No se pudo cargar el catálogo completo.','Reintentar']
    };
    const copy = messages[document.documentElement.lang] || messages.id;
    const button = document.createElement('button');
    button.type = 'button'; button.textContent = copy[1];
    button.addEventListener('click',() => { button.disabled = true; retry(); },{once:true});
    target.setAttribute('role','status'); target.textContent = copy[0]+' '; target.append(button);
  }
  Object.defineProperty(globalThis, 'DiracProductSearch', {value: Object.freeze({index,brandIs,queryText,remember,restore,verified,unavailable,captionPreview:rows=>photoLookup(rows,row=>row)})});
})();

if (/(?:^|\/)produk(?:\.html)?\/?$/i.test(location.pathname) && !new URLSearchParams(location.search).has('item')) {
const applySkuAliases = () => {
  'use strict';
  const aliases = Object.freeze({"PF357":"p7464","PF358":"p7465","PF360":"p7506","PF361":"p7505","PF362":"p7516","PF366":"p7508","PF367":"p7510","PF371":"p7512","PF372":"p7507","PF375":"p7894","PF376":"p7880","PF377":"p7881","PF379":"p7879","PF382":"p7876","PF383":"p7877","PF384":"p8295","PF386":"p8294","PF388":"p7882","PF389":"p7889","PF391":"p9146","PF393":"p9147","PF396":"p9133","PF397":"p9132","PF398":"p9134","PF399":"p9135","PF401":"p9138","PF402":"p9139","PF403":"p9137","PF406":"p9131","PF408":"p9140","PF414":"p8016","PF415":"p8015","PF416":"p8017","PF417":"p8018","PF419":"p8026","PF420":"p8027","PF422":"p8021","PF423":"p8023","PF424":"p8022","PF426":"p8024","PF428":"p8025","PF429":"p9074","PF432":"p9085","PF433":"p9082","PF434":"p9087","PF435":"p9083","PF436":"p9070","PF437":"p9071","PF438":"p9072","PF441":"p9075","PF442":"p9076","PF443":"p9088","PF446":"p7997","PF448":"p8032","PF449":"p8030","PF451":"p8041","PF452":"p8036","PF453":"p8037","PF454":"p8038","PF455":"p8039","PF456":"p8034","PF457":"p8035","PF458":"p8028","PF459":"p8942","PF463":"p8941","PF464":"p8946","PF466":"p8939","PF467":"p8940","PF468":"p8930","PF470":"p8949","PF471":"p8950","PF472":"p8937","PF473":"p8936","PF474":"p8933","PF476":"p9060","PF477":"p9058","PF478":"p9059","PF479":"p9061","PF480":"p9052","PF481":"p9054","PF482":"p9051","PF483":"p9053","PF484":"p9055","PF485":"p9062","PF490":"p8061","PF492":"p8063","PF493":"p8060","PF495":"p8045","PF496":"p8048","PF497":"p8052","PF498":"p8053","PF499":"p8055","PF500":"p8056","PF501":"p8066","PF505":"p8312","PF506":"p8311","PF507":"p7473","PF511":"p7475","PF513":"p7477","PF514":"p7476","PF517":"p8317","PF520":"p9023","PF522":"p9017","PF523":"p9009","PF524":"p9012","PF527":"p9031","PF528":"p9027","PF529":"p9019","PF530":"p9018","PF531":"p9010","PF532":"p9029","PF533":"p9030","PF534":"p9013","PF535":"p9016","PF536":"p9014","PF537":"p9011","PF538":"p9015","PF540":"p8244","PF541":"p8245","PF542":"p8247","PF543":"p8246","PF544":"p8248","PF545":"p8251","PF546":"p8252","PF547":"p8240","PF549":"p8242","PF550":"p8243","PF551":"p8241","PF553":"p8249","PF554":"p8250","PF555":"p7542","PF556":"p7543","PF557":"p7541","PF558":"p7546","PF559":"p7553","PF560":"p7549","PF561":"p7552","PF562":"p7555","PF563":"p7556","PF564":"p7550","PF565":"p7547","PF566":"p7544","PF567":"p7558","PF568":"p7545","PF569":"p7551","PF570":"p7548","PF571":"p7554","PF572":"p9096","PF573":"p9097","PF574":"p9111","PF575":"p9118","PF576":"p9119","PF577":"p9120","PF578":"p9121","PF579":"p9109","PF580":"p9110","PF581":"p9107","PF582":"p9105","PF583":"p9104","PF584":"p9108","PF585":"p9100","PF586":"p9098","PF587":"p9095","PF588":"p9116","PF589":"p8883","PF590":"p8884","PF591":"p8869","PF592":"p8880","PF593":"p8888","PF594":"p8889","PF595":"p8891","PF596":"p8877","PF597":"p8892","PF598":"p8879","PF599":"p8867","PF600":"p8885","PF601":"p8882","PF602":"p8876","PF603":"p8871","PF604":"p8872","PF605":"p8875","PF606":"p8886"});
  const params=new URLSearchParams(location.search);
  const values=params.getAll('sku');
  const sku=values.length===1?values[0].trim().toUpperCase():'';
  const languages=params.getAll('lang');
  const lang=languages.length===1 && ['en','ms','fr','es'].includes(languages[0])?languages[0]:'';
  if(Object.hasOwn(aliases,sku)){
    const key=aliases[sku];
    location.replace(DiracCatalogImport.path(key,lang || 'id'));
    return;
  }
  const archive=document.getElementById('arsip-produk-lengkap');
  if(!archive)return;
  for(const entry of archive.querySelectorAll('details[data-product-sku]')){
    if(Object.hasOwn(aliases,entry.dataset.productSku))entry.hidden=true;
  }
  const link=document.createElement('a');
  const translations={id:'Jelajahi katalog lengkap',en:'Browse the full catalogue',ms:'Terokai katalog lengkap',fr:'Parcourir le catalogue complet',es:'Ver el catálogo completo'};
  link.setAttribute('data-dirac-no-translate','');
  const update=()=>{
    const selected=globalThis.SiteCoreI18n?.language?.() || document.documentElement.lang || 'id';
    const choice=Object.hasOwn(translations,selected)?selected:'id';
    link.textContent=translations[choice];
    link.href='./sitemap.html?daftar=produk'+(choice==='id'?'':'&lang='+choice);
  };
  update();archive.before(link);
  document.addEventListener('change',event=>{
    if(event.target.id==='dirac-pref-language') Promise.resolve().then(()=>globalThis.SiteCoreI18n?.settled?.()).then(update);
  });
};
if(document.readyState==='loading' && !new URLSearchParams(location.search).has('sku'))document.addEventListener('DOMContentLoaded',applySkuAliases,{once:true});else applySkuAliases();
}
if (/(?:^|\/)produk(?:\.html)?\/?$/i.test(location.pathname)) {
  const values = new URLSearchParams(location.search);
  const keys = values.getAll('item'), languages = values.getAll('lang');
  if (keys.length === 1 && nativeCatalogFile(keys[0])) {
    document.documentElement.setAttribute('data-native-item-pending','');
    const language = languages.length === 1 && ['en','ms','fr','es'].includes(languages[0]) ? languages[0] : 'id';
    location.replace(DiracCatalogImport.path(keys[0], language));
  }
}
(() => {
  'use strict';
  if (!/(?:^|\/)sitemap(?:\.html)?\/?$/i.test(location.pathname)) return;
  const query = new URLSearchParams(location.search);
  const items = query.getAll('item'), lists = query.getAll('daftar'), langs = query.getAll('lang');
  if (items.length + lists.length !== 1 || langs.length > 1) return;
  const key = items[0], listing = lists[0];
  const languages = ['id','en','ms','fr','es'];
  const native = ['Bahasa Indonesia','English','Bahasa Melayu','Français','Español'];
  if (langs.length && !languages.includes(langs[0])) return;
  if (key) {if(nativeCatalogFile(key)){document.documentElement.setAttribute('data-native-item-pending','');location.replace(nativeCatalogPath(key,langs[0]||'id'));}return;}
  if (listing && listing !== 'produk' && !/^c\d{3}-\d{3}$/.test(listing)) return;
  if (!(key || listing)) return;
  const groups = [{"id":"c001","kind":"lab","titles":{"id":"Peralatan terkait suhu","en":"Temperature-related equipment","ms":"Peralatan berkaitan suhu","fr":"Matériel thermique","es":"Equipo térmico"},"keys":["l1","l16","l34","l51","l61","l63","l69","l76","l112","l121","l150","l168","l194","l198","l214","l245","l248","l270","l276","l324","l341","l348","l431","l471","l521","l539","l543","l642","l724","l733","l741","l773","l957","l4487","l4854","l4864","l5140","l5182","l5321","l5364","l5381","l5415","l5460","l6001","l6029","l6714","l7494","l7532","l7537","l7569","l7578"]},{"id":"c002","kind":"lab","titles":{"id":"Penyangga","en":"Support","ms":"Penyokong","fr":"Support","es":"Soporte"},"keys":["l2","l22","l33","l47","l71","l72","l73","l83","l85","l93","l101","l102","l106","l120","l125","l136","l137","l145","l152","l153","l160","l181","l185","l192","l197","l200","l207","l213","l231","l234","l243","l253","l256","l262","l264","l273","l282","l286","l290","l305","l306","l311","l329","l330","l332","l333","l342","l347","l349","l360","l363","l370","l374","l376","l384","l387","l390","l392","l400","l416","l424","l425","l428","l433","l434","l437","l441","l444","l454","l455","l470","l472","l475","l480","l481","l485","l486","l489","l496","l499","l502","l504","l511","l520","l522","l524","l536","l537","l538","l542","l545","l548","l554","l555","l557","l558","l561","l575","l581","l586","l587","l606","l609","l617","l620","l638","l641","l644","l651","l657","l687","l695","l703","l719","l723","l726","l729","l734","l736","l765","l767","l769","l787","l791","l795","l797","l800","l807","l810","l816","l820","l824","l826","l831","l855","l869","l875","l887","l910","l927","l929","l952","l958","l978","l984","l993","l996","l997","l998","l1205","l4294","l4466","l4474","l4476","l4576","l4580","l4763","l4777","l4785","l4799","l4874","l5147","l5220","l5239","l5252","l5294","l5330","l5388","l5393","l5552","l5643","l5682","l5832","l5836","l5888","l5942","l5969","l5971","l5972","l5989","l6020","l6031","l6033","l6036","l6041","l6042","l6044","l6116","l6125","l6201","l6364","l6375","l6441","l6569","l6589","l6728","l6775","l6795","l6800","l6975","l7164","l7173","l7438","l7442","l7529","l7591","l7818","l7821","l8214","l8219","l8344","l8358","l8374","l8483","l8492","l8520","l8596","l8602","l8703","l8706"]},{"id":"c003","kind":"lab","titles":{"id":"Wadah","en":"Container","ms":"Bekas","fr":"Récipient","es":"Recipiente"},"keys":["l3","l4","l5","l11","l14","l15","l25","l31","l36","l38","l43","l44","l57","l60","l62","l65","l68","l77","l80","l109","l117","l126","l128","l133","l144","l151","l158","l162","l167","l174","l178","l183","l186","l187","l193","l204","l208","l230","l242","l247","l252","l254","l255","l257","l259","l274","l284","l289","l295","l308","l317","l320","l335","l338","l340","l350","l354","l359","l361","l371","l373","l381","l383","l385","l386","l389","l391","l394","l397","l399","l401","l403","l405","l407","l410","l414","l415","l423","l429","l430","l440","l453","l458","l462","l464","l465","l468","l474","l483","l490","l495","l514","l517","l518","l526","l527","l530","l546","l553","l568","l569","l576","l578","l591","l595","l596","l608","l610","l613","l621","l626","l633","l634","l635","l637","l639","l643","l648","l652","l655","l664","l667","l669","l672","l676","l685","l688","l691","l696","l701","l705","l711","l713","l716","l720","l722","l727","l732","l752","l761","l762","l766","l771","l777","l780","l782","l785","l790","l794","l796","l798","l809","l817","l821","l832","l836","l857","l864","l870","l872","l873","l876","l882","l889","l892","l906","l912","l914","l918","l919","l923","l936","l937","l940","l942","l947","l948","l954","l956","l959","l962","l965","l969","l971","l980","l985","l986","l988","l999","l1025","l1218","l4307","l4417","l4422","l4568","l4742","l4752","l4905","l5081","l5085","l5093","l5104","l5120","l5131","l5151","l5156","l5163","l5168","l5173","l5305","l5320","l5322","l5352","l5355","l5394","l5458","l5510","l5525","l5538","l5564","l5568","l5573","l5579","l5595","l5598","l5610","l5614","l5677","l5680","l5705","l5794","l5840","l5869","l5874","l5880","l5958","l6105","l6149","l6152","l6167","l6195","l6260","l6279","l6292","l6342","l6386","l6420","l6425","l6431","l6435","l6446","l6490","l6491","l6521","l6526","l6531","l6577","l6582","l6591","l6691","l6692","l6693","l6695","l6811","l6961","l7366","l7370","l7489","l7492","l7535","l7582","l7608","l7674","l7748","l7750","l7752","l7820","l7958","l8185","l8216","l8356","l8371","l8484","l8603","l8669","l8738","l8750","l8765","l8767","l8768"]},{"id":"c004","kind":"lab","titles":{"id":"Perkakas","en":"Hand tool","ms":"Perkakas tangan","fr":"Outil à main","es":"Herramienta manual"},"keys":["l6","l13","l18","l21","l39","l42","l46","l48","l50","l52","l53","l58","l59","l74","l91","l114","l131","l138","l142","l147","l148","l157","l171","l182","l191","l211","l216","l221","l237","l240","l261","l281","l316","l322","l327","l343","l346","l353","l357","l406","l451","l506","l516","l529","l593","l632","l645","l661","l690","l746","l803","l871","l885","l4277","l4410","l4418","l4423","l4582","l4764","l4778","l4824","l5123","l5245","l5377","l5384","l5516","l5519","l5706","l5814","l5831","l5986","l6523","l6564","l6581","l6598","l6637","l6726","l6799","l6976","l7312","l7344","l7804","l8119","l8726"]},{"id":"c005","kind":"lab","titles":{"id":"Perlengkapan laboratorium","en":"Laboratory item","ms":"Kelengkapan makmal","fr":"Article de laboratoire","es":"Artículo de laboratorio"},"keys":["l7","l12","l55","l70","l81","l96","l97","l98","l99","l104","l111","l118","l140","l149","l159","l164","l166","l173","l177","l224","l225","l227","l233","l241","l246","l250","l263","l266","l268","l283","l287","l291","l297","l299","l315","l344","l345","l358","l362","l367","l369","l372","l375","l396","l398","l417","l420","l427","l439","l447","l456","l460","l461","l466","l473","l478","l487","l488","l493","l498","l503","l505","l509","l513","l532","l534","l541","l550","l571","l579","l584","l588","l611","l616","l623","l624","l625","l627","l636","l640","l650","l658","l659","l665","l668","l675","l678","l679","l698","l699","l700","l702","l704","l706","l709","l710","l721","l728","l740","l743","l753","l757","l758","l759","l760","l763","l764","l774","l775","l776","l778","l788","l789","l792","l802","l804","l806","l819","l823","l825","l827","l828","l829","l833","l837","l838","l843","l844","l845","l846","l850","l852","l858","l860","l863","l868","l874","l878","l883","l886","l888","l897","l898","l899","l900","l904","l907","l920","l925","l932","l934","l939","l949","l955","l960","l966","l970","l972","l973","l976","l977","l979","l981","l982","l990","l1000","l1014","l4283","l4292","l4569","l4620","l4741","l4753","l4771","l4775","l4790","l4803","l4815","l4818","l4825","l4831","l4858","l4887","l4904","l4911","l4991","l5080","l5083","l5100","l5235","l5297","l5328","l5347","l5358","l5363","l5403","l5453","l5526","l5535","l5569","l5585","l5672","l5685","l5815","l5915","l5940","l5959","l5976","l6108","l6114","l6163","l6166","l6169","l6173","l6175","l6192","l6212","l6290","l6293","l6329","l6355","l6388","l6392","l6447","l6482","l6486","l6501","l6510","l6515","l6575","l6580","l6678","l6720","l6791","l6796","l6803","l6838","l6839","l6935","l6966","l6978","l7168","l7253","l7309","l7389","l7485","l7531","l7619","l7670","l7673","l7676","l7751","l7965","l8109","l8112","l8122","l8218","l8221","l8225","l8258","l8346","l8347","l8375","l8418","l8493","l8498","l8523","l8594","l8658","l8662"]},{"id":"c006","kind":"lab","titles":{"id":"Peralatan pengukuran","en":"Measurement equipment","ms":"Peralatan pengukuran","fr":"Matériel de mesure","es":"Equipo de medición"},"keys":["l8","l10","l64","l92","l202","l232","l298","l319","l452","l491","l585","l599","l602","l604","l629","l656","l662","l663","l670","l681","l682","l683","l684","l692","l712","l735","l748","l750","l781","l801","l812","l848","l851","l859","l895","l901","l913","l915","l928","l931","l946","l4475","l4745","l4757","l4862","l5152","l5293","l5508","l5511","l6046","l6218","l6284","l6353","l7139","l7183","l7570","l7960","l8117"]},{"id":"c007","kind":"lab","titles":{"id":"Peralatan pencampuran","en":"Mixing equipment","ms":"Peralatan pencampuran","fr":"Matériel de mélange","es":"Equipo de mezcla"},"keys":["l9","l19","l37","l75","l78","l94","l107","l132","l143","l179","l217","l229","l236","l251","l258","l260","l267","l275","l303","l326","l331","l337","l364","l378","l380","l382","l388","l393","l402","l418","l438","l457","l459","l467","l476","l477","l484","l512","l519","l523","l528","l533","l544","l551","l618","l622","l628","l649","l666","l680","l725","l770","l839","l902","l909","l933","l4767","l4769","l4879","l4889","l5223","l5867","l5898","l6606","l6717","l7165","l8186","l8494","l8507"]},{"id":"c008","kind":"lab","titles":{"id":"Perlengkapan pakai","en":"Wearable item","ms":"Kelengkapan untuk dipakai","fr":"Article à porter","es":"Artículo para uso personal"},"keys":["l17","l23","l29","l32","l86","l89","l116","l195","l223","l293","l310","l501","l974","l5007","l5008","l5411","l6373","l6379"]},{"id":"c009","kind":"lab","titles":{"id":"Komponen aliran","en":"Fluid-path component","ms":"Komponen aliran","fr":"Composant de circuit fluidique","es":"Componente de circuito de fluidos"},"keys":["l20","l24","l26","l30","l41","l49","l67","l79","l84","l90","l95","l100","l103","l105","l108","l110","l119","l122","l124","l129","l139","l146","l156","l161","l163","l172","l175","l180","l190","l196","l201","l203","l205","l206","l209","l215","l219","l228","l249","l265","l278","l285","l288","l292","l294","l302","l312","l318","l334","l339","l351","l355","l356","l377","l404","l408","l412","l413","l419","l422","l426","l463","l500","l525","l547","l549","l559","l560","l562","l563","l564","l565","l566","l570","l574","l592","l594","l598","l612","l614","l646","l654","l677","l686","l718","l747","l751","l756","l772","l784","l811","l814","l834","l840","l847","l849","l867","l877","l890","l891","l893","l903","l905","l911","l921","l922","l926","l935","l941","l944","l945","l951","l975","l992","l995","l4286","l4298","l4409","l4746","l4747","l4817","l4823","l4837","l4838","l4863","l5116","l5118","l5122","l5135","l5148","l5157","l5161","l5295","l5296","l5372","l5423","l5446","l5451","l5457","l5544","l5553","l5558","l5602","l5845","l5961","l5966","l5974","l5979","l5988","l6133","l6188","l6189","l6207","l6219","l6360","l6361","l6400","l6438","l6439","l6440","l6442","l6449","l6475","l6480","l6555","l6574","l6597","l6601","l6607","l6777","l6790","l6797","l6807","l6962","l7137","l7305","l7308","l7373","l7586","l7679","l7682","l7803","l7817","l7834","l8108","l8126","l8196","l8212","l8257","l8360","l8369","l8482","l8645","l8667"]},{"id":"c010","kind":"lab","titles":{"id":"Peralatan optik","en":"Optical equipment","ms":"Peralatan optik","fr":"Matériel optique","es":"Equipo óptico"},"keys":["l27","l35","l88","l123","l130","l134","l154","l165","l189","l199","l222","l226","l235","l296","l307","l313","l445","l492","l601","l630","l653","l689","l744","l805","l818","l894","l950","l5183","l5853","l6359","l6805"]},{"id":"c011","kind":"lab","titles":{"id":"Penutup","en":"Closure","ms":"Penutup","fr":"Fermeture","es":"Cierre"},"keys":["l28","l54","l87","l135","l238","l272","l279","l280","l309","l314","l336","l365","l411","l421","l435","l443","l449","l531","l567","l572","l573","l577","l589","l597","l603","l615","l671","l674","l697","l708","l737","l739","l793","l799","l808","l830","l862","l865","l930","l938","l967","l991","l4841","l5095","l5097","l5106","l5112","l5164","l5534","l5539","l5574","l5584","l5589","l5603","l5606","l5754","l5868","l6039","l6104","l6132","l6185","l6215","l6256","l6259","l6346","l6429","l6444","l6485","l6495","l6496","l6498","l6517","l6518","l6533","l6554","l6643","l6646","l6694","l6783","l6794","l7247","l7306","l7411","l7577","l7678","l8222","l8255","l8259","l8487"]},{"id":"c012","kind":"lab","titles":{"id":"Komponen mekanis","en":"Mechanical component","ms":"Komponen mekanikal","fr":"Composant mécanique","es":"Componente mecánico"},"keys":["l40","l56","l66","l82","l113","l115","l170","l184","l212","l218","l239","l244","l277","l321","l323","l328","l366","l368","l409","l432","l436","l448","l469","l479","l482","l494","l510","l535","l540","l552","l556","l580","l583","l590","l607","l619","l647","l693","l694","l707","l714","l717","l731","l738","l745","l749","l755","l779","l783","l786","l813","l815","l854","l861","l880","l881","l908","l916","l917","l943","l953","l961","l968","l994","l4779","l4794","l4811","l4832","l4908","l5096","l5114","l5228","l5338","l5615","l5687","l5701","l5849","l5967","l5983","l5999","l6030","l6106","l6130","l6190","l6443","l6640","l6792","l7490","l7538","l7922","l7957","l8227","l8365","l8486","l8524","l8604"]},{"id":"c013","kind":"lab","titles":{"id":"Komponen listrik","en":"Electrical component","ms":"Komponen elektrik","fr":"Composant électrique","es":"Componente eléctrico"},"keys":["l45","l141","l210","l220","l269","l325","l395","l442","l507","l515","l582","l660","l715","l730","l742","l841","l853","l856","l866","l964","l987","l4411","l6172","l6191","l6784","l7536"]},{"id":"c014","kind":"lab","titles":{"id":"Komponen penyaringan","en":"Filtration component","ms":"Komponen penurasan","fr":"Composant de filtration","es":"Componente de filtración"},"keys":["l127","l155","l169","l176","l188","l271","l300","l301","l304","l352","l446","l450","l497","l508","l600","l605","l631","l754","l768","l835","l842","l879","l896","l983","l4784","l5087","l5520","l6423","l7587","l7598","l8187","l8485"]},{"id":"c015","kind":"lab","titles":{"id":"Bahan atau komponen lembaran","en":"Sheet or surface component","ms":"Bahan atau komponen kepingan","fr":"Matériau en feuille ou élément de surface","es":"Material en lámina o componente de superficie"},"keys":["l379","l673","l822","l884","l924","l963","l989","l4288","l4588","l4756","l4789","l4798","l4807","l5133","l5507","l5808","l5817","l5857","l5980","l6157","l6280","l6351","l6715","l6793","l7594","l7612","l8349","l8514","l8597","l8740"]},{"id":"c016","kind":"lab","titles":{"id":"Alat Gelas, Resin, Wadah Logam","en":"Glassware, resinware and metal containers","ms":"Peralatan kaca, resin dan bekas logam","fr":"Verrerie, matériel en résine et récipients métalliques","es":"Material de vidrio, resina y recipientes metálicos"},"keys":["l1001","l1002","l1003","l1004","l1005","l1006","l1007","l1009","l1010","l1011","l1017","l1019","l1022","l1037","l1039","l1040","l1041","l1044","l1046","l1053","l1054","l1056","l1057","l1060","l1063","l1068","l1073","l1074","l1079","l1082","l1083","l1084","l1088","l1092","l1093","l1094","l1104","l1106","l1114","l1116","l1119","l1120","l1123","l1124","l1125","l1126","l1133","l1144","l1146","l1147","l1155","l1156","l1157","l1163","l1167","l1171","l1172","l1173","l1174","l1176","l1185","l1186","l1188","l1189","l1192","l1194","l1196","l1197","l1199","l1203","l1208","l1212","l1213","l1217","l1222","l1223","l1224","l1225","l1226","l1227","l1228","l1229","l1230","l1234","l1235","l1236","l1241","l1244","l1245","l1249","l1250","l1252","l1255","l1257","l1260","l1263","l1274","l1275","l1279","l1280","l1296","l1297","l1301","l1306","l1397","l1417","l1442","l1463","l1470","l1471","l1477","l1496","l1499","l1527","l1534","l1539","l1540","l1550","l1582","l1589","l1591","l1596","l1602","l1603","l1609","l1611","l1614","l1616","l1619","l1622","l1625","l1626","l1629","l1631","l1637","l1640","l1641","l1645","l1646","l1649","l1662","l1672","l1681","l1686","l1689","l1692","l1695","l1710","l1714","l1725","l1741","l1758","l1762","l1765","l1766","l1769","l1772","l1775","l1776","l1779","l1795","l1800","l1802","l1804","l1810","l1814","l1820","l1827","l1837","l1866","l1873","l1901","l1909","l1926","l1933","l1951","l1957","l1968","l1969","l1976","l1989","l1993","l2049","l2113","l2118","l2121","l2123","l2146","l2158","l2170","l2183","l2184","l2232","l2233","l2234","l2251","l2257","l2263","l2265","l2282","l2301","l2305","l2312","l2313","l2342","l2347","l2348","l2351","l2370","l2373","l2374","l2379","l2381","l2382","l2387","l2388","l2389","l2390","l2395","l2396","l2401","l2403","l2405","l2407","l2409","l2411","l2435","l2457","l2474","l2483","l2485","l2488","l2492","l2493","l2495","l2542","l2547","l2551","l2552","l2555","l2569","l2573","l2576","l2579","l2581","l2583","l2598","l2604","l2606","l2615","l2616","l2629","l2660","l2665","l2667","l2668","l2671","l2676","l2678","l2679","l2680","l2685","l2698","l2701","l2703","l2708","l2712","l2714","l2726","l2735","l2758","l2774","l2775","l2779","l2780","l2783","l2785","l2787","l2798","l2799","l2804","l2807","l2816","l2817","l2818","l2822","l2823","l2828","l2830","l2831","l2833","l2841","l2842","l2843","l2845","l2862","l2866","l2927","l2932","l2950","l2955","l2963","l2964","l2965","l2966","l2968","l2969","l2970","l2973","l2975","l2976","l2980","l2981","l2982","l2987","l2990","l2994","l2997","l2998","l3004","l3005","l3009","l3012","l3027","l3028","l3030","l3039","l3042","l3053","l3055","l3059","l3064","l3065","l3069","l3090","l3092","l3094","l3097","l3100","l3104","l3113","l3127","l3146","l3151","l3153","l3167","l3169","l3172","l3173","l3194","l3195","l3198","l3199","l3203","l3209","l3228","l3238","l3241","l3242","l3247","l3252","l3253","l3255","l3257","l3258","l3259","l3261","l3263","l3264","l3265","l3266","l3271","l3272","l3274","l3275","l3276","l3277","l3339","l3340","l3341","l3343","l3344","l3347","l3362","l3363","l3402","l3403","l3404","l3408","l3409","l3411","l3413","l3417","l3418","l3420","l3422","l3423","l3424","l3438","l3444","l3462","l3464","l3474","l3477","l3501","l3502","l3524","l3562","l3570","l3573","l3580","l3587","l3629","l3637","l3656","l3660","l3680","l3696","l3702","l3703","l3705","l3717","l3719","l3723","l3725","l3754","l3756","l3758","l3766","l3767","l3786","l3788","l3818","l3824","l3935","l3939","l3943","l3946","l3948","l3949","l3951","l3953","l3965","l3967","l3976","l3989","l4013","l4016","l4020","l4022","l4023","l4024","l4026","l4028","l4031","l4032","l4038","l4041","l4043","l4047","l4050","l4052","l4053","l4056","l4083","l4117","l4150","l4169","l4174","l4175","l4178","l4180","l4184","l4186","l4189","l4190","l4193","l4195","l4196","l4197","l4198","l4199","l4230","l4236","l4240","l4241","l4243","l4249","l4263","l4267","l4268","l4289","l4295","l4300","l4306","l4312","l4313","l4315","l4316","l4320","l4321","l4322","l4324","l4326","l4327","l4330","l4331","l4332","l4333","l4336","l4340","l4341","l4344","l4345","l4348","l4349","l4354","l4357","l4358","l4361","l4364","l4366","l4367","l4370","l4376","l4379","l4383","l4392","l4400","l4404","l4421","l4432","l4465","l4480","l4515","l4517","l4520","l4528","l4530","l4531","l4532","l4533","l4535","l4537","l4539","l4544","l4545","l4546","l4548","l4550","l4552","l4553","l4554","l4555","l4556","l4557","l4558","l4559","l4563","l4564","l4565","l4566","l4567","l4575","l4584","l4624","l4666","l4683","l4688","l4722","l4761","l4768","l4773","l4783","l4788","l4810","l4814","l4840","l4853","l4859","l4888","l4894","l4896","l4899","l4915","l4924","l4925","l4928","l4931","l4955","l4982","l5006","l5011","l5035","l5058","l5075","l5084","l5129","l5134","l5139","l5146","l5160","l5174","l5192","l5201","l5207","l5219","l5229","l5243","l5258","l5263","l5304","l5329","l5337","l5378","l5379","l5382","l5392","l5398","l5412","l5416","l5422","l5523","l5533","l5548","l5557","l5563","l5572","l5583","l5593","l5601","l5613","l5639","l5647","l5670","l5673","l5681","l5689","l5702","l5709","l5722","l5729","l5737","l5752","l5809","l5810","l5816","l5822","l5827","l5828","l5839","l5850","l5861","l5884","l5910","l5917","l5943","l5949","l5955","l5960","l5963","l5965","l5985","l5991","l5993","l5998","l6005","l6015","l6018","l6045","l6064","l6077","l6101","l6102","l6113","l6118","l6126","l6127","l6129","l6139","l6141","l6154","l6158","l6159","l6161","l6170","l6178","l6182","l6187","l6214","l6222","l6242","l6245","l6253","l6278","l6281","l6289","l6291","l6294","l6298","l6299","l6301","l6304","l6306","l6308","l6318","l6347","l6354","l6357","l6358","l6372","l6377","l6402","l6419","l6422","l6424","l6479","l6484","l6489","l6494","l6504","l6506","l6508","l6514","l6516","l6520","l6525","l6530","l6550","l6560","l6568","l6572","l6588","l6590","l6594","l6596","l6609","l6616","l6617","l6618","l6620","l6635","l6653","l6655","l6669","l6671","l6702","l6722","l6745","l6765","l6774","l6786","l6816","l6832","l6842","l6855","l6867","l6874","l6877","l6879","l6885","l6887","l6890","l6919","l6922","l6924","l6931","l6972","l6985","l6987","l6990","l6998","l7009","l7019","l7045","l7058","l7067","l7114","l7115","l7116","l7119","l7121","l7125","l7126","l7166","l7169","l7172","l7227","l7235","l7238","l7244","l7254","l7269","l7274","l7296","l7310","l7337","l7343","l7379","l7385","l7387","l7439","l7441","l7453","l7455","l7456","l7457","l7458","l7461","l7462","l7463","l7466","l7493","l7519","l7524","l7526","l7552","l7583","l7585","l7588","l7589","l7597","l7645","l7698","l7705","l7745","l7768","l7778","l7782","l7815","l7828","l7839","l7840","l7849","l7852","l7853","l7855","l7856","l7858","l7859","l7861","l7865","l7875","l7882","l7895","l7903","l7907","l7908","l7915","l7942","l7973","l7982","l7999","l8000","l8003","l8004","l8005","l8020","l8030","l8031","l8032","l8037","l8038","l8040","l8041","l8044","l8046","l8049","l8054","l8060","l8063","l8068","l8069","l8077","l8085","l8113","l8125","l8132","l8133","l8134","l8135","l8136","l8154","l8156","l8158","l8159","l8162","l8163","l8164","l8165","l8166","l8168","l8169","l8170","l8171","l8172","l8176","l8189","l8202","l8220","l8224","l8231","l8232","l8233","l8237","l8238","l8239","l8252","l8275","l8276","l8278","l8280","l8282","l8283","l8285","l8286","l8287","l8289","l8331","l8363","l8373","l8378","l8382","l8390","l8401","l8402","l8405","l8407","l8408","l8422","l8449","l8539","l8562","l8585","l8586","l8605","l8608","l8618","l8619","l8620","l8621","l8641","l8642","l8656","l8688","l8737","l8764","l8766","l8769","l8770","l8774","l8783","l8784","l8785","l8787","l8804","l8808","l8823"]},{"id":"c017","kind":"lab","titles":{"id":"Alat Ukur, Dispenser Pipet, Suntikan","en":"Measuring equipment, pipette dispensers and syringes","ms":"Alat ukur, pendispens pipet dan picagari","fr":"Instruments de mesure, distributeurs de pipettes et seringues","es":"Instrumentos de medida, dispensadores de pipetas y jeringas"},"keys":["l1008","l1012","l1013","l1030","l1043","l1061","l1065","l1071","l1076","l1078","l1080","l1081","l1095","l1096","l1100","l1108","l1112","l1115","l1118","l1127","l1128","l1129","l1130","l1135","l1145","l1149","l1151","l1154","l1162","l1170","l1180","l1183","l1204","l1211","l1221","l1232","l1242","l1243","l1251","l1258","l1268","l1277","l1294","l1403","l1410","l1425","l1432","l1444","l1455","l1456","l1460","l1474","l1476","l1502","l1519","l1532","l1541","l1546","l1567","l1573","l1574","l1576","l1579","l1583","l1585","l1587","l1590","l1592","l1593","l1597","l1604","l1608","l1612","l1620","l1636","l1669","l1673","l1674","l1678","l1680","l1709","l1713","l1715","l1720","l1744","l1748","l1755","l1790","l1811","l1831","l1878","l1881","l1902","l1905","l1908","l1936","l1945","l1950","l1953","l1964","l1992","l2032","l2099","l2105","l2131","l2134","l2139","l2156","l2162","l2172","l2179","l2248","l2253","l2260","l2262","l2270","l2272","l2329","l2338","l2361","l2364","l2365","l2366","l2383","l2393","l2432","l2439","l2484","l2490","l2540","l2553","l2563","l2568","l2595","l2632","l2658","l2662","l2724","l2763","l2781","l2871","l2880","l2881","l2924","l2934","l2938","l2951","l2954","l2957","l2959","l2960","l2962","l3034","l3043","l3067","l3070","l3082","l3088","l3095","l3108","l3164","l3210","l3214","l3215","l3217","l3221","l3222","l3223","l3227","l3230","l3235","l3301","l3302","l3309","l3319","l3331","l3334","l3337","l3354","l3445","l3471","l3516","l3517","l3520","l3523","l3540","l3544","l3554","l3555","l3560","l3563","l3564","l3572","l3579","l3621","l3638","l3691","l3714","l3732","l3755","l3760","l3768","l3776","l3778","l3781","l3783","l3785","l3787","l3789","l3790","l3791","l3800","l3803","l3807","l3820","l3910","l3925","l3937","l3940","l3941","l3945","l3970","l3982","l4018","l4034","l4082","l4086","l4111","l4128","l4130","l4133","l4140","l4157","l4158","l4159","l4161","l4162","l4164","l4167","l4168","l4176","l4183","l4229","l4253","l4259","l4271","l4309","l4373","l4396","l4405","l4412","l4425","l4456","l4467","l4492","l4498","l4512","l4513","l4518","l4523","l4529","l4607","l4621","l4667","l4697","l4711","l4715","l4737","l4819","l4844","l4912","l4913","l4916","l4933","l4949","l4973","l5020","l5078","l5086","l5089","l5094","l5149","l5177","l5208","l5210","l5250","l5257","l5260","l5265","l5266","l5283","l5290","l5306","l5339","l5356","l5395","l5405","l5545","l5554","l5559","l5565","l5575","l5604","l5640","l5653","l5657","l5683","l5699","l5725","l5745","l5844","l5870","l5951","l5994","l6002","l6010","l6016","l6059","l6085","l6109","l6147","l6208","l6225","l6248","l6257","l6288","l6296","l6317","l6396","l6416","l6427","l6432","l6463","l6469","l6470","l6483","l6492","l6512","l6527","l6534","l6561","l6578","l6647","l6690","l6701","l6708","l6725","l6744","l6755","l6758","l6821","l6823","l6827","l6828","l6840","l6854","l6860","l6872","l6918","l6970","l7048","l7052","l7071","l7107","l7108","l7111","l7112","l7124","l7178","l7197","l7198","l7241","l7259","l7261","l7262","l7266","l7272","l7279","l7301","l7335","l7349","l7363","l7406","l7408","l7446","l7452","l7475","l7503","l7521","l7522","l7523","l7525","l7527","l7560","l7562","l7573","l7579","l7601","l7611","l7613","l7623","l7637","l7648","l7654","l7669","l7680","l7681","l7693","l7694","l7701","l7702","l7706","l7707","l7712","l7741","l7742","l7765","l7775","l7808","l7812","l7823","l7833","l7841","l7843","l7854","l7883","l7904","l7911","l7914","l7933","l7935","l7944","l7962","l7968","l7969","l7975","l7977","l7978","l7980","l7981","l8008","l8015","l8017","l8022","l8029","l8043","l8072","l8073","l8074","l8089","l8093","l8106","l8110","l8111","l8142","l8143","l8147","l8148","l8157","l8198","l8201","l8215","l8228","l8234","l8235","l8251","l8253","l8326","l8342","l8348","l8350","l8353","l8370","l8376","l8380","l8384","l8444","l8452","l8470","l8500","l8502","l8515","l8533","l8560","l8606","l8607","l8609","l8610","l8611","l8612","l8634","l8644","l8653","l8664","l8697","l8773","l8780","l8782","l8809","l8810","l8811"]},{"id":"c018","kind":"lab","titles":{"id":"Perlengkapan Laboratorium Penelitian","en":"Research laboratory supplies","ms":"Kelengkapan makmal penyelidikan","fr":"Fournitures de laboratoire de recherche","es":"Material de laboratorio de investigación"},"keys":["l1015","l1016","l1021","l1023","l1024","l1029","l1033","l1035","l1045","l1050","l1051","l1055","l1069","l1070","l1072","l1085","l1097","l1099","l1110","l1111","l1113","l1131","l1134","l1137","l1138","l1139","l1140","l1142","l1143","l1148","l1150","l1152","l1153","l1158","l1164","l1165","l1169","l1178","l1179","l1184","l1190","l1195","l1198","l1210","l1219","l1220","l1253","l1254","l1271","l1281","l1282","l1283","l1290","l1291","l1292","l1293","l1295","l1303","l1307","l1308","l1310","l1316","l1318","l1320","l1322","l1324","l1326","l1327","l1329","l1331","l1335","l1336","l1337","l1338","l1339","l1343","l1344","l1345","l1346","l1347","l1350","l1351","l1352","l1354","l1355","l1356","l1357","l1360","l1361","l1362","l1364","l1365","l1366","l1367","l1368","l1370","l1386","l1391","l1395","l1423","l1434","l1438","l1440","l1443","l1448","l1450","l1491","l1513","l1514","l1524","l1537","l1544","l1545","l1549","l1552","l1553","l1556","l1558","l1561","l1562","l1563","l1566","l1568","l1572","l1595","l1610","l1615","l1628","l1632","l1634","l1642","l1644","l1650","l1651","l1652","l1654","l1655","l1656","l1657","l1658","l1664","l1675","l1700","l1705","l1708","l1712","l1718","l1727","l1736","l1743","l1750","l1768","l1773","l1781","l1782","l1784","l1786","l1791","l1808","l1809","l1813","l1824","l1826","l1830","l1832","l1834","l1835","l1838","l1840","l1847","l1848","l1853","l1854","l1855","l1856","l1861","l1863","l1864","l1867","l1868","l1869","l1871","l1876","l1883","l1884","l1886","l1888","l1891","l1893","l1895","l1896","l1899","l1904","l1907","l1910","l1912","l1916","l1917","l1919","l1920","l1921","l1922","l1927","l1940","l1941","l1946","l1947","l1955","l1972","l1979","l1980","l1984","l1986","l1996","l1998","l1999","l2003","l2004","l2005","l2007","l2009","l2010","l2012","l2013","l2014","l2016","l2017","l2020","l2024","l2027","l2028","l2029","l2030","l2033","l2038","l2040","l2041","l2045","l2047","l2052","l2054","l2056","l2057","l2058","l2062","l2065","l2066","l2067","l2071","l2073","l2074","l2078","l2082","l2083","l2091","l2092","l2094","l2101","l2102","l2104","l2107","l2115","l2117","l2119","l2124","l2125","l2126","l2128","l2142","l2145","l2147","l2148","l2151","l2152","l2153","l2155","l2157","l2159","l2161","l2171","l2175","l2176","l2177","l2178","l2180","l2181","l2182","l2187","l2188","l2192","l2194","l2195","l2196","l2197","l2198","l2201","l2203","l2204","l2205","l2206","l2207","l2211","l2213","l2216","l2218","l2219","l2227","l2231","l2237","l2241","l2245","l2247","l2249","l2250","l2271","l2281","l2284","l2285","l2286","l2291","l2297","l2299","l2300","l2303","l2306","l2309","l2311","l2314","l2316","l2317","l2318","l2321","l2323","l2326","l2330","l2331","l2333","l2335","l2336","l2337","l2339","l2344","l2346","l2355","l2357","l2363","l2368","l2375","l2378","l2391","l2392","l2397","l2398","l2399","l2402","l2406","l2408","l2410","l2413","l2414","l2416","l2419","l2421","l2422","l2423","l2425","l2427","l2428","l2430","l2453","l2455","l2458","l2461","l2466","l2471","l2473","l2478","l2482","l2486","l2497","l2501","l2502","l2504","l2506","l2507","l2509","l2510","l2513","l2514","l2515","l2516","l2517","l2518","l2519","l2520","l2521","l2522","l2523","l2524","l2525","l2526","l2528","l2529","l2541","l2544","l2546","l2550","l2554","l2556","l2558","l2560","l2565","l2570","l2571","l2572","l2574","l2575","l2586","l2592","l2596","l2607","l2610","l2613","l2622","l2628","l2633","l2636","l2638","l2640","l2643","l2649","l2652","l2655","l2657","l2659","l2661","l2663","l2664","l2666","l2669","l2673","l2686","l2688","l2690","l2691","l2696","l2705","l2706","l2707","l2709","l2716","l2720","l2721","l2722","l2723","l2727","l2730","l2731","l2732","l2738","l2740","l2741","l2742","l2743","l2744","l2745","l2747","l2751","l2756","l2757","l2759","l2760","l2764","l2766","l2767","l2770","l2782","l2784","l2789","l2790","l2791","l2797","l2801","l2805","l2806","l2809","l2810","l2811","l2815","l2819","l2827","l2832","l2834","l2835","l2836","l2846","l2847","l2851","l2855","l2857","l2858","l2869","l2874","l2882","l2883","l2884","l2885","l2886","l2887","l2888","l2890","l2891","l2892","l2893","l2894","l2895","l2897","l2898","l2899","l2900","l2902","l2909","l2914","l2915","l2917","l2920","l2921","l2926","l2928","l2930","l2931","l2935","l2939","l2942","l2944","l2946","l2967","l2972","l2977","l2983","l2985","l2986","l2989","l2991","l3006","l3007","l3008","l3011","l3014","l3016","l3018","l3019","l3020","l3021","l3024","l3031","l3038","l3041","l3045","l3046","l3047","l3049","l3050","l3052","l3057","l3060","l3061","l3066","l3071","l3074","l3075","l3076","l3077","l3078","l3083","l3086","l3087","l3089","l3091","l3096","l3099","l3103","l3105","l3110","l3112","l3115","l3118","l3120","l3123","l3124","l3125","l3128","l3129","l3132","l3134","l3139","l3141","l3142","l3144","l3145","l3147","l3148","l3150","l3154","l3155","l3158","l3159","l3161","l3162","l3163","l3168","l3170","l3171","l3174","l3175","l3176","l3177","l3179","l3181","l3183","l3186","l3188","l3191","l3193","l3196","l3201","l3216","l3229","l3234","l3243","l3260","l3268","l3270","l3279","l3280","l3282","l3285","l3288","l3290","l3291","l3294","l3295","l3297","l3299","l3307","l3311","l3312","l3314","l3321","l3332","l3342","l3349","l3351","l3353","l3360","l3364","l3365","l3366","l3367","l3371","l3373","l3377","l3379","l3380","l3381","l3383","l3387","l3389","l3391","l3396","l3406","l3410","l3416","l3419","l3421","l3425","l3426","l3427","l3428","l3429","l3431","l3433","l3434","l3440","l3441","l3442","l3446","l3447","l3450","l3452","l3454","l3455","l3459","l3460","l3461","l3463","l3465","l3466","l3467","l3470","l3472","l3473","l3483","l3493","l3495","l3514","l3525","l3526","l3527","l3529","l3530","l3532","l3533","l3535","l3536","l3537","l3538","l3539","l3541","l3547","l3548","l3550","l3551","l3552","l3553","l3565","l3574","l3576","l3581","l3582","l3585","l3589","l3591","l3593","l3595","l3598","l3600","l3601","l3602","l3603","l3608","l3611","l3614","l3620","l3622","l3624","l3628","l3630","l3634","l3635","l3640","l3641","l3646","l3649","l3650","l3653","l3657","l3658","l3659","l3661","l3662","l3663","l3664","l3665","l3666","l3667","l3669","l3673","l3675","l3677","l3678","l3679","l3681","l3682","l3683","l3684","l3686","l3693","l3694","l3695","l3698","l3699","l3700","l3704","l3708","l3710","l3715","l3718","l3720","l3721","l3727","l3728","l3731","l3735","l3737","l3738","l3740","l3741","l3743","l3745","l3746","l3747","l3750","l3752","l3762","l3769","l3770","l3775","l3795","l3797","l3799","l3802","l3804","l3809","l3810","l3816","l3827","l3832","l3835","l3841","l3843","l3847","l3849","l3852","l3864","l3866","l3869","l3876","l3877","l3878","l3881","l3882","l3883","l3885","l3886","l3887","l3891","l3892","l3893","l3894","l3895","l3896","l3897","l3901","l3902","l3904","l3906","l3907","l3908","l3911","l3912","l3915","l3916","l3917","l3918","l3921","l3927","l3931","l3932","l3934","l3938","l3950","l3955","l3956","l3958","l3962","l3963","l3971","l3977","l3979","l3983","l3986","l3992","l3997","l4001","l4004","l4010","l4036","l4039","l4042","l4045","l4049","l4051","l4055","l4058","l4059","l4062","l4069","l4071","l4072","l4075","l4079","l4080","l4081","l4085","l4087","l4089","l4090","l4091","l4092","l4094","l4096","l4098","l4100","l4106","l4112","l4116","l4118","l4119","l4122","l4123","l4124","l4125","l4129","l4134","l4144","l4151","l4153","l4173","l4177","l4182","l4187","l4200","l4201","l4202","l4203","l4204","l4205","l4206","l4207","l4208","l4209","l4210","l4211","l4212","l4213","l4214","l4215","l4216","l4217","l4218","l4219","l4220","l4221","l4222","l4223","l4224","l4225","l4226","l4252","l4257","l4260","l4262","l4265","l4270","l4276","l4282","l4287","l4299","l4303","l4311","l4314","l4317","l4319","l4323","l4325","l4334","l4335","l4338","l4343","l4346","l4350","l4355","l4359","l4362","l4365","l4368","l4371","l4372","l4374","l4378","l4384","l4391","l4416","l4420","l4427","l4430","l4431","l4434","l4439","l4440","l4441","l4443","l4444","l4446","l4447","l4450","l4451","l4454","l4455","l4457","l4469","l4473","l4491","l4493","l4500","l4524","l4525","l4536","l4538","l4541","l4547","l4549","l4551","l4560","l4574","l4579","l4583","l4594","l4595","l4625","l4626","l4627","l4628","l4629","l4630","l4631","l4632","l4633","l4634","l4635","l4636","l4637","l4638","l4639","l4640","l4641","l4642","l4643","l4644","l4645","l4646","l4647","l4648","l4649","l4650","l4651","l4652","l4653","l4654","l4655","l4659","l4661","l4662","l4668","l4673","l4675","l4677","l4679","l4680","l4685","l4692","l4694","l4701","l4706","l4707","l4709","l4733","l4760","l4766","l4770","l4772","l4782","l4797","l4802","l4806","l4822","l4830","l4836","l4843","l4845","l4846","l4848","l4878","l4898","l4903","l4907","l4921","l4930","l4934","l4935","l4937","l4939","l4943","l4946","l4948","l4951","l4952","l4953","l4954","l4956","l4957","l4958","l4960","l4961","l4963","l4964","l4968","l4969","l4972","l4974","l4975","l4976","l4977","l4979","l4980","l4983","l4984","l5001","l5012","l5013","l5014","l5015","l5016","l5019","l5021","l5022","l5023","l5024","l5025","l5026","l5027","l5028","l5029","l5030","l5031","l5032","l5033","l5034","l5039","l5040","l5045","l5048","l5049","l5055","l5056","l5061","l5063","l5064","l5065","l5066","l5067","l5068","l5069","l5070","l5082","l5088","l5090","l5091","l5092","l5098","l5099","l5101","l5102","l5103","l5105","l5107","l5108","l5109","l5110","l5111","l5113","l5115","l5117","l5119","l5121","l5124","l5125","l5126","l5127","l5128","l5145","l5167","l5170","l5178","l5181","l5185","l5186","l5190","l5191","l5193","l5195","l5198","l5199","l5200","l5217","l5226","l5234","l5237","l5241","l5254","l5256","l5259","l5267","l5271","l5274","l5276","l5277","l5280","l5281","l5284","l5285","l5286","l5287","l5288","l5289","l5291","l5303","l5311","l5336","l5340","l5351","l5368","l5371","l5375","l5376","l5383","l5391","l5402","l5404","l5410","l5421","l5426","l5427","l5428","l5429","l5430","l5431","l5432","l5433","l5434","l5435","l5436","l5437","l5438","l5439","l5440","l5441","l5442","l5443","l5444","l5445","l5447","l5448","l5449","l5450","l5452","l5454","l5455","l5456","l5459","l5461","l5462","l5463","l5464","l5465","l5466","l5467","l5468","l5469","l5470","l5471","l5472","l5473","l5474","l5475","l5476","l5477","l5478","l5479","l5480","l5481","l5482","l5483","l5484","l5485","l5486","l5487","l5488","l5489","l5490","l5491","l5492","l5493","l5494","l5495","l5496","l5497","l5498","l5499","l5500","l5501","l5502","l5503","l5504","l5513","l5515","l5518","l5524","l5532","l5543","l5551","l5562","l5578","l5582","l5588","l5592","l5594","l5600","l5609","l5616","l5617","l5618","l5619","l5623","l5624","l5625","l5630","l5638","l5646","l5655","l5656","l5658","l5664","l5688","l5698","l5715","l5719","l5721","l5740","l5743","l5748","l5751","l5755","l5756","l5757","l5758","l5759","l5760","l5761","l5762","l5763","l5764","l5765","l5766","l5767","l5768","l5769","l5770","l5771","l5772","l5773","l5774","l5775","l5776","l5777","l5778","l5779","l5780","l5781","l5782","l5783","l5784","l5785","l5786","l5787","l5788","l5789","l5790","l5791","l5792","l5793","l5795","l5796","l5797","l5798","l5799","l5800","l5801","l5802","l5803","l5804","l5805","l5806","l5807","l5820","l5821","l5829","l5852","l5862","l5866","l5872","l5873","l5889","l5894","l5896","l5897","l5900","l5918","l5919","l5920","l5921","l5922","l5923","l5924","l5925","l5926","l5927","l5928","l5929","l5930","l5931","l5932","l5933","l5934","l5935","l5936","l5937","l5938","l5939","l5944","l5950","l5954","l5957","l5962","l5964","l5968","l5973","l5975","l5982","l5984","l5987","l5996","l5997","l6000","l6006","l6013","l6025","l6028","l6034","l6038","l6043","l6047","l6048","l6049","l6050","l6051","l6052","l6053","l6054","l6055","l6056","l6060","l6061","l6063","l6065","l6066","l6068","l6074","l6075","l6076","l6078","l6079","l6080","l6081","l6083","l6086","l6094","l6107","l6117","l6122","l6124","l6128","l6131","l6136","l6137","l6140","l6142","l6146","l6155","l6160","l6198","l6221","l6229","l6230","l6231","l6232","l6233","l6234","l6235","l6236","l6237","l6238","l6241","l6243","l6244","l6249","l6254","l6255","l6258","l6263","l6265","l6266","l6269","l6271","l6274","l6277","l6283","l6286","l6295","l6297","l6303","l6310","l6313","l6314","l6316","l6320","l6324","l6328","l6333","l6334","l6344","l6345","l6350","l6352","l6370","l6401","l6406","l6407","l6408","l6409","l6410","l6411","l6412","l6421","l6426","l6428","l6430","l6433","l6434","l6436","l6437","l6445","l6448","l6450","l6451","l6452","l6453","l6454","l6455","l6456","l6457","l6458","l6459","l6460","l6465","l6466","l6471","l6473","l6478","l6488","l6493","l6497","l6500","l6502","l6503","l6505","l6507","l6509","l6511","l6513","l6519","l6522","l6524","l6528","l6529","l6532","l6535","l6536","l6537","l6539","l6540","l6543","l6545","l6547","l6549","l6559","l6563","l6567","l6587","l6605","l6608","l6614","l6619","l6622","l6623","l6629","l6632","l6636","l6652","l6656","l6659","l6660","l6664","l6666","l6667","l6668","l6673","l6675","l6680","l6681","l6682","l6683","l6684","l6685","l6696","l6697","l6698","l6705","l6707","l6709","l6710","l6712","l6718","l6727","l6730","l6731","l6734","l6735","l6737","l6740","l6746","l6750","l6753","l6767","l6779","l6780","l6812","l6813","l6814","l6815","l6817","l6833","l6836","l6845","l6849","l6850","l6851","l6864","l6869","l6873","l6875","l6876","l6878","l6880","l6882","l6883","l6884","l6886","l6889","l6892","l6894","l6895","l6897","l6898","l6899","l6900","l6901","l6903","l6904","l6906","l6908","l6909","l6910","l6913","l6914","l6921","l6928","l6929","l6942","l6943","l6944","l6945","l6949","l6950","l6953","l6955","l6956","l6968","l6984","l6988","l6994","l6995","l6996","l6997","l7000","l7001","l7002","l7003","l7008","l7013","l7015","l7017","l7021","l7022","l7023","l7024","l7025","l7026","l7028","l7030","l7037","l7049","l7056","l7061","l7065","l7066","l7069","l7073","l7074","l7075","l7079","l7080","l7081","l7082","l7084","l7090","l7091","l7092","l7093","l7094","l7099","l7100","l7103","l7104","l7106","l7117","l7120","l7123","l7129","l7130","l7131","l7132","l7133","l7135","l7143","l7148","l7150","l7151","l7154","l7155","l7156","l7157","l7158","l7163","l7177","l7185","l7190","l7192","l7193","l7195","l7196","l7199","l7202","l7206","l7209","l7210","l7212","l7213","l7214","l7216","l7217","l7222","l7223","l7224","l7226","l7228","l7230","l7231","l7233","l7234","l7236","l7237","l7240","l7242","l7243","l7251","l7260","l7264","l7265","l7267","l7271","l7280","l7283","l7290","l7292","l7293","l7295","l7298","l7302","l7303","l7316","l7317","l7318","l7320","l7321","l7323","l7326","l7328","l7330","l7336","l7338","l7342","l7353","l7354","l7355","l7356","l7357","l7358","l7359","l7360","l7377","l7378","l7380","l7391","l7401","l7405","l7409","l7415","l7416","l7419","l7420","l7426","l7429","l7434","l7436","l7445","l7451","l7473","l7477","l7478","l7479","l7480","l7481","l7482","l7483","l7484","l7491","l7498","l7499","l7500","l7501","l7505","l7511","l7512","l7514","l7516","l7518","l7556","l7557","l7558","l7559","l7565","l7600","l7607","l7618","l7626","l7628","l7630","l7632","l7636","l7639","l7650","l7657","l7662","l7664","l7665","l7667","l7668","l7687","l7689","l7692","l7696","l7700","l7722","l7733","l7734","l7735","l7737","l7738","l7739","l7740","l7749","l7753","l7754","l7755","l7756","l7757","l7758","l7759","l7760","l7761","l7762","l7763","l7766","l7772","l7774","l7777","l7790","l7793","l7796","l7798","l7806","l7809","l7810","l7813","l7814","l7825","l7831","l7835","l7836","l7837","l7838","l7842","l7844","l7847","l7848","l7860","l7863","l7866","l7869","l7881","l7888","l7889","l7898","l7899","l7901","l7905","l7906","l7909","l7910","l7916","l7917","l7921","l7931","l7934","l7936","l7938","l7940","l7949","l7951","l7959","l7964","l7970","l7974","l7976","l7983","l7985","l7986","l7987","l7988","l7989","l7990","l7992","l7994","l7996","l8001","l8010","l8011","l8012","l8014","l8023","l8024","l8025","l8026","l8027","l8028","l8033","l8035","l8036","l8048","l8052","l8055","l8057","l8064","l8065","l8070","l8076","l8078","l8084","l8088","l8091","l8094","l8097","l8099","l8100","l8101","l8104","l8139","l8141","l8144","l8145","l8146","l8149","l8151","l8153","l8161","l8167","l8173","l8174","l8175","l8178","l8191","l8193","l8200","l8203","l8204","l8206","l8208","l8209","l8230","l8248","l8249","l8250","l8254","l8256","l8260","l8261","l8262","l8263","l8264","l8265","l8266","l8267","l8268","l8269","l8273","l8274","l8277","l8281","l8292","l8293","l8294","l8295","l8297","l8301","l8302","l8303","l8306","l8307","l8323","l8324","l8325","l8333","l8334","l8335","l8337","l8340","l8355","l8368","l8383","l8386","l8387","l8388","l8389","l8391","l8394","l8395","l8396","l8397","l8400","l8403","l8404","l8406","l8415","l8421","l8443","l8445","l8453","l8454","l8455","l8456","l8457","l8458","l8459","l8460","l8461","l8467","l8469","l8472","l8473","l8474","l8475","l8476","l8477","l8478","l8479","l8480","l8481","l8497","l8503","l8522","l8534","l8536","l8555","l8557","l8558","l8563","l8587","l8590","l8592","l8615","l8616","l8617","l8624","l8625","l8626","l8627","l8628","l8629","l8630","l8631","l8632","l8633","l8636","l8640","l8643","l8646","l8647","l8648","l8649","l8650","l8651","l8652","l8661","l8701","l8709","l8717","l8721","l8727","l8728","l8730","l8732","l8734","l8735","l8736","l8739","l8741","l8749","l8751","l8759","l8760","l8761","l8762","l8772","l8776","l8779","l8786","l8788","l8789","l8792","l8795","l8800","l8803","l8805","l8806","l8807","l8814","l8815","l8816","l8817","l8818","l8819","l8820","l8822","l8824","l8826","l8830","l8831"]},{"id":"c019","kind":"lab","titles":{"id":"Penyimpanan, Peralatan, Fasilitas Laboratorium","en":"Storage, equipment and laboratory facilities","ms":"Penyimpanan, peralatan dan kemudahan makmal","fr":"Rangement, équipement et installations de laboratoire","es":"Almacenamiento, equipos e instalaciones de laboratorio"},"keys":["l1018","l1032","l1066","l1086","l1087","l1089","l1091","l1101","l1102","l1103","l1105","l1117","l1122","l1132","l1187","l1191","l1201","l1238","l1240","l1247","l1248","l1259","l1261","l1266","l1278","l1289","l1304","l1323","l1333","l1340","l1349","l1353","l1359","l1381","l1382","l1388","l1392","l1393","l1399","l1401","l1406","l1409","l1411","l1414","l1419","l1420","l1501","l1507","l1538","l1565","l1580","l1584","l1586","l1599","l1617","l1638","l1663","l1687","l1688","l1693","l1696","l1703","l1729","l1749","l1752","l1777","l1785","l1789","l1796","l1798","l1799","l1803","l1806","l1816","l1829","l1849","l1887","l1889","l1890","l1911","l1913","l1918","l1925","l1931","l1959","l1971","l2002","l2008","l2018","l2031","l2036","l2037","l2059","l2079","l2085","l2106","l2109","l2132","l2135","l2167","l2190","l2199","l2210","l2226","l2236","l2256","l2259","l2269","l2274","l2304","l2307","l2328","l2332","l2360","l2394","l2400","l2404","l2434","l2465","l2503","l2536","l2578","l2590","l2593","l2625","l2626","l2637","l2644","l2648","l2674","l2683","l2697","l2702","l2711","l2729","l2733","l2739","l2748","l2754","l2765","l2769","l2792","l2794","l2837","l2859","l2889","l2911","l2979","l3022","l3056","l3080","l3093","l3102","l3111","l3136","l3137","l3152","l3166","l3182","l3184","l3187","l3189","l3245","l3286","l3287","l3289","l3305","l3328","l3338","l3350","l3375","l3384","l3392","l3412","l3496","l3508","l3509","l3534","l3542","l3569","l3609","l3615","l3644","l3647","l3651","l3674","l3689","l3733","l3736","l3739","l3764","l3772","l3779","l3796","l3808","l3813","l3814","l3817","l3819","l3822","l3823","l3828","l3834","l3840","l3851","l3933","l3966","l3999","l4061","l4066","l4068","l4097","l4101","l4104","l4113","l4121","l4131","l4132","l4135","l4136","l4138","l4142","l4160","l4245","l4285","l4305","l4353","l4356","l4360","l4387","l4388","l4397","l4408","l4437","l4448","l4449","l4462","l4486","l4503","l4504","l4505","l4514","l4527","l4573","l4596","l4604","l4605","l4612","l4669","l4676","l4682","l4687","l4698","l4703","l4712","l4718","l4721","l4730","l4731","l4740","l4744","l4749","l4762","l4765","l4787","l4793","l4796","l4801","l4805","l4809","l4821","l4829","l4835","l4839","l4847","l4867","l4893","l4902","l4914","l4923","l4936","l4950","l4971","l5004","l5005","l5053","l5059","l5076","l5141","l5144","l5162","l5172","l5184","l5197","l5206","l5225","l5233","l5249","l5278","l5302","l5319","l5327","l5335","l5341","l5354","l5362","l5366","l5367","l5370","l5390","l5397","l5409","l5420","l5512","l5522","l5528","l5531","l5542","l5550","l5556","l5631","l5633","l5635","l5637","l5645","l5651","l5654","l5663","l5675","l5679","l5700","l5711","l5713","l5744","l5818","l5824","l5826","l5835","l5843","l5847","l5848","l5854","l5859","l5863","l5871","l5877","l5883","l5887","l5890","l5891","l5906","l5945","l5953","l6003","l6012","l6035","l6040","l6070","l6088","l6095","l6148","l6153","l6156","l6168","l6176","l6180","l6202","l6209","l6217","l6228","l6246","l6262","l6285","l6300","l6302","l6309","l6319","l6321","l6337","l6340","l6367","l6385","l6399","l6468","l6551","l6571","l6593","l6595","l6603","l6610","l6615","l6621","l6651","l6658","l6662","l6663","l6665","l6670","l6679","l6687","l6704","l6760","l6764","l6768","l6770","l6776","l6782","l6809","l6810","l6826","l6831","l6835","l6846","l6853","l6857","l6870","l6881","l6915","l6917","l6920","l6934","l6964","l6989","l6991","l7020","l7032","l7041","l7053","l7057","l7063","l7070","l7078","l7086","l7087","l7088","l7089","l7141","l7142","l7176","l7181","l7201","l7204","l7221","l7232","l7245","l7246","l7263","l7273","l7277","l7281","l7287","l7322","l7324","l7327","l7339","l7341","l7346","l7348","l7376","l7383","l7384","l7399","l7400","l7404","l7413","l7433","l7454","l7459","l7460","l7464","l7468","l7474","l7487","l7488","l7496","l7539","l7540","l7541","l7542","l7543","l7544","l7545","l7546","l7547","l7548","l7549","l7550","l7551","l7568","l7605","l7610","l7614","l7624","l7629","l7633","l7663","l7675","l7704","l7718","l7720","l7724","l7725","l7726","l7727","l7728","l7729","l7730","l7731","l7744","l7783","l7784","l7792","l7795","l7801","l7816","l7819","l7824","l7826","l7878","l7879","l7920","l7923","l7926","l7930","l7946","l7947","l7979","l8006","l8080","l8103","l8114","l8130","l8152","l8160","l8179","l8183","l8226","l8284","l8320","l8321","l8322","l8357","l8362","l8377","l8381","l8410","l8412","l8504","l8509","l8517","l8528","l8532","l8556","l8559","l8561","l8593","l8613","l8638","l8691","l8753","l8754","l8763","l8797"]},{"id":"c020","kind":"lab","titles":{"id":"Pengaduk, Penghancur, Pencampur","en":"Stirring, grinding and mixing","ms":"Pengacauan, pengisaran dan pencampuran","fr":"Agitation, broyage et mélange","es":"Agitación, trituración y mezcla"},"keys":["l1020","l1026","l1042","l1048","l1052","l1064","l1075","l1136","l1141","l1159","l1177","l1215","l1256","l1284","l1287","l1348","l1363","l1369","l1375","l1378","l1379","l1384","l1385","l1404","l1408","l1412","l1418","l1421","l1424","l1426","l1430","l1431","l1435","l1437","l1446","l1452","l1454","l1458","l1469","l1479","l1485","l1508","l1554","l1559","l1570","l1600","l1630","l1661","l1666","l1668","l1671","l1698","l1699","l1706","l1711","l1754","l1780","l1794","l1805","l1807","l1823","l1825","l1839","l1841","l1852","l1857","l1870","l1872","l1874","l1877","l1885","l1892","l1897","l1914","l1924","l1928","l1930","l1934","l1938","l1943","l1952","l1956","l1963","l1991","l2000","l2001","l2011","l2022","l2023","l2025","l2080","l2095","l2097","l2100","l2127","l2129","l2133","l2137","l2141","l2143","l2149","l2160","l2166","l2168","l2191","l2200","l2202","l2208","l2209","l2214","l2215","l2221","l2242","l2255","l2266","l2276","l2280","l2293","l2353","l2369","l2437","l2440","l2444","l2481","l2585","l2587","l2588","l2589","l2591","l2675","l2717","l2750","l2761","l2777","l2820","l2825","l2839","l2861","l2901","l2916","l2923","l2933","l2940","l2984","l3010","l3023","l3029","l3035","l3058","l3068","l3114","l3135","l3138","l3140","l3190","l3208","l3213","l3231","l3293","l3296","l3298","l3304","l3348","l3355","l3356","l3357","l3358","l3386","l3430","l3448","l3475","l3491","l3494","l3543","l3545","l3546","l3549","l3558","l3559","l3561","l3566","l3568","l3571","l3575","l3577","l3578","l3583","l3584","l3586","l3588","l3592","l3610","l3617","l3625","l3627","l3633","l3636","l3652","l3761","l3774","l3826","l3830","l3831","l3836","l3848","l3850","l3860","l3867","l3871","l3874","l3889","l3903","l3919","l3922","l3936","l3969","l3975","l3978","l4007","l4008","l4011","l4014","l4021","l4070","l4074","l4077","l4145","l4163","l4171","l4228","l4232","l4233","l4239","l4244","l4248","l4251","l4275","l4281","l4291","l4297","l4302","l4310","l4329","l4390","l4399","l4402","l4403","l4415","l4436","l4442","l4471","l4485","l4490","l4495","l4497","l4499","l4506","l4507","l4508","l4509","l4510","l4511","l4606","l4670","l4695","l4699","l4702","l4710","l4732","l4735","l4736","l4739","l4751","l4755","l4776","l4781","l4786","l4792","l4808","l4813","l4816","l4828","l4834","l4851","l4856","l4866","l4881","l4885","l4892","l4906","l4987","l5000","l5042","l5043","l5077","l5138","l5142","l5143","l5150","l5176","l5187","l5194","l5212","l5216","l5232","l5255","l5262","l5268","l5269","l5279","l5301","l5310","l5316","l5326","l5346","l5350","l5361","l5369","l5374","l5380","l5387","l5401","l5408","l5414","l5419","l5509","l5529","l5541","l5547","l5549","l5561","l5567","l5571","l5581","l5587","l5591","l5597","l5612","l5620","l5621","l5622","l5648","l5678","l5684","l5686","l5690","l5696","l5703","l5720","l5724","l5731","l5738","l5747","l5812","l5813","l5823","l5830","l5838","l5841","l5865","l5882","l5901","l5903","l5948","l5952","l5978","l5981","l5990","l5992","l5995","l6009","l6026","l6071","l6072","l6084","l6089","l6090","l6091","l6092","l6098","l6100","l6111","l6112","l6120","l6121","l6123","l6144","l6162","l6171","l6186","l6194","l6196","l6203","l6223","l6272","l6343","l6369","l6393","l6405","l6464","l6477","l6481","l6487","l6499","l6538","l6553","l6556","l6558","l6566","l6585","l6586","l6602","l6626","l6677","l6716","l6724","l6759","l6778","l6789","l6802","l6808","l6820","l6830","l6843","l6844","l6926","l6980","l6983","l7005","l7097","l7118","l7138","l7145","l7161","l7167","l7175","l7179","l7182","l7218","l7258","l7286","l7299","l7311","l7313","l7314","l7325","l7329","l7332","l7333","l7372","l7392","l7394","l7402","l7440","l7465","l7476","l7502","l7504","l7507","l7520","l7534","l7566","l7567","l7581","l7596","l7599","l7604","l7625","l7627","l7631","l7634","l7635","l7640","l7672","l7686","l7709","l7721","l7746","l7767","l7773","l7776","l7780","l7781","l7787","l7788","l7789","l7797","l7829","l7845","l7886","l7902","l7925","l7929","l7941","l7953","l7956","l7963","l8021","l8066","l8071","l8115","l8116","l8124","l8129","l8131","l8140","l8182","l8188","l8192","l8195","l8308","l8309","l8310","l8311","l8312","l8313","l8314","l8315","l8316","l8317","l8318","l8319","l8336","l8351","l8372","l8411","l8448","l8451","l8506","l8525","l8529","l8530","l8553","l8554","l8589","l8639","l8666","l8668","l8702","l8708","l8711","l8713","l8716","l8744","l8746","l8771","l8777"]},{"id":"c021","kind":"lab","titles":{"id":"Pembersihan, Sterilisasi, Pembersih, Sanitasi, Pembuangan","en":"Cleaning, sterilization, sanitation and waste disposal","ms":"Pembersihan, pensterilan, sanitasi dan pelupusan sisa","fr":"Nettoyage, stérilisation, assainissement et élimination des déchets","es":"Limpieza, esterilización, saneamiento y eliminación de residuos"},"keys":["l1027","l1181","l1269","l1272","l1372","l1445","l1453","l1464","l1467","l1472","l1494","l1601","l1635","l1707","l1719","l1767","l1860","l1894","l1923","l1948","l1966","l2068","l2169","l2279","l2288","l2289","l2292","l2358","l2442","l2599","l2601","l2689","l2922","l2988","l3284","l3324","l3345","l3352","l3480","l3599","l3605","l3842","l3853","l3868","l3973","l4067","l4242","l4347","l4352","l4460","l4521","l4586","l4603","l4609","l4855","l4861","l4873","l4877","l4884","l4891","l4897","l4901","l4910","l4986","l4990","l5017","l5038","l5046","l5073","l5079","l5189","l5253","l5261","l5626","l5692","l5707","l5718","l5730","l5735","l5749","l5916","l6096","l6097","l6204","l6205","l6311","l6384","l6404","l6630","l6642","l6689","l6706","l6773","l6819","l6825","l6893","l6936","l6963","l6971","l7011","l7040","l7043","l7149","l7170","l7180","l7257","l7297","l7352","l7397","l7449","l7471","l7561","l7644","l7708","l7710","l7719","l7785","l7786","l7864","l7867","l7913","l8053","l8128","l8181","l8190","l8229","l8245","l8343","l8468","l8496","l8508","l8588","l8715","l8828"]},{"id":"c022","kind":"lab","titles":{"id":"Meja, Lemari Area Bersih","en":"Tables and cabinets for clean areas","ms":"Meja dan kabinet untuk kawasan bersih","fr":"Tables et armoires pour zones propres","es":"Mesas y armarios para zonas limpias"},"keys":["l1028","l1034","l1038","l1047","l1059","l1107","l1216","l1246","l1262","l1285","l1288","l1441","l1451","l1503","l1509","l1510","l1512","l1515","l1548","l1643","l1653","l1665","l1704","l1717","l1723","l1728","l1732","l1733","l1735","l1737","l1738","l1746","l1774","l1822","l1836","l1843","l1846","l1862","l1985","l1990","l1995","l2043","l2055","l2061","l2069","l2070","l2090","l2108","l2110","l2111","l2164","l2223","l2258","l2275","l2287","l2372","l2377","l2380","l2418","l2429","l2431","l2460","l2463","l2468","l2475","l2534","l2564","l2566","l2603","l2612","l2614","l2624","l2645","l2692","l2704","l2943","l2948","l3032","l3063","l3079","l3121","l3192","l3219","l3224","l3225","l3330","l3333","l3335","l3370","l3376","l3385","l3399","l3435","l3451","l3482","l3484","l3485","l3499","l3507","l3511","l3519","l3597","l3623","l3626","l3631","l3672","l3742","l3744","l3806","l3857","l3863","l3873","l3875","l3879","l3952","l3988","l3990","l4102","l4105","l4107","l4139","l4264","l4273","l4279","l4284","l4290","l4293","l4301","l4304","l4363","l4382","l4406","l4414","l4453","l4468","l4484","l4570","l4578","l4585","l4592","l4611","l4614","l4618","l4720","l4725","l4726","l4729","l4743","l4754","l4758","l4759","l4774","l4804","l4820","l4826","l4833","l4842","l4865","l4890","l4900","l4942","l4959","l4994","l5074","l5132","l5136","l5137","l5153","l5154","l5165","l5169","l5171","l5175","l5196","l5215","l5221","l5224","l5230","l5236","l5240","l5242","l5248","l5299","l5308","l5314","l5317","l5324","l5333","l5344","l5353","l5360","l5385","l5389","l5396","l5400","l5406","l5417","l5425","l5505","l5521","l5527","l5530","l5540","l5555","l5576","l5580","l5596","l5605","l5607","l5644","l5649","l5667","l5674","l5676","l5695","l5697","l5710","l5733","l5741","l5833","l5851","l5856","l5864","l5876","l5879","l5886","l5899","l5902","l5908","l5941","l5946","l6004","l6008","l6011","l6022","l6032","l6103","l6115","l6134","l6143","l6150","l6179","l6181","l6183","l6184","l6193","l6197","l6210","l6239","l6261","l6264","l6275","l6276","l6282","l6312","l6315","l6322","l6323","l6326","l6330","l6332","l6356","l6362","l6366","l6368","l6374","l6382","l6415","l6417","l6474","l6562","l6583","l6592","l6604","l6628","l6633","l6719","l6721","l6729","l6749","l6754","l6757","l6763","l6766","l6769","l6771","l6781","l6785","l6788","l6863","l6896","l6902","l6905","l6930","l6941","l6960","l6982","l7004","l7006","l7010","l7038","l7077","l7083","l7096","l7140","l7152","l7153","l7184","l7249","l7270","l7282","l7288","l7291","l7365","l7368","l7390","l7395","l7403","l7407","l7418","l7423","l7425","l7486","l7495","l7553","l7564","l7584","l7593","l7595","l7615","l7616","l7617","l7666","l7671","l7677","l7764","l7794","l7800","l7802","l7868","l7871","l7874","l7877","l7890","l7891","l7919","l7950","l7954","l8013","l8051","l8059","l8082","l8120","l8236","l8364","l8366","l8379","l8416","l8495","l8531","l8601","l8622","l8657","l8659","l8663","l8692","l8704","l8729","l8798","l8799","l8813","l8821","l8825","l8827","l8829"]},{"id":"c023","kind":"lab","titles":{"id":"Fraksinasi, Separasi, Ekstraksi, Filtrasi","en":"Fractionation, separation, extraction and filtration","ms":"Pemeringkatan, pemisahan, pengekstrakan dan penurasan","fr":"Fractionnement, séparation, extraction et filtration","es":"Fraccionamiento, separación, extracción y filtración"},"keys":["l1031","l1036","l1062","l1067","l1109","l1121","l1200","l1264","l1267","l1270","l1273","l1358","l1390","l1398","l1407","l1428","l1475","l1478","l1480","l1484","l1488","l1493","l1506","l1521","l1522","l1525","l1528","l1531","l1535","l1542","l1543","l1547","l1551","l1564","l1569","l1607","l1648","l1660","l1667","l1670","l1683","l1684","l1716","l1742","l1745","l1747","l1763","l1764","l1778","l1783","l1787","l1788","l1793","l1812","l1845","l1865","l1875","l1879","l1882","l1898","l1929","l1935","l1960","l1961","l1962","l1973","l1974","l1975","l1978","l1994","l2035","l2039","l2044","l2053","l2060","l2063","l2076","l2077","l2084","l2089","l2093","l2096","l2103","l2114","l2116","l2122","l2136","l2140","l2154","l2220","l2225","l2228","l2238","l2254","l2264","l2278","l2283","l2294","l2295","l2298","l2315","l2322","l2325","l2362","l2385","l2386","l2412","l2426","l2438","l2443","l2446","l2448","l2449","l2462","l2467","l2480","l2532","l2535","l2538","l2543","l2545","l2548","l2549","l2608","l2617","l2620","l2623","l2627","l2650","l2653","l2654","l2672","l2677","l2694","l2752","l2768","l2772","l2788","l2795","l2796","l2813","l2814","l2824","l2829","l2840","l2844","l2850","l2852","l2853","l2864","l2870","l2873","l2877","l2906","l2908","l2910","l2925","l2929","l2949","l2956","l2974","l2992","l2999","l3003","l3015","l3025","l3026","l3040","l3044","l3062","l3122","l3157","l3180","l3205","l3212","l3232","l3233","l3236","l3237","l3239","l3240","l3246","l3248","l3250","l3251","l3254","l3256","l3262","l3267","l3269","l3300","l3306","l3346","l3372","l3388","l3394","l3405","l3414","l3443","l3458","l3469","l3486","l3487","l3488","l3492","l3504","l3506","l3515","l3522","l3632","l3639","l3671","l3690","l3697","l3701","l3722","l3753","l3757","l3763","l3765","l3773","l3793","l3794","l3801","l3825","l3829","l3858","l3859","l3870","l3884","l3905","l3913","l3923","l3942","l3944","l3954","l3959","l3974","l3985","l3993","l3996","l4000","l4002","l4003","l4005","l4012","l4029","l4035","l4040","l4060","l4108","l4115","l4143","l4147","l4148","l4149","l4227","l4235","l4237","l4254","l4255","l4256","l4258","l4266","l4272","l4296","l4328","l4375","l4386","l4389","l4401","l4413","l4458","l4488","l4489","l4516","l4519","l4534","l4540","l4591","l4617","l4657","l4672","l4704","l4750","l4795","l4800","l4812","l4860","l4869","l4883","l4918","l4922","l4926","l4944","l4962","l4970","l4985","l4997","l5052","l5158","l5247","l5251","l5264","l5270","l5273","l5298","l5313","l5332","l5343","l5536","l5560","l5570","l5650","l5660","l5811","l5855","l5875","l5878","l5885","l5911","l6023","l6057","l6073","l6087","l6164","l6174","l6177","l6200","l6220","l6226","l6247","l6273","l6287","l6391","l6398","l6414","l6541","l6548","l6565","l6576","l6599","l6613","l6624","l6625","l6639","l6654","l6699","l6700","l6733","l6739","l6741","l6751","l6756","l6761","l6798","l6806","l6824","l6841","l6847","l6852","l6865","l6871","l6907","l6911","l6925","l6927","l6932","l6937","l6939","l6951","l6967","l7029","l7033","l7035","l7042","l7047","l7054","l7055","l7060","l7068","l7102","l7186","l7187","l7189","l7194","l7203","l7229","l7252","l7255","l7284","l7315","l7350","l7361","l7364","l7374","l7381","l7386","l7388","l7422","l7431","l7432","l7444","l7448","l7467","l7472","l7508","l7513","l7530","l7576","l7592","l7602","l7603","l7609","l7620","l7621","l7622","l7638","l7642","l7656","l7660","l7688","l7690","l7691","l7699","l7711","l7743","l7779","l7791","l7805","l7807","l7811","l7827","l7846","l7876","l7894","l7928","l7932","l7939","l7943","l7966","l7967","l7971","l7972","l7995","l7997","l8002","l8034","l8045","l8056","l8061","l8062","l8090","l8092","l8107","l8127","l8137","l8194","l8197","l8210","l8213","l8242","l8290","l8291","l8338","l8341","l8352","l8359","l8392","l8393","l8398","l8399","l8420","l8425","l8450","l8462","l8463","l8471","l8512","l8516","l8519","l8537","l8595","l8637","l8654","l8655","l8660","l8689","l8690","l8698","l8705","l8707","l8710","l8724","l8731","l8743","l8745","l8790","l8794","l8801","l8802"]},{"id":"c024","kind":"lab","titles":{"id":"Bioteknologi","en":"Biotechnology","ms":"Bioteknologi","fr":"Biotechnologie","es":"Biotecnología"},"keys":["l1049","l1058","l1161","l1182","l1207","l1209","l1231","l1389","l1400","l1402","l1405","l1413","l1415","l1422","l1427","l1433","l1439","l1449","l1482","l1504","l1530","l1555","l1557","l1560","l1577","l1578","l1627","l1633","l1647","l1676","l1701","l1722","l1724","l1726","l1734","l1739","l1751","l1756","l1757","l1760","l1815","l1842","l1880","l1900","l1903","l1906","l1977","l1981","l1982","l1983","l1997","l2015","l2019","l2046","l2048","l2088","l2112","l2120","l2130","l2138","l2144","l2150","l2163","l2189","l2239","l2243","l2246","l2324","l2327","l2334","l2340","l2341","l2343","l2345","l2349","l2350","l2354","l2356","l2359","l2450","l2456","l2469","l2557","l2561","l2567","l2630","l2656","l2681","l2713","l2715","l2725","l2728","l2755","l2762","l2773","l2776","l2778","l2800","l2821","l2826","l2854","l2867","l2872","l2875","l2876","l2878","l2907","l2913","l2952","l2953","l2958","l2961","l3000","l3001","l3002","l3033","l3051","l3085","l3143","l3156","l3165","l3200","l3202","l3204","l3206","l3220","l3249","l3273","l3320","l3361","l3397","l3401","l3407","l3437","l3497","l3498","l3500","l3512","l3557","l3567","l3606","l3612","l3642","l3645","l3648","l3670","l3676","l3707","l3711","l3712","l3713","l3724","l3726","l3729","l3748","l3749","l3751","l3759","l3777","l3780","l3782","l3798","l3833","l3837","l3846","l3856","l3861","l3862","l3898","l3899","l3930","l3957","l3961","l3984","l3998","l4009","l4015","l4019","l4025","l4027","l4030","l4044","l4046","l4048","l4054","l4076","l4078","l4110","l4114","l4120","l4126","l4127","l4152","l4155","l4156","l4166","l4170","l4179","l4181","l4188","l4191","l4192","l4194","l4238","l4278","l4308","l4369","l4426","l4429","l4477","l4483","l4494","l4502","l4522","l4543","l4561","l4562","l4577","l4590","l4598","l4665","l4671","l4674","l4678","l4708","l4719","l4728","l4868","l4875","l4882","l4909","l4917","l4927","l4929","l4945","l4967","l4988","l4996","l4999","l5002","l5036","l5044","l5047","l5130","l5205","l5209","l5246","l5292","l5307","l5312","l5323","l5331","l5342","l5348","l5359","l5386","l5399","l5424","l5627","l5641","l5669","l5694","l5712","l5726","l5834","l5837","l5842","l5892","l5907","l6021","l6135","l6165","l6211","l6224","l6252","l6307","l6336","l6341","l6349","l6403","l6413","l6461","l6542","l6611","l6641","l6648","l6661","l6732","l6738","l6742","l6804","l6822","l6868","l6916","l6933","l6952","l6973","l6992","l7007","l7012","l7014","l7016","l7039","l7062","l7064","l7098","l7101","l7109","l7110","l7113","l7122","l7127","l7128","l7159","l7191","l7200","l7205","l7207","l7208","l7220","l7268","l7289","l7307","l7334","l7340","l7367","l7424","l7427","l7430","l7437","l7515","l7528","l7533","l7571","l7574","l7580","l7647","l7649","l7658","l7659","l7661","l7683","l7697","l7769","l7799","l7832","l7850","l7884","l7896","l7918","l7927","l7998","l8007","l8019","l8039","l8083","l8096","l8123","l8150","l8217","l8223","l8240","l8241","l8271","l8279","l8327","l8328","l8339","l8354","l8361","l8367","l8424","l8447","l8464","l8513","l8518","l8521","l8526","l8527","l8535","l8538","l8564","l8598","l8599","l8600","l8665","l8687","l8693","l8696","l8700","l8712","l8719","l8733","l8747","l8793","l8812"]},{"id":"c025","kind":"lab","titles":{"id":"Peralatan Analisa Lingkungan","en":"Environmental analysis equipment","ms":"Peralatan analisis alam sekitar","fr":"Matériel d’analyse environnementale","es":"Equipos de análisis ambiental"},"keys":["l1077","l1168","l1175","l1286","l1300","l1371","l1377","l1394","l1396","l1436","l1468","l1473","l1481","l1498","l1536","l1571","l1575","l1581","l1588","l1594","l1598","l1605","l1679","l1682","l1690","l1761","l1771","l1818","l1819","l1844","l1859","l1915","l1944","l1949","l1954","l1958","l2021","l2050","l2072","l2075","l2165","l2193","l2222","l2235","l2252","l2267","l2268","l2302","l2310","l2384","l2415","l2417","l2420","l2433","l2436","l2464","l2472","l2476","l2491","l2533","l2559","l2562","l2577","l2582","l2631","l2646","l2647","l2670","l2699","l2700","l2710","l2718","l2734","l2746","l2786","l2793","l2802","l2803","l2808","l2812","l2848","l2860","l2903","l2904","l2905","l2918","l2945","l2947","l2971","l2993","l2996","l3072","l3106","l3107","l3109","l3116","l3126","l3130","l3133","l3149","l3178","l3185","l3197","l3244","l3281","l3283","l3315","l3316","l3317","l3318","l3322","l3325","l3329","l3368","l3382","l3393","l3400","l3436","l3439","l3453","l3456","l3489","l3510","l3531","l3668","l3687","l3688","l3692","l3709","l3716","l3730","l3734","l3792","l3805","l3811","l3815","l3821","l3844","l3872","l3914","l3926","l3994","l3995","l4006","l4063","l4093","l4095","l4099","l4109","l4146","l4172","l4231","l4246","l4261","l4318","l4351","l4377","l4380","l4381","l4385","l4438","l4445","l4463","l4472","l4479","l4496","l4501","l4572","l4587","l4616","l4656","l4664","l4713","l4714","l4857","l4871","l4886","l4895","l4919","l4932","l4938","l4940","l4947","l4965","l4966","l4978","l4995","l5037","l5041","l5051","l5062","l5072","l5202","l5203","l5204","l5272","l5275","l5629","l5632","l5634","l5662","l5665","l5668","l5693","l5704","l5708","l5714","l5739","l5904","l5914","l6067","l6138","l6199","l6206","l6240","l6251","l6268","l6305","l6327","l6381","l6467","l6472","l6544","l6644","l6657","l6672","l6674","l6686","l6688","l6703","l6747","l6834","l6848","l6856","l6859","l6862","l6912","l6923","l6946","l6954","l6958","l6959","l6974","l6981","l6986","l7018","l7050","l7059","l7076","l7085","l7095","l7160","l7162","l7188","l7219","l7225","l7248","l7250","l7275","l7278","l7285","l7294","l7304","l7319","l7393","l7396","l7428","l7435","l7509","l7655","l7695","l7714","l7723","l7736","l7830","l7851","l7892","l7893","l7900","l7912","l7984","l7993","l8058","l8075","l8081","l8086","l8087","l8102","l8105","l8138","l8155","l8177","l8180","l8184","l8270","l8272","l8304","l8305","l8329","l8414","l8446","l8501","l8582","l8583","l8614","l8694","l8695","l8720","l8755","l8791"]},{"id":"c026","kind":"lab","titles":{"id":"Pemanas, Pendingin, Kotak Pendingin","en":"Heating, cooling and insulated boxes","ms":"Pemanasan, penyejukan dan kotak berpenebat","fr":"Chauffage, refroidissement et glacières","es":"Calefacción, refrigeración y cajas isotérmicas"},"keys":["l1090","l1098","l1160","l1166","l1193","l1202","l1206","l1214","l1233","l1237","l1239","l1276","l1373","l1374","l1376","l1387","l1416","l1461","l1465","l1466","l1483","l1486","l1487","l1489","l1492","l1495","l1497","l1500","l1505","l1517","l1520","l1526","l1533","l1613","l1621","l1639","l1677","l1685","l1691","l1694","l1697","l1721","l1731","l1740","l1770","l1792","l1797","l1801","l1817","l1833","l1851","l1942","l1967","l1970","l1988","l2034","l2042","l2081","l2087","l2098","l2212","l2217","l2229","l2230","l2261","l2273","l2277","l2319","l2371","l2376","l2424","l2441","l2445","l2447","l2451","l2452","l2454","l2459","l2470","l2530","l2580","l2594","l2600","l2602","l2605","l2611","l2693","l2695","l2719","l2771","l2838","l2849","l2865","l2896","l2919","l2936","l2937","l2941","l2995","l3013","l3017","l3036","l3037","l3081","l3098","l3101","l3131","l3207","l3211","l3218","l3303","l3310","l3323","l3326","l3327","l3359","l3369","l3374","l3378","l3395","l3398","l3415","l3432","l3449","l3468","l3478","l3479","l3481","l3503","l3505","l3513","l3556","l3590","l3594","l3604","l3607","l3613","l3616","l3618","l3619","l3643","l3654","l3655","l3771","l3812","l3838","l3845","l3865","l3880","l3888","l3890","l3900","l3920","l3929","l3947","l3972","l3981","l4033","l4037","l4064","l4065","l4103","l4137","l4141","l4154","l4185","l4247","l4250","l4274","l4280","l4393","l4394","l4395","l4398","l4407","l4419","l4452","l4459","l4470","l4478","l4481","l4482","l4542","l4571","l4581","l4593","l4599","l4602","l4608","l4622","l4663","l4681","l4684","l4686","l4690","l4691","l4696","l4700","l4705","l4717","l4723","l4724","l4727","l4734","l4738","l4748","l4780","l4791","l4827","l4849","l4870","l4872","l4876","l4880","l4993","l4998","l5003","l5009","l5010","l5050","l5155","l5159","l5166","l5179","l5180","l5211","l5213","l5231","l5244","l5300","l5309","l5315","l5318","l5325","l5334","l5345","l5349","l5357","l5365","l5373","l5407","l5413","l5418","l5506","l5514","l5517","l5537","l5546","l5566","l5577","l5586","l5590","l5599","l5608","l5611","l5636","l5642","l5661","l5666","l5671","l5691","l5717","l5723","l5727","l5734","l5736","l5742","l5753","l5846","l5858","l5860","l5893","l5895","l5912","l5913","l5947","l5956","l5970","l5977","l6007","l6017","l6019","l6024","l6027","l6037","l6058","l6062","l6082","l6093","l6099","l6110","l6119","l6145","l6151","l6227","l6250","l6267","l6270","l6335","l6338","l6348","l6363","l6365","l6380","l6383","l6389","l6394","l6395","l6397","l6418","l6476","l6552","l6557","l6570","l6573","l6579","l6584","l6600","l6612","l6634","l6713","l6723","l6736","l6762","l6772","l6787","l6801","l6858","l6861","l6866","l6947","l6969","l6979","l6993","l7031","l7046","l7051","l7136","l7171","l7174","l7276","l7300","l7345","l7351","l7362","l7369","l7371","l7375","l7382","l7398","l7410","l7412","l7414","l7417","l7447","l7450","l7469","l7517","l7563","l7572","l7575","l7590","l7606","l7641","l7646","l7652","l7684","l7685","l7747","l7771","l7822","l7872","l7880","l7885","l7887","l7945","l7948","l7952","l7955","l7961","l7991","l8016","l8018","l8067","l8079","l8243","l8244","l8247","l8288","l8296","l8332","l8345","l8385","l8423","l8465","l8510","l8511","l8635","l8714","l8722","l8723","l8725","l8742","l8748","l8752","l8756","l8757","l8781","l8796"]},{"id":"c027","kind":"lab","titles":{"id":"Uji Air, Tanah","en":"Water and soil testing","ms":"Pengujian air dan tanah","fr":"Analyse de l’eau et des sols","es":"Análisis de aguas y suelos"},"keys":["l1265","l1298","l1299","l1302","l1305","l1309","l1311","l1313","l1314","l1315","l1317","l1319","l1325","l1328","l1330","l1334","l1341","l1342","l1429","l1511","l1516","l1518","l1523","l1529","l1606","l1618","l1624","l1659","l1730","l1753","l1759","l1821","l1828","l1850","l1858","l1939","l2006","l2026","l2051","l2086","l2173","l2174","l2185","l2186","l2224","l2296","l2308","l2320","l2352","l2477","l2487","l2489","l2494","l2496","l2498","l2499","l2500","l2505","l2508","l2511","l2512","l2531","l2537","l2539","l2584","l2597","l2609","l2618","l2619","l2621","l2634","l2635","l2639","l2641","l2642","l2651","l2682","l2736","l2737","l2749","l2753","l2856","l2863","l2879","l2912","l3048","l3054","l3084","l3160","l3226","l3278","l3336","l3457","l3476","l3490","l3518","l3521","l3528","l3685","l3706","l3839","l3909","l3924","l3928","l3960","l3964","l3968","l3980","l3987","l3991","l4057","l4084","l4088","l4269","l4337","l4424","l4428","l4464","l4526","l4589","l4597","l4601","l4610","l4613","l4658","l4660","l4689","l4693","l4716","l4852","l4941","l4981","l4989","l4992","l5054","l5057","l5060","l5214","l5218","l5227","l5238","l5282","l5628","l5652","l5716","l5732","l5819","l5825","l5905","l5909","l6014","l6069","l6216","l6325","l6331","l6339","l6371","l6376","l6378","l6387","l6462","l6546","l6627","l6631","l6711","l6743","l6748","l6829","l6938","l6940","l6948","l6957","l6999","l7027","l7044","l7072","l7105","l7134","l7144","l7146","l7147","l7211","l7215","l7239","l7331","l7347","l7470","l7510","l7554","l7555","l7651","l7653","l7713","l7715","l7732","l7770","l7857","l7870","l7873","l7897","l7924","l7937","l8009","l8042","l8047","l8050","l8095","l8098","l8121","l8199","l8205","l8207","l8211","l8298","l8299","l8300","l8466","l8488","l8489","l8490","l8491","l8499","l8505","l8540","l8591","l8699","l8718","l8758","l8775"]},{"id":"c028","kind":"lab","titles":{"id":"Pemurnian Air, Produk Terkait","en":"Water purification and related products","ms":"Penulenan air dan produk berkaitan","fr":"Purification de l’eau et produits associés","es":"Purificación de agua y productos relacionados"},"keys":["l1312","l1321","l1332","l1380","l1383","l1447","l1457","l1459","l1462","l1490","l1623","l1702","l1932","l1937","l1965","l1987","l2064","l2240","l2244","l2290","l2367","l2479","l2527","l2684","l2687","l2868","l2978","l3073","l3117","l3119","l3292","l3308","l3313","l3390","l3596","l3784","l3854","l3855","l4017","l4073","l4165","l4234","l4339","l4342","l4433","l4435","l4461","l4600","l4615","l4619","l4623","l4850","l4920","l5018","l5071","l5188","l5222","l5659","l5728","l5746","l5750","l5881","l6213","l6390","l6638","l6645","l6649","l6650","l6676","l6752","l6818","l6837","l6888","l6891","l6965","l6977","l7034","l7036","l7256","l7421","l7443","l7497","l7506","l7643","l7703","l7716","l7717","l7862","l8118","l8330","l8409","l8413","l8417","l8419","l8584","l8623","l8686","l8778"]},{"id":"c029","kind":"lab","titles":{"id":"Alat dan Perlengkapan Laboratorium","en":"Laboratory instruments and supplies","ms":"Peralatan dan kelengkapan makmal","fr":"Instruments et fournitures de laboratoire","es":"Instrumentos y suministros de laboratorio"},"keys":["l8246","l8426","l8427","l8428","l8429","l8430","l8431","l8432","l8433","l8434","l8435","l8436","l8437","l8438","l8439","l8440","l8441","l8442","l8541","l8542","l8543","l8544","l8545","l8546","l8547","l8548","l8549","l8550","l8551","l8552","l8565","l8566","l8567","l8568","l8569","l8570","l8571","l8572","l8573","l8574","l8575","l8576","l8577","l8578","l8579","l8580","l8581","l8670","l8671","l8672","l8673","l8674","l8675","l8676","l8677","l8678","l8679","l8680","l8681","l8682","l8683","l8684","l8685"]},{"id":"c030","kind":"perfume","titles":{"id":"Vial sampel","en":"Sample vial","ms":"Vial sampel","fr":"Échantillon en fiole","es":"Vial de muestra"},"keys":["p1","p2","p3","p4","p5","p6","p7","p8","p9","p10","p20","p23","p26","p27","p35","p74","p110","p120","p122","p123","p126","p142","p143","p144","p145","p146","p147","p148","p149","p150","p167","p182","p185","p186","p187","p189","p207","p208","p5190","p5192","p5198","p5204","p5205","p5214","p5217","p5218","p5219","p5220","p5221","p5222","p5223","p5224","p5226","p5227","p5233","p5234","p5238","p5240","p5243","p5248","p5300","p5304","p5305","p5306","p5307","p5308","p5375","p5380","p5382","p5383","p5393","p5405","p5406","p5407","p5408","p5413","p5419","p5422","p5424","p5428","p5432","p5439","p5444","p5448","p5452","p5456","p5462","p5466","p5482","p5496","p5497","p5498","p5499","p5500","p5501","p5502","p5503","p5504","p5505","p5516","p5526","p5527","p5528","p5531","p5535","p5572","p5579","p5587","p5590","p5594","p5716","p5741","p5743","p5746","p5748","p5750","p5752","p5754","p5756","p5758","p5760","p5762","p5764","p5765","p5767","p5769","p5771","p5773","p5775","p5777","p5778","p5811","p5812","p5813","p5814","p5815","p5816","p5817","p5818","p5819","p5820","p5821","p5822","p5823","p5824","p5825","p5826","p5827","p5828","p5829","p5830","p5831","p5832","p5833","p5834","p5840","p5843","p5845","p5847","p5852","p5853","p5854","p5855","p5856","p5857","p5858","p5859","p5860","p5861","p5862","p5863","p5864","p5865","p5866","p5867","p5868","p5869","p5870","p5871","p5982","p6023","p6026","p6036","p6068","p6070","p6090","p6091","p6092","p6110","p6267","p6277","p6340","p6423","p6494","p6658","p6836","p6868","p6942","p6943","p6944","p6945","p6946","p6947","p6948","p6949","p6950","p6951","p6952","p6953","p6954","p6955","p6956","p6957","p6958","p6959","p6960","p6995","p7014","p7015","p7016","p7017","p7018","p7019","p7020","p7021","p7022","p7023","p7024","p7025","p7026","p7027","p7028","p7029","p7030","p7031","p7032","p7041","p7042","p7043","p7044","p7046","p7047","p7048","p7053","p7060","p7062","p7065","p7107","p7186","p7203","p7210","p7211","p7212","p7213","p7214","p7215","p7218","p7289","p7290","p7295","p7331","p7332","p7333","p7334","p7335","p7336","p7337","p7338","p7343","p7344","p7345","p7346","p7347","p7348","p7349","p7350","p7351","p7352","p7353","p7354","p7355","p7356","p7357","p7358","p7359","p7360","p7361","p7362","p7363","p7364","p7365","p7366","p7367","p7368","p7369","p7370","p7371","p7372","p7373","p7374","p7375","p7376","p7378","p7379","p7395","p7396","p7397","p7398","p7490","p7926","p7927","p7936","p7968","p7995","p8117","p8170","p8260","p8266","p8347","p8893","p8894","p8895","p8979","p9090","p9091","p9122"]},{"id":"c031","kind":"perfume","titles":{"id":"Semprotan tubuh","en":"Body mist","ms":"Semburan badan","fr":"Brume corporelle","es":"Bruma corporal"},"keys":["p11","p5731","p5732","p5733","p5734","p5735","p5736","p6171","p6172"]},{"id":"c032","kind":"perfume","titles":{"id":"Aksesori parfum","en":"Fragrance accessory","ms":"Aksesori wangian","fr":"Accessoire de parfumerie","es":"Accesorio de perfumería"},"keys":["p12","p8211"]},{"id":"c033","kind":"perfume","titles":{"id":"Tester","en":"Tester","ms":"Penguji wangian","fr":"Testeur","es":"Probador"},"keys":["p13","p14","p17","p24","p28","p29","p30","p32","p33","p37","p38","p41","p43","p49","p57","p65","p67","p68","p76","p78","p81","p82","p83","p88","p92","p94","p96","p97","p99","p100","p101","p102","p103","p105","p106","p109","p111","p112","p113","p114","p118","p121","p134","p135","p136","p139","p140","p141","p154","p155","p156","p157","p159","p161","p162","p177","p178","p179","p194","p195","p197","p206","p209","p210","p211","p213","p216","p218","p222","p223","p224","p5193","p5194","p5196","p5197","p5199","p5202","p5206","p5208","p5209","p5210","p5211","p5212","p5213","p5225","p5228","p5229","p5230","p5231","p5232","p5239","p5241","p5244","p5246","p5249","p5250","p5251","p5252","p5253","p5255","p5256","p5257","p5258","p5262","p5263","p5264","p5265","p5267","p5268","p5269","p5270","p5271","p5272","p5273","p5274","p5275","p5276","p5277","p5278","p5282","p5285","p5286","p5287","p5288","p5291","p5292","p5294","p5299","p5302","p5303","p5314","p5319","p5320","p5365","p5373","p5376","p5378","p5381","p5384","p5389","p5391","p5394","p5402","p5403","p5409","p5410","p5411","p5412","p5414","p5418","p5421","p5426","p5433","p5436","p5437","p5441","p5443","p5450","p5455","p5464","p5467","p5469","p5470","p5471","p5472","p5473","p5474","p5476","p5477","p5478","p5479","p5480","p5481","p5484","p5486","p5488","p5489","p5490","p5491","p5492","p5493","p5494","p5495","p5506","p5507","p5508","p5513","p5515","p5517","p5518","p5519","p5520","p5521","p5522","p5523","p5525","p5529","p5530","p5532","p5534","p5536","p5537","p5538","p5541","p5542","p5543","p5544","p5545","p5546","p5547","p5548","p5549","p5550","p5551","p5552","p5553","p5554","p5555","p5556","p5558","p5559","p5560","p5562","p5563","p5564","p5565","p5566","p5567","p5568","p5570","p5573","p5574","p5575","p5576","p5577","p5578","p5580","p5581","p5582","p5584","p5585","p5586","p5588","p5589","p5595","p5597","p5598","p5599","p5600","p5601","p5604","p5607","p5608","p5611","p5613","p5641","p5642","p5643","p5644","p5645","p5646","p5648","p5649","p5650","p5651","p5653","p5654","p5655","p5656","p5659","p5660","p5662","p5663","p5664","p5665","p5666","p5667","p5668","p5669","p5670","p5672","p5673","p5674","p5675","p5676","p5678","p5679","p5680","p5681","p5682","p5683","p5684","p5685","p5687","p5688","p5689","p5690","p5691","p5692","p5693","p5695","p5703","p5705","p5707","p5708","p5709","p5710","p5712","p5713","p5714","p5715","p5721","p5722","p5723","p5724","p5725","p5779","p5781","p5785","p5786","p5787","p5789","p5790","p5791","p5792","p5793","p5794","p5795","p5796","p5797","p5798","p5799","p5800","p5801","p5802","p5803","p5805","p5806","p5807","p5808","p5809","p5810","p5835","p5836","p5837","p5838","p5839","p5841","p5842","p5848","p5849","p5850","p5851","p5872","p5873","p5875","p5878","p5888","p5986","p5988","p5990","p5994","p5999","p6000","p6001","p6003","p6004","p6006","p6007","p6008","p6009","p6011","p6013","p6014","p6016","p6017","p6018","p6019","p6020","p6021","p6022","p6024","p6025","p6030","p6032","p6034","p6037","p6038","p6039","p6040","p6041","p6042","p6043","p6044","p6045","p6046","p6047","p6064","p6069","p6071","p6073","p6075","p6077","p6078","p6079","p6080","p6081","p6084","p6085","p6086","p6087","p6089","p6102","p6104","p6106","p6107","p6111","p6112","p6113","p6115","p6116","p6121","p6128","p6142","p6145","p6148","p6152","p6153","p6154","p6157","p6158","p6160","p6161","p6163","p6164","p6169","p6170","p6175","p6178","p6179","p6180","p6190","p6191","p6192","p6194","p6195","p6202","p6205","p6207","p6209","p6211","p6214","p6215","p6216","p6218","p6220","p6223","p6226","p6235","p6236","p6237","p6238","p6240","p6241","p6244","p6250","p6252","p6253","p6254","p6255","p6256","p6257","p6259","p6261","p6262","p6263","p6268","p6270","p6271","p6273","p6274","p6276","p6283","p6286","p6293","p6295","p6296","p6299","p6301","p6303","p6305","p6308","p6310","p6312","p6313","p6314","p6315","p6316","p6322","p6323","p6324","p6325","p6326","p6327","p6329","p6330","p6333","p6337","p6350","p6352","p6355","p6357","p6360","p6362","p6364","p6373","p6376","p6377","p6380","p6382","p6383","p6398","p6400","p6401","p6402","p6405","p6406","p6407","p6409","p6410","p6419","p6422","p6425","p6426","p6428","p6429","p6431","p6452","p6458","p6460","p6461","p6463","p6465","p6466","p6469","p6471","p6472","p6473","p6474","p6475","p6476","p6479","p6482","p6485","p6486","p6489","p6491","p6498","p6504","p6508","p6511","p6512","p6514","p6516","p6518","p6521","p6522","p6523","p6527","p6536","p6537","p6538","p6543","p6546","p6548","p6549","p6550","p6551","p6552","p6553","p6555","p6556","p6557","p6558","p6559","p6562","p6563","p6564","p6565","p6566","p6567","p6570","p6571","p6572","p6573","p6580","p6582","p6583","p6584","p6585","p6586","p6587","p6589","p6603","p6605","p6606","p6609","p6612","p6614","p6621","p6627","p6628","p6629","p6633","p6635","p6636","p6637","p6638","p6639","p6640","p6641","p6642","p6643","p6645","p6646","p6648","p6652","p6653","p6654","p6659","p6660","p6667","p6669","p6671","p6672","p6673","p6676","p6686","p6691","p6692","p6693","p6694","p6698","p6714","p6715","p6717","p6719","p6720","p6723","p6727","p6728","p6729","p6730","p6731","p6732","p6735","p6736","p6749","p6752","p6753","p6755","p6758","p6762","p6763","p6764","p6767","p6768","p6769","p6772","p6776","p6777","p6779","p6780","p6795","p6799","p6800","p6803","p6804","p6806","p6819","p6821","p6823","p6825","p6828","p6832","p6833","p6834","p6835","p6839","p6840","p6841","p6844","p6845","p6853","p6854","p6856","p6858","p6861","p6865","p6880","p6881","p6882","p6887","p6891","p6895","p6896","p6897","p6898","p6899","p6901","p6902","p6903","p6904","p6905","p6906","p6907","p6924","p6928","p6932","p6933","p6937","p6938","p6939","p6941","p6962","p6963","p6966","p6968","p6970","p6972","p6975","p6979","p6981","p6983","p6984","p6987","p6988","p6989","p6994","p6996","p6997","p6999","p7000","p7002","p7003","p7004","p7005","p7006","p7007","p7008","p7009","p7010","p7011","p7012","p7036","p7049","p7051","p7052","p7054","p7055","p7057","p7058","p7059","p7061","p7106","p7108","p7109","p7110","p7111","p7112","p7117","p7119","p7125","p7127","p7129","p7137","p7138","p7140","p7142","p7143","p7145","p7166","p7171","p7175","p7178","p7181","p7185","p7196","p7199","p7200","p7201","p7202","p7205","p7208","p7209","p7216","p7217","p7219","p7220","p7221","p7222","p7223","p7281","p7284","p7294","p7296","p7306","p7309","p7312","p7313","p7314","p7315","p7318","p7321","p7322","p7324","p7326","p7329","p7330","p7340","p7342","p7377","p7380","p7381","p7382","p7383","p7384","p7385","p7386","p7387","p7388","p7389","p7390","p7391","p7392","p7393","p7394","p7408","p7410","p7411","p7469","p7470","p7482","p7486","p7493","p7494","p7514","p7563","p7903","p7904","p7906","p7907","p7909","p7912","p7913","p7914","p7915","p7916","p7918","p7919","p7922","p7924","p7925","p7930","p7933","p7945","p7952","p7955","p7957","p7959","p7964","p8020","p8033","p8040","p8042","p8043","p8044","p8050","p8059","p8062","p8064","p8065","p8079","p8081","p8101","p8102","p8103","p8104","p8106","p8107","p8108","p8109","p8112","p8120","p8121","p8122","p8123","p8125","p8126","p8127","p8129","p8131","p8150","p8152","p8158","p8167","p8168","p8169","p8172","p8173","p8174","p8175","p8176","p8177","p8192","p8195","p8206","p8208","p8225","p8229","p8265","p8267","p8269","p8274","p8297","p8300","p8305","p8314","p8316","p8320","p8322","p8326","p8332","p8335","p8340","p8346","p8348","p8349","p8356","p8357","p8359","p8369","p8381","p8385","p8404","p8405","p8415","p8419","p8423","p8426","p8432","p8433","p8438","p8441","p8448","p8449","p8454","p8456","p8457","p8461","p8466","p8476","p8477","p8480","p8490","p8505","p8523","p8526","p8528","p8529","p8552","p8553","p8559","p8563","p8568","p8570","p8572","p8574","p8576","p8582","p8588","p8591","p8595","p8603","p8607","p8612","p8628","p8631","p8640","p8649","p8663","p8667","p8671","p8673","p8682","p8683","p8684","p8686","p8702","p8705","p8706","p8707","p8742","p8752","p8753","p8754","p8756","p8774","p8787","p8810","p8812","p8820","p8824","p8833","p8834","p8835","p8837","p8838","p8841","p8859","p8928","p8931","p8938","p8943","p8944","p8947","p8965","p8967","p8988","p8996","p9001","p9007","p9034","p9037","p9045","p9046","p9047","p9073","p9081","p9086","p9089","p9094","p9113","p9187","p9190","p9194","p9210","p9213","p9214","p9222"]},{"id":"c034","kind":"perfume","titles":{"id":"Botol reguler","en":"Regular bottle","ms":"Botol biasa","fr":"Flacon standard","es":"Frasco estándar"},"keys":["p15","p18","p19","p22","p25","p31","p34","p40","p46","p62","p63","p64","p66","p79","p80","p84","p86","p87","p89","p90","p98","p104","p108","p117","p125","p127","p129","p131","p138","p151","p152","p158","p160","p170","p171","p174","p175","p184","p191","p199","p200","p202","p203","p204","p212","p214","p215","p219","p225","p5191","p5200","p5201","p5203","p5207","p5235","p5236","p5237","p5242","p5245","p5259","p5260","p5261","p5279","p5280","p5281","p5283","p5290","p5293","p5295","p5296","p5297","p5298","p5301","p5309","p5310","p5311","p5312","p5313","p5366","p5367","p5368","p5369","p5370","p5372","p5388","p5390","p5395","p5396","p5397","p5398","p5399","p5417","p5427","p5430","p5431","p5440","p5442","p5445","p5447","p5454","p5458","p5463","p5475","p5485","p5509","p5510","p5511","p5512","p5514","p5539","p5540","p5557","p5561","p5571","p5583","p5591","p5592","p5593","p5596","p5602","p5606","p5610","p5612","p5614","p5615","p5616","p5617","p5618","p5619","p5620","p5621","p5622","p5623","p5624","p5625","p5626","p5627","p5628","p5629","p5630","p5631","p5632","p5633","p5634","p5635","p5636","p5637","p5638","p5639","p5640","p5647","p5652","p5657","p5658","p5677","p5696","p5697","p5698","p5699","p5700","p5701","p5702","p5711","p5726","p5729","p5737","p5738","p5740","p5780","p5782","p5783","p5784","p5788","p5804","p5874","p5876","p5879","p5880","p5881","p5883","p5884","p5885","p5886","p5887","p5889","p5890","p5983","p5995","p5996","p5997","p6010","p6012","p6015","p6048","p6049","p6050","p6051","p6052","p6066","p6072","p6083","p6094","p6095","p6096","p6097","p6098","p6099","p6100","p6101","p6103","p6105","p6108","p6109","p6114","p6117","p6118","p6119","p6120","p6122","p6127","p6129","p6130","p6131","p6132","p6133","p6134","p6135","p6136","p6137","p6138","p6139","p6140","p6141","p6143","p6144","p6146","p6147","p6149","p6150","p6151","p6155","p6156","p6159","p6162","p6165","p6166","p6167","p6168","p6173","p6176","p6177","p6181","p6182","p6183","p6184","p6185","p6186","p6187","p6188","p6189","p6193","p6196","p6197","p6199","p6200","p6201","p6203","p6204","p6206","p6208","p6210","p6212","p6213","p6217","p6219","p6221","p6222","p6224","p6225","p6227","p6228","p6229","p6230","p6231","p6232","p6233","p6234","p6239","p6242","p6243","p6245","p6246","p6247","p6248","p6249","p6251","p6258","p6260","p6264","p6265","p6266","p6272","p6275","p6278","p6279","p6280","p6281","p6282","p6284","p6285","p6287","p6288","p6289","p6290","p6291","p6292","p6297","p6298","p6300","p6302","p6304","p6306","p6307","p6309","p6311","p6317","p6318","p6319","p6320","p6321","p6328","p6331","p6334","p6335","p6336","p6338","p6339","p6349","p6351","p6353","p6354","p6356","p6358","p6359","p6361","p6363","p6365","p6366","p6367","p6368","p6369","p6370","p6371","p6372","p6374","p6375","p6378","p6379","p6381","p6384","p6385","p6386","p6387","p6388","p6389","p6390","p6391","p6392","p6393","p6394","p6395","p6396","p6397","p6399","p6404","p6408","p6411","p6412","p6413","p6415","p6416","p6417","p6418","p6420","p6421","p6424","p6427","p6430","p6432","p6433","p6434","p6435","p6436","p6437","p6438","p6439","p6440","p6441","p6442","p6443","p6444","p6445","p6446","p6447","p6448","p6449","p6450","p6451","p6453","p6454","p6455","p6456","p6459","p6462","p6464","p6467","p6468","p6470","p6477","p6478","p6480","p6481","p6483","p6484","p6487","p6488","p6490","p6492","p6493","p6495","p6496","p6497","p6499","p6500","p6501","p6502","p6503","p6505","p6506","p6507","p6509","p6510","p6513","p6515","p6517","p6519","p6520","p6524","p6525","p6526","p6528","p6529","p6530","p6531","p6532","p6533","p6534","p6539","p6540","p6541","p6542","p6544","p6545","p6547","p6554","p6560","p6561","p6568","p6569","p6574","p6575","p6576","p6577","p6578","p6579","p6581","p6588","p6590","p6591","p6592","p6593","p6594","p6595","p6596","p6597","p6598","p6599","p6600","p6601","p6602","p6604","p6607","p6608","p6610","p6611","p6613","p6615","p6616","p6617","p6618","p6619","p6620","p6622","p6623","p6624","p6625","p6626","p6630","p6634","p6644","p6647","p6649","p6650","p6651","p6655","p6656","p6657","p6661","p6662","p6663","p6664","p6665","p6666","p6668","p6670","p6674","p6675","p6677","p6678","p6679","p6680","p6681","p6682","p6683","p6684","p6685","p6687","p6688","p6689","p6690","p6695","p6696","p6697","p6699","p6700","p6701","p6702","p6703","p6709","p6710","p6711","p6712","p6713","p6716","p6718","p6721","p6722","p6724","p6725","p6726","p6733","p6734","p6737","p6738","p6739","p6740","p6741","p6742","p6743","p6744","p6745","p6746","p6747","p6748","p6750","p6751","p6754","p6756","p6757","p6759","p6760","p6761","p6765","p6766","p6770","p6771","p6773","p6774","p6775","p6778","p6781","p6782","p6783","p6784","p6786","p6787","p6788","p6789","p6790","p6791","p6792","p6793","p6794","p6796","p6797","p6798","p6801","p6802","p6805","p6807","p6808","p6809","p6810","p6811","p6812","p6813","p6814","p6815","p6816","p6817","p6818","p6820","p6822","p6824","p6826","p6827","p6829","p6830","p6831","p6837","p6838","p6842","p6843","p6846","p6847","p6848","p6849","p6850","p6851","p6852","p6855","p6857","p6859","p6860","p6862","p6866","p6867","p6869","p6870","p6871","p6872","p6873","p6874","p6875","p6876","p6877","p6878","p6879","p6883","p6884","p6885","p6886","p6888","p6889","p6890","p6892","p6893","p6894","p6900","p6908","p6909","p6910","p6911","p6912","p6913","p6914","p6915","p6916","p6917","p6918","p6919","p6920","p6921","p6922","p6923","p6925","p6926","p6927","p6929","p6930","p6931","p6934","p6935","p6936","p6940","p6961","p6964","p6965","p6967","p6969","p6971","p6973","p6974","p6978","p6980","p6982","p6985","p6986","p6990","p6991","p6992","p6993","p6998","p7001","p7013","p7033","p7034","p7035","p7038","p7039","p7040","p7050","p7063","p7064","p7066","p7067","p7068","p7069","p7070","p7071","p7072","p7073","p7074","p7075","p7076","p7077","p7078","p7079","p7080","p7081","p7082","p7083","p7084","p7085","p7086","p7087","p7088","p7089","p7090","p7091","p7092","p7093","p7094","p7095","p7096","p7097","p7098","p7099","p7100","p7101","p7102","p7103","p7104","p7105","p7113","p7114","p7115","p7116","p7118","p7120","p7121","p7122","p7123","p7124","p7126","p7128","p7130","p7131","p7132","p7133","p7134","p7135","p7136","p7139","p7141","p7146","p7147","p7148","p7149","p7150","p7151","p7152","p7153","p7154","p7157","p7158","p7163","p7164","p7165","p7167","p7169","p7170","p7176","p7187","p7188","p7189","p7190","p7191","p7192","p7193","p7194","p7195","p7197","p7225","p7232","p7233","p7234","p7235","p7236","p7237","p7238","p7239","p7240","p7241","p7242","p7243","p7244","p7245","p7246","p7247","p7248","p7249","p7250","p7251","p7252","p7253","p7254","p7255","p7256","p7257","p7258","p7259","p7260","p7261","p7262","p7263","p7264","p7265","p7266","p7267","p7268","p7269","p7270","p7271","p7272","p7273","p7274","p7275","p7276","p7277","p7278","p7279","p7280","p7282","p7283","p7285","p7286","p7287","p7288","p7292","p7293","p7297","p7317","p7320","p7339","p7399","p7400","p7401","p7402","p7403","p7404","p7406","p7407","p7409","p7413","p7414","p7415","p7416","p7417","p7419","p7420","p7421","p7422","p7423","p7424","p7425","p7426","p7427","p7428","p7430","p7432","p7462","p7466","p7467","p7468","p7472","p7474","p7478","p7479","p7480","p7481","p7483","p7484","p7485","p7488","p7491","p7492","p7495","p7497","p7498","p7499","p7500","p7501","p7502","p7503","p7504","p7511","p7515","p7517","p7524","p7527","p7529","p7531","p7532","p7533","p7537","p7539","p7540","p7557","p7564","p7565","p7566","p7567","p7568","p7569","p7570","p7878","p7895","p7896","p7900","p7905","p7911","p7920","p7923","p7928","p7929","p7931","p7932","p7934","p7935","p7937","p7938","p7939","p7940","p7941","p7942","p7943","p7944","p7946","p7947","p7948","p7949","p7950","p7951","p7953","p7954","p7956","p7958","p7960","p7961","p7962","p7963","p7976","p7978","p7980","p7982","p7983","p7984","p7985","p7987","p7990","p7991","p7992","p7993","p7994","p7996","p7998","p7999","p8000","p8001","p8002","p8003","p8011","p8012","p8013","p8014","p8019","p8029","p8031","p8046","p8067","p8068","p8070","p8071","p8073","p8074","p8080","p8083","p8084","p8087","p8090","p8091","p8092","p8093","p8094","p8096","p8097","p8100","p8105","p8110","p8111","p8115","p8116","p8128","p8130","p8132","p8142","p8146","p8151","p8153","p8154","p8155","p8156","p8157","p8166","p8171","p8178","p8179","p8183","p8184","p8185","p8186","p8187","p8188","p8189","p8190","p8191","p8193","p8194","p8196","p8197","p8198","p8199","p8201","p8202","p8203","p8204","p8205","p8209","p8210","p8212","p8214","p8215","p8216","p8217","p8218","p8219","p8220","p8221","p8222","p8223","p8224","p8227","p8228","p8253","p8257","p8259","p8261","p8262","p8263","p8264","p8268","p8270","p8271","p8272","p8273","p8275","p8276","p8277","p8278","p8279","p8292","p8296","p8301","p8303","p8306","p8307","p8310","p8313","p8315","p8321","p8323","p8325","p8327","p8329","p8330","p8333","p8334","p8336","p8337","p8338","p8341","p8342","p8343","p8351","p8352","p8355","p8358","p8360","p8361","p8362","p8363","p8364","p8365","p8366","p8367","p8368","p8370","p8371","p8372","p8373","p8374","p8375","p8376","p8377","p8378","p8379","p8380","p8382","p8383","p8384","p8386","p8387","p8388","p8389","p8390","p8391","p8392","p8393","p8394","p8395","p8396","p8397","p8398","p8399","p8400","p8401","p8402","p8403","p8406","p8407","p8408","p8409","p8410","p8411","p8412","p8413","p8414","p8416","p8417","p8418","p8420","p8421","p8422","p8424","p8425","p8427","p8428","p8429","p8430","p8431","p8434","p8435","p8436","p8437","p8439","p8440","p8442","p8443","p8444","p8445","p8446","p8447","p8450","p8451","p8452","p8453","p8455","p8458","p8459","p8460","p8462","p8463","p8464","p8465","p8467","p8468","p8469","p8470","p8471","p8472","p8473","p8474","p8475","p8478","p8479","p8481","p8482","p8483","p8484","p8485","p8487","p8488","p8489","p8491","p8492","p8493","p8494","p8495","p8496","p8497","p8498","p8499","p8500","p8501","p8502","p8503","p8504","p8506","p8507","p8508","p8509","p8510","p8511","p8512","p8513","p8514","p8515","p8516","p8517","p8518","p8519","p8520","p8521","p8522","p8524","p8525","p8527","p8530","p8531","p8532","p8533","p8534","p8535","p8536","p8537","p8538","p8539","p8540","p8541","p8542","p8543","p8544","p8545","p8546","p8547","p8548","p8549","p8550","p8551","p8554","p8555","p8556","p8557","p8558","p8560","p8561","p8562","p8564","p8565","p8566","p8567","p8569","p8571","p8573","p8575","p8577","p8578","p8580","p8581","p8583","p8584","p8585","p8586","p8587","p8589","p8590","p8592","p8593","p8594","p8596","p8597","p8598","p8599","p8600","p8601","p8602","p8604","p8605","p8606","p8608","p8609","p8610","p8611","p8613","p8614","p8615","p8616","p8617","p8618","p8619","p8620","p8621","p8622","p8623","p8624","p8625","p8626","p8627","p8629","p8630","p8632","p8633","p8634","p8635","p8636","p8637","p8638","p8639","p8641","p8643","p8644","p8645","p8646","p8647","p8648","p8650","p8651","p8652","p8653","p8654","p8655","p8656","p8657","p8658","p8659","p8660","p8661","p8662","p8664","p8665","p8666","p8668","p8669","p8670","p8672","p8674","p8675","p8676","p8677","p8678","p8679","p8680","p8681","p8685","p8687","p8688","p8689","p8690","p8691","p8692","p8693","p8694","p8695","p8696","p8697","p8698","p8699","p8700","p8701","p8703","p8704","p8708","p8709","p8710","p8711","p8712","p8713","p8714","p8715","p8716","p8717","p8718","p8719","p8720","p8721","p8722","p8723","p8724","p8725","p8726","p8727","p8728","p8729","p8730","p8731","p8732","p8733","p8734","p8735","p8736","p8737","p8738","p8739","p8740","p8741","p8743","p8744","p8745","p8746","p8747","p8770","p8771","p8772","p8773","p8775","p8776","p8777","p8778","p8779","p8780","p8781","p8782","p8783","p8784","p8785","p8786","p8788","p8789","p8790","p8791","p8792","p8793","p8794","p8795","p8796","p8797","p8798","p8799","p8800","p8801","p8802","p8803","p8804","p8805","p8806","p8807","p8808","p8809","p8811","p8813","p8814","p8815","p8816","p8817","p8818","p8819","p8821","p8822","p8823","p8825","p8826","p8827","p8828","p8829","p8830","p8831","p8832","p8836","p8839","p8842","p8851","p8852","p8853","p8854","p8855","p8856","p8857","p8858","p8860","p8861","p8862","p8863","p8864","p8865","p8866","p8868","p8870","p8873","p8874","p8878","p8881","p8887","p8890","p8896","p8897","p8898","p8899","p8900","p8901","p8902","p8903","p8904","p8905","p8906","p8907","p8909","p8910","p8911","p8912","p8913","p8914","p8915","p8916","p8917","p8918","p8919","p8920","p8921","p8922","p8923","p8924","p8925","p8926","p8927","p8945","p8951","p8952","p8953","p8954","p8957","p8958","p8960","p8961","p8962","p8963","p8964","p8966","p8968","p8969","p8970","p8978","p8980","p8981","p8982","p8983","p8984","p8986","p8987","p8990","p8994","p8995","p8997","p8998","p8999","p9000","p9002","p9003","p9004","p9006","p9008","p9024","p9025","p9035","p9036","p9038","p9039","p9040","p9041","p9042","p9043","p9048","p9049","p9050","p9056","p9063","p9065","p9066","p9067","p9068","p9069","p9078","p9079","p9080","p9084","p9092","p9093","p9099","p9106","p9112","p9115","p9127","p9129","p9130","p9136","p9143","p9144","p9145","p9148","p9149","p9150","p9151","p9152","p9153","p9154","p9155","p9156","p9157","p9158","p9159","p9160","p9161","p9163","p9164","p9165","p9166","p9167","p9168","p9170","p9171","p9172","p9173","p9174","p9175","p9176","p9177","p9178","p9179","p9180","p9181","p9182","p9183","p9184","p9185","p9186","p9188","p9189","p9191","p9192","p9193","p9195","p9196","p9197","p9198","p9199","p9200","p9201","p9202","p9203","p9204","p9205","p9206","p9207","p9208","p9209","p9211","p9212","p9215","p9216","p9217","p9218","p9219","p9220","p9221","p9223","p9224","p9225","p9226","p9227","p9228"]},{"id":"c035","kind":"perfume","titles":{"id":"Miniatur","en":"Miniature","ms":"Miniatur","fr":"Miniature","es":"Miniatura"},"keys":["p16","p36","p42","p44","p45","p50","p51","p53","p55","p59","p73","p93","p115","p116","p119","p124","p130","p132","p153","p163","p165","p166","p168","p169","p172","p176","p180","p181","p183","p188","p190","p192","p193","p196","p5289","p5371","p5374","p5377","p5379","p5386","p5392","p5416","p5420","p5434","p5449","p5453","p5465","p5487","p5603","p5605","p5609","p5719","p5742","p5744","p5745","p5747","p5749","p5751","p5753","p5755","p5757","p5759","p5761","p5763","p5766","p5768","p5770","p5772","p5774","p5776","p5844","p5893","p5894","p5895","p5896","p5897","p5898","p5899","p5900","p5901","p5902","p5903","p5904","p5905","p5906","p5907","p5908","p5909","p5910","p5911","p5912","p5913","p5914","p5915","p5916","p5917","p5918","p5919","p5920","p5921","p5922","p5923","p5924","p5925","p5926","p5927","p5928","p5929","p5930","p5931","p5932","p5933","p5934","p5935","p5936","p5937","p5938","p5939","p5940","p5941","p5942","p5943","p5944","p5945","p5946","p5947","p5948","p5949","p5950","p5951","p5952","p5953","p5954","p5955","p5956","p5957","p5958","p5959","p5960","p5961","p5962","p5963","p5964","p5965","p5966","p5967","p5968","p5969","p5970","p5971","p5972","p5973","p5974","p5975","p5976","p5977","p5978","p5979","p5980","p5981","p5984","p5985","p5987","p5991","p5998","p6002","p6027","p6028","p6029","p6031","p6033","p6035","p6088","p6093","p6294","p6704","p6705","p6706","p6707","p6708","p7045","p7156","p7159","p7160","p7161","p7162","p7168","p7172","p7174","p7179","p7180","p7184","p7198","p7204","p7206","p7207","p7224","p7291","p7298","p7299","p7300","p7301","p7302","p7303","p7304","p7305","p7307","p7310","p7311","p7316","p7319","p7323","p7327","p7341","p7405","p7528","p7917","p8086","p8235","p8280","p8281","p8282","p8283","p8284","p8302","p8304","p8579","p9064"]},{"id":"c036","kind":"perfume","titles":{"id":"Segel rusak","en":"Damaged seal","ms":"Pengedap rosak","fr":"Scellé endommagé","es":"Precinto dañado"},"keys":["p21","p221"]},{"id":"c037","kind":"perfume","titles":{"id":"Set hadiah","en":"Gift set","ms":"Set hadiah","fr":"Coffret cadeau","es":"Estuche de regalo"},"keys":["p39","p47","p48","p52","p54","p56","p58","p60","p61","p69","p70","p71","p72","p107","p128","p133","p137","p164","p173","p198","p201","p205","p5195","p5215","p5216","p5247","p5254","p5266","p5284","p5321","p5322","p5323","p5324","p5325","p5326","p5327","p5328","p5329","p5330","p5331","p5332","p5333","p5334","p5335","p5336","p5337","p5338","p5339","p5340","p5341","p5342","p5343","p5344","p5345","p5346","p5347","p5348","p5349","p5350","p5351","p5352","p5353","p5354","p5355","p5356","p5357","p5358","p5359","p5360","p5361","p5362","p5363","p5364","p5385","p5387","p5400","p5404","p5415","p5423","p5425","p5429","p5435","p5438","p5446","p5451","p5459","p5460","p5524","p5533","p5569","p5661","p5671","p5686","p5694","p5706","p5717","p5718","p5720","p5846","p5877","p5882","p5891","p5892","p6005","p6065","p6067","p6076","p6198","p6403","p6414","p6457","p6535","p6785","p6863","p6864","p6976","p6977","p7037","p7056","p7144","p7155","p7173","p7177","p7182","p7183","p7226","p7227","p7228","p7229","p7230","p7231","p7325","p7328","p7412","p8004","p8005","p8006","p8007","p8008","p8009","p8047","p8072","p8098","p8099","p8148","p8207","p8486","p9101","p9102"]},{"id":"c038","kind":"perfume","titles":{"id":"Deodoran","en":"Deodorant","ms":"Deodoran","fr":"Déodorant","es":"Desodorante"},"keys":["p75","p77","p85","p91","p95","p217","p5318","p5401","p5457","p5461","p5468","p5483","p5704","p5730","p5989","p5992","p5993","p6174","p6332"]},{"id":"c039","kind":"perfume","titles":{"id":"Kotak rusak","en":"Damaged carton","ms":"Kotak rosak","fr":"Boîte endommagée","es":"Caja dañada"},"keys":["p220","p5739"]},{"id":"c040","kind":"perfume","titles":{"id":"Parfum dekant","en":"Decant","ms":"Wangian dekant","fr":"Décant de parfum","es":"Decant de perfume"},"keys":["p226","p227","p228","p229","p230","p231","p232","p233","p234","p235","p236","p237","p238","p239","p240","p241","p242","p243","p244","p245","p246","p247","p248","p249","p250","p251","p252","p253","p254","p255","p256","p257","p258","p259","p260","p261","p262","p263","p264","p265","p266","p267","p268","p269","p270","p271","p272","p273","p274","p275","p276","p277","p278","p279","p280","p281","p282","p283","p284","p285","p286","p287","p288","p289","p290","p291","p292","p293","p294","p295","p296","p297","p298","p299","p300","p301","p302","p303","p304","p305","p306","p307","p308","p309","p310","p311","p312","p313","p314","p315","p316","p317","p318","p319","p320","p321","p322","p323","p324","p325","p326","p327","p328","p329","p330","p331","p332","p333","p334","p335","p336","p337","p338","p339","p340","p341","p342","p343","p344","p345","p346","p347","p348","p349","p350","p351","p352","p353","p354","p355","p356","p357","p358","p359","p360","p361","p362","p363","p364","p365","p366","p367","p368","p369","p370","p371","p372","p373","p374","p375","p376","p377","p378","p379","p380","p381","p382","p383","p384","p385","p386","p387","p388","p389","p390","p391","p392","p393","p394","p395","p396","p397","p398","p399","p400","p401","p402","p403","p404","p405","p406","p407","p408","p409","p410","p411","p412","p413","p414","p415","p416","p417","p418","p419","p420","p421","p422","p423","p424","p425","p426","p427","p428","p429","p430","p431","p432","p433","p434","p435","p436","p437","p438","p439","p440","p441","p442","p443","p444","p445","p446","p447","p448","p449","p450","p451","p452","p453","p454","p455","p456","p457","p458","p459","p460","p461","p462","p463","p464","p465","p466","p467","p468","p469","p470","p471","p472","p473","p474","p475","p476","p477","p478","p479","p480","p481","p482","p483","p484","p485","p486","p487","p488","p489","p490","p491","p492","p493","p494","p495","p496","p497","p498","p499","p500","p501","p502","p503","p504","p505","p506","p507","p508","p509","p510","p511","p512","p513","p514","p515","p516","p517","p518","p519","p520","p521","p522","p523","p524","p525","p526","p527","p528","p529","p530","p531","p532","p533","p534","p535","p536","p537","p538","p539","p540","p541","p542","p543","p544","p545","p546","p547","p548","p549","p550","p551","p552","p553","p554","p555","p556","p557","p558","p559","p560","p561","p562","p563","p564","p565","p566","p567","p568","p569","p570","p571","p572","p573","p574","p575","p576","p577","p578","p579","p580","p581","p582","p583","p584","p585","p586","p587","p588","p589","p590","p591","p592","p593","p594","p595","p596","p597","p598","p599","p600","p601","p602","p603","p604","p605","p606","p607","p608","p609","p610","p611","p612","p613","p614","p615","p616","p617","p618","p619","p620","p621","p622","p623","p624","p625","p626","p627","p628","p629","p630","p631","p632","p633","p634","p635","p636","p637","p638","p639","p640","p641","p642","p643","p644","p645","p646","p647","p648","p649","p650","p651","p652","p653","p654","p655","p656","p657","p658","p659","p660","p661","p662","p663","p664","p665","p666","p667","p668","p669","p670","p671","p672","p673","p674","p675","p676","p677","p678","p679","p680","p681","p682","p683","p684","p685","p686","p687","p688","p689","p690","p691","p692","p693","p694","p695","p696","p697","p698","p699","p700","p701","p702","p703","p704","p705","p706","p707","p708","p709","p710","p711","p712","p713","p714","p715","p716","p717","p718","p719","p720","p721","p722","p723","p724","p725","p726","p727","p728","p729","p730","p731","p732","p733","p734","p735","p736","p737","p738","p739","p740","p741","p742","p743","p744","p745","p746","p747","p748","p749","p750","p751","p752","p753","p754","p755","p756","p757","p758","p759","p760","p761","p762","p763","p764","p765","p766","p767","p768","p769","p770","p771","p772","p773","p774","p775","p776","p777","p778","p779","p780","p781","p782","p783","p784","p785","p786","p787","p788","p789","p790","p791","p792","p793","p794","p795","p796","p797","p798","p799","p800","p801","p802","p803","p804","p805","p806","p807","p808","p809","p810","p811","p812","p813","p814","p815","p816","p817","p818","p819","p820","p821","p822","p823","p824","p825","p826","p827","p828","p829","p830","p831","p832","p833","p834","p835","p836","p837","p838","p839","p840","p841","p842","p843","p844","p845","p846","p847","p848","p849","p850","p851","p852","p853","p854","p855","p856","p857","p858","p859","p860","p861","p862","p863","p864","p865","p866","p867","p868","p869","p870","p871","p872","p873","p874","p875","p876","p877","p878","p879","p880","p881","p882","p883","p884","p885","p886","p887","p888","p889","p890","p891","p892","p893","p894","p895","p896","p897","p898","p899","p900","p901","p902","p903","p904","p905","p906","p907","p908","p909","p910","p911","p912","p913","p914","p915","p916","p917","p918","p919","p920","p921","p922","p923","p924","p925","p926","p927","p928","p929","p930","p931","p932","p933","p934","p935","p936","p937","p938","p939","p940","p941","p942","p943","p944","p945","p946","p947","p948","p949","p950","p951","p952","p953","p954","p955","p956","p957","p958","p959","p960","p961","p962","p963","p964","p965","p966","p967","p968","p969","p970","p971","p972","p973","p974","p975","p976","p977","p978","p979","p980","p981","p982","p983","p984","p985","p986","p987","p988","p989","p990","p991","p992","p993","p994","p995","p996","p997","p998","p999","p1000","p1001","p1002","p1003","p1004","p1005","p1006","p1007","p1008","p1009","p1010","p1011","p1012","p1013","p1014","p1015","p1016","p1017","p1018","p1019","p1020","p1021","p1022","p1023","p1024","p1025","p1026","p1027","p1028","p1029","p1030","p1031","p1032","p1033","p1034","p1035","p1036","p1037","p1038","p1039","p1040","p1041","p1042","p1043","p1044","p1045","p1046","p1047","p1048","p1049","p1050","p1051","p1052","p1053","p1054","p1055","p1056","p1057","p1058","p1059","p1060","p1061","p1062","p1063","p1064","p1065","p1066","p1067","p1068","p1069","p1070","p1071","p1072","p1073","p1074","p1075","p1076","p1077","p1078","p1079","p1080","p1081","p1082","p1083","p1084","p1085","p1086","p1087","p1088","p1089","p1090","p1091","p1092","p1093","p1094","p1095","p1096","p1097","p1098","p1099","p1100","p1101","p1102","p1103","p1104","p1105","p1106","p1107","p1108","p1109","p1110","p1111","p1112","p1113","p1114","p1115","p1116","p1117","p1118","p1119","p1120","p1121","p1122","p1123","p1124","p1125","p1126","p1127","p1128","p1129","p1130","p1131","p1132","p1133","p1134","p1135","p1136","p1137","p1138","p1139","p1140","p1141","p1142","p1143","p1144","p1145","p1146","p1147","p1148","p1149","p1150","p1151","p1152","p1153","p1154","p1155","p1156","p1157","p1158","p1159","p1160","p1161","p1162","p1163","p1164","p1165","p1166","p1167","p1168","p1169","p1170","p1171","p1172","p1173","p1174","p1175","p1176","p1177","p1178","p1179","p1180","p1181","p1182","p1183","p1184","p1185","p1186","p1187","p1188","p1189","p1190","p1191","p1192","p1193","p1194","p1195","p1196","p1197","p1198","p1199","p1200","p1201","p1202","p1203","p1204","p1205","p1206","p1207","p1208","p1209","p1210","p1211","p1212","p1213","p1214","p1215","p1216","p1217","p1218","p1219","p1220","p1221","p1222","p1223","p1224","p1225","p1226","p1227","p1228","p1229","p1230","p1231","p1232","p1233","p1234","p1235","p1236","p1237","p1238","p1239","p1240","p1241","p1242","p1243","p1244","p1245","p1246","p1247","p1248","p1249","p1250","p1251","p1252","p1253","p1254","p1255","p1256","p1257","p1258","p1259","p1260","p1261","p1262","p1263","p1264","p1265","p1266","p1267","p1268","p1269","p1270","p1271","p1272","p1273","p1274","p1275","p1276","p1277","p1278","p1279","p1280","p1281","p1282","p1283","p1284","p1285","p1286","p1287","p1288","p1289","p1290","p1291","p1292","p1293","p1294","p1295","p1296","p1297","p1298","p1299","p1300","p1301","p1302","p1303","p1304","p1305","p1306","p1307","p1308","p1309","p1310","p1311","p1312","p1313","p1314","p1315","p1316","p1317","p1318","p1319","p1320","p1321","p1322","p1323","p1324","p1325","p1326","p1327","p1328","p1329","p1330","p1331","p1332","p1333","p1334","p1335","p1336","p1337","p1338","p1339","p1340","p1341","p1342","p1343","p1344","p1345","p1346","p1347","p1348","p1349","p1350","p1351","p1352","p1353","p1354","p1355","p1356","p1357","p1358","p1359","p1360","p1361","p1362","p1363","p1364","p1365","p1366","p1367","p1368","p1369","p1370","p1371","p1372","p1373","p1374","p1375","p1376","p1377","p1378","p1379","p1380","p1381","p1382","p1383","p1384","p1385","p1386","p1387","p1388","p1389","p1390","p1391","p1392","p1393","p1394","p1395","p1396","p1397","p1398","p1399","p1400","p1401","p1402","p1403","p1404","p1405","p1406","p1407","p1408","p1409","p1410","p1411","p1412","p1413","p1414","p1415","p1416","p1417","p1418","p1419","p1420","p1421","p1422","p1423","p1424","p1425","p1426","p1427","p1428","p1429","p1430","p1431","p1432","p1433","p1434","p1435","p1436","p1437","p1438","p1439","p1440","p1441","p1442","p1443","p1444","p1445","p1446","p1447","p1448","p1449","p1450","p1451","p1452","p1453","p1454","p1455","p1456","p1457","p1458","p1459","p1460","p1461","p1462","p1463","p1464","p1465","p1466","p1467","p1468","p1469","p1470","p1471","p1472","p1473","p1474","p1475","p1476","p1477","p1478","p1479","p1480","p1481","p1482","p1483","p1484","p1485","p1486","p1487","p1488","p1489","p1490","p1491","p1492","p1493","p1494","p1495","p1496","p1497","p1498","p1499","p1500","p1501","p1502","p1503","p1504","p1505","p1506","p1507","p1508","p1509","p1510","p1511","p1512","p1513","p1514","p1515","p1516","p1517","p1518","p1519","p1520","p1521","p1522","p1523","p1524","p1525","p1526","p1527","p1528","p1529","p1530","p1531","p1532","p1533","p1534","p1535","p1536","p1537","p1538","p1539","p1540","p1541","p1542","p1543","p1544","p1545","p1546","p1547","p1548","p1549","p1550","p1551","p1552","p1553","p1554","p1555","p1556","p1557","p1558","p1559","p1560","p1561","p1562","p1563","p1564","p1565","p1566","p1567","p1568","p1569","p1570","p1571","p1572","p1573","p1574","p1575","p1576","p1577","p1578","p1579","p1580","p1581","p1582","p1583","p1584","p1585","p1586","p1587","p1588","p1589","p1590","p1591","p1592","p1593","p1594","p1595","p1596","p1597","p1598","p1599","p1600","p1601","p1602","p1603","p1604","p1605","p1606","p1607","p1608","p1609","p1610","p1611","p1612","p1613","p1614","p1615","p1616","p1617","p1618","p1619","p1620","p1621","p1622","p1623","p1624","p1625","p1626","p1627","p1628","p1629","p1630","p1631","p1632","p1633","p1634","p1635","p1636","p1637","p1638","p1639","p1640","p1641","p1642","p1643","p1644","p1645","p1646","p1647","p1648","p1649","p1650","p1651","p1652","p1653","p1654","p1655","p1656","p1657","p1658","p1659","p1660","p1661","p1662","p1663","p1664","p1665","p1666","p1667","p1668","p1669","p1670","p1671","p1672","p1673","p1674","p1675","p1676","p1677","p1678","p1679","p1680","p1681","p1682","p1683","p1684","p1685","p1686","p1687","p1688","p1689","p1690","p1691","p1692","p1693","p1694","p1695","p1696","p1697","p1698","p1699","p1700","p1701","p1702","p1703","p1704","p1705","p1706","p1707","p1708","p1709","p1710","p1711","p1712","p1713","p1714","p1715","p1716","p1717","p1718","p1719","p1720","p1721","p1722","p1723","p1724","p1725","p1726","p1727","p1728","p1729","p1730","p1731","p1732","p1733","p1734","p1735","p1736","p1737","p1738","p1739","p1740","p1741","p1742","p1743","p1744","p1745","p1746","p1747","p1748","p1749","p1750","p1751","p1752","p1753","p1754","p1755","p1756","p1757","p1758","p1759","p1760","p1761","p1762","p1763","p1764","p1765","p1766","p1767","p1768","p1769","p1770","p1771","p1772","p1773","p1774","p1775","p1776","p1777","p1778","p1779","p1780","p1781","p1782","p1783","p1784","p1785","p1786","p1787","p1788","p1789","p1790","p1791","p1792","p1793","p1794","p1795","p1796","p1797","p1798","p1799","p1800","p1801","p1802","p1803","p1804","p1805","p1806","p1807","p1808","p1809","p1810","p1811","p1812","p1813","p1814","p1815","p1816","p1817","p1818","p1819","p1820","p1821","p1822","p1823","p1824","p1825","p1826","p1827","p1828","p1829","p1830","p1831","p1832","p1833","p1834","p1835","p1836","p1837","p1838","p1839","p1840","p1841","p1842","p1843","p1844","p1845","p1846","p1847","p1848","p1849","p1850","p1851","p1852","p1853","p1854","p1855","p1856","p1857","p1858","p1859","p1860","p1861","p1862","p1863","p1864","p1865","p1866","p1867","p1868","p1869","p1870","p1871","p1872","p1873","p1874","p1875","p1876","p1877","p1878","p1879","p1880","p1881","p1882","p1883","p1884","p1885","p1886","p1887","p1888","p1889","p1890","p1891","p1892","p1893","p1894","p1895","p1896","p1897","p1898","p1899","p1900","p1901","p1902","p1903","p1904","p1905","p1906","p1907","p1908","p1909","p1910","p1911","p1912","p1913","p1914","p1915","p1916","p1917","p1918","p1919","p1920","p1921","p1922","p1923","p1924","p1925","p1926","p1927","p1928","p1929","p1930","p1931","p1932","p1933","p1934","p1935","p1936","p1937","p1938","p1939","p1940","p1941","p1942","p1943","p1944","p1945","p1946","p1947","p1948","p1949","p1950","p1951","p1952","p1953","p1954","p1955","p1956","p1957","p1958","p1959","p1960","p1961","p1962","p1963","p1964","p1965","p1966","p1967","p1968","p1969","p1970","p1971","p1972","p1973","p1974","p1975","p1976","p1977","p1978","p1979","p1980","p1981","p1982","p1983","p1984","p1985","p1986","p1987","p1988","p1989","p1990","p1991","p1992","p1993","p1994","p1995","p1996","p1997","p1998","p1999","p2000","p2001","p2002","p2003","p2004","p2005","p2006","p2007","p2008","p2009","p2010","p2011","p2012","p2013","p2014","p2015","p2016","p2017","p2018","p2019","p2020","p2021","p2022","p2023","p2024","p2025","p2026","p2027","p2028","p2029","p2030","p2031","p2032","p2033","p2034","p2035","p2036","p2037","p2038","p2039","p2040","p2041","p2042","p2043","p2044","p2045","p2046","p2047","p2048","p2049","p2050","p2051","p2052","p2053","p2054","p2055","p2056","p2057","p2058","p2059","p2060","p2061","p2062","p2063","p2064","p2065","p2066","p2067","p2068","p2069","p2070","p2071","p2072","p2073","p2074","p2075","p2076","p2077","p2078","p2079","p2080","p2081","p2082","p2083","p2084","p2085","p2086","p2087","p2088","p2089","p2090","p2091","p2092","p2093","p2094","p2095","p2096","p2097","p2098","p2099","p2100","p2101","p2102","p2103","p2104","p2105","p2106","p2107","p2108","p2109","p2110","p2111","p2112","p2113","p2114","p2115","p2116","p2117","p2118","p2119","p2120","p2121","p2122","p2123","p2124","p2125","p2126","p2127","p2128","p2129","p2130","p2131","p2132","p2133","p2134","p2135","p2136","p2137","p2138","p2139","p2140","p2141","p2142","p2143","p2144","p2145","p2146","p2147","p2148","p2149","p2150","p2151","p2152","p2153","p2154","p2155","p2156","p2157","p2158","p2159","p2160","p2161","p2162","p2163","p2164","p2165","p2166","p2167","p2168","p2169","p2170","p2171","p2172","p2173","p2174","p2175","p2176","p2177","p2178","p2179","p2180","p2181","p2182","p2183","p2184","p2185","p2186","p2187","p2188","p2189","p2190","p2191","p2192","p2193","p2194","p2195","p2196","p2197","p2198","p2199","p2200","p2201","p2202","p2203","p2204","p2205","p2206","p2207","p2208","p2209","p2210","p2211","p2212","p2213","p2214","p2215","p2216","p2217","p2218","p2219","p2220","p2221","p2222","p2223","p2224","p2225","p2226","p2227","p2228","p2229","p2230","p2231","p2232","p2233","p2234","p2235","p2236","p2237","p2238","p2239","p2240","p2241","p2242","p2243","p2244","p2245","p2246","p2247","p2248","p2249","p2250","p2251","p2252","p2253","p2254","p2255","p2256","p2257","p2258","p2259","p2260","p2261","p2262","p2263","p2264","p2265","p2266","p2267","p2268","p2269","p2270","p2271","p2272","p2273","p2274","p2275","p2276","p2277","p2278","p2279","p2280","p2281","p2282","p2283","p2284","p2285","p2286","p2287","p2288","p2289","p2290","p2291","p2292","p2293","p2294","p2295","p2296","p2297","p2298","p2299","p2300","p2301","p2302","p2303","p2304","p2305","p2306","p2307","p2308","p2309","p2310","p2311","p2312","p2313","p2314","p2315","p2316","p2317","p2318","p2319","p2320","p2321","p2322","p2323","p2324","p2325","p2326","p2327","p2328","p2329","p2330","p2331","p2332","p2333","p2334","p2335","p2336","p2337","p2338","p2339","p2340","p2341","p2342","p2343","p2344","p2345","p2346","p2347","p2348","p2349","p2350","p2351","p2352","p2353","p2354","p2355","p2356","p2357","p2358","p2359","p2360","p2361","p2362","p2363","p2364","p2365","p2366","p2367","p2368","p2369","p2370","p2371","p2372","p2373","p2374","p2375","p2376","p2377","p2378","p2379","p2380","p2381","p2382","p2383","p2384","p2385","p2386","p2387","p2388","p2389","p2390","p2391","p2392","p2393","p2394","p2395","p2396","p2397","p2398","p2399","p2400","p2401","p2402","p2403","p2404","p2405","p2406","p2407","p2408","p2409","p2410","p2411","p2412","p2413","p2414","p2415","p2416","p2417","p2418","p2419","p2420","p2421","p2422","p2423","p2424","p2425","p2426","p2427","p2428","p2429","p2430","p2431","p2432","p2433","p2434","p2435","p2436","p2437","p2438","p2439","p2440","p2441","p2442","p2443","p2444","p2445","p2446","p2447","p2448","p2449","p2450","p2451","p2452","p2453","p2454","p2455","p2456","p2457","p2458","p2459","p2460","p2461","p2462","p2463","p2464","p2465","p2466","p2467","p2468","p2469","p2470","p2471","p2472","p2473","p2474","p2475","p2476","p2477","p2478","p2479","p2480","p2481","p2482","p2483","p2484","p2485","p2486","p2487","p2488","p2489","p2490","p2491","p2492","p2493","p2494","p2495","p2496","p2497","p2498","p2499","p2500","p2501","p2502","p2503","p2504","p2505","p2506","p2507","p2508","p2509","p2510","p2511","p2512","p2513","p2514","p2515","p2516","p2517","p2518","p2519","p2520","p2521","p2522","p2523","p2524","p2525","p2526","p2527","p2528","p2529","p2530","p2531","p2532","p2533","p2534","p2535","p2536","p2537","p2538","p2539","p2540","p2541","p2542","p2543","p2544","p2545","p2546","p2547","p2548","p2549","p2550","p2551","p2552","p2553","p2554","p2555","p2556","p2557","p2558","p2559","p2560","p2561","p2562","p2563","p2564","p2565","p2566","p2567","p2568","p2569","p2570","p2571","p2572","p2573","p2574","p2575","p2576","p2577","p2578","p2579","p2580","p2581","p2582","p2583","p2584","p2585","p2586","p2587","p2588","p2589","p2590","p2591","p2592","p2593","p2594","p2595","p2596","p2597","p2598","p2599","p2600","p2601","p2602","p2603","p2604","p2605","p2606","p2607","p2608","p2609","p2610","p2611","p2612","p2613","p2614","p2615","p2616","p2617","p2618","p2619","p2620","p2621","p2622","p2623","p2624","p2625","p2626","p2627","p2628","p2629","p2630","p2631","p2632","p2633","p2634","p2635","p2636","p2637","p2638","p2639","p2640","p2641","p2642","p2643","p2644","p2645","p2646","p2647","p2648","p2649","p2650","p2651","p2652","p2653","p2654","p2655","p2656","p2657","p2658","p2659","p2660","p2661","p2662","p2663","p2664","p2665","p2666","p2667","p2668","p2669","p2670","p2671","p2672","p2673","p2674","p2675","p2676","p2677","p2678","p2679","p2680","p2681","p2682","p2683","p2684","p2685","p2686","p2687","p2688","p2689","p2690","p2691","p2692","p2693","p2694","p2695","p2696","p2697","p2698","p2699","p2700","p2701","p2702","p2703","p2704","p2705","p2706","p2707","p2708","p2709","p2710","p2711","p2712","p2713","p2714","p2715","p2716","p2717","p2718","p2719","p2720","p2721","p2722","p2723","p2724","p2725","p2726","p2727","p2728","p2729","p2730","p2731","p2732","p2733","p2734","p2735","p2736","p2737","p2738","p2739","p2740","p2741","p2742","p2743","p2744","p2745","p2746","p2747","p2748","p2749","p2750","p2751","p2752","p2753","p2754","p2755","p2756","p2757","p2758","p2759","p2760","p2761","p2762","p2763","p2764","p2765","p2766","p2767","p2768","p2769","p2770","p2771","p2772","p2773","p2774","p2775","p2776","p2777","p2778","p2779","p2780","p2781","p2782","p2783","p2784","p2785","p2786","p2787","p2788","p2789","p2790","p2791","p2792","p2793","p2794","p2795","p2796","p2797","p2798","p2799","p2800","p2801","p2802","p2803","p2804","p2805","p2806","p2807","p2808","p2809","p2810","p2811","p2812","p2813","p2814","p2815","p2816","p2817","p2818","p2819","p2820","p2821","p2822","p2823","p2824","p2825","p2826","p2827","p2828","p2829","p2830","p2831","p2832","p2833","p2834","p2835","p2836","p2837","p2838","p2839","p2840","p2841","p2842","p2843","p2844","p2845","p2846","p2847","p2848","p2849","p2850","p2851","p2852","p2853","p2854","p2855","p2856","p2857","p2858","p2859","p2860","p2861","p2862","p2863","p2864","p2865","p2866","p2867","p2868","p2869","p2870","p2871","p2872","p2873","p2874","p2875","p2876","p2877","p2878","p2879","p2880","p2881","p2882","p2883","p2884","p2885","p2886","p2887","p2888","p2889","p2890","p2891","p2892","p2893","p2894","p2895","p2896","p2897","p2898","p2899","p2900","p2901","p2902","p2903","p2904","p2905","p2906","p2907","p2908","p2909","p2910","p2911","p2912","p2913","p2914","p2915","p2916","p2917","p2918","p2919","p2920","p2921","p2922","p2923","p2924","p2925","p2926","p2927","p2928","p2929","p2930","p2931","p2932","p2933","p2934","p2935","p2936","p2937","p2938","p2939","p2940","p2941","p2942","p2943","p2944","p2945","p2946","p2947","p2948","p2949","p2950","p2951","p2952","p2953","p2954","p2955","p2956","p2957","p2958","p2959","p2960","p2961","p2962","p2963","p2964","p2965","p2966","p2967","p2968","p2969","p2970","p2971","p2972","p2973","p2974","p2975","p2976","p2977","p2978","p2979","p2980","p2981","p2982","p2983","p2984","p2985","p2986","p2987","p2988","p2989","p2990","p2991","p2992","p2993","p2994","p2995","p2996","p2997","p2998","p2999","p3000","p3001","p3002","p3003","p3004","p3005","p3006","p3007","p3008","p3009","p3010","p3011","p3012","p3013","p3014","p3015","p3016","p3017","p3018","p3019","p3020","p3021","p3022","p3023","p3024","p3025","p3026","p3027","p3028","p3029","p3030","p3031","p3032","p3033","p3034","p3035","p3036","p3037","p3038","p3039","p3040","p3041","p3042","p3043","p3044","p3045","p3046","p3047","p3048","p3049","p3050","p3051","p3052","p3053","p3054","p3055","p3056","p3057","p3058","p3059","p3060","p3061","p3062","p3063","p3064","p3065","p3066","p3067","p3068","p3069","p3070","p3071","p3072","p3073","p3074","p3075","p3076","p3077","p3078","p3079","p3080","p3081","p3082","p3083","p3084","p3085","p3086","p3087","p3088","p3089","p3090","p3091","p3092","p3093","p3094","p3095","p3096","p3097","p3098","p3099","p3100","p3101","p3102","p3103","p3104","p3105","p3106","p3107","p3108","p3109","p3110","p3111","p3112","p3113","p3114","p3115","p3116","p3117","p3118","p3119","p3120","p3121","p3122","p3123","p3124","p3125","p3126","p3127","p3128","p3129","p3130","p3131","p3132","p3133","p3134","p3135","p3136","p3137","p3138","p3139","p3140","p3141","p3142","p3143","p3144","p3145","p3146","p3147","p3148","p3149","p3150","p3151","p3152","p3153","p3154","p3155","p3156","p3157","p3158","p3159","p3160","p3161","p3162","p3163","p3164","p3165","p3166","p3167","p3168","p3169","p3170","p3171","p3172","p3173","p3174","p3175","p3176","p3177","p3178","p3179","p3180","p3181","p3182","p3183","p3184","p3185","p3186","p3187","p3188","p3189","p3190","p3191","p3192","p3193","p3194","p3195","p3196","p3197","p3198","p3199","p3200","p3201","p3202","p3203","p3204","p3205","p3206","p3207","p3208","p3209","p3210","p3211","p3212","p3213","p3214","p3215","p3216","p3217","p3218","p3219","p3220","p3221","p3222","p3223","p3224","p3225","p3226","p3227","p3228","p3229","p3230","p3231","p3232","p3233","p3234","p3235","p3236","p3237","p3238","p3239","p3240","p3241","p3242","p3243","p3244","p3245","p3246","p3247","p3248","p3249","p3250","p3251","p3252","p3253","p3254","p3255","p3256","p3257","p3258","p3259","p3260","p3261","p3262","p3263","p3264","p3265","p3266","p3267","p3268","p3269","p3270","p3271","p3272","p3273","p3274","p3275","p3276","p3277","p3278","p3279","p3280","p3281","p3282","p3283","p3284","p3285","p3286","p3287","p3288","p3289","p3290","p3291","p3292","p3293","p3294","p3295","p3296","p3297","p3298","p3299","p3300","p3301","p3302","p3303","p3304","p3305","p3306","p3307","p3308","p3309","p3310","p3311","p3312","p3313","p3314","p3315","p3316","p3317","p3318","p3319","p3320","p3321","p3322","p3323","p3324","p3325","p3326","p3327","p3328","p3329","p3330","p3331","p3332","p3333","p3334","p3335","p3336","p3337","p3338","p3339","p3340","p3341","p3342","p3343","p3344","p3345","p3346","p3347","p3348","p3349","p3350","p3351","p3352","p3353","p3354","p3355","p3356","p3357","p3358","p3359","p3360","p3361","p3362","p3363","p3364","p3365","p3366","p3367","p3368","p3369","p3370","p3371","p3372","p3373","p3374","p3375","p3376","p3377","p3378","p3379","p3380","p3381","p3382","p3383","p3384","p3385","p3386","p3387","p3388","p3389","p3390","p3391","p3392","p3393","p3394","p3395","p3396","p3397","p3398","p3399","p3400","p3401","p3402","p3403","p3404","p3405","p3406","p3407","p3408","p3409","p3410","p3411","p3412","p3413","p3414","p3415","p3416","p3417","p3418","p3419","p3420","p3421","p3422","p3423","p3424","p3425","p3426","p3427","p3428","p3429","p3430","p3431","p3432","p3433","p3434","p3435","p3436","p3437","p3438","p3439","p3440","p3441","p3442","p3443","p3444","p3445","p3446","p3447","p3448","p3449","p3450","p3451","p3452","p3453","p3454","p3455","p3456","p3457","p3458","p3459","p3460","p3461","p3462","p3463","p3464","p3465","p3466","p3467","p3468","p3469","p3470","p3471","p3472","p3473","p3474","p3475","p3476","p3477","p3478","p3479","p3480","p3481","p3482","p3483","p3484","p3485","p3486","p3487","p3488","p3489","p3490","p3491","p3492","p3493","p3494","p3495","p3496","p3497","p3498","p3499","p3500","p3501","p3502","p3503","p3504","p3505","p3506","p3507","p3508","p3509","p3510","p3511","p3512","p3513","p3514","p3515","p3516","p3517","p3518","p3519","p3520","p3521","p3522","p3523","p3524","p3525","p3526","p3527","p3528","p3529","p3530","p3531","p3532","p3533","p3534","p3535","p3536","p3537","p3538","p3539","p3540","p3541","p3542","p3543","p3544","p3545","p3546","p3547","p3548","p3549","p3550","p3551","p3552","p3553","p3554","p3555","p3556","p3557","p3558","p3559","p3560","p3561","p3562","p3563","p3564","p3565","p3566","p3567","p3568","p3569","p3570","p3571","p3572","p3573","p3574","p3575","p3576","p3577","p3578","p3579","p3580","p3581","p3582","p3583","p3584","p3585","p3586","p3587","p3588","p3589","p3590","p3591","p3592","p3593","p3594","p3595","p3596","p3597","p3598","p3599","p3600","p3601","p3602","p3603","p3604","p3605","p3606","p3607","p3608","p3609","p3610","p3611","p3612","p3613","p3614","p3615","p3616","p3617","p3618","p3619","p3620","p3621","p3622","p3623","p3624","p3625","p3626","p3627","p3628","p3629","p3630","p3631","p3632","p3633","p3634","p3635","p3636","p3637","p3638","p3639","p3640","p3641","p3642","p3643","p3644","p3645","p3646","p3647","p3648","p3649","p3650","p3651","p3652","p3653","p3654","p3655","p3656","p3657","p3658","p3659","p3660","p3661","p3662","p3663","p3664","p3665","p3666","p3667","p3668","p3669","p3670","p3671","p3672","p3673","p3674","p3675","p3676","p3677","p3678","p3679","p3680","p3681","p3682","p3683","p3684","p3685","p3686","p3687","p3688","p3689","p3690","p3691","p3692","p3693","p3694","p3695","p3696","p3697","p3698","p3699","p3700","p3701","p3702","p3703","p3704","p3705","p3706","p3707","p3708","p3709","p3710","p3711","p3712","p3713","p3714","p3715","p3716","p3717","p3718","p3719","p3720","p3721","p3722","p3723","p3724","p3725","p3726","p3727","p3728","p3729","p3730","p3731","p3732","p3733","p3734","p3735","p3736","p3737","p3738","p3739","p3740","p3741","p3742","p3743","p3744","p3745","p3746","p3747","p3748","p3749","p3750","p3751","p3752","p3753","p3754","p3755","p3756","p3757","p3758","p3759","p3760","p3761","p3762","p3763","p3764","p3765","p3766","p3767","p3768","p3769","p3770","p3771","p3772","p3773","p3774","p3775","p3776","p3777","p3778","p3779","p3780","p3781","p3782","p3783","p3784","p3785","p3786","p3787","p3788","p3789","p3790","p3791","p3792","p3793","p3794","p3795","p3796","p3797","p3798","p3799","p3800","p3801","p3802","p3803","p3804","p3805","p3806","p3807","p3808","p3809","p3810","p3811","p3812","p3813","p3814","p3815","p3816","p3817","p3818","p3819","p3820","p3821","p3822","p3823","p3824","p3825","p3826","p3827","p3828","p3829","p3830","p3831","p3832","p3833","p3834","p3835","p3836","p3837","p3838","p3839","p3840","p3841","p3842","p3843","p3844","p3845","p3846","p3847","p3848","p3849","p3850","p3851","p3852","p3853","p3854","p3855","p3856","p3857","p3858","p3859","p3860","p3861","p3862","p3863","p3864","p3865","p3866","p3867","p3868","p3869","p3870","p3871","p3872","p3873","p3874","p3875","p3876","p3877","p3878","p3879","p3880","p3881","p3882","p3883","p3884","p3885","p3886","p3887","p3888","p3889","p3890","p3891","p3892","p3893","p3894","p3895","p3896","p3897","p3898","p3899","p3900","p3901","p3902","p3903","p3904","p3905","p3906","p3907","p3908","p3909","p3910","p3911","p3912","p3913","p3914","p3915","p3916","p3917","p3918","p3919","p3920","p3921","p3922","p3923","p3924","p3925","p3926","p3927","p3928","p3929","p3930","p3931","p3932","p3933","p3934","p3935","p3936","p3937","p3938","p3939","p3940","p3941","p3942","p3943","p3944","p3945","p3946","p3947","p3948","p3949","p3950","p3951","p3952","p3953","p3954","p3955","p3956","p3957","p3958","p3959","p3960","p3961","p3962","p3963","p3964","p3965","p3966","p3967","p3968","p3969","p3970","p3971","p3972","p3973","p3974","p3975","p3976","p3977","p3978","p3979","p3980","p3981","p3982","p3983","p3984","p3985","p3986","p3987","p3988","p3989","p3990","p3991","p3992","p3993","p3994","p3995","p3996","p3997","p3998","p3999","p4000","p4001","p4002","p4003","p4004","p4005","p4006","p4007","p4008","p4009","p4010","p4011","p4012","p4013","p4014","p4015","p4016","p4017","p4018","p4019","p4020","p4021","p4022","p4023","p4024","p4025","p4026","p4027","p4028","p4029","p4030","p4031","p4032","p4033","p4034","p4035","p4036","p4037","p4038","p4039","p4040","p4041","p4042","p4043","p4044","p4045","p4046","p4047","p4048","p4049","p4050","p4051","p4052","p4053","p4054","p4055","p4056","p4057","p4058","p4059","p4060","p4061","p4062","p4063","p4064","p4065","p4066","p4067","p4068","p4069","p4070","p4071","p4072","p4073","p4074","p4075","p4076","p4077","p4078","p4079","p4080","p4081","p4082","p4083","p4084","p4085","p4086","p4087","p4088","p4089","p4090","p4091","p4092","p4093","p4094","p4095","p4096","p4097","p4098","p4099","p4100","p4101","p4102","p4103","p4104","p4105","p4106","p4107","p4108","p4109","p4110","p4111","p4112","p4113","p4114","p4115","p4116","p4117","p4118","p4119","p4120","p4121","p4122","p4123","p4124","p4125","p4126","p4127","p4128","p4129","p4130","p4131","p4132","p4133","p4134","p4135","p4136","p4137","p4138","p4139","p4140","p4141","p4142","p4143","p4144","p4145","p4146","p4147","p4148","p4149","p4150","p4151","p4152","p4153","p4154","p4155","p4156","p4157","p4158","p4159","p4160","p4161","p4162","p4163","p4164","p4165","p4166","p4167","p4168","p4169","p4170","p4171","p4172","p4173","p4174","p4175","p4176","p4177","p4178","p4179","p4180","p4181","p4182","p4183","p4184","p4185","p4186","p4187","p4188","p4189","p4190","p4191","p4192","p4193","p4194","p4195","p4196","p4197","p4198","p4199","p4200","p4201","p4202","p4203","p4204","p4205","p4206","p4207","p4208","p4209","p4210","p4211","p4212","p4213","p4214","p4215","p4216","p4217","p4218","p4219","p4220","p4221","p4222","p4223","p4224","p4225","p4226","p4227","p4228","p4229","p4230","p4231","p4232","p4233","p4234","p4235","p4236","p4237","p4238","p4239","p4240","p4241","p4242","p4243","p4244","p4245","p4246","p4247","p4248","p4249","p4250","p4251","p4252","p4253","p4254","p4255","p4256","p4257","p4258","p4259","p4260","p4261","p4262","p4263","p4264","p4265","p4266","p4267","p4268","p4269","p4270","p4271","p4272","p4273","p4274","p4275","p4276","p4277","p4278","p4279","p4280","p4281","p4282","p4283","p4284","p4285","p4286","p4287","p4288","p4289","p4290","p4291","p4292","p4293","p4294","p4295","p4296","p4297","p4298","p4299","p4300","p4301","p4302","p4303","p4304","p4305","p4306","p4307","p4308","p4309","p4310","p4311","p4312","p4313","p4314","p4315","p4316","p4317","p4318","p4319","p4320","p4321","p4322","p4323","p4324","p4325","p4326","p4327","p4328","p4329","p4330","p4331","p4332","p4333","p4334","p4335","p4336","p4337","p4338","p4339","p4340","p4341","p4342","p4343","p4344","p4345","p4346","p4347","p4348","p4349","p4350","p4351","p4352","p4353","p4354","p4355","p4356","p4357","p4358","p4359","p4360","p4361","p4362","p4363","p4364","p4365","p4366","p4367","p4368","p4369","p4370","p4371","p4372","p4373","p4374","p4375","p4376","p4377","p4378","p4379","p4380","p4381","p4382","p4383","p4384","p4385","p4386","p4387","p4388","p4389","p4390","p4391","p4392","p4393","p4394","p4395","p4396","p4397","p4398","p4399","p4400","p4401","p4402","p4403","p4404","p4405","p4406","p4407","p4408","p4409","p4410","p4411","p4412","p4413","p4414","p4415","p4416","p4417","p4418","p4419","p4420","p4421","p4422","p4423","p4424","p4425","p4426","p4427","p4428","p4429","p4430","p4431","p4432","p4433","p4434","p4435","p4436","p4437","p4438","p4439","p4440","p4441","p4442","p4443","p4444","p4445","p4446","p4447","p4448","p4449","p4450","p4451","p4452","p4453","p4454","p4455","p4456","p4457","p4458","p4459","p4460","p4461","p4462","p4463","p4464","p4465","p4466","p4467","p4468","p4469","p4470","p4471","p4472","p4473","p4474","p4475","p4476","p4477","p4478","p4479","p4480","p4481","p4482","p4483","p4484","p4485","p4486","p4487","p4488","p4489","p4490","p4491","p4492","p4493","p4494","p4495","p4496","p4497","p4498","p4499","p4500","p4501","p4502","p4503","p4504","p4505","p4506","p4507","p4508","p4509","p4510","p4511","p4512","p4513","p4514","p4515","p4516","p4517","p4518","p4519","p4520","p4521","p4522","p4523","p4524","p4525","p4526","p4527","p4528","p4529","p4530","p4531","p4532","p4533","p4534","p4535","p4536","p4537","p4538","p4539","p4540","p4541","p4542","p4543","p4544","p4545","p4546","p4547","p4548","p4549","p4550","p4551","p4552","p4553","p4554","p4555","p4556","p4557","p4558","p4559","p4560","p4561","p4562","p4563","p4564","p4565","p4566","p4567","p4568","p4569","p4570","p4571","p4572","p4573","p4574","p4575","p4576","p4577","p4578","p4579","p4580","p4581","p4582","p4583","p4584","p4585","p4586","p4587","p4588","p4589","p4590","p4591","p4592","p4593","p4594","p4595","p4596","p4597","p4598","p4599","p4600","p4601","p4602","p4603","p4604","p4605","p4606","p4607","p4608","p4609","p4610","p4611","p4612","p4613","p4614","p4615","p4616","p4617","p4618","p4619","p4620","p4621","p4622","p4623","p4624","p4625","p4626","p4627","p4628","p4629","p4630","p4631","p4632","p4633","p4634","p4635","p4636","p4637","p4638","p4639","p4640","p4641","p4642","p4643","p4644","p4645","p4646","p4647","p4648","p4649","p4650","p4651","p4652","p4653","p4654","p4655","p4656","p4657","p4658","p4659","p4660","p4661","p4662","p4663","p4664","p4665","p4666","p4667","p4668","p4669","p4670","p4671","p4672","p4673","p4674","p4675","p4676","p4677","p4678","p4679","p4680","p4681","p4682","p4683","p4684","p4685","p4686","p4687","p4688","p4689","p4690","p4691","p4692","p4693","p4694","p4695","p4696","p4697","p4698","p4699","p4700","p4701","p4702","p4703","p4704","p4705","p4706","p4707","p4708","p4709","p4710","p4711","p4712","p4713","p4714","p4715","p4716","p4717","p4718","p4719","p4720","p4721","p4722","p4723","p4724","p4725","p4726","p4727","p4728","p4729","p4730","p4731","p4732","p4733","p4734","p4735","p4736","p4737","p4738","p4739","p4740","p4741","p4742","p4743","p4744","p4745","p4746","p4747","p4748","p4749","p4750","p4751","p4752","p4753","p4754","p4755","p4756","p4757","p4758","p4759","p4760","p4761","p4762","p4763","p4764","p4765","p4766","p4767","p4768","p4769","p4770","p4771","p4772","p4773","p4774","p4775","p4776","p4777","p4778","p4779","p4780","p4781","p4782","p4783","p4784","p4785","p4786","p4787","p4788","p4789","p4790","p4791","p4792","p4793","p4794","p4795","p4796","p4797","p4798","p4799","p4800","p4801","p4802","p4803","p4804","p4805","p4806","p4807","p4808","p4809","p4810","p4811","p4812","p4813","p4814","p4815","p4816","p4817","p4818","p4819","p4820","p4821","p4822","p4823","p4824","p4825","p4826","p4827","p4828","p4829","p4830","p4831","p4832","p4833","p4834","p4835","p4836","p4837","p4838","p4839","p4840","p4841","p4842","p4843","p4844","p4845","p4846","p4847","p4848","p4849","p4850","p4851","p4852","p4853","p4854","p4855","p4856","p4857","p4858","p4859","p4860","p4861","p4862","p4863","p4864","p4865","p4866","p4867","p4868","p4869","p4870","p4871","p4872","p4873","p4874","p4875","p4876","p4877","p4878","p4879","p4880","p4881","p4882","p4883","p4884","p4885","p4886","p4887","p4888","p4889","p4890","p4891","p4892","p4893","p4894","p4895","p4896","p4897","p4898","p4899","p4900","p4901","p4902","p4903","p4904","p4905","p4906","p4907","p4908","p4909","p4910","p4911","p4912","p4913","p4914","p4915","p4916","p4917","p4918","p4919","p4920","p4921","p4922","p4923","p4924","p4925","p4926","p4927","p4928","p4929","p4930","p4931","p4932","p4933","p4934","p4935","p4936","p4937","p4938","p4939","p4940","p4941","p4942","p4943","p4944","p4945","p4946","p4947","p4948","p4949","p4950","p4951","p4952","p4953","p4954","p4955","p4956","p4957","p4958","p4959","p4960","p4961","p4962","p4963","p4964","p4965","p4966","p4967","p4968","p4969","p4970","p4971","p4972","p4973","p4974","p4975","p4976","p4977","p4978","p4979","p4980","p4981","p4982","p4983","p4984","p4985","p4986","p4987","p4988","p4989","p4990","p4991","p4992","p4993","p4994","p4995","p4996","p4997","p4998","p4999","p5000","p5001","p5002","p5003","p5004","p5005","p5006","p5007","p5008","p5009","p5010","p5011","p5012","p5013","p5014","p5015","p5016","p5017","p5018","p5019","p5020","p5021","p5022","p5023","p5024","p5025","p5026","p5027","p5028","p5029","p5030","p5031","p5032","p5033","p5034","p5035","p5036","p5037","p5038","p5039","p5040","p5041","p5042","p5043","p5044","p5045","p5046","p5047","p5048","p5049","p5050","p5051","p5052","p5053","p5054","p5055","p5056","p5057","p5058","p5059","p5060","p5061","p5062","p5063","p5064","p5065","p5066","p5067","p5068","p5069","p5070","p5071","p5072","p5073","p5074","p5075","p5076","p5077","p5078","p5079","p5080","p5081","p5082","p5083","p5084","p5085","p5086","p5087","p5088","p5089","p5090","p5091","p5092","p5093","p5094","p5095","p5096","p5097","p5098","p5099","p5100","p5101","p5102","p5103","p5104","p5105","p5106","p5107","p5108","p5109","p5110","p5111","p5112","p5113","p5114","p5115","p5116","p5117","p5118","p5119","p5120","p5121","p5122","p5123","p5124","p5125","p5126","p5127","p5128","p5129","p5130","p5131","p5132","p5133","p5134","p5135","p5136","p5137","p5138","p5139","p5140","p5141","p5142","p5143","p5144","p5145","p5146","p5147","p5148","p5149","p5150","p5151","p5152","p5153","p5154","p5155","p5156","p5157","p5158","p5159","p5160","p5161","p5162","p5163","p5164","p5165","p5166","p5167","p5168","p5169","p5170","p5171","p5172","p5173","p5174","p5175","p5176","p5177","p5178","p5179","p5180","p5181","p5182","p5183","p5184","p5185","p5186","p5187","p5188","p5189","p5315","p5316","p5317","p5727","p5728","p6053","p6054","p6055","p6056","p6057","p6058","p6059","p6060","p6061","p6062","p6063","p6082","p6123","p6124","p6125","p6126","p6341","p6342","p6343","p6344","p6345","p6346","p6347","p6348","p6631","p6632","p7308","p7418","p7571","p7572","p7573","p7574","p7575","p7576","p7577","p7578","p7579","p7580","p7581","p7582","p7583","p7584","p7585","p7586","p7587","p7588","p7589","p7590","p7591","p7592","p7593","p7594","p7595","p7596","p7597","p7598","p7599","p7600","p7601","p7602","p7603","p7604","p7605","p7606","p7607","p7608","p7609","p7610","p7611","p7612","p7613","p7614","p7615","p7616","p7617","p7618","p7619","p7620","p7621","p7622","p7623","p7624","p7625","p7626","p7627","p7628","p7629","p7630","p7631","p7632","p7633","p7634","p7635","p7636","p7637","p7638","p7639","p7640","p7641","p7642","p7643","p7644","p7645","p7646","p7647","p7648","p7649","p7650","p7651","p7652","p7653","p7654","p7655","p7656","p7657","p7658","p7659","p7660","p7661","p7662","p7663","p7664","p7665","p7666","p7667","p7668","p7669","p7670","p7671","p7672","p7673","p7674","p7675","p7676","p7677","p7678","p7679","p7680","p7681","p7682","p7683","p7684","p7685","p7686","p7687","p7688","p7689","p7690","p7691","p7692","p7693","p7694","p7695","p7696","p7697","p7698","p7699","p7700","p7701","p7702","p7703","p7704","p7705","p7706","p7707","p7708","p7709","p7710","p7711","p7712","p7713","p7714","p7715","p7716","p7717","p7718","p7719","p7720","p7721","p7722","p7723","p7724","p7725","p7726","p7727","p7728","p7729","p7730","p7731","p7732","p7733","p7734","p7735","p7736","p7737","p7738","p7739","p7740","p7741","p7742","p7743","p7744","p7745","p7746","p7747","p7748","p7749","p7750","p7751","p7752","p7753","p7754","p7755","p7756","p7757","p7758","p7759","p7760","p7761","p7762","p7763","p7764","p7765","p7766","p7767","p7768","p7769","p7770","p7771","p7772","p7773","p7774","p7775","p7776","p7777","p7778","p7779","p7780","p7781","p7782","p7783","p7784","p7785","p7786","p7787","p7788","p7789","p7790","p7791","p7792","p7793","p7794","p7795","p7796","p7797","p7798","p7799","p7800","p7801","p7802","p7803","p7804","p7805","p7806","p7807","p7808","p7809","p7810","p7811","p7812","p7813","p7814","p7815","p7816","p7817","p7818","p7819","p7820","p7821","p7822","p7823","p7824","p7825","p7826","p7827","p7828","p7829","p7830","p7831","p7832","p7833","p7834","p7835","p7836","p7837","p7838","p7839","p7840","p7841","p7842","p7843","p7844","p7845","p7846","p7847","p7848","p7849","p7850","p7851","p7852","p7853","p7854","p7855","p7856","p7857","p7858","p7859","p7860","p7861","p7862","p7863","p7864","p7865","p7866","p7867","p7868","p7869","p7870","p7871","p7872","p7873","p7874","p7875","p8124","p8318","p8642"]},{"id":"c041","kind":"perfume","titles":{"id":"Semprotan rambut","en":"Hair mist","ms":"Semburan rambut","fr":"Brume capillaire","es":"Bruma capilar"},"keys":["p6074","p6269","p8319"]},{"id":"c042","kind":"perfume","titles":{"id":"Parfum Timur Tengah","en":"Middle Eastern fragrance","ms":"Wangian Timur Tengah","fr":"Parfum du Moyen-Orient","es":"Perfume de Oriente Medio"},"keys":["p7429","p7431","p7433","p7975","p7977","p7979","p7981","p7986","p7988","p7989","p8180","p8213","p8748","p8761","p8763","p8764","p8765","p8766","p8767","p8959","p9162","p9169"]},{"id":"c043","kind":"perfume","titles":{"id":"Parfum lokal","en":"Local fragrance","ms":"Wangian tempatan","fr":"Parfum de la catégorie locale","es":"Perfume de categoría local"},"keys":["p7434","p7435","p7436","p7437","p7438","p7439","p7454","p7455","p7456","p7457","p7458","p7459","p7460","p7461","p7471","p7526","p7538","p7559","p7560","p7561","p7965","p7966","p7967","p7969","p7970","p7971","p7972","p7973","p7974","p8075","p8076","p8077","p8078","p8095","p8114","p8118","p8119","p8133","p8134","p8135","p8136","p8137","p8138","p8139","p8140","p8181","p8182","p8230","p8258","p8293","p8309","p8339","p8344","p8955","p8971","p8972","p8973","p8974","p8975","p8976","p8977","p8991","p9044","p9123"]},{"id":"c044","kind":"perfume","titles":{"id":"Parfum desainer","en":"Designer fragrance","ms":"Wangian pereka","fr":"Parfum de créateur","es":"Perfume de diseñador"},"keys":["p7440","p7441","p7442","p7443","p7444","p7445","p7446","p7447","p7448","p7449","p7450","p7451","p7452","p7453","p7463","p7464","p7465","p7473","p7475","p7476","p7477","p7487","p7489","p7496","p7505","p7506","p7507","p7508","p7509","p7510","p7512","p7513","p7516","p7518","p7519","p7520","p7521","p7522","p7523","p7525","p7530","p7534","p7535","p7536","p7562","p7876","p7877","p7879","p7880","p7881","p7882","p7883","p7884","p7885","p7886","p7887","p7888","p7889","p7890","p7891","p7892","p7893","p7894","p7897","p7908","p7910","p7921","p7997","p8010","p8015","p8016","p8017","p8018","p8021","p8022","p8023","p8024","p8025","p8026","p8027","p8028","p8030","p8032","p8034","p8035","p8036","p8037","p8038","p8039","p8041","p8045","p8048","p8049","p8051","p8052","p8053","p8054","p8055","p8056","p8057","p8058","p8060","p8061","p8063","p8066","p8069","p8082","p8085","p8088","p8089","p8113","p8141","p8143","p8144","p8145","p8147","p8149","p8226","p8254","p8255","p8256","p8294","p8295","p8298","p8299","p8311","p8312","p8317","p8324","p8345","p8350","p8353","p8354","p8749","p8750","p8751","p8755","p8757","p8758","p8759","p8760","p8762","p8769","p8840","p8843","p8844","p8845","p8846","p8847","p8848","p8849","p8850","p8908","p8929","p8930","p8932","p8933","p8934","p8935","p8936","p8937","p8939","p8940","p8941","p8942","p8946","p8948","p8949","p8950","p8956","p8985","p8989","p8992","p8993","p9020","p9021","p9022","p9026","p9028","p9032","p9033","p9051","p9052","p9053","p9054","p9055","p9057","p9058","p9059","p9060","p9061","p9062","p9070","p9071","p9072","p9074","p9075","p9076","p9077","p9082","p9083","p9085","p9087","p9088","p9124","p9125","p9126","p9128","p9131","p9132","p9133","p9134","p9135","p9137","p9138","p9139","p9140","p9141","p9142","p9146","p9147"]},{"id":"c045","kind":"perfume","titles":{"id":"Parfum niche","en":"Niche fragrance","ms":"Wangian khusus","fr":"Parfum de niche","es":"Perfume de nicho"},"keys":["p7541","p7542","p7543","p7544","p7545","p7546","p7547","p7548","p7549","p7550","p7551","p7552","p7553","p7554","p7555","p7556","p7558","p7898","p7899","p7901","p7902","p8231","p8232","p8233","p8234","p8236","p8237","p8238","p8239","p8240","p8241","p8242","p8243","p8244","p8245","p8246","p8247","p8248","p8249","p8250","p8251","p8252","p8308","p8328","p8331","p8867","p8869","p8871","p8872","p8875","p8876","p8877","p8879","p8880","p8882","p8883","p8884","p8885","p8886","p8888","p8889","p8891","p8892","p9005","p9009","p9010","p9011","p9012","p9013","p9014","p9015","p9016","p9017","p9018","p9019","p9023","p9027","p9029","p9030","p9031","p9095","p9096","p9097","p9098","p9100","p9103","p9104","p9105","p9107","p9108","p9109","p9110","p9111","p9114","p9116","p9117","p9118","p9119","p9120","p9121"]},{"id":"c046","kind":"perfume","titles":{"id":"Parfum mewah","en":"Luxury fragrance","ms":"Wangian mewah","fr":"Parfum de luxe","es":"Perfume de lujo"},"keys":["p8159","p8160","p8161","p8162","p8163","p8164","p8165"]},{"id":"c047","kind":"perfume","titles":{"id":"Parfum","en":"Fragrance","ms":"Wangian","fr":"Parfum","es":"Perfume"},"keys":["p8200"]},{"id":"c048","kind":"perfume","titles":{"id":"Parfum Miniso","en":"Miniso fragrance","ms":"Wangian Miniso","fr":"Parfum Miniso","es":"Perfume Miniso"},"keys":["p8285","p8286","p8287","p8288","p8289","p8290","p8291"]},{"id":"c049","kind":"perfume","titles":{"id":"Paket gabungan","en":"Bundle","ms":"Pakej gabungan","fr":"Lot","es":"Lote"},"keys":["p8768"]}];
  const words = {"home":["Beranda","Home","Utama","Accueil","Inicio"],"hub":["Katalog produk","Product catalogue","Katalog produk","Catalogue des produits","Catálogo de productos"],"lab":["Laboratorium","Laboratory","Makmal","Laboratoire","Laboratorio"],"perfume":["Parfum","Fragrances","Minyak wangi","Parfums","Perfumes"],"find":["Cari di katalog","Search the catalogue","Cari dalam katalog","Rechercher dans le catalogue","Buscar en el catálogo"],"choose":["Pilih jenis produk untuk melihat daftar barang dan rinciannya.","Choose a product category to see the articles and their details.","Pilih jenis produk untuk melihat senarai barangan dan butirannya.","Choisissez une catégorie pour consulter les articles et leurs fiches.","Elige una categoría para consultar los artículos y sus fichas."],"page":["Halaman","Page","Halaman","Page","Página"],"ref":["Referensi","Reference","Rujukan","Référence","Referencia"],"category":["Kategori","Category","Kategori","Catégorie","Categoría"],"bottle":["Volume botol asal","Source bottle volume","Isi padu botol asal","Volume du flacon d’origine","Volumen del frasco original"],"reference":["Kode katalog","Catalogue code","Kod katalog","Code catalogue","Código del catálogo"],"ask":["Minta penawaran","Request a quotation","Minta sebut harga","Demander un devis","Solicitar presupuesto"],"awaiting":["Gambar produk menunggu publikasi.","The product image is awaiting publication.","Gambar produk menunggu penerbitan.","La photo du produit est en attente de publication.","La foto del producto está pendiente de publicación."],"check":["Identitas atau kecocokan gambar produk masih memerlukan pemeriksaan.","The identity or suitability of the product image still requires verification.","Identiti atau kesesuaian gambar produk masih memerlukan semakan.","L’identité du produit ou sa correspondance avec la photo reste à vérifier.","Aún se debe verificar la identidad del producto o su correspondencia con la foto."],"label":["Label pada gambar memerlukan koreksi.","The label in the image requires correction.","Label pada gambar memerlukan pembetulan.","L’étiquette visible sur la photo doit être corrigée.","La etiqueta que aparece en la foto requiere una corrección."],"items":["produk","products","produk","produits","productos"]};
  const errors = ['Rincian katalog belum bisa dimuat.','The catalogue details could not be loaded.','Butiran katalog belum dapat dimuatkan.','La fiche du catalogue ne peut pas être chargée.','No se ha podido cargar la ficha del catálogo.'];
  const lang = langs[0] || (languages.includes(document.documentElement.lang) ? document.documentElement.lang : 'id');
  const languageIndex = languages.indexOf(lang);
  const label = id => words[id][languageIndex];
  const address = (name, value, locale = lang) => {
    if(name==='item')return new URL(nativeCatalogPath(value,locale),location.href).href;
    const url = new URL('sitemap.html',location.href);
    url.searchParams.set(name,value);
    if (locale !== 'id') url.searchParams.set('lang',locale);
    return url.href;
  };
  const canonical = locale => address(key ? 'item':'daftar', key || listing, locale);
  const topic = (group,page) => address('daftar',group.id+'-'+String(page).padStart(3,'0'));
  const go = (file,locale = lang) => file+(locale==='id'?'':'?lang='+locale);
  const el = (name,text) => {
    const node = document.createElement(name);
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const link = (text,href) => {const a=el('a',text); a.href=href; return a;};
  const view = el('article');
  view.id='catalog-workbook-view';
  view.className='product-copy wrap';
  view.lang=lang;
  view.setAttribute('data-dirac-no-translate','');
  view.setAttribute('translate','no');
  view.setAttribute('itemscope','');
  view.setAttribute('itemtype','https://schema.org/'+(key?'Product':'CollectionPage'));
  const title = text => {const h=el('h1',text); h.setAttribute('itemprop','name'); view.append(h);};
  const nav = el('nav');
  languages.forEach((l,i)=>{
    const a=link(native[i],canonical(l));
    a.hreflang=l; a.lang=l;
    if(l===lang) a.setAttribute('aria-current','page');
    nav.append(a,' ');
  });
  view.append(nav);
  const localFile = s => /^[a-z0-9][a-z0-9._-]{0,100}\.webp$/i.test(s || '');
  function safeImage(value) {
    if (!value) return '';
    if (localFile(value)) return new URL(value,location.href).href;
    let url;
    try {url=new URL(value);} catch {return '';}
    return url.protocol==='https:' && ['gtkeamanan-sketch.github.io','gtlivechat-cpu.github.io'].includes(url.hostname) &&
      !url.username && !url.password && !url.port && !url.search && !url.hash &&
      /^\/[a-z0-9]+\/[a-z0-9._-]+\.webp$/i.test(url.pathname) ? url.href : '';
  }
  function attachFallback(image,local) {
    if (image.hasAttribute('data-catalog-image-ready')) return;
    image.setAttribute('data-catalog-image-ready','');
    const alternate=localFile(local)?new URL(local,location.href).href:'';
    const missing=()=>{
      if (alternate && image.src!==alternate) {
        image.addEventListener('error',()=>{image.hidden=true;},{once:true});
        image.src=alternate;
      } else image.hidden=true;
    };
    if (image.complete && !image.naturalWidth && image.currentSrc) missing();
    else image.addEventListener('error',missing,{once:true});
  }
  function display(record) {
    const locales=globalThis.DiracProductLocales;
    return record.kind==='lab'
      ? locales.lab(record.name,record.source_name,record.visual,record.reference,record.category,record.key,lang)
      : locales.perfume(record.name,record.format,record.volume,record.concentration,record.segment,record.key,lang,record.visual,record.status,record.visual_type);
  }
  function detail(record) {
    const cp=display(record), name=cp.name.trim();
    const group=groups.find(g=>g.keys.includes(record.key));
    const crumb=el('nav');
    crumb.append(link(label('hub'),address('daftar','produk')),' / ',link(group.titles[lang],topic(group,1+Math.floor(group.keys.indexOf(record.key)/100))));
    view.append(crumb); title(name);
    const photo=safeImage(record.image);
    if (photo) {
      const img=el('img'); img.width=640;img.height=360;img.decoding='async';
      img.alt=cp.alt||name;img.setAttribute('itemprop','image');
      attachFallback(img,record.image_local); img.src=photo; view.append(img);
    }
    const note=record.status==='Menunggu gambar'?'awaiting':record.status==='Gambar perlu koreksi label'?'label':(!photo&&record.kind==='perfume'?'check':'');
    if (note) {const p=el('p',label(note));p.className='photo-note';view.append(p);}
    const attrs=cp.facts.slice();
    if(record.reference && !attrs.some(f=>f[1]===record.reference))attrs.push([label('ref'),record.reference,'']);
    if(record.bottle_volume)attrs.push([label('bottle'),record.bottle_volume,'']);
    const dl=el('dl');
    for(const [k,v,field] of attrs) {
      const line=el('div'),value=el('dd',v);
      if(['sku','category'].includes(field))value.setAttribute('itemprop',field);
      line.append(el('dt',k),value);dl.append(line);
    }
    const description=el('div');description.setAttribute('itemprop','description');
    cp.description.forEach(text=>description.append(el('p',text)));
    view.append(dl,description,link(label('ask'),go('kontak.html')));
    return {title:name+' · '+(record.reference||record.key)+' · '+label(record.kind),summary:cp.summary+' · '+record.key.toUpperCase(),keywords:cp.keywords,image:photo,alt:cp.alt||name};
  }
  function hub() {
    const crumb=el('nav');crumb.append(link(label('home'),go('index.html')));view.append(crumb);
    title(label('hub'));view.append(el('p',label('choose')));
    for(const kind of ['lab','perfume']){
      const section=el('section'),ul=el('ul');
      section.append(el('h2',label(kind)));
      for(const group of groups.filter(g=>g.kind===kind)){
        const li=el('li');li.append(link(group.titles[lang],topic(group,1)),' ('+group.keys.length+')');ul.append(li);
      }
      section.append(ul);view.append(section);
    }
    return {title:label('hub')+' · PT DINCORP INOVASI ASIA',summary:label('choose'),keywords:[label('lab'),label('perfume'),label('hub')].join(', ')};
  }
  async function topicView() {
    const [code,p]=listing.split('-'),page=Number(p),group=groups.find(g=>g.id===code);
    if(!group || page<1 || page>Math.ceil(group.keys.length/100)) return;
    const total=Math.ceil(group.keys.length/100), slice=label('page')+' '+page+'/'+total;
    const keys=group.keys.slice((page-1)*100,page*100);
    const rows=await Promise.all(keys.map(k=>globalThis.DiracCatalogImport.product(k)));
    const crumb=el('nav');crumb.append(link(label('hub'),address('daftar','produk')),' / '+label(group.kind));
    view.append(crumb);title(group.titles[lang]);view.append(el('p',slice));
    const ul=el('ul'),names=[];
    for(const row of rows){
      const name=display(row).name;names.push(name);
      const li=el('li');li.append(link(name,address('item',row.key)));ul.append(li);
    }
    view.append(ul);
    if (total>1){
      const pages=el('nav');pages.setAttribute('aria-label',label('page'));
      for(let n=1;n<=total;n++){
        const a=link(String(n),topic(group,n));if(n===page)a.setAttribute('aria-current','page');pages.append(a,' ');
      }
      view.append(pages);
    }
    return {title:[group.titles[lang],label(group.kind),slice].join(' · '),summary:group.titles[lang]+' · '+label(group.kind)+'. '+slice+'. '+names.slice(0,3).join(' · '),keywords:[group.titles[lang],label(group.kind),label('hub')].join(', ')};
  }
  function metadata(m) {
    document.documentElement.lang=lang;
    document.title=m.title;
    for(const rel of ['canonical',...languages,'x-default']){
      const primary=rel==='canonical',selector=primary?'link[rel=canonical]':'link[rel=alternate][hreflang="'+rel+'"]';
      const node=document.head.querySelector(selector)||el('link');
      node.rel=primary?'canonical':'alternate';
      if(!primary)node.hreflang=rel;
      node.href=canonical(primary?lang:rel==='x-default'?'id':rel);
      if(!node.parentNode)document.head.append(node);
    }
    const ogLocale=['id_ID','en_US','ms_MY','fr_FR','es_ES'][languageIndex];
    const tags={'description':m.summary,'keywords':m.keywords,'og:title':m.title,'og:description':m.summary,'og:url':canonical(lang),'og:locale':ogLocale,'og:type':key?'product':'website','og:image':m.image,'og:image:alt':m.alt,'twitter:card':m.image?'summary_large_image':'summary','twitter:title':m.title,'twitter:description':m.summary,'twitter:image':m.image,'twitter:image:alt':m.alt};
    for(const [name,content] of Object.entries(tags)){
      const attr=name.startsWith('og:')?'property':'name';
      const node=document.head.querySelector('meta['+attr+'="'+name+'"]')||el('meta');
      if(!content){node.remove();continue;}
      node.setAttribute(attr,name);node.content=content;
      if(!node.parentNode)document.head.append(node);
    }
    for(const p of ['og:image:width','og:image:height'])document.head.querySelector('meta[property="'+p+'"]')?.remove();
    const inactiveData=document.getElementById('dirac-sitemap-structured-data');
    if(inactiveData)inactiveData.type='application/json';
  }
  function installPanel() {
    const legacy=document.querySelector('main');
    if (!legacy) return;
    legacy.hidden=true;legacy.setAttribute('data-catalog-legacy-view','');
    legacy.setAttribute('inert','');legacy.setAttribute('aria-hidden','true');
    for (const node of [legacy,...legacy.querySelectorAll('[itemscope],[itemtype],[itemprop],[itemid],[itemref]')]) {
      for (const attribute of ['itemscope','itemtype','itemprop','itemid','itemref']) node.removeAttribute(attribute);
    }
    legacy.before(view);
  }
  function applyMetadata(info) {
    metadata(info);
    const ready=globalThis.SiteCoreI18nReady;
    if(ready)Promise.resolve(ready).then(()=>globalThis.SiteCoreI18n?.settled?.()).then(()=>metadata(info)).catch(()=>{});
  }
  async function start() {
    const rendered=document.getElementById('catalog-workbook-view');
    if(rendered){
      const image=rendered.querySelector('img[itemprop=image]');
      const imageURL=image ? image.src : '';
      if(image)attachFallback(image,(image.getAttribute('data-local')||'').split('/').pop());
      if(rendered.dataset.title)applyMetadata({title:rendered.dataset.title,summary:rendered.dataset.summary,keywords:rendered.dataset.keywords,image:imageURL,alt:image?.alt});
      return;
    }
    try {
      let info;
      if(key){const data=await globalThis.DiracCatalogImport.product(key);if(data)info=detail(data);}
      else info=listing==='produk'?hub():await topicView();
      if(!info)throw new Error('Missing catalogue record');
      view.dataset.title=info.title;view.dataset.summary=info.summary;view.dataset.keywords=info.keywords;
      installPanel();applyMetadata(info);
    } catch {
      view.append(el('p',errors[languageIndex]),link(label('hub'),address('daftar','produk')));
      installPanel();
    }
  }
  document.addEventListener('change',event=>{
    const control=event.target;
    if(control.id==='dirac-pref-language' && languages.includes(control.value) && control.value!==lang) {
      const address=canonical(control.value);
      Promise.resolve().then(()=>location.assign(address));
    }
  });
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();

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
  const key=record.key,lab=record.kind==='lab',safe=value=>String(value??'').replace(/\b[a-z0-9][a-z0-9_.-]*\.webp\b/gi,key.toUpperCase()),code=safe(record.reference||record.sku||key.toUpperCase());
  const brand=fields?.brand||'',brandUnknown=['Merek belum terverifikasi','Brand not verified','Jenama belum disahkan','Marque non vérifiée','Marca no verificada'][i],catalog=safe(record.sku||fields?.catalog||''),unit=fields?.unit||'';
  const title=safe(cp.name.trim()),category=cp.category;
  const facts=[[word('type'),cp.topic||category],[word('cat'),category],[word('sku'),code],[word('catalog'),catalog||word('unknown')],[word('brand'),brand||brandUnknown],[word('unit'),unit||word('unknown')],[word('status'),word('confirm')],[word('price'),word('quote')]];
  for (const row of cp.facts) if (row[1] && !facts.some(f=>f[1]===row[1])) facts.push([row[0],row[1]]);
  if (record.reference && !facts.some(f=>f[1]===safe(record.reference))) facts.push([word('ref'),safe(record.reference)]);
  if (record.bottle_volume && !facts.some(f=>f[0]===word('bottle'))) facts.push([word('bottle'),record.bottle_volume]);
  const quoteText=word('ask')+' '+title+' ('+code+').';
  const imageNote=!record.image||record.status==='Menunggu gambar'?word('pending'):record.status==='Gambar perlu koreksi label'?word('correction'):word('photo');
  return {title,code,category,brand:brand||brandUnknown,confirmedBrand:brand,quote:word('quote'),auth:word('auth'),status:word('confirm'),short:safe(cp.summary),description:cp.description.map(safe),facts:facts.map(row=>[row[0],safe(row[1])]),imageNote,quoteText,photoText:word('askPhoto')+' '+title+' ('+code+').',specHeading:word('specs'),bank:word('bank'),home:word('home'),kind:word(lab?'lab':'perfume'),back:word(lab?'backLab':'backPerfume'),related:word('related'),all:word('all'),alt:cp.alt||title};
}

const nativeSourceFields={"l1":["Glassco",null,null],"l2":["Dispolab",null,null],"l3":["Sanplatec",null,null],"l4":["Heathrow Scientific",null,null],"l5":["AS ONE",null,null],"l6":["BEL-ART",null,null],"l7":["AS ONE",null,null],"l8":["VITLAB",null,null],"l9":["AS ONE",null,null],"l10":["A-Gas Japan",null,null],"l11":["AS ONE",null,null],"l12":["AS ONE",null,null],"l13":["Miyamoto Riken Industry",null,null],"l14":["FUKUSHIMA GALILEI",null,null],"l15":["Heathrow Scientific",null,null],"l16":["AS ONE",null,null],"l18":["AS ONE",null,null],"l21":["AS ONE",null,null],"l22":["CORNING",null,null],"l23":["OneMed",null,null],"l24":["global science",null,null],"l26":["Eppendorf",null,null],"l27":["Dino-Lite",null,null],"l28":["Merck Millipore",null,null],"l30":["Cosmo Speed",null,null],"l31":["SANSYO",null,null],"l33":["SIWARE",null,null],"l34":["AS ONE",null,null],"l35":["PUDAK SCIENTIFIC",null,null],"l36":["BEL-ART",null,null],"l37":["ISIS",null,null],"l38":["SHIGEMI",null,null],"l39":["AS ONE",null,null],"l40":["Tokyo Glass Kikai (TGK)",null,null],"l41":["COLE-PARMER",null,null],"l42":["TOKYO SCREEN",null,null],"l43":["AS ONE",null,null],"l44":["DURAN",null,null],"l45":["AS ONE",null,null],"l46":["HALDENWANGER",null,null],"l47":["BEL-ART",null,null],"l48":["AS ONE",null,null],"l49":["JOAN LAB",null,null],"l50":["BEL-ART",null,null],"l51":["Tokyo Glass Kikai (TGK)",null,null],"l52":["AS ONE",null,null],"l53":["Tokyo Glass Kikai (TGK)",null,null],"l54":["Sanplatec",null,null],"l55":["Cole Parmer",null,null],"l56":["NARIKA",null,null],"l57":["SHIGEMI",null,null],"l58":["Cole Parmer",null,null],"l59":["AS ONE",null,null],"l60":["Cole Parmer",null,null],"l61":["AS ONE",null,null],"l62":["Maruemu",null,null],"l63":["JEIO TECH",null,null],"l64":["AS ONE",null,null],"l65":["Tokyo Glass Kikai (TGK)",null,null],"l66":["AS ONE",null,null],"l67":["Drummond Scientific Company",null,null],"l68":["AS ONE",null,null],"l69":["Binder",null,null],"l70":["Tokyo Glass Kikai (TGK)",null,null],"l72":["SANSYO",null,null],"l73":["AS ONE",null,null],"l74":["WHEATON",null,null],"l76":["Cole Parmer",null,null],"l77":["AS ONE",null,null],"l78":["DWK Life Sciences",null,null],"l80":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l81":["Cole Parmer",null,null],"l82":["AS ONE",null,null],"l83":["AS ONE",null,null],"l84":["BRAND",null,null],"l85":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l88":["AS ONE",null,null],"l89":["AS ONE",null,null],"l90":["AS ONE",null,null],"l91":["Galfindo",null,null],"l92":["Cole Parmer",null,null],"l93":["AS ONE",null,null],"l94":["Benchmark Scientific",null,null],"l95":["AS ONE",null,null],"l96":["Velp",null,null],"l97":["AS ONE",null,null],"l98":["AS ONE",null,null],"l99":["Thermo Scientific",null,null],"l100":["BRAND",null,null],"l101":["BM Equipment",null,null],"l102":["AS ONE",null,null],"l103":["monotaro",null,null],"l104":["Hanna Instruments",null,null],"l106":["PUDAK SCIENTIFIC",null,null],"l107":["Sanplatec",null,null],"l108":["AS ONE",null,null],"l109":["AS ONE",null,null],"l110":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l111":["PCE Instruments",null,null],"l112":["B-ONE",null,null],"l114":["UNITED",null,null],"l117":["BRAND",null,null],"l118":["LABEXACT",null,null],"l119":["PYREX",null,null],"l120":["CONSUSS",null,null],"l121":["AS ONE",null,null],"l122":["MTC BIO",null,null],"l123":["AS ONE",null,null],"l124":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l125":["AS ONE",null,null],"l126":["AS ONE",null,null],"l127":["Tokyo Glass Kikai (TGK)",null,null],"l128":["AS ONE",null,null],"l129":["OneMed",null,null],"l130":["BioBase",null,null],"l131":["AS ONE",null,null],"l132":["AS ONE",null,null],"l133":["Non Brand",null,null],"l134":["Carton Optical Industries",null,null],"l135":["Flon Industry",null,null],"l136":["SEKISUI",null,null],"l137":["AS ONE",null,null],"l138":["AS ONE",null,null],"l139":["Nippon Paper Crecia",null,null],"l140":["Carton Optical Industries",null,null],"l141":["Master Flex",null,null],"l142":["RS PRO",null,null],"l143":["KENIS",null,null],"l144":["AS ONE",null,null],"l145":["Benchmark Scientific",null,null],"l146":["AS ONE",null,null],"l147":["KENIS",null,null],"l148":["Burkle",null,null],"l149":["Climbing",null,null],"l150":["Four e's Scientific",null,null],"l151":["PYREX",null,null],"l152":["Simport",null,null],"l153":["Labtech",null,null],"l155":["ADVANTEC",null,null],"l156":["AS ONE",null,null],"l157":["AXYGEN SCIENTIFIC",null,null],"l158":["AS ONE",null,null],"l159":["Tokyo Glass Kikai (TGK)",null,null],"l160":["AS ONE",null,null],"l161":["SANSYO",null,null],"l162":["Cole Parmer",null,null],"l163":["DURAN",null,null],"l164":["AS ONE",null,null],"l165":["OAKTON",null,null],"l167":["Sanplatec",null,null],"l168":["AS ONE",null,null],"l169":["ADVANTEC",null,null],"l170":["DLAB",null,null],"l172":["Master Flex",null,null],"l173":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l174":["SHIGEMI",null,null],"l175":["BOROSIL",null,null],"l176":["NALGENE",null,null],"l177":["DLAB",null,null],"l178":["BEL-ART",null,null],"l179":["AS ONE",null,null],"l180":["Burkle",null,null],"l181":["Cole Parmer",null,null],"l182":["Cole Parmer",null,null],"l183":["OMM",null,null],"l185":["Kartell",null,null],"l186":["CORNING",null,null],"l187":["KENIS",null,null],"l188":["Merck Millipore",null,null],"l189":["Carton Optical Industries",null,null],"l190":["KENIS",null,null],"l191":["AS ONE",null,null],"l192":["Cole Parmer",null,null],"l193":["AS ONE",null,null],"l194":["Labtech",null,null],"l195":["AS ONE",null,null],"l196":["AS ONE",null,null],"l197":["AS ONE",null,null],"l198":["Labtare",null,null],"l199":["Cole Parmer",null,null],"l200":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l201":["BOROSIL",null,null],"l202":["AS ONE",null,null],"l203":["AS ONE",null,null],"l204":["AS ONE",null,null],"l205":["KIRIYAMA Glass",null,null],"l206":["Merck Millipore",null,null],"l207":["NIKKO",null,null],"l208":["AS ONE",null,null],"l209":["Sigma-Aldrich",null,null],"l210":["Master Flex",null,null],"l211":["Sampling Systems",null,null],"l212":["AS ONE",null,null],"l213":["KOKUYO",null,null],"l214":["Cole Parmer",null,null],"l215":["KIRIYAMA Glass",null,null],"l216":["AS ONE",null,null],"l217":["DLAB",null,null],"l218":["AS ONE",null,null],"l219":["Heathrow Scientific",null,null],"l220":["Cole Parmer",null,null],"l221":["Sampling Systems",null,null],"l222":["ESCO",null,null],"l223":["Nippon Paper Crecia",null,null],"l225":["AS ONE",null,null],"l226":["Euromex",null,null],"l227":["Master Flex",null,null],"l228":["Synthware",null,null],"l229":["Ika Laboratories",null,null],"l230":["AS ONE",null,null],"l231":["CITOTEST",null,null],"l232":["AS ONE",null,null],"l233":["Master Flex",null,null],"l234":["DLAB",null,null],"l235":["I.L.K. (IKEDA LENS INDUSTRIAL)",null,null],"l236":["AS ONE",null,null],"l237":["KENIS",null,null],"l238":["Julabo",null,null],"l239":["CORNING",null,null],"l240":["AS ONE",null,null],"l241":["AS ONE",null,null],"l242":["AS ONE",null,null],"l243":["MSA",null,null],"l244":["Master Flex",null,null],"l245":["PYREX",null,null],"l246":["N-BIOTEK",null,null],"l248":["AS ONE",null,null],"l249":["BIO-BIK",null,null],"l250":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l251":["AS ONE",null,null],"l252":["Simport",null,null],"l253":["Cole Parmer",null,null],"l255":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l256":["BRAND",null,null],"l257":["Cole Parmer",null,null],"l258":["AS ONE",null,null],"l259":["Fluoroware",null,null],"l260":["AS ONE",null,null],"l261":["AS ONE",null,null],"l262":["AS ONE",null,null],"l263":["OHAUS",null,null],"l264":["Cole Parmer",null,null],"l265":["Paul Marienfeld",null,null],"l266":["NARIKA",null,null],"l267":["AS ONE",null,null],"l268":["Labinco",null,null],"l269":["Musashi Engineering",null,null],"l270":["Cole Parmer",null,null],"l271":["WHEATON",null,null],"l272":["Tokyo Glass Kikai (TGK)",null,null],"l273":["Microlit",null,null],"l274":["AS ONE",null,null],"l275":["Kokugo",null,null],"l276":["AS ONE",null,null],"l277":["AS ONE",null,null],"l278":["AS ONE",null,null],"l279":["BEL-ART",null,null],"l280":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l281":["Sampling Systems",null,null],"l282":["AS ONE",null,null],"l283":["Edumedia",null,null],"l284":["GENIE",null,null],"l285":["Hanna Instruments",null,null],"l286":["AS ONE",null,null],"l287":["Kotohira",null,null],"l288":["CC Mark (Nikkato)",null,null],"l289":["YAMATO SCIENTIFIC",null,null],"l290":["ESCO",null,null],"l291":["BEL-ART",null,null],"l292":["Socorex",null,null],"l293":["ISIS",null,null],"l294":["GLOBE SCIENTIFIC",null,null],"l295":["NALGENE",null,null],"l296":["PUDAK SCIENTIFIC",null,null],"l297":["WHEATON",null,null],"l298":["Cole Parmer",null,null],"l299":["Simport",null,null],"l301":["SARTORIUS",null,null],"l302":["Synthware",null,null],"l304":["AS ONE",null,null],"l305":["Cole Parmer",null,null],"l306":["AS ONE",null,null],"l307":["Cole Parmer",null,null],"l308":["BOROSIL",null,null],"l309":["AS ONE",null,null],"l310":["AS ONE",null,null],"l311":["KIMBLE",null,null],"l313":["Cole Parmer",null,null],"l314":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l315":["AS ONE",null,null],"l316":["Burkle",null,null],"l317":["Tokyo Glass Kikai (TGK)",null,null],"l318":["AS ONE",null,null],"l320":["SANSYO",null,null],"l321":["OHAUS",null,null],"l322":["AS ONE",null,null],"l323":["ERECTA",null,null],"l324":["DLAB",null,null],"l325":["Master Flex",null,null],"l326":["SIBATA",null,null],"l327":["Burkle",null,null],"l328":["CORNING",null,null],"l329":["Miyamoto Riken Industry",null,null],"l330":["Sanplatec",null,null],"l331":["Benchmark Scientific",null,null],"l332":["AS ONE",null,null],"l333":["AS ONE",null,null],"l335":["Glas-Col",null,null],"l336":["AS ONE",null,null],"l337":["KENIS",null,null],"l338":["KENIS",null,null],"l339":["DLAB",null,null],"l340":["BOROSIL",null,null],"l341":["BioBase",null,null],"l342":["TRUSCO",null,null],"l343":["AS ONE",null,null],"l344":["bitstrong",null,null],"l345":["Tokyo Glass Kikai (TGK)",null,null],"l346":["Non Brand",null,null],"l347":["VITLAB",null,null],"l348":["Synthware",null,null],"l349":["AS ONE",null,null],"l350":["Kartell",null,null],"l351":["IWAKI (AGC Technoglass)",null,null],"l352":["Merck Millipore",null,null],"l353":["SANSYO",null,null],"l354":["GLOBE SCIENTIFIC",null,null],"l355":["KENIS",null,null],"l356":["SP SCIENCEWARE",null,null],"l357":["AS ONE",null,null],"l358":["KENIS",null,null],"l359":["Tokyo Glass Kikai (TGK)",null,null],"l360":["Cole Parmer",null,null],"l361":["Kartell",null,null],"l362":["ISOLAB",null,null],"l363":["AS ONE",null,null],"l364":["Tokyo Glass Kikai (TGK)",null,null],"l365":["Merck Millipore",null,null],"l366":["AS ONE",null,null],"l367":["OHAUS",null,null],"l368":["AS ONE",null,null],"l369":["bitstrong",null,null],"l370":["Merck Millipore",null,null],"l371":["VITLAB",null,null],"l372":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l373":["Cole Parmer",null,null],"l374":["AS ONE",null,null],"l375":["Mettler Toledo",null,null],"l376":["Eppendorf",null,null],"l377":["IWAKI (AGC Technoglass)",null,null],"l378":["Cosmo Speed",null,null],"l380":["AS ONE",null,null],"l381":["NARIKA",null,null],"l382":["Benchmark Scientific",null,null],"l383":["Buchi",null,null],"l384":["CORNING",null,null],"l385":["CORNING",null,null],"l386":["AS ONE",null,null],"l387":["Thermo Fisher Scientific",null,null],"l388":["Kokugo",null,null],"l389":["Glassco",null,null],"l390":["Tokyo Glass Kikai (TGK)",null,null],"l391":["DURAN",null,null],"l392":["YAMATO SCIENTIFIC",null,null],"l393":["Cole Parmer",null,null],"l394":["Simport",null,null],"l395":["Musashi Engineering",null,null],"l396":["OMM",null,null],"l397":["Merck Millipore",null,null],"l398":["GILSON",null,null],"l399":["Ika Laboratories",null,null],"l400":["CORNING",null,null],"l401":["Fluoroware",null,null],"l402":["Four e's Scientific",null,null],"l403":["AS ONE",null,null],"l404":["AS ONE",null,null],"l405":["AS ONE",null,null],"l406":["Cole Parmer",null,null],"l407":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l408":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l409":["DLAB",null,null],"l410":["Simport",null,null],"l411":["Maruemu",null,null],"l412":["Tokyo Glass Kikai (TGK)",null,null],"l413":["BEL-ART",null,null],"l414":["AS ONE",null,null],"l415":["LAB SAFETY SUPPLY",null,null],"l416":["AS ONE",null,null],"l417":["AS ONE",null,null],"l418":["KENIS",null,null],"l419":["AS ONE",null,null],"l420":["Thermo Fisher Scientific",null,null],"l421":["CC Mark (Nikkato)",null,null],"l422":["PUDAK SCIENTIFIC",null,null],"l423":["AS ONE",null,null],"l424":["Master Flex",null,null],"l425":["Toho",null,null],"l426":["Cole Parmer",null,null],"l427":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l428":["AS ONE",null,null],"l429":["AS ONE",null,null],"l430":["AS ONE",null,null],"l431":["Quickfit",null,null],"l433":["Miyamoto Riken Industry",null,null],"l434":["AS ONE",null,null],"l435":["AS ONE",null,null],"l436":["Non Brand",null,null],"l438":["KENIS",null,null],"l439":["SKC Instrument",null,null],"l441":["CONSUSS",null,null],"l442":["Tokyo Glass Kikai (TGK)",null,null],"l443":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l444":["OMM",null,null],"l445":["Yashima Optical",null,null],"l446":["SKC Instrument",null,null],"l447":["Dispolab",null,null],"l448":["SANSYO",null,null],"l449":["SANSYO",null,null],"l450":["Merck Millipore",null,null],"l451":["YSI",null,null],"l452":["SANSYO",null,null],"l453":["SP SCIENCEWARE",null,null],"l454":["AS ONE",null,null],"l455":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l456":["witeg",null,null],"l458":["DURAN",null,null],"l459":["AS ONE",null,null],"l460":["AS ONE",null,null],"l461":["Hamilton",null,null],"l462":["AS ONE",null,null],"l463":["VITLAB",null,null],"l464":["BOROSIL",null,null],"l465":["BOROSIL",null,null],"l466":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l467":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l468":["AS ONE",null,null],"l469":["TRUSCO",null,null],"l470":["YAMATO SCIENTIFIC",null,null],"l471":["OHAUS",null,null],"l472":["BIO-BIK",null,null],"l473":["Cole Parmer",null,null],"l474":["Kartell",null,null],"l475":["YAMATO SCIENTIFIC",null,null],"l476":["AS ONE",null,null],"l477":["Hanna Instruments",null,null],"l478":["AS ONE",null,null],"l479":["SANSYO",null,null],"l480":["TRUSCO",null,null],"l481":["AS ONE",null,null],"l482":["Kokugo",null,null],"l483":["AS ONE",null,null],"l484":["Benchmark Scientific",null,null],"l485":["CORNING",null,null],"l486":["YAMATO SCIENTIFIC",null,null],"l487":["Cole Parmer",null,null],"l488":["TAIKA",null,null],"l489":["AS ONE",null,null],"l490":["AS ONE",null,null],"l494":["AS ONE",null,null],"l495":["KENIS",null,null],"l496":["AS ONE",null,null],"l497":["SARTORIUS",null,null],"l498":["Cole Parmer",null,null],"l499":["Hanna Instruments",null,null],"l500":["Burkle",null,null],"l501":["AS ONE",null,null],"l502":["Sigma-Aldrich",null,null],"l503":["Cole Parmer",null,null],"l504":["KRISBOW",null,null],"l505":["AS ONE",null,null],"l506":["Yamato",null,null],"l507":["OLYMPUS",null,null],"l508":["Merck Millipore",null,null],"l509":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l510":["PUDAK SCIENTIFIC",null,null],"l511":["Interscience",null,null],"l513":["SKC Instrument",null,null],"l514":["Nihon Freezer",null,null],"l515":["Philips",null,null],"l516":["AS ONE",null,null],"l517":["Tokyo Glass Kikai (TGK)",null,null],"l518":["AS ONE",null,null],"l519":["Kartell",null,null],"l520":["Sanplatec",null,null],"l521":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l522":["AS ONE",null,null],"l523":["AS ONE",null,null],"l524":["TRUSCO",null,null],"l525":["Merck Millipore",null,null],"l526":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l527":["Eppendorf",null,null],"l528":["DLAB",null,null],"l529":["Tokyo Glass Kikai (TGK)",null,null],"l530":["IWAKI (AGC Technoglass)",null,null],"l531":["Cole Parmer",null,null],"l532":["Thermo Fisher Scientific",null,null],"l533":["ISIS",null,null],"l534":["Tokyo Glass Kikai (TGK)",null,null],"l535":["Master Flex",null,null],"l536":["SIWARE",null,null],"l537":["SARTORIUS",null,null],"l538":["Mettler Toledo",null,null],"l539":["Sigma-Aldrich",null,null],"l541":["Bio Craft",null,null],"l542":["AS ONE",null,null],"l543":["Synthware",null,null],"l544":["KENIS",null,null],"l545":["Sato VAC",null,null],"l546":["BRAND",null,null],"l547":["Merck Millipore",null,null],"l548":["Merck Millipore",null,null],"l549":["VITLAB",null,null],"l550":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l551":["KENIS",null,null],"l552":["Tokyo Glass Kikai (TGK)",null,null],"l553":["AS ONE",null,null],"l554":["KRISBOW",null,null],"l555":["AS ONE",null,null],"l556":["AS ONE",null,null],"l557":["AS ONE",null,null],"l558":["BEL-ART",null,null],"l559":["AXYGEN SCIENTIFIC",null,null],"l560":["BOROSIL",null,null],"l561":["AS ONE",null,null],"l562":["SANSYO",null,null],"l563":["AS ONE",null,null],"l564":["AS ONE",null,null],"l565":["AS ONE",null,null],"l566":["AS ONE",null,null],"l567":["AS ONE",null,null],"l568":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l569":["Celltreat",null,null],"l570":["Musashi Engineering",null,null],"l571":["AS ONE",null,null],"l572":["AS ONE",null,null],"l573":["CC Mark (Nikkato)",null,null],"l574":["AS ONE",null,null],"l575":["SANSYO",null,null],"l576":["Gratech",null,null],"l577":["Tokyo Glass Kikai (TGK)",null,null],"l578":["SANSYO",null,null],"l579":["SP SCIENCEWARE",null,null],"l580":["DLAB",null,null],"l581":["SANSYO",null,null],"l582":["ANMO",null,null],"l583":["Sanplatec",null,null],"l584":["AS ONE",null,null],"l585":["Leona",null,null],"l586":["AS ONE",null,null],"l587":["Socorex",null,null],"l588":["Ika Laboratories",null,null],"l589":["AS ONE",null,null],"l591":["AS ONE",null,null],"l592":["BRAND",null,null],"l593":["AS ONE",null,null],"l594":["Tokyo Glass Kikai (TGK)",null,null],"l595":["AS ONE",null,null],"l596":["Thermo Fisher Scientific",null,null],"l597":["AS ONE",null,null],"l598":["AS ONE",null,null],"l601":["AS ONE",null,null],"l602":["BOQU",null,null],"l603":["AS ONE",null,null],"l605":["BEL ENGINEERING",null,null],"l606":["AS ONE",null,null],"l607":["Hikari",null,null],"l608":["AS ONE",null,null],"l609":["Dino-Lite",null,null],"l610":["AS ONE",null,null],"l611":["AS ONE",null,null],"l612":["AS ONE",null,null],"l613":["AS ONE",null,null],"l615":["Hanna Instruments",null,null],"l616":["AS ONE",null,null],"l617":["Proface",null,null],"l618":["Labinco",null,null],"l619":["SANSYO",null,null],"l620":["SANSYO",null,null],"l621":["Cole Parmer",null,null],"l622":["KENIS",null,null],"l623":["Merck Millipore",null,null],"l624":["Cole Parmer",null,null],"l625":["Ika Laboratories",null,null],"l626":["PerkinElmer",null,null],"l628":["Visionmed",null,null],"l630":["AS ONE",null,null],"l631":["Merck Millipore",null,null],"l632":["KENIS",null,null],"l633":["Sanplatec",null,null],"l634":["Cosmo Speed",null,null],"l636":["Sakae",null,null],"l638":["ROMER",null,null],"l639":["Cole Parmer",null,null],"l640":["Merck (Merck Millipore)",null,null],"l641":["SANSYO",null,null],"l642":["AS ONE",null,null],"l643":["AS ONE",null,null],"l644":["Benchmark Scientific",null,null],"l645":["AS ONE",null,null],"l646":["DLAB",null,null],"l647":["Sigma-Aldrich",null,null],"l648":["Tokyo Glass Kikai (TGK)",null,null],"l649":["AS ONE",null,null],"l650":["Merck Millipore",null,null],"l651":["AS ONE",null,null],"l652":["Cole Parmer",null,null],"l654":["ANMO",null,null],"l655":["CC Mark (Nikkato)",null,null],"l656":["Cole Parmer",null,null],"l657":["AS ONE",null,null],"l658":["Cole Parmer",null,null],"l659":["AS ONE",null,null],"l660":["Thermo Fisher Scientific",null,null],"l661":["Hanna Instruments",null,null],"l662":["B-ONE",null,null],"l664":["BEL-ART",null,null],"l666":["DLAB",null,null],"l667":["AS ONE",null,null],"l668":["Burkle",null,null],"l669":["ESCO",null,null],"l670":["Hanna Instruments",null,null],"l671":["Non Brand",null,null],"l672":["Non Brand",null,null],"l673":["AS ONE",null,null],"l674":["AS ONE",null,null],"l676":["Sanplatec",null,null],"l677":["FAVORIT",null,null],"l678":["ASTRO PRODUCTS",null,null],"l679":["SANSYO",null,null],"l680":["Tokyo Glass Kikai (TGK)",null,null],"l683":["Cole Parmer",null,null],"l684":["SANSYO",null,null],"l685":["ELTRA",null,null],"l686":["Ito Manufacturing (Syringe)",null,null],"l687":["AS ONE",null,null],"l688":["AS ONE",null,null],"l689":["Hellma",null,null],"l690":["PUDAK SCIENTIFIC",null,null],"l691":["Thermo Fisher Scientific",null,null],"l693":["ESCO",null,null],"l694":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l695":["AS ONE",null,null],"l696":["KENIS",null,null],"l697":["CONSUSS",null,null],"l698":["AS ONE",null,null],"l700":["SANSYO",null,null],"l702":["Sigma-Aldrich",null,null],"l703":["AS ONE",null,null],"l704":["HI-LAND MP",null,null],"l705":["Merck Millipore",null,null],"l706":["SANSYO",null,null],"l707":["ROMER",null,null],"l708":["Quickfit",null,null],"l709":["AS ONE",null,null],"l710":["Sigma-Aldrich",null,null],"l711":["AS ONE",null,null],"l712":["AS ONE",null,null],"l713":["AS ONE",null,null],"l714":["Scienceware",null,null],"l715":["Drummond Scientific Company",null,null],"l716":["TRUSCO",null,null],"l717":["Galfindo",null,null],"l718":["BRAND",null,null],"l719":["AS ONE",null,null],"l720":["Tokyo Glass Kikai (TGK)",null,null],"l721":["Hanna Instruments",null,null],"l722":["Synthware",null,null],"l723":["Eppendorf",null,null],"l724":["Cole Parmer",null,null],"l725":["Tokyo Glass Kikai (TGK)",null,null],"l726":["AS ONE",null,null],"l727":["Simport",null,null],"l728":["BriskHeat",null,null],"l729":["PUDAK SCIENTIFIC",null,null],"l730":["Merck Millipore",null,null],"l732":["SANSYO",null,null],"l733":["AS ONE",null,null],"l734":["AS ONE",null,null],"l735":["Cole Parmer",null,null],"l736":["AS ONE",null,null],"l737":["AS ONE",null,null],"l738":["Tokyo Glass Kikai (TGK)",null,null],"l739":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l740":["AS ONE",null,null],"l741":["Cosmo Speed",null,null],"l742":["DURAN",null,null],"l743":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l744":["Tokyo Glass Kikai (TGK)",null,null],"l745":["AS ONE",null,null],"l746":["Tokyo Glass Kikai (TGK)",null,null],"l747":["Hanna Instruments",null,null],"l749":["AS ONE",null,null],"l751":["WHEATON",null,null],"l752":["AS ONE",null,null],"l753":["ANDO KEIKI SEISAKUSHO",null,null],"l754":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l755":["KENIS",null,null],"l757":["ABL",null,null],"l759":["VWR",null,null],"l760":["Benchmark Scientific",null,null],"l761":["AS ONE",null,null],"l762":["AS ONE",null,null],"l763":["Horiba",null,null],"l764":["KENIS",null,null],"l765":["AS ONE",null,null],"l766":["Climbing",null,null],"l767":["BM Equipment",null,null],"l768":["Cosmo Speed",null,null],"l769":["TERAOKA",null,null],"l770":["Cosmo Speed",null,null],"l771":["DYNALON",null,null],"l772":["Cosmo Speed",null,null],"l773":["AS ONE",null,null],"l774":["BM Equipment",null,null],"l775":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l776":["Merck Millipore",null,null],"l777":["ADVANTECH",null,null],"l778":["Hanna Instruments",null,null],"l779":["AS ONE",null,null],"l780":["NARIKA",null,null],"l781":["Hanna Instruments",null,null],"l782":["SANSYO",null,null],"l783":["AS ONE",null,null],"l784":["BM Equipment",null,null],"l785":["B-ONE",null,null],"l786":["Master Flex",null,null],"l787":["Buchi",null,null],"l788":["Merck Millipore",null,null],"l789":["BM Equipment",null,null],"l790":["KENIS",null,null],"l791":["AS ONE",null,null],"l792":["Cole Parmer",null,null],"l793":["JUSTRITE",null,null],"l794":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l795":["BIOSAN",null,null],"l796":["KIRIYAMA Glass",null,null],"l797":["Ika Laboratories",null,null],"l798":["Jenway",null,null],"l799":["CC Mark (Nikkato)",null,null],"l800":["Koken",null,null],"l801":["OHAUS",null,null],"l802":["AMS",null,null],"l804":["Hanna Instruments",null,null],"l805":["KENIS",null,null],"l808":["Flon Industry",null,null],"l809":["ADVANTECH",null,null],"l810":["Tokuyama",null,null],"l811":["Masterflex",null,null],"l813":["AS ONE",null,null],"l814":["ARAM",null,null],"l815":["ERECTA",null,null],"l816":["AS ONE",null,null],"l817":["AS ONE",null,null],"l818":["AS ONE",null,null],"l819":["Cole Parmer",null,null],"l820":["SANSYO",null,null],"l821":["Tokyo Glass Kikai (TGK)",null,null],"l822":["AS ONE",null,null],"l823":["AS ONE",null,null],"l824":["AS ONE",null,null],"l825":["AS ONE",null,null],"l826":["OHAUS",null,null],"l827":["AS ONE",null,null],"l828":["BRAND",null,null],"l829":["AS ONE",null,null],"l830":["AS ONE",null,null],"l831":["AS ONE",null,null],"l832":["AS ONE",null,null],"l833":["Merck Millipore",null,null],"l834":["ANMO",null,null],"l836":["Sanplatec",null,null],"l838":["AS ONE",null,null],"l839":["DLAB",null,null],"l840":["Masterflex",null,null],"l841":["Philips",null,null],"l842":["ELTRA",null,null],"l843":["OHAUS",null,null],"l845":["Burkle",null,null],"l846":["Cole Parmer",null,null],"l847":["YAMATO SCIENTIFIC",null,null],"l848":["KENIS",null,null],"l849":["Burkle",null,null],"l850":["AS ONE",null,null],"l852":["AS ONE",null,null],"l853":["AS ONE",null,null],"l855":["AS ONE",null,null],"l856":["Cole Parmer",null,null],"l857":["Kartell",null,null],"l858":["Asecos",null,null],"l859":["BOQU",null,null],"l860":["Buchi",null,null],"l861":["AS ONE",null,null],"l862":["COLE-PARMER",null,null],"l863":["DURAN",null,null],"l864":["Cosmo Speed",null,null],"l865":["CC Mark (Nikkato)",null,null],"l866":["AS ONE",null,null],"l868":["Yato",null,null],"l869":["AS ONE",null,null],"l870":["BEL-ART",null,null],"l871":["NUNC",null,null],"l872":["AS ONE",null,null],"l873":["HI-LAND MP",null,null],"l874":["KUSATSU",null,null],"l875":["Kartell",null,null],"l876":["AS ONE",null,null],"l877":["BP Jerigen",null,null],"l878":["Cole Parmer",null,null],"l879":["3M",null,null],"l880":["Excel Scientific",null,null],"l881":["Tokyo Glass Kikai (TGK)",null,null],"l882":["AS ONE",null,null],"l884":["NARIKA",null,null],"l885":["AS ONE",null,null],"l886":["Hirasawa",null,null],"l887":["Socorex",null,null],"l889":["SP SCIENCEWARE",null,null],"l890":["Tokyo Glass Kikai (TGK)",null,null],"l892":["NARIKA",null,null],"l893":["AS ONE",null,null],"l894":["AS ONE",null,null],"l896":["AS ONE",null,null],"l897":["AS ONE",null,null],"l899":["Merck Millipore",null,null],"l900":["MONOVATE (formerly Nitto Metal Industry)",null,null],"l901":["Cole Parmer",null,null],"l902":["AS ONE",null,null],"l903":["Tokyo Glass Kikai (TGK)",null,null],"l904":["Cole Parmer",null,null],"l905":["Merck (Merck Millipore)",null,null],"l906":["Grace Bio-Labs",null,null],"l907":["IWAKI",null,null],"l908":["AS ONE",null,null],"l909":["Tokyo Glass Kikai (TGK)",null,null],"l910":["NAVIS",null,null],"l911":["Celltreat",null,null],"l912":["AS ONE",null,null],"l913":["BioBase",null,null],"l914":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l915":["Anritsu",null,null],"l916":["N-BIOTEK",null,null],"l917":["Asecos",null,null],"l918":["Duraline",null,null],"l919":["AS ONE",null,null],"l920":["Cosmo Speed",null,null],"l921":["Tokyo Glass Kikai (TGK)",null,null],"l922":["KIRIYAMA Glass",null,null],"l923":["AS ONE",null,null],"l925":["Tokyo Glass Kikai (TGK)",null,null],"l926":["GILSON",null,null],"l927":["Merck Millipore",null,null],"l928":["BioBase",null,null],"l929":["MTC BIO",null,null],"l930":["TOYO LINT FREE",null,null],"l931":["monotaro",null,null],"l932":["NALGENE",null,null],"l933":["AS ONE",null,null],"l934":["SANSYO",null,null],"l936":["Merck Millipore",null,null],"l937":["Non Brand",null,null],"l938":["SANSYO",null,null],"l939":["AS ONE",null,null],"l940":["AS ONE",null,null],"l941":["japan micro",null,null],"l942":["AS ONE",null,null],"l944":["Merck Millipore",null,null],"l945":["JOAN LAB",null,null],"l946":["ebro",null,null],"l947":["KENIS",null,null],"l948":["Cole Parmer",null,null],"l949":["SANSYO",null,null],"l950":["Sigma-Aldrich",null,null],"l951":["AS ONE",null,null],"l952":["AS ONE",null,null],"l953":["Ika Laboratories",null,null],"l954":["AS ONE",null,null],"l955":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l956":["Non Brand",null,null],"l957":["Trend Sign",null,null],"l958":["NICHIRYO",null,null],"l959":["Merck Millipore",null,null],"l960":["Cole Parmer",null,null],"l961":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l962":["Gratech",null,null],"l964":["KENIS",null,null],"l965":["Tokyo Glass Kikai (TGK)",null,null],"l966":["SANSYO",null,null],"l967":["COLE-PARMER",null,null],"l968":["AS ONE",null,null],"l969":["KENIS",null,null],"l970":["Azbil (Yamatake)",null,null],"l971":["AS ONE",null,null],"l972":["BIORAD",null,null],"l973":["PRIO",null,null],"l974":["AS ONE",null,null],"l975":["KENIS",null,null],"l976":["AS ONE",null,null],"l977":["Synthware",null,null],"l978":["KENIS",null,null],"l979":["Fluoroware",null,null],"l980":["AS ONE",null,null],"l981":["AS ONE",null,null],"l983":["AS ONE",null,null],"l984":["Cole Parmer",null,null],"l985":["Tokyo Glass Kikai (TGK)",null,null],"l986":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l987":["AS ONE",null,null],"l988":["Thermo Scientific",null,null],"l989":["ASPURE",null,null],"l990":["Azbil (Yamatake)",null,null],"l991":["Tokyo Glass Kikai (TGK)",null,null],"l992":["AS ONE",null,null],"l993":["AS ONE",null,null],"l995":["Eppendorf",null,null],"l996":["Nakabayashi",null,null],"l997":["AS ONE",null,null],"l998":["BM Equipment",null,null],"l999":["global science",null,null],"l1000":["AS ONE",null,null],"l1005":["PYREX",null,null],"l1006":["Celltreat",null,null],"l1007":["Tokyo Glass Kikai (TGK)",null,null],"l1008":["ARAM",null,null],"l1011":["SANSYO",null,null],"l1012":["BOROSIL",null,null],"l1013":["KENIS",null,null],"l1014":["Tokyo Glass Kikai (TGK)",null,null],"l1015":["AS ONE",null,null],"l1016":["AS ONE",null,null],"l1017":["LAB SAFETY SUPPLY",null,null],"l1018":["Cole Parmer",null,null],"l1021":["Usbeck",null,null],"l1022":["Maruemu",null,null],"l1023":["SANSYO",null,null],"l1024":["Edumedia",null,null],"l1025":["Tokyo Glass Kikai (TGK)",null,null],"l1026":["Kokugo",null,null],"l1027":["LLG Labware",null,null],"l1028":["ASLAB",null,null],"l1029":["BRAND",null,null],"l1030":["Cole Parmer",null,null],"l1031":["ADVANTEC",null,null],"l1032":["Cole Parmer",null,null],"l1033":["NIKKO",null,null],"l1034":["ASLAB",null,null],"l1036":["KIRIYAMA Glass",null,null],"l1037":["Non Brand",null,null],"l1039":["Tokyo Glass Kikai (TGK)",null,null],"l1040":["PYREX",null,null],"l1041":["Kartell",null,null],"l1042":["TOKYO SCREEN",null,null],"l1045":["AS ONE",null,null],"l1046":["Julabo",null,null],"l1047":["SP SCIENCEWARE",null,null],"l1048":["DLAB",null,null],"l1049":["Non Brand",null,null],"l1050":["ESCO",null,null],"l1051":["Artec [School teaching materials and educational toys]",null,null],"l1052":["AS ONE",null,null],"l1053":["Tokyo Glass Kikai (TGK)",null,null],"l1054":["AS ONE",null,null],"l1055":["BRAND",null,null],"l1056":["AS ONE",null,null],"l1057":["AS ONE",null,null],"l1058":["BEL-ART",null,null],"l1059":["ASPURE (AS ONE)",null,null],"l1060":["BOROSIL",null,null],"l1061":["Cole Parmer",null,null],"l1062":["DURAN",null,null],"l1063":["AS ONE",null,null],"l1064":["AS ONE",null,null],"l1065":["Hanna Instruments",null,null],"l1067":["Merck Millipore",null,null],"l1069":["AS ONE",null,null],"l1071":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1072":["AS ONE",null,null],"l1074":["DYNALON",null,null],"l1075":["AS ONE",null,null],"l1076":["ISOLAB",null,null],"l1077":["Burkle",null,null],"l1078":["BOROSIL",null,null],"l1079":["AS ONE",null,null],"l1080":["BRAND",null,null],"l1081":["AS ONE",null,null],"l1082":["NARIKA",null,null],"l1083":["Merck (Merck Millipore)",null,null],"l1085":["DURAN",null,null],"l1093":["Burkle",null,null],"l1094":["CORNING",null,null],"l1095":["Interscience",null,null],"l1096":["SIWARE",null,null],"l1097":["Scienceware",null,null],"l1098":["COLE-PARMER",null,null],"l1099":["AS ONE",null,null],"l1100":["ANDO KEIKI SEISAKUSHO",null,null],"l1101":["AS ONE",null,null],"l1108":["BRAND",null,null],"l1109":["DURAN",null,null],"l1110":["Scienceware",null,null],"l1111":["HALDENWANGER",null,null],"l1112":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1113":["Sigma-Aldrich",null,null],"l1115":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1116":["SANSYO",null,null],"l1118":["Interscience",null,null],"l1120":["Hanna Instruments",null,null],"l1123":["Thermo Fisher Scientific",null,null],"l1124":["Cole Parmer",null,null],"l1125":["DYNALON",null,null],"l1126":["TriForest",null,null],"l1127":["KIMBLE",null,null],"l1128":["SANSYO",null,null],"l1129":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1130":["Cole Parmer",null,null],"l1131":["Cosmo Speed",null,null],"l1132":["AS ONE",null,null],"l1134":["AS ONE",null,null],"l1135":["Hanna Instruments",null,null],"l1136":["KENIS",null,null],"l1137":["AS ONE",null,null],"l1138":["AS ONE",null,null],"l1139":["AS ONE",null,null],"l1140":["Cole Parmer",null,null],"l1141":["AS ONE",null,null],"l1142":["ESCO",null,null],"l1143":["HUMBOLDT",null,null],"l1145":["KENIS",null,null],"l1149":["BRAND",null,null],"l1150":["Cole Parmer",null,null],"l1151":["Interscience",null,null],"l1152":["Yato",null,null],"l1153":["Julabo",null,null],"l1154":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1155":["AS ONE",null,null],"l1156":["AS ONE",null,null],"l1157":["AS ONE",null,null],"l1158":["AS ONE",null,null],"l1159":["AS ONE",null,null],"l1160":["AS ONE",null,null],"l1161":["Cole Parmer",null,null],"l1162":["BRAND",null,null],"l1163":["Gratech",null,null],"l1164":["BRAND",null,null],"l1165":["AXYGEN SCIENTIFIC",null,null],"l1166":["Cole Parmer",null,null],"l1167":["AS ONE",null,null],"l1168":["Cole Parmer",null,null],"l1169":["Cole Parmer",null,null],"l1170":["Drummond Scientific Company",null,null],"l1171":["Glassco",null,null],"l1172":["IWAKI",null,null],"l1173":["Synthware",null,null],"l1174":["Whatman",null,null],"l1175":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1176":["DURAN",null,null],"l1177":["OSAKA CHEMICAL",null,null],"l1178":["AS ONE",null,null],"l1179":["Non Brand",null,null],"l1180":["AS ONE",null,null],"l1181":["Tokyo Glass Kikai (TGK)",null,null],"l1182":["AS ONE",null,null],"l1183":["AS ONE",null,null],"l1184":["BRAND",null,null],"l1185":["WHEATON",null,null],"l1186":["KENIS",null,null],"l1187":["ERECTA",null,null],"l1188":["AS ONE",null,null],"l1189":["NALGENE",null,null],"l1190":["BEL-ART",null,null],"l1191":["Cole Parmer",null,null],"l1192":["Velp",null,null],"l1193":["AS ONE",null,null],"l1194":["Bohlender",null,null],"l1195":["SANSYO",null,null],"l1196":["Kartell",null,null],"l1197":["NALGENE",null,null],"l1198":["CC Mark (Nikkato)",null,null],"l1199":["Burkle",null,null],"l1200":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1201":["Store Express",null,null],"l1202":["AS ONE",null,null],"l1203":["PYREX",null,null],"l1204":["AS ONE",null,null],"l1205":["Tokyo Glass Kikai (TGK)",null,null],"l1206":["AS ONE",null,null],"l1207":["Celltreat",null,null],"l1208":["AS ONE",null,null],"l1209":["AS ONE",null,null],"l1210":["CORNING",null,null],"l1211":["BRAND",null,null],"l1212":["AS ONE",null,null],"l1213":["AS ONE",null,null],"l1214":["AS ONE",null,null],"l1215":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1217":["Tokyo Glass Kikai (TGK)",null,null],"l1218":["Tokyo Glass Kikai (TGK)",null,null],"l1219":["YAMATO SCIENTIFIC",null,null],"l1220":["AS ONE",null,null],"l1221":["BRAND",null,null],"l1224":["Bohlender",null,null],"l1226":["BOROSIL",null,null],"l1227":["AS ONE",null,null],"l1228":["AS ONE",null,null],"l1229":["AS ONE",null,null],"l1230":["AS ONE",null,null],"l1231":["Allsheng",null,null],"l1232":["AS ONE",null,null],"l1234":["Synthware",null,null],"l1235":["KIRIYAMA Glass",null,null],"l1236":["AS ONE",null,null],"l1237":["VWR",null,null],"l1238":["CORNING",null,null],"l1240":["YAMATO SCIENTIFIC",null,null],"l1241":["Tokyo Glass Kikai (TGK)",null,null],"l1242":["Kartell",null,null],"l1243":["IWAKI (AGC Technoglass)",null,null],"l1244":["AS ONE",null,null],"l1245":["Tokyo Glass Kikai (TGK)",null,null],"l1247":["AS ONE",null,null],"l1248":["Cole Parmer",null,null],"l1249":["DYNALON",null,null],"l1250":["Hettich",null,null],"l1251":["AS ONE",null,null],"l1253":["Master Flex",null,null],"l1254":["BEL-ART",null,null],"l1256":["Cole Parmer",null,null],"l1257":["BRAND",null,null],"l1258":["Hirasawa",null,null],"l1259":["Batavialab",null,null],"l1260":["Gratech",null,null],"l1261":["AS ONE",null,null],"l1263":["Simport",null,null],"l1265":["Global Water",null,null],"l1266":["Store Express",null,null],"l1267":["ADVANTEC",null,null],"l1268":["global science",null,null],"l1269":["Non Brand",null,null],"l1270":["CORNING",null,null],"l1271":["Cole Parmer",null,null],"l1272":["AS ONE",null,null],"l1273":["IWAKI (AGC Technoglass)",null,null],"l1274":["Cole Parmer",null,null],"l1275":["Schuett-Biotec",null,null],"l1276":["N-BIOTEK",null,null],"l1277":["Musashi Engineering",null,null],"l1278":["AS ONE",null,null],"l1279":["Kartell",null,null],"l1280":["BOROSIL",null,null],"l1281":["AS ONE",null,null],"l1282":["AS ONE",null,null],"l1283":["AS ONE",null,null],"l1284":["AS ONE",null,null],"l1285":["AS ONE",null,null],"l1286":["AS ONE",null,null],"l1287":["AS ONE",null,null],"l1289":["Robust",null,null],"l1290":["FAVORIT",null,null],"l1291":["Cole Parmer",null,null],"l1292":["Maskot",null,null],"l1293":["AS ONE",null,null],"l1294":["BM Equipment",null,null],"l1295":["Master Flex",null,null],"l1296":["KOIZUMI SEIMA",null,null],"l1297":["SANSYO",null,null],"l1298":["Global Water",null,null],"l1299":["Hanna Instruments",null,null],"l1300":["Horiba",null,null],"l1302":["AMS",null,null],"l1305":["Tokyo Glass Kikai (TGK)",null,null],"l1307":["ARTEC",null,null],"l1308":["Flon Industry",null,null],"l1309":["Cole Parmer",null,null],"l1310":["Flon Industry",null,null],"l1311":["MERCK",null,null],"l1312":["Thermo Scientific",null,null],"l1313":["Burkle",null,null],"l1314":["Ika Laboratories",null,null],"l1315":["IWAKI (AGC Technoglass)",null,null],"l1316":["Cole Parmer",null,null],"l1317":["AMS",null,null],"l1318":["FAVORIT",null,null],"l1319":["Horiba",null,null],"l1320":["Socorex",null,null],"l1321":["DELTA PURO",null,null],"l1322":["Benchmark Scientific",null,null],"l1323":["Tokyo Glass Kikai (TGK)",null,null],"l1324":["Eppendorf",null,null],"l1325":["Hanna Instruments",null,null],"l1326":["NALGENE",null,null],"l1327":["BRADY",null,null],"l1328":["Cole Parmer",null,null],"l1329":["ESCO",null,null],"l1330":["Hanna Instruments",null,null],"l1331":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1332":["DELTA PURO",null,null],"l1333":["Sakae",null,null],"l1334":["AS ONE",null,null],"l1335":["Cole Parmer",null,null],"l1336":["AS ONE",null,null],"l1337":["Cole Parmer",null,null],"l1339":["AS ONE",null,null],"l1340":["PUDAK SCIENTIFIC",null,null],"l1341":["Hanna Instruments",null,null],"l1342":["Cole Parmer",null,null],"l1345":["AS ONE",null,null],"l1346":["AS ONE",null,null],"l1347":["Nitta",null,null],"l1348":["CORNING",null,null],"l1349":["AS ONE",null,null],"l1350":["AS ONE",null,null],"l1351":["AS ONE",null,null],"l1352":["Thermo Fisher Scientific",null,null],"l1353":["Batavialab",null,null],"l1354":["Cole Parmer",null,null],"l1356":["AS ONE",null,null],"l1357":["Cole Parmer",null,null],"l1358":["CORNING",null,null],"l1359":["AS ONE",null,null],"l1360":["AS ONE",null,null],"l1361":["AS ONE",null,null],"l1362":["AS ONE",null,null],"l1363":["Tokyo Glass Kikai (TGK)",null,null],"l1364":["Merck Millipore",null,null],"l1365":["KENIS",null,null],"l1366":["Bohlender",null,null],"l1367":["EXCELTA",null,null],"l1368":["AS ONE",null,null],"l1369":["Cole Parmer",null,null],"l1370":["AS ONE",null,null],"l1371":["Hanna Instruments",null,null],"l1372":["AS ONE",null,null],"l1373":["AS ONE",null,null],"l1374":["Maskot",null,null],"l1375":["AS ONE",null,null],"l1376":["AS ONE",null,null],"l1377":["Whatman",null,null],"l1379":["SANSYO",null,null],"l1382":["OneMed",null,null],"l1383":["DELTA PURO",null,null],"l1384":["Ika Laboratories",null,null],"l1385":["Ika Laboratories",null,null],"l1386":["Ika Laboratories",null,null],"l1387":["AS ONE",null,null],"l1389":["CORNING",null,null],"l1390":["Synthware",null,null],"l1391":["Tokyo Glass Kikai (TGK)",null,null],"l1393":["KENIS",null,null],"l1394":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1395":["AS ONE",null,null],"l1396":["SANSYO",null,null],"l1397":["AS ONE",null,null],"l1398":["Climbing",null,null],"l1399":["Proface",null,null],"l1400":["TPP",null,null],"l1401":["Micronic Europe",null,null],"l1403":["DURAN",null,null],"l1404":["AS ONE",null,null],"l1405":["AS ONE",null,null],"l1406":["Koeki",null,null],"l1407":["ADVANTEC",null,null],"l1408":["YAMATO SCIENTIFIC",null,null],"l1409":["AS ONE",null,null],"l1410":["BRAND",null,null],"l1411":["KOKUYO",null,null],"l1412":["Miyamoto Riken Industry",null,null],"l1413":["AS ONE",null,null],"l1414":["AS ONE",null,null],"l1416":["AS ONE",null,null],"l1417":["Sanplatec",null,null],"l1418":["YAMATO SCIENTIFIC",null,null],"l1419":["AS ONE",null,null],"l1420":["AS ONE",null,null],"l1421":["Ika Laboratories",null,null],"l1422":["Simport",null,null],"l1423":["YAMATO SCIENTIFIC",null,null],"l1424":["Hanna Instruments",null,null],"l1425":["DLAB",null,null],"l1426":["Allsheng",null,null],"l1427":["AS ONE",null,null],"l1428":["TOMY SEIKO",null,null],"l1429":["Cole Parmer",null,null],"l1430":["SANSYO",null,null],"l1432":["BRAND",null,null],"l1433":["Bio Craft",null,null],"l1434":["Merck Millipore",null,null],"l1435":["AS ONE",null,null],"l1436":["Kartell",null,null],"l1437":["AS ONE",null,null],"l1438":["Cole Parmer",null,null],"l1439":["BOQU",null,null],"l1440":["AS ONE",null,null],"l1441":["AS ONE",null,null],"l1442":["Velp",null,null],"l1443":["Master Flex",null,null],"l1444":["DLAB",null,null],"l1445":["KENIS",null,null],"l1446":["Ika Laboratories",null,null],"l1447":["Maskot",null,null],"l1448":["BEL ENGINEERING",null,null],"l1450":["Tokyo Glass Kikai (TGK)",null,null],"l1451":["Nippon Paper Crecia",null,null],"l1452":["BIOSAN",null,null],"l1453":["AS ONE",null,null],"l1454":["COLE-PARMER",null,null],"l1455":["Yato",null,null],"l1456":["CORNING",null,null],"l1457":["Hanna Instruments",null,null],"l1458":["Ika Laboratories",null,null],"l1459":["Hanna Instruments",null,null],"l1460":["NICHIRYO",null,null],"l1461":["SP SCIENCEWARE",null,null],"l1462":["Thermo Scientific",null,null],"l1463":["AS ONE",null,null],"l1464":["SPL Life Sciences",null,null],"l1465":["SMC",null,null],"l1466":["AS ONE",null,null],"l1467":["ASAHI KASEI",null,null],"l1468":["AS ONE",null,null],"l1469":["AS ONE",null,null],"l1470":["Yato",null,null],"l1471":["Eppendorf",null,null],"l1472":["Merck Millipore",null,null],"l1473":["AS ONE",null,null],"l1474":["Eppendorf",null,null],"l1475":["Non Brand",null,null],"l1476":["Eppendorf",null,null],"l1477":["Tokyo Glass Kikai (TGK)",null,null],"l1478":["Merck (Merck Millipore)",null,null],"l1479":["KENIS",null,null],"l1480":["KENIS",null,null],"l1481":["LLG Labware",null,null],"l1482":["Interscience",null,null],"l1483":["AS ONE",null,null],"l1484":["Hanna Instruments",null,null],"l1485":["Ika Laboratories",null,null],"l1486":["Merck Millipore",null,null],"l1487":["Merck Millipore",null,null],"l1488":["AS ONE",null,null],"l1489":["AS ONE",null,null],"l1490":["Grace Bio-Labs",null,null],"l1491":["AS ONE",null,null],"l1492":["Ika Laboratories",null,null],"l1493":["ADVANTEC",null,null],"l1494":["AS ONE",null,null],"l1495":["Cole Parmer",null,null],"l1496":["AS ONE",null,null],"l1497":["CC Mark (Nikkato)",null,null],"l1499":["Thermo Fisher Scientific",null,null],"l1500":["AS ONE",null,null],"l1501":["BEL-ART",null,null],"l1502":["Cole Parmer",null,null],"l1503":["AS ONE",null,null],"l1504":["NUNC",null,null],"l1505":["AS ONE",null,null],"l1506":["S.G.E",null,null],"l1507":["Sakae",null,null],"l1508":["AS ONE",null,null],"l1509":["Ika Laboratories",null,null],"l1510":["TexWipe",null,null],"l1511":["Cole Parmer",null,null],"l1512":["DESCO",null,null],"l1513":["Tokyo Glass Kikai (TGK)",null,null],"l1514":["Cole Parmer",null,null],"l1515":["AS ONE",null,null],"l1517":["BM Equipment",null,null],"l1518":["BioBase",null,null],"l1519":["Heathrow Scientific",null,null],"l1520":["CITOTEST",null,null],"l1521":["Buchi",null,null],"l1522":["Benchmark Scientific",null,null],"l1523":["AS ONE",null,null],"l1524":["Sigma-Aldrich",null,null],"l1525":["Sanplatec",null,null],"l1526":["Trend Sign",null,null],"l1527":["AS ONE",null,null],"l1528":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1529":["Hanna Instruments",null,null],"l1530":["Thermo Fisher Scientific",null,null],"l1531":["Benchmark Scientific",null,null],"l1532":["KENIS",null,null],"l1533":["AXYGEN SCIENTIFIC",null,null],"l1534":["Thermo Fisher Scientific",null,null],"l1535":["AS ONE",null,null],"l1536":["Cole Parmer",null,null],"l1537":["Biologix",null,null],"l1538":["AS ONE",null,null],"l1539":["Mizuho Kasei",null,null],"l1540":["SANSYO",null,null],"l1541":["IWAKI (AGC Technoglass)",null,null],"l1542":["KENIS",null,null],"l1543":["AS ONE",null,null],"l1544":["AS ONE",null,null],"l1545":["VITLAB",null,null],"l1546":["Thermo Fisher Scientific",null,null],"l1547":["Labnet",null,null],"l1548":["NAVIS",null,null],"l1549":["TERAOKA",null,null],"l1550":["Leona",null,null],"l1551":["IWAKI",null,null],"l1552":["DYNALON",null,null],"l1553":["ESCO",null,null],"l1554":["HERMLE",null,null],"l1555":["Sigma-Aldrich",null,null],"l1556":["Ika Laboratories",null,null],"l1557":["AS ONE",null,null],"l1558":["Master Flex",null,null],"l1559":["DLAB",null,null],"l1560":["Interscience",null,null],"l1561":["AS ONE",null,null],"l1562":["ARTEC",null,null],"l1563":["Burkle",null,null],"l1564":["Merck Millipore",null,null],"l1565":["AS ONE",null,null],"l1566":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1567":["Benchmark Scientific",null,null],"l1568":["Cole Parmer",null,null],"l1569":["AS ONE",null,null],"l1570":["KENIS",null,null],"l1571":["Perkin Elmer",null,null],"l1572":["AS ONE",null,null],"l1573":["SANSYO",null,null],"l1574":["Musashi Engineering",null,null],"l1575":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1576":["IWAKI (AGC Technoglass)",null,null],"l1577":["Excel Scientific",null,null],"l1578":["ROMER",null,null],"l1579":["GILSON",null,null],"l1580":["Sakae",null,null],"l1581":["bitstrong",null,null],"l1582":["global science",null,null],"l1584":["Sakae",null,null],"l1585":["DESCO",null,null],"l1586":["Cole Parmer",null,null],"l1587":["SANSYO",null,null],"l1588":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1589":["Merck Millipore",null,null],"l1590":["BRAND",null,null],"l1591":["ISOLAB",null,null],"l1592":["BRAND",null,null],"l1593":["Musashi Engineering",null,null],"l1594":["Anton Paar",null,null],"l1595":["Burkle",null,null],"l1596":["HERMLE",null,null],"l1597":["GILSON",null,null],"l1598":["KENIS",null,null],"l1599":["AS ONE",null,null],"l1600":["AS ONE",null,null],"l1601":["AS ONE",null,null],"l1602":["CORNING",null,null],"l1603":["Cosmo Speed",null,null],"l1604":["AS ONE",null,null],"l1605":["BEL-ART",null,null],"l1606":["Hanna Instruments",null,null],"l1607":["Benchmark Scientific",null,null],"l1609":["BOROSIL",null,null],"l1610":["AS ONE",null,null],"l1611":["Tokyo Glass Kikai (TGK)",null,null],"l1612":["NARIKA",null,null],"l1613":["Trend Sign",null,null],"l1614":["Thermo Fisher Scientific",null,null],"l1615":["Hanna Instruments",null,null],"l1616":["Cosmo Speed",null,null],"l1617":["AS ONE",null,null],"l1618":["Cole Parmer",null,null],"l1619":["Tokyo Glass Kikai (TGK)",null,null],"l1620":["Musashi Engineering",null,null],"l1621":["Julabo",null,null],"l1622":["AS ONE",null,null],"l1623":["EnvIronmental Technology",null,null],"l1624":["BEL ENGINEERING",null,null],"l1625":["Thermo Scientific",null,null],"l1626":["KENIS",null,null],"l1627":["Cole Parmer",null,null],"l1629":["Simport",null,null],"l1630":["KENIS",null,null],"l1631":["Nitto Kinzoku Kogyo",null,null],"l1632":["Cole Parmer",null,null],"l1633":["IWAKI",null,null],"l1634":["Dispolab",null,null],"l1635":["AS ONE",null,null],"l1636":["Hamilton",null,null],"l1637":["IWAKI",null,null],"l1638":["AS ONE",null,null],"l1639":["AS ONE",null,null],"l1640":["AS ONE",null,null],"l1641":["Merck Millipore",null,null],"l1642":["MSA",null,null],"l1643":["KENIS",null,null],"l1644":["Nitta",null,null],"l1645":["HERMLE",null,null],"l1646":["AS ONE",null,null],"l1647":["CORNING",null,null],"l1648":["N-BIOTEK",null,null],"l1649":["DURAN",null,null],"l1651":["Toho",null,null],"l1653":["AS ONE",null,null],"l1654":["AS ONE",null,null],"l1655":["Master Flex",null,null],"l1657":["Merck Millipore",null,null],"l1658":["AS ONE",null,null],"l1659":["A-Gas Japan (formerly FUSO)",null,null],"l1660":["AS ONE",null,null],"l1661":["Miyamoto Riken Industry",null,null],"l1662":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1663":["Thermo Scientific",null,null],"l1664":["ISIS",null,null],"l1665":["BEL ENGINEERING",null,null],"l1666":["AS ONE",null,null],"l1667":["Merck Millipore",null,null],"l1668":["Labnet",null,null],"l1669":["BRAND",null,null],"l1670":["Hanna Instruments",null,null],"l1671":["Nissin Rika",null,null],"l1672":["Heathrow Scientific",null,null],"l1673":["BRAND",null,null],"l1674":["AS ONE",null,null],"l1675":["Cole Parmer",null,null],"l1676":["ROMER",null,null],"l1677":["AS ONE",null,null],"l1678":["Ito Manufacturing (Crusher)",null,null],"l1679":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1680":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1681":["global science",null,null],"l1682":["AS ONE",null,null],"l1683":["B-ONE",null,null],"l1684":["AS ONE",null,null],"l1685":["SMC",null,null],"l1686":["HERMLE",null,null],"l1687":["Cole Parmer",null,null],"l1688":["AS ONE",null,null],"l1689":["MONOVATE (formerly Nitto Metal Industry)",null,null],"l1690":["Ika Laboratories",null,null],"l1691":["COLE-PARMER",null,null],"l1692":["DURAN",null,null],"l1693":["Sefram",null,null],"l1694":["Heathrow Scientific",null,null],"l1695":["Cole Parmer",null,null],"l1696":["AS ONE",null,null],"l1697":["Ika Laboratories",null,null],"l1698":["Bio Craft",null,null],"l1699":["Ika Laboratories",null,null],"l1700":["Cole Parmer",null,null],"l1701":["BM Equipment",null,null],"l1702":["Cole Parmer",null,null],"l1703":["AS ONE",null,null],"l1705":["Master Flex",null,null],"l1706":["Ika Laboratories",null,null],"l1707":["AS ONE",null,null],"l1708":["KENIS",null,null],"l1709":["AS ONE",null,null],"l1710":["Velp",null,null],"l1711":["AS ONE",null,null],"l1712":["AS ONE",null,null],"l1713":["Mettler Toledo",null,null],"l1714":["Hanna Instruments",null,null],"l1715":["Eppendorf",null,null],"l1716":["Cole Parmer",null,null],"l1717":["Cole Parmer",null,null],"l1718":["TERAOKA",null,null],"l1720":["global science",null,null],"l1722":["Tokyo Glass Kikai (TGK)",null,null],"l1723":["VWR",null,null],"l1724":["AS ONE",null,null],"l1725":["Cole Parmer",null,null],"l1726":["TPP",null,null],"l1727":["BEL-ART",null,null],"l1728":["AS ONE",null,null],"l1729":["Store Express",null,null],"l1730":["Cole Parmer",null,null],"l1731":["AS ONE",null,null],"l1732":["GOLDWIN",null,null],"l1733":["AS ONE",null,null],"l1734":["ROMER",null,null],"l1735":["AS ONE",null,null],"l1736":["Sigma-Aldrich",null,null],"l1737":["AS ONE",null,null],"l1738":["Ika Laboratories",null,null],"l1739":["Hanna Instruments",null,null],"l1740":["SMC",null,null],"l1741":["AS ONE",null,null],"l1742":["Hanna Instruments",null,null],"l1743":["BM Equipment",null,null],"l1744":["Eppendorf",null,null],"l1745":["MERCK",null,null],"l1746":["AS ONE",null,null],"l1747":["Merck Millipore",null,null],"l1748":["Mettler Toledo",null,null],"l1749":["AS ONE",null,null],"l1750":["AS ONE",null,null],"l1752":["TRUSCO",null,null],"l1753":["Cole Parmer",null,null],"l1754":["KENIS",null,null],"l1755":["DLAB",null,null],"l1756":["BRAND",null,null],"l1757":["ROMER",null,null],"l1758":["AS ONE",null,null],"l1759":["Cole Parmer",null,null],"l1760":["AS ONE",null,null],"l1761":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1762":["SANSYO",null,null],"l1763":["S.G.E",null,null],"l1764":["IWAKI",null,null],"l1765":["AS ONE",null,null],"l1766":["KENIS",null,null],"l1767":["BOQU",null,null],"l1769":["BOROSIL",null,null],"l1770":["Cole Parmer",null,null],"l1771":["Cole Parmer",null,null],"l1772":["NARIKA",null,null],"l1773":["TRUSCO",null,null],"l1774":["NAVIS",null,null],"l1775":["AS ONE",null,null],"l1776":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1777":["Cole Parmer",null,null],"l1778":["S.G.E",null,null],"l1779":["Cosmo Speed",null,null],"l1780":["Miyamoto Riken Industry",null,null],"l1781":["Diversified Biotech",null,null],"l1782":["Master Flex",null,null],"l1783":["Perkin Elmer",null,null],"l1784":["Koken",null,null],"l1785":["AZUMA",null,null],"l1786":["Cole Parmer",null,null],"l1787":["BioBase",null,null],"l1788":["Cole Parmer",null,null],"l1789":["Proface",null,null],"l1790":["AZLON",null,null],"l1791":["ARAM",null,null],"l1792":["AS ONE",null,null],"l1793":["Buchi",null,null],"l1794":["Sigma-Aldrich",null,null],"l1795":["FAVORIT",null,null],"l1797":["AS ONE",null,null],"l1798":["AS ONE",null,null],"l1799":["AS ONE",null,null],"l1800":["Cosmo Speed",null,null],"l1801":["KENIS",null,null],"l1802":["AS ONE",null,null],"l1803":["Tokyo Glass Kikai (TGK)",null,null],"l1804":["Tokyo Glass Kikai (TGK)",null,null],"l1805":["Cole Parmer",null,null],"l1806":["Velp",null,null],"l1807":["Ika Laboratories",null,null],"l1808":["Cole Parmer",null,null],"l1809":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l1810":["Cole Parmer",null,null],"l1811":["Leona",null,null],"l1812":["VWR",null,null],"l1813":["AS ONE",null,null],"l1814":["Thermo Fisher Scientific",null,null],"l1815":["Heathrow Scientific",null,null],"l1816":["Burkle",null,null],"l1817":["Nissin Rika",null,null],"l1818":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1819":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1820":["Grace Bio-Labs",null,null],"l1821":["Global Water",null,null],"l1822":["Merck Millipore",null,null],"l1824":["AS ONE",null,null],"l1825":["AS ONE",null,null],"l1826":["Tokyo Glass Kikai (TGK)",null,null],"l1827":["Hanna Instruments",null,null],"l1828":["AS ONE",null,null],"l1829":["AS ONE",null,null],"l1830":["SANSYO",null,null],"l1831":["AND",null,null],"l1832":["Cole Parmer",null,null],"l1833":["Binder",null,null],"l1834":["AS ONE",null,null],"l1836":["AS ONE",null,null],"l1837":["Merck Millipore",null,null],"l1838":["Merck Millipore",null,null],"l1839":["Miyamoto Riken Industry",null,null],"l1840":["Tokyo Glass Kikai (TGK)",null,null],"l1842":["AS ONE",null,null],"l1843":["AS ONE",null,null],"l1844":["AS ONE",null,null],"l1845":["Merck (Merck Millipore)",null,null],"l1846":["AS ONE",null,null],"l1847":["NALGENE",null,null],"l1848":["PYREX",null,null],"l1849":["Asecos",null,null],"l1850":["Burkle",null,null],"l1851":["YAMATO SCIENTIFIC",null,null],"l1853":["ESCO",null,null],"l1854":["Sigma-Aldrich",null,null],"l1855":["KENIS",null,null],"l1856":["Master Flex",null,null],"l1857":["AS ONE",null,null],"l1858":["LaMotte",null,null],"l1859":["Sigma-Aldrich",null,null],"l1860":["AS ONE",null,null],"l1861":["Usbeck",null,null],"l1862":["AS ONE",null,null],"l1863":["Master Flex",null,null],"l1864":["NARIKA",null,null],"l1866":["BOROSIL",null,null],"l1867":["Thermo Fisher Scientific",null,null],"l1868":["Master Flex",null,null],"l1869":["NITTO",null,null],"l1870":["KENIS",null,null],"l1871":["RS PRO",null,null],"l1872":["AS ONE",null,null],"l1873":["Kartell",null,null],"l1874":["CORNING",null,null],"l1875":["Cole Parmer",null,null],"l1876":["SANSYO",null,null],"l1877":["AS ONE",null,null],"l1879":["NALGENE",null,null],"l1880":["AS ONE",null,null],"l1881":["Paul Marienfeld",null,null],"l1882":["Cosmo Speed",null,null],"l1883":["Merck Millipore",null,null],"l1884":["Merck Millipore",null,null],"l1885":["AS ONE",null,null],"l1886":["Cole Parmer",null,null],"l1887":["NIKKO",null,null],"l1888":["Cole Parmer",null,null],"l1889":["JEJ ASTAGE",null,null],"l1890":["AS ONE",null,null],"l1891":["Kartell",null,null],"l1892":["KENIS",null,null],"l1893":["Merck Millipore",null,null],"l1894":["Velp",null,null],"l1895":["Merck Millipore",null,null],"l1896":["Tokyo Glass Kikai (TGK)",null,null],"l1897":["Ika Laboratories",null,null],"l1898":["Buchi",null,null],"l1899":["AS ONE",null,null],"l1900":["BM Equipment",null,null],"l1901":["Eppendorf",null,null],"l1902":["GILSON",null,null],"l1903":["AS ONE",null,null],"l1904":["Yato",null,null],"l1905":["AS ONE",null,null],"l1906":["KENIS",null,null],"l1907":["ARAM",null,null],"l1908":["KENIS",null,null],"l1909":["Cosmo Speed",null,null],"l1910":["Flon Industry",null,null],"l1911":["AS ONE",null,null],"l1913":["SANSYO",null,null],"l1914":["Cole Parmer",null,null],"l1915":["AS ONE",null,null],"l1916":["Universal",null,null],"l1917":["Master Flex",null,null],"l1918":["Kotohira",null,null],"l1919":["AS ONE",null,null],"l1921":["ESCO",null,null],"l1923":["AS ONE",null,null],"l1924":["Non Brand",null,null],"l1925":["Thermo Scientific",null,null],"l1926":["AS ONE",null,null],"l1928":["AS ONE",null,null],"l1929":["Merck Millipore",null,null],"l1930":["AS ONE",null,null],"l1931":["AS ONE",null,null],"l1932":["LAB SAFETY SUPPLY",null,null],"l1933":["DLAB",null,null],"l1934":["OHAUS",null,null],"l1935":["Merck Millipore",null,null],"l1936":["Tokyo Glass Kikai (TGK)",null,null],"l1938":["OHAUS",null,null],"l1939":["Sato Keiryoki Mfg",null,null],"l1940":["NARIKA",null,null],"l1941":["AS ONE",null,null],"l1942":["AS ONE",null,null],"l1943":["SANSYO",null,null],"l1944":["SANSYO",null,null],"l1945":["Cole Parmer",null,null],"l1946":["AS ONE",null,null],"l1948":["AS ONE",null,null],"l1949":["Ika Laboratories",null,null],"l1950":["Cole Parmer",null,null],"l1951":["Merck Millipore",null,null],"l1952":["Stuart",null,null],"l1953":["AZLON",null,null],"l1954":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l1955":["Tokyo Glass Kikai (TGK)",null,null],"l1956":["Tokyo Glass Kikai (TGK)",null,null],"l1957":["Mitutoyo",null,null],"l1958":["Merck Millipore",null,null],"l1959":["Merck Millipore",null,null],"l1960":["Cosmo Speed",null,null],"l1961":["AS ONE",null,null],"l1962":["FAVORIT",null,null],"l1963":["Ika Laboratories",null,null],"l1964":["Musashi Engineering",null,null],"l1966":["AS ONE",null,null],"l1967":["Cole Parmer",null,null],"l1968":["Tokyo Glass Kikai (TGK)",null,null],"l1969":["SUGICO",null,null],"l1970":["Cole Parmer",null,null],"l1971":["WHEATON",null,null],"l1972":["Merck Millipore",null,null],"l1973":["AS ONE",null,null],"l1974":["Heathrow Scientific",null,null],"l1975":["ADVANTEC",null,null],"l1976":["AS ONE",null,null],"l1978":["ADVANTEC",null,null],"l1979":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l1981":["AS ONE",null,null],"l1982":["Thermo Scientific",null,null],"l1983":["Biologix",null,null],"l1984":["AS ONE",null,null],"l1985":["Koken",null,null],"l1986":["Master Flex",null,null],"l1987":["Thermo Scientific",null,null],"l1988":["HI-LAND MP",null,null],"l1989":["KENIS",null,null],"l1990":["AS ONE",null,null],"l1991":["AS ONE",null,null],"l1992":["Hamilton",null,null],"l1993":["OMM",null,null],"l1994":["Cosmo Speed",null,null],"l1995":["Sampling Systems",null,null],"l1997":["TRIO.BAS",null,null],"l1999":["AS ONE",null,null],"l2000":["AS ONE",null,null],"l2001":["AS ONE",null,null],"l2002":["JEJ ASTAGE",null,null],"l2003":["Cole Parmer",null,null],"l2004":["AS ONE",null,null],"l2005":["AS ONE",null,null],"l2006":["BOQU",null,null],"l2007":["Flon Industry",null,null],"l2008":["AS ONE",null,null],"l2009":["Simport",null,null],"l2010":["Eppendorf",null,null],"l2011":["AS ONE",null,null],"l2012":["CC Mark (Nikkato)",null,null],"l2014":["AS ONE",null,null],"l2015":["BM Equipment",null,null],"l2016":["AS ONE",null,null],"l2017":["Cole Parmer",null,null],"l2018":["I.L.C.",null,null],"l2019":["Cole Parmer",null,null],"l2020":["AS ONE",null,null],"l2021":["AS ONE",null,null],"l2022":["DLAB",null,null],"l2023":["Miyamoto Riken Industry",null,null],"l2025":["AS ONE",null,null],"l2026":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2027":["AS ONE",null,null],"l2028":["TRUSCO",null,null],"l2029":["AS ONE",null,null],"l2030":["AS ONE",null,null],"l2031":["Robust",null,null],"l2032":["AS ONE",null,null],"l2033":["Kowa Optronics",null,null],"l2035":["Global Water",null,null],"l2036":["PUDAK SCIENTIFIC",null,null],"l2037":["JUSTRITE",null,null],"l2038":["KENIS",null,null],"l2039":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2040":["AS ONE",null,null],"l2041":["Merck Millipore",null,null],"l2042":["AS ONE",null,null],"l2044":["KIRIYAMA Glass",null,null],"l2045":["AS ONE",null,null],"l2046":["ROMER",null,null],"l2047":["GEX",null,null],"l2048":["AS ONE",null,null],"l2049":["DURAN",null,null],"l2050":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2051":["AS ONE",null,null],"l2052":["BEL-ART",null,null],"l2053":["ADVANTEC",null,null],"l2054":["Grace Bio-Labs",null,null],"l2055":["Interscience",null,null],"l2056":["KENIS",null,null],"l2057":["AS ONE",null,null],"l2058":["NARIKA",null,null],"l2059":["Thermo Scientific",null,null],"l2060":["Heathrow Scientific",null,null],"l2061":["AS ONE",null,null],"l2062":["CC Mark (Nikkato)",null,null],"l2063":["SHIGEMI",null,null],"l2064":["Thermo Scientific",null,null],"l2065":["Cole Parmer",null,null],"l2066":["AS ONE",null,null],"l2067":["Cole Parmer",null,null],"l2068":["Tokyo Glass Kikai (TGK)",null,null],"l2069":["AS ONE",null,null],"l2070":["Kotohira",null,null],"l2071":["AS ONE",null,null],"l2072":["Tokyo Glass Kikai (TGK)",null,null],"l2073":["Carton",null,null],"l2074":["ISOLAB",null,null],"l2075":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2076":["Quickfit",null,null],"l2077":["MTC BIO",null,null],"l2078":["Master Flex",null,null],"l2080":["AS ONE",null,null],"l2081":["YAMATO SCIENTIFIC",null,null],"l2082":["ESCO",null,null],"l2083":["Merck Millipore",null,null],"l2084":["DURAN",null,null],"l2085":["AS ONE",null,null],"l2086":["Burkle",null,null],"l2087":["AS ONE",null,null],"l2088":["VITLAB",null,null],"l2089":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2090":["HOZAN",null,null],"l2091":["Sigma-Aldrich",null,null],"l2092":["AS ONE",null,null],"l2093":["Merck Millipore",null,null],"l2094":["CONSUSS",null,null],"l2095":["OHAUS",null,null],"l2096":["Tokyo Glass Kikai (TGK)",null,null],"l2097":["N-BIOTEK",null,null],"l2098":["AS ONE",null,null],"l2099":["Eppendorf",null,null],"l2100":["AS ONE",null,null],"l2101":["ULVAC",null,null],"l2102":["AXYGEN SCIENTIFIC",null,null],"l2103":["Whatman",null,null],"l2104":["AS ONE",null,null],"l2105":["Tokyo Glass Kikai (TGK)",null,null],"l2106":["Robust",null,null],"l2107":["Eschenbach",null,null],"l2108":["TOYO LINT FREE",null,null],"l2109":["Robust",null,null],"l2110":["AS ONE",null,null],"l2111":["AS ONE",null,null],"l2112":["Merck Millipore",null,null],"l2113":["BOROSIL",null,null],"l2114":["Merck (Merck Millipore)",null,null],"l2115":["Buchi",null,null],"l2116":["SANSYO",null,null],"l2117":["Merck Millipore",null,null],"l2118":["BOROSIL",null,null],"l2119":["ARTEC",null,null],"l2121":["Thermo Fisher Scientific",null,null],"l2122":["Cole Parmer",null,null],"l2123":["SEKIYA",null,null],"l2124":["YAMATO SCIENTIFIC",null,null],"l2125":["Thermo Fisher Scientific",null,null],"l2126":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2127":["Nissin Rika",null,null],"l2128":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2129":["AS ONE",null,null],"l2130":["VITLAB",null,null],"l2131":["GLOBE SCIENTIFIC",null,null],"l2132":["AS ONE",null,null],"l2133":["JEIO TECH",null,null],"l2134":["NARIKA",null,null],"l2135":["CORNING",null,null],"l2136":["CORNING",null,null],"l2137":["AS ONE",null,null],"l2138":["AS ONE",null,null],"l2139":["Mettler Toledo",null,null],"l2140":["Whatman",null,null],"l2141":["AS ONE",null,null],"l2142":["Yato",null,null],"l2143":["CORNING",null,null],"l2144":["Tokyo Glass Kikai (TGK)",null,null],"l2145":["WHEATON",null,null],"l2146":["BM Equipment",null,null],"l2147":["OHAUS",null,null],"l2148":["NORMAX",null,null],"l2149":["Hanna Instruments",null,null],"l2150":["ESCO",null,null],"l2151":["SANSYO",null,null],"l2152":["SANSYO",null,null],"l2153":["KENIS",null,null],"l2154":["Heathrow Scientific",null,null],"l2155":["AS ONE",null,null],"l2156":["Socorex",null,null],"l2157":["Scienceware",null,null],"l2158":["Tokyo Glass Kikai (TGK)",null,null],"l2159":["DURAN",null,null],"l2160":["Cole Parmer",null,null],"l2161":["Fluoroware",null,null],"l2162":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2163":["AS ONE",null,null],"l2164":["Koken",null,null],"l2165":["AS ONE",null,null],"l2166":["OHAUS",null,null],"l2167":["Cole Parmer",null,null],"l2168":["GENIE",null,null],"l2169":["AS ONE",null,null],"l2170":["KIRIYAMA Glass",null,null],"l2171":["Sanplatec",null,null],"l2172":["SARSTEDT",null,null],"l2173":["Extech",null,null],"l2174":["MERCK",null,null],"l2175":["HI-LAND MP",null,null],"l2176":["IWAKI (AGC Technoglass)",null,null],"l2177":["Sanplatec",null,null],"l2178":["AS ONE",null,null],"l2179":["Eppendorf",null,null],"l2180":["AS ONE",null,null],"l2181":["NORMAX",null,null],"l2182":["OHAUS",null,null],"l2183":["SANSYO",null,null],"l2184":["AS ONE",null,null],"l2185":["AS ONE",null,null],"l2188":["AS ONE",null,null],"l2189":["Perkin Elmer",null,null],"l2190":["ABL",null,null],"l2191":["Miyamoto Riken Industry",null,null],"l2192":["Universal",null,null],"l2193":["Ika Laboratories",null,null],"l2194":["Kartell",null,null],"l2195":["Flon Industry",null,null],"l2196":["AS ONE",null,null],"l2197":["AS ONE",null,null],"l2198":["AS ONE",null,null],"l2200":["Cole Parmer",null,null],"l2201":["ARTEC",null,null],"l2202":["AS ONE",null,null],"l2203":["Eppendorf",null,null],"l2204":["Hanna Instruments",null,null],"l2205":["KIRIYAMA Glass",null,null],"l2206":["Tokyo Glass Kikai (TGK)",null,null],"l2207":["AS ONE",null,null],"l2208":["Benchmark Scientific",null,null],"l2209":["SANSYO",null,null],"l2210":["AS ONE",null,null],"l2211":["Maruemu",null,null],"l2213":["ebro",null,null],"l2214":["Cole Parmer",null,null],"l2215":["Cole Parmer",null,null],"l2216":["Merck Millipore",null,null],"l2217":["Labtare",null,null],"l2219":["SIBATA",null,null],"l2220":["Buchi",null,null],"l2221":["OHAUS",null,null],"l2222":["Anton Paar",null,null],"l2223":["Kotohira",null,null],"l2224":["Horiba",null,null],"l2225":["AS ONE",null,null],"l2226":["Cole Parmer",null,null],"l2227":["Tokyo Glass Kikai (TGK)",null,null],"l2228":["SANSYO",null,null],"l2229":["Ika Laboratories",null,null],"l2230":["Cole Parmer",null,null],"l2231":["AS ONE",null,null],"l2232":["monotaro",null,null],"l2233":["WHEATON",null,null],"l2234":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2235":["Grant Instrument",null,null],"l2237":["Eppendorf",null,null],"l2238":["Merck Millipore",null,null],"l2239":["Hygiena",null,null],"l2240":["AS ONE",null,null],"l2241":["AS ONE",null,null],"l2242":["SANSYO",null,null],"l2243":["AS ONE",null,null],"l2244":["Merck Millipore",null,null],"l2245":["AZUMA",null,null],"l2246":["CORNING",null,null],"l2247":["AS ONE",null,null],"l2248":["Cole Parmer",null,null],"l2249":["AS ONE",null,null],"l2251":["DURAN",null,null],"l2252":["AS ONE",null,null],"l2254":["Merck Millipore",null,null],"l2255":["Tokyo Glass Kikai (TGK)",null,null],"l2256":["AS ONE",null,null],"l2257":["Tokyo Glass Kikai (TGK)",null,null],"l2258":["KENIS",null,null],"l2259":["YAMATO SCIENTIFIC",null,null],"l2260":["Celltreat",null,null],"l2261":["AS ONE",null,null],"l2262":["Cole Parmer",null,null],"l2263":["WHEATON",null,null],"l2264":["Climbing",null,null],"l2265":["Gratech",null,null],"l2266":["Tokyo Glass Kikai (TGK)",null,null],"l2267":["Cole Parmer",null,null],"l2269":["ERECTA",null,null],"l2270":["DLAB",null,null],"l2271":["ANMO",null,null],"l2272":["Eppendorf",null,null],"l2273":["Azbil (Yamatake)",null,null],"l2274":["Store Express",null,null],"l2276":["AS ONE",null,null],"l2277":["Tokyo Glass Kikai (TGK)",null,null],"l2278":["ADVANTEC",null,null],"l2279":["Merck Millipore",null,null],"l2280":["Ika Laboratories",null,null],"l2281":["GEX",null,null],"l2282":["Climbing",null,null],"l2283":["Tokyo Glass Kikai (TGK)",null,null],"l2284":["Ika Laboratories",null,null],"l2285":["JEJ ASTAGE",null,null],"l2286":["ESCO",null,null],"l2287":["AS ONE",null,null],"l2288":["AS ONE",null,null],"l2289":["AS ONE",null,null],"l2290":["ELGA",null,null],"l2291":["AS ONE",null,null],"l2292":["AS ONE",null,null],"l2293":["AS ONE",null,null],"l2294":["PYREX",null,null],"l2295":["AS ONE",null,null],"l2296":["ESCO",null,null],"l2297":["ASAHI KASEI",null,null],"l2298":["SHIGEMI",null,null],"l2299":["Keyestudio",null,null],"l2300":["Hanna Instruments",null,null],"l2301":["Tokyo Glass Kikai (TGK)",null,null],"l2302":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2303":["AS ONE",null,null],"l2304":["AS ONE",null,null],"l2305":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2306":["Master Flex",null,null],"l2307":["Sanplatec",null,null],"l2308":["Extech",null,null],"l2310":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2311":["Merck Millipore",null,null],"l2312":["AS ONE",null,null],"l2313":["MONOVATE (formerly Nitto Metal Industry)",null,null],"l2314":["Cole Parmer",null,null],"l2315":["Merck Millipore",null,null],"l2316":["SANSYO",null,null],"l2317":["Master Flex",null,null],"l2318":["AS ONE",null,null],"l2319":["SMC",null,null],"l2320":["Hanna Instruments",null,null],"l2321":["KENIS",null,null],"l2322":["SARTORIUS",null,null],"l2323":["KENIS",null,null],"l2324":["AS ONE",null,null],"l2325":["Synthware",null,null],"l2326":["AS ONE",null,null],"l2327":["Biologix",null,null],"l2328":["PRIO",null,null],"l2329":["Eppendorf",null,null],"l2330":["Micronic Europe",null,null],"l2331":["Universal",null,null],"l2332":["Cole Parmer",null,null],"l2333":["AS ONE",null,null],"l2334":["KENIS",null,null],"l2335":["SANSYO",null,null],"l2336":["Socorex",null,null],"l2337":["Merck Millipore",null,null],"l2338":["IWAKI (AGC Technoglass)",null,null],"l2339":["Hanna Instruments",null,null],"l2340":["Tokyo Glass Kikai (TGK)",null,null],"l2341":["DURAN",null,null],"l2342":["AS ONE",null,null],"l2344":["Yamato",null,null],"l2346":["AS ONE",null,null],"l2347":["Burkle",null,null],"l2348":["HARIO",null,null],"l2349":["Allsheng",null,null],"l2350":["Cole Parmer",null,null],"l2351":["BOROSIL",null,null],"l2352":["Hanna Instruments",null,null],"l2353":["AS ONE",null,null],"l2354":["Interscience",null,null],"l2355":["Cole Parmer",null,null],"l2356":["AS ONE",null,null],"l2357":["KNF",null,null],"l2358":["AS ONE",null,null],"l2359":["AS ONE",null,null],"l2360":["KOKUYO",null,null],"l2361":["Thermo Fisher Scientific",null,null],"l2362":["Merck Millipore",null,null],"l2364":["FAVORIT",null,null],"l2365":["BIOSAN",null,null],"l2366":["Musashi Engineering",null,null],"l2367":["Hanna Instruments",null,null],"l2368":["ISIS",null,null],"l2369":["KENIS",null,null],"l2370":["AS ONE",null,null],"l2371":["AS ONE",null,null],"l2372":["Robust",null,null],"l2373":["S.G.E",null,null],"l2374":["AS ONE",null,null],"l2376":["SunKeep (formerly SunYu Printing)",null,null],"l2377":["AS ONE",null,null],"l2378":["Dispolab",null,null],"l2379":["KOIZUMI SEIMA",null,null],"l2380":["AS ONE",null,null],"l2381":["AS ONE",null,null],"l2382":["KENIS",null,null],"l2383":["NICHIRYO",null,null],"l2384":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2385":["Rocker",null,null],"l2386":["KIRIYAMA Glass",null,null],"l2387":["NALGENE",null,null],"l2388":["Mitutoyo",null,null],"l2389":["BOLL",null,null],"l2390":["MONOVATE (formerly Nitto Metal Industry)",null,null],"l2391":["HOZAN",null,null],"l2392":["Flon Industry",null,null],"l2393":["NICHIRYO",null,null],"l2394":["Drawell",null,null],"l2395":["IWAKI",null,null],"l2396":["BOLL",null,null],"l2397":["Grace Bio-Labs",null,null],"l2398":["Merck Millipore",null,null],"l2399":["OHAUS",null,null],"l2400":["Sakae",null,null],"l2401":["GLOBE SCIENTIFIC",null,null],"l2402":["Eppendorf Research",null,null],"l2403":["SANSYO",null,null],"l2404":["Cole Parmer",null,null],"l2405":["ESCO",null,null],"l2406":["ESCO",null,null],"l2407":["AS ONE",null,null],"l2408":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2409":["SANSYO",null,null],"l2410":["Merck Millipore",null,null],"l2411":["Cole Parmer",null,null],"l2412":["Cosmo Speed",null,null],"l2413":["SANSYO",null,null],"l2414":["Velp",null,null],"l2415":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2416":["Merck Millipore",null,null],"l2417":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2418":["AS ONE",null,null],"l2419":["Tokyo Glass Kikai (TGK)",null,null],"l2420":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2421":["Hanna Instruments",null,null],"l2422":["AS ONE",null,null],"l2423":["Usbeck",null,null],"l2424":["SunKeep (formerly SunYu Printing)",null,null],"l2425":["AS ONE",null,null],"l2426":["DLAB",null,null],"l2427":["CC Mark (Nikkato)",null,null],"l2428":["Euromex",null,null],"l2429":["Koken",null,null],"l2431":["AS ONE",null,null],"l2432":["OHAUS",null,null],"l2434":["AS ONE",null,null],"l2435":["Cole Parmer",null,null],"l2436":["SANSYO",null,null],"l2437":["Ika Laboratories",null,null],"l2438":["BRAND",null,null],"l2439":["SANSYO",null,null],"l2440":["AS ONE",null,null],"l2441":["AS ONE",null,null],"l2442":["SEKISUI",null,null],"l2443":["AS ONE",null,null],"l2444":["LAB SAFETY SUPPLY",null,null],"l2445":["Cole Parmer",null,null],"l2446":["AS ONE",null,null],"l2447":["AS ONE",null,null],"l2448":["Cosmo Speed",null,null],"l2449":["Cosmo Speed",null,null],"l2450":["BIO-BIK",null,null],"l2451":["Cole Parmer",null,null],"l2452":["TRUSCO",null,null],"l2453":["OMM",null,null],"l2454":["AS ONE",null,null],"l2455":["Merck Millipore",null,null],"l2456":["Brand Scientific",null,null],"l2457":["NIKKO (Nikko Hansen)",null,null],"l2458":["ISIS",null,null],"l2459":["ANDO KEIKI SEISAKUSHO",null,null],"l2460":["Scienceware",null,null],"l2461":["AS ONE",null,null],"l2462":["AS ONE",null,null],"l2463":["AS ONE",null,null],"l2464":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2465":["Nakabayashi",null,null],"l2466":["ERECTA",null,null],"l2467":["AS ONE",null,null],"l2468":["Sigma-Aldrich",null,null],"l2469":["Benchmark Scientific",null,null],"l2470":["AS ONE",null,null],"l2471":["Cole Parmer",null,null],"l2472":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2473":["Cole Parmer",null,null],"l2474":["DLAB",null,null],"l2475":["AS ONE",null,null],"l2476":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2477":["AS ONE",null,null],"l2478":["Hanna Instruments",null,null],"l2479":["Merck Millipore",null,null],"l2480":["BOLA",null,null],"l2482":["Cole Parmer",null,null],"l2483":["SANSYO",null,null],"l2484":["Eppendorf",null,null],"l2485":["AS ONE",null,null],"l2486":["Cole Parmer",null,null],"l2489":["Thermo Fisher Scientific",null,null],"l2490":["Thermo Fisher Scientific",null,null],"l2491":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2492":["AS ONE",null,null],"l2493":["AS ONE",null,null],"l2494":["Myzox",null,null],"l2495":["BEL-ART",null,null],"l2496":["Rocker",null,null],"l2498":["Hanna Instruments",null,null],"l2499":["Cole Parmer",null,null],"l2500":["Burkle",null,null],"l2501":["Buchi",null,null],"l2502":["monotaro",null,null],"l2503":["Drawell",null,null],"l2504":["AS ONE",null,null],"l2505":["Horiba",null,null],"l2506":["Rocker",null,null],"l2507":["AS ONE",null,null],"l2508":["Merck Millipore",null,null],"l2509":["Merck Millipore",null,null],"l2510":["Tokyo Glass Kikai (TGK)",null,null],"l2511":["Hanna Instruments",null,null],"l2512":["Cole Parmer",null,null],"l2513":["AS ONE",null,null],"l2514":["CORNING",null,null],"l2515":["AS ONE",null,null],"l2516":["Nitta",null,null],"l2517":["PCE Instruments",null,null],"l2518":["Cole Parmer",null,null],"l2519":["AS ONE",null,null],"l2520":["Merck Millipore",null,null],"l2521":["AS ONE",null,null],"l2522":["AS ONE",null,null],"l2523":["Vacuubrand",null,null],"l2524":["AS ONE",null,null],"l2525":["AS ONE",null,null],"l2526":["SKC Instrument",null,null],"l2527":["Thermo Scientific",null,null],"l2528":["AS ONE",null,null],"l2530":["RS PRO",null,null],"l2531":["AS ONE",null,null],"l2532":["AS ONE",null,null],"l2533":["Hanna Instruments",null,null],"l2534":["AS ONE",null,null],"l2535":["DLAB",null,null],"l2536":["Cole Parmer",null,null],"l2537":["Myzox",null,null],"l2538":["Toho",null,null],"l2539":["Hanna Instruments",null,null],"l2540":["Interscience",null,null],"l2541":["AS ONE",null,null],"l2542":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2543":["KENIS",null,null],"l2544":["TRANS INSTRUMENTS",null,null],"l2545":["AS ONE",null,null],"l2546":["Velp",null,null],"l2547":["SEKISUI",null,null],"l2548":["AS ONE",null,null],"l2549":["MERCK",null,null],"l2550":["AS ONE",null,null],"l2551":["Bohlender",null,null],"l2552":["Leona",null,null],"l2553":["Tokyo Glass Kikai (TGK)",null,null],"l2554":["DURAN",null,null],"l2555":["KOIZUMI SEIMA",null,null],"l2556":["Master Flex",null,null],"l2558":["BM Equipment",null,null],"l2559":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2560":["AS ONE",null,null],"l2561":["AS ONE",null,null],"l2562":["ELTRA",null,null],"l2563":["WHEATON",null,null],"l2564":["ebro",null,null],"l2565":["Eschenbach",null,null],"l2566":["LABCONCO",null,null],"l2567":["Excel Scientific",null,null],"l2568":["SANSYO",null,null],"l2569":["Merck (Merck Millipore)",null,null],"l2570":["I.L.K. (IKEDA LENS INDUSTRIAL)",null,null],"l2571":["EMS",null,null],"l2572":["PENTAIR/EVERPURE",null,null],"l2573":["Thinky",null,null],"l2574":["AS ONE",null,null],"l2575":["B-ONE",null,null],"l2576":["DURAN",null,null],"l2578":["Cole Parmer",null,null],"l2579":["Tokyo Glass Kikai (TGK)",null,null],"l2580":["AS ONE",null,null],"l2581":["SANSYO",null,null],"l2582":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2583":["Cole Parmer",null,null],"l2584":["AS ONE",null,null],"l2585":["AS ONE",null,null],"l2586":["Kartell",null,null],"l2587":["Nissin Rika",null,null],"l2588":["Sigma-Aldrich",null,null],"l2589":["Cole Parmer",null,null],"l2590":["AS ONE",null,null],"l2591":["DLAB",null,null],"l2592":["CONSUSS",null,null],"l2593":["AS ONE",null,null],"l2594":["BriskHeat",null,null],"l2595":["global science",null,null],"l2596":["AS ONE",null,null],"l2597":["Hanna Instruments",null,null],"l2598":["KIRIYAMA Glass",null,null],"l2599":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2600":["SANSYO",null,null],"l2601":["AS ONE",null,null],"l2602":["YAMATO SCIENTIFIC",null,null],"l2603":["AS ONE",null,null],"l2604":["KIRIYAMA Glass",null,null],"l2605":["AS ONE",null,null],"l2606":["KIRIYAMA Glass",null,null],"l2607":["ESCO",null,null],"l2608":["Tokyo Glass Kikai (TGK)",null,null],"l2609":["BOQU",null,null],"l2610":["BEL-ART",null,null],"l2611":["AS ONE",null,null],"l2612":["AS ONE",null,null],"l2613":["AS ONE",null,null],"l2614":["AS ONE",null,null],"l2615":["Quickfit",null,null],"l2616":["NALGENE",null,null],"l2617":["Eppendorf",null,null],"l2618":["Sensorex",null,null],"l2619":["Hanna Instruments",null,null],"l2620":["SANSYO",null,null],"l2621":["BioBase",null,null],"l2622":["AS ONE",null,null],"l2623":["Cosmo Speed",null,null],"l2624":["NAVIS",null,null],"l2625":["Cole Parmer",null,null],"l2626":["KENIS",null,null],"l2627":["Whatman",null,null],"l2628":["AS ONE",null,null],"l2629":["MONOVATE (formerly Nitto Metal Industry)",null,null],"l2630":["AS ONE",null,null],"l2631":["AS ONE",null,null],"l2632":["Hirasawa",null,null],"l2633":["Merck Millipore",null,null],"l2634":["AS ONE",null,null],"l2635":["Hanna Instruments",null,null],"l2636":["ESCO",null,null],"l2638":["Tokyo Glass Kikai (TGK)",null,null],"l2639":["Hanna Instruments",null,null],"l2640":["AS ONE",null,null],"l2641":["Horiba",null,null],"l2642":["Hanna Instruments",null,null],"l2644":["AS ONE",null,null],"l2645":["AS ONE",null,null],"l2646":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2647":["Cole Parmer",null,null],"l2648":["AS ONE",null,null],"l2649":["Koken",null,null],"l2650":["YAMATO SCIENTIFIC",null,null],"l2651":["Peak Instrument",null,null],"l2652":["Cole Parmer",null,null],"l2653":["Synthware",null,null],"l2654":["Synthware",null,null],"l2655":["AS ONE",null,null],"l2656":["Cole Parmer",null,null],"l2657":["Ika Laboratories",null,null],"l2658":["PYREX",null,null],"l2659":["ANMO",null,null],"l2660":["monotaro",null,null],"l2661":["I.L.K. (IKEDA LENS INDUSTRIAL)",null,null],"l2662":["Musashi Engineering",null,null],"l2663":["Hanna Instruments",null,null],"l2664":["AS ONE",null,null],"l2665":["AS ONE",null,null],"l2666":["Cole Parmer",null,null],"l2667":["Sampling Systems",null,null],"l2668":["AS ONE",null,null],"l2669":["AS ONE",null,null],"l2670":["AS ONE",null,null],"l2671":["Sanplatec",null,null],"l2672":["Climbing",null,null],"l2673":["KNF",null,null],"l2674":["Sakae",null,null],"l2675":["Ika Laboratories",null,null],"l2676":["SCHOTT DURAN",null,null],"l2677":["Perkin Elmer",null,null],"l2678":["OHAUS",null,null],"l2679":["MONOVATE (formerly Nitto Metal Industry)",null,null],"l2680":["DURAN",null,null],"l2681":["AS ONE",null,null],"l2682":["Cole Parmer",null,null],"l2683":["Cole Parmer",null,null],"l2684":["USTM",null,null],"l2685":["AS ONE",null,null],"l2686":["NIKKO",null,null],"l2687":["DELTA PURO",null,null],"l2688":["AS ONE",null,null],"l2689":["ROMER",null,null],"l2690":["AS ONE",null,null],"l2691":["Burkle",null,null],"l2692":["Cole Parmer",null,null],"l2693":["AS ONE",null,null],"l2694":["Cosmo Speed",null,null],"l2695":["KENIS",null,null],"l2696":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l2697":["Cole Parmer",null,null],"l2698":["Tokyo Glass Kikai (TGK)",null,null],"l2699":["Tokyo Glass Kikai (TGK)",null,null],"l2700":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2701":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2702":["Heathrow Scientific",null,null],"l2703":["Tokyo Glass Kikai (TGK)",null,null],"l2704":["Mikropor",null,null],"l2705":["SANSYO",null,null],"l2706":["Keyestudio",null,null],"l2707":["AS ONE",null,null],"l2708":["TRUSCO",null,null],"l2709":["Sato VAC",null,null],"l2710":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2711":["Heathrow Scientific",null,null],"l2712":["Cosmo Speed",null,null],"l2713":["KENIS",null,null],"l2714":["Whatman",null,null],"l2715":["DURAN",null,null],"l2716":["Keyestudio",null,null],"l2717":["AS ONE",null,null],"l2719":["SANSYO",null,null],"l2720":["OHAUS",null,null],"l2721":["Merck Millipore",null,null],"l2722":["Merck Millipore",null,null],"l2723":["AS ONE",null,null],"l2724":["Interscience",null,null],"l2725":["Kartell",null,null],"l2726":["AS ONE",null,null],"l2727":["Merck Millipore",null,null],"l2728":["KENIS",null,null],"l2729":["PerkinElmer",null,null],"l2730":["Master Flex",null,null],"l2731":["OMM",null,null],"l2732":["AS ONE",null,null],"l2733":["Scienceware",null,null],"l2734":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2735":["HomeMaster",null,null],"l2736":["Hanna Instruments",null,null],"l2737":["Hanna Instruments",null,null],"l2738":["AS ONE",null,null],"l2739":["Cole Parmer",null,null],"l2740":["Tokyo Glass Kikai (TGK)",null,null],"l2741":["Merck Millipore",null,null],"l2742":["Universal",null,null],"l2743":["AS ONE",null,null],"l2744":["Sigma-Aldrich",null,null],"l2745":["Milwaukee Instrument",null,null],"l2746":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2747":["ULVAC",null,null],"l2748":["AS ONE",null,null],"l2749":["Hanna Instruments",null,null],"l2750":["Nakamura Mfg.",null,null],"l2751":["AS ONE",null,null],"l2752":["Eppendorf",null,null],"l2753":["Hanna Instruments",null,null],"l2754":["ERECTA",null,null],"l2755":["Youken Science",null,null],"l2756":["Universal",null,null],"l2757":["SANSYO",null,null],"l2758":["WHEATON",null,null],"l2759":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l2760":["Rocker",null,null],"l2761":["Ito Manufacturing (Crusher)",null,null],"l2762":["Merck Millipore",null,null],"l2763":["Interscience",null,null],"l2764":["JEJ ASTAGE",null,null],"l2765":["ERECTA",null,null],"l2766":["Universal",null,null],"l2767":["Eschenbach",null,null],"l2768":["BioBase",null,null],"l2769":["Cole Parmer",null,null],"l2770":["AS ONE",null,null],"l2771":["AS ONE",null,null],"l2772":["Eppendorf",null,null],"l2773":["Thermo Fisher Scientific",null,null],"l2774":["BOROSIL",null,null],"l2775":["KIRIYAMA Glass",null,null],"l2776":["Visionmed",null,null],"l2777":["Tokyo Glass Kikai (TGK)",null,null],"l2778":["MATRIX",null,null],"l2779":["KOIZUMI SEIMA",null,null],"l2780":["DURAN",null,null],"l2781":["Eppendorf",null,null],"l2782":["Merck Millipore",null,null],"l2783":["monotaro",null,null],"l2784":["Tokyo Glass Kikai (TGK)",null,null],"l2785":["Hanna Instruments",null,null],"l2786":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2787":["Nitto Kinzoku Kogyo",null,null],"l2788":["Cosmo Speed",null,null],"l2789":["Velp",null,null],"l2790":["Tokyo Glass Kikai (TGK)",null,null],"l2791":["Tokyo Glass Kikai (TGK)",null,null],"l2792":["SANKO",null,null],"l2793":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2794":["AS ONE",null,null],"l2795":["OHAUS",null,null],"l2796":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2797":["SANSYO",null,null],"l2798":["BRAND",null,null],"l2799":["KIRIYAMA Glass",null,null],"l2800":["nerbeplus",null,null],"l2802":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2803":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2804":["SANSYO",null,null],"l2805":["Merck Millipore",null,null],"l2806":["Sigma-Aldrich",null,null],"l2807":["Hanna Instruments",null,null],"l2808":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2809":["Whirl-Pak",null,null],"l2810":["Tokyo Glass Kikai (TGK)",null,null],"l2811":["Whirl-Pak",null,null],"l2812":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2813":["Cosmo Speed",null,null],"l2814":["OHAUS",null,null],"l2815":["KENIS",null,null],"l2816":["Tokyo Glass Kikai (TGK)",null,null],"l2817":["BRAND",null,null],"l2818":["KIRIYAMA Glass",null,null],"l2819":["KRISBOW",null,null],"l2820":["AS ONE",null,null],"l2821":["Micronic Europe",null,null],"l2822":["Kennedy",null,null],"l2823":["AS ONE",null,null],"l2824":["IWAKI (AGC Technoglass)",null,null],"l2825":["Ito Manufacturing (Crusher)",null,null],"l2827":["PerkinElmer",null,null],"l2828":["Mizuho Kasei",null,null],"l2829":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2830":["AS ONE",null,null],"l2831":["SANSYO",null,null],"l2832":["SARTORIUS",null,null],"l2833":["SARTORIUS",null,null],"l2834":["Merck Millipore",null,null],"l2835":["WHEATON",null,null],"l2836":["Tokyo Glass Kikai (TGK)",null,null],"l2837":["AS ONE",null,null],"l2838":["AS ONE",null,null],"l2839":["KENIS",null,null],"l2840":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2841":["NIKKO (Nikko Hansen)",null,null],"l2842":["NIKKO",null,null],"l2843":["AS ONE",null,null],"l2844":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2845":["SANSYO",null,null],"l2846":["WHEATON",null,null],"l2847":["AS ONE",null,null],"l2848":["AS ONE",null,null],"l2849":["AS ONE",null,null],"l2850":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2851":["Merck Millipore",null,null],"l2852":["Cosmo Speed",null,null],"l2853":["Cosmo Speed",null,null],"l2854":["OHAUS",null,null],"l2855":["Thermo Fisher Scientific",null,null],"l2856":["Cole Parmer",null,null],"l2857":["Lutron",null,null],"l2858":["AS ONE",null,null],"l2859":["Ika Laboratories",null,null],"l2860":["ANDO KEIKI SEISAKUSHO",null,null],"l2861":["AS ONE",null,null],"l2862":["Thermo Fisher Scientific",null,null],"l2863":["Cole Parmer",null,null],"l2864":["AS ONE",null,null],"l2865":["Azbil (Yamatake)",null,null],"l2866":["SANSYO",null,null],"l2867":["Excel Scientific",null,null],"l2868":["Tokyo Glass Kikai (TGK)",null,null],"l2869":["SANSYO",null,null],"l2870":["CORNING",null,null],"l2871":["Thermo Fisher Scientific",null,null],"l2872":["SANSYO",null,null],"l2873":["Cosmo Speed",null,null],"l2874":["Maruemu",null,null],"l2875":["BM Equipment",null,null],"l2876":["BM Equipment",null,null],"l2877":["Cosmo Speed",null,null],"l2878":["SANSYO",null,null],"l2879":["Hanna Instruments",null,null],"l2880":["BM Equipment",null,null],"l2881":["BM Equipment",null,null],"l2883":["Flon Industry",null,null],"l2884":["AS ONE",null,null],"l2885":["GILSON",null,null],"l2886":["Hanna Instruments",null,null],"l2887":["KIRIYAMA Glass",null,null],"l2888":["KENIS",null,null],"l2889":["Cole Parmer",null,null],"l2890":["Tokyo Glass Kikai (TGK)",null,null],"l2891":["Cole Parmer",null,null],"l2892":["ISOLAB",null,null],"l2893":["SANSYO",null,null],"l2894":["DLAB",null,null],"l2895":["Cosmo Speed",null,null],"l2896":["KENIS",null,null],"l2897":["BRAND",null,null],"l2898":["HALDENWANGER",null,null],"l2899":["ANMO",null,null],"l2900":["Burkle",null,null],"l2901":["Miyamoto Riken Industry",null,null],"l2902":["Master Flex",null,null],"l2903":["ELTRA",null,null],"l2904":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2905":["Anton Paar",null,null],"l2906":["Merck Millipore",null,null],"l2907":["Interscience",null,null],"l2908":["Buchi",null,null],"l2909":["Sampling Systems",null,null],"l2910":["KIRIYAMA Glass",null,null],"l2911":["AS ONE",null,null],"l2912":["Burkle",null,null],"l2913":["AS ONE",null,null],"l2914":["Cole Parmer",null,null],"l2915":["Merck Millipore",null,null],"l2916":["SANSYO",null,null],"l2917":["Euromex",null,null],"l2918":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2919":["DLAB",null,null],"l2920":["Euromex",null,null],"l2921":["SANSYO",null,null],"l2922":["SANSYO",null,null],"l2923":["AS ONE",null,null],"l2924":["Cosmo Speed",null,null],"l2925":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2926":["Master Flex",null,null],"l2927":["Cole Parmer",null,null],"l2928":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l2929":["FAVORIT",null,null],"l2930":["SANSYO",null,null],"l2931":["AS ONE",null,null],"l2932":["AS ONE",null,null],"l2933":["KENIS",null,null],"l2934":["NORMAX",null,null],"l2935":["Tokyo Glass Kikai (TGK)",null,null],"l2936":["Nihon Freezer",null,null],"l2937":["AS ONE",null,null],"l2938":["Hamilton",null,null],"l2939":["I.L.K. (IKEDA LENS INDUSTRIAL)",null,null],"l2940":["AS ONE",null,null],"l2941":["AS ONE",null,null],"l2942":["Tokyo Glass Kikai (TGK)",null,null],"l2943":["AS ONE",null,null],"l2944":["AS ONE",null,null],"l2945":["LAB SAFETY SUPPLY",null,null],"l2946":["Mshot",null,null],"l2947":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2948":["AS ONE",null,null],"l2949":["Cole Parmer",null,null],"l2950":["IWAKI (AGC Technoglass)",null,null],"l2951":["Tokyo Glass Kikai (TGK)",null,null],"l2952":["Allsheng",null,null],"l2953":["Merck Millipore",null,null],"l2954":["VITLAB",null,null],"l2955":["Bohemia (Simax)",null,null],"l2956":["Hanna Instruments",null,null],"l2957":["AND",null,null],"l2958":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2959":["GILSON",null,null],"l2960":["Musashi Engineering",null,null],"l2961":["Merck Millipore",null,null],"l2962":["Thermo Fisher Scientific",null,null],"l2963":["Tokyo Glass Kikai (TGK)",null,null],"l2964":["Merck Millipore",null,null],"l2965":["KENIS",null,null],"l2966":["Thermo Fisher Scientific",null,null],"l2967":["Cole Parmer",null,null],"l2968":["Sanplatec",null,null],"l2969":["SANSYO",null,null],"l2970":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l2971":["AS ONE",null,null],"l2972":["I.L.K. (IKEDA LENS INDUSTRIAL)",null,null],"l2973":["SANKO",null,null],"l2974":["Cosmo Speed",null,null],"l2975":["AS ONE",null,null],"l2976":["TRUSCO",null,null],"l2977":["Cole Parmer",null,null],"l2978":["Penguin Bleu",null,null],"l2979":["I.L.C.",null,null],"l2980":["DURAN",null,null],"l2981":["DURAN",null,null],"l2982":["BOROSIL",null,null],"l2983":["KENIS",null,null],"l2984":["Tokyo Glass Kikai (TGK)",null,null],"l2985":["Mitutoyo",null,null],"l2986":["AS ONE",null,null],"l2987":["AS ONE",null,null],"l2988":["AS ONE",null,null],"l2989":["ARTEC",null,null],"l2990":["DLAB",null,null],"l2991":["Merck Millipore",null,null],"l2992":["PYREX",null,null],"l2993":["KENIS",null,null],"l2994":["DURAN",null,null],"l2995":["ebro",null,null],"l2996":["AS ONE",null,null],"l2997":["DURAN",null,null],"l2998":["AS ONE",null,null],"l2999":["Cole Parmer",null,null],"l3000":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3001":["Heathrow Scientific",null,null],"l3002":["Scienceware",null,null],"l3003":["AS ONE",null,null],"l3004":["DURAN",null,null],"l3005":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3006":["Yashima Optical",null,null],"l3007":["TRUSCO",null,null],"l3008":["AS ONE",null,null],"l3009":["ESCO",null,null],"l3010":["VELP SCIENTIFIC",null,null],"l3011":["Merck Millipore",null,null],"l3012":["Galfindo",null,null],"l3013":["Julabo",null,null],"l3014":["ANMO",null,null],"l3015":["DURAN",null,null],"l3016":["AS ONE",null,null],"l3017":["Tokyo Glass Kikai (TGK)",null,null],"l3018":["Non Brand",null,null],"l3019":["Master Flex",null,null],"l3020":["Cole Parmer",null,null],"l3021":["B-ONE",null,null],"l3022":["AS ONE",null,null],"l3023":["Thermo Scientific",null,null],"l3024":["OHAUS",null,null],"l3025":["NALGENE",null,null],"l3026":["NALGENE",null,null],"l3027":["CORNING",null,null],"l3028":["SANSYO",null,null],"l3029":["Tokyo Glass Kikai (TGK)",null,null],"l3030":["Non Brand",null,null],"l3031":["OHAUS",null,null],"l3032":["AS ONE",null,null],"l3033":["Tokyo Glass Kikai (TGK)",null,null],"l3034":["Ito Manufacturing (Syringe)",null,null],"l3035":["Ika Laboratories",null,null],"l3036":["Tokyo Glass Kikai (TGK)",null,null],"l3038":["CC Mark (Nikkato)",null,null],"l3039":["LAB SAFETY SUPPLY",null,null],"l3040":["PYREX",null,null],"l3041":["Cole Parmer",null,null],"l3042":["Quickfit",null,null],"l3043":["Eppendorf",null,null],"l3044":["AS ONE",null,null],"l3045":["AS ONE",null,null],"l3046":["AS ONE",null,null],"l3047":["AS ONE",null,null],"l3048":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3049":["AS ONE",null,null],"l3050":["EDWARDS",null,null],"l3051":["Tokyo Glass Kikai (TGK)",null,null],"l3052":["Hanna Instruments",null,null],"l3053":["KAUTEX",null,null],"l3054":["Global Water",null,null],"l3055":["KENIS",null,null],"l3056":["SANSYO",null,null],"l3057":["EDWARDS",null,null],"l3058":["Tokyo Glass Kikai (TGK)",null,null],"l3059":["HERMLE",null,null],"l3060":["Cole Parmer",null,null],"l3061":["Euromex",null,null],"l3062":["Cole Parmer",null,null],"l3063":["Non Brand",null,null],"l3064":["KIMBLE",null,null],"l3065":["AS ONE",null,null],"l3066":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l3067":["Eppendorf",null,null],"l3068":["Cole Parmer",null,null],"l3069":["AS ONE",null,null],"l3070":["Musashi Engineering",null,null],"l3071":["AS ONE",null,null],"l3072":["Anton Paar",null,null],"l3073":["Thermo Scientific",null,null],"l3074":["Cole Parmer",null,null],"l3075":["ANMO",null,null],"l3076":["B-ONE",null,null],"l3077":["Maskot",null,null],"l3078":["BP Jerigen",null,null],"l3079":["Sanplatec",null,null],"l3080":["Sanplatec",null,null],"l3081":["Julabo",null,null],"l3082":["Eppendorf",null,null],"l3083":["AS ONE",null,null],"l3084":["Horiba",null,null],"l3085":["NUNC",null,null],"l3086":["KENIS",null,null],"l3087":["Burkle",null,null],"l3088":["BM Equipment",null,null],"l3089":["Master Flex",null,null],"l3090":["AS ONE",null,null],"l3091":["AS ONE",null,null],"l3092":["BRAND",null,null],"l3093":["Cole Parmer",null,null],"l3094":["AS ONE",null,null],"l3095":["Eppendorf",null,null],"l3096":["ANMO",null,null],"l3097":["SANSYO",null,null],"l3098":["AS ONE",null,null],"l3099":["Merck Millipore",null,null],"l3100":["AS ONE",null,null],"l3101":["Ika Laboratories",null,null],"l3102":["Cole Parmer",null,null],"l3103":["Merck Millipore",null,null],"l3104":["JUSTRITE",null,null],"l3105":["Burkle",null,null],"l3106":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3107":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3108":["Musashi Engineering",null,null],"l3109":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3110":["Keyestudio",null,null],"l3111":["Horiba",null,null],"l3112":["Universal",null,null],"l3113":["CORNING",null,null],"l3114":["Tokyo Glass Kikai (TGK)",null,null],"l3115":["Universal",null,null],"l3116":["SANSYO",null,null],"l3117":["USTM",null,null],"l3118":["SANSYO",null,null],"l3119":["Merck Millipore",null,null],"l3120":["TERAOKA",null,null],"l3121":["TRUSCO",null,null],"l3122":["Quickfit",null,null],"l3123":["KENIS",null,null],"l3124":["GA International",null,null],"l3125":["ESCO",null,null],"l3127":["OHAUS",null,null],"l3128":["AS ONE",null,null],"l3129":["Non Brand",null,null],"l3130":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3131":["SANSYO",null,null],"l3132":["AS ONE",null,null],"l3133":["Ika Laboratories",null,null],"l3134":["Sato VAC",null,null],"l3135":["OHAUS",null,null],"l3136":["Heathrow Scientific",null,null],"l3137":["AS ONE",null,null],"l3138":["SANSYO",null,null],"l3139":["Hanna Instruments",null,null],"l3140":["BioBase",null,null],"l3141":["Cole Parmer",null,null],"l3142":["NARIKA",null,null],"l3143":["OHAUS",null,null],"l3144":["ESCO",null,null],"l3145":["Cole Parmer",null,null],"l3146":["Tokyo Glass Kikai (TGK)",null,null],"l3147":["Labnet",null,null],"l3148":["Non Brand",null,null],"l3149":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3150":["Merck Millipore",null,null],"l3151":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3152":["ERECTA",null,null],"l3153":["AS ONE",null,null],"l3154":["Dino-Lite",null,null],"l3155":["NIKKO",null,null],"l3156":["Leona",null,null],"l3157":["Cosmo Speed",null,null],"l3158":["Thermo Fisher Scientific",null,null],"l3159":["Merck Millipore",null,null],"l3160":["JENCO",null,null],"l3161":["SANSYO",null,null],"l3162":["Merck Millipore",null,null],"l3163":["Merck Millipore",null,null],"l3164":["Eppendorf",null,null],"l3165":["OHAUS",null,null],"l3166":["I.L.C.",null,null],"l3167":["Cole Parmer",null,null],"l3168":["Tokyo Glass Kikai (TGK)",null,null],"l3169":["CORNING",null,null],"l3170":["Velp",null,null],"l3171":["Eschenbach",null,null],"l3172":["AS ONE",null,null],"l3173":["ESCO",null,null],"l3174":["OHAUS",null,null],"l3175":["Eschenbach",null,null],"l3176":["SANSYO",null,null],"l3177":["AS ONE",null,null],"l3178":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3179":["Eschenbach",null,null],"l3180":["Cosmo Speed",null,null],"l3181":["Tokyo Glass Kikai (TGK)",null,null],"l3182":["Sigma-Aldrich",null,null],"l3183":["BRAND",null,null],"l3184":["AS ONE",null,null],"l3185":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3186":["Euromex",null,null],"l3187":["AS ONE",null,null],"l3188":["Universal",null,null],"l3189":["I.L.C.",null,null],"l3190":["Nakamura Mfg.",null,null],"l3191":["HOZAN",null,null],"l3192":["AS ONE",null,null],"l3193":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l3194":["WHEATON",null,null],"l3195":["VITLAB",null,null],"l3196":["Hanna Instruments",null,null],"l3197":["SP SCIENCEWARE",null,null],"l3198":["Tokyo Glass Kikai (TGK)",null,null],"l3199":["AS ONE",null,null],"l3200":["Synthware",null,null],"l3201":["AS ONE",null,null],"l3202":["Velp",null,null],"l3203":["JUSTRITE",null,null],"l3204":["Sigma-Aldrich",null,null],"l3205":["Cosmo Speed",null,null],"l3206":["Cole Parmer",null,null],"l3208":["SANSYO",null,null],"l3209":["AS ONE",null,null],"l3210":["HIRSCHMANN",null,null],"l3211":["AS ONE",null,null],"l3212":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3213":["AS ONE",null,null],"l3214":["Tokyo Glass Kikai (TGK)",null,null],"l3215":["Eppendorf",null,null],"l3216":["Cole Parmer",null,null],"l3217":["Eppendorf",null,null],"l3218":["AS ONE",null,null],"l3219":["AS ONE",null,null],"l3220":["AS ONE",null,null],"l3221":["Cole Parmer",null,null],"l3222":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3223":["Ito Manufacturing (Syringe)",null,null],"l3224":["AS ONE",null,null],"l3225":["AS ONE",null,null],"l3226":["Extech",null,null],"l3227":["Ito Manufacturing (Crusher)",null,null],"l3228":["SARTORIUS",null,null],"l3229":["ICHINEN TASCO",null,null],"l3230":["Finetech",null,null],"l3231":["DLAB",null,null],"l3232":["Sanplatec",null,null],"l3233":["Merck (Merck Millipore)",null,null],"l3234":["SANSYO",null,null],"l3235":["Cole Parmer",null,null],"l3236":["Perkin Elmer",null,null],"l3237":["Merck Millipore",null,null],"l3238":["Bohlender",null,null],"l3239":["Glassco",null,null],"l3240":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3241":["Hanna Instruments",null,null],"l3242":["Tokyo Glass Kikai (TGK)",null,null],"l3243":["Synthware",null,null],"l3244":["Tokyo Glass Kikai (TGK)",null,null],"l3245":["AS ONE",null,null],"l3246":["Sigma-Aldrich",null,null],"l3247":["NIKKO",null,null],"l3248":["VIDTEC",null,null],"l3249":["OHAUS",null,null],"l3250":["VIDTEC",null,null],"l3251":["Cosmo Speed",null,null],"l3252":["Universal",null,null],"l3253":["JENCO",null,null],"l3254":["Cosmo Speed",null,null],"l3255":["Tokyo Glass Kikai (TGK)",null,null],"l3256":["Cosmo Speed",null,null],"l3257":["SANSYO",null,null],"l3258":["Universal",null,null],"l3259":["Kartell",null,null],"l3260":["YAMATO SCIENTIFIC",null,null],"l3261":["PYREX",null,null],"l3262":["Cosmo Speed",null,null],"l3263":["Sanplatec",null,null],"l3264":["Universal",null,null],"l3265":["Kokugo",null,null],"l3266":["Tokyo Glass Kikai (TGK)",null,null],"l3267":["Cosmo Speed",null,null],"l3268":["PYREX",null,null],"l3269":["SANSYO",null,null],"l3270":["Quickfit",null,null],"l3271":["PYREX",null,null],"l3272":["Tokyo Glass Kikai (TGK)",null,null],"l3273":["Thermo Fisher Scientific",null,null],"l3274":["SANSYO",null,null],"l3275":["ROMER",null,null],"l3276":["N-BIOTEK",null,null],"l3277":["Thinky",null,null],"l3278":["Hanna Instruments",null,null],"l3279":["Merck Millipore",null,null],"l3280":["Cole Parmer",null,null],"l3281":["Cole Parmer",null,null],"l3282":["Merck Millipore",null,null],"l3283":["ELTRA",null,null],"l3284":["Labtare",null,null],"l3286":["SARTORIUS",null,null],"l3287":["Robust",null,null],"l3288":["Cole Parmer",null,null],"l3289":["Asecos",null,null],"l3290":["AS ONE",null,null],"l3291":["AS ONE",null,null],"l3292":["USTM",null,null],"l3293":["AS ONE",null,null],"l3294":["Burkle",null,null],"l3295":["Master Flex",null,null],"l3297":["Kartell",null,null],"l3298":["Ika Laboratories",null,null],"l3299":["AS ONE",null,null],"l3300":["S.G.E",null,null],"l3301":["IWAKI",null,null],"l3302":["Rainin",null,null],"l3303":["Hanna Instruments",null,null],"l3304":["AS ONE",null,null],"l3305":["AS ONE",null,null],"l3306":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3307":["Hamilton",null,null],"l3308":["Merck Millipore",null,null],"l3309":["SANSYO",null,null],"l3310":["SunKeep (formerly SunYu Printing)",null,null],"l3311":["BEL-ART",null,null],"l3312":["ARAM",null,null],"l3314":["Cole Parmer",null,null],"l3315":["Tokyo Glass Kikai (TGK)",null,null],"l3316":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3317":["Tokyo Glass Kikai (TGK)",null,null],"l3318":["KOMYO RIKAGAKU KOGYO",null,null],"l3319":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3320":["NALGENE",null,null],"l3322":["AS ONE",null,null],"l3323":["AS ONE",null,null],"l3324":["AS ONE",null,null],"l3325":["NITTO",null,null],"l3326":["Nihon Freezer",null,null],"l3327":["Trend Sign",null,null],"l3328":["AS ONE",null,null],"l3329":["AS ONE",null,null],"l3330":["AS ONE",null,null],"l3331":["Thermo Fisher Scientific",null,null],"l3332":["Simport",null,null],"l3334":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3335":["AS ONE",null,null],"l3336":["Merck Millipore",null,null],"l3337":["Thermo Fisher Scientific",null,null],"l3338":["Asecos",null,null],"l3339":["Merck Millipore",null,null],"l3340":["Scilab",null,null],"l3341":["HERMLE",null,null],"l3342":["AS ONE",null,null],"l3343":["Synthware",null,null],"l3344":["SANSYO",null,null],"l3345":["AS ONE",null,null],"l3346":["Merck Millipore",null,null],"l3347":["DURAN",null,null],"l3348":["AS ONE",null,null],"l3349":["Cole Parmer",null,null],"l3350":["AS ONE",null,null],"l3351":["Cole Parmer",null,null],"l3352":["Cole Parmer",null,null],"l3353":["OHAUS",null,null],"l3354":["AS ONE",null,null],"l3355":["AS ONE",null,null],"l3356":["AS ONE",null,null],"l3357":["AS ONE",null,null],"l3358":["AS ONE",null,null],"l3359":["BM Equipment",null,null],"l3360":["Masterflex",null,null],"l3362":["BM Equipment",null,null],"l3363":["AS ONE",null,null],"l3365":["Hanna Instruments",null,null],"l3366":["Vacuubrand",null,null],"l3367":["SP SCIENCEWARE",null,null],"l3368":["AS ONE",null,null],"l3369":["Non Brand",null,null],"l3370":["CITOTEST",null,null],"l3371":["RISU",null,null],"l3372":["SANSYO",null,null],"l3373":["Hanna Instruments",null,null],"l3374":["AS ONE",null,null],"l3375":["Cole Parmer",null,null],"l3376":["ASPURE",null,null],"l3377":["KENIS",null,null],"l3378":["Tokyo Glass Kikai (TGK)",null,null],"l3379":["Cole Parmer",null,null],"l3380":["Merck Millipore",null,null],"l3381":["ULVAC",null,null],"l3382":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3383":["SANSYO",null,null],"l3384":["Ika Laboratories",null,null],"l3385":["ASPURE",null,null],"l3386":["Tokyo Glass Kikai (TGK)",null,null],"l3387":["ANMO",null,null],"l3388":["Eppendorf",null,null],"l3389":["Hanna Instruments",null,null],"l3390":["Thermo Scientific",null,null],"l3391":["Merck Millipore",null,null],"l3392":["Thermo Fisher Scientific",null,null],"l3394":["AS ONE",null,null],"l3395":["AS ONE",null,null],"l3396":["Fluoroware",null,null],"l3397":["Youken Science",null,null],"l3398":["SANSYO",null,null],"l3399":["TRUSCO",null,null],"l3400":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3401":["BM Equipment",null,null],"l3402":["S.G.E",null,null],"l3403":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3404":["Hanna Instruments",null,null],"l3405":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3406":["ARAM",null,null],"l3407":["Interscience",null,null],"l3408":["PYREX",null,null],"l3409":["Sampling Systems",null,null],"l3410":["AS ONE",null,null],"l3411":["SANSYO",null,null],"l3412":["YAMATO SCIENTIFIC",null,null],"l3413":["SIBATA",null,null],"l3414":["Cosmo Speed",null,null],"l3415":["Velp",null,null],"l3416":["Yato",null,null],"l3417":["Non Brand",null,null],"l3418":["SANSYO",null,null],"l3419":["BIOSAN",null,null],"l3420":["AS ONE",null,null],"l3421":["Cole Parmer",null,null],"l3422":["Merck Millipore",null,null],"l3423":["Tokyo Glass Kikai (TGK)",null,null],"l3424":["Cosmo Speed",null,null],"l3425":["Whatman",null,null],"l3426":["Merck Millipore",null,null],"l3427":["Flon Industry",null,null],"l3428":["LLG Labware",null,null],"l3429":["Cole Parmer",null,null],"l3430":["AS ONE",null,null],"l3432":["N-BIOTEK",null,null],"l3433":["Hanna Instruments",null,null],"l3434":["ISIS",null,null],"l3435":["TexWipe",null,null],"l3436":["KOMYO RIKAGAKU KOGYO",null,null],"l3437":["AS ONE",null,null],"l3438":["Tokyo Glass Kikai (TGK)",null,null],"l3439":["KOMYO RIKAGAKU KOGYO",null,null],"l3440":["AS ONE",null,null],"l3441":["SANSYO",null,null],"l3442":["AS ONE",null,null],"l3443":["Merck Millipore",null,null],"l3444":["Cole Parmer",null,null],"l3445":["Interscience",null,null],"l3446":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l3447":["Eschenbach",null,null],"l3448":["Tokyo Glass Kikai (TGK)",null,null],"l3449":["AS ONE",null,null],"l3450":["SANSYO",null,null],"l3451":["Non Brand",null,null],"l3452":["Excel Scientific",null,null],"l3453":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3454":["AS ONE",null,null],"l3455":["Merck Millipore",null,null],"l3456":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3457":["Sato Keiryoki Mfg",null,null],"l3458":["Cosmo Speed",null,null],"l3459":["Mitutoyo",null,null],"l3460":["NARIKA",null,null],"l3461":["Universal",null,null],"l3462":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3463":["Merck Millipore",null,null],"l3464":["DURAN",null,null],"l3465":["Merck Millipore",null,null],"l3466":["NIKKO (Nikko Hansen)",null,null],"l3467":["Saitoh Kougaku",null,null],"l3468":["N-BIOTEK",null,null],"l3469":["Cosmo Speed",null,null],"l3470":["Saitoh Kougaku",null,null],"l3471":["Socorex",null,null],"l3472":["Merck Millipore",null,null],"l3473":["NARIKA",null,null],"l3474":["Simport",null,null],"l3475":["Benchmark Scientific",null,null],"l3477":["Cosmo Speed",null,null],"l3478":["BM Equipment",null,null],"l3480":["AS ONE",null,null],"l3481":["AS ONE",null,null],"l3482":["DESCO",null,null],"l3483":["ICHINEN TASCO",null,null],"l3484":["Ika Laboratories",null,null],"l3485":["AS ONE",null,null],"l3486":["Perkin Elmer",null,null],"l3487":["SIWARE",null,null],"l3488":["Yato",null,null],"l3489":["Perkin Elmer",null,null],"l3490":["Hanna Instruments",null,null],"l3491":["SANSYO",null,null],"l3492":["AS ONE",null,null],"l3493":["Merck Millipore",null,null],"l3494":["Benchmark Scientific",null,null],"l3495":["SANSYO",null,null],"l3496":["AS ONE",null,null],"l3498":["AS ONE",null,null],"l3499":["AS ONE",null,null],"l3500":["Thermo Scientific",null,null],"l3501":["monotaro",null,null],"l3502":["Scilab",null,null],"l3503":["NALGENE",null,null],"l3504":["NIKKO",null,null],"l3505":["AS ONE",null,null],"l3506":["Hamilton",null,null],"l3507":["AS ONE",null,null],"l3508":["AS ONE",null,null],"l3509":["AS ONE",null,null],"l3510":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3511":["AS ONE",null,null],"l3512":["OHAUS",null,null],"l3513":["Benchmark Scientific",null,null],"l3514":["AS ONE",null,null],"l3515":["Cosmo Speed",null,null],"l3516":["VITLAB",null,null],"l3517":["Thermo Fisher Scientific",null,null],"l3518":["Hanna Instruments",null,null],"l3519":["AS ONE",null,null],"l3520":["Scienceware",null,null],"l3521":["Cole Parmer",null,null],"l3522":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3523":["Sigma-Aldrich",null,null],"l3524":["AS ONE",null,null],"l3525":["Master Flex",null,null],"l3526":["NITTO",null,null],"l3527":["Hanna Instruments",null,null],"l3528":["AS ONE",null,null],"l3529":["Master Flex",null,null],"l3530":["Cole Parmer",null,null],"l3531":["Non Brand",null,null],"l3532":["KENIS",null,null],"l3533":["CORNING",null,null],"l3534":["Cole Parmer",null,null],"l3535":["Non Brand",null,null],"l3536":["Cole Parmer",null,null],"l3537":["Sigma-Aldrich",null,null],"l3538":["KENIS",null,null],"l3539":["Merck Millipore",null,null],"l3540":["IWAKI (AGC Technoglass)",null,null],"l3541":["CC Mark (Nikkato)",null,null],"l3542":["Non Brand",null,null],"l3543":["AS ONE",null,null],"l3544":["GILSON",null,null],"l3545":["AS ONE",null,null],"l3546":["SANSYO",null,null],"l3547":["Masterflex",null,null],"l3548":["AS ONE",null,null],"l3549":["AS ONE",null,null],"l3550":["Tokyo Glass Kikai (TGK)",null,null],"l3551":["AS ONE",null,null],"l3552":["CITOTEST",null,null],"l3553":["Tokyo Glass Kikai (TGK)",null,null],"l3554":["Kartell",null,null],"l3555":["AS ONE",null,null],"l3556":["AS ONE",null,null],"l3557":["TPP",null,null],"l3558":["AS ONE",null,null],"l3559":["DLAB",null,null],"l3560":["Eppendorf",null,null],"l3561":["DLAB",null,null],"l3562":["SIBATA",null,null],"l3563":["AS ONE",null,null],"l3564":["SANSYO",null,null],"l3565":["MTC BIO",null,null],"l3566":["Cosmo Speed",null,null],"l3567":["CORNING",null,null],"l3568":["Visionmed",null,null],"l3569":["AS ONE",null,null],"l3570":["IWAKI (AGC Technoglass)",null,null],"l3571":["Cole Parmer",null,null],"l3572":["Eppendorf",null,null],"l3573":["BM Equipment",null,null],"l3574":["ICHINEN TASCO",null,null],"l3575":["BIOSAN",null,null],"l3576":["Merck Millipore",null,null],"l3577":["SANSYO",null,null],"l3578":["BIOSAN",null,null],"l3579":["Thermo Scientific",null,null],"l3580":["AS ONE",null,null],"l3581":["SANSYO",null,null],"l3583":["AS ONE",null,null],"l3584":["JOAN LAB",null,null],"l3585":["Buchi",null,null],"l3586":["Sanplatec",null,null],"l3587":["Cosmo Speed",null,null],"l3588":["AS ONE",null,null],"l3589":["Master Flex",null,null],"l3590":["Cole Parmer",null,null],"l3591":["SANSYO",null,null],"l3592":["DLAB",null,null],"l3593":["Koken",null,null],"l3594":["HI-LAND MP",null,null],"l3595":["AS ONE",null,null],"l3596":["ADVANTEC",null,null],"l3597":["AS ONE",null,null],"l3598":["OHAUS",null,null],"l3600":["KENIS",null,null],"l3601":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l3602":["ESCO",null,null],"l3603":["Duraline",null,null],"l3604":["SANSYO",null,null],"l3605":["AS ONE",null,null],"l3606":["Interscience",null,null],"l3607":["KENIS",null,null],"l3608":["Merck Millipore",null,null],"l3609":["AS ONE",null,null],"l3610":["Heathrow Scientific",null,null],"l3611":["AS ONE",null,null],"l3612":["Hygiena",null,null],"l3614":["Masterflex",null,null],"l3616":["AS ONE",null,null],"l3617":["AS ONE",null,null],"l3618":["Cole Parmer",null,null],"l3619":["AS ONE",null,null],"l3621":["Eppendorf",null,null],"l3622":["Burkle",null,null],"l3623":["LABCONCO",null,null],"l3624":["Master Flex",null,null],"l3626":["AS ONE",null,null],"l3627":["Ika Laboratories",null,null],"l3628":["AS ONE",null,null],"l3629":["Maruemu",null,null],"l3630":["ESCO",null,null],"l3631":["ESCO",null,null],"l3632":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3633":["Ika Laboratories",null,null],"l3634":["AS ONE",null,null],"l3635":["KENIS",null,null],"l3636":["DLAB",null,null],"l3637":["IWAKI (AGC Technoglass)",null,null],"l3638":["Sanplatec",null,null],"l3639":["Merck Millipore",null,null],"l3640":["AS ONE",null,null],"l3641":["OLYMPUS",null,null],"l3642":["AS ONE",null,null],"l3643":["Hanna Instruments",null,null],"l3644":["Cole Parmer",null,null],"l3645":["BM Equipment",null,null],"l3646":["Mitutoyo",null,null],"l3647":["Cole Parmer",null,null],"l3648":["AS ONE",null,null],"l3649":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3650":["Hanna Instruments",null,null],"l3651":["AS ONE",null,null],"l3652":["SANSYO",null,null],"l3653":["Master Flex",null,null],"l3654":["Tokyo Glass Kikai (TGK)",null,null],"l3655":["SMC",null,null],"l3656":["AS ONE",null,null],"l3657":["KNF",null,null],"l3658":["AS ONE",null,null],"l3659":["Maruemu",null,null],"l3660":["Cole Parmer",null,null],"l3661":["Keyestudio",null,null],"l3662":["AS ONE",null,null],"l3663":["Merck Millipore",null,null],"l3664":["AS ONE",null,null],"l3665":["Micronic Europe",null,null],"l3666":["Universal",null,null],"l3667":["KNF",null,null],"l3668":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3669":["Tokyo Glass Kikai (TGK)",null,null],"l3670":["AS ONE",null,null],"l3671":["SHIGEMI",null,null],"l3672":["TOYO LINT FREE",null,null],"l3673":["Tokyo Glass Kikai (TGK)",null,null],"l3674":["ERECTA",null,null],"l3675":["AS ONE",null,null],"l3676":["BM Equipment",null,null],"l3677":["Miraial",null,null],"l3678":["Merck Millipore",null,null],"l3679":["SEKISUI",null,null],"l3680":["SANSYO",null,null],"l3681":["OHAUS",null,null],"l3682":["AS ONE",null,null],"l3683":["Maruemu",null,null],"l3684":["Sigma-Aldrich",null,null],"l3685":["ESCO",null,null],"l3686":["AS ONE",null,null],"l3687":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3688":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3690":["Cosmo Speed",null,null],"l3691":["Interscience",null,null],"l3692":["Tokyo Glass Kikai (TGK)",null,null],"l3693":["KENIS",null,null],"l3694":["AS ONE",null,null],"l3695":["Merck Millipore",null,null],"l3696":["Thermo Scientific",null,null],"l3697":["Merck Millipore",null,null],"l3698":["AS ONE",null,null],"l3699":["AS ONE",null,null],"l3700":["Hikari",null,null],"l3701":["Merck Millipore",null,null],"l3702":["CORNING",null,null],"l3703":["AS ONE",null,null],"l3704":["SANSYO",null,null],"l3705":["AS ONE",null,null],"l3706":["Hanna Instruments",null,null],"l3707":["OHAUS",null,null],"l3708":["AS ONE",null,null],"l3709":["Tokyo Glass Kikai (TGK)",null,null],"l3710":["Merck Millipore",null,null],"l3711":["Merck Millipore",null,null],"l3712":["AXYGEN SCIENTIFIC",null,null],"l3713":["SANSYO",null,null],"l3714":["Eppendorf",null,null],"l3715":["Universal",null,null],"l3716":["Whirl-Pak",null,null],"l3717":["ESCO",null,null],"l3719":["DURAN",null,null],"l3720":["Merck Millipore",null,null],"l3721":["NITTO",null,null],"l3722":["Non Brand",null,null],"l3723":["AS ONE",null,null],"l3724":["ROMER",null,null],"l3725":["SANSYO",null,null],"l3726":["Scienceware",null,null],"l3727":["OHAUS",null,null],"l3729":["Thermo Fisher Scientific",null,null],"l3730":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3731":["Scienceware",null,null],"l3732":["SANSYO",null,null],"l3733":["Proface",null,null],"l3734":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3735":["Sigma-Aldrich",null,null],"l3736":["CORNING",null,null],"l3737":["AS ONE",null,null],"l3738":["ULVAC",null,null],"l3739":["AS ONE",null,null],"l3740":["Vacuubrand",null,null],"l3741":["Velp",null,null],"l3742":["TOYO LINT FREE",null,null],"l3743":["Watson Marlow",null,null],"l3744":["AS ONE",null,null],"l3745":["Yato",null,null],"l3746":["Merck Millipore",null,null],"l3747":["Yato",null,null],"l3748":["Wilmad",null,null],"l3749":["Youken Science",null,null],"l3750":["Merck Millipore",null,null],"l3751":["Thermo Fisher Scientific",null,null],"l3752":["AS ONE",null,null],"l3753":["Whatman",null,null],"l3754":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3755":["Socorex",null,null],"l3756":["AS ONE",null,null],"l3757":["Cosmo Speed",null,null],"l3758":["KIRIYAMA Glass",null,null],"l3759":["Thermo Fisher Scientific",null,null],"l3760":["Thermo Fisher Scientific",null,null],"l3761":["SANSYO",null,null],"l3762":["AS ONE",null,null],"l3763":["Whatman",null,null],"l3764":["Store Express",null,null],"l3765":["Cosmo Speed",null,null],"l3766":["KOIZUMI SEIMA",null,null],"l3767":["DURAN",null,null],"l3768":["Eppendorf",null,null],"l3769":["SARTORIUS",null,null],"l3770":["AXYGEN SCIENTIFIC",null,null],"l3771":["N-BIOTEK",null,null],"l3772":["AS ONE",null,null],"l3773":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3774":["AS ONE",null,null],"l3775":["Benchmark Scientific",null,null],"l3776":["HIRSCHMANN",null,null],"l3777":["Simport",null,null],"l3778":["global science",null,null],"l3779":["PUDAK SCIENTIFIC",null,null],"l3780":["Cole Parmer",null,null],"l3781":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3782":["BM Equipment",null,null],"l3783":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3784":["Thermo Scientific",null,null],"l3785":["BRAND",null,null],"l3786":["Merck Millipore",null,null],"l3787":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3788":["HERMLE",null,null],"l3789":["Hirasawa",null,null],"l3791":["Cole Parmer",null,null],"l3792":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3793":["AS ONE",null,null],"l3794":["AS ONE",null,null],"l3795":["SANSYO",null,null],"l3796":["AS ONE",null,null],"l3799":["N-BIOTEK",null,null],"l3800":["Thermo Fisher Scientific",null,null],"l3801":["BRAND",null,null],"l3802":["Merck Millipore",null,null],"l3803":["TGK (Tokyo Glass Instruments)",null,null],"l3804":["MERCK",null,null],"l3805":["AS ONE",null,null],"l3806":["ASPURE",null,null],"l3807":["NALGENE",null,null],"l3808":["CORNING",null,null],"l3809":["MERCK",null,null],"l3810":["Miraial",null,null],"l3811":["SANSYO",null,null],"l3812":["SANSYO",null,null],"l3813":["Tokyo Glass Kikai (TGK)",null,null],"l3814":["KUSATSU",null,null],"l3815":["Merck Millipore",null,null],"l3816":["MERCK",null,null],"l3817":["Cole Parmer",null,null],"l3818":["KIMBLE",null,null],"l3819":["AS ONE",null,null],"l3820":["Socorex",null,null],"l3821":["Cole Parmer",null,null],"l3822":["AS ONE",null,null],"l3823":["Heathrow Scientific",null,null],"l3824":["Glassco",null,null],"l3825":["Hanna Instruments",null,null],"l3826":["OneMed",null,null],"l3827":["AS ONE",null,null],"l3828":["Velp",null,null],"l3829":["Cole Parmer",null,null],"l3830":["AS ONE",null,null],"l3831":["Tokyo Glass Kikai (TGK)",null,null],"l3832":["Hanna Instruments",null,null],"l3833":["Tokyo Glass Kikai (TGK)",null,null],"l3834":["Cole Parmer",null,null],"l3835":["Merck Millipore",null,null],"l3836":["TGK (Tokyo Glass Instruments)",null,null],"l3837":["MN(MACHERRY-NAGEL)",null,null],"l3838":["Anritsu",null,null],"l3839":["Cole Parmer",null,null],"l3840":["Koeki",null,null],"l3841":["Merck Millipore",null,null],"l3842":["Merck Millipore",null,null],"l3843":["Miraial",null,null],"l3844":["Tokyo Glass Kikai (TGK)",null,null],"l3845":["AS ONE",null,null],"l3846":["Cole Parmer",null,null],"l3847":["OHAUS",null,null],"l3849":["Eschenbach",null,null],"l3850":["AS ONE",null,null],"l3851":["TRUSCO",null,null],"l3852":["OHAUS",null,null],"l3853":["Merck Millipore",null,null],"l3854":["PRIO",null,null],"l3855":["KENIS",null,null],"l3856":["Merck Millipore",null,null],"l3858":["AS ONE",null,null],"l3859":["Thermo Fisher Scientific",null,null],"l3860":["Tokyo Glass Kikai (TGK)",null,null],"l3861":["AS ONE",null,null],"l3862":["AS ONE",null,null],"l3863":["AS ONE",null,null],"l3864":["Tokyo Glass Kikai (TGK)",null,null],"l3865":["FUKUSHIMA GALILEI",null,null],"l3866":["Merck Millipore",null,null],"l3867":["Tokyo Glass Kikai (TGK)",null,null],"l3868":["Yato",null,null],"l3869":["Euromex",null,null],"l3870":["SIBATA",null,null],"l3871":["OHAUS",null,null],"l3872":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3873":["AS ONE",null,null],"l3875":["AS ONE",null,null],"l3876":["Cole Parmer",null,null],"l3877":["Master Flex",null,null],"l3878":["SANSYO",null,null],"l3879":["OHAUS",null,null],"l3880":["AS ONE",null,null],"l3881":["ISIS",null,null],"l3882":["Sigma-Aldrich",null,null],"l3883":["BM Equipment",null,null],"l3884":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3885":["AS ONE",null,null],"l3886":["Master Flex",null,null],"l3887":["Usbeck",null,null],"l3888":["Ika Laboratories",null,null],"l3889":["SANSYO",null,null],"l3890":["Nihon Freezer",null,null],"l3891":["Non Brand",null,null],"l3892":["Master Flex",null,null],"l3893":["AS ONE",null,null],"l3894":["OLYMPUS",null,null],"l3895":["Master Flex",null,null],"l3896":["VITLAB",null,null],"l3897":["Merck Millipore",null,null],"l3898":["Thermo Scientific",null,null],"l3899":["BIO-BIK",null,null],"l3900":["Binder",null,null],"l3901":["PUDAK SCIENTIFIC",null,null],"l3902":["Master Flex",null,null],"l3903":["AS ONE",null,null],"l3904":["PUDAK SCIENTIFIC",null,null],"l3905":["Cole Parmer",null,null],"l3906":["Master Flex",null,null],"l3907":["Master Flex",null,null],"l3908":["Master Flex",null,null],"l3909":["SKC Instrument",null,null],"l3910":["Musashi Engineering",null,null],"l3911":["Master Flex",null,null],"l3912":["AS ONE",null,null],"l3913":["AS ONE",null,null],"l3914":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3915":["AS ONE",null,null],"l3916":["TRUSCO",null,null],"l3917":["Master Flex",null,null],"l3918":["AS ONE",null,null],"l3919":["OHAUS",null,null],"l3920":["Velp",null,null],"l3921":["AS ONE",null,null],"l3922":["Benchmark Scientific",null,null],"l3924":["Tokyo Glass Kikai (TGK)",null,null],"l3925":["Kartell",null,null],"l3926":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3927":["VIRTUAL",null,null],"l3928":["SKC Instrument",null,null],"l3929":["Tokyo Glass Kikai (TGK)",null,null],"l3930":["Perkin Elmer",null,null],"l3931":["AS ONE",null,null],"l3932":["CHEMGLASS",null,null],"l3933":["DLAB",null,null],"l3934":["SANSYO",null,null],"l3935":["Julabo",null,null],"l3936":["SANSYO",null,null],"l3937":["Mettler Toledo",null,null],"l3938":["Merck Millipore",null,null],"l3939":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3940":["Cole Parmer",null,null],"l3941":["Interscience",null,null],"l3942":["Sanplatec",null,null],"l3943":["BOROSIL",null,null],"l3944":["Eppendorf",null,null],"l3945":["Socorex",null,null],"l3946":["HERMLE",null,null],"l3947":["AS ONE",null,null],"l3948":["AS ONE",null,null],"l3949":["Celltreat",null,null],"l3951":["WHEATON",null,null],"l3953":["AS ONE",null,null],"l3954":["LOVIBOND",null,null],"l3955":["AS ONE",null,null],"l3956":["Merck Millipore",null,null],"l3957":["TPP",null,null],"l3958":["SANSYO",null,null],"l3959":["N-BIOTEK",null,null],"l3960":["ebro",null,null],"l3961":["AS ONE",null,null],"l3963":["AS ONE",null,null],"l3964":["Velp",null,null],"l3965":["Sanplatec",null,null],"l3966":["AS ONE",null,null],"l3967":["AS ONE",null,null],"l3968":["Thermo Scientific",null,null],"l3969":["AS ONE",null,null],"l3970":["BRAND",null,null],"l3971":["NARIKA",null,null],"l3972":["AS ONE",null,null],"l3974":["Merck Millipore",null,null],"l3975":["Benchmark Scientific",null,null],"l3976":["AS ONE",null,null],"l3977":["Tokyo Glass Kikai (TGK)",null,null],"l3978":["Ika Laboratories",null,null],"l3980":["Cole Parmer",null,null],"l3981":["A-Gas Japan (formerly FUSO)",null,null],"l3982":["AS ONE",null,null],"l3983":["SANSYO",null,null],"l3985":["Buchi",null,null],"l3986":["Merck Millipore",null,null],"l3987":["Horiba",null,null],"l3988":["ASPURE (AS ONE)",null,null],"l3989":["NALGENE",null,null],"l3990":["TOYO LINT FREE",null,null],"l3991":["Hanna Instruments",null,null],"l3992":["EDWARDS",null,null],"l3993":["MERCK",null,null],"l3994":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3995":["ISOLAB",null,null],"l3996":["Labnet",null,null],"l3997":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l3998":["AS ONE",null,null],"l3999":["CORNING",null,null],"l4000":["Merck Millipore",null,null],"l4001":["B-ONE",null,null],"l4002":["SARTORIUS",null,null],"l4003":["Sanplatec",null,null],"l4004":["Quickfit",null,null],"l4005":["Merck (Merck Millipore)",null,null],"l4006":["PCE Instruments",null,null],"l4007":["Tokyo Glass Kikai (TGK)",null,null],"l4008":["Tokyo Glass Kikai (TGK)",null,null],"l4010":["AS ONE",null,null],"l4011":["OHAUS",null,null],"l4012":["Cole Parmer",null,null],"l4013":["PYREX",null,null],"l4014":["AS ONE",null,null],"l4016":["PYREX",null,null],"l4017":["Merck Millipore",null,null],"l4018":["SANSYO",null,null],"l4019":["Simport",null,null],"l4020":["Merck Millipore",null,null],"l4021":["OHAUS",null,null],"l4022":["PYREX",null,null],"l4023":["PYREX",null,null],"l4024":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4025":["Tokyo Glass Kikai (TGK)",null,null],"l4026":["AS ONE",null,null],"l4027":["Merck Millipore",null,null],"l4028":["Quickfit",null,null],"l4029":["Cosmo Speed",null,null],"l4030":["AS ONE",null,null],"l4031":["SANSYO",null,null],"l4032":["AS ONE",null,null],"l4033":["AS ONE",null,null],"l4034":["GILSON",null,null],"l4035":["Buchi",null,null],"l4036":["AS ONE",null,null],"l4037":["AS ONE",null,null],"l4038":["SANSYO",null,null],"l4039":["Tokyo Glass Kikai (TGK)",null,null],"l4040":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4041":["SANSYO",null,null],"l4043":["SANSYO",null,null],"l4044":["SARTORIUS",null,null],"l4045":["AS ONE",null,null],"l4046":["AS ONE",null,null],"l4047":["SANSYO",null,null],"l4048":["Tokyo Glass Kikai (TGK)",null,null],"l4049":["AS ONE",null,null],"l4050":["SANSYO",null,null],"l4051":["NARIKA",null,null],"l4052":["SANSYO",null,null],"l4053":["monotaro",null,null],"l4054":["BIO-BIK",null,null],"l4055":["Sato VAC",null,null],"l4056":["SANSYO",null,null],"l4057":["Hanna Instruments",null,null],"l4058":["CC Mark (Nikkato)",null,null],"l4059":["NARIKA",null,null],"l4060":["Milwaukee Instrument",null,null],"l4061":["Non Brand",null,null],"l4062":["AS ONE",null,null],"l4064":["Cole Parmer",null,null],"l4065":["Trend Sign",null,null],"l4066":["Cole Parmer",null,null],"l4067":["AS ONE",null,null],"l4068":["Robust",null,null],"l4069":["AS ONE",null,null],"l4070":["Ika Laboratories",null,null],"l4072":["Master Flex",null,null],"l4073":["Hanna Instruments",null,null],"l4074":["Ika Laboratories",null,null],"l4075":["AS ONE",null,null],"l4076":["MATRIX",null,null],"l4077":["Ika Laboratories",null,null],"l4079":["VITLAB",null,null],"l4080":["AS ONE",null,null],"l4081":["BEL ENGINEERING",null,null],"l4082":["Eppendorf Research",null,null],"l4083":["MONOVATE (formerly Nitto Metal Industry)",null,null],"l4084":["JENCO",null,null],"l4085":["Merck Millipore",null,null],"l4086":["Ika Laboratories",null,null],"l4087":["KNF",null,null],"l4088":["JENCO",null,null],"l4089":["AS ONE",null,null],"l4090":["AS ONE",null,null],"l4091":["LLG Labware",null,null],"l4092":["Keyestudio",null,null],"l4093":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4094":["AS ONE",null,null],"l4095":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4096":["ASAHI KASEI",null,null],"l4097":["AS ONE",null,null],"l4098":["SANSYO",null,null],"l4099":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4100":["Master Flex",null,null],"l4101":["Sanplatec",null,null],"l4102":["NAVIS",null,null],"l4103":["SMC",null,null],"l4104":["Heathrow Scientific",null,null],"l4105":["AS ONE",null,null],"l4106":["Ika Laboratories",null,null],"l4107":["ASPURE",null,null],"l4108":["Eppendorf",null,null],"l4109":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4110":["IWAKI",null,null],"l4111":["Eppendorf",null,null],"l4112":["ASAHI KASEI",null,null],"l4113":["AS ONE",null,null],"l4114":["BM Equipment",null,null],"l4115":["Merck (Merck Millipore)",null,null],"l4116":["Sato VAC",null,null],"l4117":["Cole Parmer",null,null],"l4118":["Cole Parmer",null,null],"l4119":["AS ONE",null,null],"l4120":["Celltreat",null,null],"l4121":["I.L.C.",null,null],"l4122":["AS ONE",null,null],"l4123":["NITTO",null,null],"l4124":["SANSYO",null,null],"l4125":["Merck Millipore",null,null],"l4126":["Simport",null,null],"l4127":["Tokyo Glass Kikai (TGK)",null,null],"l4128":["Thermo Fisher Scientific",null,null],"l4129":["TRUSCO",null,null],"l4130":["Eppendorf",null,null],"l4131":["Store Express",null,null],"l4132":["Store Express",null,null],"l4133":["global science",null,null],"l4134":["Hanna Instruments",null,null],"l4135":["AS ONE",null,null],"l4136":["Thermo Fisher Scientific",null,null],"l4138":["AS ONE",null,null],"l4139":["AS ONE",null,null],"l4140":["Hirasawa",null,null],"l4141":["AS ONE",null,null],"l4142":["Proface",null,null],"l4143":["Cosmo Speed",null,null],"l4144":["AS ONE",null,null],"l4145":["AS ONE",null,null],"l4146":["AS ONE",null,null],"l4148":["Merck Millipore",null,null],"l4149":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4150":["SARTORIUS",null,null],"l4151":["Rocker",null,null],"l4152":["Interscience",null,null],"l4153":["BRAND",null,null],"l4154":["SunKeep (formerly SunYu Printing)",null,null],"l4155":["AS ONE",null,null],"l4157":["AND",null,null],"l4158":["SANSYO",null,null],"l4159":["Eppendorf Research",null,null],"l4160":["AS ONE",null,null],"l4161":["nerbeplus",null,null],"l4162":["Tokyo Glass Kikai (TGK)",null,null],"l4163":["SANSYO",null,null],"l4164":["GILSON",null,null],"l4165":["Thermo Scientific",null,null],"l4166":["Interscience",null,null],"l4167":["AND",null,null],"l4169":["SANSYO",null,null],"l4170":["Biologix",null,null],"l4171":["AS ONE",null,null],"l4172":["SANSYO",null,null],"l4173":["KENIS",null,null],"l4174":["EMS",null,null],"l4175":["global science",null,null],"l4176":["Hamilton",null,null],"l4177":["Hanna Instruments",null,null],"l4178":["SANSYO",null,null],"l4179":["Cole Parmer",null,null],"l4180":["AS ONE",null,null],"l4181":["BM Equipment",null,null],"l4182":["NIKKATO",null,null],"l4183":["NICHIRYO",null,null],"l4184":["Tokyo Glass Kikai (TGK)",null,null],"l4185":["Visionmed",null,null],"l4186":["Tokyo Glass Kikai (TGK)",null,null],"l4187":["Heathrow Scientific",null,null],"l4188":["Tokyo Glass Kikai (TGK)",null,null],"l4189":["SANSYO",null,null],"l4190":["WHEATON",null,null],"l4191":["VIOLAMO",null,null],"l4192":["Simport",null,null],"l4193":["WHEATON",null,null],"l4194":["Thermo Scientific",null,null],"l4195":["EVER GREEN",null,null],"l4196":["Flon Industry",null,null],"l4197":["Thermo Scientific",null,null],"l4198":["Flon Industry",null,null],"l4199":["Flon Industry",null,null],"l4200":["Thinky",null,null],"l4201":["Merck Millipore",null,null],"l4202":["Hanna Instruments",null,null],"l4203":["Hanna Instruments",null,null],"l4204":["Kowa Optronics",null,null],"l4205":["Merck Millipore",null,null],"l4206":["LAICA",null,null],"l4207":["Merck Millipore",null,null],"l4208":["Merck Millipore",null,null],"l4209":["Sigma-Aldrich",null,null],"l4210":["KENIS",null,null],"l4211":["KENIS",null,null],"l4212":["KENIS",null,null],"l4213":["Merck Millipore",null,null],"l4214":["KENIS",null,null],"l4215":["Merck Millipore",null,null],"l4216":["Mitutoyo",null,null],"l4217":["Merck Millipore",null,null],"l4218":["RIDGID",null,null],"l4219":["Non Brand",null,null],"l4220":["Non Brand",null,null],"l4221":["OMM",null,null],"l4222":["Saitoh Kougaku",null,null],"l4223":["Thermo Fisher Scientific",null,null],"l4224":["Saitoh Kougaku",null,null],"l4225":["Saitoh Kougaku",null,null],"l4226":["Merck Millipore",null,null],"l4227":["Eppendorf",null,null],"l4228":["Ika Laboratories",null,null],"l4229":["Sanplatec",null,null],"l4230":["SANSYO",null,null],"l4231":["Tokyo Glass Kikai (TGK)",null,null],"l4232":["Miyamoto Riken Industry",null,null],"l4233":["Ika Laboratories",null,null],"l4234":["Merck Millipore",null,null],"l4235":["Eppendorf",null,null],"l4236":["Hanna Instruments",null,null],"l4237":["Ika Laboratories",null,null],"l4238":["Merck Millipore",null,null],"l4239":["OHAUS",null,null],"l4240":["WHEATON",null,null],"l4241":["SANSYO",null,null],"l4242":["Kartell",null,null],"l4243":["Merck Millipore",null,null],"l4244":["SANSYO",null,null],"l4245":["Thermo Fisher Scientific",null,null],"l4246":["Hanna Instruments",null,null],"l4247":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4248":["SANSYO",null,null],"l4249":["SANSYO",null,null],"l4251":["N-BIOTEK",null,null],"l4252":["Mitutoyo",null,null],"l4253":["AS ONE",null,null],"l4254":["Labnet",null,null],"l4255":["Merck (Merck Millipore)",null,null],"l4256":["Synthware",null,null],"l4257":["Kartell",null,null],"l4258":["OHAUS",null,null],"l4259":["Musashi Engineering",null,null],"l4260":["AS ONE",null,null],"l4261":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4262":["I.L.K. (IKEDA LENS INDUSTRIAL)",null,null],"l4263":["Cole Parmer",null,null],"l4264":["AS ONE",null,null],"l4265":["KENIS",null,null],"l4266":["Cole Parmer",null,null],"l4267":["DURAN",null,null],"l4268":["NIKKO (Nikko Hansen)",null,null],"l4269":["Cole Parmer",null,null],"l4270":["AS ONE",null,null],"l4271":["HIRSCHMANN",null,null],"l4272":["SANSYO",null,null],"l4273":["AS ONE",null,null],"l4274":["AS ONE",null,null],"l4275":["Ika Laboratories",null,null],"l4276":["AS ONE",null,null],"l4277":["Tokyo Glass Kikai (TGK)",null,null],"l4278":["Cole Parmer",null,null],"l4279":["AS ONE",null,null],"l4280":["AS ONE",null,null],"l4281":["AS ONE",null,null],"l4282":["AS ONE",null,null],"l4284":["TOYO LINT FREE",null,null],"l4285":["B-ONE",null,null],"l4287":["AS ONE",null,null],"l4288":["Tokyo Glass Kikai (TGK)",null,null],"l4289":["ESCO",null,null],"l4290":["AS ONE",null,null],"l4291":["VWR",null,null],"l4292":["Tokyo Glass Kikai (TGK)",null,null],"l4293":["ASPURE",null,null],"l4294":["Tokyo Glass Kikai (TGK)",null,null],"l4295":["EMS",null,null],"l4296":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4297":["Ika Laboratories",null,null],"l4298":["ISIS",null,null],"l4299":["SANSYO",null,null],"l4300":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4301":["ASPURE",null,null],"l4302":["GENIE",null,null],"l4303":["AS ONE",null,null],"l4304":["AS ONE",null,null],"l4305":["Sakae",null,null],"l4306":["NIKKO",null,null],"l4307":["Non Brand",null,null],"l4308":["SARTORIUS",null,null],"l4309":["Ika Laboratories",null,null],"l4310":["Ika Laboratories",null,null],"l4311":["Hanna Instruments",null,null],"l4312":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4313":["TRUSCO",null,null],"l4314":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4315":["SCHOTT DURAN",null,null],"l4316":["SUGICO",null,null],"l4317":["BioBase",null,null],"l4318":["AS ONE",null,null],"l4319":["SANSYO",null,null],"l4320":["SIBATA",null,null],"l4321":["Tokyo Glass Kikai (TGK)",null,null],"l4322":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4323":["SANSYO",null,null],"l4324":["SANSYO",null,null],"l4325":["OHAUS",null,null],"l4326":["SANSYO",null,null],"l4327":["ESCO",null,null],"l4328":["Merck Millipore",null,null],"l4329":["Cole Parmer",null,null],"l4330":["KENIS",null,null],"l4331":["Bohlender",null,null],"l4332":["Sanplatec",null,null],"l4333":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4334":["Euromex",null,null],"l4335":["Master Flex",null,null],"l4336":["Sampling Systems",null,null],"l4337":["Cole Parmer",null,null],"l4338":["AS ONE",null,null],"l4339":["USTM",null,null],"l4340":["Synthware",null,null],"l4341":["Tokyo Glass Kikai (TGK)",null,null],"l4342":["AS ONE",null,null],"l4343":["Cole Parmer",null,null],"l4344":["Synthware",null,null],"l4345":["AS ONE",null,null],"l4346":["Watson Marlow",null,null],"l4347":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4348":["Synthware",null,null],"l4349":["Merck Millipore",null,null],"l4350":["AS ONE",null,null],"l4351":["AS ONE",null,null],"l4352":["AS ONE",null,null],"l4353":["Cole Parmer",null,null],"l4354":["Synthware",null,null],"l4355":["AS ONE",null,null],"l4356":["AS ONE",null,null],"l4357":["Synthware",null,null],"l4358":["ESCO",null,null],"l4359":["CONSUSS",null,null],"l4360":["Cole Parmer",null,null],"l4361":["AS ONE",null,null],"l4362":["Masterflex",null,null],"l4363":["AS ONE",null,null],"l4364":["WHEATON",null,null],"l4365":["SANSYO",null,null],"l4366":["Non Brand",null,null],"l4367":["AS ONE",null,null],"l4368":["Merck Millipore",null,null],"l4369":["Cole Parmer",null,null],"l4370":["AS ONE",null,null],"l4371":["Master Flex",null,null],"l4372":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l4373":["Merck Millipore",null,null],"l4374":["AS ONE",null,null],"l4375":["MERCK",null,null],"l4376":["Cosmo Speed",null,null],"l4377":["VIOLAMO",null,null],"l4378":["AS ONE",null,null],"l4379":["Cosmo Speed",null,null],"l4380":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4381":["AS ONE",null,null],"l4382":["ESCO",null,null],"l4383":["Cosmo Speed",null,null],"l4384":["BOLL",null,null],"l4385":["Cole Parmer",null,null],"l4386":["Hettich",null,null],"l4387":["WHEATON",null,null],"l4388":["Cole Parmer",null,null],"l4389":["Glassco",null,null],"l4390":["OHAUS",null,null],"l4391":["Universal",null,null],"l4392":["KIMBLE KIMAX",null,null],"l4393":["YAMATO SCIENTIFIC",null,null],"l4394":["Julabo",null,null],"l4395":["AS ONE",null,null],"l4396":["Eppendorf",null,null],"l4397":["Proface",null,null],"l4398":["Ika Laboratories",null,null],"l4399":["TOKYO SCREEN",null,null],"l4400":["SANSYO",null,null],"l4401":["DURAN",null,null],"l4402":["SANSYO",null,null],"l4403":["Cole Parmer",null,null],"l4404":["SANKO",null,null],"l4405":["NICHIRYO",null,null],"l4406":["AS ONE",null,null],"l4407":["AS ONE",null,null],"l4408":["Non Brand",null,null],"l4410":["Tokyo Glass Kikai (TGK)",null,null],"l4411":["Drummond Scientific Company",null,null],"l4412":["SARTORIUS",null,null],"l4413":["Velp",null,null],"l4414":["NALGENE",null,null],"l4415":["OHAUS",null,null],"l4416":["Hettich",null,null],"l4418":["Tokyo Glass Kikai (TGK)",null,null],"l4419":["AS ONE",null,null],"l4420":["AS ONE",null,null],"l4421":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4423":["Tokyo Glass Kikai (TGK)",null,null],"l4424":["AS ONE",null,null],"l4426":["KENIS",null,null],"l4427":["Grace Bio-Labs",null,null],"l4428":["Hanna Instruments",null,null],"l4430":["SP SCIENCEWARE",null,null],"l4431":["KOKUYO",null,null],"l4432":["AS ONE",null,null],"l4434":["AS ONE",null,null],"l4435":["DELTA PURO",null,null],"l4436":["Nakamura Mfg.",null,null],"l4437":["SINKO",null,null],"l4438":["GL Sciences",null,null],"l4439":["AS ONE",null,null],"l4440":["Hanna Instruments",null,null],"l4442":["ADVANTECH",null,null],"l4443":["AS ONE",null,null],"l4444":["Cole Parmer",null,null],"l4445":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4447":["Sato VAC",null,null],"l4448":["Non Brand",null,null],"l4449":["AS ONE",null,null],"l4450":["Cole Parmer",null,null],"l4451":["Keyestudio",null,null],"l4452":["AS ONE",null,null],"l4453":["Mikropor",null,null],"l4454":["Merck Millipore",null,null],"l4455":["Kimia Market",null,null],"l4456":["Socorex",null,null],"l4457":["Advanced Instruments",null,null],"l4458":["DLAB",null,null],"l4459":["AS ONE",null,null],"l4460":["NAVIS",null,null],"l4461":["Merck Millipore",null,null],"l4463":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4464":["Tokyo Glass Kikai (TGK)",null,null],"l4465":["AS ONE",null,null],"l4466":["Eppendorf Research",null,null],"l4467":["Brand Scientific",null,null],"l4468":["AS ONE",null,null],"l4469":["AS ONE",null,null],"l4470":["Maskot",null,null],"l4471":["Ika Laboratories",null,null],"l4472":["Peak Instrument",null,null],"l4473":["AS ONE",null,null],"l4474":["Heidolph",null,null],"l4475":["Tokyo Glass Kikai (TGK)",null,null],"l4476":["Heidolph",null,null],"l4478":["AS ONE",null,null],"l4479":["AS ONE",null,null],"l4480":["Musashi Engineering",null,null],"l4481":["KENIS",null,null],"l4482":["PRIO",null,null],"l4483":["NUNC",null,null],"l4484":["AS ONE",null,null],"l4485":["Ika Laboratories",null,null],"l4486":["AS ONE",null,null],"l4487":["IWAKI (AGC Technoglass)",null,null],"l4488":["AS ONE",null,null],"l4489":["Merck (Merck Millipore)",null,null],"l4490":["OHAUS",null,null],"l4491":["ARAM",null,null],"l4492":["TRUSCO",null,null],"l4493":["AS ONE",null,null],"l4494":["Cole Parmer",null,null],"l4495":["SANSYO",null,null],"l4496":["GASTEC",null,null],"l4497":["SANSYO",null,null],"l4498":["Celltreat",null,null],"l4499":["Thermo Scientific",null,null],"l4500":["AS ONE",null,null],"l4501":["AS ONE",null,null],"l4503":["Tokyo Glass Kikai (TGK)",null,null],"l4504":["AS ONE",null,null],"l4505":["AS ONE",null,null],"l4506":["Tokyo Glass Kikai (TGK)",null,null],"l4507":["Tokyo Glass Kikai (TGK)",null,null],"l4508":["Tokyo Glass Kikai (TGK)",null,null],"l4509":["Tokyo Glass Kikai (TGK)",null,null],"l4510":["Velp",null,null],"l4511":["SANSYO",null,null],"l4512":["Youken Science",null,null],"l4513":["GILSON",null,null],"l4514":["OneMed",null,null],"l4515":["Tokyo Glass Kikai (TGK)",null,null],"l4516":["AS ONE",null,null],"l4517":["Velp",null,null],"l4518":["GILSON",null,null],"l4519":["KIRIYAMA Glass",null,null],"l4520":["Cosmo Speed",null,null],"l4521":["AS ONE",null,null],"l4522":["AS ONE",null,null],"l4523":["Cole Parmer",null,null],"l4524":["Merck Millipore",null,null],"l4525":["Merck Millipore",null,null],"l4526":["Cole Parmer",null,null],"l4527":["AS ONE",null,null],"l4528":["SANSYO",null,null],"l4529":["Musashi Engineering",null,null],"l4530":["KIRIYAMA Glass",null,null],"l4531":["Thermo Fisher Scientific",null,null],"l4532":["NIKKO",null,null],"l4533":["JOAN LAB",null,null],"l4534":["Cole Parmer",null,null],"l4535":["HERMLE",null,null],"l4536":["Ika Laboratories",null,null],"l4537":["AS ONE",null,null],"l4538":["AS ONE",null,null],"l4539":["SANSYO",null,null],"l4540":["Cosmo Speed",null,null],"l4541":["Merck Millipore",null,null],"l4542":["AS ONE",null,null],"l4543":["Simport",null,null],"l4544":["Sanplatec",null,null],"l4545":["Universal",null,null],"l4546":["OHAUS",null,null],"l4547":["Tokyo Glass Kikai (TGK)",null,null],"l4548":["SANKO",null,null],"l4549":["AS ONE",null,null],"l4550":["SANSYO",null,null],"l4551":["Dispolab",null,null],"l4552":["BOLL",null,null],"l4553":["Scilab",null,null],"l4554":["Bohlender",null,null],"l4555":["Sanplatec",null,null],"l4556":["Wilmad",null,null],"l4557":["Flon Industry",null,null],"l4559":["ROMER",null,null],"l4560":["TRUSCO",null,null],"l4561":["Thermo Fisher Scientific",null,null],"l4562":["Thermo Fisher Scientific",null,null],"l4563":["NALGENE",null,null],"l4564":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4565":["Schuett-Biotec",null,null],"l4566":["Thinky",null,null],"l4567":["WHEATON",null,null],"l4571":["OMM",null,null],"l4572":["AND",null,null],"l4573":["Batavialab",null,null],"l4574":["PUDAK SCIENTIFIC",null,null],"l4575":["AS ONE",null,null],"l4576":["ISIS",null,null],"l4577":["AS ONE",null,null],"l4579":["Tokyo Glass Kikai (TGK)",null,null],"l4580":["JEIO TECH",null,null],"l4583":["AS ONE",null,null],"l4584":["SANSYO",null,null],"l4585":["AS ONE",null,null],"l4589":["Faithful",null,null],"l4593":["AS ONE",null,null],"l4596":["Sakae",null,null],"l4597":["OHAUS",null,null],"l4598":["SP SCIENCEWARE",null,null],"l4599":["Ika Laboratories",null,null],"l4601":["OHAUS",null,null],"l4602":["Ika Laboratories",null,null],"l4603":["Merck Millipore",null,null],"l4605":["Cole Parmer",null,null],"l4606":["OHAUS",null,null],"l4612":["Non Brand",null,null],"l4614":["ESCO",null,null],"l4616":["Galfindo",null,null],"l4617":["Mitutoyo",null,null],"l4618":["AS ONE",null,null],"l4619":["Merck Millipore",null,null],"l4622":["AS ONE",null,null],"l4623":["AS ONE",null,null],"l4624":["AS ONE",null,null],"l4625":["Hikari",null,null],"l4626":["TERAOKA",null,null],"l4627":["Mitutoyo",null,null],"l4628":["Saitoh Kougaku",null,null],"l4629":["TRUSCO",null,null],"l4630":["Tokyo Glass Kikai (TGK)",null,null],"l4631":["Merck Millipore",null,null],"l4632":["Tokyo Glass Kikai (TGK)",null,null],"l4633":["AS ONE",null,null],"l4634":["VIDTEC",null,null],"l4635":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l4636":["Velp",null,null],"l4637":["Velp",null,null],"l4638":["Velp",null,null],"l4639":["Merck Millipore",null,null],"l4640":["Velp",null,null],"l4643":["Merck Millipore",null,null],"l4644":["Merck Millipore",null,null],"l4645":["Quickfit",null,null],"l4646":["Tokyo Glass Kikai (TGK)",null,null],"l4647":["Merck Millipore",null,null],"l4648":["VIDTEC",null,null],"l4649":["Merck Millipore",null,null],"l4650":["Velp",null,null],"l4651":["Velp",null,null],"l4652":["Merck Millipore",null,null],"l4653":["Merck Millipore",null,null],"l4654":["Merck Millipore",null,null],"l4655":["Sigma-Aldrich",null,null],"l4656":["AS ONE",null,null],"l4657":["SANSYO",null,null],"l4658":["Merck Millipore",null,null],"l4659":["Whirl-Pak",null,null],"l4660":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4661":["Master Flex",null,null],"l4662":["AS ONE",null,null],"l4663":["AS ONE",null,null],"l4664":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4666":["LAB SAFETY SUPPLY",null,null],"l4667":["BMBio",null,null],"l4668":["GLOBE SCIENTIFIC",null,null],"l4669":["AS ONE",null,null],"l4670":["Ika Laboratories",null,null],"l4671":["KENIS",null,null],"l4672":["Merck Millipore",null,null],"l4673":["BEL-ART",null,null],"l4674":["Benchmark Scientific",null,null],"l4676":["Velp",null,null],"l4677":["AS ONE",null,null],"l4678":["TRIO.BAS",null,null],"l4679":["Merck Millipore",null,null],"l4680":["Scienceware",null,null],"l4681":["Cole Parmer",null,null],"l4682":["TRUSCO",null,null],"l4683":["BOROSIL",null,null],"l4684":["Tokyo Glass Kikai (TGK)",null,null],"l4685":["Scienceware",null,null],"l4686":["OMM",null,null],"l4687":["AS ONE",null,null],"l4688":["AS ONE",null,null],"l4689":["JENCO",null,null],"l4690":["AS ONE",null,null],"l4691":["AS ONE",null,null],"l4692":["Merck Millipore",null,null],"l4693":["BOQU",null,null],"l4694":["Sigma-Aldrich",null,null],"l4695":["SANSYO",null,null],"l4696":["Merck Millipore",null,null],"l4697":["PYREX",null,null],"l4698":["Tokuyama",null,null],"l4699":["OHAUS",null,null],"l4700":["KENIS",null,null],"l4701":["AS ONE",null,null],"l4702":["SANSYO",null,null],"l4703":["AS ONE",null,null],"l4704":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4705":["AS ONE",null,null],"l4707":["Sigma-Aldrich",null,null],"l4708":["Thermo Fisher Scientific",null,null],"l4709":["Cole Parmer",null,null],"l4710":["AS ONE",null,null],"l4711":["Tokyo Glass Kikai (TGK)",null,null],"l4712":["Tokyo Glass Kikai (TGK)",null,null],"l4714":["ANDO KEIKI SEISAKUSHO",null,null],"l4715":["Tokyo Glass Kikai (TGK)",null,null],"l4716":["JENCO",null,null],"l4717":["BM Equipment",null,null],"l4718":["Cole Parmer",null,null],"l4719":["Thermo Scientific",null,null],"l4720":["LABCONCO",null,null],"l4721":["Biologix",null,null],"l4722":["Thermo Fisher Scientific",null,null],"l4723":["AS ONE",null,null],"l4724":["Azbil (Yamatake)",null,null],"l4725":["Mikropor",null,null],"l4726":["AS ONE",null,null],"l4727":["AS ONE",null,null],"l4728":["AS ONE",null,null],"l4729":["Koken",null,null],"l4730":["Merck Millipore",null,null],"l4731":["AS ONE",null,null],"l4732":["GENIE",null,null],"l4733":["PRESI",null,null],"l4734":["CORNING",null,null],"l4735":["AS ONE",null,null],"l4736":["AS ONE",null,null],"l4737":["Hirasawa",null,null],"l4738":["AS ONE",null,null],"l4739":["Allsheng",null,null],"l4740":["AS ONE",null,null],"l4741":["Tokyo Glass Kikai (TGK)",null,null],"l4742":["IWAKI (AGC Technoglass)",null,null],"l4743":["AS ONE",null,null],"l4744":["AZUMA",null,null],"l4745":["Tokyo Glass Kikai (TGK)",null,null],"l4746":["Tokyo Glass Kikai (TGK)",null,null],"l4747":["ISIS",null,null],"l4748":["CORNING",null,null],"l4749":["Cole Parmer",null,null],"l4750":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4751":["AS ONE",null,null],"l4752":["Tokyo Glass Kikai (TGK)",null,null],"l4753":["KIMBLE",null,null],"l4754":["AS ONE",null,null],"l4755":["Velp",null,null],"l4756":["Tokyo Glass Kikai (TGK)",null,null],"l4757":["LABCONCO",null,null],"l4758":["AS ONE",null,null],"l4759":["ASPURE",null,null],"l4761":["BOROSIL",null,null],"l4762":["Cole Parmer",null,null],"l4763":["Tokyo Glass Kikai (TGK)",null,null],"l4764":["SIWARE",null,null],"l4765":["Sakae",null,null],"l4766":["Niroku Seisakusho",null,null],"l4767":["Tokyo Glass Kikai (TGK)",null,null],"l4768":["CONSUSS",null,null],"l4769":["Stuart",null,null],"l4771":["Myzox",null,null],"l4772":["AS ONE",null,null],"l4773":["S.G.E",null,null],"l4774":["AS ONE",null,null],"l4775":["Tokyo Glass Kikai (TGK)",null,null],"l4776":["AS ONE",null,null],"l4777":["Heidolph",null,null],"l4778":["Tokyo Glass Kikai (TGK)",null,null],"l4779":["Ito Manufacturing (Crusher)",null,null],"l4780":["AS ONE",null,null],"l4781":["DLAB",null,null],"l4782":["PRESI",null,null],"l4783":["CONSUSS",null,null],"l4784":["Tokyo Glass Kikai (TGK)",null,null],"l4785":["JEIO TECH",null,null],"l4786":["AS ONE",null,null],"l4787":["PUDAK SCIENTIFIC",null,null],"l4788":["Sanplatec",null,null],"l4789":["Tokyo Glass Kikai (TGK)",null,null],"l4790":["JEIO TECH",null,null],"l4791":["BEL-ART",null,null],"l4792":["OHAUS",null,null],"l4793":["PUDAK SCIENTIFIC",null,null],"l4794":["KENIS",null,null],"l4795":["Buchi",null,null],"l4796":["PUDAK SCIENTIFIC",null,null],"l4797":["SANSYO",null,null],"l4798":["Tokyo Glass Kikai (TGK)",null,null],"l4799":["KENIS",null,null],"l4800":["Merck Millipore",null,null],"l4801":["PUDAK SCIENTIFIC",null,null],"l4803":["ADVANTEC",null,null],"l4804":["Non Brand",null,null],"l4805":["PUDAK SCIENTIFIC",null,null],"l4806":["AS ONE",null,null],"l4807":["Tokyo Glass Kikai (TGK)",null,null],"l4808":["AS ONE",null,null],"l4809":["PYREX",null,null],"l4810":["HARIO",null,null],"l4811":["Miyamoto Riken Industry",null,null],"l4812":["Cosmo Speed",null,null],"l4813":["OHAUS",null,null],"l4814":["HALDENWANGER",null,null],"l4815":["Miyamoto Riken Industry",null,null],"l4816":["AS ONE",null,null],"l4817":["ADVANTEC",null,null],"l4818":["Miyamoto Riken Industry",null,null],"l4819":["SARTORIUS",null,null],"l4820":["Sakurai",null,null],"l4821":["ROMER",null,null],"l4823":["ADVANTEC",null,null],"l4824":["BM Equipment",null,null],"l4825":["Myzox",null,null],"l4826":["AS ONE",null,null],"l4827":["ESCO",null,null],"l4828":["Heidolph",null,null],"l4829":["ROMER",null,null],"l4830":["PUDAK SCIENTIFIC",null,null],"l4831":["ADVANTEC",null,null],"l4832":["Myzox",null,null],"l4833":["Sakurai",null,null],"l4834":["ESCO",null,null],"l4835":["Scienceware",null,null],"l4836":["OMM",null,null],"l4838":["ADVANTEC",null,null],"l4839":["Sefram",null,null],"l4840":["Sampling Systems",null,null],"l4841":["ADVANTEC",null,null],"l4842":["Sigma-Aldrich",null,null],"l4843":["AS ONE",null,null],"l4844":["SANSYO",null,null],"l4845":["AS ONE",null,null],"l4847":["AS ONE",null,null],"l4850":["Merck Millipore",null,null],"l4851":["AS ONE",null,null],"l4852":["Non Brand",null,null],"l4853":["SANSYO",null,null],"l4854":["SANSYO",null,null],"l4856":["AS ONE",null,null],"l4857":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4858":["Galfindo",null,null],"l4859":["SANSYO",null,null],"l4860":["Maskot",null,null],"l4861":["AS ONE",null,null],"l4862":["Horiba",null,null],"l4863":["Tokyo Glass Kikai (TGK)",null,null],"l4864":["Heidolph",null,null],"l4865":["AS ONE",null,null],"l4866":["Ika Laboratories",null,null],"l4867":["AS ONE",null,null],"l4868":["BRAND",null,null],"l4869":["Rocker",null,null],"l4870":["AS ONE",null,null],"l4871":["KENIS",null,null],"l4872":["AS ONE",null,null],"l4873":["Robust",null,null],"l4874":["JEIO TECH",null,null],"l4876":["AS ONE",null,null],"l4877":["Nippon Paper Crecia",null,null],"l4879":["JEIO TECH",null,null],"l4880":["Leona",null,null],"l4881":["AS ONE",null,null],"l4882":["Euromex",null,null],"l4883":["AS ONE",null,null],"l4884":["VWR",null,null],"l4885":["Cole Parmer",null,null],"l4886":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4887":["IWAKI (AGC Technoglass)",null,null],"l4888":["WHEATON",null,null],"l4889":["JEIO TECH",null,null],"l4890":["AS ONE",null,null],"l4891":["Berkshire",null,null],"l4892":["AS ONE",null,null],"l4893":["Tokyo Glass Kikai (TGK)",null,null],"l4894":["AS ONE",null,null],"l4895":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4896":["SANSYO",null,null],"l4897":["AS ONE",null,null],"l4899":["AS ONE",null,null],"l4900":["AS ONE",null,null],"l4901":["Cole Parmer",null,null],"l4902":["AS ONE",null,null],"l4903":["Master Flex",null,null],"l4904":["IWAKI (AGC Technoglass)",null,null],"l4906":["AS ONE",null,null],"l4908":["Miyamoto Riken Industry",null,null],"l4909":["AS ONE",null,null],"l4910":["Merck Millipore",null,null],"l4911":["Non Brand",null,null],"l4912":["Tokyo Glass Kikai (TGK)",null,null],"l4913":["BEL-ART",null,null],"l4914":["AS ONE",null,null],"l4915":["ISIS",null,null],"l4916":["DLAB",null,null],"l4917":["Simport",null,null],"l4918":["SARTORIUS",null,null],"l4919":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4920":["AS ONE",null,null],"l4921":["Kartell",null,null],"l4922":["SARTORIUS",null,null],"l4923":["AS ONE",null,null],"l4924":["KOIZUMI SEIMA",null,null],"l4925":["Ika Laboratories",null,null],"l4926":["Cosmo Speed",null,null],"l4927":["Cole Parmer",null,null],"l4928":["SP SCIENCEWARE",null,null],"l4930":["Merck Millipore",null,null],"l4931":["Tokyo Glass Kikai (TGK)",null,null],"l4932":["ANDO KEIKI SEISAKUSHO",null,null],"l4933":["Mettler Toledo",null,null],"l4934":["Merck Millipore",null,null],"l4935":["AS ONE",null,null],"l4936":["PRIO",null,null],"l4937":["AS ONE",null,null],"l4938":["GASTEC",null,null],"l4939":["Master Flex",null,null],"l4940":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4941":["Hanna Instruments",null,null],"l4942":["Mikropor",null,null],"l4943":["Merck Millipore",null,null],"l4944":["Merck Millipore",null,null],"l4946":["Master Flex",null,null],"l4947":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4948":["AS ONE",null,null],"l4949":["Eppendorf",null,null],"l4950":["AS ONE",null,null],"l4951":["BRAND",null,null],"l4952":["Merck Millipore",null,null],"l4954":["KENIS",null,null],"l4955":["Mizuho Kasei",null,null],"l4956":["Merck Millipore",null,null],"l4957":["Merck Millipore",null,null],"l4958":["Master Flex",null,null],"l4959":["Mikropor",null,null],"l4960":["Merck Millipore",null,null],"l4961":["AS ONE",null,null],"l4962":["SARTORIUS",null,null],"l4963":["Merck Millipore",null,null],"l4964":["Merck Millipore",null,null],"l4965":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4966":["GASTEC",null,null],"l4967":["Merck Millipore",null,null],"l4968":["Tokyo Glass Kikai (TGK)",null,null],"l4969":["Master Flex",null,null],"l4970":["Synthware",null,null],"l4971":["Cole Parmer",null,null],"l4972":["SANSYO",null,null],"l4973":["Interscience",null,null],"l4974":["CITOTEST",null,null],"l4975":["ESCO",null,null],"l4976":["KENIS",null,null],"l4977":["OHAUS",null,null],"l4978":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l4979":["AS ONE",null,null],"l4980":["Merck Millipore",null,null],"l4981":["Hanna Instruments",null,null],"l4982":["Cole Parmer",null,null],"l4983":["BEL-ART",null,null],"l4984":["AS ONE",null,null],"l4985":["SANSYO",null,null],"l4986":["AS ONE",null,null],"l4987":["Cole Parmer",null,null],"l4989":["Thermo Scientific",null,null],"l4990":["Scienceware",null,null],"l4993":["Labtech",null,null],"l4994":["AS ONE",null,null],"l4995":["LOVIBOND",null,null],"l4996":["SANSYO",null,null],"l4997":["Thermo Fisher Scientific",null,null],"l4999":["ROMER",null,null],"l5003":["SANKO",null,null],"l5004":["KOKUYO",null,null],"l5005":["AS ONE",null,null],"l5006":["Scienceware",null,null],"l5007":["Tokyo Glass Kikai (TGK)",null,null],"l5008":["Tokyo Glass Kikai (TGK)",null,null],"l5009":["Anritsu",null,null],"l5010":["AS ONE",null,null],"l5011":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5012":["SANSYO",null,null],"l5014":["Merck Millipore",null,null],"l5015":["Hanna Instruments",null,null],"l5016":["Rocker",null,null],"l5017":["AS ONE",null,null],"l5018":["Merck Millipore",null,null],"l5019":["NARIKA",null,null],"l5020":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5021":["Tokyo Glass Kikai (TGK)",null,null],"l5022":["SEKISUI",null,null],"l5023":["Eschenbach",null,null],"l5024":["AS ONE",null,null],"l5025":["AS ONE",null,null],"l5026":["NARIKA",null,null],"l5027":["AS ONE",null,null],"l5028":["Merck Millipore",null,null],"l5029":["Merck Millipore",null,null],"l5030":["Merck Millipore",null,null],"l5031":["OHAUS",null,null],"l5032":["Sigma-Aldrich",null,null],"l5033":["ebro",null,null],"l5034":["BEL ENGINEERING",null,null],"l5035":["Non Brand",null,null],"l5036":["AS ONE",null,null],"l5037":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5038":["AS ONE",null,null],"l5039":["BEL ENGINEERING",null,null],"l5040":["AS ONE",null,null],"l5041":["Ika Laboratories",null,null],"l5042":["Benchmark Scientific",null,null],"l5043":["AS ONE",null,null],"l5044":["TRIO.BAS",null,null],"l5045":["Cole Parmer",null,null],"l5046":["Cole Parmer",null,null],"l5047":["SHOEI WORK'S",null,null],"l5048":["Merck Millipore",null,null],"l5049":["Sampling Systems",null,null],"l5050":["AS ONE",null,null],"l5051":["KOMYO RIKAGAKU KOGYO",null,null],"l5052":["BOROSIL",null,null],"l5053":["Nakabayashi",null,null],"l5054":["Burkle",null,null],"l5055":["Nitto Kagaku",null,null],"l5056":["KENIS",null,null],"l5057":["AS ONE",null,null],"l5058":["AS ONE",null,null],"l5059":["YAMATO SCIENTIFIC",null,null],"l5060":["SKC Instrument",null,null],"l5061":["Hanna Instruments",null,null],"l5062":["Cole Parmer",null,null],"l5063":["Merck Millipore",null,null],"l5064":["OHAUS",null,null],"l5065":["KENIS",null,null],"l5066":["NITTO",null,null],"l5067":["Merck Millipore",null,null],"l5068":["ESCO",null,null],"l5069":["AS ONE",null,null],"l5070":["ISIS",null,null],"l5071":["Kurita Water Industries",null,null],"l5072":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5073":["AS ONE",null,null],"l5074":["ESCO",null,null],"l5075":["Merck Millipore",null,null],"l5076":["Nakabayashi",null,null],"l5077":["KENIS",null,null],"l5078":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5079":["KENIS",null,null],"l5080":["Synthware",null,null],"l5081":["T.P.Giken",null,null],"l5082":["ICHINEN TASCO",null,null],"l5083":["TGK (Tokyo Glass Instruments)",null,null],"l5084":["SP SCIENCEWARE",null,null],"l5085":["TOKYO SCREEN",null,null],"l5086":["Eppendorf",null,null],"l5087":["TPP",null,null],"l5088":["Cole Parmer",null,null],"l5089":["Eppendorf",null,null],"l5090":["Heathrow Scientific",null,null],"l5091":["Nitto Kagaku",null,null],"l5092":["Burkle",null,null],"l5093":["Tokyo Glass Kikai (TGK)",null,null],"l5094":["Eppendorf",null,null],"l5095":["Tokyo Glass Kikai (TGK)",null,null],"l5096":["Tokyo Glass Kikai (TGK)",null,null],"l5097":["Tokyo Glass Kikai (TGK)",null,null],"l5099":["Kartell",null,null],"l5100":["Tokyo Glass Kikai (TGK)",null,null],"l5101":["Sanplatec",null,null],"l5102":["COLE-PARMER",null,null],"l5103":["KENIS",null,null],"l5104":["Tokyo Glass Kikai (TGK)",null,null],"l5105":["ELTRA",null,null],"l5106":["Tokyo Glass Kikai (TGK)",null,null],"l5107":["B-ONE",null,null],"l5108":["AS ONE",null,null],"l5109":["Master Flex",null,null],"l5111":["IWAKI",null,null],"l5112":["Wilmad",null,null],"l5113":["BRADY",null,null],"l5114":["Quickfit",null,null],"l5116":["Sanwa Enterprise",null,null],"l5117":["Leona",null,null],"l5118":["Stuart",null,null],"l5119":["AS ONE",null,null],"l5120":["Synthware",null,null],"l5122":["Synthware",null,null],"l5123":["Tokyo Glass Kikai (TGK)",null,null],"l5124":["Sigma-Aldrich",null,null],"l5125":["CC Mark (Nikkato)",null,null],"l5126":["AS ONE",null,null],"l5128":["Heathrow Scientific",null,null],"l5129":["Nitto Kinzoku Kogyo",null,null],"l5130":["OHAUS",null,null],"l5131":["Tokyo Glass Kikai (TGK)",null,null],"l5132":["AS ONE",null,null],"l5134":["AS ONE",null,null],"l5135":["Merck (Merck Millipore)",null,null],"l5136":["AS ONE",null,null],"l5137":["GOLDWIN",null,null],"l5138":["AS ONE",null,null],"l5139":["DURAN",null,null],"l5140":["Synthware",null,null],"l5141":["RS PRO",null,null],"l5142":["AS ONE",null,null],"l5143":["Ito Manufacturing (Crusher)",null,null],"l5144":["ESCO",null,null],"l5145":["Master Flex",null,null],"l5146":["AS ONE",null,null],"l5147":["Tokyo Glass Kikai (TGK)",null,null],"l5148":["Tokyo Glass Kikai (TGK)",null,null],"l5149":["Ika Laboratories",null,null],"l5150":["Allsheng",null,null],"l5151":["Tokyo Glass Kikai (TGK)",null,null],"l5152":["Tokyo Glass Kikai (TGK)",null,null],"l5153":["AS ONE",null,null],"l5154":["GOLDWIN",null,null],"l5155":["Grant Instrument",null,null],"l5156":["Tokyo Glass Kikai (TGK)",null,null],"l5157":["Tokyo Glass Kikai (TGK)",null,null],"l5158":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5159":["BEL-ART",null,null],"l5160":["WHEATON",null,null],"l5161":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5162":["Cole Parmer",null,null],"l5163":["Tokyo Glass Kikai (TGK)",null,null],"l5164":["Tokyo Glass Kikai (TGK)",null,null],"l5165":["AS ONE",null,null],"l5166":["Ika Laboratories",null,null],"l5167":["FUJIKIN",null,null],"l5168":["Tokyo Glass Kikai (TGK)",null,null],"l5169":["AS ONE",null,null],"l5171":["AS ONE",null,null],"l5172":["Cole Parmer",null,null],"l5173":["Tokyo Glass Kikai (TGK)",null,null],"l5174":["SEKISUI",null,null],"l5175":["Kotohira",null,null],"l5176":["AS ONE",null,null],"l5177":["NICHIRYO",null,null],"l5179":["Julabo",null,null],"l5180":["Thermo Fisher Scientific",null,null],"l5181":["AS ONE",null,null],"l5182":["Tokyo Glass Kikai (TGK)",null,null],"l5183":["BIORAD",null,null],"l5184":["Cole Parmer",null,null],"l5185":["CONSUSS",null,null],"l5186":["AS ONE",null,null],"l5187":["Nakamura Mfg.",null,null],"l5188":["Merck Millipore",null,null],"l5189":["Merck Millipore",null,null],"l5190":["Debika",null,null],"l5191":["Cole Parmer",null,null],"l5192":["arrow",null,null],"l5193":["SANSYO",null,null],"l5194":["DLAB",null,null],"l5195":["AS ONE",null,null],"l5196":["AS ONE",null,null],"l5198":["ULVAC",null,null],"l5199":["ISIS",null,null],"l5200":["KRISBOW",null,null],"l5201":["AS ONE",null,null],"l5202":["T.P.Giken",null,null],"l5203":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5204":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5206":["Biologix",null,null],"l5207":["SEKISUI",null,null],"l5208":["BEL-ART",null,null],"l5209":["AS ONE",null,null],"l5210":["Tokyo Glass Kikai (TGK)",null,null],"l5211":["AS ONE",null,null],"l5212":["Tokyo Glass Kikai (TGK)",null,null],"l5213":["Binder",null,null],"l5214":["Merck Millipore",null,null],"l5215":["AS ONE",null,null],"l5216":["Labnet",null,null],"l5217":["PRESI",null,null],"l5218":["Miyamoto Riken Industry",null,null],"l5219":["Cosmo Speed",null,null],"l5220":["JEIO TECH",null,null],"l5221":["Koken",null,null],"l5222":["Hanna Instruments",null,null],"l5223":["JEIO TECH",null,null],"l5224":["AS ONE",null,null],"l5226":["Non Brand",null,null],"l5227":["Non Brand",null,null],"l5228":["ANMO",null,null],"l5229":["DESCO",null,null],"l5231":["Azbil (Yamatake)",null,null],"l5232":["Ika Laboratories",null,null],"l5233":["AS ONE",null,null],"l5234":["Non Brand",null,null],"l5235":["Tokyo Glass Kikai (TGK)",null,null],"l5238":["Ika Laboratories",null,null],"l5239":["JEIO TECH",null,null],"l5241":["Yato",null,null],"l5242":["AS ONE",null,null],"l5243":["Grace Bio-Labs",null,null],"l5244":["BriskHeat",null,null],"l5246":["Cole Parmer",null,null],"l5247":["SANSYO",null,null],"l5249":["Sakae",null,null],"l5250":["GILSON",null,null],"l5251":["Musashi Engineering",null,null],"l5252":["Tokyo Glass Kikai (TGK)",null,null],"l5253":["YAMATO SCIENTIFIC",null,null],"l5254":["Coors",null,null],"l5255":["Ika Laboratories",null,null],"l5257":["Celltreat",null,null],"l5258":["SANSYO",null,null],"l5260":["Ika Laboratories",null,null],"l5262":["Tokyo Glass Kikai (TGK)",null,null],"l5264":["Rocker",null,null],"l5265":["Tokyo Glass Kikai (TGK)",null,null],"l5266":["Celltreat",null,null],"l5267":["Merck Millipore",null,null],"l5268":["SANSYO",null,null],"l5269":["AS ONE",null,null],"l5270":["Cosmo Speed",null,null],"l5271":["SANSYO",null,null],"l5272":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5273":["Cosmo Speed",null,null],"l5274":["Merck Millipore",null,null],"l5275":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5276":["Cole Parmer",null,null],"l5277":["Milwaukee Instrument",null,null],"l5278":["ERECTA",null,null],"l5279":["SANSYO",null,null],"l5280":["Tokyo Glass Kikai (TGK)",null,null],"l5281":["OHAUS",null,null],"l5282":["Hanna Instruments",null,null],"l5283":["Interscience",null,null],"l5284":["AS ONE",null,null],"l5285":["ULVAC",null,null],"l5286":["Merck Millipore",null,null],"l5287":["SANSYO",null,null],"l5288":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5289":["SARTORIUS",null,null],"l5290":["Socorex",null,null],"l5291":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5292":["BOROSIL",null,null],"l5295":["IWAKI (AGC Technoglass)",null,null],"l5296":["AS ONE",null,null],"l5297":["HI-LAND MP",null,null],"l5298":["Tokyo Glass Kikai (TGK)",null,null],"l5300":["YAMATO SCIENTIFIC",null,null],"l5301":["DLAB",null,null],"l5302":["Yato",null,null],"l5303":["ESCO",null,null],"l5304":["GLOBE SCIENTIFIC",null,null],"l5305":["Labtech",null,null],"l5306":["GILSON",null,null],"l5307":["Binder",null,null],"l5308":["AS ONE",null,null],"l5309":["YAMATO SCIENTIFIC",null,null],"l5310":["Bio Craft",null,null],"l5311":["BEL-ART",null,null],"l5312":["AS ONE",null,null],"l5313":["Thermo Fisher Scientific",null,null],"l5314":["AS ONE",null,null],"l5315":["YAMATO SCIENTIFIC",null,null],"l5316":["AS ONE",null,null],"l5318":["BriskHeat",null,null],"l5319":["AS ONE",null,null],"l5321":["IWAKI (AGC Technoglass)",null,null],"l5322":["Non Brand",null,null],"l5323":["SARTORIUS",null,null],"l5324":["AS ONE",null,null],"l5325":["AS ONE",null,null],"l5326":["AS ONE",null,null],"l5327":["AS ONE",null,null],"l5328":["KOMYO RIKAGAKU KOGYO",null,null],"l5329":["Yato",null,null],"l5330":["BM Equipment",null,null],"l5331":["AS ONE",null,null],"l5332":["Whatman",null,null],"l5333":["AS ONE",null,null],"l5334":["Binder",null,null],"l5335":["AS ONE",null,null],"l5336":["AS ONE",null,null],"l5337":["WHEATON",null,null],"l5339":["Eppendorf",null,null],"l5341":["ERECTA",null,null],"l5342":["Grace Bio-Labs",null,null],"l5343":["Whatman",null,null],"l5344":["SANSYO",null,null],"l5345":["KENIS",null,null],"l5346":["AS ONE",null,null],"l5347":["LAICA",null,null],"l5348":["AS ONE",null,null],"l5349":["GEA",null,null],"l5350":["Tokyo Glass Kikai (TGK)",null,null],"l5351":["Thermo Scientific",null,null],"l5352":["Labolytic",null,null],"l5353":["AS ONE",null,null],"l5354":["AS ONE",null,null],"l5355":["Labtech",null,null],"l5356":["Non Brand",null,null],"l5358":["Labtech",null,null],"l5359":["AS ONE",null,null],"l5360":["AS ONE",null,null],"l5361":["DURAN",null,null],"l5362":["ERECTA",null,null],"l5363":["Non Brand",null,null],"l5364":["Trend Sign",null,null],"l5365":["AS ONE",null,null],"l5366":["AS ONE",null,null],"l5367":["AS ONE",null,null],"l5368":["AS ONE",null,null],"l5369":["AS ONE",null,null],"l5370":["AS ONE",null,null],"l5372":["Tokyo Glass Kikai (TGK)",null,null],"l5373":["Anton Paar",null,null],"l5374":["Ika Laboratories",null,null],"l5377":["NARIKA",null,null],"l5378":["Nitto Kinzoku Kogyo",null,null],"l5379":["KENIS",null,null],"l5380":["Ika Laboratories",null,null],"l5381":["Non Brand",null,null],"l5382":["AS ONE",null,null],"l5384":["Non Brand",null,null],"l5385":["AS ONE",null,null],"l5386":["Non Brand",null,null],"l5387":["AS ONE",null,null],"l5388":["Tokyo Glass Kikai (TGK)",null,null],"l5389":["AS ONE",null,null],"l5390":["NAVIS",null,null],"l5391":["CC Mark (Nikkato)",null,null],"l5392":["Nitto Kinzoku Kogyo",null,null],"l5393":["BM Equipment",null,null],"l5394":["IWAKI (AGC Technoglass)",null,null],"l5395":["Drummond Scientific Company",null,null],"l5396":["Ozu",null,null],"l5397":["YAMATO SCIENTIFIC",null,null],"l5398":["Labware Charuzu",null,null],"l5399":["Scienceware",null,null],"l5400":["AS ONE",null,null],"l5401":["Ika Laboratories",null,null],"l5402":["Tokyo Glass Kikai (TGK)",null,null],"l5403":["TGK (Tokyo Glass Instruments)",null,null],"l5404":["Leona",null,null],"l5405":["Eppendorf",null,null],"l5406":["AS ONE",null,null],"l5407":["AS ONE",null,null],"l5408":["GENIE",null,null],"l5409":["AS ONE",null,null],"l5410":["AS ONE",null,null],"l5411":["Tokyo Glass Kikai (TGK)",null,null],"l5412":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5413":["KUSATSU",null,null],"l5414":["AS ONE",null,null],"l5415":["Tokyo Glass Kikai (TGK)",null,null],"l5416":["AS ONE",null,null],"l5417":["TOYO LINT FREE",null,null],"l5418":["COLE-PARMER",null,null],"l5419":["TOMY SEIKO",null,null],"l5420":["Cole Parmer",null,null],"l5421":["AS ONE",null,null],"l5422":["CONSUSS",null,null],"l5423":["Drummond Scientific Company",null,null],"l5424":["Cole Parmer",null,null],"l5425":["AS ONE",null,null],"l5426":["AS ONE",null,null],"l5427":["Merck Millipore",null,null],"l5428":["AS ONE",null,null],"l5429":["AS ONE",null,null],"l5430":["Nakabayashi",null,null],"l5431":["Merck Millipore",null,null],"l5432":["Sanplatec",null,null],"l5433":["AS ONE",null,null],"l5434":["AS ONE",null,null],"l5435":["N-BIOTEK",null,null],"l5436":["Merck Millipore",null,null],"l5437":["AS ONE",null,null],"l5438":["AS ONE",null,null],"l5439":["Non Brand",null,null],"l5440":["Cole Parmer",null,null],"l5441":["NITTO",null,null],"l5442":["AS ONE",null,null],"l5443":["SEKISUI",null,null],"l5444":["BRAND",null,null],"l5445":["Universal",null,null],"l5446":["Tokyo Glass Kikai (TGK)",null,null],"l5447":["Nissin Rika",null,null],"l5448":["AS ONE",null,null],"l5449":["MERCK",null,null],"l5450":["SANSYO",null,null],"l5451":["Tokyo Glass Kikai (TGK)",null,null],"l5452":["HALDENWANGER",null,null],"l5453":["Wilmad",null,null],"l5454":["Binder",null,null],"l5455":["Master Flex",null,null],"l5456":["Master Flex",null,null],"l5457":["ADVANTEC",null,null],"l5458":["BM Equipment",null,null],"l5459":["BRADY",null,null],"l5460":["IWAKI (AGC Technoglass)",null,null],"l5461":["Tokyo Glass Kikai (TGK)",null,null],"l5463":["Flon Industry",null,null],"l5464":["VWR",null,null],"l5465":["Universal",null,null],"l5466":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5467":["SANSYO",null,null],"l5468":["KENIS",null,null],"l5469":["ARTEC",null,null],"l5470":["ANMO",null,null],"l5471":["AS ONE",null,null],"l5472":["Hanna Instruments",null,null],"l5473":["AS ONE",null,null],"l5474":["Cole Parmer",null,null],"l5475":["Savillex",null,null],"l5476":["AS ONE",null,null],"l5477":["KOKUYO",null,null],"l5478":["SP SCIENCEWARE",null,null],"l5479":["KENIS",null,null],"l5480":["Edumedia",null,null],"l5481":["Simport",null,null],"l5482":["Cole Parmer",null,null],"l5483":["KENIS",null,null],"l5484":["Reagecon",null,null],"l5485":["TRUSCO",null,null],"l5486":["Benchmark Scientific",null,null],"l5487":["AS ONE",null,null],"l5488":["KENIS",null,null],"l5489":["Cole Parmer",null,null],"l5491":["AS ONE",null,null],"l5492":["NARIKA",null,null],"l5493":["NARIKA",null,null],"l5494":["AS ONE",null,null],"l5495":["NAVIS",null,null],"l5496":["KIRIYAMA Glass",null,null],"l5497":["AS ONE",null,null],"l5498":["AS ONE",null,null],"l5499":["PUDAK SCIENTIFIC",null,null],"l5500":["AS ONE",null,null],"l5501":["Cole Parmer",null,null],"l5502":["Advanced Instruments",null,null],"l5503":["B-ONE",null,null],"l5504":["OMM",null,null],"l5505":["AS ONE",null,null],"l5506":["AS ONE",null,null],"l5507":["Tokyo Glass Kikai (TGK)",null,null],"l5508":["Tokyo Glass Kikai (TGK)",null,null],"l5509":["Ika Laboratories",null,null],"l5510":["Tokyo Glass Kikai (TGK)",null,null],"l5511":["Tokyo Glass Kikai (TGK)",null,null],"l5512":["Labtare",null,null],"l5513":["HALDENWANGER",null,null],"l5514":["BEL-ART",null,null],"l5515":["AS ONE",null,null],"l5516":["Tokyo Glass Kikai (TGK)",null,null],"l5517":["Julabo",null,null],"l5518":["BEL ENGINEERING",null,null],"l5519":["YAMATO SCIENTIFIC",null,null],"l5521":["Sankyo Kuchou",null,null],"l5522":["Cole Parmer",null,null],"l5523":["Nitto Kinzoku Kogyo",null,null],"l5524":["Flon Industry",null,null],"l5526":["Tokyo Glass Kikai (TGK)",null,null],"l5527":["AS ONE",null,null],"l5528":["AS ONE",null,null],"l5529":["Ika Laboratories",null,null],"l5530":["Sigma-Aldrich",null,null],"l5531":["Thermo Fisher Scientific",null,null],"l5533":["MONOVATE (formerly Nitto Metal Industry)",null,null],"l5535":["ADVANTEC",null,null],"l5536":["Merck Millipore",null,null],"l5537":["Heathrow Scientific",null,null],"l5539":["ADVANTEC",null,null],"l5540":["TRUSCO",null,null],"l5541":["OHAUS",null,null],"l5542":["PUDAK SCIENTIFIC",null,null],"l5544":["ADVANTEC",null,null],"l5545":["GILSON",null,null],"l5546":["NALGENE",null,null],"l5547":["Tokyo Glass Kikai (TGK)",null,null],"l5548":["HomeMaster",null,null],"l5549":["Ika Laboratories",null,null],"l5550":["PerkinElmer",null,null],"l5551":["HALDENWANGER",null,null],"l5552":["ADVANTEC",null,null],"l5553":["Phenomenex",null,null],"l5554":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5555":["GOLDWIN",null,null],"l5556":["Reagecon",null,null],"l5557":["SANSYO",null,null],"l5558":["ADVANTEC",null,null],"l5559":["SARTORIUS",null,null],"l5560":["Cosmo Speed",null,null],"l5561":["OHAUS",null,null],"l5562":["BEL ENGINEERING",null,null],"l5563":["Merck Millipore",null,null],"l5565":["NICHIRYO",null,null],"l5566":["Non Brand",null,null],"l5567":["Tokyo Glass Kikai (TGK)",null,null],"l5568":["A-Gas Japan",null,null],"l5569":["ADVANTEC",null,null],"l5570":["Cosmo Speed",null,null],"l5571":["Ika Laboratories",null,null],"l5572":["Sampling Systems",null,null],"l5573":["ACE GLASS",null,null],"l5574":["ADVANTEC",null,null],"l5575":["Socorex",null,null],"l5576":["Nippon Paper Crecia",null,null],"l5577":["SANKO",null,null],"l5579":["ACE GLASS",null,null],"l5580":["Non Brand",null,null],"l5581":["OHAUS",null,null],"l5582":["KENIS",null,null],"l5583":["Scilab",null,null],"l5584":["ADVANTEC",null,null],"l5585":["Axygen",null,null],"l5586":["SANKO",null,null],"l5587":["Tokyo Glass Kikai (TGK)",null,null],"l5588":["AS ONE",null,null],"l5589":["ADVANTEC",null,null],"l5590":["SANSYO",null,null],"l5591":["Ika Laboratories",null,null],"l5592":["Koken",null,null],"l5593":["KOIZUMI SEIMA",null,null],"l5595":["SUNTEX",null,null],"l5596":["TOYO LINT FREE",null,null],"l5597":["TGK (Tokyo Glass Instruments)",null,null],"l5598":["ADVANTEC",null,null],"l5599":["Thermo Fisher Scientific",null,null],"l5600":["ANMO",null,null],"l5601":["Non Brand",null,null],"l5602":["ANMO",null,null],"l5603":["ANMO",null,null],"l5604":["Tokyo Glass Kikai (TGK)",null,null],"l5606":["AS ONE",null,null],"l5608":["Trend Sign",null,null],"l5609":["NIKKATO",null,null],"l5610":["Thermo Scientific",null,null],"l5611":["Trend Sign",null,null],"l5612":["Tokyo Glass Kikai (TGK)",null,null],"l5613":["Sampling Systems",null,null],"l5614":["Buchi",null,null],"l5615":["Tokyo Glass Kikai (TGK)",null,null],"l5616":["AS ONE",null,null],"l5617":["CC Mark (Nikkato)",null,null],"l5618":["Hanna Instruments",null,null],"l5619":["Tokyo Glass Kikai (TGK)",null,null],"l5620":["VWR",null,null],"l5621":["Cole Parmer",null,null],"l5622":["AS ONE",null,null],"l5623":["AS ONE",null,null],"l5626":["Waterplus",null,null],"l5627":["Cole Parmer",null,null],"l5628":["Custom",null,null],"l5630":["ANMO",null,null],"l5631":["YAMATO SCIENTIFIC",null,null],"l5632":["KOMYO RIKAGAKU KOGYO",null,null],"l5633":["DLAB",null,null],"l5634":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5635":["Heathrow Scientific",null,null],"l5636":["MSA",null,null],"l5637":["AS ONE",null,null],"l5638":["OneLab",null,null],"l5639":["AS ONE",null,null],"l5640":["DURAN",null,null],"l5641":["PYREX",null,null],"l5642":["AS ONE",null,null],"l5643":["Flon Industry",null,null],"l5644":["AS ONE",null,null],"l5645":["PRIO",null,null],"l5646":["AS ONE",null,null],"l5647":["Burkle",null,null],"l5648":["Ito Manufacturing (Crusher)",null,null],"l5649":["AS ONE",null,null],"l5650":["SANSYO",null,null],"l5651":["ABL",null,null],"l5652":["Ika Laboratories",null,null],"l5653":["Tokyo Glass Kikai (TGK)",null,null],"l5654":["AS ONE",null,null],"l5655":["KOKUYO",null,null],"l5656":["AS ONE",null,null],"l5657":["CORNING",null,null],"l5658":["Flon Industry",null,null],"l5659":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5660":["Cole Parmer",null,null],"l5661":["SP SCIENCEWARE",null,null],"l5662":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5663":["Non Brand",null,null],"l5664":["SANSYO",null,null],"l5665":["KOMYO RIKAGAKU KOGYO",null,null],"l5666":["AS ONE",null,null],"l5667":["AS ONE",null,null],"l5668":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5669":["Excel Scientific",null,null],"l5670":["Cosmo Speed",null,null],"l5671":["Binder",null,null],"l5672":["TGK (Tokyo Glass Instruments)",null,null],"l5673":["KENIS",null,null],"l5674":["AS ONE",null,null],"l5675":["AS ONE",null,null],"l5676":["AS ONE",null,null],"l5677":["Tokyo Glass Kikai (TGK)",null,null],"l5678":["AS ONE",null,null],"l5679":["SINKO",null,null],"l5680":["Tokyo Glass Kikai (TGK)",null,null],"l5681":["DURAN",null,null],"l5682":["Heathrow Scientific",null,null],"l5684":["AS ONE",null,null],"l5686":["Ika Laboratories",null,null],"l5689":["BOROSIL",null,null],"l5690":["TOKYO SCREEN",null,null],"l5691":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5693":["AS ONE",null,null],"l5694":["KENIS",null,null],"l5695":["AS ONE",null,null],"l5696":["Nitto Kagaku",null,null],"l5698":["Mitutoyo",null,null],"l5699":["BRAND",null,null],"l5700":["AS ONE",null,null],"l5702":["SANSYO",null,null],"l5703":["Ika Laboratories",null,null],"l5704":["BEL ENGINEERING",null,null],"l5706":["Heidolph",null,null],"l5707":["ABL",null,null],"l5708":["Non Brand",null,null],"l5709":["Heathrow Scientific",null,null],"l5711":["AS ONE",null,null],"l5714":["Galfindo",null,null],"l5715":["Yato",null,null],"l5716":["BIOSAN",null,null],"l5717":["AS ONE",null,null],"l5718":["Kotohira",null,null],"l5719":["Yato",null,null],"l5720":["BIOSAN",null,null],"l5721":["Yato",null,null],"l5722":["AS ONE",null,null],"l5724":["AS ONE",null,null],"l5725":["Eppendorf",null,null],"l5727":["Cole Parmer",null,null],"l5728":["Penguin Bleu",null,null],"l5729":["ELTRA",null,null],"l5730":["AS ONE",null,null],"l5731":["AS ONE",null,null],"l5733":["AS ONE",null,null],"l5734":["Azbil (Yamatake)",null,null],"l5735":["Sigma-Aldrich",null,null],"l5736":["AS ONE",null,null],"l5737":["AS ONE",null,null],"l5739":["KOMYO RIKAGAKU KOGYO",null,null],"l5740":["OHAUS",null,null],"l5743":["CONSUSS",null,null],"l5744":["AS ONE",null,null],"l5745":["IWAKI (AGC Technoglass)",null,null],"l5746":["Thermo Scientific",null,null],"l5747":["AS ONE",null,null],"l5748":["AS ONE",null,null],"l5749":["AS ONE",null,null],"l5750":["VELP SCIENTIFIC",null,null],"l5751":["CC Mark (Nikkato)",null,null],"l5752":["AS ONE",null,null],"l5754":["KENIS",null,null],"l5755":["Merck Millipore",null,null],"l5756":["AS ONE",null,null],"l5757":["AS ONE",null,null],"l5758":["Merck Millipore",null,null],"l5759":["Merck Millipore",null,null],"l5760":["Merck Millipore",null,null],"l5761":["PYREX",null,null],"l5762":["Merck Millipore",null,null],"l5763":["BRAND",null,null],"l5764":["Benchmark Scientific",null,null],"l5765":["AS ONE",null,null],"l5766":["AS ONE",null,null],"l5767":["AS ONE",null,null],"l5768":["Merck Millipore",null,null],"l5769":["OHAUS",null,null],"l5770":["AS ONE",null,null],"l5771":["AS ONE",null,null],"l5772":["KIRIYAMA Glass",null,null],"l5773":["SANSYO",null,null],"l5774":["NITTO",null,null],"l5775":["BRAND",null,null],"l5776":["Merck Millipore",null,null],"l5777":["Acura",null,null],"l5778":["Dino-Lite",null,null],"l5779":["Merck Millipore",null,null],"l5780":["Dino-Lite",null,null],"l5781":["Advanced Instruments",null,null],"l5782":["Euromex",null,null],"l5783":["Sampling Systems",null,null],"l5784":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l5785":["I.L.K. (IKEDA LENS INDUSTRIAL)",null,null],"l5787":["ELTRA",null,null],"l5788":["KENIS",null,null],"l5789":["Flon Industry",null,null],"l5790":["KENIS",null,null],"l5791":["Merck Millipore",null,null],"l5792":["ESCO",null,null],"l5794":["Synthware",null,null],"l5795":["ASTRO PRODUCTS",null,null],"l5796":["NARIKA",null,null],"l5797":["AS ONE",null,null],"l5798":["LABCONCO",null,null],"l5799":["Non Brand",null,null],"l5801":["Universal",null,null],"l5802":["SARTORIUS",null,null],"l5803":["Sampling Systems",null,null],"l5804":["NAVIS",null,null],"l5805":["AS ONE",null,null],"l5806":["AS ONE",null,null],"l5807":["AS ONE",null,null],"l5808":["Tokyo Glass Kikai (TGK)",null,null],"l5809":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5810":["HIRSCHMANN",null,null],"l5811":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5812":["Benchmark Scientific",null,null],"l5813":["AS ONE",null,null],"l5814":["Tokyo Glass Kikai (TGK)",null,null],"l5815":["JEIO TECH",null,null],"l5816":["SANKO",null,null],"l5817":["KENIS",null,null],"l5818":["Tokyo Glass Kikai (TGK)",null,null],"l5819":["Sanplatec",null,null],"l5820":["AS ONE",null,null],"l5821":["Eschenbach",null,null],"l5822":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5823":["TOKYO SCREEN",null,null],"l5824":["YAMATO SCIENTIFIC",null,null],"l5825":["JENCO",null,null],"l5826":["Cole Parmer",null,null],"l5827":["Mizuho Kasei",null,null],"l5828":["BRAND",null,null],"l5829":["SANSYO",null,null],"l5830":["Allsheng",null,null],"l5831":["Tokyo Glass Kikai (TGK)",null,null],"l5833":["AS ONE",null,null],"l5834":["AS ONE",null,null],"l5835":["AS ONE",null,null],"l5836":["YAMATO SCIENTIFIC",null,null],"l5837":["Binder",null,null],"l5838":["Non Brand",null,null],"l5839":["NARIKA",null,null],"l5841":["Nissin Rika",null,null],"l5842":["AS ONE",null,null],"l5843":["AS ONE",null,null],"l5844":["Cole Parmer",null,null],"l5845":["BM Equipment",null,null],"l5846":["AS ONE",null,null],"l5847":["Thermo Scientific",null,null],"l5848":["Benchmark Scientific",null,null],"l5850":["HERMLE",null,null],"l5851":["Duraline",null,null],"l5852":["EMS",null,null],"l5854":["AS ONE",null,null],"l5855":["Climbing",null,null],"l5856":["AS ONE",null,null],"l5858":["AS ONE",null,null],"l5859":["AS ONE",null,null],"l5860":["AS ONE",null,null],"l5861":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5862":["Cole Parmer",null,null],"l5863":["AS ONE",null,null],"l5864":["Nakabayashi",null,null],"l5865":["AS ONE",null,null],"l5866":["Cole Parmer",null,null],"l5867":["Non Brand",null,null],"l5868":["Tokyo Glass Kikai (TGK)",null,null],"l5869":["MTC BIO",null,null],"l5870":["Drummond Scientific Company",null,null],"l5871":["AS ONE",null,null],"l5872":["Yato",null,null],"l5873":["Whatman",null,null],"l5874":["Schuett-Biotec",null,null],"l5875":["DLAB",null,null],"l5876":["Non Brand",null,null],"l5877":["AS ONE",null,null],"l5878":["Drawell",null,null],"l5879":["AS ONE",null,null],"l5881":["USTM",null,null],"l5882":["Ika Laboratories",null,null],"l5883":["Non Brand",null,null],"l5884":["Maruemu",null,null],"l5886":["AS ONE",null,null],"l5888":["ANMO",null,null],"l5889":["Cole Parmer",null,null],"l5890":["Koeki",null,null],"l5891":["ARAM",null,null],"l5892":["AS ONE",null,null],"l5893":["AS ONE",null,null],"l5894":["Scienceware",null,null],"l5895":["AS ONE",null,null],"l5896":["SANSYO",null,null],"l5897":["AS ONE",null,null],"l5898":["Edumedia",null,null],"l5900":["Yato",null,null],"l5901":["Ika Laboratories",null,null],"l5903":["AS ONE",null,null],"l5904":["T.P.Giken",null,null],"l5905":["Non Brand",null,null],"l5906":["SINKO",null,null],"l5907":["BRAND",null,null],"l5908":["AS ONE",null,null],"l5909":["AMTAST",null,null],"l5912":["AS ONE",null,null],"l5913":["Faithful",null,null],"l5914":["Ika Laboratories",null,null],"l5915":["KENIS",null,null],"l5916":["AS ONE",null,null],"l5917":["Tokyo Glass Kikai (TGK)",null,null],"l5918":["AS ONE",null,null],"l5919":["AS ONE",null,null],"l5920":["SANSYO",null,null],"l5921":["Eschenbach",null,null],"l5922":["Merck Millipore",null,null],"l5923":["Benchmark Scientific",null,null],"l5924":["SPL Life Sciences",null,null],"l5925":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l5926":["Benchmark Scientific",null,null],"l5927":["Sampling Systems",null,null],"l5928":["ESCO",null,null],"l5929":["Merck Millipore",null,null],"l5930":["GILSON",null,null],"l5931":["ESCO",null,null],"l5932":["Hanna Instruments",null,null],"l5934":["GA International",null,null],"l5935":["Hanna Instruments",null,null],"l5936":["COLE-PARMER",null,null],"l5937":["GA International",null,null],"l5938":["NUNC",null,null],"l5940":["ELGA",null,null],"l5941":["Tokyo Glass Kikai (TGK)",null,null],"l5942":["YAMATO SCIENTIFIC",null,null],"l5943":["EMS",null,null],"l5944":["CC Mark (Nikkato)",null,null],"l5945":["HACH",null,null],"l5946":["LABCONCO",null,null],"l5947":["Tokyo Glass Kikai (TGK)",null,null],"l5948":["Benchmark Scientific",null,null],"l5949":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l5950":["AS ONE",null,null],"l5951":["Musashi Engineering",null,null],"l5952":["VELP SCIENTIFIC",null,null],"l5953":["Ika Laboratories",null,null],"l5954":["Tokyo Glass Kikai (TGK)",null,null],"l5955":["GLOBE SCIENTIFIC",null,null],"l5956":["Trend Sign",null,null],"l5957":["AS ONE",null,null],"l5958":["Buchi",null,null],"l5959":["Tokyo Glass Kikai (TGK)",null,null],"l5960":["Tokyo Glass Kikai (TGK)",null,null],"l5961":["Eppendorf Research",null,null],"l5962":["Cole Parmer",null,null],"l5963":["Schuett-Biotec",null,null],"l5964":["NIKKO",null,null],"l5965":["KOIZUMI SEIMA",null,null],"l5966":["Eppendorf Research",null,null],"l5967":["Tokyo Glass Kikai (TGK)",null,null],"l5968":["AS ONE",null,null],"l5969":["Tokyo Glass Kikai (TGK)",null,null],"l5970":["Visionmed",null,null],"l5971":["Heidolph",null,null],"l5972":["Tokyo Glass Kikai (TGK)",null,null],"l5973":["Nitto Kagaku",null,null],"l5974":["Heidolph",null,null],"l5975":["Usbeck",null,null],"l5976":["Tokyo Glass Kikai (TGK)",null,null],"l5977":["WHEATON",null,null],"l5978":["Non Brand",null,null],"l5979":["ISIS",null,null],"l5980":["Tokyo Glass Kikai (TGK)",null,null],"l5981":["OHAUS",null,null],"l5982":["Universal",null,null],"l5983":["Tokyo Glass Kikai (TGK)",null,null],"l5984":["BEL-ART",null,null],"l5985":["Hikari",null,null],"l5986":["Tokyo Glass Kikai (TGK)",null,null],"l5987":["Tokyo Glass Kikai (TGK)",null,null],"l5988":["IWAKI (AGC Technoglass)",null,null],"l5989":["YAMATO SCIENTIFIC",null,null],"l5990":["SANSYO",null,null],"l5991":["Schuett-Biotec",null,null],"l5992":["SANSYO",null,null],"l5993":["KOIZUMI SEIMA",null,null],"l5994":["Socorex",null,null],"l5995":["SANSYO",null,null],"l5996":["Thermo Fisher Scientific",null,null],"l5997":["Diversified Biotech",null,null],"l5998":["TERAOKA",null,null],"l5999":["IWAKI (AGC Technoglass)",null,null],"l6001":["JEIO TECH",null,null],"l6002":["Socorex",null,null],"l6003":["TRUSCO",null,null],"l6004":["Cole Parmer",null,null],"l6005":["ESCO",null,null],"l6006":["Master Flex",null,null],"l6007":["AS ONE",null,null],"l6008":["AS ONE",null,null],"l6009":["Tokyo Glass Kikai (TGK)",null,null],"l6010":["BRAND",null,null],"l6012":["AS ONE",null,null],"l6013":["Ika Laboratories",null,null],"l6014":["YSI",null,null],"l6015":["AS ONE",null,null],"l6016":["Tokyo Glass Kikai (TGK)",null,null],"l6017":["KENIS",null,null],"l6018":["Universal",null,null],"l6019":["AS ONE",null,null],"l6020":["YAMATO SCIENTIFIC",null,null],"l6021":["AS ONE",null,null],"l6022":["ASPURE",null,null],"l6023":["Synthware",null,null],"l6024":["AS ONE",null,null],"l6025":["Edumedia",null,null],"l6026":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6027":["AS ONE",null,null],"l6029":["Trend Sign",null,null],"l6030":["NARIKA",null,null],"l6032":["AS ONE",null,null],"l6033":["Tokyo Glass Kikai (TGK)",null,null],"l6035":["AS ONE",null,null],"l6036":["KENIS",null,null],"l6037":["Binder",null,null],"l6038":["AS ONE",null,null],"l6039":["Non Brand",null,null],"l6040":["AS ONE",null,null],"l6041":["Tokyo Glass Kikai (TGK)",null,null],"l6043":["AS ONE",null,null],"l6044":["Tokyo Glass Kikai (TGK)",null,null],"l6045":["Cole Parmer",null,null],"l6047":["AS ONE",null,null],"l6048":["SARTORIUS",null,null],"l6049":["AS ONE",null,null],"l6050":["Merck Millipore",null,null],"l6051":["Socorex",null,null],"l6052":["AS ONE",null,null],"l6053":["Merck Millipore",null,null],"l6054":["AS ONE",null,null],"l6055":["Merck Millipore",null,null],"l6056":["KENIS",null,null],"l6057":["Cole Parmer",null,null],"l6058":["AS ONE",null,null],"l6059":["Eppendorf",null,null],"l6060":["BRAND",null,null],"l6061":["DYNALON",null,null],"l6062":["AS ONE",null,null],"l6063":["Flon Industry",null,null],"l6064":["SANKO",null,null],"l6065":["DURAN",null,null],"l6066":["ISIS",null,null],"l6067":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6068":["OHAUS",null,null],"l6069":["AS ONE",null,null],"l6070":["AS ONE",null,null],"l6071":["OHAUS",null,null],"l6073":["SHIGEMI",null,null],"l6074":["Master Flex",null,null],"l6075":["AS ONE",null,null],"l6076":["Cole Parmer",null,null],"l6077":["SANSYO",null,null],"l6078":["AS ONE",null,null],"l6079":["SANSYO",null,null],"l6080":["ARTEC",null,null],"l6081":["AS ONE",null,null],"l6082":["Trend Sign",null,null],"l6083":["ARTEC",null,null],"l6084":["AS ONE",null,null],"l6085":["Heathrow Scientific",null,null],"l6086":["AS ONE",null,null],"l6087":["Eppendorf",null,null],"l6088":["Cole Parmer",null,null],"l6089":["SANSYO",null,null],"l6090":["AS ONE",null,null],"l6091":["SANSYO",null,null],"l6092":["GENIE",null,null],"l6093":["Nihon Freezer",null,null],"l6094":["SANSYO",null,null],"l6095":["AS ONE",null,null],"l6096":["Merck Millipore",null,null],"l6097":["AS ONE",null,null],"l6098":["OHAUS",null,null],"l6099":["YAMATO SCIENTIFIC",null,null],"l6100":["OHAUS",null,null],"l6101":["ESCO",null,null],"l6102":["WHEATON",null,null],"l6103":["AS ONE",null,null],"l6105":["ISIS",null,null],"l6107":["AS ONE",null,null],"l6108":["BM Equipment",null,null],"l6109":["Hamilton",null,null],"l6110":["Thermo Scientific",null,null],"l6111":["N-BIOTEK",null,null],"l6112":["Non Brand",null,null],"l6113":["KENIS",null,null],"l6115":["Duraline",null,null],"l6117":["TERAOKA",null,null],"l6118":["NORMAX",null,null],"l6119":["OMM",null,null],"l6120":["Biologix",null,null],"l6121":["AS ONE",null,null],"l6122":["CC Mark (Nikkato)",null,null],"l6123":["Non Brand",null,null],"l6124":["Tokyo Glass Kikai (TGK)",null,null],"l6125":["AS ONE",null,null],"l6126":["SANKO",null,null],"l6127":["SP SCIENCEWARE",null,null],"l6128":["KENIS",null,null],"l6129":["Sampling Systems",null,null],"l6130":["JEIO TECH",null,null],"l6131":["AS ONE",null,null],"l6132":["Eppendorf Research",null,null],"l6134":["AS ONE",null,null],"l6135":["Tokyo Glass Kikai (TGK)",null,null],"l6136":["Cole Parmer",null,null],"l6137":["Myzox",null,null],"l6138":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6139":["Mizuho Kasei",null,null],"l6140":["Hanna Instruments",null,null],"l6141":["Cosmo Speed",null,null],"l6142":["AS ONE",null,null],"l6143":["AS ONE",null,null],"l6144":["OHAUS",null,null],"l6145":["Hanna Instruments",null,null],"l6146":["Cole Parmer",null,null],"l6147":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6148":["ERECTA",null,null],"l6149":["KENIS",null,null],"l6150":["Sanplatec",null,null],"l6153":["BEL-ART",null,null],"l6155":["BM Equipment",null,null],"l6156":["AS ONE",null,null],"l6157":["KENIS",null,null],"l6158":["DLAB",null,null],"l6159":["AS ONE",null,null],"l6162":["Cole Parmer",null,null],"l6163":["KENIS",null,null],"l6164":["Merck Millipore",null,null],"l6165":["AS ONE",null,null],"l6166":["LAICA",null,null],"l6167":["Sankyo Kuchou",null,null],"l6168":["AS ONE",null,null],"l6169":["TAPE LOGIC",null,null],"l6170":["IWAKI (AGC Technoglass)",null,null],"l6171":["Ika Laboratories",null,null],"l6173":["Tokyo Glass Kikai (TGK)",null,null],"l6174":["Labware Charuzu",null,null],"l6175":["Drummond Scientific Company",null,null],"l6176":["Benchmark Scientific",null,null],"l6177":["Labware Charuzu",null,null],"l6178":["PYREX",null,null],"l6179":["AS ONE",null,null],"l6180":["Tokyo Glass Kikai (TGK)",null,null],"l6182":["AS ONE",null,null],"l6183":["Koken",null,null],"l6184":["AS ONE",null,null],"l6185":["Fluoroware",null,null],"l6186":["SANSYO",null,null],"l6187":["SANSYO",null,null],"l6188":["Horiba",null,null],"l6189":["KENIS",null,null],"l6190":["Non Brand",null,null],"l6191":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6192":["Labolytic",null,null],"l6193":["AS ONE",null,null],"l6194":["AS ONE",null,null],"l6195":["Tokyo Glass Kikai (TGK)",null,null],"l6196":["Ika Laboratories",null,null],"l6197":["GOLDWIN",null,null],"l6198":["Sigma-Aldrich",null,null],"l6199":["AS ONE",null,null],"l6201":["ADVANTEC",null,null],"l6202":["Cole Parmer",null,null],"l6203":["ADVANTECH",null,null],"l6206":["KENIS",null,null],"l6208":["BRAND",null,null],"l6209":["Sakae",null,null],"l6210":["AS ONE",null,null],"l6213":["Penguin Bleu",null,null],"l6216":["OHAUS",null,null],"l6217":["ESCO",null,null],"l6218":["A-Gas Japan (formerly FUSO)",null,null],"l6219":["Tokyo Glass Kikai (TGK)",null,null],"l6220":["Cosmo Speed",null,null],"l6221":["AS ONE",null,null],"l6222":["BOROSIL",null,null],"l6223":["N-BIOTEK",null,null],"l6224":["KENIS",null,null],"l6225":["KENIS",null,null],"l6226":["Hanna Instruments",null,null],"l6228":["ABL",null,null],"l6229":["AS ONE",null,null],"l6230":["AS ONE",null,null],"l6231":["Merck Millipore",null,null],"l6232":["AS ONE",null,null],"l6233":["AS ONE",null,null],"l6234":["SANSYO",null,null],"l6235":["SANSYO",null,null],"l6236":["Merck Millipore",null,null],"l6237":["Advanced Instruments",null,null],"l6238":["Eschenbach",null,null],"l6239":["AS ONE",null,null],"l6240":["AS ONE",null,null],"l6241":["AS ONE",null,null],"l6242":["ESCO",null,null],"l6243":["PENTAIR/EVERPURE",null,null],"l6244":["Scienceware",null,null],"l6245":["BOROSIL",null,null],"l6246":["TRUSCO",null,null],"l6247":["GILSON",null,null],"l6248":["Non Brand",null,null],"l6249":["SP SCIENCEWARE",null,null],"l6250":["SMC",null,null],"l6251":["Hanna Instruments",null,null],"l6252":["AS ONE",null,null],"l6253":["SANSYO",null,null],"l6254":["ANMO",null,null],"l6255":["AS ONE",null,null],"l6256":["Tokyo Glass Kikai (TGK)",null,null],"l6257":["Eppendorf",null,null],"l6258":["Flon Industry",null,null],"l6259":["TGK (Tokyo Glass Instruments)",null,null],"l6260":["Tokyo Glass Kikai (TGK)",null,null],"l6261":["AS ONE",null,null],"l6262":["AS ONE",null,null],"l6263":["Sampling Systems",null,null],"l6264":["AS ONE",null,null],"l6265":["AS ONE",null,null],"l6266":["Tokyo Glass Kikai (TGK)",null,null],"l6267":["Cole Parmer",null,null],"l6268":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6269":["SANSYO",null,null],"l6270":["AS ONE",null,null],"l6271":["VITLAB",null,null],"l6272":["Benchmark Scientific",null,null],"l6273":["OHAUS",null,null],"l6274":["AS ONE",null,null],"l6275":["GOLDWIN",null,null],"l6276":["AS ONE",null,null],"l6277":["Hettich",null,null],"l6278":["AS ONE",null,null],"l6279":["IWAKI (AGC Technoglass)",null,null],"l6280":["Tokyo Glass Kikai (TGK)",null,null],"l6281":["KIRIYAMA Glass",null,null],"l6282":["AS ONE",null,null],"l6284":["A-Gas Japan (formerly FUSO)",null,null],"l6285":["AS ONE",null,null],"l6287":["PRIO",null,null],"l6288":["HIRSCHMANN",null,null],"l6289":["HERMLE",null,null],"l6290":["Tokyo Glass Kikai (TGK)",null,null],"l6291":["SANSYO",null,null],"l6292":["IWAKI (AGC Technoglass)",null,null],"l6293":["JEIO TECH",null,null],"l6294":["DURAN",null,null],"l6296":["SANSYO",null,null],"l6297":["Merck Millipore",null,null],"l6298":["Thermo Fisher Scientific",null,null],"l6299":["Maruemu",null,null],"l6300":["Cole Parmer",null,null],"l6301":["Merck Millipore",null,null],"l6302":["Sakae",null,null],"l6303":["Nitta",null,null],"l6304":["OneLab",null,null],"l6305":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6306":["Merck Millipore",null,null],"l6307":["AS ONE",null,null],"l6308":["BRAND",null,null],"l6309":["TRUSCO",null,null],"l6310":["AS ONE",null,null],"l6311":["ROMER",null,null],"l6312":["Cole Parmer",null,null],"l6313":["Cole Parmer",null,null],"l6314":["Burkle",null,null],"l6315":["HOZAN",null,null],"l6316":["OHAUS",null,null],"l6317":["Hirasawa",null,null],"l6318":["Tokyo Glass Kikai (TGK)",null,null],"l6319":["Cole Parmer",null,null],"l6320":["Vacuubrand",null,null],"l6321":["AS ONE",null,null],"l6322":["AS ONE",null,null],"l6323":["NAVIS",null,null],"l6324":["Ika Laboratories",null,null],"l6325":["Rocker",null,null],"l6327":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6329":["Kotohira",null,null],"l6331":["Myzox",null,null],"l6332":["AS ONE",null,null],"l6333":["PRESI",null,null],"l6334":["ISIS",null,null],"l6335":["BioBase",null,null],"l6336":["AS ONE",null,null],"l6337":["Sakae",null,null],"l6339":["Non Brand",null,null],"l6340":["Koeki",null,null],"l6341":["Grace Bio-Labs",null,null],"l6342":["Tokyo Glass Kikai (TGK)",null,null],"l6343":["Non Brand",null,null],"l6344":["AS ONE",null,null],"l6345":["ARAM",null,null],"l6346":["ADVANTEC",null,null],"l6347":["Non Brand",null,null],"l6348":["GEA",null,null],"l6349":["AS ONE",null,null],"l6350":["CONSUSS",null,null],"l6352":["AS ONE",null,null],"l6353":["Horiba",null,null],"l6354":["Cole Parmer",null,null],"l6355":["Tokyo Glass Kikai (TGK)",null,null],"l6356":["TRUSCO",null,null],"l6357":["FAVORIT",null,null],"l6358":["DURAN",null,null],"l6359":["Tokyo Glass Kikai (TGK)",null,null],"l6360":["ADVANTEC",null,null],"l6364":["ADVANTEC",null,null],"l6368":["AS ONE",null,null],"l6369":["AS ONE",null,null],"l6370":["AS ONE",null,null],"l6371":["Milwaukee Instrument",null,null],"l6372":["KENIS",null,null],"l6373":["Tokyo Glass Kikai (TGK)",null,null],"l6376":["DKK TOA",null,null],"l6377":["Thermo Scientific",null,null],"l6378":["AS ONE",null,null],"l6379":["Tokyo Glass Kikai (TGK)",null,null],"l6380":["AS ONE",null,null],"l6381":["BioBase",null,null],"l6384":["AS ONE",null,null],"l6385":["Merck Millipore",null,null],"l6387":["Thermo Fisher Scientific",null,null],"l6388":["IDEAL-TEK",null,null],"l6389":["AS ONE",null,null],"l6390":["DELTA PURO",null,null],"l6391":["AS ONE",null,null],"l6392":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6394":["CC Mark (Nikkato)",null,null],"l6396":["Musashi Engineering",null,null],"l6397":["PRIO",null,null],"l6398":["Tokyo Glass Kikai (TGK)",null,null],"l6399":["Batavialab",null,null],"l6400":["IWAKI (AGC Technoglass)",null,null],"l6401":["Hikari",null,null],"l6402":["AS ONE",null,null],"l6403":["Cole Parmer",null,null],"l6404":["Yamato",null,null],"l6405":["DURAN",null,null],"l6406":["AS ONE",null,null],"l6407":["AS ONE",null,null],"l6408":["Merck Millipore",null,null],"l6409":["AS ONE",null,null],"l6410":["AS ONE",null,null],"l6411":["Merck Millipore",null,null],"l6412":["SANSYO",null,null],"l6413":["SARTORIUS",null,null],"l6414":["BioBase",null,null],"l6415":["NAVIS",null,null],"l6416":["DLAB",null,null],"l6417":["Koken",null,null],"l6418":["AS ONE",null,null],"l6419":["SANSYO",null,null],"l6420":["TGK (Tokyo Glass Instruments)",null,null],"l6421":["Yato",null,null],"l6422":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6423":["TPP",null,null],"l6424":["Sanplatec",null,null],"l6425":["Tokyo Glass Kikai (TGK)",null,null],"l6426":["NIKKATO",null,null],"l6427":["Eppendorf",null,null],"l6428":["LLG Labware",null,null],"l6429":["Tokyo Glass Kikai (TGK)",null,null],"l6430":["AS ONE",null,null],"l6431":["Tokyo Glass Kikai (TGK)",null,null],"l6432":["GILSON",null,null],"l6433":["Cosmo Speed",null,null],"l6434":["Qorpak",null,null],"l6435":["Tokyo Glass Kikai (TGK)",null,null],"l6436":["Leona",null,null],"l6437":["monotaro",null,null],"l6438":["Sanplatec",null,null],"l6439":["Tokyo Glass Kikai (TGK)",null,null],"l6440":["Tokyo Glass Kikai (TGK)",null,null],"l6441":["Tokyo Glass Kikai (TGK)",null,null],"l6442":["Tokyo Glass Kikai (TGK)",null,null],"l6443":["Tokyo Glass Kikai (TGK)",null,null],"l6444":["Tokyo Glass Kikai (TGK)",null,null],"l6445":["Burkle",null,null],"l6446":["Tokyo Glass Kikai (TGK)",null,null],"l6447":["Tokyo Glass Kikai (TGK)",null,null],"l6448":["MERCK",null,null],"l6449":["Hettich",null,null],"l6450":["Grace Bio-Labs",null,null],"l6451":["Tokyo Glass Kikai (TGK)",null,null],"l6452":["Tokyo Glass Kikai (TGK)",null,null],"l6453":["AS ONE",null,null],"l6454":["Merck Millipore",null,null],"l6455":["AS ONE",null,null],"l6456":["AS ONE",null,null],"l6457":["FAVORIT",null,null],"l6458":["AS ONE",null,null],"l6459":["AS ONE",null,null],"l6460":["NARIKA",null,null],"l6461":["AS ONE",null,null],"l6462":["SKC Instrument",null,null],"l6463":["AS ONE",null,null],"l6464":["KENIS",null,null],"l6465":["ISIS",null,null],"l6466":["Eschenbach",null,null],"l6467":["Hanna Instruments",null,null],"l6468":["Horiba",null,null],"l6469":["Socorex",null,null],"l6470":["Supertek",null,null],"l6471":["RS PRO",null,null],"l6472":["Hanna Instruments",null,null],"l6473":["ARTEC",null,null],"l6474":["Koken",null,null],"l6475":["ISIS",null,null],"l6476":["SANSYO",null,null],"l6477":["SANSYO",null,null],"l6478":["Sanplatec",null,null],"l6479":["Schuett-Biotec",null,null],"l6481":["Visionmed",null,null],"l6482":["HERMLE",null,null],"l6483":["Thermo Fisher Scientific",null,null],"l6484":["Qorpak",null,null],"l6485":["Heidolph",null,null],"l6486":["Merck (Merck Millipore)",null,null],"l6487":["SP SCIENCEWARE",null,null],"l6488":["SANSYO",null,null],"l6489":["Tokyo Glass Kikai (TGK)",null,null],"l6490":["Heidolph",null,null],"l6491":["Miyamoto Riken Industry",null,null],"l6492":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6493":["AS ONE",null,null],"l6494":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6495":["Hettich",null,null],"l6496":["Mizuho Kasei",null,null],"l6497":["AS ONE",null,null],"l6498":["IWAKI (AGC Technoglass)",null,null],"l6499":["Tokyo Glass Kikai (TGK)",null,null],"l6500":["Cole Parmer",null,null],"l6501":["LAICA",null,null],"l6502":["ELTRA",null,null],"l6503":["KENIS",null,null],"l6504":["SARSTEDT",null,null],"l6506":["ROMER",null,null],"l6507":["PUDAK SCIENTIFIC",null,null],"l6508":["ARAM",null,null],"l6509":["AS ONE",null,null],"l6510":["OHAUS",null,null],"l6511":["AS ONE",null,null],"l6512":["Socorex",null,null],"l6513":["Master Flex",null,null],"l6514":["MONOVATE (formerly Nitto Metal Industry)",null,null],"l6515":["Paul Marienfeld",null,null],"l6516":["Tokyo Glass Kikai (TGK)",null,null],"l6517":["Paul Marienfeld",null,null],"l6518":["RISU",null,null],"l6519":["Heathrow Scientific",null,null],"l6520":["Thermo Fisher Scientific",null,null],"l6521":["RS PRO",null,null],"l6522":["TRUSCO",null,null],"l6523":["SEKIYA",null,null],"l6524":["SANSYO",null,null],"l6525":["VITLAB",null,null],"l6526":["SP SCIENCEWARE",null,null],"l6527":["Eppendorf",null,null],"l6529":["Leona",null,null],"l6530":["SANSYO",null,null],"l6531":["Savillex",null,null],"l6532":["AS ONE",null,null],"l6533":["Schuett-Biotec",null,null],"l6534":["Eppendorf",null,null],"l6535":["Hanna Instruments",null,null],"l6536":["Cole Parmer",null,null],"l6537":["ARAM",null,null],"l6538":["Perkin Elmer",null,null],"l6539":["AS ONE",null,null],"l6540":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6541":["Merck (Merck Millipore)",null,null],"l6542":["CORNING",null,null],"l6543":["Hanna Instruments",null,null],"l6545":["AS ONE",null,null],"l6546":["Horiba",null,null],"l6547":["AS ONE",null,null],"l6548":["Merck Millipore",null,null],"l6549":["AS ONE",null,null],"l6551":["TERAOKA",null,null],"l6552":["AS ONE",null,null],"l6553":["AS ONE",null,null],"l6554":["Tokyo Glass Kikai (TGK)",null,null],"l6555":["Eppendorf Research",null,null],"l6556":["TGK (Tokyo Glass Instruments)",null,null],"l6557":["AS ONE",null,null],"l6558":["SANSYO",null,null],"l6559":["CC Mark (Nikkato)",null,null],"l6560":["AS ONE",null,null],"l6562":["GOLDWIN",null,null],"l6563":["CC Mark (Nikkato)",null,null],"l6564":["Non Brand",null,null],"l6565":["Cole Parmer",null,null],"l6566":["GENIE",null,null],"l6567":["AS ONE",null,null],"l6568":["DURAN",null,null],"l6569":["Rainin",null,null],"l6570":["AS ONE",null,null],"l6571":["Tokyo Glass Kikai (TGK)",null,null],"l6573":["AS ONE",null,null],"l6574":["Non Brand",null,null],"l6575":["Tokyo Glass Kikai (TGK)",null,null],"l6577":["RS PRO",null,null],"l6578":["Finetech",null,null],"l6579":["AS ONE",null,null],"l6581":["Tokyo Glass Kikai (TGK)",null,null],"l6582":["Tokyo Glass Kikai (TGK)",null,null],"l6583":["AS ONE",null,null],"l6584":["Labtare",null,null],"l6585":["AS ONE",null,null],"l6586":["GENIE",null,null],"l6587":["AS ONE",null,null],"l6588":["monotaro",null,null],"l6589":["Tokyo Glass Kikai (TGK)",null,null],"l6590":["WHEATON",null,null],"l6591":["Tokyo Glass Kikai (TGK)",null,null],"l6592":["AS ONE",null,null],"l6593":["KOKUYO",null,null],"l6594":["COLE-PARMER",null,null],"l6595":["YAMATO SCIENTIFIC",null,null],"l6596":["Usbeck",null,null],"l6597":["Tokyo Glass Kikai (TGK)",null,null],"l6598":["Sankyo Kuchou",null,null],"l6599":["KIRIYAMA Glass",null,null],"l6600":["AS ONE",null,null],"l6601":["Tokyo Glass Kikai (TGK)",null,null],"l6602":["AS ONE",null,null],"l6603":["AS ONE",null,null],"l6604":["AS ONE",null,null],"l6605":["AS ONE",null,null],"l6606":["AS ONE",null,null],"l6607":["Tokyo Glass Kikai (TGK)",null,null],"l6608":["Tokyo Glass Kikai (TGK)",null,null],"l6609":["DURAN",null,null],"l6610":["KOKUYO",null,null],"l6612":["TAIKA",null,null],"l6613":["Cosmo Speed",null,null],"l6614":["Thermo Fisher Scientific",null,null],"l6615":["SINKO",null,null],"l6616":["SANSYO",null,null],"l6617":["SANSYO",null,null],"l6618":["AS ONE",null,null],"l6619":["Savillex",null,null],"l6621":["AS ONE",null,null],"l6622":["Cole Parmer",null,null],"l6623":["NIKKATO",null,null],"l6625":["Eppendorf",null,null],"l6627":["AS ONE",null,null],"l6629":["AS ONE",null,null],"l6630":["AS ONE",null,null],"l6631":["Hygiena",null,null],"l6632":["Sanplatec",null,null],"l6634":["Ika Laboratories",null,null],"l6635":["BM Equipment",null,null],"l6636":["Merck Millipore",null,null],"l6637":["RS PRO",null,null],"l6638":["Penguin Bleu",null,null],"l6639":["CORNING",null,null],"l6643":["Merck (Merck Millipore)",null,null],"l6644":["COLE-PARMER",null,null],"l6645":["Thermo Scientific",null,null],"l6646":["Tokyo Glass Kikai (TGK)",null,null],"l6647":["SANSYO",null,null],"l6649":["Thermo Scientific",null,null],"l6650":["Merck Millipore",null,null],"l6651":["AS ONE",null,null],"l6652":["Ika Laboratories",null,null],"l6653":["KIMBLE",null,null],"l6654":["Cole Parmer",null,null],"l6655":["KIRIYAMA Glass",null,null],"l6656":["Master Flex",null,null],"l6657":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6658":["AS ONE",null,null],"l6659":["Flon Industry",null,null],"l6660":["ESCO",null,null],"l6661":["Simport",null,null],"l6662":["Cole Parmer",null,null],"l6663":["AS ONE",null,null],"l6664":["AS ONE",null,null],"l6665":["Asecos",null,null],"l6666":["CC Mark (Nikkato)",null,null],"l6667":["Universal",null,null],"l6668":["Cole Parmer",null,null],"l6669":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6670":["Cole Parmer",null,null],"l6671":["KIRIYAMA Glass",null,null],"l6672":["Tokyo Glass Kikai (TGK)",null,null],"l6673":["Eschenbach",null,null],"l6674":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6675":["AS ONE",null,null],"l6676":["Non Brand",null,null],"l6677":["Cole Parmer",null,null],"l6678":["HI-LAND MP",null,null],"l6679":["Cole Parmer",null,null],"l6680":["Merck Millipore",null,null],"l6681":["ESCO",null,null],"l6682":["BRADY",null,null],"l6683":["AS ONE",null,null],"l6684":["AS ONE",null,null],"l6685":["AS ONE",null,null],"l6686":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6687":["Drawell",null,null],"l6688":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6689":["AS ONE",null,null],"l6690":["Eppendorf",null,null],"l6691":["Tokyo Glass Kikai (TGK)",null,null],"l6692":["Tokyo Glass Kikai (TGK)",null,null],"l6693":["Tokyo Glass Kikai (TGK)",null,null],"l6694":["Tokyo Glass Kikai (TGK)",null,null],"l6695":["Tokyo Glass Kikai (TGK)",null,null],"l6696":["Universal",null,null],"l6697":["DURAN",null,null],"l6698":["AS ONE",null,null],"l6699":["Buchi",null,null],"l6700":["DURAN",null,null],"l6701":["Socorex",null,null],"l6702":["Tokyo Glass Kikai (TGK)",null,null],"l6703":["ANDO KEIKI SEISAKUSHO",null,null],"l6704":["Sefram",null,null],"l6705":["Flon Industry",null,null],"l6706":["AS ONE",null,null],"l6707":["Merck Millipore",null,null],"l6708":["Thermo Fisher Scientific",null,null],"l6709":["Cole Parmer",null,null],"l6710":["BIOSAN",null,null],"l6711":["Cole Parmer",null,null],"l6712":["Cosmo Speed",null,null],"l6713":["LW SCIENTIFIC",null,null],"l6714":["Tokyo Glass Kikai (TGK)",null,null],"l6715":["Tokyo Glass Kikai (TGK)",null,null],"l6716":["N-BIOTEK",null,null],"l6717":["YAMATO SCIENTIFIC",null,null],"l6718":["NIKKATO",null,null],"l6719":["AS ONE",null,null],"l6720":["KENIS",null,null],"l6721":["AS ONE",null,null],"l6722":["CONSUSS",null,null],"l6723":["witeg",null,null],"l6724":["KENIS",null,null],"l6725":["SARTORIUS",null,null],"l6726":["SANSYO",null,null],"l6727":["Kartell",null,null],"l6728":["Buchi",null,null],"l6729":["AS ONE",null,null],"l6730":["Hanna Instruments",null,null],"l6731":["AS ONE",null,null],"l6732":["BM Equipment",null,null],"l6733":["NUNC",null,null],"l6734":["AS ONE",null,null],"l6736":["COLE-PARMER",null,null],"l6737":["Tokyo Glass Kikai (TGK)",null,null],"l6738":["NUNC",null,null],"l6739":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6740":["Nitta",null,null],"l6741":["Milwaukee Instrument",null,null],"l6742":["SARTORIUS",null,null],"l6743":["Cole Parmer",null,null],"l6744":["Eppendorf",null,null],"l6745":["AS ONE",null,null],"l6746":["AS ONE",null,null],"l6747":["DYNALON",null,null],"l6748":["JENCO",null,null],"l6749":["AS ONE",null,null],"l6750":["Burkle",null,null],"l6751":["Buchi",null,null],"l6752":["USTM",null,null],"l6753":["Master Flex",null,null],"l6754":["Koken",null,null],"l6755":["BEL-ART",null,null],"l6756":["Hanna Instruments",null,null],"l6757":["AS ONE",null,null],"l6759":["AS ONE",null,null],"l6760":["YAMATO SCIENTIFIC",null,null],"l6761":["Cole Parmer",null,null],"l6762":["AS ONE",null,null],"l6764":["Velp",null,null],"l6765":["arrow",null,null],"l6767":["CC Mark (Nikkato)",null,null],"l6768":["TRUSCO",null,null],"l6770":["TRUSCO",null,null],"l6771":["AS ONE",null,null],"l6772":["AS ONE",null,null],"l6773":["VWR",null,null],"l6774":["Stuart",null,null],"l6776":["ERECTA",null,null],"l6777":["IWAKI (AGC Technoglass)",null,null],"l6778":["RIDGID",null,null],"l6781":["AS ONE",null,null],"l6782":["Galfindo",null,null],"l6783":["ADVANTEC",null,null],"l6786":["KOIZUMI SEIMA",null,null],"l6787":["Tokyo Glass Kikai (TGK)",null,null],"l6788":["AS ONE",null,null],"l6789":["GENIE",null,null],"l6790":["Tokyo Glass Kikai (TGK)",null,null],"l6791":["ADVANTEC",null,null],"l6792":["Tokyo Glass Kikai (TGK)",null,null],"l6793":["NARIKA",null,null],"l6794":["Tokyo Glass Kikai (TGK)",null,null],"l6795":["Tokyo Glass Kikai (TGK)",null,null],"l6796":["FAVORIT",null,null],"l6797":["Hirasawa",null,null],"l6798":["Hanna Instruments",null,null],"l6799":["Non Brand",null,null],"l6800":["Miyamoto Riken Industry",null,null],"l6801":["AS ONE",null,null],"l6802":["Ika Laboratories",null,null],"l6804":["NUNC",null,null],"l6805":["Tokyo Glass Kikai (TGK)",null,null],"l6806":["FAVORIT",null,null],"l6807":["YAMATO SCIENTIFIC",null,null],"l6808":["SANSYO",null,null],"l6809":["Tokyo Glass Kikai (TGK)",null,null],"l6810":["AS ONE",null,null],"l6811":["Tokyo Glass Kikai (TGK)",null,null],"l6812":["AS ONE",null,null],"l6813":["AS ONE",null,null],"l6814":["KENIS",null,null],"l6815":["Tokyo Glass Kikai (TGK)",null,null],"l6816":["NIKKO",null,null],"l6817":["Savillex",null,null],"l6819":["AS ONE",null,null],"l6820":["AS ONE",null,null],"l6821":["Hanna Instruments",null,null],"l6823":["DLAB",null,null],"l6824":["SANSYO",null,null],"l6825":["AS ONE",null,null],"l6826":["Gratech",null,null],"l6827":["AS ONE",null,null],"l6829":["Cole Parmer",null,null],"l6830":["Cole Parmer",null,null],"l6831":["ERECTA",null,null],"l6832":["KIRIYAMA Glass",null,null],"l6834":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6835":["AS ONE",null,null],"l6836":["Cole Parmer",null,null],"l6837":["USTM",null,null],"l6838":["HI-LAND MP",null,null],"l6839":["HI-LAND MP",null,null],"l6840":["SP SCIENCEWARE",null,null],"l6841":["Merck Millipore",null,null],"l6842":["KIRIYAMA Glass",null,null],"l6843":["Interscience",null,null],"l6844":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6845":["AS ONE",null,null],"l6846":["Cole Parmer",null,null],"l6847":["SANSYO",null,null],"l6848":["AS ONE",null,null],"l6849":["FAVORIT",null,null],"l6850":["ISIS",null,null],"l6851":["Gratech",null,null],"l6852":["SHIGEMI",null,null],"l6854":["Rainin",null,null],"l6855":["global science",null,null],"l6856":["AS ONE",null,null],"l6857":["YAMATO SCIENTIFIC",null,null],"l6858":["SunKeep (formerly SunYu Printing)",null,null],"l6859":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6860":["NALGENE",null,null],"l6861":["Youken Science",null,null],"l6862":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6863":["AS ONE",null,null],"l6864":["Master Flex",null,null],"l6865":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6866":["Tokyo Glass Kikai (TGK)",null,null],"l6867":["Hanna Instruments",null,null],"l6868":["Merck Millipore",null,null],"l6869":["Eschenbach",null,null],"l6870":["Horiba",null,null],"l6871":["Cosmo Speed",null,null],"l6872":["IWAKI (AGC Technoglass)",null,null],"l6873":["AS ONE",null,null],"l6874":["Non Brand",null,null],"l6875":["I.L.K. (IKEDA LENS INDUSTRIAL)",null,null],"l6876":["Thermo Fisher Scientific",null,null],"l6877":["SANSYO",null,null],"l6878":["Merck Millipore",null,null],"l6879":["SANSYO",null,null],"l6880":["Merck Millipore",null,null],"l6881":["Thermo Fisher Scientific",null,null],"l6882":["Merck Millipore",null,null],"l6883":["Watson Marlow",null,null],"l6884":["SANSYO",null,null],"l6885":["Tokyo Glass Kikai (TGK)",null,null],"l6886":["AS ONE",null,null],"l6887":["Cole Parmer",null,null],"l6888":["USTM",null,null],"l6889":["Cole Parmer",null,null],"l6890":["AS ONE",null,null],"l6891":["Cole Parmer",null,null],"l6892":["monotaro",null,null],"l6893":["Interscience",null,null],"l6894":["Cole Parmer",null,null],"l6895":["Merck Millipore",null,null],"l6896":["NAVIS",null,null],"l6897":["ISIS",null,null],"l6898":["OHAUS",null,null],"l6899":["Flon Industry",null,null],"l6900":["AS ONE",null,null],"l6901":["AS ONE",null,null],"l6902":["AS ONE",null,null],"l6903":["Merck Millipore",null,null],"l6904":["Universal",null,null],"l6905":["AS ONE",null,null],"l6906":["Merck Millipore",null,null],"l6907":["Whatman",null,null],"l6908":["Master Flex",null,null],"l6909":["CC Mark (Nikkato)",null,null],"l6910":["Tokyo Glass Kikai (TGK)",null,null],"l6911":["Hanna Instruments",null,null],"l6912":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6913":["Non Brand",null,null],"l6914":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l6915":["Cole Parmer",null,null],"l6916":["BM Equipment",null,null],"l6917":["ERECTA",null,null],"l6918":["Hanna Instruments",null,null],"l6919":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6920":["RS PRO",null,null],"l6921":["IRIS OHYAMA",null,null],"l6922":["KOIZUMI SEIMA",null,null],"l6923":["Anton Paar",null,null],"l6924":["Bohlender",null,null],"l6925":["AS ONE",null,null],"l6926":["AS ONE",null,null],"l6927":["Merck Millipore",null,null],"l6930":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l6931":["Nitto Kinzoku Kogyo",null,null],"l6932":["AS ONE",null,null],"l6933":["Cole Parmer",null,null],"l6934":["AS ONE",null,null],"l6935":["Heidolph",null,null],"l6936":["LABCONCO",null,null],"l6937":["Merck (Merck Millipore)",null,null],"l6938":["Hanna Instruments",null,null],"l6939":["Merck Millipore",null,null],"l6940":["Hanna Instruments",null,null],"l6941":["Mikropor",null,null],"l6942":["AS ONE",null,null],"l6943":["Merck Millipore",null,null],"l6944":["Merck Millipore",null,null],"l6945":["T.P.Giken",null,null],"l6946":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6947":["Sanplatec",null,null],"l6948":["Horiba",null,null],"l6949":["Hanna Instruments",null,null],"l6950":["SANSYO",null,null],"l6951":["Merck Millipore",null,null],"l6952":["BM Equipment",null,null],"l6954":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6955":["TRANS INSTRUMENTS",null,null],"l6956":["Merck Millipore",null,null],"l6957":["JENCO",null,null],"l6958":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l6959":["KOMYO RIKAGAKU KOGYO",null,null],"l6960":["AS ONE",null,null],"l6966":["KENIS",null,null],"l6968":["ARAM",null,null],"l6970":["Cole Parmer",null,null],"l6971":["AS ONE",null,null],"l6972":["DURAN",null,null],"l6973":["Kartell",null,null],"l6974":["GASTEC",null,null],"l6975":["JEIO TECH",null,null],"l6976":["Tokyo Glass Kikai (TGK)",null,null],"l6977":["Cole Parmer",null,null],"l6978":["ADVANTEC",null,null],"l6979":["Usbeck",null,null],"l6980":["GENIE",null,null],"l6981":["Hanna Instruments",null,null],"l6983":["AS ONE",null,null],"l6984":["Heathrow Scientific",null,null],"l6985":["KIRIYAMA Glass",null,null],"l6987":["KIRIYAMA Glass",null,null],"l6988":["SANSYO",null,null],"l6989":["Proface",null,null],"l6990":["AS ONE",null,null],"l6991":["BEL-ART",null,null],"l6992":["AS ONE",null,null],"l6993":["AS ONE",null,null],"l6994":["ISIS",null,null],"l6995":["AS ONE",null,null],"l6996":["Sampling Systems",null,null],"l6997":["I.L.K. (IKEDA LENS INDUSTRIAL)",null,null],"l6998":["AS ONE",null,null],"l6999":["IWAKI (AGC Technoglass)",null,null],"l7000":["AS ONE",null,null],"l7001":["GILSON",null,null],"l7002":["ANMO",null,null],"l7003":["KENIS",null,null],"l7004":["Sankyo Kuchou",null,null],"l7005":["Hanna Instruments",null,null],"l7006":["AS ONE",null,null],"l7007":["Heathrow Scientific",null,null],"l7008":["KENIS",null,null],"l7009":["KENIS",null,null],"l7010":["AS ONE",null,null],"l7011":["KENIS",null,null],"l7012":["AS ONE",null,null],"l7013":["Merck Millipore",null,null],"l7014":["KENIS",null,null],"l7015":["Milwaukee Instrument",null,null],"l7016":["OHAUS",null,null],"l7017":["AS ONE",null,null],"l7018":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7019":["NIKKO (Nikko Hansen)",null,null],"l7020":["I.L.C.",null,null],"l7021":["SANSYO",null,null],"l7022":["Tokyo Glass Kikai (TGK)",null,null],"l7023":["Hanna Instruments",null,null],"l7024":["Merck Millipore",null,null],"l7025":["Universal",null,null],"l7026":["Merck Millipore",null,null],"l7027":["Milwaukee Instrument",null,null],"l7028":["Tokyo Glass Kikai (TGK)",null,null],"l7029":["Merck Millipore",null,null],"l7030":["AS ONE",null,null],"l7031":["AS ONE",null,null],"l7032":["AS ONE",null,null],"l7033":["AS ONE",null,null],"l7034":["Penguin Bleu",null,null],"l7035":["Cole Parmer",null,null],"l7037":["Yato",null,null],"l7038":["AS ONE",null,null],"l7039":["AS ONE",null,null],"l7041":["KENIS",null,null],"l7042":["Yato",null,null],"l7043":["AS ONE",null,null],"l7045":["Ningbo Ha",null,null],"l7046":["Ika Laboratories",null,null],"l7047":["Whatman",null,null],"l7048":["SANSYO",null,null],"l7049":["AS ONE",null,null],"l7050":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7051":["AS ONE",null,null],"l7052":["SANSYO",null,null],"l7053":["Proface",null,null],"l7054":["Eppendorf",null,null],"l7055":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7056":["Universal",null,null],"l7057":["Proface",null,null],"l7058":["Tokyo Glass Kikai (TGK)",null,null],"l7059":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7060":["Whatman",null,null],"l7061":["Merck Millipore",null,null],"l7062":["KENIS",null,null],"l7063":["Store Express",null,null],"l7064":["Thermo Fisher Scientific",null,null],"l7065":["Merck Millipore",null,null],"l7066":["Sanplatec",null,null],"l7067":["KIRIYAMA Glass",null,null],"l7068":["Merck (Merck Millipore)",null,null],"l7069":["AS ONE",null,null],"l7070":["ERECTA",null,null],"l7071":["NORMAX",null,null],"l7072":["AS ONE",null,null],"l7073":["VITLAB",null,null],"l7074":["BEL ENGINEERING",null,null],"l7075":["OHAUS",null,null],"l7076":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7077":["AS ONE",null,null],"l7078":["Proface",null,null],"l7079":["Merck Millipore",null,null],"l7080":["AS ONE",null,null],"l7081":["CC Mark (Nikkato)",null,null],"l7082":["Debika",null,null],"l7083":["ESCO",null,null],"l7084":["Burkle",null,null],"l7085":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7086":["ERECTA",null,null],"l7087":["AS ONE",null,null],"l7088":["Thermo Scientific",null,null],"l7089":["NAVIS",null,null],"l7090":["Miraial",null,null],"l7093":["KENIS",null,null],"l7094":["NARIKA",null,null],"l7095":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7096":["AS ONE",null,null],"l7098":["AS ONE",null,null],"l7099":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l7100":["ISIS",null,null],"l7101":["TPP",null,null],"l7102":["OHAUS",null,null],"l7103":["Merck Millipore",null,null],"l7104":["AS ONE",null,null],"l7105":["Thermo Scientific",null,null],"l7106":["Mettler Toledo",null,null],"l7107":["Socorex",null,null],"l7108":["Thermo Scientific",null,null],"l7109":["AS ONE",null,null],"l7110":["AS ONE",null,null],"l7111":["Tokyo Glass Kikai (TGK)",null,null],"l7112":["SANSYO",null,null],"l7113":["Scienceware",null,null],"l7114":["Edumedia",null,null],"l7115":["AS ONE",null,null],"l7116":["Hanna Instruments",null,null],"l7117":["AS ONE",null,null],"l7118":["KENIS",null,null],"l7119":["Non Brand",null,null],"l7120":["CC Mark (Nikkato)",null,null],"l7121":["BM Equipment",null,null],"l7122":["BIO-BIK",null,null],"l7123":["Merck Millipore",null,null],"l7124":["Eppendorf",null,null],"l7125":["Bohlender",null,null],"l7126":["Bohlender",null,null],"l7127":["BM Equipment",null,null],"l7128":["BIO-BIK",null,null],"l7129":["Tygon",null,null],"l7130":["Thinky",null,null],"l7131":["Cosmo Speed",null,null],"l7132":["AS ONE",null,null],"l7133":["Leona",null,null],"l7134":["Myzox",null,null],"l7135":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l7136":["ebro",null,null],"l7137":["Tokyo Glass Kikai (TGK)",null,null],"l7138":["KENIS",null,null],"l7139":["Tokyo Glass Kikai (TGK)",null,null],"l7140":["Tokyo Glass Kikai (TGK)",null,null],"l7141":["Cole Parmer",null,null],"l7142":["NAVIS",null,null],"l7143":["Merck Millipore",null,null],"l7144":["Hanna Instruments",null,null],"l7145":["DLAB",null,null],"l7146":["Cole Parmer",null,null],"l7147":["KENIS",null,null],"l7148":["AS ONE",null,null],"l7149":["NAVIS",null,null],"l7150":["ESCO",null,null],"l7151":["Merck Millipore",null,null],"l7152":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l7153":["AS ONE",null,null],"l7154":["EMS",null,null],"l7155":["Hanna Instruments",null,null],"l7156":["BEL-ART",null,null],"l7157":["AS ONE",null,null],"l7158":["KENIS",null,null],"l7159":["Excel Scientific",null,null],"l7160":["AS ONE",null,null],"l7161":["Ika Laboratories",null,null],"l7162":["Tokyo Glass Kikai (TGK)",null,null],"l7163":["AS ONE",null,null],"l7164":["ADVANTEC",null,null],"l7165":["JEIO TECH",null,null],"l7166":["HERMLE",null,null],"l7167":["Ika Laboratories",null,null],"l7168":["ADVANTEC",null,null],"l7169":["SANSYO",null,null],"l7170":["Benchmark Scientific",null,null],"l7171":["AS ONE",null,null],"l7172":["Ika Laboratories",null,null],"l7173":["JEIO TECH",null,null],"l7174":["AS ONE",null,null],"l7175":["DLAB",null,null],"l7176":["Micronic Europe",null,null],"l7177":["Master Flex",null,null],"l7178":["Sanplatec",null,null],"l7179":["BURRELL SCIENTIFIC",null,null],"l7180":["Cole Parmer",null,null],"l7181":["KRISBOW",null,null],"l7182":["Cole Parmer",null,null],"l7183":["Nissin Rika",null,null],"l7184":["Koken",null,null],"l7185":["DURAN",null,null],"l7186":["SKC Instrument",null,null],"l7187":["Tokyo Glass Kikai (TGK)",null,null],"l7188":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7189":["S.G.E",null,null],"l7190":["Universal",null,null],"l7191":["OHAUS",null,null],"l7192":["AS ONE",null,null],"l7193":["AS ONE",null,null],"l7194":["Merck Millipore",null,null],"l7195":["OHAUS",null,null],"l7196":["SANSYO",null,null],"l7197":["Interscience",null,null],"l7198":["Microlit",null,null],"l7199":["Merck Millipore",null,null],"l7200":["OHAUS",null,null],"l7201":["I.L.C.",null,null],"l7202":["AS ONE",null,null],"l7203":["Eppendorf",null,null],"l7204":["I.L.C.",null,null],"l7205":["Youken Science",null,null],"l7206":["Hanna Instruments",null,null],"l7207":["Excel Scientific",null,null],"l7208":["Micronic Europe",null,null],"l7209":["Merck Millipore",null,null],"l7210":["SANSYO",null,null],"l7211":["Thermo Scientific",null,null],"l7212":["Excel Scientific",null,null],"l7213":["Hanna Instruments",null,null],"l7214":["Merck Millipore",null,null],"l7215":["Extech",null,null],"l7216":["AS ONE",null,null],"l7217":["AS ONE",null,null],"l7218":["SANSYO",null,null],"l7219":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7220":["KENIS",null,null],"l7221":["I.L.C.",null,null],"l7222":["Merck Millipore",null,null],"l7223":["NITTO",null,null],"l7224":["AS ONE",null,null],"l7225":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7226":["SARTORIUS",null,null],"l7227":["HomeMaster",null,null],"l7228":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7229":["Scienceware",null,null],"l7230":["Merck Millipore",null,null],"l7231":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7232":["Proface",null,null],"l7233":["SANSYO",null,null],"l7234":["SKC Instrument",null,null],"l7235":["Cosmo Speed",null,null],"l7236":["FAVORIT",null,null],"l7238":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7239":["Cole Parmer",null,null],"l7240":["SANSYO",null,null],"l7241":["Eppendorf",null,null],"l7242":["Synthware",null,null],"l7243":["Tokyo Glass Kikai (TGK)",null,null],"l7244":["NIKKO",null,null],"l7245":["AS ONE",null,null],"l7246":["AS ONE",null,null],"l7249":["AS ONE",null,null],"l7250":["BOROSIL",null,null],"l7251":["CC Mark (Nikkato)",null,null],"l7252":["Gratech",null,null],"l7253":["AS ONE",null,null],"l7254":["AS ONE",null,null],"l7255":["GL Sciences",null,null],"l7256":["Merck Millipore",null,null],"l7257":["AS ONE",null,null],"l7258":["SANSYO",null,null],"l7259":["PYREX",null,null],"l7260":["Eschenbach",null,null],"l7261":["Thermo Fisher Scientific",null,null],"l7262":["PYREX",null,null],"l7263":["AS ONE",null,null],"l7264":["Simport",null,null],"l7265":["Simport",null,null],"l7266":["Thermo Fisher Scientific",null,null],"l7267":["Simport",null,null],"l7268":["Merck Millipore",null,null],"l7269":["BOROSIL",null,null],"l7270":["AS ONE",null,null],"l7271":["Merck Millipore",null,null],"l7272":["Tokyo Glass Kikai (TGK)",null,null],"l7273":["KENIS",null,null],"l7274":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7275":["Hanna Instruments",null,null],"l7276":["AS ONE",null,null],"l7277":["Cole Parmer",null,null],"l7278":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7279":["VIOLAMO",null,null],"l7280":["AS ONE",null,null],"l7281":["AS ONE",null,null],"l7282":["ESCO",null,null],"l7283":["Merck Millipore",null,null],"l7284":["S.G.E",null,null],"l7285":["Cole Parmer",null,null],"l7286":["AS ONE",null,null],"l7287":["NAVIS",null,null],"l7289":["EVER GREEN",null,null],"l7290":["Hanna Instruments",null,null],"l7291":["AS ONE",null,null],"l7292":["Merck Millipore",null,null],"l7293":["SANSYO",null,null],"l7294":["Tokyo Glass Kikai (TGK)",null,null],"l7295":["Merck Millipore",null,null],"l7296":["BOROSIL",null,null],"l7297":["AS ONE",null,null],"l7298":["Merck Millipore",null,null],"l7299":["Nissin Rika",null,null],"l7300":["Nihon Freezer",null,null],"l7301":["IWAKI (AGC Technoglass)",null,null],"l7302":["SANSYO",null,null],"l7303":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7304":["AS ONE",null,null],"l7305":["IWAKI (AGC Technoglass)",null,null],"l7306":["KIMBLE KIMAX",null,null],"l7307":["BM Equipment",null,null],"l7308":["Tokyo Glass Kikai (TGK)",null,null],"l7309":["Tokyo Glass Kikai (TGK)",null,null],"l7310":["DURAN",null,null],"l7311":["Ito Manufacturing (Crusher)",null,null],"l7312":["Tokyo Glass Kikai (TGK)",null,null],"l7313":["Benchmark Scientific",null,null],"l7314":["KENIS",null,null],"l7315":["Tokyo Glass Kikai (TGK)",null,null],"l7316":["Flon Industry",null,null],"l7317":["MERCK",null,null],"l7318":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l7319":["ISOLAB",null,null],"l7320":["B-ONE",null,null],"l7321":["Cole Parmer",null,null],"l7322":["AS ONE",null,null],"l7323":["Thermo Fisher Scientific",null,null],"l7324":["AS ONE",null,null],"l7325":["Yato",null,null],"l7326":["Cole Parmer",null,null],"l7327":["Cole Parmer",null,null],"l7328":["AS ONE",null,null],"l7329":["Tokyo Glass Kikai (TGK)",null,null],"l7330":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l7331":["Non Brand",null,null],"l7332":["SANSYO",null,null],"l7333":["AS ONE",null,null],"l7334":["BM Equipment",null,null],"l7335":["BM Equipment",null,null],"l7336":["MERCK",null,null],"l7337":["Kartell",null,null],"l7338":["AS ONE",null,null],"l7339":["Cole Parmer",null,null],"l7340":["B-ONE",null,null],"l7341":["ERECTA",null,null],"l7342":["KENIS",null,null],"l7343":["AS ONE",null,null],"l7344":["Non Brand",null,null],"l7345":["AS ONE",null,null],"l7346":["Tokyo Glass Kikai (TGK)",null,null],"l7347":["KENIS",null,null],"l7348":["AS ONE",null,null],"l7349":["Brand Scientific",null,null],"l7350":["BioBase",null,null],"l7351":["AS ONE",null,null],"l7352":["Tokyo Glass Kikai (TGK)",null,null],"l7353":["ISIS",null,null],"l7354":["Saitoh Kougaku",null,null],"l7355":["Merck Millipore",null,null],"l7356":["ISIS",null,null],"l7357":["Thermo Fisher Scientific",null,null],"l7358":["AS ONE",null,null],"l7359":["Universal",null,null],"l7360":["SKC Instrument",null,null],"l7361":["Whatman",null,null],"l7362":["ESCO",null,null],"l7363":["Drummond Scientific Company",null,null],"l7364":["Merck Millipore",null,null],"l7365":["AS ONE",null,null],"l7367":["PerkinElmer",null,null],"l7368":["AS ONE",null,null],"l7369":["Maskot",null,null],"l7371":["AS ONE",null,null],"l7372":["AS ONE",null,null],"l7373":["Tokyo Glass Kikai (TGK)",null,null],"l7374":["Miyamoto Riken Industry",null,null],"l7375":["KENIS",null,null],"l7376":["Cole Parmer",null,null],"l7377":["Tokyo Glass Kikai (TGK)",null,null],"l7378":["Tokyo Glass Kikai (TGK)",null,null],"l7379":["NALGENE",null,null],"l7380":["AS ONE",null,null],"l7381":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7382":["SANKO",null,null],"l7383":["AS ONE",null,null],"l7384":["AS ONE",null,null],"l7386":["Vacuubrand",null,null],"l7388":["Hanna Instruments",null,null],"l7389":["IDEAL-TEK",null,null],"l7390":["AS ONE",null,null],"l7391":["BEL-ART",null,null],"l7392":["Cole Parmer",null,null],"l7393":["KRISBOW",null,null],"l7394":["OHAUS",null,null],"l7395":["AS ONE",null,null],"l7396":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7397":["AS ONE",null,null],"l7398":["AS ONE",null,null],"l7399":["AS ONE",null,null],"l7400":["Sakae",null,null],"l7401":["AS ONE",null,null],"l7402":["AS ONE",null,null],"l7403":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l7404":["Cole Parmer",null,null],"l7405":["Merck Millipore",null,null],"l7406":["Thermo Fisher Scientific",null,null],"l7407":["AS ONE",null,null],"l7408":["Thermo Fisher Scientific",null,null],"l7409":["Eschenbach",null,null],"l7410":["AS ONE",null,null],"l7411":["Mizuho Kasei",null,null],"l7412":["AS ONE",null,null],"l7413":["Sakae",null,null],"l7414":["AS ONE",null,null],"l7415":["Masterflex",null,null],"l7416":["Hanna Instruments",null,null],"l7417":["Tokyo Glass Kikai (TGK)",null,null],"l7418":["ASPURE",null,null],"l7419":["KENIS",null,null],"l7420":["AS ONE",null,null],"l7421":["Thermo Scientific",null,null],"l7422":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7423":["AS ONE",null,null],"l7424":["Tokyo Glass Kikai (TGK)",null,null],"l7425":["NAVIS",null,null],"l7426":["Master Flex",null,null],"l7427":["Tokyo Glass Kikai (TGK)",null,null],"l7428":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7429":["I.L.K. (IKEDA LENS INDUSTRIAL)",null,null],"l7430":["AS ONE",null,null],"l7431":["Eppendorf",null,null],"l7432":["Cosmo Speed",null,null],"l7433":["Ika Laboratories",null,null],"l7434":["Keyestudio",null,null],"l7435":["Toa Keiki",null,null],"l7436":["KNF",null,null],"l7437":["AS ONE",null,null],"l7438":["Stuart",null,null],"l7439":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7440":["GENIE",null,null],"l7441":["SANSYO",null,null],"l7442":["AS ONE",null,null],"l7443":["KENIS",null,null],"l7444":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7446":["Microlit",null,null],"l7447":["Non Brand",null,null],"l7448":["AS ONE",null,null],"l7449":["AS ONE",null,null],"l7450":["SANSYO",null,null],"l7451":["AS ONE",null,null],"l7452":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7453":["Tokyo Glass Kikai (TGK)",null,null],"l7454":["AS ONE",null,null],"l7455":["WHEATON",null,null],"l7456":["Youken Science",null,null],"l7457":["Flon Industry",null,null],"l7458":["SKC Instrument",null,null],"l7459":["AS ONE",null,null],"l7460":["AS ONE",null,null],"l7461":["WHEATON",null,null],"l7462":["Youken Science",null,null],"l7463":["EVER GREEN",null,null],"l7464":["AS ONE",null,null],"l7465":["Benchmark Scientific",null,null],"l7466":["DURAN",null,null],"l7467":["ADVANTEC",null,null],"l7468":["Non Brand",null,null],"l7469":["bitstrong",null,null],"l7470":["Cole Parmer",null,null],"l7472":["AS ONE",null,null],"l7473":["SPL Life Sciences",null,null],"l7474":["AS ONE",null,null],"l7475":["Socorex",null,null],"l7476":["SANSYO",null,null],"l7477":["AS ONE",null,null],"l7478":["BIOSAN",null,null],"l7479":["Miraial",null,null],"l7480":["KENIS",null,null],"l7481":["Merck Millipore",null,null],"l7483":["CITOTEST",null,null],"l7484":["Maskot",null,null],"l7486":["Sankyo Kuchou",null,null],"l7487":["Labtare",null,null],"l7488":["SANKO",null,null],"l7489":["Tokyo Glass Kikai (TGK)",null,null],"l7490":["BM Equipment",null,null],"l7491":["KENIS",null,null],"l7492":["Tokyo Glass Kikai (TGK)",null,null],"l7493":["MONOVATE (formerly Nitto Metal Industry)",null,null],"l7494":["Heidolph",null,null],"l7495":["AS ONE",null,null],"l7496":["AZUMA",null,null],"l7497":["Merck Millipore",null,null],"l7498":["AS ONE",null,null],"l7501":["AS ONE",null,null],"l7502":["SANSYO",null,null],"l7503":["AS ONE",null,null],"l7504":["BIOSAN",null,null],"l7505":["NITTO",null,null],"l7507":["Hanna Instruments",null,null],"l7508":["Tokyo Glass Kikai (TGK)",null,null],"l7509":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7510":["ESCO",null,null],"l7511":["Keyestudio",null,null],"l7512":["AS ONE",null,null],"l7513":["SHIGEMI",null,null],"l7514":["Merck Millipore",null,null],"l7515":["Youken Science",null,null],"l7517":["AS ONE",null,null],"l7518":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7519":["SANSYO",null,null],"l7520":["AS ONE",null,null],"l7521":["Youken Science",null,null],"l7522":["Eppendorf",null,null],"l7523":["GILSON",null,null],"l7524":["SANSYO",null,null],"l7525":["GILSON",null,null],"l7526":["Heathrow Scientific",null,null],"l7527":["Drummond Scientific Company",null,null],"l7528":["SARTORIUS",null,null],"l7529":["BM Equipment",null,null],"l7530":["Buchi",null,null],"l7531":["ADVANTEC",null,null],"l7532":["Trend Sign",null,null],"l7533":["AS ONE",null,null],"l7534":["Ika Laboratories",null,null],"l7535":["Labtech",null,null],"l7537":["Labtech",null,null],"l7538":["Tokyo Glass Kikai (TGK)",null,null],"l7539":["AS ONE",null,null],"l7540":["AS ONE",null,null],"l7541":["AS ONE",null,null],"l7542":["AS ONE",null,null],"l7543":["AS ONE",null,null],"l7544":["AS ONE",null,null],"l7545":["AS ONE",null,null],"l7546":["AS ONE",null,null],"l7547":["AS ONE",null,null],"l7548":["AS ONE",null,null],"l7549":["AS ONE",null,null],"l7550":["AS ONE",null,null],"l7551":["AS ONE",null,null],"l7552":["SANSYO",null,null],"l7553":["AS ONE",null,null],"l7554":["Cole Parmer",null,null],"l7555":["KENIS",null,null],"l7556":["Master Flex",null,null],"l7557":["Master Flex",null,null],"l7558":["Cole Parmer",null,null],"l7559":["Miraial",null,null],"l7560":["SANSYO",null,null],"l7561":["AS ONE",null,null],"l7562":["Socorex",null,null],"l7563":["Nihon Freezer",null,null],"l7565":["Merck Millipore",null,null],"l7566":["KENIS",null,null],"l7567":["Allsheng",null,null],"l7568":["ESCO",null,null],"l7569":["OHAUS",null,null],"l7571":["SANSYO",null,null],"l7572":["JOAN LAB",null,null],"l7573":["Eppendorf",null,null],"l7574":["ADVANTEC",null,null],"l7575":["AS ONE",null,null],"l7576":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7577":["Thermo Scientific",null,null],"l7578":["Tokyo Glass Kikai (TGK)",null,null],"l7579":["Eppendorf",null,null],"l7580":["SANSYO",null,null],"l7581":["KENIS",null,null],"l7582":["Tokyo Glass Kikai (TGK)",null,null],"l7583":["EMS",null,null],"l7584":["Kotohira",null,null],"l7585":["HERMLE",null,null],"l7586":["Tokyo Glass Kikai (TGK)",null,null],"l7588":["ebro",null,null],"l7589":["Nitto Kinzoku Kogyo",null,null],"l7590":["Ika Laboratories",null,null],"l7591":["Tokyo Glass Kikai (TGK)",null,null],"l7592":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7593":["AS ONE",null,null],"l7594":["Tokyo Glass Kikai (TGK)",null,null],"l7595":["TOYO LINT FREE",null,null],"l7596":["Ika Laboratories",null,null],"l7597":["HERMLE",null,null],"l7599":["Ito Manufacturing (Crusher)",null,null],"l7600":["Koken",null,null],"l7601":["KENIS",null,null],"l7602":["Merck Millipore",null,null],"l7603":["Merck Millipore",null,null],"l7604":["Ito Manufacturing (Crusher)",null,null],"l7605":["DURAN",null,null],"l7606":["KENIS",null,null],"l7607":["KIRIYAMA Glass",null,null],"l7608":["ISIS",null,null],"l7609":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7610":["DYNALON",null,null],"l7611":["NICHIRYO",null,null],"l7612":["Ozu",null,null],"l7613":["Musashi Engineering",null,null],"l7614":["Ika Laboratories",null,null],"l7615":["ESCO",null,null],"l7616":["Eppendorf Research",null,null],"l7617":["AS ONE",null,null],"l7618":["Merck Millipore",null,null],"l7619":["BM Equipment",null,null],"l7620":["Velp",null,null],"l7621":["Tokyo Glass Kikai (TGK)",null,null],"l7622":["Tokyo Glass Kikai (TGK)",null,null],"l7623":["Musashi Engineering",null,null],"l7624":["Nakabayashi",null,null],"l7625":["Tokyo Glass Kikai (TGK)",null,null],"l7626":["Merck Millipore",null,null],"l7627":["AS ONE",null,null],"l7628":["Merck Millipore",null,null],"l7629":["AS ONE",null,null],"l7630":["Merck Millipore",null,null],"l7631":["AS ONE",null,null],"l7632":["Cole Parmer",null,null],"l7633":["AS ONE",null,null],"l7634":["AS ONE",null,null],"l7635":["AS ONE",null,null],"l7636":["Merck Millipore",null,null],"l7638":["Velp",null,null],"l7639":["BioBase",null,null],"l7640":["AS ONE",null,null],"l7641":["Azbil (Yamatake)",null,null],"l7642":["TOMY SEIKO",null,null],"l7643":["EnvIronmental Technology",null,null],"l7644":["Merck Millipore",null,null],"l7645":["KOIZUMI SEIMA",null,null],"l7646":["AS ONE",null,null],"l7647":["BM Equipment",null,null],"l7648":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7649":["SARTORIUS",null,null],"l7650":["Merck Millipore",null,null],"l7651":["Cole Parmer",null,null],"l7652":["Cole Parmer",null,null],"l7653":["Cole Parmer",null,null],"l7654":["Hanna Instruments",null,null],"l7655":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7656":["Merck (Merck Millipore)",null,null],"l7657":["HOZAN (HOZAN TOOL INDUSTRIAL)",null,null],"l7658":["KENIS",null,null],"l7660":["Merck (Merck Millipore)",null,null],"l7661":["KENIS",null,null],"l7663":["AS ONE",null,null],"l7664":["AS ONE",null,null],"l7665":["Milwaukee Instrument",null,null],"l7666":["Nippon Paper Crecia",null,null],"l7667":["KENIS",null,null],"l7668":["Milwaukee Instrument",null,null],"l7669":["Tokyo Glass Kikai (TGK)",null,null],"l7670":["LAICA",null,null],"l7671":["ASPURE",null,null],"l7672":["Ika Laboratories",null,null],"l7674":["Sanplatec",null,null],"l7675":["AS ONE",null,null],"l7676":["HI-LAND MP",null,null],"l7677":["NAVIS",null,null],"l7678":["Miyamoto Riken Industry",null,null],"l7679":["Eppendorf Research",null,null],"l7680":["PYREX",null,null],"l7681":["Socorex",null,null],"l7682":["Eppendorf Research",null,null],"l7683":["BIORAD",null,null],"l7684":["NiGK Corporation",null,null],"l7685":["BM Equipment",null,null],"l7686":["Tokyo Glass Kikai (TGK)",null,null],"l7687":["Burkle",null,null],"l7688":["Cosmo Speed",null,null],"l7689":["Dispolab",null,null],"l7690":["Yato",null,null],"l7691":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7692":["Merck Millipore",null,null],"l7693":["Thermo Fisher Scientific",null,null],"l7694":["Eppendorf Research",null,null],"l7695":["Tokyo Glass Kikai (TGK)",null,null],"l7696":["WHEATON",null,null],"l7697":["Tokyo Glass Kikai (TGK)",null,null],"l7698":["Hanna Instruments",null,null],"l7699":["Cosmo Speed",null,null],"l7700":["Thinky",null,null],"l7701":["Celltreat",null,null],"l7702":["AS ONE",null,null],"l7704":["Cole Parmer",null,null],"l7705":["PRIO",null,null],"l7707":["Hamilton",null,null],"l7708":["AS ONE",null,null],"l7709":["TOKYO SCREEN",null,null],"l7711":["Cole Parmer",null,null],"l7712":["Musashi Engineering",null,null],"l7713":["CORNING",null,null],"l7714":["AS ONE",null,null],"l7715":["Tokyo Glass Kikai (TGK)",null,null],"l7716":["KENIS",null,null],"l7717":["Thermo Scientific",null,null],"l7718":["Robust",null,null],"l7719":["Sigma-Aldrich",null,null],"l7720":["Tokyo Glass Kikai (TGK)",null,null],"l7721":["AS ONE",null,null],"l7722":["Tokyo Glass Kikai (TGK)",null,null],"l7723":["AS ONE",null,null],"l7724":["AS ONE",null,null],"l7725":["AS ONE",null,null],"l7726":["AS ONE",null,null],"l7727":["AS ONE",null,null],"l7728":["AS ONE",null,null],"l7729":["AS ONE",null,null],"l7730":["AS ONE",null,null],"l7731":["AS ONE",null,null],"l7732":["Hanna Instruments",null,null],"l7733":["AS ONE",null,null],"l7734":["Watson Marlow",null,null],"l7735":["GEX",null,null],"l7736":["SANSYO",null,null],"l7737":["AS ONE",null,null],"l7738":["AS ONE",null,null],"l7739":["AS ONE",null,null],"l7740":["OHAUS",null,null],"l7741":["SANSYO",null,null],"l7742":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7743":["Rocker",null,null],"l7744":["Sakae",null,null],"l7745":["Cosmo Speed",null,null],"l7746":["SANSYO",null,null],"l7747":["SANSYO",null,null],"l7748":["Schuett-Biotec",null,null],"l7749":["AS ONE",null,null],"l7750":["Thermo Fisher Scientific",null,null],"l7751":["Tokyo Glass Kikai (TGK)",null,null],"l7752":["Tokyo Glass Kikai (TGK)",null,null],"l7753":["SANSYO",null,null],"l7754":["ANMO",null,null],"l7755":["AS ONE",null,null],"l7757":["Flon Industry",null,null],"l7758":["AS ONE",null,null],"l7759":["AS ONE",null,null],"l7760":["Sigma-Aldrich",null,null],"l7762":["AS ONE",null,null],"l7763":["NARIKA",null,null],"l7764":["AS ONE",null,null],"l7765":["BOROSIL",null,null],"l7766":["Simport",null,null],"l7767":["AS ONE",null,null],"l7768":["BOROSIL",null,null],"l7769":["Thermo Scientific",null,null],"l7770":["Hanna Instruments",null,null],"l7771":["RS PRO",null,null],"l7772":["NAVIS",null,null],"l7773":["bitstrong",null,null],"l7774":["Sigma-Aldrich",null,null],"l7775":["BMBio",null,null],"l7776":["AS ONE",null,null],"l7777":["SP SCIENCEWARE",null,null],"l7778":["Maruemu",null,null],"l7779":["Cole Parmer",null,null],"l7780":["YAMATO SCIENTIFIC",null,null],"l7781":["Cole Parmer",null,null],"l7783":["AS ONE",null,null],"l7784":["AS ONE",null,null],"l7785":["Velp",null,null],"l7786":["Cole Parmer",null,null],"l7787":["Visionmed",null,null],"l7788":["Nissin Rika",null,null],"l7789":["SANSYO",null,null],"l7790":["AS ONE",null,null],"l7791":["SHIGEMI",null,null],"l7792":["Horiba",null,null],"l7793":["Hanna Instruments",null,null],"l7794":["Sakurai",null,null],"l7795":["Proface",null,null],"l7796":["Flon Industry",null,null],"l7797":["SANSYO",null,null],"l7798":["Cole Parmer",null,null],"l7799":["B-ONE",null,null],"l7800":["LABCONCO",null,null],"l7801":["Merck Millipore",null,null],"l7803":["Hettich",null,null],"l7804":["ISIS",null,null],"l7805":["Merck (Merck Millipore)",null,null],"l7806":["AS ONE",null,null],"l7807":["Merck Millipore",null,null],"l7808":["Mettler Toledo",null,null],"l7809":["Cole Parmer",null,null],"l7810":["Merck Millipore",null,null],"l7811":["Whatman",null,null],"l7812":["Mettler Toledo",null,null],"l7813":["AS ONE",null,null],"l7814":["AS ONE",null,null],"l7815":["CONSUSS",null,null],"l7816":["AS ONE",null,null],"l7818":["Rainin",null,null],"l7819":["AS ONE",null,null],"l7820":["BM Equipment",null,null],"l7821":["BM Equipment",null,null],"l7822":["COLE-PARMER",null,null],"l7823":["HIRSCHMANN",null,null],"l7824":["AS ONE",null,null],"l7825":["Masterflex",null,null],"l7826":["AS ONE",null,null],"l7827":["Eppendorf",null,null],"l7828":["Thermo Fisher Scientific",null,null],"l7829":["COLE-PARMER",null,null],"l7830":["Tokyo Glass Kikai (TGK)",null,null],"l7831":["Merck Millipore",null,null],"l7832":["Merck Millipore",null,null],"l7833":["GILSON",null,null],"l7834":["Tokyo Glass Kikai (TGK)",null,null],"l7835":["Tokyo Glass Kikai (TGK)",null,null],"l7836":["AS ONE",null,null],"l7837":["Master Flex",null,null],"l7838":["Master Flex",null,null],"l7839":["BOROSIL",null,null],"l7840":["Tokyo Glass Kikai (TGK)",null,null],"l7842":["AS ONE",null,null],"l7843":["Eppendorf",null,null],"l7844":["Merck Millipore",null,null],"l7845":["AS ONE",null,null],"l7846":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7847":["Simport",null,null],"l7848":["Thermo Fisher Scientific",null,null],"l7849":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7850":["Merck Millipore",null,null],"l7851":["Hanna Instruments",null,null],"l7852":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7853":["Maruemu",null,null],"l7854":["BRAND",null,null],"l7855":["SANSYO",null,null],"l7856":["CORNING",null,null],"l7857":["Hanna Instruments",null,null],"l7858":["Cosmo Speed",null,null],"l7859":["Cosmo Speed",null,null],"l7860":["AS ONE",null,null],"l7861":["DURAN",null,null],"l7862":["AS ONE",null,null],"l7863":["OHAUS",null,null],"l7864":["AS ONE",null,null],"l7865":["KIRIYAMA Glass",null,null],"l7866":["Merck Millipore",null,null],"l7867":["AS ONE",null,null],"l7868":["AS ONE",null,null],"l7869":["GA International",null,null],"l7870":["Thermo Scientific",null,null],"l7871":["AS ONE",null,null],"l7872":["Ika Laboratories",null,null],"l7873":["Velp",null,null],"l7874":["AS ONE",null,null],"l7875":["KIRIYAMA Glass",null,null],"l7876":["Tokyo Glass Kikai (TGK)",null,null],"l7877":["AS ONE",null,null],"l7878":["AS ONE",null,null],"l7879":["AS ONE",null,null],"l7880":["ebro",null,null],"l7881":["Universal",null,null],"l7882":["OHAUS",null,null],"l7883":["Tokyo Glass Kikai (TGK)",null,null],"l7884":["Cole Parmer",null,null],"l7885":["AS ONE",null,null],"l7886":["N-BIOTEK",null,null],"l7887":["AS ONE",null,null],"l7888":["Eschenbach",null,null],"l7889":["AS ONE",null,null],"l7890":["AS ONE",null,null],"l7891":["NAVIS",null,null],"l7893":["AS ONE",null,null],"l7894":["Non Brand",null,null],"l7895":["JOAN LAB",null,null],"l7896":["SANSYO",null,null],"l7897":["Velp",null,null],"l7898":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7899":["AS ONE",null,null],"l7900":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7901":["Hanna Instruments",null,null],"l7902":["OHAUS",null,null],"l7903":["Cole Parmer",null,null],"l7904":["Eppendorf Research",null,null],"l7905":["Nitta",null,null],"l7906":["Merck Millipore",null,null],"l7907":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7908":["NARIKA",null,null],"l7909":["Burkle",null,null],"l7910":["SANSYO",null,null],"l7911":["GILSON",null,null],"l7912":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7913":["RS PRO",null,null],"l7914":["PYREX",null,null],"l7915":["NARIKA",null,null],"l7916":["Hanna Instruments",null,null],"l7917":["Burkle",null,null],"l7918":["AS ONE",null,null],"l7919":["ASPURE",null,null],"l7920":["MILWAUKEE",null,null],"l7921":["BM Equipment",null,null],"l7922":["Eppendorf Research",null,null],"l7924":["Myzox",null,null],"l7928":["Cole Parmer",null,null],"l7929":["Ika Laboratories",null,null],"l7930":["Labtech",null,null],"l7932":["Cosmo Speed",null,null],"l7933":["Mettler Toledo",null,null],"l7934":["Merck Millipore",null,null],"l7935":["Eppendorf",null,null],"l7937":["Hanna Instruments",null,null],"l7938":["Velp",null,null],"l7939":["Cole Parmer",null,null],"l7940":["Cole Parmer",null,null],"l7941":["Allsheng",null,null],"l7942":["KIRIYAMA Glass",null,null],"l7943":["HERMLE",null,null],"l7944":["Eppendorf",null,null],"l7945":["PerkinElmer",null,null],"l7946":["B-ONE",null,null],"l7947":["CORNING",null,null],"l7948":["AS ONE",null,null],"l7949":["CC Mark (Nikkato)",null,null],"l7950":["AS ONE",null,null],"l7951":["VWR",null,null],"l7952":["COLE-PARMER",null,null],"l7953":["Ika Laboratories",null,null],"l7954":["GOLDWIN",null,null],"l7955":["Maskot",null,null],"l7956":["AS ONE",null,null],"l7957":["Tokyo Glass Kikai (TGK)",null,null],"l7958":["BM Equipment",null,null],"l7959":["BM Equipment",null,null],"l7961":["Binder",null,null],"l7962":["GILSON",null,null],"l7963":["Allsheng",null,null],"l7964":["Hettich",null,null],"l7965":["Heidolph",null,null],"l7966":["Eppendorf",null,null],"l7967":["Cosmo Speed",null,null],"l7968":["SANSYO",null,null],"l7969":["HIRSCHMANN",null,null],"l7970":["NALGENE",null,null],"l7971":["Cosmo Speed",null,null],"l7972":["Merck Millipore",null,null],"l7973":["SIBATA",null,null],"l7974":["SANSYO",null,null],"l7975":["Thermo Fisher Scientific",null,null],"l7976":["Tokyo Glass Kikai (TGK)",null,null],"l7977":["Interscience",null,null],"l7978":["Mettler Toledo",null,null],"l7979":["AS ONE",null,null],"l7980":["AS ONE",null,null],"l7981":["HIRSCHMANN",null,null],"l7982":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7983":["MERCK",null,null],"l7984":["Cole Parmer",null,null],"l7985":["Kartell",null,null],"l7986":["AS ONE",null,null],"l7987":["SANSYO",null,null],"l7989":["Merck Millipore",null,null],"l7990":["Merck Millipore",null,null],"l7991":["AS ONE",null,null],"l7992":["AS ONE",null,null],"l7993":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7994":["Merck Millipore",null,null],"l7995":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l7996":["Merck Millipore",null,null],"l7997":["Cosmo Speed",null,null],"l7998":["OHAUS",null,null],"l7999":["RS PRO",null,null],"l8000":["Tokyo Glass Kikai (TGK)",null,null],"l8001":["Merck Millipore",null,null],"l8002":["Cosmo Speed",null,null],"l8003":["SANKO",null,null],"l8004":["BOLL",null,null],"l8005":["NIKKO",null,null],"l8006":["Cole Parmer",null,null],"l8007":["BIO-BIK",null,null],"l8008":["AND",null,null],"l8009":["Global Water",null,null],"l8010":["Maruemu",null,null],"l8011":["LAB SAFETY SUPPLY",null,null],"l8012":["MERCK",null,null],"l8013":["AS ONE",null,null],"l8014":["KIRIYAMA Glass",null,null],"l8015":["Socorex",null,null],"l8016":["COLE-PARMER",null,null],"l8017":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8018":["SunKeep (formerly SunYu Printing)",null,null],"l8020":["SANSYO",null,null],"l8021":["SANSYO",null,null],"l8022":["Thermo Scientific",null,null],"l8023":["Tokyo Glass Kikai (TGK)",null,null],"l8024":["Koken",null,null],"l8025":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8026":["GILSON",null,null],"l8027":["Sigma-Aldrich",null,null],"l8028":["Merck Millipore",null,null],"l8029":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8030":["Thermo Fisher Scientific",null,null],"l8031":["Horiba",null,null],"l8032":["Thermo Fisher Scientific",null,null],"l8033":["Merck Millipore",null,null],"l8034":["AS ONE",null,null],"l8035":["Merck Millipore",null,null],"l8036":["YAMATO SCIENTIFIC",null,null],"l8037":["Tokyo Glass Kikai (TGK)",null,null],"l8038":["Thermo Fisher Scientific",null,null],"l8039":["Simport",null,null],"l8040":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8041":["CORNING",null,null],"l8042":["Thermo Scientific",null,null],"l8043":["Thermo Fisher Scientific",null,null],"l8044":["WHEATON",null,null],"l8045":["Cosmo Speed",null,null],"l8046":["WHEATON",null,null],"l8047":["Custom",null,null],"l8048":["BRAND",null,null],"l8049":["Ika Laboratories",null,null],"l8050":["Hanna Instruments",null,null],"l8051":["AS ONE",null,null],"l8052":["Schuett-Biotec",null,null],"l8053":["NAVIS",null,null],"l8054":["Cosmo Speed",null,null],"l8055":["Merck Millipore",null,null],"l8056":["Sanplatec",null,null],"l8057":["SANSYO",null,null],"l8058":["PCE Instruments",null,null],"l8059":["Duraline",null,null],"l8060":["DURAN",null,null],"l8061":["Maskot",null,null],"l8062":["Merck Millipore",null,null],"l8063":["Cosmo Speed",null,null],"l8064":["Cole Parmer",null,null],"l8065":["Cole Parmer",null,null],"l8066":["SANSYO",null,null],"l8067":["Tokyo Glass Kikai (TGK)",null,null],"l8068":["AS ONE",null,null],"l8069":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8070":["AS ONE",null,null],"l8071":["NAKAMURA SCIENTIFIC INSTRUMENTS INDUSTRY",null,null],"l8072":["Mettler Toledo",null,null],"l8073":["NICHIRYO",null,null],"l8074":["IWAKI (AGC Technoglass)",null,null],"l8075":["KOMYO RIKAGAKU KOGYO",null,null],"l8076":["AS ONE",null,null],"l8077":["Bohlender",null,null],"l8078":["AS ONE",null,null],"l8079":["Azbil (Yamatake)",null,null],"l8080":["Ika Laboratories",null,null],"l8081":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8082":["Koken",null,null],"l8083":["NUNC",null,null],"l8084":["ISIS",null,null],"l8085":["AS ONE",null,null],"l8086":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8087":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8088":["Merck Millipore",null,null],"l8089":["Eppendorf",null,null],"l8090":["Merck (Merck Millipore)",null,null],"l8091":["AS ONE",null,null],"l8092":["Whatman",null,null],"l8093":["Mettler Toledo",null,null],"l8094":["Merck Millipore",null,null],"l8095":["MILWAUKEE",null,null],"l8096":["MATRIX",null,null],"l8097":["Merck Millipore",null,null],"l8098":["Mettler Toledo",null,null],"l8099":["Velp",null,null],"l8100":["ASAHI KASEI",null,null],"l8102":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8103":["I.L.C.",null,null],"l8104":["Merck Millipore",null,null],"l8105":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8106":["Celltreat",null,null],"l8107":["Hanna Instruments",null,null],"l8108":["Celltreat",null,null],"l8109":["BM Equipment",null,null],"l8110":["HIRSCHMANN",null,null],"l8111":["Drummond Scientific Company",null,null],"l8113":["ASTRO PRODUCTS",null,null],"l8115":["AS ONE",null,null],"l8116":["AS ONE",null,null],"l8118":["Merck Millipore",null,null],"l8119":["RS PRO",null,null],"l8121":["Milwaukee Instrument",null,null],"l8122":["Tokyo Glass Kikai (TGK)",null,null],"l8124":["Benchmark Scientific",null,null],"l8125":["AS ONE",null,null],"l8126":["ADVANTEC",null,null],"l8127":["Benchmark Scientific",null,null],"l8128":["AS ONE",null,null],"l8129":["BIOSAN",null,null],"l8130":["KOKUYO",null,null],"l8131":["KENIS",null,null],"l8132":["FLON CHEMICAL",null,null],"l8133":["Maruem [Physical and Chemical Containers]",null,null],"l8134":["Maruem [Physical and Chemical Containers]",null,null],"l8135":["Maruem [Physical and Chemical Containers]",null,null],"l8136":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8137":["Yamato",null,null],"l8138":["ANDO KEIKI SEISAKUSHO",null,null],"l8139":["Maruemu",null,null],"l8140":["Ika Laboratories",null,null],"l8141":["PUDAK SCIENTIFIC",null,null],"l8142":["Thermo Fisher Scientific",null,null],"l8143":["Tokyo Glass Kikai (TGK)",null,null],"l8144":["TRUSCO",null,null],"l8145":["AS ONE",null,null],"l8146":["AS ONE",null,null],"l8147":["Mettler Toledo",null,null],"l8148":["Mettler Toledo",null,null],"l8149":["WATSON",null,null],"l8150":["Thermo Scientific",null,null],"l8151":["Hanna Instruments",null,null],"l8152":["Horiba",null,null],"l8153":["Merck Millipore",null,null],"l8154":["MN(MACHERRY-NAGEL)",null,null],"l8155":["Hanna Instruments",null,null],"l8156":["CORNING",null,null],"l8157":["BRAND",null,null],"l8158":["CORNING",null,null],"l8159":["SANSYO",null,null],"l8160":["Sefram",null,null],"l8161":["Merck Millipore",null,null],"l8162":["Thermo Fisher Scientific",null,null],"l8163":["CORNING",null,null],"l8164":["Climbing",null,null],"l8165":["Thermo Scientific",null,null],"l8166":["Tokyo Glass Kikai (TGK)",null,null],"l8167":["Merck Millipore",null,null],"l8168":["EVER GREEN",null,null],"l8169":["Eppendorf",null,null],"l8170":["IWAKI",null,null],"l8171":["IWAKI",null,null],"l8172":["Savillex",null,null],"l8173":["AS ONE",null,null],"l8174":["NARIKA",null,null],"l8175":["AS ONE",null,null],"l8176":["Cole Parmer",null,null],"l8177":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8178":["KENIS",null,null],"l8180":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8182":["Ika Laboratories",null,null],"l8183":["ABL",null,null],"l8184":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8185":["AS ONE",null,null],"l8186":["JEIO TECH",null,null],"l8187":["Tokyo Glass Kikai (TGK)",null,null],"l8188":["AS ONE",null,null],"l8189":["Cosmo Speed",null,null],"l8190":["AS ONE",null,null],"l8192":["Ika Laboratories",null,null],"l8193":["Biologix",null,null],"l8194":["Perkin Elmer",null,null],"l8195":["AS ONE",null,null],"l8196":["IWAKI (AGC Technoglass)",null,null],"l8197":["Cosmo Speed",null,null],"l8198":["Mettler Toledo",null,null],"l8199":["Hanna Instruments",null,null],"l8200":["Merck Millipore",null,null],"l8201":["Mettler Toledo",null,null],"l8202":["HomeMaster",null,null],"l8203":["Velp",null,null],"l8204":["Merck Millipore",null,null],"l8205":["SUNTEX",null,null],"l8206":["Velp",null,null],"l8207":["Sato Keiryoki Mfg",null,null],"l8208":["Velp",null,null],"l8209":["Hanna Instruments",null,null],"l8210":["Merck Millipore",null,null],"l8211":["Sato Keiryoki Mfg",null,null],"l8212":["IWAKI (AGC Technoglass)",null,null],"l8213":["Buchi",null,null],"l8214":["BM Equipment",null,null],"l8215":["BMBio",null,null],"l8216":["Drummond Scientific Company",null,null],"l8217":["Grace Bio-Labs",null,null],"l8218":["Labtech",null,null],"l8219":["BMBio",null,null],"l8220":["SANSYO",null,null],"l8221":["Tokyo Glass Kikai (TGK)",null,null],"l8222":["Merck (Merck Millipore)",null,null],"l8223":["SHOEI WORK'S",null,null],"l8224":["DURAN",null,null],"l8225":["HI-LAND MP",null,null],"l8226":["AS ONE",null,null],"l8227":["ADVANTEC",null,null],"l8228":["Socorex",null,null],"l8229":["AS ONE",null,null],"l8230":["AS ONE",null,null],"l8231":["Hanna Instruments",null,null],"l8232":["Sanplatec",null,null],"l8233":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8234":["ANDO KEIKI SEISAKUSHO",null,null],"l8235":["Eppendorf",null,null],"l8236":["AS ONE",null,null],"l8237":["Maruem [Physical and Chemical Containers]",null,null],"l8238":["Maruem [Physical and Chemical Containers]",null,null],"l8239":["Mizuho Chemical",null,null],"l8242":["Cole Parmer",null,null],"l8243":["AS ONE",null,null],"l8244":["B-ONE",null,null],"l8245":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8247":["AS ONE",null,null],"l8248":["Master Flex",null,null],"l8249":["SANSYO",null,null],"l8250":["SARSTEDT",null,null],"l8251":["Eppendorf",null,null],"l8252":["monotaro",null,null],"l8253":["Eppendorf",null,null],"l8254":["KENIS",null,null],"l8255":["Tokyo Glass Kikai (TGK)",null,null],"l8256":["Tokyo Glass Kikai (TGK)",null,null],"l8257":["Tokyo Glass Kikai (TGK)",null,null],"l8258":["Tokyo Glass Kikai (TGK)",null,null],"l8259":["Tokyo Glass Kikai (TGK)",null,null],"l8260":["Socorex",null,null],"l8261":["Burkle",null,null],"l8263":["AS ONE",null,null],"l8264":["Savillex",null,null],"l8265":["SANKO",null,null],"l8266":["SANSYO",null,null],"l8267":["Tokyo Glass Kikai (TGK)",null,null],"l8268":["Sampling Systems",null,null],"l8269":["CITOTEST",null,null],"l8270":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8271":["SHOEI WORK'S",null,null],"l8272":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8273":["Thermo Fisher Scientific",null,null],"l8274":["Simport",null,null],"l8275":["SANSYO",null,null],"l8276":["Cosmo Speed",null,null],"l8277":["DURAN",null,null],"l8278":["IWAKI (AGC Technoglass)",null,null],"l8279":["Merck Millipore",null,null],"l8280":["Tokyo Glass Kikai (TGK)",null,null],"l8281":["Merck Millipore",null,null],"l8282":["SANSYO",null,null],"l8283":["Thermo Fisher Scientific",null,null],"l8284":["ROMER",null,null],"l8285":["Kartell",null,null],"l8286":["SANSYO",null,null],"l8287":["AS ONE",null,null],"l8288":["AS ONE",null,null],"l8289":["WHEATON",null,null],"l8290":["AS ONE",null,null],"l8291":["Cole Parmer",null,null],"l8292":["Merck Millipore",null,null],"l8293":["Merck Millipore",null,null],"l8294":["Cole Parmer",null,null],"l8295":["Sanplatec",null,null],"l8296":["AS ONE",null,null],"l8297":["AS ONE",null,null],"l8298":["Thermo Scientific",null,null],"l8299":["Velp",null,null],"l8300":["Hanna Instruments",null,null],"l8301":["Cole Parmer",null,null],"l8302":["Merck Millipore",null,null],"l8303":["AS ONE",null,null],"l8304":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8305":["NITTO",null,null],"l8306":["Merck Millipore",null,null],"l8308":["OSAKA CHEMICAL",null,null],"l8309":["OSAKA CHEMICAL",null,null],"l8310":["OSAKA CHEMICAL",null,null],"l8311":["OSAKA CHEMICAL",null,null],"l8312":["OSAKA CHEMICAL",null,null],"l8313":["OSAKA CHEMICAL",null,null],"l8314":["OSAKA CHEMICAL",null,null],"l8315":["OSAKA CHEMICAL",null,null],"l8316":["OSAKA CHEMICAL",null,null],"l8317":["OSAKA CHEMICAL",null,null],"l8318":["OSAKA CHEMICAL",null,null],"l8319":["OSAKA CHEMICAL",null,null],"l8320":["AS ONE",null,null],"l8321":["AS ONE",null,null],"l8322":["Cole Parmer",null,null],"l8323":["3R Solution",null,null],"l8324":["3R Solution",null,null],"l8325":["Artec [School teaching materials and educational toys]",null,null],"l8326":["Eppendorf",null,null],"l8327":["Interscience",null,null],"l8328":["BM Equipment",null,null],"l8329":["PCE Instruments",null,null],"l8330":["Thermo Scientific",null,null],"l8331":["MERCK",null,null],"l8332":["Cole Parmer",null,null],"l8333":["Watson Marlow",null,null],"l8334":["SANSYO",null,null],"l8335":["Thermo Scientific",null,null],"l8336":["AS ONE",null,null],"l8337":["Masterflex",null,null],"l8338":["Hanna Instruments",null,null],"l8339":["AS ONE",null,null],"l8340":["SANSYO",null,null],"l8341":["Cosmo Speed",null,null],"l8342":["DLAB",null,null],"l8343":["Ika Laboratories",null,null],"l8344":["BMBio",null,null],"l8345":["Labtare",null,null],"l8347":["A-Gas Japan (formerly FUSO)",null,null],"l8348":["BMBio",null,null],"l8350":["Musashi Engineering",null,null],"l8351":["Allsheng",null,null],"l8352":["Merck Millipore",null,null],"l8353":["CORNING",null,null],"l8354":["SHOEI WORK'S",null,null],"l8356":["Non Brand",null,null],"l8357":["AS ONE",null,null],"l8359":["Hanna Instruments",null,null],"l8360":["Hirasawa",null,null],"l8361":["Merck Millipore",null,null],"l8362":["Biologix",null,null],"l8363":["SANSYO",null,null],"l8364":["AS ONE",null,null],"l8365":["IWAKI (AGC Technoglass)",null,null],"l8366":["AS ONE",null,null],"l8367":["Thermo Fisher Scientific",null,null],"l8368":["Cole Parmer",null,null],"l8369":["TPP",null,null],"l8370":["Eppendorf",null,null],"l8372":["AS ONE",null,null],"l8373":["AS ONE",null,null],"l8374":["BM Equipment",null,null],"l8375":["BM Equipment",null,null],"l8376":["GLOBE SCIENTIFIC",null,null],"l8377":["AS ONE",null,null],"l8378":["HERMLE",null,null],"l8379":["AS ONE",null,null],"l8380":["Eppendorf",null,null],"l8381":["YAMATO SCIENTIFIC",null,null],"l8382":["N-BIOTEK",null,null],"l8383":["AS ONE",null,null],"l8384":["Eppendorf",null,null],"l8385":["AS ONE",null,null],"l8386":["Merck Millipore",null,null],"l8387":["Sigma-Aldrich",null,null],"l8388":["Velp",null,null],"l8389":["Merck Millipore",null,null],"l8390":["SANSYO",null,null],"l8391":["AS ONE",null,null],"l8392":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8393":["VIDTEC",null,null],"l8394":["Tokyo Glass Kikai (TGK)",null,null],"l8395":["Merck Millipore",null,null],"l8396":["AS ONE",null,null],"l8397":["Merck Millipore",null,null],"l8398":["Cosmo Speed",null,null],"l8399":["Cosmo Speed",null,null],"l8400":["Merck Millipore",null,null],"l8401":["SANSYO",null,null],"l8402":["Sanplatec",null,null],"l8403":["Maruemu",null,null],"l8404":["NIKKO",null,null],"l8405":["Youken Science",null,null],"l8406":["TRUSCO",null,null],"l8407":["AS ONE",null,null],"l8408":["AS ONE",null,null],"l8410":["SANSYO",null,null],"l8411":["AS ONE",null,null],"l8412":["Asecos",null,null],"l8413":["Cole Parmer",null,null],"l8414":["AS ONE",null,null],"l8415":["DURAN",null,null],"l8416":["KUSATSU",null,null],"l8417":["KENIS",null,null],"l8418":["BOCHEM",null,null],"l8419":["KENIS",null,null],"l8420":["Hanna Instruments",null,null],"l8422":["AS ONE",null,null],"l8423":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8424":["DWK Life Sciences",null,null],"l8425":["AS ONE",null,null],"l8443":["AS ONE",null,null],"l8444":["NICHIRYO",null,null],"l8445":["Micronic Europe",null,null],"l8446":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8447":["Bio Craft",null,null],"l8448":["OHAUS",null,null],"l8449":["OneLab",null,null],"l8450":["Merck (Merck Millipore)",null,null],"l8451":["SANSYO",null,null],"l8452":["global science",null,null],"l8453":["AS ONE",null,null],"l8454":["SANSYO",null,null],"l8455":["Scienceware",null,null],"l8456":["AS ONE",null,null],"l8457":["AS ONE",null,null],"l8458":["Tokyo Glass Kikai (TGK)",null,null],"l8459":["NARIKA",null,null],"l8460":["AS ONE",null,null],"l8461":["AS ONE",null,null],"l8462":["SKC Instrument",null,null],"l8463":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8464":["Interscience",null,null],"l8465":["NiGK Corporation",null,null],"l8466":["Merck Millipore",null,null],"l8467":["Nitta",null,null],"l8468":["AS ONE",null,null],"l8469":["AS ONE",null,null],"l8470":["BM Equipment",null,null],"l8471":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8472":["Artec [School teaching materials and educational toys]",null,null],"l8473":["Artec [School teaching materials and educational toys]",null,null],"l8474":["Artec [School teaching materials and educational toys]",null,null],"l8475":["AS ONE",null,null],"l8476":["AS ONE",null,null],"l8477":["Burkle",null,null],"l8478":["FLON CHEMICAL",null,null],"l8480":["Maruem [Physical and Chemical Containers]",null,null],"l8481":["Merck Millipore",null,null],"l8482":["3R Solution",null,null],"l8483":["Aiwa Medical Industry Co., Ltd.",null,null],"l8484":["Aiwa Medical Industry Co., Ltd.",null,null],"l8485":["Aiwa Medical Industry Co., Ltd.",null,null],"l8486":["AS ONE",null,null],"l8487":["Maruem [Physical and Chemical Containers]",null,null],"l8488":["ADVANTEC",null,null],"l8489":["BOQU",null,null],"l8490":["Hanna Instruments",null,null],"l8491":["Velp",null,null],"l8492":["JEIO TECH",null,null],"l8493":["IWAKI (AGC Technoglass)",null,null],"l8494":["JEIO TECH",null,null],"l8496":["Ika Laboratories",null,null],"l8497":["Rocker",null,null],"l8498":["IWAKI (AGC Technoglass)",null,null],"l8499":["Hanna Instruments",null,null],"l8500":["Tokyo Glass Kikai (TGK)",null,null],"l8501":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8502":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8504":["SPL Life Sciences",null,null],"l8505":["Merck Millipore",null,null],"l8507":["JEIO TECH",null,null],"l8508":["AS ONE",null,null],"l8510":["DLAB",null,null],"l8512":["Buchi",null,null],"l8513":["Grace Bio-Labs",null,null],"l8515":["Eppendorf",null,null],"l8516":["Merck Millipore",null,null],"l8517":["Tokyo Glass Kikai (TGK)",null,null],"l8518":["BIORAD",null,null],"l8519":["Cosmo Speed",null,null],"l8520":["SANSYO",null,null],"l8521":["Bio Craft",null,null],"l8522":["Cole Parmer",null,null],"l8523":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8524":["SPL",null,null],"l8525":["Allsheng",null,null],"l8526":["NUNC",null,null],"l8527":["Bio Craft",null,null],"l8528":["B-ONE",null,null],"l8529":["SANSYO",null,null],"l8530":["Allsheng",null,null],"l8531":["AS ONE",null,null],"l8532":["AS ONE",null,null],"l8533":["Socorex",null,null],"l8534":["Hanna Instruments",null,null],"l8536":["Merck Millipore",null,null],"l8537":["Cosmo Speed",null,null],"l8538":["Thermo Scientific",null,null],"l8539":["Thermo Scientific",null,null],"l8540":["Cole Parmer",null,null],"l8543":["DWK Life Sciences","635245",null],"l8545":["DWK Life Sciences","28010-100",null],"l8547":["DWK Life Sciences","242548205",null],"l8548":["DWK Life Sciences","419364",null],"l8549":["DWK Life Sciences","27060-25",null],"l8550":["DWK Life Sciences","29020-60",null],"l8551":["DWK Life Sciences","28017A-1",null],"l8552":["DWK Life Sciences","456900-2024",null],"l8553":["Tokyo Glass Kikai (TGK)",null,null],"l8554":["Ika Laboratories",null,null],"l8555":["Coors",null,null],"l8556":["ERECTA",null,null],"l8557":["Thermo Scientific",null,null],"l8558":["AS ONE",null,null],"l8559":["Proface",null,null],"l8560":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8561":["Cole Parmer",null,null],"l8562":["AS ONE",null,null],"l8563":["Master Flex",null,null],"l8564":["Thermo Fisher Scientific",null,null],"l8573":["DWK Life Sciences","247816107",null],"l8574":["DWK Life Sciences","247826157",null],"l8575":["DWK Life Sciences","247726101",null],"l8576":["DWK Life Sciences","244406902",null],"l8577":["DWK Life Sciences","251555305",null],"l8578":["DWK Life Sciences","211949157",null],"l8579":["DWK Life Sciences","213115407",null],"l8580":["DWK Life Sciences","KC29048T-2000",null],"l8581":["DWK Life Sciences","15115-24",null],"l8582":["Cole Parmer",null,null],"l8584":["Waterplus",null,null],"l8585":["SANSYO",null,null],"l8586":["Sanplatec",null,null],"l8587":["AS ONE",null,null],"l8588":["Merck Millipore",null,null],"l8589":["AS ONE",null,null],"l8591":["Thermo Scientific",null,null],"l8592":["Merck Millipore",null,null],"l8593":["I.L.C.",null,null],"l8594":["BM Equipment",null,null],"l8595":["Merck Millipore",null,null],"l8596":["BMBio",null,null],"l8598":["Grace Bio-Labs",null,null],"l8599":["Thermo Fisher Scientific",null,null],"l8600":["Bio Craft",null,null],"l8601":["LABCONCO",null,null],"l8602":["BM Equipment",null,null],"l8603":["BM Equipment",null,null],"l8605":["Labware Charuzu",null,null],"l8606":["DLAB",null,null],"l8607":["Thermo Fisher Scientific",null,null],"l8608":["Thermo Fisher Scientific",null,null],"l8609":["global science",null,null],"l8610":["Eppendorf",null,null],"l8611":["NARIKA",null,null],"l8612":["NICHIRYO",null,null],"l8613":["YAMATO SCIENTIFIC",null,null],"l8614":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8615":["Merck Millipore",null,null],"l8616":["Merck Millipore",null,null],"l8617":["Merck Millipore",null,null],"l8618":["BM Equipment",null,null],"l8619":["WHEATON",null,null],"l8620":["NIKKO",null,null],"l8621":["Scilab",null,null],"l8622":["AS ONE",null,null],"l8623":["Merck Millipore",null,null],"l8624":["Merck Millipore",null,null],"l8625":["AS ONE",null,null],"l8626":["AS ONE",null,null],"l8627":["Kowa Optronics",null,null],"l8628":["Merck Millipore",null,null],"l8629":["AS ONE",null,null],"l8630":["Hanna Instruments",null,null],"l8631":["Merck Millipore",null,null],"l8632":["Cole Parmer",null,null],"l8633":["AS ONE",null,null],"l8634":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8635":["OneMed",null,null],"l8636":["Maruemu",null,null],"l8637":["Merck Millipore",null,null],"l8638":["AS ONE",null,null],"l8639":["AS ONE",null,null],"l8640":["Merck Millipore",null,null],"l8641":["EVER GREEN",null,null],"l8642":["Sanplatec",null,null],"l8643":["Tokyo Glass Kikai (TGK)",null,null],"l8644":["Thermo Fisher Scientific",null,null],"l8645":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8646":["Maruemu",null,null],"l8647":["Binder",null,null],"l8648":["KENIS",null,null],"l8649":["MERCK",null,null],"l8650":["SANSYO",null,null],"l8651":["AS ONE",null,null],"l8652":["BM Equipment",null,null],"l8654":["AS ONE",null,null],"l8655":["Velp",null,null],"l8656":["WHEATON",null,null],"l8657":["AS ONE",null,null],"l8658":["Heidolph",null,null],"l8659":["AS ONE",null,null],"l8660":["Merck Millipore",null,null],"l8661":["Rocker",null,null],"l8662":["Labolytic",null,null],"l8663":["AS ONE",null,null],"l8664":["KIMBLE",null,null],"l8665":["SPL Life Sciences",null,null],"l8666":["AS ONE",null,null],"l8667":["Tokyo Glass Kikai (TGK)",null,null],"l8668":["Ika Laboratories",null,null],"l8669":["SEKIYA",null,null],"l8678":["DWK Life Sciences","292847304",null],"l8679":["DWK Life Sciences","3766/03",null],"l8680":["DWK Life Sciences","287910-0000",null],"l8681":["DWK Life Sciences","DS100W/AS",null],"l8682":["DWK Life Sciences","586280-0022",null],"l8683":["DWK Life Sciences","419350",null],"l8684":["DWK Life Sciences","419362",null],"l8685":["DWK Life Sciences","419366",null],"l8686":["Thermo Scientific",null,null],"l8687":["AS ONE",null,null],"l8688":["AS ONE",null,null],"l8689":["Synthware",null,null],"l8690":["DURAN",null,null],"l8691":["Cole Parmer",null,null],"l8692":["NAVIS",null,null],"l8693":["KENIS",null,null],"l8694":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8695":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8696":["NUNC",null,null],"l8697":["Mettler Toledo",null,null],"l8698":["Merck Millipore",null,null],"l8699":["YSI",null,null],"l8700":["Simport",null,null],"l8701":["SKC Instrument",null,null],"l8702":["Allsheng",null,null],"l8703":["BM Equipment",null,null],"l8704":["Koken",null,null],"l8705":["Hanna Instruments",null,null],"l8706":["Labtech",null,null],"l8707":["Merck Millipore",null,null],"l8708":["AS ONE",null,null],"l8709":["AS ONE",null,null],"l8710":["JEIO TECH",null,null],"l8711":["B-ONE",null,null],"l8712":["Cole Parmer",null,null],"l8713":["CAT",null,null],"l8715":["B-ONE",null,null],"l8716":["Ika Laboratories",null,null],"l8717":["TRANS INSTRUMENTS",null,null],"l8718":["BEL ENGINEERING",null,null],"l8719":["Yamato",null,null],"l8720":["AS ONE",null,null],"l8721":["AS ONE",null,null],"l8722":["Glas-Col",null,null],"l8723":["B-ONE",null,null],"l8724":["AMTAST",null,null],"l8725":["Non Brand",null,null],"l8726":["Paul Marienfeld",null,null],"l8727":["JUSTRITE",null,null],"l8728":["ASTRO PRODUCTS",null,null],"l8729":["AS ONE",null,null],"l8730":["SANSYO",null,null],"l8731":["CC Mark (Nikkato)",null,null],"l8732":["Cole Parmer",null,null],"l8733":["Burkle",null,null],"l8734":["AS ONE",null,null],"l8735":["Tokyo Glass Kikai (TGK)",null,null],"l8736":["Thermo Fisher Scientific",null,null],"l8737":["Biologix",null,null],"l8738":["NARIKA",null,null],"l8739":["AS ONE",null,null],"l8741":["DURAN",null,null],"l8742":["PUDAK SCIENTIFIC",null,null],"l8743":["SIBATA SCIENTIFIC TECHNOLOGY",null,null],"l8744":["Thermo Fisher Scientific",null,null],"l8745":["MN(MACHERRY-NAGEL)",null,null],"l8746":["BEL-ART",null,null],"l8747":["FALCON",null,null],"l8748":["AS ONE",null,null],"l8749":["Cole Parmer",null,null],"l8750":["JEIO TECH",null,null],"l8751":["AS ONE",null,null],"l8752":["COLE-PARMER",null,null],"l8754":["Cole Parmer",null,null],"l8755":["BRAND",null,null],"l8756":["DLAB",null,null],"l8757":["ADVANTEC",null,null],"l8758":["Cole Parmer",null,null],"l8759":["AS ONE",null,null],"l8760":["AS ONE",null,null],"l8761":["Whirl-Pak",null,null],"l8762":["Dino-Lite",null,null],"l8763":["Non Brand",null,null],"l8764":["arrow",null,null],"l8766":["Sanplatec",null,null],"l8767":["Non Brand",null,null],"l8768":["Non Brand",null,null],"l8769":["SANSYO",null,null],"l8770":["Quickfit",null,null],"l8771":["OHAUS",null,null],"l8772":["Cosmo Speed",null,null],"l8773":["TRUSCO",null,null],"l8774":["Non Brand",null,null],"l8775":["OAKTON",null,null],"l8776":["Usbeck",null,null],"l8777":["AS ONE",null,null],"l8778":["Perkin Elmer",null,null],"l8779":["AS ONE",null,null],"l8780":["CITOTEST",null,null],"l8781":["AS ONE",null,null],"l8782":["Hirasawa",null,null],"l8783":["AS ONE",null,null],"l8784":["NALGENE",null,null],"l8785":["Cole Parmer",null,null],"l8786":["AS ONE",null,null],"l8787":["ELTRA",null,null],"l8788":["AS ONE",null,null],"l8789":["WHEATON",null,null],"l8790":["MERCK",null,null],"l8791":["Cole Parmer",null,null],"l8792":["BOROSIL",null,null],"l8793":["SANSYO",null,null],"l8794":["DURAN",null,null],"l8795":["AS ONE",null,null],"l8797":["Store Express",null,null],"l8799":["Tokyo Glass Kikai (TGK)",null,null],"l8800":["Cole Parmer",null,null],"l8801":["Merck Millipore",null,null],"l8802":["AS ONE",null,null],"l8803":["SANSYO",null,null],"l8804":["ISIS",null,null],"l8805":["RIDGID",null,null],"l8806":["Synthware",null,null],"l8808":["AS ONE",null,null],"l8809":["BOROSIL",null,null],"l8810":["Kartell",null,null],"l8811":["BRAND",null,null],"l8812":["BM Equipment",null,null],"l8814":["SIWARE",null,null],"l8815":["ISOLAB",null,null],"l8816":["Cole Parmer",null,null],"l8817":["Cole Parmer",null,null],"l8818":["AS ONE",null,null],"l8819":["SANSYO",null,null],"l8820":["Sigma-Aldrich",null,null],"l8821":["ASPURE (AS ONE)",null,null],"l8822":["ROMER",null,null],"l8823":["VWR",null,null],"l8824":["CORNING",null,null],"l8825":["AS ONE",null,null],"l8826":["Cole Parmer",null,null],"l8827":["LLG Labware",null,null],"l8829":["3M",null,null],"l8831":["Sigma-Aldrich",null,null],"p7440":["Guerlain",null,null],"p7441":["Guerlain",null,null],"p7442":["Guerlain",null,null],"p7443":["Guerlain",null,null],"p7444":["Guerlain",null,null],"p7445":["Guerlain",null,null],"p7446":["Guerlain",null,null],"p7447":["Guerlain",null,null],"p7448":["Guerlain",null,null],"p7449":["Guerlain",null,null],"p7450":["Guerlain",null,null],"p7451":["Guerlain",null,null],"p7452":["Guerlain",null,null],"p7453":["Guerlain",null,null],"p7462":["BDK",null,null],"p7464":["Chanel",null,null],"p7465":["Chanel",null,null],"p7473":["Burberry",null,null],"p7475":["Burberry",null,null],"p7476":["Burberry",null,null],"p7477":["Burberry",null,null],"p7505":["Chanel",null,null],"p7506":["Chanel",null,null],"p7507":["Chanel",null,null],"p7508":["Chanel",null,null],"p7509":["Chanel",null,null],"p7510":["Chanel",null,null],"p7511":["Chanel",null,null],"p7512":["Chanel",null,null],"p7513":["Chanel",null,null],"p7516":["Chanel",null,null],"p7518":["Chloé",null,null],"p7519":["Chloé",null,null],"p7520":["Chloé",null,null],"p7521":["Chloé",null,null],"p7522":["Chloé",null,null],"p7523":["Chloé",null,null],"p7524":["Chloé",null,null],"p7525":["Chloé",null,null],"p7538":["SAFF & Co.",null,null],"p7541":["Creed",null,null],"p7542":["Creed",null,null],"p7543":["Creed",null,null],"p7544":["Creed",null,null],"p7545":["Creed",null,null],"p7546":["Creed",null,null],"p7547":["Creed",null,null],"p7548":["Creed",null,null],"p7549":["Creed",null,null],"p7550":["Creed",null,null],"p7551":["Creed",null,null],"p7552":["Creed",null,null],"p7553":["Creed",null,null],"p7554":["Creed",null,null],"p7555":["Creed",null,null],"p7556":["Creed",null,null],"p7558":["Creed",null,null],"p7876":["Dior",null,null],"p7877":["Dior",null,null],"p7879":["Dior",null,null],"p7880":["Dior",null,null],"p7881":["Dior",null,null],"p7882":["Dior",null,null],"p7883":["Dior",null,null],"p7884":["Dior",null,null],"p7885":["Dior",null,null],"p7886":["Dior",null,null],"p7887":["Dior",null,null],"p7888":["Dior",null,null],"p7889":["Dior",null,null],"p7890":["Dior",null,null],"p7891":["Dior",null,null],"p7892":["Dior",null,null],"p7894":["Dior",null,null],"p7897":["Dior",null,null],"p7898":["Diptyque",null,null],"p7899":["Diptyque",null,null],"p7901":["Diptyque",null,null],"p7902":["Diptyque",null,null],"p7905":["Dolce & Gabbana",null,null],"p7908":["Dolce & Gabbana",null,null],"p7910":["Dolce & Gabbana",null,null],"p7921":["Dolce & Gabbana",null,null],"p7997":["Givenchy",null,null],"p8015":["Giorgio Armani",null,null],"p8016":["Giorgio Armani",null,null],"p8017":["Giorgio Armani",null,null],"p8018":["Giorgio Armani",null,null],"p8021":["Giorgio Armani",null,null],"p8022":["Giorgio Armani",null,null],"p8023":["Giorgio Armani",null,null],"p8024":["Giorgio Armani",null,null],"p8025":["Giorgio Armani",null,null],"p8026":["Giorgio Armani",null,null],"p8027":["Giorgio Armani",null,null],"p8028":["Givenchy",null,null],"p8030":["Givenchy",null,null],"p8032":["Givenchy",null,null],"p8034":["Givenchy",null,null],"p8035":["Givenchy",null,null],"p8036":["Givenchy",null,null],"p8037":["Givenchy",null,null],"p8038":["Givenchy",null,null],"p8039":["Givenchy",null,null],"p8041":["Givenchy",null,null],"p8045":["Gucci",null,null],"p8048":["Gucci",null,null],"p8049":["Gucci",null,null],"p8051":["Gucci",null,null],"p8052":["Gucci",null,null],"p8053":["Gucci",null,null],"p8054":["Gucci",null,null],"p8055":["Gucci",null,null],"p8056":["Gucci",null,null],"p8057":["Gucci",null,null],"p8058":["Gucci",null,null],"p8060":["Gucci",null,null],"p8061":["Gucci",null,null],"p8063":["Gucci",null,null],"p8066":["Gucci",null,null],"p8082":["Hermès",null,null],"p8085":["Hermès",null,null],"p8088":["Hermès",null,null],"p8089":["Hermès",null,null],"p8092":["Hermès",null,null],"p8113":["Guerlain",null,null],"p8114":["SAFF & Co.",null,null],"p8159":["Jo Malone London",null,null],"p8160":["Jo Malone London",null,null],"p8161":["Jo Malone London",null,null],"p8162":["Jo Malone London",null,null],"p8163":["Jo Malone London",null,null],"p8164":["Jo Malone London",null,null],"p8165":["Jo Malone London",null,null],"p8181":["SAFF & Co.",null,null],"p8182":["SAFF & Co.",null,null],"p8207":["Lancome",null,null],"p8226":["Guerlain",null,null],"p8230":["SAFF & Co.",null,null],"p8240":["Maison Francis Kurkdjian",null,null],"p8241":["Maison Francis Kurkdjian",null,null],"p8242":["Maison Francis Kurkdjian",null,null],"p8243":["Maison Francis Kurkdjian",null,null],"p8244":["Maison Francis Kurkdjian",null,null],"p8245":["Maison Francis Kurkdjian",null,null],"p8246":["Maison Francis Kurkdjian",null,null],"p8247":["Maison Francis Kurkdjian",null,null],"p8248":["Maison Francis Kurkdjian",null,null],"p8249":["Maison Francis Kurkdjian",null,null],"p8250":["Maison Francis Kurkdjian",null,null],"p8251":["Maison Francis Kurkdjian",null,null],"p8252":["Maison Francis Kurkdjian",null,null],"p8253":["Maison Margiela",null,null],"p8254":["Maison Margiela",null,null],"p8255":["Maison Margiela",null,null],"p8256":["Maison Margiela",null,null],"p8258":["SAFF & Co.",null,null],"p8293":["SAFF & Co.",null,null],"p8294":["Dior",null,null],"p8295":["Dior",null,null],"p8298":["Guerlain",null,null],"p8299":["Guerlain",null,null],"p8309":["SAFF & Co.",null,null],"p8311":["Burberry",null,null],"p8312":["Burberry",null,null],"p8317":["Burberry",null,null],"p8345":["Guerlain",null,null],"p8350":["Paco Rabanne",null,null],"p8353":["Paco Rabanne",null,null],"p8354":["Paco Rabanne",null,null],"p8481":["Dior",null,null],"p8665":["Maison Margiela",null,null],"p8802":["Tom Ford",null,null],"p8854":["Yves Saint Laurent",null,null],"p8867":["Parfums de Marly",null,null],"p8869":["Parfums de Marly",null,null],"p8871":["Parfums de Marly",null,null],"p8872":["Parfums de Marly",null,null],"p8875":["Parfums de Marly",null,null],"p8876":["Parfums de Marly",null,null],"p8877":["Parfums de Marly",null,null],"p8879":["Parfums de Marly",null,null],"p8880":["Parfums de Marly",null,null],"p8882":["Parfums de Marly",null,null],"p8883":["Parfums de Marly",null,null],"p8884":["Parfums de Marly",null,null],"p8885":["Parfums de Marly",null,null],"p8886":["Parfums de Marly",null,null],"p8888":["Parfums de Marly",null,null],"p8889":["Parfums de Marly",null,null],"p8891":["Parfums de Marly",null,null],"p8892":["Parfums de Marly",null,null],"p8908":["Guerlain",null,null],"p8930":["Prada",null,null],"p8932":["Prada",null,null],"p8933":["Prada",null,null],"p8934":["Prada",null,null],"p8935":["Prada",null,null],"p8936":["Prada",null,null],"p8937":["Prada",null,null],"p8939":["Prada",null,null],"p8940":["Prada",null,null],"p8941":["Prada",null,null],"p8942":["Prada",null,null],"p8946":["Prada",null,null],"p8948":["Prada",null,null],"p8949":["Prada",null,null],"p8950":["Prada",null,null],"p8955":["SAFF & Co.",null,null],"p8971":["SAFF & Co.",null,null],"p8972":["SAFF & Co.",null,null],"p8973":["SAFF & Co.",null,null],"p8974":["SAFF & Co.",null,null],"p8975":["SAFF & Co.",null,null],"p8976":["SAFF & Co.",null,null],"p8977":["SAFF & Co.",null,null],"p8985":["Guerlain",null,null],"p8989":["Guerlain",null,null],"p8991":["SAFF & Co.",null,null],"p9009":["Tom Ford",null,null],"p9010":["Tom Ford",null,null],"p9011":["Tom Ford",null,null],"p9012":["Tom Ford",null,null],"p9013":["Tom Ford",null,null],"p9014":["Tom Ford",null,null],"p9015":["Tom Ford",null,null],"p9016":["Tom Ford",null,null],"p9017":["Tom Ford",null,null],"p9018":["Tom Ford",null,null],"p9019":["Tom Ford",null,null],"p9020":["Tom Ford",null,null],"p9021":["Tom Ford",null,null],"p9022":["Tom Ford",null,null],"p9023":["Tom Ford",null,null],"p9026":["Tom Ford",null,null],"p9027":["Tom Ford",null,null],"p9028":["Tom Ford",null,null],"p9029":["Tom Ford",null,null],"p9030":["Tom Ford",null,null],"p9031":["Tom Ford",null,null],"p9032":["Tom Ford",null,null],"p9033":["Tom Ford",null,null],"p9044":["SAFF & Co.",null,null],"p9051":["Valentino",null,null],"p9052":["Valentino",null,null],"p9053":["Valentino",null,null],"p9054":["Valentino",null,null],"p9055":["Valentino",null,null],"p9058":["Valentino",null,null],"p9059":["Valentino",null,null],"p9060":["Valentino",null,null],"p9061":["Valentino",null,null],"p9062":["Valentino",null,null],"p9070":["Versace",null,null],"p9071":["Versace",null,null],"p9072":["Versace",null,null],"p9074":["Versace",null,null],"p9075":["Versace",null,null],"p9076":["Versace",null,null],"p9080":["VERSACE",null,null],"p9082":["Versace",null,null],"p9083":["Versace",null,null],"p9085":["Versace",null,null],"p9087":["Versace",null,null],"p9088":["Versace",null,null],"p9095":["Xerjoff",null,null],"p9096":["Xerjoff",null,null],"p9097":["Xerjoff",null,null],"p9098":["Xerjoff",null,null],"p9100":["Xerjoff",null,null],"p9104":["Xerjoff",null,null],"p9105":["Xerjoff",null,null],"p9107":["Xerjoff",null,null],"p9108":["Xerjoff",null,null],"p9109":["Xerjoff",null,null],"p9110":["Xerjoff",null,null],"p9111":["Xerjoff",null,null],"p9116":["Xerjoff",null,null],"p9118":["Xerjoff",null,null],"p9119":["Xerjoff",null,null],"p9120":["Xerjoff",null,null],"p9121":["Xerjoff",null,null],"p9123":["SAFF & Co.",null,null],"p9131":["Yves Saint Laurent",null,null],"p9132":["Yves Saint Laurent",null,null],"p9133":["Yves Saint Laurent",null,null],"p9134":["Yves Saint Laurent",null,null],"p9135":["Yves Saint Laurent",null,null],"p9137":["Yves Saint Laurent",null,null],"p9138":["Yves Saint Laurent",null,null],"p9139":["Yves Saint Laurent",null,null],"p9140":["Yves Saint Laurent",null,null],"p9146":["Yves Saint Laurent",null,null],"p9147":["Yves Saint Laurent",null,null],"p9174":["Dynamique",null,null],"p9177":["Jean Paul Gaultier",null,null],"p9199":["Nasomatto",null,null],"p9203":["Versace",null,null],"p9219":["Mykonos",null,null],"p9222":["Creed",null,null],"p9223":["Lanvin",null,null],"l8246":["Bürkle","5354-3000",null],"l8426":["Bürkle","5354-5010",null],"l8427":["Bürkle","5378-1002",null],"l8428":["Bürkle","5378-1009",null],"l8429":["Bürkle","5378-1030",null],"l8430":["Bürkle","5378-0042",null],"l8431":["Bürkle","5386-0104",null],"l8432":["Bürkle","5387-0050",null],"l8433":["Bürkle","5365-1000",null],"l8434":["Bürkle","5379-1035",null],"l8435":["Bürkle","9602-0251",null],"l8436":["Bürkle","5339-0300",null],"l8437":["Bürkle","5379-1024",null],"l8438":["Bürkle","5379-1023",null],"l8439":["Bürkle","9604-0003",null],"l8440":["Bürkle","9622-0200",null],"l8441":["Bürkle","9606-0080",null],"l8442":["Bürkle","5379-1026",null],"l8541":["Bürkle","0435-9200",null],"l8542":["Bürkle","7210-0500",null],"l8544":["Bürkle","7204-0500",null],"l8546":["Bürkle","3414-0120",null],"l8565":["Bürkle","5605-1000",null],"l8566":["Bürkle","0435-9104",null],"l8567":["Bürkle","0500-0100",null],"l8568":["Bürkle","7503-0100",null],"l8569":["Bürkle","3414-9900",null],"l8570":["Bürkle","5331-1060",null],"l8571":["Bürkle","5344-0400",null],"l8572":["Bürkle","5378-6004",null],"l8670":["Bürkle","0310-2056",null],"l8671":["Bürkle","9650-0653",null],"l8672":["Bürkle","9668-0200",null],"l8673":["Bürkle","9695-3025",null],"l8674":["Bürkle","9760-1423",null],"l8675":["Bürkle","8548-0030",null],"l8676":["Bürkle","8618-0002",null],"l8677":["Bürkle","5386-0022",null]};
(() => {
  'use strict';
  const params=new URLSearchParams(location.search), keys=params.getAll('produk'), ls=params.getAll('lang');
  const key=keys.length===1?keys[0]:'', file=nativeCatalogFile(key);
  const locales=['id','en','ms','fr','es'];
  if (!file || !/(?:^|\/)(laboratorium|parfum-(?:designer|lokal|niche|timur-tengah))(?:\.html)?\/?$/i.test(location.pathname) || ls.length>1 || (ls.length && !locales.includes(ls[0]))) return;
  const want=ls[0]||'id';
  const currentFile=location.pathname.split('/').filter(Boolean).pop().replace(/\.html$/i,'')+'.html';
  Object.defineProperty(globalThis,'DiracImportedDetail',{value:true});
  if (currentFile!==file){location.replace(nativeCatalogPath(key,want));return;}
  const lab=key[0]==='l', index=locales.indexOf(want), root=document.documentElement;
  root.setAttribute('data-native-detail-active','');
  root.setAttribute('data-native-item-pending',['Memuat detail produk…','Loading product details…','Memuatkan butiran produk…','Chargement de la fiche produit…','Cargando los detalles del producto…'][index]);
  const listHash=lab?'#katalog':'#katalog-produk-'+file.slice(7,-5);
  const listAddress=(term='')=>{const u=new URL(file,location.href);if(want!=='id')u.searchParams.set('lang',want);if(term)u.searchParams.set('cari',term);u.hash=listHash;return u.href;};
  const canonical=lang=>new URL(nativeCatalogPath(key,lang),location.href).href;
  const node=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
  const replaceContents=(target,...children)=>{target.textContent='';target.append(...children);};
  const fixed=(n,value)=>{if(n){n.setAttribute('data-dirac-no-translate','');n.textContent=value||'';}return n;};
  const display=r=>lab?DiracProductLocales.lab(r.name,r.source_name,r.visual,r.reference,r.category,r.key,want):DiracProductLocales.perfume(r.name,r.format,r.volume,r.concentration,r.segment,r.key,want,r.visual,r.status,r.visual_type);
  const localURL=f=>/^[a-z0-9][a-z0-9._-]{0,100}\.webp$/i.test(f||'')?new URL(f,location.href).href:'';
  function verifiedImage(s){
    if(localURL(s))return localURL(s);
    let u;try{u=new URL(s);}catch{return '';}
    return u.protocol==='https:' && !u.username && !u.password && !u.port && !u.search && !u.hash && ['gtkeamanan-sketch.github.io','gtlivechat-cpu.github.io'].includes(u.hostname) && /^\/[a-z0-9]+\/[a-z0-9._-]+\.webp$/i.test(u.pathname)?u.href:'';
  }
  const urlImage=(img,record,alt,missing)=>{
    if(!img)return;
    img.alt=alt;img.decoding='async';img.loading='eager';
    const main=verifiedImage(record.image), backup=localURL(record.image_local||'');
    const fail=()=>{img.hidden=true;img.removeAttribute('itemprop');if(missing)missing();};
    if(!main&&!backup){fail();return;}
    const first=main||backup;
    img.hidden=false;img.setAttribute('itemprop','image');
    const onFail=()=>{if(backup && backup!==first){img.addEventListener('error',fail,{once:true});img.src=backup;}else fail();};
    if(img.currentSrc===first && img.complete && !img.naturalWidth)onFail();
    else{img.addEventListener('error',onFail,{once:true});if(img.getAttribute('src')!==first)img.src=first;}
  };
  const quickMeta=(cp,m,r)=>{
    const brand=m.confirmedBrand,brandSuffix=brand&&!m.title.toLowerCase().includes(brand.toLowerCase())?' · '+brand:'';
    const pageTitle=m.title+brandSuffix+' · '+m.code+' · '+m.kind,summary=cp.summary+brandSuffix+' · '+r.key.toUpperCase();
    document.title=pageTitle;document.documentElement.lang=want;
    const tags={description:summary,keywords:[cp.keywords,m.confirmedBrand,m.code].filter(Boolean).join(', '),'og:title':pageTitle,'og:description':summary,'og:type':'product','og:url':canonical(want),'og:image':verifiedImage(r.image),'og:image:alt':m.alt,'twitter:title':pageTitle,'twitter:description':summary,'twitter:image':verifiedImage(r.image),'twitter:image:alt':m.alt,'og:locale':['id_ID','en_US','ms_MY','fr_FR','es_ES'][index]};
    for(const [name,value]of Object.entries(tags)){const attr=name.startsWith('og:')?'property':'name';let e=document.head.querySelector('meta['+attr+'="'+name+'"]');if(!value){if(e)e.remove();continue;}if(!e){e=node('meta');e.setAttribute(attr,name);document.head.append(e);}e.content=value;}
    for(const l of ['canonical',...locales,'x-default']){const primary=l==='canonical';let e=document.head.querySelector(primary?'link[rel="canonical"]':'link[rel="alternate"][hreflang="'+l+'"]');if(!e){e=node('link');e.rel=primary?'canonical':'alternate';if(!primary)e.hreflang=l;document.head.append(e);}e.href=canonical(primary?want:l==='x-default'?'id':l);}
    const robots=document.head.querySelector('meta[name="robots"]');if(robots)robots.content='index,follow';
  };
  const fallbackError=['Detail produk belum dapat dimuat.','Product details could not be loaded.','Butiran produk belum dapat dimuatkan.','La fiche produit n’a pas pu être chargée.','No se pudieron cargar los detalles del producto.'][index];
  const lswitch=control=>{if(locales.includes(control.value)&&control.value!==want)location.assign(canonical(control.value));};
  function fill(detail,r,cp,m){
    const select=s=>detail.querySelector(s), all=s=>detail.querySelectorAll(s);
    const put=(s,t)=>fixed(select(s),t);
    detail.setAttribute('data-native-item',key);detail.setAttribute('data-compact-route',key);
    detail.setAttribute('itemscope','');detail.setAttribute('itemtype','https://schema.org/Product');detail.setAttribute('lang',want);
    for (const button of all('[data-detail-back],[data-detail-all],[data-lab-detail-back],[data-lab-detail-all]'))button.href=listAddress();
    put('.ptd-market-back','← '+m.back);put('.ptd-market-secondary','← '+m.back);put('[data-detail-all],[data-lab-detail-all]',m.all+' →');
    const crumbs=all('.ptd-market-breadcrumb a');if(crumbs[0]){fixed(crumbs[0],m.home);crumbs[0].href='./index.html'+(want==='id'?'':'?lang='+want);}if(crumbs[1]){fixed(crumbs[1],m.kind);crumbs[1].href=listAddress();}
    const title=put('#lab-detail-title,[data-detail-title]',m.title);if(title)title.setAttribute('itemprop','name');
    put('#lab-detail-breadcrumb-name,[data-detail-breadcrumb-name]',m.title);
    put('#lab-detail-category,[data-detail-category]',m.category)?.setAttribute('itemprop','category');
    put('#lab-detail-sku,[data-detail-status]',m.code)?.setAttribute('itemprop','sku');
    const brand=put('#lab-detail-brand,[data-detail-brandline]',m.brand);if(brand){if(m.confirmedBrand)brand.setAttribute('itemprop','brand');else brand.removeAttribute('itemprop');}
    put('#lab-detail-subcategory,[data-detail-notes]',m.category);put('#lab-detail-price,[data-detail-price]',m.quote);
    put('#lab-detail-meta,[data-detail-meta]',m.status);put('#lab-detail-shortdesc,[data-detail-shortdesc]',m.short);
    put('.ptd-market-panel h2',m.specHeading);put('.ptd-market-related-head h2',m.related);
    const txt=select('#lab-detail-summary,[data-detail-description]');if(txt){txt.setAttribute('data-dirac-no-translate','');txt.setAttribute('itemprop','description');if(txt.tagName==='P'){const replacement=node('div');replacement.className=txt.className;replacement.setAttribute('data-detail-description','');replacement.setAttribute('itemprop','description');replacement.setAttribute('data-dirac-no-translate','');replacement.append(...m.description.map(p=>node('p',p)));txt.replaceWith(replacement);}else replaceContents(txt,...m.description.map(p=>node('p',p)));}
    const tbody=select('#lab-detail-specs,[data-detail-spec]');if(tbody){tbody.setAttribute('data-dirac-no-translate','');replaceContents(tbody,...m.facts.map(([k,v])=>{const tr=node('tr'),th=node('th',k);th.scope='row';tr.append(th,node('td',v));return tr;}));}
    const quote=put('#lab-detail-wa,[data-detail-wa]',m.quote);if(quote){const u=new URL('https://wa.me/6287892523968');u.searchParams.set('text',m.quoteText);quote.href=u.href;quote.rel='noopener noreferrer';quote.target='_blank';}
    const portal=put('.ptd-market-actions .primary',m.auth);
    if(portal){portal.setAttribute('data-customer-portal','');const guarded=document.querySelector('.site-header a[data-customer-portal]');if(guarded){const d=guarded.getAttribute('href');if(d)portal.setAttribute('href',d);else portal.removeAttribute('href');if(guarded.getAttribute('aria-disabled')==='true')portal.setAttribute('aria-disabled','true');else portal.removeAttribute('aria-disabled');}}
    const bank=put('.dirac-payment-inline a',m.bank);if(bank)bank.href='./kebijakan-transaksi.html'+(want==='id'?'':'?lang='+want)+'#dirac-payment-notice';
    if(want!=='id')for(const relatedLink of all('.dirac-discovery a[href]')){const u=new URL(relatedLink.getAttribute('href'),location.href);if(u.origin===location.origin){u.searchParams.set('lang',want);relatedLink.href=u.href;}}
    const logo=select('.ptd-market-brand img');if(logo)logo.src=new URL('./favicon.png',location.href).href;
    const note=select('#lab-workbook-photo-note');
    if(note){
      fixed(note,m.imageNote);note.hidden=false;
      const mail=document.getElementById('dirac-footer-email');
      if(mail && mail.protocol==='mailto:'){const a=node('a',mail.pathname);a.href=mail.href.split('?')[0];note.append(' ',a);}
      if(quote){const a=node('a','WhatsApp');const u=new URL(quote.href);u.searchParams.set('text',m.photoText);a.href=u.href;a.rel='noopener noreferrer';a.target='_blank';note.append(' · ',a);}
    }
    const img=select('#lab-detail-image,[data-detail-image]');
    urlImage(img,r,m.alt,()=>{img.hidden=false;img.src=DiracCatalogImport.preview(m.title);});
    const form=select('[data-detail-search-form]');if(form){form.action=file;form.method='get';form.addEventListener('submit',event=>{event.preventDefault();location.assign(listAddress(form.querySelector('input[type=search]')?.value.trim()));});}
    const mainFooter=document.querySelector('footer.site-footer');if(mainFooter&&!detail.contains(mainFooter))detail.append(mainFooter);
    if(detail.parentElement!==document.body)document.body.append(detail);
    document.body.classList.add('ptd-market-open');if(lab)document.body.classList.add('lab-detail-open');
    detail.hidden=false;detail.scrollTop=0;
    const footerLocale=document.getElementById('dirac-pref-language');if(footerLocale)footerLocale.setAttribute('data-native-detail-preference','');
    document.addEventListener('change',e=>{if(e.target?.matches?.('#dirac-pref-language'))lswitch(e.target);});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))location.assign(listAddress());});
  }
  async function start(){
    const detail=document.getElementById(lab?'lab-detail':'ptd-market-detail');
    try{
      if(!detail)throw Error('Missing native detail');
      const record=await DiracCatalogImport.product(key);if(!record)throw Error('Missing record');
      const cp=display(record),fields=nativeSourceFields[key], model=nativeDetailModel(record,cp,want,fields?{brand:fields[0],catalog:fields[1],unit:fields[2]}:null);
      fill(detail,record,cp,model);quickMeta(cp,model,record);
      if(globalThis.SiteCoreI18nReady)Promise.resolve(globalThis.SiteCoreI18nReady).then(()=>globalThis.SiteCoreI18n?.settled?.()).then(()=>quickMeta(cp,model,record)).catch(()=>{});
    }catch{if(detail && !detail.hasAttribute('data-native-item')){const error=node('p',fallbackError),back=node('a',nativeDetailWords[lab?'backLab':'backPerfume'][index]);back.href=listAddress();replaceContents(detail,error,back);detail.hidden=false;if(detail.parentElement!==document.body)document.body.append(detail);document.body.classList.add('ptd-market-open');if(lab)document.body.classList.add('lab-detail-open');}}
    finally{
      root.removeAttribute('data-native-item-pending');
      if(detail?.hasAttribute('data-native-item'))requestAnimationFrame(()=>requestAnimationFrame(()=>document.dispatchEvent(new Event('dirac:native-detail-ready'))));
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

}
