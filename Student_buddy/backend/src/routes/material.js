const router = require('express').Router();
const { uploadMaterial, getMaterials, getMaterialFile, getMaterialText, deleteMaterial } = require('../controllers/materialController');
const protect = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.post('/upload', upload.single('file'), uploadMaterial);
router.get('/', getMaterials);
router.get('/:id/file', getMaterialFile);
router.get('/:id/text', getMaterialText);
router.delete('/:id', deleteMaterial);

module.exports = router;
