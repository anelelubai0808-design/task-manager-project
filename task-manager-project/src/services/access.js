import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/errors.js';
export const publicUser = ({ passwordHash, ...user }) => user;
export const findProjectForUser = async (id, user) => {
 const project = await prisma.project.findUnique({ where: { id } });
 if (!project) throw new AppError(404, 'Проект не найден');
 if (user.role !== 'admin' && project.ownerId !== user.id) throw new AppError(403, 'Нет доступа к проекту');
 return project;
};
