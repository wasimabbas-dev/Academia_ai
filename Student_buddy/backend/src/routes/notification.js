const router = require('express').Router();
const protect = require('../middleware/auth');
const { listNotifications, markRead, dismissNotification } = require('../controllers/notificationController');

router.use(protect);
router.get('/', listNotifications);
router.patch('/:id/read', markRead);
router.delete('/:id', dismissNotification);

module.exports = router;
