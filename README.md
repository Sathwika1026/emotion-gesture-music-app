# Emotion-Gesture Music Recommendation App

A mobile-first music recommendation application that uses facial expressions and hand gestures to intelligently suggest songs tailored to your emotional state and physical interactions.

## 🎯 Features

- **Facial Expression Detection**: Detect emotions (happy, sad, angry, surprised, neutral, disgusted, fearful) using your webcam
- **Hand Gesture Recognition**: Recognize gestures (thumbs up, peace, heart, rock, palm open) to express your preferences
- **Intelligent Recommendations**: Receive song recommendations based on combined emotion + gesture analysis
- **User Authentication**: Secure login and registration system
- **Personalized Library**: View your emotion history, gesture patterns, liked songs, and downloads
- **Multi-language Support**: English, Hindi, Telugu, Tamil interface options
- **Mobile-First Design**: Fully responsive UI optimized for mobile devices
- **Real-time Detection**: Live webcam feed with instant emotion and gesture detection

## 🏗️ Project Structure

```
emotion-gesture-music-app/
│
├── frontend/                    # React.js UI
│   ├── public/
│   │   └── index.html          # Main HTML file
│   └── src/
│       ├── components/         # Reusable components
│       │   ├── BottomNav.jsx
│       │   ├── Camera.jsx
│       │   ├── SongCard.jsx
│       │   └── LanguageSelector.jsx
│       ├── pages/              # Page components
│       │   ├── Register.jsx
│       │   ├── Login.jsx
│       │   ├── Home.jsx
│       │   ├── Search.jsx
│       │   ├── Library.jsx
│       │   └── Account.jsx
│       ├── routes/             # React Router setup
│       │   └── AppRoutes.jsx
│       ├── services/           # API calls
│       │   └── api.js
│       ├── context/            # Auth context
│       │   └── AuthContext.jsx
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css
│
├── backend/                     # Node.js/Express.js API
│   ├── controllers/            # Business logic
│   │   ├── authController.js
│   │   ├── musicController.js
│   │   └── emotionController.js
│   ├── routes/                 # API routes
│   │   ├── authRoutes.js
│   │   ├── musicRoutes.js
│   │   └── emotionRoutes.js
│   ├── models/                 # MongoDB schemas (placeholders)
│   │   ├── User.js
│   │   ├── Song.js
│   │   ├── FacialExpression.js
│   │   └── HandGesture.js
│   ├── config/
│   │   └── db.js              # Database connection
│   ├── server.js              # Express server
│   └── package.json
│
├── ml/                         # Machine Learning models
│   ├── facial_expression/
│   │   └── placeholder.py     # Facial expression detection
│   ├── hand_gesture/
│   │   └── placeholder.py     # Hand gesture detection
│   └── combined_model/
│       └── placeholder.py     # Combined emotion + gesture
│
├── README.md
└── .env.example               # Environment variables template
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14+)
- npm or yarn
- Python 3.8+ (for future ML model integration)
- MongoDB (optional, for future database integration)

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd emotion-gesture-music-app/frontend
```

2. Create a `package.json` and install dependencies:
```bash
npm init -y
npm install react react-dom react-router-dom axios lucide-react
npm install -D vite @vitejs/plugin-react tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

3. Configure Tailwind CSS in `tailwind.config.js`:
```javascript
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

4. Create `vite.config.js`:
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  }
})
```

5. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

### Backend Setup

1. Navigate to the backend directory:
```bash
cd emotion-gesture-music-app/backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file:
```
PORT=5000
JWT_SECRET=your-secret-key-here
NODE_ENV=development
# MONGODB_URI=mongodb://localhost:27017/emotion-gesture-music
```

4. Start the backend server:
```bash
npm run dev
```

The backend API will be available at `http://localhost:5000`

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Music
- `GET /api/music/songs` - Get all songs
- `GET /api/music/recently-played` - Get recently played songs
- `GET /api/music/suggestions` - Get song suggestions
- `GET /api/music/search?q=query` - Search songs
- `GET /api/music/liked` - Get liked songs
- `GET /api/music/downloaded` - Get downloaded songs
- `POST /api/music/:id/like` - Like a song
- `POST /api/music/:id/download` - Download a song

### Emotion & Gestures
- `POST /api/emotion/record` - Record detected emotion
- `GET /api/emotion/history` - Get emotion history
- `POST /api/gesture/record` - Record detected gesture
- `GET /api/gesture/history` - Get gesture history
- `POST /api/emotion/recommend` - Get recommendations based on emotion + gesture

## 🤖 Machine Learning Integration (Future)

The project includes placeholders for three ML components:

### 1. Facial Expression Detection (`ml/facial_expression/placeholder.py`)
- **Framework**: TensorFlow, PyTorch, or MediaPipe
- **Input**: Webcam image frame
- **Output**: Emotion label + confidence score
- **Emotions**: happy, sad, angry, surprised, neutral, disgusted, fearful

### 2. Hand Gesture Detection (`ml/hand_gesture/placeholder.py`)
- **Framework**: MediaPipe Hands + TensorFlow/PyTorch
- **Input**: Webcam image frame
- **Output**: Gesture label + confidence score
- **Gestures**: thumbs_up, peace, heart, rock, palm_open, fist

### 3. Combined Model (`ml/combined_model/placeholder.py`)
- **Purpose**: Integrate emotion + gesture for better recommendations
- **Logic**: Combine predictions and generate song/genre recommendations
- **Example**: Happy + Thumbs Up = Upbeat Pop/Dance

### ML Integration Steps:
1. Train or use pre-trained emotion detection model
2. Implement hand gesture recognition
3. Create API endpoints for ML services
4. Integrate with frontend webcam component
5. Update recommendation logic in backend

## 🗄️ Database Schema (MongoDB)

### User Collection
```javascript
{
  id: String,
  username: String (unique),
  email: String (unique),
  password: String (hashed),
  createdAt: Date,
  language: String, // en, hi, te, ta
  preferences: {
    favoriteGenres: [String],
    favoriteArtists: [String]
  },
  likedSongs: [ObjectId -> Song],
  downloadedSongs: [ObjectId -> Song]
}
```

### Song Collection
```javascript
{
  id: String,
  title: String,
  artist: String,
  genre: String,
  duration: String,
  releaseDate: Date,
  emotionTags: [String], // happy, sad, etc.
  gestureCompatibility: [String], // thumbs_up, peace, etc.
  url: String,
  coverImage: String
}
```

### FacialExpression Collection
```javascript
{
  id: String,
  userId: ObjectId -> User,
  emotion: String,
  confidence: Number (0-1),
  timestamp: Date,
  recommendedSongs: [ObjectId -> Song],
  imageSnapshot: String // Base64 or URL
}
```

### HandGesture Collection
```javascript
{
  id: String,
  userId: ObjectId -> User,
  gesture: String,
  confidence: Number (0-1),
  timestamp: Date,
  recommendedGenres: [String],
  imageSnapshot: String
}
```

## 🔐 Authentication

- **JWT (JSON Web Tokens)** for authentication
- Tokens stored in localStorage on the client
- Token validation on protected routes
- Auto-logout on token expiry

## 🎨 UI/UX

- **Mobile-First Design**: Optimized for phones and tablets
- **Responsive Layout**: Works on all screen sizes
- **Tailwind CSS**: Modern utility-first styling
- **Bottom Navigation**: Easy access to all main pages on mobile
- **Color Scheme**: Purple and pink gradients for an emotional vibe

## 📱 Pages

### 1. Register Page
- Username, email, password input
- Language selector
- Redirect to login after successful registration

### 2. Login Page
- Email and password fields
- Language selector
- Auto-redirect to home after login

### 3. Home Page
- Camera preview section
- Recently played songs
- Newly added song suggestions
- Quick access to camera detection

### 4. Camera Page
- Live webcam feed
- Start/stop camera button
- Facial expression and gesture detection
- Song recommendation display
- Instructions for use

### 5. Search Page
- Search bar for songs, artists, emotions
- Real-time search results
- Song cards with like/download buttons

### 6. Library Page
- Expression history (emotion + gesture)
- Gesture statistics
- Mapped song specifications

### 7. Account Page
- User profile display
- Liked songs list
- Downloaded songs list
- Logout button

## 🔄 Data Flow

1. **User Expression Detection**:
   - User clicks "Start Camera" on Camera page
   - Webcam access granted
   - User makes facial expression + gesture
   - Click "Detect & Get Recommendations"

2. **Backend Processing**:
   - Emotion detected (mock or real ML)
   - Gesture detected (mock or real ML)
   - Combined recommendation logic applied
   - Songs fetched from database matching emotion + gesture

3. **Results Display**:
   - Recommended songs displayed to user
   - User can like or download songs
   - Expression logged to user's history
   - Similar expressions trigger similar recommendations

## ✅ Testing

### Manual Testing Checklist
- [ ] User registration and login
- [ ] Camera access and permissions
- [ ] Emotion detection (currently mock)
- [ ] Gesture detection (currently mock)
- [ ] Song search functionality
- [ ] Like and download functionality
- [ ] Language switching
- [ ] Navigation between pages
- [ ] Mobile responsiveness
- [ ] Token authentication

### API Testing (cURL)
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get all songs
curl http://localhost:5000/api/music/songs

# Search songs
curl "http://localhost:5000/api/music/search?q=midnight"
```

## 🚫 Current Limitations

- ⚠️ **No Real ML Models**: Facial expression and gesture detection use mock data
- ⚠️ **No Database Connection**: All data is stored in-memory (not persistent)
- ⚠️ **No Real Authentication**: Token validation is placeholder only
- ⚠️ **No File Download**: Download functionality not implemented
- ⚠️ **No Actual Music**: Mock song data only

## 📋 TODO List for Production

### Phase 1: ML Integration
- [ ] Implement facial expression detection (TensorFlow/PyTorch)
- [ ] Implement hand gesture detection (MediaPipe)
- [ ] Create Python ML API server
- [ ] Connect frontend camera to ML models
- [ ] Test emotion + gesture accuracy
- [ ] Optimize ML model inference speed

### Phase 2: Database Setup
- [ ] Set up MongoDB Atlas or local MongoDB
- [ ] Migrate schema placeholders to actual models
- [ ] Implement database queries in controllers
- [ ] Add data validation and indexing
- [ ] Implement data caching strategies

### Phase 3: Advanced Features
- [ ] Social features (follow users, share playlists)
- [ ] Recommendation algorithm refinement
- [ ] User preferences learning
- [ ] Playlist creation
- [ ] Real music integration (Spotify API, etc.)
- [ ] Audio streaming

### Phase 4: Deployment
- [ ] Backend deployment (Heroku, AWS, DigitalOcean)
- [ ] Frontend deployment (Vercel, Netlify)
- [ ] SSL/HTTPS setup
- [ ] Environment configuration
- [ ] CI/CD pipeline
- [ ] Performance monitoring
- [ ] Error tracking (Sentry)

## 💻 Technology Stack

### Frontend
- **React 18**: UI library
- **React Router**: Client-side routing
- **Tailwind CSS**: Styling
- **Axios**: HTTP client
- **Lucide Icons**: Icon library
- **Vite**: Build tool

### Backend
- **Node.js**: Runtime
- **Express.js**: Web framework
- **Mongoose**: MongoDB ODM (future)
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT authentication
- **CORS**: Cross-origin resource sharing

### Machine Learning
- **TensorFlow**: Deep learning framework
- **PyTorch**: Alternative deep learning
- **OpenCV**: Computer vision
- **MediaPipe**: Hand tracking
- **scikit-learn**: ML utilities

### Database
- **MongoDB**: NoSQL database
- **Mongoose**: Schema validation

## 📝 Environment Variables

Create `.env` file in the backend root:
```
PORT=5000
JWT_SECRET=your-super-secret-jwt-key
NODE_ENV=development
# MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/emotion-gesture-music

# ML Services (future)
# FACIAL_EXPRESSION_API=http://localhost:5001
# HAND_GESTURE_API=http://localhost:5002

# Music Services (future)
# SPOTIFY_API_KEY=your-spotify-key
# YOUTUBE_API_KEY=your-youtube-key
```

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

MIT License - feel free to use this project for learning and development.

## 📞 Contact & Support

For questions or suggestions about this project, please open an issue or contact the development team.

## 🎬 Getting Started Quick Reference

```bash
# Clone/navigate to project
cd emotion-gesture-music-app

# Terminal 1: Backend
cd backend
npm install
npm run dev
# Backend running at http://localhost:5000

# Terminal 2: Frontend
cd frontend
npm install
npm run dev
# Frontend running at http://localhost:3000

# Visit http://localhost:3000 and test!
```

---

**Note**: This is a scaffolding project with mock data and placeholders. Real ML models and database connections need to be implemented for production use. See TODO section for the development roadmap.
