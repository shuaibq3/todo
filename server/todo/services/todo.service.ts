import { ulid } from 'ulid';
import { db } from '../../database/factory';
import { Todo } from '../../database/types';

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

export const getTodoById = async (todoId: string) => {
  const todo = await db.get<Todo & { ownerName: string }>(`
    SELECT t.*, u.name as ownerName FROM todo t
    JOIN user u ON t.ownerId = u.username
    WHERE t.id = ?
  `, [todoId]);
  if (!todo) throw new Error('Not found');
  return todo;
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
