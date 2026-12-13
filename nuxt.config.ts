// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
    compatibilityDate: '2025-07-15',
    devtools: {enabled: true},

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
                {name: 'theme-color', content: '#0F9F6E'},
            ],
            link: [
                {rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg'},
                {
                    rel: 'stylesheet',
                    href: 'https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700&display=swap',
                },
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

    typescript: {
        strict: true,
        typeCheck: false,
    },
})
