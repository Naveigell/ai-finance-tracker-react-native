import React, {useCallback, useState} from 'react';
import {
    Alert,
    FlatList,
    Modal,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ScrollView,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import {Colors} from '../styles/colors.ts';
import {db} from '../database/database.ts';
import {
    CategoryType,
    CategoryTypeHelper,
} from '../enums/category_type.ts';

const TransactionsScreen = () => {
    const navigation = useNavigation<any>();
    const {t} = useTranslation();

    const [transactions, setTransactions] = useState<any[]>([]);
    const [search, setSearch] = useState('');

    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [selectedTransaction, setSelectedTransaction] =
        useState<any>(null);

    const [filterModalVisible, setFilterModalVisible] = useState(false);
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
    const [showStartPicker, setShowStartPicker] = useState(false);
    const [showEndPicker, setShowEndPicker] = useState(false);

    useFocusEffect(
        useCallback(() => {
            fetchTransactions();
        }, []),
    );

    const fetchTransactions = async () => {
        try {
            const result = await db.execute(`
        SELECT
          t.id,
          t.description,
          t.amount,
          t.prediction_confidence,
          t.prediction_source,
          t.transaction_date,
          t.note,

          c.id AS category_id,
          c.name AS category,

          ct.id AS category_type_id,
          ct.name AS category_type,

          pc.id AS predicted_category_id,
          pc.name AS predicted_category,

          pct.id AS predicted_category_type_id,
          pct.name AS predicted_category_type

        FROM transactions t

        JOIN categories c
          ON t.category_id = c.id

        JOIN category_types ct
          ON c.category_type_id = ct.id

        LEFT JOIN categories pc
          ON t.predicted_category_id = pc.id

        LEFT JOIN category_types pct
          ON pc.category_type_id = pct.id

        ORDER BY
          t.transaction_date DESC,
          t.created_at DESC
      `);

            const categoryMapping: Record<string, string> = {
                Salary: 'gaji',
                Business: 'bisnis',
                Bonus: 'bonus',
                Investment: 'investasi',
                Others: 'lainnya',
                Sales: 'penjualan',

                Shopping: 'belanja',
                Entertainment: 'hiburan',
                Health: 'kesehatan',
                Communication: 'komunikasi',
                Food: 'makanan',
                Education: 'pendidikan',
                Bills: 'tagihan',
                Housing: 'tempat_tinggal',
                Transportation: 'transportasi',
            };

            const categoryIcons: Record<string, string> = {
                gaji: '💵',
                bisnis: '💼',
                bonus: '🎁',
                investasi: '📈',
                lainnya: '📦',
                penjualan: '💳',

                belanja: '🛍️',
                hiburan: '🎮',
                kesehatan: '💊',
                komunikasi: '📞',
                makanan: '🍽️',
                pendidikan: '🎓',
                tagihan: '⚡',
                tempat_tinggal: '🏡',
                transportasi: '🚕',
            };

            const categoryBackgrounds: Record<string, string> = {
                gaji: '#E8F5E9',
                bisnis: '#E8F5E9',
                bonus: '#E8F5E9',
                investasi: '#E8F5E9',
                lainnya: '#E8F5E9',
                penjualan: '#E8F5E9',

                belanja: '#FFEBEE',
                hiburan: '#FFEBEE',
                kesehatan: '#FFEBEE',
                komunikasi: '#FFEBEE',
                makanan: '#FFEBEE',
                pendidikan: '#FFEBEE',
                tagihan: '#FFEBEE',
                tempat_tinggal: '#FFEBEE',
                transportasi: '#FFEBEE',
            };

            const formattedTransactions = (result.rows || []).map(
                (row: any) => {
                    const date = new Date(row.transaction_date);

                    const formattedDate = date.toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                    });

                    const isIncome =
                        row.category_type ===
                        CategoryTypeHelper.label(CategoryType.INCOME);

                    const amount = isIncome ? row.amount : -row.amount;

                    const indonesianCategory =
                        categoryMapping[row.category] || row.category;

                    return {
                        id: row.id,
                        title: row.description,
                        description: row.description,
                        category: row.category,
                        date: formattedDate,
                        amount,
                        icon:
                            categoryIcons[indonesianCategory] || '💳',
                        iconBackground:
                            categoryBackgrounds[indonesianCategory] ||
                            '#F3F4F6',

                        predictedCategoryId:
                        row.predicted_category_id,
                        predictedCategoryTypeId:
                        row.predicted_category_type_id,
                        predictionConfidence:
                        row.prediction_confidence,

                        note: row.note,
                        transactionDate: row.transaction_date,
                    };
                },
            );

            setTransactions(formattedTransactions);
        } catch (error) {
            console.error(
                'Error fetching transactions:',
                error,
            );
        }
    };

    const formatCurrency = (amount: number) => {
        return `Rp ${Math.abs(amount).toLocaleString('id-ID')}`;
    };

    /**
     * Open delete confirmation modal
     */
    const openDeleteModal = (transaction: any) => {
        setSelectedTransaction(transaction);
        setDeleteModalVisible(true);
    };

    /**
     * Close delete confirmation modal
     */
    const closeDeleteModal = () => {
        setDeleteModalVisible(false);
        setSelectedTransaction(null);
    };

    /**
     * Delete transaction from SQLite
     */
    const deleteTransaction = async () => {
        if (!selectedTransaction) {
            return;
        }

        try {
            await db.execute(
                `
          DELETE FROM transactions
          WHERE id = ?
        `,
                [selectedTransaction.id],
            );

            closeDeleteModal();

            // Refresh list
            await fetchTransactions();
        } catch (error) {
            console.error(
                'Error deleting transaction:',
                error,
            );

            closeDeleteModal();

            Alert.alert(
                'Delete Failed',
                'Failed to delete transaction.',
            );
        }
    };

    const filteredTransactions = transactions.filter(transaction => {
        const matchesSearch = transaction.description
            ?.toLowerCase()
            .includes(search.toLowerCase());

        if (!startDate && !endDate) {
            return matchesSearch;
        }

        const transactionDate = new Date(transaction.transactionDate);
        const normalizeDate = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const normalizedTransactionDate = normalizeDate(transactionDate);
        const normalizedStartDate = startDate ? normalizeDate(startDate) : null;
        const normalizedEndDate = endDate ? normalizeDate(endDate) : null;

        const matchesStartDate = !normalizedStartDate || normalizedTransactionDate >= normalizedStartDate;
        const matchesEndDate = !normalizedEndDate || normalizedTransactionDate <= normalizedEndDate;

        return matchesSearch && matchesStartDate && matchesEndDate;
    });

    const totalIncome = filteredTransactions
        .filter(t => t.amount > 0)
        .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = filteredTransactions
        .filter(t => t.amount < 0)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    const netBalance = totalIncome - totalExpense;

    const setPresetRange = (preset: string) => {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        switch (preset) {
            case 'allTime':
                setStartDate(null);
                setEndDate(null);
                break;
            case 'today':
                setStartDate(today);
                setEndDate(today);
                break;
            case 'thisMonth':
                setStartDate(new Date(now.getFullYear(), now.getMonth(), 1));
                setEndDate(new Date(now.getFullYear(), now.getMonth() + 1, 0));
                break;
            case 'lastMonth':
                setStartDate(new Date(now.getFullYear(), now.getMonth() - 1, 1));
                setEndDate(new Date(now.getFullYear(), now.getMonth(), 0));
                break;
            case 'last7Days':
                const sevenDaysAgo = new Date(today);
                sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
                setStartDate(sevenDaysAgo);
                setEndDate(today);
                break;
            case 'last30Days':
                const thirtyDaysAgo = new Date(today);
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                setStartDate(thirtyDaysAgo);
                setEndDate(today);
                break;
        }
    };

    const getActivePreset = () => {
        if (!startDate && !endDate) return 'allTime';

        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const thisMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

        // Normalize dates (ignoring time)
        const normalizeDate = (date: Date) => {
            return new Date(date.getFullYear(), date.getMonth(), date.getDate());
        };

        const normalizedStart = startDate ? normalizeDate(startDate) : null;
        const normalizedEnd = endDate ? normalizeDate(endDate) : null;

        if (normalizedStart && normalizedEnd) {
            // Determine actual start and end (handle flipped dates)
            const actualStart = normalizedStart.getTime() < normalizedEnd.getTime() ? normalizedStart : normalizedEnd;
            const actualEnd = normalizedStart.getTime() < normalizedEnd.getTime() ? normalizedEnd : normalizedStart;

            // Calculate day difference
            const dayDiff = Math.round((actualEnd.getTime() - actualStart.getTime()) / (1000 * 60 * 60 * 24));

            // Check today
            if (actualStart.getTime() === today.getTime() && actualEnd.getTime() === today.getTime()) {
                return 'today';
            }
            // Check this month
            if (actualStart.getTime() === thisMonthStart.getTime() &&
                actualEnd.getTime() === thisMonthEnd.getTime()) {
                return 'thisMonth';
            }
            // Check last month
            if (actualStart.getTime() === lastMonthStart.getTime() &&
                actualEnd.getTime() === lastMonthEnd.getTime()) {
                return 'lastMonth';
            }
            // Check last 7 days (by duration)
            if (dayDiff === 7) {
                return 'last7Days';
            }
            // Check last 30 days (by duration)
            if (dayDiff === 30) {
                return 'last30Days';
            }
        }

        return null;
    };

    const clearFilter = () => {
        setStartDate(null);
        setEndDate(null);
        setFilterModalVisible(false);
    };

    const applyFilter = () => {
        setFilterModalVisible(false);
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const activePreset = getActivePreset();

    /**
     * Right side shown when swiping left
     */
    const renderRightActions = (transaction: any) => {
        return (
            <TouchableOpacity
                style={styles.deleteAction}
                activeOpacity={0.8}
                onPress={() =>
                    openDeleteModal(transaction)
                }
            >
                <Text style={styles.deleteActionIcon}>
                    🗑
                </Text>

                <Text style={styles.deleteActionText}>
                    {t('delete')}
                </Text>
            </TouchableOpacity>
        );
    };

    const renderTransaction = ({
                                   item,
                                   index,
                               }: {
        item: any;
        index: number;
    }) => {
        return (
            <Swipeable
                renderRightActions={() =>
                    renderRightActions(item)
                }
                overshootRight={false}
            >
                <TouchableOpacity
                    activeOpacity={0.7}
                    style={[
                        styles.transaction,
                        index !== filteredTransactions.length - 1 &&
                        styles.transactionBorder,
                    ]}
                    onPress={() => {
                        navigation.navigate('EditTransaction', {
                            transaction: item,
                        });
                    }}
                >
                    <View
                        style={[
                            styles.transactionIcon,
                            {
                                backgroundColor:
                                item.iconBackground,
                            },
                        ]}
                    >
                        <Text style={styles.transactionEmoji}>
                            {item.icon}
                        </Text>
                    </View>

                    <View style={styles.transactionInfo}>
                        <Text
                            style={styles.transactionTitle}
                            numberOfLines={1}
                        >
                            {item.title}
                        </Text>

                        <Text style={styles.transactionDate}>
                            {item.category} • {item.date}
                        </Text>
                    </View>

                    <Text
                        style={[
                            styles.transactionAmount,
                            item.amount > 0
                                ? styles.incomeText
                                : styles.expenseText,
                        ]}
                    >
                        {item.amount > 0 ? '+' : '-'}
                        {formatCurrency(item.amount)}
                    </Text>
                </TouchableOpacity>
            </Swipeable>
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
                    <Text style={styles.backButtonText}>
                        ‹
                    </Text>
                </TouchableOpacity>

                <Text style={styles.headerTitle}>
                    {t('transactions')}
                </Text>

                <View style={styles.headerButtons}>
                    <TouchableOpacity
                        style={styles.calendarButton}
                        onPress={() => navigation.navigate('Calendar')}
                    >
                        <Text style={styles.calendarButtonText}>📅</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.filterButton,
                            (startDate || endDate) && styles.filterButtonActive,
                        ]}
                        onPress={() => setFilterModalVisible(true)}
                    >
                        <Text style={[
                            styles.filterButtonText,
                            (startDate || endDate) && styles.filterButtonTextActive,
                        ]}>
                            {t('filter')}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Search */}
            <View style={styles.searchContainer}>
                <Text style={styles.searchIcon}>
                    ⌕
                </Text>

                <TextInput
                    value={search}
                    onChangeText={setSearch}
                    placeholder={t('searchTransaction')}
                    placeholderTextColor="#969BA3"
                    style={styles.searchInput}
                    clearButtonMode="while-editing"
                />
            </View>

            {/* Transaction List */}
            <FlatList
                data={filteredTransactions}
                keyExtractor={item => String(item.id)}
                renderItem={renderTransaction}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[
                    styles.listContent,
                    filteredTransactions.length === 0 &&
                    styles.emptyListContent,
                ]}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>
                            🔍
                        </Text>

                        <Text style={styles.emptyTitle}>
                            {t('noTransactionsFound')}
                        </Text>

                        <Text style={styles.emptyDescription}>
                            {search
                                ? t('noTransactionsMatch', {search})
                                : t('youHaveNoTransactions')}
                        </Text>
                    </View>
                }
                ListFooterComponent={
                    filteredTransactions.length > 0 ? (
                        <View style={styles.summaryContainer}>
                            <View style={styles.summaryRow}>
                                <Text style={styles.summaryLabel}>
                                    {t('totalIncome')}
                                </Text>
                                <Text style={[styles.summaryValue, styles.incomeText]}>
                                    +{formatCurrency(totalIncome)}
                                </Text>
                            </View>
                            <View style={styles.summaryRow}>
                                <Text style={styles.summaryLabel}>
                                    {t('totalExpense')}
                                </Text>
                                <Text style={[styles.summaryValue, styles.expenseText]}>
                                    -{formatCurrency(totalExpense)}
                                </Text>
                            </View>
                            <View style={[styles.summaryRow, styles.summaryRowBorder]}>
                                <Text style={[styles.summaryLabel, styles.summaryLabelBold]}>
                                    {t('netBalance')}
                                </Text>
                                <Text style={[
                                    styles.summaryValue,
                                    styles.summaryValueBold,
                                    netBalance >= 0 ? styles.incomeText : styles.expenseText,
                                ]}>
                                    {netBalance >= 0 ? '+' : '-'}
                                    {formatCurrency(netBalance)}
                                </Text>
                            </View>
                        </View>
                    ) : null
                }
            />

            {/* Delete Confirmation Modal */}
            <Modal
                visible={deleteModalVisible}
                transparent
                animationType="fade"
                onRequestClose={closeDeleteModal}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalIcon}>
                            <Text style={styles.modalIconText}>
                                🗑
                            </Text>
                        </View>

                        <Text style={styles.modalTitle}>
                            {t('deleteTransactionTitle')}
                        </Text>

                        <Text style={styles.modalDescription}>
                            {t('deleteTransactionConfirmation')}
                        </Text>

                        {selectedTransaction && (
                            <View style={styles.selectedTransaction}>
                                <Text
                                    style={styles.selectedTransactionTitle}
                                    numberOfLines={1}
                                >
                                    {selectedTransaction.description}
                                </Text>

                                <Text style={styles.selectedTransactionAmount}>
                                    {selectedTransaction.amount > 0
                                        ? '+'
                                        : '-'}
                                    {formatCurrency(
                                        selectedTransaction.amount,
                                    )}
                                </Text>
                            </View>
                        )}

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={styles.cancelButton}
                                onPress={closeDeleteModal}
                            >
                                <Text style={styles.cancelButtonText}>
                                    {t('cancel')}
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.confirmDeleteButton}
                                onPress={deleteTransaction}
                            >
                                <Text
                                    style={
                                        styles.confirmDeleteButtonText
                                    }
                                >
                                    {t('delete')}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Date Filter Modal */}
            <Modal
                visible={filterModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setFilterModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.filterModalContainer}>
                        <View style={styles.filterModalHeader}>
                            <Text style={styles.filterModalTitle}>
                                {t('dateRange')}
                            </Text>
                            <TouchableOpacity
                                onPress={() => setFilterModalVisible(false)}
                            >
                                <Text style={styles.closeModalText}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.filterModalContent}>
                            {/* Preset Ranges */}
                            <Text style={styles.filterSectionTitle}>
                                {t('filter')}
                            </Text>
                            <View style={styles.presetButtons}>
                                {['allTime', 'today', 'thisMonth', 'lastMonth', 'last7Days', 'last30Days'].map(preset => (
                                    <TouchableOpacity
                                        key={preset}
                                        style={[
                                            styles.presetButton,
                                            activePreset === preset && styles.presetButtonActive,
                                        ]}
                                        onPress={() => setPresetRange(preset)}
                                    >
                                        <Text style={[
                                            styles.presetButtonText,
                                            activePreset === preset && styles.presetButtonTextActive,
                                        ]}>
                                            {t(preset)}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {/* Custom Date Range */}
                            <Text style={styles.filterSectionTitle}>
                                {t('dateRange')}
                            </Text>

                            <TouchableOpacity
                                style={styles.dateInput}
                                onPress={() => setShowStartPicker(true)}
                            >
                                <Text style={styles.dateInputLabel}>
                                    {t('startDate')}
                                </Text>
                                <Text style={styles.dateInputValue}>
                                    {startDate ? formatDate(startDate) : t('selectDate')}
                                </Text>
                            </TouchableOpacity>

                            {showStartPicker && (
                                <DateTimePicker
                                    value={startDate || new Date()}
                                    mode="date"
                                    display="default"
                                    onChange={(event, date) => {
                                        setShowStartPicker(false);
                                        if (date) setStartDate(date);
                                    }}
                                />
                            )}

                            <TouchableOpacity
                                style={styles.dateInput}
                                onPress={() => setShowEndPicker(true)}
                            >
                                <Text style={styles.dateInputLabel}>
                                    {t('endDate')}
                                </Text>
                                <Text style={styles.dateInputValue}>
                                    {endDate ? formatDate(endDate) : t('selectDate')}
                                </Text>
                            </TouchableOpacity>

                            {showEndPicker && (
                                <DateTimePicker
                                    value={endDate || new Date()}
                                    mode="date"
                                    display="default"
                                    onChange={(event, date) => {
                                        setShowEndPicker(false);
                                        if (date) setEndDate(date);
                                    }}
                                />
                            )}
                        </ScrollView>

                        <View style={styles.filterModalButtons}>
                            <TouchableOpacity
                                style={styles.clearFilterButton}
                                onPress={clearFilter}
                            >
                                <Text style={styles.clearFilterButtonText}>
                                    {t('clearFilter')}
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.applyFilterButton}
                                onPress={applyFilter}
                            >
                                <Text style={styles.applyFilterButtonText}>
                                    {t('applyFilter')}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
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

    headerButtons: {
        flexDirection: 'row',
        gap: 8,
    },

    calendarButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#F1F2F4',
        justifyContent: 'center',
        alignItems: 'center',
    },

    calendarButtonText: {
        fontSize: 18,
    },

    filterButton: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        backgroundColor: '#F1F2F4',
        borderWidth: 1,
        borderColor: 'transparent',
    },

    filterButtonActive: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },

    filterButtonText: {
        color: '#555B63',
        fontSize: 13,
        fontWeight: '600',
    },

    filterButtonTextActive: {
        color: '#FFFFFF',
    },

    /* Search */

    searchContainer: {
        marginHorizontal: 20,
        marginTop: 8,
        marginBottom: 15,
        height: 48,
        borderRadius: 14,
        backgroundColor: Colors.surface,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
    },

    searchIcon: {
        fontSize: 25,
        color: '#969BA3',
        marginRight: 8,
    },

    searchInput: {
        flex: 1,
        fontSize: 14,
        color: '#17191C',
    },

    /* List */

    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 30,
    },

    transaction: {
        backgroundColor: Colors.surface,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 15,
    },

    transactionBorder: {
        borderBottomWidth: 1,
        borderBottomColor: '#F0F1F3',
    },

    transactionIcon: {
        width: 43,
        height: 43,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },

    transactionEmoji: {
        fontSize: 19,
    },

    transactionInfo: {
        flex: 1,
    },

    transactionTitle: {
        color: '#17191C',
        fontSize: 14,
        fontWeight: '600',
    },

    transactionDate: {
        color: '#969BA3',
        fontSize: 11,
        marginTop: 4,
    },

    transactionAmount: {
        fontSize: 13,
        fontWeight: '700',
        marginLeft: 8,
    },

    incomeText: {
        color: Colors.income,
    },

    expenseText: {
        color: Colors.expense,
    },

    /* Swipe Delete */

    deleteAction: {
        width: 90,
        backgroundColor: '#EF4444',
        justifyContent: 'center',
        alignItems: 'center',
        marginVertical: 0,
    },

    deleteActionIcon: {
        fontSize: 20,
        marginBottom: 3,
    },

    deleteActionText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '700',
    },

    /* Empty */

    emptyListContent: {
        flexGrow: 1,
    },

    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 30,
    },

    emptyIcon: {
        fontSize: 40,
        marginBottom: 12,
    },

    emptyTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#17191C',
    },

    emptyDescription: {
        fontSize: 13,
        color: '#969BA3',
        textAlign: 'center',
        marginTop: 6,
    },

    /* Modal */

    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 25,
    },

    modalContainer: {
        width: '100%',
        backgroundColor: Colors.surface,
        borderRadius: 22,
        padding: 24,
        alignItems: 'center',
    },

    modalIcon: {
        width: 56,
        height: 56,
        borderRadius: 18,
        backgroundColor: '#FFEBEE',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },

    modalIconText: {
        fontSize: 24,
    },

    modalTitle: {
        fontSize: 19,
        fontWeight: '700',
        color: '#17191C',
        textAlign: 'center',
    },

    modalDescription: {
        fontSize: 13,
        lineHeight: 19,
        color: '#969BA3',
        textAlign: 'center',
        marginTop: 8,
    },

    selectedTransaction: {
        width: '100%',
        backgroundColor: '#F7F8F9',
        borderRadius: 13,
        padding: 13,
        marginTop: 18,
        flexDirection: 'row',
        alignItems: 'center',
    },

    selectedTransactionTitle: {
        flex: 1,
        color: '#17191C',
        fontSize: 13,
        fontWeight: '600',
    },

    selectedTransactionAmount: {
        color: '#EF4444',
        fontSize: 12,
        fontWeight: '700',
        marginLeft: 10,
    },

    modalButtons: {
        width: '100%',
        flexDirection: 'row',
        gap: 10,
        marginTop: 20,
    },

    cancelButton: {
        flex: 1,
        height: 46,
        borderRadius: 13,
        backgroundColor: '#F1F2F4',
        justifyContent: 'center',
        alignItems: 'center',
    },

    cancelButtonText: {
        color: '#555B63',
        fontSize: 13,
        fontWeight: '700',
    },

    confirmDeleteButton: {
        flex: 1,
        height: 46,
        borderRadius: 13,
        backgroundColor: '#EF4444',
        justifyContent: 'center',
        alignItems: 'center',
    },

    confirmDeleteButtonText: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '700',
    },

    /* Filter Modal */

    filterModalContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: Colors.surface,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '80%',
    },

    filterModalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F1F3',
    },

    filterModalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#17191C',
    },

    closeModalText: {
        fontSize: 24,
        color: '#969BA3',
    },

    filterModalContent: {
        paddingHorizontal: 24,
        paddingVertical: 20,
    },

    filterSectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#17191C',
        marginBottom: 12,
    },

    presetButtons: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 24,
    },

    presetButton: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        backgroundColor: '#F1F2F4',
        borderWidth: 1,
        borderColor: 'transparent',
    },

    presetButtonActive: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },

    presetButtonText: {
        fontSize: 13,
        fontWeight: '500',
        color: '#555B63',
    },

    presetButtonTextActive: {
        color: '#FFFFFF',
    },

    dateInput: {
        backgroundColor: '#F7F8F9',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        marginBottom: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    dateInputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#555B63',
    },

    dateInputValue: {
        fontSize: 14,
        color: Colors.primary,
        fontWeight: '500',
    },

    filterModalButtons: {
        flexDirection: 'row',
        gap: 12,
        paddingHorizontal: 24,
        paddingVertical: 20,
        borderTopWidth: 1,
        borderTopColor: '#F0F1F3',
    },

    clearFilterButton: {
        flex: 1,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#F1F2F4',
        justifyContent: 'center',
        alignItems: 'center',
    },

    clearFilterButtonText: {
        color: '#555B63',
        fontSize: 14,
        fontWeight: '600',
    },

    applyFilterButton: {
        flex: 1,
        height: 48,
        borderRadius: 12,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },

    applyFilterButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
    },

    /* Summary Footer */

    summaryContainer: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 16,
        marginTop: 12,
    },

    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
    },

    summaryRowBorder: {
        borderTopWidth: 1,
        borderTopColor: '#F0F1F3',
        marginTop: 4,
        paddingTop: 12,
    },

    summaryLabel: {
        fontSize: 13,
        color: '#969BA3',
        fontWeight: '500',
    },

    summaryLabelBold: {
        color: '#17191C',
        fontWeight: '700',
    },

    summaryValue: {
        fontSize: 14,
        fontWeight: '600',
    },

    summaryValueBold: {
        fontSize: 16,
    },
});

export default TransactionsScreen;
