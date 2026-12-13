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
            title: 'Нить',
            meta: [
                {charset: 'utf-8'},
                {name: 'viewport', content: 'width=device-width, initial-scale=1'},
                {name: 'description', content: 'Клиенты, заказы и деньги — в одном спокойном рабочем месте'},
                {name: 'theme-color', content: '#2A6F6B'},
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
