/* ====================================
   Filters System - Scrubio.eg
   نظام الفلترة المتقدم
   ==================================== */

class FiltersManager {
    constructor() {
        this.filters = {
            category: '',
            color: '',
            size: '',
            priceMin: null,
            priceMax: null,
            sort: 'featured',
            search: ''
        };
        this.init();
    }
    
    init() {
        this.loadFiltersFromStorage();
        this.bindEvents();
        this.renderColorSwatches();
        this.setupPriceSlider();
    }
    
    bindEvents() {
        // Use event delegation for all filter interactions
        Utils.on(document, 'click', (e) => {
            // Category filters
            if (e.target.closest('.category-card')) {
                const card = e.target.closest('.category-card');
                this.handleCategoryClick(card);
            }
            
            // Size filters
            if (e.target.closest('.size-btn')) {
                const btn = e.target.closest('.size-btn');
                this.handleSizeClick(btn);
            }
            
            // Color filters
            if (e.target.closest('.color-swatch')) {
                const swatch = e.target.closest('.color-swatch');
                this.handleColorClick(swatch);
            }
            
            // Clear filters
            if (e.target.closest('#clearFilters')) {
                this.clearAllFilters();
            }
        });
        
        // Sort select
        Utils.on(document, 'change', (e) => {
            if (e.target.id === 'sortSelect') {
                this.setSort(e.target.value);
            }
        });
        
        // Price sliders
        Utils.on(document, 'input', (e) => {
            if (e.target.id === 'priceMinSlider' || e.target.id === 'priceMaxSlider') {
                this.updatePriceRange();
            }
        });
    }
    
    renderColorSwatches() {
        const container = Utils.$('#colorFilterSwatches');
        if (!container) return;
        
        // Add "All Colors" option
        const allColorsSwatch = Utils.createElement('div', 'color-swatch all-colors', 'كل');
        allColorsSwatch.dataset.color = '';
        container.appendChild(allColorsSwatch);
        
        // Add color swatches
        CONFIG.AVAILABLE_COLORS.forEach(color => {
            const swatch = Utils.createElement('div', 'color-swatch');
            swatch.style.backgroundColor = color.hex;
            swatch.dataset.color = color.name;
            swatch.title = color.name;
            container.appendChild(swatch);
        });
    }
    
    setupPriceSlider() {
        const minSlider = Utils.$('#priceMinSlider');
        const maxSlider = Utils.$('#priceMaxSlider');
        const range = Utils.$('#priceSliderRange');
        const minVal = Utils.$('#priceMinVal');
        const maxVal = Utils.$('#priceMaxVal');
        
        if (!minSlider || !maxSlider || !range) return;
        
        // Set initial values
        minSlider.min = CONFIG.PRICE_RANGE.MIN;
        minSlider.max = CONFIG.PRICE_RANGE.MAX;
        minSlider.value = CONFIG.PRICE_RANGE.MIN;
        
        maxSlider.min = CONFIG.PRICE_RANGE.MIN;
        maxSlider.max = CONFIG.PRICE_RANGE.MAX;
        maxSlider.value = CONFIG.PRICE_RANGE.MAX;
        
        // Update display values
        this.updatePriceDisplay();
    }
    
    handleCategoryClick(card) {
        // Remove active class from all cards
        document.querySelectorAll('.category-card').forEach(c => {
            c.classList.remove('active');
        });
        
        // Add active class to clicked card
        card.classList.add('active');
        
        // Set category filter
        const category = card.dataset.category;
        this.setCategory(category);
    }
    
    handleSizeClick(btn) {
        const size = btn.dataset.size;
        
        if (btn.classList.contains('active')) {
            btn.classList.remove('active');
            this.setSize('');
        } else {
            // Remove active from all size buttons
            document.querySelectorAll('.size-btn').forEach(b => {
                b.classList.remove('active');
            });
            
            // Add active to clicked button
            btn.classList.add('active');
            this.setSize(size);
        }
    }
    
    handleColorClick(swatch) {
        const color = swatch.dataset.color;
        
        // Remove active from all swatches
        document.querySelectorAll('.color-swatch').forEach(s => {
            s.classList.remove('active');
        });
        
        // Add active to clicked swatch
        swatch.classList.add('active');
        
        this.setColor(color);
    }
    
    setCategory(category) {
        this.filters.category = category;
        this.applyFilters();
        this.saveFiltersToStorage();
    }
    
    setColor(color) {
        this.filters.color = color;
        this.applyFilters();
        this.saveFiltersToStorage();
    }
    
    setSize(size) {
        this.filters.size = size;
        this.applyFilters();
        this.saveFiltersToStorage();
    }
    
    setSort(sort) {
        this.filters.sort = sort;
        this.applyFilters();
        this.saveFiltersToStorage();
    }
    
    setSearch(search) {
        this.filters.search = search;
        this.applyFilters();
    }
    
    setPriceRange(min, max) {
        this.filters.priceMin = min;
        this.filters.priceMax = max;
        this.applyFilters();
        this.saveFiltersToStorage();
    }
    
    updatePriceRange() {
        const minSlider = Utils.$('#priceMinSlider');
        const maxSlider = Utils.$('#priceMaxSlider');
        
        if (!minSlider || !maxSlider) return;
        
        const minVal = parseInt(minSlider.value);
        const maxVal = parseInt(maxSlider.value);
        
        // Ensure min is not greater than max
        if (minVal >= maxVal) {
            minSlider.value = maxVal - CONFIG.PRICE_RANGE.STEP;
        }
        
        this.updatePriceDisplay();
        this.setPriceRange(parseInt(minSlider.value), parseInt(maxSlider.value));
    }
    
    updatePriceDisplay() {
        const minSlider = Utils.$('#priceMinSlider');
        const maxSlider = Utils.$('#priceMaxSlider');
        const minVal = Utils.$('#priceMinVal');
        const maxVal = Utils.$('#priceMaxVal');
        const range = Utils.$('#priceSliderRange');
        
        if (!minSlider || !maxSlider || !minVal || !maxVal || !range) return;
        
        const min = parseInt(minSlider.value);
        const max = parseInt(maxSlider.value);
        
        minVal.textContent = Utils.formatPrice(min);
        maxVal.textContent = Utils.formatPrice(max);
        
        // Update range visual
        const minPercent = ((min - CONFIG.PRICE_RANGE.MIN) / (CONFIG.PRICE_RANGE.MAX - CONFIG.PRICE_RANGE.MIN)) * 100;
        const maxPercent = ((max - CONFIG.PRICE_RANGE.MIN) / (CONFIG.PRICE_RANGE.MAX - CONFIG.PRICE_RANGE.MIN)) * 100;
        
        range.style.left = minPercent + '%';
        range.style.width = (maxPercent - minPercent) + '%';
    }
    
    clearAllFilters() {
        // Reset filter object
        this.filters = {
            category: '',
            color: '',
            size: '',
            priceMin: null,
            priceMax: null,
            sort: 'featured',
            search: ''
        };
        
        // Reset UI elements
        document.querySelectorAll('.category-card.active').forEach(card => {
            card.classList.remove('active');
        });
        
        document.querySelectorAll('.size-btn.active').forEach(btn => {
            btn.classList.remove('active');
        });
        
        document.querySelectorAll('.color-swatch.active').forEach(swatch => {
            swatch.classList.remove('active');
        });
        
        // Reset price sliders
        const minSlider = Utils.$('#priceMinSlider');
        const maxSlider = Utils.$('#priceMaxSlider');
        if (minSlider && maxSlider) {
            minSlider.value = CONFIG.PRICE_RANGE.MIN;
            maxSlider.value = CONFIG.PRICE_RANGE.MAX;
            this.updatePriceDisplay();
        }
        
        // Reset sort select
        const sortSelect = Utils.$('#sortSelect');
        if (sortSelect) {
            sortSelect.value = 'featured';
        }
        
        this.applyFilters();
        this.saveFiltersToStorage();
        Utils.notify(CONFIG.SUCCESS.FILTERS_CLEARED, 'success');
    }
    
    applyFilters() {
        // Trigger products update
        if (window.productsManager) {
            window.productsManager.applyFilters(this.filters);
        }
        
        // Update URL
        this.updateUrl();
    }
    
    updateUrl() {
        const params = {};
        
        if (this.filters.category) params.category = this.filters.category;
        if (this.filters.color) params.color = this.filters.color;
        if (this.filters.size) params.size = this.filters.size;
        if (this.filters.priceMin) params.priceMin = this.filters.priceMin;
        if (this.filters.priceMax) params.priceMax = this.filters.priceMax;
        if (this.filters.sort !== 'featured') params.sort = this.filters.sort;
        if (this.filters.search) params.search = this.filters.search;
        
        Utils.updateUrlParams(params);
    }
    
    loadFiltersFromUrl() {
        const params = Utils.getUrlParams();
        
        if (params.category) this.setCategory(params.category);
        if (params.color) this.setColor(params.color);
        if (params.size) this.setSize(params.size);
        if (params.priceMin) this.filters.priceMin = parseInt(params.priceMin);
        if (params.priceMax) this.filters.priceMax = parseInt(params.priceMax);
        if (params.sort) this.setSort(params.sort);
        if (params.search) this.setSearch(params.search);
        
        this.updateUIFromFilters();
    }
    
    updateUIFromFilters() {
        // Update category
        if (this.filters.category) {
            const categoryCard = Utils.$(`[data-category="${this.filters.category}"]`);
            if (categoryCard) {
                categoryCard.classList.add('active');
            }
        }
        
        // Update color
        if (this.filters.color) {
            const colorSwatch = Utils.$(`[data-color="${this.filters.color}"]`);
            if (colorSwatch) {
                colorSwatch.classList.add('active');
            }
        }
        
        // Update size
        if (this.filters.size) {
            const sizeBtn = Utils.$(`[data-size="${this.filters.size}"]`);
            if (sizeBtn) {
                sizeBtn.classList.add('active');
            }
        }
        
        // Update price sliders
        if (this.filters.priceMin !== null && this.filters.priceMax !== null) {
            const minSlider = Utils.$('#priceMinSlider');
            const maxSlider = Utils.$('#priceMaxSlider');
            if (minSlider && maxSlider) {
                minSlider.value = this.filters.priceMin;
                maxSlider.value = this.filters.priceMax;
                this.updatePriceDisplay();
            }
        }
        
        // Update sort
        const sortSelect = Utils.$('#sortSelect');
        if (sortSelect && this.filters.sort) {
            sortSelect.value = this.filters.sort;
        }
    }
    
    saveFiltersToStorage() {
        Utils.storage.set(CONFIG.STORAGE_KEYS.FILTERS, this.filters);
    }
    
    loadFiltersFromStorage() {
        const savedFilters = Utils.storage.get(CONFIG.STORAGE_KEYS.FILTERS, {});
        this.filters = { ...this.filters, ...savedFilters };
    }
    
    // Public API methods
    getFilters() {
        return { ...this.filters };
    }
    
    getActiveFiltersCount() {
        let count = 0;
        if (this.filters.category) count++;
        if (this.filters.color) count++;
        if (this.filters.size) count++;
        if (this.filters.priceMin !== null || this.filters.priceMax !== null) count++;
        if (this.filters.sort !== 'featured') count++;
        return count;
    }
}

// Initialize filters manager
let filtersManager;

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FiltersManager;
}
