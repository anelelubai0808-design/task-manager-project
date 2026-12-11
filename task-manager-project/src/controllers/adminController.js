import { prisma } from '../config/prisma.js';
import { asyncHandler } from '../utils/errors.js';
export const listUsers = asyncHandler(async (_req, res) => {
 const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, role: true, createdAt: true }, orderBy: { createdAt: 'desc' } });
 res.json({ data: users });
});
