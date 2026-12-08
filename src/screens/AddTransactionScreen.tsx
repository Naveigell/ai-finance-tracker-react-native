import React, {useState, useEffect} from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
  Alert,
} from 'react-native';
import {Colors} from '../styles/colors';
import {db} from '../database/database';
import {predictCategory as apiPredictCategory} from '../services/apiService';
import {predictTransactionCategory} from '../services/predictionService';
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {findCategoryByPrediction} from "../database/repository/categoryRepository.ts";
import {v4 as uuidV4} from "react-native-uuid/dist/v4";
import {useTranslation} from 'react-i18next';

interface Category {
  id: number;
  name: string;
  type_name: string;
}

const AddTransactionScreen = ({navigation}: any) => {
  const {t} = useTranslation();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const [predictedCategory, setPredictedCategory] = useState<Category | null>(null);

  const insets = useSafeAreaInsets();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const result = await db.execute(`
        SELECT c.id, c.name, ct.name as type_name
        FROM categories c
        JOIN category_types ct ON c.category_type_id = ct.id
        ORDER BY c.name
      `);

      const rows = result.rows || [];
      const mappedCategories: Category[] = rows.map((row: any) => ({
        id: Number(row.id),
        name: String(row.name),
        type_name: String(row.type_name),
      }));

      setCategories(mappedCategories);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const predictCategory = async () => {
    if (!description.trim()) {
      Alert.alert(t('error'), t('pleaseEnterDescriptionFirst'));
      return null;
    }

    setIsPredicting(true);

    try {
      const result = await predictTransactionCategory(description.trim());

      console.log('Prediction:', result.prediction);

      console.log('Prediction source:', result.source);

      const category = await findCategoryByPrediction(
          result.prediction,
      );

      if (!category) {
        Alert.alert(
            t('predictionError'),
            t('categoryNotFound', {category: result.prediction}),
        );

        return null;
      }

      const confidence =
          result.confidence_scores[result.prediction] ?? null;

      const extractedMoney =
          result.extracted_money?.length > 0
              ? result.extracted_money[0].value
              : null;

      setPredictedCategory(category);
      setSelectedCategory(category.id);

      return {
        category,
        confidence,
        extractedMoney,
        prediction: result.prediction,
        processedText: result.processed_text,
        source: result.source,
      };
    } catch (error) {
      console.error('Prediction error:', error);

      Alert.alert(
          t('predictionError'),
          t('failedToProcessTransaction'),
      );

      return null;
    } finally {
      setIsPredicting(false);
    }
  };

  const saveTransaction = async () => {
    if (!description.trim()) {
      Alert.alert(
          t('error'),
          t('pleaseEnterDescription'),
      );
      return;
    }

    try {
      const result = await predictCategory();

      if (!result) {
        return;
      }

      if (result.extractedMoney === null) {
        Alert.alert(
            t('amountNotFound'),
            t('pleaseIncludeAmount'),
        );

        return;
      }

      await db.execute(
          `
            INSERT INTO transactions (
              uuid,
              category_id,
              predicted_category_id,
              description,
              amount,
              prediction_confidence,
              prediction_source,
              transaction_date,
              note
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `,
          [
            uuidV4(),
            result.category.id,
            result.category.id,
            description.trim(),
            result.extractedMoney,
            result.confidence,
            'ml',
            new Date().toISOString(),
            note.trim() || null,
          ],
      );

      Alert.alert(
          t('success'),
          t('transactionSavedSuccessfully'),
          [
            {
              text: t('ok'),
              onPress: () => navigation.goBack(),
            },
          ],
      );
    } catch (error) {
      console.error('Error saving transaction:', error);

      Alert.alert(
          t('error'),
          t('failedToSaveTransaction'),
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('addTransaction')}</Text>
        <View style={{width: 30}} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={[{
        paddingBottom: insets.bottom,
      }]}>
        {/* Description */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('description')} *</Text>
          <TextInput
            style={styles.input}
            placeholder={t('enterDescription')}
            value={description}
            onChangeText={setDescription}
          />
        </View>

        {/* AI Prediction Button */}
        {/*<TouchableOpacity*/}
        {/*  style={styles.predictButton}*/}
        {/*  onPress={predictCategory}*/}
        {/*  disabled={isPredicting}>*/}
        {/*  <Text style={styles.predictButtonText}>*/}
        {/*    {isPredicting ? 'Predicting...' : '🤖 AI Predict Category'}*/}
        {/*  </Text>*/}
        {/*</TouchableOpacity>*/}

        {/* Predicted Category */}
        {/*{predictedCategory && (*/}
        {/*  <View style={styles.predictedBadge}>*/}
        {/*    <Text style={styles.predictedBadgeText}>*/}
        {/*      AI Suggested: {predictedCategory.name.replace(/_/g, " ").replace(/\b\w/g, char => char.toUpperCase())}*/}
        {/*    </Text>*/}
        {/*  </View>*/}
        {/*)}*/}

        {/* Category Selection */}
        {/*<View style={styles.inputGroup}>*/}
        {/*  <Text style={styles.label}>Category *</Text>*/}
        {/*  <View style={styles.categoryGrid}>*/}
        {/*    {categories.map((category) => (*/}
        {/*      <TouchableOpacity*/}
        {/*        key={category.id}*/}
        {/*        style={[*/}
        {/*          styles.categoryChip,*/}
        {/*          selectedCategory === category.id && styles.categoryChipActive,*/}
        {/*        ]}*/}
        {/*        onPress={() => setSelectedCategory(category.id)}>*/}
        {/*        <Text*/}
        {/*          style={[*/}
        {/*            styles.categoryChipText,*/}
        {/*            selectedCategory === category.id && styles.categoryChipTextActive,*/}
        {/*          ]}>*/}
        {/*          {category.name.replace(/_/g, " ").replace(/\b\w/g, char => char.toUpperCase())}*/}
        {/*        </Text>*/}
        {/*      </TouchableOpacity>*/}
        {/*    ))}*/}
        {/*  </View>*/}
        {/*</View>*/}

        {/* Note */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('note')}</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder={t('addANote')}
            value={note}
            onChangeText={setNote}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity
            style={styles.saveButton}
            onPress={saveTransaction}
            disabled={isPredicting}
        >
          <Text style={styles.saveButtonText}>
            {isPredicting ? t('predicting') : t('saveTransaction')}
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
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  predictButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  predictButtonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  predictedBadge: {
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 16,
    alignSelf: 'flex-start',
  },
  predictedBadgeText: {
    color: '#20A05A',
    fontSize: 13,
    fontWeight: '600',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.text,
  },
  categoryChipTextActive: {
    color: Colors.surface,
  },
  saveButton: {
    backgroundColor: Colors.dark,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  saveButtonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '700',
  },
});

export default AddTransactionScreen;
