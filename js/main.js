/* ====================================
   Main Application - Scrubio.eg
   التطبيق الرئيسي
   ==================================== */

class ScrubioApp {
    constructor() {
        this.isInitialized = false;
        this.modules = {};
        this.init();
    }
    
    init() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.initializeApp();
            });
        } else {
            this.initializeApp();
        }
    }
    
    initializeApp() {
        if (this.isInitialized) return;
        
        try {
            // Initialize all modules
            this.initializeModules();
            
            // Setup global event listeners
            this.setupGlobalEvents();
            
            // Load initial data
            this.loadInitialData();
            
            // Setup performance monitoring
            this.setupPerformanceMonitoring();
            
            this.isInitialized = true;
            
            console.log('SCRUBIO.EG App initialized successfully');
            
        } catch (error) {
            Utils.handleError(error, 'App initialization');
        }
    }
    
    initializeModules() {
        // Initialize core modules
        this.modules.cartManager = new CartManager();
        this.modules.searchManager = new SearchManager();
        this.modules.filtersManager = new FiltersManager();
        this.modules.productsManager = new ProductsManager();
        this.modules.productModal = new ProductModal();
        this.modules.mobileManager = new MobileManager();
        this.modules.scrollAnimations = new ScrollAnimations();
        
        // Make modules globally available
        window.cartManager = this.modules.cartManager;
        window.searchManager = this.modules.searchManager;
        window.filtersManager = this.modules.filtersManager;
        window.productsManager = this.modules.productsManager;
        window.productModal = this.modules.productModal;
        window.mobileManager = this.modules.mobileManager;
        window.scrollAnimations = this.modules.scrollAnimations;
    }
    
    setupGlobalEvents() {
        // Header scroll effect
        Utils.on(window, 'scroll', Utils.throttle(() => {
            this.handleHeaderScroll();
        }, 100));
        
        // Smooth scrolling for anchor links
        Utils.on(document, 'click', (e) => {
            if (e.target.closest('a[href^="#"]')) {
                e.preventDefault();
                const link = e.target.closest('a[href^="#"]');
                const targetId = link.getAttribute('href').substring(1);
                const targetElement = Utils.$(`#${targetId}`);
                
                if (targetElement) {
                    Utils.scrollTo(targetElement, 80);
                }
            }
        });
        
        // Handle navigation link clicks
        Utils.on(document, 'click', (e) => {
            if (e.target.closest('.nav-link')) {
                const link = e.target.closest('.nav-link');
                this.handleNavigationClick(link);
            }
        });
        
        // Handle hero CTA buttons
        Utils.on(document, 'click', (e) => {
            if (e.target.closest('.hero-cta .btn')) {
                const btn = e.target.closest('.hero-cta .btn');
                this.handleHeroCTA(btn);
            }
        });
        
        // Handle category card clicks
        Utils.on(document, 'click', (e) => {
            if (e.target.closest('.category-card')) {
                const card = e.target.closest('.category-card');
                this.handleCategoryClick(card);
            }
        });
        
        // Handle best sellers CTA
        Utils.on(document, 'click', (e) => {
            if (e.target.closest('#bestSellers .btn')) {
                const btn = e.target.closest('#bestSellers .btn');
                this.handleBestSellersCTA(btn);
            }
        });
        
        // Handle reviews actions
        Utils.on(document, 'click', (e) => {
            if (e.target.closest('#loadMoreReviews')) {
                this.loadMoreReviews();
            }
        });
        
        // Handle window resize
        Utils.on(window, 'resize', Utils.debounce(() => {
            this.handleResize();
        }, 250));
        
        // Handle page visibility change
        Utils.on(document, 'visibilitychange', () => {
            this.handleVisibilityChange();
        });
        
        // Handle online/offline status
        Utils.on(window, 'online', () => {
            this.handleOnlineStatus(true);
        });
        
        Utils.on(window, 'offline', () => {
            this.handleOnlineStatus(false);
        });
    }
    
    loadInitialData() {
        // Load filters from URL
        if (this.modules.filtersManager) {
            this.modules.filtersManager.loadFiltersFromUrl();
        }
        
        // Load products
        if (this.modules.productsManager) {
            this.modules.productsManager.renderProducts(1);
        }
        
        // Load best sellers
        if (this.modules.productsManager) {
            this.modules.productsManager.renderBestSellers();
        }
        
        // Update cart badge
        if (this.modules.cartManager) {
            this.modules.cartManager.updateBadge();
        }
    }
    
    handleHeaderScroll() {
        const header = Utils.$('#header');
        if (!header) return;
        
        const scrollY = window.scrollY;
        
        if (scrollY > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }
    
    handleNavigationClick(link) {
        const href = link.getAttribute('href');
        
        // Update active state
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        
        // Handle navigation
        if (href && href.startsWith('#')) {
            const targetId = href.substring(1);
            const targetElement = Utils.$(`#${targetId}`);
            
            if (targetElement) {
                Utils.scrollTo(targetElement, 80);
            }
        }
    }
    
    handleHeroCTA(btn) {
        const category = btn.dataset.category;
        
        if (category) {
            // Filter by category
            if (this.modules.filtersManager) {
                this.modules.filtersManager.setCategory(category);
            }
            
            // Scroll to products
            const productsSection = Utils.$('#products');
            if (productsSection) {
                Utils.scrollTo(productsSection, 80);
            }
        } else {
            // Scroll to products
            const productsSection = Utils.$('#products');
            if (productsSection) {
                Utils.scrollTo(productsSection, 80);
            }
        }
    }
    
    handleCategoryClick(card) {
        const category = card.dataset.category;
        
        if (category && this.modules.filtersManager) {
            this.modules.filtersManager.setCategory(category);
            
            // Scroll to products
            const productsSection = Utils.$('#products');
            if (productsSection) {
                Utils.scrollTo(productsSection, 80);
            }
        }
    }
    
    handleBestSellersCTA(btn) {
        // Scroll to products
        const productsSection = Utils.$('#products');
        if (productsSection) {
            Utils.scrollTo(productsSection, 80);
        }
    }
    
    loadMoreReviews() {
        // Simulate loading more reviews
        Utils.notify('جاري تحميل المزيد من الآراء...', 'info');
        
        setTimeout(() => {
            Utils.notify('تم تحميل المزيد من الآراء', 'success');
        }, 1000);
    }
    
    handleResize() {
        // Update mobile features
        if (this.modules.mobileManager) {
            this.modules.mobileManager.handleResize();
        }
        
        // Update responsive layouts
        this.updateResponsiveLayouts();
    }
    
    updateResponsiveLayouts() {
        // Update grid layouts based on screen size
        const productsGrid = Utils.$('#productsGrid');
        if (productsGrid) {
            const width = window.innerWidth;
            
            if (width < CONFIG.BREAKPOINTS.SM) {
                productsGrid.style.gridTemplateColumns = '1fr';
            } else if (width < CONFIG.BREAKPOINTS.MD) {
                productsGrid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(200px, 1fr))';
            } else if (width < CONFIG.BREAKPOINTS.LG) {
                productsGrid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(250px, 1fr))';
            } else {
                productsGrid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(280px, 1fr))';
            }
        }
    }
    
    handleVisibilityChange() {
        if (document.hidden) {
            // Page is hidden, pause animations
            this.pauseAnimations();
        } else {
            // Page is visible, resume animations
            this.resumeAnimations();
        }
    }
    
    handleOnlineStatus(isOnline) {
        if (isOnline) {
            Utils.notify('تم استعادة الاتصال بالإنترنت', 'success');
        } else {
            Utils.notify('فقدان الاتصال بالإنترنت', 'warning');
        }
    }
    
    pauseAnimations() {
        document.documentElement.style.setProperty('--transition-fast', '0ms');
        document.documentElement.style.setProperty('--transition-normal', '0ms');
        document.documentElement.style.setProperty('--transition-slow', '0ms');
    }
    
    resumeAnimations() {
        document.documentElement.style.setProperty('--transition-fast', '150ms ease-in-out');
        document.documentElement.style.setProperty('--transition-normal', '300ms ease-in-out');
        document.documentElement.style.setProperty('--transition-slow', '500ms ease-in-out');
    }
    
    setupPerformanceMonitoring() {
        // Monitor performance metrics
        if ('performance' in window) {
            window.addEventListener('load', () => {
                setTimeout(() => {
                    this.logPerformanceMetrics();
                }, 1000);
            });
        }
    }
    
    logPerformanceMetrics() {
        if ('performance' in window) {
            const navigation = performance.getEntriesByType('navigation')[0];
            const paint = performance.getEntriesByType('paint');
            
            console.log('Performance Metrics:', {
                loadTime: navigation.loadEventEnd - navigation.loadEventStart,
                domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
                firstPaint: paint.find(p => p.name === 'first-paint')?.startTime,
                firstContentfulPaint: paint.find(p => p.name === 'first-contentful-paint')?.startTime
            });
        }
    }
    
    // Public API methods
    getModule(moduleName) {
        return this.modules[moduleName];
    }
    
    isInitialized() {
        return this.isInitialized;
    }
    
    // Error handling
    handleError(error, context = '') {
        console.error(`Error in ${context}:`, error);
        
        // Show user-friendly error message
        Utils.notify(CONFIG.ERRORS.GENERAL, 'error');
        
        // Report error (in production, you might want to send to error tracking service)
        if (CONFIG.FEATURES.ANALYTICS) {
            // this.reportError(error, context);
        }
    }
    
    // Utility methods
    refresh() {
        // Refresh the application
        this.loadInitialData();
    }
    
    reset() {
        // Reset the application to initial state
        if (this.modules.filtersManager) {
            this.modules.filtersManager.clearAllFilters();
        }
        
        if (this.modules.searchManager) {
            this.modules.searchManager.clearSearch();
        }
        
        this.loadInitialData();
    }
}

// Initialize the application
const app = new ScrubioApp();

// Make app globally available
window.scrubioApp = app;

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ScrubioApp;
}
