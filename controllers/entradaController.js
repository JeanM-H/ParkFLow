const db = require('../config/db');

function quitarTildes(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

exports.registrarEntrada = async (req, res) => {
  const { placa, tipo_vehiculo } = req.body;

  try {
    // Normalizar tipo de vehículo y quitar tildes
    let tipoVehiculoNombre = String(tipo_vehiculo || '').toLowerCase();
    tipoVehiculoNombre = quitarTildes(tipoVehiculoNombre);
    let tipoEspacioNombre = tipoVehiculoNombre;
    if (tipoVehiculoNombre === 'sedan' || tipoVehiculoNombre === 'camioneta') {
      tipoEspacioNombre = 'autos';
    }
    console.log('Buscando tipo espacio:', tipoEspacioNombre);

    // buscar tipo para registro (tarifa y lógica)
    const [[tipo]] = await db.query(
      'SELECT id FROM tipos_vehiculo WHERE LOWER(nombre) = $1',
      [tipoVehiculoNombre.toLowerCase()]
    );
    if (!tipo) {
      return res.status(400).json({ message: 'Tipo inválido' });
    }

    // buscar id del tipo de espacio físico (para espacios)
    const [[tipoEspacio]] = await db.query(
      'SELECT id FROM tipos_vehiculo WHERE LOWER(nombre) = $1',
      [tipoEspacioNombre.toLowerCase()]
    );
    if (!tipoEspacio) {
      return res.status(400).json({ message: 'No hay cupos disponibles (tipo espacio)'});
    }

    // buscar espacio libre del tipo físico correcto
    const [[espacio]] = await db.query(
      'SELECT id, codigo FROM espacios WHERE tipo_vehiculo_id = $1 AND disponible = 1 LIMIT 1',
      [tipoEspacio.id]
    );

    if (!espacio) {
      return res.status(400).json({ message: 'No hay cupos disponibles' });
    }

    // crear registro
    await db.query(`
      INSERT INTO registros
      (placa, tipo_vehiculo_id, espacio_id, fecha_hora_entrada, estado, usuario_entrada_id)
      VALUES ($1, $2, $3, NOW(), 'EN_CURSO', $4)
    `, [placa, tipo.id, espacio.id, req.user.id]);

    // ocupar espacio
    await db.query(
      'UPDATE espacios SET disponible = 0 WHERE id = $1',
      [espacio.id]
    );

    res.json({
      message: 'Entrada registrada',
      espacio: espacio.codigo
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error entrada' });
  }
};
