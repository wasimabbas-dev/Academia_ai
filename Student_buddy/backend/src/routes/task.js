const router = require('express').Router();
const { createTask, getTasks, updateTask, deleteTask } = require('../controllers/taskController');
const protect = require('../middleware/auth');

router.use(protect);

router.route('/')
    .post(createTask)
    .get(getTasks);

router.put('/:id', updateTask);
router.delete('/:id', deleteTask);

module.exports = router;