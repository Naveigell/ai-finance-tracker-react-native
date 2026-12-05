import {db} from './../database';

export interface MonthlyBalance {
    id?: number;
    year: number;
    month: number;
    balance: number;
    total_income: number;
    total_expense: number;
    note?: string;
    created_at?: string;
    updated_at?: string;
}

export const createMonthlyBalance = async (
    data: Omit<MonthlyBalance, 'id' | 'created_at' | 'updated_at'>,
): Promise<MonthlyBalance> => {
    const result = await db.execute(
        `
        INSERT INTO monthly_balances (year, month, balance, total_income, total_expense, note)
        VALUES (?, ?, ?, ?, ?, ?)
        `,
        [data.year, data.month, data.balance, data.total_income, data.total_expense, data.note || null],
    );

    const insertedId = result.insertId;
    return getMonthlyBalanceById(insertedId);
};

export const getMonthlyBalanceById = async (id: number): Promise<MonthlyBalance | null> => {
    const result = await db.execute(
        `
        SELECT * FROM monthly_balances WHERE id = ?
        `,
        [id],
    );

    const rows = result.rows || [];
    if (rows.length === 0) return null;

    const row = rows[0];
    return {
        id: Number(row.id),
        year: Number(row.year),
        month: Number(row.month),
        balance: Number(row.balance),
        total_income: Number(row.total_income),
        total_expense: Number(row.total_expense),
        note: row.note || undefined,
        created_at: row.created_at,
        updated_at: row.updated_at,
    };
};

export const getMonthlyBalanceByYearMonth = async (
    year: number,
    month: number,
): Promise<MonthlyBalance | null> => {
    const result = await db.execute(
        `
        SELECT * FROM monthly_balances WHERE year = ? AND month = ?
        `,
        [year, month],
    );

    const rows = result.rows || [];
    if (rows.length === 0) return null;

    const row = rows[0];
    return {
        id: Number(row.id),
        year: Number(row.year),
        month: Number(row.month),
        balance: Number(row.balance),
        total_income: Number(row.total_income),
        total_expense: Number(row.total_expense),
        note: row.note || undefined,
        created_at: row.created_at,
        updated_at: row.updated_at,
    };
};

export const getAllMonthlyBalances = async (): Promise<MonthlyBalance[]> => {
    const result = await db.execute(
        `
        SELECT * FROM monthly_balances ORDER BY year DESC, month DESC
        `,
    );

    const rows = result.rows || [];
    return rows.map((row) => ({
        id: Number(row.id),
        year: Number(row.year),
        month: Number(row.month),
        balance: Number(row.balance),
        total_income: Number(row.total_income),
        total_expense: Number(row.total_expense),
        note: row.note || undefined,
        created_at: row.created_at,
        updated_at: row.updated_at,
    }));
};

export const updateMonthlyBalance = async (
    id: number,
    data: Partial<Omit<MonthlyBalance, 'id' | 'created_at' | 'updated_at'>>,
): Promise<MonthlyBalance | null> => {
    const fields: string[] = [];
    const values: any[] = [];

    if (data.balance !== undefined) {
        fields.push('balance = ?');
        values.push(data.balance);
    }
    if (data.total_income !== undefined) {
        fields.push('total_income = ?');
        values.push(data.total_income);
    }
    if (data.total_expense !== undefined) {
        fields.push('total_expense = ?');
        values.push(data.total_expense);
    }
    if (data.note !== undefined) {
        fields.push('note = ?');
        values.push(data.note);
    }

    if (fields.length === 0) return getMonthlyBalanceById(id);

    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    await db.execute(
        `
        UPDATE monthly_balances SET ${fields.join(', ')} WHERE id = ?
        `,
        values,
    );

    return getMonthlyBalanceById(id);
};

export const deleteMonthlyBalance = async (id: number): Promise<boolean> => {
    const result = await db.execute(
        `
        DELETE FROM monthly_balances WHERE id = ?
        `,
        [id],
    );

    return result.rowsAffected > 0;
};

export const calculateMonthlyBalanceFromTransactions = async (
    year: number,
    month: number,
): Promise<{ income: number; expense: number; balance: number }> => {
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = `${year}-${String(month).padStart(2, '0')}-31`;

    const incomeResult = await db.execute(
        `
        SELECT SUM(t.amount) as total
        FROM transactions t
        JOIN categories c ON t.category_id = c.id
        JOIN category_types ct ON c.category_type_id = ct.id
        WHERE ct.name = 'pemasukan'
        AND DATE(t.transaction_date) >= DATE(?)
        AND DATE(t.transaction_date) <= DATE(?)
        `,
        [startDate, endDate],
    );

    const expenseResult = await db.execute(
        `
        SELECT SUM(t.amount) as total
        FROM transactions t
        JOIN categories c ON t.category_id = c.id
        JOIN category_types ct ON c.category_type_id = ct.id
        WHERE ct.name = 'pengeluaran'
        AND DATE(t.transaction_date) >= DATE(?)
        AND DATE(t.transaction_date) <= DATE(?)
        `,
        [startDate, endDate],
    );

    const income = Number(incomeResult.rows?.[0]?.total || 0);
    const expense = Number(expenseResult.rows?.[0]?.total || 0);
    const balance = income - expense;

    return { income, expense, balance };
};

export const syncMonthlyBalanceWithTransactions = async (
    year: number,
    month: number,
): Promise<MonthlyBalance> => {
    const calculated = await calculateMonthlyBalanceFromTransactions(year, month);
    
    const existing = await getMonthlyBalanceByYearMonth(year, month);
    
    if (existing) {
        return await updateMonthlyBalance(existing.id!, {
            balance: calculated.balance,
            total_income: calculated.income,
            total_expense: calculated.expense,
        }) as MonthlyBalance;
    } else {
        return await createMonthlyBalance({
            year,
            month,
            balance: calculated.balance,
            total_income: calculated.income,
            total_expense: calculated.expense,
        });
    }
};
