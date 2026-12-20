const express = require('express');
const router = express.Router();
const subjects = require('../controllers/subjectsController');

router.get('/', subjects.getAll);
router.get('/:id', subjects.getById);
router.post('/', subjects.create);
router.put('/:id', subjects.update);
router.delete('/:id', subjects.remove);

module.exports = router;