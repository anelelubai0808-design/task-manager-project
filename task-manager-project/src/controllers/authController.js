import { register, login } from '../services/authService.js';
import { asyncHandler } from '../utils/errors.js';
export const registerUser = asyncHandler(async (req, res) => res.status(201).json({ data: await register(req.body) }));
export const loginUser = asyncHandler(async (req, res) => res.json({ data: await login(req.body) }));
