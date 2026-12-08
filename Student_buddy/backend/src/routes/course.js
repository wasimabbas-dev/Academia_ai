const router = require('express').Router();
const { createCourse, getCourses } = require('../controllers/courseController');
const protect = require('../middleware/auth');

router.use(protect); // All routes here require login

router.route('/')
    .post(createCourse)
    .get(getCourses);

module.exports = router;