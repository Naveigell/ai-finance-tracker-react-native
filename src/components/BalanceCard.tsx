import {StyleSheet, Text, TouchableOpacity, View} from "react-native";
import React, {useCallback, useState} from "react";
import {db} from "../database/database.ts";
import {useFocusEffect} from "@react-navigation/native";
import FeatureNotImplementedModal from "./FeatureNotImplementedModal.tsx";

const styles = StyleSheet.create({
    balanceCard: {
        backgroundColor: '#17191C',
        borderRadius: 24,
        padding: 22,
        marginBottom: 26,
    },

    balanceHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    balanceLabel: {
        color: '#A8ADB5',
        fontSize: 14,
    },

    eyeIcon: {
        color: '#FFFFFF',
        fontSize: 15,
    },

    balance: {
        color: '#FFFFFF',
        fontSize: 31,
        fontWeight: '700',
        marginTop: 8,
    },

    balanceUpdated: {
        color: '#777D86',
        fontSize: 12,
        marginTop: 5,
    },

    balanceDivider: {
        height: 1,
        backgroundColor: '#34373C',
        marginVertical: 20,
    },

    balanceSummary: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },

    summaryItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },

    summaryIconIncome: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: '#DDF7E8',
        justifyContent: 'center',
        alignItems: 'center',
    },

    summaryIconExpense: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: '#FFE4E4',
        justifyContent: 'center',
        alignItems: 'center',
    },

    summaryLabel: {
        color: '#858B94',
        fontSize: 11,
    },

    summaryAmount: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '600',
        marginTop: 2,
    },
});

export default function BalanceCard() {
    const [totalIncome, setTotalIncome] = useState(0);
    const [totalExpense, setTotalExpense] = useState(0);
    const [balance, setBalance] = useState(0);
    const [modalVisible, setModalVisible] = useState(false);

    useFocusEffect(
        useCallback(() => {
            let isMounted = true;

            const fetchBalanceData = async () => {
                try {
                    const incomeResult = await db.execute(`
                    SELECT SUM(t.amount) as total
                    FROM transactions t
                    JOIN categories c ON t.category_id = c.id
                    JOIN category_types ct ON c.category_type_id = ct.id
                    WHERE ct.name = 'pemasukan'
                `);

                    const expenseResult = await db.execute(`
                    SELECT SUM(t.amount) as total
                    FROM transactions t
                    JOIN categories c ON t.category_id = c.id
                    JOIN category_types ct ON c.category_type_id = ct.id
                    WHERE ct.name = 'pengeluaran'
                `);

                    console.log('Income result:', incomeResult.rows);
                    console.log('Expense result:', expenseResult.rows);

                    let income = incomeResult.rows?.[0]?.total || 0;
                    let expense = expenseResult.rows?.[0]?.total || 0;

                    income  = Number(income);
                    expense = Number(expense);

                    console.log('Calculated income:', income, 'expense:', expense);

                    if (isMounted) {
                        setTotalIncome(income);
                        setTotalExpense(expense);
                        setBalance(income - expense);
                    }
                } catch (error) {
                    console.error('Error fetching balance data:', error);
                }
            };

            fetchBalanceData();

            return () => {
                isMounted = false;
            };
        }, [])
    );


    const formatCurrency = (amount: number) => {
        return `Rp ${Math.abs(amount).toLocaleString('id-ID')}`;
    };

    return (
        <View style={styles.balanceCard}>
            <View style={styles.balanceHeader}>
                <Text style={styles.balanceLabel}>Total Balance</Text>

                <TouchableOpacity onPress={() => setModalVisible(true)}>
                    <Text style={styles.eyeIcon}>◉</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.balance}>
                {formatCurrency(balance)}
            </Text>

            <Text style={styles.balanceUpdated}>
                Updated just now
            </Text>

            <View style={styles.balanceDivider} />

            <View style={styles.balanceSummary}>
                <View style={styles.summaryItem}>
                    <View style={styles.summaryIconIncome}>
                        <Text>↑</Text>
                    </View>

                    <View>
                        <Text style={styles.summaryLabel}>
                            Income
                        </Text>
                        <Text style={styles.summaryAmount}>
                            {formatCurrency(totalIncome)}
                        </Text>
                    </View>
                </View>

                <View style={styles.summaryItem}>
                    <View style={styles.summaryIconExpense}>
                        <Text>↓</Text>
                    </View>

                    <View>
                        <Text style={styles.summaryLabel}>
                            Expense
                        </Text>
                        <Text style={styles.summaryAmount}>
                            {formatCurrency(totalExpense)}
                        </Text>
                    </View>
                </View>
            </View>

            <FeatureNotImplementedModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
            />
        </View>
    );
}
