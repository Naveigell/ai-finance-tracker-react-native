import { db } from './database';

export const initializeDatabase = async () => {

    // if (__DEV__) {
    //     await db.execute('DROP TABLE IF EXISTS transactions;');
    //     await db.execute('DROP TABLE IF EXISTS categories;');
    //     await db.execute('DROP TABLE IF EXISTS category_types;');
    // }

    await db.execute(`
        CREATE TABLE IF NOT EXISTS category_types (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL
        )
    `);

    await db.execute(`
        CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category_type_id INTEGER,
            name TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
    `);

    await db.execute(`
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            uuid TEXT NOT NULL UNIQUE,
            category_id INTEGER,
            predicted_category_id INTEGER,
            description TEXT NOT NULL,
            amount REAL NOT NULL,
            prediction_confidence REAL,
            prediction_source TEXT DEFAULT 'manual',
            transaction_date TEXT NOT NULL,
            note TEXT,
            date DATE DEFAULT CURRENT_TIMESTAMP,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
            
            FOREIGN KEY (category_id)
            REFERENCES categories(id),
            FOREIGN KEY (predicted_category_id)
            REFERENCES categories(id)
        );
    `);

    await db.execute(`
        CREATE TABLE IF NOT EXISTS ml_models (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            model_name TEXT NOT NULL,
            model_type TEXT NOT NULL,
            version TEXT NOT NULL,
            model_path TEXT,
            vectorizer_path TEXT,
            accuracy REAL,
            macro_f1 REAL,
            trained_at TEXT,
            is_active INTEGER DEFAULT 0
        );
    `);

    await db.execute(`
        CREATE TABLE IF NOT EXISTS monthly_balances (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            year INTEGER NOT NULL,
            month INTEGER NOT NULL,
            balance REAL NOT NULL DEFAULT 0,
            total_income REAL NOT NULL DEFAULT 0,
            total_expense REAL NOT NULL DEFAULT 0,
            note TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(year, month)
        );
    `);

    await db.execute(`
        CREATE TABLE IF NOT EXISTS spending_limits (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            daily_limit REAL,
            monthly_limit REAL,
            daily_limit_enabled INTEGER DEFAULT 0,
            monthly_limit_enabled INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
    `);

    console.log('Database initialized');
};