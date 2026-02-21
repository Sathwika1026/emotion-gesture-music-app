import mongoose from 'mongoose';

const handGestureSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  gesture: {
    type: String,
    enum: ['Fist', 'Heart', 'Open_Palm', 'Thumbs_Up', 'Victory'],
    required: true,
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  recommendedGenres: [String],
  imageSnapshot: String,
}, { timestamps: true });

// Create and export the model
const HandGesture = mongoose.model('HandGesture', handGestureSchema);
export default HandGesture;
