const db = require('../config/db');
const bcrypt = require('bcryptjs');

// GET /usuarios
exports.getUsuarios = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, nombre, email, rol, activo FROM usuarios ORDER BY nombre ASC');
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener usuarios' });
  }
};

// POST /usuarios
exports.createUsuario = async (req, res) => {
  try {
    const { nombre, email, password, rol, activo } = req.body;
    if (!nombre || !email || !password || !rol) {
      return res.status(400).json({ message: 'Faltan datos obligatorios' });
    }
    const [[existe]] = await db.query('SELECT id FROM usuarios WHERE email = $1', [email]);
    if (existe) return res.status(400).json({ message: 'El email ya está registrado' });
    const hash = await bcrypt.hash(password, 10);
    // Buscar rol_id según el nombre del rol
    const [[rolRow]] = await db.query('SELECT id FROM roles WHERE nombre = $1', [rol]);
    const rol_id = rolRow ? rolRow.id : 1; // 1 = Operario por defecto
    await db.query('INSERT INTO usuarios (nombre, email, password_hash, rol, rol_id, activo) VALUES ($1, $2, $3, $4, $5, $6)', [nombre, email, hash, rol, rol_id, activo]);
    res.json({ message: 'Usuario creado' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al crear usuario' });
  }
};

// PUT /usuarios/:id
exports.updateUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    let { nombre, email, password, rol, activo } = req.body;
    if (!nombre || !email || !rol) {
      return res.status(400).json({ message: 'Faltan datos obligatorios' });
    }
    // Si activo no viene definido, lo dejamos en 1 (activo por defecto)
    if (typeof activo === 'undefined') activo = 1;
    // Buscar rol_id según el nombre del rol
    const [[rolRow]] = await db.query('SELECT id FROM roles WHERE nombre = $1', [rol]);
    const rol_id = rolRow ? rolRow.id : 1;
    let query;
    let params;
    if (password) {
      const hash = await bcrypt.hash(password, 10);
      query = 'UPDATE usuarios SET nombre = $1, email = $2, password_hash = $3, rol = $4, rol_id = $5, activo = $6 WHERE id = $7';
      params = [nombre, email, hash, rol, rol_id, activo, id];
    } else {
      query = 'UPDATE usuarios SET nombre = $1, email = $2, rol = $3, rol_id = $4, activo = $5 WHERE id = $6';
      params = [nombre, email, rol, rol_id, activo, id];
    }
    await db.query(query, params);
    res.json({ message: 'Usuario actualizado' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al actualizar usuario' });
  }
};

// DELETE /usuarios/:id
exports.deleteUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM usuarios WHERE id = $1', [id]);
    res.json({ message: 'Usuario eliminado' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al eliminar usuario' });
  }
};
