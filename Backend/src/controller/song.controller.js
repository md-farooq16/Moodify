const songModel = require("../models/song.model");
const storageService = require("../services/storage.services");
const id3 = require("node-id3");

const fallbackSongs = [
    { mood: 'Excited', url: 'OPf0YbXqDm0', title: 'Uptown Funk - Bruno Mars', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80' },
    { mood: 'Happy', url: 'JGwWNGJdvx8', title: 'Shape of You - Ed Sheeran', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80' },
    { mood: 'Sad', url: 'hLQl3W9wq50', title: 'Someone Like You - Adele', posterUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&auto=format&fit=crop&q=80' },
    { mood: 'Angry', url: '7wtfhZwyrcc', title: 'Believer - Imagine Dragons', posterUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=80' },
    { mood: 'Fearful', url: 'sOnqjkJTMaA', title: 'Thriller - Michael Jackson', posterUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500&auto=format&fit=crop&q=80' },
    { mood: 'Disgusted', url: '3tmd-ClpJxA', title: 'Look What You Made Me Do - Taylor Swift', posterUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80' },
    { mood: 'Confused', url: 'N3oCS85HvpY', title: 'Where Is My Mind - Pixies', posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=500&auto=format&fit=crop&q=80' },
    { mood: 'Surprised', url: 'fJ9rUzIMcZQ', title: 'Bohemian Rhapsody - Queen', posterUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&auto=format&fit=crop&q=80' },
    { mood: 'Neutral', url: '2Vv-BfVoq4g', title: 'Perfect - Ed Sheeran', posterUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=500&auto=format&fit=crop&q=80' }
];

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
    });

    res.status(201).json({
        message: "Song uploaded successfully",
        song: song
    });
}

async function getSongsByMood(req, res){
    const mood = req.query.mood;
    if (!mood || typeof mood !== 'string') {
        return res.status(200).json({
            message: "All fallback songs returned",
            songs: fallbackSongs
        });
    }

    const trimmedMood = mood.trim();
    try {
        const moodRegex = new RegExp(`^${trimmedMood}$`, 'i');
        const songs = await songModel.find({ mood: moodRegex });
        if (songs && songs.length > 0) {
            return res.status(200).json({
                message: "Songs retrieved successfully",
                songs: songs
            });
        }
    } catch (error) {
        console.error("DB fetch failed, using fallback songs:", error);
    }
    
    const matchedSongs = fallbackSongs.filter(s => s.mood.toLowerCase() === trimmedMood.toLowerCase());
    
    res.status(200).json({
        message: "Songs retrieved successfully (fallback)",
        songs: matchedSongs.length > 0 ? matchedSongs : fallbackSongs
    });
}

async function getAllSongs(req, res) {
    try {
        const songs = await songModel.find({});
        if (songs && songs.length > 0) {
            return res.status(200).json({ message: "All songs retrieved", songs });
        }
    } catch (error) {
        console.error("Error fetching all songs:", error);
    }
    res.status(200).json({ message: "All songs retrieved (fallback)", songs: fallbackSongs });
}

module.exports = { uploadSong, getSongsByMood, getAllSongs };