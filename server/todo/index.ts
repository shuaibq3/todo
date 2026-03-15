import { ulid } from 'ulid';
import { db } from '../database/factory';
import { Todo } from '../database/types';

export const createTodo = async (ownerId: string, data: any) => {
  if (!ownerId) throw new Error('Unauthorized');
  const { title, description, status = 'todo', parentId = null } = data;
  const id = ulid();
  const timestamp = new Date().toISOString();

  await db.run(
    'INSERT INTO todo (id, title, description, ownerId, status, parentId, createTimestamp, updateTimestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, title, description || '', ownerId, status, parentId, timestamp, timestamp]
  );

  return { id, title, description, ownerId, status, parentId, createTimestamp: timestamp, updateTimestamp: timestamp };
};

export const getTodos = async (username: string) => {
  if (!username) throw new Error('Unauthorized');

  const todos = await db.all(`
    SELECT t.*, u.name as ownerName FROM todo t 
    JOIN user u ON t.ownerId = u.username
    WHERE t.ownerId = ?
    UNION
    SELECT t.*, u.name as ownerName FROM todo t 
    JOIN user u ON t.ownerId = u.username
    JOIN sharing s ON t.id = s.todoId 
    WHERE s.userId = ?
  `, [username, username]);
  return todos;
};

export const getTodoDetails = async (todoId: string) => {
  const todo = await db.get<Todo & { ownerName: string }>(`
    SELECT t.*, u.name as ownerName FROM todo t
    JOIN user u ON t.ownerId = u.username
    WHERE t.id = ?
  `, [todoId]);
  if (!todo) throw new Error('Not found');

  const customFields = await db.all('SELECT * FROM todoCustomAttributes WHERE todoId = ?', [todoId]);
  const attachments = await db.all(`
    SELECT a.path, a.metadata FROM attachments a
    JOIN todoAttachments ta ON a.path = ta.attachmentId
    WHERE ta.todoId = ?
  `, [todoId]);

  const sharedWith = await db.all(`
    SELECT u.username, u.name FROM user u
    JOIN sharing s ON u.username = s.userId
    WHERE s.todoId = ?
  `, [todoId]);

  return { ...todo, customFields, attachments, sharedWith };
};

export const updateTodo = async (todoId: string, data: any) => {
  const { title, description, status, parentId } = data;
  const updates = [];
  const params: any[] = [];

  if (title) { updates.push('title = ?'); params.push(title); }
  if (description !== undefined) { updates.push('description = ?'); params.push(description); }
  if (status) { updates.push('status = ?'); params.push(status); }
  if (parentId !== undefined) { updates.push('parentId = ?'); params.push(parentId); }

  if (updates.length > 0) {
    updates.push('updateTimestamp = ?');
    params.push(new Date().toISOString());
    params.push(todoId);
    await db.run(`UPDATE todo SET ${updates.join(', ')} WHERE id = ?`, params);
    return { updated: true };
  }
  return { updated: false };
};

export const deleteTodo = async (todoId: string) => {
  await db.run('DELETE FROM todoCustomAttributes WHERE todoId = ?', [todoId]);
  await db.run('DELETE FROM sharing WHERE todoId = ?', [todoId]);
  await db.run('DELETE FROM todoAttachments WHERE todoId = ?', [todoId]);
  await db.run('DELETE FROM todo WHERE id = ?', [todoId]);
  return { deleted: true };
};

export const shareTodo = async (todoId: string, userId: string) => {
  if (!userId) throw new Error('User ID required');
  
  const todo = await db.get<Todo>('SELECT ownerId FROM todo WHERE id = ?', [todoId]);
  if (!todo) throw new Error('Todo not found');
  if (todo.ownerId === userId) throw new Error('Cannot share with yourself');

  const user = await db.get('SELECT username FROM user WHERE username = ?', [userId]);
  if (!user) throw new Error('User not found');

  await db.run('INSERT INTO sharing (userId, todoId) VALUES (?, ?)', [userId, todoId]);
  return { shared: true };
};

export const unshareTodo = async (todoId: string, userId: string) => {
  await db.run('DELETE FROM sharing WHERE todoId = ? AND userId = ?', [todoId, userId]);
  return { unshared: true };
};

export const addCustomField = async (todoId: string, name: string, value: string) => {
  if (!name || !value) throw new Error('Name and value required');
  await db.run('INSERT INTO todoCustomAttributes (name, value, todoId) VALUES (?, ?, ?)', [name, value, todoId]);
  return { added: true };
};

export const deleteCustomField = async (fieldId: string) => {
  await db.run('DELETE FROM todoCustomAttributes WHERE id = ?', [fieldId]);
  return { deleted: true };
};
