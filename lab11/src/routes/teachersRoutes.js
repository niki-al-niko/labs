const express = require('express');
const router = express.Router();
const teachers = require('../controllers/teachersController');

router.get('/', teachers.getAll);
router.get('/:id', teachers.getById);
router.post('/', teachers.create);
router.put('/:id', teachers.update);
router.delete('/:id', teachers.remove);

module.exports = router;