const router = require('express').Router();
const { createCourse, getCourses, updateCourse, deleteCourse } = require('../controllers/courseController');
const protect = require('../middleware/auth');

router.use(protect); // All routes here require login

router.route('/')
    .post(createCourse)
    .get(getCourses);
router.route('/:id').put(updateCourse).delete(deleteCourse);

module.exports = router;
