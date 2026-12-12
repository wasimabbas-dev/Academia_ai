const router = require('express').Router();
const protect = require('../middleware/auth');
const { listPlans, generatePlan, updateSession, deletePlan } = require('../controllers/studyPlanController');

router.use(protect);
router.route('/').get(listPlans).post(generatePlan);
router.patch('/:id/sessions/:sessionId', updateSession);
router.delete('/:id', deletePlan);
module.exports = router;
