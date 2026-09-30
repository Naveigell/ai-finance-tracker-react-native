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

const SETTINGS_KEY = 'app_mode_settings';

type AppMode = 'online' | 'offline';

const SettingsScreen = () => {
  const insets = useSafeAreaInsets();
  const [appMode, setAppMode] = useState<AppMode>('offline');

  useEffect(() => {
    loadSettings();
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
            App Mode
          </Text>

          <View style={styles.card}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>
                  {capitalizeWords(appMode)} Mode
                </Text>
                <Text style={styles.settingDescription}>
                  {appMode === 'offline' 
                    ? 'Running in offline mode. Model is downloaded locally and no server requests are made.'
                    : 'Running in online mode. AI predictions are made via server API. Sometimes the predictions may be delayed and the service may be unavailable.'}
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
                {appMode === 'offline' ? 'ℹ️ Offline Mode' : 'ℹ️ Online Mode'}
              </Text>
              <Text style={styles.infoText}>
                {appMode === 'offline'
                  ? 'In offline mode, the AI model runs locally on your device. This requires downloading the model once, but ensures privacy and works without internet connection.'
                  : 'In online mode, AI predictions are sent to a server for processing. This provides potentially better accuracy but requires an internet connection.'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            About
          </Text>

          <View style={styles.card}>
            <View style={styles.aboutRow}>
              <Text style={styles.aboutLabel}>Version</Text>
              <Text style={styles.aboutValue}>1.0.0</Text>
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
});

export default SettingsScreen;
