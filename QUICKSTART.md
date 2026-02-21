# 🚀 Quick Start Guide

Get the emotion-gesture-music app running in 5 minutes!

## Prerequisites
- Node.js v14+ installed ([Download](https://nodejs.org/))
- Command line/terminal access
- A webcam (for testing emotion detection)

## Step-by-Step Setup

### 1. Install Frontend Dependencies (Terminal 1)
```bash
cd emotion-gesture-music-app/frontend
npm install
```

### 2. Install Backend Dependencies (Terminal 2)
```bash
cd emotion-gesture-music-app/backend
npm install
```

### 3. Start Backend Server (Terminal 2)
```bash
# From backend directory
npm run dev
```
✅ You should see: `✅ Server running on http://localhost:5000`

### 4. Start Frontend Server (Terminal 1)
```bash
# From frontend directory
npm run dev
```
✅ You should see: `http://localhost:3000` opens automatically

## Testing the App

### First Time Setup
1. Go to `http://localhost:3000` (should already be open)
2. Click **"Register"**
3. Fill in any test credentials:
   - Username: `testuser`
   - Email: `test@example.com`
   - Password: `password123`
4. Click **"Create Account"**

### Login
1. You should be redirected to login automatically
2. Enter your test credentials
3. Click **"Login"**
4. You'll be taken to the **Home** page

### Test Features
1. **Home Page**: See recently played songs
2. **Search**: Try searching for "midnight"
3. **Camera Page**: 
   - Click "Start Camera"
   - Grant camera permissions
   - Click "Detect & Get Recommendations"
   - See mock emotion & gesture results
4. **Library**: View emotion history and gesture statistics
5. **Account**: See your profile, liked songs, downloads

## Folder Navigation

```
emotion-gesture-music-app/
├── frontend/          → React app (port 3000)
├── backend/           → Node.js API (port 5000)
├── ml/                → ML model placeholders
├── README.md          → Full documentation
├── FRONTEND_SETUP.md  → Frontend details
└── BACKEND_SETUP.md   → Backend details
```

## Common Issues & Solutions

### ❌ Port Already in Use
**Error**: `EADDRINUSE: address already in use :::3000` or `:::5000`

**Solution**:
```bash
# Find process on port
netstat -ano | findstr :3000  # or :5000

# Kill it (replace PID with actual number)
taskkill /PID <PID> /F

# Or use different ports in vite.config.js and .env
```

### ❌ Camera Not Working
- Check browser permissions (click the lock icon in address bar)
- Allow "Emotion Music App" to access camera
- Use HTTPS for production (localhost works for development)

### ❌ "Cannot GET /api/..."
- Make sure backend is running on port 5000
- Check backend is not showing errors
- Verify CORS is enabled (should be by default)

### ❌ Module not found errors
```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install
```

### ❌ Blank page or styles not loading
- Restart both servers
- Clear browser cache (Ctrl+Shift+Delete)
- Check browser console for errors (F12)

## API Testing

### Quick API Test
```bash
# Test backend health
curl http://localhost:5000/health

# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@test.com","password":"pass123"}'

# Get all songs
curl http://localhost:5000/api/music/songs

# Search songs
curl "http://localhost:5000/api/music/search?q=midnight"
```

## Development Workflow

### To Make Changes

**Frontend Changes**:
1. Edit files in `frontend/src/`
2. Save file → Vite auto-reloads (no restart needed)
3. Check `http://localhost:3000` in browser

**Backend Changes**:
1. Edit files in `backend/`
2. Server auto-restarts (nodemon watches files)
3. Test with API calls

### Testing Both Together
1. Keep both servers running
2. Make changes
3. Test in browser → Frontend calls Backend API
4. Check browser console (F12) for errors

## Next Steps

### 🎯 Immediate Tasks
- [ ] Test all navigation pages
- [ ] Try camera emotion detection (mock)
- [ ] Test search functionality
- [ ] Check mobile responsiveness (F12 → Toggle device toolbar)

### 📚 Learn More
- Read [README.md](./README.md) for full documentation
- Check [FRONTEND_SETUP.md](./FRONTEND_SETUP.md) for frontend details
- Check [BACKEND_SETUP.md](./BACKEND_SETUP.md) for backend details

### 🤖 Future: ML Integration
When ready to add real ML models:
1. Install TensorFlow/PyTorch
2. Train or use pre-trained emotion detection model
3. Set up hand gesture recognition
4. Create Python API endpoints
5. Update frontend camera component

### 🗄️ Future: Database Setup
When ready for persistence:
1. Install MongoDB locally or use MongoDB Atlas
2. Update `backend/config/db.js` with connection
3. Replace mock data with real database queries
4. Add data validation with Mongoose

## File Structure Reference

```
emotion-gesture-music-app/
├── frontend/                 # React UI
│   ├── public/
│   │   └── index.html       # Main HTML
│   ├── src/
│   │   ├── components/      # UI components
│   │   ├── pages/           # Page components
│   │   ├── routes/          # Routing
│   │   ├── services/        # API calls
│   │   ├── context/         # Auth state
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
│
├── backend/                  # Node.js API
│   ├── controllers/         # Business logic
│   ├── routes/             # API endpoints
│   ├── models/             # DB schemas
│   ├── config/             # Configuration
│   ├── server.js           # Main server
│   └── package.json
│
└── ml/                      # ML Models (placeholders)
    ├── facial_expression/
    ├── hand_gesture/
    └── combined_model/
```

## Tools You'll Need

### Code Editor
- [VS Code](https://code.visualstudio.com/) (recommended)
- Useful extensions:
  - ES7+ React/Redux/React-Native snippets
  - Tailwind CSS IntelliSense
  - Thunder Client (for API testing)

### Browser DevTools
- F12 or Right-click → Inspect
- Console tab: Check for errors
- Network tab: Monitor API calls
- Device toolbar: Test mobile view

### API Testing Tools
- cURL (command line)
- Postman (GUI application)
- Thunder Client (VS Code extension)
- Insomnia

## Environment Files

### Frontend `.env` (optional)
```
VITE_API_URL=http://localhost:5000/api
VITE_ENV=development
```

### Backend `.env` (required)
```
PORT=5000
JWT_SECRET=test-secret-key
NODE_ENV=development
```

Create these files in respective directories if you want to customize.

## Stopping Servers

**Graceful Stop**:
- Press `Ctrl+C` in each terminal

**Force Stop** (if needed):
```bash
# Terminal 1 (frontend)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Terminal 2 (backend)
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

## Performance Tips

- First load might be slow (Vite compiling)
- Subsequent loads are fast (Hot Module Replacement)
- Check Network tab (F12) for large assets
- Camera permission grant happens once per browser session

## Support & Debugging

### Enable Debug Logging
Add to backend `server.js`:
```javascript
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});
```

### Check Component Props
Use React DevTools browser extension to inspect component state

### Network Troubleshooting
```bash
# Check if ports are listening
netstat -an | findstr LISTENING

# Check if services are running
curl http://localhost:5000/health
```

---

## 🎉 Success!

If you see:
- ✅ Frontend at http://localhost:3000
- ✅ Backend at http://localhost:5000
- ✅ Can register/login
- ✅ Can access home page

**You're all set!** 🚀

For detailed documentation, see the main [README.md](./README.md)

Happy coding! 💻✨
