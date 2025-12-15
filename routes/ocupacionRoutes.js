const router = require('express').Router();
const { verifyToken } = require('../middleware/authMiddleware');
const controller = require('../controllers/ocupacionController');

router.get('/', verifyToken, controller.getOcupacion);

module.exports = router;
