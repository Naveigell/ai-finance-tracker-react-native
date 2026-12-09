import React, {useState, useEffect} from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Switch,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import AppNavigator from "../navigations/AppNavigator.tsx";
import {Colors} from "../styles/colors.ts";
import Header from "../components/Header.tsx";
import AsyncStorage from '@react-native-async-storage/async-storage';
import {capitalizeWords} from "../helpers/strings.ts";
import {useTranslation} from 'react-i18next';
import {changeLanguage, getCurrentLanguage} from '../i18n';

const SETTINGS_KEY = 'app_mode_settings';
const APP_VERSION = '0.1.2';

type AppMode = 'online' | 'offline';

const SettingsScreen = () => {
  const {t} = useTranslation();
  const insets = useSafeAreaInsets();
  const [appMode, setAppMode] = useState<AppMode>('offline');
  const [language, setLanguage] = useState('id');

  useEffect(() => {
    loadSettings();
    loadLanguage();
  }, []);

  const loadSettings = async () => {
    try {
      const savedMode = await AsyncStorage.getItem(SETTINGS_KEY);
      if (savedMode === 'offline' || savedMode === 'online') {
        setAppMode(savedMode);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const loadLanguage = async () => {
    try {
      const currentLang = getCurrentLanguage();
      setLanguage(currentLang);
    } catch (error) {
      console.error('Error loading language:', error);
    }
  };

  const toggleMode = async (value: boolean) => {
    const newMode: AppMode = value ? 'offline' : 'online';
    setAppMode(newMode);
    try {
      await AsyncStorage.setItem(SETTINGS_KEY, newMode);
      console.log(`Mode changed to: ${newMode}`);
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  const handleLanguageChange = async (lang: string) => {
    setLanguage(lang);
    await changeLanguage(lang);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, {paddingBottom: insets.bottom + 90, marginTop: 20}]}
      >

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {t('appMode')}
          </Text>

          <View style={styles.card}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>
                  {appMode === 'offline' ? t('offlineMode') : t('onlineMode')}
                </Text>
                <Text style={styles.settingDescription}>
                  {appMode === 'offline'
                    ? t('offlineModeDescription')
                    : t('onlineModeDescription')}
                </Text>
              </View>
              <Switch
                value={appMode === 'offline'}
                onValueChange={toggleMode}
                trackColor={{false: '#ECEEF1', true: '#5D63E8'}}
                thumbColor={appMode === 'offline' ? '#FFFFFF' : '#FFFFFF'}
              />
            </View>

            <View style={styles.infoBox}>
              <Text style={styles.infoTitle}>
                {appMode === 'offline' ? `ℹ️ ${t('offlineMode')}` : `ℹ️ ${t('onlineMode')}`}
              </Text>
              <Text style={styles.infoText}>
                {appMode === 'offline'
                  ? t('offlineModeInfo')
                  : t('onlineModeInfo')}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {t('language')}
          </Text>

          <View style={styles.card}>
            <TouchableOpacity
              style={[styles.languageOption, language === 'id' && styles.languageOptionActive]}
              onPress={() => handleLanguageChange('id')}
            >
              <Text style={[styles.languageText, language === 'id' && styles.languageTextActive]}>
                {t('indonesian')}
              </Text>
              {language === 'id' && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.languageOption, language === 'en' && styles.languageOptionActive]}
              onPress={() => handleLanguageChange('en')}
            >
              <Text style={[styles.languageText, language === 'en' && styles.languageTextActive]}>
                {t('english')}
              </Text>
              {language === 'en' && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {t('about')}
          </Text>

          <View style={styles.card}>
            <View style={styles.aboutRow}>
              <Text style={styles.aboutLabel}>{t('version')}</Text>
              <Text style={styles.aboutValue}>{APP_VERSION}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <AppNavigator/>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 110,
  },

  section: {
    marginBottom: 25,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#17191C',
    marginBottom: 13,
  },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },

  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  settingInfo: {
    flex: 1,
    marginRight: 12,
  },

  settingLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#17191C',
    marginBottom: 4,
  },

  settingDescription: {
    fontSize: 12,
    color: '#969BA3',
    lineHeight: 16,
  },

  infoBox: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 12,
  },

  infoTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#17191C',
    marginBottom: 4,
  },

  infoText: {
    fontSize: 12,
    color: '#5D63E8',
    lineHeight: 18,
  },

  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  aboutLabel: {
    fontSize: 14,
    color: '#17191C',
  },

  aboutValue: {
    fontSize: 14,
    color: '#969BA3',
  },

  languageOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F1F3',
  },

  languageOptionActive: {
    backgroundColor: '#F3F4F6',
  },

  languageText: {
    fontSize: 15,
    color: '#17191C',
  },

  languageTextActive: {
    color: '#5D63E8',
    fontWeight: '600',
  },

  checkmark: {
    fontSize: 18,
    color: '#5D63E8',
    fontWeight: '700',
  },
});

export default SettingsScreen;
