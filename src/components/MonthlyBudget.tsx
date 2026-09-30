import {StyleSheet, Text, TouchableOpacity, View} from "react-native";
import React, {useState} from "react";
import {Colors} from "../styles/colors.ts";
import FeatureNotImplementedModal from "./FeatureNotImplementedModal.tsx";

const styles = StyleSheet.create({
    section: {
        marginBottom: 25,
    },

    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 13,
    },

    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#17191C',
        marginBottom: 13,
    },

    seeAll: {
        color: Colors.primary,
        fontSize: 13,
        fontWeight: '600',
    },

    budgetCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 18,
    },

    budgetTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    budgetLabel: {
        fontSize: 12,
        color: '#8A8F98',
        marginBottom: 5,
    },

    budgetAmount: {
        fontSize: 17,
        fontWeight: '700',
        color: '#17191C',
    },

    budgetLimit: {
        color: '#8A8F98',
        fontWeight: '400',
        fontSize: 12,
    },

    budgetPercentage: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.primary,
    },

    progressBackground: {
        height: 8,
        borderRadius: 4,
        backgroundColor: '#ECEEF2',
        marginTop: 17,
        overflow: 'hidden',
    },

    progress: {
        height: '100%',
        backgroundColor: Colors.primary,
        borderRadius: 4,
    },

    budgetRemaining: {
        fontSize: 11,
        color: '#8A8F98',
        marginTop: 8,
    },
});

export default function MonthlyBudget() {
    const [modalVisible, setModalVisible] = useState(false);

    return (
        <View style={styles.section}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                    Monthly Budget
                </Text>

                <TouchableOpacity onPress={() => setModalVisible(true)}>
                    <Text style={styles.seeAll}>View</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.budgetCard}>
                <View style={styles.budgetTop}>
                    <View>
                        <Text style={styles.budgetLabel}>
                            September spending
                        </Text>
                        <Text style={styles.budgetAmount}>
                            Rp 2.260.000
                            <Text style={styles.budgetLimit}>
                                {' '} / Rp 4.000.000
                            </Text>
                        </Text>
                    </View>

                    <Text style={styles.budgetPercentage}>
                        56%
                    </Text>
                </View>

                <View style={styles.progressBackground}>
                    <View
                        style={[
                            styles.progress,
                            { width: '56%' },
                        ]}
                    />
                </View>

                <Text style={styles.budgetRemaining}>
                    Rp 1.740.000 remaining
                </Text>
            </View>

            <FeatureNotImplementedModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
            />
        </View>
    );
}