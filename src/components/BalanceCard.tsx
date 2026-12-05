import {StyleSheet, Text, TouchableOpacity, View, Modal, TextInput, Alert} from "react-native";
import React, {useCallback, useState} from "react";
import {db} from "../database/database.ts";
import {useFocusEffect} from "@react-navigation/native";
import FeatureNotImplementedModal from "./FeatureNotImplementedModal.tsx";
import {
    getMonthlyBalanceByYearMonth,
    syncMonthlyBalanceWithTransactions,
    updateMonthlyBalance,
    MonthlyBalance
} from "../database/repository/monthlyBalanceRepository.ts";
import {
    exportTransactionsToCSV,
    importTransactionsFromCSV,
    exportMonthlyBalancesToCSV
} from "../services/csvService.ts";
import RNFS from 'react-native-fs';
import {pick} from '@react-native-documents/picker';
import {useTranslation} from 'react-i18next';

const styles = StyleSheet.create({
    balanceCard: {
        backgroundColor: '#17191C',
        borderRadius: 24,
        padding: 22,
        marginBottom: 26,
    },

    monthSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 15,
    },

    monthButton: {
        backgroundColor: '#2A2D32',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 8,
    },

    monthButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
    },

    currentMonth: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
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

    modalContainer: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },

    modalContent: {
        backgroundColor: '#1E2126',
        borderRadius: 20,
        padding: 24,
        width: '90%',
        maxWidth: 400,
    },

    modalTitle: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 20,
    },

    input: {
        backgroundColor: '#2A2D32',
        borderRadius: 12,
        padding: 15,
        color: '#FFFFFF',
        fontSize: 16,
        marginBottom: 15,
    },

    inputLabel: {
        color: '#A8ADB5',
        fontSize: 14,
        marginBottom: 8,
    },

    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
    },

    modalButton: {
        flex: 1,
        padding: 15,
        borderRadius: 12,
        alignItems: 'center',
    },

    cancelButton: {
        backgroundColor: '#2A2D32',
        marginRight: 10,
    },

    saveButton: {
        backgroundColor: '#4CAF50',
        marginLeft: 10,
    },

    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },

    actionButtons: {
        marginTop: 15,
    },

    actionButtonsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },

    actionButton: {
        flex: 1,
        backgroundColor: '#2A2D32',
        padding: 12,
        borderRadius: 10,
        alignItems: 'center',
        marginHorizontal: 4,
    },

    actionButtonText: {
        color: '#FFFFFF',
        fontSize: 12,
    },
});

export default function BalanceCard() {
    const {t} = useTranslation();
    const [totalIncome, setTotalIncome] = useState(0);
    const [totalExpense, setTotalExpense] = useState(0);
    const [balance, setBalance] = useState(0);
    const [modalVisible, setModalVisible] = useState(false);
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [monthlyBalance, setMonthlyBalance] = useState<MonthlyBalance | null>(null);
    const [editBalance, setEditBalance] = useState('');
    const [editNote, setEditNote] = useState('');

    useFocusEffect(
        useCallback(() => {
            let isMounted = true;

            const fetchBalanceData = async () => {
                try {
                    const year = currentDate.getFullYear();
                    const month = currentDate.getMonth() + 1;

                    const monthlyData = await getMonthlyBalanceByYearMonth(year, month);
                    
                    if (monthlyData && isMounted) {
                        setMonthlyBalance(monthlyData);
                        setTotalIncome(monthlyData.total_income);
                        setTotalExpense(monthlyData.total_expense);
                        setBalance(monthlyData.balance);
                    } else {
                        const incomeResult = await db.execute(`
                        SELECT SUM(t.amount) as total
                        FROM transactions t
                        JOIN categories c ON t.category_id = c.id
                        JOIN category_types ct ON c.category_type_id = ct.id
                        WHERE ct.name = 'pemasukan'
                        AND strftime('%Y', t.transaction_date) = ?
                        AND strftime('%m', t.transaction_date) = ?
                    `, [String(year), String(month).padStart(2, '0')]);

                        const expenseResult = await db.execute(`
                        SELECT SUM(t.amount) as total
                        FROM transactions t
                        JOIN categories c ON t.category_id = c.id
                        JOIN category_types ct ON c.category_type_id = ct.id
                        WHERE ct.name = 'pengeluaran'
                        AND strftime('%Y', t.transaction_date) = ?
                        AND strftime('%m', t.transaction_date) = ?
                    `, [String(year), String(month).padStart(2, '0')]);

                        let income = incomeResult.rows?.[0]?.total || 0;
                        let expense = expenseResult.rows?.[0]?.total || 0;

                        income = Number(income);
                        expense = Number(expense);

                        if (isMounted) {
                            setTotalIncome(income);
                            setTotalExpense(expense);
                            setBalance(income - expense);
                        }
                    }
                } catch (error) {
                    console.error('Error fetching balance data:', error);
                }
            };

            fetchBalanceData();

            return () => {
                isMounted = false;
            };
        }, [currentDate])
    );


    const formatCurrency = (amount: number) => {
        return `Rp ${Math.abs(amount).toLocaleString('id-ID')}`;
    };

    const getMonthName = (date: Date) => {
        return date.toLocaleString('id-ID', { month: 'long', year: 'numeric' });
    };

    const handlePreviousMonth = () => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() - 1);
        setCurrentDate(newDate);
    };

    const handleNextMonth = () => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() + 1);
        setCurrentDate(newDate);
    };

    const handleSyncWithTransactions = async () => {
        try {
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth() + 1;
            const synced = await syncMonthlyBalanceWithTransactions(year, month);
            setMonthlyBalance(synced);
            setTotalIncome(synced.total_income);
            setTotalExpense(synced.total_expense);
            setBalance(synced.balance);
            Alert.alert(t('success'), t('syncSuccessful'));
        } catch (error) {
            console.error('Error syncing balance:', error);
            Alert.alert(t('error'), t('syncFailed'));
        }
    };

    const handleEditBalance = () => {
        setEditBalance(String(balance));
        setEditNote(monthlyBalance?.note || '');
        setEditModalVisible(true);
    };

    const handleSaveBalance = async () => {
        try {
            if (!monthlyBalance) {
                Alert.alert(t('error'), 'No monthly balance record found');
                return;
            }

            const newBalance = parseFloat(editBalance);
            if (isNaN(newBalance)) {
                Alert.alert(t('error'), 'Invalid balance amount');
                return;
            }

            const updated = await updateMonthlyBalance(monthlyBalance.id!, {
                balance: newBalance,
                note: editNote,
            });

            if (updated) {
                setMonthlyBalance(updated);
                setBalance(updated.balance);
                setEditModalVisible(false);
                Alert.alert(t('success'), t('balanceUpdated'));
            }
        } catch (error) {
            console.error('Error updating balance:', error);
            Alert.alert(t('error'), 'Failed to update balance');
        }
    };

    const handleExportTransactions = async () => {
        try {
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth() + 1;
            const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
            const endDate = `${year}-${String(month).padStart(2, '0')}-31`;

            const filePath = await exportTransactionsToCSV(startDate, endDate);
            Alert.alert(t('exportSuccessful'), `File saved to: ${filePath}`);
        } catch (error: any) {
            console.error('Error exporting:', error);
            Alert.alert(t('exportFailed'), error.message || 'Failed to export transactions');
        }
    };

    const handleImportTransactions = async () => {
        try {
            const result = await pick({
                allowMultipleSelection: false,
                type: ['text/csv'],
            });

            const filePath = result[0].uri;
            const importedCount = await importTransactionsFromCSV(filePath);
            Alert.alert(t('importSuccessful'), `${importedCount} transactions imported`);
            
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth() + 1;
            await syncMonthlyBalanceWithTransactions(year, month);
        } catch (error: any) {
            if (error?.code === 'CANCELLED') {
                return;
            }
            console.error('Error importing:', error);
            Alert.alert(t('importFailed'), error.message || 'Failed to import transactions');
        }
    };

    const handleExportBalances = async () => {
        try {
            const filePath = await exportMonthlyBalancesToCSV();
            Alert.alert(t('exportSuccessful'), `File saved to: ${filePath}`);
        } catch (error: any) {
            console.error('Error exporting balances:', error);
            Alert.alert(t('exportFailed'), error.message || 'Failed to export monthly balances');
        }
    };

    return (
        <View style={styles.balanceCard}>
            <View style={styles.monthSelector}>
                <TouchableOpacity style={styles.monthButton} onPress={handlePreviousMonth}>
                    <Text style={styles.monthButtonText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.currentMonth}>{getMonthName(currentDate)}</Text>
                <TouchableOpacity style={styles.monthButton} onPress={handleNextMonth}>
                    <Text style={styles.monthButtonText}>→</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.balanceHeader}>
                <Text style={styles.balanceLabel}>{t('monthlyBalance')}</Text>

                <TouchableOpacity onPress={() => setModalVisible(true)}>
                    <Text style={styles.eyeIcon}>◉</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.balance}>
                {formatCurrency(balance)}
            </Text>

            <Text style={styles.balanceUpdated}>
                {t('updatedJustNow')}
            </Text>

            <View style={styles.balanceDivider} />

            <View style={styles.balanceSummary}>
                <View style={styles.summaryItem}>
                    <View style={styles.summaryIconIncome}>
                        <Text>↑</Text>
                    </View>

                    <View>
                        <Text style={styles.summaryLabel}>
                            {t('income')}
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
                            {t('expense')}
                        </Text>
                        <Text style={styles.summaryAmount}>
                            {formatCurrency(totalExpense)}
                        </Text>
                    </View>
                </View>
            </View>

            <View style={styles.actionButtons}>
                <View style={styles.actionButtonsRow}>
                    <TouchableOpacity style={styles.actionButton} onPress={handleSyncWithTransactions}>
                        <Text style={styles.actionButtonText}>{t('sync')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionButton} onPress={handleEditBalance}>
                        <Text style={styles.actionButtonText}>{t('edit')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionButton} onPress={handleExportTransactions}>
                        <Text style={styles.actionButtonText}>{t('export')}</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.actionButtonsRow}>
                    <TouchableOpacity style={styles.actionButton} onPress={handleImportTransactions}>
                        <Text style={styles.actionButtonText}>{t('import')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionButton} onPress={handleExportBalances}>
                        <Text style={styles.actionButtonText}>{t('balances')}</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <FeatureNotImplementedModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
            />

            <Modal
                visible={editModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setEditModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>{t('edit')} {t('monthlyBalance')}</Text>
                        
                        <Text style={styles.inputLabel}>{t('amount')}</Text>
                        <TextInput
                            style={styles.input}
                            value={editBalance}
                            onChangeText={setEditBalance}
                            keyboardType="numeric"
                            placeholder="Enter balance"
                            placeholderTextColor="#666"
                        />

                        <Text style={styles.inputLabel}>{t('note')}</Text>
                        <TextInput
                            style={styles.input}
                            value={editNote}
                            onChangeText={setEditNote}
                            placeholder="Add a note"
                            placeholderTextColor="#666"
                        />

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={() => setEditModalVisible(false)}
                            >
                                <Text style={styles.buttonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.saveButton]}
                                onPress={handleSaveBalance}
                            >
                                <Text style={styles.buttonText}>{t('saveChanges')}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}
