const express = require('express');
const router = express.Router();
const tarifasController = require('../controllers/tarifasController');

// GET /tarifas
router.get('/', tarifasController.getTarifas);
// POST /tarifas
router.post('/', tarifasController.createTarifa);
// PUT /tarifas/:id
router.put('/:id', tarifasController.updateTarifa);
// DELETE /tarifas/:id
router.delete('/:id', tarifasController.deleteTarifa);

module.exports = router;
