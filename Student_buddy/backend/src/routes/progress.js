const router = require('express').Router();
const protect = require('../middleware/auth');
const { getProgress } = require('../controllers/progressController');

router.use(protect);
router.get('/', getProgress);
module.exports = router;
