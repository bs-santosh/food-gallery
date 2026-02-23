# Nocturnal Nourishment - Food Nutrition Analysis App

AI-powered food nutrition analysis application that identifies and tags food items from meal photos with nutritional estimates.

## Features

- **AI Food Analysis**: Upload meal photos and get instant AI-powered nutrition breakdown using Google Gemini Flash
- **Auto-Tagging**: Individual food items are automatically identified and tagged with calories, protein, carbs, and fat
- **Tag Editing**: Correct or add custom descriptions to any auto-tagged food item
- **Photo Gallery**: Browse all your uploaded meal photos in a visual grid
- **Meal Scheduler**: Configure recurring meal schedules with customizable days and times
- **Meal Reminders**: In-app notifications remind you to upload meal photos at scheduled times
- **Reward System**: Earn 1 point per photo uploaded, track your level and progress
- **Authentication**: JWT-based auth with email/password + Google & Facebook social login stubs
- **Mobile-First Design**: Dark theme UI optimized for food photography

## Tech Stack

- **Frontend**: React 18, Tailwind CSS, Lucide Icons, React Router v7
- **Backend**: Python FastAPI, Motor (async MongoDB driver), PyJWT
- **Database**: MongoDB
- **AI**: Google Gemini Flash (via Emergent Integrations)

## Running the Web App

### Prerequisites
- Node.js 18+ and Yarn
- Python 3.11+
- MongoDB running locally

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
# Create .env with MONGO_URL, DB_NAME, JWT_SECRET, EMERGENT_LLM_KEY
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### Frontend Setup
```bash
cd frontend
yarn install
# Create .env with REACT_APP_BACKEND_URL=http://localhost:8001
yarn start
```

## Converting to React Native (Expo) for Mobile

To run this as a native mobile app on iOS/Android:

### 1. Create Expo Project
```bash
npx create-expo-app NocturnalNourishment --template blank
cd NocturnalNourishment
```

### 2. Install Dependencies
```bash
npx expo install expo-camera expo-image-picker expo-notifications
npx expo install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/stack
npx expo install react-native-screens react-native-safe-area-context
npx expo install lucide-react-native react-native-svg
npx expo install expo-secure-store
npx expo install nativewind tailwindcss
```

### 3. Port Components
- Replace `<div>` with `<View>`, `<span>/<p>` with `<Text>`, `<button>` with `<Pressable>`
- Replace `localStorage` with `expo-secure-store`
- Replace `<input type="file">` with `expo-image-picker` for photo capture
- Replace `react-router-dom` with `@react-navigation`
- Replace browser notifications with `expo-notifications`

### 4. Running on Emulators

**iOS Simulator (macOS only):**
```bash
npx expo start --ios
```

**Android Emulator:**
```bash
# Start Android emulator first via Android Studio
npx expo start --android
```

**Physical Device:**
```bash
npx expo start
# Scan QR code with Expo Go app
```

### 5. Building for Distribution
```bash
# iOS
eas build --platform ios

# Android
eas build --platform android
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login with email/password |
| POST | /api/auth/social-login | Social login stub (Google/Facebook) |
| GET | /api/auth/me | Get current user profile |
| POST | /api/photos/upload | Upload meal photo (base64) |
| GET | /api/photos | List user's photos |
| GET | /api/photos/:id | Get single photo |
| POST | /api/photos/:id/analyze | AI analyze photo |
| PUT | /api/photos/:id/tags | Update food tags |
| DELETE | /api/photos/:id | Delete photo |
| GET | /api/schedules | List meal schedules |
| POST | /api/schedules | Create schedule |
| PUT | /api/schedules/:id | Update schedule |
| DELETE | /api/schedules/:id | Delete schedule |
| GET | /api/rewards | Get points and history |
| PUT | /api/profile | Update user profile |

## Social Login (Stubs)

The Google and Facebook login buttons simulate OAuth flow using stub tokens. In production:
- Replace with actual OAuth2 flows using `expo-auth-session`
- Verify tokens server-side with Google/Facebook APIs
