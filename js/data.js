/* ====================================
   Data - Scrubio.eg
   بيانات المنتجات والمحتوى
   ==================================== */

// Products Database
const PRODUCTS_DATA = {
    1: {
        id: 1,
        name: "Classic Medical Scrub Top",
        price: 45.99,
        originalPrice: 59.99,
        category: "general",
        colors: ["أزرق", "أبيض", "رمادي"],
        sizes: ["S", "M", "L", "XL"],
        images: {
            "أزرق": [
                "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=400&h=500&fit=crop",
                "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop"
            ],
            "أبيض": [
                "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=500&fit=crop",
                "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop"
            ],
            "رمادي": [
                "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=500&fit=crop",
                "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop"
            ]
        },
        rating: 4.8,
        reviews: 156,
        description: "قميص طبي كلاسيكي مصنوع من قماش عالي الجودة، مريح ومناسب لجميع التخصصات الطبية.",
        features: ["مقاوم للميكروبات", "سريع الجفاف", "مقاوم للتجاعيد", "جيوب متعددة"],
        specifications: {
            "المادة": "65% بوليستر، 35% قطن",
            "العناية": "غسيل آمن في الغسالة",
            "المقاسات": "متوفرة من S إلى XXL",
            "الضمان": "ضمان الجودة لمدة سنة"
        },
        inStock: true,
        isNew: false,
        isBestSeller: true,
        tags: ["عام", "مقاوم للميكروبات", "مريح"]
    },
    
    2: {
        id: 2,
        name: "Surgical Scrub Set",
        price: 89.99,
        originalPrice: 119.99,
        category: "surgery",
        colors: ["أزرق", "أخضر", "أبيض"],
        sizes: ["M", "L", "XL", "XXL"],
        images: {
            "أزرق": [
                "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=500&fit=crop",
                "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop"
            ],
            "أخضر": [
                "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=500&fit=crop",
                "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop"
            ],
            "أبيض": [
                "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=500&fit=crop",
                "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop"
            ]
        },
        rating: 4.9,
        reviews: 89,
        description: "طقم جراحي متخصص مصنوع من مواد مقاومة للميكروبات، مثالي للعمليات الجراحية الطويلة.",
        features: ["مقاوم للميكروبات", "مقاوم للسوائل", "مريح للعمليات الطويلة", "جيوب آمنة"],
        specifications: {
            "المادة": "70% بوليستر، 30% قطن مع معالجة مضادة للميكروبات",
            "العناية": "غسيل في درجة حرارة عالية",
            "المقاسات": "متوفرة من M إلى XXL",
            "الضمان": "ضمان الجودة لمدة سنتين"
        },
        inStock: true,
        isNew: true,
        isBestSeller: true,
        tags: ["جراحة", "مقاوم للميكروبات", "متخصص"]
    },
    
    3: {
        id: 3,
        name: "Emergency Response Scrub",
        price: 52.50,
        originalPrice: 65.00,
        category: "emergency",
        colors: ["أحمر", "أزرق", "أسود"],
        sizes: ["S", "M", "L", "XL"],
        images: {
            "أحمر": [
                "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=400&h=500&fit=crop",
                "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop"
            ],
            "أزرق": [
                "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=500&fit=crop",
                "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop"
            ],
            "أسود": [
                "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=500&fit=crop",
                "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop"
            ]
        },
        rating: 4.7,
        reviews: 203,
        description: "زي طوارئ مصمم للاستجابة السريعة، مقاوم للبقع وسريع الجفاف.",
        features: ["سريع الجفاف", "مقاوم للبقع", "مريح للحركة", "جيوب متعددة"],
        specifications: {
            "المادة": "60% بوليستر، 40% قطن مع معالجة مقاومة للبقع",
            "العناية": "غسيل سريع وجاف",
            "المقاسات": "متوفرة من S إلى XL",
            "الضمان": "ضمان الجودة لمدة سنة"
        },
        inStock: true,
        isNew: false,
        isBestSeller: false,
        tags: ["طوارئ", "سريع الجفاف", "مقاوم للبقع"]
    },
    
    4: {
        id: 4,
        name: "Pediatric Friendly Scrub",
        price: 38.99,
        originalPrice: 48.99,
        category: "pediatrics",
        colors: ["وردي", "أزرق فاتح", "أخضر فاتح"],
        sizes: ["XS", "S", "M", "L"],
        images: {
            "وردي": [
                "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=400&h=500&fit=crop",
                "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop"
            ],
            "أزرق فاتح": [
                "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=500&fit=crop",
                "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop"
            ],
            "أخضر فاتح": [
                "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=500&fit=crop",
                "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop"
            ]
        },
        rating: 4.6,
        reviews: 127,
        description: "زي طبي بألوان مبهجة ومريحة للأطفال، مصنوع من مواد آمنة وناعمة.",
        features: ["ألوان مبهجة", "ناعم على البشرة", "مقاوم للميكروبات", "مريح للأطفال"],
        specifications: {
            "المادة": "50% قطن، 50% بوليستر مع معالجة ناعمة",
            "العناية": "غسيل لطيف",
            "المقاسات": "متوفرة من XS إلى L",
            "الضمان": "ضمان الجودة لمدة سنة"
        },
        inStock: true,
        isNew: true,
        isBestSeller: false,
        tags: ["أطفال", "ألوان مبهجة", "ناعم"]
    },
    
    5: {
        id: 5,
        name: "Cardiology Specialist Scrub",
        price: 67.99,
        originalPrice: 79.99,
        category: "cardiology",
        colors: ["أزرق", "أبيض", "رمادي"],
        sizes: ["M", "L", "XL", "XXL"],
        images: {
            "أزرق": [
                "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=400&h=500&fit=crop",
                "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop"
            ],
            "أبيض": [
                "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=500&fit=crop",
                "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop"
            ],
            "رمادي": [
                "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=500&fit=crop",
                "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop"
            ]
        },
        rating: 4.8,
        reviews: 94,
        description: "زي متخصص لأمراض القلب، مصمم لراحة الحركة والتنفس أثناء العمل.",
        features: ["مريح للتنفس", "مرن للحركة", "مقاوم للميكروبات", "جيوب آمنة"],
        specifications: {
            "المادة": "55% بوليستر، 45% قطن مع معالجة مرنة",
            "العناية": "غسيل آمن في الغسالة",
            "المقاسات": "متوفرة من M إلى XXL",
            "الضمان": "ضمان الجودة لمدة سنتين"
        },
        inStock: true,
        isNew: false,
        isBestSeller: true,
        tags: ["قلب", "مريح للتنفس", "مرن"]
    },
    
    6: {
        id: 6,
        name: "Orthopedic Flexible Scrub",
        price: 59.99,
        originalPrice: 74.99,
        category: "orthopedics",
        colors: ["أزرق", "أخضر", "أسود"],
        sizes: ["L", "XL", "XXL"],
        images: {
            "أزرق": [
                "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=400&h=500&fit=crop",
                "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop"
            ],
            "أخضر": [
                "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=500&fit=crop",
                "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop"
            ],
            "أسود": [
                "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=500&fit=crop",
                "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop"
            ]
        },
        rating: 4.7,
        reviews: 78,
        description: "زي مرن ومقاوم للتمزق، مثالي لتخصص العظام والعمليات الطويلة.",
        features: ["مرن للغاية", "مقاوم للتمزق", "مريح للحركة", "متين"],
        specifications: {
            "المادة": "70% بوليستر، 30% قطن مع معالجة مرنة",
            "العناية": "غسيل آمن في الغسالة",
            "المقاسات": "متوفرة من L إلى XXL",
            "الضمان": "ضمان الجودة لمدة سنتين"
        },
        inStock: true,
        isNew: false,
        isBestSeller: false,
        tags: ["عظام", "مرن", "مقاوم للتمزق"]
    }
};

// Reviews Data
const REVIEWS_DATA = [
    {
        id: 1,
        productId: 1,
        reviewer: {
            name: "د. فاطمة أحمد",
            title: "طبيبة أطفال",
            hospital: "مستشفى النور",
            avatar: "👩‍⚕️"
        },
        rating: 5,
        date: "منذ شهر",
        content: "الراحة وجودة الخياطة جعلتنا نوصي بها لطاقمنا بأكمله. الأقمشة مقاومة للميكروبات ومريحة طوال اليوم.",
        featured: true
    },
    {
        id: 2,
        productId: 2,
        reviewer: {
            name: "د. محمد علي",
            title: "جراح",
            hospital: "مركز الرعاية المتقدمة",
            avatar: "👨‍⚕️"
        },
        rating: 5,
        date: "منذ أسبوعين",
        content: "تجربة شراء ممتازة ودعم سريع من الفريق. الأقمشة تحتفظ بملمسها بعد عدة غسلات.",
        featured: false
    },
    {
        id: 3,
        productId: 3,
        reviewer: {
            name: "ممرضة سارة",
            title: "ممرضة طوارئ",
            hospital: "مستشفى الملك فهد",
            avatar: "👩‍⚕️"
        },
        rating: 4,
        date: "منذ شهر",
        content: "مريحة جداً للورديات الطويلة. المقاسات دقيقة والجودة عالية.",
        featured: false
    },
    {
        id: 4,
        productId: 5,
        reviewer: {
            name: "د. أحمد حسن",
            title: "طبيب قلب",
            hospital: "مستشفى القلب",
            avatar: "👨‍⚕️"
        },
        rating: 5,
        date: "منذ 3 أيام",
        content: "تصميم عملي ومريح. أنصح بها لجميع الزملاء في التخصص.",
        featured: false
    }
];

// Categories Data
const CATEGORIES_DATA = CONFIG.MEDICAL_CATEGORIES;

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        PRODUCTS_DATA,
        REVIEWS_DATA,
        CATEGORIES_DATA
    };
}
