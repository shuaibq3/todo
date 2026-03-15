import express from 'express';
import cors from 'cors';
import { createProxyMiddleware } from 'http-proxy-middleware';
import jwt from 'jsonwebtoken';

const app = express();
app.use(cors());

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';

const authMiddleware = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid token' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    req.headers['x-user'] = payload.username;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Proxies
const authProxy = createProxyMiddleware({ target: 'http://localhost:3001', changeOrigin: true });
const userProxy = createProxyMiddleware({ target: 'http://localhost:3002', changeOrigin: true });
const todoProxy = createProxyMiddleware({ target: 'http://localhost:3003', changeOrigin: true });
const uploadProxy = createProxyMiddleware({ target: 'http://localhost:3004', changeOrigin: true });

// --- AUTH SERVICE ---
app.use('/api/v1/login', authProxy);
app.use('/api/v1/refresh', authProxy);

// --- USER SERVICE ---
app.get('/api/v1/user/check/*', userProxy);
app.post('/api/v1/user', userProxy); // create user is public
app.use('/api/v1/user/*', authMiddleware, userProxy);

// --- UPLOAD SERVICE (needs to be before generic todo proxy as attachments are on /api/v1/todo/:id/attachment) ---
app.use('/api/v1/todo/*/attachment', authMiddleware, uploadProxy);
app.use('/api/v1/attachment/download/*', uploadProxy); // public, verified by token via query string inside upload service
app.use('/api/v1/attachment/*', authMiddleware, uploadProxy);

// --- TODO SERVICE ---
app.use('/api/v1/todo', authMiddleware, todoProxy);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});
