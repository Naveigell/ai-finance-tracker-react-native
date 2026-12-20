import React, {useCallback, useState, useEffect} from 'react';
import {
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ScrollView,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';

import {Colors} from '../styles/colors.ts';
import {db} from '../database/database.ts';
import {
    CategoryType,
    CategoryTypeHelper,
} from '../enums/category_type.ts';

interface DailyData {
    date: string;
    income: number;
    expense: number;
}

interface Transaction {
    id: number;
    description: string;
    amount: number;
    category: string;
    category_type: string;
    transaction_date: string;
}

const CalendarScreen = () => {
    const navigation = useNavigation<any>();
    const {t} = useTranslation();

    const [currentDate, setCurrentDate] = useState(new Date());
    const [dailyData, setDailyData] = useState<Record<string, DailyData>>({});
    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const [selectedDateTransactions, setSelectedDateTransactions] = useState<Transaction[]>([]);

    useFocusEffect(
        useCallback(() => {
            fetchMonthlyData();
        }, [currentDate]),
    );

    const fetchMonthlyData = async () => {
        try {
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth();
            const startDate = new Date(year, month, 1);
            const endDate = new Date(year, month + 1, 0);

            const result = await db.execute(`
        SELECT
          t.transaction_date,
          t.amount,
          ct.name AS category_type
        FROM transactions t
        JOIN categories c ON t.category_id = c.id
        JOIN category_types ct ON c.category_type_id = ct.id
        WHERE t.transaction_date >= ? AND t.transaction_date <= ?
        ORDER BY t.transaction_date
      `, [startDate.toISOString(), endDate.toISOString()]);

            const dataMap: Record<string, DailyData> = {};

            (result.rows || []).forEach((row: any) => {
                const date = new Date(row.transaction_date);
                const dateKey = date.toISOString().split('T')[0];

                if (!dataMap[dateKey]) {
                    dataMap[dateKey] = {date: dateKey, income: 0, expense: 0};
                }

                const isIncome = row.category_type === CategoryTypeHelper.label(CategoryType.INCOME);
                if (isIncome) {
                    dataMap[dateKey].income += row.amount;
                } else {
                    dataMap[dateKey].expense += row.amount;
                }
            });

            setDailyData(dataMap);
        } catch (error) {
            console.error('Error fetching monthly data:', error);
        }
    };

    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        return new Date(year, month, 1).getDay();
    };

    const getMonthName = (date: Date) => {
        return date.toLocaleDateString('id-ID', {month: 'long', year: 'numeric'});
    };

    const formatCurrency = (amount: number) => {
        return `Rp ${Math.abs(amount).toLocaleString('id-ID')}`;
    };

    const navigateMonth = (direction: number) => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() + direction);
        setCurrentDate(newDate);
        setSelectedDate(null);
        setSelectedDateTransactions([]);
    };

    const fetchTransactionsForDate = async (date: string) => {
        try {
            const startDate = new Date(date);
            startDate.setHours(0, 0, 0, 0);
            const endDate = new Date(date);
            endDate.setHours(23, 59, 59, 999);

            const result = await db.execute(`
                SELECT
                    t.id,
                    t.description,
                    t.amount,
                    t.transaction_date,
                    c.name AS category,
                    ct.name AS category_type
                FROM transactions t
                JOIN categories c ON t.category_id = c.id
                JOIN category_types ct ON c.category_type_id = ct.id
                WHERE t.transaction_date >= ? AND t.transaction_date <= ?
                ORDER BY t.transaction_date DESC
            `, [startDate.toISOString(), endDate.toISOString()]);

            const transactions: Transaction[] = (result.rows || []).map((row: any) => ({
                id: Number(row.id),
                description: row.description,
                amount: Number(row.amount),
                category: row.category,
                category_type: row.category_type,
                transaction_date: row.transaction_date,
            }));

            setSelectedDateTransactions(transactions);
        } catch (error) {
            console.error('Error fetching transactions for date:', error);
        }
    };

    const renderCalendar = () => {
        const daysInMonth = getDaysInMonth(currentDate);
        const firstDay = getFirstDayOfMonth(currentDate);
        const days = [];

        // Day headers
        const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
        const headerRow = (
            <View style={styles.weekRow}>
                {dayNames.map((day, index) => (
                    <View key={index} style={styles.dayHeader}>
                        <Text style={styles.dayHeaderText}>{day}</Text>
                    </View>
                ))}
            </View>
        );

        // Empty cells for days before the first day of the month
        for (let i = 0; i < firstDay; i++) {
            days.push(<View key={`empty-${i}`} style={styles.dayCell} />);
        }

        // Days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
            const dateKey = date.toISOString().split('T')[0];
            const dayData = dailyData[dateKey];
            const isSelected = selectedDate === dateKey;
            const isToday = new Date().toISOString().split('T')[0] === dateKey;

            days.push(
                <TouchableOpacity
                    key={day}
                    style={[
                        styles.dayCell,
                        isSelected && styles.dayCellSelected,
                        isToday && styles.dayCellToday,
                    ]}
                    onPress={() => {
                        setSelectedDate(dateKey);
                        fetchTransactionsForDate(dateKey);
                    }}
                >
                    <Text style={[
                        styles.dayNumber,
                        isSelected && styles.dayNumberSelected,
                        isToday && styles.dayNumberToday,
                    ]}>
                        {day}
                    </Text>
                    {dayData && (dayData.income > 0 || dayData.expense > 0) && (
                        <View style={styles.dayIndicators}>
                            {dayData.income > 0 && (
                                <View style={styles.incomeIndicator} />
                            )}
                            {dayData.expense > 0 && (
                                <View style={styles.expenseIndicator} />
                            )}
                        </View>
                    )}
                </TouchableOpacity>
            );
        }

        return (
            <View style={styles.calendarContainer}>
                {headerRow}
                <View style={styles.daysGrid}>{days}</View>
            </View>
        );
    };

    const renderSelectedDateDetails = () => {
        if (!selectedDate || !dailyData[selectedDate]) {
            return null;
        }

        const data = dailyData[selectedDate];
        const date = new Date(selectedDate);
        const formattedDate = date.toLocaleDateString('id-ID', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });

        return (
            <View style={styles.detailsCard}>
                <Text style={styles.detailsDate}>{formattedDate}</Text>
                <View style={styles.detailsRow}>
                    <Text style={styles.detailsLabel}>{t('income')}</Text>
                    <Text style={[styles.detailsValue, styles.incomeText]}>
                        +{formatCurrency(data.income)}
                    </Text>
                </View>
                <View style={styles.detailsRow}>
                    <Text style={styles.detailsLabel}>{t('expense')}</Text>
                    <Text style={[styles.detailsValue, styles.expenseText]}>
                        -{formatCurrency(data.expense)}
                    </Text>
                </View>
                <View style={[styles.detailsRow, styles.detailsRowBorder]}>
                    <Text style={[styles.detailsLabel, styles.detailsLabelBold]}>
                        {t('netBalance')}
                    </Text>
                    <Text style={[
                        styles.detailsValue,
                        styles.detailsValueBold,
                        (data.income - data.expense) >= 0 ? styles.incomeText : styles.expenseText,
                    ]}>
                        {(data.income - data.expense) >= 0 ? '+' : '-'}
                        {formatCurrency(data.income - data.expense)}
                    </Text>
                </View>

                {/* Transaction List */}
                {selectedDateTransactions.length > 0 && (
                    <View style={styles.transactionListContainer}>
                        <Text style={styles.transactionListHeader}>{t('transactions')}</Text>
                        {selectedDateTransactions.map((transaction) => {
                            const isIncome = transaction.category_type === CategoryTypeHelper.label(CategoryType.INCOME);
                            const transactionDate = new Date(transaction.transaction_date);
                            const formattedTime = transactionDate.toLocaleTimeString('id-ID', {
                                hour: '2-digit',
                                minute: '2-digit',
                            });

                            return (
                                <TouchableOpacity
                                    key={transaction.id}
                                    style={styles.transactionListItem}
                                    onPress={() => navigation.navigate('EditTransaction', {transaction})}
                                >
                                    <View style={styles.transactionListInfo}>
                                        <Text style={styles.transactionListTitle}>{transaction.description}</Text>
                                        <Text style={styles.transactionListMeta}>
                                            {transaction.category} • {formattedTime}
                                        </Text>
                                    </View>
                                    <Text style={[
                                        styles.transactionListAmount,
                                        isIncome ? styles.incomeText : styles.expenseText,
                                    ]}>
                                        {isIncome ? '+' : '-'}
                                        {formatCurrency(transaction.amount)}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.backButtonText}>‹</Text>
                </TouchableOpacity>

                <Text style={styles.headerTitle}>{t('calendar')}</Text>

                <View style={styles.headerSpacer} />
            </View>

            {/* Month Navigation */}
            <View style={styles.monthNavigation}>
                <TouchableOpacity
                    style={styles.navButton}
                    onPress={() => navigateMonth(-1)}
                >
                    <Text style={styles.navButtonText}>‹</Text>
                </TouchableOpacity>

                <Text style={styles.monthTitle}>{getMonthName(currentDate)}</Text>

                <TouchableOpacity
                    style={styles.navButton}
                    onPress={() => navigateMonth(1)}
                >
                    <Text style={styles.navButtonText}>›</Text>
                </TouchableOpacity>
            </View>

            {/* Calendar */}
            <ScrollView 
                style={styles.scrollView} 
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {renderCalendar()}

                {/* Legend */}
                <View style={styles.legend}>
                    <View style={styles.legendItem}>
                        <View style={styles.incomeIndicator} />
                        <Text style={styles.legendText}>{t('income')}</Text>
                    </View>
                    <View style={styles.legendItem}>
                        <View style={styles.expenseIndicator} />
                        <Text style={styles.legendText}>{t('expense')}</Text>
                    </View>
                </View>

                {/* Selected Date Details */}
                {renderSelectedDateDetails()}
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },

    /* Header */
    header: {
        height: 60,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    backButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: Colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },

    backButtonText: {
        fontSize: 32,
        lineHeight: 32,
        color: '#17191C',
        marginTop: -3,
    },

    headerTitle: {
        fontSize: 19,
        fontWeight: '700',
        color: '#17191C',
    },

    headerSpacer: {
        width: 40,
    },

    /* Month Navigation */
    monthNavigation: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
    },

    navButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: Colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },

    navButtonText: {
        fontSize: 28,
        color: '#17191C',
    },

    monthTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#17191C',
    },

    /* Calendar */
    scrollView: {
        flex: 1,
    },

    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },

    calendarContainer: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 15,
        marginBottom: 15,
    },

    weekRow: {
        flexDirection: 'row',
        marginBottom: 10,
    },

    dayHeader: {
        flex: 1,
        alignItems: 'center',
    },

    dayHeaderText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#969BA3',
    },

    daysGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },

    dayCell: {
        width: '14.28%',
        aspectRatio: 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        marginBottom: 5,
    },

    dayCellSelected: {
        backgroundColor: Colors.primary,
    },

    dayCellToday: {
        borderWidth: 2,
        borderColor: Colors.primary,
    },

    dayNumber: {
        fontSize: 14,
        fontWeight: '600',
        color: '#17191C',
    },

    dayNumberSelected: {
        color: '#FFFFFF',
    },

    dayNumberToday: {
        color: Colors.primary,
    },

    dayIndicators: {
        flexDirection: 'row',
        gap: 2,
        marginTop: 2,
    },

    incomeIndicator: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: Colors.income,
    },

    expenseIndicator: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: Colors.expense,
    },

    /* Legend */
    legend: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 20,
        marginBottom: 15,
    },

    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },

    legendText: {
        fontSize: 13,
        color: '#555B63',
    },

    /* Details Card */
    detailsCard: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
    },

    detailsDate: {
        fontSize: 16,
        fontWeight: '700',
        color: '#17191C',
        marginBottom: 12,
    },

    detailsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
    },

    detailsRowBorder: {
        borderTopWidth: 1,
        borderTopColor: '#F0F1F3',
        marginTop: 4,
        paddingTop: 12,
    },

    detailsLabel: {
        fontSize: 13,
        color: '#969BA3',
        fontWeight: '500',
    },

    detailsLabelBold: {
        color: '#17191C',
        fontWeight: '700',
    },

    detailsValue: {
        fontSize: 14,
        fontWeight: '600',
    },

    detailsValueBold: {
        fontSize: 16,
    },

    incomeText: {
        color: Colors.income,
    },

    expenseText: {
        color: Colors.expense,
    },

    /* Transaction List */
    transactionListContainer: {
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#F0F1F3',
    },

    transactionListHeader: {
        fontSize: 14,
        fontWeight: '600',
        color: '#17191C',
        marginBottom: 12,
    },

    transactionListItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F1F3',
    },

    transactionListInfo: {
        flex: 1,
    },

    transactionListTitle: {
        fontSize: 13,
        fontWeight: '600',
        color: '#17191C',
    },

    transactionListMeta: {
        fontSize: 11,
        color: '#969BA3',
        marginTop: 2,
    },

    transactionListAmount: {
        fontSize: 13,
        fontWeight: '600',
    },
});

export default CalendarScreen;
