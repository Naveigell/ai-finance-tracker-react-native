import {StyleSheet, Text, TouchableOpacity, View} from "react-native";
import React, {useState} from "react";
import FeatureNotImplementedModal from "./FeatureNotImplementedModal.tsx";

const styles = StyleSheet.create({
    aiCard: {
        backgroundColor: '#EEEFFF',
        borderRadius: 20,
        padding: 18,
        flexDirection: 'row',
        alignItems: 'flex-start',
    },

    aiIcon: {
        width: 42,
        height: 42,
        borderRadius: 14,
        backgroundColor: '#5D63E8',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 13,
    },

    aiIconText: {
        color: '#FFFFFF',
        fontSize: 20,
    },

    aiContent: {
        flex: 1,
    },

    aiTitle: {
        color: '#17191C',
        fontSize: 14,
        fontWeight: '700',
        marginBottom: 5,
    },

    aiDescription: {
        color: '#636874',
        fontSize: 12,
        lineHeight: 18,
    },

    aiAction: {
        color: '#5D63E8',
        fontSize: 12,
        fontWeight: '600',
        marginTop: 8,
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
});

export default function AiInsightCard() {
    const [modalVisible, setModalVisible] = useState(false);

    return (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>
                AI Insight
            </Text>

            <TouchableOpacity
                style={styles.aiCard}
                onPress={() => setModalVisible(true)}
            >
                <View style={styles.aiIcon}>
                    <Text style={styles.aiIconText}>✦</Text>
                </View>

                <View style={styles.aiContent}>
                    <Text style={styles.aiTitle}>
                        Your spending insight
                    </Text>

                    <Text style={styles.aiDescription}>
                        Food spending is 18% higher than your
                        average this month.
                    </Text>

                    <Text style={styles.aiAction}>
                        View analysis →
                    </Text>
                </View>
            </TouchableOpacity>

            <FeatureNotImplementedModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
            />
        </View>
    );
}