const router = require('express').Router();
const protect = require('../middleware/auth');
const admin = require('../middleware/admin');
const { getOverview, listUsers, setUserStatus, listAuditLogs } = require('../controllers/adminController');
const { listAdminIssues, updateIssue } = require('../controllers/supportController');

router.use(protect, admin);
router.get('/overview', getOverview);
router.get('/logs', listAuditLogs);
router.get('/users', listUsers);
router.patch('/users/:id/status', setUserStatus);
router.get('/issues', listAdminIssues);
router.patch('/issues/:id', updateIssue);
module.exports = router;
