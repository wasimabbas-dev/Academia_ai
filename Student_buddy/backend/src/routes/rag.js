const router = require('express').Router();
const { askQuestion, getHistory } = require('../controllers/ragController');
const protect = require('../middleware/auth');

router.use(protect);
router.post('/ask', askQuestion);
router.get('/history', getHistory);

module.exports = router;