const multer = require("multer");
const storage = multer.memoryStorage();

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 50 * 1024 * 1024 // 50 MB
    },
    fileFilter: (req, file, cb) => {
        // Accept audio files and image files
        if (
            file.mimetype.startsWith("audio/") || 
            file.mimetype.startsWith("image/") ||
            file.originalname.match(/\.(mp3|wav|ogg|m4a|aac|flac|jpg|jpeg|png|webp)$/i)
        ) {
            cb(null, true);
        } else {
            cb(new Error("Only audio or image files are allowed"), false);
        }
    }
});

module.exports = upload;
