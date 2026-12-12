const router = require('express').Router();
const protect = require('../middleware/auth');
const { listRevisions, reviewTopic } = require('../controllers/revisionController');

router.use(protect);
router.get('/', listRevisions);
router.post('/:id/review', reviewTopic);

module.exports = router;
