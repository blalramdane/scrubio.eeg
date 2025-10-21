/* ====================================
   Scroll Animations - Scrubio.eg
   تأثيرات التمرير المتطورة
   ==================================== */

class ScrollAnimations {
    constructor() {
        this.animatedElements = new Set();
        this.observer = null;
        this.init();
    }
    
    init() {
        this.createIntersectionObserver();
        this.observeElements();
        this.bindScrollEvents();
    }
    
    createIntersectionObserver() {
        const options = {
            root: null,
            rootMargin: '0px 0px -100px 0px',
            threshold: 0.1
        };
        
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateElement(entry.target);
                }
            });
        }, options);
    }
    
    observeElements() {
        // Elements to animate
        const selectors = [
            '.hero-content',
            '.hero-visual',
            '.section-title',
            '.section-subtitle',
            '.category-card',
            '.product-card',
            '.review-card',
            '.feature-item',
            '.stat-item',
            '.hero-badge',
            '.hero-features',
            '.hero-cta',
            '.hero-stats',
            '.best-sellers-grid',
            '.categories-grid',
            '.products-grid',
            '.reviews-grid',
            '.footer-content'
        ];
        
        selectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(element => {
                this.prepareElement(element);
                this.observer.observe(element);
            });
        });
    }
    
    prepareElement(element) {
        // Add initial animation classes
        element.classList.add('scroll-animate');
        
        // Determine animation type based on element
        let animationType = 'fadeInUp';
        
        if (element.classList.contains('hero-content')) {
            animationType = 'fadeInLeft';
        } else if (element.classList.contains('hero-visual')) {
            animationType = 'fadeInRight';
        } else if (element.classList.contains('category-card')) {
            animationType = 'scaleIn';
        } else if (element.classList.contains('product-card')) {
            animationType = 'slideInUp';
        } else if (element.classList.contains('review-card')) {
            animationType = 'fadeInUp';
        } else if (element.classList.contains('stat-item')) {
            animationType = 'countUp';
        }
        
        element.dataset.animationType = animationType;
        element.style.opacity = '0';
        element.style.transform = this.getInitialTransform(animationType);
        element.style.transition = 'all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    }
    
    getInitialTransform(animationType) {
        const transforms = {
            'fadeInUp': 'translateY(30px)',
            'fadeInLeft': 'translateX(-30px)',
            'fadeInRight': 'translateX(30px)',
            'scaleIn': 'scale(0.8)',
            'slideInUp': 'translateY(50px)',
            'countUp': 'translateY(20px)'
        };
        
        return transforms[animationType] || 'translateY(30px)';
    }
    
    animateElement(element) {
        if (this.animatedElements.has(element)) return;
        
        this.animatedElements.add(element);
        
        const animationType = element.dataset.animationType;
        const delay = this.calculateDelay(element);
        
        setTimeout(() => {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0) translateX(0) scale(1)';
            
            // Special animations
            if (animationType === 'countUp') {
                this.animateCountUp(element);
            }
            
            // Add stagger effect for multiple elements
            this.addStaggerEffect(element);
            
        }, delay);
    }
    
    calculateDelay(element) {
        // Calculate delay based on element position and type
        let delay = 0;
        
        if (element.classList.contains('hero-content')) {
            delay = 200;
        } else if (element.classList.contains('hero-visual')) {
            delay = 400;
        } else if (element.classList.contains('category-card')) {
            const index = Array.from(element.parentElement.children).indexOf(element);
            delay = index * 100;
        } else if (element.classList.contains('product-card')) {
            const index = Array.from(element.parentElement.children).indexOf(element);
            delay = index * 50;
        } else if (element.classList.contains('review-card')) {
            const index = Array.from(element.parentElement.children).indexOf(element);
            delay = index * 150;
        }
        
        return delay;
    }
    
    addStaggerEffect(element) {
        // Add subtle stagger effect for child elements
        const children = element.querySelectorAll('.feature-item, .stat-item, .hero-features > *');
        children.forEach((child, index) => {
            child.style.transitionDelay = `${index * 100}ms`;
        });
    }
    
    animateCountUp(element) {
        const numberElement = element.querySelector('.stat-number');
        if (!numberElement) return;
        
        const finalNumber = parseInt(numberElement.textContent.replace(/[^\d]/g, ''));
        const duration = 2000;
        const increment = finalNumber / (duration / 16);
        let current = 0;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= finalNumber) {
                current = finalNumber;
                clearInterval(timer);
            }
            
            // Format number with K, M suffixes
            let displayNumber = Math.floor(current);
            if (displayNumber >= 1000) {
                displayNumber = (displayNumber / 1000).toFixed(1) + 'K';
            }
            
            numberElement.textContent = displayNumber;
        }, 16);
    }
    
    bindScrollEvents() {
        // Parallax effect for hero section
        Utils.on(window, 'scroll', Utils.throttle(() => {
            this.handleParallax();
        }, 16));
        
        // Header scroll effect
        Utils.on(window, 'scroll', Utils.throttle(() => {
            this.handleHeaderScroll();
        }, 100));
    }
    
    handleParallax() {
        const scrollY = window.scrollY;
        const hero = Utils.$('.hero');
        
        if (hero && scrollY < window.innerHeight) {
            const parallaxElements = hero.querySelectorAll('.hero-pattern, .hero-gradient');
            parallaxElements.forEach(element => {
                const speed = element.classList.contains('hero-pattern') ? 0.5 : 0.3;
                element.style.transform = `translateY(${scrollY * speed}px)`;
            });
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
    
    // Re-observe elements when new content is added
    refresh() {
        this.observeElements();
    }
    
    // Destroy observer
    destroy() {
        if (this.observer) {
            this.observer.disconnect();
        }
    }
}

// Initialize scroll animations
let scrollAnimations;

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ScrollAnimations;
}
