import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import en from './locales/en.json';
import id from './locales/id.json';

const LANGUAGE_KEY = 'app_language';

const resources = {
  en: {translation: en.translation},
  id: {translation: id.translation},
};

const initI18n = async () => {
  const savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);
  const language = savedLanguage || 'id';

  await i18n.use(initReactI18next).init({
    resources,
    lng: language,
    fallbackLng: 'id',
    interpolation: {
      escapeValue: false,
    },
  });
};

initI18n();

export const changeLanguage = async (language: string) => {
  await i18n.changeLanguage(language);
  await AsyncStorage.setItem(LANGUAGE_KEY, language);
};

export const getCurrentLanguage = () => i18n.language;

export default i18n;
