import {db} from '../database';
import {CategoryTypeHelper, CategoryType} from '../../enums/category_type';

export interface SpendingLimit {
    id?: number | null;
    daily_limit: number | null;
    monthly_limit: number | null;
    daily_limit_enabled: boolean;
    monthly_limit_enabled: boolean;
}

export const spendingLimitRepository = {
    getSpendingLimit: async (): Promise<SpendingLimit> => {
        try {
            const result = await db.execute(`
                SELECT * FROM spending_limits WHERE id = 1
            `);

            if (result.rows && result.rows.length > 0) {
                const row = result.rows[0];
                return {
                    id: row.id !== null ? Number(row.id) : null,
                    daily_limit: row.daily_limit !== null ? Number(row.daily_limit) : null,
                    monthly_limit: row.monthly_limit !== null ? Number(row.monthly_limit) : null,
                    daily_limit_enabled: row.daily_limit_enabled === 1,
                    monthly_limit_enabled: row.monthly_limit_enabled === 1,
                };
            }

            // Return default values if no record exists
            return {
                daily_limit: null,
                monthly_limit: null,
                daily_limit_enabled: false,
                monthly_limit_enabled: false,
            };
        } catch (error) {
            console.error('Error fetching spending limit:', error);
            return {
                daily_limit: null,
                monthly_limit: null,
                daily_limit_enabled: false,
                monthly_limit_enabled: false,
            };
        }
    },

    upsertSpendingLimit: async (limit: SpendingLimit): Promise<void> => {
        try {
            const existing = await db.execute(`
                SELECT id FROM spending_limits WHERE id = 1
            `);

            if (existing.rows && existing.rows.length > 0) {
                // Update existing record
                await db.execute(`
                    UPDATE spending_limits
                    SET daily_limit = ?,
                        monthly_limit = ?,
                        daily_limit_enabled = ?,
                        monthly_limit_enabled = ?,
                        updated_at = CURRENT_TIMESTAMP
                    WHERE id = 1
                `, [
                    limit.daily_limit,
                    limit.monthly_limit,
                    limit.daily_limit_enabled ? 1 : 0,
                    limit.monthly_limit_enabled ? 1 : 0,
                ]);
            } else {
                // Insert new record
                await db.execute(`
                    INSERT INTO spending_limits
                    (daily_limit, monthly_limit, daily_limit_enabled, monthly_limit_enabled)
                    VALUES (?, ?, ?, ?)
                `, [
                    limit.daily_limit,
                    limit.monthly_limit,
                    limit.daily_limit_enabled ? 1 : 0,
                    limit.monthly_limit_enabled ? 1 : 0,
                ]);
            }
        } catch (error) {
            console.error('Error upserting spending limit:', error);
            throw error;
        }
    },

    getDailyExpense: async (date: string): Promise<number> => {
        try {
            const startDate = new Date(date);
            startDate.setHours(0, 0, 0, 0);
            const endDate = new Date(date);
            endDate.setHours(23, 59, 59, 999);

            const result = await db.execute(`
                SELECT COALESCE(SUM(t.amount), 0) as total
                FROM transactions t
                JOIN categories c ON t.category_id = c.id
                JOIN category_types ct ON c.category_type_id = ct.id
                WHERE t.transaction_date >= ? AND t.transaction_date <= ?
                AND ct.name = ?
            `, [startDate.toISOString(), endDate.toISOString(), CategoryTypeHelper.label(CategoryType.EXPENSE)]);

            const total = result.rows && result.rows.length > 0 ? Number(result.rows[0].total) : 0;
            return total;
        } catch (error) {
            console.error('Error fetching daily expense:', error);
            return 0;
        }
    },

    getMonthlyExpense: async (year: number, month: number): Promise<number> => {
        try {
            const startDate = new Date(year, month, 1);
            const endDate = new Date(year, month + 1, 0);

            const result = await db.execute(`
                SELECT COALESCE(SUM(t.amount), 0) as total
                FROM transactions t
                JOIN categories c ON t.category_id = c.id
                JOIN category_types ct ON c.category_type_id = ct.id
                WHERE t.transaction_date >= ? AND t.transaction_date <= ?
                AND ct.name = ?
            `, [startDate.toISOString(), endDate.toISOString(), CategoryTypeHelper.label(CategoryType.EXPENSE)]);

            const total = result.rows && result.rows.length > 0 ? Number(result.rows[0].total) : 0;
            return total;
        } catch (error) {
            console.error('Error fetching monthly expense:', error);
            return 0;
        }
    },
};
