// https://nuxt.com/docs/api/configuration/nuxt-config
const isProd = process.env.NODE_ENV === 'production'

export default defineNuxtConfig({
    compatibilityDate: '2025-07-15',
    devtools: {enabled: !isProd},

    runtimeConfig: {
        gigachatAuthKey: process.env.GIGACHAT_AUTH_KEY || '',
        gigachatScope: process.env.GIGACHAT_SCOPE || 'GIGACHAT_API_PERS',
    },

    modules: [
        '@pinia/nuxt',
    ],

    css: [
        '@/assets/styles/base.scss',
        '@/assets/styles/motion.scss',
    ],

    app: {
        head: {
            htmlAttrs: {lang: 'ru'},
            title: 'Наряд',
            meta: [
                {charset: 'utf-8'},
                {name: 'viewport', content: 'width=device-width, initial-scale=1'},
                {name: 'description', content: 'Клиенты, заказы и деньги — без табличного хаоса'},
                {name: 'theme-color', content: '#101113'},
            ],
            link: [
                {rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg'},
                {rel: 'preload', as: 'font', href: '/brand/onest.ttf', crossorigin: 'anonymous'},
            ],
        },
        pageTransition: {
            name: 'page',
            mode: 'out-in',
        },
        layoutTransition: {
            name: 'layout',
            mode: 'out-in',
        },
    },

    nitro: {
        routeRules: {
            '/**': {
                headers: {
                    'X-Content-Type-Options': 'nosniff',
                    'X-Frame-Options': 'DENY',
                    'Referrer-Policy': 'strict-origin-when-cross-origin',
                    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
                    'Content-Security-Policy': [
                        "default-src 'self'",
                        "base-uri 'self'",
                        "form-action 'self'",
                        "frame-ancestors 'none'",
                        "img-src 'self' data: blob:",
                        "font-src 'self' https://fonts.gstatic.com data:",
                        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
                        "script-src 'self' 'unsafe-inline'",
                        "connect-src 'self'",
                    ].join('; '),
                },
            },
        },
    },

    typescript: {
        strict: true,
        typeCheck: false,
    },
})