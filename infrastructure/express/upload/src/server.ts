import express from 'express';
import cors from 'cors';
import uploadRoutes from './routes/upload.routes';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/v1', uploadRoutes);

const PORT = process.env.PORT || 3004;
app.listen(PORT, () => {
  console.log(`Upload express server running on port ${PORT}`);
});
