import {StyleSheet, Text, TouchableOpacity, View} from "react-native";
import React, {useState} from "react";
import {useNavigation} from "@react-navigation/native";
import FeatureNotImplementedModal from "./FeatureNotImplementedModal.tsx";
import {useTranslation} from 'react-i18next';

const styles = StyleSheet.create({
    quickActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },

    quickAction: {
        alignItems: 'center',
        width: '23%',
    },

    quickActionIcon: {
        width: 55,
        height: 55,
        borderRadius: 18,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },

    quickActionIconText: {
        fontSize: 22,
        color: '#17191C',
        fontWeight: '500',
    },

    quickActionLabel: {
        fontSize: 12,
        color: '#555B64',
        textAlign: 'center',
    },

    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#17191C',
        marginBottom: 13,
    },

    section: {
        marginBottom: 25,
    },
});

type QuickActionProps = {
    icon: string;
    label: string;
    onPress: () => void;
};

const QuickAction = ({
    icon,
    label,
    onPress,
}: QuickActionProps) => {
    const {t} = useTranslation();

    return (
        <TouchableOpacity
            style={styles.quickAction}
            onPress={onPress}
        >
            <View style={styles.quickActionIcon}>
                <Text style={styles.quickActionIconText}>
                    {icon}
                </Text>
            </View>

            <Text style={styles.quickActionLabel}>
                {t(label)}
            </Text>
        </TouchableOpacity>
    );
};

export default function QuickActions() {
    const {t} = useTranslation();
    const navigation = useNavigation();
    const [modalVisible, setModalVisible] = useState(false);

    return (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>
                {t('quickAccess')}
            </Text>

            <View style={styles.quickActions}>
                <QuickAction
                    icon="+"
                    label="add"
                    onPress={() => {
                        navigation.navigate('AddTransaction' as never);
                    }}
                />

                <QuickAction
                    icon="↗"
                    label="transfer"
                    onPress={() => setModalVisible(true)}
                />

                <QuickAction
                    icon="▥"
                    label="analytics"
                    onPress={() => setModalVisible(true)}
                />

                <QuickAction
                    icon="✦"
                    label="aiInsight"
                    onPress={() => setModalVisible(true)}
                />
            </View>

            <FeatureNotImplementedModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
            />
        </View>
    );
}