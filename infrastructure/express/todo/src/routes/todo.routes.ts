import { Router } from 'express';
import { createTodo, getTodos, getTodoDetails, updateTodo, deleteTodo } from '@todo/todo-server';

const router = Router();
const getUser = (req: any) => req.headers['x-user'] as string;

router.post('/todo', async (req, res) => {
  try {
    const ownerId = getUser(req);
    const todo = await createTodo(ownerId, req.body);
    res.status(201).json(todo);
  } catch (err: any) {
    console.error(err);
    if (err.message === 'Unauthorized') return res.status(401).json({ error: err.message });
    res.status(500).json({ error: 'Failed to create todo' });
  }
});

router.get('/todo', async (req, res) => {
  try {
    const username = getUser(req);
    const todos = await getTodos(username);
    res.json(todos);
  } catch (err: any) {
    if (err.message === 'Unauthorized') return res.status(401).json({ error: err.message });
    res.status(500).json({ error: 'Failed to fetch todos' });
  }
});

router.get('/todo/:todoId', async (req, res) => {
  try {
    const details = await getTodoDetails(req.params.todoId);
    res.json(details);
  } catch (err: any) {
    if (err.message === 'Not found') return res.status(404).json({ error: err.message });
    res.status(500).json({ error: 'Failed to fetch todo details' });
  }
});

router.put('/todo/:todoId', async (req, res) => {
  try {
    const result = await updateTodo(req.params.todoId, req.body);
    if (!result.updated) return res.json({ message: 'No updates provided' });
    res.json({ message: 'Updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update' });
  }
});

router.delete('/todo/:todoId', async (req, res) => {
  try {
    await deleteTodo(req.params.todoId);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete' });
  }
});

export default router;
