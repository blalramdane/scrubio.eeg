/* ====================================
   Cart Management - Scrubio.eg
   إدارة سلة التسوق
   ==================================== */

class CartManager {
    constructor() {
        this.items = Utils.storage.get(CONFIG.STORAGE_KEYS.CART, []);
        this.badge = Utils.$('#cartBadge');
        this.init();
    }
    
    init() {
        this.updateBadge();
        this.bindEvents();
    }
    
    bindEvents() {
        // Cart icon click
        Utils.on(Utils.$('#cartBtn'), 'click', (e) => {
            e.preventDefault();
            this.animateCartIcon();
            this.openCart();
        });
        
        // Use event delegation for dynamically created elements
        Utils.on(document, 'click', (e) => {
            // Close cart button
            if (e.target.closest('#close-Cart')) {
                this.closeCart();
            }
            
            // Continue shopping button
            if (e.target.closest('#continueShopping')) {
                this.closeCart();
            }
            
            // Checkout button
            if (e.target.closest('#checkout')) {
                this.proceedToCheckout();
            }
            
            // Cart overlay click
            if (e.target.closest('.modal-overlay')) {
                this.closeCart();
            }
        });
        
        // Escape key to close cart
        Utils.on(document, 'keydown', (e) => {
            if (e.key === 'Escape' && this.isCartOpen()) {
                this.closeCart();
            }
        });
    }
    
    addItem(productId, options = {}) {
        const product = PRODUCTS_DATA[productId];
        if (!product) {
            Utils.notify('المنتج غير موجود', 'error');
            return false;
        }
        
        // Validate required options
        if (!options.color && product.colors.length > 0) {
            Utils.notify('يرجى اختيار لون للمنتج', 'warning');
            return false;
        }
        
        if (!options.size && product.sizes.length > 0) {
            Utils.notify('يرجى اختيار مقاس للمنتج', 'warning');
            return false;
        }
        
        const existingItem = this.items.find(item => 
            item.id === productId && 
            item.color === options.color && 
            item.size === options.size
        );
        
        if (existingItem) {
            existingItem.quantity += (options.quantity || 1);
            Utils.notify(`تم تحديث الكمية إلى ${existingItem.quantity}`, 'success');
        } else {
            this.items.push({
                id: productId,
                name: product.name,
                price: product.price,
                image: product.images[options.color]?.[0] || Object.values(product.images)[0][0],
                color: options.color || '',
                size: options.size || '',
                quantity: options.quantity || 1,
                maxQuantity: this.getMaxQuantity(productId, options.color, options.size)
            });
            Utils.notify(CONFIG.SUCCESS.ADDED_TO_CART, 'success');
        }
        
        this.saveCart();
        this.updateBadge();
        this.showAddToCartAnimation(productId);
        
        // Auto-open cart on mobile for better UX
        if (Utils.isMobile() && !this.isCartOpen()) {
            setTimeout(() => {
                this.openCart();
            }, 500);
        }
        
        return true;
    }
    
    removeItem(productId, color = '', size = '') {
        const itemIndex = this.items.findIndex(item => 
            item.id === productId && 
            item.color === color && 
            item.size === size
        );
        
        if (itemIndex > -1) {
            this.items.splice(itemIndex, 1);
            this.saveCart();
            this.updateBadge();
            this.renderCart();
            Utils.notify(CONFIG.SUCCESS.REMOVED_FROM_CART, 'success');
            return true;
        }
        
        return false;
    }
    
    updateQuantity(productId, color, size, quantity) {
        const item = this.items.find(item => 
            item.id === productId && 
            item.color === color && 
            item.size === size
        );
        
        if (item) {
            if (quantity <= 0) {
                this.removeItem(productId, color, size);
            } else {
                item.quantity = Math.min(quantity, item.maxQuantity);
                this.saveCart();
                this.updateBadge();
                this.renderCart();
            }
            return true;
        }
        
        return false;
    }
    
    clearCart() {
        this.items = [];
        this.saveCart();
        this.updateBadge();
        this.renderCart();
        Utils.notify(CONFIG.SUCCESS.CART_CLEARED, 'success');
    }
    
    getTotal() {
        return this.items.reduce((total, item) => {
            return total + (item.price * item.quantity);
        }, 0);
    }
    
    getItemCount() {
        return this.items.reduce((count, item) => count + item.quantity, 0);
    }
    
    isEmpty() {
        return this.items.length === 0;
    }
    
    saveCart() {
        Utils.storage.set(CONFIG.STORAGE_KEYS.CART, this.items);
    }
    
    updateBadge() {
        if (this.badge) {
            const count = this.getItemCount();
            this.badge.textContent = count;
            
            if (count > 0) {
                this.badge.style.display = 'flex';
                this.badge.style.animation = 'pulse 0.5s ease-in-out';
                setTimeout(() => {
                    this.badge.style.animation = '';
                }, 500);
            } else {
                this.badge.style.display = 'none';
            }
        }
    }
    
    renderCart() {
        const cartContent = Utils.$('#cartContent');
        const cartTotal = Utils.$('#cartTotal');
        
        if (!cartContent || !cartTotal) return;
        
        if (this.isEmpty()) {
            cartContent.innerHTML = `
                <div class="cart-empty">
                    <div class="cart-empty-icon">🛒</div>
                    <h3>سلة التسوق فارغة</h3>
                    <p>لم تقم بإضافة أي منتجات للسلة بعد</p>
                    <button class="btn btn-primary" onclick="cartManager.closeCart()">
                        <i class="fas fa-shopping-bag"></i>
                        <span>ابدأ التسوق</span>
                    </button>
                </div>
            `;
            cartTotal.textContent = Utils.formatPrice(0);
            return;
        }
        
        cartContent.innerHTML = this.items.map(item => `
            <div class="cart-item" data-product-id="${item.id}" data-color="${item.color}" data-size="${item.size}">
                <div class="cart-item-image">
                    <img src="${Utils.escapeHtml(item.image)}" alt="${Utils.escapeHtml(item.name)}">
                </div>
                <div class="cart-item-details">
                    <h4 class="cart-item-name">${Utils.escapeHtml(item.name)}</h4>
                    <div class="cart-item-options">
                        ${item.color ? `<span class="cart-item-color">اللون: ${Utils.escapeHtml(item.color)}</span>` : ''}
                        ${item.size ? `<span class="cart-item-size">المقاس: ${Utils.escapeHtml(item.size)}</span>` : ''}
                    </div>
                    <div class="cart-item-price">${Utils.formatPrice(item.price)}</div>
                </div>
                <div class="cart-item-controls">
                    <div class="quantity-controls">
                        <button class="quantity-btn" onclick="cartManager.updateQuantity(${item.id}, '${item.color}', '${item.size}', ${item.quantity - 1})">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="quantity-value">${item.quantity}</span>
                        <button class="quantity-btn" onclick="cartManager.updateQuantity(${item.id}, '${item.color}', '${item.size}', ${item.quantity + 1})">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <button class="remove-btn" onclick="cartManager.removeItem(${item.id}, '${item.color}', '${item.size}')" title="حذف من السلة">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                <div class="cart-item-total">
                    ${Utils.formatPrice(item.price * item.quantity)}
                </div>
            </div>
        `).join('');
        
        cartTotal.textContent = Utils.formatPrice(this.getTotal());
    }
    
    openCart() {
        console.log('openCart called');
        this.renderCart();
        const cartModal = Utils.$('#cart-Modal');
        if (cartModal) {
            cartModal.style.display = 'block';
            document.body.style.overflow = 'hidden';
            Utils.announceToScreenReader('تم فتح سلة التسوق');
        }
    }
    
    closeCart() {
        const cartModal = Utils.$('#cart-Modal');
        if (cartModal) {
            cartModal.style.display = 'none';
            document.body.style.overflow = '';
        }
    }
    
    proceedToCheckout() {
        if (this.isEmpty()) {
            Utils.notify('السلة فارغة', 'error');
            return;
        }
        
        // Show loading state
        const checkoutBtn = Utils.$('#checkout');
        if (checkoutBtn) {
            const originalText = checkoutBtn.innerHTML;
            checkoutBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>جاري المعالجة...</span>';
            checkoutBtn.disabled = true;
            
            // Simulate checkout process
            setTimeout(() => {
                checkoutBtn.innerHTML = originalText;
                checkoutBtn.disabled = false;
                
                // Show success message
                Utils.notify('تم إتمام الطلب بنجاح!', 'success', 5000);
                
                // Clear cart
                this.clearCart();
                
                // Close cart modal
                this.closeCart();
                
                // Scroll to top
                Utils.scrollToTop();
                
                // Show order confirmation
                this.showOrderConfirmation();
                
            }, 2000);
        }
    }
    
    showOrderConfirmation() {
        // Create order confirmation modal
        const confirmationModal = Utils.createElement('div', 'modal confirmation-modal');
        confirmationModal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>تم إتمام الطلب بنجاح! 🎉</h2>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="order-confirmation">
                        <div class="confirmation-icon">✅</div>
                        <h3>شكراً لك على طلبك!</h3>
                        <p>تم استلام طلبك بنجاح وسيتم معالجته في أقرب وقت ممكن.</p>
                        <div class="order-details">
                            <div class="detail-item">
                                <span class="label">رقم الطلب:</span>
                                <span class="value">#${Date.now().toString().slice(-6)}</span>
                            </div>
                            <div class="detail-item">
                                <span class="label">تاريخ الطلب:</span>
                                <span class="value">${new Date().toLocaleDateString('ar-EG')}</span>
                            </div>
                            <div class="detail-item">
                                <span class="label">المجموع:</span>
                                <span class="value">${Utils.formatPrice(this.getTotal())}</span>
                            </div>
                        </div>
                        <div class="confirmation-actions">
                            <button class="btn btn-primary" onclick="this.closest('.modal').remove(); Utils.scrollToTop();">
                                <i class="fas fa-home"></i>
                                <span>العودة للرئيسية</span>
                            </button>
                            <button class="btn btn-outline" onclick="this.closest('.modal').remove(); window.scrollTo({top: document.querySelector('#products').offsetTop, behavior: 'smooth'});">
                                <i class="fas fa-shopping-bag"></i>
                                <span>متابعة التسوق</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div class="modal-overlay" onclick="this.closest('.modal').remove()"></div>
        `;
        
        document.body.appendChild(confirmationModal);
        
        // Animate in
        setTimeout(() => {
            confirmationModal.style.opacity = '1';
        }, 100);
    }
    
    animateCartIcon() {
        const cartIcon = Utils.$('#cartBtn');
        if (cartIcon) {
            cartIcon.style.transform = 'scale(1.2)';
            setTimeout(() => {
                cartIcon.style.transform = 'scale(1)';
            }, 200);
        }
    }
    
    showAddToCartAnimation(productId) {
        if (!CONFIG.FEATURES.CART_ANIMATIONS) return;
        
        const productCard = Utils.$(`[data-product-id="${productId}"]`);
        if (!productCard) return;
        
        const productImage = productCard.querySelector('.product-image');
        if (!productImage) return;
        
        // Create flying image
        const flyingImg = Utils.createElement('img', 'flying-image');
        flyingImg.src = productImage.src;
        flyingImg.style.cssText = `
            position: fixed;
            width: 60px;
            height: 60px;
            object-fit: cover;
            border-radius: 8px;
            z-index: ${CONFIG.Z_INDEX.TOOLTIP};
            pointer-events: none;
            transition: all ${CONFIG.CART_ANIMATION_DURATION}ms cubic-bezier(0.25, 0.46, 0.45, 0.94);
        `;
        
        const rect = productImage.getBoundingClientRect();
        flyingImg.style.left = rect.left + 'px';
        flyingImg.style.top = rect.top + 'px';
        
        document.body.appendChild(flyingImg);
        
        // Animate to cart
        setTimeout(() => {
            const cartIcon = Utils.$('#cartBtn');
            const cartRect = cartIcon.getBoundingClientRect();
            
            flyingImg.style.left = (cartRect.left + cartRect.width / 2 - 30) + 'px';
            flyingImg.style.top = (cartRect.top + cartRect.height / 2 - 30) + 'px';
            flyingImg.style.transform = 'scale(0.3)';
            flyingImg.style.opacity = '0';
        }, 100);
        
        // Remove after animation
        setTimeout(() => {
            if (flyingImg.parentNode) {
                flyingImg.parentNode.removeChild(flyingImg);
            }
        }, CONFIG.CART_ANIMATION_DURATION + 100);
    }
    
    getMaxQuantity(productId, color, size) {
        // In a real application, this would check inventory
        // For demo purposes, we'll return a reasonable limit
        return 10;
    }
    
    isCartOpen() {
        const cartModal = Utils.$('#cart-Modal');
        return cartModal && cartModal.style.display !== 'none';
    }
    
    // Public API methods
    getCartItems() {
        return [...this.items];
    }
    
    getCartSummary() {
        return {
            itemCount: this.getItemCount(),
            total: this.getTotal(),
            isEmpty: this.isEmpty()
        };
    }
}

// Initialize cart manager
const cartManager = new CartManager();
// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CartManager;
}
