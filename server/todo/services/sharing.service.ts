import { db } from '../../database/factory';
import { Todo } from '../../database/types';

export const getSharedWith = async (todoId: string) => {
  return await db.all(`
    SELECT u.username, u.name FROM user u
    JOIN sharing s ON u.username = s.userId
    WHERE s.todoId = ?
  `, [todoId]);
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
