import { Router } from 'express';
import jwt from 'jsonwebtoken';
import Joi from 'joi';

// Placeholder users table in-memory (will be replaced by Sequelize model)
const demoUsers = [
  { id: 1, nombre: 'Super Admin', email: 'superadmin@example.com', password: 'ChangeMe123!', rol: 'SuperAdmin' },
];

const schema = Joi.object({ email: Joi.string().email().required(), password: Joi.string().required() });

export const router = Router();
router.post('/login', (req, res) => {
  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ ok: false, error: error.message });
  const user = demoUsers.find((u) => u.email === value.email && u.password === value.password);
  if (!user) return res.status(401).json({ ok: false, error: 'Credenciales inválidas' });
  const token = jwt.sign({ sub: user.id, role: user.rol }, process.env.JWT_SECRET || 'dev', { expiresIn: process.env.JWT_EXPIRES_IN || '30m' });
  return res.json({ ok: true, data: { token, role: user.rol, user } });
});
