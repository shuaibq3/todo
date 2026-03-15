import { db } from '../../database/factory';

export const getCustomFields = async (todoId: string) => {
  return await db.all('SELECT * FROM todoCustomAttributes WHERE todoId = ?', [todoId]);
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
