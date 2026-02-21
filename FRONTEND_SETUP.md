# Frontend Setup Instructions

## Prerequisites
- Node.js v14+ 
- npm or yarn

## Installation Steps

### 1. Install Dependencies
```bash
npm install
```

### Required Packages
The following packages are essential:
```bash
npm install react react-dom react-router-dom axios lucide-react
```

### Development Dependencies (Vite + Tailwind)
```bash
npm install -D vite @vitejs/plugin-react tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### Optional: Other Useful Libraries
```bash
# For state management (future)
npm install zustand

# For form validation (future)
npm install react-hook-form zod

# For notifications (future)
npm install react-toastify

# For charts/analytics (future)
npm install recharts
```

## Configuration Files

### vite.config.js
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
```

### tailwind.config.js (Auto-generated)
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

### postcss.config.js (Auto-generated)
```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

## Running Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Building for Production
```bash
npm run build
npm run preview
```

## Environment Variables
Create a `.env` file in the frontend directory:
```
VITE_API_URL=http://localhost:5000/api
VITE_ENV=development
```

## Project Structure
```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/        # Reusable components
│   ├── pages/            # Page components
│   ├── routes/           # React Router
│   ├── services/         # API integration
│   ├── context/          # Auth context
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css         # Tailwind styles
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

## Browser Support
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## Performance Tips
- Images are optimized
- Code splitting with React.lazy()
- Lazy route loading
- Minimize bundle size

## Troubleshooting

### Camera Access Issues
- Check browser camera permissions
- HTTPS required for production
- Allow localhost for development

### CORS Issues
- Ensure backend is running on port 5000
- Check CORS configuration in backend

### Module Not Found Errors
- Run `npm install` again
- Clear node_modules and reinstall

## Next Steps
1. Start the backend server (port 5000)
2. Run `npm run dev`
3. Test login with credentials
4. Grant camera permissions when prompted
5. Try the emotion detection feature
