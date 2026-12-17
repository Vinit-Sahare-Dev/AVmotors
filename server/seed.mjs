import { getDb, seedDefaults } from './db.mjs';

const db = getDb();
seedDefaults(db, true);
console.log('AV Motors SQLite database seeded successfully.');
