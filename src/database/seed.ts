import { db } from './database';
import { fetchClasses } from '../services/apiService';

const category_types = [
    'pemasukan', 'pengeluaran',
];

let categories: Record<string, string[]> = {
    'pemasukan': [],
    'pengeluaran': [],
};

export const seedCategories = async () => {
    try {
        const classesData = await fetchClasses();
        categories = {
            'pemasukan': classesData.pemasukan,
            'pengeluaran': classesData.pengeluaran,
        };
    } catch (error) {
        console.error('Failed to fetch classes from API, using fallback:', error);
    }

    for (const type of category_types) {
        await db.execute(
            `
      INSERT OR IGNORE INTO category_types (name)
      VALUES (?);
      `,
            [type],
        );

        console.log(`${type} inserted.`);
    }

    for (const type of category_types) {
        const result = await db.execute(
            `
            SELECT id FROM category_types WHERE name = ? LIMIT 1;
            `,
            [type]
        );

        const typeId = result.rows?.[0]?.id;

        if (typeId) {
            const list = categories[type as keyof typeof categories];

            for (const category of list) {
                await db.execute(
                    `
                    INSERT OR IGNORE INTO categories (name, category_type_id)
                    VALUES (?, ?);
                    `,
                    [category, typeId]
                );

                console.log(`${category} with type ${type} inserted.`);
            }
        }
    }

    console.log('Categories seeded');
};

export const seedTransactions = async () => {
    // Get categories with their type information to handle duplicate names
    const categoriesResult = await db.execute(`
        SELECT c.id, c.name, ct.name as type_name
        FROM categories c
        JOIN category_types ct ON c.category_type_id = ct.id;
    `);

    const categoryMap: Record<string, number> = {};
    for (const row of categoriesResult.rows || []) {
        const key = `${row.name}_${row.type_name}`;
        categoryMap[key] = Number(row.id);
    }

    console.log('Transactions seeded');
};
