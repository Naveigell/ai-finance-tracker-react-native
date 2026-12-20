import React, {useCallback, useEffect, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import AppNavigator from "../navigations/AppNavigator.tsx";
import BalanceCard from "../components/BalanceCard.tsx";
import QuickActions from "../components/QuickActions.tsx";
import AiInsightCard from "../components/AiInsightCard.tsx";
import {Colors} from "../styles/colors.ts";
import {db} from "../database/database.ts";
import MonthlyBudget from "../components/MonthlyBudget.tsx";
import {useFocusEffect, useNavigation} from "@react-navigation/native";
import Header from "../components/Header.tsx";
import {CategoryType, CategoryTypeHelper} from "../enums/category_type.ts";
import {useTranslation} from 'react-i18next';
import {spendingLimitRepository} from "../database/repository/spendingLimitRepository";
import LimitSettings from "../components/LimitSettings.tsx";

const HomeScreen = () => {
  const {t} = useTranslation();
  const [transactions, setTransactions] = useState<any[]>([]);
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [showLimitSettings, setShowLimitSettings] = useState(false);
  const [dailyWarning, setDailyWarning] = useState<string | null>(null);
  const [monthlyWarning, setMonthlyWarning] = useState<string | null>(null);
  const [showDailyWarning, setShowDailyWarning] = useState(true);
  const [showMonthlyWarning, setShowMonthlyWarning] = useState(true);

  useFocusEffect(
      useCallback(() => {
        fetchTransactions();
        checkLimits();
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

          LIMIT 10
      `);

      // Mapping from English category names to Indonesian (API format)
      const categoryMapping: Record<string, string> = {
        // Income
        'Salary': 'gaji',
        'Business': 'bisnis',
        'Bonus': 'bonus',
        'Investment': 'investasi',
        'Others': 'lainnya',
        'Sales': 'penjualan',
        // Expense
        'Shopping': 'belanja',
        'Entertainment': 'hiburan',
        'Health': 'kesehatan',
        'Communication': 'komunikasi',
        'Food': 'makanan',
        'Education': 'pendidikan',
        'Bills': 'tagihan',
        'Housing': 'tempat_tinggal',
        'Transportation': 'transportasi',
      };

      const categoryIcons: Record<string, string> = {
        // Income categories (pemasukan)
        'gaji': '💵',
        'bisnis': '💼',
        'bonus': '🎁',
        'investasi': '📈',
        'lainnya': '📦',
        'penjualan': '💳',
        // Expense categories (pengeluaran)
        'belanja': '🛍️',
        'hiburan': '🎮',
        'kesehatan': '💊',
        'komunikasi': '📞',
        'makanan': '🍽️',
        'pendidikan': '🎓',
        'tagihan': '⚡',
        'tempat_tinggal': '🏡',
        'transportasi': '🚕',
      };

      const categoryBackgrounds: Record<string, string> = {
        // Income categories - green backgrounds
        'gaji': '#E8F5E9',
        'bisnis': '#E8F5E9',
        'bonus': '#E8F5E9',
        'investasi': '#E8F5E9',
        'lainnya': '#E8F5E9',
        'penjualan': '#E8F5E9',
        // Expense categories - red backgrounds
        'belanja': '#FFEBEE',
        'hiburan': '#FFEBEE',
        'kesehatan': '#FFEBEE',
        'komunikasi': '#FFEBEE',
        'makanan': '#FFEBEE',
        'pendidikan': '#FFEBEE',
        'tagihan': '#FFEBEE',
        'tempat_tinggal': '#FFEBEE',
        'transportasi': '#FFEBEE',
      };

      const formattedTransactions = (result.rows || []).map((row: any) => {
        const date = new Date(row.transaction_date);
        const formattedDate = date.toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit'
        });

        const isIncome = row.category_type === CategoryTypeHelper.label(CategoryType.INCOME);
        const amount = isIncome ? row.amount : -row.amount;

        // Map English category name to Indonesian for icon lookup
        const indonesianCategory = categoryMapping[row.category] || row.category;

        return {
          id: row.id,
          title: row.description,
          description: row.description,
          category: row.category,
          date: formattedDate,
          amount: amount,
          icon: categoryIcons[indonesianCategory] || '💳',
          iconBackground: categoryBackgrounds[indonesianCategory] || '#F3F4F6',

          predictedCategoryId: row.predicted_category_id,
          predictedCategoryTypeId: row.predicted_category_type_id,
          predictionConfidence: row.prediction_confidence,
        };
      });

      setTransactions(formattedTransactions);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return `Rp ${Math.abs(amount).toLocaleString('id-ID')}`;
  };

  const checkLimits = async () => {
    const limit = await spendingLimitRepository.getSpendingLimit();
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();

    // Check daily limit
    if (limit.daily_limit_enabled && limit.daily_limit) {
      const dailyExpense = await spendingLimitRepository.getDailyExpense(todayStr);
      if (dailyExpense > limit.daily_limit) {
        setDailyWarning(`${t('youHaveExceededDailyLimit')} Rp ${limit.daily_limit.toLocaleString('id-ID')}`);
        setShowDailyWarning(true);
      } else {
        setDailyWarning(null);
      }
    }

    // Check monthly limit
    if (limit.monthly_limit_enabled && limit.monthly_limit) {
      const monthlyExpense = await spendingLimitRepository.getMonthlyExpense(currentYear, currentMonth);
      if (monthlyExpense > limit.monthly_limit) {
        setMonthlyWarning(`${t('youHaveExceededMonthlyLimit')} Rp ${limit.monthly_limit.toLocaleString('id-ID')}`);
        setShowMonthlyWarning(true);
      } else {
        setMonthlyWarning(null);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, {paddingBottom: insets.bottom + 90}]}
      >
        {/* Header */}
        <Header/>

        {/* Limit Warnings */}
        {dailyWarning && showDailyWarning && (
          <View style={styles.warningBanner}>
            <View style={styles.warningContent}>
              <Text style={styles.warningIcon}>⚠️</Text>
              <Text style={styles.warningText}>{dailyWarning}</Text>
            </View>
            <TouchableOpacity onPress={() => setShowDailyWarning(false)}>
              <Text style={styles.warningClose}>✕</Text>
            </TouchableOpacity>
          </View>
        )}
        {monthlyWarning && showMonthlyWarning && (
          <View style={styles.warningBanner}>
            <View style={styles.warningContent}>
              <Text style={styles.warningIcon}>⚠️</Text>
              <Text style={styles.warningText}>{monthlyWarning}</Text>
            </View>
            <TouchableOpacity onPress={() => setShowMonthlyWarning(false)}>
              <Text style={styles.warningClose}>✕</Text>
            </TouchableOpacity>
          </View>
        )}

        <BalanceCard/>

        {/* Quick Actions */}
        <QuickActions/>

        {/* Limit Settings Button */}
        <TouchableOpacity
          style={styles.limitSettingsButton}
          onPress={() => setShowLimitSettings(true)}
        >
          <Text style={styles.limitSettingsButtonText}>{t('limitSettings')}</Text>
        </TouchableOpacity>

        {/* Budget */}
        {/*<MonthlyBudget/>*/}

        {/* AI Insight */}
        {/*<AiInsightCard/>*/}

        {/* Recent Transactions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {t('recentTransactions')}
            </Text>

            <TouchableOpacity
                onPress={() => navigation.navigate('Transactions')}
            >
              <Text style={styles.seeAll}>
                {t('seeAll')}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.transactionCard}>
            {transactions.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateIcon}>📝</Text>
                <Text style={styles.emptyStateTitle}>
                  {t('noTransactions')}
                </Text>
                <Text style={styles.emptyStateDescription}>
                  {t('noTransactionsDescription')}
                </Text>
              </View>
            ) : (
              transactions.map((transaction, index) => (
                <TouchableOpacity
                  key={transaction.id}
                  style={[
                    styles.transaction,
                    index !== transactions.length - 1 &&
                      styles.transactionBorder,
                  ]}
                  onPress={() => {
                    navigation.navigate('EditTransaction', {transaction});
                  }}
                >
                  <View style={[styles.transactionIcon, {backgroundColor: transaction.iconBackground}]}>
                    <Text style={styles.transactionEmoji}>
                      {transaction.icon}
                    </Text>
                  </View>

                  <View style={styles.transactionInfo}>
                    <Text style={styles.transactionTitle}>
                      {transaction.title}
                    </Text>

                    <Text style={styles.transactionDate}>
                      {transaction.category} •{' '}
                      {transaction.date}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.transactionAmount,
                      transaction.amount > 0
                        ? styles.incomeText
                        : styles.expenseText,
                    ]}
                  >
                    {transaction.amount > 0 ? '+' : '-'}
                    {formatCurrency(transaction.amount)}
                  </Text>
                </TouchableOpacity>
              ))
            )}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <AppNavigator/>

      {/* Limit Settings Modal */}
      <LimitSettings
        visible={showLimitSettings}
        onClose={() => setShowLimitSettings(false)}
        onSave={() => checkLimits()}
      />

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

  /* Section */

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

  /* Transactions */

  transactionCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    paddingHorizontal: 16,
  },

  transaction: {
    flexDirection: 'row',
    alignItems: 'center',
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
    backgroundColor: '#F3F4F6',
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

  /* Empty State */

  emptyState: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 12,
  },

  emptyStateTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#17191C',
    marginBottom: 8,
  },

  emptyStateDescription: {
    fontSize: 13,
    color: '#969BA3',
    textAlign: 'center',
    paddingHorizontal: 20,
  },

  /* Warning Banner */
  warningBanner: {
    backgroundColor: '#FFF3E0',
    marginHorizontal: 20,
    marginBottom: 15,
    padding: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#FFB74D',
  },
  warningContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  warningIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  warningText: {
    fontSize: 13,
    color: '#E65100',
    flex: 1,
  },
  warningClose: {
    fontSize: 18,
    color: '#E65100',
    marginLeft: 8,
    fontWeight: '600',
  },

  /* Limit Settings Button */
  limitSettingsButton: {
    backgroundColor: Colors.surface,
    marginHorizontal: 20,
    marginBottom: 15,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  limitSettingsButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#17191C',
  },
});

export default HomeScreen;