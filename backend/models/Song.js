import mongoose from 'mongoose';

const songSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  artist: {
    type: String,
    required: true,
  },
  genre: {
    type: String,
    required: false,
  },
  duration: String,
  releaseDate: {
    type: Date,
    default: Date.now,
  },
  emotionTags: [String], // happy, sad, angry, etc.
  gestureCompatibility: [String], // Fist, Heart, Open_Palm, Thumbs_Up, Victory
  url: String,
  coverImage: String,
}, { timestamps: true });

// Create and export the model
const Song = mongoose.model('Song', songSchema);
export default Song;
