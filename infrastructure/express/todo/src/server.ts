import express from 'express';
import cors from 'cors';
import todoRoutes from './routes/todo.routes';
import todoExtrasRoutes from './routes/todo-extras.routes';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/v1', todoRoutes);
app.use('/api/v1', todoExtrasRoutes);

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`Todo express server running on port ${PORT}`);
});
