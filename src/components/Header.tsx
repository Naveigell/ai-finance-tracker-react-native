import React, {useState} from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import {Colors} from "../styles/colors.ts";
import FeatureNotImplementedModal from "./FeatureNotImplementedModal.tsx";
import {useTranslation} from 'react-i18next';

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 12,
        paddingBottom: 22,
    },

    greeting: {
        fontSize: 14,
        color: '#8A8F98',
        marginBottom: 3,
    },

    username: {
        fontSize: 24,
        fontWeight: '700',
        color: '#17191C',
    },

    profileButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#17191C',
        justifyContent: 'center',
        alignItems: 'center',
    },

    profileText: {
        color: Colors.surface,
        fontSize: 17,
        fontWeight: '700',
    },
});

export default function HeaderComponent() {
    const {t} = useTranslation();
    const [modalVisible, setModalVisible] = useState(false);

    // Calculate the greeting based on the current system hour
    const getGreeting = () => {
        const hour = new Date().getHours();

        if (hour >= 5 && hour < 12) {
            return t('goodMorning');
        } else if (hour >= 12 && hour < 17) {
            return t('goodAfternoon');
        } else if (hour >= 17 && hour < 22) {
            return t('goodEvening');
        } else {
            return t('goodNight');
        }
    };

    return (
        <View style={styles.header}>
            <View>
                {/* Dynamic greeting replacing the hardcoded text */}
                <Text style={styles.greeting}>{t('hello')}</Text>
                <Text style={styles.username}>{getGreeting()}</Text>
            </View>

            <TouchableOpacity
                style={styles.profileButton}
                onPress={() => setModalVisible(true)}
            >
                <Text style={styles.profileText}>👤</Text>
            </TouchableOpacity>

            <FeatureNotImplementedModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
            />
        </View>
    );
}
