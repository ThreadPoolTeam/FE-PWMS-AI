import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'
import vi from '@/locales/vi/translation.json'

void i18next.use(initReactI18next).init({
  lng: 'vi',
  fallbackLng: 'vi',
  resources: { vi: { translation: vi } },
  interpolation: { escapeValue: false }, // React already escapes output.
})
