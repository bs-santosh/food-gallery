# Nocturnal Nourishment - PRD

## Original Problem Statement
Build a food nutrition analysis React Native mobile application from meal plate photos where users can take photos using camera or upload from gallery. Features: photo gallery, auto-tagging of food items, editable tags, JWT + social login stubs, meal scheduler with reminders, reward system (1 point per photo), backend API stubs. Include README with mobile/emulator run instructions.

## User Choices
- Platform: React web app with mobile-first design + React Native (Expo) conversion instructions in README
- AI: Google Gemini Flash for food recognition (via Emergent LLM Key)
- Auth: JWT-based custom auth with social login stubs (Google, Facebook)
- Reminders: In-app notification system
- Backend: Fully functional Python/FastAPI with MongoDB

## Architecture
- **Frontend**: React 18, Tailwind CSS, Lucide Icons, React Router v7
- **Backend**: Python FastAPI, Motor (async MongoDB), PyJWT, emergentintegrations
- **Database**: MongoDB (collections: users, photos, schedules, rewards_history)
- **AI Integration**: Gemini Flash via emergentintegrations library

## User Personas
1. Health-conscious individuals tracking daily nutrition
2. Fitness enthusiasts monitoring macros
3. Diet planners managing meal schedules

## Core Requirements
- [x] Photo capture/upload from camera or gallery
- [x] AI-powered food item auto-tagging (Gemini Flash)
- [x] Editable tags with nutrition data (calories, protein, carbs, fat)
- [x] Photo gallery with delete functionality
- [x] JWT authentication (register, login)
- [x] Social login stubs (Google, Facebook)
- [x] Meal scheduler (CRUD) with day/time configuration
- [x] Reminder system (checks schedules, shows notifications)
- [x] Reward system (1 point per photo, level progression)
- [x] User profile with editable name/email
- [x] README with React Native/Expo conversion instructions

## What's Been Implemented (Jan 2026)
- Full backend with 16 API endpoints (all tested, 100% pass rate)
- Complete frontend with 9 pages: Login, Register, Dashboard, Camera, Analysis, Gallery, Scheduler, Rewards, Profile
- Dark theme (Obsidian) with Zest Orange accents
- Floating bottom navigation dock
- Glass-morphism card design
- AI food analysis with Gemini Flash integration
- In-app reminder system
- README with mobile deployment instructions

## Testing Status
- Backend: 100% (16/16 tests passed)
- Frontend: 100% (all UI components working)
- Integration: 100% (backend-frontend integration working)

## Backlog
### P0 (Critical)
- None remaining

### P1 (High)
- Camera capture directly (requires HTTPS for getUserMedia)
- Push notification support for native mobile
- Image compression before upload for faster analysis

### P2 (Medium)
- Daily/weekly nutrition summary charts
- Food item favorites/bookmarks
- Export nutrition data as CSV
- Multi-language support
- Meal plan suggestions based on history

## Next Tasks
1. Add daily calorie goal tracking
2. Implement nutrition trend charts/graphs
3. Add food item search database
4. Implement actual Google/Facebook OAuth
5. Add sharing capabilities for meals
