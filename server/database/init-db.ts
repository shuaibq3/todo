import fs from 'fs';
import path from 'path';
import { db } from './factory';

const runMigration = async () => {
  const migrationPath = path.resolve(__dirname, 'migrations/001_initial_schema.sql');
  
  if (!fs.existsSync(migrationPath)) {
    console.error('Migration file not found:', migrationPath);
    process.exit(1);
  }

  const sql = fs.readFileSync(migrationPath, 'utf8');

  try {
    await db.exec(sql);
    console.log('Migration completed successfully.');
  } catch (err: any) {
    console.error('Migration failed:', err.message);
    process.exit(1);
  } finally {
    await db.close();
  }
};

runMigration();
