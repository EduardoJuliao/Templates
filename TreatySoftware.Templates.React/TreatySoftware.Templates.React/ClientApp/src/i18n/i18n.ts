import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import pt from './locales/pt.json'
import es from './locales/es.json'
import ar from './locales/ar.json'

const LANGUAGE_KEY = 'app_language'

/**
 * Get initial language from:
 * 1. localStorage (user's previous selection)
 * 2. Browser language
 * 3. Fallback to English
 */
function getInitialLanguage(): string {
    const savedLanguage = localStorage.getItem(LANGUAGE_KEY)
    if (savedLanguage) return savedLanguage

    const browserLang = navigator.language || (navigator as any).userLanguage
    if (browserLang) {
        const baseLang = browserLang.split('-')[0]
        if (['en', 'pt', 'es', 'ar'].includes(baseLang)) {
            return baseLang
        }
    }

    return 'en'
}

i18n
    .use(initReactI18next)
    .init({
        resources: {
            en: { translation: en },
            pt: { translation: pt },
            es: { translation: es },
            ar: { translation: ar },
        },
        lng: getInitialLanguage(),
        fallbackLng: 'en',
        interpolation: {
            // React already escapes values
            escapeValue: false,
        },
    })

// Save language changes to localStorage
i18n.on('languageChanged', (lng) => {
    localStorage.setItem(LANGUAGE_KEY, lng)
})

export default i18n
export { LANGUAGE_KEY }
