const multer = require('multer');

const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const types = { '.pdf': 'application/pdf', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
        const extension = require('path').extname(file.originalname).toLowerCase();
        if (types[extension] && types[extension] === file.mimetype) {
            cb(null, true);
        } else {
            cb(Object.assign(new Error('Choose a PDF, DOCX, PNG, JPEG or WebP file.'), { statusCode: 415 }), false);
        }
    },
});

module.exports = upload;
