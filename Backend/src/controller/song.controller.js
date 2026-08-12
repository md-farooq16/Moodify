const songModel = require("../models/song.model");
const storageService = require("../services/storage.services");
const id3 = require("node-id3");

async function uploadSong(req,res){

    const mood = req.body.mood;
    const songBuffer = req.file.buffer;
    const tags = await id3.read(songBuffer);

    const [songFile, posterFile] = await Promise.all([
        storageService.uploadFile({
        buffer: songBuffer,
        filename: tags.title || `song-${Date.now()}.mp3`,
        folder: "/cohort-2/moodify/songs"
    }),
        storageService.uploadFile({
        buffer: tags.image.imageBuffer,
        filename: tags.title ? `${tags.title}-poster.jpg` : `poster-${Date.now()}.jpg`,
        folder: "/cohort-2/moodify/posters"
    })
]);

    const song = await songModel.create({
        title: tags.title || "Unknown Title",
        url: songFile.url,
        posterUrl: posterFile.url,
        mood: mood
    })

    res.status(201).json({
        message: "Song uploaded successfully",
        song: song
    });

}

async function getSongsByMood(req,res){
    const mood = req.query.mood;
    try {
        const songs = await songModel.find({mood: mood});
        if (songs && songs.length > 0) {
            return res.status(200).json({
                message: "Songs retrieved successfully",
                songs: songs
            });
        }
    } catch (error) {
        console.error("DB fetch failed, using fallback songs:", error);
    }
    
    // Fallback static songs
    const fallbackSongs = [
        { mood: 'Happy', url: 'http://localhost:3000/songs/happy.mp3', title: 'Happy Song', posterUrl: 'http://localhost:3000/posters/happy.jpg' },
        { mood: 'Sad', url: 'http://localhost:3000/songs/sad.mp3', title: 'Sad Song', posterUrl: 'http://localhost:3000/posters/sad.jpg' },
        { mood: 'Angry', url: 'http://localhost:3000/songs/angry.mp3', title: 'Angry Song', posterUrl: 'http://localhost:3000/posters/angry.jpg' },
        { mood: 'Surprised', url: 'http://localhost:3000/songs/surprised.mp3', title: 'Surprised Song', posterUrl: 'http://localhost:3000/posters/surprised.jpg' },
        { mood: 'Neutral', url: 'http://localhost:3000/songs/neutral.mp3', title: 'Neutral Song', posterUrl: 'http://localhost:3000/posters/neutral.jpg' }
    ];
    
    const matchedSongs = fallbackSongs.filter(s => s.mood.toLowerCase() === mood.toLowerCase());
    
    res.status(200).json({
        message: "Songs retrieved successfully (fallback)",
        songs: matchedSongs
    });
}

async function getAllSongs(req, res) {
    try {
        const songs = await songModel.find({});
        res.status(200).json({ message: "All songs retrieved", songs });
    } catch (error) {
        console.error("Error fetching all songs:", error);
        res.status(500).json({ message: "Failed to fetch songs" });
    }
}

module.exports = {uploadSong, getSongsByMood, getAllSongs}