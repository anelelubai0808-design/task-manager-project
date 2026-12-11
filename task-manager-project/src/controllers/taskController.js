import { prisma } from '../config/prisma.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { findProjectForUser } from '../services/access.js';
import { validateTask } from '../middleware/validation.js';
const include = { project: { select: { id: true, name: true, ownerId: true } }, assignee: { select: { id: true, name: true, email: true } } };
async function checkAssignee(id) {
 if (id && !await prisma.user.findUnique({ where: { id } })) throw new AppError(400, 'Исполнитель не найден');
}
export const listTasks = asyncHandler(async (req, res) => {
 const projectId = req.query.projectId;
 if (projectId) await findProjectForUser(projectId, req.user);
 const where = { ...(projectId ? { projectId } : {}), ...(req.user.role === 'admin' ? {} : { project: { ownerId: req.user.id } }) };
 res.json({ data: await prisma.task.findMany({ where, include, orderBy: { createdAt: 'desc' } }) });
});
export const getTask = asyncHandler(async (req, res) => {
 const task = await prisma.task.findUnique({ where: { id: req.params.id }, include });
 if (!task) throw new AppError(404, 'Задача не найдена');
 await findProjectForUser(task.projectId, req.user); res.json({ data: task });
});
export const createTask = asyncHandler(async (req, res) => {
 const body = validateTask(req.body); await findProjectForUser(body.projectId, req.user); await checkAssignee(body.assigneeId);
 const data = { ...body, dueDate: body.dueDate ? new Date(body.dueDate) : undefined };
 res.status(201).json({ data: await prisma.task.create({ data, include }) });
});
export const updateTask = asyncHandler(async (req, res) => {
 const body = validateTask(req.body, true); if (!Object.keys(body).length) throw new AppError(400, 'Нет данных для изменения');
 const current = await prisma.task.findUnique({ where: { id: req.params.id } }); if (!current) throw new AppError(404, 'Задача не найдена');
 await findProjectForUser(current.projectId, req.user);
 if (body.projectId && body.projectId !== current.projectId) await findProjectForUser(body.projectId, req.user);
 if ('assigneeId' in body) await checkAssignee(body.assigneeId);
 const data = { ...body, ...(body.dueDate !== undefined ? { dueDate: body.dueDate ? new Date(body.dueDate) : null } : {}) };
 res.json({ data: await prisma.task.update({ where: { id: current.id }, data, include }) });
});
export const deleteTask = asyncHandler(async (req, res) => {
 const task = await prisma.task.findUnique({ where: { id: req.params.id } }); if (!task) throw new AppError(404, 'Задача не найдена');
 await findProjectForUser(task.projectId, req.user); await prisma.task.delete({ where: { id: task.id } }); res.status(204).end();
});
