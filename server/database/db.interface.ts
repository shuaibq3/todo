export interface IDatabase {
  run(query: string, params?: any[]): Promise<any>;
  get<T>(query: string, params?: any[]): Promise<T | undefined>;
  all<T>(query: string, params?: any[]): Promise<T[]>;
  exec(query: string): Promise<void>;
  close(): Promise<void>;
}
