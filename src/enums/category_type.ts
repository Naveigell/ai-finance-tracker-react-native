export const CategoryType = {
    EXPENSE: 'expense',
    INCOME: 'income',
} as const;

export type CategoryType = typeof CategoryType[keyof typeof CategoryType];

export const CategoryTypeHelper = {
    /**
     * Translates the category type into an Indonesian label
     */
    label(type: CategoryType): string {
        const labels: Record<CategoryType, string> = {
            [CategoryType.EXPENSE]: 'pengeluaran',
            [CategoryType.INCOME]: 'pemasukan',
        };
        return labels[type];
    },

    getKeyFromLabel(label: string): CategoryType | null {
        const normalized = label?.trim().toLowerCase();

        if (normalized === CategoryType.EXPENSE || normalized === this.label(CategoryType.EXPENSE)) {
            return CategoryType.EXPENSE;
        }

        if (normalized === CategoryType.INCOME || normalized === this.label(CategoryType.INCOME)) {
            return CategoryType.INCOME;
        }

        return null; // Returns null if no match is found
    },

    isValid(type: string): type is CategoryType {
        return this.getKeyFromLabel(type) !== null;
    },

    validate(type: string) {
        if (!this.isValid(type)) {
            throw new Error('Category type is not valid');
        }
    },

    isExpense(string: string) {
        this.validate(string);

        return this.getKeyFromLabel(string) === CategoryType.EXPENSE;
    },

    isIncome(string: string) {
        this.validate(string);

        return this.getKeyFromLabel(string) === CategoryType.INCOME;
    },
};
