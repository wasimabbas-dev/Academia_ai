const router = require('express').Router();
const { createQuiz, getQuizzes, submitQuiz, generateQuiz, getQuizResult, deleteQuiz } = require('../controllers/quizController');
const protect = require('../middleware/auth');

router.use(protect); // Sabhi routes protected hain

// Create aur Get Quizzes
router.route('/')
    .post(createQuiz)
    .get(getQuizzes);

// AI Generate Quiz from course materials
router.post('/generate', generateQuiz);

// Quiz Submit karne ke liye
router.post('/:id/submit', submitQuiz);

// Get quiz result
router.get('/:id/result', getQuizResult);
router.delete('/:id', deleteQuiz);

module.exports = router;
