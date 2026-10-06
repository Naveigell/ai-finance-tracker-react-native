import ReactNativeBlobUtil from 'react-native-blob-util';
import {TfIdf, TfidfConfig} from './TfIdf';

const MODEL_URL = 'https://ai-finance-tracker-python-fast-api.vercel.app/api/v1/model/download?type=json';
const MODEL_FILE_PATH = `${ReactNativeBlobUtil.fs.dirs.DocumentDir}/LinearSVC_model.json`;

interface TfidfData {
    type: string;
    vocabulary: Record<string, number>;
    idf: number[];
    ngram_range: [number, number];
    max_features: number;
    lowercase: boolean;
    norm: string | null;
    sublinear_tf: boolean;
    use_idf: boolean;
    smooth_idf: boolean;
    binary: boolean;
    dtype?: string;
}

interface ModelBundle {
    version?: string;
    model?: { type?: string; C?: number; coef?: number[][]; intercept?: number[]; classes?: string[]; };
    tfidf?: TfidfData;
    preprocessing?: unknown;
    training?: unknown;
}

export class TfidfModel {
    private model: TfIdf | null = null;

    async loadModel(): Promise<void> {
        try {
            console.log('=================================');
            console.log('Loading TF-IDF model...');
            console.log('=================================');
            let jsonText: string;
            const exists = await ReactNativeBlobUtil.fs.exists(MODEL_FILE_PATH,);
            console.log('Local model exists:', exists,);
            if (exists) {
                console.log('Reading local model:', MODEL_FILE_PATH,);
                jsonText = await ReactNativeBlobUtil.fs.readFile(MODEL_FILE_PATH, 'utf8',);
                console.log('Local model size:', jsonText.length,); /** * Check whether local file is actually * the expected model bundle. */
                if (!this.isValidModelBundle(jsonText)) {
                    console.log('Local model is invalid.',);
                    console.log('Deleting invalid local model...',);
                    await this.deleteLocalModel();
                    jsonText = await this.downloadModel();
                }
            } else {
                jsonText = await this.downloadModel();
            }
            this.initializeFromBundle(jsonText);
            console.log('=================================',);
            console.log('TF-IDF model loaded successfully.',);
            console.log('=================================',);
        } catch (error) {
            console.error('=================================',);
            console.error('Failed to load TF-IDF model:', error,);
            console.error('=================================',);
            throw error;
        }
    }

    private async downloadModel(): Promise<string> {
        console.log('Downloading model...',);
        console.log('URL:', MODEL_URL,);
        const response = await fetch(MODEL_URL,);
        console.log('HTTP status:', response.status,);
        console.log('Content-Type:', response.headers.get('content-type',),);
        if (!response.ok) {
            throw new Error(`Failed to download model: HTTP ${response.status}`,);
        }
        const jsonText = await response.text();
        console.log('Downloaded size:', jsonText.length,);
        console.log('Downloaded preview:', jsonText.substring(0, 300),);
        if (!jsonText || jsonText.trim().length === 0) {
            throw new Error('Downloaded model is empty.',);
        }
        /** * Parse JSON. */ let bundle: ModelBundle;
        try {
            bundle = JSON.parse(jsonText);
        } catch (error) {
            console.error('Response is not valid JSON.',);
            console.error('Response:', jsonText.substring(0, 1000),);
            throw new Error('Downloaded model is not valid JSON.',);
        }
        /** * IMPORTANT DEBUGGING * * Print root keys. */ console.log('Root keys:', Object.keys(bundle),);
        console.log('Has model:', !!bundle.model,);
        console.log('Has tfidf:', !!bundle.tfidf,); /** * If tfidf does not exist, * stop here. */
        if (!bundle.tfidf) {
            console.error('Downloaded JSON does not contain "tfidf".',);
            console.error('Root keys:', Object.keys(bundle),);
            throw new Error('Downloaded model does not contain "tfidf".',);
        }
        /** * Save only after validation. */ await ReactNativeBlobUtil.fs.writeFile(MODEL_FILE_PATH, jsonText, 'utf8',);
        console.log('Model saved to:', MODEL_FILE_PATH,);
        return jsonText;
    }

    private isValidModelBundle(jsonText: string,): boolean {
        try {
            const bundle = JSON.parse(jsonText);
            if (!bundle) {
                return false;
            }
            if (typeof bundle !== 'object') {
                return false;
            }
            if (!bundle.tfidf) {
                return false;
            }
            if (!bundle.tfidf.vocabulary) {
                return false;
            }
            if (!Array.isArray(bundle.tfidf.idf,)) {
                return false;
            }
            return true;
        } catch {
            return false;
        }
    }

    private initializeFromBundle(jsonText: string,): void {
        let bundle: ModelBundle;
        try {
            bundle = JSON.parse(jsonText);
        } catch {
            throw new Error('Failed to parse model JSON.',);
        }
        console.log('Model root keys:', Object.keys(bundle),); /** * The expected structure is: * * { * "version": "...", * "model": {...}, * "tfidf": {...} * } */
        if (!bundle.tfidf) {
            throw new Error('Model bundle does not contain "tfidf".',);
        }
        const tfidf = bundle.tfidf;
        if (!tfidf.vocabulary || typeof tfidf.vocabulary !== 'object') {
            throw new Error('TF-IDF vocabulary is missing.',);
        }
        if (!Array.isArray(tfidf.idf,)) {
            throw new Error('TF-IDF IDF is missing or invalid.',);
        }
        if (!Array.isArray(tfidf.ngram_range,) || tfidf.ngram_range.length !== 2) {
            throw new Error('TF-IDF ngram_range is invalid.',);
        }
        const config: TfidfConfig = {
            vocabulary: tfidf.vocabulary,
            idf: tfidf.idf,
            ngram_range: [tfidf.ngram_range[0], tfidf.ngram_range[1],],
            max_features: tfidf.max_features,
            lowercase: tfidf.lowercase,
            norm: tfidf.norm,
            sublinear_tf: tfidf.sublinear_tf,
            use_idf: tfidf.use_idf,
            smooth_idf: tfidf.smooth_idf,
            binary: tfidf.binary,
        };
        console.log('Vocabulary size:', Object.keys(config.vocabulary,).length,);
        console.log('IDF size:', config.idf.length,);
        console.log('N-gram range:', config.ngram_range,);
        console.log('Max features:', config.max_features,);
        this.model = new TfIdf(config);
    }

    transform(text: string,): number[] {
        if (!this.model) {
            throw new Error('TF-IDF model has not been loaded. Call loadModel() first.',);
        }
        return this.model.transform(text,);
    }

    transformSparse(text: string,): Record<number, number> {
        if (!this.model) {
            throw new Error('TF-IDF model has not been loaded. Call loadModel() first.',);
        }
        return this.model.transformSparse(text,);
    }

    isLoaded(): boolean {
        return this.model !== null;
    }

    async deleteLocalModel(): Promise<void> {
        try {
            const exists = await ReactNativeBlobUtil.fs.exists(MODEL_FILE_PATH,);
            if (exists) {
                await ReactNativeBlobUtil.fs.unlink(MODEL_FILE_PATH,);
                console.log('Local model deleted.',);
            }
        } catch (error) {
            console.error('Failed to delete local model:', error,);
            throw error;
        }
    }

    getModelPath(): string {
        return MODEL_FILE_PATH;
    }
}

export const tfidfModel = new TfidfModel();