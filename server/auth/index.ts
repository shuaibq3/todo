import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ulid } from 'ulid';
import { db } from '../database/factory';
import { User } from '../database/types';

export const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';
export const REFRESH_SECRET = process.env.REFRESH_SECRET || 'super-refresh-secret-key';

export const loginUser = async (username?: string, password?: string) => {
  if (!username || !password) {
    throw new Error('Username and password required');
  }

  const user = await db.get<User>('SELECT * FROM user WHERE username = ?', [username]);
  if (!user || !user.password) {
    throw new Error('Invalid credentials');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error('Invalid credentials');
  }

  const accessToken = jwt.sign({ username: user.username, role: 'user' }, JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ username: user.username }, REFRESH_SECRET, { expiresIn: '7d' });

  const tokenId = ulid();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const createdAt = new Date().toISOString();

  await db.run(
    'INSERT INTO refreshTokens (id, token, userId, expiresAt, createdAt, revoked) VALUES (?, ?, ?, ?, ?, 0)',
    [tokenId, refreshToken, user.username, expiresAt, createdAt]
  );

  return { accessToken, refreshToken };
};

export const refreshUserToken = async (refreshToken?: string) => {
  if (!refreshToken) throw new Error('Refresh token required');

  const tokenRecord = await db.get<any>('SELECT * FROM refreshTokens WHERE token = ? AND revoked = 0', [refreshToken]);
  if (!tokenRecord) {
    throw new Error('Invalid or revoked refresh token');
  }

  if (new Date(tokenRecord.expiresAt) < new Date()) {
    throw new Error('Refresh token expired');
  }

  const payload = jwt.verify(refreshToken, REFRESH_SECRET) as any;
  const accessToken = jwt.sign({ username: payload.username, role: 'user' }, JWT_SECRET, { expiresIn: '15m' });

  return { accessToken };
};
