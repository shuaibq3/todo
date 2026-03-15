import bcrypt from 'bcryptjs';
import { db } from '../../database/factory';
import { User } from '../../database/types';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  persistRefreshToken,
  findValidRefreshTokenRecord,
} from './token.service';

const findUserByUsername = async (username: string): Promise<User | undefined> => {
  return db.get<User>('SELECT * FROM user WHERE username = ?', [username]);
};

export const loginUser = async (username?: string, password?: string) => {
  if (!username || !password) {
    throw new Error('Username and password required');
  }

  const user = await findUserByUsername(username);
  if (!user?.password) {
    throw new Error('Invalid credentials');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error('Invalid credentials');
  }

  const accessToken = signAccessToken(user.username);
  const refreshToken = signRefreshToken(user.username);
  await persistRefreshToken(refreshToken, user.username);

  return { accessToken, refreshToken };
};

export const refreshUserToken = async (refreshToken?: string) => {
  if (!refreshToken) throw new Error('Refresh token required');

  const record = await findValidRefreshTokenRecord(refreshToken);
  if (!record) throw new Error('Invalid or revoked refresh token');

  if (new Date(record.expiresAt) < new Date()) {
    throw new Error('Refresh token expired');
  }

  const payload = verifyRefreshToken(refreshToken);
  const accessToken = signAccessToken(payload.username);

  return { accessToken };
};
