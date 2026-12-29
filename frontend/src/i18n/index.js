import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { TRANSLATIONS, RTL_LANGUAGES } from './languages.js';

const resources = {};
for (const [langKey, translations] of Object.entries(TRANSLATIONS)) {
  resources[langKey] = {
    translation: translations
  };
}

const savedLang = localStorage.getItem('garage_indian_lang') || 'en';

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: savedLang,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false // React already escapes values
    }
  });

// Synchronize document direction (LTR vs RTL) and lang attribute
export function applyLanguageDirection(langCode) {
  const isRtl = RTL_LANGUAGES.includes(langCode);
  document.documentElement.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
  document.documentElement.setAttribute('lang', langCode);
  localStorage.setItem('garage_indian_lang', langCode);
}

// Initial sync
applyLanguageDirection(savedLang);

i18n.on('languageChanged', (lang) => {
  applyLanguageDirection(lang);
});

export default i18n;
