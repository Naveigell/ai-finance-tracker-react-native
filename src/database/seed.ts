import { db } from './database';
import { fetchClasses } from '../services/apiService';
import {CategoryType, CategoryTypeHelper} from "../enums/category_type.ts";

const category_types = [CategoryTypeHelper.label(CategoryType.EXPENSE), CategoryTypeHelper.label(CategoryType.INCOME)];

let categories: Record<string, string[]> = {
    [CategoryTypeHelper.label(CategoryType.EXPENSE)]: [],
    [CategoryTypeHelper.label(CategoryType.INCOME)]: [],
};

export const seedCategories = async () => {
    try {
        const classesData = await fetchClasses();

        categories = {
            [CategoryTypeHelper.label(CategoryType.INCOME)]: classesData.pemasukan,
            [CategoryTypeHelper.label(CategoryType.EXPENSE)]: classesData.pengeluaran,
        };
    } catch (error) {
        console.error(
            'Failed to fetch classes from API, using fallback:',
            error,
        );
    }

    for (const type of category_types) {
        const typeResult = await db.execute(
            `
            SELECT id
            FROM category_types
            WHERE name = ?
            LIMIT 1;
            `,
            [type],
        );

        let typeId = typeResult.rows?.[0]?.id;

        if (!typeId) {
            const insertResult = await db.execute(
                `
                INSERT INTO category_types (name)
                VALUES (?);
                `,
                [type],
            );

            typeId = Number(insertResult.insertId);

            console.log(`${type} inserted.`);
        } else {
            console.log(`${type} already exists, skipped.`);
        }

        if (typeId) {
            const list = categories[type];

            for (const category of list) {
                const categoryResult = await db.execute(
                    `
                    SELECT id
                    FROM categories
                    WHERE name = ?
                      AND category_type_id = ?
                    LIMIT 1;
                    `,
                    [category, typeId],
                );

                const categoryId = categoryResult.rows?.[0]?.id;

                if (!categoryId) {
                    await db.execute(
                        `
                        INSERT INTO categories (
                            name,
                            category_type_id
                        )
                        VALUES (?, ?);
                        `,
                        [category, typeId],
                    );

                    console.log(`${category} with type ${type} inserted.`);
                } else {
                    console.log(`${category} with type ${type} already exists, skipped.`);
                }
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
