import { Response } from 'express';
import Usuario from '../models/Usuario';
import { AuthRequest } from '../middleware/auth';

export const getAllUsers = async (req: AuthRequest, res: Response) => {
  try {
    const users = await Usuario.findAll({
      attributes: ['id', 'nombre', 'email', 'rol', 'departamento', 'puesto', 'supervisor_id', 'activo', 'created_at', 'updated_at'],
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({ error: 'Error al obtener usuarios' });
  }
};

export const createUser = async (req: AuthRequest, res: Response) => {
  try {
    const { nombre, email, password, rol, departamento, puesto, supervisor_id } = req.body;

    // Validar que el email no exista
    const existingUser = await Usuario.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'El email ya está registrado' });
    }

    // Validar contraseña
    if (!password || password.length < 8) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
    }

    const user = await Usuario.create({
      nombre,
      email,
      password,
      rol: rol || 'Empleado',
      departamento: departamento || null,
      puesto: puesto || null,
      supervisor_id: supervisor_id || null,
      activo: true
    });

    res.status(201).json({
      success: true,
      data: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        departamento: user.departamento,
        puesto: user.puesto,
        supervisor_id: user.supervisor_id,
        activo: user.activo
      }
    });
  } catch (error) {
    console.error('Error al crear usuario:', error);
    res.status(500).json({ error: 'Error al crear usuario' });
  }
};

export const updateUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { nombre, email, password, rol, departamento, puesto, supervisor_id } = req.body;

    const user = await Usuario.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    // Validar que el email no esté en uso por otro usuario
    if (email && email !== user.email) {
      const existingUser = await Usuario.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ error: 'El email ya está registrado' });
      }
    }

    // Actualizar campos
    if (nombre) user.nombre = nombre;
    if (email) user.email = email;
    if (password) {
      if (password.length < 8) {
        return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
      }
      user.password = password;
    }
    if (rol) user.rol = rol;
    if (departamento !== undefined) user.departamento = departamento || null;
    if (puesto !== undefined) user.puesto = puesto || null;
    if (supervisor_id !== undefined) user.supervisor_id = supervisor_id || null;

    await user.save();

    res.json({
      success: true,
      data: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        departamento: user.departamento,
        puesto: user.puesto,
        supervisor_id: user.supervisor_id,
        activo: user.activo
      }
    });
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    res.status(500).json({ error: 'Error al actualizar usuario' });
  }
};

export const toggleUserStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const user = await Usuario.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    // No permitir suspender al propio usuario
    if (user.id === req.user!.id) {
      return res.status(400).json({ error: 'No puedes suspender tu propia cuenta' });
    }

    user.activo = !user.activo;
    await user.save();

    res.json({
      success: true,
      message: `Usuario ${user.activo ? 'activado' : 'suspendido'} exitosamente`,
      data: {
        id: user.id,
        nombre: user.nombre,
        activo: user.activo
      }
    });
  } catch (error) {
    console.error('Error al cambiar estado del usuario:', error);
    res.status(500).json({ error: 'Error al cambiar estado del usuario' });
  }
};
