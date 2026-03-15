import { Router } from 'express';
import { loginUser, refreshUserToken } from '@todo/auth-server';

const router = Router();

router.post('/login', async (req, res) => {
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

router.post('/refresh', async (req, res) => {
  try {
    const tokens = await refreshUserToken(req.body.refreshToken);
    res.json(tokens);
  } catch (err: any) {
    if (err.message === 'Refresh token required') return res.status(400).json({ error: err.message });
    res.status(401).json({ error: err.message || 'Invalid refresh token' });
  }
});

export default router;
