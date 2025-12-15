const router = require('express').Router();
const { verifyToken, onlyOperario } = require('../middleware/authMiddleware');
const controller = require('../controllers/salidaController');

router.post('/', verifyToken, onlyOperario, controller.registrarSalida);

module.exports = router;
