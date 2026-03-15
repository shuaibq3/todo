import bcrypt from 'bcryptjs';
import { db } from '../database/factory';
import { User } from '../database/types';

export const createUser = async (data: any) => {
  const { username, password, name, email } = data;
  if (!username || !password || !name) {
    throw new Error('Username, password and name are required');
  }

  const existing = await db.get('SELECT username FROM user WHERE username = ?', [username]);
  if (existing) {
    throw new Error('Username already taken');
  }

  const hash = await bcrypt.hash(password, 10);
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
  const { name, email, password } = data;
  const updates = [];
  const params: any[] = [];
  if (name) { updates.push('name = ?'); params.push(name); }
  if (email !== undefined) { updates.push('email = ?'); params.push(email); }
  if (password) {
    const hash = await bcrypt.hash(password, 10);
    updates.push('password = ?'); params.push(hash);
  }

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
