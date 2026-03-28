import path from 'path';
import { IDatabase } from './db.interface';
import { SqliteDatabase } from './sqlite.db';
import { PostgresDatabase } from './postgres.db';
import { getProjectRoot } from '@todo/common/utils/pathUtils';

const PROJECT_ROOT = getProjectRoot(__dirname);

export class DatabaseFactory {
  static createDatabase(): IDatabase {
    const dbType = process.env.DB_TYPE || 'sqlite';

    switch (dbType.toLowerCase()) {
      case 'postgres':
      case 'postgresql':
        const connectionString = process.env.DATABASE_URL;
        if (!connectionString) {
          throw new Error('DATABASE_URL environment variable is required for Postgres connection');
        }
        return new PostgresDatabase(connectionString);

      case 'sqlite':
        const defaultPath = path.join(PROJECT_ROOT, 'server/todo.sqlite');
        const dbPath = process.env.DB_PATH || defaultPath;
        return new SqliteDatabase(dbPath);

      default:
        throw new Error(`Unsupported database type: ${dbType}`);
    }
  }
}

// Export a singleton instance for convenience
export const db = DatabaseFactory.createDatabase();
