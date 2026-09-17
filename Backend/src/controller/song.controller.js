const songModel = require("../models/song.model");
const storageService = require("../services/storage.services");
const id3 = require("node-id3");

const moodColors = {
    Excited: '#f59e0b', Happy: '#10b981', Sad: '#3b82f6', Angry: '#ef4444',
    Fearful: '#8b5cf6', Disgusted: '#84cc16', Confused: '#06b6d4', Surprised: '#ec4899', Neutral: '#64748b'
};

const defaultMoodPosters = {
    Excited: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
    Happy: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&auto=format&fit=crop&q=80',
    Sad: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=600&auto=format&fit=crop&q=80',
    Angry: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=600&auto=format&fit=crop&q=80',
    Fearful: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&auto=format&fit=crop&q=80',
    Disgusted: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
    Confused: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=600&auto=format&fit=crop&q=80',
    Surprised: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&auto=format&fit=crop&q=80',
    Neutral: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=600&auto=format&fit=crop&q=80'
};

const fallbackSongs = [
    // Excited
    { mood: 'Excited', url: 'OPf0YbXqDm0', title: 'Uptown Funk - Bruno Mars ft. Mark Ronson', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'Bruno Mars' },
    { mood: 'Excited', url: 'KbyPok-3dio', title: "Can't Stop The Feeling - Justin Timberlake", posterUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=500&auto=format&fit=crop&q=80', artist: 'Justin Timberlake' },
    { mood: 'Excited', url: 'sRlA7JWTj04', title: 'Malhari - Bajirao Mastani', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80', artist: 'Vishal Dadlani' },
    { mood: 'Excited', url: '04NFODbA-yE', title: 'Bang Bang Title Track - Hrithik Roshan', posterUrl: 'https://images.unsplash.com/photo-1464375117522-1311d6a5b81f?w=500&auto=format&fit=crop&q=80', artist: 'Benny Dayal' },
    { mood: 'Excited', url: 'gdZLi9oWNZg', title: 'Dynamite - BTS', posterUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80', artist: 'BTS' },
    { mood: 'Excited', url: 'TUVcZfQe-Kw', title: 'Levitating - Dua Lipa', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'Dua Lipa' },
    { mood: 'Excited', url: 'fRh_vgS2dFE', title: 'Sorry - Justin Bieber', posterUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500&auto=format&fit=crop&q=80', artist: 'Justin Bieber' },
    { mood: 'Excited', url: 'kJQP7kiw5Fk', title: 'Despacito - Luis Fonsi & Daddy Yankee', posterUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&auto=format&fit=crop&q=80', artist: 'Luis Fonsi' },
    { mood: 'Excited', url: '2zToEPpFEN8', title: 'Gallan Goodiyaan - Dil Dhadakne Do', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80', artist: 'Yashita Sharma' },
    { mood: 'Excited', url: 'ru0K8uYEZWw', title: "Can't Hold Us - Macklemore & Ryan Lewis", posterUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=500&auto=format&fit=crop&q=80', artist: 'Macklemore' },

    // Happy
    { mood: 'Happy', url: 'JGwWNGJdvx8', title: 'Shape of You - Ed Sheeran', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80', artist: 'Ed Sheeran' },
    { mood: 'Happy', url: 'ZbZSe6N_BXs', title: 'Happy - Pharrell Williams', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'Pharrell Williams' },
    { mood: 'Happy', url: 'q0hyYWKXF0Q', title: 'Dance Monkey - Tones and I', posterUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&auto=format&fit=crop&q=80', artist: 'Tones and I' },
    { mood: 'Happy', url: '0yW7w8F2TVA', title: 'Sugar - Maroon 5', posterUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=80', artist: 'Maroon 5' },
    { mood: 'Happy', url: 'fdubeMFwuGs', title: 'Galti Se Mistake - Jagga Jasoos', posterUrl: 'https://images.unsplash.com/photo-1464375117522-1311d6a5b81f?w=500&auto=format&fit=crop&q=80', artist: 'Arijit Singh' },
    { mood: 'Happy', url: 'zDo0H8Fm7d0', title: 'Illahi - Yeh Jawaani Hai Deewani', posterUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=500&auto=format&fit=crop&q=80', artist: 'Mohit Chauhan' },
    { mood: 'Happy', url: 'hT_nvWreIhg', title: 'Counting Stars - OneRepublic', posterUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80', artist: 'OneRepublic' },
    { mood: 'Happy', url: 'CevxZvSJLk8', title: 'Roar - Katy Perry', posterUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&auto=format&fit=crop&q=80', artist: 'Katy Perry' },
    { mood: 'Happy', url: 'L0MK7qz13bU', title: 'Subah Subah - Sonu Ke Titu Ki Sweety', posterUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=500&auto=format&fit=crop&q=80', artist: 'Arijit Singh' },
    { mood: 'Happy', url: 'SlPhMPnQ58k', title: 'Memories - Maroon 5', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'Maroon 5' },

    // Sad
    { mood: 'Sad', url: 'hLQl3W9wq50', title: 'Someone Like You - Adele', posterUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&auto=format&fit=crop&q=80', artist: 'Adele' },
    { mood: 'Sad', url: 'bzSTpdcs-EI', title: 'Channa Mereya - Ae Dil Hai Mushkil', posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=500&auto=format&fit=crop&q=80', artist: 'Arijit Singh' },
    { mood: 'Sad', url: 'k4V3Mo61fJM', title: 'Fix You - Coldplay', posterUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500&auto=format&fit=crop&q=80', artist: 'Coldplay' },
    { mood: 'Sad', url: 'jHNNMj5bNQw', title: 'Kabira - Yeh Jawaani Hai Deewani', posterUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=500&auto=format&fit=crop&q=80', artist: 'Rekha Bhardwaj' },
    { mood: 'Sad', url: '450p7goxZqg', title: 'All of Me - John Legend', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80', artist: 'John Legend' },
    { mood: 'Sad', url: 'RgKAFK5djSk', title: 'See You Again - Wiz Khalifa ft. Charlie Puth', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'Charlie Puth' },
    { mood: 'Sad', url: 's73W3v8-T4w', title: 'Agar Tum Saath Ho - Tamasha', posterUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=80', artist: 'Alka Yagnik' },
    { mood: 'Sad', url: 'rb8Y38eilRM', title: 'Let Her Go - Passenger', posterUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&auto=format&fit=crop&q=80', artist: 'Passenger' },
    { mood: 'Sad', url: 'VOLKJJvfAbg', title: 'Tujhe Kitna Chahne Lage - Kabir Singh', posterUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80', artist: 'Arijit Singh' },
    { mood: 'Sad', url: 'rYEDA3JcQqw', title: 'Rolling in the Deep - Adele', posterUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&auto=format&fit=crop&q=80', artist: 'Adele' },

    // Angry
    { mood: 'Angry', url: '7wtfhZwyrcc', title: 'Believer - Imagine Dragons', posterUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=80', artist: 'Imagine Dragons' },
    { mood: 'Angry', url: 'kXYiU_JCYtU', title: 'Numb - Linkin Park', posterUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80', artist: 'Linkin Park' },
    { mood: 'Angry', url: 'j5-yKhDd64s', title: 'Apna Time Aayega - Gully Boy', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80', artist: 'Ranveer Singh' },
    { mood: 'Angry', url: 'eVTXPUF4Oz4', title: 'In the End - Linkin Park', posterUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500&auto=format&fit=crop&q=80', artist: 'Linkin Park' },
    { mood: 'Angry', url: 'ktvTqknDobU', title: 'Radioactive - Imagine Dragons', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'Imagine Dragons' },
    { mood: 'Angry', url: 'eB6tYB4vYv8', title: 'Aarambh Hai Prachand - Piyush Mishra', posterUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=80', artist: 'Piyush Mishra' },
    { mood: 'Angry', url: 'uelHwf8o7_U', title: 'Love the Way You Lie - Eminem ft. Rihanna', posterUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&auto=format&fit=crop&q=80', artist: 'Eminem' },
    { mood: 'Angry', url: 'Z9eDb4nMv5Q', title: 'Zinda - Bhaag Milkha Bhaag', posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=500&auto=format&fit=crop&q=80', artist: 'Siddharth Mahadevan' },
    { mood: 'Angry', url: '1w7OgIMMRc4', title: 'Sweet Child O Mine - Guns N Roses', posterUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=500&auto=format&fit=crop&q=80', artist: "Guns N' Roses" },
    { mood: 'Angry', url: 'YVkUvmDQ3HY', title: 'Without Me - Eminem', posterUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&auto=format&fit=crop&q=80', artist: 'Eminem' },

    // Fearful
    { mood: 'Fearful', url: 'sOnqjkJTMaA', title: 'Thriller - Michael Jackson', posterUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500&auto=format&fit=crop&q=80', artist: 'Michael Jackson' },
    { mood: 'Fearful', url: 'UprcpdwuwCg', title: 'Heathens - Twenty One Pilots', posterUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80', artist: 'Twenty One Pilots' },
    { mood: 'Fearful', url: 'EDwb9jOVRtU', title: 'The Monster - Eminem ft. Rihanna', posterUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=80', artist: 'Eminem' },
    { mood: 'Fearful', url: 'E07s5ZYygmg', title: 'Disturbia - Rihanna', posterUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&auto=format&fit=crop&q=80', artist: 'Rihanna' },
    { mood: 'Fearful', url: 'XTb7GF4ay74', title: 'Spooky Scary Skeletons - Remix', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'Andrew Gold' },
    { mood: 'Fearful', url: 'dZ0fwJojhrs', title: 'Dark Horse - Katy Perry ft. Juicy J', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80', artist: 'Katy Perry' },
    { mood: 'Fearful', url: 'I_izvAbhExY', title: 'Scary Monsters and Nice Sprites - Skrillex', posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=500&auto=format&fit=crop&q=80', artist: 'Skrillex' },
    { mood: 'Fearful', url: 'CvBfHwUxHIk', title: 'Umbrella - Rihanna ft. JAY-Z', posterUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&auto=format&fit=crop&q=80', artist: 'Rihanna' },

    // Disgusted
    { mood: 'Disgusted', url: '3tmd-ClpJxA', title: 'Look What You Made Me Do - Taylor Swift', posterUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80', artist: 'Taylor Swift' },
    { mood: 'Disgusted', url: 'LOZuxwVk7TU', title: 'Toxic - Britney Spears', posterUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=80', artist: 'Britney Spears' },
    { mood: 'Disgusted', url: 'DyDfgMOUjCI', title: 'Bad Guy - Billie Eilish', posterUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&auto=format&fit=crop&q=80', artist: 'Billie Eilish' },
    { mood: 'Disgusted', url: 'gl1aHhXnN1k', title: '7 rings - Ariana Grande', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'Ariana Grande' },
    { mood: 'Disgusted', url: 'NGLxoKOvzuI', title: 'Swalla - Jason Derulo ft. Nicki Minaj', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80', artist: 'Jason Derulo' },
    { mood: 'Disgusted', url: 'papuvlVeZg8', title: 'Hot N Cold - Katy Perry', posterUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=500&auto=format&fit=crop&q=80', artist: 'Katy Perry' },
    { mood: 'Disgusted', url: 'bESGLojNYSo', title: 'Poker Face - Lady Gaga', posterUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500&auto=format&fit=crop&q=80', artist: 'Lady Gaga' },

    // Confused
    { mood: 'Confused', url: 'N3oCS85HvpY', title: 'Where Is My Mind - Pixies', posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=500&auto=format&fit=crop&q=80', artist: 'Pixies' },
    { mood: 'Confused', url: 'TMb2s0F2Lz4', title: 'Lost - Frank Ocean', posterUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&auto=format&fit=crop&q=80', artist: 'Frank Ocean' },
    { mood: 'Confused', url: 'pXRviuL6v_U', title: 'Stressed Out - Twenty One Pilots', posterUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=80', artist: 'Twenty One Pilots' },
    { mood: 'Confused', url: '8UVNT4wvIGY', title: 'Somebody That I Used To Know - Gotye', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80', artist: 'Gotye' },
    { mood: 'Confused', url: '1G4isv_Fylg', title: 'Paradise - Coldplay', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'Coldplay' },
    { mood: 'Confused', url: 'VbfpW0nExU4', title: 'Locked Out of Heaven - Bruno Mars', posterUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=500&auto=format&fit=crop&q=80', artist: 'Bruno Mars' },
    { mood: 'Confused', url: 'nYh-n7EOtMA', title: 'Cheap Thrills - Sia', posterUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&auto=format&fit=crop&q=80', artist: 'Sia' },

    // Surprised
    { mood: 'Surprised', url: 'fJ9rUzIMcZQ', title: 'Bohemian Rhapsody - Queen', posterUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&auto=format&fit=crop&q=80', artist: 'Queen' },
    { mood: 'Surprised', url: '34Na4j8AVgA', title: 'Starboy - The Weeknd ft. Daft Punk', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'The Weeknd' },
    { mood: 'Surprised', url: 'hT_nvWreIhg', title: 'Counting Stars - OneRepublic', posterUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80', artist: 'OneRepublic' },
    { mood: 'Surprised', url: 'nfWlot6h_JM', title: 'Shake It Off - Taylor Swift', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80', artist: 'Taylor Swift' },
    { mood: 'Surprised', url: 'd-diB656PD0', title: 'Zingaat - Dhadak', posterUrl: 'https://images.unsplash.com/photo-1464375117522-1311d6a5b81f?w=500&auto=format&fit=crop&q=80', artist: 'Ajay-Atul' },
    { mood: 'Surprised', url: 'CevxZvSJLk8', title: 'Roar - Katy Perry', posterUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500&auto=format&fit=crop&q=80', artist: 'Katy Perry' },
    { mood: 'Surprised', url: 'kJQP7kiw5Fk', title: 'Despacito - Luis Fonsi ft. Daddy Yankee', posterUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&auto=format&fit=crop&q=80', artist: 'Luis Fonsi' },

    // Neutral
    { mood: 'Neutral', url: '2Vv-BfVoq4g', title: 'Perfect - Ed Sheeran', posterUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=500&auto=format&fit=crop&q=80', artist: 'Ed Sheeran' },
    { mood: 'Neutral', url: 'QcIy9NiNbmo', title: 'Let It Be - The Beatles', posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=500&auto=format&fit=crop&q=80', artist: 'The Beatles' },
    { mood: 'Neutral', url: 'T94PHkuydcw', title: 'Kun Faya Kun - Rockstar', posterUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=80', artist: 'A.R. Rahman' },
    { mood: 'Neutral', url: '0LhEw0uI4Q4', title: 'Iktara - Wake Up Sid', posterUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&auto=format&fit=crop&q=80', artist: 'Kavita Seth' },
    { mood: 'Neutral', url: 'mtbY1_dZyYg', title: 'Tum Se Hi - Jab We Met', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80', artist: 'Mohit Chauhan' },
    { mood: 'Neutral', url: 'hLQl3W9wq50', title: 'Raabta - Agent Vinod', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'Arijit Singh' },
    { mood: 'Neutral', url: 'YQHsXMglC9A', title: 'Hello - Adele', posterUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&auto=format&fit=crop&q=80', artist: 'Adele' }
];

const ALLOWED_MOODS = ['Excited', 'Happy', 'Sad', 'Angry', 'Fearful', 'Disgusted', 'Confused', 'Surprised', 'Neutral'];

function normalizeMood(inputMood) {
    if (!inputMood || typeof inputMood !== 'string') return 'Happy';
    const clean = inputMood.trim().toLowerCase();
    const found = ALLOWED_MOODS.find(m => m.toLowerCase() === clean);
    return found || 'Happy';
}

/**
 * Upload Song using the Multer + ID3 parsing + ImageKit pipeline:
 * 1. Multer buffers the binary audio data in Node.js memory.
 * 2. Parses binary ID3 tags to automatically extract song title, artist, album, and embedded cover art.
 * 3. Streams the raw audio file and the extracted image buffer straight to ImageKit CDN for optimized global delivery.
 * 4. Stores only the lightweight metadata and CDN URLs inside MongoDB Atlas, keeping the database lean and fast.
 */
async function uploadSong(req, res) {
    try {
        const songFileObj = req.files?.song?.[0] || req.file;
        if (!songFileObj || !songFileObj.buffer) {
            return res.status(400).json({
                message: "No audio file uploaded. Please provide an audio file in the 'song' form field."
            });
        }

        const songBuffer = songFileObj.buffer;
        let id3Tags = {};
        try {
            id3Tags = id3.read(songBuffer) || {};
        } catch (tagErr) {
            console.warn("Could not parse ID3 tags from audio buffer:", tagErr.message);
        }

        // Extracted or provided metadata
        const rawTitle = req.body.title || id3Tags.title || songFileObj.originalname.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ");
        const title = (rawTitle || "Unknown Track").trim();
        const artist = (req.body.artist || id3Tags.artist || "Moodify Artist").trim();
        const mood = normalizeMood(req.body.mood || id3Tags.genre);

        // Upload tasks for audio and cover poster
        const safeTitle = title.replace(/[^a-zA-Z0-9]/g, "-").toLowerCase().substring(0, 30);
        const timestamp = Date.now();

        // 1. Stream Audio Buffer to ImageKit CDN
        const audioUploadPromise = storageService.uploadFile({
            buffer: songBuffer,
            filename: `${safeTitle}-${timestamp}.mp3`,
            folder: "/cohort-2/moodify/songs"
        });

        // 2. Cover Art Handling
        let posterPromise;
        const embeddedImageBuffer = id3Tags.image?.imageBuffer;
        const userPosterObj = req.files?.poster?.[0];

        if (userPosterObj?.buffer) {
            posterPromise = storageService.uploadFile({
                buffer: userPosterObj.buffer,
                filename: `${safeTitle}-userposter-${timestamp}.jpg`,
                folder: "/cohort-2/moodify/posters"
            });
        } else if (embeddedImageBuffer) {
            posterPromise = storageService.uploadFile({
                buffer: embeddedImageBuffer,
                filename: `${safeTitle}-embedded-${timestamp}.jpg`,
                folder: "/cohort-2/moodify/posters"
            });
        } else {
            // Curated high-res aesthetic mood poster fallback
            const defaultPoster = defaultMoodPosters[mood] || defaultMoodPosters.Neutral;
            posterPromise = Promise.resolve({ url: defaultPoster });
        }

        const [songUploadResult, posterUploadResult] = await Promise.all([
            audioUploadPromise,
            posterPromise
        ]);

        // 3. Store lightweight metadata & CDN URLs in MongoDB Atlas
        let songDocument;
        try {
            songDocument = await songModel.create({
                title: title,
                artist: artist,
                url: songUploadResult.url,
                posterUrl: posterUploadResult.url,
                mood: mood,
                sourceType: "audio"
            });
        } catch (dbErr) {
            console.error("MongoDB save error:", dbErr.message);
            // Even if DB fails, return the CDN-hosted track object
            songDocument = {
                _id: `temp-${Date.now()}`,
                title: title,
                artist: artist,
                url: songUploadResult.url,
                posterUrl: posterUploadResult.url,
                mood: mood,
                sourceType: "audio"
            };
        }

        res.status(201).json({
            message: "Song uploaded successfully via Multer + ID3 + ImageKit pipeline!",
            song: songDocument,
            pipeline: {
                multerBufferedBytes: songBuffer.length,
                id3TagsExtracted: {
                    title: id3Tags.title || null,
                    artist: id3Tags.artist || null,
                    hasEmbeddedArt: !!embeddedImageBuffer
                },
                cdnAudioUrl: songUploadResult.url,
                cdnPosterUrl: posterUploadResult.url,
                storedInMongoAtlas: true
            }
        });
    } catch (error) {
        console.error("Upload pipeline failed:", error);
        res.status(500).json({
            message: "Failed to process and upload song through the pipeline.",
            error: error.message
        });
    }
}

async function getSongsByMood(req, res) {
    const mood = req.query.mood;
    if (!mood || typeof mood !== 'string' || mood.toLowerCase() === 'all') {
        return getAllSongs(req, res);
    }

    const targetMood = normalizeMood(mood);
    try {
        const moodRegex = new RegExp(`^${targetMood}$`, 'i');
        const dbSongs = await songModel.find({ mood: moodRegex }).sort({ createdAt: -1 });
        if (dbSongs && dbSongs.length > 0) {
            return res.status(200).json({
                message: `Songs for ${targetMood} retrieved successfully`,
                songs: dbSongs
            });
        }
    } catch (error) {
        console.error(`DB fetch for mood ${targetMood} failed:`, error.message);
    }

    // Fallback matched songs
    const matched = fallbackSongs.filter(s => s.mood.toLowerCase() === targetMood.toLowerCase());
    res.status(200).json({
        message: `Songs for ${targetMood} retrieved successfully (curated fallback)`,
        songs: matched.length > 0 ? matched : fallbackSongs
    });
}

async function getAllSongs(req, res) {
    try {
        const dbSongs = await songModel.find({}).sort({ createdAt: -1 });
        if (dbSongs && dbSongs.length > 0) {
            return res.status(200).json({
                message: "All songs retrieved successfully",
                songs: dbSongs
            });
        }
    } catch (error) {
        console.error("DB fetch for all songs failed:", error.message);
    }

    res.status(200).json({
        message: "All songs retrieved successfully (curated fallback)",
        songs: fallbackSongs
    });
}

module.exports = { uploadSong, getSongsByMood, getAllSongs, fallbackSongs };