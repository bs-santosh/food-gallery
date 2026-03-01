from docx import Document
from docx.shared import Inches, Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
import os

doc = Document()

# Styles
style = doc.styles['Normal']
font = style.font
font.name = 'Calibri'
font.size = Pt(11)

# Title
title = doc.add_heading('Aahara - Architecture Document', level=0)
title.alignment = WD_ALIGN_PARAGRAPH.CENTER

doc.add_paragraph('Food Nutrition Analysis Application', style='Subtitle').alignment = WD_ALIGN_PARAGRAPH.CENTER
doc.add_paragraph(f'Version 2.0.0 | January 2026').alignment = WD_ALIGN_PARAGRAPH.CENTER
doc.add_page_break()

# Table of Contents
doc.add_heading('Table of Contents', level=1)
toc_items = [
    '1. Executive Summary',
    '2. System Architecture Overview',
    '3. Backend Architecture (Node.js/Express)',
    '4. Frontend Architecture (React)',
    '5. Database Design (MongoDB)',
    '6. AI Integration (Google Gemini Flash)',
    '7. Authentication & Authorization',
    '8. API Reference',
    '9. Data Flow Diagrams',
    '10. Deployment Architecture',
    '11. Security Considerations',
    '12. Performance Optimization',
]
for item in toc_items:
    doc.add_paragraph(item, style='List Number')
doc.add_page_break()

# 1. Executive Summary
doc.add_heading('1. Executive Summary', level=1)
doc.add_paragraph(
    'Aahara is an AI-powered food nutrition analysis application that enables users to track their dietary intake '
    'through meal photo analysis. The application uses Google Gemini Flash for computer vision-based food recognition, '
    'providing automated nutritional tagging with editable results. Key features include daily calorie/protein tracking '
    'with progress visualization, nutrition trend charts, a comprehensive food search database (USDA + custom), '
    'meal scheduling with reminders, and a gamified reward system.'
)

doc.add_heading('Key Features', level=2)
features = [
    'AI-powered food recognition and nutritional analysis using Google Gemini Flash',
    'Daily calorie and protein intake tracking with circular progress visualization',
    'Nutrition trend charts with configurable time periods (7d, 30d, 1y)',
    'USDA FoodData Central integration + custom searchable food database',
    'Image compression pipeline for optimized uploads without quality loss',
    'JWT authentication with Google OAuth2 and Facebook stub integration',
    'Meal scheduler with in-app notification reminders',
    'Reward system with points and level progression',
    'Mobile-first dark theme UI with glass-morphism design',
]
for f in features:
    doc.add_paragraph(f, style='List Bullet')

# 2. System Architecture Overview
doc.add_heading('2. System Architecture Overview', level=1)
doc.add_paragraph(
    'The application follows a microservices-inspired architecture with a clear separation between frontend, '
    'backend, AI processing, and data layers. A Python/FastAPI proxy layer bridges the Kubernetes infrastructure '
    'requirements with the Node.js/Express application server.'
)

doc.add_heading('Technology Stack', level=2)
table = doc.add_table(rows=1, cols=3)
table.style = 'Light Grid Accent 1'
header = table.rows[0].cells
header[0].text = 'Layer'
header[1].text = 'Technology'
header[2].text = 'Purpose'

stack = [
    ('Frontend', 'React 18, Tailwind CSS, Recharts, Lucide Icons', 'User interface, data visualization'),
    ('API Server', 'Node.js 20, Express 4, Mongoose 8', 'Business logic, REST API'),
    ('Proxy Layer', 'Python FastAPI, httpx', 'Kubernetes routing, request forwarding'),
    ('Database', 'MongoDB 7', 'Document storage, user data, photos'),
    ('AI Engine', 'Google Gemini Flash (via emergentintegrations)', 'Food recognition, nutritional analysis'),
    ('Auth', 'JWT, Google OAuth2, bcryptjs', 'Authentication & authorization'),
    ('External API', 'USDA FoodData Central', 'Nutritional database search'),
]
for layer, tech, purpose in stack:
    row = table.add_row().cells
    row[0].text = layer
    row[1].text = tech
    row[2].text = purpose

# 3. Backend Architecture
doc.add_heading('3. Backend Architecture (Node.js/Express)', level=1)

doc.add_heading('3.1 Directory Structure', level=2)
doc.add_paragraph(
    '/app/backend/\n'
    '  server.py          # FastAPI proxy (ports 8001 -> 8002)\n'
    '  index.js           # Express application server (port 8002)\n'
    '  analyze.py         # Python Gemini Flash integration helper\n'
    '  seed_foods.js      # Database seeding script\n'
    '  package.json       # Node.js dependencies\n'
    '  .env               # Environment configuration',
    style='No Spacing'
)

doc.add_heading('3.2 Proxy Architecture', level=2)
doc.add_paragraph(
    'The backend uses a proxy pattern due to infrastructure constraints. The Kubernetes supervisor expects '
    'a Python/uvicorn process on port 8001. A thin FastAPI proxy (server.py) starts the Node.js Express '
    'server on port 8002 during application lifespan and forwards all /api/* requests transparently. '
    'This enables full Node.js/Express functionality while maintaining infrastructure compatibility.'
)

doc.add_heading('3.3 Mongoose Data Models', level=2)
models = [
    ('User', 'user_id, name, email, password_hash, provider, google_id, avatar_url, total_points, daily_calorie_goal, daily_protein_goal, created_at'),
    ('Photo', 'photo_id, user_id, image_data (base64), tags (array), analyzed (boolean), created_at'),
    ('Schedule', 'schedule_id, user_id, meal_type, time, days (array), reminder_enabled, created_at'),
    ('Reward', 'user_id, points, reason, photo_id, created_at'),
    ('CustomFood', 'food_id, name, description, calories, protein, carbs, fat, fiber, serving_size, category, is_common, created_by, created_at'),
]
for name, fields in models:
    doc.add_paragraph(f'{name}: {fields}', style='List Bullet')

doc.add_heading('3.4 Express Middleware', level=2)
doc.add_paragraph(
    'The Express server uses CORS middleware for cross-origin requests, JSON body parser with 50MB limit '
    'for base64 image payloads, and a custom JWT authentication middleware that extracts and verifies '
    'Bearer tokens from the Authorization header.'
)

# 4. Frontend Architecture
doc.add_heading('4. Frontend Architecture (React)', level=1)

doc.add_heading('4.1 Directory Structure', level=2)
doc.add_paragraph(
    '/app/frontend/src/\n'
    '  App.js                    # Root component with routing\n'
    '  App.css                   # Global styles, glass-morphism\n'
    '  index.css                 # Tailwind directives, fonts\n'
    '  context/AuthContext.jsx   # Authentication state management\n'
    '  services/api.js           # API client with all endpoints\n'
    '  utils/imageCompression.js # Canvas-based image compression\n'
    '  components/Layout.jsx     # App shell with bottom navigation\n'
    '  components/Toast.jsx      # Toast notification system\n'
    '  pages/Login.jsx           # Login with Google OAuth\n'
    '  pages/Register.jsx        # Registration\n'
    '  pages/Dashboard.jsx       # Home with daily tracking rings\n'
    '  pages/Camera.jsx          # Photo capture/upload\n'
    '  pages/Analysis.jsx        # AI results with editable tags\n'
    '  pages/Gallery.jsx         # Photo gallery grid\n'
    '  pages/Trends.jsx          # Nutrition charts (Recharts)\n'
    '  pages/FoodSearch.jsx      # USDA + custom food search\n'
    '  pages/Scheduler.jsx       # Meal schedule management\n'
    '  pages/Rewards.jsx         # Points and achievements\n'
    '  pages/Profile.jsx         # User settings and goals',
    style='No Spacing'
)

doc.add_heading('4.2 State Management', level=2)
doc.add_paragraph(
    'The application uses React Context API for global state management. AuthContext provides user '
    'authentication state, login/logout functions, and user refresh capabilities across all components. '
    'Local component state is used for page-specific data via useState and useEffect hooks.'
)

doc.add_heading('4.3 Design System', level=2)
doc.add_paragraph(
    'The UI follows a dark theme mobile-first design with: Obsidian (#09090b) background, '
    'Zest Orange (#f97316) primary accent, Vitality Green (#84cc16) secondary accent, '
    'glass-morphism cards with backdrop blur, floating bottom navigation dock with scan button, '
    'Manrope (headings), Inter (body), Space Grotesk (data) typography stack.'
)

doc.add_heading('4.4 Image Compression Pipeline', level=2)
doc.add_paragraph(
    'Before upload, images are compressed client-side using the HTML5 Canvas API. The process: '
    '1) Load image into a canvas element, 2) Resize to max 1200x1200 pixels maintaining aspect ratio, '
    '3) Export as JPEG with quality factor 0.85, 4) Convert to base64 for API transmission. '
    'This reduces typical smartphone photos from 3-8MB to under 300KB without noticeable quality loss.'
)

# 5. Database Design
doc.add_heading('5. Database Design (MongoDB)', level=1)
doc.add_paragraph(
    'MongoDB is used as the primary data store with Mongoose ODM for schema validation. '
    'The database name is "aahara" and contains 5 collections: users, photos, schedules, rewards, customfoods. '
    'Indexes are created on user_id and email for efficient queries.'
)

doc.add_heading('5.1 Collections', level=2)
table2 = doc.add_table(rows=1, cols=3)
table2.style = 'Light Grid Accent 1'
h = table2.rows[0].cells
h[0].text = 'Collection'
h[1].text = 'Documents'
h[2].text = 'Key Indexes'
cols_data = [
    ('users', 'User profiles, auth credentials, goals', 'email (unique), user_id (unique)'),
    ('photos', 'Meal photos (base64), AI-generated tags', 'photo_id (unique), user_id + created_at'),
    ('schedules', 'Meal schedule configurations', 'schedule_id (unique), user_id'),
    ('rewards', 'Points earning history', 'user_id + created_at'),
    ('customfoods', 'User-created + seeded food entries', 'food_id (unique), name (text)'),
]
for c, d, i in cols_data:
    row = table2.add_row().cells
    row[0].text = c
    row[1].text = d
    row[2].text = i

# 6. AI Integration
doc.add_heading('6. AI Integration (Google Gemini Flash)', level=1)
doc.add_paragraph(
    'Food recognition uses Google Gemini 3 Flash Preview via the emergentintegrations Python library. '
    'The Node.js backend delegates AI calls to a Python helper script (analyze.py) via child_process.spawn. '
    'The Python script receives base64 image data via stdin and returns analysis results via stdout.'
)

doc.add_heading('6.1 Analysis Pipeline', level=2)
steps = [
    'User uploads compressed photo (base64) via POST /api/photos/upload',
    'Photo stored in MongoDB, user awarded 1 reward point',
    'POST /api/photos/{id}/analyze triggers analysis',
    'Node.js spawns Python child process running analyze.py',
    'Python sends image to Gemini Flash with structured system prompt',
    'Gemini returns JSON array of identified food items with nutrition data',
    'Response parsed and stored as tags in the photo document',
    'Frontend renders editable tags with nutrition breakdown',
]
for i, step in enumerate(steps, 1):
    doc.add_paragraph(f'{i}. {step}', style='List Number')

# 7. Authentication
doc.add_heading('7. Authentication & Authorization', level=1)
doc.add_paragraph(
    'The application supports multiple authentication methods:'
)

doc.add_heading('7.1 JWT Email/Password', level=2)
doc.add_paragraph(
    'Standard registration and login with bcrypt password hashing (10 rounds). '
    'JWTs are issued with 24-hour expiry and contain the user_id as the subject claim. '
    'All authenticated endpoints validate the Bearer token via middleware.'
)

doc.add_heading('7.2 Google OAuth2', level=2)
doc.add_paragraph(
    'Real Google OAuth2 integration using @react-oauth/google on the frontend. '
    'The GoogleLogin component presents the consent screen and returns a credential (id_token JWT). '
    'The backend verifies the id_token using google-auth-library and extracts user info. '
    'Configuration requires GOOGLE_CLIENT_ID in both frontend and backend .env files.'
)

doc.add_heading('7.3 Facebook (Stub)', level=2)
doc.add_paragraph(
    'Facebook login is implemented as a stub endpoint. The POST /api/auth/social-login endpoint '
    'accepts a provider, token, name, and email. It creates or finds a user without actual OAuth verification. '
    'This can be replaced with real Facebook OAuth using Meta Developer App credentials.'
)

# 8. API Reference
doc.add_heading('8. API Reference', level=1)
api_table = doc.add_table(rows=1, cols=4)
api_table.style = 'Light Grid Accent 1'
ah = api_table.rows[0].cells
ah[0].text = 'Method'
ah[1].text = 'Endpoint'
ah[2].text = 'Auth'
ah[3].text = 'Description'

endpoints = [
    ('GET', '/api/health', 'No', 'Health check'),
    ('POST', '/api/auth/register', 'No', 'Register with email/password'),
    ('POST', '/api/auth/login', 'No', 'Login with email/password'),
    ('POST', '/api/auth/google', 'No', 'Google OAuth2 login'),
    ('POST', '/api/auth/social-login', 'No', 'Facebook login (stub)'),
    ('GET', '/api/auth/me', 'Yes', 'Get current user profile'),
    ('POST', '/api/photos/upload', 'Yes', 'Upload meal photo (base64)'),
    ('GET', '/api/photos', 'Yes', 'List user photos'),
    ('GET', '/api/photos/:id', 'Yes', 'Get single photo'),
    ('POST', '/api/photos/:id/analyze', 'Yes', 'AI analyze photo'),
    ('PUT', '/api/photos/:id/tags', 'Yes', 'Update food tags'),
    ('DELETE', '/api/photos/:id', 'Yes', 'Delete photo'),
    ('GET', '/api/schedules', 'Yes', 'List meal schedules'),
    ('POST', '/api/schedules', 'Yes', 'Create schedule'),
    ('PUT', '/api/schedules/:id', 'Yes', 'Update schedule'),
    ('DELETE', '/api/schedules/:id', 'Yes', 'Delete schedule'),
    ('GET', '/api/rewards', 'Yes', 'Get points and history'),
    ('PUT', '/api/profile', 'Yes', 'Update user profile'),
    ('GET', '/api/tracking/daily', 'Yes', 'Daily intake summary'),
    ('PUT', '/api/tracking/goals', 'Yes', 'Set calorie/protein goals'),
    ('GET', '/api/tracking/trends', 'Yes', 'Nutrition trends data'),
    ('GET', '/api/foods/search', 'Yes', 'Search USDA + custom foods'),
    ('GET', '/api/foods/custom', 'Yes', 'List custom foods'),
    ('POST', '/api/foods/custom', 'Yes', 'Add custom food'),
]
for method, endpoint, auth, desc in endpoints:
    row = api_table.add_row().cells
    row[0].text = method
    row[1].text = endpoint
    row[2].text = auth
    row[3].text = desc

# 9. Data Flow
doc.add_heading('9. Data Flow Diagrams', level=1)
doc.add_heading('9.1 Photo Analysis Flow', level=2)
doc.add_paragraph(
    'User Device -> [Compress Image (Canvas)] -> React Frontend -> [POST /api/photos/upload] -> '
    'Express (port 8002) -> MongoDB (store photo) -> [POST /api/photos/:id/analyze] -> '
    'Node.js spawns Python -> analyze.py -> emergentintegrations -> Gemini Flash API -> '
    'JSON tags response -> MongoDB (update tags) -> Frontend (render editable tags)'
)

doc.add_heading('9.2 Authentication Flow', level=2)
doc.add_paragraph(
    'Google OAuth: Frontend (@react-oauth/google) -> Google Consent Screen -> id_token -> '
    'POST /api/auth/google -> google-auth-library verification -> User creation/lookup -> '
    'JWT issued (24h expiry) -> Frontend stores in localStorage -> Bearer token on all requests'
)

# 10. Deployment
doc.add_heading('10. Deployment Architecture', level=1)
doc.add_paragraph(
    'The application runs in a Kubernetes container with supervisor managing processes. '
    'Frontend (React) serves on port 3000 via react-scripts. Backend proxy (uvicorn/FastAPI) '
    'runs on port 8001, forwarding to the Node.js Express server on port 8002. '
    'Nginx reverse proxy handles external routing: /api/* -> port 8001, /* -> port 3000.'
)

# 11. Security
doc.add_heading('11. Security Considerations', level=1)
security = [
    'Passwords hashed with bcrypt (10 salt rounds)',
    'JWT tokens with 24-hour expiry and HS256 algorithm',
    'CORS configured for production origins',
    'Google OAuth id_token verification with audience check',
    'MongoDB injection prevention via Mongoose schema validation',
    'Image size limits (15MB max, compressed to ~300KB)',
    'Environment variables for all secrets (no hardcoded credentials)',
]
for s in security:
    doc.add_paragraph(s, style='List Bullet')

# 12. Performance
doc.add_heading('12. Performance Optimization', level=1)
perf = [
    'Client-side image compression reduces upload payload by ~90%',
    'MongoDB indexes on frequently queried fields (user_id, email)',
    'Mongoose lean() queries for read-only operations',
    'Pagination on photo gallery (max 100 items)',
    'USDA API timeout of 8 seconds with graceful fallback',
    'Glass-morphism uses backdrop-filter for GPU-accelerated rendering',
    'Recharts lazy loading for trend charts',
]
for p in perf:
    doc.add_paragraph(p, style='List Bullet')

# Save
output_path = '/app/documentation/architecture.docx'
doc.save(output_path)
print(f'Architecture document saved to {output_path}')
