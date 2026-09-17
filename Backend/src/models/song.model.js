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

    artist: {
        type: String,
        default: "Moodify Artist"
    },

    sourceType: {
        type: String,
        enum: ["youtube", "audio"],
        default: "audio"
    },

    mood: {
        type: String,
        required: true,
        enum: ['Excited', 'Happy', 'Sad', 'Angry', 'Fearful', 'Disgusted', 'Confused', 'Surprised', 'Neutral'],
        message: 'Mood must be one of Excited, Happy, Sad, Angry, Fearful, Disgusted, Confused, Surprised or Neutral'
    }
}, { timestamps: true })

const songModel = mongoose.model("Song", songSchema);

module.exports = songModel