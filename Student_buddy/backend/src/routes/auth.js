const router = require('express').Router();
const { register, login, updateProfile, changePassword } = require('../controllers/authController');
const protect = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, (req, res) => res.json(req.user));
router.put('/profile', protect, updateProfile);
router.put('/password', protect, changePassword);

module.exports = router;