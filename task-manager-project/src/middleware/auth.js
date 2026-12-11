import jwt from 'jsonwebtoken';
import { AppError } from '../utils/errors.js';
export function requireAuth(req, _res, next) {
  const header = req.get('authorization');
  if (!header?.startsWith('Bearer ')) return next(new AppError(401, 'Требуется авторизация'));
  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch { next(new AppError(401, 'Недействительный токен')); }
}
export const requireRole = (...roles) => (req, _res, next) =>
  roles.includes(req.user?.role) ? next() : next(new AppError(403, 'Недостаточно прав'));
