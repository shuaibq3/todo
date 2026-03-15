import { db } from '../../database/factory';
import { User } from '../../database/types';
import { hashPassword } from './password.service';

const buildUpdateFields = async (data: {
  name?: string;
  email?: string;
  password?: string;
}): Promise<{ updates: string[]; params: any[] }> => {
  const updates: string[] = [];
  const params: any[] = [];

  if (data.name) { updates.push('name = ?'); params.push(data.name); }
  if (data.email !== undefined) { updates.push('email = ?'); params.push(data.email); }
  if (data.password) {
    const hash = await hashPassword(data.password);
    updates.push('password = ?');
    params.push(hash);
  }

  return { updates, params };
};

export const createUser = async (data: any) => {
  const { username, password, name, email } = data;
  if (!username || !password || !name) {
    throw new Error('Username, password and name are required');
  }

  const existing = await db.get('SELECT username FROM user WHERE username = ?', [username]);
  if (existing) throw new Error('Username already taken');

  const hash = await hashPassword(password);
  await db.run(
    'INSERT INTO user (username, password, name, email) VALUES (?, ?, ?, ?)',
    [username, hash, name, email || null]
  );
  return { username, name };
};

export const checkUsername = async (username: string) => {
  const user = await db.get('SELECT username FROM user WHERE username = ?', [username]);
  return { available: !user };
};

export const getUser = async (userId: string) => {
  const user = await db.get<User>('SELECT username, name, email FROM user WHERE username = ?', [userId]);
  if (!user) throw new Error('User not found');
  return user;
};

export const updateUser = async (userId: string, data: any) => {
  const { updates, params } = await buildUpdateFields(data);

  if (updates.length > 0) {
    params.push(userId);
    await db.run(`UPDATE user SET ${updates.join(', ')} WHERE username = ?`, params);
  }
  return { updated: updates.length > 0 };
};

export const deleteUser = async (userId: string) => {
  await db.run('DELETE FROM user WHERE username = ?', [userId]);
  return { deleted: true };
};
