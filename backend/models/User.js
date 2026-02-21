import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  language: {
    type: String,
    default: 'en',
  },
  preferences: {
    favoriteGenres: [String],
    favoriteArtists: [String],
  },
}, { timestamps: true });

// Create and export the model
const User = mongoose.model('User', userSchema);
export default User;
