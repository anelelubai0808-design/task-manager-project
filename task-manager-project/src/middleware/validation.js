import { AppError } from '../utils/errors.js';
const enums = { status: ['todo', 'in_progress', 'done'], priority: ['low', 'medium', 'high'] };
export function validateTask(body, partial = false) {
  const allowed = ['title', 'description', 'status', 'priority', 'dueDate', 'assigneeId', 'projectId'];
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new AppError(400, 'Ожидается JSON-объект');
  for (const k of Object.keys(body)) if (!allowed.includes(k)) throw new AppError(400, `Поле ${k} недопустимо`);
  if (!partial && (typeof body.title !== 'string' || body.title.trim().length < 1 || !body.projectId)) throw new AppError(400, 'Укажите непустой title и projectId');
  if ('title' in body && (typeof body.title !== 'string' || body.title.trim().length < 1 || body.title.length > 200)) throw new AppError(400, 'title должен содержать 1–200 символов');
  if ('description' in body && body.description !== null && typeof body.description !== 'string') throw new AppError(400, 'description должен быть строкой');
  for (const k of Object.keys(enums)) if (k in body && !enums[k].includes(body[k])) throw new AppError(400, `Недопустимое значение ${k}`);
  if ('assigneeId' in body && body.assigneeId !== null && typeof body.assigneeId !== 'string') throw new AppError(400, 'assigneeId должен быть строкой или null');
  if ('dueDate' in body && body.dueDate !== null && (typeof body.dueDate !== 'string' || Number.isNaN(Date.parse(body.dueDate)))) throw new AppError(400, 'dueDate должен быть датой ISO или null');
  if ('projectId' in body && typeof body.projectId !== 'string') throw new AppError(400, 'projectId должен быть строкой');
  return body;
}
export function validateProject(body, partial = false) {
  const allowed = ['name', 'description', 'status'];
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new AppError(400, 'Ожидается JSON-объект');
  for (const k of Object.keys(body)) if (!allowed.includes(k)) throw new AppError(400, `Поле ${k} недопустимо`);
  if (!partial && !body.name) throw new AppError(400, 'Укажите name');
  if ('name' in body && (typeof body.name !== 'string' || !body.name.trim() || body.name.length > 150)) throw new AppError(400, 'name должен содержать 1–150 символов');
  if ('description' in body && body.description !== null && typeof body.description !== 'string') throw new AppError(400, 'description должен быть строкой');
  if ('status' in body && !['active', 'completed', 'archived'].includes(body.status)) throw new AppError(400, 'Недопустимый status');
  return body;
}
