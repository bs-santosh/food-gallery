# Aahara - PRD (Product Requirements Document)

## Original Problem Statement
Build a food nutrition analysis React Native mobile application from meal plate photos with camera/gallery upload, auto-tagging, editable tags, JWT + social login, meal scheduler with reminders, reward system, backend API stubs, and README.

**Iteration 2 Requirements:**
- Daily calorie and protein intake tracking with progress visualization
- Nutrition trend charts with configurable time periods
- USDA FoodData Central + custom searchable food database
- Image compression before upload without quality loss
- Google OAuth2 (configurable) + Facebook stub
- Rename app to "Aahara"
- Architecture document in Word format
- Backend rewrite to Node.js/Express
- All AI prompts documented in prompts.txt

## Architecture

### Tech Stack
| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Tailwind CSS, Recharts, Lucide Icons, @react-oauth/google |
| Backend | Node.js 20, Express 4, Mongoose 8 |
| Proxy | Python FastAPI + httpx (Kubernetes bridge) |
| Database | MongoDB (Mongoose ODM) |
| AI | Google Gemini Flash (via emergentintegrations Python lib) |
| Auth | JWT (jsonwebtoken), Google OAuth2, bcryptjs |
| External | USDA FoodData Central API |

### File Structure
```
/app/
├── backend/
│   ├── index.js           # Express API server (port 8002)
│   ├── server.py          # FastAPI proxy (port 8001)
│   ├── analyze.py         # Gemini AI helper
│   ├── seed_foods.js      # Database seeding
│   ├── package.json       # Node.js deps
│   └── .env
├── frontend/src/
│   ├── pages/             # 11 page components
│   ├── components/        # Layout, Toast
│   ├── context/           # AuthContext
│   ├── services/          # API client
│   └── utils/             # Image compression
├── documentation/
│   ├── architecture.docx  # Full architecture doc
│   ├── prompts.txt        # All AI prompts
│   └── generate_architecture.py
└── README.md
```

## User Personas
1. Health-conscious individuals tracking daily nutrition
2. Fitness enthusiasts monitoring macros (calories, protein, carbs, fat)
3. Diet planners managing meal schedules
4. Nutritionists researching food databases

## What's Been Implemented

### Iteration 1 (Jan 2026)
- [x] Core backend with 16 API endpoints (Python/FastAPI)
- [x] All frontend pages (Login, Register, Dashboard, Camera, Analysis, Gallery, Scheduler, Rewards, Profile)
- [x] AI food analysis with Gemini Flash
- [x] JWT auth + social login stubs
- [x] Meal scheduler with reminders
- [x] Reward system (1 point per photo)

### Iteration 2 (Jan 2026)
- [x] Full backend rewrite to Node.js/Express (24 API endpoints)
- [x] Python FastAPI proxy for Kubernetes compatibility
- [x] Daily calorie and protein tracking with SVG progress rings
- [x] Nutrition trend charts (Recharts: AreaChart for calories, BarChart for macros)
- [x] USDA FoodData Central API integration
- [x] Custom food database (30 seeded common foods including Indian cuisine)
- [x] Client-side image compression (Canvas API, 1200px max, JPEG 85%)
- [x] Google OAuth2 setup (configurable via GOOGLE_CLIENT_ID env var)
- [x] App rebranded to "Aahara"
- [x] Architecture document (Word format)
- [x] All AI prompts documented in prompts.txt
- [x] Customizable daily calorie and protein goals

## Testing Status
- Backend: 100% (22/22 endpoints passed)
- Frontend: 100% (all UI flows working)
- Integration: 100% (frontend-backend communication)

## Backlog

### P0 (Critical)
- None remaining

### P1 (High)
- Implement real Facebook OAuth with Meta Developer App
- Add barcode scanning for packaged foods
- Push notifications for native mobile (Expo)

### P2 (Medium)
- Weekly meal planning with AI suggestions
- Export nutrition data as CSV/PDF
- Food photo history search/filter
- Multi-language support
- Offline mode for viewing cached data

### P3 (Low)
- Social features (share meals, compare with friends)
- Integration with fitness trackers (Apple Health, Google Fit)
- Voice-based food logging
- Recipe suggestions based on nutrition goals

## Next Tasks
1. Implement barcode scanning for packaged foods
2. Add weekly meal planning with AI-generated suggestions
3. Build CSV/PDF export for nutrition reports
4. Add food item favorites/bookmarks
5. Implement actual Facebook OAuth
