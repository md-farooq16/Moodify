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
    "Bang Bang Title Track Hrithik",
    "Kar Gayi Chull Badshah",
    "Dynamite BTS",
    "Levitating Dua Lipa",
    "Gallan Goodiyaan Dil Dhadakne Do",
    "Cant Hold Us Macklemore",
    "Sorry Justin Bieber",
    "Badtameez Dil Yeh Jawaani Hai Deewani",
    "Shut Up and Dance Walk the Moon",
    "Wake Me Up Avicii",
    "Jai Ho A R Rahman",
    "Cheap Thrills Sia",
    "24K Magic Bruno Mars",
    "High Hopes Panic At The Disco"
  ],
  Happy: [
    "Shape of You Ed Sheeran",
    "Galti Se Mistake Jagga Jasoos",
    "Dance Monkey Tones and I",
    "Happy Pharrell Williams",
    "Illahi Yeh Jawaani Hai Deewani",
    "Subah Subah Sonu Ke Titu Ki Sweety",
    "Sugar Maroon 5",
    "Roar Katy Perry",
    "Memories Maroon 5",
    "Good Life OneRepublic",
    "Senorita Shawn Mendes Camila",
    "Matargashti Tamasha",
    "On Top of the World Imagine Dragons",
    "I Gotta Feeling Black Eyed Peas",
    "Firework Katy Perry",
    "Dil Chahta Hai Title Track",
    "What Makes You Beautiful One Direction"
  ],
  Sad: [
    "Someone Like You Adele",
    "Channa Mereya Arijit Singh",
    "Fix You Coldplay",
    "Kabira Yeh Jawaani Hai Deewani",
    "All of Me John Legend",
    "See You Again Wiz Khalifa Charlie Puth",
    "Agar Tum Saath Ho Tamasha",
    "Let Her Go Passenger",
    "Tujhe Kitna Chahne Lage Kabir Singh",
    "Rolling in the Deep Adele",
    "Hamari Adhuri Kahani Title Track",
    "Photograph Ed Sheeran",
    "Stay With Me Sam Smith",
    "Bekhayali Kabir Singh",
    "The Scientist Coldplay",
    "Say Something A Great Big World",
    "Ae Dil Hai Mushkil Title Track"
  ],
  Angry: [
    "Believer Imagine Dragons",
    "Numb Linkin Park",
    "Apna Time Aayega Gully Boy",
    "In the End Linkin Park",
    "Radioactive Imagine Dragons",
    "Aarambh Hai Prachand Piyush Mishra",
    "Zinda Bhaag Milkha Bhaag",
    "Love The Way You Lie Eminem",
    "Sweet Child O Mine Guns N Roses",
    "Without Me Eminem",
    "Sultan Title Track Sukhwinder",
    "Natural Imagine Dragons",
    "Dangal Title Track Daler Mehndi",
    "Lose Yourself Eminem",
    "Smells Like Teen Spirit Nirvana",
    "Bhaag D.K. Bose Delhi Belly",
    "Chak De India Title Track"
  ],
  Fearful: [
    "Thriller Michael Jackson",
    "Heathens Twenty One Pilots",
    "The Monster Eminem Rihanna",
    "Disturbia Rihanna",
    "Spooky Scary Skeletons Remix",
    "Dark Horse Katy Perry",
    "Scary Monsters and Nice Sprites Skrillex",
    "Sweet Dreams Eurythmics",
    "Somebody's Watching Me Rockwell",
    "Bhoot Title Track Yo Yo Honey Singh",
    "Ghostbusters Theme Ray Parker Jr",
    "Bury a Friend Billie Eilish",
    "Demons Imagine Dragons",
    "Superstition Stevie Wonder"
  ],
  Disgusted: [
    "Look What You Made Me Do Taylor Swift",
    "Toxic Britney Spears",
    "Bad Guy Billie Eilish",
    "7 Rings Ariana Grande",
    "Swalla Jason Derulo",
    "Hot N Cold Katy Perry",
    "Poker Face Lady Gaga",
    "You Need To Calm Down Taylor Swift",
    "Animals Martin Garrix",
    "Positions Ariana Grande",
    "Wrecking Ball Miley Cyrus",
    "IDGAF Dua Lipa",
    "Manike Thank God Yohani"
  ],
  Confused: [
    "Where Is My Mind Pixies",
    "Lost Frank Ocean",
    "Stressed Out Twenty One Pilots",
    "Somebody That I Used To Know Gotye",
    "Paradise Coldplay",
    "Locked Out of Heaven Bruno Mars",
    "Agar Main Kahoon Lakshya",
    "Kyun Main Jaagoon Patiala House",
    "Boulevard of Broken Dreams Green Day",
    "Clocks Coldplay",
    "Wonderwall Oasis",
    "Riders on the Storm The Doors",
    "Comfortably Numb Pink Floyd"
  ],
  Surprised: [
    "Bohemian Rhapsody Queen",
    "Starboy The Weeknd Daft Punk",
    "Counting Stars OneRepublic",
    "Shake It Off Taylor Swift",
    "Zingaat Dhadak",
    "Despacito Luis Fonsi",
    "Lungi Dance Chennai Express",
    "Blinding Lights The Weeknd",
    "Havana Camila Cabello",
    "Ghungroo War Arijit Singh",
    "Gangnam Style PSY",
    "Aankh Marey Simmba",
    "Bad Romance Lady Gaga"
  ],
  Neutral: [
    "Perfect Ed Sheeran",
    "Let It Be The Beatles",
    "Kun Faya Kun Rockstar",
    "Iktara Wake Up Sid",
    "Tum Se Hi Jab We Met",
    "Raabta Agent Vinod",
    "Hello Adele",
    "Tera Yaar Hoon Main Sonu Ke Titu Ki Sweety",
    "Yellow Coldplay",
    "Thinking Out Loud Ed Sheeran",
    "Mast Magan 2 States",
    "Hasi Female Ami Mishra",
    "Pee Loon Once Upon A Time In Mumbaai",
    "Kaise Hua Kabir Singh"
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
    console.error(`Error searching YouTube for ${query}:`, error.message);
    return null;
  }
};

async function seed() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to Database.');

    // Only clear existing youtube tracks, keep uploaded audio files!
    console.log('Preserving uploaded user audio files and updating catalog...');
    await songModel.deleteMany({ sourceType: { $ne: 'audio' } });

    let totalSaved = 0;

    for (const [mood, queries] of Object.entries(moodQueries)) {
      console.log(`\n========================================`);
      console.log(`SEEDING ${queries.length} SONGS FOR MOOD: ${mood.toUpperCase()}`);
      console.log(`========================================`);

      for (const query of queries) {
        process.stdout.write(`  -> Fetching: "${query}" ... `);
        const track = await fetchYouTubeVideo(query);
        
        if (track && track.videoId) {
          const parts = track.title.split(/[-|]/);
          const artist = parts.length > 1 ? parts[0].trim() : (track.author?.name || 'Various Artists');
          
          await songModel.create({
            title: track.title,
            artist: artist,
            url: track.videoId,
            posterUrl: track.image || track.thumbnail || `https://picsum.photos/seed/${encodeURIComponent(query)}/400/400`,
            mood: mood,
            sourceType: 'youtube'
          });
          totalSaved++;
          console.log(`✅ [SAVED: ${track.title.substring(0, 30)}...]`);
        } else {
          console.log(`❌ [SKIPPED]`);
        }
        
        await new Promise(r => setTimeout(r, 100));
      }
    }

    const currentCount = await songModel.countDocuments();
    console.log(`\n🎉 SEEDING COMPLETE! Successfully inserted ${totalSaved} tracks! Total in MongoDB: ${currentCount} songs!`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seed();
