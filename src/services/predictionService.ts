import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  predictCategory as apiPredictCategory,
} from './apiService';

import {modelManager} from '../ml/ModelManager';
import {textParser} from "../parser/TextParser.ts";

const SETTINGS_KEY = 'app_mode_settings';

export type AppMode =
    | 'online'
    | 'offline';

export async function getAppMode(): Promise<AppMode> {
  const mode =
      await AsyncStorage.getItem(
          SETTINGS_KEY,
      );

  return mode === 'online'
      ? 'online'
      : 'offline';
}

export async function predictTransactionCategory(
    description: string,
) {
  const mode = await getAppMode();

  // ==========================================
  // ONLINE
  // ==========================================

  if (mode === 'online') {
    const result =
        await apiPredictCategory(
            description,
        );

    return {
      ...result,
      source: 'online' as const,
    };
  }

  // ==========================================
  // OFFLINE
  // ==========================================

  await modelManager.loadModel();

  console.log(
      'Model loaded:',
      modelManager.isLoaded(),
  );

  const result =
      modelManager.predictWithConfidence(
          description,
      );

  const extractedMoney = textParser.extractMoney( description, );

  const confidenceScores: Record<
      string,
      number
  > = {};

  for (const item of [result]) {
    confidenceScores[item.className] =
        item.probability;
  }

  return {
    prediction: result.className,
    confidence: result.probability,
    confidence_scores: confidenceScores,
    extracted_money: extractedMoney,
    processed_text: description,
    source: 'offline' as const,
  };
}