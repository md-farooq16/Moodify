const express = require("express");
const router = express.Router();
const songController = require("../controller/song.controller");
const upload = require("../middleware/upload.middleware")

router.post("/add",upload.single("song"), songController.uploadSong)
router.get("/mood", songController.getSongsByMood)
router.get("/all", songController.getAllSongs)

module.exports = router;