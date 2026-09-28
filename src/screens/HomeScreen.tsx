import React, {useEffect, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AppNavigator from "../navigations/AppNavigator.tsx";
import BalanceCard from "../components/BalanceCard.tsx";
import QuickActions from "../components/QuickActions.tsx";
import AiInsightCard from "../components/AiInsightCard.tsx";
import {Colors} from "../styles/colors.ts";
import {db} from "../database/database.ts";
import MonthlyBudget from "../components/MonthlyBudget.tsx";

const HomeScreen = () => {
  const [transactions, setTransactions] = useState<any[]>([]);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const result = await db.execute(`
        SELECT
          t.id,
          t.description as title,
          c.name as category,
          ct.name as category_type,
          t.amount,
          t.transaction_date
        FROM transactions t
        JOIN categories c ON t.category_id = c.id
        JOIN category_types ct ON c.category_type_id = ct.id
        ORDER BY t.transaction_date DESC, t.created_at DESC
        LIMIT 10
      `);

      const categoryIcons: Record<string, string> = {
        'Salary': '💰',
        'Business': '💼',
        'Bonus': '🎁',
        'Investment': '📈',
        'Others': '📦',
        'Sales': '🛍️',
        'Shopping': '🛒',
        'Entertainment': '🎬',
        'Health': '🏥',
        'Communication': '📱',
        'Food': '🍔',
        'Education': '📚',
        'Bills': '📄',
        'Housing': '🏠',
        'Transportation': '🚗',
      };

      const formattedTransactions = (result.rows || []).map((row: any) => {
        const date = new Date(row.transaction_date);
        const formattedDate = date.toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit'
        });

        const isIncome = row.category_type === 'incomes';
        const amount = isIncome ? row.amount : -row.amount;

        return {
          id: row.id,
          title: row.title,
          category: row.category,
          date: formattedDate,
          amount: amount,
          icon: categoryIcons[row.category] || '💳',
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

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good evening</Text>
            <Text style={styles.username}>Yosua</Text>
          </View>

          <TouchableOpacity style={styles.profileButton}>
            <Text style={styles.profileText}>Y</Text>
          </TouchableOpacity>
        </View>

        <BalanceCard/>

        {/* Quick Actions */}
        <QuickActions/>

        {/* Budget */}
        {/*<MonthlyBudget/>*/}

        {/* AI Insight */}
        {/*<AiInsightCard/>*/}

        {/* Recent Transactions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Recent Transactions
            </Text>

            <TouchableOpacity>
              <Text style={styles.seeAll}>
                See all
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.transactionCard}>
            {transactions.map((transaction, index) => (
              <TouchableOpacity
                key={transaction.id}
                style={[
                  styles.transaction,
                  index !== transactions.length - 1 &&
                    styles.transactionBorder,
                ]}
              >
                <View style={styles.transactionIcon}>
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
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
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

  /* Header */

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
    color: '#17191C',
  },
});

export default HomeScreen;