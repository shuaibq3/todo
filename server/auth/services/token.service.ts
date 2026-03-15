import jwt from 'jsonwebtoken';
import { ulid } from 'ulid';
import { db } from '../../database/factory';

export const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';
export const REFRESH_SECRET = process.env.REFRESH_SECRET || 'super-refresh-secret-key';

const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export const signAccessToken = (username: string): string =>
  jwt.sign({ username, role: 'user' }, JWT_SECRET, { expiresIn: '15m' });

export const signRefreshToken = (username: string): string =>
  jwt.sign({ username }, REFRESH_SECRET, { expiresIn: '7d' });

export const verifyRefreshToken = (token: string): { username: string } => {
  return jwt.verify(token, REFRESH_SECRET) as { username: string };
};

export const persistRefreshToken = async (refreshToken: string, userId: string): Promise<void> => {
  const tokenId = ulid();
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS).toISOString();
  const createdAt = new Date().toISOString();

  await db.run(
    'INSERT INTO refreshTokens (id, token, userId, expiresAt, createdAt, revoked) VALUES (?, ?, ?, ?, ?, 0)',
    [tokenId, refreshToken, userId, expiresAt, createdAt]
  );
};

export const findValidRefreshTokenRecord = async (token: string) => {
  const record = await db.get<any>(
    'SELECT * FROM refreshTokens WHERE token = ? AND revoked = 0',
    [token]
  );
  return record ?? null;
};
