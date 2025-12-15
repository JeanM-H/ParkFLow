const db = require('../config/db');

// GET /reportes?from=YYYY-MM-DD&to=YYYY-MM-DD
exports.getReportes = async (req, res) => {
  try {
    const { from, to } = req.query;
    if (!from || !to) {
      return res.status(400).json({ message: 'Debe especificar los parámetros from y to' });
    }
    // 1. Registros finalizados en rango
    const [registros] = await db.query(
      `SELECT 
        r.placa,
        r.fecha_hora_entrada,
        r.fecha_hora_salida,
        r.minutos_totales,
        r.valor_calculado,
        tv.nombre AS tipo_vehiculo
      FROM registros r
      INNER JOIN tipos_vehiculo tv ON r.tipo_vehiculo_id = tv.id
      WHERE r.estado = 'FINALIZADO'
      AND r.fecha_hora_salida::date BETWEEN $1 AND $2
      ORDER BY r.fecha_hora_salida DESC`,
      [from, to]
    );
    // 2. Resumen general
    const [resumen] = await db.query(
      `SELECT 
        COUNT(*) AS total_vehiculos,
        SUM(valor_calculado) AS total_ingresos,
        AVG(minutos_totales) AS promedio_minutos
      FROM registros
      WHERE estado = 'FINALIZADO'
      AND fecha_hora_salida::date BETWEEN $1 AND $2`,
      [from, to]
    );
    // 3. Reporte por tipo de vehículo
    const [porTipo] = await db.query(
      `SELECT 
        tv.nombre AS tipo_vehiculo,
        COUNT(*) AS cantidad,
        SUM(r.valor_calculado) AS ingresos
      FROM registros r
      INNER JOIN tipos_vehiculo tv ON r.tipo_vehiculo_id = tv.id
      WHERE r.estado = 'FINALIZADO'
      AND r.fecha_hora_salida::date BETWEEN $1 AND $2
      GROUP BY tv.nombre
      ORDER BY ingresos DESC` ,
      [from, to]
    );
    res.json({
      reportes: registros,
      resumen: resumen[0],
      porTipo
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener reportes' });
  }
};
