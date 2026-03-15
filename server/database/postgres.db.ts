import { Pool } from 'pg';
import { IDatabase } from './db.interface';

export class PostgresDatabase implements IDatabase {
  private pool: Pool;

  constructor(connectionString: string) {
    this.pool = new Pool({
      connectionString,
    });
  }

  private translateQuery(query: string): string {
    let index = 1;
    return query.replace(/\?/g, () => `$${index++}`);
  }

  async run(query: string, params: any[] = []): Promise<any> {
    const result = await this.pool.query(this.translateQuery(query), params);
    return result;
  }

  async get<T>(query: string, params: any[] = []): Promise<T | undefined> {
    const result = await this.pool.query(this.translateQuery(query), params);
    return result.rows[0] as T;
  }

  async all<T>(query: string, params: any[] = []): Promise<T[]> {
    const result = await this.pool.query(this.translateQuery(query), params);
    return result.rows as T[];
  }

  async exec(query: string): Promise<void> {
    await this.pool.query(query);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}
