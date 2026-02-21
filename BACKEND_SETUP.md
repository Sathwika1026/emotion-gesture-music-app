# Backend Setup Instructions

## Prerequisites
- Node.js v14+
- npm or yarn
- (Optional) MongoDB for persistent storage

## Installation Steps

### 1. Install Dependencies
```bash
npm install
```

### Core Packages (Already in package.json)
- `express` - Web framework
- `cors` - Cross-origin requests
- `dotenv` - Environment variables
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT authentication

### Optional: Add for Future Features
```bash
# MongoDB with Mongoose
npm install mongoose

# Advanced validation
npm install joi

# File uploads
npm install multer

# Rate limiting
npm install express-rate-limit

# Request logging
npm install morgan

# Error handling
npm install express-async-errors
```

## Configuration

### Environment Variables
Create a `.env` file in the backend directory:
```
PORT=5000
NODE_ENV=development
JWT_SECRET=your-secret-key-change-this-in-production
# MONGODB_URI=mongodb://localhost:27017/emotion-gesture-music
```

### Database Connection (When Ready)
In `config/db.js`, uncomment and configure:
```javascript
import mongoose from 'mongoose';

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
};
```

## Running the Server

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

Server will start on `http://localhost:5000`

## Project Structure
```
backend/
├── controllers/          # Business logic
│   ├── authController.js
│   ├── musicController.js
│   └── emotionController.js
├── routes/              # API endpoints
│   ├── authRoutes.js
│   ├── musicRoutes.js
│   └── emotionRoutes.js
├── models/              # Data schemas (MongoDB placeholders)
│   ├── User.js
│   ├── Song.js
│   ├── FacialExpression.js
│   └── HandGesture.js
├── config/
│   └── db.js           # Database connection
├── server.js           # Express app setup
└── package.json
```

## API Endpoints Summary

### Authentication
```
POST   /api/auth/register
POST   /api/auth/login
```

### Music
```
GET    /api/music/songs
GET    /api/music/recently-played
GET    /api/music/suggestions
GET    /api/music/search?q=query
GET    /api/music/liked
GET    /api/music/downloaded
POST   /api/music/:id/like
POST   /api/music/:id/download
```

### Emotion & Gestures
```
POST   /api/emotion/record
GET    /api/emotion/history
POST   /api/gesture/record
GET    /api/gesture/history
POST   /api/emotion/recommend
```

## Testing Endpoints

### Using cURL

#### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123"}'
```

#### Login User
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

#### Get All Songs
```bash
curl http://localhost:5000/api/music/songs
```

#### Search Songs
```bash
curl "http://localhost:5000/api/music/search?q=midnight"
```

#### Record Emotion
```bash
curl -X POST http://localhost:5000/api/emotion/record \
  -H "Content-Type: application/json" \
  -d '{"userId":"123","emotion":"happy","confidence":0.85}'
```

### Using Postman
1. Import the API endpoints
2. Set base URL to `http://localhost:5000`
3. Test each endpoint
4. Save requests for future use

## Database Schema (MongoDB)

### When Ready to Implement:
1. Install Mongoose: `npm install mongoose`
2. Update models in `/models` directory
3. Uncomment database connection in `server.js`
4. Create indexes for frequently queried fields
5. Add validation middleware

### Sample User Document
```javascript
{
  _id: ObjectId,
  username: "testuser",
  email: "test@example.com",
  password: "hashed_password",
  createdAt: Date,
  language: "en"
}
```

## Authentication

### JWT Flow
1. User registers/logs in
2. Backend returns JWT token
3. Frontend stores token in localStorage
4. Token sent with each request in Authorization header
5. Backend validates token before processing request

### Token Structure
```
Authorization: Bearer <JWT_TOKEN>
```

## Middleware

### Built-in:
- `express.json()` - Parse JSON bodies
- `express.urlencoded()` - Parse form data
- `cors()` - Enable CORS

### To Add:
- Authentication middleware (verify JWT)
- Error handling middleware
- Request validation middleware
- Rate limiting middleware

## Error Handling

Current error responses:
```javascript
{
  error: "Error message",
  status: 400 // HTTP status code
}
```

### Common Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad request
- `401` - Unauthorized
- `404` - Not found
- `500` - Server error

## Security Considerations

- [ ] Validate all input data
- [ ] Use HTTPS in production
- [ ] Keep JWT_SECRET secure
- [ ] Use bcryptjs for password hashing
- [ ] Implement rate limiting
- [ ] Add request validation
- [ ] Use environment variables for secrets
- [ ] Sanitize database queries
- [ ] Implement CORS properly

## Performance Tips

- Use database indexes
- Implement pagination
- Cache frequently requested data
- Use async/await properly
- Optimize query performance
- Monitor server resources

## Logging

Add Morgan for HTTP request logging:
```bash
npm install morgan
```

## Troubleshooting

### Port Already in Use
```bash
# Kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### MongoDB Connection Issues
- Check MongoDB is running
- Verify connection string
- Check credentials
- Ensure network access

### CORS Errors
- Update CORS in server.js
- Check frontend URL in whitelist

### JWT Errors
- Verify JWT_SECRET is set
- Check token hasn't expired
- Ensure token format is correct

## Deployment

### Before Deploying
- [ ] Test all endpoints
- [ ] Set environment variables
- [ ] Update CORS for production URL
- [ ] Enable HTTPS
- [ ] Set up MongoDB Atlas or production database
- [ ] Configure error logging (Sentry)
- [ ] Set up monitoring

### Deployment Options
- Heroku
- AWS (EC2, Lambda, Elastic Beanstalk)
- DigitalOcean
- Google Cloud Platform
- Azure

## Next Steps

1. Configure `.env` file
2. Start the server: `npm run dev`
3. Test endpoints with cURL or Postman
4. Start frontend development
5. Test authentication flow
6. Begin ML integration
7. Set up MongoDB connection
