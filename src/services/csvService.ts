import {db} from '../database/database';
import RNFS from 'react-native-fs';
import {Platform} from 'react-native';

export interface TransactionExport {
    id: number;
    uuid: string;
    category_name: string;
    category_type: string;
    description: string;
    amount: number;
    transaction_date: string;
    note?: string;
}

export const exportTransactionsToCSV = async (
    startDate: string,
    endDate: string,
): Promise<string> => {
    const result = await db.execute(
        `
        SELECT 
            t.id,
            t.uuid,
            c.name as category_name,
            ct.name as category_type,
            t.description,
            t.amount,
            t.transaction_date,
            t.note
        FROM transactions t
        JOIN categories c ON t.category_id = c.id
        JOIN category_types ct ON c.category_type_id = ct.id
        WHERE DATE(t.transaction_date) >= DATE(?)
        AND DATE(t.transaction_date) <= DATE(?)
        ORDER BY t.transaction_date ASC
        `,
        [startDate, endDate],
    );

    const transactions = result.rows || [];

    if (transactions.length === 0) {
        throw new Error('No transactions found in the specified date range');
    }

    const headers = ['ID', 'UUID', 'Category', 'Type', 'Description', 'Amount', 'Date', 'Note'];
    const csvRows = [headers.join(',')];

    transactions.forEach((row: any) => {
        const values = [
            row.id,
            row.uuid,
            `"${row.category_name}"`,
            `"${row.category_type}"`,
            `"${row.description.replace(/"/g, '""')}"`,
            row.amount,
            row.transaction_date,
            row.note ? `"${row.note.replace(/"/g, '""')}"` : '',
        ];
        csvRows.push(values.join(','));
    });

    const csvContent = csvRows.join('\n');

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `transactions_export_${timestamp}.csv`;
    const filePath = `${RNFS.DocumentDirectoryPath}/${fileName}`;

    await RNFS.writeFile(filePath, csvContent, 'utf8');

    return filePath;
};

export const importTransactionsFromCSV = async (filePath: string): Promise<number> => {
    const csvContent = await RNFS.readFile(filePath, 'utf8');
    const lines = csvContent.split('\n').filter(line => line.trim());

    if (lines.length < 2) {
        throw new Error('CSV file is empty or has no data rows');
    }

    const headers = lines[0].split(',');
    let importedCount = 0;

    for (let i = 1; i < lines.length; i++) {
        const values = parseCSVLine(lines[i]);
        
        if (values.length < 7) continue;

        const categoryResult = await db.execute(
            `
            SELECT c.id
            FROM categories c
            JOIN category_types ct ON c.category_type_id = ct.id
            WHERE c.name = ? AND ct.name = ?
            LIMIT 1
            `,
            [values[2].replace(/"/g, ''), values[3].replace(/"/g, '')],
        );

        const categoryId = categoryResult.rows?.[0]?.id;

        if (!categoryId) {
            console.warn(`Category not found for row ${i}: ${values[2]} / ${values[3]}`);
            continue;
        }

        try {
            await db.execute(
                `
                INSERT INTO transactions (uuid, category_id, description, amount, transaction_date, note)
                VALUES (?, ?, ?, ?, ?, ?)
                `,
                [
                    values[1].replace(/"/g, ''),
                    categoryId,
                    values[4].replace(/"/g, '').replace(/""/g, '"'),
                    parseFloat(values[5]),
                    values[6].replace(/"/g, ''),
                    values[7] ? values[7].replace(/"/g, '').replace(/""/g, '"') : null,
                ],
            );
            importedCount++;
        } catch (error) {
            console.error(`Error importing row ${i}:`, error);
        }
    }

    return importedCount;
};

const parseCSVLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        const nextChar = line[i + 1];

        if (char === '"') {
            if (inQuotes && nextChar === '"') {
                current += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            result.push(current);
            current = '';
        } else {
            current += char;
        }
    }

    result.push(current);
    return result;
};

export const exportMonthlyBalancesToCSV = async (): Promise<string> => {
    const result = await db.execute(
        `
        SELECT 
            id,
            year,
            month,
            balance,
            total_income,
            total_expense,
            note,
            created_at,
            updated_at
        FROM monthly_balances
        ORDER BY year DESC, month DESC
        `,
    );

    const balances = result.rows || [];

    if (balances.length === 0) {
        throw new Error('No monthly balances found');
    }

    const headers = ['ID', 'Year', 'Month', 'Balance', 'Total Income', 'Total Expense', 'Note', 'Created At', 'Updated At'];
    const csvRows = [headers.join(',')];

    balances.forEach((row: any) => {
        const values = [
            row.id,
            row.year,
            row.month,
            row.balance,
            row.total_income,
            row.total_expense,
            row.note ? `"${row.note.replace(/"/g, '""')}"` : '',
            row.created_at,
            row.updated_at,
        ];
        csvRows.push(values.join(','));
    });

    const csvContent = csvRows.join('\n');

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `monthly_balances_export_${timestamp}.csv`;
    const filePath = `${RNFS.DocumentDirectoryPath}/${fileName}`;

    await RNFS.writeFile(filePath, csvContent, 'utf8');

    return filePath;
};
