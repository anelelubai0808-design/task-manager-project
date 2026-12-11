import 'dotenv/config';
import express from 'express';
import authRoutes from './routes/authRoutes.js';
import apiRoutes from './routes/apiRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { AppError } from './utils/errors.js';
const app = express();
app.use(express.json({ limit: '1mb' }));
app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', apiRoutes);
app.use((_req, _res, next) => next(new AppError(404, 'Маршрут не найден')));
app.use((err, _req, res, _next) => {
 if (err instanceof SyntaxError && 'body' in err) return res.status(400).json({ error: 'Некорректный JSON' });
 if (err instanceof AppError) return res.status(err.status).json({ error: err.message });
 if (err?.code === 'P2002') return res.status(409).json({ error: 'Конфликт уникальных данных' });
 if (err?.code === 'P2025') return res.status(404).json({ error: 'Запись не найдена' });
 if (err?.code?.startsWith('P')) return res.status(400).json({ error: 'Нарушено ограничение базы данных' });
 console.error('API error:', err.name);
 res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});
const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`Task Manager API слушает порт ${port}`));



