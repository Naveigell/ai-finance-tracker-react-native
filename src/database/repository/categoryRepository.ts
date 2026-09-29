import {db} from './../database';

export interface Category {
    id: number;
    name: string;
    type_name: string;
}

export const findCategoryByPrediction = async (
    prediction: string,
): Promise<Category | null> => {
    const parts = prediction.split(',');

    if (parts.length !== 2) {
        console.error('Invalid prediction format:', prediction);
        return null;
    }

    const typeName = parts[0].trim();
    const categoryName = parts[1].trim();

    const result = await db.execute(
        `
      SELECT
        c.id,
        c.name,
        ct.name AS type_name
      FROM categories c
      INNER JOIN category_types ct
        ON c.category_type_id = ct.id
      WHERE LOWER(ct.name) = LOWER(?)
        AND LOWER(c.name) = LOWER(?)
      LIMIT 1
    `,
        [typeName, categoryName],
    );

    const rows = result.rows || [];

    if (rows.length === 0) {
        console.warn('Category not found:', {
            typeName,
            categoryName,
        });

        return null;
    }

    const row = rows[0];

    return {
        id: Number(row.id),
        name: String(row.name),
        type_name: String(row.type_name),
    };
};