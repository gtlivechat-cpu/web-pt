(() => {
  'use strict';

  const catalog = document.querySelector('[data-catalog]');
  if (!catalog) return;

  const languages = ['id', 'en', 'ms', 'fr', 'es'];
  const seriesNames = ['jam', 'parfum', 'jamlab', 'kursilab', 'wifilab', 'tubelab'];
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
    const summary = entry?.summary || listingSummary;
    document.title = title;
    setMeta('description', summary);
    setMeta('keywords', entry?.keywords || listingKeywords);
    setMeta('robots', invalid ? 'noindex,follow' : initial.robots);
    setMeta('og:title', title, 'property');
    setMeta('og:description', summary, 'property');
    setMeta('og:url', target.href, 'property');
    setMeta('og:locale', ogLanguages[language], 'property');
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
      for (const link of document.querySelectorAll('a[data-keep-language]')) {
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
    const file = `./katalog-${series}-data.json`;
    const source = new URL(file, page);
    const compressedSize = Number(catalog.dataset.size);
    const expandedSize = Number(catalog.dataset.expandedSize);
    const digest = (catalog.dataset.sha512 || '').replace(/^sha512-/, '');
    if (!series || (catalog.dataset.src && new URL(catalog.dataset.src, page).href !== source.href) ||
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
    if (payload.series !== series || !Array.isArray(payload.records) || payload.records.length !== 1000 ||
        payload.records.some((record, index) => record?.id !== index + 1)) {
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

  function entryAt(records, key) {
    const record = records[productNumber(key) - 1];
    const entry = record?.locales?.[language];
    if (!entry || record.filename !== `${key}.webp`) return null;
    if (language !== 'id' && (key === 'jam503' || key === 'jam617')) {
      const suffix = {en:'for women',ms:'untuk wanita',fr:'pour femme',es:'para mujer'}[language];
      const local = text => typeof text === 'string' ? text
        .replace(/Wanita Elizabeth Arden Untold Eau Fraiche/g, 'Elizabeth Arden Untold Eau Fraiche ' + suffix)
        .replace(/Mykonos Verve EDP 50ml for Wanita/g, 'Mykonos Verve EDP 50ml ' + suffix) : text;
      return {record, entry:{...entry, name:local(entry.name), title:local(entry.title), summary:local(entry.summary),
        keywords:local(entry.keywords), alt:local(entry.alt), description:entry.description?.map(local),
        facts:entry.facts?.map(row=>row.map(local))}};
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
      if (category) text(card.category, category[1]);
      if (card.image) card.image.alt = entry.alt;
    }
    if (card.expander?.open && card.description && card.descriptionLanguage !== language && entry) {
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
    const nameScore=query&&globalThis.DiracCatalogMatcher?.seriesTitleScorer(query);
    const cardGrid = catalog.querySelector('.catalog-grid');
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
    updateFacts(entry.facts);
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
    applyMetadata(key, entry, record.photoAvailable === false ? '' : image.href);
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

;(()=>{
'use strict';
const search=document.querySelector('#lab-search,[data-market-search]');
if(!search||!document.currentScript?.hasAttribute('data-photo-search'))return;
const lab=search.id==='lab-search',kind=lab?'lab':'perfume';
// Small temporal convolutional recognizer trained on synthetic Latin text.
// Input stays in this tab. Only an explicit user action updates the search field.
const alphabet='?abcdefghijklmnopqrstuvwxyz0123456789 -';
let layers;
function network(){
 if(!layers)layers=[[2,64,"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",[0.006504859775304794,0.004126870073378086,0.004008760210126638,0.0029399499762803316,0.00745601998642087,0.005118269938975573,0.005711949896067381,0.003506049979478121,0.004082810133695602,0.004792239982634783,0.004388490226119757,0.005078299902379513,0.006065549794584513,0.0051167500205338,0.002879149978980422,0.004185900092124939,0.0065195499919354916,0.004419799894094467,0.0049535599537193775,0.00405762018635869,0.003949089907109737,0.00466548977419734,0.006171309854835272,0.0042860000394284725,0.0031349400524049997,0.006215330213308334,0.0060436599887907505,0.006491490174084902,0.004962719976902008,0.005859199911355972,0.0047070798464119434,0.0032623999286442995,0.006898489780724049,0.0032488300930708647,0.005237150005996227,0.004580209963023663,0.003295169910416007,0.005421290174126625,0.005049140192568302,0.005653630010783672,0.006561730057001114,0.0035534799098968506,0.00815775990486145,0.003461000043898821,0.008670980110764503,0.0027995998971164227,0.003362569957971573,0.007836109958589077,0.0026608300395309925,0.005776629783213139,0.004061810206621885,0.0073494999669492245,0.005075689870864153,0.008261499926447868,0.004537180066108704,0.00450157979503274,0.004682280123233795,0.005243880208581686,0.006615730002522469,0.004372249823063612,0.0037135500460863113,0.006022260058671236,0.004677699878811836,0.004681180231273174],[0.26925161480903625,-0.00018600000475998968,-0.08751170337200165,-0.2592240869998932,-0.012588700279593468,-0.05046970024704933,0.0024522000458091497,0.13947680592536926,-0.047824401408433914,0.08195249736309052,0.3080841898918152,0.09979700297117233,0.27780890464782715,0.05530250072479248,0.3890278935432434,0.008684700354933739,0.08674640208482742,-0.11154390126466751,0.017148900777101517,0.05781849846243858,0.11419620364904404,-0.09378190338611603,0.04822789877653122,0.0573199987411499,0.06686659902334213,-0.10804379731416702,0.06315150111913681,0.35031870007514954,-0.0073633999563753605,0.05064389854669571,0.11389259994029999,0.2273222953081131,0.03173390030860901,-0.10067539662122726,0.22215630114078522,0.38877779245376587,-0.08812490105628967,0.19317199289798737,-0.004724499769508839,-0.03300260007381439,-0.061373598873615265,0.055849701166152954,-0.026784399524331093,-0.027070600539445877,0.05570109933614731,0.07536379992961884,0.10974989831447601,-0.04463120177388191,-0.2690393924713135,0.024819999933242798,0.2725141942501068,0.0505606010556221,0.002962700091302395,0.05268850177526474,0.37203410267829895,0.07871770113706589,-0.0072673000395298,0.061611101031303406,0.12270089983940125,0.08373969793319702,0.006080499850213528,0.15600340068340302,-0.15978090465068817,0.047828301787376404]],[2,96,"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",[0.005897790193557739,0.005488189868628979,0.0064262100495398045,0.006229760125279427,0.006291999947279692,0.007515269797295332,0.006391650065779686,0.0051906597800552845,0.006770309992134571,0.00524704996496439,0.0036899601109325886,0.0073762498795986176,0.00414287019520998,0.004686300177127123,0.005071760155260563,0.0036208799574524164,0.003929289989173412,0.005516429897397757,0.005018219817429781,0.0035244899336248636,0.005293780006468296,0.004793410189449787,0.005083989817649126,0.005676609929651022,0.005877039860934019,0.006207140162587166,0.006090899929404259,0.00473558995872736,0.006213389802724123,0.004367920104414225,0.006500239949673414,0.0040749600157141685,0.004431469831615686,0.004835379775613546,0.007966109551489353,0.0036348700523376465,0.004393219947814941,0.0049360101111233234,0.00402793986722827,0.007845699787139893,0.00439041992649436,0.004468599800020456,0.004085780121386051,0.006461210083216429,0.005571070127189159,0.004377009812742472,0.005106090102344751,0.00482138991355896,0.003990670200437307,0.0054339999333024025,0.003942249808460474,0.004027380142360926,0.008193220011889935,0.005396329797804356,0.00499005988240242,0.004411839880049229,0.007948130369186401,0.0058105699717998505,0.005597169976681471,0.006878400221467018,0.004691400099545717,0.004006209783256054,0.005533580202609301,0.005658280104398727,0.0051233298145234585,0.005130250006914139,0.00856287032365799,0.005422980058938265,0.005794300232082605,0.0042312899604439735,0.0038247499614953995,0.0057533602230250835,0.005566129926592112,0.004672660026699305,0.004984780214726925,0.007083079777657986,0.004052700009196997,0.0058770799078047276,0.005876940209418535,0.004369520116597414,0.004494419787079096,0.006369419861584902,0.003909020218998194,0.003626690013334155,0.00517833000048995,0.004823559895157814,0.0034247199073433876,0.0072465501725673676,0.006639250088483095,0.003857959993183613,0.0037219200748950243,0.004468719940632582,0.004975629970431328,0.005305259954184294,0.007971810176968575,0.004675449803471565],[0.05765540152788162,0.061931200325489044,0.17768999934196472,0.40083539485931396,-0.056717198342084885,-0.1738400012254715,0.1225069984793663,0.029581500217318535,0.18474580347537994,-0.18178339302539825,-0.1370009034872055,-0.11757639795541763,-0.22663849592208862,0.028026800602674484,-0.13088460266590118,0.03367450088262558,0.06998679786920547,-0.07602030038833618,-0.04247530177235603,-0.1138216033577919,-0.2704823911190033,-0.18148039281368256,-0.4875909090042114,0.16284219920635223,0.10538510233163834,-0.30109161138534546,-0.18496879935264587,0.0008629999938420951,-0.008040999993681908,-0.19715850055217743,0.16346919536590576,-0.099583201110363,0.2404734045267105,0.2574847936630249,0.14962349832057953,0.2788524031639099,0.12192349880933762,-0.13891859352588654,-0.2387516051530838,-0.025922700762748718,0.2290589064359665,-0.18117590248584747,-0.43458160758018494,0.04807509854435921,0.011155599728226662,-0.025928499177098274,0.0012237000046297908,0.11527100205421448,0.004949300084263086,-0.015654299408197403,-0.1443779021501541,-0.18405289947986603,-0.027682200074195862,0.07406839728355408,0.08115380257368088,-0.14912599325180054,0.24252739548683167,-0.24983219802379608,0.042183298617601395,0.037509698420763016,-0.5789853930473328,0.007792000193148851,0.036256399005651474,0.150307297706604,0.021546199917793274,-0.17131780087947845,-0.006894899997860193,-0.10722459852695465,-0.0029130999464541674,0.165066197514534,-0.048860300332307816,0.41253820061683655,0.12454020231962204,0.06368739902973175,-0.01531550008803606,0.42797741293907166,0.07489319890737534,0.4712226092815399,0.128261998295784,-0.03661540150642395,-0.15487819910049438,0.03646500036120415,0.01466120034456253,0.24792960286140442,0.26251208782196045,-0.10707879811525345,0.03927220031619072,0.011575800366699696,-0.027280300855636597,0.024067599326372147,0.09730400145053864,-0.11410509794950485,-0.11621589958667755,-0.2365047037601471,-0.476122111082077,-0.09474209696054459]],[1,96,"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",[0.004240700043737888,0.004995360039174557,0.0076964800246059895,0.0045825401321053505,0.005735460203140974,0.006068639922887087,0.0051844799891114235,0.004887170158326626,0.005019790027290583,0.004706630017608404,0.004848899785429239,0.004521939903497696,0.003665720112621784,0.00467638997361064,0.005694380030035973,0.005982980132102966,0.003916040062904358,0.00545501010492444,0.0054098498076200485,0.006639270111918449,0.005052200052887201,0.004794599954038858,0.005030530039221048,0.0037846099585294724,0.003994789905846119,0.007010030094534159,0.0052598100155591965,0.005960850045084953,0.0049977898597717285,0.004299799911677837,0.004698019940406084,0.0049874200485646725,0.005044539924710989,0.003932860214263201,0.005798509810119867,0.006118880119174719,0.0045365202240645885,0.005309619940817356,0.006949449889361858,0.006306279916316271,0.004675679840147495,0.005058730021119118,0.0046245502308011055,0.004613909870386124,0.007294570095837116,0.004429419990628958,0.005265099927783012,0.004694969858974218,0.003966889809817076,0.0048395199701189995,0.0052789198234677315,0.005590749904513359,0.0034495301079005003,0.007699789945036173,0.008796860463917255,0.0037013799883425236,0.010148709639906883,0.003961190115660429,0.005284210201352835,0.004368700087070465,0.00810347031801939,0.005603400059044361,0.006096519995480776,0.006044790148735046,0.0042432500049471855,0.007891870103776455,0.004570529796183109,0.0064046201296150684,0.004611949902027845,0.00867221038788557,0.004350469913333654,0.0042977100238204,0.004655580036342144,0.003616380039602518,0.004721200093626976,0.008034219965338707,0.006772189866751432,0.00741642015054822,0.006245700176805258,0.00488896993920207,0.0060811699368059635,0.004146280232816935,0.006460819859057665,0.00405592005699873,0.005160530097782612,0.005419639870524406,0.004809659905731678,0.0038615299854427576,0.005016480106860399,0.005267839878797531,0.0044516101479530334,0.004122839774936438,0.0056166998110711575,0.005635229870676994,0.004953369963914156,0.004485929850488901],[0.15401220321655273,0.17838390171527863,0.04455680027604103,-0.032050300389528275,0.41187140345573425,0.3755112886428833,0.17631390690803528,0.1343735009431839,-0.06737049669027328,0.15741950273513794,-0.032651498913764954,0.08102550357580185,0.29843929409980774,0.2263443022966385,0.10725849866867065,0.049681201577186584,0.029527200385928154,-0.17224499583244324,-0.08320839703083038,-0.07655739784240723,-0.026711899787187576,0.27087289094924927,0.055861201137304306,0.053598299622535706,0.24471870064735413,0.23245230317115784,0.2175517976284027,-0.10842060297727585,-0.06060060113668442,0.11599770188331604,0.1685023009777069,-0.10962609946727753,0.07998330146074295,0.0858960971236229,0.1513437032699585,-0.061528000980615616,-0.0571104995906353,-0.14909550547599792,-0.04883290082216263,0.11929800361394882,-0.01270699966698885,0.19602160155773163,0.08350860327482224,0.040682099759578705,0.00304599991068244,0.09336759895086288,0.06636189669370651,0.1790083944797516,0.10172399878501892,0.1299699991941452,-0.0579087994992733,0.0938343033194542,-0.12773509323596954,0.4220964014530182,0.2479453980922699,0.13193270564079285,-0.0010442000348120928,0.07697699964046478,0.11406829953193665,0.08615250140428543,-0.2683984935283661,0.29597270488739014,0.11338549852371216,0.06997749954462051,0.007846299558877945,0.2706890106201172,0.2368607074022293,-0.13462890684604645,-0.04224510118365288,-0.048022300004959106,0.15193089842796326,0.24093830585479736,0.4186854064464569,-0.07328420132398605,0.07894899696111679,-0.05245929956436157,0.07304619997739792,0.08799590170383453,-0.12672209739685059,0.10756000131368637,-0.0289389006793499,0.02066110074520111,0.08547630161046982,0.03451640158891678,-0.046650201082229614,0.24262799322605133,-0.08464270085096359,-0.03423289954662323,-0.028108099475502968,0.13462449610233307,0.03531700000166893,0.12877480685710907,0.09349539875984192,0.16943199932575226,0.09950059652328491,-0.041280198842287064]],[0,39,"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",[0.005259119905531406,0.0065993801690638065,0.005724039860069752,0.006623209919780493,0.004831950180232525,0.0058150701224803925,0.0068658702075481415,0.005035129841417074,0.0064773401245474815,0.003934250213205814,0.006585310213267803,0.00699369003996253,0.004808200057595968,0.007104729767888784,0.006868680007755756,0.006471000146120787,0.008810760453343391,0.004756799899041653,0.005686339922249317,0.006806499790400267,0.005270360037684441,0.005319919902831316,0.005786439869552851,0.00501065980643034,0.006488520186394453,0.011376770213246346,0.005135620012879372,0.005871879868209362,0.007831940427422523,0.007506759837269783,0.006192469969391823,0.005476139951497316,0.008580000139772892,0.0064256698824465275,0.007621710188686848,0.007075429894030094,0.009935449808835983,0.005994800012558699,0.012653229758143425],[-0.13969320058822632,0.23439380526542664,-0.22978359460830688,-0.41144299507141113,-0.34777379035949707,0.23543989658355713,-0.06166189908981323,0.19177860021591187,0.1598850041627884,0.3409357964992523,-0.3063451945781708,0.10696999728679657,0.2194357067346573,-0.057876501232385635,-0.04871020093560219,-0.02223839983344078,0.016979899257421494,-0.04777520149946213,0.16463139653205872,-0.039535701274871826,0.21846599876880646,0.29741719365119934,-0.021424399688839912,0.005888199899345636,-0.15606629848480225,-0.14607439935207367,0.023781100288033485,0.18579919636249542,0.09729339927434921,-0.0018252000445500016,0.16629339754581451,0.12292719632387161,0.15440580248832703,-0.11309800297021866,0.007674199994653463,0.45719200372695923,0.002535999985411763,0.3823733925819397,-0.3869852125644684]]].map(([pad,n,encoded,scale,bias])=>{
  const raw=atob(encoded),dim=raw.length/n,w=new Float32Array(raw.length);
  for(let k=0;k<raw.length;k++)w[k]=(raw.charCodeAt(k)<<24>>24)*scale[Math.floor(k/dim)];
  return {pad,n,dim,w,bias};
 });
 return layers;
}
function readLine(pix,steps){
 let x=pix;
 for(const {pad,n,dim,w,bias} of network()){
  const c=x.length/steps,rows=new Float32Array((steps+2*pad)*c),out=new Float32Array(n*steps);
  rows.set(x,pad*c);
  for(let t=0;t<steps;t++){
   const offset=t*c;
   for(let i=0;i<n;i++){
    let s=bias[i],k=i*dim;
    for(let j=0;j<dim;j+=4,k+=4)s+=rows[j+offset]*w[k]+rows[j+offset+1]*w[k+1]+rows[j+offset+2]*w[k+2]+rows[j+offset+3]*w[k+3];
    out[t*n+i]=pad&&s<0?s*.05:s;
   }
  }
  x=out;
 }
 let prev=0,text='',total=0;
 for(let t=0;t<steps;t++){
  const j=t*alphabet.length;x[j]+=2.6;
  let top=0;
  for(let i=1;i<alphabet.length;i++)if(x[j+i]>x[j+top])top=i;
  if(top&&top!==prev){
   let norm=1;
   for(let i=0;i<alphabet.length;i++)if(i!==top)norm+=Math.exp(x[j+i]-x[j+top]);
   text+=alphabet[top];total+=1/norm;
  }
  prev=top;
 }
 return {q:text.replace(/[ -]+$/,'').replace(/^[ -]+/,'').replace(/ +/g,' '),score:total/Math.max(text.length,1)};
}
function makeCanvas(w,h){
 const c=document.createElement('canvas'); c.width=w;c.height=h;return c;
}
function threshold(c){
 const w=c.width,h=c.height,n=w*h,p=c.getContext('2d').getImageData(0,0,w,h).data;
 const y=new Uint8Array(n),sum=new Uint32Array((w+1)*(h+1)),u=w+1;
 for(let i=0;i<h;i++){
  let s=0;
  for(let j=0;j<w;j++){
   const k=i*w+j,a=k*4;
   s+=y[k]=(p[a]*77+p[a+1]*150+p[a+2]*29)>>8;
   sum[(i+1)*u+j+1]=s+sum[i*u+j+1];
  }
 }
 const mask=new Int8Array(n),r=Math.max(9,Math.min(38,Math.round(Math.max(w,h)*.016)));
 for(let i=0;i<h;i++){
  const t=Math.max(i-r,0),b=Math.min(h,i+r+1);
  for(let j=0;j<w;j++){
   const l=Math.max(j-r,0),a=Math.min(w,j+r+1);
   const mean=(sum[b*u+a]-sum[b*u+l]-sum[t*u+a]+sum[t*u+l])/((b-t)*(a-l)),d=y[i*w+j]-mean;
   mask[i*w+j]=d< -24?1:d>24?-1:0;
  }
 }
 return {mask,w,h,p};
}
function lines({mask,w,h},sign){
 const marks=new Uint8Array(mask.length),q=new Int32Array(mask.length),letters=[];
 for(let start=0;start<mask.length;start++){
  if(marks[start]||mask[start]!==sign)continue;
  let x0=w,x1=0,y0=h,y1=0,tail=1;marks[start]=1;q[0]=start;
  for(let i=0;i<tail;i++){
   const a=q[i],x=a%w,y=(a/w)|0;
   if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
   for(let r=Math.max(0,y-1);r<=Math.min(h-1,y+1);r++){
    for(let v=r*w+Math.max(x-1,0),end=r*w+Math.min(x+1,w-1);v<=end;v++)if(!marks[v]&&mask[v]===sign){marks[v]=1;q[tail++]=v;}
   }
  }
  const a=y1-y0+1,b=x1-x0+1;
  if(a>=6&&a<Math.min(h*.9,400)&&b>=a*.055&&b<=a*6&&tail>=a&&tail>=a*b*.05&&letters.length<9000)letters.push({l:x0,r:x1+1,t:y0,b:y1+1,h:a});
 }
 letters.sort((a,b)=>a.l-b.l);
 const groups=[];
 for(const e of letters){
  let best,dist=Infinity;
  for(let j=groups.length-1;j>=0&&j>=groups.length-110;j--){
   const g=groups[j],a=Math.max(e.h,g.maxH),gap=e.l-g.r;
   if(gap>1.19*a||gap< -a*.55||Math.min(e.h,g.maxH)<a*.38||Math.abs(e.b-g.base)>.37*a||Math.abs(e.t-g.top)>.48*a)continue;
   const d=Math.abs(e.b-g.base)+Math.abs(e.t-g.top)*.45+Math.abs(gap)*.4;
   if(d<dist){best=g;dist=d;}
  }
  if(!best)groups.push({...e,top:e.t,base:e.b,maxH:e.h,count:1});
  else{
   const g=best;
   g.maxH=Math.max(g.maxH,e.h);g.r=Math.max(g.r,e.r);g.t=Math.min(g.t,e.t);g.b=Math.max(g.b,e.b);
   g.base=g.base*.65+e.b*.35;g.top=g.top*.65+e.t*.35;g.count++;
  }
 }
 const found=[];
 for(const g of groups){
  if(g.count<2)continue;
  const cut=Math.max(1,Math.floor((g.r-g.l)*.023));
  const ink=y=>{let cnt=0;for(let x=g.l;x<g.r;x++)if(mask[y*w+x]===sign)cnt++;return cnt};
  const start=g.t,end=g.b;
  for(let y=start;y<Math.min(start+(end-start)*.27,end-5)&&ink(y)<cut;y++)g.t=y+1;
  for(let y=end-1;y>Math.max(end-(end-start)*.24,start+5)&&ink(y)<cut;y--)g.b=y;
  const H=g.b-g.t,W=g.r-g.l;
  if(g.count<2||W<1.16*H||W>80*H||H>1.75*g.maxH)continue;
  let black=0;
  for(let y=g.t;y<g.b;y++)for(let x=g.l;x<g.r;x++)if(mask[y*w+x]===sign)black++;
  if(black>W*H*.6||black<W*H*.06)continue;
  found.push({...g,sign,priority:Math.min(H,96)*Math.min(7,g.count)**.55*(1-Math.abs(black/(W*H)-.3))});
 }
 return found;
}
function recognize({mask,w},g,scale=1){
 const H=g.b-g.t,W=g.r-g.l,width=Math.max(12,Math.min(860,Math.round(16*W*scale/H)));
 const steps=Math.ceil(width*.5)+6;
 const x=new Float32Array(steps*36);
 const dx=W/width,dy=H/16;
 const nx=Math.max(2,Math.ceil(dx)),ny=Math.max(2,Math.ceil(dy));
 for(let j=0;j<width;j++){
  for(let i=0;i<16;i++){
   let hit=0;
   for(let a=0;a<nx;a++)for(let b=0;b<ny;b++){
    if(mask[(g.t+Math.floor((i+(b+.5)/ny)*dy))*w+g.l+Math.floor((j+(a+.5)/nx)*dx)]===g.sign)hit++;
   }
   x[(j+6)*18+i+1]=hit/(nx*ny);
  }
 }
 return readLine(x,steps);
}
async function readText(src,active){
 const list=[...lines(src,1),...lines(src,-1)].sort((a,b)=>b.priority-a.priority).slice(0,14);
 const found=[];
 let budget=1600;
 for(const g of list){
  if(!active()||budget<0)break;
  const a=recognize(src,g);
  budget-=8*(g.r-g.l)/(g.b-g.t);
  if(a.q.length>=2&&a.score>.49)found.push({...a,g});
  await new Promise(done=>setTimeout(done,0));
 }
 return found;
}
function shapeOf(canvas,lab){
 // Compare foreground profiles at successive heights. Abstain on full-bleed images or clutter.
 const scale=180/Math.max(canvas.width,canvas.height),w=Math.max(1,Math.round(canvas.width*scale)),h=Math.max(1,Math.round(canvas.height*scale));
 if(Math.min(w,h)<26)return '';
 const c=makeCanvas(w,h),ctx=c.getContext('2d');ctx.drawImage(canvas,0,0,w,h);
 const p=ctx.getImageData(0,0,w,h).data;
 const edge=[];
 for(let i=0;i<w;i++)edge.push(i,i+(h-1)*w);
 for(let y=1;y<h-1;y++)edge.push(y*w,y*w+w-1);
 const median=xs=>xs.sort((a,b)=>a-b)[xs.length>>1],rgb=[0,1,2].map(k=>median(edge.map(i=>p[i*4+k])));
 const diff=i=>Math.max(Math.abs(p[i*4]-rgb[0]),Math.abs(p[i*4+1]-rgb[1]),Math.abs(p[i*4+2]-rgb[2]));
 const spread=median(edge.map(diff));if(spread>34)return '';
 const limit=Math.max(28,spread*3);
 const mask=new Uint8Array(w*h);
 for(let i=0;i<mask.length;i++)if(diff(i)>limit)mask[i]=1;
 const q=new Int32Array(w*h);let best=0,object;
 for(let i=0;i<mask.length;i++){
  if(!mask[i])continue;
  let L=w,R=0,T=h,B=0,k=1;q[0]=i;mask[i]=0;
  for(let j=0;j<k;j++){
   const pt=q[j],x=pt%w,y=Math.floor(pt/w);
   L=Math.min(L,x);R=Math.max(R,x);T=Math.min(T,y);B=Math.max(B,y);
   for(let v=Math.max(y-2,0);v<=Math.min(h-1,y+2);v++)for(let a=v*w+Math.max(0,x-2);a<=v*w+Math.min(w-1,x+2);a++)if(mask[a]){mask[a]=0;q[k++]=a;}
  }
  if(k<=best||L<1||T<1||B>=h-1||R>=w-1)continue;
  best=k;object={L,R,T,B,pts:q.slice(0,k)};
 }
 if(!object||best<w*h*.009)return '';
 const {L,R,T,B,pts}=object,H=B-T+1,W=R-L+1,aspect=H/W;
 if(H<18||W<5||H*W<w*h*.035||best<H*W*.07)return '';
 const left=new Int16Array(H).fill(w),right=new Int16Array(H).fill(-1);
 for(const i of pts){
  const y=Math.floor(i/w)-T;
  left[y]=Math.min(left[y],i%w);right[y]=Math.max(right[y],i%w);
 }
 const widths=Array.from(right,(v,i)=>Math.max(0,v-left[i]+1)/W);
 const band=(a,b)=>median(widths.slice(Math.floor(a*H),Math.ceil(b*H)));
 const neck=band(.08,.27),shoulder=band(.3,.42),middle=band(.46,.59),body=band(.73,.91);
 if((Math.max(...left)-Math.min(...left))>=w||widths.filter(n=>!n).length>H*.1)return '';
 if(!lab)return aspect>.68&&aspect<3.45&&body>.67&&neck<.79&&middle>.61?'perfume':'';
 if(aspect<.48&&middle>.88&&body>.67)return 'dish';
 if(aspect>3.65&&body<.55&&neck>.63)return 'dropper';
 if(aspect>7.5)return 'pipette';
 if(aspect>3.45&&body>.65&&middle>.65)return 'tube';
 if(aspect>.85&&aspect<2.45&&neck<.49&&shoulder<.57&&middle<.76&&body>middle+.15)return 'flask';
 if(aspect>1.08&&aspect<3.4&&body>.7&&middle>.67&&(neck<.82||shoulder<.77))return 'bottle';
 if(aspect>1.65&&aspect<3.45&&body>.65&&middle>.7)return 'vial';
 if(aspect>.76&&aspect<=1.65&&body>.72&&middle>.72&&neck>.7&&band(0,.05)>middle+.03)return 'beaker';
 return '';
}
const compact=q=>q.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g,'');
const fold=q=>compact(q).replace(/[il1]/g,'1').replace(/o/g,'0');
function similarity(a,b){
 const d=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){
  let prev=d[0];d[0]=i;
  for(let j=1;j<=b.length;j++){
   const v=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=v;
  }
 }
 return 1-d[b.length]/Math.max(a.length,b.length);
}
function observations(lines){
 const ok=lines.filter(({q,score})=>score>=.68&&compact(q).length>=3&&/[a-z]{2}/.test(q)&&!/(?:\d[ -]*){8}|@|https?|www\b|gmail|whatsapp|^bagikan$|^promosikan$|^siarkan$/.test(q)).slice(0,8);
 const list=[...ok];
 for(const a of ok){
  const h=a.g.b-a.g.t;
  const b=ok.find(({g})=>g.t>=a.g.b-h*.08&&g.t-a.g.b<h*1.2&&g.sign===a.g.sign&&g.b-g.t>h*.47&&g.b-g.t<h*1.85&&g.l<a.g.r&&g.r>a.g.l);
  if(b)list.push({q:a.q+' '+b.q,score:(a.score+b.score)/2,g:a.g});
 }
 return list.map(t=>({...t,key:fold(t.q)})).filter(t=>t.key.length<=104);
}
async function matches(lines,kind,valid){
 const words=observations(lines),choices=new Map(),api=globalThis.DiracProductSearch;
 if(!words.length||!api)return [];
 const add=(q,rank,from)=>{
  const k=compact(q);
  if(k.length>=3&&rank>(choices.get(k)?.rank||0))choices.set(k,{q,rank,from});
 };
 const grams=new Uint16Array(16384);
 const gram=(s,j)=>((s.charCodeAt(j-1)<<7)|s.charCodeAt(j))&16383;
 const bins=words.map(({key},i)=>{
  for(let j=1;j<key.length;j++)grams[gram(key,j)]|=1<<i;
  return [];
 });
 const count=new Uint8Array(words.length);
 await api.photoTitles(kind,valid,(name,full)=>{
  if(!name||name.length<3||name.length>132)return;
  const k=name.replace(/[il1]/g,'1').replace(/o/g,'0');
  count.fill(0);
  for(let i=1;i<k.length;i++){
   let bits=grams[gram(k,i)];
   for(let b=bits;b;b&=b-1)count[31-Math.clz32(b&-b)]++;
  }
  for(let i=0;i<count.length;i++){
   const t=words[i],m=Math.max(t.key.length,k.length);
   if(count[i]<.41*(m-1)||Math.abs(k.length-t.key.length)>m*.36)continue;
   const v=bins[i],approx=(count[i]-Math.abs(k.length-t.key.length)*.55)/(m-1);
   if(v.length===28&&approx<=v[27].approx)continue;
   v.push({approx,k,full,name});v.sort((a,b)=>b.approx-a.approx);if(v.length>28)v.length=28;
  }
 });
 if(!valid())return [];
 for(const [i,bin] of bins.entries()){
  const t=words[i];
  for(const {k,full,name} of bin){
   const sim=similarity(t.key,k);
   if(sim<(k.length<6?1:k.length<10?.82:.68))continue;
   const rank=sim*1.5+Math.min(k.length,45)*.018+t.score*.21+(compact(t.q)===name?.15:0);
   add(full||t.q,rank,t.q);
  }
 }
 // Also try the existing multilingual matcher for partial names, sets and translated labels.
 const tryLines=words.filter(t=>t.score>=.82).sort((a,b)=>b.score-a.score).slice(0,4);
 const top=Math.max(0,...Array.from(choices.values(),x=>x.rank));
 if(top<2.08)for(const t of tryLines){
  if(!valid())return [];
  const res=await api.fastList(kind,t.q,valid);
  if(!res?.entries?.length)continue;
  const parts=t.q.split(/[ -]+/).filter(a=>a.length>=3).map(fold);
  const good=res.entries.slice(0,5).some(e=>e.labels.some(s=>{
   const v=fold(s);return v.includes(t.key)||parts.length>=2&&parts.every(a=>v.includes(a));
  }));
  if(good||(!res.typo&&t.score>.93&&t.key.length>=5&&res.entries.length<500))
   add(t.q,(good?1.53:1.22)+t.score*.2+Math.min(t.key.length,32)*.015,t.q);
 }
 return [...choices.values()].sort((a,b)=>b.rank-a.rank).slice(0,4);
}
const translations={
 id:['Cari dengan foto','Ambil foto','Pilih gambar','Tutup','Foto diproses di perangkat ini. Posisikan satu produk di tengah dengan label menghadap kamera.','Membaca gambar…','Mencocokkan dengan katalog…','Seret pada foto untuk memilih label atau satu barang.','Putar','Foto penuh','Perkiraan dari teks','Perkiraan dari bentuk','Kata pencarian','Cari produk','Periksa hasil sebelum mencari. Anda bisa mengubah kata pencarian.','Belum dikenali. Pilih area yang lebih dekat atau ketik nama produk.','Gunakan gambar JPG, PNG, atau WebP hingga 16 MB dan 50 megapiksel.','Gambar tidak terbaca. Coba foto yang lebih terang.','Katalog belum siap. Coba lagi atau ketik kata pencarian.','Teks yang terbaca','Foto produk','Botol reagen','Vial','Pipet tetes','Pipet','Tabung reaksi','Labu Erlenmeyer','Cawan Petri','Gelas beker','Parfum'],
 en:['Search by photo','Take photo','Choose image','Close','Photos are processed on this device. Centre one product with its label facing the camera.','Reading image…','Checking the catalogue…','Drag on the photo to select a label or a single item.','Rotate','Full photo','Possible text matches','Possible shape match','Search terms','Search products','Check the match and edit the search terms if needed.','No clear match. Select a closer area or type a product name.','Use JPG, PNG or WebP up to 16 MB and 50 megapixels.','Cannot read the image. Try a brighter photo.','The catalogue is not ready. Try again or type your search terms.','Detected text','Product photo','Reagent bottle','Vial','Dropper pipette','Pipette','Test tube','Erlenmeyer flask','Petri dish','Beaker','Perfume'],
 ms:['Cari dengan foto','Ambil foto','Pilih gambar','Tutup','Foto diproses pada peranti ini. Letakkan satu produk di tengah dengan label menghadap kamera.','Membaca gambar…','Menyemak katalog…','Seret pada foto untuk memilih label atau satu barang.','Putar','Foto penuh','Padanan teks yang mungkin','Anggaran berdasarkan bentuk','Kata carian','Cari produk','Semak padanan dan ubah kata carian jika perlu.','Tiada padanan yang jelas. Pilih kawasan yang lebih dekat atau taip nama produk.','Gunakan JPG, PNG atau WebP sehingga 16 MB dan 50 megapiksel.','Gambar tidak dapat dibaca. Cuba foto yang lebih terang.','Katalog belum sedia. Cuba lagi atau taip kata carian.','Teks yang dikesan','Foto produk','Botol reagen','Vial','Pipet penitis','Pipet','Tabung uji','Kelalang kon','Piring Petri','Bikar','Minyak wangi'],
 fr:['Rechercher par photo','Prendre une photo','Choisir une image','Fermer','La photo est traitée sur cet appareil. Centrez un seul produit avec son étiquette face à l’objectif.','Lecture de l’image…','Recherche dans le catalogue…','Faites glisser le doigt sur la photo pour cadrer une étiquette ou un article.','Pivoter','Photo entière','Suggestions selon le texte','Forme probable','Mots à rechercher','Rechercher','Vérifiez la suggestion et modifiez les mots si nécessaire.','Aucune correspondance évidente. Recadrez la photo ou saisissez un nom.','Utilisez une image JPG, PNG ou WebP de 16 Mo et 50 mégapixels maximum.','Image illisible. Essayez une photo plus lumineuse.','Catalogue indisponible. Réessayez ou saisissez votre recherche.','Texte détecté','Photo du produit','Flacon à réactifs','Flacon','Pipette compte-gouttes','Pipette','Tube à essai','Fiole Erlenmeyer','Boîte de Petri','Bécher','Parfum'],
 es:['Buscar por foto','Tomar foto','Elegir imagen','Cerrar','La foto se procesa en este dispositivo. Centra un solo producto con la etiqueta hacia la cámara.','Leyendo la imagen…','Consultando el catálogo…','Arrastra sobre la foto para seleccionar una etiqueta o un producto.','Girar','Foto completa','Posibles coincidencias de texto','Posible forma','Términos de búsqueda','Buscar productos','Comprueba la sugerencia y ajusta los términos si hace falta.','No hay coincidencias claras. Recorta la imagen o escribe un nombre.','Usa JPG, PNG o WebP de hasta 16 MB y 50 megapíxeles.','No se puede leer la imagen. Prueba con una foto más luminosa.','El catálogo aún no está disponible. Inténtalo de nuevo o escribe tu búsqueda.','Texto detectado','Foto del producto','Frasco de reactivos','Vial','Pipeta cuentagotas','Pipeta','Tubo de ensayo','Matraz Erlenmeyer','Placa de Petri','Vaso de precipitados','Perfume']
};
const shapes={bottle:21,vial:22,dropper:23,pipette:24,tube:25,flask:26,dish:27,beaker:28,perfume:29};
const tr=i=>(translations[document.documentElement.lang]||translations.id)[i];
function el(tag,parent,styles,text){
 const e=document.createElement(tag);
 Object.assign(e.style,styles);
 if(text)e.textContent=text;
 parent.append(e);
 return e;
}
const blue='#0b3763',muted='#485e72',teal='#08736d';
const control={font:'600 14px/1.3 system-ui,sans-serif',display:'inline-flex',alignItems:'center',justifyContent:'center',border:'1px solid #c5d5de',borderRadius:'12px',minHeight:'44px',margin:'0',background:'#f4f8fb',color:blue,padding:'9px 12px',cursor:'pointer',letterSpacing:'normal',textTransform:'none',whiteSpace:'normal',overflowWrap:'anywhere',boxSizing:'border-box'};
const row={display:'flex',alignItems:'center',gap:'8px',flexWrap:'wrap'};
const subtle={font:'400 14px/1.45 system-ui,sans-serif',margin:'10px 0',color:muted};
const primary={color:'#fff',background:blue,borderColor:blue};
function button(parent,text,fn,extra={}){
 const e=el('button',parent,{...control,...extra},text);e.type='button';
 e.addEventListener('click',event=>{event.preventDefault();fn()});return e;
}
const holder=search.parentElement;
if(!holder||holder.querySelector('[data-camera]'))return;
holder.style.position='relative';
search.style.setProperty('padding-right','58px','important');
const host=el('span',holder,{position:'absolute',right:'5px',bottom:'4px',lineHeight:'0',zIndex:'2'});
host.dataset.camera='';host.dataset.diracNoTranslate='';
const shadow=host.attachShadow({mode:'open'});
const trigger=button(shadow,'',openPanel,{width:'44px',height:'44px',padding:'0',border:'0',background:'#e5f3f2',color:teal});
trigger.id='catalog-camera';trigger.setAttribute('aria-haspopup','dialog');
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS(svg.namespaceURI,'path');
svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','24');svg.setAttribute('height','24');svg.setAttribute('aria-hidden','true');
path.setAttribute('d','M3 7.5Q3 6 4.5 6H8L9.5 3.8H14.5L16 6H19.5Q21 6 21 7.5V18Q21 20 19 20H5Q3 20 3 18ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13Z');
path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.8');path.setAttribute('stroke-linejoin','round');path.setAttribute('fill','none');svg.append(path);trigger.append(svg);
let panel;
function updateLanguage(){
 const title=tr(0);
 if(trigger.title===title)return;
 trigger.title=title;trigger.setAttribute('aria-label',title);
 if(panel?.open)panel.close();
}
updateLanguage();
new MutationObserver(updateLanguage).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
function imageDimensions(bytes){
 const d=new DataView(bytes),s=new Uint8Array(bytes),str=(i,n)=>String.fromCharCode(...s.subarray(i,i+n));
 if(d.getUint32(0)===0x89504e47&&d.getUint32(4)===0xd0a1a0a&&str(12,4)==='IHDR')return [d.getUint32(16),d.getUint32(20)];
 if(str(0,4)==='RIFF'&&str(8,4)==='WEBP'){
  if(str(12,4)==='VP8X'&&!(s[20]&2))return [(d.getUint32(24,true)&16777215)+1,(d.getUint32(26,true)&16777215)+1];
  if(str(12,4)==='VP8 ')return [d.getUint16(26,true)&16383,d.getUint16(28,true)&16383];
  if(str(12,4)==='VP8L')return [(d.getUint32(21,true)&16383)+1,((d.getUint32(21,true)>>>14)&16383)+1];
 }
 if(d.getUint16(0)===65496)for(let i=2;i<s.length-9&&s[i]===255;){
  const code=s[i+1];if(code===255){i++;continue}
  if([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(code))return [d.getUint16(i+7),d.getUint16(i+5)];
  const len=d.getUint16(i+2);if(code===218||len<2)break;i+=2+len;
 }
 return [0,0];
}
async function photo(file){
 if(!file||file.size<32||file.size>16000000)throw RangeError();
 const [w,h]=imageDimensions(await file.slice(0,1048576).arrayBuffer());
 if(Math.min(w,h)<16||Math.max(w,h)>14000||w*h>5e7)throw RangeError();
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();
  await new Promise((ok,fail)=>{img.onload=ok;img.onerror=fail;img.src=url});
  const a=img.naturalWidth,b=img.naturalHeight,scale=Math.min(1,1920/Math.max(a,b));
  const c=makeCanvas(Math.round(a*scale),Math.round(b*scale)),ctx=c.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);return c;
 }finally{URL.revokeObjectURL(url)}
}
function openPanel(){
 if(panel?.open)return;
 const dialog=panel=el('dialog',document.body,{position:'fixed',inset:'0',margin:'auto',boxSizing:'border-box',width:'min(94vw,490px)',maxWidth:'94vw',maxHeight:'92vh',background:'#fff',color:blue,border:'1px solid #cbdce2',padding:'18px',borderRadius:'20px',overflow:'auto',overscrollBehavior:'contain',boxShadow:'0 14px 60px #071d3a55',textAlign:'left',font:'400 15px/1.4 system-ui,sans-serif'});
 dialog.id='catalog-photo';dialog.dataset.diracNoTranslate='';dialog.setAttribute('aria-label',tr(0));
 const head=el('div',dialog,{...row,justifyContent:'space-between',flexWrap:'nowrap'});
 el('strong',head,{font:'700 19px/1.25 system-ui,sans-serif',color:blue},tr(0));
 const close=button(head,'×',()=>dialog.close(),{fontSize:'23px',padding:'0',width:'44px',flexShrink:'0'});close.setAttribute('aria-label',tr(3));
 const privacy=el('p',dialog,subtle,tr(4));
 const actions=el('div',dialog,{...row,marginTop:'6px'});
 let token=0,original,view,drag,edit=0;
 for(const i of [1,2]){
  const file=el('input',actions,{display:'none'});
  file.type='file';file.accept='image/jpeg,image/png,image/webp';file.setAttribute('aria-label',tr(i));if(i===1)file.setAttribute('capture','environment');
  button(actions,tr(i),()=>file.click(),{flex:'1 1 110px',...i===1?primary:{}});
  file.addEventListener('change',async()=>{
   const selected=file.files[0];file.value='';if(!selected)return;
   const turn=++token;reset();original=view=null;privacy.hidden=false;preview.hidden=true;status.textContent=tr(5);
   try{
    const c=await photo(selected);
    if(!dialog.open||token!==turn)return;
    original=c;scan(c);
   }catch(err){if(dialog.open&&token===turn)status.textContent=tr(err instanceof RangeError?16:17)}
  });
 }
 const preview=el('div',dialog,{marginTop:'10px'});preview.hidden=true;
 const tray=el('div',preview,{display:'grid',placeItems:'center',borderRadius:'12px',background:'#eff4f6',overflow:'hidden'});
 const frame=el('canvas',tray,{display:'block',maxHeight:'min(24vh,240px)',maxWidth:'100%',width:'auto',height:'auto',touchAction:'none',cursor:'crosshair'});
 frame.setAttribute('aria-label',tr(20));
 el('p',preview,subtle,tr(7));
 const tools=el('div',preview,row);
 button(tools,tr(8),()=>{
  if(!view)return;
  const c=makeCanvas(view.height,view.width),ctx=c.getContext('2d');
  ctx.translate(c.width,0);ctx.rotate(Math.PI/2);ctx.drawImage(view,0,0);scan(c);
 });
 button(tools,tr(9),()=>{if(original)scan(original)});
 const status=el('div',dialog,{...subtle,color:teal,fontWeight:'600'});status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const choices=document.createElement('div');
 const result=el('div',dialog,{marginTop:'12px'});result.hidden=true;
 const label=el('label',result,{display:'block',fontWeight:'600',color:blue,marginBottom:'6px'},tr(12));
 const query=el('input',result,{...control,width:'100%',font:'400 16px/1.4 system-ui,sans-serif',cursor:'text',minHeight:'48px',background:'#fff'});
 label.htmlFor=query.id='photo-query';query.type='search';query.maxLength=160;query.autocomplete='off';query.spellcheck=false;
 const go=button(result,tr(13),submit,{...primary,width:'100%',marginTop:'9px'});
 dialog.append(choices);go.id='photo-submit';
 function changed(){go.disabled=!query.value.trim();go.style.opacity=go.disabled?'.56':'1'}
 query.addEventListener('input',()=>{edit++;changed()});
 query.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit()}});
 function submit(){
  const value=query.value.trim();if(!value)return;if(!search.isConnected||search.disabled){status.textContent=tr(18);return}
  dialog.close();search.value=value;
  search.dispatchEvent(new Event('input',{bubbles:true}));
  search.scrollIntoView({block:'center',behavior:'instant'});
 }
 function reset(){drag=null;choices.replaceChildren();query.value='';result.hidden=true;changed()}
 function suggest(i,values){
  if(!values.length)return;
  el('div',choices,{...subtle,marginBottom:'5px'},tr(i));
  const group=el('div',choices,row);
  for(const value of values)button(group,value,()=>{edit++;query.value=value;changed()},{fontSize:'13px',padding:'8px 11px',maxWidth:'100%',textAlign:'left'});
 }
 function point(e){
  const r=frame.getBoundingClientRect();
  return [Math.round(frame.width*Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))),Math.round(frame.height*Math.max(0,Math.min(1,(e.clientY-r.top)/r.height)))];
 }
 frame.addEventListener('pointerdown',e=>{
  if(!view||!e.isPrimary||e.button!==0)return;
  drag=point(e);frame.setPointerCapture(e.pointerId);
 });
 frame.addEventListener('pointermove',e=>{
  if(!drag||!e.isPrimary)return;
  const [x,y]=point(e),ctx=frame.getContext('2d');ctx.drawImage(view,0,0);
  ctx.fillStyle='#08736d33';ctx.strokeStyle='#02857c';ctx.lineWidth=Math.max(2,frame.width/140);ctx.fillRect(...drag,x-drag[0],y-drag[1]);ctx.strokeRect(...drag,x-drag[0],y-drag[1]);
 });
 frame.addEventListener('pointercancel',()=>{drag=null;if(view)frame.getContext('2d').drawImage(view,0,0)});
 frame.addEventListener('pointerup',e=>{
  if(!drag||!e.isPrimary)return;
  const [x,y]=point(e),[a,b]=drag;drag=null;frame.getContext('2d').drawImage(view,0,0);
  if(Math.min(Math.abs(x-a),Math.abs(y-b))<16)return;
  const c=makeCanvas(Math.abs(x-a),Math.abs(y-b));c.getContext('2d').drawImage(view,-Math.min(x,a),-Math.min(y,b));scan(c);
 });
 async function scan(c){
  const mine=++token,active=()=>dialog.open&&token===mine,version=edit;
  reset();view=c;frame.width=c.width;frame.height=c.height;frame.getContext('2d').drawImage(c,0,0);
  privacy.hidden=true;preview.hidden=false;status.textContent=tr(5);
  try{
   await new Promise(ok=>setTimeout(ok,20));if(!active())return;
   const shape=shapeOf(c,lab),lines=await readText(threshold(c),active);
   if(!active())return;
   status.textContent=tr(6);
   let items=[],failed=false;
   try{items=await matches(lines,kind,active)}catch{failed=true}
   if(!active())return;
   const names=items.map(t=>t.q),objects=shape?[tr(shapes[shape])]:[];
   const raw=observations(lines).filter(t=>t.score>.88&&t.q.length<=80).map(t=>t.q).filter(q=>!names.includes(q)).slice(0,2);
   suggest(10,names);suggest(11,objects);
   if(!names.length)suggest(19,raw);
   if(version===edit)query.value=names[0]||objects[0]||raw[0]||'';
   status.textContent=tr(failed?18:names.length||objects.length?14:15);
   result.hidden=false;changed();
  }catch{if(active()){status.textContent=tr(17);result.hidden=false;changed()}}
 }
 dialog.addEventListener('close',()=>{token++;frame.width=frame.height=1;original=view=null;dialog.remove();if(panel===dialog)panel=null},{once:true});
 dialog.showModal();
}

})();
