/* ====================================
   Products Management - Scrubio.eg
   إدارة المنتجات والعرض
   ==================================== */

class ProductsManager {
    constructor() {
        this.currentPage = 1;
        this.totalPages = 1;
        this.filteredProducts = [];
        this.currentFilters = {};
        this.init();
    }
    
    init() {
        this.loadProducts();
        this.bindEvents();
        this.renderBestSellers();
    }
    
    bindEvents() {
        // Use event delegation for all dynamic elements
        Utils.on(document, 'click', (e) => {
            // Pagination
            if (e.target.closest('.pagination-btn')) {
                const btn = e.target.closest('.pagination-btn');
                const page = parseInt(btn.dataset.page);
                if (page && page !== this.currentPage && !btn.disabled) {
                    this.goToPage(page);
                }
            }
            
            // Quick add to cart
            if (e.target.closest('.quick-add-btn')) {
                e.stopPropagation();
                const card = e.target.closest('.product-card');
                const productId = parseInt(card.dataset.productId);
                if (productId) {
                    this.addToCart(productId);
                }
            }
            
            // Quick view
            if (e.target.closest('.quick-view-btn')) {
                e.stopPropagation();
                const card = e.target.closest('.product-card');
                const productId = parseInt(card.dataset.productId);
                if (productId) {
                    this.openProduct(productId);
                }
            }
            
            // Product card click (but not on buttons)
            if (e.target.closest('.product-card') && 
                !e.target.closest('.quick-add-btn') && 
                !e.target.closest('.quick-view-btn') &&
                !e.target.closest('button')) {
                const card = e.target.closest('.product-card');
                const productId = parseInt(card.dataset.productId);
                if (productId) {
                    this.openProduct(productId);
                }
            }
        });
    }
    
    loadProducts() {
        this.allProducts = Object.values(PRODUCTS_DATA);
        this.filteredProducts = [...this.allProducts];
        this.renderProducts();
    }
    
    applyFilters(filters) {
        this.currentFilters = { ...filters };
        this.filteredProducts = this.filterProducts(this.allProducts, filters);
        this.currentPage = 1;
        this.renderProducts();
    }
    
    filterProducts(products, filters) {
        return products.filter(product => {
            // Category filter
            if (filters.category && product.category !== filters.category) {
                return false;
            }
            
            // Color filter
            if (filters.color && !product.colors.includes(filters.color)) {
                return false;
            }
            
            // Size filter
            if (filters.size && !product.sizes.includes(filters.size)) {
                return false;
            }
            
            // Price range filter
            if (filters.priceMin !== null && product.price < filters.priceMin) {
                return false;
            }
            
            if (filters.priceMax !== null && product.price > filters.priceMax) {
                return false;
            }
            
            // Search filter
            if (filters.search) {
                const searchLower = filters.search.toLowerCase();
                const matchesName = product.name.toLowerCase().includes(searchLower);
                const matchesFeatures = product.features.some(feature => 
                    feature.toLowerCase().includes(searchLower)
                );
                const matchesDescription = product.description.toLowerCase().includes(searchLower);
                
                if (!matchesName && !matchesFeatures && !matchesDescription) {
                    return false;
                }
            }
            
            return true;
        });
    }
    
    sortProducts(products, sortBy) {
        const sorted = [...products];
        
        switch (sortBy) {
            case 'price-asc':
                return sorted.sort((a, b) => a.price - b.price);
                
            case 'price-desc':
                return sorted.sort((a, b) => b.price - a.price);
                
            case 'rating-desc':
                return sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
                
            case 'newest':
                return sorted.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
                
            case 'bestseller':
                return sorted.sort((a, b) => (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0));
                
            case 'featured':
            default:
                return sorted.sort((a, b) => {
                    // Featured products first, then by rating
                    if (a.isBestSeller && !b.isBestSeller) return -1;
                    if (!a.isBestSeller && b.isBestSeller) return 1;
                    return (b.rating || 0) - (a.rating || 0);
                });
        }
    }
    
    renderProducts(page = 1) {
        const productsGrid = Utils.$('#productsGrid');
        const pagination = Utils.$('#pagination');
        
        if (!productsGrid) return;
        
        // Sort products
        const sortedProducts = this.sortProducts(this.filteredProducts, this.currentFilters.sort);
        
        // Calculate pagination
        const totalProducts = sortedProducts.length;
        this.totalPages = Math.ceil(totalProducts / CONFIG.PRODUCTS_PER_PAGE);
        this.currentPage = Math.min(page, this.totalPages);
        
        // Get products for current page
        const startIndex = (this.currentPage - 1) * CONFIG.PRODUCTS_PER_PAGE;
        const endIndex = startIndex + CONFIG.PRODUCTS_PER_PAGE;
        const pageProducts = sortedProducts.slice(startIndex, endIndex);
        
        // Render products
        if (pageProducts.length === 0) {
            productsGrid.innerHTML = this.renderNoProducts();
        } else {
            productsGrid.innerHTML = pageProducts.map(product => this.renderProductCard(product)).join('');
        }
        
        // Render pagination
        if (pagination) {
            this.renderPagination();
        }
        
        // Announce to screen reader
        Utils.announceToScreenReader(`عرض ${pageProducts.length} منتج من أصل ${totalProducts}`);
    }
    
    renderProductCard(product) {
        const isBestSeller = product.isBestSeller;
        const isNew = product.isNew;
        const hasDiscount = product.originalPrice && product.originalPrice > product.price;
        
        return `
            <div class="product-card ${isBestSeller ? 'best-seller-card' : ''}" data-product-id="${product.id}">
                <div class="product-image-container">
                    <img src="${Utils.escapeHtml(Object.values(product.images)[0][0])}" 
                         alt="${Utils.escapeHtml(product.name)}" 
                         class="product-image"
                         loading="lazy">
                    
                    ${isBestSeller ? '<div class="product-badge best-seller-badge">الأكثر مبيعاً</div>' : ''}
                    ${isNew ? '<div class="product-badge new-badge">جديد</div>' : ''}
                    ${hasDiscount ? `<div class="product-badge discount-badge">خصم ${Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%</div>` : ''}
                    
                    <div class="product-overlay">
                        <button class="quick-view-btn" title="عرض سريع">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="quick-add-btn" title="إضافة للسلة">
                            <i class="fas fa-shopping-cart"></i>
                        </button>
                    </div>
                </div>
                
                <div class="product-info">
                    <div class="product-rating">
                        ${this.renderStars(product.rating || 0)} 
                        <span>(${product.reviews || 0})</span>
                    </div>
                    
                    <h3 class="product-name">${Utils.escapeHtml(product.name)}</h3>
                    
                    <div class="product-price">
                        <span class="current-price">${Utils.formatPrice(product.price)}</span>
                        ${hasDiscount ? `<span class="original-price">${Utils.formatPrice(product.originalPrice)}</span>` : ''}
                    </div>
                    
                    <div class="product-features">
                        ${product.features.slice(0, 2).map(feature => 
                            `<span class="feature-tag">${Utils.escapeHtml(feature)}</span>`
                        ).join('')}
                    </div>
                    
                    <div class="product-colors">
                        ${product.colors.slice(0, 3).map(color => 
                            `<span class="color-dot" style="background-color: ${this.getColorHex(color)}" title="${color}"></span>`
                        ).join('')}
                        ${product.colors.length > 3 ? `<span class="more-colors">+${product.colors.length - 3}</span>` : ''}
                    </div>
                </div>
            </div>
        `;
    }
    
    renderNoProducts() {
        return `
            <div class="no-products">
                <div class="no-products-icon">🔍</div>
                <h3>لا توجد منتجات</h3>
                <p>لم نجد منتجات تطابق معايير البحث الخاصة بك</p>
                <button class="btn btn-primary" onclick="filtersManager.clearAllFilters()">
                    <i class="fas fa-refresh"></i>
                    <span>مسح الفلاتر</span>
                </button>
            </div>
        `;
    }
    
    renderPagination() {
        const pagination = Utils.$('#pagination');
        if (!pagination || this.totalPages <= 1) {
            pagination.innerHTML = '';
            return;
        }
        
        const pages = this.generatePaginationPages();
        
        pagination.innerHTML = `
            <button class="pagination-btn ${this.currentPage === 1 ? 'disabled' : ''}" 
                    ${this.currentPage === 1 ? 'disabled' : ''} 
                    data-page="${this.currentPage - 1}">
                <i class="fas fa-chevron-right"></i>
                <span>السابق</span>
            </button>
            
            ${pages.map(page => `
                <button class="pagination-btn ${page === this.currentPage ? 'active' : ''}" 
                        data-page="${page}">
                    ${page}
                </button>
            `).join('')}
            
            <button class="pagination-btn ${this.currentPage === this.totalPages ? 'disabled' : ''}" 
                    ${this.currentPage === this.totalPages ? 'disabled' : ''} 
                    data-page="${this.currentPage + 1}">
                <span>التالي</span>
                <i class="fas fa-chevron-left"></i>
            </button>
        `;
    }
    
    generatePaginationPages() {
        const pages = [];
        const maxVisible = CONFIG.MAX_PAGES_VISIBLE;
        const halfVisible = Math.floor(maxVisible / 2);
        
        let start = Math.max(1, this.currentPage - halfVisible);
        let end = Math.min(this.totalPages, start + maxVisible - 1);
        
        if (end - start + 1 < maxVisible) {
            start = Math.max(1, end - maxVisible + 1);
        }
        
        for (let i = start; i <= end; i++) {
            pages.push(i);
        }
        
        return pages;
    }
    
    goToPage(page) {
        if (page < 1 || page > this.totalPages) return;
        
        this.currentPage = page;
        this.renderProducts(page);
        
        // Scroll to products section
        const productsSection = Utils.$('#products');
        if (productsSection) {
            Utils.scrollTo(productsSection, 100);
        }
    }
    
    renderBestSellers() {
        const bestSellersGrid = Utils.$('#bestSellersGrid');
        if (!bestSellersGrid) return;
        
        const bestSellers = this.allProducts
            .filter(product => product.isBestSeller)
            .slice(0, 4);
        
        bestSellersGrid.innerHTML = bestSellers.map(product => this.renderProductCard(product)).join('');
    }
    
    openProduct(productId) {
        if (window.productModal) {
            window.productModal.open(productId);
        }
    }
    
    addToCart(productId) {
        if (window.cartManager) {
            window.cartManager.addItem(productId);
        }
    }
    
    search(query) {
        this.currentFilters.search = query;
        this.applyFilters(this.currentFilters);
    }
    
    clearSearch() {
        this.currentFilters.search = '';
        this.applyFilters(this.currentFilters);
    }
    
    renderStars(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        
        let stars = '';
        
        // Full stars
        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="fas fa-star"></i>';
        }
        
        // Half star
        if (hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        }
        
        // Empty stars
        for (let i = 0; i < emptyStars; i++) {
            stars += '<i class="far fa-star"></i>';
        }
        
        return stars;
    }
    
    getColorHex(colorName) {
        const color = CONFIG.AVAILABLE_COLORS.find(c => c.name === colorName);
        return color ? color.hex : '#000000';
    }
    
    // Public API methods
    getProducts() {
        return [...this.filteredProducts];
    }
    
    getProduct(productId) {
        return PRODUCTS_DATA[productId];
    }
    
    getCurrentPage() {
        return this.currentPage;
    }
    
    getTotalPages() {
        return this.totalPages;
    }
}

// Initialize products manager
let productsManager;

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ProductsManager;
}
