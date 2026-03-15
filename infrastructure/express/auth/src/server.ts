import express from 'express';
import cors from 'cors';
import { loginUser, refreshUserToken } from '@todo/auth-server';

const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/v1/login', async (req, res) => {
  try {
    const tokens = await loginUser(req.body.username, req.body.password);
    res.json(tokens);
  } catch (err: any) {
    console.error('Login error', err);
    if (err.message === 'Username and password required') return res.status(400).json({ error: err.message });
    if (err.message === 'Invalid credentials') return res.status(401).json({ error: err.message });
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/v1/refresh', async (req, res) => {
  try {
    const tokens = await refreshUserToken(req.body.refreshToken);
    res.json(tokens);
  } catch (err: any) {
    if (err.message === 'Refresh token required') return res.status(400).json({ error: err.message });
    res.status(401).json({ error: err.message || 'Invalid refresh token' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Auth express server running on port ${PORT}`);
});
