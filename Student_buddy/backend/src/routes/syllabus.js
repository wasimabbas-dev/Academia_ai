const router = require('express').Router();
const { upsertSyllabus, getSyllabus } = require('../controllers/syllabusController');
const protect = require('../middleware/auth');

router.use(protect);

router.post('/', upsertSyllabus);
router.get('/:courseId', getSyllabus);

module.exports = router;