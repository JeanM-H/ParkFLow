const router = require('express').Router();
const { verifyToken, onlyOperario } = require('../middleware/authMiddleware');
const controller = require('../controllers/entradaController');

router.post('/', verifyToken, onlyOperario, controller.registrarEntrada);

module.exports = router;
