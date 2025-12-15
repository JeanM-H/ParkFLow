const db = require('../config/db');

exports.getOcupacion = async (req, res) => {
  try {
    // Totales
    const [[autos]] = await db.query(`
      SELECT COUNT(*) total
      FROM registros r
      JOIN tipos_vehiculo t ON r.tipo_vehiculo_id = t.id
      WHERE r.estado = 'EN_CURSO' AND t.nombre IN ('sedan','camioneta')
    `);

    const [[motos]] = await db.query(`
      SELECT COUNT(*) total
      FROM registros r
      JOIN tipos_vehiculo t ON r.tipo_vehiculo_id = t.id
      WHERE r.estado = 'EN_CURSO' AND t.nombre = 'moto'
    `);

    // Lista de vehículos activos
    const [activos] = await db.query(`
      SELECT r.placa AS plate, t.nombre AS type, r.fecha_hora_entrada AS entryTime, e.codigo AS spaceCode
      FROM registros r
      JOIN tipos_vehiculo t ON r.tipo_vehiculo_id = t.id
      JOIN espacios e ON r.espacio_id = e.id
      WHERE r.estado = 'EN_CURSO'
      ORDER BY r.fecha_hora_entrada ASC
    `);

    res.json({
      autos: autos.total,
      motos: motos.total,
      activos
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error ocupación' });
  }
};
