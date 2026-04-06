import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import notebookRoutes from './routes/notebooks';
import noteRoutes from './routes/notes';
import tagRoutes from './routes/tags';
import searchRoutes from './routes/search';

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/notebooks', notebookRoutes);
app.use('/notes', noteRoutes);
app.use('/tags', tagRoutes);
app.use('/search', searchRoutes);

app.get('/health', (_req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`API listening on port ${PORT}`));

export default app;
