import jwt from 'jsonwebtoken';
import { ulid } from 'ulid';
import { db } from '../database/factory';

const SIGN_SECRET = process.env.SIGN_SECRET || 'super-sign-secret-key';

export const saveAttachment = async (userId: string, todoId: string, filePath: string, fileMetadata: any) => {
  if (!userId || !todoId || !filePath) throw new Error('UserId, TodoId and FilePath required');

  const attachmentId = ulid();
  const timestamp = new Date().toISOString();

  await db.run(
    'INSERT INTO attachments (path, metadata, uploadTimestamp) VALUES (?, ?, ?)',
    [filePath, JSON.stringify(fileMetadata), timestamp]
  );

  await db.run(
    'INSERT INTO todoAttachments (attachmentId, todoId) VALUES (?, ?)',
    [filePath, todoId]
  );

  await db.run(
    'INSERT INTO userAttachments (attachmentPath, username) VALUES (?, ?)',
    [filePath, userId]
  );

  return { attachmentId, filePath };
};

export const generateSignedUrl = async (userId: string, attachmentId: string) => {
  if (!userId) throw new Error('UserId required');

  const attachment = await db.get('SELECT * FROM attachments WHERE path = ?', [attachmentId]);
  if (!attachment) throw new Error('Attachment not found');

  // Check if user is owner via userAttachments OR if they have access via sharing
  const hasAccess = await db.get(`
    SELECT 1 FROM userAttachments WHERE attachmentPath = ? AND username = ?
    UNION
    SELECT 1 FROM sharing s
    JOIN todoAttachments ta ON s.todoId = ta.todoId
    WHERE ta.attachmentId = ? AND s.userId = ?
  `, [attachmentId, userId, attachmentId, userId]);

  if (!hasAccess) throw new Error('Unauthorized access to attachment');

  const signedUrlToken = jwt.sign({ attachmentId }, SIGN_SECRET, { expiresIn: '15m' });
  return { signedUrl: `/attachment/download/${signedUrlToken}` };
};

export const verifySignedToken = (token: string) => {
  if (!token) throw new Error('Token required');
  try {
    const payload = jwt.verify(token, SIGN_SECRET) as any;
    return { valid: true, attachmentId: payload.attachmentId };
  } catch (err) {
    throw new Error('Invalid or expired token');
  }
};

export const deleteAttachment = async (todoId: string, attachmentId: string) => {
  await db.run('DELETE FROM todoAttachments WHERE todoId = ? AND attachmentId = ?', [todoId, attachmentId]);
  return { deleted: true };
};
