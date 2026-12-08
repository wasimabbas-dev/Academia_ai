const router = require('express').Router();
const {
    createEntry, getEntries, updateEntry, deleteEntry,
} = require('../controllers/timetableController');
const protect = require('../middleware/auth');

router.use(protect);

router.route('/').post(createEntry).get(getEntries);
router.route('/:id').put(updateEntry).delete(deleteEntry);

module.exports = router;