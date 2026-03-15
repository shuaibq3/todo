import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { saveAttachment, generateSignedUrl, verifySignedToken, deleteAttachment } from '@todo/upload-server';

const app = express();
app.use(cors());
app.use(express.json());

const getUser = (req: express.Request) => req.headers['x-user'] as string; // username

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '../../../../uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Keep multer in infrastructure because it's deeply tied to parsing HTTP Requests
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

app.post('/api/v1/todo/:todoId/attachment', upload.single('file'), async (req, res) => {
  try {
    const userId = getUser(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    if (!req.file) throw new Error('No file uploaded');
    
    // Pass the purely extracted metadata down to the pure logic server
    const result = await saveAttachment(userId, req.params.todoId, req.file.filename, {
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size
    });
    
    res.status(201).json({ message: 'File uploaded successfully', ...result });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to upload file' });
  }
});

app.delete('/api/v1/todo/:todoId/attachment/:attachmentId', async (req, res) => {
  try {
    const userId = getUser(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    await deleteAttachment(req.params.todoId, req.params.attachmentId);
    res.json({ message: 'Attachment removed' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove attachment' });
  }
});

app.get('/api/v1/attachment/:attachmentId/sign', async (req, res) => {
  try {
    const userId = getUser(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    const result = await generateSignedUrl(userId, req.params.attachmentId);
    res.json(result);
  } catch (err: any) {
    if (err.message === 'Attachment not found') return res.status(404).json({ error: err.message });
    res.status(500).json({ error: 'Failed to generate signed url' });
  }
});

app.get('/api/v1/attachment/download/:token', async (req, res) => {
  try {
    const result = verifySignedToken(req.params.token);
    
    const filePath = path.join(UPLOAD_DIR, result.attachmentId);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found on disk' });
    }
    res.download(filePath);
  } catch (err: any) {
    res.status(401).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3004;
app.listen(PORT, () => {
  console.log(`Upload express server running on port ${PORT}`);
});
