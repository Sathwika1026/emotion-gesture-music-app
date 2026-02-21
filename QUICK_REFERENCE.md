# Quick Reference Guide

## 🎯 How to Use Your Updated App

### Starting the Application

**Backend:**
```bash
cd backend
node server.js
```
Server runs at: http://localhost:5000

**Frontend:**
```bash
cd frontend
npm run dev
```
App runs at: http://localhost:3000

---

### First Time User Journey

1. **Open** http://localhost:3000
2. **Login Page** appears (if not logged in)
3. Click **"Register"** if new user
4. Fill in username, email, password
5. Submit → Redirected to **Login**
6. Enter credentials and login
7. **Language Selection** page appears
8. Select your preferred language
9. Click **"Continue"**
10. **Home page** loads with full app access

---

### Main Features

#### Home Page
- **Settings Icon** (top right) → Opens Profile/Account
- **Camera Card** (large purple gradient) → Click to use facial expressions
- **New Songs** → Latest music releases
- **Recently Played** → Your listening history

#### Bottom Navigation (Always Visible)
1. **Home** 🏠 - Main discover page
2. **Search** 🔍 - Search for songs
3. **Camera** 📷 - Express yourself with facial expressions
4. **Library** 📚 - Your music library and expression history
5. **Profile** 👤 - Account settings

#### Profile/Account Page
- View user info
- **Settings** → Change language anytime
- **Liked Songs** → Your favorites
- **Downloaded Songs** → Offline music
- **Logout** → Exit app

---

### Quick Actions

| Action | How To |
|--------|--------|
| Change Language | Profile → Settings → Language |
| Use Camera | Home → Click camera card OR tap camera icon in bottom nav |
| Access Settings | Home → Top right settings icon OR Bottom nav → Profile |
| Logout | Profile → Logout button at bottom |
| Search Music | Bottom nav → Search icon |
| View History | Bottom nav → Library icon |

---

### File Structure

```
frontend/src/
├── pages/
│   ├── Login.jsx              # Login page
│   ├── Register.jsx           # Registration page
│   ├── LanguageSelection.jsx  # NEW - Language selection
│   ├── Home.jsx               # UPDATED - Main page with camera
│   ├── Search.jsx             # Search page
│   ├── Library.jsx            # Library page
│   └── Account.jsx            # UPDATED - Profile with settings
├── components/
│   ├── BottomNav.jsx          # UPDATED - 5 icons, always visible
│   ├── Camera.jsx             # Camera component
│   └── SongCard.jsx           # Song display card
├── context/
│   └── AuthContext.jsx        # UPDATED - Handles auth & language
└── routes/
    └── AppRoutes.jsx          # UPDATED - Protected routes with language check
```

---

### Color Scheme

- **Primary:** Purple (#8b5cf6)
- **Secondary:** Pink (#ec4899)
- **Gradients:** Purple to Pink
- **Active State:** Purple (#8b5cf6)
- **Danger:** Red (#ef4444)
- **Success:** Green (#10b981)

---

### Responsive Design

- **Mobile First:** Optimized for mobile devices
- **Max Width:** 4xl (896px) for content containers
- **Bottom Nav:** Always visible, fixed at bottom
- **Padding:** All pages have bottom padding (pb-24) for nav clearance

---

### Next Steps for Development

1. **Backend Integration:**
   - Connect login to actual API
   - Implement real music search
   - Store language preference in database
   - Fetch user's song history

2. **ML Integration:**
   - Connect camera to emotion detection model
   - Implement hand gesture recognition
   - Get song recommendations based on emotions

3. **Enhanced Features:**
   - Add music player
   - Implement like/download functionality
   - Create playlists
   - Add social features

---

## 🎉 Enjoy Your App!

All requested features are now implemented and working. The app has:
✅ Login/Register flow with language selection
✅ Prominent camera feature
✅ Settings accessible from home
✅ New songs and recently played sections
✅ Consistent bottom navigation on all pages
✅ Clean, modern UI with smooth animations
