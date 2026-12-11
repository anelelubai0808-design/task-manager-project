import { prisma } from '../config/prisma.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { findProjectForUser } from '../services/access.js';
import { validateProject } from '../middleware/validation.js';
const include = { owner: { select: { id: true, name: true, email: true } }, tasks: { include: { assignee: { select: { id: true, name: true, email: true } } } } };
export const listProjects = asyncHandler(async (req, res) => {
 const where = req.user.role === 'admin' ? {} : { ownerId: req.user.id };
 res.json({ data: await prisma.project.findMany({ where, include, orderBy: { createdAt: 'desc' } }) });
});
export const getProject = asyncHandler(async (req, res) => {
 const project = await findProjectForUser(req.params.id, req.user);
 res.json({ data: await prisma.project.findUnique({ where: { id: project.id }, include }) });
});
export const createProject = asyncHandler(async (req, res) => {
 const body = validateProject(req.body);
 res.status(201).json({ data: await prisma.project.create({ data: { ...body, ownerId: req.user.id }, include }) });
});
export const updateProject = asyncHandler(async (req, res) => {
 const body = validateProject(req.body, true);
 if (!Object.keys(body).length) throw new AppError(400, 'Нет данных для изменения');
 const project = await findProjectForUser(req.params.id, req.user);
 res.json({ data: await prisma.project.update({ where: { id: project.id }, data: body, include }) });
});
export const deleteProject = asyncHandler(async (req, res) => {
 const project = await findProjectForUser(req.params.id, req.user);
 await prisma.project.delete({ where: { id: project.id } }); res.status(204).end();
});
