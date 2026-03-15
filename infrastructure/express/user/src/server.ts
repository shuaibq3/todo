import express from 'express';
import cors from 'cors';
import { createUser, checkUsername, getUser, updateUser, deleteUser } from '@todo/user-server';

const app = express();
app.use(cors());
app.use(express.json());

// Routes inside user-service

app.post('/api/v1/user', async (req, res) => {
  try {
    const result = await createUser(req.body);
    res.status(201).json({ message: 'User created successfully', ...result });
  } catch (err: any) {
    console.error(err);
    if (err.message.includes('required')) return res.status(400).json({ error: err.message });
    if (err.message === 'Username already taken') return res.status(409).json({ error: err.message });
    res.status(500).json({ error: 'Failed to create user' });
  }
});

app.get('/api/v1/user/check/:username', async (req, res) => {
  try {
    const result = await checkUsername(req.params.username);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to check username' });
  }
});

app.get('/api/v1/user/:userId', async (req, res) => {
  try {
    const user = await getUser(req.params.userId);
    res.json(user);
  } catch (err: any) {
    if (err.message === 'User not found') return res.status(404).json({ error: err.message });
    res.status(500).json({ error: 'Failed to get user' });
  }
});

app.put('/api/v1/user/:userId', async (req, res) => {
  try {
    const result = await updateUser(req.params.userId, req.body);
    if (!result.updated) return res.json({ message: 'No updates provided' });
    res.json({ message: 'User updated successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user' });
  }
});

app.delete('/api/v1/user/:userId', async (req, res) => {
  try {
    await deleteUser(req.params.userId);
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`User express server running on port ${PORT}`);
});
