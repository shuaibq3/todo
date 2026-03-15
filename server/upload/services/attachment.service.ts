import jwt from 'jsonwebtoken';
import { ulid } from 'ulid';
import { db } from '../../database/factory';

const SIGN_SECRET = process.env.SIGN_SECRET || 'super-sign-secret-key';

export const saveAttachment = async (userId: string, todoId: string, filePath: string, fileMetadata: any) => {
  if (!userId || !todoId || !filePath) throw new Error('UserId, TodoId and FilePath required');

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

  return { attachmentId: filePath, filePath };
};

export const getTodoAttachments = async (todoId: string) => {
  return await db.all(`
    SELECT a.path, a.metadata FROM attachments a
    JOIN todoAttachments ta ON a.path = ta.attachmentId
    WHERE ta.todoId = ?
  `, [todoId]);
};

export const deleteAttachment = async (todoId: string, attachmentId: string) => {
  await db.run('DELETE FROM todoAttachments WHERE todoId = ? AND attachmentId = ?', [todoId, attachmentId]);
  return { deleted: true };
};

export const checkAccess = async (attachmentId: string, userId: string) => {
  const hasAccess = await db.get(`
    SELECT 1 FROM userAttachments WHERE attachmentPath = ? AND username = ?
    UNION
    SELECT 1 FROM sharing s
    JOIN todoAttachments ta ON s.todoId = ta.todoId
    WHERE ta.attachmentId = ? AND s.userId = ?
  `, [attachmentId, userId, attachmentId, userId]);
  return !!hasAccess;
};
