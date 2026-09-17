const express = require("express");
const router = express.Router();
const songController = require("../controller/song.controller");
const upload = require("../middleware/upload.middleware");

const uploadSongFields = upload.fields([
    { name: "song", maxCount: 1 },
    { name: "poster", maxCount: 1 }
]);

router.post("/add", (req, res, next) => {
    uploadSongFields(req, res, (err) => {
        if (err) {
            return res.status(400).json({ message: err.message || "File upload error" });
        }
        next();
    });
}, songController.uploadSong);

router.get("/mood", songController.getSongsByMood);
router.get("/all", songController.getAllSongs);

module.exports = router;