const db = require('../config/db');

// GET /tarifas
exports.getTarifas = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT t.id, tv.nombre AS nombre, t.tipo_cobro, t.valor, t.activo
      FROM tarifas t
      JOIN tipos_vehiculo tv ON t.tipo_vehiculo_id = tv.id
      ORDER BY tv.nombre ASC
    `);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener tarifas' });
  }
};

// POST /tarifas
exports.createTarifa = async (req, res) => {
  try {
    const { tipo_vehiculo, tipo_cobro, valor } = req.body;
    if (!tipo_vehiculo || !tipo_cobro || !valor) {
      return res.status(400).json({ message: 'Faltan datos obligatorios' });
    }
    // Buscar el id del tipo de vehiculo
    const [[vehiculo]] = await db.query('SELECT id FROM tipos_vehiculo WHERE nombre = $1', [tipo_vehiculo]);
    if (!vehiculo) return res.status(400).json({ message: 'Tipo de vehículo no válido' });
    await db.query('INSERT INTO tarifas (tipo_vehiculo_id, tipo_cobro, valor, activo) VALUES ($1, $2, $3, 1)', [vehiculo.id, tipo_cobro, valor]);
    res.json({ message: 'Tarifa creada' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al crear tarifa' });
  }
};

// PUT /tarifas/:id
exports.updateTarifa = async (req, res) => {
  try {
    const { id } = req.params;
    const { tipo_vehiculo, tipo_cobro, valor, activo } = req.body;
    // Buscar el id del tipo de vehiculo
    const [[vehiculo]] = await db.query('SELECT id FROM tipos_vehiculo WHERE nombre = $1', [tipo_vehiculo]);
    if (!vehiculo) return res.status(400).json({ message: 'Tipo de vehículo no válido' });
    await db.query('UPDATE tarifas SET tipo_vehiculo_id = $1, tipo_cobro = $2, valor = $3, activo = $4 WHERE id = $5', [vehiculo.id, tipo_cobro, valor, activo, id]);
    res.json({ message: 'Tarifa actualizada' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al actualizar tarifa' });
  }
};

// DELETE /tarifas/:id
exports.deleteTarifa = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM tarifas WHERE id = $1', [id]);
    res.json({ message: 'Tarifa eliminada' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al eliminar tarifa' });
  }
};
