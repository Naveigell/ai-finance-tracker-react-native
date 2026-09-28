import { db } from './database';

const category_types = [
    'incomes', 'expenses',
];

const categories = {
    'incomes': [
        'Business',
        'Bonus',
        'Salary',
        'Investment',
        'Others',
        'Sales',
    ],
    'expenses': [
        'Shopping',
        'Entertainment',
        'Investment',
        'Health',
        'Communication',
        'Others',
        'Food',
        'Education',
        'Bills',
        'Housing',
        'Transportation',
    ]
};

export const seedCategories = async () => {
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

    const sampleTransactions = [
        // Income Categories
        {
            category_id: categoryMap['Salary_incomes'],
            description: 'Pembayaran gaji bulanan',
            amount: 7750000.00,
            transaction_date: '2026-09-01',
            note: 'Pendapatan bulanan rutin'
        },
        {
            category_id: categoryMap['Salary_incomes'],
            description: 'Bonus kinerja',
            amount: 2325000.00,
            transaction_date: '2026-09-15',
            note: 'Bonus kinerja triwulan'
        },
        {
            category_id: categoryMap['Business_incomes'],
            description: 'Pembayaran proyek freelance',
            amount: 1240000.00,
            transaction_date: '2026-09-22',
            note: 'Proyek pengembangan web'
        },
        {
            category_id: categoryMap['Business_incomes'],
            description: 'Biaya konsultasi',
            amount: 1860000.00,
            transaction_date: '2026-09-28',
            note: 'Layanan konsultasi bisnis'
        },
        {
            category_id: categoryMap['Bonus_incomes'],
            description: 'Bonus akhir tahun',
            amount: 4650000.00,
            transaction_date: '2026-09-10',
            note: 'Bonus kinerja tahunan'
        },
        {
            category_id: categoryMap['Bonus_incomes'],
            description: 'Bonus rujukan',
            amount: 775000.00,
            transaction_date: '2026-09-20',
            note: 'Hadiah rujukan karyawan'
        },
        {
            category_id: categoryMap['Investment_incomes'],
            description: 'Pembelian saham',
            amount: 775000.00,
            transaction_date: '2026-09-15',
            note: 'Investasi saham teknologi'
        },
        {
            category_id: categoryMap['Investment_incomes'],
            description: 'Pembayaran dividen',
            amount: 232500.00,
            transaction_date: '2026-09-25',
            note: 'Pendapatan dividen triwulan'
        },
        {
            category_id: categoryMap['Others_incomes'],
            description: 'Hadiah diterima',
            amount: 310000.00,
            transaction_date: '2026-09-05',
            note: 'Hadiah ulang tahun dari keluarga'
        },
        {
            category_id: categoryMap['Others_incomes'],
            description: 'Hadiah cashback',
            amount: 69750.00,
            transaction_date: '2026-09-18',
            note: 'Cashback kartu kredit'
        },
        {
            category_id: categoryMap['Sales_incomes'],
            description: 'Penjualan produk online',
            amount: 542500.00,
            transaction_date: '2026-09-12',
            note: 'Menjual elektronik bekas'
        },
        {
            category_id: categoryMap['Sales_incomes'],
            description: 'Komisi yang diperoleh',
            amount: 930000.00,
            transaction_date: '2026-09-26',
            note: 'Komisi penjualan'
        },
        // Expense Categories
        {
            category_id: categoryMap['Shopping_expenses'],
            description: 'Pembelian pakaian baru',
            amount: 186000.00,
            transaction_date: '2026-09-10',
            note: 'Lemari pakaian musim gugur'
        },
        {
            category_id: categoryMap['Shopping_expenses'],
            description: 'Pembelian elektronik',
            amount: 463450.00,
            transaction_date: '2026-09-25',
            note: 'Headphone baru'
        },
        {
            category_id: categoryMap['Entertainment_expenses'],
            description: 'Tiket film dan snack',
            amount: 54250.00,
            transaction_date: '2026-09-07',
            note: 'Jalan-jalan akhir pekan'
        },
        {
            category_id: categoryMap['Entertainment_expenses'],
            description: 'Tiket konser',
            amount: 131750.00,
            transaction_date: '2026-09-19',
            note: 'Acara musik langsung'
        },
        {
            category_id: categoryMap['Health_expenses'],
            description: 'Pembelian di apotek',
            amount: 38750.00,
            transaction_date: '2026-09-14',
            note: 'Vitamin dan suplemen'
        },
        {
            category_id: categoryMap['Health_expenses'],
            description: 'Konsultasi dokter',
            amount: 116250.00,
            transaction_date: '2026-09-27',
            note: 'Pemeriksaan tahunan'
        },
        {
            category_id: categoryMap['Communication_expenses'],
            description: 'Pembayaran tagihan telepon',
            amount: 62000.00,
            transaction_date: '2026-09-18',
            note: 'Paket seluler bulanan'
        },
        {
            category_id: categoryMap['Communication_expenses'],
            description: 'Tagihan internet',
            amount: 93000.00,
            transaction_date: '2026-09-02',
            note: 'Layanan internet bulanan'
        },
        {
            category_id: categoryMap['Others_expenses'],
            description: 'Pengeluaran lain-lain',
            amount: 46500.00,
            transaction_date: '2026-09-08',
            note: 'Berbagai pembelian kecil'
        },
        {
            category_id: categoryMap['Others_expenses'],
            description: 'Biaya ATM',
            amount: 4650.00,
            transaction_date: '2026-09-21',
            note: 'Biaya penarikan bank'
        },
        {
            category_id: categoryMap['Food_expenses'],
            description: 'Belanja bahan makanan di supermarket',
            amount: 233275.00,
            transaction_date: '2026-09-03',
            note: 'Belanja mingguan'
        },
        {
            category_id: categoryMap['Food_expenses'],
            description: 'Makan malam di restoran',
            amount: 100750.00,
            transaction_date: '2026-09-16',
            note: 'Makan malam keluarga'
        },
        {
            category_id: categoryMap['Education_expenses'],
            description: 'Langganan kursus online',
            amount: 46484.00,
            transaction_date: '2026-09-20',
            note: 'Pengembangan profesional'
        },
        {
            category_id: categoryMap['Education_expenses'],
            description: 'Pembelian buku teks',
            amount: 137950.00,
            transaction_date: '2026-09-11',
            note: 'Bahan studi'
        },
        {
            category_id: categoryMap['Bills_expenses'],
            description: 'Pembayaran tagihan listrik',
            amount: 131750.00,
            transaction_date: '2026-09-12',
            note: 'Utilitas bulanan'
        },
        {
            category_id: categoryMap['Bills_expenses'],
            description: 'Tagihan air',
            amount: 69750.00,
            transaction_date: '2026-09-04',
            note: 'Layanan air bulanan'
        },
        {
            category_id: categoryMap['Housing_expenses'],
            description: 'Pembayaran sewa',
            amount: 1860000.00,
            transaction_date: '2026-09-01',
            note: 'Sewa bulanan'
        },
        {
            category_id: categoryMap['Housing_expenses'],
            description: 'Perawatan rumah',
            amount: 232500.00,
            transaction_date: '2026-09-17',
            note: 'Perbaikan pipa'
        },
        {
            category_id: categoryMap['Transportation_expenses'],
            description: 'Isi bensin di SPBU',
            amount: 69750.00,
            transaction_date: '2026-09-05',
            note: 'Bahan bakar mobil'
        },
        {
            category_id: categoryMap['Transportation_expenses'],
            description: 'Perjalanan Uber ke bandara',
            amount: 54250.00,
            transaction_date: '2026-09-23',
            note: 'Perjalanan bisnis'
        },
        {
            category_id: categoryMap['Investment_expenses'],
            description: 'Biaya platform investasi',
            amount: 23250.00,
            transaction_date: '2026-09-13',
            note: 'Biaya platform trading bulanan'
        },
        {
            category_id: categoryMap['Investment_expenses'],
            description: 'Biaya penasihat keuangan',
            amount: 310000.00,
            transaction_date: '2026-09-24',
            note: 'Biaya konsultasi triwulan'
        },
    ];

    for (const transaction of sampleTransactions) {
        if (transaction.category_id) {
            await db.execute(
                `
                INSERT OR IGNORE INTO transactions 
                (category_id, description, amount, transaction_date, note, prediction_source)
                VALUES (?, ?, ?, ?, ?, 'manual');
                `,
                [
                    transaction.category_id,
                    transaction.description,
                    transaction.amount,
                    transaction.transaction_date,
                    transaction.note
                ]
            );

            console.log(`Transaction: ${transaction.description} inserted.`);
        }
    }

    console.log('Transactions seeded');
};
