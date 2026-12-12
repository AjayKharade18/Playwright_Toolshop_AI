export const Routes = {
    BASE_URL: 'http://localhost:8091',

    // =========================
    // Health / Status Routes
    // =========================

    STATUS: '/status',

    // =========================
    // Authentication & User Routes
    // =========================

    AUTH_LOGIN: '/users/login',
    AUTH_REGISTER: '/users/register',
    AUTH_LOGOUT: '/users/logout',
    AUTH_REFRESH: '/users/refresh',
    AUTH_ME: '/users/me',
    AUTH_FORGOT_PASSWORD: '/users/forgot-password',
    AUTH_CHANGE_PASSWORD: '/users/change-password',

    GET_ALL_USERS: '/users',
    SEARCH_USERS: '/users/search?q={query}',
    GET_USER_BY_ID: '/users/{id}',
    CREATE_USER: '/users',
    UPDATE_USER: '/users/{id}',
    PATCH_USER: '/users/{id}',
    DELETE_USER: '/users/{id}',

    // =========================
    // Product Routes
    // =========================

    GET_ALL_PRODUCTS: '/products',
    GET_PRODUCTS_BY_PAGE: '/products?page={page}',
    SEARCH_PRODUCTS: '/products/search?q={query}',
    GET_PRODUCTS_SORTED: '/products?sort={sort}',
    GET_PRODUCTS_BY_PRICE_RANGE: '/products?between=price,{min},{max}',
    GET_PRODUCTS_BY_BRAND: '/products?by_brand={brandId}',
    GET_PRODUCTS_BY_CATEGORY: '/products?by_category={categoryId}',
    GET_RENTAL_PRODUCTS: '/products?is_rental={isRental}',
    GET_ECO_FRIENDLY_PRODUCTS: '/products?eco_friendly={ecoFriendly}',
    GET_PRODUCT_BY_ID: '/products/{id}',
    GET_RELATED_PRODUCTS: '/products/{id}/related',
    CREATE_PRODUCT: '/products',
    UPDATE_PRODUCT: '/products/{id}',
    PATCH_PRODUCT: '/products/{id}',
    DELETE_PRODUCT: '/products/{id}',

    // =========================
    // Brand Routes
    // =========================

    GET_ALL_BRANDS: '/brands',
    SEARCH_BRANDS: '/brands/search?q={query}',
    GET_BRAND_BY_ID: '/brands/{id}',
    CREATE_BRAND: '/brands',
    UPDATE_BRAND: '/brands/{id}',
    PATCH_BRAND: '/brands/{id}',
    DELETE_BRAND: '/brands/{id}',

    // =========================
    // Category Routes
    // =========================

    GET_CATEGORY_TREE: '/categories/tree',
    GET_CATEGORY_TREE_BY_ID: '/categories/tree/{id}',
    GET_ALL_CATEGORIES: '/categories',
    SEARCH_CATEGORIES: '/categories/search?q={query}',
    GET_CATEGORY_BY_ID: '/categories/{id}',
    CREATE_CATEGORY: '/categories',
    UPDATE_CATEGORY: '/categories/{id}',
    PATCH_CATEGORY: '/categories/{id}',
    DELETE_CATEGORY: '/categories/{id}',

    // =========================
    // Image Routes
    // =========================

    GET_ALL_IMAGES: '/images',

    // =========================
    // Favorite Routes
    // =========================

    GET_ALL_FAVORITES: '/favorites',
    GET_FAVORITE_BY_ID: '/favorites/{id}',
    CREATE_FAVORITE: '/favorites',
    DELETE_FAVORITE: '/favorites/{id}',

    // =========================
    // Cart Routes
    // =========================

    CREATE_CART: '/carts',
    GET_CART_BY_ID: '/carts/{id}',
    ADD_PRODUCT_TO_CART: '/carts/{id}',
    UPDATE_CART_PRODUCT_QUANTITY: '/carts/{id}/product/quantity',
    REMOVE_PRODUCT_FROM_CART: '/carts/{id}/product/{productId}',
    DELETE_CART: '/carts/{id}',

    // =========================
    // Payment Routes
    // =========================

    PAYMENT_CHECK: '/payment/check',

    // =========================
    // Invoice Routes
    // =========================

    GET_ALL_INVOICES: '/invoices',
    SEARCH_INVOICES: '/invoices/search?q={query}',
    GET_INVOICE_BY_ID: '/invoices/{id}',
    CREATE_INVOICE: '/invoices',
    UPDATE_INVOICE: '/invoices/{id}',
    UPDATE_INVOICE_STATUS: '/invoices/{id}/status',
    DOWNLOAD_INVOICE_PDF: '/invoices/{id}/download-pdf',

    // =========================
    // Contact / Message Routes
    // =========================

    GET_ALL_MESSAGES: '/messages',
    GET_MESSAGE_BY_ID: '/messages/{id}',
    CREATE_MESSAGE: '/messages',
    ATTACH_MESSAGE_FILE: '/messages/{id}/attach-file',
    REPLY_MESSAGE: '/messages/{id}/reply',
    UPDATE_MESSAGE_STATUS: '/messages/{id}/status',

    // =========================
    // Report Routes
    // =========================

    GET_TOTAL_SALES_OF_YEARS: '/reports/total-sales-of-years',
    GET_TOTAL_SALES_PER_COUNTRY: '/reports/total-sales-per-country',
    GET_TOP10_PURCHASED_PRODUCTS: '/reports/top10-purchased-products',
    GET_TOP10_BEST_SELLING_CATEGORIES: '/reports/top10-best-selling-categories',
    GET_CUSTOMERS_BY_COUNTRY: '/reports/customers-by-country',
    GET_AVERAGE_SALES_PER_MONTH: '/reports/average-sales-per-month',
    GET_AVERAGE_SALES_PER_WEEK: '/reports/average-sales-per-week'
} as const;
