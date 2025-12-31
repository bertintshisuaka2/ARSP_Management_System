import { drizzle } from 'drizzle-orm/mysql2';
import { companies } from './drizzle/schema.ts';
import { eq } from 'drizzle-orm';

const db = drizzle(process.env.DATABASE_URL);

const companyPins = [
  { code: 'TFM', pin: '1231' },
  { code: 'KCC', pin: '1232' },
  { code: 'KAMOA', pin: '1234' },
  { code: 'MMG', pin: '1235' },
  { code: 'MMI', pin: '1236' },
  { code: 'METACOL', pin: '1237' },
  { code: 'SICOMINES', pin: '1238' },
  { code: 'BOSS', pin: '1239' },
  { code: 'RUASHI', pin: '1240' },
];

for (const company of companyPins) {
  await db.update(companies)
    .set({ pin: company.pin })
    .where(eq(companies.code, company.code));
  console.log(`Updated ${company.code} with PIN ${company.pin}`);
}

console.log('All companies updated with PINs');
process.exit(0);
