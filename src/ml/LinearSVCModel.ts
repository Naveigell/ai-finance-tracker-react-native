import RNFS from 'react-native-blob-util';

interface LinearSVCModelData {
  version: string;

  model: {
    type: string;
    C: number;

    coef: number[][];
    intercept: number[];

    classes: string[];

    n_features?: number;
    n_features_in?: number;

    class_weight?: unknown;
    fit_intercept?: boolean;
    multi_class?: string;
  };
}

export interface PredictionResult {
  classIndex: number;
  className: string;
  score: number;
  probability: number;
}

const MODEL_URL =
    'https://drive.google.com/uc?export=download&id=1KDXan9_U2U2rS4MuBB9iPTPI_73CenBf';

const MODEL_FILE_PATH =
    `${RNFS.fs.dirs.DocumentDir}/linear_svc_model.json`;

export class LinearSVCModel {
  private modelData: LinearSVCModelData | null = null;

  /**
   * Load model.
   *
   * 1. Try downloading latest model.
   * 2. If failed, use bundled model.
   */
  async loadModel(): Promise<void> {
    try {
      console.log(
          'Attempting to download latest model...',
      );

      await this.downloadModel();

      const jsonString =
          await RNFS.fs.readFile(
              MODEL_FILE_PATH,
              'utf8',
          );

      this.modelData =
          JSON.parse(jsonString);

      this.validateModel();

      console.log(
          'LinearSVC model loaded from URL',
      );
    } catch (error) {
      console.warn(
          'Failed to download model. Using bundled model.',
          error,
      );

      try {
        const modelJson =
            require('./linear_svc_model.json');

        this.modelData = modelJson;

        this.validateModel();

        console.log(
            'LinearSVC model loaded from bundled file',
        );
      } catch (fallbackError) {
        console.error(
            'Failed to load bundled model:',
            fallbackError,
        );

        throw new Error(
            'Failed to load model from both URL and bundled file',
        );
      }
    }
  }

  /**
   * Download model from Google Drive.
   */
  private async downloadModel(): Promise<void> {
    try {
      console.log(
          'Downloading model from:',
          MODEL_URL,
      );

      const result = await RNFS.config({
        fileCache: true,
        path: MODEL_FILE_PATH,
        timeout: 30000,
      })
          .fetch('GET', MODEL_URL)
          .progress((received, total) => {
            if (total > 0) {
              const progress =
                  (received / total) * 100;

              console.log(
                  `Download progress: ${progress.toFixed(2)}%`,
              );
            }
          });

      const status =
          result.info().status;

      if (status !== 200) {
        throw new Error(
            `Download failed with status ${status}`,
        );
      }

      console.log(
          'Model downloaded successfully',
      );
    } catch (error) {
      console.error(
          'Model download failed:',
          error,
      );

      throw error;
    }
  }

  /**
   * Validate model.
   */
  private validateModel(): void {
    if (!this.modelData) {
      throw new Error(
          'Model data is empty',
      );
    }

    const model =
        this.modelData.model;

    if (!model.coef?.length) {
      throw new Error(
          'Model coefficients are missing',
      );
    }

    if (!model.classes?.length) {
      throw new Error(
          'Model classes are missing',
      );
    }

    if (!model.intercept?.length) {
      throw new Error(
          'Model intercept is missing',
      );
    }

    if (
        model.coef.length !==
        model.classes.length
    ) {
      throw new Error(
          `Coefficient/class mismatch: ` +
          `${model.coef.length} coefficients ` +
          `vs ${model.classes.length} classes`,
      );
    }

    if (
        model.intercept.length !==
        model.classes.length
    ) {
      throw new Error(
          `Intercept/class mismatch: ` +
          `${model.intercept.length} intercepts ` +
          `vs ${model.classes.length} classes`,
      );
    }

    console.log(
        'Model validation successful',
    );

    console.log(
        'Number of classes:',
        model.classes.length,
    );

    console.log(
        'Number of features:',
        model.coef[0].length,
    );

    console.log(
        'Classes:',
        model.classes,
    );
  }

  /**
   * Check whether model is loaded.
   */
  isLoaded(): boolean {
    return this.modelData !== null;
  }

  /**
   * Get model classes.
   */
  getClasses(): string[] {
    if (!this.modelData) {
      throw new Error(
          'Model not loaded',
      );
    }

    return [
      ...this.modelData.model.classes,
    ];
  }

  /**
   * Get number of classes.
   */
  getNumberOfClasses(): number {
    if (!this.modelData) {
      throw new Error(
          'Model not loaded',
      );
    }

    return this.modelData.model.classes.length;
  }

  /**
   * Get number of features.
   */
  getNumberOfFeatures(): number {
    if (!this.modelData) {
      throw new Error(
          'Model not loaded',
      );
    }

    return this.modelData.model.coef[0].length;
  }

  /**
   * Calculate decision score
   * for every class.
   */
  private calculateDecisionScores(
      features: number[],
  ): number[] {
    if (!this.modelData) {
      throw new Error(
          'Model not loaded',
      );
    }

    const {
      coef,
      intercept,
    } = this.modelData.model;

    const expectedFeatures =
        coef[0].length;

    if (
        features.length !==
        expectedFeatures
    ) {
      throw new Error(
          `Feature dimension mismatch. ` +
          `Expected ${expectedFeatures}, ` +
          `got ${features.length}`,
      );
    }

    const scores: number[] = [];

    for (
        let classIndex = 0;
        classIndex < coef.length;
        classIndex++
    ) {
      let score = 0;

      const classCoef =
          coef[classIndex];

      for (
          let featureIndex = 0;
          featureIndex < features.length;
          featureIndex++
      ) {
        score +=
            features[featureIndex] *
            classCoef[featureIndex];
      }

      score +=
          intercept[classIndex];

      scores.push(score);
    }

    return scores;
  }

  /**
   * Predict class index.
   */
  predictClassIndex(
      features: number[],
  ): number {
    const scores =
        this.calculateDecisionScores(
            features,
        );

    let bestIndex = 0;
    let bestScore = scores[0];

    for (
        let i = 1;
        i < scores.length;
        i++
    ) {
      if (
          scores[i] > bestScore
      ) {
        bestScore = scores[i];
        bestIndex = i;
      }
    }

    return bestIndex;
  }

  /**
   * Predict class name.
   *
   * Example:
   *
   * "pengeluaran,makanan"
   */
  predict(
      features: number[],
  ): string {
    if (!this.modelData) {
      throw new Error(
          'Model not loaded',
      );
    }

    const classIndex =
        this.predictClassIndex(
            features,
        );

    return this.modelData.model
        .classes[classIndex];
  }

  /**
   * Predict with score.
   */
  predictScores(
      features: number[],
  ): PredictionResult[] {
    if (!this.modelData) {
      throw new Error(
          'Model not loaded',
      );
    }

    const scores =
        this.calculateDecisionScores(
            features,
        );

    const classes =
        this.modelData.model.classes;

    /**
     * Convert decision scores
     * to normalized confidence.
     *
     * NOTE:
     * LinearSVC does not produce
     * real probabilities.
     */
    const maxScore =
        Math.max(...scores);

    const expScores =
        scores.map(score =>
            Math.exp(score - maxScore),
        );

    const expSum =
        expScores.reduce(
            (sum, value) =>
                sum + value,
            0,
        );

    return scores.map(
        (score, index) => ({
          classIndex: index,

          className:
              classes[index],

          score,

          probability:
              expScores[index] /
              expSum,
        }),
    );
  }

  /**
   * Predict class with confidence.
   */
  predictWithConfidence(
      features: number[],
  ): PredictionResult {
    const results =
        this.predictScores(
            features,
        );

    let best =
        results[0];

    for (
        let i = 1;
        i < results.length;
        i++
    ) {
      if (
          results[i].score >
          best.score
      ) {
        best = results[i];
      }
    }

    return best;
  }

  /**
   * Get model information.
   */
  getModelInfo() {
    if (!this.modelData) {
      throw new Error(
          'Model not loaded',
      );
    }

    const model =
        this.modelData.model;

    return {
      type: model.type,

      C: model.C,

      nClasses:
      model.classes.length,

      classes:
      model.classes,

      nFeatures:
      model.coef[0].length,

      multiClass:
      model.multi_class,

      version:
      this.modelData.version,
    };
  }
}

export const linearSVCModel =
    new LinearSVCModel();