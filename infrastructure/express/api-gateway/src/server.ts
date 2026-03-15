import express from 'express';
import cors from 'cors';
import { authMiddleware } from './middleware/auth.middleware';
import { authProxy, userProxy, todoProxy, uploadProxy } from './proxies';

const app = express();
app.use(cors());

// --- AUTH SERVICE (public) ---
app.use('/api/v1/login', authProxy);
app.use('/api/v1/refresh', authProxy);

// --- USER SERVICE ---
app.get('/api/v1/user/check/*', userProxy);
app.post('/api/v1/user', userProxy); // create user is public
app.use('/api/v1/user/*', authMiddleware, userProxy);

// --- UPLOAD SERVICE (must come before generic todo proxy) ---
app.use('/api/v1/todo/*/attachment', authMiddleware, uploadProxy);
app.use('/api/v1/attachment/download/*', uploadProxy); // public — token validated internally
app.use('/api/v1/attachment/*', authMiddleware, uploadProxy);

// --- TODO SERVICE ---
app.use('/api/v1/todo', authMiddleware, todoProxy);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});
