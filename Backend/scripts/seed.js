const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });
const songModel = require('../src/models/song.model');
const ytSearch = require('yt-search');

const moodQueries = {
  Excited: [
    "Uptown Funk Bruno Mars",
    "Can't Stop the Feeling Justin Timberlake",
    "Malhari Bajirao Mastani",
    "Bang Bang Title Track",
    "Kar Gayi Chull Badshah",
    "Dynamite BTS",
    "Levitating Dua Lipa",
    "Gallan Goodiyaan Dil Dhadakne Do"
  ],
  Happy: [
    "Shape of You Ed Sheeran",
    "Galti Se Mistake Jagga Jasoos",
    "Dance Monkey Tones and I",
    "Jai Slumdog Millionaire",
    "Illahi Yeh Jawaani Hai Deewani",
    "Happy Pharrell Williams",
    "Subah Subah Sonu Ke Titu Ki Sweety",
    "Sugar Maroon 5"
  ],
  Sad: [
    "Channa Mereya Arijit Singh",
    "Someone Like You Adele",
    "Kabira Yeh Jawaani Hai Deewani",
    "Fix You Coldplay",
    "Tujhe Kitna Chahne Lage Kabir Singh",
    "Agar Tum Saath Ho Tamasha",
    "All of Me John Legend",
    "Hamari Adhuri Kahani Title Track"
  ],
  Angry: [
    "Believer Imagine Dragons",
    "Apna Time Aayega Gully Boy",
    "Numb Linkin Park",
    "Aarambh Hai Prachand Piyush Mishra",
    "Zinda Bhaag Milkha Bhaag",
    "Radioactive Imagine Dragons",
    "Sultan Title Track Sukhwinder",
    "In the End Linkin Park"
  ],
  Fearful: [
    "Thriller Michael Jackson",
    "Spooky Scary Skeletons Remix",
    "Monster Eminem Rihanna",
    "Heathens Twenty One Pilots",
    "Disturbia Rihanna",
    "Bhoot Title Track Yo Yo Honey Singh"
  ],
  Disgusted: [
    "Look What You Made Me Do Taylor Swift",
    "Toxic Britney Spears",
    "Bad Guy Billie Eilish",
    "Swalla Jason Derulo",
    "7 Rings Ariana Grande",
    "Manike Thank God Yohani"
  ],
  Confused: [
    "Where Is My Mind Pixies",
    "Lost Frank Ocean",
    "Stressed Out Twenty One Pilots",
    "Somebody That I Used To Know Gotye",
    "Agar Main Kahoon Lakshya",
    "Kyun Main Jaagoon Patiala House"
  ],
  Surprised: [
    "Bohemian Rhapsody Queen",
    "Despacito Luis Fonsi",
    "Zingaat Dhadak",
    "Starboy The Weeknd",
    "Counting Stars OneRepublic",
    "Lungi Dance Chennai Express"
  ],
  Neutral: [
    "Perfect Ed Sheeran",
    "Raabta Agent Vinod",
    "Let It Be Beatles",
    "Kun Faya Kun Rockstar",
    "Iktara Wake Up Sid",
    "Tum Se Hi Jab We Met"
  ]
};

const fetchYouTubeVideo = async (query) => {
  try {
    const r = await ytSearch(query + ' official audio');
    const videos = r.videos;
    if (videos && videos.length > 0) {
      return videos[0];
    }
    return null;
  } catch (error) {
    console.error(`Error searching YouTube for ${query}:`, error);
    return null;
  }
};

async function seed() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to Database.');

    console.log('Clearing old song database...');
    await songModel.deleteMany({});

    let totalSaved = 0;

    for (const [mood, queries] of Object.entries(moodQueries)) {
      console.log(`\n========================================`);
      console.log(`FETCHING ${queries.length} TRACKS FOR MOOD: ${mood.toUpperCase()}`);
      console.log(`========================================`);

      for (const query of queries) {
        process.stdout.write(`  -> Fetching: "${query}" ... `);
        const track = await fetchYouTubeVideo(query);
        
        if (track && track.videoId) {
          await songModel.create({
            title: track.title,
            url: track.videoId,
            posterUrl: track.image || track.thumbnail || `https://picsum.photos/seed/${mood}/400/400`,
            mood: mood
          });
          totalSaved++;
          console.log(`✅ [SAVED: ${track.title.substring(0, 35)}...]`);
        } else {
          console.log(`❌ [SKIPPED]`);
        }
        
        // Short pause between searches
        await new Promise(r => setTimeout(r, 200));
      }
    }

    console.log(`\n🎉 SEEDING COMPLETE! Successfully inserted ${totalSaved} songs into MongoDB!`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seed();
