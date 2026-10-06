interface LinearSVCModelData {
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
}

export interface PredictionResult {
    classIndex: number;
    className: string;
    score: number;
    probability: number;
}

export class LinearSVCModel {
    private modelData: LinearSVCModelData | null = null;

    /** * Create LinearSVC model from the model * section of LinearSVC_model.json. * * Expected: * * { * "type": "LinearSVC", * "C": 1.0, * "coef": [...], * "intercept": [...], * "classes": [...] * } */ constructor(modelData?: LinearSVCModelData,) {
        if (modelData) {
            this.modelData = modelData;
            this.validateModel();
            console.log('LinearSVC model initialized',);
        }
    }

    /** * Load model data directly. * * Useful if ModelManager wants to * initialize the model after construction. */ loadFromData(modelData: LinearSVCModelData,): void {
        this.modelData = modelData;
        this.validateModel();
        console.log('LinearSVC model initialized from data',);
    }

    /** * Validate model. */ private validateModel(): void {
        if (!this.modelData) {
            throw new Error('Model data is empty',);
        }
        const model = this.modelData;
        if (!model.coef?.length) {
            throw new Error('Model coefficients are missing',);
        }
        if (!model.classes?.length) {
            throw new Error('Model classes are missing',);
        }
        if (!model.intercept?.length) {
            throw new Error('Model intercept is missing',);
        }
        if (model.coef.length !== model.classes.length) {
            throw new Error(`Coefficient/class mismatch: ` + `${model.coef.length} coefficients ` + `vs ${model.classes.length} classes`,);
        }
        if (model.intercept.length !== model.classes.length) {
            throw new Error(`Intercept/class mismatch: ` + `${model.intercept.length} intercepts ` + `vs ${model.classes.length} classes`,);
        }
        const featureCount = model.coef[0]?.length ?? 0;
        if (featureCount === 0) {
            throw new Error('Model has zero features',);
        } /** * Make sure every class has the * same number of coefficients. */
        for (let i = 0; i < model.coef.length; i++) {
            if (model.coef[i].length !== featureCount) {
                throw new Error(`Feature dimension mismatch in coefficient row ${i}`,);
            }
        }
        console.log('Model validation successful',);
        console.log('Number of classes:', model.classes.length,);
        console.log('Number of features:', featureCount,);
        console.log('Classes:', model.classes,);
    }

    /** * Check whether model is loaded. */ isLoaded(): boolean {
        return this.modelData !== null;
    }

    /** * Get model classes. */ getClasses(): string[] {
        if (!this.modelData) {
            throw new Error('Model not loaded',);
        }
        return [...this.modelData.classes,];
    }

    /** * Get number of classes. */ getNumberOfClasses(): number {
        if (!this.modelData) {
            throw new Error('Model not loaded',);
        }
        return this.modelData.classes.length;
    }

    /** * Get number of features. */ getNumberOfFeatures(): number {
        if (!this.modelData) {
            throw new Error('Model not loaded',);
        }
        return this.modelData.coef[0].length;
    }

    /** * Calculate decision score for every class. * * LinearSVC: * * score = X . coef + intercept */ private calculateDecisionScores(features: number[],): number[] {
        if (!this.modelData) {
            throw new Error('Model not loaded',);
        }
        const {coef, intercept,} = this.modelData;
        const expectedFeatures = coef[0].length;
        if (features.length !== expectedFeatures) {
            throw new Error(`Feature dimension mismatch. ` + `Expected ${expectedFeatures}, ` + `got ${features.length}`,);
        }
        const scores: number[] = [];
        for (let classIndex = 0; classIndex < coef.length; classIndex++) {
            let score = 0;
            const classCoef = coef[classIndex];
            for (let featureIndex = 0; featureIndex < features.length; featureIndex++) {
                score += features[featureIndex] * classCoef[featureIndex];
            }
            score += intercept[classIndex];
            scores.push(score);
        }
        return scores;
    }

    /** * Predict class index. */ predictClassIndex(features: number[],): number {
        const scores = this.calculateDecisionScores(features,);
        let bestIndex = 0;
        let bestScore = scores[0];
        for (let i = 1; i < scores.length; i++) {
            if (scores[i] > bestScore) {
                bestScore = scores[i];
                bestIndex = i;
            }
        }
        return bestIndex;
    }

    /** * Predict class name. */ predict(features: number[],): string {
        if (!this.modelData) {
            throw new Error('Model not loaded',);
        }
        const classIndex = this.predictClassIndex(features,);
        return this.modelData.classes[classIndex];
    }

    /** * Calculate decision scores and * normalized confidence. * * NOTE: * LinearSVC does not produce actual * probabilities. * * The probability field here is * a softmax normalization of the * decision scores. */ predictScores(features: number[],): PredictionResult[] {
        if (!this.modelData) {
            throw new Error('Model not loaded',);
        }
        const scores = this.calculateDecisionScores(features,);
        const classes = this.modelData.classes;
        const maxScore = Math.max(...scores);
        const expScores = scores.map(score => Math.exp(score - maxScore,),);
        const expSum = expScores.reduce((sum, value) => sum + value, 0,);
        return scores.map((score, index,) => ({
            classIndex: index,
            className: classes[index],
            score,
            probability: expScores[index] / expSum,
        }),);
    }

    /** * Predict class with confidence. */ predictWithConfidence(features: number[],): PredictionResult {
        const results = this.predictScores(features,);
        let best = results[0];
        for (let i = 1; i < results.length; i++) {
            if (results[i].score > best.score) {
                best = results[i];
            }
        }
        return best;
    }

    /** * Get model information. */ getModelInfo() {
        if (!this.modelData) {
            throw new Error('Model not loaded',);
        }
        const model = this.modelData;
        return {
            type: model.type,
            C: model.C,
            nClasses: model.classes.length,
            classes: model.classes,
            nFeatures: model.coef[0].length,
            multiClass: model.multi_class,
        };
    }
}