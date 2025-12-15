const express = require('express');
const router = express.Router();
const reportesController = require('../controllers/reportesController');

// GET /reportes?from=YYYY-MM-DD&to=YYYY-MM-DD
router.get('/', reportesController.getReportes);

module.exports = router;
