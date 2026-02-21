# 🚀 Quick Start MongoDB Setup

## 30-Second Setup (Choose One)

### **Option A: MongoDB Local (Windows)**
```powershell
# Download & install from: https://www.mongodb.com/try/download/community
# Start service:
net start MongoDB

# Verify:
mongosh
> db.version()
> exit()
```

Then run backend:
```powershell
cd backend
npm start
```

### **Option B: MongoDB Atlas Cloud (Recommended)**
```
1. Visit: https://www.mongodb.com/cloud/atlas
2. Create account → Create cluster → Create database user
3. Copy connection string (looks like: mongodb+srv://username:password@...)
4. Paste in backend/.env as MONGODB_URI
```

Then run backend:
```powershell
cd backend
npm start
```

---

## Test Your Setup

```powershell
# 1. Register a user
curl -X POST http://localhost:5000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"testuser\",\"email\":\"test@example.com\",\"password\":\"Test123!\"}"

# Expected response: { "message": "User registered successfully", "token": "...", "user": {...} }

# 2. Login
curl -X POST http://localhost:5000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"test@example.com\",\"password\":\"Test123!\"}"

# 3. Check if data is in MongoDB
mongosh
> use emotion-gesture-music
> db.users.find()
```

If you see user data → ✅ Setup complete!

---

## Backend Status

| Component | Status |
|-----------|--------|
| Mongoose | ✅ Installed |
| Models | ✅ Updated |
| Controllers | ✅ Updated |
| Server | ✅ Ready |
| Database | ⏳ Waiting for you to set up MongoDB |

---

Done! Follow either Option A or B above to complete setup.
