const mongoose = require("mongoose");

const songSchema = new mongoose.Schema({

    url: {
        type: String,
        required: true
    },

    posterUrl: {
        type: String,
        required: true
    },

    title: {
        type: String,
        required: true
    },

    mood: {
        type: String,
        required: true,
        enum: ['Excited', 'Happy', 'Sad', 'Angry', 'Fearful', 'Disgusted', 'Confused', 'Surprised', 'Neutral'],
        message: 'Mood must be one of Excited, Happy, Sad, Angry, Fearful, Disgusted, Confused, Surprised or Neutral'
    }
})

const songModel = mongoose.model("Song", songSchema);

module.exports = songModel