import mongoose from 'mongoose';

const facialExpressionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  emotion: {
    type: String,
    enum: ['happy', 'sad', 'angry', 'surprised', 'neutral', 'disgusted', 'fearful'],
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
  recommendedSongs: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Song',
    },
  ],
  imageSnapshot: String, // Base64 or URL
}, { timestamps: true });

// Create and export the model
const FacialExpression = mongoose.model('FacialExpression', facialExpressionSchema);
export default FacialExpression;
