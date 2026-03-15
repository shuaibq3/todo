import { Router } from 'express';
import path from 'path';
import fs from 'fs';
import { saveAttachment, generateSignedUrl, verifySignedToken, deleteAttachment } from '@todo/upload-server';
import { upload, UPLOAD_DIR } from '../multer.config';

const router = Router();
const getUser = (req: any) => req.headers['x-user'] as string;

router.post('/todo/:todoId/attachment', upload.single('file'), async (req, res) => {
  try {
    const userId = getUser(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    if (!req.file) throw new Error('No file uploaded');

    const result = await saveAttachment(userId, req.params.todoId, req.file.filename, {
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
    });

    res.status(201).json({ message: 'File uploaded successfully', ...result });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to upload file' });
  }
});

router.delete('/todo/:todoId/attachment/:attachmentId', async (req, res) => {
  try {
    const userId = getUser(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    await deleteAttachment(req.params.todoId, req.params.attachmentId);
    res.json({ message: 'Attachment removed' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove attachment' });
  }
});

router.get('/attachment/:attachmentId/sign', async (req, res) => {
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

router.get('/attachment/download/:token', async (req, res) => {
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

export default router;
