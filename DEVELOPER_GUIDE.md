# Developer Notes & Architecture Guide

## Project Overview
A mobile-first music recommendation app that uses facial expressions and hand gestures to intelligently suggest songs.

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENT (React)                        │
│  ┌──────────┬──────────┬──────────┬──────────┬────────┐ │
│  │  Home    │ Search   │ Camera   │ Library  │Account │ │
│  └──────────┴──────────┴──────────┴──────────┴────────┘ │
│         (All with Bottom Navigation & Auth)             │
└──────────────────────┬──────────────────────────────────┘
                       │
                  API Calls (Axios)
                       │
┌──────────────────────┴──────────────────────────────────┐
│              BACKEND (Node.js/Express)                  │
│  ┌──────────────┬──────────────┬──────────────────────┐ │
│  │ Auth Routes  │ Music Routes │ Emotion Routes       │ │
│  ├──────────────┼──────────────┼──────────────────────┤ │
│  │ Controllers  │ Controllers  │ Controllers          │ │
│  └──────────────┴──────────────┴──────────────────────┘ │
└──────────────────────┬──────────────────────────────────┘
                       │
              (Future: MongoDB)
                       │
┌──────────────────────┴──────────────────────────────────┐
│              ML MODELS (Python)                         │
│  ┌──────────────┬──────────────┬──────────────────────┐ │
│  │  Facial      │   Hand       │  Combined            │ │
│  │  Expression  │   Gesture    │  Recommendation      │ │
│  └──────────────┴──────────────┴──────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

---

## 📁 Code Organization

### Frontend Structure

```
frontend/src/
├── components/           # Reusable UI components
│   ├── BottomNav.jsx        (Navigation bar)
│   ├── Camera.jsx           (Webcam interface)
│   ├── SongCard.jsx         (Song display component)
│   └── LanguageSelector.jsx (Language switcher)
│
├── pages/               # Page-level components (full screens)
│   ├── Register.jsx         (Registration form)
│   ├── Login.jsx            (Login form)
│   ├── Home.jsx             (Dashboard)
│   ├── Search.jsx           (Search results)
│   ├── Library.jsx          (User's history & patterns)
│   └── Account.jsx          (Profile & settings)
│
├── routes/              # Routing configuration
│   └── AppRoutes.jsx        (Route definitions & protection)
│
├── services/            # API communication
│   └── api.js               (Axios instance & endpoints)
│
├── context/             # State management
│   └── AuthContext.jsx      (User auth state)
│
├── App.jsx              # Root component
├── main.jsx             # React entry point
└── index.css            # Global styles (Tailwind)
```

### Backend Structure

```
backend/
├── controllers/         # Business logic
│   ├── authController.js    (Register, login)
│   ├── musicController.js   (Song operations)
│   └── emotionController.js (Emotion & gesture)
│
├── routes/              # API route definitions
│   ├── authRoutes.js        (/api/auth/*)
│   ├── musicRoutes.js       (/api/music/*)
│   └── emotionRoutes.js     (/api/emotion/*, /api/gesture/*)
│
├── models/              # Data schemas (MongoDB placeholders)
│   ├── User.js
│   ├── Song.js
│   ├── FacialExpression.js
│   └── HandGesture.js
│
├── config/
│   └── db.js                (Database connection setup)
│
└── server.js            # Express app initialization
```

---

## 🔄 Data Flow Examples

### Example 1: User Registration

```
User Input (Register Page)
    ↓
Form Validation (Register.jsx)
    ↓
POST /api/auth/register (api.js)
    ↓
authController.register()
    ↓
Hash password (bcryptjs)
    ↓
Store user (mock array, later: MongoDB)
    ↓
Generate JWT token
    ↓
Return token to frontend
    ↓
Store in localStorage
    ↓
Redirect to login (useNavigate)
```

### Example 2: Song Search

```
User types query (Search.jsx)
    ↓
handleSearch() triggered
    ↓
GET /api/music/search?q=query (api.js)
    ↓
musicController.searchSongs()
    ↓
Filter mock songs by title/artist/genre
    ↓
Return results array
    ↓
Update state (setResults)
    ↓
Display SongCard components
```

### Example 3: Emotion Detection

```
User clicks "Start Camera" (Camera.jsx)
    ↓
getUserMedia() - access webcam
    ↓
Video streams to <video> element
    ↓
User makes expression + gesture
    ↓
Click "Detect & Get Recommendations"
    ↓
Call detectFacialExpression() (mock)
    ↓
Call detectHandGesture() (mock)
    ↓
Display detected emotion & gesture
    ↓
(Future: POST /api/emotion/record)
    ↓
(Future: Get recommendations from backend)
```

---

## 🔐 Authentication Flow

### JWT Token Flow

```
Login Page
   ↓
Enter email + password
   ↓
POST /api/auth/login
   ↓
Verify credentials (bcryptjs.compare)
   ↓
Create JWT: {id, email, exp}
   ↓
Return {token, user}
   ↓
Frontend stores: localStorage.setItem('token')
   ↓
Subsequent requests include:
   Authorization: Bearer <token>
   ↓
Backend validates token
   ↓
Request processed if valid
```

### Protected Routes

```
ProtectedRoute Component
   ↓
Check: const { token } = useAuth()
   ↓
If token exists:
   └─→ Render page component
   ↓
If no token:
   └─→ <Navigate to="/login" />
```

---

## 📊 API Endpoints Reference

### Authentication (2 endpoints)
```
POST /api/auth/register
  Input: { username, email, password }
  Output: { token, user }

POST /api/auth/login
  Input: { email, password }
  Output: { token, user }
```

### Music (8 endpoints)
```
GET  /api/music/songs              (all songs)
GET  /api/music/recently-played    (user's history)
GET  /api/music/suggestions        (recommendations)
GET  /api/music/search?q=query     (search results)
GET  /api/music/liked              (user's liked)
GET  /api/music/downloaded         (user's downloads)
POST /api/music/:id/like           (like a song)
POST /api/music/:id/download       (download song)
```

### Emotion & Gesture (5 endpoints)
```
POST /api/emotion/record           (save emotion)
GET  /api/emotion/history          (emotion history)
POST /api/gesture/record           (save gesture)
GET  /api/gesture/history          (gesture history)
POST /api/emotion/recommend        (get recommendations)
```

---

## 🎨 Component Hierarchy

```
App (root with routing)
├── AuthProvider (auth state)
│
└── AppRoutes
    ├── Login page
    │   └── LanguageSelector
    ├── Register page
    │   └── LanguageSelector
    └── Protected Routes
        ├── Home
        │   ├── BottomNav
        │   └── SongCard (multiple)
        ├── Search
        │   ├── BottomNav
        │   └── SongCard (multiple)
        ├── Camera
        │   ├── BottomNav
        │   └── (video + detection UI)
        ├── Library
        │   ├── BottomNav
        │   └── (emotion history display)
        └── Account
            ├── BottomNav
            └── SongCard (multiple)
```

---

## 🔌 Integration Points (TODOs)

### Frontend Integration Points

1. **Camera Component** (`frontend/src/components/Camera.jsx`)
   ```javascript
   // TODO: Replace mock functions with actual ML calls
   const detectFacialExpression = async () => {
     // CURRENT: Random emotion from array
     // FUTURE: Call Python API with image data
     // POST to http://localhost:5001/api/emotion/detect
   }
   ```

2. **API Service** (`frontend/src/services/api.js`)
   ```javascript
   // Most endpoints already defined
   // Just uncomment and add token when ready
   export const emotionAPI = {
     recordEmotion: (data) => api.post('/emotion/record', data),
     // All endpoints ready to use
   };
   ```

### Backend Integration Points

1. **Music Controller** (`backend/controllers/musicController.js`)
   ```javascript
   // TODO: Replace mock data with MongoDB queries
   // Example: const songs = await Song.find({ emotionTags: emotion })
   ```

2. **Emotion Controller** (`backend/controllers/emotionController.js`)
   ```javascript
   // TODO: Call Python ML APIs
   // POST http://localhost:5001/api/emotion/detect
   // POST http://localhost:5002/api/gesture/detect
   ```

3. **Database Connection** (`backend/config/db.js`)
   ```javascript
   // TODO: Uncomment MongoDB connection
   // Implement mongoose schemas in models/
   ```

### ML Integration Points

1. **Facial Expression** (`ml/facial_expression/placeholder.py`)
   ```python
   # TODO: Implement with TensorFlow/PyTorch
   # Use pre-trained model or train custom
   # Return: {emotion, confidence}
   ```

2. **Hand Gesture** (`ml/hand_gesture/placeholder.py`)
   ```python
   # TODO: Implement with MediaPipe
   # Detect hand landmarks
   # Classify gesture
   # Return: {gesture, confidence}
   ```

---

## 🧪 Testing Strategies

### Frontend Testing
```javascript
// Test component mounting
<HomePage /> renders without crashing

// Test navigation
Clicking bottom nav items changes routes

// Test camera
Camera component can access webcam

// Test API calls
API responses display correctly

// Test auth
Protected routes redirect without token
Login/Register forms work correctly
```

### Backend Testing
```bash
# Test endpoints with cURL
curl -X GET http://localhost:5000/api/music/songs
curl -X POST http://localhost:5000/api/auth/login \
  -d '{"email":"test@test.com","password":"pass"}'

# Test with Postman
Import all endpoints
Test CRUD operations
Verify error responses
```

### Integration Testing
```
Frontend → Backend → Database (when connected)
1. Frontend sends request
2. Backend processes
3. Database stores/retrieves
4. Response flows back
5. Frontend updates UI
```

---

## 🚀 Deployment Checklist

### Pre-Deployment
- [ ] All TODOs reviewed
- [ ] Environment variables configured
- [ ] Database connected (if using)
- [ ] ML models trained/loaded
- [ ] Error logging set up
- [ ] Performance optimized
- [ ] Security hardened

### Frontend Deployment (Vercel/Netlify)
```bash
npm run build  # Creates dist/ folder
# Upload dist to Vercel/Netlify
```

### Backend Deployment (Heroku/AWS)
```bash
npm install
npm start
# Set environment variables on platform
```

### ML Model Deployment
- Deploy as separate API service
- Use Docker for containerization
- Enable auto-scaling if needed

---

## 📝 Code Style Guide

### Naming Conventions
- Components: PascalCase (Home.jsx)
- Functions: camelCase (handleSubmit)
- Constants: UPPER_SNAKE_CASE (API_BASE_URL)
- Classes: PascalCase (User)

### File Organization
- One component per file
- Exports at end of file
- Imports grouped (React, libs, local)

### Comments
- Use // for single line
- Use /* */ for multi-line
- Comment the WHY, not the WHAT
- Mark TODOs clearly

### Error Handling
```javascript
try {
  // API call
} catch (error) {
  console.error('Context:', error);
  setError(error.message);
}
```

---

## 🔒 Security Considerations

### Frontend Security
- ✅ HTTPS in production
- ✅ XSS protection (React escapes by default)
- ✅ CSRF tokens (add if needed)
- ✅ Secure token storage (localStorage for demo, HttpOnly cookies for production)

### Backend Security
- ✅ Input validation
- ✅ Password hashing (bcryptjs)
- ✅ JWT secrets (change in production)
- ✅ CORS whitelist
- ✅ Rate limiting (add express-rate-limit)
- ✅ SQL injection prevention (using Mongoose)

### Database Security
- ✅ Use strong passwords
- ✅ Enable authentication
- ✅ Use private VPC
- ✅ Regular backups
- ✅ Encryption at rest/transit

---

## 📈 Performance Optimization

### Frontend
- Lazy load routes with React.lazy()
- Code splitting for large components
- Optimize images (WebP format)
- Minify CSS/JS on build
- Cache API responses

### Backend
- Database indexing
- Pagination for large datasets
- Caching layer (Redis)
- Load balancing
- CDN for static assets

### ML Models
- Quantization for faster inference
- GPU acceleration if available
- Model compression
- Batch processing

---

## 🐛 Common Issues & Solutions

### Camera Not Working
```
Problem: "Permissions denied" error
Solution: Check browser camera permissions
         Use HTTPS in production
         Test in Chrome/Edge first
```

### CORS Error
```
Problem: "Access to XMLHttpRequest blocked"
Solution: Backend has cors() middleware enabled
         Check frontend API URL matches backend
         Verify proxy in vite.config.js
```

### Module Not Found
```
Problem: "Cannot find module 'xxx'"
Solution: npm install [package]
         Check import paths
         Clear node_modules if needed
```

### Token Issues
```
Problem: "Invalid token" or "Token expired"
Solution: Clear localStorage
         Relogin to get new token
         Check JWT_SECRET in .env
```

---

## 📚 Learning Paths

### For Frontend Developers
1. Learn React fundamentals
2. Master React Router
3. Understand Tailwind CSS
4. Learn Context API / State Management
5. Master API integration with Axios
6. Learn Vite build process

### For Backend Developers
1. Learn Node.js fundamentals
2. Master Express.js
3. Understand REST API design
4. Learn MongoDB & Mongoose
5. Master JWT authentication
6. Learn deployment strategies

### For ML Engineers
1. Learn TensorFlow/PyTorch
2. Study computer vision (OpenCV)
3. Learn facial expression detection
4. Study hand gesture recognition
5. Master model optimization
6. Learn API deployment (Flask, FastAPI)

---

## 🔄 Development Workflow

### Daily Workflow
1. Start servers (backend + frontend)
2. Make code changes
3. Test in browser
4. Check API calls (Network tab)
5. Commit changes
6. Update documentation

### Before Commits
- [ ] Test feature thoroughly
- [ ] Check console for errors
- [ ] Update relevant TODOs
- [ ] Add/update comments
- [ ] Test on mobile view
- [ ] Write meaningful commit message

### Pull Request Checklist
- [ ] Feature complete
- [ ] Tests passing
- [ ] No console errors
- [ ] Code reviewed
- [ ] Documentation updated
- [ ] CHANGELOG updated

---

## 📞 Useful Commands

### Frontend
```bash
npm install              # Install dependencies
npm run dev             # Start dev server
npm run build           # Build for production
npm run preview         # Preview production build
```

### Backend
```bash
npm install             # Install dependencies
npm run dev            # Start with auto-reload
npm start              # Start production
```

### Both
```bash
npm install --save     # Add dependency
npm uninstall          # Remove dependency
npm list               # List installed packages
npm outdated           # Check for updates
npm update             # Update all packages
npm ci                 # Clean install
```

---

## 🎯 Next Developer Guidelines

When taking over this project:

1. **Read Documentation First**
   - README.md (overview)
   - BACKEND_SETUP.md (backend details)
   - FRONTEND_SETUP.md (frontend details)
   - QUICKSTART.md (how to run)

2. **Run the Project**
   - Follow QUICKSTART.md
   - Test all features
   - Check console for errors

3. **Understand Architecture**
   - Review this document
   - Check data flow examples
   - Study component hierarchy

4. **Find Integration Points**
   - Look for TODO comments
   - Review database schema placeholders
   - Check ML placeholder files

5. **Start Development**
   - Pick a feature from TODO list
   - Implement step by step
   - Test thoroughly
   - Document changes

---

## 📊 Project Metrics

- **Total Components**: 10
- **Total Pages**: 6
- **API Endpoints**: 15
- **Lines of Code**: 5000+
- **Configuration Files**: 7
- **Documentation Files**: 6

---

**Document Created**: January 24, 2026  
**Last Updated**: January 24, 2026  
**Version**: 1.0

---

For more details, refer to the main README.md or specific setup guides.
