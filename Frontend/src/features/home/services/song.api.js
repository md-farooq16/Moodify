import axios from "axios"

const LOCAL_URL = "http://localhost:3000";
const PROD_URL = "https://moodify-backend-psi.vercel.app";

const API_BASE = (import.meta.env.VITE_API_URL || LOCAL_URL).replace(/\/$/, "");

const api = axios.create({
  baseURL: `${API_BASE}/api/songs`,
  withCredentials: true,
  timeout: 10000
});

// Secondary fallback client pointing directly to production if localhost isn't running
const fallbackApi = axios.create({
  baseURL: `${PROD_URL}/api/songs`,
  withCredentials: true,
  timeout: 10000
});

export const fallbackSongCatalog = [
  // Excited
  { _id: 'fb-e1', mood: 'Excited', url: 'OPf0YbXqDm0', title: 'Uptown Funk - Bruno Mars ft. Mark Ronson', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'Bruno Mars' },
  { _id: 'fb-e2', mood: 'Excited', url: 'KbyPok-3dio', title: "Can't Stop The Feeling - Justin Timberlake", posterUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=500&auto=format&fit=crop&q=80', artist: 'Justin Timberlake' },
  { _id: 'fb-e3', mood: 'Excited', url: 'sRlA7JWTj04', title: 'Malhari - Bajirao Mastani', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80', artist: 'Vishal Dadlani' },
  { _id: 'fb-e4', mood: 'Excited', url: '04NFODbA-yE', title: 'Bang Bang Title Track - Hrithik Roshan', posterUrl: 'https://images.unsplash.com/photo-1464375117522-1311d6a5b81f?w=500&auto=format&fit=crop&q=80', artist: 'Benny Dayal' },
  { _id: 'fb-e5', mood: 'Excited', url: 'gdZLi9oWNZg', title: 'Dynamite - BTS', posterUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80', artist: 'BTS' },
  { _id: 'fb-e6', mood: 'Excited', url: 'TUVcZfQe-Kw', title: 'Levitating - Dua Lipa', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'Dua Lipa' },
  { _id: 'fb-e7', mood: 'Excited', url: 'fRh_vgS2dFE', title: 'Sorry - Justin Bieber', posterUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500&auto=format&fit=crop&q=80', artist: 'Justin Bieber' },
  { _id: 'fb-e8', mood: 'Excited', url: 'ru0K8uYEZWw', title: "Can't Hold Us - Macklemore & Ryan Lewis", posterUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=500&auto=format&fit=crop&q=80', artist: 'Macklemore' },

  // Happy
  { _id: 'fb-h1', mood: 'Happy', url: 'JGwWNGJdvx8', title: 'Shape of You - Ed Sheeran', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80', artist: 'Ed Sheeran' },
  { _id: 'fb-h2', mood: 'Happy', url: 'ZbZSe6N_BXs', title: 'Happy - Pharrell Williams', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'Pharrell Williams' },
  { _id: 'fb-h3', mood: 'Happy', url: 'q0hyYWKXF0Q', title: 'Dance Monkey - Tones and I', posterUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&auto=format&fit=crop&q=80', artist: 'Tones and I' },
  { _id: 'fb-h4', mood: 'Happy', url: '0yW7w8F2TVA', title: 'Sugar - Maroon 5', posterUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=80', artist: 'Maroon 5' },
  { _id: 'fb-h5', mood: 'Happy', url: 'fdubeMFwuGs', title: 'Galti Se Mistake - Jagga Jasoos', posterUrl: 'https://images.unsplash.com/photo-1464375117522-1311d6a5b81f?w=500&auto=format&fit=crop&q=80', artist: 'Arijit Singh' },
  { _id: 'fb-h6', mood: 'Happy', url: 'zDo0H8Fm7d0', title: 'Illahi - Yeh Jawaani Hai Deewani', posterUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=500&auto=format&fit=crop&q=80', artist: 'Mohit Chauhan' },
  { _id: 'fb-h7', mood: 'Happy', url: 'hT_nvWreIhg', title: 'Counting Stars - OneRepublic', posterUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80', artist: 'OneRepublic' },
  { _id: 'fb-h8', mood: 'Happy', url: 'CevxZvSJLk8', title: 'Roar - Katy Perry', posterUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&auto=format&fit=crop&q=80', artist: 'Katy Perry' },

  // Sad
  { _id: 'fb-s1', mood: 'Sad', url: 'hLQl3W9wq50', title: 'Someone Like You - Adele', posterUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&auto=format&fit=crop&q=80', artist: 'Adele' },
  { _id: 'fb-s2', mood: 'Sad', url: 'bzSTpdcs-EI', title: 'Channa Mereya - Ae Dil Hai Mushkil', posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=500&auto=format&fit=crop&q=80', artist: 'Arijit Singh' },
  { _id: 'fb-s3', mood: 'Sad', url: 'k4V3Mo61fJM', title: 'Fix You - Coldplay', posterUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500&auto=format&fit=crop&q=80', artist: 'Coldplay' },
  { _id: 'fb-s4', mood: 'Sad', url: 'jHNNMj5bNQw', title: 'Kabira - Yeh Jawaani Hai Deewani', posterUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=500&auto=format&fit=crop&q=80', artist: 'Rekha Bhardwaj' },
  { _id: 'fb-s5', mood: 'Sad', url: '450p7goxZqg', title: 'All of Me - John Legend', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80', artist: 'John Legend' },
  { _id: 'fb-s6', mood: 'Sad', url: 'RgKAFK5djSk', title: 'See You Again - Wiz Khalifa ft. Charlie Puth', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'Charlie Puth' },
  { _id: 'fb-s7', mood: 'Sad', url: 's73W3v8-T4w', title: 'Agar Tum Saath Ho - Tamasha', posterUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=80', artist: 'Alka Yagnik' },
  { _id: 'fb-s8', mood: 'Sad', url: 'VOLKJJvfAbg', title: 'Tujhe Kitna Chahne Lage - Kabir Singh', posterUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80', artist: 'Arijit Singh' },

  // Angry
  { _id: 'fb-a1', mood: 'Angry', url: '7wtfhZwyrcc', title: 'Believer - Imagine Dragons', posterUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=80', artist: 'Imagine Dragons' },
  { _id: 'fb-a2', mood: 'Angry', url: 'kXYiU_JCYtU', title: 'Numb - Linkin Park', posterUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80', artist: 'Linkin Park' },
  { _id: 'fb-a3', mood: 'Angry', url: 'j5-yKhDd64s', title: 'Apna Time Aayega - Gully Boy', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80', artist: 'Ranveer Singh' },
  { _id: 'fb-a4', mood: 'Angry', url: 'eVTXPUF4Oz4', title: 'In the End - Linkin Park', posterUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500&auto=format&fit=crop&q=80', artist: 'Linkin Park' },
  { _id: 'fb-a5', mood: 'Angry', url: 'ktvTqknDobU', title: 'Radioactive - Imagine Dragons', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'Imagine Dragons' },
  { _id: 'fb-a6', mood: 'Angry', url: 'eB6tYB4vYv8', title: 'Aarambh Hai Prachand - Piyush Mishra', posterUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=80', artist: 'Piyush Mishra' },
  { _id: 'fb-a7', mood: 'Angry', url: 'Z9eDb4nMv5Q', title: 'Zinda - Bhaag Milkha Bhaag', posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=500&auto=format&fit=crop&q=80', artist: 'Siddharth Mahadevan' },
  { _id: 'fb-a8', mood: 'Angry', url: '1w7OgIMMRc4', title: 'Sweet Child O Mine - Guns N Roses', posterUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=500&auto=format&fit=crop&q=80', artist: "Guns N' Roses" },

  // Fearful
  { _id: 'fb-f1', mood: 'Fearful', url: 'sOnqjkJTMaA', title: 'Thriller - Michael Jackson', posterUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500&auto=format&fit=crop&q=80', artist: 'Michael Jackson' },
  { _id: 'fb-f2', mood: 'Fearful', url: 'UprcpdwuwCg', title: 'Heathens - Twenty One Pilots', posterUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80', artist: 'Twenty One Pilots' },
  { _id: 'fb-f3', mood: 'Fearful', url: 'EDwb9jOVRtU', title: 'The Monster - Eminem ft. Rihanna', posterUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=80', artist: 'Eminem' },
  { _id: 'fb-f4', mood: 'Fearful', url: 'E07s5ZYygmg', title: 'Disturbia - Rihanna', posterUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&auto=format&fit=crop&q=80', artist: 'Rihanna' },
  { _id: 'fb-f5', mood: 'Fearful', url: 'XTb7GF4ay74', title: 'Spooky Scary Skeletons - Remix', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'Andrew Gold' },
  { _id: 'fb-f6', mood: 'Fearful', url: 'dZ0fwJojhrs', title: 'Dark Horse - Katy Perry ft. Juicy J', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80', artist: 'Katy Perry' },

  // Disgusted
  { _id: 'fb-d1', mood: 'Disgusted', url: '3tmd-ClpJxA', title: 'Look What You Made Me Do - Taylor Swift', posterUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80', artist: 'Taylor Swift' },
  { _id: 'fb-d2', mood: 'Disgusted', url: 'LOZuxwVk7TU', title: 'Toxic - Britney Spears', posterUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=80', artist: 'Britney Spears' },
  { _id: 'fb-d3', mood: 'Disgusted', url: 'DyDfgMOUjCI', title: 'Bad Guy - Billie Eilish', posterUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&auto=format&fit=crop&q=80', artist: 'Billie Eilish' },
  { _id: 'fb-d4', mood: 'Disgusted', url: 'gl1aHhXnN1k', title: '7 rings - Ariana Grande', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'Ariana Grande' },
  { _id: 'fb-d5', mood: 'Disgusted', url: 'NGLxoKOvzuI', title: 'Swalla - Jason Derulo ft. Nicki Minaj', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80', artist: 'Jason Derulo' },
  { _id: 'fb-d6', mood: 'Disgusted', url: 'papuvlVeZg8', title: 'Hot N Cold - Katy Perry', posterUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=500&auto=format&fit=crop&q=80', artist: 'Katy Perry' },

  // Confused
  { _id: 'fb-c1', mood: 'Confused', url: 'N3oCS85HvpY', title: 'Where Is My Mind - Pixies', posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=500&auto=format&fit=crop&q=80', artist: 'Pixies' },
  { _id: 'fb-c2', mood: 'Confused', url: 'TMb2s0F2Lz4', title: 'Lost - Frank Ocean', posterUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&auto=format&fit=crop&q=80', artist: 'Frank Ocean' },
  { _id: 'fb-c3', mood: 'Confused', url: 'pXRviuL6v_U', title: 'Stressed Out - Twenty One Pilots', posterUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=80', artist: 'Twenty One Pilots' },
  { _id: 'fb-c4', mood: 'Confused', url: '8UVNT4wvIGY', title: 'Somebody That I Used To Know - Gotye', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80', artist: 'Gotye' },
  { _id: 'fb-c5', mood: 'Confused', url: '1G4isv_Fylg', title: 'Paradise - Coldplay', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'Coldplay' },
  { _id: 'fb-c6', mood: 'Confused', url: 'VbfpW0nExU4', title: 'Locked Out of Heaven - Bruno Mars', posterUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=500&auto=format&fit=crop&q=80', artist: 'Bruno Mars' },

  // Surprised
  { _id: 'fb-u1', mood: 'Surprised', url: 'fJ9rUzIMcZQ', title: 'Bohemian Rhapsody - Queen', posterUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&auto=format&fit=crop&q=80', artist: 'Queen' },
  { _id: 'fb-u2', mood: 'Surprised', url: '34Na4j8AVgA', title: 'Starboy - The Weeknd ft. Daft Punk', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'The Weeknd' },
  { _id: 'fb-u3', mood: 'Surprised', url: 'hT_nvWreIhg', title: 'Counting Stars - OneRepublic', posterUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80', artist: 'OneRepublic' },
  { _id: 'fb-u4', mood: 'Surprised', url: 'nfWlot6h_JM', title: 'Shake It Off - Taylor Swift', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80', artist: 'Taylor Swift' },
  { _id: 'fb-u5', mood: 'Surprised', url: 'd-diB656PD0', title: 'Zingaat - Dhadak', posterUrl: 'https://images.unsplash.com/photo-1464375117522-1311d6a5b81f?w=500&auto=format&fit=crop&q=80', artist: 'Ajay-Atul' },
  { _id: 'fb-u6', mood: 'Surprised', url: 'kJQP7kiw5Fk', title: 'Despacito - Luis Fonsi ft. Daddy Yankee', posterUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&auto=format&fit=crop&q=80', artist: 'Luis Fonsi' },

  // Neutral
  { _id: 'fb-n1', mood: 'Neutral', url: '2Vv-BfVoq4g', title: 'Perfect - Ed Sheeran', posterUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=500&auto=format&fit=crop&q=80', artist: 'Ed Sheeran' },
  { _id: 'fb-n2', mood: 'Neutral', url: 'QcIy9NiNbmo', title: 'Let It Be - The Beatles', posterUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=500&auto=format&fit=crop&q=80', artist: 'The Beatles' },
  { _id: 'fb-n3', mood: 'Neutral', url: 'T94PHkuydcw', title: 'Kun Faya Kun - Rockstar', posterUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=500&auto=format&fit=crop&q=80', artist: 'A.R. Rahman' },
  { _id: 'fb-n4', mood: 'Neutral', url: '0LhEw0uI4Q4', title: 'Iktara - Wake Up Sid', posterUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&auto=format&fit=crop&q=80', artist: 'Kavita Seth' },
  { _id: 'fb-n5', mood: 'Neutral', url: 'mtbY1_dZyYg', title: 'Tum Se Hi - Jab We Met', posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop&q=80', artist: 'Mohit Chauhan' },
  { _id: 'fb-n6', mood: 'Neutral', url: 'hLQl3W9wq50', title: 'Raabta - Agent Vinod', posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80', artist: 'Arijit Singh' },
  { _id: 'fb-n7', mood: 'Neutral', url: 'YQHsXMglC9A', title: 'Hello - Adele', posterUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&auto=format&fit=crop&q=80', artist: 'Adele' }
];

export async function fetchSongs(mood) {
  if (!mood || mood.toLowerCase() === 'all') {
    return fetchAllSongs();
  }

  try {
    const response = await api.get(`/mood?mood=${encodeURIComponent(mood)}`);
    if (response.data?.songs && response.data.songs.length > 0) {
      return response.data.songs;
    }
  } catch (err) {
    console.warn("Local API fetchSongs failed, attempting fallback API:", err.message);
    try {
      const fbResponse = await fallbackApi.get(`/mood?mood=${encodeURIComponent(mood)}`);
      if (fbResponse.data?.songs && fbResponse.data.songs.length > 0) {
        return fbResponse.data.songs;
      }
    } catch (fbErr) {
      console.warn("Fallback API also failed:", fbErr.message);
    }
  }

  const matched = fallbackSongCatalog.filter(s => s.mood.toLowerCase() === mood.trim().toLowerCase());
  return matched.length > 0 ? matched : fallbackSongCatalog;
}

export async function fetchAllSongs() {
  try {
    const response = await api.get('/all');
    if (response.data?.songs && response.data.songs.length > 0) {
      return response.data.songs;
    }
  } catch (err) {
    console.warn("Local API fetchAllSongs failed, attempting fallback API:", err.message);
    try {
      const fbResponse = await fallbackApi.get('/all');
      if (fbResponse.data?.songs && fbResponse.data.songs.length > 0) {
        return fbResponse.data.songs;
      }
    } catch (fbErr) {
      console.warn("Fallback API also failed:", fbErr.message);
    }
  }

  return fallbackSongCatalog;
}

/**
 * Upload Song using the Multer + ID3 parsing + ImageKit pipeline
 * @param {FormData} formData Contains 'song' (audio file), 'mood', and optional 'poster', 'title', 'artist'
 * @param {Function} onUploadProgress Callback for upload progress
 */
export async function uploadSong(formData, onUploadProgress) {
  let targetApi = api;
  try {
    const response = await targetApi.post('/add', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress
    });
    return response.data;
  } catch (err) {
    // If local API fails with network error, try production API
    if (!err.response && targetApi === api) {
      console.warn("Retrying upload via production fallback endpoint...");
      const fbResponse = await fallbackApi.post('/add', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress
      });
      return fbResponse.data;
    }
    throw err;
  }
}