const API_BASE_URL = 'https://ai-finance-tracker-python-fast-api.vercel.app/api/v1';

export interface ClassesResponse {
  pengeluaran: string[];
  pemasukan: string[];
}

export interface PredictionResponse {
  prediction: string;
  confidence_scores: Record<string, number>;
  extracted_money: {
    text: string;
    value: number;
    start: number;
    end: number;
  }[];
  extracted_dates: {
    text: string;
    value?: string;
    start: number;
    end: number;
  }[];
  processed_text: string;
}

export const fetchClasses = async (): Promise<ClassesResponse> => {
  const response = await fetch(`${API_BASE_URL}/classes`);
  if (!response.ok) {
    throw new Error(`Failed to fetch classes: ${response.statusText}`);
  }
  return response.json();
};

export const predictCategory = async (text: string): Promise<PredictionResponse> => {
  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text }),
  });
  
  if (!response.ok) {
    throw new Error(`Failed to predict: ${response.statusText}`);
  }
  
  return response.json();
};
