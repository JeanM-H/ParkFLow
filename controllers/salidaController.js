const db = require('../config/db');

exports.registrarSalida = async (req, res) => {
  const { placa, descuento_tipo, descuento_valor } = req.body;

  try {
    // Normalizar descuento_valor: nunca undefined, siempre null o número
    let descTipo = descuento_tipo || null;
    let descValor = null;

    // 1. Buscar registro activo por placa
    const [[registro]] = await db.query(`
      SELECT r.*, t.nombre tipo
      FROM registros r
      JOIN tipos_vehiculo t ON r.tipo_vehiculo_id = t.id
      WHERE r.placa = $1 AND r.estado = 'EN_CURSO'
      LIMIT 1
    `, [placa]);

    if (!registro) {
      return res.status(404).json({ message: 'Registro no encontrado o ya finalizado' });
    }

    // 2. Calcular minutos
    const fechaEntrada = new Date(registro.fecha_hora_entrada);
    const fechaSalida = new Date();
    const minutos = Math.ceil((fechaSalida - fechaEntrada) / 60000);

    // 3. Buscar tarifa activa
    const [[tarifa]] = await db.query(`
      SELECT * FROM tarifas
      WHERE tipo_vehiculo_id = $1 AND activo = 1
      LIMIT 1
    `, [registro.tipo_vehiculo_id]);
    if (!tarifa) {
      return res.status(400).json({ message: 'No hay tarifa activa para este tipo' });
    }

    // 4. Calcular valor base
    let valorCalculado = 0;
    if (tarifa.tipo_cobro === 'POR_HORA' || tarifa.tipo_cobro === 'hora') {
      valorCalculado = Math.ceil(minutos / 60) * tarifa.valor;
    } else if (tarifa.tipo_cobro === 'POR_MINUTO' || tarifa.tipo_cobro === 'minuto') {
      valorCalculado = minutos * tarifa.valor;
    } else {
      valorCalculado = minutos * tarifa.valor; // fallback
    }

    // Asignar descValor correctamente según el tipo de descuento
    if (descTipo === 'CORTESIA') {
      descValor = valorCalculado;
    } else if (descTipo === null || descTipo === '') {
      descValor = null;
    } else if (typeof descuento_valor === 'string' && descuento_valor.trim() === '') {
      descValor = null;
    } else if (typeof descuento_valor === 'string' && !isNaN(Number(descuento_valor))) {
      descValor = Number(descuento_valor);
    } else if (typeof descuento_valor === 'number') {
      descValor = descuento_valor;
    } else {
      descValor = null;
    }

    // 5. Calcular descuento y valor final
    let valorFinal = valorCalculado;
    let descTexto = '';
    if (descTipo === 'PORCENTAJE' && descValor !== null) {
      valorFinal = valorCalculado - (valorCalculado * (descValor / 100));
      descTexto = descValor + '%';
    } else if (descTipo === 'FIJO' && descValor !== null) {
      valorFinal = valorCalculado - descValor;
      descTexto = '$' + descValor;
    } else if (descTipo === 'CORTESIA') {
      valorFinal = 0;
      descTexto = 'CORTESIA';
      descValor = valorCalculado; // <-- Aquí se asigna el valor base como descuento
    } else {
      descTexto = 'Sin descuento';
    }
    if (valorFinal < 0) valorFinal = 0;

    // LOGS para depuración estricta
    console.log('➡️ DEBUG SALIDA:', {
      descTipo,
      descValor,
      valorCalculado,
      descuento_valor_original: descuento_valor
    });

    // 6. Actualizar registro y liberar espacio
    await db.query(`
      UPDATE registros
      SET fecha_hora_salida = $1,
          minutos_totales = $2,
          valor_calculado = $3,
          descuento_tipo = $4,
          descuento_valor = $5,
          valor_final = $6,
          estado = 'FINALIZADO',
          usuario_salida_id = $7
      WHERE id = $8
    `, [fechaSalida, minutos, valorCalculado, descTipo, descValor, valorFinal, req.user ? req.user.id : null, registro.id]);

    await db.query(
      'UPDATE espacios SET disponible = 1 WHERE id = $1',
      [registro.espacio_id]
    );

    // LOG antes de responder
    console.log('➡️ RESPUESTA SALIDA:', {
      valor_base: valorCalculado,
      descuento: descTexto ? String(descTexto) : 'Sin descuento',
      descuento_valor: descValor,
      total: valorFinal
    });

    // 7. Crear ticket (con codigo_ticket generado)
    const codigoTicket = `TCK-${Date.now()}-${registro.id}`;
    await db.query(
      'INSERT INTO tickets (registro_id, codigo_ticket, fecha_emision) VALUES ($1, $2, $3)',
      [registro.id, codigoTicket, fechaSalida]
    );

    // 8. Responder con el ticket
    res.json({
      message: 'Salida registrada',
      placa,
      minutos,
      valor_base: valorCalculado,
      descuento: descTexto ? String(descTexto) : 'Sin descuento',
      descuento_valor: descValor, // <-- ahora se incluye el valor
      total: valorFinal,
      fecha_salida: fechaSalida,
      espacio: registro.espacio_id
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error salida' });
  }
};
