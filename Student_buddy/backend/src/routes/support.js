const router = require('express').Router();
const protect = require('../middleware/auth');
const { createIssue, listMyIssues } = require('../controllers/supportController');

router.use(protect);
router.get('/', listMyIssues);
router.post('/', createIssue);
module.exports = router;
