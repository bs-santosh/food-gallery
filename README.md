# Aahara - AI-Powered Food Nutrition Analysis App

Aahara (meaning "food" in Sanskrit) is an AI-powered food nutrition analysis application that tracks dietary intake through meal photo analysis using Google Gemini Flash.

## Features

- **AI Food Analysis**: Upload meal photos for instant AI-powered nutrition breakdown (Google Gemini Flash)
- **Auto-Tagging**: Food items auto-identified with calories, protein, carbs, fat - fully editable
- **Daily Tracking**: Calorie and protein progress rings with customizable daily goals
- **Nutrition Trends**: Interactive charts (7d, 30d, 1y) with calorie and macro breakdown
- **Food Search**: USDA FoodData Central + 30 seeded common foods + custom food database
- **Image Compression**: Client-side compression (1200px max, JPEG 85%) without quality loss
- **Photo Gallery**: Browse uploaded meal photos in visual grid
- **Meal Scheduler**: Configure recurring schedules with in-app reminders
- **Reward System**: 1 point per photo, level progression
- **Authentication**: JWT email/password + Google OAuth2 (configurable) + Facebook stub
- **Mobile-First Design**: Dark theme with glass-morphism, optimized for food photography

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Tailwind CSS, Recharts, Lucide Icons |
| Backend | Node.js 20, Express 4, Mongoose 8 |
| Proxy | Python FastAPI (Kubernetes bridge) |
| Database | MongoDB |
| AI | Google Gemini Flash (via emergentintegrations) |
| Auth | JWT, Google OAuth2, bcryptjs |
| External | USDA FoodData Central API |

## Running Locally

### Prerequisites
- Node.js 18+, Python 3.11+, MongoDB

### Backend
```bash
cd backend
npm install
node seed_foods.js  # Seed 30 common foods
node index.js       # Starts on port 8002
```

### Frontend
```bash
cd frontend
yarn install
yarn start  # Starts on port 3000
```

### Environment Variables

**backend/.env:**
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=aahara
JWT_SECRET=your-secret-key
EMERGENT_LLM_KEY=your-emergent-key
GOOGLE_CLIENT_ID=your-google-client-id
USDA_API_KEY=DEMO_KEY
```

**frontend/.env:**
```
REACT_APP_BACKEND_URL=http://localhost:8002
REACT_APP_GOOGLE_CLIENT_ID=your-google-client-id
```

## Google OAuth2 Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create project > APIs & Services > Credentials > OAuth Client ID
3. Add authorized origins and redirect URIs
4. Copy Client ID to both `.env` files
5. App works without OAuth - it's a configurable feature

## Converting to React Native (Expo)

### Create Expo Project
```bash
npx create-expo-app Aahara --template blank
cd Aahara
```

### Install Dependencies
```bash
npx expo install expo-camera expo-image-picker expo-notifications
npx expo install @react-navigation/native @react-navigation/bottom-tabs
npx expo install react-native-screens react-native-safe-area-context
npx expo install lucide-react-native react-native-svg
npx expo install expo-secure-store nativewind tailwindcss
```

### Running on Emulators
```bash
npx expo start --ios      # iOS Simulator (macOS)
npx expo start --android  # Android Emulator
npx expo start            # Physical device (scan QR)
```

## Documentation

- `documentation/architecture.docx` - Full architecture document (Word format)
- `documentation/prompts.txt` - All AI prompts used in the application
- `documentation/generate_architecture.py` - Script to regenerate docs

## API Endpoints (24 total)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Health check |
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| POST | /api/auth/google | Google OAuth2 |
| POST | /api/auth/social-login | Facebook stub |
| GET | /api/auth/me | Current user |
| POST | /api/photos/upload | Upload photo |
| GET | /api/photos | List photos |
| POST | /api/photos/:id/analyze | AI analyze |
| PUT | /api/photos/:id/tags | Edit tags |
| DELETE | /api/photos/:id | Delete photo |
| GET/POST/PUT/DELETE | /api/schedules | Schedule CRUD |
| GET | /api/rewards | Points & history |
| PUT | /api/profile | Update profile |
| GET | /api/tracking/daily | Daily intake |
| PUT | /api/tracking/goals | Set goals |
| GET | /api/tracking/trends | Trend data |
| GET | /api/foods/search | Search foods |
| GET/POST | /api/foods/custom | Custom foods |
