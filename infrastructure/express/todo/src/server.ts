import express from 'express';
import cors from 'cors';
import { 
  createTodo, getTodos, getTodoDetails, updateTodo, deleteTodo, 
  shareTodo, unshareTodo, addCustomField, deleteCustomField 
} from '@todo/todo-server';

const app = express();
app.use(cors());
app.use(express.json());

const getUser = (req: express.Request) => req.headers['x-user'] as string; // username

app.post('/api/v1/todo', async (req, res) => {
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

app.get('/api/v1/todo', async (req, res) => {
  try {
    const username = getUser(req);
    const todos = await getTodos(username);
    res.json(todos);
  } catch (err: any) {
    if (err.message === 'Unauthorized') return res.status(401).json({ error: err.message });
    res.status(500).json({ error: 'Failed to fetch todos' });
  }
});

app.get('/api/v1/todo/:todoId', async (req, res) => {
  try {
    const details = await getTodoDetails(req.params.todoId);
    res.json(details);
  } catch (err: any) {
    if (err.message === 'Not found') return res.status(404).json({ error: err.message });
    res.status(500).json({ error: 'Failed to fetch todo details' });
  }
});

app.put('/api/v1/todo/:todoId', async (req, res) => {
  try {
    const result = await updateTodo(req.params.todoId, req.body);
    if (!result.updated) return res.json({ message: 'No updates provided' });
    res.json({ message: 'Updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update' });
  }
});

app.delete('/api/v1/todo/:todoId', async (req, res) => {
  try {
    await deleteTodo(req.params.todoId);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete' });
  }
});

app.post('/api/v1/todo/:todoId/share', async (req, res) => {
  try {
    await shareTodo(req.params.todoId, req.body.userId);
    res.json({ message: 'Shared successfully' });
  } catch (err: any) {
    if (err.message === 'User not found') return res.status(404).json({ error: err.message });
    if (err.message === 'Cannot share with yourself') return res.status(400).json({ error: err.message });
    res.status(500).json({ error: 'Failed to share' });
  }
});

app.delete('/api/v1/todo/:todoId/share/:userId', async (req, res) => {
  try {
    await unshareTodo(req.params.todoId, req.params.userId);
    res.json({ message: 'Unshared successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to unshare' });
  }
});

app.post('/api/v1/todo/:todoId/custom-fields', async (req, res) => {
  try {
    await addCustomField(req.params.todoId, req.body.name, req.body.value);
    res.json({ message: 'Field added' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add custom field' });
  }
});

app.delete('/api/v1/todo/:todoId/custom-fields/:fieldId', async (req, res) => {
  try {
    await deleteCustomField(req.params.fieldId);
    res.json({ message: 'Deleted custom field' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete' });
  }
});

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`Todo express server running on port ${PORT}`);
});
