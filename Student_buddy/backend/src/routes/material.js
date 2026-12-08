const router = require('express').Router();
const { uploadMaterial, getMaterials } = require('../controllers/materialController');
const protect = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.post('/upload', upload.single('file'), uploadMaterial);
router.get('/', getMaterials);

module.exports = router;