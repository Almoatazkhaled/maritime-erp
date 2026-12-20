import i18n from 'i18next';import {initReactI18next} from 'react-i18next';import ar from './locales/ar.json';import en from './locales/en.json';
i18n.use(initReactI18next).init({resources:{ar:{translation:ar},en:{translation:en}},lng:localStorage.getItem('maritime-lang')==='ar'?'ar':'en',fallbackLng:'en',keySeparator:false,nsSeparator:false,interpolation:{escapeValue:false}});export default i18n;
