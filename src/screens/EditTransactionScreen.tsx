import React, {useEffect, useState} from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Colors} from '../styles/colors';
import {db} from '../database/database';
import {replaceUnderscoreAndCapitalize} from "../helpers/strings.ts";
import {CategoryTypeHelper} from "../enums/category_type.ts";
import {useTranslation} from 'react-i18next';

interface Category {
  id: number;
  name: string;
  type_name: string;
}

interface Transaction {
  id: number;
  description: string;
  amount: number;
  categoryId: number;
  categoryTypeId: number;
  category: string;
  categoryType: string;
  predictionSource: string | null;
  transactionDate: string;
  note: string | null;
  predictedCategoryId: number | null;
  predictedCategoryTypeId: number | null;
  predictionConfidence: number | null;
}

const EditTransactionScreen = ({navigation, route}: any) => {
  const {t} = useTranslation();
  const transaction: Transaction = route.params.transaction;

  const insets = useSafeAreaInsets();

  const [description, setDescription] = useState(
    transaction.description,
  );

  const [amount, setAmount] = useState(
    String(Math.abs(transaction.amount)),
  );

  const [note, setNote] = useState(
    transaction.note || '',
  );

  const [transactionDate, setTransactionDate] = useState(() => {
    const date = new Date(transaction.transactionDate);
    return isNaN(date.getTime()) ? new Date() : date;
  });
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);

  const [selectedCategory, setSelectedCategory] =
    useState<number|null>(transaction.predictedCategoryId);

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
      try {
          const result = await db.execute(
              `
                  SELECT
                      c.id,
                      c.name as name,
                      ct.name as type_name
                  FROM categories c
                  INNER JOIN category_types ct ON c.category_type_id = ct.id
--                   WHERE c.category_type_id = ?
                  ORDER BY c.name
              `,
              [transaction.categoryTypeId],
          );

          const rows = result.rows || [];

          const mappedCategories: Category[] = rows.map(
              (row: any) => ({
                  id: Number(row.id),
                  name: String(row.name),
                  type_name: String(row.type_name),
              }),
          );

          setCategories(mappedCategories);
      } catch (error) {
          console.error('Error fetching categories:', error);
      }
  };

  const saveTransaction = async () => {
    if (!description.trim()) {
      Alert.alert(
        t('success'),
        t('pleaseEnterDescription'),
      );
      return;
    }

    const amountNumber = parseFloat(amount);

    if (isNaN(amountNumber) || amountNumber <= 0) {
      Alert.alert(
        t('error'),
        t('pleaseEnterValidAmount'),
      );
      return;
    }

    if (!selectedCategory) {
      Alert.alert(
        t('error'),
        t('pleaseSelectCategory'),
      );
      return;
    }

    try {
      setIsSaving(true);

      await db.execute(
        `
                UPDATE transactions
                SET
                category_id = ?,
                    description = ?,
                    amount = ?,
                    note = ?,
                    transaction_date = ?,
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
                    `,
        [
          selectedCategory,
          description.trim(),
          amountNumber,
          note.trim() || null,
          transactionDate.toISOString(),
          transaction.id,
        ],
      );

      Alert.alert(
        t('success'),
        t('transactionUpdated'),
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ],
      );
    } catch (error) {
      console.error(
        'Error updating transaction:',
        error,
      );

      Alert.alert(
        t('error'),
        t('failedToUpdate'),
      );
    } finally {
      setIsSaving(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);

    return date.toLocaleString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDateForDisplay = (date: Date) => {
    return date.toLocaleString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setTransactionDate(selectedDate);
    }
  };

  const confidenceText =
    transaction.predictionConfidence !== null
      ? `${(Number(transaction.predictionConfidence) * 100).toFixed(1)}%`
      : '-';

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {t('editTransaction')}
        </Text>

        <View style={{width: 30}} />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 30,
        }}>

        {/* Description */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            {t('description')} *
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Enter description"
            value={description}
            onChangeText={setDescription}
          />
        </View>

        {/* Amount */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            {t('amount')} *
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Enter amount"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
          />
        </View>

        {/* Transaction Date */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            {t('transactionDate')} *
          </Text>

          <TouchableOpacity
            style={styles.input}
            onPress={() => setShowDatePicker(true)}>
            <Text style={styles.dateText}>
              {formatDateForDisplay(transactionDate)}
            </Text>
          </TouchableOpacity>

          {showDatePicker && Platform.OS === 'android' && (
            <DateTimePicker
              value={transactionDate}
              mode="date"
              display="default"
              onChange={handleDateChange}
            />
          )}

          {showDatePicker && Platform.OS === 'ios' && (
            <DateTimePicker
              value={transactionDate}
              mode="datetime"
              display="compact"
              onChange={handleDateChange}
            />
          )}
        </View>

        {/* Category */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            {t('category')} *
          </Text>

          <View style={styles.categoryGrid}>
            {categories.map(category => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryChip,
                  selectedCategory === category.id &&
                    styles.categoryChipActive,
                ]}
                onPress={() =>
                  setSelectedCategory(category.id)
                }>
                <Text
                  style={[
                    styles.categoryChipText,
                    selectedCategory === category.id &&
                      styles.categoryChipTextActive,
                  ]}>
                  {category.name
                    .replace(/_/g, ' ')
                    .replace(/\b\w/g, char =>
                      char.toUpperCase(),
                    )}
                </Text>

                <Text
                  style={[
                    styles.categoryTypeText,
                    CategoryTypeHelper.isExpense(category.type_name) ? styles.expense : styles.income,
                    selectedCategory === category.id &&
                      styles.categoryTypeTextActive,
                  ]}>
                  {category.type_name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Prediction Information */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>
            {t('aiPrediction')}
          </Text>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>
              {t('categoryType')}
            </Text>

            <Text style={styles.infoValue}>
              {transaction.categoryType}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>
              {t('predictedCategory')}
            </Text>

            <Text style={styles.infoValue}>
              {replaceUnderscoreAndCapitalize(transaction.category)}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>
              {t('confidence')}
            </Text>

            <Text style={styles.infoValue}>
              {confidenceText}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>
              {t('source')}
            </Text>

            <Text style={styles.infoValue}>
              {transaction.predictionSource || '-'}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>
              {t('transactionDate')}
            </Text>

            <Text style={styles.infoValue}>
              {formatDate(transaction.transactionDate)}
            </Text>
          </View>
        </View>

        {/* Note */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            {t('note')}
          </Text>

          <TextInput
            style={[
              styles.input,
              styles.textArea,
            ]}
            placeholder="Add a note"
            value={note}
            onChangeText={setNote}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Save */}
        <TouchableOpacity
          style={[
            styles.saveButton,
            isSaving && styles.saveButtonDisabled,
          ]}
          onPress={saveTransaction}
          disabled={isSaving}>
          <Text style={styles.saveButtonText}>
            {isSaving
              ? t('saving')
              : t('saveChanges')}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  backButton: {
    fontSize: 28,
    color: Colors.text,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },

  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },

  inputGroup: {
    marginBottom: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },

  input: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  dateText: {
    fontSize: 16,
    color: Colors.text,
  },

  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },

  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  categoryChip: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    minWidth: '30%',
  },

  categoryChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },

  categoryChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
  },

  categoryChipTextActive: {
    color: Colors.surface,
  },

  categoryTypeText: {
    fontSize: 10,
    marginTop: 3,
    color: '#8A8F98',
  },

  categoryTypeTextActive: {
    color: Colors.surface,
  },

  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },

  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 12,
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },

  infoLabel: {
    fontSize: 13,
    color: '#8A8F98',
  },

  infoValue: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    maxWidth: '55%',
    textAlign: 'right',
  },

  saveButton: {
    backgroundColor: Colors.dark,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },

  saveButtonDisabled: {
    opacity: 0.6,
  },

  saveButtonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '700',
  },

  income: {
    color: Colors.income,
  },

  expense: {
    color: Colors.expense,
  },
});

export default EditTransactionScreen;