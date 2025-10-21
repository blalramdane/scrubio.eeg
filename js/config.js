/* ====================================
   Configuration - Scrubio.eg
   إعدادات المشروع العامة
   ==================================== */

const CONFIG = {
    // App Info
    APP_NAME: 'SCRUBIO.EG',
    VERSION: '2.0.0',
    
    // API Settings
    API_BASE_URL: 'https://api.scrubio.eg',
    API_TIMEOUT: 10000,
    
    // Pagination
    PRODUCTS_PER_PAGE: 12,
    MAX_PAGES_VISIBLE: 5,
    
    // Search
    SEARCH_DEBOUNCE_DELAY: 300,
    MIN_SEARCH_LENGTH: 2,
    MAX_SUGGESTIONS: 6,
    
    // Cart
    CART_STORAGE_KEY: 'scrubio_cart',
    CART_ANIMATION_DURATION: 600,
    
    // Filters
    PRICE_RANGE: {
        MIN: 0,
        MAX: 500,
        STEP: 10
    },
    
    // Colors
    AVAILABLE_COLORS: [
        { name: 'أزرق', value: '#1E5F9B', hex: '#1E5F9B' },
        { name: 'أبيض', value: '#FFFFFF', hex: '#FFFFFF' },
        { name: 'أسود', value: '#000000', hex: '#000000' },
        { name: 'رمادي', value: '#6B7280', hex: '#6B7280' },
        { name: 'أخضر', value: '#10B981', hex: '#10B981' },
        { name: 'وردي', value: '#EC4899', hex: '#EC4899' },
        { name: 'بنفسجي', value: '#8B5CF6', hex: '#8B5CF6' },
        { name: 'برتقالي', value: '#F59E0B', hex: '#F59E0B' }
    ],
    
    // Sizes
    AVAILABLE_SIZES: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    
    // Categories
    MEDICAL_CATEGORIES: [
        { id: 'general', name: 'عام', icon: '🏥', description: 'مناسب لجميع التخصصات الطبية' },
        { id: 'surgery', name: 'الجراحة', icon: '⚕️', description: 'مقاوم للميكروبات ومريح للعمليات الطويلة' },
        { id: 'emergency', name: 'الطوارئ', icon: '🚑', description: 'سريع الجفاف ومقاوم للبقع' },
        { id: 'pediatrics', name: 'طب الأطفال', icon: '👶', description: 'ألوان مبهجة ومريحة للأطفال' },
        { id: 'cardiology', name: 'أمراض القلب', icon: '❤️', description: 'مصمم لراحة الحركة والتنفس' },
        { id: 'orthopedics', name: 'العظام', icon: '🦴', description: 'مرن ومقاوم للتمزق' }
    ],
    
    // Sort Options
    SORT_OPTIONS: [
        { value: 'featured', label: 'المميزة' },
        { value: 'price-asc', label: 'السعر: من الأقل' },
        { value: 'price-desc', label: 'السعر: من الأعلى' },
        { value: 'rating-desc', label: 'الأعلى تقييماً' },
        { value: 'newest', label: 'الأحدث' },
        { value: 'bestseller', label: 'الأكثر مبيعاً' }
    ],
    
    // Animation Durations
    ANIMATIONS: {
        FAST: 150,
        NORMAL: 300,
        SLOW: 500,
        VERY_SLOW: 1000
    },
    
    // Breakpoints
    BREAKPOINTS: {
        SM: 640,
        MD: 768,
        LG: 1024,
        XL: 1280,
        '2XL': 1536
    },
    
    // Z-Index Layers
    Z_INDEX: {
        DROPDOWN: 1000,
        STICKY: 1020,
        FIXED: 1030,
        MODAL_BACKDROP: 1040,
        MODAL: 1050,
        POPOVER: 1060,
        TOOLTIP: 1070
    },
    
    // Error Messages
    ERRORS: {
        NETWORK: 'خطأ في الاتصال بالشبكة',
        LOADING: 'خطأ في تحميل البيانات',
        SEARCH: 'خطأ في البحث',
        CART: 'خطأ في السلة',
        GENERAL: 'حدث خطأ غير متوقع'
    },
    
    // Success Messages
    SUCCESS: {
        ADDED_TO_CART: 'تم إضافة المنتج للسلة',
        REMOVED_FROM_CART: 'تم حذف المنتج من السلة',
        CART_CLEARED: 'تم مسح السلة',
        FILTERS_CLEARED: 'تم مسح الفلاتر'
    },
    
    // Local Storage Keys
    STORAGE_KEYS: {
        CART: 'scrubio_cart',
        FILTERS: 'scrubio_filters',
        USER_PREFERENCES: 'scrubio_preferences',
        RECENT_SEARCHES: 'scrubio_recent_searches'
    },
    
    // Feature Flags
    FEATURES: {
        SMART_SEARCH: true,
        ADVANCED_FILTERS: true,
        CART_ANIMATIONS: true,
        DARK_MODE: false,
        PWA_SUPPORT: false,
        ANALYTICS: false
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
