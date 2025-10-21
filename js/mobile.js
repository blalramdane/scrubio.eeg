/* ====================================
   Mobile Management - Scrubio.eg
   إدارة الواجهة المحمولة
   ==================================== */

class MobileManager {
    constructor() {
        this.mobileMenuBtn = Utils.$('#mobileMenuBtn');
        this.mobileSidebar = Utils.$('#mobileSidebar');
        this.mobileOverlay = Utils.$('#mobileOverlay');
        this.isMenuOpen = false;
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.setupResponsiveHandlers();
    }
    
    bindEvents() {
        // Mobile menu toggle
        if (this.mobileMenuBtn) {
            Utils.on(this.mobileMenuBtn, 'click', () => {
                this.toggleMobileMenu();
            });
        }
        
        // Close mobile menu
        if (this.mobileSidebar) {
            const closeBtn = Utils.$('#msClose');
            if (closeBtn) {
                Utils.on(closeBtn, 'click', () => {
                    this.closeMobileMenu();
                });
            }
        }
        
        // Overlay click
        if (this.mobileOverlay) {
            Utils.on(this.mobileOverlay, 'click', () => {
                this.closeMobileMenu();
            });
        }
        
        // Mobile nav links
        Utils.on(document, 'click', (e) => {
            if (e.target.closest('.mobile-nav-link')) {
                const link = e.target.closest('.mobile-nav-link');
                this.handleMobileNavClick(link);
            }
        });
        
        // Touch gestures
        this.setupTouchGestures();
        
        // Orientation change
        Utils.on(window, 'orientationchange', () => {
            setTimeout(() => {
                this.handleOrientationChange();
            }, 100);
        });
        
        // Resize handler
        Utils.on(window, 'resize', Utils.debounce(() => {
            this.handleResize();
        }, 250));
    }
    
    setupResponsiveHandlers() {
        // Check initial screen size
        this.handleResize();
    }
    
    toggleMobileMenu() {
        if (this.isMenuOpen) {
            this.closeMobileMenu();
        } else {
            this.openMobileMenu();
        }
    }
    
    openMobileMenu() {
        if (this.mobileSidebar && this.mobileOverlay) {
            this.mobileSidebar.classList.add('open');
            this.mobileOverlay.classList.add('open');
            document.body.style.overflow = 'hidden';
            this.isMenuOpen = true;
            
            // Animate hamburger
            this.animateHamburger(true);
            
            // Focus management
            const firstLink = this.mobileSidebar.querySelector('.mobile-nav-link');
            if (firstLink) {
                firstLink.focus();
            }
            
            Utils.announceToScreenReader('تم فتح القائمة المحمولة');
        }
    }
    
    closeMobileMenu() {
        if (this.mobileSidebar && this.mobileOverlay) {
            this.mobileSidebar.classList.remove('open');
            this.mobileOverlay.classList.remove('open');
            document.body.style.overflow = '';
            this.isMenuOpen = false;
            
            // Animate hamburger
            this.animateHamburger(false);
            
            // Return focus to menu button
            if (this.mobileMenuBtn) {
                this.mobileMenuBtn.focus();
            }
        }
    }
    
    animateHamburger(isOpen) {
        if (!this.mobileMenuBtn) return;
        
        const lines = this.mobileMenuBtn.querySelectorAll('.hamburger-line');
        
        if (isOpen) {
            // Transform to X
            lines[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
            lines[1].style.opacity = '0';
            lines[2].style.transform = 'rotate(-45deg) translate(7px, -6px)';
        } else {
            // Reset to hamburger
            lines[0].style.transform = '';
            lines[1].style.opacity = '';
            lines[2].style.transform = '';
        }
    }
    
    handleMobileNavClick(link) {
        const href = link.getAttribute('href');
        
        // Close mobile menu
        this.closeMobileMenu();
        
        // Handle navigation
        if (href && href.startsWith('#')) {
            const targetId = href.substring(1);
            const targetElement = Utils.$(`#${targetId}`);
            
            if (targetElement) {
                // Smooth scroll to target
                setTimeout(() => {
                    Utils.scrollTo(targetElement, 80);
                    
                    // Add visual feedback
                    targetElement.style.outline = '2px solid var(--brand-blue)';
                    targetElement.style.outlineOffset = '4px';
                    
                    setTimeout(() => {
                        targetElement.style.outline = '';
                        targetElement.style.outlineOffset = '';
                    }, 2000);
                }, 300);
            }
        }
        
        // Update active nav link
        document.querySelectorAll('.mobile-nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
    }
    
    setupTouchGestures() {
        let startY = 0;
        let startX = 0;
        let isScrolling = false;
        
        // Touch start
        Utils.on(document, 'touchstart', (e) => {
            startY = e.touches[0].clientY;
            startX = e.touches[0].clientX;
            isScrolling = false;
        });
        
        // Touch move
        Utils.on(document, 'touchmove', (e) => {
            if (!isScrolling) {
                const deltaY = Math.abs(e.touches[0].clientY - startY);
                const deltaX = Math.abs(e.touches[0].clientX - startX);
                
                if (deltaY > deltaX) {
                    isScrolling = true;
                }
            }
        });
        
        // Touch end
        Utils.on(document, 'touchend', (e) => {
            if (!isScrolling) {
                const deltaX = e.changedTouches[0].clientX - startX;
                
                // Swipe right to open menu (on mobile)
                if (deltaX > 50 && Utils.isMobile() && !this.isMenuOpen) {
                    this.openMobileMenu();
                }
                
                // Swipe left to close menu
                if (deltaX < -50 && this.isMenuOpen) {
                    this.closeMobileMenu();
                }
            }
        });
    }
    
    handleOrientationChange() {
        // Close mobile menu on orientation change
        if (this.isMenuOpen) {
            this.closeMobileMenu();
        }
        
        // Recalculate layouts
        this.handleResize();
    }
    
    handleResize() {
        const width = window.innerWidth;
        
        // Close mobile menu on desktop
        if (width >= CONFIG.BREAKPOINTS.MD && this.isMenuOpen) {
            this.closeMobileMenu();
        }
        
        // Update mobile-specific features
        this.updateMobileFeatures();
    }
    
    updateMobileFeatures() {
        // Update touch targets for mobile
        if (Utils.isMobile()) {
            this.optimizeTouchTargets();
        }
        
        // Update viewport height for mobile browsers
        this.updateViewportHeight();
    }
    
    optimizeTouchTargets() {
        // Ensure buttons are at least 44px for touch
        const touchTargets = document.querySelectorAll('button, .btn, .nav-link, .cart-icon');
        touchTargets.forEach(target => {
            const rect = target.getBoundingClientRect();
            if (rect.height < 44) {
                target.style.minHeight = '44px';
                target.style.minWidth = '44px';
            }
        });
    }
    
    updateViewportHeight() {
        // Fix viewport height issues on mobile browsers
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
    }
    
    // Mobile-specific utility methods
    isMobileDevice() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }
    
    isTouchDevice() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }
    
    // Performance optimizations for mobile
    optimizeForMobile() {
        // Reduce animations on low-end devices
        if (this.isLowEndDevice()) {
            document.documentElement.style.setProperty('--transition-fast', '0ms');
            document.documentElement.style.setProperty('--transition-normal', '0ms');
            document.documentElement.style.setProperty('--transition-slow', '0ms');
        }
        
        // Optimize images for mobile
        this.optimizeImages();
    }
    
    isLowEndDevice() {
        // Simple heuristic to detect low-end devices
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        const memory = navigator.deviceMemory;
        
        return (
            (connection && connection.effectiveType === 'slow-2g') ||
            (memory && memory <= 2) ||
            window.innerWidth < 400
        );
    }
    
    optimizeImages() {
        // Lazy load images on mobile
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                            img.removeAttribute('data-src');
                            observer.unobserve(img);
                        }
                    }
                });
            });
            
            const lazyImages = document.querySelectorAll('img[data-src]');
            lazyImages.forEach(img => imageObserver.observe(img));
        }
    }
    
    // Public API methods
    isMenuOpen() {
        return this.isMenuOpen;
    }
    
    getMobileInfo() {
        return {
            isMobile: Utils.isMobile(),
            isMobileDevice: this.isMobileDevice(),
            isTouchDevice: this.isTouchDevice(),
            isLowEnd: this.isLowEndDevice(),
            screenWidth: window.innerWidth,
            screenHeight: window.innerHeight
        };
    }
}

// Initialize mobile manager
let mobileManager;

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MobileManager;
}
