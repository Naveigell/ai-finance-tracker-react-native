import ReactNativeBlobUtil from 'react-native-blob-util';
import {TfIdf, TfidfConfig,} from './TfIdf';
import {LinearSVCModel, PredictionResult,} from './LinearSVCModel';

const MODEL_URL = 'https://ai-finance-tracker-python-fast-api.vercel.app/api/v1/model/download?type=json';
const MODEL_FILE_PATH = `${ReactNativeBlobUtil.fs.dirs.DocumentDir}/LinearSVC_model.json`;

interface ModelBundle {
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
    tfidf: TfidfConfig;
}

export class ModelManager {
    private tfidf: TfIdf | null = null;
    private linearSVC: LinearSVCModel | null = null;

    /** * Load complete ML model. * * One JSON file contains: * * { * model: LinearSVC, * tfidf: TfidfVectorizer * } */ async loadModel(): Promise<void> { /** * Already loaded. */
        if (this.tfidf && this.linearSVC) {
            console.log('ML model already loaded',);
            return;
        }
        let content: string;
        /** * Check local file. */ const exists = await ReactNativeBlobUtil.fs.exists(MODEL_FILE_PATH,);
        if (exists) {
            console.log('Loading model from local storage...',);
            content = await ReactNativeBlobUtil.fs.readFile(MODEL_FILE_PATH, 'utf8',); /** * Validate local JSON. */
            try {
                JSON.parse(content);
            } catch {
                console.warn('Local model is invalid JSON. Re-downloading...',);
                await ReactNativeBlobUtil.fs.unlink(MODEL_FILE_PATH,);
                content = await this.downloadModel();
            }
        } else {
            console.log('Local model not found. Downloading...',);
            content = await this.downloadModel();
        }
        /** * Parse model bundle. */ const bundle: ModelBundle = JSON.parse(content);
        /** * Validate bundle. */ this.validateBundle(bundle,);
        /** * ======================================== * TF-IDF * ======================================== */ this.tfidf = new TfIdf(bundle.tfidf,);
        /** * ======================================== * LinearSVC * ======================================== * * IMPORTANT: * * Previously this was: * * new LinearSVCModel(bundle.model) * * but LinearSVCModel had no constructor, * so bundle.model was ignored. * * The new LinearSVCModel constructor * accepts bundle.model. */ this.linearSVC = new LinearSVCModel(bundle.model,); /** * Verify both components. */
        if (!this.tfidf || !this.linearSVC) {
            throw new Error('Failed to initialize ML model components.',);
        }
        if (!this.linearSVC.isLoaded()) {
            throw new Error('LinearSVC failed to load.',);
        }
        console.log('================================',);
        console.log('Local ML model loaded',);
        console.log('TF-IDF loaded:', this.tfidf !== null,);
        console.log('LinearSVC loaded:', this.linearSVC.isLoaded(),);
        console.log('================================',);
    }

    /** * Download model JSON. */ private async downloadModel(): Promise<string> {
        console.log('Downloading model...',);
        console.log('URL:', MODEL_URL,);
        const response = await fetch(MODEL_URL,);
        if (!response.ok) {
            throw new Error(`Model download failed: HTTP ${response.status}`,);
        }
        const content = await response.text();
        if (!content || content.trim().length === 0) {
            throw new Error('Downloaded model is empty.',);
        }
        /** * Validate JSON before saving. */ let bundle: ModelBundle;
        try {
            bundle = JSON.parse(content);
        } catch {
            console.error('Invalid JSON response:', content.substring(0, 500,),);
            throw new Error('Downloaded model is not valid JSON.',);
        }
        this.validateBundle(bundle,);
        /** * Save complete model bundle. */ await ReactNativeBlobUtil.fs.writeFile(MODEL_FILE_PATH, content, 'utf8',);
        console.log('Model downloaded and saved.',);
        return content;
    }

    /** * Validate complete model bundle. */ private validateBundle(bundle: ModelBundle,): void {
        if (!bundle) {
            throw new Error('Model bundle is empty.',);
        } /** * Check LinearSVC. */
        if (!bundle.model) {
            throw new Error('Model bundle does not contain "model".',);
        }
        if (!bundle.model.coef || !bundle.model.coef.length) {
            throw new Error('LinearSVC coefficients are missing.',);
        }
        if (!bundle.model.intercept || !bundle.model.intercept.length) {
            throw new Error('LinearSVC intercept is missing.',);
        }
        if (!bundle.model.classes || !bundle.model.classes.length) {
            throw new Error('LinearSVC classes are missing.',);
        } /** * Check TF-IDF. */
        if (!bundle.tfidf) {
            throw new Error('Model bundle does not contain "tfidf".',);
        }
        if (!bundle.tfidf.vocabulary) {
            throw new Error('TF-IDF vocabulary is missing.',);
        }
        if (!Array.isArray(bundle.tfidf.idf,)) {
            throw new Error('TF-IDF IDF is missing.',);
        }
        console.log('Model bundle validation successful',);
        console.log('Classes:', bundle.model.classes.length,);
        console.log('Features:', bundle.model.coef[0].length,);
        console.log('Vocabulary:', Object.keys(bundle.tfidf.vocabulary,).length,);
    }

    /** * Check whether both models * are loaded. */ isLoaded(): boolean {
        return (this.tfidf !== null && this.linearSVC !== null && this.linearSVC.isLoaded());
    }

    /** * TF-IDF transform. */ transform(text: string,): number[] {
        if (!this.tfidf) {
            throw new Error('TF-IDF model is not loaded.',);
        }
        return this.tfidf.transform(text,);
    }

    /** * Predict category. * * Pipeline: * * text * ↓ * TF-IDF * ↓ * LinearSVC * ↓ * class */ predict(text: string,): string {
        if (!this.tfidf || !this.linearSVC) {
            throw new Error('ML model is not loaded. Call loadModel() first.',);
        }
        const features = this.tfidf.transform(text,);
        return this.linearSVC.predict(features,);
    }

    /** * Predict category with confidence. */ predictWithConfidence(text: string,): PredictionResult {
        if (!this.tfidf || !this.linearSVC) {
            throw new Error('ML model is not loaded. Call loadModel() first.',);
        }
        /** * Step 1: * Convert text to TF-IDF. */ const features = this.tfidf.transform(text,);
        console.log('TF-IDF feature count:', features.length,); /** * Step 2: * Send TF-IDF vector to LinearSVC. */
        return this.linearSVC.predictWithConfidence(features,);
    }

    /** * Get model information. */ getModelInfo() {
        if (!this.tfidf || !this.linearSVC) {
            throw new Error('ML model is not loaded.',);
        }
        return {
            linearSVC: this.linearSVC.getModelInfo(),
            tfidf: {vocabularySize: Object.keys((this.tfidf as any).vocabulary ?? {},).length,},
        };
    }
}

export const modelManager = new ModelManager();