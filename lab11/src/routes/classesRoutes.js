const express = require('express');
const router = express.Router();
const classes = require('../controllers/classesController');

router.get('/', classes.getAll);
router.get('/stats', classes.getStats);        // ВАЖНО: до маршрута '/:id'
router.get('/:id', classes.getById);
router.post('/', classes.create);
router.put('/:id', classes.update);
router.patch('/:id/status', classes.updateStatus);
router.delete('/:id', classes.remove);

module.exports = router;