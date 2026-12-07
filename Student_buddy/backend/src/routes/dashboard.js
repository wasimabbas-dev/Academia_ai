const router = require('express').Router();
const { getDashboardStats } = require('../controllers/dashboardController');
const protect = require('../middleware/auth');

// Sabhi dashboard routes protected hain
router.use(protect);

router.get('/stats', getDashboardStats);

module.exports = router;