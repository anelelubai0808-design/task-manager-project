import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';
const prisma = new PrismaClient();
try {
 const email = 'admin@example.com';
 await prisma.user.upsert({ where: { email }, update: {}, create: { name: 'Администратор', email, role: 'admin', passwordHash: await argon2.hash('Admin12345!', { type: argon2.argon2id }) } });
 console.log('Создан тестовый администратор: admin@example.com (пароль Admin12345!)');
} finally { await prisma.$disconnect(); }
