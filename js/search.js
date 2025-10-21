/* ====================================
   Search System - Scrubio.eg
   نظام البحث الذكي
   ==================================== */

class SearchManager {
    constructor() {
        this.searchInput = Utils.$('#headerSearch') || Utils.$('#searchInput');
        this.suggestionsContainer = null;
        this.searchTimeout = null;
        this.recentSearches = Utils.storage.get(CONFIG.STORAGE_KEYS.RECENT_SEARCHES, []);
        this.init();
    }
    
    init() {
        if (!this.searchInput) return;
        
        this.createSuggestionsContainer();
        this.bindEvents();
    }
    
    createSuggestionsContainer() {
        this.suggestionsContainer = Utils.createElement('div', 'search-suggestions');
        this.suggestionsContainer.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.15);
            z-index: ${CONFIG.Z_INDEX.DROPDOWN};
            max-height: 300px;
            overflow-y: auto;
            display: none;
            border: 1px solid var(--neutral-200);
            margin-top: 8px;
        `;
        
        const searchContainer = this.searchInput.closest('.search-container') || this.searchInput.parentElement;
        searchContainer.style.position = 'relative';
        searchContainer.appendChild(this.suggestionsContainer);
    }
    
    bindEvents() {
        // Search input events
        Utils.on(this.searchInput, 'input', Utils.debounce((e) => {
            this.handleSearch(e.target.value);
        }, CONFIG.SEARCH_DEBOUNCE_DELAY));
        
        Utils.on(this.searchInput, 'focus', () => {
            if (this.searchInput.value) {
                this.showSuggestions();
            }
        });
        
        Utils.on(this.searchInput, 'keydown', (e) => {
            this.handleKeyNavigation(e);
        });
        
        // Click outside to close suggestions
        Utils.on(document, 'click', (e) => {
            if (!e.target.closest('.search-container')) {
                this.hideSuggestions();
            }
        });
        
        // Search button click
        const searchBtn = this.searchInput.parentElement.querySelector('.search-btn');
        if (searchBtn) {
            Utils.on(searchBtn, 'click', () => {
                this.performSearch(this.searchInput.value);
            });
        }
    }
    
    handleSearch(query) {
        if (query.length < CONFIG.MIN_SEARCH_LENGTH) {
            this.hideSuggestions();
            return;
        }
        
        const suggestions = this.getSuggestions(query);
        this.renderSuggestions(suggestions);
        this.showSuggestions();
    }
    
    getSuggestions(query) {
        const suggestions = [];
        const queryLower = query.toLowerCase();
        
        // Search in products
        Object.values(PRODUCTS_DATA).forEach(product => {
            if (product.name.toLowerCase().includes(queryLower)) {
                suggestions.push({
                    type: 'product',
                    title: product.name,
                    subtitle: Utils.formatPrice(product.price),
                    image: Object.values(product.images)[0][0],
                    action: () => this.openProduct(product.id)
                });
            }
            
            // Search in product features
            if (product.features.some(feature => feature.toLowerCase().includes(queryLower))) {
                suggestions.push({
                    type: 'feature',
                    title: `ميزة: ${product.features.find(f => f.toLowerCase().includes(queryLower))}`,
                    subtitle: `في ${product.name}`,
                    icon: '✨',
                    action: () => this.openProduct(product.id)
                });
            }
        });
        
        // Search in categories
        CONFIG.MEDICAL_CATEGORIES.forEach(category => {
            if (category.name.toLowerCase().includes(queryLower)) {
                suggestions.push({
                    type: 'category',
                    title: category.name,
                    subtitle: 'تصنيف طبي',
                    icon: category.icon,
                    action: () => this.filterByCategory(category.id)
                });
            }
        });
        
        // Search in colors
        CONFIG.AVAILABLE_COLORS.forEach(color => {
            if (color.name.toLowerCase().includes(queryLower)) {
                suggestions.push({
                    type: 'color',
                    title: `اللون: ${color.name}`,
                    subtitle: 'فلترة حسب اللون',
                    icon: '🎨',
                    action: () => this.filterByColor(color.name)
                });
            }
        });
        
        // Add recent searches if no results
        if (suggestions.length === 0 && this.recentSearches.length > 0) {
            suggestions.push({
                type: 'recent',
                title: 'البحث السابق',
                subtitle: 'انقر لإعادة البحث',
                icon: '🕒',
                action: () => {
                    this.searchInput.value = this.recentSearches[0];
                    this.performSearch(this.recentSearches[0]);
                }
            });
        }
        
        return suggestions.slice(0, CONFIG.MAX_SUGGESTIONS);
    }
    
    renderSuggestions(suggestions) {
        if (suggestions.length === 0) {
            this.suggestionsContainer.innerHTML = `
                <div class="no-suggestions">
                    <div class="no-suggestions-icon">🔍</div>
                    <p>لا توجد نتائج لـ "${Utils.escapeHtml(this.searchInput.value)}"</p>
                    <small>جرب البحث بكلمات مختلفة</small>
                </div>
            `;
            return;
        }
        
        this.suggestionsContainer.innerHTML = suggestions.map(suggestion => `
            <div class="suggestion-item" data-type="${suggestion.type}">
                ${suggestion.image ? `
                    <img src="${Utils.escapeHtml(suggestion.image)}" alt="${Utils.escapeHtml(suggestion.title)}" class="suggestion-image">
                ` : ''}
                ${suggestion.icon ? `
                    <div class="suggestion-icon">${suggestion.icon}</div>
                ` : ''}
                <div class="suggestion-content">
                    <div class="suggestion-title">${Utils.escapeHtml(suggestion.title)}</div>
                    <div class="suggestion-subtitle">${Utils.escapeHtml(suggestion.subtitle)}</div>
                </div>
                <div class="suggestion-action">
                    <i class="fas fa-arrow-left"></i>
                </div>
            </div>
        `).join('');
        
        // Bind click events
        this.suggestionsContainer.querySelectorAll('.suggestion-item').forEach((item, index) => {
            Utils.on(item, 'click', () => {
                suggestions[index].action();
                this.hideSuggestions();
                this.searchInput.value = '';
            });
        });
    }
    
    showSuggestions() {
        if (this.suggestionsContainer) {
            this.suggestionsContainer.style.display = 'block';
        }
    }
    
    hideSuggestions() {
        if (this.suggestionsContainer) {
            this.suggestionsContainer.style.display = 'none';
        }
    }
    
    handleKeyNavigation(e) {
        const suggestions = this.suggestionsContainer.querySelectorAll('.suggestion-item');
        const activeSuggestion = this.suggestionsContainer.querySelector('.suggestion-item.active');
        let activeIndex = -1;
        
        if (activeSuggestion) {
            activeIndex = Array.from(suggestions).indexOf(activeSuggestion);
        }
        
        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                activeIndex = Math.min(activeIndex + 1, suggestions.length - 1);
                this.setActiveSuggestion(suggestions, activeIndex);
                break;
                
            case 'ArrowUp':
                e.preventDefault();
                activeIndex = Math.max(activeIndex - 1, -1);
                this.setActiveSuggestion(suggestions, activeIndex);
                break;
                
            case 'Enter':
                e.preventDefault();
                if (activeSuggestion) {
                    activeSuggestion.click();
                } else {
                    this.performSearch(this.searchInput.value);
                }
                break;
                
            case 'Escape':
                this.hideSuggestions();
                this.searchInput.blur();
                break;
        }
    }
    
    setActiveSuggestion(suggestions, index) {
        suggestions.forEach(suggestion => suggestion.classList.remove('active'));
        if (index >= 0 && index < suggestions.length) {
            suggestions[index].classList.add('active');
        }
    }
    
    performSearch(query) {
        if (!query.trim()) return;
        
        // Show loading state
        this.showSearchLoading();
        
        // Add to recent searches
        this.addToRecentSearches(query);
        
        // Update URL
        Utils.updateUrlParams({ search: query });
        
        // Trigger search in products manager
        if (window.productsManager) {
            window.productsManager.search(query);
        }
        
        // Announce to screen reader
        Utils.announceToScreenReader(`البحث عن: ${query}`);
        
        // Hide suggestions
        this.hideSuggestions();
        
        // Scroll to products section
        setTimeout(() => {
            const productsSection = Utils.$('#products');
            if (productsSection) {
                Utils.scrollTo(productsSection, 100);
            }
        }, 300);
    }
    
    showSearchLoading() {
        const searchBtn = this.searchInput.parentElement.querySelector('.search-btn');
        if (searchBtn) {
            const originalIcon = searchBtn.innerHTML;
            searchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
            
            setTimeout(() => {
                searchBtn.innerHTML = originalIcon;
            }, 1000);
        }
    }
    
    addToRecentSearches(query) {
        // Remove if already exists
        this.recentSearches = this.recentSearches.filter(search => search !== query);
        
        // Add to beginning
        this.recentSearches.unshift(query);
        
        // Keep only last 5 searches
        this.recentSearches = this.recentSearches.slice(0, 5);
        
        // Save to storage
        Utils.storage.set(CONFIG.STORAGE_KEYS.RECENT_SEARCHES, this.recentSearches);
    }
    
    openProduct(productId) {
        if (window.productModal) {
            window.productModal.open(productId);
        }
    }
    
    filterByCategory(categoryId) {
        if (window.filtersManager) {
            window.filtersManager.setCategory(categoryId);
        }
    }
    
    filterByColor(colorName) {
        if (window.filtersManager) {
            window.filtersManager.setColor(colorName);
        }
    }
    
    clearSearch() {
        this.searchInput.value = '';
        this.hideSuggestions();
        Utils.updateUrlParams({ search: '' });
        
        if (window.productsManager) {
            window.productsManager.clearSearch();
        }
    }
    
    // Public API methods
    getRecentSearches() {
        return [...this.recentSearches];
    }
    
    clearRecentSearches() {
        this.recentSearches = [];
        Utils.storage.set(CONFIG.STORAGE_KEYS.RECENT_SEARCHES, []);
    }
}

// Initialize search manager
let searchManager;

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SearchManager;
}
