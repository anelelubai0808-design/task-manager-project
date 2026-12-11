import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/errors.js';
import { publicUser } from './access.js';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export async function register(input) {
 const { name, email, password } = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
 if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100 || typeof email !== 'string' || !emailPattern.test(email) || typeof password !== 'string' || password.length < 8 || password.length > 128) throw new AppError(400, 'Проверьте имя, email и пароль (не менее 8 символов)');
 const normalized = email.trim().toLowerCase();
 if (await prisma.user.findUnique({ where: { email: normalized } })) throw new AppError(409, 'Пользователь с таким email уже существует');
 const user = await prisma.user.create({ data: { name: name.trim(), email: normalized, passwordHash: await argon2.hash(password, { type: argon2.argon2id }), role: 'user' } });
 return publicUser(user);
}
export async function login(input) {
 const { email, password } = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
 if (typeof email !== 'string' || typeof password !== 'string') throw new AppError(400, 'Укажите email и password');
 const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
 if (!user || !(await argon2.verify(user.passwordHash, password))) throw new AppError(401, 'Неверный email или пароль');
 return { user: publicUser(user), accessToken: jwt.sign({ role: user.role }, process.env.JWT_SECRET, { subject: user.id, expiresIn: '2h' }) };
}

