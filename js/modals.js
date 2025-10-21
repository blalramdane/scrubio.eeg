/* ====================================
   Modals System - Scrubio.eg
   نظام النوافذ المنبثقة
   ==================================== */

class ProductModal {
    constructor() {
        this.modal = Utils.$('#productModal');
        this.isOpen = false;
        this.currentProduct = null;
        this.init();
    }
    
    init() {
        this.bindEvents();
    }
    
    bindEvents() {
        // Use event delegation for all modal interactions
        Utils.on(document, 'click', (e) => {
            // Close modal
            if (e.target.closest('#closeProductModal')) {
                this.close();
            }
            
            // Overlay click
            if (e.target.closest('.modal-overlay') && e.target.classList.contains('modal-overlay')) {
                this.close();
            }
            
            // Add to cart
            if (e.target.closest('#modalAddToCart')) {
                this.addToCart();
            }
            
            // Buy now
            if (e.target.closest('#buyNowBtn')) {
                this.buyNow();
            }
            
            // Color swatches
            if (e.target.closest('.modal-color-swatch')) {
                const swatch = e.target.closest('.modal-color-swatch');
                this.selectColor(swatch.dataset.color);
            }
            
            // Size selection
            if (e.target.closest('.modal-size-btn')) {
                const btn = e.target.closest('.modal-size-btn');
                this.selectSize(btn.dataset.size);
            }
            
            // Quantity controls
            if (e.target.closest('.modal-quantity-btn')) {
                const btn = e.target.closest('.modal-quantity-btn');
                const action = btn.dataset.action;
                this.updateQuantity(action);
            }
            
            // Image gallery
            if (e.target.closest('.modal-thumbnail')) {
                const thumbnail = e.target.closest('.modal-thumbnail');
                this.selectImage(thumbnail.dataset.index);
            }
        });
        
        // Escape key
        Utils.on(document, 'keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }
        });
    }
    
    open(productId) {
        const product = PRODUCTS_DATA[productId];
        if (!product) {
            Utils.notify('المنتج غير موجود', 'error');
            return;
        }
        
        this.currentProduct = product;
        this.renderProduct();
        this.show();
    }
    
    close() {
        this.hide();
        this.currentProduct = null;
    }
    
    show() {
        if (this.modal) {
            this.modal.hidden = false;
            document.body.style.overflow = 'hidden';
            this.isOpen = true;
            
            // Focus management
            const firstFocusable = this.modal.querySelector('button, input, select');
            if (firstFocusable) {
                firstFocusable.focus();
            }
            
            Utils.announceToScreenReader('تم فتح نافذة تفاصيل المنتج');
        }
    }
    
    hide() {
        if (this.modal) {
            this.modal.hidden = true;
            document.body.style.overflow = '';
            this.isOpen = false;
        }
    }
    
    renderProduct() {
        if (!this.currentProduct) return;
        
        const product = this.currentProduct;
        const modalContent = Utils.$('.product-modal-content');
        if (!modalContent) return;
        
        // Set title
        const title = Utils.$('#productTitle');
        if (title) {
            title.textContent = product.name;
        }
        
        // Render content
        modalContent.innerHTML = `
            <div class="modal-product-gallery">
                <div class="modal-main-image">
                    <img id="modalMainImage" src="${Utils.escapeHtml(Object.values(product.images)[0][0])}" 
                         alt="${Utils.escapeHtml(product.name)}">
                </div>
                <div class="modal-thumbnails">
                    ${this.renderThumbnails(product)}
                </div>
            </div>
            
            <div class="modal-product-details">
                <div class="modal-product-header">
                    <div class="modal-product-rating">
                        ${this.renderStars(product.rating || 0)} 
                        <span>(${product.reviews || 0} تقييم)</span>
                    </div>
                    <div class="modal-product-price">
                        <span class="modal-current-price">${Utils.formatPrice(product.price)}</span>
                        ${product.originalPrice && product.originalPrice > product.price ? 
                            `<span class="modal-original-price">${Utils.formatPrice(product.originalPrice)}</span>` : ''}
                    </div>
                </div>
                
                <div class="modal-product-description">
                    <p>${Utils.escapeHtml(product.description)}</p>
                </div>
                
                <div class="modal-product-features">
                    <h4>المميزات الرئيسية:</h4>
                    <ul>
                        ${product.features.map(feature => `<li>${Utils.escapeHtml(feature)}</li>`).join('')}
                    </ul>
                </div>
                
                <div class="modal-product-options">
                    <div class="modal-color-selection">
                        <h4>اختر اللون:</h4>
                        <div class="modal-color-swatches">
                            ${product.colors.map(color => `
                                <button class="modal-color-swatch ${color === product.colors[0] ? 'active' : ''}" 
                                        data-color="${color}" 
                                        style="background-color: ${this.getColorHex(color)}"
                                        title="${color}">
                                </button>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="modal-size-selection">
                        <h4>اختر المقاس:</h4>
                        <div class="modal-size-buttons">
                            ${product.sizes.map(size => `
                                <button class="modal-size-btn ${size === product.sizes[0] ? 'active' : ''}" 
                                        data-size="${size}">
                                    ${size}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="modal-quantity-selection">
                        <h4>الكمية:</h4>
                        <div class="modal-quantity-controls">
                            <button class="modal-quantity-btn" data-action="decrease">
                                <i class="fas fa-minus"></i>
                            </button>
                            <input type="number" id="modalQuantity" value="1" min="1" max="10">
                            <button class="modal-quantity-btn" data-action="increase">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                    </div>
                </div>
                
                <div class="modal-product-specifications">
                    <h4>المواصفات التقنية:</h4>
                    <div class="specifications-grid">
                        ${Object.entries(product.specifications).map(([key, value]) => `
                            <div class="specification-item">
                                <span class="spec-key">${Utils.escapeHtml(key)}:</span>
                                <span class="spec-value">${Utils.escapeHtml(value)}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="modal-product-actions">
                    <button class="btn btn-primary" id="modalAddToCart">
                        <i class="fas fa-shopping-cart"></i>
                        <span>إضافة للسلة</span>
                    </button>
                    <button class="btn btn-secondary" id="buyNowBtn">
                        <i class="fas fa-bolt"></i>
                        <span>اشتري الآن</span>
                    </button>
                </div>
            </div>
        `;
        
        // Initialize selections
        this.selectedColor = product.colors[0];
        this.selectedSize = product.sizes[0];
        this.selectedQuantity = 1;
    }
    
    renderThumbnails(product) {
        const firstColorImages = Object.values(product.images)[0];
        return firstColorImages.map((image, index) => `
            <button class="modal-thumbnail ${index === 0 ? 'active' : ''}" 
                    data-index="${index}">
                <img src="${Utils.escapeHtml(image)}" alt="صورة ${index + 1}">
            </button>
        `).join('');
    }
    
    selectColor(color) {
        this.selectedColor = color;
        
        // Update active swatch
        document.querySelectorAll('.modal-color-swatch').forEach(swatch => {
            swatch.classList.remove('active');
        });
        
        const activeSwatch = document.querySelector(`[data-color="${color}"]`);
        if (activeSwatch) {
            activeSwatch.classList.add('active');
        }
        
        // Update images
        this.updateImages();
    }
    
    selectSize(size) {
        this.selectedSize = size;
        
        // Update active button
        document.querySelectorAll('.modal-size-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const activeBtn = document.querySelector(`[data-size="${size}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }
    }
    
    updateQuantity(action) {
        const quantityInput = Utils.$('#modalQuantity');
        if (!quantityInput) return;
        
        let quantity = parseInt(quantityInput.value);
        
        if (action === 'increase') {
            quantity = Math.min(quantity + 1, 10);
        } else if (action === 'decrease') {
            quantity = Math.max(quantity - 1, 1);
        }
        
        quantityInput.value = quantity;
        this.selectedQuantity = quantity;
    }
    
    selectImage(index) {
        const mainImage = Utils.$('#modalMainImage');
        if (!mainImage) return;
        
        const thumbnails = document.querySelectorAll('.modal-thumbnail');
        const product = this.currentProduct;
        
        if (product && product.images[this.selectedColor]) {
            const images = product.images[this.selectedColor];
            if (images[index]) {
                mainImage.src = images[index];
                
                // Update active thumbnail
                thumbnails.forEach(thumb => thumb.classList.remove('active'));
                thumbnails[index].classList.add('active');
            }
        }
    }
    
    updateImages() {
        const product = this.currentProduct;
        if (!product || !product.images[this.selectedColor]) return;
        
        const images = product.images[this.selectedColor];
        const mainImage = Utils.$('#modalMainImage');
        const thumbnails = document.querySelectorAll('.modal-thumbnail');
        
        if (mainImage && images[0]) {
            mainImage.src = images[0];
        }
        
        // Update thumbnails
        thumbnails.forEach((thumb, index) => {
            if (images[index]) {
                const img = thumb.querySelector('img');
                if (img) {
                    img.src = images[index];
                }
                thumb.classList.toggle('active', index === 0);
            }
        });
    }
    
    addToCart() {
        if (!this.currentProduct) return;
        
        if (window.cartManager) {
            const success = window.cartManager.addItem(this.currentProduct.id, {
                color: this.selectedColor,
                size: this.selectedSize,
                quantity: this.selectedQuantity
            });
            
            if (success) {
                this.close();
            }
        }
    }
    
    buyNow() {
        if (!this.currentProduct) return;
        
        // Add to cart first
        this.addToCart();
        
        // Then open cart
        setTimeout(() => {
            if (window.cartManager) {
                window.cartManager.openCart();
            }
        }, 100);
    }
    
    renderStars(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        
        let stars = '';
        
        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="fas fa-star"></i>';
        }
        
        if (hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        }
        
        for (let i = 0; i < emptyStars; i++) {
            stars += '<i class="far fa-star"></i>';
        }
        
        return stars;
    }
    
    getColorHex(colorName) {
        const color = CONFIG.AVAILABLE_COLORS.find(c => c.name === colorName);
        return color ? color.hex : '#000000';
    }
}

// Initialize product modal
let productModal;

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ProductModal;
}
