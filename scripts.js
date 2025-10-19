// Unified scripts: header, products data, UI, cart, product modal/page, checkout, about behaviors

/* ===== Helpers ===== */
function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'": '&#39;'}[s]));
}
function renderStars(rating) {
    rating = Number(rating) || 0;
    const full = Math.floor(rating);
    const half = (rating - full) >= 0.5;
    let html = '';
    for (let i = 0; i < full; i++) html += '★';
    if (half) html += '☆';
    for (let i = full + (half ? 1 : 0); i < 5; i++) html += '☆';
    return `<span class="stars-inline" aria-hidden="true">${html}</span>`;
}

/* ===== Products data (moved inline) ===== */
const products = {
    1: { id:1, sku:"SCR-CLS-001", name:"Classic Medical Scrub Top", price:34.99, badge:"Best seller",
        images:{ "كحلي":["https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=1200&h=1500&fit=crop","https://images.unsplash.com/photo-1580281657527-5f0e7f0f7b68?w=800&h=1000&fit=crop"],"تيال":["https://images.unsplash.com/photo-1580281657527-5f0e7f0f7b68?w=1200&h=1500&fit=crop"]},
        colors:[{code:"#1E5F9B",name:"كحلي"},{code:"#2C9FAD",name:"تيال"}], sizes:["S","M","L","XL"],
        description:"توب سكرب طبي كلاسيكي بتصميم عملي وقماش مريح مقاوم للتجاعيد، مناسب للوردية اليومية.",
        features:["قماش مضاد للميكروبات","جيوب متعددة","خياطة معززة"], material:"بوليستر 65% + قطن 35%", care:"غسيل آلي بارد، عدم التبييض، كي على حرارة منخفضة",
        rating:4.8, reviews:124,
        stock:{ "كحلي":{"S":10,"M":12,"L":5,"XL":2},"تيال":{"S":4,"M":6,"L":0,"XL":1}}, related:[2,4]
    },
    2: { id:2, sku:"SCR-SET-002", name:"Professional Scrub Set", price:79.99,
        images:{ "كحلي":["https://images.unsplash.com/photo-1631217868285-f4c04f180d5c?w=1200&h=1500&fit=crop"],"نعناع":["https://images.unsplash.com/photo-1592878841018-0a655bd3f9a6?w=1200&h=1500&fit=crop"]},
        colors:[{code:"#1E5F9B",name:"كحلي"},{code:"#4CD4C8",name:"نعناع"}], sizes:["M","L","XL"],
        description:"طقم سكرب احترافي بتشطيب مدروس وجيوب متعددة لتخزين الأدوات.",
        features:["قماش متين","تصميم عملي","قياسات مطابقة للمقاسات المهنية"], material:"بوليستر 70% + قطن 30%", care:"غسل لطيف، تجفيف منخفض الحرارة",
        rating:4.9, reviews:89, stock:{ "كحلي":{"M":8,"L":4,"XL":3},"نعناع":{"M":2,"L":1,"XL":0}}, related:[1,3]
    },
    3: { id:3, sku:"SCR-MEN-003", name:"Men's V-Neck Scrub Top", price:29.99,
        images:{ "نباتي":["https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=1200&h=1500&fit=crop"]},
        colors:[{code:"#0B1B3D",name:"نباتي"},{code:"#2C9FAD",name:"تيال"}], sizes:["S","M","L"],
        description:"تيشرت V-Neck مريح للرجال مع قطع يسمح بحرية الحركة.", features:["قصة عريضة للحركة","قماش سريع الجفاف"],
        material:"بوليستر 60% + قطن 40%", care:"غسيل آلي، تجفيف طبيعي", rating:4.5, reviews:56,
        stock:{ "نباتي":{"S":5,"M":7,"L":3},"تيال":{"S":2,"M":3,"L":0}}, related:[2]
    },
    4: { id:4, sku:"SCR-WOM-004", name:"Women's Fitted Scrub Top", price:39.99,
        images:{ "فهري":["https://images.unsplash.com/photo-1607346256330-dee7af15f7c5?w=1200&h=1500&fit=crop"],"كحلي":["https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=1200&h=1500&fit=crop"]},
        colors:[{code:"#FF6B6B",name:"فهري"},{code:"#1E5F9B",name:"كحلي"}], sizes:["XS","S","M","L"],
        description:"توب نسائي بقصة ضيقة تدعم الشكل مع مرونة في الحركة.", features:["قصة أنثوية","خياطة مرنة"],
        material:"بوليستر 65% + قطن 35%", care:"غسيل لطيف، عدم التعرض لحرارة عالية", rating:4.7, reviews:91,
        stock:{ "فهري":{"XS":3,"S":5,"M":2,"L":1},"كحلي":{"XS":1,"S":2,"M":0,"L":0}}, related:[1]
    }
};

/* ===== Cart (single source) ===== */
let cartItems = JSON.parse(localStorage.getItem('cartItems') || '[]');
const cartBadgeEl = document.getElementById('cartBadge');

function updateBadge() {
    const count = cartItems.reduce((sum, it) => sum + (it.quantity || 1), 0);
    if (cartBadgeEl) cartBadgeEl.textContent = count;
}
updateBadge();

function saveCart() {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    updateBadge();
}

/* === Improved addToCart + animation + toast === */
function addToCart(productId, options = {}) {
	// original logic: add to cartItems + save
	const prod = products[productId];
	if (!prod) return;

	const color = options.color || (prod.colors && prod.colors[0] && prod.colors[0].name) || '';
	const size = options.size || (prod.sizes && prod.sizes[0]) || '';
	const quantity = Math.max(1, Number(options.quantity || 1));

	const existing = cartItems.find(i => i.id === productId && i.color === color && i.size === size);
	if (existing) existing.quantity = (existing.quantity || 1) + quantity;
	else cartItems.push({
		id: productId,
		name: prod.name,
		price: prod.price,
		image: (prod.images && prod.images[color] && prod.images[color][0]) || Object.values(prod.images)[0][0] || '',
		color, size, quantity
	});

	saveCart();
	renderCart();

	// animate from product image to cart (try to locate product image element)
	let imgEl = null;
	// try to find a visible product card with same data-product-id
	const card = document.querySelector(`.product-card[data-product-id="${productId}"]`);
	if (card) imgEl = card.querySelector('img.product-image') || card.querySelector('img');

	// fallback: use product image URL if no element
	const imgSrc = imgEl ? (imgEl.src || imgEl.getAttribute('src')) : ((prod.images && Object.values(prod.images)[0] && Object.values(prod.images)[0][0]) || '');

	if (imgEl) {
		const rect = imgEl.getBoundingClientRect();
		animateFlyToCart(imgSrc, rect, ()=> showToast('تمت الإضافة إلى السلة'));
	} else {
		// no image element: just show toast
		showToast('تمت الإضافة إلى السلة');
	}
}

/* fly-to-cart animation */
function animateFlyToCart(imageSrc, originRect, done) {
	const img = document.createElement('img');
	img.src = imageSrc;
	img.className = 'fly-img';
	document.body.appendChild(img);

	// initial position
	img.style.left = originRect.left + 'px';
	img.style.top = originRect.top + 'px';
	img.style.width = originRect.width + 'px';
	img.style.height = originRect.height + 'px';
	img.style.opacity = '1';

	// destination (cart icon)
	const cartBtn = document.getElementById('cartBtn');
	const cartRect = cartBtn ? cartBtn.getBoundingClientRect() : { left: window.innerWidth - 40, top: 20, width: 32, height:32 };

	// compute transform by setting translate values
	const dx = (cartRect.left + cartRect.width/2) - (originRect.left + originRect.width/2);
	const dy = (cartRect.top + cartRect.height/2) - (originRect.top + originRect.height/2);
	const scale = 0.25;

	// apply transform (use requestAnimationFrame for smooth)
	requestAnimationFrame(()=> {
		img.style.transform = `translate(${dx}px, ${dy}px) scale(${scale}) rotate(8deg)`;
		img.style.opacity = '0.9';
		img.style.transition = 'transform .75s cubic-bezier(.2,.9,.2,1), opacity .6s linear';
	});

	// bump cart badge
	if (cartBtn) {
		const badge = document.getElementById('cartBadge');
		if (badge) { badge.classList.add('bump'); setTimeout(()=> badge.classList.remove('bump'), 450); }
	}

	// cleanup
	setTimeout(()=> {
		img.remove();
		if (typeof done === 'function') done();
	}, 800);
}

/* improved showToast (uses toastContainer) */
function showToast(text) {
	// create toast
	const container = document.getElementById('toastContainer') || (function(){ const c=document.createElement('div'); c.id='toastContainer'; document.body.appendChild(c); return c; })();
	const t = document.createElement('div');
	t.className = 'toast';
	t.textContent = text;
	container.appendChild(t);
	// animate in
	requestAnimationFrame(()=> t.classList.add('show'));
	// remove after timeout
	setTimeout(()=> {
		t.classList.remove('show');
		setTimeout(()=> t.remove(), 300);
	}, 2000);
}

/* ===== Product Modal (detail preview) ===== */
function openProduct(productId) {
    const prod = products[productId];
    if (!prod) return;
    const modal = document.getElementById('productModal');
    const imgMain = document.getElementById('productImageMain');
    const thumbs = document.getElementById('productThumbs');
    const title = document.getElementById('productTitle');
    const priceEl = document.getElementById('productPrice');
    const desc = document.getElementById('productDescription');
    const colorSwatches = document.getElementById('colorSwatches');
    const sizeSelect = document.getElementById('sizeSelect');
    const qtyInput = document.getElementById('qtyInput');
    const ratingEl = document.getElementById('productModalRating');
    const skuEl = document.getElementById('productSKU');
    const featuresEl = document.getElementById('productFeatures');
    const materialEl = document.getElementById('productMaterial');
    const careEl = document.getElementById('productCare');
    const availabilityEl = document.getElementById('productAvailability');
    const badgeEl = document.getElementById('productBadge');
    const relatedEl = document.getElementById('relatedProducts');

    title.textContent = prod.name;
    priceEl.textContent = `$${prod.price.toFixed(2)}`;
    desc.textContent = prod.description || '';
    skuEl.textContent = `SKU: ${prod.sku || ''}`;
    materialEl.textContent = prod.material || '-';
    careEl.textContent = prod.care || '-';
    badgeEl.textContent = prod.badge || '';
    if (ratingEl) { ratingEl.innerHTML = renderStars(prod.rating || 0) + `<span class="modal-reviews"> ${prod.reviews || 0} مراجعة</span>`; ratingEl.style.display = 'flex'; }

    const defaultColor = (prod.colors && prod.colors[0] && prod.colors[0].name) || Object.keys(prod.images)[0];
    let currentColor = defaultColor;

    function renderThumbsForColor(colorName) {
        thumbs.innerHTML = '';
        const imgs = prod.images[colorName] || Object.values(prod.images)[0] || [];
        imgs.forEach((src, i) => {
            const t = document.createElement('img');
            t.src = src; t.className = 'thumb'; t.alt = `${prod.name} ${i+1}`;
            t.addEventListener('click', () => imgMain.src = src);
            thumbs.appendChild(t);
        });
    }
    renderThumbsForColor(currentColor);
    imgMain.src = (prod.images && prod.images[currentColor] && prod.images[currentColor][0]) || Object.values(prod.images)[0][0] || '';
    imgMain.alt = prod.name;

    colorSwatches.innerHTML = '';
    (prod.colors || []).forEach((c, i) => {
        const sw = document.createElement('button');
        sw.type = 'button'; sw.className = 'swatch'; sw.title = c.name; sw.style.background = c.code; sw.dataset.color = c.name;
        sw.addEventListener('click', () => {
            colorSwatches.querySelectorAll('.swatch').forEach(s => s.classList.remove('selected'));
            sw.classList.add('selected');
            currentColor = c.name;
            renderThumbsForColor(currentColor);
            imgMain.src = (prod.images[currentColor] && prod.images[currentColor][0]) || imgMain.src;
            updateAvailability();
        });
        if (i === 0) sw.classList.add('selected');
        colorSwatches.appendChild(sw);
    });

    sizeSelect.innerHTML = '';
    (prod.sizes || []).forEach(s => {
        const opt = document.createElement('option'); opt.value = s; opt.textContent = s; sizeSelect.appendChild(opt);
    });

    featuresEl.innerHTML = '';
    (prod.features || []).forEach(f => { const li = document.createElement('li'); li.textContent = f; featuresEl.appendChild(li); });

    relatedEl.innerHTML = '';
    (prod.related || []).forEach(rid => {
        const rp = products[rid]; if (!rp) return;
        const card = document.createElement('div'); card.className = 'related-card';
        card.innerHTML = `<img src="${escapeHtml(Object.values(rp.images)[0][0]||'')}" alt="${escapeHtml(rp.name)}" /><div class="related-name">${escapeHtml(rp.name)}</div><div class="related-price">$${rp.price.toFixed(2)}</div>`;
        card.addEventListener('click', () => openProduct(rid));
        relatedEl.appendChild(card);
    });

    function updateAvailability() {
        const size = sizeSelect.value;
        const stockForColor = (prod.stock && prod.stock[currentColor]) || {};
        const available = stockForColor[size] || 0;
        if (available > 0) { availabilityEl.textContent = `متوفر بالكميّة: ${available}`; availabilityEl.classList.remove('out'); }
        else { availabilityEl.textContent = `غير متوفر حاليا`; availabilityEl.classList.add('out'); }
    }
    sizeSelect.value = prod.sizes && prod.sizes[0] ? prod.sizes[0] : '';
    updateAvailability();
    sizeSelect.addEventListener('change', updateAvailability);
    qtyInput.value = 1;

    // show modal
    if (modal) { modal.hidden = false; document.body.style.overflow = 'hidden'; }
}

/* ===== Dynamic listing: search/filter/sort/pagination ===== */
const PRODUCTS_PER_PAGE = 8;
let state = { query:'', sort:'featured', color:'', priceMin:null, priceMax:null, page:1 };

function uniqueColors() {
    const set = new Set();
    Object.values(products).forEach(p => (p.colors||[]).forEach(c => set.add(c.name)));
    return Array.from(set);
}
function applyFiltersList() {
    let list = Object.values(products);
    if (state.query) {
        const q = state.query.trim().toLowerCase();
        list = list.filter(p => (p.name + ' ' + (p.description||'')).toLowerCase().includes(q));
    }
    if (state.color) list = list.filter(p => (p.colors||[]).some(c => c.name === state.color));
    if (state.priceMin !== null) list = list.filter(p => p.price >= state.priceMin);
    if (state.priceMax !== null) list = list.filter(p => p.price <= state.priceMax);
    if (state.sort === 'price-asc') list.sort((a,b)=>a.price-b.price);
    else if (state.sort === 'price-desc') list.sort((a,b)=>b.price-a.price);
    else if (state.sort === 'rating-desc') list.sort((a,b)=> (b.rating||0)-(a.rating||0));
    return list;
}
function renderProductCard(prod) {
    const div = document.createElement('div'); div.className='product-card'; div.dataset.productId = prod.id;
    div.innerHTML = `
        <div class="product-image-container" role="button" tabindex="0">
            <img src="${escapeHtml(Object.values(prod.images)[0] ? Object.values(prod.images)[0][0] : '')}" alt="${escapeHtml(prod.name)}" class="product-image"/>
            ${prod.badge?`<span class="product-badge">${escapeHtml(prod.badge)}</span>`:''}
            <button class="wishlist-button" title="أضف للمفضلة">♡</button>
        </div>
        <div class="product-info">
            <div class="product-rating">${renderStars(prod.rating)} <span style="color:#94A3B8">(${prod.reviews||0})</span></div>
            <h3 class="product-name">${escapeHtml(prod.name)}</h3>
            <div class="product-price"><span class="current-price">$${prod.price.toFixed(2)}</span></div>
            <div class="product-actions-inline">
                <a class="add-to-cart-btn view-page" href="${location.pathname}?product=${prod.id}">صفحة المنتج</a>
                <button class="add-to-cart-btn secondary quick-add">أضف للسلة</button>
            </div>
        </div>
    `;
    div.querySelector('.product-image-container').addEventListener('click', ()=>openProduct(prod.id));
    div.querySelector('.view-page').addEventListener('click', ()=>{}); // normal link
    div.querySelector('.quick-add').addEventListener('click', ()=> addToCart(prod.id));
    return div;
}
function renderProducts(page=1) {
    state.page = page;
    const grid = document.getElementById('productsGrid'); const pagination = document.getElementById('pagination');
    if (!grid || !pagination) return;
    grid.innerHTML = '';
    const filtered = applyFiltersList();
    const total = filtered.length;
    const pages = Math.max(1, Math.ceil(total / PRODUCTS_PER_PAGE));
    const start = (page-1)*PRODUCTS_PER_PAGE;
    const pageItems = filtered.slice(start, start + PRODUCTS_PER_PAGE);
    pageItems.forEach(p => grid.appendChild(renderProductCard(p)));
    pagination.innerHTML = '';
    if (pages > 1) {
        for (let i=1;i<=pages;i++){
            const btn = document.createElement('button'); btn.className='page-btn' + (i===page ? ' active' : ''); btn.textContent = i;
            btn.addEventListener('click', ()=> renderProducts(i));
            pagination.appendChild(btn);
        }
    }
}
function initProductControls(){
    const search = document.getElementById('searchInput'); const sort = document.getElementById('sortSelect');
    const color = document.getElementById('colorFilter'); const priceMin = document.getElementById('priceMin'); const priceMax = document.getElementById('priceMax');
    if (color){ color.innerHTML = '<option value="">كل الألوان</option>'; uniqueColors().forEach(c=>{ const opt=document.createElement('option'); opt.value=c; opt.textContent=c; color.appendChild(opt); }); }
    if (search){ let t; search.addEventListener('input', (e)=>{ clearTimeout(t); t = setTimeout(()=>{ state.query = e.target.value; renderProducts(1); }, 300); }); }
    if (sort) sort.addEventListener('change', (e)=>{ state.sort = e.target.value; renderProducts(1); });
    if (color) color.addEventListener('change', (e)=>{ state.color = e.target.value; renderProducts(1); });
    if (priceMin) priceMin.addEventListener('change', (e)=>{ state.priceMin = e.target.value ? Number(e.target.value) : null; renderProducts(1); });
    if (priceMax) priceMax.addEventListener('change', (e)=>{ state.priceMax = e.target.value ? Number(e.target.value) : null; renderProducts(1); });
}

/* ===== Cart modal open/close (global) ===== */
let cartModalElem = null;
function openCart() {
    cartModalElem = cartModalElem || document.getElementById('cartModal');
    if (!cartModalElem) return;
    cartModalElem.hidden = false;
    const cartBtn = document.getElementById('cartBtn'); cartBtn && cartBtn.setAttribute('aria-expanded','true');
    document.body.style.overflow = 'hidden';
    renderCart();
}
function closeCart() {
    cartModalElem = cartModalElem || document.getElementById('cartModal');
    if (!cartModalElem) return;
    cartModalElem.hidden = true;
    const cartBtn = document.getElementById('cartBtn'); cartBtn && cartBtn.setAttribute('aria-expanded','false');
    document.body.style.overflow = '';
}

/* ===== About page behaviors & testimonials & reveal & counters ===== */
function initAboutBehaviors(){
    // floating blobs parallax
    const blobs = document.querySelectorAll('.floating-blob');
    if (blobs.length) {
        document.addEventListener('mousemove', (e) => {
            const x = (e.clientX / window.innerWidth) - 0.5;
            const y = (e.clientY / window.innerHeight) - 0.5;
            blobs.forEach((b, i) => { const depth = (i + 1) * 6; b.style.transform = `translate(${x * depth}px, ${y * depth}px)`; });
        });
    }
    // reveal
    const observer = new IntersectionObserver(entries => { entries.forEach(entry => { if(entry.isIntersecting) entry.target.classList.add('visible'); }); }, {threshold:0.15});
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    // counters
    const counters = document.querySelectorAll('.stat-number');
    const runCounter = el => {
        const target = +el.getAttribute('data-target') || 0; const duration = 1400;
        const step = t => { if (!el._startTime) el._startTime = t; const progress = Math.min((t - el._startTime) / duration, 1); el.textContent = Math.floor(progress * target); if (progress < 1) requestAnimationFrame(step); else el.textContent = target; };
        requestAnimationFrame(step);
    };
    const counterObs = new IntersectionObserver((entries,o)=>{ entries.forEach(en=>{ if(en.isIntersecting){ runCounter(en.target); o.unobserve(en.target); } }); }, {threshold:0.5});
    counters.forEach(c=>counterObs.observe(c));
    // testimonials carousel
    (function(){
        const track = document.getElementById('testimonialTrack'); if(!track) return;
        const items = Array.from(track.querySelectorAll('.testimonial')); let idx = items.findIndex(i=>i.classList.contains('active')); if(idx<0) idx=0;
        const show = n => items.forEach((it,i)=> it.classList.toggle('active', i===n));
        let interval = setInterval(()=>{ idx = (idx+1)%items.length; show(idx); }, 4500);
        const prevBtn = document.getElementById('testPrev'); const nextBtn = document.getElementById('testNext');
        const reset = ()=>{ clearInterval(interval); interval = setInterval(()=>{ idx=(idx+1)%items.length; show(idx); },4500); };
        if(prevBtn) prevBtn.addEventListener('click', ()=>{ idx=(idx-1+items.length)%items.length; show(idx); reset(); });
        if(nextBtn) nextBtn.addEventListener('click', ()=>{ idx=(idx+1)%items.length; show(idx); reset(); });
    })();
}

/* ===== Inline product page & inline checkout rendering (hash / query) ===== */
function renderInlineProductIfRequested() {
    try {
        const url = new URL(location.href);
        const pid = Number(url.searchParams.get('product') || 0) || Number(location.hash.split('=')[1] || 0);
        if (!pid) return;
        const p = products[pid]; if (!p) return;
        const main = document.querySelector('main') || document.body;
        let container = document.getElementById('singleProductContainer');
        if (!container) { container = document.createElement('div'); container.id = 'singleProductContainer'; container.style.padding='2rem'; main.insertAdjacentElement('afterend', container); }
        container.innerHTML = `
            <article class="product-page container" style="padding:1rem 2rem; background:#fff; border-radius:12px; box-shadow:var(--shadow-sm); margin-top:1rem;">
                <h1>${escapeHtml(p.name)}</h1>
                <div class="product-full-grid">
                    <div class="pf-gallery">
                        <img id="pfMainImg" class="product-main-img" src="${escapeHtml(Object.values(p.images)[0][0]||'')}" alt="${escapeHtml(p.name)}"/>
                        <div id="pfThumbs" class="product-thumbs"></div>
                    </div>
                    <aside class="pf-meta">
                        <div class="product-badge-right">${escapeHtml(p.badge||'')}</div>
                        <div class="product-modal-rating">${renderStars(p.rating)} <span class="modal-reviews">${p.reviews} مراجعة</span></div>
                        <div class="product-price">$${p.price.toFixed(2)}</div>
                        <div class="product-sku">SKU: ${escapeHtml(p.sku)}</div>
                        <p class="product-desc">${escapeHtml(p.description)}</p>
                        <div class="option-group"><label>اللون</label><div id="pfSwatches" class="color-swatches"></div></div>
                        <div class="option-group"><label>المقاس</label><select id="pfSize"></select></div>
                        <div class="option-group"><label>الكمية</label><input id="pfQty" type="number" min="1" value="1" /></div>
                        <div id="pfAvail" class="product-availability"></div>
                        <div style="margin-top:0.8rem;"><button id="pfAdd" class="btn-glass">أضف للسلة</button><button id="pfBuy" class="btn-outline">الدفع الآن</button></div>
                        <ul class="product-features" id="pfFeatures"></ul>
                        <div class="product-meta-row"><div><strong>المادة:</strong> ${escapeHtml(p.material)}</div><div><strong>العناية:</strong> ${escapeHtml(p.care)}</div></div>
                    </aside>
                </div>
            </article>`;
        const mainImg = document.getElementById('pfMainImg'), thumbs = document.getElementById('pfThumbs'), swatches = document.getElementById('pfSwatches'), sizeSel = document.getElementById('pfSize'), qtyInput = document.getElementById('pfQty'), avail = document.getElementById('pfAvail'), addBtn = document.getElementById('pfAdd'), buyBtn = document.getElementById('pfBuy'), featuresEl = document.getElementById('pfFeatures');
        let currentColor = (p.colors && p.colors[0] && p.colors[0].name) || Object.keys(p.images)[0];
        function renderThumbs(color){ thumbs.innerHTML=''; (p.images[color]||Object.values(p.images)[0]||[]).forEach(src=>{ const t=document.createElement('img'); t.src=src; t.className='thumb'; t.addEventListener('click',()=>mainImg.src=src); thumbs.appendChild(t); }); }
        renderThumbs(currentColor); mainImg.src = (p.images[currentColor]||Object.values(p.images)[0])[0]||'';
        (p.colors||[]).forEach((c,i)=>{ const b=document.createElement('button'); b.className='swatch'; b.style.background=c.code; b.title=c.name; b.dataset.color=c.name; b.addEventListener('click',()=>{ swatches.querySelectorAll('.swatch').forEach(s=>s.classList.remove('selected')); b.classList.add('selected'); currentColor=c.name; renderThumbs(currentColor); mainImg.src=(p.images[currentColor]&&p.images[currentColor][0])||mainImg.src; updateAvail(); }); if(i===0) b.classList.add('selected'); swatches.appendChild(b); });
        (p.sizes||[]).forEach(s=>{ const o=document.createElement('option'); o.value=s; o.textContent=s; sizeSel.appendChild(o); });
        (p.features||[]).forEach(f=>{ const li=document.createElement('li'); li.textContent=f; featuresEl.appendChild(li); });
        function updateAvail(){ const size = sizeSel.value; const stockForColor = (p.stock && p.stock[currentColor]||{}); const available = stockForColor[size]||0; if(available>0){ avail.textContent=`متوفر: ${available}`; avail.classList.remove('out'); } else { avail.textContent='غير متوفر حالياً'; avail.classList.add('out'); } }
        sizeSel.addEventListener('change', updateAvail); updateAvail();
        addBtn.addEventListener('click', ()=>{ const size = sizeSel.value; const qty = Math.max(1, Number(qtyInput.value)||1); addToCart(p.id, { color: currentColor, size, quantity: qty }); alert('تم إضافة المنتج للسلة'); });
        buyBtn.addEventListener('click', ()=>{ addBtn.click(); location.hash = 'checkout'; });
    } catch (e) { console.error(e); }
}
function renderInlineCheckoutIfRequested() {
    if (location.hash.replace('#','') !== 'checkout') return;
    let wrap = document.getElementById('inlineCheckoutWrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.id='inlineCheckoutWrap'; wrap.className='container checkout-wrap'; wrap.style.padding='1.25rem'; document.body.appendChild(wrap); }
    const cart = JSON.parse(localStorage.getItem('cartItems')||'[]');
    if (!cart.length) { wrap.innerHTML = '<p>سلة التسوق فارغة. <a href="#products">ابدأ بالتسوق</a></p>'; return; }
    const total = cart.reduce((s,i)=> s + (i.price*(i.quantity||1)), 0);
    wrap.innerHTML = `
        <section class="order-review"><h2>مراجعة الطلب</h2>
        <ul class="cart-items">${cart.map(item=>`<li class="cart-item"><img src="${escapeHtml(item.image)}" /><div><strong>${escapeHtml(item.name)}</strong><div>${escapeHtml(item.color)} • ${escapeHtml(item.size)}</div><div>${item.quantity} × $${item.price.toFixed(2)}</div></div></li>`).join('')}</ul>
        <div class="order-total"><strong>الإجمالي:</strong> $${total.toFixed(2)}</div></section>
        <section class="checkout-form"><h2>تفاصيل الفاتورة</h2>
        <label>الاسم الكامل<input id="cfName" type="text" required></label>
        <label>البريد الإلكتروني<input id="cfEmail" type="email"></label>
        <label>العنوان<input id="cfAddress" type="text"></label>
        <button id="payBtn" class="btn-glass">محاكاة الدفع</button></section><div id="payResult"></div>`;
    document.getElementById('payBtn').addEventListener('click', ()=>{
        const btn = document.getElementById('payBtn'); btn.disabled = true; btn.textContent = 'جارٍ الدفع...';
        setTimeout(()=>{ localStorage.removeItem('cartItems'); document.getElementById('payResult').innerHTML = '<div class="success">تمت عملية الشراء بنجاح! شكراً لطلبك.</div><p><a href="#products">العودة للمتجر</a></p>'; btn.style.display='none'; cartItems = []; saveCart(); renderCart(); }, 1400);
    });
}

/* ===== UI: header scroll, smooth scroll and general init ===== */
window.addEventListener('scroll', () => {
    const header = document.getElementById('header'); if (!header) return;
    if (window.scrollY > 50) header.classList.add('scrolled'); else header.classList.remove('scrolled');
});
document.addEventListener('click', (e) => {
    // close cart if click overlay (delegated)
    if (e.target.closest && e.target.closest('.cart-overlay')) closeCart();
});

// smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (!href || href.length <= 1) return;
        e.preventDefault();
        // if href points to hash checkout or product, let hashchange handlers run
        if (href === '#checkout' || href.startsWith('#product=')) { location.hash = href.replace('#',''); return; }
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior:'smooth', block:'start' });
    });
});

/* ===== Initialize on DOMContentLoaded ===== */
document.addEventListener('DOMContentLoaded', () => {
    // product listing
    initProductControls();
    renderProducts(1);

    // cart modal controls
    const cartBtn = document.getElementById('cartBtn'); const closeCartBtn = document.getElementById('closeCart'); const overlay = document.querySelector('.cart-overlay');
    if (cartBtn) cartBtn.addEventListener('click', (e)=>{ e.stopPropagation(); const cm = document.getElementById('cartModal'); if (cm && !cm.hidden) closeCart(); else openCart(); });
    if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
    if (overlay) overlay.addEventListener('click', closeCart);
    document.addEventListener('keydown', (e)=>{ if (e.key === 'Escape') { const cm = document.getElementById('cartModal'); if (cm && !cm.hidden) closeCart(); const pm = document.getElementById('productModal'); if (pm && !pm.hidden) { pm.hidden = true; document.body.style.overflow=''; } } });

    // product modal close handlers
    const closeBtn = document.getElementById('closeProductModal'); const pOverlay = document.querySelector('.product-overlay');
    if (closeBtn) closeBtn.addEventListener('click', ()=>{ const pm=document.getElementById('productModal'); if(pm){ pm.hidden=true; document.body.style.overflow=''; } });
    if (pOverlay) pOverlay.addEventListener('click', ()=>{ const pm=document.getElementById('productModal'); if(pm){ pm.hidden=true; document.body.style.overflow=''; } });

    // hook modal add/buy
    const modalAddBtn = document.getElementById('modalAddToCart'); if (modalAddBtn) modalAddBtn.addEventListener('click', ()=>{ const pid = Number(Object.keys(products).find(id => products[id].name === document.getElementById('productTitle').textContent)); const selectedSw = document.querySelector('#colorSwatches .swatch.selected'); const color = selectedSw ? selectedSw.dataset.color : ''; const size = document.getElementById('sizeSelect').value; const qty = Number(document.getElementById('qtyInput').value) || 1; addToCart(pid, { color, size, quantity: qty }); const pm=document.getElementById('productModal'); if(pm){ pm.hidden=true; document.body.style.overflow=''; } });
    const buyNowBtn = document.getElementById('buyNowBtn'); if (buyNowBtn) buyNowBtn.addEventListener('click', ()=>{ const selectedSw = document.querySelector('#colorSwatches .swatch.selected'); const color = selectedSw ? selectedSw.dataset.color : ''; const size = document.getElementById('sizeSelect').value; const qty = Number(document.getElementById('qtyInput').value) || 1; const pid = Number(Object.keys(products).find(id => products[id].name === document.getElementById('productTitle').textContent)); addToCart(pid, { color, size, quantity: qty }); const cm = document.getElementById('cartModal'); if(cm){ cm.hidden=false; renderCart(); } const pm=document.getElementById('productModal'); if(pm){ pm.hidden=true; document.body.style.overflow=''; } });

    // render cart initial
    updateBadge();
    renderCart();

    // about behaviors
    initAboutBehaviors();

    // inline product or checkout rendering if requested in URL/hash
    renderInlineProductIfRequested();
    renderInlineCheckoutIfRequested();
});

/* ===== Global delegated handlers for buttons/links =====
   - إضافة للسلة: عناصر ذات class "quick-add" أو data-action="add" أو أزرار .add-to-cart-btn (button)
   - عرض المنتج: عناصر ذات class "view-page" أو الضغط على بطاقة المنتج/الصورة
   This keeps markup free of inline onclick and centralises behaviour.
*/
function initGlobalButtonHandlers() {
    document.body.addEventListener('click', function (e) {
        const el = e.target.closest('button, a, [role="button"], .product-image-container');
        if (!el) return;

        // avoid interfering with inputs, form controls, or overlay clicks
        if (el.tagName && (el.tagName.toLowerCase() === 'input' || el.tagName.toLowerCase() === 'textarea' || el.closest('form'))) return;

        // discover product id (data-product-id on element, or from nearest .product-card)
        let pid = null;
        if (el.dataset && el.dataset.productId) pid = Number(el.dataset.productId);
        if (!pid) {
            const card = el.closest('.product-card');
            if (card && card.dataset && card.dataset.productId) pid = Number(card.dataset.productId);
        }
        // try parse href ?product=ID for links
        if (!pid && el.tagName && el.tagName.toLowerCase() === 'a' && el.href) {
            try {
                const url = new URL(el.href, location.href);
                const q = url.searchParams.get('product');
                if (q) pid = Number(q);
            } catch (err) { /* ignore */ }
        }

        // ADD TO CART actions
        const isQuickAdd = el.classList.contains('quick-add') || el.dataset.action === 'add' || (el.classList.contains('add-to-cart-btn') && el.tagName.toLowerCase() === 'button');
        if (isQuickAdd && pid) {
            e.preventDefault();
            // default add (no options) — if element has data-color/data-size/data-qty use them
            const opts = {};
            if (el.dataset.color) opts.color = el.dataset.color;
            if (el.dataset.size) opts.size = el.dataset.size;
            if (el.dataset.qty) opts.quantity = Number(el.dataset.qty) || 1;
            addToCart(pid, opts);
            return;
        }

        // VIEW PRODUCT actions (open modal)
        const isView = el.classList.contains('view-page') || el.dataset.action === 'view' || el.classList.contains('product-image-container') || el.closest('.product-card') && el.tagName.toLowerCase() === 'img';
        if (isView) {
            // prefer modal preview when product id available
            if (pid) {
                e.preventDefault();
                openProduct(pid);
                return;
            }
            // otherwise allow navigation (links) to handle product page
        }

        // Checkout link detection (hash or data-action)
        if ((el.getAttribute && el.getAttribute('href') === '#checkout') || el.dataset.action === 'checkout') {
            e.preventDefault();
            location.hash = 'checkout';
            return;
        }

        // other buttons: do nothing (let native behavior)
    }, false);
}

// filepath: inline products data
const products = {
			1: {
				id: 1,
				sku: "SCR-CLS-001",
				name: "Classic Medical Scrub Top",
				price: 34.99,
				badge: "Best seller",
				images: {
					"كحلي": [
						"https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=1200&h=1500&fit=crop",
						"https://images.unsplash.com/photo-1580281657527-5f0e7f0f7b68?w=800&h=1000&fit=crop"
					],
					"تيال": [
						"https://images.unsplash.com/photo-1580281657527-5f0e7f0f7b68?w=1200&h=1500&fit=crop"
					]
				},
				colors: [{ code: "#1E5F9B", name: "كحلي" }, { code: "#2C9FAD", name: "تيال" }],
				sizes: ["S", "M", "L", "XL"],
				description: "توب سكرب طبي كلاسيكي بتصميم عملي وقماش مريح مقاوم للتجاعيد، مناسب للوردية اليومية.",
				features: ["قماش مضاد للميكروبات", "جيوب متعددة", "خياطة معززة"],
				material: "بوليستر 65% + قطن 35%",
				care: "غسيل آلي بارد، عدم التبييض، كي على حرارة منخفضة",
				rating: 4.8,
				reviews: 124,
				stock: { "كحلي": { "S": 10, "M": 12, "L": 5, "XL": 2 }, "تيال": { "S": 4, "M": 6, "L": 0, "XL": 1 } },
				related: [2,4]
			},
			2: {
				id: 2,
				sku: "SCR-SET-002",
				name: "Professional Scrub Set",
				price: 79.99,
				images: {
					"كحلي": ["https://images.unsplash.com/photo-1631217868285-f4c04f180d5c?w=1200&h=1500&fit=crop"],
					"نعناع": ["https://images.unsplash.com/photo-1592878841018-0a655bd3f9a6?w=1200&h=1500&fit=crop"]
				},
				colors: [{ code: "#1E5F9B", name: "كحلي" }, { code: "#4CD4C8", name: "نعناع" }],
				sizes: ["M", "L", "XL"],
				description: "طقم سكرب احترافي بتشطيب مدروس وجيوب متعددة لتخزين الأدوات.",
				features: ["قماش متين", "تصميم عملي", "قياسات مطابقة للمقاسات المهنية"],
				material: "بوليستر 70% + قطن 30%",
				care: "غسل لطيف، تجفيف منخفض الحرارة",
				rating: 4.9,
				reviews: 89,
				stock: { "كحلي": { "M": 8, "L": 4, "XL": 3 }, "نعناع": { "M": 2, "L": 1, "XL": 0 } },
				related: [1,3]
			},
			3: {
				id: 3,
				sku: "SCR-MEN-003",
				name: "Men's V-Neck Scrub Top",
				price: 29.99,
				images: { "نباتي": ["https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=1200&h=1500&fit=crop"] },
				colors: [{ code: "#0B1B3D", name: "نباتي" }, { code: "#2C9FAD", name: "تيال" }],
				sizes: ["S", "M", "L"],
				description: "تيشرت V-Neck مريح للرجال مع قطع يسمح بحرية الحركة.",
				features: ["قصة عريضة للحركة", "قماش سريع الجفاف"],
				material: "بوليستر 60% + قطن 40%",
				care: "غسيل آلي، تجفيف طبيعي",
				rating: 4.5,
				reviews: 56,
				stock: { "نباتي": { "S": 5, "M": 7, "L": 3 }, "تيال": { "S": 2, "M": 3, "L": 0 } },
				related: [2]
			},
			4: {
				id: 4,
				sku: "SCR-WOM-004",
				name: "Women's Fitted Scrub Top",
				price: 39.99,
				images: { "فهري": ["https://images.unsplash.com/photo-1607346256330-dee7af15f7c5?w=1200&h=1500&fit=crop"], "كحلي": ["https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=1200&h=1500&fit=crop"] },
				colors: [{ code: "#FF6B6B", name: "فهري" }, { code: "#1E5F9B", name: "كحلي" }],
				sizes: ["XS", "S", "M", "L"],
				description: "توب نسائي بقصة ضيقة تدعم الشكل مع مرونة في الحركة.",
				features: ["قصة أنثوية", "خياطة مرنة"],
				material: "بوليستر 65% + قطن 35%",
				care: "غسيل لطيف، عدم التعرض لحرارة عالية",
				rating: 4.7,
				reviews: 91,
				stock: { "فهري": { "XS": 3, "S": 5, "M": 2, "L": 1 }, "كحلي": { "XS": 1, "S": 2, "M": 0, "L": 0 } },
				related: [1]
			}
		};

// filepath: c:\Users\lab\OneDrive\Desktop\اسكربكوا بالعربي\scrubio-eg-complete.html (shim)
if (typeof window.addToCart !== 'function') {
		window.addToCart = function(productId, options = {}) {
			try {
				const prod = (window.products && window.products[productId]) ? window.products[productId] : null;
				const color = options.color || (prod && prod.colors && prod.colors[0] && prod.colors[0].name) || '';
				const size = options.size || (prod && prod.sizes && prod.sizes[0]) || '';
				const quantity = Math.max(1, Number(options.quantity || 1));
				const cart = JSON.parse(localStorage.getItem('cartItems')||'[]');
				const existing = cart.find(i => i.id === productId && i.color === color && i.size === size);
				if (existing) existing.quantity = (existing.quantity || 1) + quantity;
				else cart.push({ id: productId, name: prod ? prod.name : 'منتج', price: prod ? prod.price : 0, image: prod ? ((prod.images && Object.values(prod.images)[0] && Object.values(prod.images)[0][0]) || '') : '', color, size, quantity });
				localStorage.setItem('cartItems', JSON.stringify(cart));
				// update UI and show modal
				try { updateCartUI(); } catch(e) {}
				try { openCartModal(); } catch(e) {}
				// try to call centralized functions if available
				try { if (window.updateBadge) window.updateBadge(); } catch(e){}
				try { if (window.renderCart) window.renderCart(); } catch(e){}
				// small native fallback toast
				if (window.showToast) window.showToast('تمت الإضافة إلى السلة');
				else {
					// silent fallback (avoid blocking alerts)
					console.info('تمت الإضافة إلى السلة');
				}
			} catch (err) {
				console.error('addToCart shim error', err);
			}
		};
	}

// update badge and (optionally) call global renderCart
function updateCartUI(){
		try {
			const cart = JSON.parse(localStorage.getItem('cartItems')||'[]');
			const badge = document.getElementById('cartBadge');
			if (badge) badge.textContent = cart.reduce((s,i)=>s + (i.quantity||0), 0);
			// call global renderCart if exists (keeps panel in sync)
			if (typeof window.renderCart === 'function') {
				try { window.renderCart(); } catch(e){/* ignore */ }
			}
		} catch(e) { console.error(e); }
	}

	// populate and open cart modal
	function openCartModal(){
		const modal = document.getElementById('cartModal');
		if (!modal) return;
		const list = document.getElementById('cartItemsList');
		const totalEl = document.getElementById('cartTotal');
		const empty = document.getElementById('cartEmpty');
		if (!list || !totalEl || !empty) return;

		const cart = JSON.parse(localStorage.getItem('cartItems')||'[]');
		list.innerHTML = '';
		if (!cart.length){
			empty.style.display = 'block';
			totalEl.textContent = '$0.00';
		} else {
			empty.style.display = 'none';
			let total = 0;
			cart.forEach(item => {
				total += item.price * (item.quantity||1);
				const li = document.createElement('li');
				li.className = 'cart-item';
				li.innerHTML = `
					<img src="${item.image || ''}" alt="${item.name}" />
					<div>
						<strong>${item.name}</strong>
						<div>${item.color || ''} • ${item.size || ''}</div>
						<div>${item.quantity} × $${(item.price||0).toFixed(2)}</div>
					</div>
				`;
				list.appendChild(li);
			});
			totalEl.textContent = `$${total.toFixed(2)}`;
		}

		// show modal
		modal.hidden = false;
		// ensure overlay/close work
		const overlay = modal.querySelector('.cart-overlay');
		if (overlay) {
			overlay.addEventListener('click', ()=> { modal.hidden = true; }, { once: true });
		}
		const closeBtn = document.getElementById('closeCart');
		if (closeBtn) {
			// remove previous listeners by cloning to avoid duplicates
			const nb = closeBtn.cloneNode(true);
			closeBtn.parentNode.replaceChild(nb, closeBtn);
			nb.addEventListener('click', ()=> modal.hidden = true);
		}
		// animate badge
		const badge = document.getElementById('cartBadge');
		if (badge) { badge.classList.add('bump'); setTimeout(()=> badge.classList.remove('bump'), 450); }
		// set aria-expanded
		const cartBtn = document.getElementById('cartBtn');
		if (cartBtn) cartBtn.setAttribute('aria-expanded','true');
	}

	// sync on load
	document.addEventListener('DOMContentLoaded', updateCartUI);

// product-page behavior (renders product page when URL has ?product=ID or hash #product=ID)
(function(){
			// helper
			function qsParam(name){
				try{
					const u = new URL(location.href);
					return u.searchParams.get(name);
				}catch(e){ return null; }
			}
			function renderStars(r){ r = Number(r)||0; let full=Math.floor(r), half=(r-full)>=0.5; let out=''; for(let i=0;i<full;i++) out+='★'; if(half) out+='☆'; for(let i=full+(half?1:0); i<5;i++) out+='☆'; return '<span class="stars-inline">'+out+'</span>'; }
			function escapeHtml(s){ return String(s).replace(/[&<>"']/g,c=>(({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])); }

			const pid = Number(qsParam('product') || new URL(location.href).hash.split('=')[1] || 0);
			if(!pid) return; // nothing to render (main page)

			// build a simple product page area replacing main content
			const main = document.querySelector('main') || document.body;
			// create container if not exist
			let container = document.getElementById('singleProductContainer');
			if(!container){
				container = document.createElement('div');
				container.id = 'singleProductContainer';
				container.style.padding = '2rem';
				main.insertAdjacentElement('afterend', container);
			}
			const p = products[pid];
			if(!p){
				container.innerHTML = '<p>المنتج غير موجود.</p>';
				return;
			}

			container.innerHTML = `
				<article class="product-page container" style="padding:1rem 2rem; background:#fff; border-radius:12px; box-shadow:var(--shadow-sm); margin-top:1rem;">
					<h1>${escapeHtml(p.name)}</h1>
					<div class="product-full-grid">
						<div class="pf-gallery">
							<img id="pfMainImg" class="product-main-img" src="${escapeHtml(Object.values(p.images)[0][0]||'')}" alt="${escapeHtml(p.name)}"/>
							<div id="pfThumbs" class="product-thumbs"></div>
						</div>
						<aside class="pf-meta">
							<div class="product-badge-right">${escapeHtml(p.badge||'')}</div>
							<div class="product-modal-rating">${renderStars(p.rating)} <span class="modal-reviews">${p.reviews} مراجعة</span></div>
							<div class="product-price">$${p.price.toFixed(2)}</div>
							<div class="product-sku">SKU: ${escapeHtml(p.sku)}</div>
							<p class="product-desc">${escapeHtml(p.description)}</p>

							<div class="option-group"><label>اللون</label><div id="pfSwatches" class="color-swatches"></div></div>
							<div class="option-group"><label>المقاس</label><select id="pfSize"></select></div>
							<div class="option-group"><label>الكمية</label><input id="pfQty" type="number" min="1" value="1" /></div>
							<div id="pfAvail" class="product-availability"></div>

							<div style="margin-top:0.8rem;">
								<button id="pfAdd" class="btn-glass">أضف للسلة</button>
								<button id="pfBuy" class="btn-outline">الدفع الآن</button>
							</div>

							<ul class="product-features" id="pfFeatures"></ul>
							<div class="product-meta-row"><div><strong>المادة:</strong> ${escapeHtml(p.material)}</div><div><strong>العناية:</strong> ${escapeHtml(p.care)}</div></div>
						</aside>
					</div>
				</article>
			`;

			// wire interactions
			const pfMain = document.getElementById('pfMainImg');
			const pfThumbs = document.getElementById('pfThumbs');
			const pfSwatches = document.getElementById('pfSwatches');
			const pfSize = document.getElementById('pfSize');
			const pfQty = document.getElementById('pfQty');
			const pfAvail = document.getElementById('pfAvail');
			const pfAdd = document.getElementById('pfAdd');
			const pfBuy = document.getElementById('pfBuy');
			const pfFeatures = document.getElementById('pfFeatures');

			let currentColor = (p.colors && p.colors[0] && p.colors[0].name) || Object.keys(p.images)[0];

			function renderThumbs(color){
				pfThumbs.innerHTML = '';
				const imgs = p.images[color] || Object.values(p.images)[0] || [];
				imgs.forEach(src=>{
					const im = document.createElement('img'); im.src = src; im.className = 'thumb';
					im.addEventListener('click', ()=> pfMain.src = src);
					pfThumbs.appendChild(im);
				});
			}
			renderThumbs(currentColor);
			pfMain.src = (p.images[currentColor]||Object.values(p.images)[0])[0] || '';

			// swatches
			(p.colors||[]).forEach((c,i)=>{
				const b = document.createElement('button');
				b.className = 'swatch'; b.style.background = c.code; b.title = c.name; b.dataset.color = c.name;
				b.addEventListener('click', ()=>{ 
					pfSwatches.querySelectorAll('.swatch').forEach(s=>s.classList.remove('selected'));
					b.classList.add('selected');
					currentColor = c.name;
					renderThumbs(currentColor);
					pfMain.src = (p.images[currentColor] && p.images[currentColor][0]) || pfMain.src;
					updateAvail();
				});
				if(i===0) b.classList.add('selected');
				pfSwatches.appendChild(b);
			});

			// sizes
			(p.sizes||[]).forEach(s => { const o = document.createElement('option'); o.value = s; o.textContent = s; pfSize.appendChild(o); });

			// features
			(p.features||[]).forEach(f => { const li = document.createElement('li'); li.textContent = f; pfFeatures.appendChild(li); });

			function updateAvail(){
				const size = pfSize.value;
				const stockForColor = (p.stock && p.stock[currentColor]) || {};
				const available = stockForColor[size] || 0;
				if(available > 0){ pfAvail.textContent = `متوفر: ${available}`; pfAvail.classList.remove('out'); }
				else { pfAvail.textContent = `غير متوفر حالياً`; pfAvail.classList.add('out'); }
			}
			pfSize.addEventListener('change', updateAvail);
			updateAvail();

			// add to cart (centralized)
			pfAdd.addEventListener('click', ()=>{
				const size = pfSize.value;
				const qty = Math.max(1, Number(pfQty.value)||1);
				// prefer centralized function
				if (typeof window.addToCart === 'function') {
					window.addToCart(p.id, { color: currentColor, size, quantity: qty });
				} else {
					// fallback (should be covered by shim)
					const cart = JSON.parse(localStorage.getItem('cartItems')||'[]');
					const exists = cart.find(i=>i.id===p.id && i.color===currentColor && i.size===size);
				if(exists) exists.quantity = (exists.quantity||1) + qty;
				else cart.push({ id: p.id, name: p.name, price: p.price, image: (p.images[currentColor]||Object.values(p.images)[0])[0], color: currentColor, size, quantity: qty });
				localStorage.setItem('cartItems', JSON.stringify(cart));
				try{ if(window.updateBadge) window.updateBadge(); }catch(e){}
				try{ if(window.showToast) window.showToast('تمت الإضافة إلى السلة'); else alert('تمت الإضافة إلى السلة'); }catch(e){}
				}
			});
			pfBuy.addEventListener('click', ()=> { pfAdd.click(); location.href = location.pathname + '#checkout'; });
		})();

// checkout handling inside same file (listens to hash #checkout)
(function(){
			function escapeHtml(s){ return String(s).replace(/[&<>"']/g,c=>(({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])); }
			function renderCheckoutArea(){
				// simple checkout area appended below main
				const hash = location.hash.replace('#','');
				if(hash !== 'checkout') return;
				// ensure wrapper
				let wrap = document.getElementById('inlineCheckoutWrap');
				if(!wrap){
					wrap = document.createElement('div');
					wrap.id = 'inlineCheckoutWrap';
					wrap.className = 'container checkout-wrap';
					wrap.style.padding = '1.25rem';
					document.body.appendChild(wrap);
				}
				const cart = JSON.parse(localStorage.getItem('cartItems')||'[]');
				if(!cart.length){
					wrap.innerHTML = '<p>سلة التسوق فارغة. <a href="#products">ابدأ بالتسوق</a></p>';
					return;
				}
				let total = cart.reduce((s,i)=>s + (i.price*(i.quantity||1)),0);
				wrap.innerHTML = `
					<section class="order-review">
						<h2>مراجعة الطلب</h2>
						<ul class="cart-items">${cart.map(item=>`<li class="cart-item"><img src="${escapeHtml(item.image)}" /><div><strong>${escapeHtml(item.name)}</strong><div>${escapeHtml(item.color)} • ${escapeHtml(item.size)}</div><div>${item.quantity} × $${item.price.toFixed(2)}</div></div></li>`).join('')}</ul>
						<div class="order-total"><strong>الإجمالي:</strong> $${total.toFixed(2)}</div>
					</section>

					<section class="checkout-form">
						<h2>تفاصيل الفاتورة</h2>
						<label>الاسم الكامل<input id="cfName" type="text" required></label>
						<label>البريد الإلكتروني<input id="cfEmail" type="email"></label>
						<label>العنوان<input id="cfAddress" type="text"></label>
						<button id="payBtn" class="btn-glass">محاكاة الدفع</button>
					</section>
					<div id="payResult"></div>
				`;
				document.getElementById('payBtn').addEventListener('click', ()=>{
					const btn = document.getElementById('payBtn');
					btn.disabled = true; btn.textContent = 'جارٍ الدفع...';
					setTimeout(()=> {
						localStorage.removeItem('cartItems');
						document.getElementById('payResult').innerHTML = '<div class="success">تمت عملية الشراء بنجاح! شكراً لطلبك.</div><p><a href="#products">العودة للمتجر</a></p>';
						btn.style.display='none';
						// update badge if function exists
						try{ if(window.updateBadge) window.updateBadge(); }catch(e){}
					}, 1300);
				});
			}
			window.addEventListener('hashchange', renderCheckoutArea, false);
			// initial if already #checkout
			document.addEventListener('DOMContentLoaded', renderCheckoutArea);
		})();

/* filepath: c:\Users\lab\OneDrive\Desktop\اسكربكوا بالعربي\scrubio-eg-complete.html (追加 JS) */
(function(){
	// Lazy-load <model-viewer> when user hovers the model container
	const modelContainer = document.getElementById('modelContainer');
	const placeholder = document.getElementById('modelPlaceholder');
	const modelControls = document.getElementById('modelControls');
	let modelLoaded = false;
	let spinning = true;
	let modelViewerEl = null;

	function loadModelViewer() {
		if (modelLoaded) return;
		modelLoaded = true;
		// load model-viewer script
		const s = document.createElement('script');
		s.src = 'https://unpkg.com/@google/model-viewer/dist/model-viewer.min.js';
		s.onload = () => {
			// insert model-viewer element (replace placeholder)
			// NOTE: replace src with your real .glb scrub model when available
			const mv = document.createElement('model-viewer');
			mv.setAttribute('src', 'https://modelviewer.dev/shared-assets/models/Astronaut.glb');
			mv.setAttribute('camera-controls', '');
			mv.setAttribute('interaction-prompt', 'auto');
			mv.setAttribute('ar', '');
			mv.className = 'model-viewer-el';
			mv.style.width = '100%';
			mv.style.height = '100%';
			// start with auto-rotate
			mv.setAttribute('auto-rotate', '');
			mv.setAttribute('auto-rotate-delay', '1000');
			modelContainer.innerHTML = '';
			modelContainer.appendChild(mv);
			modelViewerEl = mv;
			// show controls
			if (modelControls) { modelControls.style.display = 'flex'; modelControls.setAttribute('aria-hidden','false'); }
		};
		document.body.appendChild(s);
	}

	// hover / focus triggers
	if (modelContainer) {
		modelContainer.addEventListener('mouseenter', () => {
			placeholder && (placeholder.textContent = 'جارٍ تحميل المعاينة ثلاثية الأبعاد…');
			loadModelViewer();
		});
		modelContainer.addEventListener('focus', () => loadModelViewer());
		// on mobile tap, also trigger
		modelContainer.addEventListener('click', () => loadModelViewer());
	}

	// toggle spin control
	const toggleBtn = document.getElementById('modelToggleSpin');
	if (toggleBtn) {
		toggleBtn.addEventListener('click', (e) => {
			if (!modelViewerEl) return;
			spinning = !spinning;
			if (spinning) modelViewerEl.setAttribute('auto-rotate','');
			else modelViewerEl.removeAttribute('auto-rotate');
			toggleBtn.textContent = spinning ? 'إيقاف الدوران' : 'تشغيل الدوران';
		});
	}

	// benefit hover: add small reveal effect with aria-live tooltip (for credibility)
	document.querySelectorAll('.benefit').forEach(b => {
		b.addEventListener('mouseenter', () => b.classList.add('is-hover'));
		b.addEventListener('mouseleave', () => b.classList.remove('is-hover'));
		b.addEventListener('focusin', () => b.classList.add('is-hover'));
		b.addEventListener('focusout', () => b.classList.remove('is-hover'));
	});
})();