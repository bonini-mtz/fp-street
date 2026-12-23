const main = document.querySelector('#main');
const panel = document.querySelector('#panel');
const toast = document.querySelector('#toast');
const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const escapeHtml = value => String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const category = id => categories.find(c=>c.id===id);
const product = id => products.find(p=>p.id===id);
const catalogLink = (cat='',extra={}) => {const params=new URLSearchParams({...extra,...(cat?{categoria:cat}:{})});return '#catalogo'+(params.size?'?'+params:'');};
const load = (key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key));return value??fallback;}catch{return fallback;}};
const persist = (key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
let favorites = load('fp-favorites',[]); if(!Array.isArray(favorites)) favorites=[];
favorites=favorites.filter(id=>product(id));
const restoredCart = Commerce.restore(load('fp-cart',{}));
let cart = restoredCart.items;
let cartNotices = restoredCart.notices;
persist('fp-cart',cart);
let lastFocus=null, toastTimer, observer, currentPanel='', searchValue='';
let panelScrollY=0, pageLocked=false;
let lastRoute='';
function route(){const [path,query='']=(location.hash.slice(1)||'home').split('?');return {path,params:new URLSearchParams(query)};}
function updateCount(){const total=cart.reduce((sum,item)=>sum+item.quantity,0);document.querySelector('#cart-count').textContent=total;document.querySelector('.bag-button').setAttribute('aria-label',`Abrir sacola, ${total} itens`);}
function feedback(message,viewBag=false){
  toast.innerHTML=`${icon('check')}<span>${escapeHtml(message)}</span>${viewBag?'<button type="button" data-action="cart" class="toast-action">Ver sacola</button>':''}`;
  toast.classList.add('show');clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.classList.remove('show'),viewBag?5500:2700);
}
toast.addEventListener('focusin',()=>clearTimeout(toastTimer));
toast.addEventListener('focusout',()=>{toastTimer=setTimeout(()=>toast.classList.remove('show'),1500);});
function navLinks(){return `<a href="#home">Início</a><a href="#catalogo">Todos os produtos</a>${categories.map(c=>`<a href="${catalogLink(c.id)}">${c.short}</a>`).join('')}`;}
document.querySelector('#nav').innerHTML=navLinks();
function footer(){document.querySelector('#footer').innerHTML=`<div class="footer-top shell"><div class="footer-brand"><a class="wordmark light" href="#home"><span>FP<span class="wordmark-blue">.</span></span><span>STREET</span></a><p>Your style is here.</p><small>Moda urbana para quem gosta de vestir sua própria identidade.</small></div><div><h3>Loja</h3><a href="#catalogo">Todos os produtos</a>${categories.map(c=>`<a href="${catalogLink(c.id)}">${c.name}</a>`).join('')}</div><div><h3>FP Street</h3><a href="#sobre">Sobre a marca</a><a href="#contato">Contato</a><button data-action="favorites">Seus favoritos</button></div><div class="footer-note"><h3>Informações comerciais</h3><p>Disponibilidade, preços pendentes, pagamento e entrega são confirmados diretamente com a loja.</p>${supportAnchor(null,'Atendimento pelo WhatsApp')}</div></div><div class="footer-bottom shell"><span>© ${new Date().getFullYear()} FP Street</span><span>YOUR STYLE IS HERE <span class="blue">✳</span></span></div>`;}
footer();
function sectionHead(kicker,title,copy,action=''){return `<div class="section-head"><div><p class="eyebrow"><span></span>${kicker}</p><h2>${title}</h2>${copy?`<p class="section-copy">${copy}</p>`:''}</div>${action}</div>`;}
function categoryCards(){return categories.map(c=>`<a class="category-card reveal" href="${catalogLink(c.id)}"><div class="category-photo"><img loading="lazy" src="assets/${c.image}.png" alt="${c.name}"></div><div class="category-label"><span>${c.name}</span><span class="category-arrow">${icon('diagonal')}</span></div></a>`).join('');}
function card(p){return `<article class="product-card reveal"><div class="product-photo"><a class="product-image-link" href="#produto/${p.id}" aria-label="Ver ${p.name}"><img loading="lazy" src="${p.images[0]}" alt="${p.name}"></a><button class="favorite-btn ${favorites.includes(p.id)?'active':''}" data-action="favorite" data-id="${p.id}" aria-label="${favorites.includes(p.id)?'Remover dos':'Adicionar aos'} favoritos" aria-pressed="${favorites.includes(p.id)}">${icon('heart')}</button><button class="quick-btn" data-action="quick" data-id="${p.id}">Visualização rápida ${icon('diagonal')}</button></div><div class="product-info"><span class="product-category">${category(p.category).name}</span><a class="product-name" href="#produto/${p.id}">${p.name}</a><div class="product-price">${priceMarkup(p)}</div>${availabilityText(p)!=='A confirmar'?`<span class="card-stock">${availabilityText(p)}</span>`:''}<button class="product-buy" data-action="quick" data-id="${p.id}">Escolher peça ${icon('arrow')}</button></div></article>`;}
function productGrid(items){return items.length?`<div class="product-grid">${items.map(card).join('')}</div>`:`<div class="empty"><div class="empty-icon">${icon('search')}</div><h2>Nenhum produto encontrado</h2><p>Experimente outra pesquisa ou limpe os filtros.</p><a class="button dark" href="#catalogo">Ver todos os produtos ${icon('arrow')}</a></div>`;}
function energy(){return `<svg class="energy" viewBox="0 0 1440 170" preserveAspectRatio="none" aria-hidden="true"><path d="M-100 138 C220 10 350 177 580 85 S930 3 1110 60 S1370 110 1510 8"/><path d="M-100 150 C220 35 350 187 580 97 S930 15 1110 72 S1370 122 1510 20"/></svg>`;}
function responsiveHero(alt,primary=false){return `<picture class="responsive-hero"><source media="(max-width: 620px), (max-width: 1024px) and (pointer: coarse)" srcset="assets/hero-800.jpg 800w, assets/hero-1200.jpg 1200w, assets/hero-1600.jpg 1600w" sizes="100vw"><img ${primary?'class="hero-image" fetchpriority="high"':'loading="lazy" decoding="async"'} src="assets/hero.png" width="1600" height="900" alt="${escapeHtml(alt)}"></picture>`;}
function home(){return `<section class="hero" aria-label="FP Street, Your Style Is Here"><div class="hero-art">${responsiveHero('Banner FP Street: Your Style Is Here, dois personagens em roupas streetwear em um cenário urbano azul',true)}<div class="hero-glow"></div><div class="particles" aria-hidden="true">${Array.from({length:20},(_,i)=>`<i style="--x:${(i*43+7)%97}%;--y:${(i*29+11)%93}%;--d:${4+i%6}s;--delay:${-i*.6}s;--s:${1+i%3}px"></i>`).join('')}</div></div><div class="hero-bar shell"><div><h1>SEU ESTILO.<br class="mobile-only"> SUAS REGRAS.</h1><p>Moda urbana, atitude e identidade.</p></div><a class="button primary" href="#catalogo">Explorar coleção ${icon('arrow')}</a></div></section>
<section class="benefits shell" aria-label="Explore a FP Street"><div>${icon('grid')}<span><strong>6 categorias</strong><small>Encontre a sua vibe</small></span></div><div>${icon('spark')}<span><strong>Cultura urbana</strong><small>Atitude em cada detalhe</small></span></div><div>${icon('heart')}<span><strong>Seu próprio estilo</strong><small>Salve suas peças favoritas</small></span></div></section>
<section class="shell section categories" id="categorias">${sectionHead('SHOP BY CATEGORY','ENCONTRE SEU ESTILO','Escolha sua categoria e defina sua próxima combinação.')}<div class="category-grid">${categoryCards()}</div></section>
<section class="collection section shell" id="colecao">${sectionHead('FP STREET COLLECTION','EXPLORE A COLEÇÃO','Peças para quem tem seu próprio estilo.',`<a class="text-link" href="#catalogo">Ver todos os produtos ${icon('arrow')}</a>`)}${productGrid(products)}</section>
<section class="marquee" aria-hidden="true"><div class="marquee-track">${Array.from({length:4},()=>'<span>FP STREET <b>✳</b> <em>YOUR STYLE IS HERE</em> <b>✳</b> STREETWEAR <b>✳</b></span>').join('')}</div></section>
<section class="shell section editorials">${sectionHead('STREET CULTURE','VISTA SUA IDENTIDADE','')}<div class="editorial-grid"><a href="${catalogLink('calcas')}" class="editorial editorial-denim reveal"><div><span>DENIM / URBAN</span><h3>URBAN<br>COLLECTION</h3><p>Explore o jeans</p><span class="editorial-link">Ver peças ${icon('diagonal')}</span></div><img src="assets/calca.png" loading="lazy" alt="Calça jeans cinza"></a><a href="${catalogLink('blusas')}" class="editorial editorial-essentials reveal"><div><span>EVERYDAY STREET</span><h3>STREET<br>ESSENTIALS</h3><p>Vista o seu ritmo</p><span class="editorial-link">Ver peças ${icon('diagonal')}</span></div><img src="assets/moletom.png" loading="lazy" alt="Moletom preto"></a><a href="${catalogLink('tenis')}" class="editorial editorial-sneaker reveal"><div><span>FINISH THE FIT</span><h3>COMPLETE<br>YOUR STYLE</h3><p>Dos pés aos detalhes</p><span class="editorial-link">Ver peças ${icon('diagonal')}</span></div><img src="assets/tenis.png" loading="lazy" alt="Tênis esportivo preto e laranja"></a></div></section>
<section class="about-band"><div class="shell about-inner"><div><p class="eyebrow"><span></span> ESSÊNCIA FP STREET</p><h2>MAIS QUE ROUPA.<br><em>EXPRESSÃO.</em></h2><p>Seu estilo é parte de quem você é. A FP Street reúne referências da cultura urbana para quem gosta de vestir sua própria identidade.</p><a class="button outline" href="#sobre">Conheça a marca ${icon('arrow')}</a></div><div class="about-image">${responsiveHero('Arte da identidade FP Street')}</div></div>${energy()}</section>
<section class="shell section gallery">${sectionHead('YOUR STYLE IS HERE','FP STREET NAS RUAS','Uma seleção visual do universo FP Street.')}<div class="gallery-row">${products.map(p=>`<a title="${p.name}" href="#produto/${p.id}"><img loading="lazy" src="${p.images[0]}" alt="${p.name}"></a>`).join('')}</div></section>`;}
function matches(p,q){return !q||normalize([p.name,category(p.category).name,...p.colors,...p.tags].join(' ')).includes(normalize(q));}
function filterProducts(params){let list=products.filter(p=>p.published&&(!params.get('categoria')||p.category===params.get('categoria'))&&(!params.get('cor')||p.colors.includes(params.get('cor')))&&(!params.has('favoritos')||favorites.includes(p.id))&&matches(p,params.get('q')||''));if(params.get('ordem')==='nome')list.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));if(params.get('ordem')==='nome-desc')list.sort((a,b)=>b.name.localeCompare(a.name,'pt-BR'));return list;}
function filterControls(params){const colors=[...new Set(products.flatMap(p=>p.colors))];return `<label>Categoria<select name="categoria"><option value="">Todas as categorias</option>${categories.map(c=>`<option value="${c.id}" ${params.get('categoria')===c.id?'selected':''}>${c.name}</option>`).join('')}</select></label><label>Cor<select name="cor"><option value="">Todas as cores</option>${colors.map(c=>`<option ${params.get('cor')===c?'selected':''}>${c}</option>`).join('')}</select></label><label>Ordenar por<select name="ordem"><option value="">Relevância</option><option value="nome" ${params.get('ordem')==='nome'?'selected':''}>Nome (A–Z)</option><option value="nome-desc" ${params.get('ordem')==='nome-desc'?'selected':''}>Nome (Z–A)</option></select></label><button class="button dark" type="submit">Aplicar ${icon('arrow')}</button><a class="clear" href="#catalogo">Limpar filtros</a>`;}
function catalog(params){const cat=category(params.get('categoria'));const list=filterProducts(params);const title=params.has('favoritos')?'SEUS FAVORITOS':cat?cat.name.toUpperCase():'TODOS OS PRODUTOS';return `<section class="page-heading"><div class="shell"><div class="breadcrumbs"><a href="#home">Início</a> / <a href="#catalogo">Coleção</a>${cat?' / '+cat.name:''}</div><p class="eyebrow"><span></span>FP STREET COLLECTION</p><h1>${title}</h1><p>${params.get('q')?'Resultados para “'+escapeHtml(params.get('q'))+'”':'Explore a coleção e encontre seu estilo.'}</p></div>${energy()}</section><section class="shell catalog-page"><div class="category-tabs"><a class="${!cat?'selected':''}" href="#catalogo">Todos</a>${categories.map(c=>`<a class="${cat?.id===c.id?'selected':''}" href="${catalogLink(c.id)}">${c.short}</a>`).join('')}</div><div class="catalog-toolbar"><span>${list.length} ${list.length===1?'produto':'produtos'}</span><button class="button filter-button" data-action="filters">${icon('filter')} Filtros e ordenação</button></div><form class="filter-form desktop-filters" id="filters">${filterControls(params)}</form>${productGrid(list)}<p class="catalog-note">Consulte a loja para confirmar disponibilidade e informações comerciais.</p></section>`;}
function detail(p){if(!p)return `<section class="shell section empty"><h1>Produto não encontrado</h1><a class="button dark" href="#catalogo">Voltar à coleção</a></section>`;return `<section class="shell detail-page"><div class="breadcrumbs"><a href="#home">Início</a> / <a href="${catalogLink(p.category)}">${category(p.category).name}</a> / ${p.name}</div>${productContent(p)}</section><section class="shell section related">${sectionHead('EXPLORE MAIS','COMBINE COM SEU ESTILO','')}${productGrid(products.filter(item=>item.id!==p.id).slice(0,4))}</section>`;}
function infoPage(type){return type==='sobre'?`<section class="page-heading"><div class="shell"><div class="breadcrumbs"><a href="#home">Início</a> / Sobre</div><p class="eyebrow"><span></span>FP STREET</p><h1>MAIS QUE ROUPA.<br>EXPRESSÃO.</h1></div>${energy()}</section><section class="shell info-page">${responsiveHero('Identidade FP Street')}<div><h2>Your style is here.</h2><p>Seu estilo é parte de quem você é. A FP Street reúne referências da cultura urbana para quem gosta de vestir sua própria identidade.</p><a class="button primary" href="#catalogo">Explorar coleção ${icon('arrow')}</a></div></section>`:`<section class="page-heading"><div class="shell"><div class="breadcrumbs"><a href="#home">Início</a> / Contato</div><p class="eyebrow"><span></span>FP STREET</p><h1>CONTATO</h1></div>${energy()}</section><section class="shell section contact-page"><h2>Fale com a FP Street</h2><p>Fale diretamente com a equipe para consultar produtos, disponibilidade, pagamento e opções de entrega.</p><p class="contact-number">+${Commerce.WHATSAPP_NUMBER.slice(0,2)} (${Commerce.WHATSAPP_NUMBER.slice(2,4)}) ${Commerce.WHATSAPP_NUMBER.slice(4,9)}-${Commerce.WHATSAPP_NUMBER.slice(9)}</p>${supportAnchor(null,'Conversar pelo WhatsApp')}</section>`;}
function render(){const {path,params}=route();closePanel();if(path==='catalogo')main.innerHTML=catalog(params);else if(path.startsWith('produto/'))main.innerHTML=detail(product(path.split('/')[1]));else if(path==='sobre'||path==='contato')main.innerHTML=infoPage(path);else main.innerHTML=home();document.title=(path==='home'?'FP Street — Your Style Is Here':(main.querySelector('h1')?.textContent.trim()||'Coleção')+' | FP Street');document.querySelectorAll('#nav a').forEach(a=>{const active=a.getAttribute('href')===location.hash || (!location.hash&&a.hash==='#home');a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});if(observer)observer.disconnect();if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver'in window){observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');observer.unobserve(e.target);}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));}if(lastRoute!==location.hash)window.scrollTo({top:0,behavior:'instant'});lastRoute=location.hash;updateCount();document.dispatchEvent(new Event("fp:render"));}
function updatePanelViewport(){
  if(!pageLocked)return;
  const viewport=window.visualViewport;
  if(!viewport||Math.abs(viewport.scale-1)>.05)return;
  panel.style.setProperty('--visual-height',`${Math.round(viewport.height)}px`);
  panel.style.setProperty('--visual-top',`${Math.round(viewport.offsetTop)}px`);
  panel.style.setProperty('--visual-bottom',`${Math.max(0,Math.round(window.innerHeight-viewport.height-viewport.offsetTop))}px`);
}
function lockPage(){
  panelScrollY=window.scrollY;
  pageLocked=true;
  document.body.style.setProperty('--panel-scroll-offset',`${-panelScrollY}px`);
  document.body.classList.add('locked');
  updatePanelViewport();
}
function releasePanel(){
  if(!pageLocked)return;
  pageLocked=false;
  document.body.classList.remove('locked');
  document.body.style.removeProperty('--panel-scroll-offset');
  currentPanel='';
  window.scrollTo({top:panelScrollY,behavior:'instant'});
  if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
}
function openPanel(type,title,body,wide=false){
  const opening=!panel.open;
  if(opening)lastFocus=document.activeElement;
  currentPanel=type;
  panel.className=`panel panel-${type} ${wide?'wide':''} ${type==='zoom'?'zoom-panel':''}`;
  panel.innerHTML=`<div class="panel-head"><h2 id="panel-title">${title}</h2><button class="icon-btn" data-action="close" aria-label="Fechar">${icon('close')}</button></div><div class="panel-body">${body}</div>`;
  if(opening){lockPage();panel.showModal();}
  panel.scrollTop=0;
  if(type==='search')panel.querySelector('input').focus({preventScroll:true});
  else panel.querySelector('.panel-head button').focus({preventScroll:true});
  document.dispatchEvent(new Event('fp:panel'));
}
function closePanel(){if(panel.open){panel.close();releasePanel();}}
window.visualViewport?.addEventListener('resize',updatePanelViewport,{passive:true});
window.visualViewport?.addEventListener('scroll',updatePanelViewport,{passive:true});
window.addEventListener('resize',updatePanelViewport,{passive:true});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&panel.open){event.preventDefault();closePanel();}},true);
panel.addEventListener('close',()=>{if(!panel.open)releasePanel();});
panel.addEventListener('click',e=>{if(e.target!==panel)return;const rect=panel.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)closePanel();});
function searchResults(q){const list=products.filter(p=>matches(p,q));return list.length?list.map(p=>`<a class="search-result" href="#produto/${p.id}"><img src="${p.images[0]}" alt=""><span><small>${category(p.category).name}</small><strong>${p.name}</strong><span>${priceText(p)}</span></span>${icon('diagonal')}</a>`).join(''):`<p class="empty-search">Nenhum resultado para “${escapeHtml(q)}”. Tente outra palavra.</p>`;}
function searchPanel(){searchValue='';openPanel('search','O QUE VOCÊ PROCURA?',`<form id="search-form" class="search-field">${icon('search')}<input id="search-input" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="none" placeholder="Pesquisar peças, cores, categorias..." aria-label="Pesquisar produtos"><button class="icon-btn" type="button" data-action="clear-search" aria-label="Limpar pesquisa">${icon('close')}</button></form><div class="search-suggestions">${categories.map(c=>`<a href="${catalogLink(c.id)}">${c.short}</a>`).join('')}</div><div id="search-results">${searchResults('')}</div>`);}
function favorite(id){if(!product(id))return;const index=favorites.indexOf(id);if(index>=0)favorites.splice(index,1);else favorites.push(id);persist('fp-favorites',favorites);document.querySelectorAll(`[data-action="favorite"][data-id="${id}"]`).forEach(btn=>{btn.classList.toggle('active',favorites.includes(id));btn.setAttribute('aria-pressed',String(favorites.includes(id)));btn.setAttribute('aria-label',favorites.includes(id)?'Remover dos favoritos':'Adicionar aos favoritos');});feedback(favorites.includes(id)?'Adicionado aos favoritos':'Removido dos favoritos');if(route().params.has('favoritos'))render();}
function applyFilters(form){const {params}=route();for(const [name,value]of new FormData(form)){if(value)params.set(name,value);else params.delete(name);}closePanel();location.hash='#catalogo'+(params.size?'?'+params:'');}
document.addEventListener('submit',e=>{if(e.target.id==='filters'||e.target.id==='filter-drawer'){e.preventDefault();applyFilters(e.target);}if(e.target.id==='search-form'){e.preventDefault();closePanel();location.hash=catalogLink('',searchValue?{q:searchValue}:{});}});
function updateSearchResults(value){
  searchValue=value;
  document.querySelector('.search-suggestions').classList.toggle('has-query',!!value.trim());
  document.querySelector('#search-results').innerHTML=searchResults(value);
}
document.addEventListener('input',e=>{if(e.target.id==='search-input')updateSearchResults(e.target.value);});
document.addEventListener('change',selectionChanged);
 document.addEventListener('click',async event=>{
  const btn=event.target.closest('[data-action]');
  // Commerce links are validated before the normal hash-navigation handler.
  if(btn?.dataset.action==='direct-buy'){directBuy(event,btn);return;}
  if(btn?.dataset.action==='checkout'){checkout(event,btn);return;}
  const anchor=event.target.closest('a[href^="#"]');
  if(anchor&&panel.open)closePanel();
  if(!btn)return;
  const {action,id,step}=btn.dataset;
  switch(action){
    case 'menu':openPanel('menu','EXPLORE A FP STREET',`<nav class="mobile-nav">${navLinks()}<a href="#sobre">Sobre a marca</a><a href="#contato">Contato</a><button data-action="favorites">Favoritos ${icon('heart')}</button></nav>`);break;
    case 'search':searchPanel();break;
    case 'favorites':closePanel();location.hash='#catalogo?favoritos=1';break;
    case 'cart':toast.classList.remove('show');cartPanel();break;
    case 'close':closePanel();break;
    case 'favorite':favorite(id);break;
    case 'quick':quick(product(id));break;
    case 'add':addProduct(btn);break;
    case 'quantity':changeQuantity(id,Number(step),btn);break;
    case 'remove':removeCartItem(id);break;
    case 'filters':openPanel('filters','FILTROS E ORDENAÇÃO',`<form id="filter-drawer" class="filter-form">${filterControls(route().params)}</form>`);break;
    case 'clear-search':document.querySelector('#search-input').value='';updateSearchResults('');document.querySelector('#search-input').focus({preventScroll:true});break;
    case 'copy-order':await copyOrder(btn);break;
    case 'zoom':zoomProduct(btn);break;
    case 'return-quick':returnToQuick();break;
  }
});
window.addEventListener('hashchange',render);render();




