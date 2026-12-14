// https://nuxt.com/docs/api/configuration/nuxt-config
const isProd = process.env.NODE_ENV === 'production'
const isGitHubPages = process.env.NITRO_PRESET === 'github_pages' || process.env.GITHUB_PAGES === '1'

export default defineNuxtConfig({
    compatibilityDate: '2025-07-15',
    // GitHub Pages is static-only; cabinet data stays in the browser.
    ssr: !isGitHubPages,
    devtools: {enabled: !isProd},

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
            title: 'Ротор',
            meta: [
                {charset: 'utf-8'},
                {name: 'viewport', content: 'width=device-width, initial-scale=1'},
                {name: 'description', content: 'Запись, заказы и оплаты для автоателье, детейлинга и автосервиса'},
                {name: 'theme-color', content: '#ffffff'},
            ],
            link: [
                {rel: 'icon', type: 'image/png', href: '/brand/rotor.png'},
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
        prerender: {
            failOnError: false,
        },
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