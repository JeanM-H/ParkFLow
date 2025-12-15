const jwt = require('jsonwebtoken');

exports.verifyToken = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) {
    return res.status(401).json({ message: 'Token requerido' });
  }

  const token = header.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, nombre, email, rol, rol_id }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido' });
  }
};

exports.onlyAdmin = (req, res, next) => {
  // Permitir por rol_id o por nombre de rol
  if (!(req.user.rol_id === 1 || (req.user.rol && req.user.rol.toLowerCase() === 'administrador'))) {
    return res.status(403).json({ message: 'Acceso solo para administrador' });
  }
  next();
};

exports.onlyOperario = (req, res, next) => {
  // Permitir por rol_id o por nombre de rol
  if (!(req.user.rol_id === 2 || (req.user.rol && req.user.rol.toLowerCase() === 'operario'))) {
    return res.status(403).json({ message: 'Acceso solo para operario' });
  }
  next();
};
